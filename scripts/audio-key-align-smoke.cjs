'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); }
  catch { res.writeHead(400); res.end('Bad request'); return; }
  const relative = pathname === '/' ? 'index.html' : (pathname.startsWith('/') ? pathname.slice(1) : pathname);
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(error.code === 'ENOENT' ? 404 : 500); res.end('Not found'); return; }
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  });
});
function assert(ok, message) { if (!ok) throw new Error(message); }

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') pageErrors.push(message.text()); });
  try {
    await page.addInitScript(() => {
      const key = 'jpStudyApp_v1';
      const current = JSON.parse(localStorage.getItem(key) || '{}');
      current.lessonStatus = { ...(current.lessonStatus || {}), 'n5-l08': 'review', 'n5-l09': 'in_progress', 'n5-l10': 'in_progress' };
      localStorage.setItem(key, JSON.stringify(current));
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.KOTONOHA_WORDS && window.KotonohaAudio && window.__KOTONOHA_TEST__ && window.KOTONOHA_V2);
    await page.evaluate(() => window.KOTONOHA_V2.showView('course'));
    const expected = { 'n5-l08': 24, 'n5-l09': 41, 'n5-l10': 31 };
    let total = 0;
    for (const [lessonId, count] of Object.entries(expected)) {
      await page.evaluate(id => window.__KOTONOHA_TEST__.openLesson(id), lessonId);
      await page.locator('#koto-course-detail-mount .koto-course-tabs button[data-course-tab="grammar"]').click();
      const buttons = page.locator('#modalContent .lesson-audio-library button[data-audio-entry]');
      const actual = await buttons.count();
      assert(actual === count, lessonId + ': expected ' + count + ' explicit-ID audio buttons, found ' + actual);
      for (let index = 0; index < actual; index++) {
        const button = buttons.nth(index);
        const entryId = await button.getAttribute('data-audio-entry');
        const before = await page.evaluate(() => KotonohaAudio.getDiagnostics().fallbackCount);
        console.log('TRY AUDIO BUTTON: ' + lessonId + ' ' + entryId);
        await button.click();
        try {
          await page.waitForFunction(id => {
            const d = KotonohaAudio.getDiagnostics();
            return d.lastEntryId === id && ['playing','ended','error'].includes(d.lastPlaybackEvent);
          }, entryId, { timeout: 7000 });
        } catch (error) {
          const failedDiagnostics = await page.evaluate(() => KotonohaAudio.getDiagnostics());
          throw new Error('Playback event did not settle for ' + lessonId + ' ' + entryId + ': ' + JSON.stringify(failedDiagnostics));
        }
        await page.waitForTimeout(80);
        const diagnostics = await page.evaluate(() => KotonohaAudio.getDiagnostics());
        assert(diagnostics.lastEntryId === entryId, lessonId + ': wrong manifest entry for ' + entryId + ': ' + JSON.stringify(diagnostics));
        assert(['playing','ended'].includes(diagnostics.lastPlaybackEvent), lessonId + ': MP3 playback failed for ' + entryId + ': ' + JSON.stringify(diagnostics));
        assert(!String(diagnostics.lastStatus).includes('待补'), lessonId + ': fallback status shown for ' + entryId);
        assert(diagnostics.fallbackCount === before, lessonId + ': fallback triggered for ' + entryId);
        const playbackPath=diagnostics.lastSrc?new URL(diagnostics.lastSrc,'http://127.0.0.1').pathname:'';
        assert(playbackPath.startsWith('/audio/lesson' + lessonId.slice(-2) + '/'), lessonId + ': wrong MP3 path for ' + entryId + ': ' + diagnostics.lastSrc);
        total++;
      }
      console.log('LESSON AUDIO PASS: ' + lessonId + ' — ' + actual + '/' + count + ' buttons played their exact manifest MP3 without fallback.');
    }
    assert(total === 96, 'Expected 96 total audio buttons, tested ' + total);
    assert(pageErrors.length === 0, 'Browser errors: ' + pageErrors.join(' | '));
    console.log('EXHAUSTIVE AUDIO KEY ALIGNMENT PASS: ' + total + '/96 buttons clicked, exact IDs and lesson MP3 paths verified, 0 fallback prompts, 0 fallback invocations, 0 browser errors.');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
