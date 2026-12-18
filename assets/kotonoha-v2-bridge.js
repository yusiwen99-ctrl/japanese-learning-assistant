import { initKotonohaV2 } from './kotonoha-v2-init.js?v=20261218-v2-2';

const waitFor = (test, timeout = 25000) => new Promise(resolve => {
  const started = Date.now();
  const timer = window.setInterval(() => {
    if (test()) {
      window.clearInterval(timer);
      resolve(true);
    } else if (Date.now() - started >= timeout) {
      window.clearInterval(timer);
      resolve(false);
    }
  }, 100);
});

const notify = message => {
  const legacyMode = document.body.classList.contains('koto-legacy-active');
  let el = legacyMode ? document.getElementById('koto-legacy-bridge-notice') : document.getElementById('koto-v2-bridge-notice');
  if (legacyMode && !el) {
    const app = document.querySelector('.app');
    if (app) {
      el = document.createElement('div');
      el.id = 'koto-legacy-bridge-notice';
      el.className = 'notice';
      app.insertBefore(el, app.firstChild);
    }
  }
  if (!el) return;
  el.textContent = String(message || '');
  el.hidden = !message;
  if (legacyMode) el.classList.toggle('hide', !message);
};

const showLegacy = async page => {
  const ready = await waitFor(() =>
    typeof window.go === 'function' &&
    typeof window.speak === 'function' &&
    document.getElementById('toggleTimer')
  );
  if (!ready) {
    notify('旧版课程模块尚未完成加载，请稍后再试。新版外壳不会覆盖或清除原有学习记录。');
    return false;
  }
  document.body.classList.add('koto-legacy-active');
  const returnButton = document.getElementById('koto-v2-return');
  if (returnButton) returnButton.hidden = false;
  window.go(page);
  return true;
};

let v2Api = null;

const returnToV2 = () => {
  if (!v2Api) return;
  document.body.classList.remove('koto-course-embedded');
  try { window.KotonohaAudio?.stop(); } catch (_) {}
  document.body.classList.remove('koto-legacy-active');
  const returnButton = document.getElementById('koto-v2-return');
  if (returnButton) returnButton.hidden = true;
  v2Api?.showView('home');
  notify('');
};

const openWorkbench = async (selector, label) => {
  const ok = await showLegacy('home');
  if (!ok) return;
  const found = await waitFor(() => document.querySelector(selector), 5000);
  const entry = document.querySelector(selector);
  if (found && entry) entry.click();
  else notify(`${label}模块尚未挂载到旧页面；未创建替代页面，请检查旧模块加载。`);
};

const openLegacyRoute = async target => {
  switch (target) {
    case 'course-n5':
    case 'course-n4': {
      const ready = await waitFor(() => typeof window.go === 'function' && typeof window.openLesson === 'function');
      if (!ready) { notify('课程模块尚未加载，请稍后重试。'); return; }
      document.body.classList.remove('koto-legacy-active');
      v2Api?.showView('course');
      window.go('courses');
      document.body.classList.add('koto-course-embedded');
      const status = document.getElementById('koto-course-status');
      if (status) status.textContent = target === 'course-n5' ? 'N5 · 25课课程列表' : 'N4 · 首批5课课程列表';
      if (target === 'course-n4') document.getElementById('n4LevelTrigger')?.click();
      return;
    }
    case 'kana':
      await showLegacy('kana');
      return;
    case 'theme-food':
      await showLegacy('industry');
      return;
    case 'essay-01-osaka':
    case 'essay-02-tokyo': {
      const ready = await waitFor(() =>
        typeof window.openReadingSource === 'function' &&
        typeof window.openReadingArticle === 'function'
      );
      if (!ready) {
        notify('短文模块尚未加载，暂时无法打开指定文章。');
        return;
      }
      await showLegacy('shortReading');
      window.openReadingSource('free_culture');
      window.openReadingArticle(target === 'essay-01-osaka' ? 'free-osaka-01' : 'free-tokyo-02');
      return;
    }
    case 'me-records':
      await showLegacy('progress');
      return;
    case 'me-mistakes':
      await showLegacy('review');
      return;
    case 'me-food':
      if (await showLegacy('industry')) {
        document.getElementById('industryProgressSummary')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    case 'me-datacenter':
      await showLegacy('backup');
      return;
    case 'tool-demonstrative':
      await openWorkbench('[data-dem-open]', '指示词拆解工作台');
      return;
    case 'tool-verb':
      await openWorkbench('[data-open="vw-workbench"]', '动词拆解工作台');
      return;
    case 'me-bookmark':
      notify('旧版页面中没有独立的「しおり／书签」页面或可复用的数据接口，因此没有伪造入口。该项列入待补清单。');
      return;
    default:
      notify(`尚未找到旧模块路由：${target}。此入口暂不跳转，避免误开其他页面。`);
  }
};

const playText = text => {
  if (typeof window.speak === 'function') return window.speak(String(text ?? ''));
  notify('旧版音频模块尚未就绪。');
  return false;
};

const shadowText = async text => {
  if (!(await showLegacy('shadowing'))) return;
  const current = typeof window.currentShadowLine === 'function' ? window.currentShadowLine() : null;
  if (current?.jp === text) {
    notify('已打开跟读页，当前句与这条例句一致。');
  } else {
    notify('已打开旧版跟读页。旧版跟读训练目前使用固定的50句短句，尚不能把任意乐高例句自动加入录音识别队列；本次没有替换原跟读句。');
  }
};

const toggleTimer = () => {
  const button = document.getElementById('toggleTimer');
  if (button) button.click();
  else notify('旧版计时按钮尚未加载，未启动计时。');
};

const openSearch = async () => {
  if (!(await showLegacy('vocab'))) return;
  const input = document.getElementById('search');
  input?.focus();
  notify('目前接入的是旧版词汇搜索框，只搜索词汇；跨课程、短文和练习的全站搜索仍未实现。');
};

async function boot() {
  const host = document.getElementById('koto-v2-shell-host');
  if (!host) throw new Error('index.html 缺少新版外壳挂载位');
  const response = await fetch('./assets/kotonoha-v2-shell.html', { cache: 'no-cache' });
  if (!response.ok) throw new Error('新版主外壳加载失败：HTTP ' + response.status);
  host.innerHTML = await response.text();

  // Audio resilience belongs in this adapter: keep the legacy audio engine byte-identical.
  if (window.KotonohaAudio && !window.__kotoAudioStabilityInstalled) {
    const engine = window.KotonohaAudio;
    let playbackTimer = null;
    window.KotonohaAudio = new Proxy(engine, {
      get(target, property) {
        const value = Reflect.get(target, property, target);
        if (['playText', 'playEntry', 'playDictionary'].includes(property) && typeof value === 'function') {
          return (...args) => {
            if (playbackTimer) window.clearTimeout(playbackTimer);
            playbackTimer = window.setTimeout(() => {
              playbackTimer = null;
              try { window.speechSynthesis?.cancel(); } catch (_) {}
              value.apply(target, args);
            }, 90);
            return true;
          };
        }
        return typeof value === 'function' ? value.bind(target) : value;
      }
    });
    window.__kotoAudioStabilityInstalled = true;
  }

  // iOS Safari requires speech synthesis to be primed during a real user gesture.
  let speechUnlockAttempted = false;
  let speechUnlocked = false;
  const primeSpeech = () => {
    if (speechUnlockAttempted || speechUnlocked) return;
    const synth = window.speechSynthesis;
    const Utterance = window.SpeechSynthesisUtterance;
    if (!synth || typeof Utterance !== 'function') return;
    speechUnlockAttempted = true;
    try {
      synth.cancel();
      synth.getVoices();
      const unlock = new Utterance('あ');
      unlock.lang = 'ja-JP';
      unlock.volume = 0;
      unlock.rate = 1;
      unlock.onstart = () => { speechUnlocked = true; };
      unlock.onerror = () => { speechUnlockAttempted = false; };
      synth.speak(unlock);
    } catch (_) {
      speechUnlockAttempted = false;
    }
  };
  document.addEventListener('pointerdown', primeSpeech, { once: true, capture: true });
  document.addEventListener('touchstart', primeSpeech, { once: true, passive: true, capture: true });
  const heroImage = document.getElementById('koto-hero-img');
  heroImage?.addEventListener('error', () => { heroImage.style.display = 'none'; });

  const returnButton = document.getElementById('koto-v2-return');
  returnButton?.addEventListener('click', returnToV2);

  const [apiResult] = await Promise.allSettled([
    initKotonohaV2({
      onPlayText: playText,
      onShadowText: shadowText,
      onToggleTimer: toggleTimer,
      onOpenRoute: openLegacyRoute,
      onOpenSearch: openSearch
    })
  ]);

  if (apiResult.status === 'fulfilled') {
    v2Api = apiResult.value;
    window.KOTONOHA_V2 = v2Api;
  } else {
    console.error('KOTONOHA v2 初始化失败：', apiResult.reason);
    const oldNotice = document.getElementById('storageNotice');
    if (oldNotice) {
      oldNotice.textContent = '新版数据未能完整加载：' + (apiResult.reason?.message || '未知错误') + '。当前已切回旧版页面，原有学习记录保持不变。';
      oldNotice.classList.remove('hide');
    }
    const fallbackReturn = document.getElementById('koto-v2-return');
    if (fallbackReturn) { fallbackReturn.hidden = true; fallbackReturn.disabled = true; }
    document.body.classList.add('koto-v2', 'koto-legacy-active');
  }

  document.getElementById('koto-course-back')?.addEventListener('click', () => {
    document.body.classList.remove('koto-course-embedded');
    v2Api?.showView('learn');
  });

  const continueEntry = document.getElementById('koto-continue-entry');
  continueEntry?.addEventListener('click', async () => {
    await openLegacyRoute('course-n5');
    if (typeof window.resumeCurrentLesson === 'function') window.resumeCurrentLesson();
    else notify('继续学习入口尚未就绪。');
  });

  document.querySelectorAll('[data-ptab]').forEach(button => {
    button.addEventListener('click', async () => {
      const tab = button.dataset.ptab;
      document.querySelectorAll('[data-ptab]').forEach(item => item.classList.toggle('is-active', item === button));
      if (tab === 'particles') {
        document.body.classList.remove('koto-legacy-active');
        v2Api?.showView('practice');
        notify('');
        return;
      }
      const page = ({ listening: 'listening', shadowing: 'shadowing', vocab: 'vocab', exam: 'exam' })[tab];
      if (page) await showLegacy(page);
    });
  });

  await waitFor(() => typeof window.openLesson === 'function' && typeof window.go === 'function', 30000);
  const openLessonOriginal = window.openLesson;
  if (typeof openLessonOriginal === 'function' && v2Api) {
    window.openLesson = function (lessonId, ...args) {
      const result = openLessonOriginal.call(this, lessonId, ...args);
      const modal = document.getElementById('modalContent');
      if (modal) {
        const section = document.createElement('section');
        section.className = 'koto-lesson-lego-section';
        const heading = document.createElement('h3');
        heading.className = 'section';
        heading.textContent = '例句乐高';
        const mount = document.createElement('div');
        mount.className = 'koto-lesson-lego-mount';
        section.append(heading, mount);
        modal.append(section);
        v2Api.mountLessonLegoInto(mount, lessonId);
      }
      return result;
    };
  }

  const syncShellSummary = () => {
    const timer = document.getElementById('timer')?.textContent?.trim();
    const mastered = document.getElementById('myKnown')?.textContent?.trim();
    const due = document.getElementById('myWrong')?.textContent?.trim();
    const resume = document.getElementById('homeResumeTitle')?.textContent?.trim();
    const timerDisplay = document.getElementById('koto-timer-display');
    if (timerDisplay && timer) timerDisplay.textContent = timer;
    const today = document.getElementById('koto-me-today');
    if (today && timer) today.textContent = timer;
    const masteredEl = document.getElementById('koto-me-mastered');
    if (masteredEl && mastered) masteredEl.textContent = mastered;
    const dueEl = document.getElementById('koto-me-due');
    if (dueEl && due) dueEl.textContent = due;
    const continueTitle = document.getElementById('koto-continue-title');
    if (continueTitle && resume) continueTitle.textContent = resume;
  };
  syncShellSummary();
  window.setInterval(syncShellSummary, 1000);
}

boot().catch(error => {
  console.error('KOTONOHA v2 shell boot failed:', error);
  document.body.classList.add('koto-v2', 'koto-legacy-active');
  const fallbackReturn = document.getElementById('koto-v2-return');
  if (fallbackReturn) { fallbackReturn.hidden = true; fallbackReturn.disabled = true; }
  const notice = document.getElementById('storageNotice');
  if (notice) {
    notice.textContent = '新版外壳启动失败：' + (error?.message || '未知错误') + '。已保留旧版页面与原学习数据。';
    notice.classList.remove('hide');
  }
});