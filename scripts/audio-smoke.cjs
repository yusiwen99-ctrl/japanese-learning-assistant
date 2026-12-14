'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'audio-manifest.json'), 'utf8'));
const entries = Object.entries(manifest.entries || {});
const pendingN5LessonEntries = entries.filter(([id]) => /^(example|dialogue)_n5_l(1[1-9]|2[0-5])_/.test(id));
const shippedEntries = entries.filter(([id]) => !/^(example|dialogue)_n5_l(1[1-9]|2[0-5])_/.test(id));
const expected = shippedEntries.map(([, entry]) => entry.src);
const kanaEntries = entries.filter(([, entry]) => entry.lesson === '基础假名');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function listActualFiles(dir = 'audio') {
  const absolute = path.join(root, dir);
  return fs.readdirSync(absolute, { withFileTypes: true }).flatMap(item => {
    const relative = path.posix.join(dir, item.name);
    if (item.isDirectory()) return listActualFiles(relative);
    return item.isFile() && item.name.toLowerCase().endsWith('.mp3') ? [relative] : [];
  });
}

function createServer() {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.mp3': 'audio/mpeg'
  };
  return http.createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    } catch {
      res.writeHead(400).end('Bad request');
      return;
    }
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const file = path.resolve(root, relative);
    if (file !== root && !file.startsWith(root + path.sep)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Not found');
        return;
      }
      res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(data);
    });
  });
}

async function main() {
  const requireReadingAudio = process.env.REQUIRE_READING_AUDIO === '1';
  const readingEntries = entries.filter(([id]) => /^reading(?:02_[1-5]|03_[1-3]|0[4-9]_[1-6])$/.test(id));
  const includeReadingAudio = requireReadingAudio || fs.existsSync(path.join(root, 'audio/reading/jr_osaka_01.mp3'));
  const includeChapter1Audio = process.env.REQUIRE_CHAPTER1_AUDIO === '1' || fs.existsSync(path.join(root, 'audio/ch1/01_01.mp3'));
  const chapter23Entries = entries.filter(([id]) => /^ch[23]_0[1-3]_s[1-4]$/.test(id));
  const includeChapter23Audio = process.env.REQUIRE_CHAPTER23_AUDIO === '1' || fs.existsSync(path.join(root, 'audio/ch2/01_01.mp3'));
  const chapter1Entries = entries.filter(([id]) => /^ch1_0[1-3]_(?:s[1-4]|q|a|b)$/.test(id));
  const expectedPhysicalCount = 439 + (includeReadingAudio ? 44 : 0) + (includeChapter1Audio ? 21 : 0) + (includeChapter23Audio ? 24 : 0);
  assert(shippedEntries.length === 528 && pendingN5LessonEntries.length === 105, 'Expected 528 shipped manifest entries plus 105 registered N5 lesson 11-25 mappings; found ' + shippedEntries.length + ' shipped and ' + pendingN5LessonEntries.length + ' pending');
  assert(pendingN5LessonEntries.every(([id, entry]) => entry && entry.src && entry.text && /^audio\/lesson(1[1-9]|2[0-5])\//.test(entry.src)), 'N5 lesson 11-25 pending manifest mappings must include text and lesson-specific audio paths');
  assert(new Set(pendingN5LessonEntries.map(([, entry]) => entry.src)).size === 105, 'N5 lesson 11-25 pending audio paths must be unique');
  assert(chapter1Entries.length === 21, 'Expected 21 Chapter 1 multi-role audio entries');
  assert(chapter23Entries.length === 24, 'Expected all 24 Chapter 2/3 independent reading audio entries');
  assert(readingEntries.length === 44, 'Expected 44 free-culture reading audio manifest entries');
  assert(kanaEntries.length === 104, 'Expected all 104 basic kana manifest entries, found ' + kanaEntries.length);
  const allowedAudioPath = src => {
    if (typeof src !== 'string' || !src.startsWith('audio/') || !src.endsWith('.mp3') || src.includes('..')) return false;
    const folder = src.split('/')[1];
    return /^lesson(0[1-9]|10)$/.test(folder) || ['listening', 'verbs', 'kana', 'industry', 'reading', 'ch1', 'ch2', 'ch3'].includes(folder);
  };
  assert(expected.every(allowedAudioPath), 'Manifest contains an invalid full-site audio path');
  const industryEntries = entries.filter(([, entry]) => entry && entry.lesson === '食品製造業');
  assert(industryEntries.length === 50, 'Expected exactly 50 food-manufacturing audio manifest entries');
  assert(industryEntries.every(([id, entry]) => /^v(?:16[1-9]|1[7-9][0-9]|20[0-9]|210)$/.test(id) && entry.src === 'audio/industry/word_' + id + '.mp3'),
    'Food-manufacturing audio IDs and paths must match one-to-one');

  assert(new Set(expected).size === 528, 'Expected 528 unique shipped audio src paths across the full manifest');
  const shippedExpected = expected.filter(src => (includeReadingAudio || !src.startsWith('audio/reading/')) && (includeChapter1Audio || !src.startsWith('audio/ch1/')) && (includeChapter23Audio || (!src.startsWith('audio/ch2/') && !src.startsWith('audio/ch3/'))));
  for (const src of shippedExpected) {
    const file = path.join(root, src);
    assert(fs.existsSync(file) && fs.statSync(file).isFile() && fs.statSync(file).size > 0, 'Missing or zero-byte manifest MP3: ' + src);
  }
  console.log('FULL-SITE FILE CHECK PASSED: all ' + shippedExpected.length + '/' + shippedExpected.length + ' selected manifest MP3 assets exist and are non-zero.');

  const actual = listActualFiles().sort();
  const expectedSorted = shippedExpected.slice().sort();
  assert(actual.length === expectedPhysicalCount, 'Expected exactly ' + expectedPhysicalCount + ' physical MP3 files under audio/, found ' + actual.length);
  assert(JSON.stringify(actual) === JSON.stringify(expectedSorted),
    'Physical MP3 paths do not exactly match all manifest src paths.\\nMissing: ' +
    expectedSorted.filter(src => !actual.includes(src)).join(', ') +
    '\\nExtra: ' + actual.filter(src => !expectedSorted.includes(src)).join(', '));
  console.log('FULL-SITE PATH CHECK PASSED: physical MP3 set exactly matches all ' + expectedSorted.length + ' selected manifest paths.');


  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    for (const src of shippedExpected) {
      const response = await fetch(base + '/' + src);
      assert(response.status === 200, 'Audio HTTP ' + response.status + ': ' + src);
      const bytes = await response.arrayBuffer();
      assert(bytes.byteLength > 0, 'HTTP returned empty audio body: ' + src);
      assert((response.headers.get('content-type') || '').startsWith('audio/mpeg'), 'Wrong MIME type for ' + src);
    }
    console.log('FULL-SITE HTTP CHECK PASSED: all ' + shippedExpected.length + ' manifest MP3 paths return 200 with non-empty audio/mpeg bodies.');

    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.KotonohaAudio && window.__KOTONOHA_TEST__ && document.getElementById('audioSpeedControls'));
    const lessonChecks = [
      ['n5-l08', '第8课', 'きれい'],
      ['n5-l09', '第9课', 'から'],
      ['n5-l10', '第10课', '数量词']
    ];
    for (const [lessonId, label, expectedText] of lessonChecks) {
      await page.evaluate(id => window.__KOTONOHA_TEST__.openLesson(id), lessonId);
      const text = await page.locator('#modalContent').innerText();
      assert(text.includes(expectedText), label + ' page content did not render expected text: ' + expectedText);
    }
    console.log('PAGE CHECK PASSED: lesson 8, 9, and 10 course content rendered.');

    const samples = [];
    for (const n of [8, 9, 10]) {
      const lesson = '第' + n + '课';
      const group = entries.filter(([, entry]) => entry.lesson === lesson);
      const picks = [
        group.find(([id]) => /^v\d+$/.test(id)),
        group.find(([, entry]) => entry.category === '核心例句'),
        group.find(([, entry]) => entry.category === '双人对话'),
        group.find(([, entry]) => entry.category === '盲听')
      ];
      assert(picks.every(Boolean), lesson + ' missing vocabulary/example/dialogue/listening audio sample');
      samples.push(...picks);
    }

    for (const [id, entry] of samples) {
      const result = await page.evaluate(async ({ src, rate }) => {
        const audio = new Audio(src);
        audio.preload = 'auto';
        const loaded = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Audio load timeout: ' + src)), 10000);
          audio.addEventListener('loadedmetadata', () => { clearTimeout(timeout); resolve(true); }, { once: true });
          audio.addEventListener('error', () => { clearTimeout(timeout); reject(new Error('Audio decode/load error: ' + src)); }, { once: true });
          audio.load();
        });
        audio.playbackRate = rate;
        await audio.play();
        await new Promise(resolve => setTimeout(resolve, 180));
        const playing = !audio.paused && !audio.error;
        const details = { loaded, duration: audio.duration, readyState: audio.readyState, playbackRate: audio.playbackRate, playing };
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        return details;
      }, { src: '/' + entry.src, rate: 1 });
      assert(result.loaded && result.duration > 0 && result.readyState >= 2 && result.playing,
        'Audio playback failed for ' + id + ': ' + JSON.stringify(result));
    }
    console.log('PLAYBACK CHECK PASSED: 12 representative vocabulary/example/dialogue/listening clips (4 per lesson) decoded and played.');
    if (includeReadingAudio) for (const [id, entry] of readingEntries) {
      const result = await page.evaluate(async src => {
        const audio = new Audio(src);
        audio.preload = 'auto';
        const loaded = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Reading audio load timeout: ' + src)), 10000);
          audio.addEventListener('loadedmetadata', () => { clearTimeout(timeout); resolve(true); }, { once: true });
          audio.addEventListener('error', () => { clearTimeout(timeout); reject(new Error('Reading audio decode error: ' + src)); }, { once: true });
          audio.load();
        });
        audio.playbackRate = 0.8;
        await audio.play();
        await new Promise(resolve => setTimeout(resolve, 180));
        const result = {loaded,duration:audio.duration,rate:audio.playbackRate,playing:!audio.paused&&!audio.error};
        audio.pause();audio.removeAttribute('src');audio.load();return result;
      }, '/' + entry.src);
      assert(result.loaded && result.duration > 0 && result.rate === 0.8 && result.playing, 'Free-culture reading VOICEVOX playback failed for ' + id + ': ' + JSON.stringify(result));
    }
    if (includeReadingAudio) console.log('READING AUDIO CHECK PASSED: all 44 free-culture VOICEVOX clips decoded and played at 0.8x.');
    if (includeChapter23Audio) for (const [id, entry] of chapter23Entries) {
      const result = await page.evaluate(async src => { const audio = new Audio(src); audio.preload='auto'; const loaded = await new Promise((resolve,reject)=>{ const timeout=setTimeout(()=>reject(new Error('Chapter 2/3 audio load timeout: '+src)),10000); audio.addEventListener('loadedmetadata',()=>{clearTimeout(timeout);resolve(true)},{once:true}); audio.addEventListener('error',()=>{clearTimeout(timeout);reject(new Error('Chapter 2/3 audio decode error: '+src))},{once:true}); audio.load(); }); audio.playbackRate=0.8; await audio.play(); await new Promise(resolve=>setTimeout(resolve,120)); const result={loaded,duration:audio.duration,rate:audio.playbackRate,playing:!audio.paused&&!audio.error}; audio.pause(); audio.removeAttribute('src'); audio.load(); return result; }, '/' + entry.src);
      assert(result.loaded&&result.duration>0&&result.rate===0.8&&result.playing,'Chapter 2/3 VOICEVOX playback failed for '+id+': '+JSON.stringify(result));
    }
    if (includeChapter23Audio) console.log('CHAPTER 2/3 AUDIO CHECK PASSED: all 24 new VOICEVOX clips decoded and played at 0.8x.');
    if (includeChapter1Audio) for (const [id, entry] of chapter1Entries) {
      const result = await page.evaluate(async src => {
        const audio = new Audio(src); audio.preload = 'auto';
        const loaded = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Chapter 1 audio load timeout: ' + src)), 10000);
          audio.addEventListener('loadedmetadata', () => { clearTimeout(timeout); resolve(true); }, { once: true });
          audio.addEventListener('error', () => { clearTimeout(timeout); reject(new Error('Chapter 1 audio decode error: ' + src)); }, { once: true });
          audio.load();
        });
        audio.playbackRate = 0.8; await audio.play(); await new Promise(resolve => setTimeout(resolve, 120));
        const result = {loaded,duration:audio.duration,rate:audio.playbackRate,playing:!audio.paused&&!audio.error};
        audio.pause(); audio.removeAttribute('src'); audio.load(); return result;
      }, '/' + entry.src);
      assert(result.loaded && result.duration > 0 && result.rate === 0.8 && result.playing, 'Chapter 1 VOICEVOX playback failed for ' + id + ': ' + JSON.stringify(result));
    }
    if (includeChapter1Audio) console.log('CHAPTER 1 AUDIO CHECK PASSED: all 21 role-specific clips decoded and played at 0.8x.');



    if (await page.locator('#modal').isVisible()) {
      await page.locator('#modal button', { hasText: '关闭' }).click();
      await page.locator('#modal').waitFor({ state: 'hidden' });
    }
    await page.locator('.tabs button[data-page="practice"]').click();
    await page.locator('#listening .practice-switcher button[data-practice-page="vocab"]').click();
    await page.locator('#wordList .word').first().locator('button').click();
    await page.locator('#audioSpeedControls.is-visible').waitFor({ state: 'visible' });
    await page.locator('#audioSpeedControls [data-audio-rate="1"]').click();
    let rate = await page.evaluate(() => window.KotonohaAudio.getRate());
    assert(rate === 1, '1.0x speed control did not set playback rate');
    await page.locator('#audioSpeedControls [data-audio-rate="0.8"]').click();
    rate = await page.evaluate(() => window.KotonohaAudio.getRate());
    const slowAria = await page.locator('#audioSpeedControls [data-audio-rate="0.8"]').getAttribute('aria-pressed');
    assert(rate === 0.8 && slowAria === 'true', '0.8x speed control did not activate');
    await page.locator('#audioSpeedControls [data-audio-rate="0.75"]').click();
    rate = await page.evaluate(() => window.KotonohaAudio.getRate());
    const aria = await page.locator('#audioSpeedControls [data-audio-rate="0.75"]').getAttribute('aria-pressed');
    assert(rate === 0.75 && aria === 'true', '0.75x speed control did not activate');
    await page.locator('#audioSpeedControls [data-audio-rate="1"]').click();
    rate = await page.evaluate(() => window.KotonohaAudio.getRate());
    assert(rate === 1, 'Returning to 1.0x speed did not work');
    await page.evaluate(() => window.KotonohaAudio.stop());
    await page.locator('#audioSpeedControls').waitFor({ state: 'hidden' });
    assert(pageErrors.length === 0, 'Browser runtime errors: ' + pageErrors.join(' | '));
    console.log('SPEED CHECK PASSED: 1.0x -> 0.75x -> 1.0x controls work; no page runtime errors.');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
