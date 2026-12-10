'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'audio-manifest.json'), 'utf8'));
const kana = Object.entries(manifest.entries || {}).filter(([id, entry]) => id.startsWith('kana_') && entry.lesson === '基础假名');
const expectedCategories = {'清音':46,'浊音':20,'半浊音':5,'拗音':33};
const actualCategories = {};
const expectedPaths = [];
function assert(ok, message) { if (!ok) throw new Error(message); }
function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', maxBuffer: 1024 * 1024 });
  if (result.status !== 0) throw new Error(command + ' failed: ' + (result.stderr || result.stdout));
  return result;
}
function probe(file) {
  const result = run('ffprobe', ['-v','error','-select_streams','a:0','-show_entries','stream=codec_name,sample_rate,channels,bit_rate','-of','json',file]);
  const streams = JSON.parse(result.stdout).streams || [];
  assert(streams.length === 1, 'Expected one audio stream: ' + file);
  return streams[0];
}
function peak(file) {
  const result = run('ffmpeg', ['-hide_banner','-nostats','-i',file,'-af','volumedetect','-f','null','-']);
  const match = (result.stderr || '').match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
  assert(match, 'Could not measure decoded peak: ' + file);
  return Number(match[1]);
}
assert(kana.length === 104, 'Expected 104 kana manifest entries, found ' + kana.length);
for (const [id, entry] of kana) {
  assert(/^kana_[a-z0-9_]+$/.test(id), 'Invalid kana entry ID: ' + id);
  assert(typeof entry.text === 'string' && entry.text.trim(), 'Missing kana text: ' + id);
  assert(typeof entry.src === 'string' && /^audio\/kana\/kana_[a-z0-9_]+\.mp3$/.test(entry.src), 'Invalid kana MP3 path for ' + id + ': ' + entry.src);
  expectedPaths.push(entry.src);
  actualCategories[entry.category] = (actualCategories[entry.category] || 0) + 1;
}
assert(new Set(expectedPaths).size === 104, 'Kana manifest contains duplicate MP3 paths');
for (const [category, count] of Object.entries(expectedCategories)) assert(actualCategories[category] === count, 'Kana category count mismatch for ' + category);
const dir = path.join(root, 'audio', 'kana');
assert(fs.existsSync(dir) && fs.statSync(dir).isDirectory(), 'audio/kana directory is missing');
const actualFiles = fs.readdirSync(dir).filter(name => name.toLowerCase().endsWith('.mp3')).map(name => 'audio/kana/' + name).sort();
const expectedSorted = expectedPaths.slice().sort();
assert(actualFiles.length === 104, 'Expected exactly 104 kana MP3 files, found ' + actualFiles.length);
assert(JSON.stringify(actualFiles) === JSON.stringify(expectedSorted), 'Kana files do not exactly match manifest paths');
let totalBytes = 0, maxPeak = -Infinity, minPeak = Infinity;
const sampleRates = new Set(), channelCounts = new Set(), bitrates = new Set();
for (const src of expectedPaths) {
  const file = path.join(root, src);
  const stat = fs.statSync(file);
  assert(stat.isFile() && stat.size > 1000, 'Missing, empty, or undersized kana MP3: ' + src);
  const stream = probe(file);
  assert(stream.codec_name === 'mp3', 'Unexpected codec for ' + src + ': ' + stream.codec_name);
  assert(Number(stream.sample_rate) === 44100, 'Expected 44100Hz for ' + src + ', got ' + stream.sample_rate);
  assert(Number(stream.channels) === 1, 'Expected mono for ' + src + ', got ' + stream.channels + ' channels');
  const bitrate = Number(stream.bit_rate || 0);
  assert(bitrate >= 120000 && bitrate <= 136000, 'Expected approximately 128kbps for ' + src + ', got ' + bitrate);
  const peakDb = peak(file);
  assert(peakDb <= -0.5, 'Peak too high for ' + src + ': ' + peakDb + ' dBFS');
  sampleRates.add(Number(stream.sample_rate));
  channelCounts.add(Number(stream.channels));
  bitrates.add(bitrate);
  maxPeak = Math.max(maxPeak, peakDb);
  minPeak = Math.min(minPeak, peakDb);
  totalBytes += stat.size;
}
console.log('KANA AUDIO VERIFY PASSED: 104/104 files; codec=MP3; sample_rate=44100Hz; channels=mono; bitrate approximately 128kbps; decoded peak range=' + minPeak.toFixed(2) + ' to ' + maxPeak.toFixed(2) + ' dBFS; categories=' + JSON.stringify(actualCategories) + '; total_bytes=' + totalBytes + '.');
