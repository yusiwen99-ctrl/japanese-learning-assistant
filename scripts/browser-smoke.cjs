'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const server = http.createServer((req, res) => {
  if (req.url !== '/' && req.url !== '/index.html') {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(html);
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await page.locator('#home').waitFor({ state: 'visible' });
    assert((await page.locator('#homeWords').textContent()).trim() !== '0', 'Home vocabulary count did not initialize');

    for (const pageName of ['courses', 'listening', 'shadowing', 'vocab', 'grammar', 'progress']) {
      await page.locator(`.tabs button[data-page="${pageName}"]`).click();
      await page.locator(`#${pageName}`).waitFor({ state: 'visible' });
    }

    await page.locator('.tabs button[data-page="courses"]').click();
    await page.locator('#lessonList .lesson').first().click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    await page.locator('#modal button', { hasText: '关闭' }).click();

    await page.locator('.tabs button[data-page="vocab"]').click();
    assert(await page.locator('#wordList .word').count() > 0, 'Vocabulary list did not render');
    await page.locator('#search').fill('日本語');
    assert(await page.locator('#wordList .word').count() > 0, 'Vocabulary search returned no matching entries');
    await page.locator('#flashcardFlip').click();
    await page.locator('#flashcardBack').waitFor({ state: 'visible' });

    await page.locator('.tabs button[data-page="grammar"]').click();
    assert(await page.locator('#grammarList .lesson').count() > 0, 'Grammar knowledge list did not render');
    await page.locator('#grammarSearch').fill('から');
    assert(await page.locator('#grammarList .lesson').count() > 0, 'Grammar search did not return the から entry');

    await page.locator('.tabs button[data-page="listening"]').click();
    await page.locator('#listenArea button', { hasText: '开始听力练习' }).click();
    assert(await page.locator('#listenArea button').count() >= 2, 'Listening exercise did not render its answer choices');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('#resumePracticeNotice').waitFor({ state: 'visible' });
    assert((await page.locator('#resumePracticeNotice').innerText()).includes('继续'), 'Saved listening practice did not offer a resume action');

    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('.tile', { hasText: '食品制造业' }).click();
    await page.locator('#industry').waitFor({ state: 'visible' });
    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('.tile', { hasText: '数据备份' }).click();
    await page.locator('#backup').waitFor({ state: 'visible' });
    await page.locator('.tabs button[data-page="progress"]').click();
    await page.locator('#courseProgress').waitFor({ state: 'visible' });

    assert(pageErrors.length === 0, 'Browser runtime errors: ' + pageErrors.join(' | '));
    console.log('Browser smoke test passed: navigation, course modal, vocabulary search/flashcard, grammar search, listening start/resume, industry, backup, and progress.');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
