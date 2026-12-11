#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = process.cwd();
const ENGINE = process.env.VOICEVOX_URL || 'http://127.0.0.1:50021';
const STYLE_NAME = process.env.VOICEVOX_STYLE || 'ノーマル';
const TARGET = new Set(String(process.env.TARGET_LESSONS || '第8课,第9课,第10课').split(',').map(x=>x.trim()).filter(Boolean));
const TMP = path.join(ROOT, '.tmp-voicevox-audio');

function run(command, args) {
  const result = spawnSync(command, args, { cwd: ROOT, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(command + ' failed: ' + (result.stderr || result.stdout));
  return result;
}
async function json(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(response.status + ' ' + url + ': ' + (await response.text()).slice(0, 500));
  return response.json();
}
function resolveStyle(speakers, preferred) {
  const exact = speakers.find(x => x.name === preferred);
  const candidate = exact || speakers.find(x => x.styles && x.styles.some(s => s.name === STYLE_NAME));
  if (!candidate) throw new Error('VOICEVOX speaker unavailable: ' + preferred);
  const style = candidate.styles.find(x => x.name === STYLE_NAME) || candidate.styles[0];
  if (!style) throw new Error('No style for ' + candidate.name);
  return { name: candidate.name, id: style.id };
}
function resolveStyleId(speakers, preferredId, fallbackId) {
  const styles = speakers.flatMap(speaker => (speaker.styles || []).map(style => ({ name: speaker.name, id: style.id, style: style.name })));
  const preferred = styles.find(style => Number(style.id) === preferredId);
  const selected = preferred || styles.find(style => Number(style.id) === fallbackId);
  if (!selected) throw new Error('VOICEVOX style IDs unavailable: ' + preferredId + ' or fallback ' + fallbackId);
  return selected;
}
function resolveNamedStyle(speakers, preferredName) {
  const speaker = speakers.find(item => item.name === preferredName);
  if (!speaker) throw new Error('VOICEVOX speaker unavailable: ' + preferredName);
  const style = (speaker.styles || []).find(item => item.name === 'ノーマル') || (speaker.styles || [])[0];
  if (!style) throw new Error('VOICEVOX normal style unavailable: ' + preferredName);
  return { name: speaker.name, style: style.name, id: style.id };
}
function toKatakana(value) {
  return String(value).replace(/[\u3041-\u3096]/g, char => String.fromCharCode(char.charCodeAt(0) + 0x60));
}
function moraDuration(mora) {
  return Number(mora && mora.consonant_length || 0) + Number(mora && mora.vowel_length || 0);
}
function validateKanaQuery(query, katakana, id) {
  const phrases = query.accent_phrases || [];
  const carrierPhrase = phrases[0];
  const carrierMoras = carrierPhrase && carrierPhrase.moras || [];
  if (carrierMoras.length !== 1 || String(carrierMoras[0].text || '') !== 'ア') {
    throw new Error('VOICEVOX carrier mora mismatch for ' + id + ': expected first phrase ア');
  }
  const targetMoras = phrases.slice(1).flatMap(phrase => phrase.moras || []);
  if (!targetMoras.length) {
    throw new Error('VOICEVOX carrier query did not return a second target syllable for ' + id + ' (' + katakana + ')');
  }
  const phrase0Duration = carrierMoras.reduce((sum, mora) => sum + moraDuration(mora), 0);
  const pauseMoraDuration = moraDuration(carrierPhrase.pause_mora);
  const startSec = Number(query.prePhonemeLength || 0) + phrase0Duration + pauseMoraDuration;
  const targetMoraDuration = targetMoras.reduce((sum, mora) => sum + moraDuration(mora), 0);
  const durSec = targetMoraDuration + Number(query.postPhonemeLength || 0);
  if (!Number.isFinite(startSec) || !Number.isFinite(durSec) || durSec <= 0) {
    throw new Error('Invalid VOICEVOX mora timing for ' + id + ': start=' + startSec + ', duration=' + durSec);
  }
  return { startSec, durSec };
}
async function synthesize(text, speakerId, output, isKana = false, targetKana = '', id = '') {
  const qurl = new URL('/audio_query', ENGINE);
  qurl.searchParams.set('text', text);
  qurl.searchParams.set('speaker', String(speakerId));
  const query = await json(qurl, { method: 'POST' });
  let clipWindow = null;
  if (isKana) {
    query.speedScale = 0.90;
    query.pitchScale = -0.02;
    query.intonationScale = 1.05;
    query.prePhonemeLength = 0.08;
    query.postPhonemeLength = 0.22;
    query.outputSamplingRate = 44100;
    clipWindow = validateKanaQuery(query, targetKana, id);
  }
  const surl = new URL('/synthesis', ENGINE);
  surl.searchParams.set('speaker', String(speakerId));
  const response = await fetch(surl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(query) });
  if (!response.ok) throw new Error('Synthesis failed: ' + (await response.text()).slice(0, 500));
  fs.writeFileSync(output, Buffer.from(await response.arrayBuffer()));
  return clipWindow;
}
// Measure peak after the low-pass stage so final output normalizes to -12 dBFS.
function kanaOutputFilter(wavs) {
  const peakValues = wavs.map(file => {
    const measured = run('ffmpeg', ['-hide_banner','-nostats','-i',file,'-af','lowpass=f=7500,volumedetect','-f','null','-']);
    const match = (measured.stderr || '').match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
    if (!match) throw new Error('Could not measure kana source peak: ' + file);
    return Number(match[1]);
  });
  const peakDb = Math.max(...peakValues);
  const gainDb = Number.isFinite(peakDb) ? -12 - peakDb : 0;
  const durations = wavs.map(file => {
    const measured = spawnSync('ffprobe', ['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',file], { cwd: ROOT, encoding: 'utf8' });
    if (measured.status !== 0) throw new Error('ffprobe duration failed: ' + file);
    return Number(measured.stdout.trim());
  });
  const totalDuration = durations.reduce((sum, value) => sum + value, 0) + Math.max(0, wavs.length - 1) * 0.28 + 0.10;
  const fadeStart = Math.max(0, totalDuration - 0.03);
  console.log('Kana peak target=-12dBFS source_peak=' + peakDb.toFixed(2) + 'dBFS gain=' + gainDb.toFixed(2) + 'dB');
  return 'lowpass=f=7500,volume=' + gainDb.toFixed(2) + 'dB,afade=t=out:st=' + fadeStart.toFixed(3) + ':d=0.03';
}
function makeMp3(wavs, output, isKana = false) {
  const args = ['-y'];
  wavs.forEach(file => args.push('-i', file));
  const outputFilter = isKana
    ? kanaOutputFilter(wavs)
    : 'aresample=44100,aformat=sample_rates=44100:channel_layouts=mono,adelay=50:all=1,apad=pad_dur=0.05,loudnorm=I=-20:TP=-2:LRA=7,alimiter=limit=0.89:level=false:attack=5:release=50';
  if (wavs.length === 1) {
    args.push('-af', outputFilter, '-map_metadata', '-1', '-vn', '-codec:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-ac', '1', output);
  } else {
    const filters = [];
    for (let i = 0; i < wavs.length; i++) {
      filters.push('[' + i + ':a]aresample=44100,aformat=sample_rates=44100:channel_layouts=mono,asetpts=PTS-STARTPTS[a' + i + ']');
      if (i < wavs.length - 1) filters.push('anullsrc=r=44100:cl=mono:d=0.28[s' + i + ']');
    }
    const chain = [];
    for (let i = 0; i < wavs.length; i++) {
      chain.push('[a' + i + ']');
      if (i < wavs.length - 1) chain.push('[s' + i + ']');
    }
    filters.push(chain.join('') + 'concat=n=' + (wavs.length * 2 - 1) + ':v=0:a=1[joined]');
    filters.push('[joined]' + outputFilter + '[out]');
    args.push('-filter_complex', filters.join(';'), '-map', '[out]', '-map_metadata', '-1', '-vn', '-codec:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-ac', '1', output);
  }
  run('ffmpeg', args);
}
function makeKanaMp3(wav, output, clipWindow) {
  const trimStart = Math.max(0, clipWindow.startSec - 0.03);
  const trimEnd = clipWindow.startSec + clipWindow.durSec;
  const clipDuration = trimEnd - trimStart;
  const fadeOutStart = Math.max(0, clipDuration - 0.03);
  const base = 'atrim=start=' + trimStart.toFixed(6) + ':end=' + trimEnd.toFixed(6) +
    ',asetpts=PTS-STARTPTS,lowpass=f=7500,afade=t=in:st=0:d=0.015,afade=t=out:st=' +
    fadeOutStart.toFixed(6) + ':d=0.03';
  const measured = run('ffmpeg', ['-hide_banner','-nostats','-i',wav,'-af',base + ',volumedetect','-f','null','-']);
  const match = (measured.stderr || '').match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
  if (!match) throw new Error('Could not measure cropped kana peak for ' + output);
  const peakDb = Number(match[1]);
  const gainDb = -12 - peakDb;
  if (!Number.isFinite(gainDb)) throw new Error('Invalid linear peak gain for ' + output);
  console.log('Kana crop start=' + trimStart.toFixed(3) + 's end=' + trimEnd.toFixed(3) +
    's peak=' + peakDb.toFixed(2) + 'dBFS gain=' + gainDb.toFixed(2) + 'dB');
  run('ffmpeg', ['-y','-i',wav,'-af',base + ',volume=' + gainDb.toFixed(2) + 'dB',
    '-map_metadata','-1','-vn','-codec:a','libmp3lame','-b:a','128k','-ar','44100','-ac','1',output]);
}
async function main() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio-manifest.json'), 'utf8'));
  const manifestEntryCount = Object.keys(manifest.entries || {}).length;
  if (process.env.GENERATE_MISSING_ONLY === '1' && manifestEntryCount !== 389) throw new Error('Full-site manifest must contain exactly 389 entries; found ' + manifestEntryCount);
  const requestedIds = String(process.env.TARGET_AUDIO_IDS || '').split(',').map(x => x.trim()).filter(Boolean);
  const requestedSet = new Set(requestedIds);
  if (requestedSet.size !== requestedIds.length) throw new Error('TARGET_AUDIO_IDS contains duplicate IDs');
  const missingOnly = process.env.GENERATE_MISSING_ONLY === '1';
  const industryOnly = process.env.GENERATE_INDUSTRY_ONLY === '1';
  if (industryOnly && (requestedIds.length !== 50 || requestedIds.some(id => !/^v(?:16[1-9]|1[7-9][0-9]|20[0-9]|210)$/.test(id)))) throw new Error('Industry-only generation requires the exact v161-v210 ID set.');
  // Phase 3: short-reading VOICEVOX assets use the same guarded generator and MP3 normalization pipeline.
const selected = Object.entries(manifest.entries || {}).filter(([id, entry]) => {
    if (requestedIds.length) return requestedSet.has(id);
    if (missingOnly) return entry.lesson !== '基础假名' && entry.src && !fs.existsSync(path.join(ROOT, entry.src));
    return TARGET.has(entry.lesson);
  });
  const expectedCounts = {'第8课':24,'第9课':41,'第10课':31,'基础假名':104};
  const defaultExpected = requestedIds.length || [...TARGET].reduce((sum, lesson) => sum + (expectedCounts[lesson] || 0), 0);
  const expectedCount = Number(process.env.EXPECTED_AUDIO_COUNT || defaultExpected);
  if (!expectedCount || selected.length !== expectedCount) throw new Error('Expected ' + expectedCount + ' selected entries, found ' + selected.length);
  if (requestedIds.length && selected.length !== requestedSet.size) throw new Error('One or more TARGET_AUDIO_IDS were not found in the manifest');
  if (missingOnly && selected.some(([id, entry]) => id.startsWith('kana_') || entry.lesson === '基础假名')) throw new Error('Missing-only batch must never select frozen kana assets');
  if (missingOnly && selected.some(([, entry]) => fs.existsSync(path.join(ROOT, entry.src)))) throw new Error('Missing-only batch selected an existing asset; refusing to overwrite');
  fs.mkdirSync(TMP, { recursive: true });
  const speakers = await json(new URL('/speakers', ENGINE));
  const voice = resolveStyleId(speakers, Number(process.env.VOICEVOX_PRIMARY_ID || 16), Number(process.env.VOICEVOX_FALLBACK_ID || 2));
  console.log('VOICEVOX full-site voice=' + voice.name + ' ' + voice.style + ' (' + voice.id + '); fallback=2 only when style 16 is unavailable; native audio_query mora fields are preserved.');
  const forceIds = new Set(String(process.env.FORCE_AUDIO_IDS || '').split(',').map(x => x.trim()).filter(Boolean));
  let generated = 0, skipped = 0;
  for (const [id, entry] of selected) {
    const allowedPath = entry.lesson === '基础假名' ? /^audio\/kana\/kana_[a-z0-9_]+\.mp3$/ : entry.lesson === '食品製造業' ? /^audio\/industry\/word_v(?:16[1-9]|1[7-9][0-9]|20[0-9]|210)\.mp3$/ : /^audio\/(?:lesson(?:0[1-9]|10)|reading|listening|verbs|ch[123])\/.+\.mp3$/;
    if (!entry.src || !allowedPath.test(entry.src) || entry.src.includes('..')) throw new Error('Unsafe audio path for ' + id);
    if (entry.lesson === '基础假名' && !id.startsWith('kana_')) throw new Error('Unexpected kana audio ID: ' + id);
    if (missingOnly && entry.lesson === '基础假名') throw new Error('Frozen kana audio cannot be regenerated: ' + id);
    const output = path.join(ROOT, entry.src);
    if (process.env.SKIP_EXISTING_AUDIO === '1' && fs.existsSync(output) && !forceIds.has(id)) { skipped++; console.log('SKIP EXISTING (protected): ' + id + ' -> ' + entry.src); continue; }
    fs.mkdirSync(path.dirname(output), { recursive: true });
    if (industryOnly && (entry.lesson !== '食品製造業' || fs.existsSync(output))) throw new Error('Industry generation refuses non-industry IDs or any existing MP3: ' + id);
    // In full-site missing-only mode, existence alone is authoritative: never touch an existing MP3, regardless of size.
    if (missingOnly && fs.existsSync(output)) { skipped++; console.log('SKIP EXISTING (frozen): ' + id + ' -> ' + entry.src); continue; }
    if (fs.existsSync(output) && fs.statSync(output).size > 1000 && process.env.FORCE_AUDIO !== '1' && !forceIds.has(id)) { skipped++; continue; }
    const isKana = entry.lesson === '基础假名';
    const rawSource = String(entry.reading || entry.text || '').trim();
    const source = isKana ? toKatakana(String(entry.text || rawSource)) : rawSource;
    if (!source) throw new Error('Missing Japanese text for ' + id);
    const dialogue = entry.category === '双人对话';
    const segments = dialogue
      ? source.split(String.fromCharCode(10)).map(x => x.trim()).filter(Boolean).map(x => /[。！？.!?]$/.test(x) ? x : x + '。')
      : [source.split(String.fromCharCode(10)).join('。')];
    if (isKana) {
      const wav = path.join(TMP, id + '-carrier.wav');
      const clipWindow = await synthesize('ア　' + source, kanaPrimary.id, wav, true, source, id);
      makeKanaMp3(wav, output, clipWindow);
    } else {
      const wavs = [];
      for (let i = 0; i < segments.length; i++) {
        const wav = path.join(TMP, id + '-' + i + '.wav');
        const selectedVoice = entry.speaker ? resolveNamedStyle(speakers, entry.speaker) : voice;
        await synthesize(segments[i], selectedVoice.id, wav, false, '', id);
        wavs.push(wav);
      }
      makeMp3(wavs, output, false);
    }
    const size = fs.statSync(output).size;
    if (size < 1000) throw new Error('Generated MP3 too small for ' + id);
    generated++;
    console.log('[' + (generated + skipped) + '/' + selected.length + '] ' + id + ' -> ' + entry.src + ' (' + size + ' bytes)');
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('BATCH COMPLETE generated=' + generated + ' skipped=' + skipped + ' total=' + selected.length);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
