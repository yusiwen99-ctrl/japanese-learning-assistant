/* =========================================================
 * 言和・ことのは / KOTONOHA 全站改版 v2 启动入口
 * 串联：kotonoha-v2-config.js + kotonoha-v2-renderers.js
 *       四栏导航切换 + 振假名开关 + 防懵锦囊 25 课 + 助词墙
 *       原有 timer.js / storage.js / backup.js 通过 adapters 回调接入
 * ========================================================= */
import { KOTONOHA_CONFIG, loadKotonohaDatasets, resolveHeroWeather } from './kotonoha-v2-config.js?v=20261218-lego-merge-1';
import { mountGuideN5, mountParticleWall, mountLessonLego } from './kotonoha-v2-renderers.js?v=20261219-vocab-one-image-2';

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
    const navForView = {home:'home',learn:'learn',course:'learn',reading:'learn',library:'learn',practice:'practice',me:'me','tool-guide':'home'};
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

  // 3. 首页时段与天气层：问候语先按时段显示，天气异步补，
  // 绝不让定位/天气请求阻塞外壳启动（iPhone Safari 定位弹窗会卡住初始化）。
  const greetEl = document.getElementById('koto-hero-greeting');
  const weatherEl = document.getElementById('koto-hero-weather');
  const heroImg = document.getElementById('koto-hero-img');
  const heroNow = KOTONOHA_CONFIG.heroByHour(new Date().getHours());
  if (greetEl) greetEl.textContent = heroNow.greeting + '。';
  if (heroImg && KOTONOHA_CONFIG.heroImagesReady) { heroImg.src = `./images/hero/${heroNow.key}.svg`; heroImg.style.display='block'; }
  resolveHeroWeather(new Date()).then(heroState => {
    if (greetEl) greetEl.textContent = heroState.greeting + '。';
    if (weatherEl) weatherEl.textContent = heroState.weatherLine;
    if (heroImg && heroState.key && KOTONOHA_CONFIG.heroImagesReady) { heroImg.src = `./images/hero/${heroState.key}.svg`; heroImg.style.display='block'; }
  }).catch(() => {});

  // 4. 加载两份现成 JSON（176 条例句 + 防懵锦囊 N5 25 课）
  const { legoExamples, guideN5 } = await loadKotonohaDatasets();

  // 5. 挂载助词墙（練習页默认激活「助词」标签）
  mountParticleWall(
    document.getElementById('koto-particle-wall-mount'),
    document.getElementById('koto-particle-detail-mount'),
    legoExamples,
    { onPlay: onPlayText, onShadow: onShadowText }
  );

  // 6. 挂载新版防懵锦囊 N5 25 课
  mountGuideN5(
    document.getElementById('koto-guide-n5-mount'),
    guideN5,
    { onPlay: onPlayText }
  );

  // 7. 统一子页面入口分发（其余旧模块由 ChatGPT 接原路由回调）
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

  // 8. 对外暴露按课号挂载乐高例句的工具方法，供课程内页直接调用
  return {
    showView,
    mountLessonLegoInto(container, lessonId) {
      mountLessonLego(container, legoExamples, lessonId, {
        onPlay: onPlayText,
        onShadow: onShadowText
      });
    },
    datasets: { legoExamples, guideN5 }
  };
}