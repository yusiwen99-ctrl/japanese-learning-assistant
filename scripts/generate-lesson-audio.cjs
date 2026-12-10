#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = process.cwd();
const ENGINE = process.env.VOICEVOX_URL || 'http://127.0.0.1:50021';
const PRIMARY_NAME = process.env.VOICEVOX_PRIMARY || '四国めたん';
const SECONDARY_NAME = process.env.VOICEVOX_SECONDARY || '青山龍星';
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
function toKatakana(value) {
  return String(value).replace(/[\u3041-\u3096]/g, char => String.fromCharCode(char.charCodeAt(0) + 0x60));
}
function expectedKanaPhoneme(id) {
  const romaji = String(id).replace(/^kana_/, '');
  if (romaji === 'n') return { consonant: null, vowel: 'N' };
  if (romaji === 'wo') return { consonant: null, vowel: 'o' };
  const overrides = { shi: 'sh', chi: 'ch', tsu: 'ts', fu: 'f', ji: 'j', di: 'j', du: 'z' };
  const vowel = romaji.slice(-1);
  const consonant = overrides[romaji] || romaji.slice(0, -1);
  if (!'aeiou'.includes(vowel) || !consonant) {
    if ('aeiou'.includes(romaji)) return { consonant: null, vowel: romaji };
    throw new Error('No kana phoneme mapping for ' + id);
  }
  return { consonant, vowel };
}
function validateKanaQuery(query, katakana, expected, id) {
  const moras = (query.accent_phrases || []).flatMap(phrase => phrase.moras || []);
  if (moras.length !== 1) throw new Error('VOICEVOX mora count mismatch for ' + id + ': expected 1, got ' + moras.length);
  const mora = moras[0];
  const actualConsonant = mora.consonant || null;
  const actualVowel = String(mora.vowel || '');
  if (actualConsonant !== expected.consonant || actualVowel !== expected.vowel) {
    throw new Error('VOICEVOX phoneme mismatch for ' + id + ' (' + katakana + '): expected consonant=' + expected.consonant + ', vowel=' + expected.vowel + '; got text=' + mora.text + ', consonant=' + actualConsonant + ', vowel=' + actualVowel);
  }
}
async function synthesize(text, speakerId, output, isKana = false, expected = null, id = '') {
  const qurl = new URL('/audio_query', ENGINE);
  qurl.searchParams.set('text', text);
  qurl.searchParams.set('speaker', String(speakerId));
  const query = await json(qurl, { method: 'POST' });
  if (isKana) {
    validateKanaQuery(query, text, expected, id);
    query.speedScale = 0.90;
    query.pitchScale = -0.02;
    query.intonationScale = 1.05;
    query.prePhonemeLength = 0.08;
    query.postPhonemeLength = 0.22;
    query.outputSamplingRate = 44100;
  }
  const surl = new URL('/synthesis', ENGINE);
  surl.searchParams.set('speaker', String(speakerId));
  const response = await fetch(surl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(query) });
  if (!response.ok) throw new Error('Synthesis failed: ' + (await response.text()).slice(0, 500));
  fs.writeFileSync(output, Buffer.from(await response.arrayBuffer()));
}
// Measure peak after the low-pass stage so final output normalizes to -12 dBFS.\nfunction kanaOutputFilter(wavs) {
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
async function main() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio-manifest.json'), 'utf8'));
  const requestedIds = String(process.env.TARGET_AUDIO_IDS || '').split(',').map(x => x.trim()).filter(Boolean);
  const requestedSet = new Set(requestedIds);
  if (requestedSet.size !== requestedIds.length) throw new Error('TARGET_AUDIO_IDS contains duplicate IDs');
  const selected = Object.entries(manifest.entries || {}).filter(([id, e]) => TARGET.has(e.lesson) && (!requestedIds.length || requestedSet.has(id)));
  const expectedCounts = {'第8课':24,'第9课':41,'第10课':31,'基础假名':104};
  const expectedCount = requestedIds.length || [...TARGET].reduce((sum, lesson) => sum + (expectedCounts[lesson] || 0), 0);
  if (!expectedCount || selected.length !== expectedCount) throw new Error('Expected ' + expectedCount + ' selected entries, found ' + selected.length);
  if (requestedIds.length && selected.some(([id, entry]) => !id.startsWith('kana_') || entry.lesson !== '基础假名')) throw new Error('TARGET_AUDIO_IDS may select only foundation kana entries');
  if (requestedIds.length && selected.length !== requestedSet.size) throw new Error('One or more TARGET_AUDIO_IDS were not found in the target lesson');
  fs.mkdirSync(TMP, { recursive: true });
  const speakers = await json(new URL('/speakers', ENGINE));
  const primary = resolveStyle(speakers, PRIMARY_NAME);
  const secondary = resolveStyle(speakers, SECONDARY_NAME);
  const kanaPrimary = resolveStyleId(speakers, Number(process.env.VOICEVOX_PRIMARY_ID || 16), Number(process.env.VOICEVOX_FALLBACK_ID || 2));
  console.log('VOICEVOX lesson primary=' + primary.name + ' (' + primary.id + '), secondary=' + secondary.name + ' (' + secondary.id + ')');
  console.log('VOICEVOX kana voice=' + kanaPrimary.name + ' ' + kanaPrimary.style + ' (' + kanaPrimary.id + '); phoneme validation=enabled; target peak=-12 dBFS');
  const forceIds = new Set(String(process.env.FORCE_AUDIO_IDS || '').split(',').map(x => x.trim()).filter(Boolean));
  let generated = 0, skipped = 0;
  for (const [id, entry] of selected) {
    const allowedPath = entry.lesson === '基础假名' ? /^audio\/kana\/kana_[a-z0-9_]+\.mp3$/ : /^audio\/lesson(08|09|10)\/.+\.mp3$/;
    if (!entry.src || !allowedPath.test(entry.src) || entry.src.includes('..')) throw new Error('Unsafe audio path for ' + id);
    if (entry.lesson === '基础假名' && !id.startsWith('kana_')) throw new Error('Unexpected kana audio ID: ' + id);
    const output = path.join(ROOT, entry.src);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    if (fs.existsSync(output) && fs.statSync(output).size > 1000 && process.env.FORCE_AUDIO !== '1' && !forceIds.has(id)) { skipped++; continue; }
    const isKana = entry.lesson === '基础假名';
    const rawSource = String(entry.reading || entry.text || '').trim();
    const source = isKana ? toKatakana(String(entry.text || rawSource)) : rawSource;
    if (!source) throw new Error('Missing Japanese text for ' + id);
    const dialogue = entry.category === '双人对话';
    const segments = dialogue
      ? source.split(String.fromCharCode(10)).map(x => x.trim()).filter(Boolean).map(x => /[。！？.!?]$/.test(x) ? x : x + '。')
      : [source.split(String.fromCharCode(10)).join('。')];
    const wavs = [];
    for (let i = 0; i < segments.length; i++) {
      const wav = path.join(TMP, id + '-' + i + '.wav');
      await synthesize(segments[i], isKana ? kanaPrimary.id : (dialogue && i % 2 === 1 ? secondary.id : primary.id), wav, isKana, isKana ? expectedKanaPhoneme(id) : null, id);
      wavs.push(wav);
    }
    makeMp3(wavs, output, isKana);
    const size = fs.statSync(output).size;
    if (size < 1000) throw new Error('Generated MP3 too small for ' + id);
    generated++;
    console.log('[' + (generated + skipped) + '/' + selected.length + '] ' + id + ' -> ' + entry.src + ' (' + size + ' bytes)');
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('BATCH COMPLETE generated=' + generated + ' skipped=' + skipped + ' total=' + selected.length);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
