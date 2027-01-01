/* =========================================================
 * 言和・ことのは / KOTONOHA 全站改版 v2 启动入口
 * 串联：kotonoha-v2-config.js + kotonoha-v2-renderers.js
 *       四栏导航切换 + 振假名开关 + 防懵锦囊 25 课 + 助词墙
 *       原有 timer.js / storage.js / backup.js 通过 adapters 回调接入
 * ========================================================= */
import { KOTONOHA_CONFIG, loadKotonohaDatasets } from './kotonoha-v2-config.js?v=20270102-henkei12-6';
import { mountGuide, mountParticleWall, mountLessonLego } from './kotonoha-v2-renderers.js?v=20270102-henkei12-6';

export async function initKotonohaV2(adapters = {}) {
  const {
    onPlayText = () => {},
    onShadowText = () => {},
    onToggleTimer = () => {},
    onOpenRoute = () => {},
    onOpenSearch = () => {},
    onStopAudio = () => {}
  } = adapters;

  document.body.classList.add('koto-v2');

  // 1. 视图切换 helper
  const views = document.querySelectorAll('[data-koto-view]');
  const navBtns = document.querySelectorAll('[data-koto-nav]');

  function showView(viewName) {
    onStopAudio();
    document.body.classList.remove('koto-course-embedded');
    views.forEach(v => { v.hidden = v.dataset.kotoView !== viewName; });
    // 子页归属其父栏: 课程/短文/图书馆->学習, 工具->ホーム;
    // legacy 从各栏进入, 保持进入前唯一选中栏. 保证永远只有一个墨绿胶囊.
    const navForView = {home:'home',learn:'learn',course:'learn',reading:'library',library:'library',me:'me','tool-guide':'home'};
    let activeNav = navForView[viewName];
    if (!activeNav) {
      const current = [...navBtns].filter(b => b.classList.contains('is-active'));
      activeNav = current.length === 1 ? current[0].dataset.kotoNav : 'home';
    }
    navBtns.forEach(b => {
      const on = b.dataset.kotoNav === activeNav;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  showView('home');
  // 直达链接 (?open=...) 打开时不被 pageshow 拉回首页, 由 bridge 接管跳转
  window.addEventListener('pageshow', e => { if (e.persisted && !new URLSearchParams(window.location.search).has('open')) showView('home'); });
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => showView(btn.dataset.kotoNav));
  });

  document.getElementById('koto-back-home')?.addEventListener('click', () => showView('home'));

  // 2. 顶栏按钮：搜索 / 振假名开关
  document.getElementById('koto-btn-search')?.addEventListener('click', onOpenSearch);
  const furiganaBtn = document.getElementById('koto-btn-furigana');
  const syncFuriganaBtn = () => {
    if (!furiganaBtn) return;
    const on = !document.body.classList.contains('koto-hide-furigana');
    furiganaBtn.textContent = on ? 'あ 振假名 · 开' : 'あ 振假名 · 关';
    furiganaBtn.setAttribute('aria-pressed', String(on));
    furiganaBtn.classList.toggle('is-off', !on);
  };
  furiganaBtn?.addEventListener('click', () => {
    document.body.classList.toggle('koto-hide-furigana');
    syncFuriganaBtn();
  });
  syncFuriganaBtn();

  // 3. 首页主图随机池：每次打开抽一张（不绑定天气、不换图）；
  // 日期胶囊由 bridge 填当天日期星期与读音，点按发声。
  const heroImg = document.getElementById('koto-hero-img');
  const heroNow = KOTONOHA_CONFIG.heroByHour(new Date().getHours());
  if (heroImg && KOTONOHA_CONFIG.heroImagesReady) { heroImg.src = `./images/hero/${heroNow.key}.svg`; heroImg.style.display='block'; }

  // 4. 加载两份现成 JSON（176 条例句 + 防懵锦囊 N5 25 课）
  const { legoExamples, guideN5, guideN4 } = await loadKotonohaDatasets();

  // 5. 先绑子页面入口：某个板块挂载失败也不能让锦囊/图书馆等入口点不开
  document.querySelectorAll('[data-koto-open]').forEach(el => {
    el.addEventListener('click', () => {
      const target = el.dataset.kotoOpen;
      if (target === 'tool-guide') {
        showView('tool-guide');
        return;
      }
      onOpenRoute(target);
    });
  });

  // 6. 挂载助词墙（已搬进防懵锦囊）
  try {
    mountParticleWall(
      document.getElementById('koto-particle-wall-mount'),
      document.getElementById('koto-particle-detail-mount'),
      legoExamples,
      { onPlay: onPlayText, onShadow: onShadowText }
    );
  } catch (e) { console.error('助词图鉴挂载失败', e); }

  // 7. 挂载防懵锦囊 N5＋N4 共50课（12形卡在上、助词图鉴居中、课次切换在下）
  try {
    mountGuide(
      document.getElementById('koto-guide-top-mount'),
      document.getElementById('koto-guide-n5-mount'),
      { n5: guideN5, n4: guideN4 },
      { onPlay: onPlayText }
    );
  } catch (e) { console.error('防懵锦囊挂载失败', e); }

  // 8. 对外暴露按课号挂载乐高例句的工具方法，供课程内页直接调用
  return {
    showView,
    mountLessonLegoInto(container, lessonId) {
      mountLessonLego(container, legoExamples, lessonId, {
        onPlay: onPlayText,
        onShadow: onShadowText
      });
    },
    datasets: { legoExamples, guideN5, guideN4 }
  };
}