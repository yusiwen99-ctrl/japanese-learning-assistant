'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'audio-manifest.json'), 'utf8'));
const kana = Object.entries(manifest.entries || {}).filter(([id, entry]) => id.startsWith('kana_') && entry.lesson === '基础假名');
const expectedCategories = {'清音':46,'浊音':20,'半浊音':5,'拗音':33};
const actualCategories = {};
const expectedPaths = [];
function assert(ok, message) { if (!ok) throw new Error(message); }
assert(kana.length === 104, 'Expected 104 kana manifest entries, found ' + kana.length);
for (const [id, entry] of kana) {
  assert(/^kana_[a-z0-9_]+$/.test(id), 'Invalid kana entry ID: ' + id);
  assert(typeof entry.text === 'string' && entry.text.trim(), 'Missing kana text: ' + id);
  assert(typeof entry.src === 'string' && /^audio\/kana\/kana_[a-z0-9_]+\.mp3$/.test(entry.src), 'Invalid kana MP3 path for ' + id + ': ' + entry.src);
  expectedPaths.push(entry.src);
  actualCategories[entry.category] = (actualCategories[entry.category] || 0) + 1;
}
assert(new Set(expectedPaths).size === 104, 'Kana manifest contains duplicate MP3 paths');
for (const [category, count] of Object.entries(expectedCategories)) assert(actualCategories[category] === count, 'Kana category count mismatch for ' + category + ': ' + (actualCategories[category] || 0));
const dir = path.join(root, 'audio', 'kana');
assert(fs.existsSync(dir) && fs.statSync(dir).isDirectory(), 'audio/kana directory is missing');
const actualFiles = fs.readdirSync(dir).filter(name => name.toLowerCase().endsWith('.mp3')).map(name => 'audio/kana/' + name).sort();
const expectedSorted = expectedPaths.slice().sort();
assert(actualFiles.length === 104, 'Expected exactly 104 kana MP3 files, found ' + actualFiles.length);
assert(JSON.stringify(actualFiles) === JSON.stringify(expectedSorted), 'Kana files do not exactly match manifest paths. Missing: ' + expectedSorted.filter(x => !actualFiles.includes(x)).join(', ') + '; extra: ' + actualFiles.filter(x => !expectedSorted.includes(x)).join(', '));
let totalBytes = 0;
for (const src of expectedPaths) {
  const file = path.join(root, src);
  const stat = fs.statSync(file);
  assert(stat.isFile() && stat.size > 1000, 'Missing, empty, or undersized kana MP3: ' + src + ' (' + stat.size + ' bytes)');
  const head = Buffer.alloc(3);
  const fd = fs.openSync(file, 'r');
  fs.readSync(fd, head, 0, 3, 0);
  fs.closeSync(fd);
  const hasId3 = head.toString('ascii') === 'ID3';
  const hasFrameSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
  assert(hasId3 || hasFrameSync, 'File does not have an MP3 header: ' + src);
  totalBytes += stat.size;
}
console.log('KANA AUDIO VERIFY PASSED: 104/104 manifest paths exist; all files >1000 bytes with MP3 headers; categories ' + JSON.stringify(actualCategories) + '; total bytes=' + totalBytes + '.');
