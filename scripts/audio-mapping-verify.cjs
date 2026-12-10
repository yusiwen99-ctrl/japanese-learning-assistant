'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'audio-manifest.json'), 'utf8'));
const app = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8');
const audio = fs.readFileSync(path.join(root, 'assets/audio.js'), 'utf8');
function assert(ok, message) { if (!ok) throw new Error(message); }
const counts = {};
const lessonEntries = {};
for (const [id, entry] of Object.entries(manifest.entries || {})) {
  const match = String(entry.lesson || '').match(/^第(\d+)课$/);
  if (!match) continue;
  const n = Number(match[1]);
  if (n < 1 || n > 10) continue;
  (lessonEntries[n] ||= []).push({id,entry});
  counts[n]=(counts[n]||0)+1;
}
const expected = {1:27,2:27,3:22,4:21,5:20,6:21,7:18,8:24,9:41,10:31};
for (let n=1;n<=10;n++) assert(counts[n]===expected[n], 'Lesson '+n+' manifest count mismatch: '+(counts[n]||0)+' / '+expected[n]);
let staticCount=0, directTtsCount=0;
for (let n=1;n<=7;n++) {
  const folder=path.join(root,'audio','lesson'+String(n).padStart(2,'0'));
  const files=fs.existsSync(folder)?fs.readdirSync(folder).filter(x=>x.toLowerCase().endsWith('.mp3')):[];
  assert(files.length===0,'Lesson '+n+' unexpectedly has static MP3s; review direct-TTS routing.');
  directTtsCount+=lessonEntries[n].length;
}
for (let n=8;n<=10;n++) {
  for (const {id,entry} of lessonEntries[n]) {
    assert(typeof entry.src==='string' && /^audio\/lesson(08|09|10)\/.+\.mp3$/.test(entry.src),'Invalid lesson '+n+' path for '+id);
    assert(typeof entry.text==='string' && entry.text.trim(),'Missing Japanese audio text for '+id);
    const file=path.join(root,entry.src);
    assert(fs.existsSync(file) && fs.statSync(file).isFile() && fs.statSync(file).size>1000,'Missing or undersized lesson audio '+entry.src);
    staticCount++;
  }
}
assert(staticCount===96,'Expected 96 existing static lesson 8-10 MP3 files, found '+staticCount);
assert(app.includes('window.KotonohaAudio.playEntry(String(id),null,button,String(t||\'\'))'),'app.js no longer forwards entry ID and Japanese text to playEntry');
assert(app.includes('data-audio-entry=') && app.includes('data-audio-text=') && app.includes('escapeAudioHtml(title)'),'lesson audio buttons do not pass exact entry ID and displayed Japanese text');
assert(audio.includes("/^第[1-7]课$/.test(String(entry.lesson||''))") && audio.includes('return speakFallback(phrase,target,token);'),'lessons 1-7 do not use synchronous direct TTS fallback');
assert(audio.includes('function primeSpeechSynthesis()') && audio.includes('synth.speak(unlock);synth.cancel();'),'iOS speech synthesis is not primed in the click capture stack');
console.log('AUDIO MAPPING VERIFY PASSED: lessons 1-10 manifest counts=' + JSON.stringify(counts) + '; lessons 1-7 direct synchronous TTS entries=' + directTtsCount + '; lessons 8-10 exact static MP3 mappings=' + staticCount + '/96; Japanese text parameters and iOS speech priming verified.');
