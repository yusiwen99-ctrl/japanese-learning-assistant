'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const n4Curriculum = JSON.parse(fs.readFileSync(path.join(root, 'curriculum_n4.json'), 'utf8'));
assert(n4Curriculum.length === 5 && n4Curriculum.every(lesson => lesson.overallLessonNumber === 25 + Number(lesson.id.slice(-2)) && lesson.questions?.length >= 9 && lesson.examples?.[0]?.ja?.split('\n').length >= 10 && lesson.sections?.every(section => section.slice(3).length >= 2 && section.slice(3).every(example => example.includes('かな：'))) && lesson.grammar?.every(item => item.n5Comparison && item.commonMistake)), 'N4 Batch 1 smoke fixture is incomplete');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg'
};
const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }
  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(root, relativePath);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500);
      res.end(error.code === 'ENOENT' ? 'Not found' : 'Unable to read file');
      return;
    }
    res.writeHead(200, {
      'content-type': mimeTypes[path.extname(filePath)] || 'application/octet-stream',
      'cache-control': 'no-store'
    });
    res.end(content);
  });
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function visitSection(page, name) {
  await page.waitForFunction(() => typeof window.go === 'function');
  if (['listening', 'shadowing', 'vocab', 'grammar', 'exam'].includes(name)) {
    await visitPracticeSection(page, name);
    return;
  }
  if (['home', 'courses', 'kana', 'progress'].includes(name)) {
    await page.locator(`.tabs button[data-page="${name}"]`).click();
  } else {
    await page.locator('.tabs button[data-page="home"]').tap();
    if (name === 'industry') await page.locator('#home .home-industry-card').click();
    else if (name === 'backup') { await page.locator('.tabs button[data-page="progress"]').click(); await page.locator('.data-center-card').click(); }
    else if (name === 'review') { await page.locator('.tabs button[data-page="progress"]').click(); await page.locator('#progress [data-action="review"]').click(); }
    else throw new Error('Unknown smoke-test section: ' + name);
  }
  await page.locator(`#${name}`).waitFor({ state: 'visible' });
  // Let the existing page transition settle before measuring the rendered layout.
  await page.waitForTimeout(260);
}
async function assertSpeakerSvgButtons(page, selector, description) {
  const result = await page.locator(selector).evaluateAll(nodes => ({
    total: nodes.length,
    missing: nodes.filter(node => !node.querySelector('svg.speaker-icon')).map(node => node.outerHTML.slice(0, 180))
  }));
  assert(result.total > 0, description + ': no playback controls were found');
  assert(result.missing.length === 0, description + ': playback controls missing shared SVG speaker icon: ' + JSON.stringify(result.missing));
}

async function visitPracticeSection(page, name) {
  await page.waitForFunction(() => typeof window.go === 'function');
  await page.locator('.tabs button[data-page="practice"]').click();
  await page.locator('#shadowing').waitFor({ state: 'visible' });
  await page.waitForTimeout(180);
  await page.locator(`#shadowing .practice-switcher button[data-practice-page="${name}"]`).click();
  await page.locator(`#${name}`).waitFor({ state: 'visible' });
  await page.waitForTimeout(260);
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pageErrors = [];
  const stylesheetResponses = [];
  page.on('response', response => {
    if (response.url().includes('/assets/app.css')) {
      stylesheetResponses.push({
        url: response.url(),
        status: response.status(),
        contentType: response.headers()['content-type'] || ''
      });
    }
  });
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    window.__failIndustryLanguageCompletionSave = false;
    window.__failIndustryQuizCompletionSave = false;
    window.__failIndustryListeningCompletionSave = false;
    window.__failIndustrySafetyCompletionSave = false;
    window.__failLessonCompletionSave = false;
    const originalSetItem = Storage.prototype.setItem;
    if (localStorage.getItem('jpStudyApp_v1') === null) {
      originalSetItem.call(localStorage, 'jpStudyApp_v1', JSON.stringify({ lessonStatus: { 'n5-l08': 'review' } }));
    }
    Storage.prototype.setItem = function(key, value) {
      if (key === 'jpStudyApp_v1') {
        const next = JSON.parse(value);
        if (window.__failLessonCompletionSave && next.lessonStatus?.['n5-l09'] === 'completed' && next.lessonStatus?.['n5-l10'] === 'in_progress' && next.courseResults?.['n5-l09']) {
          throw new DOMException('Simulated lesson completion quota failure', 'QuotaExceededError');
        }
        if (window.__failIndustryQuizCompletionSave && (next.industryQuizSessions || []).length > 0) {
          throw new DOMException('Simulated food-manufacturing quiz quota failure', 'QuotaExceededError');
        }
        if (window.__failIndustryListeningCompletionSave && (next.industryListeningSessions || []).length > 0) {
          throw new DOMException('Simulated supervisor-listening quota failure', 'QuotaExceededError');
        }
        if (window.__failIndustrySafetyCompletionSave && (next.industrySafetySessions || []).length > 0) {
          throw new DOMException('Simulated food-safety session quota failure', 'QuotaExceededError');
        }
        if (window.__failIndustryLanguageCompletionSave && (next.industryLanguageSessions || []).length > 0) {
          throw new DOMException('Simulated language-session quota failure', 'QuotaExceededError');
        }
      }
      return originalSetItem.call(this, key, value);
    };
  });

  try {
    await page.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });

    if (await page.locator('body.koto-v2').count()) {
      await page.locator('#koto-v2-root [data-koto-view="home"]').waitFor({state:'visible',timeout:30000});
      await page.waitForFunction(() => !!window.KOTONOHA_V2 && typeof window.go === 'function');
      assert(await page.locator('.app').evaluate(node => getComputedStyle(node).display === 'none'), 'Legacy app frame must remain hidden in v2');
      assert(await page.locator('.tabs').evaluate(node => getComputedStyle(node).display === 'none'), 'Legacy five-tab navigation must never appear in v2');
      assert(await page.locator('.koto-bottom-nav [data-koto-nav]').count() === 4, 'V2 must expose exactly four persistent navigation tabs');
      assert(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(247, 241, 227)', 'V2 paper background must match #F7F1E3 (texture dialed back 2026-12-18)');

      await page.locator('[data-koto-nav="learn"]').click();
      await page.locator('[data-koto-open="course-n5"]').click();
      await page.locator('#koto-course-mount #lessonList .lesson').first().waitFor({state:'visible'});
      assert(await page.locator('#koto-course-mount #lessonList .lesson').count() === 25, 'N5 shell directory must show exactly 25 lesson rows');
      await page.locator('#koto-course-mount #lessonList .lesson').first().click();
      await page.locator('#koto-course-detail-mount .koto-course-tabs button').first().waitFor({state:'visible'});
      assert(await page.locator('#koto-course-detail-mount .koto-course-tabs button').count() === 4, 'Course detail must expose four tabs');
      assert(await page.locator('#koto-course-detail-mount [data-course-panel="vocab"] .word, #koto-course-detail-mount [data-course-panel="vocab"] .koto-course-vocab-row').count() > 0, 'Course vocabulary tab must contain actual lesson vocabulary');
      assert(await page.locator('#koto-course-detail-mount [data-course-panel="grammar"] .koto-lego-item').count() > 0, 'Course grammar tab must contain Lego examples');
      await page.evaluate(()=>window.closeModal());
      await page.locator('#koto-v2-root [data-koto-view="learn"]').waitFor({state:'visible'});

      await page.locator('[data-koto-open="course-n4"]').click();
      await page.locator('#koto-course-mount #n4LessonList .lesson').first().waitFor({state:'visible'});
      assert(await page.locator('#koto-course-mount #n4LessonList .lesson').count() === 5, 'N4 shell directory must show exactly five lesson rows');

      await page.locator('[data-koto-nav="practice"]').click();
      for (const [tab,id] of [['listening','listening'],['shadowing','shadowing'],['vocab','vocab'],['exam','exam']]) {
        await page.locator(`[data-ptab="${tab}"]`).click();
        await page.locator(`#koto-practice-content > #${id}.is-v2-active`).waitFor({state:'visible'});
        assert(await page.locator('.koto-bottom-nav [data-koto-nav]').count() === 4, 'Four-tab navigation must persist on practice page ' + tab);
      }
      await page.locator('[data-ptab="particles"]').click();
      assert(await page.locator('#koto-particle-wall-mount .koto-particle-tile').count() === 12, 'Particle atlas must contain 12 tiles');
      await page.locator('#koto-particle-wall-mount .koto-particle-tile[data-particle="は"]').click();
      assert(await page.locator('#koto-particle-detail-mount .koto-pd-block').count() > 0, 'Particle selection must expand Lego examples');
      await page.locator('#koto-particle-filter-toggle').click();
      await page.locator('[data-particle-filter="topic"]').click();
      assert(await page.locator('#koto-particle-wall-mount .koto-particle-tile:not([hidden])').count() === 3, 'Particle topic filter must show three matching particles');
      await page.locator('[data-particle-filter="all"]').click();

      await page.locator('[data-koto-nav="learn"]').click();
      await page.locator('[data-koto-open="essay-01-osaka"]').click();
      await page.waitForTimeout(15000);
      const readingDebug = await page.evaluate(() => ({
        visible: !document.querySelector('#koto-v2-root [data-koto-view="reading"]')?.hidden,
        openSource: typeof window.openReadingSource,
        openArticle: typeof window.openReadingArticle,
        readingData: window.KOTONOHA_READING_SOURCES?.free_culture?.articles?.length || 0,
        articleText: document.getElementById('readingArticle')?.innerText?.slice(0,180) || '',
        detailClass: document.getElementById('readingDetail')?.className || '',
        notice: document.getElementById('storageNotice')?.textContent || ''
      }));
      assert(readingDebug.visible, 'Reading view did not open: ' + JSON.stringify(readingDebug));
      assert(await page.locator('#koto-reading-mount #readingSentenceList .reading-sentence-card').count() > 0, 'Osaka article must open directly in the v2 reading detail');
      assert(await page.locator('#koto-reading-mount .reading-scene-banner').count() === 1, 'Reading detail must include its existing scene illustration');
      await page.locator('#koto-reading-back').click();
      await page.locator('#koto-v2-root [data-koto-view="learn"]').waitFor({state:'visible'});

      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'V2 shell must not overflow horizontally on iPhone width');
      assert(pageErrors.length === 0, 'V2 browser runtime errors: ' + pageErrors.join(' | '));
      console.log('V2 Browser E2E passed: legacy frame hidden; four-tab shell; 25 N5 and five N4 lesson rows; four course tabs; all five practice tabs; particle examples and filters; direct Osaka reading detail; iPhone-width overflow.');
      return;
    }

    await page.locator('#home').waitFor({ state: 'visible' });
    await page.waitForFunction(() => !!window.KotonohaVerbWorkbench && !!document.querySelector('.vw-entry-grid'));
    const verbModuleChecks = await page.evaluate(() => ({
      entries: document.querySelectorAll('#home .vw-entry-grid .vw-entry').length,
      verbCount: window.KotonohaVerbWorkbench.verbs.length,
      classCounts: window.KotonohaVerbWorkbench.verbs.reduce((counts, verb) => { const kind = window.KotonohaVerbWorkbench.kind(verb); counts[kind] = (counts[kind] || 0) + 1; return counts; }, {}),
      returnClass: window.KotonohaVerbWorkbench.kind({word:'帰る',kana:'かえる',type:'一'}),
      来るClass: window.KotonohaVerbWorkbench.kind({word:'来る',kana:'くる',type:'三'}),
      compound来るClass: window.KotonohaVerbWorkbench.kind({word:'持って来る',kana:'もってくる',type:'三'}),
      suruClass: window.KotonohaVerbWorkbench.kind({word:'勉強する',kana:'べんきょうする',type:'三'}),
      ikuTe: window.KotonohaVerbWorkbench.forms({word:'行く',kana:'いく',type:'一'}).te,
      suruMasu: window.KotonohaVerbWorkbench.forms({word:'勉強する',kana:'べんきょうする',type:'三'}).masu,
      compound来るForms: window.KotonohaVerbWorkbench.forms({word:'持って来る',kana:'もってくる',type:'三'})
    }));
    assert(verbModuleChecks.entries === 2, 'Homepage must expose both pinned learning modules');
    assert(verbModuleChecks.verbCount === 40, 'Verb workbench must include exactly 40 N5-N4 core verbs');
    assert(JSON.stringify(verbModuleChecks.classCounts) === JSON.stringify({一段:12,五段:24,サ変:2,カ変:2}), 'All 40 verbs must match the audited four-way class counts: ' + JSON.stringify(verbModuleChecks.classCounts));
    assert(verbModuleChecks['来るClass'] === 'カ変' && verbModuleChecks['compound来るClass'] === 'カ変' && verbModuleChecks.suruClass === 'サ変', '来る compounds must be カ変 and する compounds must be サ変');
    assert(verbModuleChecks.compound来るForms.masu === 'もってきます' && verbModuleChecks.compound来るForms.te === 'もってきて' && verbModuleChecks.compound来るForms.nai === 'もってこない', '持って来る must preserve カ変 conjugation');
    assert(verbModuleChecks.returnClass === '五段', '帰る must be protected as a false ichidan trap');
    assert(verbModuleChecks.ikuTe === '行って', '行く te-form exception must be 行って');
    assert(verbModuleChecks.suruMasu === '勉強します', 'する compounds must conjugate correctly');
    await page.locator('#home [data-open="vw-workbench"]').click();
    await page.locator('#vw-workbench').waitFor({ state: 'visible' });
    await page.waitForFunction(() => Array.from(document.styleSheets).some(sheet => sheet.href && sheet.href.includes('verb-workbench.css')));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Verb workbench must not create horizontal page overflow');
    assert(await page.locator('#vw-verb-list .vw-pick').count() >= 35, 'Verb picker must render the full core verb bank');
    await page.locator('#vw-filter').selectOption('二类');
    assert(await page.locator('#vw-verb-list .vw-pick').count() >= 8, 'Verb category filter must work');
    await page.locator('#vw-filter').selectOption('全部');
    await page.locator('#vw-verb-list .vw-pick').filter({hasText:'行く'}).click();
    assert(await page.locator('#vw-target [data-step="3"]').count() === 0 && await page.locator('#vw-target .vw-highlight').count() === 0, 'Non-る verbs must not render third-step options or highlight markup');
    assert(!(await page.locator('#vw-target').innerText()).includes('いくる') && !(await page.locator('#vw-target').innerText()).includes('行行る'), '行く must never be displayed as the fabricated words いくる or 行行る');
    assert((await page.locator('#vw-target .vw-step-note').innerText()).trim() === '当前动词不涉及「る」前假名判断，无需执行第 3 步', 'Non-る verbs must show only the explicit gray third-step skip note');
    await page.locator('#vw-target [data-answer="special-no"]').click();
    await page.locator('#vw-target [data-answer="ru-no"]').click();
    assert(await page.locator('#vw-target [data-step="3"]').count() === 0 && !(await page.locator('#vw-target').innerText()).includes('行行る'), 'After diagnosis, 行く must still contain no fabricated third-step material');
    for (const word of ['飲む','買う']) {
      await page.locator('#vw-verb-list .vw-pick').filter({hasText:word}).click();
      assert(await page.locator('#vw-target [data-step="3"]').count() === 0 && await page.locator('#vw-target .vw-step-note').isVisible(), word+' must skip the third-step highlight and options');
    }
    await page.locator('#vw-verb-list .vw-pick').filter({hasText:'食べる'}).click();
    await page.locator('#vw-target [data-answer="special-yes"]').click();
    assert((await page.locator('#vw-target [data-answer="special-yes"]').getAttribute('class')).includes('is-wrong'), 'Wrong diagnosis choice must receive visible coral error feedback');
    await page.locator('#vw-target [data-answer="special-no"]').click();
    assert((await page.locator('#vw-target [data-answer="special-no"]').getAttribute('class')).includes('is-correct'), 'Correct diagnosis choice must receive visible green selection feedback');
    await page.locator('#vw-target [data-answer="ru-yes"]').click();
    assert(await page.locator('#vw-target .vw-highlight-word b').innerText() === 'べ' && await page.locator('#vw-target .vw-highlight-kana b').innerText() === 'べ', '食べる must highlight only the pre-る kana べ');
    await page.locator('#vw-verb-list .vw-pick').filter({hasText:'する'}).first().click();
    await page.locator('#vw-target [data-answer="special-yes"]').click();
    assert(await page.locator('#vw-target [data-step="3"]').count() === 0 && await page.locator('#vw-target .vw-highlight').count() === 0 && await page.locator('#vw-target .vw-step-note').isVisible(), 'する must render only the gray third-step skip note after special classification');
    await page.locator('#vw-verb-list .vw-pick').filter({hasText:'来る'}).first().click();
    await page.locator('#vw-target [data-answer="special-yes"]').click();
    assert(await page.locator('#vw-target [data-step="3"]').count() === 0 && await page.locator('#vw-target .vw-highlight').count() === 0 && await page.locator('#vw-target .vw-step-note').isVisible(), '来る must render only the gray third-step skip note after special classification');
    await page.locator('#vw-verb-list .vw-pick').filter({hasText:'帰る'}).click();
    await page.locator('#vw-target [data-answer="special-no"]').click();
    await page.locator('#vw-target [data-answer="ru-yes"]').click();
    assert(await page.locator('#vw-target .vw-highlight-word b').innerText() === '帰' && await page.locator('#vw-target .vw-highlight-kana b').innerText() === 'かえ', '帰る must highlight 帰 and its kana reading かえ');
    await page.locator('#vw-target [data-answer="ie"]').click();
    await page.locator('#vw-target [data-answer="special-no"]').click();
    await page.locator('#vw-target [data-answer="ru-yes"]').click();
    await page.locator('#vw-target [data-answer="ie"]').click();
    assert((await page.locator('#vw-feedback').innerText()).includes('伪二类例外') && (await page.locator('#vw-feedback').getAttribute('class')).includes('good'), 'False ichidan diagnosis must recognize the true i/e vowel and explain its one-class exception');
    await page.locator('#vw-workbench [data-back]').click();
    await page.locator('#home').waitFor({ state: 'visible' });
    await page.locator('#home [data-open="vw-tips"]').click();
    await page.locator('#vw-tips').waitFor({ state: 'visible' });
    await page.setViewportSize({ width: 320, height: 844 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Tip cards and lesson filters must not overflow at 320px');
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.locator('#vw-tips-list .vw-tip').count() === 10, 'Self-study tips must cover lessons 1–10 exactly once');
    assert(await page.locator('#vw-tips h2').innerText() === '💡 自学防懵锦囊', 'Tips module title must be concise and consistent');
    assert(await page.locator('#vw-tips-list .vw-tip').first().evaluate(node => node.classList.contains('is-open') && node.querySelector('.vw-tip-heading').getAttribute('aria-expanded') === 'true'), 'First tip card must be expanded by default');
    const initialTipBody = await page.locator('#vw-tips-list .vw-tip').first().locator('.vw-tip-body').evaluate(node => ({height:node.offsetHeight,display:getComputedStyle(node).display,visibility:getComputedStyle(node).visibility,text:node.innerText}));
    assert(initialTipBody.height > 50 && initialTipBody.display !== 'none' && initialTipBody.visibility === 'visible' && initialTipBody.text.includes('卡壳现场') && initialTipBody.text.includes('大白话破局') && initialTipBody.text.includes('一秒口诀') && initialTipBody.text.includes('错误示例') && initialTipBody.text.includes('正确示例'), 'Default-expanded tip body must render visible content with offsetHeight > 50: '+JSON.stringify(initialTipBody));
    await page.locator('#vw-tips-list .vw-tip').first().locator('.vw-tip-heading').click();
    const collapsedTipBody = await page.locator('#vw-tips-list .vw-tip').first().locator('.vw-tip-body').evaluate(node => ({height:node.offsetHeight,expanded:node.previousElementSibling.getAttribute('aria-expanded')}));
    assert(collapsedTipBody.height === 0 && collapsedTipBody.expanded === 'false', 'Tapping a tip title must collapse its content area');
    await page.locator('#vw-tips-list .vw-tip').first().locator('.vw-tip-heading').click();
    const expandedTipBody = await page.locator('#vw-tips-list .vw-tip').first().locator('.vw-tip-body').evaluate(node => ({height:node.offsetHeight,rect:node.getBoundingClientRect().height,display:getComputedStyle(node).display,visibility:getComputedStyle(node).visibility,text:node.innerText}));
    assert(expandedTipBody.height > 50 && expandedTipBody.rect > 50 && expandedTipBody.display === 'block' && expandedTipBody.visibility === 'visible' && expandedTipBody.text.includes('朗读'), 'Tapping a tip title must visibly expand the real content area above 50px: '+JSON.stringify(expandedTipBody));
    assert(await page.locator('#vw-tips-list .vw-tip .vw-tip-heading .vw-tip-arrow').count() === 10, 'Every tip title must show a disclosure arrow');
    await page.locator('#vw-tips [data-tip-filter="4"]').click();
    assert(await page.locator('#vw-tips-list .vw-tip:not(.hide)').evaluate(node => node.classList.contains('is-open') && node.querySelector('.vw-tip-heading').getAttribute('aria-expanded') === 'true'), 'Selecting a lesson filter must automatically expand that lesson card');
    const filteredTipBody = await page.locator('#vw-tips-list .vw-tip:not(.hide) .vw-tip-body').evaluate(node => ({height:node.offsetHeight,display:getComputedStyle(node).display,text:node.innerText}));
    assert(filteredTipBody.height > 50 && filteredTipBody.display === 'block' && filteredTipBody.text.includes('卡壳现场') && filteredTipBody.text.includes('朗读'), 'Filtered lesson tip must show a real visible detail panel: '+JSON.stringify(filteredTipBody));
    assert(await page.locator('#vw-tips-list .vw-tip:not(.hide)').count() === 1, 'Lesson quick filter must isolate one tip card');
    assert(await page.locator('#vw-tips-list .vw-tip:not(.hide) [data-say]').count() === 2, 'Each tip must include two playable comparison examples');
    assert(await page.locator('#vw-tips-list .vw-tip:not(.hide) .vw-example-label.wrong').innerText() === '错误示例' && await page.locator('#vw-tips-list .vw-tip:not(.hide) .vw-example-label.correct').innerText() === '正确示例', 'Each tip must distinguish incorrect and corrected examples');
    assert((await page.locator('#vw-tips-list .vw-tip:not(.hide) .vw-example').first().innerText()).includes('（错误）') && (await page.locator('#vw-tips-list .vw-tip:not(.hide) .vw-example').nth(1).innerText()).includes('（正确）'), 'Both Japanese examples must include kana, Chinese explanations, and clear correctness notes');
    assert(await page.locator('#vw-tips [data-back]').innerText() === '← 返回首页', 'Home-origin module must show a home return label');
    await page.locator('#vw-tips [data-back]').click();
    await page.locator('#home').waitFor({ state: 'visible' });
    await page.locator('.tabs button[data-page="courses"]').click();
    await page.locator('#n4LevelTrigger').click();
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 180); });
    await page.waitForFunction(() => Math.abs(window.scrollY - 180) < 1);
    await page.evaluate(() => document.querySelector('#courses [data-open="vw-workbench"]').click());
    await page.locator('#vw-workbench').waitFor({ state: 'visible' });
    assert(await page.locator('#vw-workbench [data-back]').innerText() === '← 返回课程', 'Course-origin module must show a course return label');
    await page.locator('#vw-workbench [data-back]').click();
    await page.locator('#courses').waitFor({ state: 'visible' });
    const courseReturnState = await page.evaluate(() => ({scrollY:window.scrollY,n4Expanded:!document.getElementById('n4LessonList').classList.contains('hide')}));
    assert(Math.abs(courseReturnState.scrollY - 180) < 3 && courseReturnState.n4Expanded, 'Returning from the workbench must preserve course scroll and expanded level');
    await page.locator('.tabs button[data-page="home"]').click();
    await page.waitForFunction(() => Array.from(document.styleSheets).some(sheet => sheet.href && sheet.href.includes('/assets/app.css')));
    const stylesheetHealth = await page.evaluate(() => ({
      count: document.styleSheets.length,
      appCssLoaded: Array.from(document.styleSheets).some(sheet => sheet.href && sheet.href.includes('/assets/app.css'))
    }));
    assert(stylesheetHealth.count >= 2 && stylesheetHealth.appCssLoaded,
      'Stylesheets did not load: ' + JSON.stringify(stylesheetHealth));
    // A fresh load must fail closed: the modal is inert, invisible, and cannot intercept the first navigation tap.
    const initialModalState = await page.evaluate(() => {
      const modal = document.getElementById('modal');
      const style = getComputedStyle(modal);
      const rect = modal.getBoundingClientRect();
      const center = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      return {
        className: modal.className,
        display: style.display,
        visibility: style.visibility,
        pointerEvents: style.pointerEvents,
        opacity: style.opacity,
        ariaHidden: modal.getAttribute('aria-hidden'),
        inert: modal.inert,
        width: rect.width,
        height: rect.height,
        centerHitIsModal: center === modal || modal.contains(center)
      };
    });
    assert(initialModalState.className.split(/\s+/).includes('hide')
      && initialModalState.display === 'none'
      && initialModalState.visibility === 'hidden'
      && initialModalState.pointerEvents === 'none'
      && initialModalState.opacity === '0'
      && initialModalState.ariaHidden === 'true'
      && initialModalState.inert
      && !initialModalState.centerHitIsModal,
      'Initial modal must be fully hidden and non-interactive: ' + JSON.stringify(initialModalState));
    await page.waitForFunction(() => typeof window.go === 'function');
    await page.locator('.tabs button[data-page="courses"]').tap();
    await page.locator('#courses').waitFor({ state: 'visible' });
    assert(await page.locator('#modal').isHidden(), 'Initial bottom-navigation click was intercepted by the modal overlay');
    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('#home').waitFor({ state: 'visible' });

    // Corrupt legacy storage must be skipped safely and must not open a blocking modal.
    const startupCorruptContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await startupCorruptContext.addInitScript(() => localStorage.setItem('jpStudyApp_v1', '{broken-legacy-json'));
    const startupCorruptPage = await startupCorruptContext.newPage();
    await startupCorruptPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await startupCorruptPage.locator('#home').waitFor({ state: 'visible' });
    await startupCorruptPage.waitForFunction(() => typeof window.go === 'function');
    const legacyModal = await startupCorruptPage.locator('#modal').evaluate(node => ({ display: getComputedStyle(node).display, hidden: node.getAttribute('aria-hidden'), inert: node.inert, open: node.classList.contains('is-open') }));
    assert(legacyModal.display === 'none' && legacyModal.hidden === 'true' && legacyModal.inert && !legacyModal.open,
      'Corrupt legacy localStorage must not open or expose the modal: ' + JSON.stringify(legacyModal));
    await startupCorruptPage.locator('.tabs button[data-page="courses"]').tap();
    await startupCorruptPage.locator('#courses').waitFor({ state: 'visible' });
    assert(await startupCorruptPage.locator('#modal').isHidden(), 'Corrupt legacy localStorage caused a blocking overlay');
    await startupCorruptContext.close();

    const appCssResponse = stylesheetResponses.find(item => item.url.includes('/assets/app.css'));
    assert(appCssResponse && appCssResponse.status === 200 && appCssResponse.contentType.toLowerCase().includes('text/css'),
      'assets/app.css must return HTTP 200 with text/css: ' + JSON.stringify({ appCssResponse, stylesheetResponses }));
    const homeStyleHealth = await page.evaluate(() => {
      const card = document.querySelector('#home .home-brand-card');
      const logo = document.querySelector('.brand-symbol');
      const cardStyle = getComputedStyle(card);
      const logoStyle = getComputedStyle(logo);
      return {
        cardDisplay: cardStyle.display,
        cardRadius: cardStyle.borderRadius,
        cardPadding: cardStyle.padding,
        logoWidth: logo.getBoundingClientRect().width,
        logoCssWidth: logoStyle.width,
        viewportWidth: document.documentElement.clientWidth
      };
    });
    assert(homeStyleHealth.cardDisplay === 'flex' && homeStyleHealth.cardRadius !== '0px'
      && homeStyleHealth.cardPadding !== '0px',
      'Home card CSS did not apply (possible unstyled HTML): ' + JSON.stringify(homeStyleHealth));
    assert(homeStyleHealth.logoWidth > 0 && homeStyleHealth.logoWidth <= 64
      && homeStyleHealth.logoWidth < homeStyleHealth.viewportWidth / 2,
      'Brand SVG is not constrained to its intended compact size: ' + JSON.stringify(homeStyleHealth));
    assert((await page.locator('#home .home-brand-card button').textContent()).trim() === 'メニュー'
      && (await page.locator('#home .home-resume-card button').textContent()).trim() === 'ツヅキ'
      && (await page.locator('#home .home-vocab-card button').textContent()).trim() === 'トレ開始'
      && (await page.locator('#home .home-industry-card button').textContent()).trim() === 'テーマ開始'
      && await page.locator('#home .home-reading-card').count() === 0
      && (await page.locator('#home .home-main-card').count()) === 4,
      'Home must show resume, vocabulary and industry cards with reading only in the menu');
    assert((await page.locator('#myWords').textContent()).trim() !== '0', 'Home vocabulary count did not initialize');

    // Shared motion tokens must be present, and reduced-motion must remove nonessential animation.
    const motionTokens = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      return {
        fast: root.getPropertyValue('--motion-fast').trim(),
        standard: root.getPropertyValue('--motion-standard').trim(),
        emphasis: root.getPropertyValue('--motion-emphasis').trim(),
        easing: root.getPropertyValue('--ease-standard').trim()
      };
    });
    assert(motionTokens.fast === '140ms' && motionTokens.standard === '200ms' && motionTokens.emphasis === '280ms',
      'Shared motion duration tokens were missing or unexpected: ' + JSON.stringify(motionTokens));
    assert(motionTokens.easing.includes('cubic-bezier'), 'Shared motion easing token was not applied');
    // KOTONOHA visual tokens and Japanese type stacks must resolve without external font services.
    const visualTokens = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      return {
        page: root.getPropertyValue('--color-page').trim(),
        surface: root.getPropertyValue('--color-surface').trim(),
        ink: root.getPropertyValue('--color-ink').trim(),
        brand: root.getPropertyValue('--color-brand').trim(),
        accent: root.getPropertyValue('--color-accent').trim(),
        bodyFont: getComputedStyle(document.body).fontFamily,
        japaneseFont: getComputedStyle(document.querySelector('#flashcardJapanese')).fontFamily,
        cardRadius: getComputedStyle(document.querySelector('#flashcardCard')).borderRadius
      };
    });
    assert(visualTokens.page.toLowerCase() === '#f1eee7' && visualTokens.surface.toLowerCase() === '#fffefb'
      && visualTokens.ink.toLowerCase() === '#111827' && visualTokens.brand.toLowerCase() === '#82917d'
      && visualTokens.accent.toLowerCase() === '#b98270',
      'KOTONOHA semantic color tokens were missing or changed: ' + JSON.stringify(visualTokens));
    assert(visualTokens.bodyFont.includes('PingFang SC') && visualTokens.japaneseFont.includes('Hiragino Sans'),
      'System-first Chinese/Japanese typography stacks were not applied: ' + JSON.stringify(visualTokens));
    assert(visualTokens.cardRadius === '18px', 'Existing card geometry changed during token introduction: ' + JSON.stringify(visualTokens));


    const reducedMotionContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce'
    });
    const reducedMotionPage = await reducedMotionContext.newPage();
    const reducedMotionErrors = [];
    reducedMotionPage.on('pageerror', error => reducedMotionErrors.push(error.message));
    await reducedMotionPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await reducedMotionPage.locator('#home').waitFor({ state: 'visible' });
    const reducedMotionState = await reducedMotionPage.evaluate(() => ({
      preference: matchMedia('(prefers-reduced-motion: reduce)').matches,
      pageAnimation: getComputedStyle(document.querySelector('.page')).animationName,
      pageAnimationDuration: getComputedStyle(document.querySelector('.page')).animationDuration,
      buttonTransitionDuration: getComputedStyle(document.querySelector('.btn')).transitionDuration
    }));
    assert(reducedMotionState.preference, 'Playwright reduced-motion preference was not active');
    assert(reducedMotionState.pageAnimation === 'none' && parseFloat(reducedMotionState.pageAnimationDuration) <= 0.001,
      'Nonessential page animation was not disabled for reduced motion: ' + JSON.stringify(reducedMotionState));
    assert(reducedMotionState.buttonTransitionDuration.split(',').every(value => parseFloat(value) <= 0.001),
      'Button transitions were not disabled for reduced motion: ' + JSON.stringify(reducedMotionState));
    await reducedMotionPage.locator('.tabs button[data-page="courses"]').click();
    await reducedMotionPage.locator('#lessonList .lesson').first().click();
    await reducedMotionPage.locator('#modal').waitFor({ state: 'visible' });
    await reducedMotionPage.locator('#modal button', { hasText: '关闭' }).click();
    await reducedMotionPage.locator('#modal').waitFor({ state: 'hidden' });
    assert(await reducedMotionPage.locator('main section.is-exiting').count() === 0,
      'Reduced-motion navigation should not leave an exiting page');
    assert(reducedMotionErrors.length === 0, 'Reduced-motion browser runtime errors: ' + reducedMotionErrors.join(' | '));
    await reducedMotionContext.close();

    const bottomNavigation = await page.locator('.tabs button').evaluateAll(nodes => nodes.map(node => node.dataset.page));
    assert(JSON.stringify(bottomNavigation) === JSON.stringify(['home', 'courses', 'kana', 'practice', 'progress']),
      'Bottom navigation must contain exactly the five agreed destinations: ' + JSON.stringify(bottomNavigation));
    for (const pageName of ['courses', 'kana', 'progress']) {
      await page.locator(`.tabs button[data-page="${pageName}"]`).click();
      await page.locator(`#${pageName}`).waitFor({ state: 'visible' });
    }
    for (const practicePage of ['listening', 'shadowing', 'vocab', 'grammar', 'exam']) {
      await visitPracticeSection(page, practicePage);
    }
    await visitSection(page, 'home');
    assert(await page.locator('#home .home-main-card').count() === 4, 'Home must show exactly four full-width main cards');
    const homeCapsules = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('#home .home-main-card .btn'), document.querySelector('#toggleTimer')];
      return buttons.map(button => { const style=getComputedStyle(button),rect=button.getBoundingClientRect(); return {text:button.textContent.trim(),width:rect.width,height:rect.height,whiteSpace:style.whiteSpace,flexShrink:style.flexShrink,display:style.display,borderRadius:style.borderRadius}; });
    });
    assert(homeCapsules.length === 5 && homeCapsules.every(button => Math.abs(button.width-120) < 0.1 && Math.abs(button.height-42) < 0.1 && button.whiteSpace === 'nowrap' && button.flexShrink === '0' && ['flex','inline-flex'].includes(button.display) && button.borderRadius === '999px'),
      'All five home/timer capsule buttons must have identical 120x42 single-line geometry: ' + JSON.stringify(homeCapsules));
    const timerButton = page.locator('#toggleTimer');
    assert(await timerButton.innerText() === 'タイマー開始', 'Timer initial state must be Japanese タイマー開始');
    await timerButton.click();
    assert(await timerButton.innerText() === 'タイマー終了', 'Timer active state must be Japanese タイマー終了');
    await timerButton.click();
    assert(await timerButton.innerText() === 'タイマー開始', 'Timer stopped state must reset to Japanese タイマー開始');

    const homeBrandMetrics = await page.locator('.home-brand-card').evaluate(node => { const rect=node.getBoundingClientRect(), parent=node.closest('section'); return {display:getComputedStyle(node).display,visibility:getComputedStyle(node).visibility,opacity:getComputedStyle(node).opacity,width:rect.width,height:rect.height,parentClass:parent?.className,parentDisplay:parent?getComputedStyle(parent).display:'',parentHeight:parent?.getBoundingClientRect().height}; });
    assert(homeBrandMetrics.width > 0 && homeBrandMetrics.height > 0 && homeBrandMetrics.visibility !== 'hidden', 'Home brand card is not visibly rendered: ' + JSON.stringify(homeBrandMetrics));
    const currentResumeTitle = await page.locator('#homeResumeTitle').textContent();
    assert(currentResumeTitle.includes('N5') && currentResumeTitle.includes('第9课') && currentResumeTitle.includes('から'), 'Home resume card did not reflect the latest N5 lesson progress: ' + currentResumeTitle);
    await page.locator('.home-resume-card button').click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    assert(await page.locator('#modalTitle').innerText() === '课程详情', 'Home resume action did not open the active lesson');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await visitSection(page, 'home');
    assert(await page.locator('#home .stats, #home .home-quick-links, #home .section').count() === 0, 'Removed home summary tiles or transition heading are still present');
    assert(!(await page.locator('#home').innerText()).includes('世界名片'), 'Redundant World Business Card category module must not appear on the home page');
    assert(await page.locator('#home .home-main-card').count() === 4, 'Home should retain only its four primary learning cards after removing redundant category modules');
    await page.locator('.home-brand-card').click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    assert(await page.locator('#modalTitle').isHidden(), 'Category menu must not show the redundant 学習メニュー title');
    assert(await page.locator('#modal .modal-sheet>.row button').count() === 1 && await page.locator('#modal .modal-sheet>.row button').innerText() === '关闭', 'Category modal header must contain only the close control');
    assert(await page.locator('#modal .home-category-option').count() === 2, 'World drawer must contain only intro and short-reading entries');
    assert(await page.locator('#modal .home-category-option .menu-icon svg').count() === 2, 'All World drawer entries must use their custom SVG icons');
    const menuOrder = await page.locator('#modal .home-category-option').evaluateAll(nodes => nodes.map(node => node.dataset.categoryPage));
    assert(JSON.stringify(menuOrder) === JSON.stringify(['about','shortReading']) && await page.locator('#modal .home-category-option[data-category-page="grammar"]').count()===0, 'World drawer must contain only intro and short-reading; grammar belongs in Practice: ' + JSON.stringify(menuOrder));
    const menuText = await page.locator('#modal .home-category-menu').innerText();
    assert(!['基礎学習','復習','食品製造業','マイページ'].some(label => menuText.includes(label)), 'The four redundant drawer destinations must be removed');
    assert((await page.locator('#modal .home-category-option[data-category-page="shortReading"] span:last-child').innerText()) === '分主题日语短文与跟读训练',
      'Short-reading menu subtitle must use the updated description');
    assert(await page.locator('#modal .home-category-option[data-category-page="shortReading"] svg[aria-label="東京タワー"]').count() === 1, 'Short-reading entry must use its terracotta Tokyo Tower icon');
    assert(await page.locator('#modal .home-category-option[data-category-page="about"] svg[aria-label="新芽"]').count() === 1, 'Japanese intro entry must use the sage sprout SVG');
    assert(await page.locator('#modal .menu-modal, #modal.menu-modal').count() === 1, 'Category modal must use the clean header style');
    await page.locator('#modal .home-category-option[data-category-page="about"]').click();
    await page.locator('#modal').waitFor({state:'visible'});
    const introHeadings = await page.locator('#modalContent .home-intro-module h3').allTextContents();
    assert(JSON.stringify(introHeadings) === JSON.stringify(['日本語の文字', '日本語の構造']), 'Intro must contain only the two approved modules');
    assert(await page.locator('#modalContent .home-intro-module').count() === 2, 'Intro must contain exactly two modules');
    assert(await page.locator('#modalContent .home-intro-script').count() === 3, 'Intro must compare hiragana, katakana, and kanji');
    assert(await page.locator('#modalContent .home-intro-word').count() === 9 && await page.locator('#modalContent .home-intro-particle').count() === 7, 'Intro sentence word capsules and independent particles are incomplete');
    assert(await page.locator('#modalContent .home-intro-word .tag').count() === 9, 'Every sentence word capsule must have a centered Chinese component label');
    const introFlex = await page.locator('#modalContent .home-intro-word').first().evaluate(node => ({ inlineDisplay: node.style.display, flexDirection: getComputedStyle(node).flexDirection }));
    assert(introFlex.inlineDisplay === 'inline-flex' && introFlex.flexDirection === 'column', 'Intro word capsules must use inline-flex vertical alignment');
    const introText = await page.locator('#modalContent').innerText();
    assert(introText.includes('ありがとう') && introText.includes('コーヒー') && introText.includes('私・日本・食べる') && !introText.includes('零基础日语入门全景地图'), 'Intro character examples or legacy text are incorrect');
    await page.locator('#modal button', {hasText:'关闭'}).click();
    await page.locator('#modal').waitFor({state:'hidden'});
    const modalCleanup = await page.evaluate(() => ({
      bodyOverflow: document.body.style.overflow,
      htmlOverflow: document.documentElement.style.overflow,
      bodyLocked: document.body.classList.contains('modal-open'),
      htmlLocked: document.documentElement.classList.contains('modal-open'),
      modalPointerEvents: getComputedStyle(document.querySelector('#modal')).pointerEvents,
      speedVisibility: getComputedStyle(document.querySelector('#audioSpeedControls')).visibility,
      speedPointerEvents: getComputedStyle(document.querySelector('#audioSpeedControls')).pointerEvents
    }));
    assert(!modalCleanup.bodyLocked && !modalCleanup.htmlLocked && modalCleanup.bodyOverflow !== 'hidden' && modalCleanup.htmlOverflow !== 'hidden',
      'Closing intro modal must restore document scroll state: ' + JSON.stringify(modalCleanup));
    assert(modalCleanup.modalPointerEvents === 'none' && modalCleanup.speedVisibility === 'hidden' && modalCleanup.speedPointerEvents === 'none',
      'Closed modal/backdrop and hidden audio-rate controls must not intercept input: ' + JSON.stringify(modalCleanup));
    await visitSection(page,'home');
    await page.locator('.home-brand-card').click();
    await page.locator('#modal').waitFor({state:'visible'});
    await page.locator('#modal button', {hasText:'关闭'}).click();
    await page.locator('#modal').waitFor({state:'hidden'});
    const menuCleanup = await page.evaluate(() => ({
      bodyLocked: document.body.classList.contains('modal-open'),
      htmlLocked: document.documentElement.classList.contains('modal-open'),
      modalPointerEvents: getComputedStyle(document.querySelector('#modal')).pointerEvents
    }));
    assert(!menuCleanup.bodyLocked && !menuCleanup.htmlLocked && menuCleanup.modalPointerEvents === 'none',
      'Closing the World second-level menu must also clear overlay state: '+JSON.stringify(menuCleanup));
    await page.locator('.home-brand-card').click();
    await page.locator('#modal').waitFor({state:'visible'});
    await page.waitForFunction(() => typeof window.openReadingArticle === 'function');
    await page.locator('#modal .home-category-option[data-category-page="shortReading"]').click();
    await page.locator('#shortReading').waitFor({state:'visible'});
    assert(await page.locator('#readingChapterTabs [role="tab"]').count() === 4, 'Short-reading page must expose four independent source tabs');
    assert((await page.locator('#readingChapterTabs').innerText()).includes('第一章｜合格への道'), 'Chapter 1 tab is missing');
    assert(await page.locator('#readingList .reading-story-card').count() === 3, 'Chapter 1 must contain three story cards');
    await page.locator('#readingList .reading-story-card').nth(0).click();
    await page.locator('#readingDetail').waitFor({state:'visible'});
    assert(await page.locator('#readingSentenceList .reading-sentence-card').count() === 5, 'Story 01 must show four sentences and the fifth interactive choice card');
    assert(await page.locator('.reading-choice-options .reading-choice-button').count() === 2, 'Story 01 must expose two Japanese answer choices');
    await page.locator('.reading-interaction-question-card .reading-play-button').click();
    await page.waitForFunction(() => { const d=window.KotonohaAudio.getDiagnostics(); return d.lastEntryId==='ch1_01_q' && ['playing','ended'].includes(d.lastPlaybackEvent); }, null, {timeout:8000});
    assert((await page.evaluate(() => window.KotonohaAudio.getDiagnostics())).lastEntryId==='ch1_01_q', 'JFT Chapter 1 question 05 audio button must play its own ch1_01_q entry');
    await page.locator('.reading-choice-options .reading-choice-button').first().click();
    assert((await page.locator('.reading-choice-feedback').innerText()).includes('礼貌'), 'Answer A must show concise feedback');
    await page.locator('.reading-back').click();
    await page.locator('#readingChapterTabs [data-source="chapter2_japan"]').click();
    assert(await page.locator('#readingList .reading-story-card').count() === 3, 'Chapter 2 must contain three complete story cards');
    await page.locator('#readingList .reading-story-card').nth(0).click();
    await page.locator('#readingDetail').waitFor({state:'visible'});
    assert(await page.locator('#readingSentenceList .reading-sentence-card').count() === 4, 'Chapter 2 story must contain four audio-linked sentences');
    assert(await page.locator('#readingArticle .reading-study-notes').count() === 1 && await page.locator('#readingArticle .reading-vocab-card').count() >= 4 && await page.locator('#readingArticle .reading-grammar-card').count() >= 2, 'Chapter 2 story must display vocabulary and grammar notes');
    const ch2FallbackBefore = await page.evaluate(() => window.KotonohaAudio.getDiagnostics().fallbackCount);
    const ch2FirstSentence = page.locator('#readingSentenceList .reading-sentence-card').first();
    await ch2FirstSentence.locator('.reading-play-button').click();
    await page.waitForFunction(() => { const d=window.KotonohaAudio.getDiagnostics(); return d.lastEntryId==='ch2_01_s1' && ['playing','ended'].includes(d.lastPlaybackEvent); }, null, {timeout:6000});
    await ch2FirstSentence.locator('.reading-char.is-read').first().waitFor({state:'visible',timeout:6000});
    const ch2Playback = await page.evaluate(() => window.KotonohaAudio.getDiagnostics());
    assert(ch2Playback.lastEntryId === 'ch2_01_s1' && ch2Playback.lastSrc.endsWith('/audio/ch2/01_01.mp3') && ['playing','ended'].includes(ch2Playback.lastPlaybackEvent) && ch2Playback.fallbackCount === ch2FallbackBefore, 'Chapter 2 must use its registered MP3 without TTS fallback and synchronize character highlighting: ' + JSON.stringify(ch2Playback));
    await ch2FirstSentence.locator('.reading-play-button').click();
    await page.locator('.reading-back').click();
    await page.locator('#readingChapterTabs [data-source="chapter3_global"]').click();
    assert(await page.locator('#readingList .reading-story-card').count() === 3, 'Chapter 3 must contain three complete story cards');
    await page.locator('#readingList .reading-story-card').nth(0).click();
    await page.locator('#readingDetail').waitFor({state:'visible'});
    assert(await page.locator('#readingSentenceList .reading-sentence-card').count() === 4, 'Chapter 3 story must contain four audio-linked sentences');
    assert(await page.locator('#readingArticle .reading-study-notes').count() === 1 && await page.locator('#readingArticle .reading-vocab-card').count() >= 4 && await page.locator('#readingArticle .reading-grammar-card').count() >= 2, 'Chapter 3 story must display vocabulary and grammar notes');
    const ch3FallbackBefore = await page.evaluate(() => window.KotonohaAudio.getDiagnostics().fallbackCount);
    const ch3FirstSentence = page.locator('#readingSentenceList .reading-sentence-card').first();
    await ch3FirstSentence.locator('.reading-play-button').click();
    await page.waitForFunction(() => { const d=window.KotonohaAudio.getDiagnostics(); return d.lastEntryId==='ch3_01_s1' && ['playing','ended'].includes(d.lastPlaybackEvent); }, null, {timeout:6000});
    await ch3FirstSentence.locator('.reading-char.is-read').first().waitFor({state:'visible',timeout:6000});
    const ch3Playback = await page.evaluate(() => window.KotonohaAudio.getDiagnostics());
    assert(ch3Playback.lastEntryId === 'ch3_01_s1' && ch3Playback.lastSrc.endsWith('/audio/ch3/01_01.mp3') && ['playing','ended'].includes(ch3Playback.lastPlaybackEvent) && ch3Playback.fallbackCount === ch3FallbackBefore, 'Chapter 3 must use its registered MP3 without TTS fallback and synchronize character highlighting: ' + JSON.stringify(ch3Playback));
    await ch3FirstSentence.locator('.reading-play-button').click();
    await page.locator('.reading-back').click();
    await page.locator('#readingChapterTabs [data-source="free_culture"]').click();
    assert((await page.locator('#readingList').innerText()).includes('JR東京駅・車内アナウンス'), 'JR Tokyo announcement must remain in free culture');
    await page.locator('#readingList .reading-story-card').first().click();
    await page.locator('#readingDetail').waitFor({state:'visible'});
    const readingTypeScale = await page.evaluate(() => ({title:getComputedStyle(document.querySelector('#readingArticle>.section')).fontSize,japanese:getComputedStyle(document.querySelector('.reading-japanese p')).fontSize,glassRadius:getComputedStyle(document.querySelector('.tabs')).borderRadius,glassLeft:document.querySelector('.tabs').getBoundingClientRect().left,glassRight:document.querySelector('.tabs').getBoundingClientRect().right,buttonWhiteSpace:getComputedStyle(document.querySelector('#home .home-brand-card button')).whiteSpace}));
    assert(readingTypeScale.title === '22px' && parseFloat(readingTypeScale.japanese) >= 17 && parseFloat(readingTypeScale.japanese) <= 19 && readingTypeScale.glassRadius === '22px 22px 0px 0px' && Math.abs(readingTypeScale.glassLeft) < 0.5 && Math.abs(readingTypeScale.glassRight - 390) < 0.5 && readingTypeScale.buttonWhiteSpace === 'nowrap', 'Mobile reading typography must stay within the requested 17–19px Japanese text range without overflowing the compact bottom navigation: ' + JSON.stringify(readingTypeScale));
    assert(await page.locator('#readingSentenceList .reading-sentence-card').count() === 5, 'JR Tokyo article must contain five sentence cards');
    assert(await page.locator('#readingSentenceList .reading-japanese').count() === 5 && await page.locator('#readingSentenceList .reading-chinese').count() === 5, 'Japanese and Chinese dimensions must be visible by default');
    assert(await page.locator('#readingSentenceList .reading-kana').count() === 0 && await page.locator('#readingSentenceList .reading-romaji').count() === 0, 'Hiragana and romaji dimensions must be folded by default');
    await page.locator('.reading-toggle[data-key="kana"]').click();
    await page.locator('.reading-toggle[data-key="romaji"]').click();
    assert(await page.locator('#readingSentenceList .reading-kana').count() === 5 && await page.locator('#readingSentenceList .reading-romaji').count() === 5, 'Hiragana and romaji toggles must expand their dimensions');
    await page.locator('.reading-speed-button[data-rate="0.8"]').click();
    assert(await page.evaluate(() => window.KotonohaAudio.getRate()) === 0.8, 'Reading page 0.8x slow listening control failed');
    await page.locator('.reading-speed-button[data-rate="1"]').click();
    const readerOverflow = await page.evaluate(() => ({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,glass:getComputedStyle(document.querySelector('.tabs')).backdropFilter,paddingBottom:getComputedStyle(document.querySelector('.app')).paddingBottom}));
    assert(readerOverflow.scrollWidth <= readerOverflow.width, 'Reading page must not overflow the mobile Chrome viewport: ' + JSON.stringify(readerOverflow));
    assert(readerOverflow.glass.includes('blur(22px)') && /saturate\((1\.8|180%)\)/.test(readerOverflow.glass), 'Bottom navigation must use the floating 22px Liquid Glass blur and saturation: ' + JSON.stringify(readerOverflow));
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => typeof window.go === 'function' && typeof window.openReadingArticle === 'function');
    await page.evaluate(() => window.go('shortReading'));
    await page.locator('#shortReading').waitFor({state:'visible'});
    await page.locator('#readingList .reading-story-card').first().click();
    await page.locator('#readingDetail').waitFor({state:'visible'});
    assert(await page.locator('#readingSentenceList .reading-kana').count() === 5 && await page.locator('#readingSentenceList .reading-romaji').count() === 5, 'Reading display preferences must persist after reload');

    await page.locator('#modal').waitFor({ state: 'hidden' });
    await visitSection(page, 'home');
    await visitSection(page, 'courses');
    assert(await page.locator('#n5LessonList .lesson').count() === 25, 'N5 section must retain all 25 configured N5 lessons');
    assert(await page.locator('#n5LessonList').isVisible(), 'N5 section should be expanded by default');
    await page.locator('#n4LevelTrigger').click();
    await page.locator('#n4LessonList').waitFor({ state: 'visible' });
    assert(await page.locator('#n4LessonList .lesson').count() === 5, 'N4 must expose all five batch 1 curriculum lessons');
    await page.locator('#n4LessonList [data-lesson-id="n4-l01"]').click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    const n4FirstLesson = await page.locator('#modalContent').innerText();
    const n4VocabularyCount = await page.locator('#modalContent .word').count();
    const n4RenderChecks = {
      title: n4FirstLesson.includes('N4 第1课：说明情况、询问原因与柔和理由'),
      example: n4FirstLesson.includes('実は、昨日から熱があるんです。'),
      grammarPitfalls: n4FirstLesson.includes('易混点：'),
      vocabularyCount: n4VocabularyCount,
      grammarCount: await page.locator('#modalContent .n4-grammar-card').count(),
      questionCount: await page.locator('#modalContent .n4-question').count(),
      kanaExampleCount: await page.locator('#modalContent .n4-lesson-detail .lesson .kana').count()
    };
    assert(n4RenderChecks.title && n4RenderChecks.example && n4RenderChecks.grammarPitfalls && n4VocabularyCount === 13 && n4RenderChecks.grammarCount === 3 && n4RenderChecks.questionCount === 9 && n4RenderChecks.kanaExampleCount >= 6,
      'N4 first lesson golden-template render mismatch: ' + JSON.stringify(n4RenderChecks));
    await page.locator('#modalContent .course-shadow-pass').first().waitFor({ state: 'visible' });
    const n4UiChecks = await page.evaluate(() => {
      const heading = document.querySelector('#modalContent .n4-lesson-detail section h3')?.textContent || '';
      const options = document.querySelector('#modalContent .n4-question-options');
      const labels = [...(options?.querySelectorAll('label') || [])];
      const rects = labels.map(label => label.getBoundingClientRect());
      return {
        heading,
        optionLayout: options ? getComputedStyle(options).display : '',
        optionRows: rects.length === 4 && rects.every((rect, index) => index === 0 || rect.top > rects[index - 1].top),
        optionTargets: rects.every(rect => rect.height >= 44),
        inlinePassButtons: document.querySelectorAll('#modalContent .course-shadow-pass').length,
        bottomPanel: !!document.querySelector('#courseShadowPanel')
      };
    });
    assert(n4UiChecks.heading.startsWith('1. 理解核心表达') && n4UiChecks.optionLayout === 'grid' && n4UiChecks.optionRows && n4UiChecks.optionTargets && n4UiChecks.inlinePassButtons >= 6 && !n4UiChecks.bottomPanel,
      'N4 mobile quiz layout, Arabic subsection numbering, and in-card shadowing mismatch: ' + JSON.stringify(n4UiChecks));
    const n4DialogueChecks = await page.evaluate(() => {
      const turns = [...document.querySelectorAll('#modalContent .n4-dialogue-turn')];
      return {
        count: turns.length,
        everyTurnHasJapanese: turns.every(card => !!card.querySelector('.n4-dialogue-content > b')?.textContent.trim()),
        everyTurnHasKana: turns.every(card => !!card.querySelector('.n4-dialogue-content .kana')?.textContent.trim()),
        everyTurnHasChinese: turns.every(card => !!card.querySelector('.n4-dialogue-content .sub')?.textContent.trim()),
        everyTurnHasRead: turns.every(card => !!card.querySelector('.n4-dialogue-row > button[onclick^="speak("]')),
        everyTurnHasShadow: turns.every(card => !!card.querySelector('.course-shadow-pass')),
        roles: turns.map(card => card.querySelector('.n4-dialogue-role')?.textContent || '')
      };
    });
    assert(n4DialogueChecks.count === 10 && n4DialogueChecks.everyTurnHasJapanese && n4DialogueChecks.everyTurnHasKana && n4DialogueChecks.everyTurnHasChinese && n4DialogueChecks.everyTurnHasRead && n4DialogueChecks.everyTurnHasShadow && n4DialogueChecks.roles.join('') === 'ABABABABAB',
      'N4 dialogue must render each A/B turn as a complete bilingual card with independent read and shadow controls: ' + JSON.stringify(n4DialogueChecks));
    const firstN4Question = page.locator('#modalContent .n4-question').first();
    await firstN4Question.locator('input[type="radio"]').nth(0).check();
    await firstN4Question.locator('button').click();
    await firstN4Question.locator('.n4-question-feedback:not([hidden])').waitFor({ state: 'visible' });
    assert((await firstN4Question.locator('.n4-question-feedback').innerText()).includes('回答正确') && await firstN4Question.locator('input[type="radio"]:disabled').count() === 4,
      'N4 four-choice quiz must display feedback and lock submitted options');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await page.locator('#n4LessonList [data-lesson-id="n4-l02"]').click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    const n4SecondLesson = await page.locator('#modalContent').innerText();
    assert(n4SecondLesson.includes('N4 第2课：尝试、样态判断与程度过度') && n4SecondLesson.includes('この新しい料理を食べてみます。') && await page.locator('#modalContent .word').count() === 13,
      'N4 second lesson did not render its curriculum title, grammar example, and 13 vocabulary items');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    for (const [lessonId, title] of [['n4-l03','N4 第3课：同时进行、事前准备与意外结果'],['n4-l04','N4 第4课：能力变化、习惯养成与个人决定'],['n4-l05','N4 第5课：外部安排、个人打算与既定计划']]) {
      await page.locator('#n4LessonList [data-lesson-id="' + lessonId + '"]').click();
      await page.locator('#modal').waitFor({ state: 'visible' });
      const detail = await page.locator('#modalContent').innerText();
      assert(detail.includes(title) && await page.locator('#modalContent .word').count() === 13 && await page.locator('#modalContent .n4-grammar-card').count() === 3 && await page.locator('#modalContent .n4-question').count() === 9,
        lessonId + ' did not render its complete N4 lesson template');
      await page.locator('#modal button', { hasText: '关闭' }).click();
      await page.locator('#modal').waitFor({ state: 'hidden' });
    }
    await page.locator('#n3LevelTrigger').click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    assert((await page.locator('#modalTitle').innerText()).includes('N3'), 'N3 placeholder did not show a friendly preparing notice');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await visitSection(page, 'progress');
    assert(await page.locator('#progress .profile-group').count() === 2, 'My page should contain progress/review and data-management groups');
    assert(await page.locator('#progress .profile-title').innerText() === 'マイページ', 'My page main title must be pure Japanese');
    assert(await page.locator('#progress .profile-subtitle').innerText() === '学習記録・復習・データ管理', 'My page subtitle must appear as a separate line');
    assert(await page.locator('#progress .section').count() === 0 && !(await page.locator('#progress').innerText()).includes('｜我的'), 'My page must not retain the old mixed-language heading');

    assert(await page.locator('#progress [data-action="review"]').count() === 1, 'My page must contain one review-focus entry');
    assert(await page.locator('#progress [data-action="course-records"]').count() === 1, 'My page must contain one course-practice-record entry');
    await visitSection(page, 'progress');
    await page.locator('#progress [data-action="review"]').click();
    await page.locator('#review').waitFor({ state: 'visible' });
    await visitSection(page, 'progress');
    await page.locator('#progress [data-action="course-records"]').click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    assert(await page.locator('#modalTitle').innerText() === '课程练习记录', 'My-page course-record card did not open its records modal');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await page.locator('#progress [data-action="course-records"]').focus();
    await page.keyboard.press('Enter');
    await page.locator('#modal').waitFor({ state: 'visible' });
    assert(await page.locator('#modalTitle').innerText() === '课程练习记录', 'My-page course-record shortcut failed on keyboard activation');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await page.locator('.tabs button[data-page="kana"]').click();
    await page.locator('#kanaArea .kana-cell').first().waitFor({ state: 'visible' });
    assert(await page.locator('#kanaArea .kana-cell').count() === 104, 'Basic kana module did not render all 104 kana entries');
    const kanaSemantics = await page.locator('#kanaArea .kana-cell').evaluateAll(nodes => ({
      allStaticContainers: nodes.every(node => node.tagName === 'DIV'),
      allButtonRoles: nodes.every(node => node.getAttribute('role') === 'button'),
      allRemovedFromTabOrder: nodes.every(node => node.getAttribute('tabindex') === '-1'),
      allUnpressedInitially: nodes.every(node => node.getAttribute('aria-pressed') === 'false')
    }));
    assert(kanaSemantics.allStaticContainers && kanaSemantics.allButtonRoles &&
      kanaSemantics.allRemovedFromTabOrder && kanaSemantics.allUnpressedInitially,
      'Kana controls must be non-native, non-tabbable role=button containers: ' + JSON.stringify(kanaSemantics));
    assert(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior) === 'auto',
      'Document scrolling must not use global smooth behavior on the kana page');
    assert(await page.locator('#kanaArea .kana-cell .speaker-icon').count() === 104,
      'Kana playback controls must use the shared SVG speaker icon');
    const yoonGrid = page.locator('#kanaArea .kana-card').filter({ has: page.locator('h3', { hasText: '拗音' }) }).locator('.kana-grid');
    assert(await yoonGrid.locator('.kana-cell').count() === 33, 'Yoon grid must contain all 33 combinations');
    const yoonLayout = await yoonGrid.evaluate(node => ({
      columns: getComputedStyle(node).gridTemplateColumns.split(' ').length,
      nowrap: [...node.querySelectorAll('.kana-meta')].every(item => getComputedStyle(item).whiteSpace === 'nowrap'),
      labels: [...node.querySelectorAll('.kana-meta')].slice(0, 3).map(item => item.textContent)
    }));
    assert(yoonLayout.columns === 3, 'Yoon grid must render in exactly three columns: ' + JSON.stringify(yoonLayout));
    assert(yoonLayout.nowrap, 'Yoon katakana/romaji labels must not wrap');
    assert(yoonLayout.labels[0] === 'キャ · kya' && yoonLayout.labels[1] === 'キュ · kyu',
      'Yoon cells must show katakana paired with romaji: ' + JSON.stringify(yoonLayout.labels));
    const firstKana = page.locator('#kanaArea .kana-cell').first();
    await firstKana.scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
    const beforeKanaTap = await firstKana.evaluate(node => {const rect=node.getBoundingClientRect(),grid=node.closest('.kana-grid').getBoundingClientRect();return {scrollY:window.scrollY,cardTop:rect.top,cardOffsetTop:rect.top-grid.top,documentHeight:document.documentElement.scrollHeight,appHeight:document.querySelector('.app').getBoundingClientRect().height,clientWidth:document.documentElement.clientWidth};});
    const firstKanaEntry = await firstKana.getAttribute('data-audio-entry');
    await firstKana.click();
    await page.waitForFunction(entryId => { const d=window.KotonohaAudio.getDiagnostics(); return d.lastEntryId===entryId && ['playing','ended','error'].includes(d.lastPlaybackEvent); }, firstKanaEntry);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const afterKanaTap = await firstKana.evaluate(node => {const rect=node.getBoundingClientRect(),grid=node.closest('.kana-grid').getBoundingClientRect();return {width:rect.width,height:rect.height,gridWidth:grid.width,gridHeight:grid.height,scrollY:window.scrollY,cardTop:rect.top,cardOffsetTop:rect.top-grid.top,documentHeight:document.documentElement.scrollHeight,appHeight:document.querySelector('.app').getBoundingClientRect().height,clientWidth:document.documentElement.clientWidth,focused:document.activeElement===node};});
    assert(Math.abs(beforeKanaTap.scrollY-afterKanaTap.scrollY)<0.5 && Math.abs(beforeKanaTap.cardTop-afterKanaTap.cardTop)<0.5 && Math.abs(beforeKanaTap.cardOffsetTop-afterKanaTap.cardOffsetTop)<0.5 && Math.abs(beforeKanaTap.documentHeight-afterKanaTap.documentHeight)<0.5 && Math.abs(beforeKanaTap.appHeight-afterKanaTap.appHeight)<0.5 && beforeKanaTap.clientWidth===afterKanaTap.clientWidth && !afterKanaTap.focused,
      'Kana audio start must cause zero scrollY/document/app-height shift and must not retain pointer focus: '+JSON.stringify({beforeKanaTap,afterKanaTap}));
    assert(afterKanaTap.height===68 && afterKanaTap.gridHeight>0,'Kana tap changed fixed tile geometry: '+JSON.stringify(afterKanaTap));
    await page.evaluate(() => window.KotonohaAudio.stop());
    // Every kana card must synchronously enter a visible loading state and resolve to its manifest-backed MP3.
    for (let index = 0; index < 104; index++) {
      const button = page.locator('#kanaArea .kana-cell').nth(index);
      await button.click();
      const immediate = await button.evaluate(node => ({
        entry: node.dataset.audioEntry,
        className: node.className,
        pressed: node.getAttribute('aria-pressed'),
        diagnostics: window.KotonohaAudio.getDiagnostics()
      }));
      assert(immediate.entry && immediate.diagnostics.lastEntryId === immediate.entry,
        'Kana card ' + index + ' did not resolve through its manifest entry: ' + JSON.stringify(immediate));
      assert((immediate.className.includes('is-loading') || immediate.className.includes('is-playing')) && immediate.pressed === 'true',
        'Kana card ' + immediate.entry + ' did not show immediate click feedback: ' + JSON.stringify(immediate));
      assert(immediate.diagnostics.lastSrc.endsWith('/audio/kana/' + immediate.entry + '.mp3'),
        'Kana card ' + immediate.entry + ' resolved to an unexpected audio URL: ' + immediate.diagnostics.lastSrc);
      await page.waitForFunction(entryId => { const d=window.KotonohaAudio.getDiagnostics(); return d.lastEntryId===entryId && ['playing','ended','error'].includes(d.lastPlaybackEvent); }, immediate.entry);
      const outcome = await page.evaluate(() => window.KotonohaAudio.getDiagnostics().lastPlaybackEvent);
      assert(outcome === 'playing' || outcome === 'ended', 'Kana audio did not start for ' + immediate.entry + ': ' + outcome);
      await page.evaluate(() => window.KotonohaAudio.stop());
    }
    // Course buttons use the same click capture and audio state lifecycle.
    await page.evaluate(() => window.__KOTONOHA_TEST__.openLesson('n5-l08'));
    await page.locator('#modal').waitFor({ state: 'visible' });
    const courseAudioButton = page.locator('#modalContent button[data-audio-entry]').first();
    await courseAudioButton.waitFor({ state: 'visible' });
    const courseEntry = await courseAudioButton.getAttribute('data-audio-entry');
    await courseAudioButton.click();
    await page.waitForFunction(entryId => {
      const diagnostics = window.KotonohaAudio.getDiagnostics();
      return diagnostics.lastEntryId === entryId && ['playing', 'error'].includes(diagnostics.lastPlaybackEvent);
    }, courseEntry);
    const coursePlayback = await page.evaluate(() => window.KotonohaAudio.getDiagnostics());
    assert(coursePlayback.lastPlaybackEvent === 'playing' && coursePlayback.lastEntryId === courseEntry,
      'Course audio button did not start the expected manifest entry: ' + JSON.stringify(coursePlayback));
    assert(coursePlayback.lastSrc.includes('/audio/lesson08/'),
      'Course audio button resolved outside the lesson 8 audio directory: ' + coursePlayback.lastSrc);
    await page.evaluate(() => window.KotonohaAudio.stop());
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await visitSection(page, 'industry');
    await assertSpeakerSvgButtons(page, '#industryWordList .word button.audio-play-button', 'Food-industry playback buttons');
    assert(await page.locator('#industryWordList .word').count() >= 50, 'Industry vocabulary list must render the complete 50-word set');
    const firstIndustryAudio=page.locator('#industryWordList .word button').first();
    const industryFallbackBaseline=await page.evaluate(() => window.KotonohaAudio.getDiagnostics().fallbackCount);
    await firstIndustryAudio.scrollIntoViewIfNeeded();
    const industryScrollBaseline=await page.evaluate(()=>({y:window.scrollY,height:document.documentElement.scrollHeight,appHeight:document.querySelector('.app').getBoundingClientRect().height}));
    const industryScrollAfter=await page.evaluate(async()=>{const root=document.documentElement,previousBehavior=root.style.scrollBehavior;root.style.scrollBehavior='auto';const max=()=>root.scrollHeight-window.innerHeight;for(let i=1;i<=5;i++){window.scrollTo(0,max()*i/5);await new Promise(resolve=>requestAnimationFrame(resolve));}await new Promise(resolve=>requestAnimationFrame(resolve));const result={y:window.scrollY,maxY:max(),height:root.scrollHeight,appHeight:document.querySelector('.app').getBoundingClientRect().height,industryOverflow:getComputedStyle(document.querySelector('#industry')).overflowY,listOverflow:getComputedStyle(document.querySelector('#industryWordList')).overflowY};root.style.scrollBehavior=previousBehavior;return result;});
    assert(Math.abs(industryScrollAfter.y-industryScrollAfter.maxY)<2 && Math.abs(industryScrollAfter.height-industryScrollBaseline.height)<0.5 && Math.abs(industryScrollAfter.appHeight-industryScrollBaseline.appHeight)<0.5 && industryScrollAfter.industryOverflow==='visible' && industryScrollAfter.listOverflow==='visible',
      'Food-industry list scrolling must remain a single stable document scroller without layout-height changes: '+JSON.stringify({industryScrollBaseline,industryScrollAfter}));
    assert(await firstIndustryAudio.getAttribute('data-audio-entry') === 'v161', 'Industry audio button must bind the exact vocabulary ID');
    // A trusted pointer tap on the word row exercises the same one-instance MP3 player.
    await page.locator('#industryWordList .word').first().click();

    await page.waitForFunction(entryId => { const d=window.KotonohaAudio.getDiagnostics(); return d.lastEntryId===entryId && ['playing','ended'].includes(d.lastPlaybackEvent); }, 'v161');
    const industryPlayback=await page.evaluate(() => window.KotonohaAudio.getDiagnostics());
    assert(industryPlayback.lastEntryId === 'v161' && industryPlayback.lastSrc.includes('/audio/industry/word_v161.mp3') && industryPlayback.fallbackCount === industryFallbackBaseline,
      'Food-industry vocabulary must play its own manifest MP3: ' + JSON.stringify(industryPlayback));

    await visitSection(page, 'vocab');
    const vocabularyArtAudit = await page.evaluate(() => ({
      wordCount: window.KOTONOHA_WORDS.length,
      visibleWordCount: document.querySelectorAll('#wordList .word').length,
      expectedVisiblePitchCount: Array.from(document.querySelectorAll('#wordList .word')).filter(row => { const word=window.KOTONOHA_WORDS.find(item=>item.id===row.dataset.vocabId); return word&&Number.isInteger(window.KOTONOHA_PITCH_ACCENTS.get(word.jp+'\u0000'+word.kana)); }).length,
      mappedCount: window.KOTONOHA_WORDS.filter(word => window.KOTONOHA_VOCAB_ART.render(word).includes('<svg')).length,
      visibleListCount: document.querySelectorAll('#wordList .vocab-illustration[data-vocab-theme] svg').length,
      flashcardIllustrationCount: document.querySelectorAll('#flashcardIllustration svg').length,
      listPitchBadgeCount: document.querySelectorAll('#wordList .kotonoha-pitch-badge').length,
      expectedPitchCount: window.KOTONOHA_WORDS.filter(word => Number.isInteger(window.KOTONOHA_PITCH_ACCENTS.get(word.jp+'\u0000'+word.kana))).length,
      pitchMismatchCount: Array.from(document.querySelectorAll('#wordList .word')).filter(row => { const word=window.KOTONOHA_WORDS.find(item=>item.id===row.dataset.vocabId); const expected=word?window.KOTONOHA_PITCH_ACCENTS.get(word.jp+'\u0000'+word.kana):null; const badge=row.querySelector('.kotonoha-pitch-badge'); return Number.isInteger(expected)?(!badge||badge.textContent!==['⓪','①','②','③','④','⑤'][expected]):!!badge; }).length,
      flashcardPitchBadgeCount: document.querySelectorAll('#flashcardKana .kotonoha-pitch-badge').length,
      themeCount: window.KOTONOHA_VOCAB_ART.themes.length,
      literalNewline: formatQuestionHtml('第一行\\n第二行')
    }));
    assert(vocabularyArtAudit.wordCount >= 267 && vocabularyArtAudit.mappedCount === vocabularyArtAudit.wordCount,
      'Every vocabulary entry must resolve to a vector illustration: ' + JSON.stringify(vocabularyArtAudit));
    assert(vocabularyArtAudit.visibleListCount === 0 && vocabularyArtAudit.flashcardIllustrationCount === 0 && vocabularyArtAudit.themeCount >= 40,
      'Vocabulary list and interactive flashcard must not render illustrations: ' + JSON.stringify(vocabularyArtAudit));
    assert(vocabularyArtAudit.expectedPitchCount >= 180 && vocabularyArtAudit.visibleWordCount === 30 && vocabularyArtAudit.listPitchBadgeCount === vocabularyArtAudit.expectedVisiblePitchCount && vocabularyArtAudit.pitchMismatchCount === 0,
      'Every uniquely matched Kanjium vocabulary entry must show its exact pitch circle, with no badge on unmatched entries: ' + JSON.stringify(vocabularyArtAudit));
    assert(await page.locator('#vocabCategoryTabs .vocab-category-chip').count()===9,'Vocabulary browser must expose All plus eight topic chips');
    await page.locator('#vocabCategoryTabs .vocab-category-chip').nth(1).click();
    assert(await page.locator('#wordList .word').count()>=16,'The demonstratives/question-word category must retain all core mapped entries');
    assert((await page.locator('#flashcardMeta').textContent()).includes('指示词与疑问词'),'Flashcard queue must follow the selected topic category');
    await page.locator('#vocabCategoryTabs .vocab-category-chip').nth(0).click();
    await page.locator('#vocabStatusTabs [data-vocab-status="unknown"]').click();
    assert(await page.locator('#wordList .word').count()===30,'Unknown filter must retain the first 30 unmastered entries');
    await page.locator('#vocabStatusTabs [data-vocab-status="known"]').click();
    assert(await page.locator('#wordList .word').count()===0,'Known filter must return an empty list when no vocabulary is marked known');
    await page.locator('#vocabStatusTabs [data-vocab-status="all"]').click();
    assert(await page.locator('#wordList .word').count()===30,'All filter must restore the default 30-item vocabulary page');
    await page.locator('#wordList .vocab-load-more').click();
    assert(await page.locator('#wordList .word').count()===60,'Load more must append the next 30 vocabulary entries');
    assert(vocabularyArtAudit.literalNewline === '第一行<br>第二行',
      'Literal backslash-n question stems must become HTML line breaks: ' + vocabularyArtAudit.literalNewline);
    await page.locator('#wordList .word .vocab-word-layout').first().click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    assert(await page.locator('#modalContent .vocab-illustration--detail svg').count() === 0,
      'Vocabulary detail modal must remain compact without a generic top illustration');
    assert(!(await page.locator('#modalContent').innerText()).includes('这是非动词词条，不适用动词活用'),
      'Non-verb detail modal must not show an irrelevant conjugation placeholder');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await assertSpeakerSvgButtons(page, '#wordList .word button', 'Vocabulary playback buttons');
    await visitPracticeSection(page, 'grammar');
    await assertSpeakerSvgButtons(page, '#grammarList .lesson .row button[aria-label="播放日语例句"]', 'Grammar example playback buttons');
    await page.evaluate(async () => {
      const synth = window.speechSynthesis;
      if (!synth) return;
      window.__kotonohaDeviceSpeechCalls = 0;
      const original = synth.speak;
      synth.speak = function () { window.__kotonohaDeviceSpeechCalls += 1; };
      try {
        await window.speak('unmapped smoke-test phrase');
      } finally {
        synth.speak = original;
      }
    });
    const deviceSpeechCalls = await page.evaluate(() => window.__kotonohaDeviceSpeechCalls || 0);
    assert(deviceSpeechCalls === 1, 'Missing standard audio did not invoke the Japanese TTS fallback');

    const visibleText = await page.locator('body').innerText();
    for (const forbidden of ['标准音频素材待补', '该条标准音频尚未登记', '已使用设备语音兜底']) {
      assert(!visibleText.includes(forbidden), 'A legacy audio fallback/debug prompt is visible: ' + forbidden);
    }


    // Rapid navigation must settle on one page and never leave stale outgoing surfaces visible.
    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('.tabs button[data-page="courses"]').click();
    await page.locator('.tabs button[data-page="practice"]').click();
    await page.locator('#shadowing .practice-switcher button[data-practice-page="vocab"]').click();
    await page.locator('#vocab .practice-switcher button[data-practice-page="grammar"]').click();
    await page.waitForTimeout(220);
    const settledPages = await page.locator('main section:not(.hide)').evaluateAll(nodes => nodes.map(node => node.id));
    assert(settledPages.length === 1 && settledPages[0] === 'grammar',
      'Rapid page changes left stale sections visible: ' + JSON.stringify(settledPages));
    assert(await page.locator('main section.is-exiting').count() === 0,
      'A page remained in the exiting state after navigation settled');

    await page.locator('.tabs button[data-page="courses"]').click();
    await page.locator('#lessonList .lesson').first().click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    await page.locator('#modal button', { hasText: '关闭' }).click();
    // Reopening during the close animation must cancel the stale close timer.
    await page.locator('#lessonList .lesson').nth(1).click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    await page.waitForTimeout(220);
    assert(await page.locator('#modal').isVisible(), 'A stale close timer hid a modal that had been reopened');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });

    await visitSection(page, 'vocab');
    assert(await page.locator('#wordList .word').count() > 0, 'Vocabulary list did not render');
    await page.locator('#wordList .word').filter({hasText:'私'}).first().locator('.jp').click();
    await page.locator('#modal .word-example-card').waitFor({state:'visible'});
    await page.locator('#modal .detailgrid').waitFor({state:'visible'});
    const exampleText=await page.locator('#modal .word-example-jp').evaluate(node=>node.textContent);
    const detailGridText=await page.locator('#modal .detailgrid').evaluate(node=>node.textContent);
    assert(exampleText === '私は学生です。', 'The 私 word detail must show its concise canonical example');
    assert(detailGridText.includes('アクセント核'), 'Word details must expose the Tokyo pitch-accent field, leaving unverified values blank');
    await page.locator('#modal button', {hasText:'关闭'}).click();
    await page.locator('#modal').waitFor({state:'hidden'});

    await page.locator('#search').fill('私');
    await page.waitForFunction(() => document.querySelectorAll('#flashcardJapanese .kotonoha-pitch-badge').length === 1);
    const mappedFlashcardPitch = await page.locator('#flashcardJapanese .kotonoha-pitch-badge').textContent();
    assert(mappedFlashcardPitch === '⓪', 'A uniquely matched flashcard must show its exact Kanjium circle: ' + mappedFlashcardPitch);
    await page.locator('#search').fill('あなた');
    await page.waitForFunction(() => document.querySelectorAll('#flashcardJapanese .kotonoha-pitch-badge').length === 0);
    assert(await page.locator('#flashcardJapanese .kotonoha-pitch-badge').count() === 0, 'An unmatched flashcard must remain free of placeholder pitch badges');

    await page.locator('#search').fill('日本語');
    assert(await page.locator('#wordList .word').count() > 0, 'Vocabulary search returned no matching entries');
    const alwaysVisibleMeaning = await page.evaluate(() => {
      const ids = ['flashcardJapanese','flashcardKana','flashcardMeaning','flashcardMeta','flashcardExtra'];
      const nodes = ids.map(id => document.getElementById(id));
      const visible = node => {
        if (!node || node.hidden || node.classList.contains('hide')) return false;
        const style = getComputedStyle(node), rect = node.getBoundingClientRect();
        return style.display !== 'none' && style.visibility === 'visible' && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0;
      };
      const card = document.querySelector('#flashcardCard'), front = document.querySelector('#flashcardFront'), stage = document.querySelector('.flashcard-stage');
      return {
        fields: ids.map((id,index) => ({id,text:nodes[index]?.textContent?.trim()||'',visible:visible(nodes[index])})),
        hierarchy: [card,stage,front].map(node => ({id:node?.id||node?.className||'',visible:visible(node),top:node?.getBoundingClientRect().top||0,height:node?.getBoundingClientRect().height||0})),
        meaning: document.querySelector('#flashcardMeaning')?.textContent?.trim() || '',
        meaningVisible: visible(document.querySelector('#flashcardMeaning')),
        metadataVisible: visible(document.querySelector('#flashcardMeta')),
        flipButtonPresent: !!document.querySelector('#flashcardFlip'),
        obsoleteHintPresent: card?.textContent.includes('先读出日语，再翻开词卡检查中文意思。') || false,
        feedbackStatusInsideSpeechWrap: document.querySelector('#flashcardSpeechStatus')?.closest('.flashcard-speech-wrap') === document.querySelector('.flashcard-speech-wrap')
      };
    });
    assert(alwaysVisibleMeaning.fields.every(field => field.text && field.visible) &&
      alwaysVisibleMeaning.meaningVisible && alwaysVisibleMeaning.metadataVisible &&
      alwaysVisibleMeaning.hierarchy.every(node => node.visible) && alwaysVisibleMeaning.feedbackStatusInsideSpeechWrap &&
      !alwaysVisibleMeaning.flipButtonPresent && !alwaysVisibleMeaning.obsoleteHintPresent,
      'Flashcard content hierarchy and feedback must remain visible and compact: ' + JSON.stringify(alwaysVisibleMeaning));

    await visitSection(page, 'grammar');
    assert(await page.locator('#grammarList .lesson').count() > 0, 'Grammar knowledge list did not render');
    await page.locator('#grammarSearch').fill('から');
    assert(await page.locator('#grammarList .lesson').count() > 0, 'Grammar search did not return the から entry');

    await page.locator('.tabs button[data-page="courses"]').click();
    await page.locator('#lessonList .lesson').nth(8).click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    await page.locator('#modalContent #foundationPractice button', { hasText: '开始本课练习' }).click();
    for (let i = 0; i < 9; i++) {
      const correctAnswer = await page.evaluate(() => FOUNDATION_LESSONS['n5-l09'].questions[window.__KOTONOHA_TEST__.foundationIndex][2]);
      const answer = i === 0 ? (correctAnswer + 1) % 4 : correctAnswer;
      await page.locator('#foundationChoices button').nth(answer).click();
      if (i === 0) {
        assert(await page.locator('#foundationChoices button.answer-correct').count() === 1,
          'Correct answer feedback class was not applied');
        assert(await page.locator('#foundationChoices button.answer-incorrect').count() === 1,
          'Incorrect selected-answer feedback class was not applied');
      }
      if (i === 8) await page.evaluate(() => { window.__failLessonCompletionSave = true; });
      await page.locator('#foundationFeedback button').click();
    }
    assert((await page.locator('#foundationPractice .notice').innerText()).includes('成绩暂时未能保存'),
      'Lesson completion save failure was incorrectly shown as completed');
    const failedLessonNineState = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')));
    assert(failedLessonNineState.lessonStatus['n5-l09'] !== 'completed' && failedLessonNineState.lessonStatus['n5-l10'] !== 'in_progress',
      'Lesson progression was persisted despite the simulated storage failure');
    await page.evaluate(() => { window.__failLessonCompletionSave = false; });
    await page.locator('#foundationPractice button', { hasText: '重试保存成绩' }).click();
    const lessonNineProgress = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { current: saved.lessonStatus['n5-l09'], next: saved.lessonStatus['n5-l10'], score: saved.courseResults['n5-l09'] };
    });
    assert(lessonNineProgress.current === 'completed' && lessonNineProgress.next === 'in_progress',
      'Completing N5 lesson 9 did not unlock lesson 10');
    assert(lessonNineProgress.score?.total === 9, 'N5 lesson 9 completion score was not saved');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    const lessonTenCard = page.locator('#lessonList .lesson').filter({ hasText: '第10课' });
    assert(await lessonTenCard.count() === 1, 'Unlocked N5 lesson 10 card was not rendered');
    assert((await lessonTenCard.innerText()).includes('正在学习'), 'Unlocked N5 lesson 10 card did not show its active status');
    await lessonTenCard.click();
    await page.locator('#modal').waitFor({ state: 'visible' });
    const lessonTenModalText = await page.locator('#modalContent').innerText();
    assert(lessonTenModalText.includes('第10课') && lessonTenModalText.includes('数量词') && lessonTenModalText.includes('一つ'),
      'Newly unlocked N5 lesson 10 did not open its quantity-counter lesson content: ' + lessonTenModalText.slice(0, 350));
    assert(await page.locator('#modalContent #countPractice button').count() === 1, 'Unlocked lesson 10 quantity practice start button was not rendered');
    await page.locator('#modalContent #countPractice button').click();
    for (let i = 0; i < 19; i++) {
      const answer = await page.evaluate(() => COUNT_QUESTIONS[countIndex].a);
      await page.locator('#countChoices button').nth(answer).click();
      await page.locator('#countFeedback button').click();
    }
    assert((await page.locator('#countPractice').innerText()).includes('第10课练习完成'),
      'N5 lesson 10 quantity practice did not complete after all 19 questions');
    const lessonTenProgress = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')).lessonStatus);
    assert(lessonTenProgress['n5-l10'] === 'completed' && lessonTenProgress['n5-l11'] === 'in_progress',
      'Completing N5 lesson 10 did not unlock lesson 11');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    const lessonElevenCard = page.locator('#lessonList .lesson').filter({ hasText: '第11课' });
    assert((await lessonElevenCard.innerText()).includes('正在学习'), 'Unlocked N5 lesson 11 card did not show its active status');
    await lessonElevenCard.click();
    const lessonElevenModalText = await page.locator('#modalContent').innerText();
    assert(lessonElevenModalText.includes('N5 第11课｜时间、日期与日程') && await page.locator('#modalContent #foundationPractice button').count() === 1,
      'Unlocked N5 lesson 11 did not render its lesson content and practice entry');
    await page.locator('#modalContent #foundationPractice button').click();
    for (let i = 0; i < 9; i++) {
      const answer = await page.evaluate(() => FOUNDATION_LESSONS['n5-l11'].questions[window.__KOTONOHA_TEST__.foundationIndex][2]);
      await page.locator('#foundationChoices button').nth(answer).click();
      await page.locator('#foundationFeedback button').click();
    }
    const lessonElevenProgress = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')).lessonStatus);
    assert(lessonElevenProgress['n5-l11'] === 'completed' && lessonElevenProgress['n5-l12'] === 'in_progress',
      'Completing N5 lesson 11 did not unlock lesson 12');
    assert(lessonElevenProgress['n5-l08'] === 'review',
      'Completing a later lesson unexpectedly changed the lesson 8 review status');
    const repeatedUnlockState = await page.evaluate(() => {
      const result = completeLessonAndUnlockNext('n5-l11');
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { result, current: saved.lessonStatus['n5-l11'], next: saved.lessonStatus['n5-l12'], review: saved.lessonStatus['n5-l08'] };
    });
    assert(repeatedUnlockState.result === true && repeatedUnlockState.current === 'completed' &&
      repeatedUnlockState.next === 'in_progress' && repeatedUnlockState.review === 'review',
      'Repeating lesson completion downgraded an unlocked or review lesson');
    await page.locator('#modal button', { hasText: '关闭' }).click();
    const lessonTwelveCard = page.locator('#lessonList .lesson').filter({ hasText: '第12课' });
    assert((await lessonTwelveCard.innerText()).includes('正在学习'), 'Unlocked N5 lesson 12 card did not show its active status');
    await lessonTwelveCard.click();
    const lessonTwelveModalText = await page.locator('#modalContent').innerText();
    assert(lessonTwelveModalText.includes('N5 第12课｜频率与日常习惯') && lessonTwelveModalText.includes('いつも') && lessonTwelveModalText.includes('ぜんぜん'),
      'Unlocked N5 lesson 12 did not render its lesson content');
    await page.locator('#modal button', { hasText: '关闭' }).click();

    // Lesson 25 now teaches conditionals; the separate comprehensive review covers the full N5 syllabus.
    await page.evaluate(() => {
      $('modalContent').innerHTML = renderFoundationLesson('n5-l25');
      showModal();
    });
    const lesson25Text = await page.locator('#modalContent').innerText();
    assert(lesson25Text.includes('N5 第25课｜条件与假设') && lesson25Text.includes('た形＋ら') && lesson25Text.includes('ても'),
      'Lesson 25 must teach conditional and concessive forms');
    await page.locator('#modalContent #foundationPractice button').click();
    for (let i = 0; i < 9; i++) {
      const answer = await page.evaluate(() => FOUNDATION_LESSONS['n5-l25'].questions[window.__KOTONOHA_TEST__.foundationIndex][2]);
      await page.locator('#foundationChoices button').nth(answer).click();
      await page.locator('#foundationFeedback button').click();
    }
    const lesson25Result = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')).courseResults['n5-l25']);
    assert(lesson25Result?.score === 9 && lesson25Result.total === 9, 'Lesson 25 condition lesson must save all nine question results');
    assert((await page.locator('#foundationPractice .notice').innerText()).includes('答对 9 / 9 题'),
      'Lesson 25 completion screen did not show the nine-question result');

    await page.evaluate(() => openN5ComprehensiveReview());
    const reviewText = await page.locator('#modalContent').innerText();
    assert(reviewText.includes('核心助词速查') && reviewText.includes('动词活用速查') && reviewText.includes('35道综合测试题'),
      'N5 comprehensive review quick-reference module is incomplete');
    await page.locator('#modalContent button', { hasText: '开始综合测试' }).click();
    const reviewQuestionCount = await page.evaluate(() => N5_COMPREHENSIVE_REVIEW.questions.length);
    assert(reviewQuestionCount === 35, 'N5 comprehensive review must expose all 35 questions');
    for (let i = 0; i < reviewQuestionCount; i++) {
      const answer = await page.evaluate(() => N5_COMPREHENSIVE_REVIEW.questions[n5ReviewIndex][2]);
      await page.locator('#modalContent button').nth(answer).click();
      await page.locator('#modalContent button').last().click();
    }
    assert((await page.locator('#modalContent').innerText()).includes('答对 35 / 35 题（100%）'),
      'N5 comprehensive review did not complete all thirty-five questions');
    
    // Older lesson results without levelBreakdown must remain readable beside newly tagged results.
    // Dismiss the lesson modal through its visible UI control before navigating to progress.
    await page.locator('#modal button', { hasText: '关闭' }).click();
    await page.evaluate(() => {
      state.courseResults['n5-l08'] = { score: 4, total: 5, percentage: 80, completedAt: '2026-12-01T00:00:00.000Z' };
      save();
      renderCourseProgress();
    });
    await page.locator('.tabs button[data-page="progress"]').click();
    const courseProgressText = await page.locator('#courseProgress').innerText();
    assert(courseProgressText.includes('4/5 题（80%）'),
      'Legacy course result without levelBreakdown was not displayed');
    const expectedCourseBreakdown = Object.entries(lesson25Result.levelBreakdown || {}).map(([level, item]) => level + ' ' + item.correct + '/' + item.total + '题（' + item.percentage + '%）').join('；');
    assert(expectedCourseBreakdown && courseProgressText.includes(expectedCourseBreakdown),
      'New N5/N4 breakdown was not retained in course progress: ' + expectedCourseBreakdown);
    await page.locator('.tabs button[data-page="courses"]').click();
    await visitSection(page, 'listening');
    const shuffleControl = page.locator('#listenShuffleToggle');
    assert(await shuffleControl.textContent() === '随机打乱' && await shuffleControl.getAttribute('aria-pressed') === 'false', 'Listening must start in original question order');
    await shuffleControl.click();
    assert(await shuffleControl.textContent() === '恢复顺序' && await shuffleControl.getAttribute('aria-pressed') === 'true', 'Listening shuffle toggle did not activate');
    await shuffleControl.click();
    assert(await shuffleControl.textContent() === '随机打乱' && await shuffleControl.getAttribute('aria-pressed') === 'false', 'Listening shuffle toggle did not restore original order');
    await page.locator('#listenArea button', { hasText: '开始听力练习' }).click();
    assert(await page.locator('#listenArea button').count() >= 2, 'Listening exercise did not render its answer choices');
    const listeningCheckpointBeforeReload = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1'))?.activePractice || null);
    assert(listeningCheckpointBeforeReload?.module === 'basicListening' && listeningCheckpointBeforeReload.index === 0,
      'Listening checkpoint was not persisted before reload: ' + JSON.stringify(listeningCheckpointBeforeReload));
    await page.reload({ waitUntil: 'domcontentloaded' });
    const listeningCheckpointAfterReload = await page.evaluate(() => ({
      activePractice: JSON.parse(localStorage.getItem('jpStudyApp_v1'))?.activePractice || null,
      notice: document.querySelector('#myResumePracticeCard')?.innerText || '',
      homeClass: document.querySelector('#home')?.className || '',
      storageNotice: document.querySelector('#storageNotice')?.innerText || '',
      pageErrors: window.__smokePageErrors || []
    }));
    assert(listeningCheckpointAfterReload.activePractice?.module === 'basicListening',
      'Listening checkpoint did not survive reload: ' + JSON.stringify(listeningCheckpointAfterReload));
    await page.locator('.tabs button[data-page="progress"]').click();
    await page.locator('#myResumePracticeCard').waitFor({ state: 'visible' });
    assert((await page.locator('#myResumePracticeCard').innerText()).includes('继续'), 'Saved listening practice did not offer a resume action');
    await page.locator('#myResumePracticeCard button', { hasText: '继续练习' }).click();
    await page.locator('#listenChoices button').first().waitFor({ state: 'visible' });
    const firstListeningAnswer = await page.evaluate(() => LISTENING_QUESTIONS[window.__KOTONOHA_TEST__.listenIndex].a);
    await page.locator('#listenChoices button').nth(firstListeningAnswer).click();
    const answeredListening = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice);
    assert(answeredListening.module === 'basicListening' && answeredListening.answered === true,
      'Listening answer was not persisted before reload');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('.tabs button[data-page="progress"]').click();
    await page.locator('#myResumePracticeCard').waitFor({ state: 'visible' });
    await page.locator('#myResumePracticeCard button', { hasText: '继续练习' }).click();
    await page.locator('#listenFeedback button').last().waitFor({ state: 'visible' });
    const restoredListening = await page.evaluate(() => ({
      index: window.__KOTONOHA_TEST__.listenIndex,
      score: window.__KOTONOHA_TEST__.listenScore,
      answered: window.__KOTONOHA_TEST__.listenAnswered
    }));
    assert(restoredListening.index === 0 && restoredListening.score === 1 && restoredListening.answered,
      'Listening answered state and score did not restore exactly after reload');
    await page.locator('#listenFeedback button').last().click();
    for (let question = 1; question < 30; question++) {
      const correctAnswer = await page.evaluate(() => LISTENING_QUESTIONS[window.__KOTONOHA_TEST__.listenIndex].a);
      await page.locator('#listenChoices button').nth(correctAnswer).click();
      await page.locator('#listenFeedback button').last().waitFor({ state: 'visible' });
      await page.locator('#listenFeedback button').last().click();
    }
    await page.getByText('完成！答对 30 / 30 题').waitFor({ state: 'visible' });
    const listeningState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { sessions: saved.listeningSessions.length, activePractice: saved.activePractice, score: saved.listeningSessions[0]?.score };
    });
    assert(listeningState.sessions === 1 && listeningState.score === 30,
      'Completed listening result was not saved exactly once with the expected score');
    assert(listeningState.activePractice === null, 'Completed listening exercise left a stale checkpoint');

    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('#home .home-industry-card').click();
    await page.locator('#industry').waitFor({ state: 'visible' });
    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('.tabs button[data-page="progress"]').click();
    await page.locator('.data-center-card').click();
    await page.locator('#backup').waitFor({ state: 'visible' });
    await page.locator('.tabs button[data-page="progress"]').click();
    await page.locator('#courseProgress').waitFor({ state: 'visible' });

    // Complete a real random 25-question mock exam through Practice (not the removed My Page duplicate).
    await visitSection(page, 'exam');
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#exam button', { hasText: '随机抽题 25 题模拟考' }).click();
    await page.locator('#exam').waitFor({ state: 'visible' });
    const chooseAndAnswer = async question => {
      await page.locator('#examChoices button').first().waitFor({ state: 'visible' });
      const answerInfo = await page.evaluate(() => ({
        answer: examQuestions[window.__KOTONOHA_TEST__.examIndex].answer,
        count: examQuestions[window.__KOTONOHA_TEST__.examIndex].choices.length
      }));
      const choice = question % 2 === 0
        ? answerInfo.answer
        : (answerInfo.answer + 1) % answerInfo.count;
      await page.locator('#examChoices button').nth(choice).click();
      await page.locator('#examFeedback button').last().waitFor({ state: 'visible' });
    };

    // Interrupt after an answered question and verify the exact checkpoint survives reload.
    await chooseAndAnswer(0);
    await page.locator('#examFeedback button').last().click();
    await chooseAndAnswer(1);
    const interrupted = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice);
    assert(interrupted.module === 'mockExam' && interrupted.index === 1 && interrupted.answered === true,
      'Mock exam did not persist the answered-question checkpoint');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('.tabs button[data-page="progress"]').click();
    await page.locator('#myResumePracticeCard').waitFor({ state: 'visible' });
    await page.locator('#myResumePracticeCard button', { hasText: '继续练习' }).click();
    await page.locator('#exam').waitFor({ state: 'visible' });
    const resumedExam = await page.evaluate(() => ({
      index: window.__KOTONOHA_TEST__.examIndex,
      score: window.__KOTONOHA_TEST__.examScore,
      answered: window.__KOTONOHA_TEST__.examAnswered,
      stored: JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice
    }));
    assert(resumedExam.index === interrupted.index && resumedExam.score === interrupted.score && resumedExam.answered,
      'Reloaded mock exam did not restore its question, score and answered state exactly');
    assert(resumedExam.stored.index === 1 && resumedExam.stored.answered === true,
      'Resumed mock exam checkpoint changed unexpectedly');
    await page.locator('#examFeedback button').last().click();

    for (let question = 2; question < 25; question++) {
      await chooseAndAnswer(question);
      await page.locator('#examFeedback button').last().click();
    }
    await page.getByText('考试完成！').waitFor({ state: 'visible' });
    const examState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return {
        sessions: saved.examSessions.length,
        activePractice: saved.activePractice,
        wrongCount: Object.keys(saved.courseWrong || {}).length
      };
    });
    assert(examState.sessions === 1, 'Completed mock exam was not saved exactly once');
    assert(examState.activePractice === null, 'Completed mock exam left a stale resume checkpoint');
    assert(examState.wrongCount > 0, 'Incorrect mock exam answers were not recorded');

    await page.locator('#examArea button', { hasText: '查看错题' }).click();
    await page.locator('#wrongReviewArea button', { hasText: '标记已复习' }).first().waitFor({ state: 'visible' });
    const pendingBefore = await page.locator('#wrongReviewArea button', { hasText: '标记已复习' }).count();
    await page.locator('#wrongReviewArea button', { hasText: '标记已复习' }).first().click();
    const pendingAfter = await page.locator('#wrongReviewArea button', { hasText: '标记已复习' }).count();
    assert(pendingAfter === pendingBefore - 1, 'Marking a wrong answer as reviewed did not update the review list');
    const reviewedWrongCount = await page.evaluate(() =>
      Object.keys(JSON.parse(localStorage.getItem('jpStudyApp_v1')).courseWrong || {}).length
    );

    // Complete the food-manufacturing knowledge quiz and verify its result is saved.
    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('#home .home-industry-card').click();
    await page.locator('#industry').waitFor({ state: 'visible' });
    await page.locator('#industryQuiz button', { hasText: '开始小测' }).click();
    for (let question = 0; question < 5; question++) {
      const answerInfo = await page.evaluate(() => ({
        answer: INDUSTRY_QUESTIONS[industryIndex].a,
        count: INDUSTRY_QUESTIONS[industryIndex].c.length
      }));
      const choice = question % 2 === 0
        ? answerInfo.answer
        : (answerInfo.answer + 1) % answerInfo.count;
      await page.locator('#industryChoices button').nth(choice).click();
      await page.locator('#industryFeedback button').waitFor({ state: 'visible' });
      if (question === 4) {
        await page.evaluate(() => { window.__failIndustryQuizCompletionSave = true; });
        await page.locator('#industryFeedback button').click();
        await page.locator('#industryQuiz button', { hasText: '重试保存成绩' }).waitFor({ state: 'visible' });
        const failedQuizSave = await page.evaluate(() => ({
          sessions: state.industryQuizSessions?.length || 0,
          active: state.activePractice?.module,
          persisted: JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice?.module
        }));
        assert(failedQuizSave.sessions === 0 && failedQuizSave.active === 'industryQuiz' && failedQuizSave.persisted === 'industryQuiz',
          'Failed food-manufacturing quiz completion did not roll back its score and preserve the checkpoint');
        await page.evaluate(() => { window.__failIndustryQuizCompletionSave = false; });
        await page.locator('#industryQuiz button', { hasText: '重试保存成绩' }).click();
      } else {
        await page.locator('#industryFeedback button').click();
      }
    }
    await page.getByText('小测完成！').waitFor({ state: 'visible' });
    const industryState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return {
        sessions: saved.industryQuizSessions.length,
        activePractice: saved.activePractice,
        wrongCount: (saved.industryWrong || []).length
      };
    });
    assert(industryState.sessions === 1, 'Food-manufacturing quiz result was not saved exactly once');
    assert(industryState.activePractice === null, 'Completed food-manufacturing quiz left a stale checkpoint');

    // Complete the six-question food-factory supervisor instruction listening exercise.
    await page.locator('#industryListening button', { hasText: '开始听力训练' }).click();
    for (let question = 0; question < 6; question++) {
      const correctAnswer = await page.evaluate(() => INDUSTRY_LISTENING[industryListenIndex].a);
      await page.locator('#industryListenChoices button').nth(correctAnswer).click();
      await page.locator('#industryListenFeedback button').waitFor({ state: 'visible' });
      if (question === 5) {
        await page.evaluate(() => { window.__failIndustryListeningCompletionSave = true; });
        await page.locator('#industryListenFeedback button').click();
        await page.locator('#industryListening button', { hasText: '重试保存成绩' }).waitFor({ state: 'visible' });
        const failedListeningSave = await page.evaluate(() => ({
          sessions: state.industryListeningSessions?.length || 0,
          active: state.activePractice?.module,
          persisted: JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice?.module
        }));
        assert(failedListeningSave.sessions === 0 && failedListeningSave.active === 'industryListening' && failedListeningSave.persisted === 'industryListening',
          'Failed supervisor-listening completion did not roll back its score and preserve the checkpoint');
        await page.evaluate(() => { window.__failIndustryListeningCompletionSave = false; });
        await page.locator('#industryListening button', { hasText: '重试保存成绩' }).click();
      } else {
        await page.locator('#industryListenFeedback button').click();
      }
    }
    await page.getByText('听力训练完成！答对 6 / 6 题').waitFor({ state: 'visible' });
    const industryListeningState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return {
        sessions: saved.industryListeningSessions.length,
        activePractice: saved.activePractice,
        score: saved.industryListeningSessions[0]?.score
      };
    });
    assert(industryListeningState.sessions === 1 && industryListeningState.score === 6,
      'Food-factory supervisor listening result was not saved exactly once with the expected score');
    assert(industryListeningState.activePractice === null,
      'Completed food-factory supervisor listening left a stale checkpoint');

    // Complete all food-factory roleplay rounds and verify saved score/checkpoint cleanup.
    await page.locator('#industryRoleplay button', { hasText: '开始角色扮演' }).click();
    const roleplayTotal = await page.evaluate(() => INDUSTRY_ROLEPLAY.length);
    for (let question = 0; question < roleplayTotal; question++) {
      const correctAnswer = await page.evaluate(() => INDUSTRY_ROLEPLAY[industryRoleIndex].a);
      await page.locator('#industryRoleChoices button').nth(correctAnswer).click();
      await page.locator('#industryRoleFeedback button').last().waitFor({ state: 'visible' });
      await page.locator('#industryRoleFeedback button').last().click();
    }
    await page.getByText(new RegExp(`角色扮演完成！答对 ${roleplayTotal} / ${roleplayTotal} 轮`)).waitFor({ state: 'visible' });
    const roleplayState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { sessions: saved.industryRoleplaySessions.length, score: saved.industryRoleplaySessions[0]?.score, activePractice: saved.activePractice };
    });
    assert(roleplayState.sessions === 1 && roleplayState.score === roleplayTotal,
      'Food-factory roleplay score was not saved exactly once');
    assert(roleplayState.activePractice === null, 'Completed food-factory roleplay left a stale checkpoint');

    // Complete the food-factory Japanese vocabulary and food-safety matching exercise.
    await page.locator('#industryLanguageSafety button', { hasText: '开始配对训练' }).click();
    const languageTotal = await page.evaluate(() => INDUSTRY_LANGUAGE_SAFETY.length);
    for (let question = 0; question < languageTotal; question++) {
      const correctAnswer = await page.evaluate(() => INDUSTRY_LANGUAGE_SAFETY[window.__KOTONOHA_TEST__.industryLangIndex].a);
      await page.locator('#industryLanguageChoices button').nth(correctAnswer).click();
      await page.locator('#industryLanguageFeedback button').last().waitFor({ state: 'visible' });
      if (question === 0) {
        const checkpoint = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice);
        assert(checkpoint.module === 'industryLanguage' && checkpoint.index === 0 && checkpoint.answered === true,
          'Food-factory language matching did not persist its answered checkpoint');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.locator('.tabs button[data-page="progress"]').click();
        await page.locator('#myResumePracticeCard button', { hasText: '继续练习' }).waitFor({ state: 'visible' });
        await page.locator('#myResumePracticeCard button', { hasText: '继续练习' }).click();
        await page.locator('#industryLanguageFeedback button').last().waitFor({ state: 'visible' });
        const restored = await page.evaluate(() => ({
          index: window.__KOTONOHA_TEST__.industryLangIndex,
          score: window.__KOTONOHA_TEST__.industryLangScore,
          answered: window.__KOTONOHA_TEST__.industryLangAnswered,
          selected: state.activePractice?.selected
        }));
        assert(restored.index === 0 && restored.score === 1 && restored.answered,
          'Food-factory language matching answered checkpoint did not restore its exact progress');
        assert(restored.selected === correctAnswer,
          'Food-factory language matching selected answer did not restore correctly');
      }
      if (question === languageTotal - 1) {
        await page.evaluate(() => { window.__failIndustryLanguageCompletionSave = true; });
        await page.locator('#industryLanguageFeedback button').last().click();
        await page.locator('#industryLanguageSafety button', { hasText: '重试保存成绩' }).waitFor({ state: 'visible' });
        const failedCompletion = await page.evaluate(() => ({
          sessions: state.industryLanguageSessions?.length || 0,
          activePractice: state.activePractice,
          persisted: JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice
        }));
        assert(failedCompletion.sessions === 0, 'Failed language-session persistence retained an in-memory score');
        assert(failedCompletion.activePractice?.module === 'industryLanguage',
          'Failed language-session persistence discarded the in-memory checkpoint');
        assert(failedCompletion.persisted?.module === 'industryLanguage',
          'Failed language-session persistence discarded the saved checkpoint');
        await page.evaluate(() => { window.__failIndustryLanguageCompletionSave = false; });
        await page.locator('#industryLanguageSafety button', { hasText: '重试保存成绩' }).click();
      } else {
        await page.locator('#industryLanguageFeedback button').last().click();
      }
    }
    await page.getByText(new RegExp('配对训练完成：' + languageTotal + ' / ' + languageTotal)).waitFor({ state: 'visible' });
    const languageState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { sessions: saved.industryLanguageSessions.length, score: saved.industryLanguageSessions[0]?.score, activePractice: saved.activePractice };
    });
    assert(languageState.sessions === 1 && languageState.score === languageTotal,
      'Food-factory Japanese vocabulary and safety matching result was not saved exactly once');
    assert(languageState.activePractice === null,
      'Completed food-factory Japanese vocabulary and safety matching left a stale checkpoint');

    // Complete the food hygiene and quality knowledge examination.
    await page.locator('#industryKnowledgeExam button', { hasText: '开始专业知识考核' }).click();
    const knowledgeTotal = await page.evaluate(() => INDUSTRY_KNOWLEDGE_QUESTIONS.length);
    for (let question = 0; question < knowledgeTotal; question++) {
      const correctAnswer = await page.evaluate(() => INDUSTRY_KNOWLEDGE_QUESTIONS[industryKnowledgeIndex].a);
      await page.locator('#industryKnowledgeChoices button').nth(correctAnswer).click();
      await page.locator('#industryKnowledgeFeedback button').waitFor({ state: 'visible' });
      await page.locator('#industryKnowledgeFeedback button').click();
    }
    await page.getByText(new RegExp(`专业知识考核完成！答对 ${knowledgeTotal} / ${knowledgeTotal} 题`)).waitFor({ state: 'visible' });
    const knowledgeState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { sessions: saved.industryKnowledgeSessions.length, score: saved.industryKnowledgeSessions[0]?.score, activePractice: saved.activePractice };
    });
    assert(knowledgeState.sessions === 1 && knowledgeState.score === knowledgeTotal,
      'Food hygiene knowledge examination score was not saved exactly once');
    assert(knowledgeState.activePractice === null, 'Completed food hygiene knowledge examination left a stale checkpoint');

    // Complete the food safety scenario examination.
    await page.locator('#industrySafetyExam button', { hasText: '开始情景考试' }).click();
    const safetyTotal = await page.evaluate(() => INDUSTRY_SAFETY_QUESTIONS.length);
    for (let question = 0; question < safetyTotal; question++) {
      const correctAnswer = await page.evaluate(() => INDUSTRY_SAFETY_QUESTIONS[industrySafetyIndex].a);
      await page.locator('#industrySafetyChoices button').nth(correctAnswer).click();
      await page.locator('#industrySafetyFeedback button').waitFor({ state: 'visible' });
      if (question === safetyTotal - 1) {
        await page.evaluate(() => { window.__failIndustrySafetyCompletionSave = true; });
        await page.locator('#industrySafetyFeedback button').click();
        await page.locator('#industrySafetyExam button', { hasText: '重试保存成绩' }).waitFor({ state: 'visible' });
        const failedSafetySave = await page.evaluate(() => ({
          sessions: state.industrySafetySessions?.length || 0,
          active: state.activePractice?.module,
          persisted: JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice?.module
        }));
        assert(failedSafetySave.sessions === 0 && failedSafetySave.active === 'industrySafety' && failedSafetySave.persisted === 'industrySafety',
          'Failed food-safety completion did not roll back its score and preserve the checkpoint');
        await page.evaluate(() => { window.__failIndustrySafetyCompletionSave = false; });
        await page.locator('#industrySafetyExam button', { hasText: '重试保存成绩' }).click();
      } else {
        await page.locator('#industrySafetyFeedback button').click();
      }
    }
    await page.getByText(new RegExp(`情景考试完成！答对 ${safetyTotal} / ${safetyTotal} 题`)).waitFor({ state: 'visible' });
    const safetyState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { sessions: saved.industrySafetySessions.length, score: saved.industrySafetySessions[0]?.score, activePractice: saved.activePractice };
    });
    assert(safetyState.sessions === 1 && safetyState.score === safetyTotal,
      'Food safety scenario examination score was not saved exactly once');
    assert(safetyState.activePractice === null, 'Completed food safety scenario examination left a stale checkpoint');

    // Complete the randomized food-factory practical examination with answered checkpoint reload recovery.
    await page.locator('#industryPracticalExam button', { hasText: '开始综合测验' }).click();
    const practicalTotal = await page.evaluate(() => INDUSTRY_PRACTICAL_QUESTIONS.length);
    for (let question = 0; question < practicalTotal; question++) {
      const correctAnswer = await page.evaluate(() =>
        INDUSTRY_PRACTICAL_QUESTIONS[window.__KOTONOHA_TEST__.industryPracticalOrder[window.__KOTONOHA_TEST__.industryPracticalIndex]].a
      );
      await page.locator('#industryPracticalChoices button').nth(correctAnswer).click();
      await page.locator('#industryPracticalFeedback button').waitFor({ state: 'visible' });
      if (question === 0) {
        const checkpointBeforeReload = await page.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')).activePractice);
        assert(Array.isArray(checkpointBeforeReload.order) && checkpointBeforeReload.order.length === practicalTotal,
          'Practical examination did not persist its randomized question order');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.locator('.tabs button[data-page="progress"]').click();
        await page.locator('#myResumePracticeCard button', { hasText: '继续练习' }).waitFor({ state: 'visible' });
        await page.locator('#myResumePracticeCard button', { hasText: '继续练习' }).click();
        await page.locator('#industryPracticalFeedback button').waitFor({ state: 'visible' });
        const restoredPractical = await page.evaluate(() => ({
          order: window.__KOTONOHA_TEST__.industryPracticalOrder,
          index: window.__KOTONOHA_TEST__.industryPracticalIndex,
          score: window.__KOTONOHA_TEST__.industryPracticalScore,
          answered: window.__KOTONOHA_TEST__.industryPracticalAnswered,
          selected: state.activePractice?.selected
        }));
        assert(JSON.stringify(restoredPractical.order) === JSON.stringify(checkpointBeforeReload.order),
          'Practical examination randomized order changed after reload');
        assert(restoredPractical.index === 0 && restoredPractical.score === 1 && restoredPractical.answered,
          'Practical examination answered checkpoint did not restore its exact question and score');
        assert(restoredPractical.selected === correctAnswer,
          'Practical examination selected answer did not restore correctly');
      }
      await page.locator('#industryPracticalFeedback button').click();
    }
    await page.getByText(new RegExp(`综合测验完成！答对 ${practicalTotal} / ${practicalTotal} 题`)).waitFor({ state: 'visible' });
    const practicalState = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return { sessions: saved.industryExamSessions.length, score: saved.industryExamSessions[0]?.score, activePractice: saved.activePractice };
    });
    assert(practicalState.sessions === 1 && practicalState.score === practicalTotal,
      'Food-factory practical examination score was not saved exactly once');
    assert(practicalState.activePractice === null, 'Completed food-factory practical examination left a stale checkpoint');

    // Export the resulting learning state and import it into an isolated browser profile.
    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('.tabs button[data-page="progress"]').click();
    await page.locator('.data-center-card').click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#export').click()
    ]);
    const backupPath = await download.path();
    assert(backupPath, 'Backup export did not produce a downloadable file');
    const backupBuffer = fs.readFileSync(backupPath);
    const backupData = JSON.parse(backupBuffer.toString('utf8'));
    assert(backupData.schemaVersion === '1.3.0', 'Exported backup schema version was unexpected');
    assert(backupData.state.examSessions.length === 1, 'Exported backup omitted the completed exam');
    assert(backupData.state.industryQuizSessions.length === 1, 'Exported backup omitted the food-manufacturing quiz result');
    assert(backupData.state.industryLanguageSessions.length === 1, 'Exported backup omitted the food-factory language matching result');
    assert(backupData.state.industryListeningSessions.length === 1, 'Exported backup omitted the food-factory listening result');
    assert(backupData.state.industryRoleplaySessions.length === 1, 'Exported backup omitted the food-factory roleplay result');
    assert(backupData.state.industryKnowledgeSessions.length === 1, 'Exported backup omitted the food hygiene knowledge result');
    assert(backupData.state.industrySafetySessions.length === 1, 'Exported backup omitted the food safety scenario result');
    assert(backupData.state.industryExamSessions.length === 1, 'Exported backup omitted the food-factory practical result');

    const restoreContext = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    const restorePage = await restoreContext.newPage();
    restorePage.on('pageerror', error => pageErrors.push(error.message));
    await restorePage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await restorePage.locator('.tabs button[data-page="home"]').click();
    await restorePage.locator('.tabs button[data-page="progress"]').click();
    await restorePage.locator('.data-center-card').click();
    const importDialogs = [];
    restorePage.on('dialog', async dialog => {
      importDialogs.push(dialog.message());
      await dialog.accept();
    });
    await restorePage.locator('#importFile').setInputFiles({
      name: 'kotonoha-test-backup.json',
      mimeType: 'application/json',
      buffer: backupBuffer
    });
    await restorePage.locator('#import').click();
    await restorePage.waitForFunction(() => {
      const raw = localStorage.getItem('jpStudyApp_v1');
      return raw && JSON.parse(raw).examSessions?.length === 1;
    });
    assert(importDialogs.some(message => message.includes('备份导入成功')), 'Backup import did not report success');
    const restored = await restorePage.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')));
    assert(restored.examSessions.length === 1, 'Imported backup did not restore exam history');
    assert(restored.industryQuizSessions.length === 1, 'Imported backup did not restore food-manufacturing quiz history');
    assert(restored.industryLanguageSessions.length === 1, 'Imported backup did not restore food-factory language matching history');
    assert(restored.industryListeningSessions.length === 1, 'Imported backup did not restore food-factory listening history');
    assert(restored.industryRoleplaySessions.length === 1, 'Imported backup did not restore food-factory roleplay history');
    assert(restored.industryKnowledgeSessions.length === 1, 'Imported backup did not restore food hygiene knowledge history');
    assert(restored.industrySafetySessions.length === 1, 'Imported backup did not restore food safety scenario history');
    assert(restored.industryExamSessions.length === 1, 'Imported backup did not restore food-factory practical history');
    assert((restored.industryWrong || []).length === industryState.wrongCount, 'Imported backup did not restore food-manufacturing wrong answers');
    assert(Object.keys(restored.courseWrong || {}).length === reviewedWrongCount, 'Imported backup did not restore the post-review course wrong-answer state');
    assert(restored.activePractice === null, 'Imported backup unexpectedly restored a completed practice checkpoint');

    // Re-import the identical backup and verify that session IDs make the merge idempotent.
    const beforeDuplicateImport = await restorePage.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return {
        exams: saved.examSessions.length,
        quizzes: saved.industryQuizSessions.length,
        language: saved.industryLanguageSessions.length,
        listening: saved.industryListeningSessions.length,
        roleplay: saved.industryRoleplaySessions.length,
        knowledge: saved.industryKnowledgeSessions.length,
        safety: saved.industrySafetySessions.length,
        practical: saved.industryExamSessions.length
      };
    });
    await restorePage.locator('#importFile').setInputFiles({
      name: 'kotonoha-test-backup-duplicate.json',
      mimeType: 'application/json',
      buffer: backupBuffer
    });
    await restorePage.locator('#import').click();
    await restorePage.waitForFunction(() => !document.querySelector('#import').disabled);
    assert(importDialogs.filter(message => message.includes('备份导入成功')).length >= 2,
      'Repeated import of the same backup did not complete successfully');
    const afterDuplicateImport = await restorePage.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      return {
        exams: saved.examSessions.length,
        quizzes: saved.industryQuizSessions.length,
        language: saved.industryLanguageSessions.length,
        listening: saved.industryListeningSessions.length,
        roleplay: saved.industryRoleplaySessions.length,
        knowledge: saved.industryKnowledgeSessions.length,
        safety: saved.industrySafetySessions.length,
        practical: saved.industryExamSessions.length
      };
    });
    assert(JSON.stringify(afterDuplicateImport) === JSON.stringify(beforeDuplicateImport),
      'Repeated import duplicated one or more practice sessions');

    // Verify the learning-progress report renders every practice category and its total count after restore.
    await restorePage.locator('.tabs button[data-page="progress"]').click();
    await restorePage.locator('#industryProgressSummary').waitFor({ state: 'visible' });
    const reportState = await restorePage.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1'));
      const arrays = [
        saved.industryKnowledgeSessions, saved.industrySafetySessions,
        saved.industryQuizSessions, saved.industryLanguageSessions,
        saved.industryRoleplaySessions, saved.industryExamSessions,
        saved.listeningSessions, saved.industryListeningSessions
      ];
      return {
        expectedAttempts: arrays.reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0),
        rows: document.querySelectorAll('#industryProgressSummary .row').length,
        summary: document.querySelector('#industryProgressSummary').textContent
      };
    });
    assert(reportState.rows === 8, 'Learning-progress report did not render all eight practice categories');
    assert(reportState.summary.includes('专项练习累计 ' + reportState.expectedAttempts + ' 次'),
      'Learning-progress report total does not match the restored practice-session collections');

    // Return to the backup page before exercising the rejected-import path.
    await restorePage.locator('.tabs button[data-page="home"]').click();
    await restorePage.locator('.tabs button[data-page="progress"]').click();
    await restorePage.locator('.data-center-card').click();

    // Reject an unsafe backup without mutating the already-restored learning state.
    const beforeRejectedImport = await restorePage.evaluate(() => localStorage.getItem('jpStudyApp_v1'));
    const dialogCountBeforeReject = importDialogs.length;
    const unsafeBackup = Buffer.from(
      '{"app":"japanese-learning-assistant","schemaVersion":"1.3.0","state":{"wrong":{"__proto__":{"polluted":true}}}}',
      'utf8'
    );
    await restorePage.locator('#importFile').setInputFiles({
      name: 'kotonoha-unsafe-backup.json',
      mimeType: 'application/json',
      buffer: unsafeBackup
    });
    await restorePage.locator('#import').click();
    await restorePage.waitForFunction(() => !document.querySelector('#import').disabled);
    assert(importDialogs.length > dialogCountBeforeReject, 'Unsafe backup import did not show a rejection dialog');
    assert(importDialogs.at(-1).includes('无法读取备份文件'), 'Unsafe backup was not rejected with the expected validation feedback');
    const afterRejectedImport = await restorePage.evaluate(() => ({
      raw: localStorage.getItem('jpStudyApp_v1'),
      polluted: ({}).polluted
    }));
    assert(afterRejectedImport.raw === beforeRejectedImport, 'Rejected unsafe backup changed existing learning data');
    assert(afterRejectedImport.polluted === undefined, 'Unsafe backup polluted the JavaScript object prototype');
    assert(await restorePage.locator('#import').isEnabled(), 'Import button remained disabled after rejecting an unsafe backup');

    // Reject malformed JSON and unsupported schema versions without changing existing data.
    const invalidBackupCases = [
      {
        name: 'kotonoha-malformed-backup.json',
        buffer: Buffer.from('{"app":"japanese-learning-assistant","state":', 'utf8'),
        expected: '无法读取备份文件'
      },
      {
        name: 'kotonoha-unsupported-version.json',
        buffer: Buffer.from(JSON.stringify({
          app: 'japanese-learning-assistant',
          schemaVersion: '9.9.9',
          state: { known: ['日本語'] }
        }), 'utf8'),
        expected: '该备份版本暂不兼容'
      }
    ];
    for (const invalidCase of invalidBackupCases) {
      const beforeInvalidImport = await restorePage.evaluate(() => localStorage.getItem('jpStudyApp_v1'));
      const priorDialogCount = importDialogs.length;
      await restorePage.locator('#importFile').setInputFiles({
        name: invalidCase.name,
        mimeType: 'application/json',
        buffer: invalidCase.buffer
      });
      await restorePage.locator('#import').click();
      await restorePage.waitForFunction(() => !document.querySelector('#import').disabled);
      assert(importDialogs.length > priorDialogCount, invalidCase.name + ' did not show validation feedback');
      assert(importDialogs.at(-1).includes(invalidCase.expected),
        invalidCase.name + ' did not show the expected validation message');
      assert(await restorePage.evaluate(() => localStorage.getItem('jpStudyApp_v1')) === beforeInvalidImport,
        invalidCase.name + ' changed existing learning data');
      assert(await restorePage.locator('#import').isEnabled(),
        invalidCase.name + ' left the import button disabled');
    }

    // Cancel the final confirmation dialog and verify the merge is not applied.
    const cancelContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const cancelPage = await cancelContext.newPage();
    cancelPage.on('pageerror', error => pageErrors.push(error.message));
    const cancelDialogs = [];
    cancelPage.on('dialog', async dialog => {
      cancelDialogs.push({ type: dialog.type(), message: dialog.message() });
      if (dialog.type() === 'confirm') await dialog.dismiss();
      else await dialog.accept();
    });
    await cancelPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await cancelPage.locator('.tabs button[data-page="home"]').click();
    await cancelPage.locator('.tabs button[data-page="progress"]').click();
    await cancelPage.locator('.data-center-card').click();
    const beforeCancelledImport = await cancelPage.evaluate(() => localStorage.getItem('jpStudyApp_v1'));
    await cancelPage.locator('#importFile').setInputFiles({
      name: 'kotonoha-cancelled-import.json',
      mimeType: 'application/json',
      buffer: backupBuffer
    });
    await cancelPage.locator('#import').click();
    await cancelPage.waitForFunction(() => !document.querySelector('#import').disabled);
    assert(cancelDialogs.some(dialog => dialog.type === 'confirm'),
      'Backup import did not request confirmation before applying changes');
    assert(await cancelPage.evaluate(() => localStorage.getItem('jpStudyApp_v1')) === beforeCancelledImport,
      'Cancelling backup import changed local learning data');
    assert(await cancelPage.locator('#import').isEnabled(),
      'Import button remained disabled after cancelling backup import');
    await cancelContext.close();

    // Simulate FileReader read errors and aborts; neither path may mutate data or retain the import lock.
    const fileReadContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await fileReadContext.addInitScript(() => {
      window.__fileReaderTestMode = '';
      const nativeReadAsText = FileReader.prototype.readAsText;
      FileReader.prototype.readAsText = function(...args) {
        const mode = window.__fileReaderTestMode;
        if (mode === 'error' || mode === 'abort') {
          queueMicrotask(() => this.dispatchEvent(new Event(mode)));
          return;
        }
        return nativeReadAsText.apply(this, args);
      };
    });
    const fileReadPage = await fileReadContext.newPage();
    fileReadPage.on('pageerror', error => pageErrors.push(error.message));
    const fileReadDialogs = [];
    fileReadPage.on('dialog', async dialog => {
      fileReadDialogs.push(dialog.message());
      await dialog.accept();
    });
    await fileReadPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await fileReadPage.locator('.tabs button[data-page="home"]').click();
    await fileReadPage.locator('.tabs button[data-page="progress"]').click();
    await fileReadPage.locator('.data-center-card').click();
    for (const mode of ['error', 'abort']) {
      const beforeFileReadFailure = await fileReadPage.evaluate(() => localStorage.getItem('jpStudyApp_v1'));
      const priorDialogCount = fileReadDialogs.length;
      await fileReadPage.evaluate(value => { window.__fileReaderTestMode = value; }, mode);
      await fileReadPage.locator('#importFile').setInputFiles({
        name: 'kotonoha-file-reader-' + mode + '.json',
        mimeType: 'application/json',
        buffer: backupBuffer
      });
      await fileReadPage.locator('#import').click();
      await fileReadPage.waitForFunction(() => !document.querySelector('#import').disabled);
      assert(fileReadDialogs.length > priorDialogCount,
        'FileReader ' + mode + ' did not show recovery feedback');
      const expectedReadMessage = mode === 'error' ? '文件读取失败' : '文件读取已取消';
      assert(fileReadDialogs.at(-1).includes(expectedReadMessage),
        'FileReader ' + mode + ' did not show the expected recovery message');
      assert(await fileReadPage.evaluate(() => localStorage.getItem('jpStudyApp_v1')) === beforeFileReadFailure,
        'FileReader ' + mode + ' changed existing learning data');
      assert(await fileReadPage.locator('#import').isEnabled(),
        'FileReader ' + mode + ' left the import button disabled');
    }
    await fileReadContext.close();
    await restoreContext.close();

    // Import a legacy 1.0.0 backup and verify safe defaults are supplied.
    const modalRecoveryContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const modalRecoveryPage = await modalRecoveryContext.newPage();
    modalRecoveryPage.on('pageerror', error => pageErrors.push(error.message));
    await modalRecoveryPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await modalRecoveryPage.locator('.tabs button[data-page="home"]').click();
    await modalRecoveryPage.locator('.tabs button[data-page="progress"]').click();
    await modalRecoveryPage.locator('.data-center-card').click();
    const legacyDialogs = [];
    modalRecoveryPage.on('dialog', async dialog => {
      legacyDialogs.push(dialog.message());
      await dialog.accept();
    });
    const legacyBackup = Buffer.from(
      JSON.stringify({
        app: 'japanese-learning-assistant',
        schemaVersion: '1.0.0',
        state: { known: ['日本語'] }
      }),
      'utf8'
    );
    await modalRecoveryPage.locator('#importFile').setInputFiles({
      name: 'kotonoha-legacy-1.0.0.json',
      mimeType: 'application/json',
      buffer: legacyBackup
    });
    await modalRecoveryPage.locator('#import').click();
    await modalRecoveryPage.waitForFunction(() => {
      const raw = localStorage.getItem('jpStudyApp_v1');
      return raw && JSON.parse(raw).known?.includes('日本語');
    });
    assert(legacyDialogs.some(message => message.includes('备份导入成功')), 'Legacy 1.0.0 backup did not migrate successfully');
    const migratedLegacy = await modalRecoveryPage.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')));
    assert(migratedLegacy.timer?.active === false, 'Legacy backup migration did not default the learning timer to paused');
    assert(migratedLegacy.lessonStatusUpdatedAt && typeof migratedLegacy.lessonStatusUpdatedAt === 'object',
      'Legacy backup migration did not initialize lesson status timestamps');
    await modalRecoveryContext.close();

    // Simulate a browser storage quota failure during backup import and verify atomic rollback.
    const writeFailureContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await writeFailureContext.addInitScript(() => {
      window.__failStudyStorageWrite = false;
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (window.__failStudyStorageWrite && key === 'jpStudyApp_v1') {
          throw new DOMException('Simulated storage quota exceeded', 'QuotaExceededError');
        }
        return originalSetItem.call(this, key, value);
      };
    });
    const writeFailurePage = await writeFailureContext.newPage();
    writeFailurePage.on('pageerror', error => pageErrors.push(error.message));
    await writeFailurePage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await visitSection(writeFailurePage, 'vocab');
    await writeFailurePage.locator('#flashcardKnown').click();
    const beforeWriteFailure = await writeFailurePage.evaluate(() => ({
      state: JSON.stringify(state),
      raw: localStorage.getItem('jpStudyApp_v1')
    }));
    await writeFailurePage.locator('.tabs button[data-page="home"]').click();
    await writeFailurePage.locator('.tabs button[data-page="progress"]').click();
    await writeFailurePage.locator('.data-center-card').click();
    const writeFailureDialogs = [];
    writeFailurePage.on('dialog', async dialog => {
      writeFailureDialogs.push(dialog.message());
      await dialog.accept();
    });
    await writeFailurePage.evaluate(() => { window.__failStudyStorageWrite = true; });
    await writeFailurePage.locator('#importFile').setInputFiles({
      name: 'kotonoha-storage-quota-test.json',
      mimeType: 'application/json',
      buffer: backupBuffer
    });
    await writeFailurePage.locator('#import').click();
    await writeFailurePage.waitForFunction(() => !document.querySelector('#import').disabled);
    assert(writeFailureDialogs.some(message => message.includes('备份导入失败') && message.includes('当前页面的学习数据未更改')),
      'Storage write failure did not report that the current learning data was preserved');
    const afterWriteFailure = await writeFailurePage.evaluate(() => ({
      state: JSON.stringify(state),
      raw: localStorage.getItem('jpStudyApp_v1')
    }));
    assert(afterWriteFailure.state === beforeWriteFailure.state,
      'Storage write failure changed in-memory learning state before persistence succeeded');
    assert(afterWriteFailure.raw === beforeWriteFailure.raw,
      'Storage write failure changed the existing localStorage backup');
    assert(await writeFailurePage.locator('#import').isEnabled(),
      'Import button remained disabled after a storage write failure');
    await writeFailureContext.close();

    // Exercise the vocabulary mastery state and progress summary across a reload.
    const vocabContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const vocabPage = await vocabContext.newPage();
    vocabPage.on('pageerror', error => pageErrors.push(error.message));
    await vocabPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await visitSection(vocabPage, 'vocab');
    const vocabBefore = await vocabPage.evaluate(async () => {
      const id = document.querySelector('#flashcardCard')?.dataset.wordId || '';
      const words = await fetch('./vocabulary.json').then(response => response.json());
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}');
      return { id: words.find(word => word.id === id)?.id, known: saved.known || [] };
    });
    assert(vocabBefore.id, 'Vocabulary flashcard did not provide a stable word id');
    assert(!vocabBefore.known.includes(vocabBefore.id), 'Fresh vocabulary profile unexpectedly starts with the current word mastered');
    await vocabPage.locator('#flashcardKnown').click();
    const vocabAfterMark = await vocabPage.evaluate(() => {
      const stored = JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}').known || [];
      return { known: stored, stored };
    });
    assert(vocabAfterMark.known.includes(vocabBefore.id), 'Mark-as-mastered did not update in-memory vocabulary state');
    assert(vocabAfterMark.stored.includes(vocabBefore.id), 'Mark-as-mastered was not persisted to localStorage');
    await vocabPage.reload({ waitUntil: 'domcontentloaded' });
    await vocabPage.waitForFunction(() => typeof state !== 'undefined' && typeof flashcardDeck !== 'undefined');
    const vocabAfterReload = await vocabPage.evaluate(() => ({
      known: JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}').known || [],
      progress: document.querySelector('#progressText')?.textContent || ''
    }));
    assert(vocabAfterReload.known.includes(vocabBefore.id), 'Vocabulary mastery state did not survive a page reload');
    assert(vocabAfterReload.progress.includes('已掌握 1 /'), 'Progress summary did not reflect the persisted vocabulary mastery state');
    await vocabContext.close();

    // Simulate MediaRecorder and microphone tracks to exercise recording lifecycle without claiming real hardware access.
    const mediaContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await mediaContext.addInitScript(() => {
      window.__trackStops = 0;
      window.__revokedUrls = [];
      window.__testHidden = false;
      window.__denyMic = false;
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__testHidden });
      navigator.mediaDevices.getUserMedia = async () => {
        if (window.__denyMic) throw new DOMException('Permission denied', 'NotAllowedError');
        const track = { stop: () => { window.__trackStops += 1; } };
        return { getTracks: () => [track] };
      };
      class TestMediaRecorder {
        constructor(stream, options) {
          if (window.__recorderMode === 'constructor') throw new DOMException('Recorder construction failed', 'NotReadableError');
          this.stream = stream; this.mimeType = options?.mimeType || 'audio/webm'; this.state = 'inactive';
          window.__activeTestRecorder = this;
        }
        static isTypeSupported() { return true; }
        start() {
          if (window.__recorderMode === 'start') throw new DOMException('Recorder start failed', 'NotReadableError');
          this.state = 'recording';
          this.onstart?.();
        }
        stop() {
          if (window.__recorderMode === 'stop') throw new DOMException('Recorder stop failed', 'InvalidStateError');
          this.state = 'inactive';
          const data = window.__recorderMode === 'empty' ? new Blob([], { type: this.mimeType }) : new Blob(['mock-audio'], { type: this.mimeType });
          this.ondataavailable?.({ data });
          queueMicrotask(() => this.onstop?.());
        }
      }
      window.__recorderMode = '';
      window.__activeTestRecorder = null;
      window.MediaRecorder = TestMediaRecorder;
      const revoke = URL.revokeObjectURL.bind(URL);
      URL.revokeObjectURL = url => { window.__revokedUrls.push(url); revoke(url); };
    });
    const mediaPage = await mediaContext.newPage();
    mediaPage.on('pageerror', error => pageErrors.push(error.message));
    await mediaPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await visitSection(mediaPage, 'shadowing');
    await mediaPage.locator('#shadowModeScene').waitFor({state:'visible'});
    assert(await mediaPage.locator('#shadowModeShort').count()===1&&await mediaPage.locator('#shadowModeScene').count()===1,'Shadowing must expose exactly the two internal practice modes');
    await mediaPage.locator('#shadowJapanese + .speaking-token-host').waitFor({state:'visible'});
    assert(await mediaPage.locator('.shadowing-sentence-card .speaking-token-toggle').textContent()==='词块拆解','Survival practice must default to token breakdown');
    const shortTokenCheck=await mediaPage.locator('#shadowJapanese + .speaking-token-host').evaluate(node=>({text:[...node.querySelectorAll('.speaking-token-text')].map(x=>x.textContent).join(''),visible:!node.hidden}));
    assert(shortTokenCheck.visible&&shortTokenCheck.text===await mediaPage.evaluate(()=>window.KOTONOHA_SHADOW_LINES[0].jp),'Survival tokens must render the exact current sentence');
    const allShortData=await mediaPage.evaluate(()=>window.KOTONOHA_SHADOW_LINES);
    assert(allShortData.length===50,'Survival practice must contain exactly 50 tokenized sentences');
    assert(allShortData.every(line=>Array.isArray(line.tokens)&&line.tokens.length>0&&line.tokens.map(token=>token.text).join('')===line.jp&&line.tokens.every(token=>['text','ruby','role','label'].every(key=>Object.hasOwn(token,key))&&(!/[一-龯々]/.test(token.text)||token.ruby))),'All 50 survival token arrays must preserve exact Japanese text and required ruby/role/label fields');
    await mediaPage.locator('.shadowing-sentence-card .speaking-token-toggle').click();
    assert(await mediaPage.locator('#shadowJapanese').isVisible(),'Survival pure mode must show the original sentence');
    await mediaPage.locator('.shadowing-sentence-card .speaking-token-toggle').click();
    assert(await mediaPage.locator('#shadowJapanese + .speaking-token-host').isVisible(),'Survival token mode must be restorable');
    await mediaPage.locator('#shadowModeScene').click();
    await mediaPage.locator('#sceneJapanese + .speaking-token-host').waitFor({state:'visible'});
    assert(await mediaPage.locator('.scene-card .speaking-token-toggle').textContent()==='词块拆解','Scene mode must default to token breakdown');
    assert(await mediaPage.locator('#sceneJapanese + .speaking-token-host .speaking-token').count()>0,'Scene token grid must render token columns');
    const sceneTextCheck=await mediaPage.locator('#sceneJapanese + .speaking-token-host').evaluate(node=>[...node.querySelectorAll('.speaking-token-text')].map(x=>x.textContent).join(''));
    assert(sceneTextCheck===await mediaPage.evaluate(()=>window.KotonohaBatch3.scenes[0].turns[0].jp),'Scene tokens must concatenate to the exact current Japanese sentence');
    const allSceneData=await mediaPage.evaluate(()=>window.KotonohaBatch3.scenes.flatMap(scene=>scene.turns));
    assert(allSceneData.length===48,'Scene practice must contain exactly 48 tokenized dialogue turns');
    assert(allSceneData.every(turn=>Array.isArray(turn.tokens)&&turn.tokens.length>0&&turn.tokens.map(token=>token.text).join('')===turn.jp&&turn.tokens.every(token=>['text','ruby','role','label'].every(key=>Object.hasOwn(token,key))&&(!/[一-龯々]/.test(token.text)||token.ruby))),'All 48 scene token arrays must preserve exact Japanese text and required ruby/role/label fields');
    await mediaPage.locator('.scene-card .speaking-token-toggle').click();
    assert(await mediaPage.locator('#sceneJapanese').isVisible(),'Pure mode must restore the plain Japanese sentence');
    await mediaPage.locator('.scene-card .speaking-token-toggle').click();
    assert(await mediaPage.locator('#sceneJapanese + .speaking-token-host').isVisible(),'Token mode must be restorable');
    assert(await mediaPage.locator('#scenePicker .scene-chip').count()===6,'Scene practice must render all six scenario choices');
    assert((await mediaPage.locator('#sceneRole').textContent()).includes('店员'),'Scene dialogue must start with the staff turn');
    await mediaPage.locator('#sceneNext').click();
    assert((await mediaPage.locator('#sceneRole').textContent()).includes('我 / 顾客'),'Scene dialogue turns must alternate to the learner');
    assert(await mediaPage.locator('#scenePractice .scene-actions').first().locator('button').count()===2,'Scene operation row must contain exactly the listen and primary recording buttons');
    assert(await mediaPage.locator('#sceneStop').count()===0,'Scene practice must not render a duplicate standalone stop-recording button');
    await mediaPage.locator('#sceneRecord').click();
    await mediaPage.waitForFunction(() => document.querySelector('#sceneStatus').textContent.startsWith('正在录音'));
    assert(await mediaPage.locator('#sceneRecord').textContent()==='停止录音','The primary scene recording button must switch to stop state while recording');
    assert(await mediaPage.locator('#scenePractice .scene-actions').first().locator('button', {hasText:'停止录音'}).count()===1,'Only one stop-recording control may be visible in the scene operation row');
    await mediaPage.locator('#sceneRecord').click();
    await mediaPage.waitForFunction(() => document.querySelector('#sceneRecord').textContent==='开始录音');
    await mediaPage.waitForFunction(() => window.__trackStops===1);
    await mediaPage.locator('#shadowModeShort').click();
    assert(await mediaPage.locator('#shadowJapanese + .speaking-token-host').isVisible(),'Switching back must restore the original 50-sentence token grid');
    await mediaPage.evaluate(() => { window.__trackStops = 0; });
    await mediaPage.locator('#recordStart').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.startsWith('正在录音'));
    await mediaPage.locator('#shadowing .shadow-sentence-navigation button', { hasText: '下一句' }).click();
    assert((await mediaPage.locator('#recordStatus').textContent()).includes('请先停止当前录音'), 'Sentence switching was not blocked while recording');
    await mediaPage.locator('#shadowOrderToggle').click();
    assert((await mediaPage.locator('#recordStatus').textContent()).includes('请先停止录音'), 'Order switching was not blocked while recording');
    await mediaPage.locator('#recordStop').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.includes('录音完成'));
    assert(await mediaPage.locator('#playUserRecording').isEnabled(), 'Completed recording was not made available for playback');
    assert(await mediaPage.evaluate(() => window.__trackStops) === 1, 'Microphone track was not released after a normal recording stop');
    await mediaPage.locator('#shadowing .shadow-sentence-navigation button', { hasText: '下一句' }).click();
    assert(await mediaPage.locator('#playUserRecording').isDisabled(), 'Previous sentence recording remained available after changing sentences');
    assert(await mediaPage.evaluate(() => window.__revokedUrls.length) >= 1, 'Previous sentence object URL was not revoked');

    await mediaPage.locator('#recordStart').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.startsWith('正在录音'));
    await mediaPage.evaluate(() => { window.__testHidden = true; document.dispatchEvent(new Event('visibilitychange')); });
    await mediaPage.waitForFunction(() => window.__trackStops === 2);
    await mediaPage.evaluate(() => { window.__testHidden = false; document.dispatchEvent(new Event('visibilitychange')); });
    assert(await mediaPage.locator('#recordStart').isEnabled(), 'Recording start control did not recover after simulated background interruption');
    assert(await mediaPage.locator('#recordStop').isDisabled(), 'Recording stop control remained active after simulated background interruption');

    await mediaPage.evaluate(() => { window.__denyMic = true; });
    await mediaPage.locator('#recordStart').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.includes('麦克风权限被拒绝'));
    assert(await mediaPage.locator('#recordStart').isEnabled(), 'Recording start control remained disabled after simulated permission denial');

    await mediaPage.evaluate(() => { window.__denyMic = false; });
    for (const mode of ['constructor', 'start']) {
      const tracksBeforeFailure = await mediaPage.evaluate(() => window.__trackStops);
      await mediaPage.evaluate(value => { window.__recorderMode = value; }, mode);
      await mediaPage.locator('#recordStart').click();
      await mediaPage.waitForFunction(() => document.querySelector('#recordStart') && !document.querySelector('#recordStart').disabled && document.querySelector('#recordStatus').textContent.includes('麦克风可能正被其他应用占用'));
      assert((await mediaPage.locator('#recordStatus').textContent()).includes('无法启用麦克风'),
        'MediaRecorder ' + mode + ' failure did not show a recoverable error');
      assert(await mediaPage.locator('#recordStop').isDisabled(),
        'MediaRecorder ' + mode + ' failure left the stop button enabled');
      assert(await mediaPage.evaluate(() => window.__trackStops) === tracksBeforeFailure + 1,
        'Microphone track was not released after MediaRecorder ' + mode + ' failure');
    }

    const tracksBeforeEmptyRecording = await mediaPage.evaluate(() => window.__trackStops);
    await mediaPage.evaluate(() => { window.__recorderMode = 'empty'; });
    await mediaPage.locator('#recordStart').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.startsWith('正在录音'));
    await mediaPage.locator('#recordStop').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.includes('没有采集到有效音频'));
    assert(await mediaPage.locator('#playUserRecording').isDisabled(),
      'Empty recording was incorrectly offered for playback');
    assert(await mediaPage.locator('#recordStart').isEnabled(),
      'Start button did not recover after an empty recording');
    assert(await mediaPage.evaluate(() => window.__trackStops) === tracksBeforeEmptyRecording + 1,
      'Microphone track was not released after an empty recording');

    const tracksBeforeRecorderError = await mediaPage.evaluate(() => window.__trackStops);
    await mediaPage.evaluate(() => { window.__recorderMode = ''; });
    await mediaPage.locator('#recordStart').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.startsWith('正在录音'));
    await mediaPage.evaluate(() => window.__activeTestRecorder.onerror?.({ error: new DOMException('Recorder data error', 'UnknownError') }));
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.includes('录音过程中发生错误'));
    assert(await mediaPage.locator('#recordStart').isEnabled(),
      'Start button did not recover after a MediaRecorder error event');
    assert(await mediaPage.locator('#recordStop').isDisabled(),
      'Stop button remained enabled after a MediaRecorder error event');
    assert(await mediaPage.locator('#playUserRecording').isDisabled(),
      'Failed recording was incorrectly offered for playback');
    assert(await mediaPage.evaluate(() => window.__trackStops) === tracksBeforeRecorderError + 1,
      'Microphone track was not released after a MediaRecorder error event');

    const tracksBeforeStopFailure = await mediaPage.evaluate(() => window.__trackStops);
    await mediaPage.evaluate(() => { window.__recorderMode = 'stop'; });
    await mediaPage.locator('#recordStart').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.startsWith('正在录音'));
    await mediaPage.locator('#recordStop').click();
    await mediaPage.waitForFunction(() => document.querySelector('#recordStatus').textContent.includes('录音未能正常结束'));
    assert(await mediaPage.locator('#recordStart').isEnabled(),
      'Start button did not recover after MediaRecorder.stop threw');
    assert(await mediaPage.locator('#recordStop').isDisabled(),
      'Stop button remained enabled after MediaRecorder.stop threw');
    assert(await mediaPage.evaluate(() => window.__trackStops) === tracksBeforeStopFailure + 1,
      'Microphone track was not released after MediaRecorder.stop threw');
    await mediaContext.close();

    // Malformed local storage must be preserved byte-for-byte; the app must never replace it with defaults.
    for (const malformedRaw of ['{', '[]', '"not-a-learning-state"']) {
      const corruptContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await corruptContext.addInitScript(raw => {
        Storage.prototype.setItem.call(localStorage, 'jpStudyApp_v1', raw);
      }, malformedRaw);
      const corruptPage = await corruptContext.newPage();
      corruptPage.on('pageerror', error => pageErrors.push(error.message));
      await corruptPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
      await corruptPage.locator('#storageNotice').waitFor({ state: 'visible' });
      assert((await corruptPage.locator('#storageNotice').innerText()).includes('为避免覆盖原始数据'),
        'Corrupt local storage did not explain that original data is protected');
      assert(await corruptPage.evaluate(() => localStorage.getItem('jpStudyApp_v1')) === malformedRaw,
        'Startup replaced malformed local storage instead of preserving the original bytes');
      await visitSection(corruptPage, 'vocab');
      await corruptPage.locator('#flashcardKnown').click();
      assert(await corruptPage.evaluate(() => localStorage.getItem('jpStudyApp_v1')) === malformedRaw,
        'A normal learner interaction overwrote malformed local storage after startup');
      await corruptContext.close();
    }

    // An active study timer must survive reload and stop only after the learner ends it.
    const timerRecoveryContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await timerRecoveryContext.addInitScript(() => {
      if (sessionStorage.getItem('__kotonohaTimerSeeded') !== '1') {
        sessionStorage.setItem('__kotonohaTimerSeeded', '1');
        const now = Date.now();
        const initial = {
          known: [],
          sessions: [],
          timer: { active: true, startedAt: now - 65000, lastActivity: now - 15000 }
        };
        localStorage.setItem('jpStudyApp_v1', JSON.stringify(initial));
      }
    });
    const timerRecoveryPage = await timerRecoveryContext.newPage();
    const timerRecoveryErrors = [];
    timerRecoveryPage.on('pageerror', error => timerRecoveryErrors.push(error.message));
    await timerRecoveryPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    try {
      await timerRecoveryPage.waitForFunction(() => {
        const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}');
        const button = document.querySelector('#toggleTimer');
        return saved.timer?.active === true && saved.timer?.startedAt !== null &&
          Array.isArray(saved.sessions) && saved.sessions.length === 0 &&
          button?.textContent === 'タイマー終了';
      });
    } catch (error) {
      const diagnostic = await timerRecoveryPage.evaluate(() => ({
        ready: document.readyState,
        appReady: typeof window.go === 'function',
        timer: JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}').timer || null,
        sessions: JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}').sessions || null,
        buttonText: document.querySelector('#toggleTimer')?.textContent || null,
        storageNotice: document.querySelector('#storageNotice')?.textContent || null,
        scripts: [...document.scripts].map(script => script.src).filter(Boolean)
      }));
      throw new Error(error.message + ' TIMER_RECOVERY_DIAGNOSTIC ' + JSON.stringify(diagnostic) +
        ' PAGE_ERRORS ' + timerRecoveryErrors.join(' | '));
    }
    const activeTimerAfterReload = await timerRecoveryPage.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')));
    assert(activeTimerAfterReload.timer.active === true && activeTimerAfterReload.timer.startedAt <= Date.now() - 60000,
      'Reloading must preserve the active timer session without prematurely closing it');
    assert(activeTimerAfterReload.sessions.length === 0,
      'Reloading an active timer must not prematurely write a completed session');
    await timerRecoveryPage.locator('#toggleTimer').click();
    await timerRecoveryPage.waitForFunction(() => {
      const saved = JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}');
      return saved.timer?.active === false && saved.timer?.startedAt === null &&
        Array.isArray(saved.sessions) && saved.sessions.length === 1;
    });
    const manuallyEndedTimer = await timerRecoveryPage.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')));
    assert(manuallyEndedTimer.sessions[0].seconds >= 64,
      'Manual timer completion must count the full session from its original start time');
    await timerRecoveryPage.reload({ waitUntil: 'domcontentloaded' });
    const timerAfterCompletedReload = await timerRecoveryPage.evaluate(() => JSON.parse(localStorage.getItem('jpStudyApp_v1')));
    assert(timerAfterCompletedReload.sessions.length === 1 &&
      timerAfterCompletedReload.sessions[0].id === manuallyEndedTimer.sessions[0].id,
      'Reloading after manual completion duplicated the saved study interval');
    assert(timerRecoveryErrors.length === 0,
      'Timer reload/manual completion caused browser runtime errors: ' + timerRecoveryErrors.join(' | '));
    await timerRecoveryContext.close();

    // Storage read exceptions must block all automatic writes and preserve the original bytes.
    const readFailureContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await readFailureContext.addInitScript(() => {
      const key = 'jpStudyApp_v1';
      const originalGetItem = Storage.prototype.getItem;
      const originalSetItem = Storage.prototype.setItem;
      originalSetItem.call(localStorage, key, JSON.stringify({ known: ['preserve-read-failure'] }));
      window.__readOriginalStorage = () => originalGetItem.call(localStorage, key);
      window.__storageWriteAttempts = 0;
      Storage.prototype.getItem = function(requestedKey) {
        if (requestedKey === key) throw new DOMException('Simulated storage read denial', 'SecurityError');
        return originalGetItem.call(this, requestedKey);
      };
      Storage.prototype.setItem = function(requestedKey, value) {
        if (requestedKey === key) window.__storageWriteAttempts++;
        return originalSetItem.call(this, requestedKey, value);
      };
    });
    const readFailurePage = await readFailureContext.newPage();
    const readFailureErrors = [];
    readFailurePage.on('pageerror', error => readFailureErrors.push(error.message));
    await readFailurePage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await readFailurePage.locator('#storageNotice').waitFor({ state: 'visible' });
    assert((await readFailurePage.locator('#storageNotice').innerText()).includes('无法正常读取'),
      'A denied storage read did not show the protected-data recovery notice');
    await visitSection(readFailurePage, 'vocab');
    await readFailurePage.locator('#flashcardKnown').click();
    assert(await readFailurePage.evaluate(() => window.__storageWriteAttempts) === 0,
      'A denied initial storage read was followed by an automatic write');
    assert(await readFailurePage.evaluate(() => window.__readOriginalStorage()) === JSON.stringify({ known: ['preserve-read-failure'] }),
      'A denied storage read changed the original persisted learner data');
    assert(readFailureErrors.length === 0, 'Storage read recovery caused browser runtime errors: ' + readFailureErrors.join(' | '));
    await readFailureContext.close();

    // Storage write exceptions must surface a warning without changing the stored bytes.
    const storageSetDeniedContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await storageSetDeniedContext.addInitScript(() => {
      const key = 'jpStudyApp_v1';
      const originalGetItem = Storage.prototype.getItem;
      const originalSetItem = Storage.prototype.setItem;
      originalSetItem.call(localStorage, key, JSON.stringify({ known: [] }));
      window.__readOriginalStorage = () => originalGetItem.call(localStorage, key);
      window.__storageWriteAttempts = 0;
      Storage.prototype.setItem = function(requestedKey, value) {
        if (requestedKey === key) {
          window.__storageWriteAttempts++;
          throw new DOMException('Simulated storage write quota failure', 'QuotaExceededError');
        }
        return originalSetItem.call(this, requestedKey, value);
      };
    });
    const storageSetDeniedPage = await storageSetDeniedContext.newPage();
    const writeFailureErrors = [];
    storageSetDeniedPage.on('pageerror', error => writeFailureErrors.push(error.message));
    await storageSetDeniedPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    await visitSection(storageSetDeniedPage, 'vocab');
    await storageSetDeniedPage.locator('#flashcardKnown').click();
    await storageSetDeniedPage.locator('#storageNotice').waitFor({ state: 'visible' });
    assert((await storageSetDeniedPage.locator('#storageNotice').innerText()).includes('学习记录保存失败'),
      'A denied storage write did not show the current recoverable save warning');
    assert(await storageSetDeniedPage.evaluate(() => window.__storageWriteAttempts) === 1,
      'The learner action did not exercise exactly one failed storage write');
    assert(await storageSetDeniedPage.evaluate(() => window.__readOriginalStorage()) === JSON.stringify({ known: [] }),
      'A denied storage write changed the original persisted learner data');
    assert(writeFailureErrors.length === 0, 'Storage write recovery caused browser runtime errors: ' + writeFailureErrors.join(' | '));
    await storageSetDeniedContext.close();

    // Check every major learning and utility page at common iPhone CSS widths.
    const visualPageNames = ['home', 'courses', 'vocab', 'grammar', 'industry', 'progress', 'backup', 'listening', 'shadowing', 'exam', 'review'];
    for (const width of [320, 375, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      for (const pageName of visualPageNames) {
        await visitSection(page, pageName);
        const metrics = await page.evaluate(name => {
          const section = document.getElementById(name);
          const subtitle = section.querySelector('.sub');
          const subtitleStyle = subtitle ? getComputedStyle(subtitle) : null;
          return {
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            heading: name === 'home' ? Boolean(section.querySelector('.home-brand-card')) : name === 'progress' ? Boolean(section.querySelector('.profile-title')) : Boolean(section.querySelector('.section')),
            subtitleFontSize: subtitleStyle ? parseFloat(subtitleStyle.fontSize) : 0,
            subtitleLineHeight: subtitleStyle ? parseFloat(subtitleStyle.lineHeight) : 0,
            cardRadius: section.querySelector('.card, .lesson, .tile')
              ? getComputedStyle(section.querySelector('.card, .lesson, .tile')).borderRadius : null
          };
        }, pageName);
        assert(metrics.overflow <= 1, `Horizontal page overflow at ${width}px on ${pageName}: ${metrics.overflow}px`);
        assert(metrics.heading, `Page heading is missing on ${pageName}`);
        if (metrics.subtitleFontSize > 0 && metrics.subtitleLineHeight > 0) {
          assert(metrics.subtitleLineHeight / metrics.subtitleFontSize >= 1.4,
            `Subtitle line spacing is too tight at ${width}px on ${pageName}: ${JSON.stringify(metrics)}`);
        }
        if (metrics.cardRadius !== null) {
          assert(metrics.cardRadius === '18px' || metrics.cardRadius === '12px' || metrics.cardRadius === '16px' || metrics.cardRadius === '22px',
            `Page surface radius is inconsistent on ${pageName}: ${metrics.cardRadius}`);
        }
      }
      await visitSection(page, 'vocab');
      await page.locator('#search').focus();
      const focusedInput = await page.locator('#search').evaluate(node => {
        const rect = node.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom, height: rect.height, scrollMarginBottom: getComputedStyle(node).scrollMarginBottom };
      });
      assert(focusedInput.height >= 40 && focusedInput.bottom <= 844,
        `Vocabulary search field is not comfortably visible at ${width}px: ${JSON.stringify(focusedInput)}`);
      await visitSection(page, 'courses');
      if (!(await page.locator('#n5LessonList').isVisible())) await page.locator('#n5LevelTrigger').click();
      await page.locator('#lessonList .lesson').first().click();
      await page.locator('#modal').waitFor({ state: 'visible' });
      const modalMetrics = await page.locator('#modal>.card').evaluate(node => ({
        height: node.getBoundingClientRect().height,
        maxHeight: getComputedStyle(node).maxHeight,
        overflowY: getComputedStyle(node).overflowY
      }));
      assert(modalMetrics.height <= 820 && modalMetrics.overflowY === 'auto',
        `Course detail modal is not viewport-bounded and scrollable at ${width}px: ${JSON.stringify(modalMetrics)}`);
      await page.locator('#modal button', { hasText: '关闭' }).click();
      await page.locator('#modal').waitFor({ state: 'hidden' });
    }

    // Shared component visual integration: assert actual computed styles, not token declarations alone.
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.locator('.tabs button[data-page="home"]').click();
    await page.locator('#home').waitFor({ state: 'visible' });
    const componentVisual = await page.evaluate(() => {
      const style = selector => {
        const node = document.querySelector(selector);
        const css = getComputedStyle(node);
        return {
          background: css.backgroundColor,
          border: css.borderColor,
          radius: css.borderRadius,
          shadow: css.boxShadow
        };
      };
      return {
        card: style('.home-vocab-card'),
        button: style('#home .btn'),
        field: style('#vocab .field'),
        navigation: style('.tabs'),
        notice: style('.notice'),
        homeCardCount: document.querySelectorAll('#home .home-main-card').length
      };
    });
    assert(componentVisual.card.radius === '22px' && componentVisual.card.shadow !== 'none',
      'Shared card surface did not adopt the integrated visual system: ' + JSON.stringify(componentVisual));
    assert(componentVisual.button.background === 'rgb(89, 109, 92)',
      'Primary action did not adopt the semantic brand color: ' + JSON.stringify(componentVisual));
    assert(componentVisual.field.background === 'rgb(255, 254, 251)' && componentVisual.field.radius === '12px',
      'Learning form fields did not adopt shared surface/control tokens: ' + JSON.stringify(componentVisual));
    assert(componentVisual.navigation.background === 'rgba(255, 255, 255, 0.58)' && ['999px', '22px 22px 0px 0px'].includes(componentVisual.navigation.radius) && componentVisual.navigation.shadow !== 'none',
      'Bottom navigation must render the approved floating Liquid Glass surface: ' + JSON.stringify(componentVisual));
    assert(componentVisual.notice.background === 'rgb(243, 239, 229)',
      'Learning notices did not adopt the shared feedback surface: ' + JSON.stringify(componentVisual));

    const mutedContrast = await page.evaluate(() => {
      const rgb = value => {
        const hex = value.trim().replace('#', '');
        return [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16));
      };
      const luminance = color => {
        const channels = rgb(color).map(value => {
          const normalized = value / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
      };
      const ratio = (foreground, background) => {
        const a = luminance(foreground), b = luminance(background);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      };
      const root = getComputedStyle(document.documentElement);
      const muted = root.getPropertyValue('--color-muted').trim();
      return {
        page: ratio(muted, root.getPropertyValue('--color-page').trim()),
        surface: ratio(muted, root.getPropertyValue('--color-surface').trim()),
        brandSoft: ratio(muted, root.getPropertyValue('--color-brand-soft').trim())
      };
    });
    assert(mutedContrast.page >= 4.5 && mutedContrast.surface >= 4.5 && mutedContrast.brandSoft >= 4.5,
      'Secondary text color must meet 4.5:1 contrast on key learning surfaces: ' + JSON.stringify(mutedContrast));
    assert(componentVisual.homeCardCount === 4,
      'Home should render exactly four full-width cards: ' + JSON.stringify(componentVisual));

    // Correct/incorrect answer states must use the semantic feedback palette.
    const feedbackVisual = await page.evaluate(() => {
      // Separate elements avoid measuring an in-flight color transition between states.
      const correctButton = document.createElement('button');
      const incorrectButton = document.createElement('button');
      correctButton.className = 'answer-correct';
      incorrectButton.className = 'answer-incorrect';
      document.body.append(correctButton, incorrectButton);
      const correct = { background: getComputedStyle(correctButton).backgroundColor, border: getComputedStyle(correctButton).borderTopColor };
      const incorrect = { background: getComputedStyle(incorrectButton).backgroundColor, border: getComputedStyle(incorrectButton).borderTopColor };
      correctButton.remove();
      incorrectButton.remove();
      return { correct, incorrect };
    });
    assert(feedbackVisual.correct.background === 'rgb(232, 242, 231)' && feedbackVisual.correct.border === 'rgb(111, 143, 112)',
      'Correct-answer feedback did not use the semantic success palette: ' + JSON.stringify(feedbackVisual));
    assert(feedbackVisual.incorrect.background === 'rgb(250, 236, 231)' && feedbackVisual.incorrect.border === 'rgb(185, 111, 91)',
      'Incorrect-answer feedback did not use the semantic danger palette: ' + JSON.stringify(feedbackVisual));

    // The redesigned home keeps all four primary cards full-width at tablet sizes.
    await page.setViewportSize({ width: 768, height: 900 });
    await visitSection(page, 'home');
    const tabletCardWidths = await page.locator('#home .home-main-card').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width));
    assert(tabletCardWidths.length === 4 && Math.min(...tabletCardWidths) > 700,
      `Tablet home cards should remain full-width: ${JSON.stringify(tabletCardWidths)}`);

    // Desktop checks cover all main pages and utility screens, not just tab destinations.
    await page.setViewportSize({ width: 1024, height: 900 });
    for (const pageName of visualPageNames) {
      await visitSection(page, pageName);
      const desktopMetrics = await page.evaluate(name => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        heading: name === 'home' ? Boolean(document.querySelector('#home .home-brand-card')) : name === 'progress' ? Boolean(document.querySelector('#progress')) : Boolean(document.querySelector(`#${name} .section`))
      }), pageName);
      assert(desktopMetrics.overflow <= 1, `Horizontal page overflow at 1024px on ${pageName}: ${desktopMetrics.overflow}px`);
      assert(desktopMetrics.heading, `Desktop page heading is missing on ${pageName}`);
    }
    await visitSection(page, 'home');
    const desktopCardWidths = await page.locator('#home .home-main-card').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width));
    assert(desktopCardWidths.length === 4 && Math.min(...desktopCardWidths) > 900,
      `Desktop home cards should remain full-width: ${JSON.stringify(desktopCardWidths)}`);

    // Full-width home cards remain consistent on either side of the previous dashboard breakpoint.
    await page.setViewportSize({ width: 900, height: 900 });
    await visitSection(page, 'home');
    const wideTabletMetrics = await page.locator('#home .home-main-card').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width));
    assert(wideTabletMetrics.length === 4 && Math.min(...wideTabletMetrics) > 800,
      `900px home cards should remain full-width: ${JSON.stringify(wideTabletMetrics)}`);
    await page.setViewportSize({ width: 899, height: 900 });
    await visitSection(page, 'home');
    const narrowDesktopWidths = await page.locator('#home .home-main-card').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width));
    assert(narrowDesktopWidths.length === 4 && Math.min(...narrowDesktopWidths) > 800,
      `899px home cards should remain full-width: ${JSON.stringify(narrowDesktopWidths)}`);

    // Verify usable touch target dimensions and the modal's actual viewport constraint.
    await page.setViewportSize({ width: 390, height: 844 });
    await visitSection(page, 'vocab');
    const touchTargets = await page.evaluate(() => {
      const primaryPageButtons = [...document.querySelectorAll('#vocab button')]
        .filter(node => node.getClientRects().length > 0
          && !node.closest('.flashcard-feedback-modes, .flashcard-nav-grid')
          && !node.matches('.vocab-load-more'));
      return {
        navMinHeight: Math.min(...[...document.querySelectorAll('.tabs button')].map(node => node.getBoundingClientRect().height)),
        pageButtonMinHeight: Math.min(...primaryPageButtons.map(node => node.getBoundingClientRect().height)),
        pageButtonCssMinHeight: Math.min(...primaryPageButtons.map(node => parseFloat(getComputedStyle(node).minHeight)))
      };
    });
    // Chromium may return a fractional layout rectangle (e.g. 43.998px) for a declared 44px target.
    assert(touchTargets.navMinHeight >= 44 && touchTargets.pageButtonCssMinHeight >= 44 && touchTargets.pageButtonMinHeight >= 43.9,
      `Interactive controls are below the 44px target after accounting for subpixel rounding: ${JSON.stringify(touchTargets)}`);

    // Use Chromium's touch-capable mobile emulation for real tap-event paths.
    // This is still not a substitute for physical iPhone Safari/Chrome acceptance.
    const touchContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3
    });
    const touchPage = await touchContext.newPage();
    const touchErrors = [];
    touchPage.on('pageerror', error => touchErrors.push(error.message));
    await touchPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded' });
    const touchCapabilities = await touchPage.evaluate(() => ({
      coarsePointer: matchMedia('(pointer: coarse)').matches,
      maxTouchPoints: navigator.maxTouchPoints,
      devicePixelRatio
    }));
    assert(touchCapabilities.coarsePointer && touchCapabilities.maxTouchPoints > 0 && touchCapabilities.devicePixelRatio === 3,
      `Mobile touch emulation was not configured as expected: ${JSON.stringify(touchCapabilities)}`);
    await touchPage.locator('.tabs button[data-page="courses"]').tap();
    await touchPage.locator('#courses').waitFor({ state: 'visible' });
    await touchPage.locator('#lessonList .lesson').first().tap();
    await touchPage.locator('#modal').waitFor({ state: 'visible' });
    await touchPage.locator('#modal button', { hasText: '关闭' }).tap();
    await touchPage.locator('#modal').waitFor({ state: 'hidden' });
    await visitSection(touchPage, 'vocab');
    await touchPage.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.body.style.scrollBehavior = 'auto';
      const scroller = document.scrollingElement || document.documentElement;
      scroller.scrollTop = 0;
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    });
    await touchPage.waitForFunction(() => {
      const scroller = document.scrollingElement || document.documentElement;
      return window.scrollY < 0.5 && scroller.scrollTop < 0.5 && document.body.scrollTop < 0.5;
    });
    const topSafeAreaCheck = await touchPage.evaluate(() => {
      const app = document.querySelector('.app');
      const nav = document.querySelector('.tabs');
      const navRect = nav.getBoundingClientRect();
      return { appTop: app.getBoundingClientRect().top,
        appPaddingTop: getComputedStyle(app).paddingTop,
        navBottom: navRect.bottom, viewport: innerHeight };
    });
    assert(Math.abs(topSafeAreaCheck.navBottom - topSafeAreaCheck.viewport) < 0.5,
      'Fixed navigation must remain at bottom=0 while the page is at its top: ' + JSON.stringify(topSafeAreaCheck));
    await touchPage.locator('.tabs button[data-page="kana"]').tap();
    await touchPage.locator('#vocab').waitFor({ state: 'hidden' });
    await touchPage.waitForTimeout(40);
    const kanaBefore = await touchPage.evaluate(() => {
      const cell = document.querySelector('#kanaArea .kana-cell');
      const rect = cell.getBoundingClientRect();
      const gridRect = document.querySelector('#kanaArea .kana-grid').getBoundingClientRect();
      const style = getComputedStyle(cell);
      const boxModel = { height: style.height, minHeight: style.minHeight, maxHeight: style.maxHeight,
        boxSizing: style.boxSizing, borderWidth: style.borderWidth, padding: style.padding };
      const stateBoxModels = { default: boxModel };
      cell.setAttribute('aria-pressed','true');
      const pressedStyle = getComputedStyle(cell);
      stateBoxModels.pressed = { height: pressedStyle.height, minHeight: pressedStyle.minHeight, maxHeight: pressedStyle.maxHeight,
        boxSizing: pressedStyle.boxSizing, borderWidth: pressedStyle.borderWidth, padding: pressedStyle.padding };
      cell.setAttribute('aria-pressed','false');
      for (const state of ['active', 'is-active', 'is-loading', 'is-playing']) {
        cell.classList.add(state);
        const current = getComputedStyle(cell);
        stateBoxModels[state] = { height: current.height, minHeight: current.minHeight, maxHeight: current.maxHeight,
          boxSizing: current.boxSizing, borderWidth: current.borderWidth, padding: current.padding };
        cell.classList.remove(state);
      }
      return { y: scrollY, documentHeight: document.documentElement.scrollHeight,
        gridTop: gridRect.top, gridHeight: gridRect.height, cellTop: rect.top, cellOffsetTop: rect.top - gridRect.top,
        width: rect.width, height: rect.height, border: style.borderWidth,
        padding: style.padding, boxModel, stateBoxModels };
    });
    const kanaTapPoint = await touchPage.locator('#kanaArea .kana-cell').first().evaluate(node => {
      const rect = node.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
        fullyVisible: rect.top >= 0 && rect.bottom <= innerHeight && rect.left >= 0 && rect.right <= innerWidth };
    });
    assert(kanaTapPoint.fullyVisible, 'Kana touch target must be fully visible before a coordinate tap: ' + JSON.stringify(kanaTapPoint));
    await touchPage.touchscreen.tap(kanaTapPoint.x, kanaTapPoint.y);
    await touchPage.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const kanaAfter = await touchPage.evaluate(() => {
      const cell = document.querySelector('#kanaArea .kana-cell');
      const rect = cell.getBoundingClientRect();
      const gridRect = document.querySelector('#kanaArea .kana-grid').getBoundingClientRect();
      return { y: scrollY, documentHeight: document.documentElement.scrollHeight,
        gridTop: gridRect.top, gridHeight: gridRect.height, cellTop: rect.top, cellOffsetTop: rect.top - gridRect.top,
        width: rect.width, height: rect.height, border: getComputedStyle(cell).borderWidth,
        padding: getComputedStyle(cell).padding, focused: document.activeElement === cell };
    });
    const stateBoxModelsStable = Object.values(kanaBefore.stateBoxModels)
      .every(value => JSON.stringify(value) === JSON.stringify(kanaBefore.stateBoxModels.default));
    assert(stateBoxModelsStable &&
      Math.abs(kanaBefore.y - kanaAfter.y) < 0.5 &&
      Math.abs(kanaBefore.gridTop - kanaAfter.gridTop) < 0.5 &&
      Math.abs(kanaBefore.gridHeight - kanaAfter.gridHeight) < 0.5 &&
      Math.abs(kanaBefore.cellTop - kanaAfter.cellTop) < 0.5 &&
      Math.abs(kanaBefore.cellOffsetTop - kanaAfter.cellOffsetTop) < 0.5 &&
      Math.abs(kanaBefore.documentHeight - kanaAfter.documentHeight) < 0.5 &&
      Math.abs(kanaBefore.width - kanaAfter.width) < 0.1 &&
      Math.abs(kanaBefore.height - kanaAfter.height) < 0.1 &&
      kanaBefore.border === kanaAfter.border && kanaBefore.padding === kanaAfter.padding &&
      !kanaAfter.focused,
      'Kana tap must preserve scrollY, grid top/height, and all tile box-model states: ' + JSON.stringify({kanaBefore,kanaAfter,stateBoxModelsStable}));
    await visitSection(touchPage, 'vocab');
    await touchPage.locator('#flashcardMeaning').waitFor({state:'visible'});
    await touchPage.locator('#flashcardNext').tap();
    await touchPage.locator('#search').focus();
    const touchInput = await touchPage.locator('#search').evaluate(node => ({
      focused: document.activeElement === node,
      visible: node.getBoundingClientRect().top >= 0 && node.getBoundingClientRect().bottom <= innerHeight
    }));
    assert(touchInput.focused && touchInput.visible, `Mobile search field did not remain visible after focus: ${JSON.stringify(touchInput)}`);
    await touchPage.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const fixedNavigation = await touchPage.locator('.tabs').evaluate(node => {
      const rect = node.getBoundingClientRect();
      return { bottom: rect.bottom, viewport: innerHeight, height: rect.height };
    });
    const floatingGap = fixedNavigation.viewport - fixedNavigation.bottom;
    assert(Math.abs(floatingGap) < 0.5 && fixedNavigation.height >= 44,
      `Mobile navigation must be flush with the visual viewport bottom (bottom=0): ${JSON.stringify({...fixedNavigation, floatingGap})}`);
    // Return to the document start before measuring top safe-area content; a prior
    // deep scroll must never make the app shell's bounding rectangle negative.
    await touchPage.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.body.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
    });
    await touchPage.waitForFunction(() => {
      const scroller = document.scrollingElement || document.documentElement;
      return window.scrollY < 0.5 && scroller.scrollTop < 0.5;
    });
    const safeAreaTop = await touchPage.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top)';
      document.body.append(probe);
      const safeAreaInsetTop = parseFloat(getComputedStyle(probe).paddingTop) || 0;
      probe.remove();
      const content = document.querySelector('#vocab .section')
        || document.querySelector('#vocab .field')
        || document.querySelector('#vocab');
      const contentRect = content.getBoundingClientRect();
      return {
        contentSelector: content.id ? '#' + content.id : content.className,
        contentTop: contentRect.top,
        safeAreaInsetTop,
        scrollY: window.scrollY,
        viewportTop: window.visualViewport ? window.visualViewport.offsetTop : 0
      };
    });
    assert(safeAreaTop.contentTop >= safeAreaTop.safeAreaInsetTop + safeAreaTop.viewportTop - 0.5,
      `Top content must respect the iOS safe-area inset: ${JSON.stringify(safeAreaTop)}`);
    const speedOverlay = await touchPage.locator('#audioSpeedControls').evaluate(node => {
      const rect = node.getBoundingClientRect();
      const nav = document.querySelector('.tabs').getBoundingClientRect();
      return { visible: getComputedStyle(node).visibility === 'visible' && getComputedStyle(node).pointerEvents !== 'none',
        bottom: rect.bottom, navTop: nav.top, gap: nav.top - rect.bottom };
    });
    if (speedOverlay.visible) assert(speedOverlay.gap >= 0,
      `Audio speed control must stay directly above, not overlap, the fixed navigation: ${JSON.stringify(speedOverlay)}`);
    assert(touchErrors.length === 0, 'Touch-emulated browser runtime errors: ' + touchErrors.join(' | '));
    await touchContext.close();

    assert(pageErrors.length === 0, 'Browser runtime errors: ' + pageErrors.join(' | '));
    console.log('Browser E2E passed: existing course, vocabulary, grammar, listening, exam scoring, wrong-answer, food-manufacturing practice, recording lifecycle, manual timer reload recovery/completion, backup export/import/restore and storage-failure preservation; visual surfaces and answer feedback; all 11 major pages at 320/375/390/430px and desktop widths; 768px two-column tablet and 1024px three-column desktop layout; 44px touch targets, bounded modal, focused fields, and touch-emulated navigation/flashcard/scroll checks.');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  const diagnostic = 'Browser smoke failure\\n' + (error && error.stack ? error.stack : String(error));
  if (process.env.GITHUB_STEP_SUMMARY) require('node:fs').appendFileSync(process.env.GITHUB_STEP_SUMMARY, diagnostic + '\\n');
  fs.writeFileSync(path.join(root, 'browser-smoke-failure.txt'), diagnostic);
  console.error(diagnostic);
  process.exitCode = 1;
});
