'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'audio-manifest.json'), 'utf8'));
const entries = Object.entries(manifest.entries || {}).filter(([id, entry]) => id.startsWith('kana_') && entry.lesson === '基础假名');
function assert(ok, message) { if (!ok) throw new Error(message); }
function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', maxBuffer: 1024 * 1024 });
  if (result.status !== 0) throw new Error(command + ' failed: ' + (result.stderr || result.stdout));
  return result;
}
function probe(file) {
  const result = run('ffprobe', ['-v','error','-select_streams','a:0','-show_entries','stream=codec_name,sample_rate,channels,bit_rate','-of','json',file]);
  const streams = JSON.parse(result.stdout).streams || [];
  assert(streams.length === 1, 'Expected one audio stream in ' + file);
  return streams[0];
}
function peak(file) {
  const result = run('ffmpeg', ['-hide_banner','-nostats','-i',file,'-af','volumedetect','-f','null','-']);
  const match = (result.stderr || '').match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
  assert(match, 'Could not measure decoded peak: ' + file);
  return Number(match[1]);
}
assert(entries.length === 104, 'Expected 104 manifest kana entries, got ' + entries.length);
const before = { sampleRates:{}, channels:{}, bitrates:{}, peakMin:Infinity, peakMax:-Infinity, clipped:0 };
const after = { sampleRates:{}, channels:{}, bitrates:{}, peakMin:Infinity, peakMax:-Infinity };
for (const [id, entry] of entries) {
  assert(entry.src && /^audio\/kana\/kana_[a-z0-9_]+\.mp3$/.test(entry.src), 'Unsafe or invalid MP3 path for ' + id);
  const file = path.join(root, entry.src);
  assert(fs.existsSync(file) && fs.statSync(file).isFile(), 'Missing source MP3: ' + entry.src);
  const oldStream = probe(file);
  const oldPeak = peak(file);
  const oldRate = String(oldStream.sample_rate), oldChannels = String(oldStream.channels), oldBitrate = String(oldStream.bit_rate || 'unknown');
  before.sampleRates[oldRate]=(before.sampleRates[oldRate]||0)+1;
  before.channels[oldChannels]=(before.channels[oldChannels]||0)+1;
  before.bitrates[oldBitrate]=(before.bitrates[oldBitrate]||0)+1;
  before.peakMin=Math.min(before.peakMin,oldPeak);
  before.peakMax=Math.max(before.peakMax,oldPeak);
  if(oldPeak>=-0.1)before.clipped++;
  const temp = file.replace(/\.mp3$/i, '.normalized.tmp.mp3');
  try { fs.unlinkSync(temp); } catch(error) {}
  const filter = 'aresample=44100,aformat=sample_rates=44100:channel_layouts=mono,adelay=25,apad=pad_dur=0.03,loudnorm=I=-20:TP=-2:LRA=7,alimiter=limit=0.89:attack=5:release=50';
  run('ffmpeg', ['-y','-hide_banner','-loglevel','error','-i',file,'-map_metadata','-1','-vn','-af',filter,'-codec:a','libmp3lame','-b:a','128k','-ar','44100','-ac','1',temp]);
  assert(fs.statSync(temp).size>1000, 'Normalized file unexpectedly small: ' + id);
  fs.renameSync(temp,file);
  const newStream = probe(file), newPeak = peak(file);
  assert(newStream.codec_name==='mp3', 'Normalized codec is not MP3: ' + id);
  assert(Number(newStream.sample_rate)===44100, 'Normalized sample rate mismatch: ' + id);
  assert(Number(newStream.channels)===1, 'Normalized channel count mismatch: ' + id);
  assert(Number(newStream.bit_rate)>=120000 && Number(newStream.bit_rate)<=136000, 'Normalized bitrate is not approximately 128kbps: ' + id);
  assert(newPeak<=-0.5, 'Normalized peak exceeds safety ceiling: ' + id + ' (' + newPeak + ' dBFS)');
  const rate=String(newStream.sample_rate), channels=String(newStream.channels), bitrate=String(newStream.bit_rate||'unknown');
  after.sampleRates[rate]=(after.sampleRates[rate]||0)+1;
  after.channels[channels]=(after.channels[channels]||0)+1;
  after.bitrates[bitrate]=(after.bitrates[bitrate]||0)+1;
  after.peakMin=Math.min(after.peakMin,newPeak);
  after.peakMax=Math.max(after.peakMax,newPeak);
  console.log('NORMALIZED [' + (Object.values(after.sampleRates).reduce((a,b)=>a+b,0)) + '/104] ' + id + ': ' + oldRate + 'Hz/' + oldChannels + 'ch/' + oldBitrate + 'bps/' + oldPeak.toFixed(2) + 'dBFS -> 44100Hz/mono/128kbps/' + newPeak.toFixed(2) + 'dBFS');
}
console.log('KANA AUDIO NORMALIZATION COMPLETE');
console.log('BEFORE=' + JSON.stringify(before));
console.log('AFTER=' + JSON.stringify(after));
