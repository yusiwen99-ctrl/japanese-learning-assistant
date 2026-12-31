import { initKotonohaV2 } from './kotonoha-v2-init.js?v=20261223-date-capsule-1';
// 与 init.js 用完全相同的 specifier，保证同一模块实例、同一张随机主图
import { KOTONOHA_CONFIG } from './kotonoha-v2-config.js?v=20261221-hero-bag-1';
import { annotateFurigana } from './kotonoha-v2-renderers.js?v=20261223-date-capsule-1';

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

// Release every microphone owner (trio 跟读 / 词汇录音 / 旧跟读 / 情景对话):
// abort SpeechRecognition and stop getUserMedia tracks, otherwise the iOS
// orange mic indicator stays lit in the Dynamic Island after leaving the
// page (Quinn真机: 点了跟读去其他板块，黄色麦克风灯还亮着).
// Each owner no-ops when idle, so this is safe on every navigation.
const releaseMicrophone = () => {
  try { window.__kotoStopTrioMic?.(); } catch (_) {}
  try { window.__kotoStopShadowMic?.(); } catch (_) {}
  try { window.__kotoStopReadingMic?.(); } catch (_) {}
  try { window.KotonohaReleaseMic?.(); } catch (_) {}
  try { window.KotonohaBatch3?.stop?.(); } catch (_) {}
};
// Direct trio （听力/跟读标准朗读） player, same fix as short reading:
// dedicated HTMLAudio element, current sentence MP3 preloaded as a blob
// when the panel renders, play() called synchronously in the tap handler.
// The engine+bridge path (2.5s load timeout -> TTS outside the gesture,
// iOS silently drops it) left 播放原声/听标准朗读 with no reaction at all
// on Quinn's iPhone while everything else worked. Sentences without an
// MP3 in the manifest fall back to engine TTS, still
// synchronously inside the tap gesture.
let trioDirectAudio = null, trioDirectToken = 0, trioDirectButton = null;
let trioManifest = null, trioManifestPromise = null, trioTextToEntry = null;
const trioBlobs = new Map(), trioBlobLoading = new Map();
let trioPreloadChain = Promise.resolve();
const trioNormalizeText = value => String(value ?? '').normalize('NFKC').replace(/[\s　]+/g, ' ').trim();
const loadTrioManifest = () => {
  if (trioManifest) return Promise.resolve(trioManifest);
  if (!trioManifestPromise) {
    trioManifestPromise = fetch('./audio-manifest.json?v=20261219-n4-l21-25-1', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : null)
      .then(manifest => {
        trioManifest = manifest;
        trioTextToEntry = {};
        const entries = manifest?.entries || {};
        Object.entries(entries).forEach(([id, entry]) => {
          if (entry?.text && entry.src) {
            const key = trioNormalizeText(entry.text);
            if (key && !trioTextToEntry[key]) trioTextToEntry[key] = id;
          }
        });
        Object.entries(manifest?.textToEntry || {}).forEach(([text, id]) => {
          if (entries[id]?.src) trioTextToEntry[trioNormalizeText(text)] = id;
        });
        return manifest;
      })
      .catch(() => null);
  }
  return trioManifestPromise;
};
const trioEntryForText = text => {
  const id = trioTextToEntry?.[trioNormalizeText(text)];
  const entry = id ? trioManifest?.entries?.[id] : null;
  return entry?.src ? { id, entry } : null;
};
const trioEntryUrl = entry => {
  const base = new URL(trioManifest?.basePath || './', document.baseURI);
  const url = new URL(entry.src, base);
  url.searchParams.set('v', entry.src.endsWith('.b64') ? '20261219-n4-l21-25-1' : '20261211-industry-v1');
  return url.href;
};
const decodeTrioB64 = text => { const bin = atob(String(text).trim()); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new Blob([bytes], { type: 'audio/mpeg' }); };
const preloadTrioText = text => {
  // Sequential chain: current sentence first, next sentence after it,
  // never parallel downloads competing with the tap on 4G.
  trioPreloadChain = trioPreloadChain.then(() => loadTrioManifest()).then(() => {
    const found = trioEntryForText(text);
    if (!found || trioBlobs.has(found.id)) return null;
    if (trioBlobLoading.has(found.id)) return trioBlobLoading.get(found.id);
    const task = fetch(trioEntryUrl(found.entry), { cache: 'force-cache' })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return found.entry.src.endsWith('.b64') ? r.text().then(decodeTrioB64) : r.blob(); })
      .then(blob => {
        trioBlobs.set(found.id, URL.createObjectURL(blob));
        while (trioBlobs.size > 10) {
          const oldest = trioBlobs.keys().next().value;
          if (trioDirectAudio && trioDirectAudio.src === trioBlobs.get(oldest)) break;
          URL.revokeObjectURL(trioBlobs.get(oldest));
          trioBlobs.delete(oldest);
        }
      })
      .catch(() => {})
      .finally(() => trioBlobLoading.delete(found.id));
    trioBlobLoading.set(found.id, task);
    return task;
  }).catch(() => {});
  return trioPreloadChain;
};
const resetTrioDirectButton = () => {
  if (!trioDirectButton) return;
  trioDirectButton.classList.remove('is-playing', 'is-loading');
  trioDirectButton.setAttribute('aria-pressed', 'false');
  if (trioDirectButton.dataset.trioLabel) trioDirectButton.textContent = trioDirectButton.dataset.trioLabel;
  trioDirectButton = null;
};
const stopTrioDirectAudio = () => {
  trioDirectToken++;
  if (trioDirectAudio) {
    try { trioDirectAudio.pause(); } catch (_) {}
    trioDirectAudio.onended = null;
    trioDirectAudio.onerror = null;
    trioDirectAudio.onplaying = null;
  }
  resetTrioDirectButton();
};
const playTrioDirect = (text, button, onError, attempt = 0) => {
  const found = trioEntryForText(text);
  if (!found) {
    // No MP3 for this sentence (or manifest unavailable): engine TTS,
    // still synchronous in the tap gesture.
    stopTrioDirectAudio();
    try { return window.KotonohaAudio?.playText(text, null, button) ?? false; } catch (_) { onError?.(); return false; }
  }
  try { window.KotonohaSfx?.stopPraise?.(); } catch (_) {}
  try { window.KotonohaAudio?.stop(); } catch (_) {}
  try { window.speechSynthesis?.cancel(); } catch (_) {}
  if (!trioDirectAudio) {
    trioDirectAudio = new Audio();
    trioDirectAudio.preload = 'auto';
    trioDirectAudio.playsInline = true;
    try { trioDirectAudio.preservesPitch = true; } catch (_) {}
  }
  const audio = trioDirectAudio;
  const token = ++trioDirectToken;
  resetTrioDirectButton();
  trioDirectButton = button || null;
  if (button) {
    if (!button.dataset.trioLabel) button.dataset.trioLabel = button.textContent;
    button.classList.add('is-loading');
    button.setAttribute('aria-pressed', 'true');
    button.textContent = '▶ 再生中…';
  }
  if (found.entry.src.endsWith('.b64') && !trioBlobs.has(found.id) && !attempt) {
    // .mp3.b64 must be fetched+decoded to a blob first (same as short
    // reading); pointing <audio> at the text file just errors to TTS.
    if (button) { button.classList.add('is-loading'); button.textContent = '▶ 再生中…'; }
    preloadTrioText(text).then(() => playTrioDirect(text, button, onError, trioBlobs.has(found.id) ? 0 : 1));
    return true;
  }
  try { audio.pause(); } catch (_) {}
  audio.muted = false;
  audio.volume = 1;
  audio.playbackRate = window.KotonohaAudio?.getRate?.() || 1;
  audio.src = (attempt ? null : trioBlobs.get(found.id)) || trioEntryUrl(found.entry);
  audio.onplaying = () => {
    if (token !== trioDirectToken) return;
    button?.classList.remove('is-loading');
    button?.classList.add('is-playing');
  };
  audio.onended = () => { if (token === trioDirectToken) resetTrioDirectButton(); };
  const fail = () => {
    if (token !== trioDirectToken) return;
    if (!attempt) { playTrioDirect(text, button, onError, 1); return; }
    resetTrioDirectButton();
    // Last resort inside the same tap chain: engine path (MP3/TTS).
    try { window.KotonohaAudio?.playText(text, null, button); } catch (_) { onError?.(); }
  };
  audio.onerror = fail;
  try {
    const promise = audio.play();
    if (promise?.catch) promise.catch(fail);
  } catch (_) { fail(); }
  return true;
};

const stopAllAudio = () => {
  // Kill the reading queue poll/gap timers too: otherwise they survive
  // navigation and the next word's 'ended' event makes the reading
  // resume by itself (Quinn真机: 切出短文后点单词又接着播短文).
  releaseMicrophone();
  stopTrioDirectAudio();
  try { window.stopReadingQueue?.(false); } catch (_) {}
  try { window.KotonohaSfx?.stopPraise?.(); } catch (_) {}
  try { window.KotonohaAudio?.stop(); } catch (_) {}
  try { window.speechSynthesis?.cancel(); } catch (_) {}
};
// 切页/切标签/切步都走 stopAllAudio；切后台/关页也要灭麦克风灯。
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseMicrophone(); });
window.addEventListener('pagehide', releaseMicrophone);
const notify = message => {
  if (message) console.info('[kotonoha]', message);
  return;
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

// Legacy showModal() locks document scroll (html/body.modal-open +
// inline overflow:hidden). In v2 the modal is reparented as an inline
// course-detail page, so that lock must never survive: it froze touch
// scrolling on every view after opening a lesson (iPhone Safari).
const unlockDocumentScroll = () => {
  document.documentElement.classList.remove('modal-open');
  document.body.classList.remove('modal-open');
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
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
let resolveBridgeReady;
const bridgeReady = new Promise(resolve => { resolveBridgeReady = resolve; });
const waitBridgeReady = () => Promise.race([bridgeReady, new Promise(resolve => window.setTimeout(() => resolve(false), 12000))]);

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

const EMBED_HERO = { kana:'./images/covers/kana-classroom.svg', industry:'./images/covers/cover-food.svg', 'vw-workbench':'./images/tools/tool-verb.svg' };
const openEmbeddedPage = async (pageId, target) => {
  stopAllAudio(); unlockDocumentScroll(); notify('');
  await waitBridgeReady();
  // workbench pages mount asynchronously after boot
  await waitFor(() => document.getElementById(pageId), 8000);
  const mount = document.getElementById('koto-legacy-mount');
  const page = document.getElementById(pageId);
  if (!mount || !page) { console.warn('embedded page missing', pageId); return; }
  if (page.parentElement !== mount) mount.appendChild(page);
  mount.querySelectorAll(':scope > .page').forEach(n => n.classList.toggle('hide', n !== page));
  page.classList.remove('hide');
  if (!page.querySelector(':scope > .koto-legacy-hero') && EMBED_HERO[pageId]) {
    const img = document.createElement('img');
    img.className = 'koto-legacy-hero'; img.src = EMBED_HERO[pageId]; img.alt = ''; img.loading = 'lazy';
    page.prepend(img);
  }
  const back = document.getElementById('koto-legacy-back');
  if (back) back.dataset.returnView = ['kana','theme-food'].includes(target) ? 'learn' : (target.startsWith('me-') ? 'me' : 'home');
  v2Api?.showView('legacy');
  // trigger legacy renderers (kana/industry/progress/review/backup)
  try { if (typeof window.go === 'function' && !['dw-workbench','vw-workbench'].includes(pageId)) window.__kotoOriginalGo?.(pageId); } catch (_) {}
  page.classList.remove('hide');
  if(pageId==='kana')enhanceKana();
  if(pageId==='industry')enhanceFood();
  if(pageId==='dw-workbench')enhanceDemonstrative();
  if(['progress','review','backup'].includes(pageId))enhanceMeInner(pageId);
  window.scrollTo({ top: 0, behavior: 'instant' });
};
const openLegacyRoute = async target => {
  stopAllAudio();
  if (target === 'course-n5' || target === 'course-n4') {
    if (!v2Api) return;
    await waitBridgeReady();
    unlockDocumentScroll();
    notify('');
    document.body.classList.remove('koto-legacy-active', 'koto-course-detail-open');
    const coursesEl = document.getElementById('courses');
    const courseMount = document.getElementById('koto-course-mount');
    const detailMount = document.getElementById('koto-course-detail-mount');
    if (courseMount) courseMount.hidden = false;
    if (detailMount) detailMount.hidden = true;
    v2Api.showView('course');
    if (typeof window.go === 'function') window.go('courses');
    const level = target === 'course-n5' ? 'n5' : 'n4';
    const trigger = document.getElementById(level + 'LevelTrigger');
    const list = document.getElementById(level === 'n5' ? 'n5LessonList' : 'n4LessonList');
    if (list?.classList.contains('hide')) {
      if (trigger?.getAttribute('aria-expanded') === 'true') list.classList.remove('hide');
      else trigger?.click();
      if (list.classList.contains('hide')) list.classList.remove('hide');
    }
    coursesEl?.classList.toggle('koto-course-n5', level === 'n5');
    coursesEl?.classList.toggle('koto-course-n4', level === 'n4');
    document.getElementById('n5-review-shortcut')?.remove();
    return;
  }
  const ESSAY_ARTICLES={'essay-01-osaka':'free-osaka-01','essay-02-tokyo':'free-tokyo-02','essay-03-yaoya':'free-yaoya-03','essay-04-konbini':'free-konbini-04','essay-05-supermarket':'free-supermarket-05','essay-06-sakana':'free-sakana-06','essay-07-gyudon':'free-gyudon-07','essay-08-chuka':'free-chuka-08','essay-09-curry':'free-curry-09','essay-10-sushi':'free-sushi-10','essay-11-ramen':'free-ramen-11','essay-12-izakaya':'free-izakaya-12','essay-13-tokyo':'free-tokyo-13','essay-14-osaka':'free-osaka-14','essay-15-kyoto':'free-kyoto-15','essay-16-nara':'free-nara-16','essay-17-kobe':'free-kobe-17','essay-18-nagoya':'free-nagoya-18','essay-19-ouchigohan':'free-ouchigohan-19','essay-20-densha':'free-densha-20','essay-21-hotel':'free-hotel-21','essay-22-shiken':'free-shiken-22','essay-23-kojo':'free-kojo-23','essay-24-asa':'free-asa-24','essay-25-gohan':'free-gohan-25','essay-26-kaimono':'free-kaimono-26','essay-27-yoru':'free-yoru-27','essay-28-koen':'free-koen-28','essay-29-konbini':'free-konbini-29','essay-30-ryori':'free-ryori-30','essay-31-densha-easy':'free-densha-easy-31','essay-32-ame':'free-ame-32','essay-33-tomodachi':'free-tomodachi-33','essay-34-heya':'free-heya-34','essay-35-yasumi':'free-yasumi-35'};
  if (ESSAY_ARTICLES[target]) {
    const ready = await waitFor(() => typeof window.openReadingSource === 'function' && typeof window.openReadingArticle === 'function', 30000);
    if (!ready) { notify('短文内容模块尚未加载，暂时无法打开文章。'); return; }
    window.openReadingSource('free_culture');
    window.openReadingArticle(ESSAY_ARTICLES[target]);
    await waitFor(() => !!document.querySelector('#readingArticle .reading-sentence-card'), 8000);
    document.getElementById('readingDetail')?.classList.remove('hide');
    enhanceReading(ESSAY_ARTICLES[target]);
    v2Api?.showView('reading');
    return;
  }
  if (target === 'reading-library') { await waitBridgeReady(); openReadingLibrary(); return; }
  const embedMap = { kana:'kana', 'theme-food':'industry', 'me-records':'progress', 'me-mistakes':'progress', 'me-bookmark':'progress', 'me-datacenter':'backup', 'tool-demonstrative':'dw-workbench', 'tool-verb':'vw-workbench' };
  if (target==='me-food') { await openCustomMePage(target); return; }
  if (embedMap[target]) { await openEmbeddedPage(embedMap[target], target); return; }
};


const LIBRARY_ITEMS=[
  {id:'essay-01-osaka',num:'01',title:'JR大阪駅・車内アナウンス',sub:'大阪駅・ホーム',type:'announce',level:'N5',cover:'./images/covers/cover-osaka.svg'},
  {id:'essay-02-tokyo',num:'02',title:'JR東京駅・車内アナウンス',sub:'東京駅・山手線',type:'announce',level:'N5',cover:'./images/covers/cover-tokyo.svg'},
  {id:'essay-03-yaoya',num:'03',title:'八百屋・朝の商店街',sub:'商店街・買い物',type:'culture',level:'N5',cover:'./images/covers/cover-yaoya.svg'},
  {id:'essay-04-konbini',num:'04',title:'コンビニ・夜のおにぎりとおでん',sub:'夜のコンビニ・買い物',type:'culture',level:'N5',cover:'./images/covers/cover-konbini.svg'},
  {id:'essay-05-supermarket',num:'05',title:'スーパー・半額のお弁当とウーロン茶',sub:'夕方のスーパー・買い物',type:'culture',level:'N5',cover:'./images/covers/cover-supermarket.svg'},
  {id:'essay-06-sakana',num:'06',title:'魚屋・新鮮なまぐろと鮭の刺身',sub:'朝の魚屋・買い物',type:'culture',level:'N5',cover:'./images/covers/cover-sakana.svg'},
  {id:'essay-07-gyudon',num:'07',title:'牛丼屋・牛丼と味噌汁',sub:'昼の牛丼屋・食事',type:'culture',level:'N5',cover:'./images/covers/cover-gyudon.svg'},
  {id:'essay-08-chuka',num:'08',title:'中華料理屋・チャーハンと餃子',sub:'夜の中華料理屋・食事',type:'culture',level:'N5',cover:'./images/covers/cover-chuka.svg'},
  {id:'essay-09-curry',num:'09',title:'洋食屋・カツカレーとサラダ',sub:'昼の洋食屋・食事',type:'culture',level:'N5',cover:'./images/covers/cover-curry.svg'},
  {id:'essay-10-sushi',num:'10',title:'寿司屋・まぐろとえびの寿司',sub:'夕方の寿司屋・食事',type:'culture',level:'N5',cover:'./images/covers/cover-sushi.svg'},
  {id:'essay-11-ramen',num:'11',title:'ラーメン屋・しょうゆラーメンと味玉',sub:'夜のラーメン屋・食事',type:'culture',level:'N5',cover:'./images/covers/cover-ramen.svg'},
  {id:'essay-12-izakaya',num:'12',title:'居酒屋・焼き鳥と生ビール',sub:'夜の居酒屋・食事',type:'culture',level:'N5',cover:'./images/covers/cover-izakaya.svg'},
  {id:'essay-13-tokyo',num:'13',title:'東京・浅草と雷門',sub:'朝の浅草・観光',type:'travel',level:'N5',cover:'./images/covers/cover-asakusa.svg'},
  {id:'essay-14-osaka',num:'14',title:'大阪・道頓堀とたこ焼き',sub:'昼の道頓堀・観光',type:'travel',level:'N5',cover:'./images/covers/cover-dotonbori.svg'},
  {id:'essay-15-kyoto',num:'15',title:'京都・雨の祇園と抹茶',sub:'雨の祇園・観光',type:'travel',level:'N5',cover:'./images/covers/cover-gion.svg'},
  {id:'essay-16-nara',num:'16',title:'奈良・秋の奈良公園と鹿',sub:'秋の奈良公園・観光',type:'travel',level:'N5',cover:'./images/covers/cover-nara.svg'},
  {id:'essay-17-kobe',num:'17',title:'神戸・夏の港と海',sub:'夏の港・観光',type:'travel',level:'N5',cover:'./images/covers/cover-kobe.svg'},
  {id:'essay-18-nagoya',num:'18',title:'名古屋・冬の名古屋城と味噌うどん',sub:'冬の名古屋城・観光',type:'travel',level:'N5',cover:'./images/covers/cover-nagoya.svg'},
  {id:'essay-19-ouchigohan',num:'19',title:'おうちごはん・豚足とカニと青菜',sub:'おうちごはん・三つの料理',type:'culture',level:'N5',cover:'./images/covers/cover-ouchigohan.svg'},
  {id:'essay-20-densha',num:'20',title:'電車に乗る・春日部へ行く',sub:'朝の駅・電車の旅',type:'travel',level:'N5・N4',cover:'./images/covers/cover-densha.svg'},
  {id:'essay-21-hotel',num:'21',title:'ホテルにチェックインする',sub:'夕方のホテル・一泊',type:'travel',level:'N5・N4',cover:'./images/covers/cover-hotel.svg'},
  {id:'essay-22-shiken',num:'22',title:'日本で試験を受ける',sub:'空港・試験の日',type:'travel',level:'N5・N4',cover:'./images/covers/cover-shiken.svg'},
  {id:'essay-23-kojo',num:'23',title:'食品工場の一日',sub:'朝の食品工場・仕事',type:'culture',level:'N5・N4',cover:'./images/covers/cover-kojo.svg'},
  {id:'essay-24-asa',num:'24',title:'やさしい・朝起きる',sub:'朝の部屋・起きる',type:'daily',level:'やさしい',cover:'./images/covers/cover-asa.svg'},
  {id:'essay-25-gohan',num:'25',title:'やさしい・ご飯を食べる',sub:'台所・朝ご飯',type:'daily',level:'やさしい',cover:'./images/covers/cover-gohan.svg'},
  {id:'essay-26-kaimono',num:'26',title:'やさしい・買い物をする',sub:'スーパー・買い物',type:'daily',level:'やさしい',cover:'./images/covers/cover-kaimono.svg'},
  {id:'essay-27-yoru',num:'27',title:'やさしい・夜、寝る',sub:'夜の部屋・寝る',type:'daily',level:'やさしい',cover:'./images/covers/cover-yoru.svg'},
  {id:'essay-28-koen',num:'28',title:'やさしい・公園を散歩する',sub:'公園・散歩',type:'daily',level:'やさしい',cover:'./images/covers/cover-koen.svg'},
  {id:'essay-29-konbini',num:'29',title:'やさしい・コンビニへ行く',sub:'夜のコンビニ・買い物',type:'daily',level:'やさしい',cover:'./images/covers/cover-konbini-easy.svg'},
  {id:'essay-30-ryori',num:'30',title:'やさしい・料理を作る',sub:'台所・料理',type:'daily',level:'やさしい',cover:'./images/covers/cover-ryori.svg'},
  {id:'essay-31-densha-easy',num:'31',title:'やさしい・電車に乗る',sub:'駅・電車',type:'daily',level:'やさしい',cover:'./images/covers/cover-densha-easy.svg'},
  {id:'essay-32-ame',num:'32',title:'やさしい・雨の日',sub:'雨・傘',type:'daily',level:'やさしい',cover:'./images/covers/cover-ame.svg'},
  {id:'essay-33-tomodachi',num:'33',title:'やさしい・友達と話す',sub:'友達・お茶',type:'daily',level:'やさしい',cover:'./images/covers/cover-tomodachi.svg'},
  {id:'essay-34-heya',num:'34',title:'やさしい・部屋を掃除する',sub:'部屋・掃除',type:'daily',level:'やさしい',cover:'./images/covers/cover-heya.svg'},
  {id:'essay-35-yasumi',num:'35',title:'やさしい・休みの日',sub:'休み・自転車',type:'daily',level:'やさしい',cover:'./images/covers/cover-yasumi.svg'}
];

// 短文记忆 (2026-12-19): 与 short-reading.js 共用一个 localStorage 键,
// 图书馆/学習页显示已听完/听到第几句, 图书馆顶部一键续听.
const READING_MEMORY_KEY='kotonoha.shortReading.memory.v1';
const readReadingMemory=()=>{try{const m=JSON.parse(localStorage.getItem(READING_MEMORY_KEY)||'null');if(m&&typeof m==='object'&&m.articles)return m;}catch(_){}return{articles:{},last:null};};
const essayToArticleId=essayId=>{const m=String(essayId||'').match(/^essay-(\d+)-(.+)$/);return m?'free-'+m[2]+'-'+m[1]:null;};
const readingStatusLabel=(memory,articleId)=>{
  const e=memory?.articles?.[articleId]; if(!e||!e.total)return '';
  if(e.done)return e.doneCount>1?'听完'+e.doneCount+'次 ✓':'已听完 ✓';
  const last=memory.last;
  if(last&&last.articleId===articleId&&last.index>0&&last.index<e.total)return '听到第'+(last.index+1)+'/'+e.total+'句';
  if(e.furthest>0)return '已听到第'+e.furthest+'/'+e.total+'句';
  return '';
};
const resumeReading=(essayId,articleId,index)=>{
  // 同步链打开+开播, 保住 iOS 点击手势内 play()
  if(typeof window.openReadingArticle==='function'&&typeof window.startReadingQueueAt==='function'){
    window.openReadingSource?.('free_culture');
    window.openReadingArticle(articleId);
    window.startReadingQueueAt(index);
    document.getElementById('readingDetail')?.classList.remove('hide');
    enhanceReading(articleId);
    v2Api?.showView('reading');
    return;
  }
  openLegacyRoute(essayId).then(()=>window.startReadingQueueAt?.(index));
};
const openReadingLibrary=()=>{
  stopAllAudio(); unlockDocumentScroll();
  const list=document.getElementById('koto-library-list'); if(!list)return;
  const render=()=>{
    const memory=readReadingMemory();
    const resumeMount=document.getElementById('koto-library-resume');
    if(resumeMount){
      resumeMount.innerHTML='';
      const last=memory.last;
      const at=last?LIBRARY_ITEMS.findIndex(it=>essayToArticleId(it.id)===last.articleId):-1;
      if(at>=0){
        const total=memory.articles[last.articleId]?.total||0;
        const finished=total>0&&last.index>=total;
        const item=LIBRARY_ITEMS[finished?(at+1)%LIBRARY_ITEMS.length:at];
        const index=finished?0:Math.max(0,last.index||0);
        const card=document.createElement('div');
        card.className='koto-library-resume-card';
        card.setAttribute('role','button');card.setAttribute('tabindex','0');
        card.innerHTML='<img class="koto-cover" src="'+item.cover+'" alt="" loading="lazy"><div class="koto-row-main"><p class="koto-row-title">つづきを聞く · '+item.num+' '+item.title+'</p><p class="koto-row-sub">'+(finished?'下一篇 · 从头听':'上次听到这里 · 从第'+(index+1)+'句继续')+'</p></div><span class="koto-library-resume-play">▶ 续听</span>';
        const go=()=>resumeReading(item.id,essayToArticleId(item.id),index);
        card.addEventListener('click',go);
        card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
        resumeMount.append(card);
      }
    }
    const q=(document.getElementById('koto-library-search')?.value||'').trim().toLowerCase();
    const type=document.querySelector('#koto-library-types .is-active')?.dataset.libType||'all';
    const level=document.querySelector('#koto-library-levels .is-active')?.dataset.libLevel||'all';
    const items=LIBRARY_ITEMS.filter(it=>(type==='all'||it.type===type)&&(level==='all'||it.level===level)&&(!q||(it.title+it.sub).toLowerCase().includes(q)));
    list.innerHTML=items.length?items.map(it=>{const st=readingStatusLabel(memory,essayToArticleId(it.id));return '<div class="koto-row koto-row--cover" data-lib-open="'+it.id+'"><img class="koto-cover" src="'+it.cover+'" alt="" loading="lazy"><div class="koto-row-main"><p class="koto-row-title">'+it.num+' '+it.title+'</p><p class="koto-row-sub">'+it.sub+(st?' · <span class="koto-reading-status'+(st.includes('✓')?' is-done':'')+'">'+st+'</span>':'')+'</p></div><span class="koto-tag koto-tag--leaf">'+it.level+'</span></div>';}).join('')
      :'<p class="koto-row-sub koto-lib-empty">这个分类还没有短文。新增短文定好类型、等级和场景图后会自动出现在这里。</p>';
    list.querySelectorAll('[data-lib-open]').forEach(el=>el.addEventListener('click',()=>openLegacyRoute(el.dataset.libOpen)));
  };
  if(!list.dataset.kotoBound){
    list.dataset.kotoBound='1';
    document.getElementById('koto-library-search')?.addEventListener('input',render);
    document.querySelectorAll('#koto-library-types button,#koto-library-levels button').forEach(b=>b.addEventListener('click',()=>{
      b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b));render();
    }));
    document.getElementById('koto-library-back')?.addEventListener('click',()=>v2Api?.showView('learn'));
  }
  render();
  v2Api?.showView('library');
  window.scrollTo({top:0,behavior:'instant'});
};

const playText = text => {
  if (typeof window.speak === 'function') return window.speak(String(text ?? ''));
  notify('旧版音频模块尚未就绪。');
  return false;
};

// 助词展开面板/乐高例句跟读 (Quinn 2026-12-19: 点了没反应, 选修复):
// 与听力一句三练同套: ja-JP 识别核对当前例句, 读对夸奖音,
// 切页/切标签/切后台由 releaseMicrophone 统一释放麦克风。
let shadowRecognition = null, shadowButton = null, shadowStatus = null;
const shadowNorm = value => String(value || '').replace(/[\s。、！？!?・「」『』]/g, '');
const resetShadowButton = () => {
  if (shadowButton) { shadowButton.disabled = false; shadowButton.textContent = '再跟读一次'; shadowButton.setAttribute('aria-pressed', 'false'); }
  shadowButton = null; shadowStatus = null;
};
window.__kotoStopShadowMic = () => {
  const rec = shadowRecognition; shadowRecognition = null;
  if (rec) { try { rec.abort(); } catch (_) { try { rec.stop(); } catch (__) {} } }
  resetShadowButton();
};
const shadowText = (text, button, status) => {
  const target = String(text || '').trim();
  if (!target) return;
  const setStatus = message => { if (status && status.isConnected) status.textContent = message; };
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { setStatus('这台设备不支持语音识别，先点播放听一遍，再自己读一遍。'); return; }
  stopAllAudio();
  try { window.KotonohaSfx?.activate?.(); window.KotonohaSfx?.preloadPraise?.(); } catch (_) {}
  const rec = new Recognition();
  shadowRecognition = rec; shadowButton = button || null; shadowStatus = status || null;
  rec.lang = 'ja-JP'; rec.interimResults = false; rec.maxAlternatives = 5;
  if (button) { button.disabled = true; button.textContent = '● 正在听…'; button.setAttribute('aria-pressed', 'true'); }
  setStatus('请读这句：' + target);
  let praised = false;
  rec.onresult = e => {
    if (shadowRecognition !== rec) return;
    const alts = Array.from(e.results?.[0] || []).map(x => x.transcript).filter(Boolean);
    const ok = window.KotonohaSpeechMatch ? window.KotonohaSpeechMatch.matches(alts,[target])
      : alts.some(a => { const n = shadowNorm(a); const goal = shadowNorm(target); return n === goal || n.includes(goal); });
    setStatus((alts[0] ? `听到：${alts[0]}　` : '') + (ok ? '读对了。' : '再对照原文读一次。'));
    if (ok && !praised) { praised = true; window.KotonohaSfx?.playPraise?.(); }
  };
  rec.onerror = e => {
    if (shadowRecognition !== rec) return;
    setStatus(e.error === 'not-allowed' ? '麦克风权限未开启，允许后再点跟读。' : '没听清，再点跟读试一次。');
  };
  rec.onend = () => {
    if (shadowRecognition === rec) shadowRecognition = null;
    if (shadowButton === button) resetShadowButton();
  };
  try { rec.start(); } catch (_) {
    shadowRecognition = null; resetShadowButton();
    setStatus('录音没启动，再点一次。');
  }
};

const syncTimerPill = () => {
  const pill = document.getElementById('koto-timer-pill');
  const button = document.getElementById('toggleTimer');
  if (!pill || !button) return;
  const running = /終了|结束/.test(button.textContent || '');
  pill.classList.toggle('is-running', running);
  pill.classList.toggle('is-paused', !running);
  pill.setAttribute('aria-label', running ? '学习计时进行中，点击暂停' : '学习计时已暂停，点击继续');
  pill.setAttribute('aria-pressed', String(running));
};
const toggleTimer = () => {
  const button = document.getElementById('toggleTimer');
  if (button) { button.click(); syncTimerPill(); }
  else notify('旧版计时按钮尚未加载，未启动计时。');
};

const openSearch = async () => {
  const ov=document.getElementById('koto-search-overlay');
  if(ov){ov.hidden=false;document.getElementById('koto-search-input')?.focus();}
};

const openCustomMePage = async target => {
  stopAllAudio(); unlockDocumentScroll();
  await waitBridgeReady();
  const mount=document.getElementById('koto-legacy-mount'); if(!mount) return;
  let page=document.getElementById('koto-custom-me');
  if(!page){page=document.createElement('section');page.id='koto-custom-me';page.className='page koto-custom-page';mount.appendChild(page);}
  mount.querySelectorAll(':scope > .page').forEach(n=>n.classList.toggle('hide',n!==page));
  page.classList.remove('hide');
  if(target==='me-bookmark'){
    page.innerHTML='<img class="koto-legacy-hero" src="./images/covers/kana-classroom.svg" alt=""><h2 class="koto-custom-title">しおり</h2><p class="koto-eyebrow">保存した短文と課程。</p><div class="koto-empty-card"><p>还没有收藏。</p><p class="koto-row-sub">读短文、学课程时收藏的内容会收在这里，像书里夹的书签。</p></div>';
  }else{
    // 直接读存档: 旧 #industryProgressSummary 只在进旧 progress 页时才渲染,
    // 从マイページ直达这里读到的是占位文字, 做过题也显示尚无记录 (Quinn 2026-12-28).
    let st={};try{st=JSON.parse(localStorage.getItem('jpStudyApp_v1')||'{}');}catch(_){}
    const escHtml=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
    const modules=[
      ['食品卫生与质量专业考核','industryKnowledgeSessions'],
      ['卫生管理与食品安全情景考试','industrySafetySessions'],
      ['食品工厂基础小测','industryQuizSessions'],
      ['日语词汇×食品安全配对','industryLanguageSessions'],
      ['食品工厂现场角色扮演','industryRoleplaySessions'],
      ['食品工厂现场综合测验','industryExamSessions'],
      ['食品工厂主管指令听力','industryListeningSessions']
    ];
    let attempts=0;
    const rows=modules.map(([label,key])=>{
      const list=Array.isArray(st[key])?st[key].filter(x=>x&&typeof x==='object'):[];
      attempts+=list.length;
      const latest=[...list].sort((a,b)=>(Date.parse(a.completedAt||a.date||'')||0)-(Date.parse(b.completedAt||b.date||'')||0)).pop();
      const value=latest?latest.score+'/'+latest.total+'（'+(latest.percent??(latest.total?Math.round(latest.score/latest.total*100):0))+'%）':'尚未练习';
      return '<div class="koto-record-row"><span>'+escHtml(label)+'</span><b>'+escHtml(value)+'</b></div>';
    }).join('');
    const foot=attempts?'专项练习累计 '+attempts+' 次。成绩保存在当前浏览器。':'完成現場会話、語彙、試験対策后，最近成绩会汇总在这里。';
    page.innerHTML='<img class="koto-legacy-hero" src="./images/covers/cover-food.svg" alt=""><h2 class="koto-custom-title">食品製造業の記録</h2><p class="koto-eyebrow">現場会話・語彙・試験の成績。</p><div class="koto-record-list">'+(attempts?rows:'<div class="koto-record-row"><span>尚无专项练习记录。</span></div>'+rows)+'</div><p class="koto-row-sub">'+foot+'</p>';
  }
  const back=document.getElementById('koto-legacy-back'); if(back)back.dataset.returnView='me';
  v2Api?.showView('legacy'); window.scrollTo({top:0,behavior:'instant'});
};


const enhanceMeInner=(pageId)=>{
  const page=document.getElementById(pageId); if(!page)return;
  page.querySelectorAll('*').forEach(n=>{
    if(n.children.length===0&&n.textContent){
      n.textContent=n.textContent.replace(/错题复习|錯題復習|错题復習/g,'錯題復習').replace(/复习/g,'復習').replace(/复/g,'復');
    }
  });
  page.classList.add('koto-me-inner');
  if(pageId==='progress'){
    // 学習記録去重复: 词汇概览/今日时间/食品记录/数据管理与マイページ目录重复,只留课程练习记录+復習重点+錯題復習.
    // 重复卡只隐藏不删 DOM: myKnown/myWrong/industryProgressSummary/progressTimer 仍被我的页与计时读取.
    page.classList.add('koto-records-dedup');
    const title=page.querySelector('.profile-title'); if(title)title.textContent='学習記録';
    const sub=page.querySelector('.profile-subtitle'); if(sub)sub.textContent='課程と練習の記録';
    page.querySelectorAll('.profile-group-title').forEach(n=>n.classList.add('koto-records-hide'));
    // 錯題整合(2026-12-18 Quinn): 錯題復習并入学習記録作第三张卡,マイページ目录删錯題行.
    const mistakesCard=[...page.querySelectorAll('.card')].find(c=>!c.dataset.action&&/錯題復習|错题复习/.test(c.querySelector('b')?.textContent||''));
    if(mistakesCard){
      mistakesCard.dataset.action='mistakes';
      const t=mistakesCard.querySelector('b'); if(t)t.textContent='錯題復習';
      const sub=mistakesCard.querySelector('.sub'); if(sub)sub.textContent='間違えた問題をもう一度。标记已复习后会保留记录，并从待复习数量中扣除。';
      mistakesCard.querySelector('button')?.remove();
      const area=document.getElementById('wrongReviewArea');
      if(area&&area.parentElement!==mistakesCard)mistakesCard.appendChild(area);
      try{ window.renderWrongReview?.(); }catch(_){}
    }
    // しおり整合(2026-12-18 Quinn): 并入学習記録作第四张卡,マイページ目录删しおり行.
    // 暂无收藏数据接口,保持空状态不编造.
    if(!page.querySelector('.card[data-action="bookmark"]')){
      const bm=document.createElement('div');
      bm.className='card'; bm.dataset.action='bookmark';
      bm.innerHTML='<b>しおり</b><p class="sub">保存した短文と課程。</p><p class="sub">还没有收藏。读短文、学课程时收藏的内容会收在这里，像书里夹的书签。</p>';
      (mistakesCard?.parentElement||page.querySelector('.profile-group')||page).appendChild(bm);
    }
    // 復習重点不再跳旧错题页,改为滚到本页錯題卡.
    const focusCard=page.querySelector('.card[data-action="review"]');
    if(focusCard&&mistakesCard&&!focusCard.dataset.kotoMistakesBound){
      focusCard.dataset.kotoMistakesBound='1';
      focusCard.removeAttribute('onclick'); focusCard.removeAttribute('onkeydown');
      focusCard.querySelector('button')?.removeAttribute('onclick');
      focusCard.addEventListener('click',()=>mistakesCard.scrollIntoView({behavior:'instant',block:'start'}));
    }
    page.querySelectorAll('.card').forEach(card=>{
      const keep=['review','course-records','mistakes','bookmark'].includes(card.dataset.action);
      card.classList.toggle('koto-records-keep',keep);
      card.classList.toggle('koto-records-hide',!keep);
    });
    page.querySelectorAll('.profile-group').forEach(g=>{
      if(!g.querySelector('.koto-records-keep'))g.classList.add('koto-records-hide');
    });
  }
};

const enhanceKana = () => {
  const page=document.getElementById('kana'); if(!page) return;
  const cards=[...page.querySelectorAll('.kana-card')]; if(!cards.length) return;
  const names=['清音','濁音','半濁音','拗音'];
  let tabs=page.querySelector(':scope .koto-kana-tabs');
  // legacy render() rebuilds cards on every open; reapply tab state to fresh cards
  const activeIdx=Math.max(0,[...(tabs?.querySelectorAll('button')||[])].findIndex(b=>b.classList.contains('is-active')));
  cards.forEach((card,i)=>{card.dataset.kanaGroup=names[i]||'';card.hidden=i!==activeIdx;const h=card.querySelector('h3');if(h)h.hidden=true;});
  const sokuonNote=page.querySelector('.kana-sokuon-note'); if(sokuonNote)sokuonNote.hidden=activeIdx!==0;
  if(tabs) return;
  page.dataset.kotoEnhanced='1';
  tabs=document.createElement('div'); tabs.className='koto-kana-tabs';
  names.forEach((name,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=name;b.className=i===0?'is-active':'';
    b.addEventListener('click',e=>{
      e.preventDefault();
      // keep the tab bar at the same viewport position: group heights differ
      // (半濁音 is one row), and iOS clamps scrollY when content shrinks,
      // which reads as the whole window jumping.
      const topBefore=tabs.getBoundingClientRect().top;
      tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b));
      [...page.querySelectorAll('.kana-card')].forEach((c,j)=>c.hidden=j!==i);
      const note=page.querySelector('.kana-sokuon-note'); if(note)note.hidden=i!==0;
      const delta=tabs.getBoundingClientRect().top-topBefore;
      if(delta) window.scrollBy({top:delta,behavior:'instant'});
      if(document.activeElement===b) b.blur();
    });
    tabs.append(b);
  });
  const area=document.getElementById('kanaArea'); area?.before(tabs);
};

const enhanceFood = () => {
  const page=document.getElementById('industry'); if(!page||page.dataset.kotoEnhanced) return;
  page.dataset.kotoEnhanced='1';
  page.classList.add('koto-food-v2');
  // 食品製造業内页照效果图 (Quinn 2026-12-19 拍板): 主入口一行不动,
  // 只改点进去的内页。总览=主图+真实进度+三标签+场景卡片;
  // 详情=横幅图+气泡对话+乐高拆解+重点词汇图。数据仍走旧
  // INDUSTRY_SCENES 渲染结果 (点场景卡触发旧场景标签后解析 DOM),
  // 角色扮演/指令/語彙/試験原功能保留。
  const SCENES=[
    {id:'arrival',title:'入厂与早会',core:'おはようございます',img:'food-arrival',cap:'朝の工場・入厂与早会'},
    {id:'hygiene',title:'卫生检查',core:'手を洗ってください',img:'food-hygiene',cap:'衛生チェック・卫生检查'},
    {id:'receiving',title:'原料接收与检品',core:'数量を確認してください',img:'food-receiving',cap:'受入れ・原料接收'},
    {id:'processing',title:'清洗与加工',core:'決められた大きさに切ってください',img:'food-processing',cap:'洗浄と加工・清洗与加工'},
    {id:'packaging',title:'包装与标签',core:'ラベルの日付も確認しますか',img:'food-packaging',cap:'包装ライン・包装与标签'},
    {id:'incident',title:'发现异常并报告',core:'異物が入っているようです',img:'food-incident',cap:'異常報告・发现异常'},
    {id:'machine',title:'设备异常',core:'機械からいつもと違う音がします',img:'food-machine',cap:'機械の異常・设备异常'}
  ];
  const LEGO={
    'おはようございます。今日もよろしくお願いします。':[['おはようございます。','predicate','谓语'],['今日','time','时间'],['も','particle','助词'],['よろしくお願いします。','predicate','谓语']],
    'おはようございます。よろしくお願いします。':[['おはようございます。','predicate','谓语'],['よろしくお願いします。','predicate','谓语']],
    '今日は包装ラインを担当してください。':[['今日','time','时间'],['は','particle','话题助词'],['包装ライン','object','对象'],['を','particle','助词'],['担当してください。','predicate','谓语']],
    'はい、わかりました。':[['はい、','other','应答'],['わかりました。','predicate','谓语']],
    '作業場に入る前に、手を洗ってください。':[['作業場','place','地点'],['に','particle','助词'],['入る前','time','时间'],['に、','particle','助词'],['手','object','对象'],['を','particle','助词'],['洗ってください。','predicate','谓语']],
    'はい。手洗いの後、消毒しますか。':[['はい。','other','应答'],['手洗い','object','名词'],['の','particle','助词'],['後、','time','时间'],['消毒しますか。','predicate','谓语']],
    'はい。手指を消毒して、手袋を着用してください。':[['はい。','other','应答'],['手指','object','对象'],['を','particle','助词'],['消毒して、','predicate','动作'],['手袋','object','对象'],['を','particle','助词'],['着用してください。','predicate','谓语']],
    'わかりました。':[['わかりました。','predicate','谓语']],
    '届いた原材料の数量を確認してください。':[['届いた原材料','object','对象'],['の','particle','助词'],['数量','object','对象'],['を','particle','助词'],['確認してください。','predicate','谓语']],
    'はい。伝票に記載された数量と一致しています。':[['はい。','other','应答'],['伝票','place','地点'],['に','particle','助词'],['記載された数量','object','对象'],['と','particle','助词'],['一致しています。','predicate','谓语']],
    '袋に破れや汚れがないか、検品してください。':[['袋','place','地点'],['に','particle','助词'],['破れや汚れ','subject','主语'],['が','particle','助词'],['ないか、','predicate','状态'],['検品してください。','predicate','谓语']],
    '袋が一つ破れています。報告します。':[['袋','subject','主语'],['が','particle','助词'],['一つ','adverb','数量'],['破れています。','predicate','谓语'],['報告します。','predicate','谓语']],
    '野菜を洗浄してから、決められた大きさに切ってください。':[['野菜','object','对象'],['を','particle','助词'],['洗浄してから、','predicate','动作'],['決められた大きさ','object','对象'],['に','particle','助词'],['切ってください。','predicate','谓语']],
    'わかりました。洗浄が終わったら確認をお願いします。':[['わかりました。','predicate','谓语'],['洗浄','subject','主语'],['が','particle','助词'],['終わったら','time','时间'],['確認','object','对象'],['を','particle','助词'],['お願いします。','predicate','谓语']],
    'はい。作業手順書を見ながら進めてください。':[['はい。','other','应答'],['作業手順書','object','对象'],['を','particle','助词'],['見ながら','adverb','方式'],['進めてください。','predicate','谓语']],
    'はい、手順を確認します。':[['はい、','other','应答'],['手順','object','对象'],['を','particle','助词'],['確認します。','predicate','谓语']],
    '商品を決められた量ずつ袋に入れてください。':[['商品','object','对象'],['を','particle','助词'],['決められた量ずつ','adverb','数量'],['袋','place','地点'],['に','particle','助词'],['入れてください。','predicate','谓语']],
    'はい。ラベルの日付も確認しますか。':[['はい。','other','应答'],['ラベル','object','名词'],['の','particle','助词'],['日付','object','对象'],['も','particle','助词'],['確認しますか。','predicate','谓语']],
    'はい。賞味期限と表示に間違いがないか確認してください。':[['はい。','other','应答'],['賞味期限と表示','object','对象'],['に','particle','助词'],['間違い','subject','主语'],['が','particle','助词'],['ないか','predicate','状态'],['確認してください。','predicate','谓语']],
    '確認しました。問題ありません。':[['確認しました。','predicate','谓语'],['問題ありません。','predicate','谓语']],
    'すみません。この商品に異物が入っているようです。':[['すみません。','other','招呼'],['この商品','place','地点'],['に','particle','助词'],['異物','subject','主语'],['が','particle','助词'],['入っているようです。','predicate','谓语']],
    'わかりました。作業を止めて、すぐに知らせてください。':[['わかりました。','predicate','谓语'],['作業','object','对象'],['を','particle','助词'],['止めて、','predicate','动作'],['すぐに','adverb','副词'],['知らせてください。','predicate','谓语']],
    'はい。該当する商品を分けておきます。':[['はい。','other','应答'],['該当する商品','object','对象'],['を','particle','助词'],['分けておきます。','predicate','谓语']],
    '自分で判断せず、指示を待ってください。':[['自分で','adverb','方式'],['判断せず、','predicate','动作'],['指示','object','对象'],['を','particle','助词'],['待ってください。','predicate','谓语']],
    '機械からいつもと違う音がします。':[['機械','place','起点'],['から','particle','助词'],['いつもと違う音','subject','主语'],['が','particle','助词'],['します。','predicate','谓语']],
    '知らせてくれてありがとう。機械に触らず、ここで待ってください。':[['知らせてくれてありがとう。','predicate','谓语'],['機械','object','对象'],['に','particle','助词'],['触らず、','predicate','动作'],['ここ','place','地点'],['で','particle','助词'],['待ってください。','predicate','谓语']],
    'はい。機械には触らず、ここで待ちます。':[['はい。','other','应答'],['機械','object','对象'],['には','particle','助词'],['触らず、','predicate','动作'],['ここ','place','地点'],['で','particle','助词'],['待ちます。','predicate','谓语']],
    '担当者が確認します。指示があるまで操作しないでください。':[['担当者','subject','主语'],['が','particle','助词'],['確認します。','predicate','谓语'],['指示','subject','主语'],['が','particle','助词'],['あるまで','time','时间'],['操作しないでください。','predicate','谓语']]
  };
  const WORD_IMG={'担当する':'sagyou-v168.svg','包装ライン':'berutokonbea-v188.svg','よろしくお願いします':'anata-v002.svg','作業場':'sagyou-v168.svg','消毒する':'shoudoku-v184.svg','着用する':'sagyougi-v185.svg','手袋':'tebukuro-v186.svg','原材料':'genzairyou-v166.svg','数量':'keiryou-v176.svg','伝票':'kiroku-v193.svg','破れる':'furyouhin-v191.svg','検品':'kenpin-v170.svg','洗浄する':'senjou-v171.svg','決められた':'tejun-v194.svg','大きさ':'keiryou-v176.svg','作業手順書':'tejun-v194.svg','決められた量':'keiryou-v176.svg','袋':'housou-v165.svg','ラベル':'housou-v165.svg','賞味期限':'shoumikigen-v180.svg','表示':'kiroku-v193.svg','異物':'ibutsukonnyuu-v179.svg','作業を止める':'sagyou-v168.svg','該当する':'kensa-v207.svg','分ける':'furyouhin-v191.svg','指示':'houkoku-v210.svg','機械':'kikai-v189.svg','いつもと違う':'ijou-v209.svg','触る':'tebukuro-v186.svg','担当者':'sagyougi-v185.svg','操作する':'kikai-v189.svg'};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const visited=()=>{try{return new Set(JSON.parse(localStorage.getItem('koto-food-scenes-v1')||'[]'));}catch(_){return new Set();}};
  const markVisited=id=>{try{const s=visited();s.add(id);localStorage.setItem('koto-food-scenes-v1',JSON.stringify([...s]));}catch(_){}};
  const progressData=()=>{
    let st={};try{st=JSON.parse(localStorage.getItem('jpStudyApp_v1')||'{}');}catch(_){}
    const known=new Set(Array.isArray(st.known)?st.known:[]);
    const wordDone=[...known].filter(id=>/^v(1[6-9]\d|20\d|210)$/.test(id)).length;
    const examKeys=['industryKnowledgeSessions','industrySafetySessions','industryQuizSessions','industryLanguageSessions','industryExamSessions','industryListeningSessions'];
    const examDone=examKeys.filter(k=>Array.isArray(st[k])&&st[k].length).length;
    const talkDone=visited().size;
    const pct=Math.round((talkDone/SCENES.length+wordDone/50+examDone/6)/3*100);
    return {talkDone,wordDone,examDone,pct};
  };
  const head=document.createElement('div'); head.className='koto-food-head';
  const hero=page.querySelector(':scope > .koto-legacy-hero');
  const heroWrap=document.createElement('div'); heroWrap.className='koto-food-hero';
  const heroImg=document.createElement('img');
  heroImg.src='./images/covers/food-line.svg'; heroImg.alt='食品工場の包装ライン'; heroImg.loading='eager'; heroImg.decoding='async';
  heroWrap.innerHTML='<span class="koto-food-hero-badge"><i></i>特定技能1号</span>';
  heroWrap.prepend(heroImg);
  if(hero) hero.replaceWith(heroWrap); else page.prepend(heroWrap);
  head.innerHTML='<h2 class="koto-custom-title">食品製造業</h2><p class="koto-food-sub">工場で働くための、現場で使える日本語。</p><span class="koto-food-rule"></span>';
  heroWrap.after(head);
  const progress=document.createElement('section'); progress.className='koto-food-progress';
  const renderProgress=()=>{
    const p=progressData();
    progress.innerHTML='<div class="koto-food-progress-top"><span class="koto-food-progress-icon" aria-hidden="true">▤</span><h3>今週の進み具合</h3><strong>'+p.pct+'<small>%</small></strong></div>'
      +'<div class="koto-food-progress-bar"><i style="width:'+p.pct+'%"></i></div>'
      +'<div class="koto-food-progress-grid">'
      +'<div><span class="koto-food-stat-icon is-talk" aria-hidden="true">◉</span><p>会話<b>'+p.talkDone+'<small>/'+SCENES.length+'</small></b></p></div>'
      +'<div><span class="koto-food-stat-icon is-words" aria-hidden="true">▤</span><p>語彙<b>'+p.wordDone+'<small>/50</small></b></p></div>'
      +'<div><span class="koto-food-stat-icon is-exam" aria-hidden="true">✓</span><p>試験<b>'+p.examDone+'<small>/6</small></b></p></div>'
      +'</div>';
  };
  renderProgress(); head.after(progress);
  const tabs=document.createElement('div'); tabs.className='koto-food-tabs';
  const panels={}; const labels=[['talk','現場会話'],['words','語彙'],['exam','試験対策']];
  labels.forEach(([key,label],i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.className=i===0?'is-active':'';
    b.addEventListener('click',()=>{tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b));Object.entries(panels).forEach(([k,pn])=>pn.hidden=k!==key);stopAllAudio();releaseMicrophone();renderProgress();});
    tabs.append(b);
    const pn=document.createElement('section');pn.className='koto-food-panel';pn.hidden=i!==0;panels[key]=pn;
  });
  progress.after(tabs); tabs.after(panels.talk,panels.words,panels.exam);
  [...page.children].forEach(node=>{
    if(node===heroWrap||node===head||node===progress||node===tabs||Object.values(panels).includes(node))return;
    const txt=node.textContent||'';
    if(node.classList?.contains('section')||node.tagName==='H2'){node.remove();return;}
    let key='talk';
    if(node.classList?.contains('industry-hero-card')||node.classList?.contains('industry-roleplay-card'))key='talk';
    else if(/分主题词汇|配对训练|生产流程/.test(txt))key='words';
    else if(/工厂常用指令/.test(txt))key='talk';
    else if(/听力|考核|考试|测验|小测|情景考试|综合/.test(txt))key='exam';
    panels[key].append(node);
  });
  // ---- 现场会話总览: 今日の現場场景卡片 ----
  const talkPanel=panels.talk;
  const sceneCard=[...talkPanel.children].find(n=>n.querySelector?.('#industrySceneTabs'));
  const heroCard=talkPanel.querySelector('.industry-hero-card'); if(heroCard)heroCard.hidden=true;
  const roleplayCard=talkPanel.querySelector('.industry-roleplay-card');
  const overview=document.createElement('div'); overview.className='koto-food-overview';
  overview.innerHTML='<div class="koto-food-section-head"><h3><i></i>今日の現場</h3><span>すべて見る ›</span></div><div class="koto-food-scene-grid"></div>';
  talkPanel.prepend(overview);
  const grid=overview.querySelector('.koto-food-scene-grid');
  const detail=document.createElement('div'); detail.className='koto-food-detail'; detail.hidden=true;
  overview.after(detail);
  if(sceneCard)sceneCard.hidden=true;
  const renderSceneCards=()=>{
    const done=visited(); const next=SCENES.find(s=>!done.has(s.id))?.id;
    grid.innerHTML='';
    SCENES.forEach((s,i)=>{
      const card=document.createElement('button'); card.type='button'; card.className='koto-food-scene-card';
      const state=done.has(s.id)?'done':(s.id===next?'next':'todo');
      card.innerHTML='<span class="koto-food-scene-img"><img src="./images/thumbs/'+s.img+'.svg" alt="" loading="lazy" decoding="async"><span class="koto-food-scene-state is-'+state+'" aria-hidden="true">'+(state==='done'?'✓':state==='next'?'▶':'')+'</span></span>'
        +'<span class="koto-food-scene-title">'+esc(s.title)+'</span><span class="koto-food-scene-core" lang="ja">'+esc(s.core)+'</span>';
      card.addEventListener('click',()=>openScene(i));
      grid.append(card);
    });
  };
  const legoHtml=jp=>{
    const blocks=LEGO[jp]||[[jp,'predicate','谓语']];
    const total=blocks.reduce((n,b)=>n+b[0].length,0);
    const fs=total<=14?17:total<=20?15:total<=27?13:11.5;
    return '<div class="koto-food-lego-blocks" style="--lego-font:'+fs+'px">'
      +blocks.map(([text,type,label])=>'<span class="koto-food-lego-item" style="flex-grow:'+(text.length+1.2)+'"><b class="koto-food-lego-chip is-'+type+'">'+esc(text)+'</b><small>'+esc(label)+'</small></span>').join('')
      +'</div>';
  };
  const openScene=index=>{
    const meta=SCENES[index]; if(!meta)return;
    const tabButtons=[...page.querySelectorAll('#industrySceneTabs button')];
    if(tabButtons[index])tabButtons[index].click();
    const host=document.getElementById('industrySceneContent'); if(!host)return;
    const lines=[...host.querySelectorAll(':scope > .lesson')].map(card=>{
      const ps=card.querySelectorAll('p');
      return {who:card.querySelector('b')?.textContent?.trim()||'',jp:ps[0]?.textContent?.trim()||'',zh:ps[1]?.textContent?.trim()||''};
    }).filter(l=>l.jp);
    const vocabCard=[...host.querySelectorAll(':scope > .card')].pop();
    const vocab=vocabCard?[...vocabCard.querySelectorAll(':scope > div > div')].map(item=>({
      jp:item.querySelector('b')?.textContent?.trim()||'',
      kana:item.querySelector('.kana')?.textContent?.trim()||'',
      zh:item.querySelector('.meaning')?.textContent?.trim()||''
    })).filter(w=>w.jp):[];
    const note=host.querySelector(':scope > .notice')?.textContent?.trim()||'';
    markVisited(meta.id);
    overview.hidden=true; if(roleplayCard)roleplayCard.hidden=true;
    [...talkPanel.children].forEach(n=>{if(n!==overview&&n!==detail&&n!==sceneCard&&n!==heroCard)n.hidden=true;});
    detail.hidden=false;
    detail.innerHTML='<div class="koto-food-detail-top"><button type="button" class="koto-food-back">‹ 戻る</button><h3>'+esc(meta.title)+'</h3><span class="koto-food-count">'+(index+1)+' / '+SCENES.length+'<i></i></span></div>'
      +'<img class="koto-food-detail-banner" src="./images/covers/'+meta.img+'.svg" alt="" decoding="async">'
      +'<p class="koto-food-detail-cap">'+esc(meta.cap)+'</p><span class="koto-food-rule is-center"></span>'
      +'<div class="koto-food-bubbles"></div>'
      +'<section class="koto-food-lego-card"><h4><span aria-hidden="true">▦</span> 文の組み立て・乐高拆解</h4><div class="koto-food-lego-host"></div><p class="koto-food-shadow-status" aria-live="polite"></p></section>'
      +(vocab.length?'<section class="koto-food-vocab"><h4><span aria-hidden="true">◐</span> 本場の重点</h4><div class="koto-food-vocab-grid">'
        +vocab.map(w=>'<button type="button" class="koto-food-vocab-card" data-word="'+esc(w.kana||w.jp)+'"><img src="./images/words/'+(WORD_IMG[w.jp]||'sagyou-v168.svg')+'" alt="" loading="lazy" decoding="async"><b lang="ja">'+esc(w.jp)+'</b><small>'+esc(w.zh)+'</small></button>').join('')
        +'</div></section>':'')
      +'<div class="koto-food-detail-actions"><button type="button" class="koto-food-replay">↻ もう一度聞く</button><button type="button" class="koto-food-roleplay-start">角色扮演を始める ›</button></div>'
      +(note?'<p class="koto-food-note">'+esc(note)+'</p>':'');
    const bubbles=detail.querySelector('.koto-food-bubbles');
    const legoHost=detail.querySelector('.koto-food-lego-host');
    const status=detail.querySelector('.koto-food-shadow-status');
    const selectLine=i=>{
      bubbles.querySelectorAll('.koto-food-bubble').forEach((b,j)=>b.classList.toggle('is-selected',j===i));
      legoHost.innerHTML=legoHtml(lines[i].jp);
      status.textContent='';
    };
    lines.forEach((line,i)=>{
      const mine=line.who==='あなた';
      const bubble=document.createElement('article');
      bubble.className='koto-food-bubble'+(mine?' is-mine':'');
      bubble.innerHTML='<span class="koto-food-avatar" aria-hidden="true">'+esc(mine?'あ':(line.who[0]||'リ'))+'</span>'
        +'<div class="koto-food-bubble-main"><span class="koto-food-who">'+esc(line.who)+'</span>'
        +'<p class="koto-food-jp" lang="ja">'+esc(line.jp)+'</p><p class="koto-food-zh">'+esc(line.zh)+'</p></div>'
        +'<span class="koto-food-bubble-actions"><button type="button" class="koto-food-play" aria-label="播放这句话">▶</button>'
        +(mine?'<button type="button" class="koto-food-mic" aria-label="跟读这句话"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>':'')
        +'</span>';
      bubble.addEventListener('click',e=>{if(!e.target.closest('button'))selectLine(i);});
      bubble.querySelector('.koto-food-play').addEventListener('click',()=>{selectLine(i);playText(line.jp);});
      bubble.querySelector('.koto-food-mic')?.addEventListener('click',e=>{selectLine(i);shadowText(line.jp,e.currentTarget,status);});
      bubbles.append(bubble);
    });
    selectLine(Math.min(2,lines.length-1));
    detail.querySelectorAll('.koto-food-vocab-card').forEach(card=>card.addEventListener('click',()=>playText(card.dataset.word)));
    detail.querySelector('.koto-food-back').addEventListener('click',()=>{
      stopAllAudio(); releaseMicrophone();
      detail.hidden=true; overview.hidden=false;
      [...talkPanel.children].forEach(n=>{if(n!==detail&&n!==sceneCard&&n!==heroCard)n.hidden=false;});
      renderSceneCards(); renderProgress();
      window.scrollTo({top:0,behavior:'instant'});
    });
    detail.querySelector('.koto-food-replay').addEventListener('click',()=>{
      const texts=lines.map(l=>l.jp);
      if(window.KotonohaAudio?.playSequence)window.KotonohaAudio.playSequence(texts);
      else if(texts[0])playText(texts[0]);
    });
    detail.querySelector('.koto-food-roleplay-start').addEventListener('click',()=>{
      detail.querySelector('.koto-food-back').click();
      const start=document.querySelector('#industryRoleplay button');
      if(start)start.click();
      roleplayCard?.scrollIntoView({behavior:'instant',block:'start'});
    });
    renderProgress();
    window.scrollTo({top:0,behavior:'instant'});
  };
  renderSceneCards();
  // ---- 語彙: 词行补一词一图 (manifest 映射, 重渲染后自动补) ----
  let wordManifest=null;
  const decorateWords=()=>{
    if(!wordManifest)return;
    const words=Array.isArray(window.KOTONOHA_WORDS)?window.KOTONOHA_WORDS:[];
    page.querySelectorAll('#industryWordList .word').forEach(row=>{
      if(row.querySelector('.koto-food-word-img'))return;
      const jp=row.querySelector('.jp')?.textContent?.trim();
      const word=words.find(w=>w.jp===jp&&w.pos==='行业词汇');
      const file=word&&wordManifest[word.id];
      if(!file)return;
      const img=document.createElement('img');
      img.className='koto-food-word-img'; img.src='./images/words/'+file; img.alt=''; img.loading='lazy'; img.decoding='async';
      row.prepend(img);
    });
  };
  fetch('./images/words/manifest.json',{cache:'force-cache'}).then(r=>r.ok?r.json():null).then(m=>{wordManifest=m;decorateWords();}).catch(()=>{});
  const wordList=document.getElementById('industryWordList');
  if(wordList)new MutationObserver(decorateWords).observe(wordList,{childList:true});
  page.querySelectorAll('.industry-chip-row button[onclick*="renderIndustryWords"]').forEach(b=>{
    b.addEventListener('click',()=>{b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b));});
  });
  // ---- 試験対策: 顶部温度确认横幅图 ----
  const examBanner=document.createElement('div'); examBanner.className='koto-food-exam-banner';
  examBanner.innerHTML='<img src="./images/covers/food-temperature.svg" alt="" loading="lazy" decoding="async"><span>温度を確認します</span>';
  panels.exam.prepend(examBanner);
};

const enhanceDemonstrative = () => {
  const page=document.getElementById('dw-workbench'); if(!page||page.dataset.kotoScene) return;
  page.dataset.kotoScene='1';
  page.classList.add('koto-dem-page');
  const oldTitle=page.querySelector('h2'); if(oldTitle)oldTitle.remove();
  page.querySelector(':scope > .sub')?.remove();
  page.querySelector('.dw-back')?.remove();
  const head=document.createElement('div'); head.className='koto-dem-head';
  head.innerHTML='<p class="koto-dem-badge"><span>N5</span> 指示词 · こそあど</p><h2 class="koto-custom-title">指示词拆解工作台</h2>';
  page.prepend(head);
  const tabs=document.createElement('div'); tabs.className='koto-dem-tabs';
  tabs.innerHTML='<button type="button" data-dem-tab="obj" class="is-active">指示代词</button><button type="button" data-dem-tab="kono">この系列</button><button type="button" data-dem-tab="place">地点指示词</button>';
  head.after(tabs);
  const scene=document.createElement('div'); scene.className='koto-dem-scene';
  const pin=(cls,word,jp,cn)=>'<button type="button" class="koto-dem-pin '+cls+'" data-dem-word="'+word+'"><span class="koto-dem-pin-dot"><b>'+word+'</b></span><span class="koto-dem-pin-card"><strong>'+jp+'</strong><small>'+cn+'</small></span></button>';
  scene.innerHTML='<img src="./images/tools/tool-demonstrative.svg" alt="商店街">';
  tabs.after(scene);
  const bar=document.createElement('div'); bar.className='koto-dem-bar';
  scene.after(bar);
  const note=document.createElement('div'); note.className='koto-dem-note';
  bar.after(note);
  const build=document.createElement('div'); build.className='koto-dem-build'; build.id='koto-dem-build';
  note.after(build);
  const quiz=document.createElement('div'); quiz.className='koto-dem-quiz';
  build.after(quiz);
  // こ(我这里)・そ(你那里)・あ(远处)・ど(问哪个/哪里) 四兄弟齐全
  const MODES={
    obj:{legacy:0,note:'<span class="koto-dem-note-label">大白话</span><span class="koto-dem-note-grid"><span>こ＝我这边</span><span>そ＝你那边</span><span>あ＝离咱俩都远</span><span>ど＝提问</span></span>',
      words:[['これ','我这里','near','これ・近く（話し手）','这个（我这里）'],['それ','你那里','mid','それ・相手の近く','那个（你那里）'],['あれ','远处','far','あれ・遠く','那个（远处）'],['どれ','哪一个','ask','どれ・どれですか','哪一个？（提问）']]},
    kono:{legacy:0,note:'大白话：この・その・あの・どの后面必须牵名词，不能单独站',
      words:[['この','这个＋名词','near','この・近く（話し手）','这个～（我这里）'],['その','那个＋名词','mid','その・相手の近く','那个～（你那里）'],['あの','远处＋名词','far','あの・遠く','那个～（远处）'],['どの','哪个＋名词','ask','どの＋名詞','哪个～？后面牵名词']]},
    place:{legacy:1,note:'<span class="koto-dem-note-label">大白话</span><span class="koto-dem-note-grid"><span>ここ＝我这里</span><span>そこ＝你那边</span><span>あそこ＝远处</span><span>どこ＝提问</span></span>',
      words:[['ここ','我这里','near','ここ・近く（話し手）','这里（我这里）'],['そこ','你那里','mid','そこ・相手の近く','那里（你那里）'],['あそこ','远处','far','あそこ・遠く','那里（远处）'],['どこ','哪里','ask','どこ・どこですか','哪里？（提问）']]}
  };
  // 小测验: 看图选位置, 目标位置轮换(近/对方/远/提问), 场景图与题目对应
  const QUIZ_SCENES={
    obj:{img:'./images/tools/dem-quiz-apple.svg',zones:['我手里','店员手里','远处货架'],opts:[['これ','近'],['それ','对方'],['あれ','远处'],['どれ','哪一个']],
      qs:[['我手里的苹果，用哪个？','これ','苹果在我这边，こ系列「これ」。'],['店员手里的苹果，用哪个？','それ','苹果在对方那边，そ系列「それ」。'],['远处货架上的苹果，用哪个？','あれ','苹果离咱俩都远，あ系列「あれ」。'],['几个苹果里问「哪一个是你的？」，用哪个？','どれ','这是提问，ど系列「どれ」。']]},
    kono:{img:'./images/tools/dem-quiz-mikan.svg',zones:['我手里','店员手里','远处货架'],opts:[['このみかん','近'],['そのみかん','对方'],['あのみかん','远处'],['どのみかん','哪一个']],
      qs:[['我手里的橘子，说「___はあまいです」填哪个？','このみかん','橘子在我这边，后面牵名词みかん，用「このみかん」。'],['店员手里的橘子，说「___はあまいですか」填哪个？','そのみかん','橘子在对方那边，后面牵名词，用「そのみかん」。'],['远处货架的橘子，说「___はあまいです」填哪个？','あのみかん','橘子离咱俩都远，后面牵名词，用「あのみかん」。'],['几个橘子里问「哪个甜？」，说「___があまいですか」填哪个？','どのみかん','提问又牵名词，用「どのみかん」。']]},
    place:{img:'./images/tools/dem-quiz-street.svg',zones:['我这里','对方那边','远处'],opts:[['ここ','我这里'],['そこ','对方那边'],['あそこ','远处'],['どこ','哪里']],
      qs:[['我站的这里是商店街，说「___は商店街です」填哪个？','ここ','地点在我这边，こ系列「ここ」。'],['对方站的那边是商店街，说「___は商店街です」填哪个？','そこ','地点在对方那边，そ系列「そこ」。'],['远处那头是商店街，说「___は商店街です」填哪个？','あそこ','地点离咱俩都远，あ系列「あそこ」。'],['不知道商店街在哪，问「商店街は___ですか」填哪个？','どこ','问地点是提问，ど系列「どこ」。']]}
  };
  const quizIndex=(()=>{try{const v=JSON.parse(localStorage.getItem('kotonoha.demQuiz.v1')||'{}');return{obj:v.obj||1,kono:v.kono||1,place:v.place||1};}catch(_){return{obj:1,kono:1,place:1};}})();
  const saveQuizIndex=()=>{try{localStorage.setItem('kotonoha.demQuiz.v1',JSON.stringify(quizIndex));}catch(_){}};
  const SENTENCES={
    'これ':['これはりんごです。','这是苹果。',[['これ','指示词·这个','blk-dem'],['は','话题助词·是~','blk-ha'],['りんご','名词·苹果','blk-noun'],['です','谓语·是','blk-desu']]],
    'それ':['それはりんごです。','那是苹果（你那边的）。',[['それ','指示词·那个','blk-dem'],['は','话题助词·是~','blk-ha'],['りんご','名词·苹果','blk-noun'],['です','谓语·是','blk-desu']]],
    'あれ':['あれはりんごです。','那是苹果（远处的）。',[['あれ','指示词·那个','blk-dem'],['は','话题助词·是~','blk-ha'],['りんご','名词·苹果','blk-noun'],['です','谓语·是','blk-desu']]],
    'どれ':['どれがあなたのりんごですか。','哪一个是你的苹果？',[['どれ','疑问·哪一个','blk-dem'],['が','助词·主角','blk-ha'],['あなた','你','blk-noun'],['の','助词·的','blk-ha'],['りんご','名词·苹果','blk-noun'],['ですか','谓语·是吗','blk-desu']]],
    'この':['このりんごはあまいです。','这个苹果很甜。',[['この','连体词·这个~','blk-dem'],['りんご','名词·苹果','blk-noun'],['は','话题助词','blk-ha'],['あまいです','谓语·甜','blk-desu']]],
    'その':['そのりんごはあまいです。','那个苹果很甜（你那边的）。',[['その','连体词·那个~','blk-dem'],['りんご','名词·苹果','blk-noun'],['は','话题助词','blk-ha'],['あまいです','谓语·甜','blk-desu']]],
    'あの':['あのりんごはあまいです。','那个苹果很甜（远处的）。',[['あの','连体词·那个~','blk-dem'],['りんご','名词·苹果','blk-noun'],['は','话题助词','blk-ha'],['あまいです','谓语·甜','blk-desu']]],
    'どの':['どのりんごがあまいですか。','哪个苹果甜？',[['どの','疑问·哪个~','blk-dem'],['りんご','名词·苹果','blk-noun'],['が','助词·主角','blk-ha'],['あまいですか','谓语·甜吗','blk-desu']]],
    'ここ':['ここは商店街です。','这里是商店街。',[['ここ','地点·这里','blk-dem'],['は','话题助词·是~','blk-ha'],['商店街','名词·商店街','blk-noun'],['です','谓语·是','blk-desu']]],
    'そこ':['そこは商店街です。','那里是商店街（你那边的）。',[['そこ','地点·那里','blk-dem'],['は','话题助词·是~','blk-ha'],['商店街','名词·商店街','blk-noun'],['です','谓语·是','blk-desu']]],
    'あそこ':['あそこは商店街です。','那里是商店街（远处的）。',[['あそこ','地点·那里','blk-dem'],['は','话题助词·是~','blk-ha'],['商店街','名词·商店街','blk-noun'],['です','谓语·是','blk-desu']]],
    'どこ':['商店街はどこですか。','商店街在哪里？',[['商店街','名词·商店街','blk-noun'],['は','话题助词','blk-ha'],['どこ','疑问·哪里','blk-dem'],['ですか','谓语·是吗','blk-desu']]]
  };
  const renderBuild=word=>{
    const [jp,cn,blocks]=SENTENCES[word]||SENTENCES['これ'];
    // 长句(>4块或单块>=5字)不用乐高框: 整句词间留空格+颜色区分, 备注另起一行可换行。
    // 旧版等宽分列+大字nowrap, あまいですか六字塞不进一列照样溢出(Quinn真机), 故改行内排布。
    const isLong=blocks.length>4||blocks.some(([t])=>t.length>=5);
    const body=isLong
      ?'<div class="koto-dem-spaced">'+blocks.map(([t,label,cls])=>'<span class="koto-dem-word '+cls+'"><b>'+t+'</b></span>').join('')+'</div><p class="koto-dem-spaced-notes">'+blocks.map(([t,label,cls])=>'<span class="'+cls+'"><b>'+t+'</b> '+label+'</span>').join('')+'</p><p class="koto-dem-build-cn">'+cn+'</p>'
      :'<div class="koto-dem-blocks">'+blocks.map(([t,label,cls])=>'<span class="koto-dem-block '+cls+'"><i></i><b>'+t+'</b><small>'+label+'</small></span>').join('<em>→</em>')+'</div><p class="koto-dem-build-jp">'+jp+'</p><p class="koto-dem-build-cn">'+cn+'</p>';
    build.innerHTML='<div class="koto-dem-build-head"><p class="koto-dem-build-label">例句・看懂怎么用</p><button type="button" class="koto-dem-play" aria-label="播放例句">▶ 播放</button></div>'+body;
    build.querySelector('.koto-dem-play')?.addEventListener('click',()=>{try{window.KotonohaAudio?.playText(jp);}catch(_){}});
  };
  const pick=word=>{
    try{window.KotonohaAudio?.playText(word);}catch(_){}
    page.querySelectorAll('[data-dem-word]').forEach(x=>x.classList.toggle('is-active',x.dataset.demWord===word));
    renderBuild(word);
    const sel=document.getElementById('dw-item-select');
    if(sel){const opt=[...sel.options].find(o=>o.textContent.startsWith(word));if(opt){sel.value=opt.value;sel.dispatchEvent(new Event('change',{bubbles:true}));}}
  };
  const renderQuiz=mode=>{
    const sc=QUIZ_SCENES[mode]||QUIZ_SCENES.obj;
    const raw=quizIndex[mode]||0;
    const idx=((raw%sc.qs.length)+sc.qs.length)%sc.qs.length;
    // 第一轮4题带注释, 做完自动进阶轮藏注释只剩词本身(起始raw=1, raw>=5即第二轮起)
    const hideNotes=raw>=5;
    const [q,answer,why]=sc.qs[idx];
    const targetCls=['target-near','target-mid','target-far','target-ask'][idx];
    quiz.dataset.hideNotes=hideNotes?'1':'0';
    quiz.innerHTML='<p class="koto-dem-quiz-head">小测验・看图选位置<span class="koto-dem-quiz-round">'+(hideNotes?'进阶轮・注释已藏':'第一轮・带注释')+'</span></p><p class="koto-dem-quiz-q">'+q+'</p>'
      +'<div class="koto-dem-quiz-scene '+targetCls+'"><img src="'+sc.img+'" alt="位置场景" loading="lazy" decoding="async">'
      +'<span class="koto-dem-quiz-ring" aria-hidden="true"><i>?</i></span>'
      +sc.zones.map((z,i)=>'<span class="koto-dem-quiz-zone zone-'+i+'">'+z+'</span>').join('')+'</div>'
      +'<div class="koto-dem-quiz-opts">'
      +sc.opts.map(([w,noteTxt],i)=>'<button type="button" class="opt-'+['near','mid','far','ask'][i]+'" data-quiz="'+w+'"><span class="koto-dem-opt-word">'+w+'</span>'+(hideNotes?'':'<small>'+noteTxt+'</small>')+'</button>').join('')
      +'</div><p class="koto-dem-quiz-fb" aria-live="polite"></p>'
      +'<button type="button" class="koto-dem-quiz-next" hidden>下一题 →</button>';
    let answered=false;
    quiz.querySelectorAll('[data-quiz]').forEach(b=>b.addEventListener('click',()=>{
      if(answered)return; answered=true;
      const ok=b.dataset.quiz===answer;
      quiz.querySelectorAll('[data-quiz]').forEach(x=>{x.classList.toggle('is-right',x.dataset.quiz===answer);x.classList.toggle('is-wrong',x===b&&!ok);});
      const ansNote=(sc.opts.find(([w])=>w===answer)||[])[1]||'';
      quiz.querySelector('.koto-dem-quiz-fb').textContent=(ok?'对了！':'不对，答案是「'+answer+'」。')+why+(hideNotes&&ansNote?'「'+answer+'」是'+ansNote+'。':'');
      quiz.querySelector('.koto-dem-quiz-next').hidden=false;
      if(ok)window.KotonohaSfx?.playPraise?.();else window.KotonohaSfx?.playAnswer?.(false);
    }));
    quiz.querySelector('.koto-dem-quiz-next').addEventListener('click',()=>{quizIndex[mode]=raw+1;saveQuizIndex();renderQuiz(mode);});
  };
  const renderMode=mode=>{
    const m=MODES[mode]; if(!m)return;
    scene.querySelectorAll('.koto-dem-pin,.koto-dem-asktag').forEach(n=>n.remove());
    m.words.slice(0,3).forEach(([w,,cls,jp,cn])=>scene.insertAdjacentHTML('beforeend',pin('pin-'+cls,w,jp,cn)));
    const ask=m.words[3];
    scene.insertAdjacentHTML('beforeend','<button type="button" class="koto-dem-asktag" data-dem-word="'+ask[0]+'"><i>?</i>'+ask[0]+'・'+ask[1]+'</button>');
    bar.innerHTML=m.words.map(([w,sub,cls])=>'<button type="button" data-dem-word="'+w+'" class="bar-'+cls+'"><b>'+w+'</b><small>'+sub+'</small></button>').join('');
    note.innerHTML=m.note+(m.sub?'<small class="koto-dem-note-sub">'+m.sub+'</small>':'');
    page.querySelectorAll('[data-dem-word]').forEach(el=>el.addEventListener('click',()=>pick(el.dataset.demWord)));
    page.querySelector('[data-dw-module="'+m.legacy+'"]')?.click();
    renderBuild(m.words[0][0]);
    page.querySelectorAll('[data-dem-word]').forEach(x=>x.classList.toggle('is-active',x.dataset.demWord===m.words[0][0]));
  };
  tabs.querySelectorAll('[data-dem-tab]').forEach(t=>t.addEventListener('click',()=>{
    tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===t));
    renderMode(t.dataset.demTab);
    renderQuiz(t.dataset.demTab);
    stopAllAudio();
  }));
  renderMode('obj');
  renderQuiz('obj');
  // hide legacy selector/three-step UI (kept in DOM for data wiring)
  page.querySelectorAll('.dw-section>h3').forEach(h=>{h.textContent=h.textContent.replace(/^[\u26A0\uFE0F\u270D\uFE0F\s]+/,'');});
  page.querySelectorAll('.dw-panel,.dw-result,.dw-steps,.dw-judge,.dw-answer').forEach(n=>{n.hidden=true;n.classList.add('koto-dem-legacy-hidden');});
  const NOTE_MAP={'これ':'近','それ':'对方','あれ':'远处','この':'这个~','その':'那个~','あの':'那个~（远）','どれ':'哪个','どの':'哪个~','ここ':'近','そこ':'对方','あそこ':'远处','こちら':'这边（礼貌）','そちら':'那边（礼貌）','あちら':'那边（远·礼貌）','どこ':'哪里','どちら':'哪边（礼貌）','どこですか':'哪里','どちらですか':'哪边（礼貌）','どれですか':'哪个','どのですか':'哪个~'};
  const annotateLegacyQuiz=()=>{
    page.querySelectorAll('#dw-quizzes .dw-options button').forEach(b=>{
      if(b.querySelector('small'))return;
      const word=b.textContent.trim(); const noteTxt=NOTE_MAP[word];
      if(noteTxt){const sm=document.createElement('small');sm.textContent=noteTxt;b.append(sm);}
    });
  };
  annotateLegacyQuiz();
  const dwQuizzes=page.querySelector('#dw-quizzes');
  if(dwQuizzes)new MutationObserver(annotateLegacyQuiz).observe(dwQuizzes,{childList:true,subtree:true});
};

const kanaToRomaji=(k)=>{const m={'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho','ちゃ':'cha','ちゅ':'chu','ちょ':'cho','にゃ':'nya','にゅ':'nyu','にょ':'nyo','ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo','みゃ':'mya','みゅ':'myu','みょ':'myo','りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo','じゃ':'ja','じゅ':'ju','じょ':'jo','ぢゃ':'ja','ぢゅ':'ju','ぢょ':'jo','びゃ':'bya','びゅ':'byu','びょ':'byo','ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo','あ':'a','い':'i','う':'u','え':'e','お':'o','か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko','さ':'sa','し':'shi','す':'su','せ':'se','そ':'so','た':'ta','ち':'chi','つ':'tsu','て':'te','と':'to','な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no','は':'ha','ひ':'hi','ふ':'fu','へ':'he','ほ':'ho','ま':'ma','み':'mi','む':'mu','め':'me','も':'mo','や':'ya','ゆ':'yu','よ':'yo','ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro','わ':'wa','を':'wo','ん':'n','が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go','ざ':'za','じ':'ji','ず':'zu','ぜ':'ze','ぞ':'zo','だ':'da','ぢ':'ji','づ':'zu','で':'de','ど':'do','ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo','ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o','ー':'-'};
let out='';for(let i=0;i<k.length;i++){const two=k.slice(i,i+2);if(m[two]){out+=m[two];i++;continue;}const c=k[i];if(c==='っ'){const n=m[k.slice(i+1,i+3)]||m[k[i+1]]||'';out+=n[0]||'';continue;}out+=m[c]||c;}return out;};
const VOCAB_SCENE_DIR='./images/words-cat/';
const VOCAB_KEYWORD_SCENES=[[/日本語|英語|会話/,'kyoshitsu'],[/雑誌|新聞|ニュース|本|辞書|図書館|資料|カタログ|冊/,'toshokan'],[/手紙|日記|ノート|鉛筆|ペン|名前/,'desk'],[/日本語|英語|会話/,'kyoshitsu'],[/日本人|日本|桜/,'sakura'],[/電車|地下鉄|新幹線|時刻表|降りる|乗り換え/,'densha-naka'],[/コック|料理人|ラーメン|カレーライス|おいしい|食事/,'gohan'],[/消毒|機械|保管|記録|手順|異物|賞味|消費期限|温度|冷蔵|冷凍|解凍|検査|点検|不良品|廃棄|交替|異常|報告|追跡|ロット|アレルゲン|汚染|ベルトコンベア|マスク|作業着|製品|食品|衛生|包装|原材料|殺菌|加熱|冷却|混合|計量|充填|密封|洗浄|製造|検品|受入れ/,'yaoya'],[/荷物|持ち物|忘れ物|箱/,'door-key'],[/現金|お釣り|払う|買う|買います|買い物/,'saifu'],[/売る/,'supermarket'],[/コート|スーツ|セーター|服|シャツ|帽子|着る|はく|かぶる|脱ぐ/,'fuku-ya'],[/上|下|中|前|後ろ|隣|横|そば|手前|奥|外|右|左|斜め|間|近く|向かい/,'roji'],[/何時|時計/,'tokei-tou'],[/一人|二人|三人|体|頭|髪|顔|目|結婚/,'kazoku'],[/少し|あまり|とても|よく|たくさん|大丈夫|危ない|不便|無駄/,'midori'],[/上手|下手|できる|続ける|合格|卒業|頑張/,'ganbaru'],[/運転|タクシー|信号|交差点|道|角/,'taxi'],[/登る|田舎|富士山/,'fujisan'],[/泊まる|ホテル|予約/,'hotel'],[/弾く|歌う|音楽|映画|写真|眼鏡|お菓子/,'cafe'],[/約束|用事|予定|始まる|何度|一度/,'calendar'],[/趣味|ゴルフ|遊ぶ|公園|猫|犬/,'koen'],[/問題|答え|説明|質問|聞く|話す/,'kyoshitsu'],[/調子|健康|病院|医者/,'byoin'],[/勝つ|負ける|急ぐ|急ぎ|走る|運動|散歩/,'running'],[/住む|家|部屋|ドア|鍵|開ける|閉める|つける/,'door-key'],[/持つ|取る|置く|机|椅子|枚/,'desk'],[/迎える|迎えます|駅|交通|乗る/,'eki'],[/あります|います|起きる|寝る|眠い/,'fuyu-heya'],[/私|あなた|あの人|人/,'kazoku'],[/でも|もし|考える|思う|知る|分かる|見る|見ます/,'desk'],[/パン/,'pan-ya'],[/冷蔵庫|卵|牛乳|ミルク/,'reizouko'],[/肉|牛肉|豚肉|鶏肉/,'niku-ya'],[/果物|りんご|みかん|バナナ|いちご/,'kudamono'],[/子供|子ども|小学生/,'kodomo-kyoshitsu'],[/先生/,'sensei'],[/遊び|すべり台/,'asobi-koen'],[/おじいさん|おばあさん|老人|祖父|祖母/,'ojiisan-koen'],[/飛行機|空港/,'hikouki'],[/船|港/,'fune'],[/タクシー|車|道路|信号/,'taxi'],[/電車|地下鉄/,'densha-naka'],[/川|橋/,'kawa'],[/富士山|山/,'fujisan'],[/森|木|林/,'mori'],[/桜|花|春/,'sakura'],[/時計|時間|午前|午後/,'tokei-tou'],[/カレンダー|月|日|曜日|今日|明日|昨日|来週|毎日/,'calendar'],[/財布|お金|円|買い物/,'saifu'],[/服|シャツ|靴|帽子|店/,'fuku-ya'],[/傘|雨|靴|玄関/,'kasa-genkan'],[/夏|暑|海|泳/,'natsu-umi'],[/冬|寒|雪|マフラー|手袋/,'fuyu-scarf'],[/ドア|鍵|部屋|家/,'door-key'],[/頑張|努力|勉強|目標|上達|発音|試験|宿題/,'ganbaru'],[/走|運動|スポーツ|泳|散歩/,'running'],[/山|景色|自然|森/,'yama'],[/海|温泉|旅行|観光|飛行機|暑|夏/,'umi'],[/雨|傘/,'ame'],[/雪|寒|冬/,'yuki'],[/魚|寿司|サーモン/,'sakana-ichiba'],[/野菜|納豆|食品|原材料|包装|衛生|検品|殺菌|加熱|冷却|混合|計量|充填|密封|洗浄|製造|作業|安全|受入れ/,'yaoya'],[/ご飯|料理|食べ|納豆/,'gohan'],[/コーヒー|お茶|飲/,'cafe'],[/スーパー|かばん|安い|高い/,'supermarket'],[/本|辞書|読|書|図書館/,'toshokan'],[/駅|電車|新幹線|交通|乗/,'eki'],[/バス/,'basu'],[/自転車/,'jitensha'],[/空港|東京|大阪|都会|町|市/,'toshi'],[/会社|会議|仕事|働|エンジニア|研究/,'shigoto'],[/病院|医者|健康|病気/,'byoin'],[/銀行/,'ginko'],[/ホテル|予約|滞在|部屋/,'hotel'],[/郵便|連絡|確認/,'post'],[/公園|猫|犬|遊/,'koen'],[/家|自宅|帰|玄関|家族|母|父|独身/,'genkan'],[/学校|教室|先生|学生|授業|日本語|英語|会話|説明|質問|聞|話/,'kyoshitsu'],[/掃除|清掃|洗|片付/,'souji'],[/映画|音楽|写真/,'cafe'],[/朝|夜|今日|明日|昨日|毎日|時間|曜日|午前|午後|来週|月|日|午前/,'desk'],[/静か|きれい|便利|有名|元気|好き|大切|若い|強い/,'midori'],[/大きい|小さい|新しい|古い|路地/,'roji'],[/眠|休|寝/,'fuyu-heya'],[/水/,'gohan'],[/机|椅子|ノート|鉛筆|ペン/,'desk'],[/テレビ/,'kazoku'],[/食堂|レストラン/,'cafe'],[/海外|中国|日本/,'umi'],[/行|来|歩|出|入/,'gakko-michi'],[/作|買|売/,'kitchen'],[/見|会|知|分|思|考/,'desk']];
const VOCAB_CATEGORY_POOLS={food_items:['yaoya','gohan','sakana-ichiba','supermarket','cafe','kitchen','pan-ya','reizouko','niku-ya','kudamono'],places:['eki','basu','koen','toshokan','byoin','hotel','toshi','roji','post','ginko','hikouki','fune','taxi','densha-naka','kawa','fujisan','mori','sakura','fuku-ya','tokei-tou'],people:['kyoshitsu','kazoku','shigoto','gakko-michi','genkan','kodomo-kyoshitsu','sensei','ojiisan-koen','asobi-koen'],demonstratives:['roji','koen','toshi','midori','sakura'],verbs:['ganbaru','running','kitchen','souji','gakko-michi','desk','shigoto','koen','asobi-koen','densha-naka','taxi'],time_numbers:['desk','kyoshitsu','eki','midori','tokei-tou','calendar'],adj_adv:['koen','midori','umi','cafe','yuki','ame','roji','sakura','natsu-umi','fuyu-scarf','mori','kawa'],expressions:['ganbaru','kyoshitsu','cafe','umi','koen','kazoku','desk','toshi','sakura','sensei']};
const VOCAB_WORD_IMAGES={"v001":"watashi-v001.svg","v002":"anata-v002.svg","v003":"anohito-v003.svg","v004":"hito-v004.svg","v005":"namae-v005.svg","v006":"nan-v006.svg","v007":"chuugokujin-v007.svg","v008":"nihonjin-v008.svg","v009":"gakusei-v009.svg","v010":"sensei-v010.svg","v011":"kaishain-v011.svg","v012":"isha-v012.svg","v013":"kenkyuusha-v013.svg","v014":"enjinia-v014.svg","v015":"ryourinin-v015.svg","v016":"kokku-v016.svg","v017":"nihon-v017.svg","v018":"chuugoku-v018.svg","v019":"kore-v019.svg","v020":"sore-v020.svg","v021":"are-v021.svg","v022":"kono-v022.svg","v023":"sono-v023.svg","v024":"ano-v024.svg","v025":"dore-v025.svg","v026":"dono-v026.svg","v027":"hon-v027.svg","v028":"jisho-v028.svg","v029":"zasshi-v029.svg","v030":"shinbun-v030.svg","v031":"tokei-v031.svg","v032":"kasa-v032.svg","v033":"kaban-v033.svg","v034":"tsukue-v034.svg","v035":"isu-v035.svg","v036":"nihongo-v036.svg","v037":"koko-v037.svg","v038":"soko-v038.svg","v039":"asoko-v039.svg","v040":"doko-v040.svg","v041":"eki-v041.svg","v042":"byouin-v042.svg","v043":"toshokan-v043.svg","v044":"kaisha-v044.svg","v045":"kyoushitsu-v045.svg","v046":"gakkou-v046.svg","v047":"toire-v047.svg","v048":"ie-v048.svg","v049":"suupaa-v049.svg","v050":"ue-v050.svg","v051":"shita-v051.svg","v052":"naka-v052.svg","v053":"mae-v053.svg","v054":"ushiro-v054.svg","v055":"tonari-v055.svg","v056":"neko-v056.svg","v057":"inu-v057.svg","v058":"kouen-v058.svg","v059":"heya-v059.svg","v060":"arimasu-v060.svg","v061":"imasu-v061.svg","v062":"tabemasu-v062.svg","v063":"nomimasu-v063.svg","v064":"mimasu-v064.svg","v065":"kikimasu-v065.svg","v066":"yomimasu-v066.svg","v067":"kakimasu-v067.svg","v068":"kaimasu-v068.svg","v069":"ikimasu-v069.svg","v070":"kimasu-v070.svg","v071":"benkyoushimasu-v071.svg","v072":"shimasu-v072.svg","v073":"gohan-v073.svg","v074":"mizu-v074.svg","v075":"terebi-v075.svg","v076":"kinou-v076.svg","v077":"kyou-v077.svg","v078":"ashita-v078.svg","v079":"mainichi-v079.svg","v080":"asa-v080.svg","v081":"yoru-v081.svg","v082":"eiga-v082.svg","v083":"kaimono-v083.svg","v084":"mukaemasu-v084.svg","v085":"shokudou-v085.svg","v086":"hatarakimasu-v086.svg","v087":"asobimasu-v087.svg","v088":"oyogimasu-v088.svg","v089":"isogimasu-v089.svg","v090":"hanashimasu-v090.svg","v091":"keshimasu-v091.svg","v092":"machimasu-v092.svg","v093":"kaerimasu-v093.svg","v094":"oishii-v094.svg","v095":"takai-v095.svg","v096":"yasui-v096.svg","v097":"ookii-v097.svg","v098":"chiisai-v098.svg","v099":"atarashii-v099.svg","v100":"furui-v100.svg","v101":"samui-v101.svg","v102":"atsui-v102.svg","v103":"shizuka-v103.svg","v104":"kirei-v104.svg","v105":"benri-v105.svg","v106":"yuumei-v106.svg","v107":"genki-v107.svg","v108":"suki-v108.svg","v109":"kirai-v109.svg","v110":"daisuki-v110.svg","v111":"jouzu-v111.svg","v112":"heta-v112.svg","v113":"ryouri-v113.svg","v114":"sakana-v114.svg","v115":"nattou-v115.svg","v116":"saamon-v116.svg","v117":"sushi-v117.svg","v118":"raamen-v118.svg","v119":"kareeraisu-v119.svg","v120":"koohii-v120.svg","v121":"eigo-v121.svg","v122":"jikan-v122.svg","v123":"okane-v123.svg","v124":"wakarimasu-v124.svg","v125":"sukoshi-v125.svg","v126":"amari-v126.svg","v127":"totemo-v127.svg","v128":"yoku-v128.svg","v129":"takusan-v129.svg","v130":"donna-v130.svg","v131":"demo-v131.svg","v132":"nihongo-v132.svg","v133":"mizu-v133.svg","v134":"ongaku-v134.svg","v135":"supootsu-v135.svg","v136":"kaku-v136.svg","v137":"tsukuru-v137.svg","v138":"kaeru-v138.svg","v139":"hashiru-v139.svg","v140":"nomu-v140.svg","v141":"matsu-v141.svg","v142":"hanasu-v142.svg","v143":"kau-v143.svg","v144":"oyogu-v144.svg","v145":"taberu-v145.svg","v146":"miru-v146.svg","v147":"okiru-v147.svg","v148":"suru-v148.svg","v149":"kuru-v149.svg","v150":"arau-v150.svg","v151":"kiku-v151.svg","v152":"yomu-v152.svg","v153":"iku-v153.svg","v154":"mukaeru-v154.svg","v155":"hataraku-v155.svg","v156":"asobu-v156.svg","v157":"isogu-v157.svg","v158":"kesu-v158.svg","v159":"wakaru-v159.svg","v160":"benkyousuru-v160.svg","v161":"shokuhinseizou-v161.svg","v162":"shokuhinnohousousagyou-v162.svg","v163":"eiseikanri-v163.svg","v164":"seisou-v164.svg","v165":"housou-v165.svg","v166":"genzairyou-v166.svg","v167":"anzen-v167.svg","v168":"sagyou-v168.svg","v169":"ukeire-v169.svg","v170":"kenpin-v170.svg","v171":"senjou-v171.svg","v172":"sakkin-v172.svg","v173":"kanetsu-v173.svg","v174":"reikyaku-v174.svg","v175":"kongou-v175.svg","v176":"keiryou-v176.svg","v177":"juuten-v177.svg","v178":"mippuu-v178.svg","v179":"ibutsukonnyuu-v179.svg","v180":"shoumikigen-v180.svg","v181":"shouhikigen-v181.svg","v182":"ondokanri-v182.svg","v183":"tearai-v183.svg","v184":"shoudoku-v184.svg","v185":"sagyougi-v185.svg","v186":"tebukuro-v186.svg","v187":"masuku-v187.svg","v188":"berutokonbea-v188.svg","v189":"kikai-v189.svg","v190":"tenken-v190.svg","v191":"furyouhin-v191.svg","v192":"haiki-v192.svg","v193":"kiroku-v193.svg","v194":"tejun-v194.svg","v195":"senzai-v195.svg","v196":"shoudokueki-v196.svg","v197":"kousaosen-v197.svg","v198":"arerugen-v198.svg","v199":"hokan-v199.svg","v200":"reizou-v200.svg","v201":"reitou-v201.svg","v202":"kaitou-v202.svg","v203":"kanetsuondo-v203.svg","v204":"chuushinondo-v204.svg","v205":"rottobangou-v205.svg","v206":"tsuiseki-v206.svg","v207":"kensa-v207.svg","v208":"koutai-v208.svg","v209":"ijou-v209.svg","v210":"houkoku-v210.svg","v211":"hitotsu-v211.svg","v212":"futatsu-v212.svg","v213":"mittsu-v213.svg","v214":"yottsu-v214.svg","v215":"itsutsu-v215.svg","v216":"muttsu-v216.svg","v217":"nanatsu-v217.svg","v218":"yattsu-v218.svg","v219":"kokonotsu-v219.svg","v220":"too-v220.svg","v221":"ikutsu-v221.svg","v222":"hitori-v222.svg","v223":"futari-v223.svg","v224":"sannin-v224.svg","v225":"nannin-v225.svg","v226":"mai-v226.svg","v227":"hon-v227.svg","v228":"satsu-v228.svg","v229":"ichimai-v229.svg","v230":"ippon-v230.svg","v231":"issatsu-v231.svg","v232":"ryokou-v232.svg","v233":"kaigai-v233.svg","v234":"onsen-v234.svg","v235":"hikouki-v235.svg","v236":"keshiki-v236.svg","v237":"shashin-v237.svg","v238":"ichido-v238.svg","v239":"nando-v239.svg","v240":"taizai-v240.svg","v241":"kankou-v241.svg","v242":"ryuugaku-v242.svg","v243":"keiken-v243.svg","v244":"junbi-v244.svg","v245":"yoyaku-v245.svg","v246":"renraku-v246.svg","v247":"nimotsu-v247.svg","v248":"kakunin-v248.svg","v249":"yotei-v249.svg","v250":"wasuremono-v250.svg","v251":"katazuke-v251.svg","v252":"mochimono-v252.svg","v253":"houhou-v253.svg","v254":"tsukaikata-v254.svg","v255":"setsumei-v255.svg","v256":"shuukan-v256.svg","v257":"maiasa-v257.svg","v258":"undou-v258.svg","v259":"kenkou-v259.svg","v260":"joutatsu-v260.svg","v261":"hatsuon-v261.svg","v262":"kaiwa-v262.svg","v263":"mokuhyou-v263.svg","v264":"doryoku-v264.svg","v265":"seikatsu-v265.svg","v266":"shizen-v266.svg","v267":"jikan-v267.svg","v268":"tsuki-v268.svg","v269":"hi-v269.svg","v270":"youbi-v270.svg","v271":"getsuyoubi-v271.svg","v272":"nichiyoubi-v272.svg","v273":"raishuu-v273.svg","v274":"gozen-v274.svg","v275":"gogo-v275.svg","v276":"nanji-v276.svg","v277":"kaigi-v277.svg","v278":"hajimaru-v278.svg","v279":"au-v279.svg","v280":"itsumo-v280.svg","v281":"taitei-v281.svg","v282":"tokidoki-v282.svg","v283":"tamani-v283.svg","v284":"zenzen-v284.svg","v285":"isshuukan-v285.svg","v286":"kai-v286.svg","v287":"maishuu-v287.svg","v288":"maiban-v288.svg","v289":"neru-v289.svg","v290":"mainichi-v290.svg","v291":"sanposuru-v291.svg","v292":"yoko-v292.svg","v293":"soba-v293.svg","v294":"temae-v294.svg","v295":"oku-v295.svg","v296":"soto-v296.svg","v297":"migi-v297.svg","v298":"hidari-v298.svg","v299":"naname-v299.svg","v300":"aida-v300.svg","v301":"chikaku-v301.svg","v302":"mukai-v302.svg","v303":"hako-v303.svg","v304":"koutsuu-v304.svg","v305":"densha-v305.svg","v306":"basu-v306.svg","v307":"shinkansen-v307.svg","v308":"jitaku-v308.svg","v309":"kuukou-v309.svg","v310":"toukyou-v310.svg","v311":"oosaka-v311.svg","v312":"noru-v312.svg","v313":"oriru-v313.svg","v314":"norikaeru-v314.svg","v315":"aruku-v315.svg","v316":"akeru-v316.svg","v317":"shimeru-v317.svg","v318":"tsukeru-v318.svg","v319":"kesu-v319.svg","v320":"isogu-v320.svg","v321":"matsu-v321.svg","v322":"motsu-v322.svg","v323":"toru-v323.svg","v324":"tetsudau-v324.svg","v325":"yobu-v325.svg","v326":"juusho-v326.svg","v327":"namae-v327.svg","v328":"oku-v328.svg","v329":"tsukuru-v329.svg","v330":"uru-v330.svg","v331":"shiru-v331.svg","v332":"sumu-v332.svg","v333":"kenkyuusuru-v333.svg","v334":"shiryou-v334.svg","v335":"katarogu-v335.svg","v336":"jikokuhyou-v336.svg","v337":"fuku-v337.svg","v338":"seihin-v338.svg","v339":"dokushin-v339.svg","v340":"dasu-v340.svg","v341":"hairu-v341.svg","v342":"deru-v342.svg","v343":"kekkonsuru-v343.svg","v344":"kaimonosuru-v344.svg","v345":"shokujisuru-v345.svg","v346":"karada-v346.svg","v347":"atama-v347.svg","v348":"kami-v348.svg","v349":"kao-v349.svg","v350":"me-v350.svg","v351":"wakai-v351.svg","v352":"wasureru-v352.svg","v353":"nakusu-v353.svg","v354":"harau-v354.svg","v355":"kaesu-v355.svg","v356":"dekakeru-v356.svg","v357":"nugu-v357.svg","v358":"taisetsu-v358.svg","v359":"daijoubu-v359.svg","v360":"abunai-v360.svg","v361":"mondai-v361.svg","v362":"kotae-v362.svg","v363":"kinen-v363.svg","v364":"dekiru-v364.svg","v365":"arau-v365.svg","v366":"hiku-v366.svg","v367":"utau-v367.svg","v368":"atsumeru-v368.svg","v369":"suteru-v369.svg","v370":"untensuru-v370.svg","v371":"yoyakusuru-v371.svg","v372":"shumi-v372.svg","v373":"nikki-v373.svg","v374":"oinori-v374.svg","v375":"genkin-v375.svg","v376":"noboru-v376.svg","v377":"tomaru-v377.svg","v378":"soujisuru-v378.svg","v379":"sentakusuru-v379.svg","v380":"renshuusuru-v380.svg","v381":"naru-v381.svg","v382":"nemui-v382.svg","v383":"tsuyoi-v383.svg","v384":"yowai-v384.svg","v385":"choushi-v385.svg","v386":"gorufu-v386.svg","v387":"ichido-v387.svg","v388":"iru-v388.svg","v389":"shiraberu-v389.svg","v390":"shuurisuru-v390.svg","v391":"omou-v391.svg","v392":"iu-v392.svg","v393":"katsu-v393.svg","v394":"makeru-v394.svg","v395":"yakunitatsu-v395.svg","v396":"muda-v396.svg","v397":"fuben-v397.svg","v398":"iken-v398.svg","v399":"nyuusu-v399.svg","v400":"kiru-v400.svg","v401":"haku-v401.svg","v402":"kaburu-v402.svg","v403":"kakeru-v403.svg","v404":"umareru-v404.svg","v405":"kooto-v405.svg","v406":"suutsu-v406.svg","v407":"seetaa-v407.svg","v408":"boushi-v408.svg","v409":"megane-v409.svg","v410":"yakusoku-v410.svg","v411":"youji-v411.svg","v412":"kiku-v412.svg","v413":"mawasu-v413.svg","v414":"hiku-v414.svg","v415":"kaeru-v415.svg","v416":"sawaru-v416.svg","v417":"otsuri-v417.svg","v418":"michi-v418.svg","v419":"kousaten-v419.svg","v420":"shingou-v420.svg","v421":"kado-v421.svg","v422":"hashi-v422.svg","v423":"tatemono-v423.svg","v424":"kureru-v424.svg","v425":"naosu-v425.svg","v426":"tsureteiku-v426.svg","v427":"tsuretekuru-v427.svg","v428":"okuru-v428.svg","v429":"shoukaisuru-v429.svg","v430":"annaisuru-v430.svg","v431":"setsumeisuru-v431.svg","v432":"junbi-v432.svg","v433":"hikkoshi-v433.svg","v434":"okashi-v434.svg","v435":"zenbu-v435.svg","v436":"kangaeru-v436.svg","v437":"tsuku-v437.svg","v438":"ryuugakusuru-v438.svg","v439":"toshiwotoru-v439.svg","v440":"inaka-v440.svg","v441":"ganbaru-v441.svg","v442":"tsuzukeru-v442.svg","v443":"goukakusuru-v443.svg","v444":"sotsugyousuru-v444.svg","v445":"nareru-v445.svg","v446":"moshi-v446.svg"};
const vocabSceneFor=(word)=>{
  if(!word)return VOCAB_SCENE_DIR+'yaoya.svg';
  const own=VOCAB_WORD_IMAGES[word.id];
  if(own)return './images/words/'+own+'?v=512';
  const jp=word.jp||'';
  for(const [re,name] of VOCAB_KEYWORD_SCENES)if(re.test(jp))return VOCAB_SCENE_DIR+name+'.svg';
  const pool=VOCAB_CATEGORY_POOLS[word.category]||['yaoya'];
  const n=parseInt(String(word.id||'').replace(/\D/g,''),10)||0;
  return VOCAB_SCENE_DIR+pool[n%pool.length]+'.svg';
};
const syncVocabScene=()=>{
  const img=document.querySelector('#flashcardIllustration img.koto-vocab-scene'); if(!img)return;
  const jp=document.getElementById('flashcardJapanese')?.textContent?.replace(/[⓪①②③④⑤⑥⑦⑧⑨]/g,'').replace(/N5$/,'').trim();
  const word=(window.KOTONOHA_WORDS||[]).find(w=>w.jp===jp);
  const src=vocabSceneFor(word);
  if(!img.src.endsWith(src.replace('./','')))img.src=src;
  img.alt=word?('单词图 · '+(word.zh||word.jp)):'';
  const ill=document.getElementById('flashcardIllustration');
  if(ill&&!ill.querySelector('.koto-vocab-caption')){const c=document.createElement('span');c.className='koto-vocab-caption';c.textContent='単語イメージ';ill.append(c);}
  const ex=document.getElementById('flashcardExtra');
  if(word&&ex){const t=word.example?('例：'+word.example+(word.exampleZh?'　'+word.exampleZh:'')):'';if(ex.textContent!==t)ex.textContent=t;}
  const jpBox=document.getElementById('flashcardJapanese');
  if(word&&jpBox&&!jpBox.querySelector('.koto-vocab-level')){const lv=document.createElement('span');lv.className='koto-vocab-level';lv.textContent='N5';jpBox.append(lv);}
  const knownCount=(()=>{try{return (JSON.parse(localStorage.getItem('jpStudyApp_v1')||'{}').known||[]).length;}catch(e){return 0;}})();
  const total=(window.KOTONOHA_WORDS||[]).length||446;
  const bar=document.querySelector('.koto-vocab-progress-fill');if(bar)bar.style.width=Math.round(knownCount/total*100)+'%';
  const ptxt=document.querySelector('.koto-vocab-progress-text');if(ptxt)ptxt.textContent=knownCount+' / '+total;
  const sp=document.querySelector('#flashcardSpeech span');if(sp&&sp.textContent!=='跟读')sp.textContent='跟读';
  const kanaEl=document.getElementById('flashcardKana');
  if(kanaEl&&word){let r=kanaEl.parentElement.querySelector('.koto-vocab-romaji');if(!r){r=document.createElement('div');r.className='koto-vocab-romaji';kanaEl.after(r);}const roma=kanaToRomaji(word.kana||'');if(r.textContent!==roma)r.textContent=roma;}
};
const enhanceVocab=()=>{
  const page=document.getElementById('vocab'); if(!page||page.dataset.kotoEnhanced)return;
  page.dataset.kotoEnhanced='1';
  page.querySelector(':scope > h2.section')?.remove();
  page.querySelector(':scope > p.sub')?.remove();
  document.querySelector('#flashcardCard .flashcard-feedback-preferences')?.remove();
  document.querySelector('#flashcardCard .flashcard-guidance')?.remove();
  const head=document.querySelector('#flashcardCard > .row');
  if(head)head.innerHTML='<b>単語カード</b><span class="koto-vocab-head-right"><span class="pill" id="flashcardProgress">'+(document.getElementById('flashcardProgress')?.textContent||'')+'</span></span>';
  const list=document.getElementById('wordList');
  if(list&&!document.getElementById('koto-vocab-next-label')){
    const lab=document.createElement('p');lab.id='koto-vocab-next-label';lab.className='koto-vocab-next-label';lab.textContent='次の単語';
    list.before(lab);
  }
  const jpEl=document.getElementById('flashcardJapanese');
  if(jpEl)new MutationObserver(syncVocabScene).observe(jpEl,{childList:true,characterData:true,subtree:true});
  // 效果图重建: 搜索+筛选图标, 分类改名排序, 已掌握+进度行, 列表小图
  const search=document.getElementById('search');
  if(search&&!document.querySelector('.koto-vocab-search-row')){
    const row=document.createElement('div');row.className='koto-vocab-search-row';search.before(row);row.append(search);
    const fb=document.createElement('button');fb.type='button';fb.className='koto-vocab-filter-btn';fb.setAttribute('aria-label','筛选');
    fb.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg><span>筛选</span>';
    fb.onclick=()=>document.getElementById('vocabStatusTabs')?.classList.toggle('is-open');
    row.append(fb);
  }
  const LABELS={'全部':'全部','饮食与日常物品':'食物','地点与场所设施':'交通','时间、日期与数字':'数字','寒暄与高频表达':'日常','人物、身份与国家':'人物','核心动词':'动词','形容词与副词':'形容词','指示词与疑问词（重点）':'指示词'};
  const ORDER=['全部','食物','交通','数字','日常','人物','动词','形容词','指示词'];
  const renameChips=()=>{const host=document.getElementById('vocabCategoryTabs');if(!host)return;
    host.querySelectorAll('button').forEach(b=>{const m=b.textContent.trim().match(/^(.*?)\s+(\d+)$/);if(m&&LABELS[m[1]])b.textContent=LABELS[m[1]];});
    [...host.children].sort((a,b)=>ORDER.indexOf(a.textContent.trim())-ORDER.indexOf(b.textContent.trim())).forEach(n=>host.append(n));};
  renameChips();
  const chipHost=document.getElementById('vocabCategoryTabs');
  if(chipHost)new MutationObserver(()=>{if([...chipHost.children].some(b=>/\d/.test(b.textContent)))renameChips();}).observe(chipHost,{childList:true});
  const actions=document.querySelector('#flashcardCard .flashcard-actions-grid');
  const knownBtn=document.getElementById('flashcardKnown');
  if(actions&&knownBtn&&!document.querySelector('.koto-vocab-progress-row')){
    const row=document.createElement('div');row.className='koto-vocab-progress-row';
    const track=document.createElement('div');track.className='koto-vocab-progress-track';
    const fill=document.createElement('div');fill.className='koto-vocab-progress-fill';track.append(fill);
    const txt=document.createElement('span');txt.className='koto-vocab-progress-text';
    actions.after(row);row.append(knownBtn,track,txt);
  }
  const speechBtn=document.getElementById('flashcardSpeech');
  if(speechBtn){const sp=speechBtn.querySelector('span');if(sp)sp.textContent='跟读';}
  const addThumbs=()=>{document.querySelectorAll('#wordList .word').forEach(row=>{
    if(row.querySelector('.koto-vocab-thumb'))return;
    const w=(window.KOTONOHA_WORDS||[]).find(x=>x.id===row.dataset.vocabId);
    const img=document.createElement('img');img.className='koto-vocab-thumb';img.loading='lazy';img.alt='';
    img.src=vocabSceneFor(w);
    row.querySelector('.vocab-word-layout')?.prepend(img);});};
  addThumbs();
  const wl=document.getElementById('wordList');
  if(wl)new MutationObserver(addThumbs).observe(wl,{childList:true});
  // vocab-swipe-3 (Quinn 真机): 删「上一张」按钮(右滑已够), 操作行只留
  // 左「回到第一张」右「⇄ 随机」; 回到第一张原在被隐藏的页头行里看不见, 移到这里.
  document.getElementById('flashcardPrevious')?.remove();
  const nav=document.querySelector('#flashcardCard .flashcard-nav-grid');
  if(nav){nav.classList.add('koto-vocab-ops');
    if(!document.getElementById('flashcardFirst')){const fb=document.createElement('button');fb.type='button';fb.id='flashcardFirst';fb.className='koto-vocab-op-btn';fb.textContent='回到第一张';fb.onclick=()=>window.goFirstFlashcard&&goFirstFlashcard();nav.prepend(fb);}
    const navShuffle=document.getElementById('flashcardShuffle');
    if(navShuffle){navShuffle.className='koto-vocab-op-btn';navShuffle.textContent='⇄ 随机';}}
  syncVocabScene();setTimeout(syncVocabScene,600);setTimeout(syncVocabScene,1800);
};

const enhanceReading = (articleId) => {
  const host=document.getElementById('readingArticle'); if(!host) return;
  const banner=host.querySelector('.reading-scene-banner');
  if(banner&&!banner.querySelector('.reading-banner-caption')){banner.querySelectorAll(':scope > :not(img)').forEach(n=>n.remove());}
  host.querySelectorAll('.reading-diagram,.reading-route,.reading-visual').forEach(n=>n.remove());
  const eyebrow=host.querySelector('.reading-article-eyebrow');
  if(eyebrow&&!eyebrow.querySelector('.reading-level-pill'))eyebrow.textContent=(articleId==='free-tokyo-13'||articleId==='free-osaka-14'||articleId==='free-kyoto-15'||articleId==='free-nara-16'||articleId==='free-kobe-17'||articleId==='free-nagoya-18')?'短文 · 旅行・街歩き':(articleId==='free-yaoya-03'||articleId==='free-konbini-04'||articleId==='free-supermarket-05'||articleId==='free-sakana-06'||articleId==='free-gyudon-07'||articleId==='free-chuka-08'||articleId==='free-curry-09'||articleId==='free-sushi-10'||articleId==='free-ramen-11'||articleId==='free-izakaya-12')?'短文 · 文化・美食':'短文 · 車内アナウンス';
  const title=host.querySelector('.reading-article-title')||host.querySelector('h2.section'); if(title)title.classList.add('reading-article-title');
  if(title&&articleId&&!title.querySelector('.reading-title-num'))title.textContent=({'free-tokyo-02':'02 JR東京駅・車内アナウンス','free-yaoya-03':'03 八百屋・朝の商店街','free-konbini-04':'04 コンビニ・夜のおにぎりとおでん','free-supermarket-05':'05 スーパー・半額のお弁当とウーロン茶','free-sakana-06':'06 魚屋・新鮮なまぐろと鮭の刺身','free-gyudon-07':'07 牛丼屋・牛丼と味噌汁','free-chuka-08':'08 中華料理屋・チャーハンと餃子','free-curry-09':'09 洋食屋・カツカレーとサラダ','free-sushi-10':'10 寿司屋・まぐろとえびの寿司','free-ramen-11':'11 ラーメン屋・しょうゆラーメンと味玉','free-izakaya-12':'12 居酒屋・焼き鳥と生ビール','free-tokyo-13':'13 東京・浅草と雷門','free-osaka-14':'14 大阪・道頓堀とたこ焼き','free-kyoto-15':'15 京都・雨の祇園と抹茶','free-nara-16':'16 奈良・秋の奈良公園と鹿','free-kobe-17':'17 神戸・夏の港と海','free-nagoya-18':'18 名古屋・冬の名古屋城と味噌うどん'}[articleId]||'01 JR大阪駅・車内アナウンス');
  host.querySelectorAll('*').forEach(n=>{if(n.children.length===0&&n.textContent)n.textContent=n.textContent.replace(/自由・文化美食\s*·\s*\d+/g,(articleId==='free-tokyo-13'||articleId==='free-osaka-14'||articleId==='free-kyoto-15'||articleId==='free-nara-16'||articleId==='free-kobe-17'||articleId==='free-nagoya-18')?'短文 · 旅行・街歩き':(articleId==='free-yaoya-03'||articleId==='free-konbini-04'||articleId==='free-supermarket-05'||articleId==='free-sakana-06'||articleId==='free-gyudon-07'||articleId==='free-chuka-08'||articleId==='free-curry-09'||articleId==='free-sushi-10'||articleId==='free-ramen-11'||articleId==='free-izakaya-12')?'短文 · 文化・美食':'短文 · 車内アナウンス');});
  // 振假名：按短文数据 jp/kana 全文对齐标注（原生渲染与 fallback 共用）
  const furiArticleId = articleId || host.dataset.readingArticleId || (host.querySelector('.reading-article-title')?.textContent?.includes('東京') ? 'free-tokyo-02' : 'free-osaka-01');
  host.dataset.readingArticleId=furiArticleId;
  const furiSentences = window.KOTONOHA_READING_SOURCES?.free_culture?.articles?.find(a => a.id === furiArticleId)?.sentences || [];
  host.querySelectorAll('.reading-sentence-card').forEach((card, i) => {
    const jpLine = card.querySelector('.reading-japanese .reading-char-line') || card.querySelector('.reading-jp');
    if (!jpLine || jpLine.dataset.furigana) return;
    const clone = jpLine.cloneNode(true); clone.querySelectorAll('rt').forEach(r => r.remove());
    const lineText = clone.textContent.trim();
    const sentence = furiSentences.find(x => x.jp === lineText) || (furiSentences[i]?.jp === lineText ? furiSentences[i] : null);
    if (!sentence) return;
    annotateFurigana(jpLine, sentence.jp, sentence.kana, { charSpans: jpLine.classList.contains('reading-char-line'), keywordEnd: Array.from(sentence.jp||'').indexOf('、') });
  });
  // 句尾整段不拆行 (Quinn: です的す跑第二行): 把谓语句尾连同前面的词
  // 包进 nowrap 片段, 逐字 span/ruby 节点整体移动, 高亮逻辑不受影响.
  host.querySelectorAll('.reading-char-line').forEach(line => {
    if (line.dataset.tailWrapped) return;
    const clone = line.cloneNode(true); clone.querySelectorAll('rt').forEach(r => r.remove());
    const text = clone.textContent.trim();
    const m = text.match(/(?:^|[はを、])([^はを、]{1,13}?(?:ございました|くださいまして|ください|ませんでした|ました|ません|でした|でしょう|です|ます)(?:か|ね)?。?)$/);
    if (!m) { line.dataset.tailWrapped = '1'; return; }
    const tailLen = Array.from(m[1]).length;
    const nodes = Array.from(line.childNodes);
    const picked = []; let count = 0;
    for (let i = nodes.length - 1; i >= 0 && count < tailLen; i--) {
      const c = nodes[i].cloneNode(true); c.querySelectorAll?.('rt').forEach(r => r.remove());
      count += Array.from(c.textContent).length; picked.unshift(nodes[i]);
    }
    if (count !== tailLen || !picked.length) { line.dataset.tailWrapped = '1'; return; }
    const wrap = document.createElement('span'); wrap.className = 'reading-tail';
    line.insertBefore(wrap, picked[0]); picked.forEach(n => wrap.append(n));
    line.dataset.tailWrapped = '1';
  });
  if(!host.dataset.furiganaObserver){
    host.dataset.furiganaObserver='1';
    let pending=false;
    new MutationObserver(()=>{ if(pending)return; pending=true;
      requestAnimationFrame(()=>{ pending=false; enhanceReading(host.dataset.readingArticleId); }); })
      .observe(host,{childList:true,subtree:true});
  }
  if(!host.querySelector('.koto-reading-fullplay')&&!host.querySelector('.reading-fullplay')){
    const btn=document.createElement('button');btn.type='button';btn.className='koto-reading-fullplay';btn.textContent='▶ 全文连播';
    btn.addEventListener('click',()=>{const texts=[...host.querySelectorAll('.reading-char-line')].map(n=>{const c=n.cloneNode(true);c.querySelectorAll('rt').forEach(r=>r.remove());return c.textContent.trim();}).filter(Boolean);
      if(window.KotonohaAudio?.playSequence)window.KotonohaAudio.playSequence(texts);else if(texts[0])window.KotonohaAudio?.playText(texts[0]);});
    const controls=host.querySelector('.reading-speed-control')||host.querySelector('.reading-display-controls');
    if(controls)controls.after(btn);else host.append(btn);
  }
};

// 短文全文连播自动下一篇: 原生渲染换篇后同步振假名/句尾增强 (dataset 先更新,
// 免 MutationObserver 拿旧 articleId 标注新篇).
window.addEventListener('kotonoha:reading-article-rendered',event=>{const id=event.detail?.articleId;if(id)enhanceReading(id);});

async function boot() {
  const host = document.getElementById('koto-v2-shell-host');
  if (!host) throw new Error('index.html 缺少新版外壳挂载位');
  const response = await fetch('./assets/kotonoha-v2-shell.html', { cache: 'no-cache' });
  if (!response.ok) throw new Error('新版主外壳加载失败：HTTP ' + response.status);
  // 插入 DOM 前先把本次随机抽中的主图填进外壳，第一帧就是随机图，
  // 不再先闪外壳写死的默认图、init 再换图（Quinn 2026-12-19 反馈）。
  // init 之后设的是同一张（config 模块级缓存），不会二次换图。
  const shellHtml = await response.text();
  const heroKey = KOTONOHA_CONFIG.heroImagesReady
    ? KOTONOHA_CONFIG.heroByHour(new Date().getHours()).key : null;
  host.innerHTML = heroKey
    ? shellHtml.replace('id="koto-hero-img"', `id="koto-hero-img" src="./images/hero/${heroKey}.svg"`)
    : shellHtml;

  // Latest tap wins: rapid clicks replace the current sound instead of
  // stacking a FIFO queue that keeps playing stale taps (freeze/overlap).
  if (window.KotonohaAudio && !window.__kotoAudioLatestInstalled) {
    const engine = window.KotonohaAudio;
    let generation = 0;
    let sequenceTimer = null;
    const cancelSequence = () => {
      generation++;
      if (sequenceTimer) { window.clearInterval(sequenceTimer); sequenceTimer = null; }
    };
    const playLatest = (invoke) => {
      cancelSequence();
      try { window.KotonohaSfx?.stopPraise?.(); } catch (_) {}
      const token = generation;
      // Do NOT pre-stop here: engine.play* already stops once internally.
      // A second reset (removeAttribute('src') + load()) in the same tick
      // makes Safari abort the following play() promise intermittently,
      // which then fell back to delayed TTS outside the user gesture.
      let result;
      try { result = invoke(); } catch (_) { return false; }
      // Word sometimes silent: slow MP3 hits engine 2.5s timeout, TTS
      // fallback then fires outside the tap gesture and iOS drops it,
      // leaving fallback-loading/error stuck. Retry once (MP3 likely
      // cached by then) if nothing ever started playing.
      window.setTimeout(() => {
        if (token !== generation) return;
        let status = '';
        try { status = engine.getDiagnostics?.().lastPlaybackEvent || ''; } catch (_) {}
        if (['fallback-loading','error','missing'].includes(status)) {
          try { invoke(); } catch (_) {}
        }
      }, 3400);
      return result;
    };
    const playSequence = (texts) => {
      const items = (Array.isArray(texts) ? texts : []).map(text => String(text || '')).filter(Boolean);
      if (!items.length) return false;
      cancelSequence();
      const token = generation;
      let index = 0;
      const playNext = () => {
        if (token !== generation || index >= items.length) return;
        const text = items[index++];
        try { engine.playText(text); } catch (_) {}
        const started = Date.now();
        let sawActive = false;
        const maxWait = Math.max(6000, Math.min(20000, Array.from(text).length * 450));
        sequenceTimer = window.setInterval(() => {
          if (token !== generation) { window.clearInterval(sequenceTimer); sequenceTimer = null; return; }
          let status = '';
          try { status = engine.getDiagnostics?.().lastPlaybackEvent || ''; } catch (_) {}
          if (['loading','buffer-loading','fallback-loading','tts-fallback','playing'].includes(status)) sawActive = true;
          if ((sawActive && ['ended','error','missing','idle'].includes(status)) || Date.now() - started > maxWait) {
            window.clearInterval(sequenceTimer); sequenceTimer = null; playNext();
          }
        }, 120);
      };
      playNext();
      return true;
    };
    // Prefetch MP3s into HTTP cache so the engine's 2.5s load timeout
    // doesn't fire on 4G and drop to TTS outside the tap gesture
    // (iOS silently discards that TTS: subtitles walked, no sound).
    let manifestPromise = null;
    const prefetched = new Set();
    const prefetchEntries = (ids) => {
      const wanted = (Array.isArray(ids) ? ids : []).map(String).filter(id => id && !prefetched.has(id));
      if (!wanted.length) return Promise.resolve(0);
      wanted.forEach(id => prefetched.add(id));
      if (!manifestPromise) manifestPromise = fetch('./audio-manifest.json?v=20261219-n4-l21-25-1', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
      return manifestPromise.then(manifest => {
        const entries = manifest?.entries || {};
        const urls = wanted.map(id => entries[id]?.src).filter(Boolean)
          .map(src => { const u = new URL(src, document.baseURI); u.searchParams.set('v', src.endsWith('.b64') ? '20261219-n4-l21-25-1' : '20261211-industry-v1'); return u.href; });
        return Promise.all(urls.map(u => fetch(u, { cache: 'force-cache' }).then(r => r.arrayBuffer()).catch(() => null))).then(() => urls.length);
      }).catch(() => 0);
    };
    window.KotonohaAudio = new Proxy({}, {
      get(_facade, property) {
        if (property === 'playSequence') return playSequence;
        if (property === 'prefetchEntries') return prefetchEntries;
        const value = Reflect.get(engine, property, engine);
        if (property === 'stop' && typeof value === 'function') {
          return (...args) => { cancelSequence(); return value.apply(engine, args); };
        }
        if (['playText','playEntry','playDictionary','playFile'].includes(property) && typeof value === 'function') {
          return (...args) => playLatest(() => value.apply(engine, args));
        }
        // setRate/getRate/getDiagnostics etc. pass straight through:
        // changing speed never enqueues a replay and never stacks rates.
        return typeof value === 'function' ? value.bind(engine) : value;
      },
      has(_facade, property) { return property === 'playSequence' || property === 'prefetchEntries' || property in engine; }
    });
    window.__kotoAudioLatestInstalled = true;
    // No idle MP3 prefetch: on 4G it competed with cover images and
    // the reading player now preloads its own blobs on article open.
  }

  // Delay TTS only after cancel() has actually been called; do not enqueue silent unlock utterances.
  if (window.speechSynthesis && !window.__kotoSpeechCancelGapInstalled) {
    const synth = window.speechSynthesis;
    const nativeCancel = synth.cancel.bind(synth);
    const nativeSpeak = synth.speak.bind(synth);
    let lastCancelAt = 0;
    let cancelInterruptedSpeech = false;
    let speechGeneration = 0;
    let pendingTimer = null;
    try {
      synth.cancel = function(...args) {
        speechGeneration++;
        // Only a cancel that actually interrupted speech needs the gap.
        // Delaying every speak() pushed it outside the tap gesture, and
        // iOS Safari then drops TTS intermittently (words/sentences).
        cancelInterruptedSpeech = !!(synth.speaking || synth.pending);
        lastCancelAt = Date.now();
        if (pendingTimer) { window.clearTimeout(pendingTimer); pendingTimer = null; }
        return nativeCancel(...args);
      };
      synth.speak = function(utterance) {
        if (utterance && utterance.volume === 0 && String(utterance.text || '') === 'あ') return;
        const generation = ++speechGeneration;
        if (pendingTimer) { window.clearTimeout(pendingTimer); pendingTimer = null; }
        const wait = cancelInterruptedSpeech ? Math.max(0, 130 - (Date.now() - lastCancelAt)) : 0;
        if (wait) {
          pendingTimer = window.setTimeout(() => {
            pendingTimer = null;
            if (generation !== speechGeneration) return;
            try { nativeSpeak(utterance); } catch (_) {}
          }, wait);
        } else nativeSpeak(utterance);
      };
      window.__kotoSpeechCancelGapInstalled = true;
    } catch (_) {}
  }

  // Keep the actual user gesture synchronous for MP3/TTS playback; no silent speech unlock.
  if (typeof window.speak === 'function' && !window.__kotoSpeakGestureInstalled) {
    window.speak = function(text,button) { return window.KotonohaAudio?.playText(String(text ?? ''),null,button) ?? false; };
    if (typeof window.speakEntry === 'function') window.speakEntry = function(id,text,button) { const word = Array.isArray(window.KOTONOHA_WORDS) ? window.KOTONOHA_WORDS.find(item => String(item.id) === String(id)) : null; return window.KotonohaAudio?.playEntry(String(id),null,button,String(word?.ttsText || word?.kana || text || '')) ?? false; };
    if (typeof window.playVerbDictionaryAudio === 'function') window.playVerbDictionaryAudio = function(text,button) { return window.KotonohaAudio?.playDictionary(String(text),null,button) ?? false; };
    window.__kotoSpeakGestureInstalled = true;
  }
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
      onOpenSearch: openSearch,
      onStopAudio: stopAllAudio
    })
  ]);

  if (apiResult.status === 'fulfilled') {
    v2Api = apiResult.value;
    // window.KOTONOHA_V2 在 boot 全部完成（旧模块重挂载+入口包装）后才暴露，
    // 避免外部在 openLesson/go 尚未包装时调用导致课程打不开。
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

  const resetCourseDetail = () => {
    unlockDocumentScroll();
    notify('');
    document.body.classList.remove('koto-course-embedded', 'koto-course-detail-open');
    const courseMount = document.getElementById('koto-course-mount');
    const detailMount = document.getElementById('koto-course-detail-mount');
    const status = document.getElementById('koto-course-status');
    if (courseMount) courseMount.hidden = false;
    if (detailMount) detailMount.hidden = true;
    if (status) status.hidden = false;
  };
  document.getElementById('koto-course-back')?.addEventListener('click', () => {
    resetCourseDetail();
    v2Api?.showView('learn');
  });
  document.querySelectorAll('[data-koto-nav]').forEach(button => button.addEventListener('click', () => { stopAllAudio(); resetCourseDetail(); }));
  document.getElementById('koto-legacy-back')?.addEventListener('click', e => { stopAllAudio(); v2Api?.showView(e.currentTarget.dataset.returnView || 'home'); });
  document.getElementById('koto-particle-filter-toggle')?.addEventListener('click', () => { const f=document.querySelector('.koto-particle-filters'); if(f) f.hidden=!f.hidden; });

  const continueEntry = document.getElementById('koto-continue-entry');
  continueEntry?.addEventListener('click', async () => {
    await openLegacyRoute('course-n5');
    if (typeof window.resumeCurrentLesson === 'function') window.resumeCurrentLesson();
    else notify('继续学习入口尚未就绪。');
  });

  await waitFor(() => typeof window.openLesson === 'function' && typeof window.go === 'function', 30000);

  // Reparent legacy learning modules as data-backed content inside the v2 shell.
  const courses = document.getElementById('courses');
  const courseMount = document.getElementById('koto-course-mount');
  if (courses && courseMount) {
    courseMount.appendChild(courses);
    courses.classList.remove('hide');
    courses.querySelectorAll(':scope > .course-level-upcoming').forEach(node => node.remove());
    courses.querySelector(':scope > .course-stage-overview')?.remove();
    courses.querySelector(':scope > .section')?.remove();
    courses.querySelector(':scope > p.sub')?.remove();
    const n5 = courses.querySelector('.course-level-n5');
    const n4 = courses.querySelector('.course-level-n4');
    [n5,n4].forEach(card => { if(card) card.classList.add('koto-v2-course-level'); });
  }

  const practiceMount = document.getElementById('koto-practice-content');
  if (practiceMount) practiceMount.hidden = true;
  const particlePanel = document.getElementById('koto-particle-panel');
  if (particlePanel) particlePanel.hidden = false;
  const practicePages = ['listening','shadowing','vocab','exam'];
  if (practiceMount) {
    practicePages.forEach(id => {
      const page = document.getElementById(id);
      if (!page) return;
      practiceMount.appendChild(page);
      page.classList.remove('hide');
      page.classList.add('is-v2-active');
    });
  }

  const flashIll = document.getElementById('flashcardIllustration');
  if (flashIll && !flashIll.querySelector('img.koto-vocab-scene')) {
    const vimg=document.createElement('img');vimg.className='koto-vocab-scene';vimg.src='./images/covers/vocab-yaoya.svg';vimg.alt='';vimg.loading='lazy';
    flashIll.prepend(vimg);
  }
  const flashCard=document.getElementById('flashcardCard');
  if(flashCard&&flashIll&&flashIll.parentElement!==flashCard){const head=flashCard.querySelector(':scope > .row');if(head)head.after(flashIll);else flashCard.prepend(flashIll);}
  enhanceVocab();
  const readingMount = document.getElementById('koto-reading-mount');
  const readingDetail = document.getElementById('readingDetail');
  if (readingMount && readingDetail) {
    readingMount.appendChild(readingDetail);
    readingDetail.classList.remove('hide');
  }

  const modal = document.getElementById('modal');
  const detailMount = document.getElementById('koto-course-detail-mount');
  if (modal && detailMount) detailMount.appendChild(modal);

  const decorateCourseRows = () => {
    document.querySelectorAll('#lessonList .lesson[data-lesson-id], #n4LessonList .lesson[data-lesson-id]').forEach(row => {
      if (row.querySelector('.koto-lesson-cover')) return;
      const lessonId=row.dataset.lessonId||'';
      const match=lessonId.match(/^(n5|n4)-l(\d{2})$/);
      const cover=document.createElement('span');
      cover.className='koto-lesson-cover';
      cover.textContent=match ? match[1].toUpperCase()+' · '+match[2] : 'LESSON';
      const copy=document.createElement('div');
      copy.className='koto-lesson-row-copy';
      while(row.firstChild)copy.append(row.firstChild);
      row.append(cover,copy);
      row.classList.add('koto-course-lesson-row');
    });
  };

  const originalGo = window.go;
  window.__kotoOriginalGo = originalGo;
  window.go = function(page) {
    if (page === 'home') { v2Api?.showView('home'); return; }
    if (page === 'courses') { v2Api?.showView('course'); originalGo.call(this,page); document.getElementById('n5-review-shortcut')?.remove(); decorateCourseRows(); return; }
    if (page === 'shortReading') { v2Api?.showView('learn'); return; }
    if (page === 'readingDetail') {
      v2Api?.showView('reading');
      const detail = document.getElementById('readingDetail');
      if (detail) detail.classList.add('is-v2-reading-active');
      return;
    }
    if (['listening','shadowing','exam'].includes(page)) {
      v2Api?.showView('practice');
      selectPracticeTab(page);
      return;
    }
    if (page === 'vocab') {
      v2Api?.showView('practice');
      document.querySelectorAll('#koto-practice-content > .page').forEach(node => node.classList.toggle('is-v2-active',node.id===page));
      originalGo.call(this,page);
      document.querySelectorAll('#koto-practice-content > .page').forEach(node => node.classList.toggle('is-v2-active',node.id===page));
      document.getElementById('n5-review-shortcut')?.remove();
      decorateCourseRows();
      return;
    }
    if (page === 'grammar') {
      v2Api?.showView('practice');
      selectPracticeTab('particles');
      return;
    }
    return originalGo.call(this,page);
  };

  // ---- 一句三练: 听力/跟读/模拟考试融合 (2026-12-18 Quinn) ----
  // 同一句: 先听(原文隐藏听音选义) -> 跟读(原文录音核对) -> 小测(挖空选词)
  // 数据: 现有课程例句 data/例句乐高标注.json (296条), 不编造; 整卷考试保留旧页入口。
  const trioPanel = document.getElementById('koto-trio-panel');
  const trioState = { data:null, index:0, step:1, answered:false, entry:'trio', recognition:null, timer:null, praised:false };
  const trioClearTimer = () => { if (trioState.timer) { clearTimeout(trioState.timer); trioState.timer=null; } };
  // 切页/切标签/切步/切后台时由 releaseMicrophone 调用，灭麦克风灯。
  window.__kotoStopTrioMic = () => {
    const rec = trioState.recognition;
    trioState.recognition = null;
    if (rec) { try { rec.abort(); } catch (_) { try { rec.stop(); } catch (__) {} } }
  };
  const trioSceneMap = [['学生','kyoshitsu'],['学校','kyoshitsu'],['教室','kyoshitsu'],['先生','sensei'],['駅','eki'],['電車','densha-naka'],['バス','basu'],['飛行機','hikouki'],['船','fune'],['自転車','jitensha'],['図書館','toshokan'],['病院','byoin'],['銀行','ginko'],['ホテル','hotel'],['スーパー','supermarket'],['魚','sakana-ichiba'],['野菜','yaoya'],['パン','pan-ya'],['肉','niku-ya'],['果物','kudamono'],['ご飯','gohan'],['食べ','gohan'],['コーヒー','cafe'],['公園','koen'],['山','yama'],['海','umi'],['川','kawa'],['森','mori'],['桜','sakura'],['雪','yuki'],['雨','ame'],['家族','kazoku'],['仕事','shigoto'],['郵便','post'],['時計','tokei-tou'],['台所','kitchen'],['料理','kitchen'],['掃除','souji'],['傘','kasa-genkan'],['鍵','door-key'],['頑張','ganbaru'],['走','running'],['車','taxi'],['町','toshi'],['家','genkan'],['部屋','genkan']];
  const trioScene = item => {
    const hit = trioSceneMap.find(([k]) => item.jp.includes(k));
    return hit ? `./images/words-cat/${hit[1]}.svg` : `./images/lessons/${item.lesson}.svg`;
  };
  const trioSeeded = (arr, seed) => arr.map((v,i)=>[((seed+7)*(i+13)*2654435761)%997, v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const trioNorm = s => String(s||'').replace(/[\s。、！？!?・「」『』]/g,'');
  const trioEl = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text!=null)n.textContent=text; return n; };

  async function trioLoad() {
    if (trioState.data) return trioState.data;
    const [res] = await Promise.all([fetch('./data/例句乐高标注.json'), loadTrioManifest()]);
    trioState.data = await res.json();
    return trioState.data;
  }

  function trioRender() {
    if (!trioPanel || !trioState.data) return;
    const data = trioState.data;
    const item = data[trioState.index % data.length];
    const step = trioState.step;
    trioState.praised = false;
    trioClearTimer();
    // Preload this sentence's MP3 as a blob (then the next one) so the
    // tap plays instantly instead of timing out into silent TTS.
    preloadTrioText(item.jp);
    preloadTrioText(data[(trioState.index + 1) % data.length].jp);
    const frag = document.createDocumentFragment();

    const head = trioEl('div','koto-trio-head');
    head.append(trioEl('h1','koto-trio-title','听力'), trioEl('span','koto-trio-count',`第${(trioState.index%data.length)+1}句 / ${data.length} · ${item.lesson.toUpperCase()}`));
    frag.append(head);
    frag.append(trioEl('p','koto-trio-sub','同一句听、跟读、小测，三步可直接点，不必按顺序。'));

    const bar = trioEl('div','koto-trio-bar');
    ['1 听','2 跟读','3 小测'].forEach((label,i)=>{
      const seg = trioEl('button','koto-trio-seg'+(i+1===step?' is-on':i+1<step?' is-done':''),label);
      seg.type='button';
      seg.setAttribute('aria-pressed', i+1===step ? 'true' : 'false');
      seg.addEventListener('click',()=>{
        if (i+1===step) return;
        trioClearTimer(); stopAllAudio();
        try { trioState.recognition?.abort?.(); } catch(_){}
        trioState.recognition = null;
        trioState.step = i+1; trioState.answered = false; trioRender();
      });
      bar.append(seg);
    });
    frag.append(bar);

    const img = trioEl('img','koto-trio-img'); img.src=trioScene(item); img.alt=''; img.loading='lazy';
    frag.append(img);

    const body = trioEl('div','koto-trio-body');
    frag.append(body);
    const feedback = trioEl('p','koto-trio-feedback');
    const foot = trioEl('div','koto-trio-foot');

    const playBtn = label => {
      const b = trioEl('button','koto-trio-play',label); b.type='button';
      b.dataset.trioLabel = label;
      b.setAttribute('aria-pressed','false');
      b.addEventListener('click',()=>{
        releaseMicrophone();
        playTrioDirect(item.jp, b, ()=>{ feedback.textContent='音频没播出来，再点一次。'; });
      });
      return b;
    };
    let continueBtn = null;
    const advance = fn => { trioClearTimer(); stopAllAudio(); fn(); };
    const armContinue = (label, fn, autoMs) => {
      if (!continueBtn) {
        continueBtn = trioEl('button','koto-trio-next','继续'); continueBtn.type='button';
        foot.append(continueBtn);
      }
      continueBtn.textContent = label;
      continueBtn.disabled = false;
      continueBtn.onclick = () => advance(fn);
      trioClearTimer();
      if (autoMs) trioState.timer = setTimeout(()=>advance(fn), autoMs);
      return continueBtn;
    };
    const waitingContinue = label => {
      continueBtn = trioEl('button','koto-trio-next',label); continueBtn.type='button';
      continueBtn.disabled = true;
      foot.append(continueBtn);
    };
    const optionBtn = (text, correct, onDone, stepName) => {
      const b = trioEl('button','koto-trio-option',text); b.type='button';
      b.addEventListener('click',()=>{
        if (trioState.answered) return;
        trioState.answered = true;
        stopTrioDirectAudio();
        body.querySelectorAll('.koto-trio-option').forEach(o=>{ o.disabled=true; if(o.dataset.correct==='1')o.classList.add('is-right'); });
        if (!correct) b.classList.add('is-wrong');
        feedback.textContent = correct ? '答对了。' : '不对，正确答案已标出。';
        if (correct) window.KotonohaSfx?.playPraise?.(); else window.KotonohaSfx?.playAnswer?.(false);
        if (stepName) recordTrioResult(item, stepName, correct);
        onDone();
      });
      b.dataset.correct = correct ? '1' : '0';
      return b;
    };

    if (step === 1) {
      body.append(trioEl('p','koto-trio-ask','先听一遍，这句话是什么意思？'));
      body.append(playBtn('▶ 播放原声'));
      waitingContinue('答完自动继续 · 跟读');
      const others = trioSeeded(data.filter(x=>x.cn!==item.cn), trioState.index).slice(0,3).map(x=>x.cn);
      const opts = trioSeeded([item.cn,...others], trioState.index+3);
      const list = trioEl('div','koto-trio-options');
      opts.forEach(cn=>list.append(optionBtn(cn, cn===item.cn, ()=>{
        armContinue('继续 · 跟读',()=>{ trioState.step=2; trioState.answered=false; trioRender(); }, 1100);
      }, 'listen')));
      body.append(list);
    } else if (step === 2) {
      body.append(trioEl('p','koto-trio-ask','看着原文，跟读一遍。'));
      body.append(trioEl('p','koto-trio-jp',item.jp));
      body.append(trioEl('p','koto-trio-cn',item.cn));
      body.append(playBtn('▶ 听标准朗读'));
      const recBtn = trioEl('button','koto-trio-rec','● 开始录音跟读'); recBtn.type='button';
      const heard = trioEl('p','koto-trio-heard');
      const toQuiz = auto => armContinue('继续 · 小测',()=>{ trioState.step=3; trioState.answered=false; trioRender(); }, auto ? 2300 : 0);
      recBtn.addEventListener('click',()=>{
        const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Recognition) { heard.textContent='这台设备不支持语音识别，读完点下面大按钮继续。'; return; }
        stopAllAudio();
        try { window.KotonohaSfx?.activate?.(); window.KotonohaSfx?.preloadPraise?.(); } catch (_) {}
        const rec = new Recognition(); trioState.recognition = rec;
        rec.lang='ja-JP'; rec.interimResults=false; rec.maxAlternatives=5;
        recBtn.disabled=true; recBtn.textContent='● 正在听…';
        rec.onresult = e => {
          const alts = Array.from(e.results?.[0]||[]).map(x=>x.transcript).filter(Boolean);
          const ok = window.KotonohaSpeechMatch ? window.KotonohaSpeechMatch.matches(alts,[item.jp,item.kana])
            : alts.some(a=>{ const n=trioNorm(a); const target=trioNorm(item.jp); return n===target || n.includes(target); });
          heard.textContent = (alts[0]?`听到：${alts[0]}　`:'') + (ok?'读对了，自动下一步。':'再对照原文读一次，也可以点下面继续。');
          // 读对了给兴奋夸奖（提示音+日语女生夸奖，Quinn 2026-12-18）；
          // 自动下一步延到 2.3s，等夸奖播完再切，免得 stopAllAudio 掐掉。
          recordTrioResult(item, 'shadow', ok);
          if (ok && !trioState.praised) { trioState.praised = true; window.KotonohaSfx?.playPraise?.(); }
          if (ok) toQuiz(true);
        };
        rec.onerror = e => { heard.textContent = e.error==='not-allowed' ? '麦克风权限未开启，读完点下面大按钮继续。' : '没听清，再试一次，也可以点下面继续。'; };
        rec.onend = () => { if (trioState.recognition === rec) trioState.recognition = null; recBtn.disabled=false; recBtn.textContent='● 再录一次'; };
        try { rec.start(); } catch(_) { recBtn.disabled=false; recBtn.textContent='● 开始录音跟读'; heard.textContent='录音没启动，再点一次。'; }
      });
      body.append(recBtn, heard);
      toQuiz(false);
    } else {
      const blocks = item.blocks || [];
      const cand = blocks.map((b,i)=>[b,i]).filter(([b])=>b.type!=='predicate' && b.text && !/[。、]/.test(b.text));
      const [blank, blankIdx] = cand.length ? cand[trioState.index % cand.length] : [blocks[0],0];
      body.append(trioEl('p','koto-trio-ask','挖空选词，选出缺的那一块。'));
      const sentence = trioEl('p','koto-trio-jp', blocks.map((b,i)=>i===blankIdx?'＿＿':b.text).join(''));
      body.append(sentence);
      body.append(trioEl('p','koto-trio-cn',item.cn));
      waitingContinue('答完自动继续 · 下一句');
      let pool = [...new Set(data.flatMap(x=>(x.blocks||[]).filter(b=>b.type===blank.type).map(b=>b.text)))].filter(t=>t!==blank.text && !/[。、]/.test(t));
      if (pool.length < 3) pool = ['は','が','を','に','へ','で','と','から','まで','も','の','か'].filter(t=>t!==blank.text);
      const opts = trioSeeded([blank.text, ...trioSeeded(pool, trioState.index).slice(0,3)], trioState.index+5);
      const list = trioEl('div','koto-trio-options is-words');
      opts.forEach(t=>list.append(optionBtn(t, t===blank.text, ()=>{
        sentence.textContent = item.jp;
        armContinue('继续 · 下一句',()=>{ trioState.index=(trioState.index+1)%data.length; trioState.step=1; trioState.answered=false; trioRender(); }, 1300);
      }, 'quiz')));
      body.append(list);
    }

    frag.append(feedback);

    const tools = trioEl('div','koto-trio-tools');
    const shuffle = trioEl('button','koto-trio-tool','随机一句'); shuffle.type='button';
    shuffle.addEventListener('click',()=>{ trioClearTimer(); stopAllAudio(); trioState.index=Math.floor(Math.random()*data.length); trioState.step=1; trioState.answered=false; trioRender(); });
    const whole = trioEl('button','koto-trio-tool','模拟考试 · 整卷模式'); whole.type='button';
    whole.addEventListener('click',()=>{
      trioClearTimer(); stopAllAudio();
      trioPanel.hidden = true;
      const pc = document.getElementById('koto-practice-content');
      if (pc) pc.hidden = false;
      document.querySelectorAll('#koto-practice-content > .page').forEach(n=>n.classList.toggle('is-v2-active',n.id==='exam'));
      try { window.__kotoOriginalGo?.call(window,'exam'); } catch(_){}
      document.querySelectorAll('#koto-practice-content > .page').forEach(n=>n.classList.toggle('is-v2-active',n.id==='exam'));
      let back = document.getElementById('koto-trio-return');
      if (!back) {
        back = trioEl('button','koto-trio-tool koto-trio-return','← 回听力'); back.type='button'; back.id='koto-trio-return';
        back.addEventListener('click',()=>{ back.hidden=true; const p=document.getElementById('koto-practice-content'); if(p)p.hidden=true; trioPanel.hidden=false; });
        pc?.before(back);
      }
      back.hidden = false;
      window.scrollTo({top:0,behavior:'instant'});
    });
    tools.append(shuffle, whole);
    frag.append(tools, foot);
    trioPanel.replaceChildren(frag);
  }

  async function openTrio(entry) {
    trioState.entry = entry;
    if (!trioPanel) return;
    trioPanel.hidden = false;
    if (!trioState.data) {
      trioPanel.replaceChildren(trioEl('p','koto-trio-sub','例句加载中…'));
      try { await trioLoad(); } catch(_) { trioPanel.replaceChildren(trioEl('p','koto-trio-sub','例句没加载出来，检查网络后重进。')); return; }
    }
    trioState.step = 1;
    trioState.answered = false;
    trioRender();
    window.scrollTo({top:0,behavior:'instant'});
  }

  function selectPracticeTab(tab) {
    if (['listening','shadowing','exam'].includes(tab)) tab = 'trio';
    trioClearTimer();
    stopAllAudio();
    unlockDocumentScroll();
    notify('');
    const map = {trio:'trio',vocab:'vocab',particles:'particles'};
    document.querySelectorAll('[data-ptab]').forEach(button => {
      button.classList.toggle('is-active',button.dataset.ptab===tab);
      button.setAttribute('aria-selected',String(button.dataset.ptab===tab));
    });
    const page = map[tab];
    const particleWall = document.getElementById('koto-particle-panel');
    const practiceContent = document.getElementById('koto-practice-content');
    const trio = document.getElementById('koto-trio-panel');
    const trioReturn = document.getElementById('koto-trio-return');
    if (trioReturn) trioReturn.hidden = true;
    if (tab === 'trio') {
      if (practiceContent) practiceContent.hidden = true;
      if (particleWall) particleWall.hidden = true;
      openTrio(tab);
      return;
    }
    if (trio) trio.hidden = true;
    if (practiceContent) practiceContent.hidden = tab==='particles';
    if (particleWall) particleWall.hidden = tab!=='particles';
    if (tab==='particles') {
      document.querySelectorAll('#koto-practice-content > .page').forEach(node=>node.classList.remove('is-v2-active'));
    } else if (page) window.go(page);
  }

  document.querySelectorAll('[data-ptab]').forEach(button => {
    button.addEventListener('click', () => {
      v2Api?.showView('practice');
      selectPracticeTab(button.dataset.ptab);
    });
  });

  const particleSearch = document.getElementById('koto-particle-search');
  let activeParticleFilter = 'all';
  const applyParticleFilters = () => {
    const query = (particleSearch?.value || '').trim().toLowerCase();
    document.querySelectorAll('#koto-particle-wall-mount .koto-particle-tile').forEach(tile => {
      const matchesText = !query || (tile.textContent||'').toLowerCase().includes(query);
      const matchesGroup = activeParticleFilter === 'all' || tile.dataset.group === activeParticleFilter;
      tile.hidden = !(matchesText && matchesGroup);
    });
  };
  particleSearch?.addEventListener('input', applyParticleFilters);
  document.querySelectorAll('[data-particle-filter]').forEach(button => {
    button.addEventListener('click', () => {
      activeParticleFilter = button.dataset.particleFilter;
      document.querySelectorAll('[data-particle-filter]').forEach(item => item.setAttribute('aria-pressed',String(item===button)));
      applyParticleFilters();
    });
  });

  const renderReadingFallback = articleId => {
    const article=window.KOTONOHA_READING_SOURCES?.free_culture?.articles?.find(item=>item.id===articleId);
    const host=document.getElementById('readingArticle');
    if(!article||!host)return false;
    host.replaceChildren();
    const eyebrow=document.createElement('p');eyebrow.className='reading-article-eyebrow';eyebrow.textContent='自由・文化美食 · '+(article.number||article.id);
    const title=document.createElement('h2');title.className='reading-article-title';title.textContent=article.title||'短文読解';
    const intro=document.createElement('p');intro.className='reading-article-intro';intro.textContent=article.scene||'场景阅读';
    const banner=document.createElement('div');banner.className='reading-scene-banner';banner.style.cssText='height:180px;border-radius:20px;background:#E9B18C;display:flex;align-items:center;justify-content:center;padding:18px;color:#2F4A3E;font-size:16px;text-align:center;';const bimg=document.createElement('img');bimg.src=({'free-tokyo-02':'./images/covers/cover-tokyo.svg','free-yaoya-03':'./images/covers/cover-yaoya.svg','free-konbini-04':'./images/covers/cover-konbini.svg','free-supermarket-05':'./images/covers/cover-supermarket.svg','free-sakana-06':'./images/covers/cover-sakana.svg','free-gyudon-07':'./images/covers/cover-gyudon.svg','free-chuka-08':'./images/covers/cover-chuka.svg','free-curry-09':'./images/covers/cover-curry.svg','free-sushi-10':'./images/covers/cover-sushi.svg','free-ramen-11':'./images/covers/cover-ramen.svg','free-izakaya-12':'./images/covers/cover-izakaya.svg','free-tokyo-13':'./images/covers/cover-asakusa.svg','free-osaka-14':'./images/covers/cover-dotonbori.svg','free-kyoto-15':'./images/covers/cover-gion.svg','free-nara-16':'./images/covers/cover-nara.svg','free-kobe-17':'./images/covers/cover-kobe.svg','free-nagoya-18':'./images/covers/cover-nagoya.svg','free-ouchigohan-19':'./images/covers/cover-ouchigohan.svg','free-densha-20':'./images/covers/cover-densha.svg','free-hotel-21':'./images/covers/cover-hotel.svg','free-shiken-22':'./images/covers/cover-shiken.svg','free-kojo-23':'./images/covers/cover-kojo.svg','free-asa-24':'./images/covers/cover-asa.svg','free-gohan-25':'./images/covers/cover-gohan.svg','free-kaimono-26':'./images/covers/cover-kaimono.svg','free-yoru-27':'./images/covers/cover-yoru.svg','free-koen-28':'./images/covers/cover-koen.svg','free-konbini-29':'./images/covers/cover-konbini-easy.svg','free-ryori-30':'./images/covers/cover-ryori.svg','free-densha-easy-31':'./images/covers/cover-densha-easy.svg','free-ame-32':'./images/covers/cover-ame.svg','free-tomodachi-33':'./images/covers/cover-tomodachi.svg','free-heya-34':'./images/covers/cover-heya.svg','free-yasumi-35':'./images/covers/cover-yasumi.svg'}[articleId]||'./images/covers/cover-osaka.svg');bimg.alt='';banner.replaceChildren(bimg);
    const list=document.createElement('div');list.id='readingSentenceList';list.className='reading-sentence-list';
    const sentences=Array.isArray(article.sentences)?article.sentences:[];
    const full=document.createElement('button');full.type='button';full.className='reading-play-button';full.textContent='全文连播';
    full.addEventListener('click',()=>{const texts=sentences.map(sentence=>sentence.jp).filter(Boolean);if(window.KotonohaAudio?.playSequence)window.KotonohaAudio.playSequence(texts);else if(texts[0])window.KotonohaAudio?.playText(texts[0]);});
    host.append(eyebrow,title,intro,banner,full,list);
    sentences.forEach((sentence,index)=>{
      const card=document.createElement('article');card.className='reading-sentence-card';
      const jp=document.createElement('p');jp.className='reading-jp';annotateFurigana(jp,sentence.jp||'',sentence.kana);
      const kana=document.createElement('p');kana.className='reading-zh';kana.textContent=sentence.kana||'';
      const zh=document.createElement('p');zh.className='reading-zh';zh.textContent=sentence.zh||'';
      const play=document.createElement('button');play.type='button';play.className='reading-play-button';play.textContent='▶ 朗读';
      play.addEventListener('click',()=>window.KotonohaAudio?.playText(sentence.jp||''));
      card.append(jp,kana,zh,play);list.append(card);
    });
    const notes=[...(article.vocabulary||[]).map(item=>({title:item.word||item.jp||item.term,detail:item.meaning||item.zh||item.explanation})),...(article.grammar||[]).map(item=>({title:item.pattern||item.title,detail:item.explanation||item.meaning||item.zh}))].filter(item=>item.title);
    if(notes.length){const details=document.createElement('details');details.className='reading-study-notes';const summary=document.createElement('summary');summary.textContent='重点词汇与句型 · 乐高拆解';const body=document.createElement('div');notes.forEach(item=>{const row=document.createElement('p');row.textContent=[item.title,item.detail].filter(Boolean).join('：');body.append(row);});details.append(summary,body);host.append(details);}
    return sentences.length>0;
  };

  const openEssayInsideShell = async articleId => {
    let rendered=false;
    const ready = await waitFor(() => typeof window.openReadingSource === 'function' && typeof window.openReadingArticle === 'function', 5000);
    if (ready) {
      try {
        window.openReadingSource('free_culture');
        window.openReadingArticle(articleId);
        rendered = await waitFor(() => !!document.querySelector('#readingArticle .reading-sentence-card'), 8000);
      } catch (error) {
        console.warn('使用短文原生渲染器失败，改用新版内页渲染：',error);
      }
    }
    if (!rendered) rendered=renderReadingFallback(articleId);
    document.getElementById('readingDetail')?.classList.remove('hide');
    const banner=document.querySelector('#readingArticle .reading-scene-banner');
    if(banner&&!banner.querySelector('img.koto-reading-hero')){const im=document.createElement('img');im.className='koto-reading-hero';im.src=({'free-tokyo-02':'./images/covers/cover-tokyo.svg','free-yaoya-03':'./images/covers/cover-yaoya.svg','free-konbini-04':'./images/covers/cover-konbini.svg','free-supermarket-05':'./images/covers/cover-supermarket.svg','free-sakana-06':'./images/covers/cover-sakana.svg','free-gyudon-07':'./images/covers/cover-gyudon.svg','free-chuka-08':'./images/covers/cover-chuka.svg','free-curry-09':'./images/covers/cover-curry.svg','free-ouchigohan-19':'./images/covers/cover-ouchigohan.svg','free-densha-20':'./images/covers/cover-densha.svg','free-hotel-21':'./images/covers/cover-hotel.svg','free-shiken-22':'./images/covers/cover-shiken.svg','free-kojo-23':'./images/covers/cover-kojo.svg','free-asa-24':'./images/covers/cover-asa.svg','free-gohan-25':'./images/covers/cover-gohan.svg','free-kaimono-26':'./images/covers/cover-kaimono.svg','free-yoru-27':'./images/covers/cover-yoru.svg','free-koen-28':'./images/covers/cover-koen.svg','free-konbini-29':'./images/covers/cover-konbini-easy.svg','free-ryori-30':'./images/covers/cover-ryori.svg','free-densha-easy-31':'./images/covers/cover-densha-easy.svg','free-ame-32':'./images/covers/cover-ame.svg','free-tomodachi-33':'./images/covers/cover-tomodachi.svg','free-heya-34':'./images/covers/cover-heya.svg','free-yasumi-35':'./images/covers/cover-yasumi.svg'}[articleId]||'./images/covers/cover-osaka.svg');im.alt='';banner.append(im);}
    enhanceReading(articleId);
    v2Api?.showView('reading');
    if (!rendered) notify('该短文数据暂时不完整，无法显示句子内容。');
  };
  document.querySelectorAll('[data-koto-open="essay-01-osaka"],[data-koto-open="essay-02-tokyo"],[data-koto-open="essay-03-yaoya"],[data-koto-open="essay-04-konbini"],[data-koto-open="essay-05-supermarket"],[data-koto-open="essay-06-sakana"],[data-koto-open="essay-07-gyudon"],[data-koto-open="essay-08-chuka"],[data-koto-open="essay-09-curry"],[data-koto-open="essay-10-sushi"],[data-koto-open="essay-11-ramen"],[data-koto-open="essay-12-izakaya"],[data-koto-open="essay-13-tokyo"],[data-koto-open="essay-14-osaka"],[data-koto-open="essay-15-kyoto"],[data-koto-open="essay-16-nara"],[data-koto-open="essay-17-kobe"],[data-koto-open="essay-18-nagoya"],[data-koto-open="essay-19-ouchigohan"],[data-koto-open="essay-20-densha"],[data-koto-open="essay-21-hotel"],[data-koto-open="essay-22-shiken"],[data-koto-open="essay-23-kojo"],[data-koto-open="essay-24-asa"],[data-koto-open="essay-25-gohan"],[data-koto-open="essay-26-kaimono"]').forEach(el => {
    el.addEventListener('click', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      openEssayInsideShell({'essay-01-osaka':'free-osaka-01','essay-02-tokyo':'free-tokyo-02','essay-03-yaoya':'free-yaoya-03','essay-04-konbini':'free-konbini-04','essay-05-supermarket':'free-supermarket-05','essay-06-sakana':'free-sakana-06','essay-07-gyudon':'free-gyudon-07','essay-08-chuka':'free-chuka-08','essay-09-curry':'free-curry-09','essay-10-sushi':'free-sushi-10','essay-11-ramen':'free-ramen-11','essay-12-izakaya':'free-izakaya-12','essay-13-tokyo':'free-tokyo-13','essay-14-osaka':'free-osaka-14','essay-15-kyoto':'free-kyoto-15','essay-16-nara':'free-nara-16','essay-17-kobe':'free-kobe-17','essay-18-nagoya':'free-nagoya-18','essay-19-ouchigohan':'free-ouchigohan-19','essay-20-densha':'free-densha-20','essay-21-hotel':'free-hotel-21','essay-22-shiken':'free-shiken-22','essay-23-kojo':'free-kojo-23','essay-24-asa':'free-asa-24','essay-25-gohan':'free-gohan-25','essay-26-kaimono':'free-kaimono-26','essay-27-yoru':'free-yoru-27','essay-28-koen':'free-koen-28','essay-29-konbini':'free-konbini-29','essay-30-ryori':'free-ryori-30','essay-31-densha-easy':'free-densha-easy-31','essay-32-ame':'free-ame-32','essay-33-tomodachi':'free-tomodachi-33','essay-34-heya':'free-heya-34','essay-35-yasumi':'free-yasumi-35'}[el.dataset.kotoOpen]);
    }, true);
  });

  const readingBack = document.getElementById('koto-reading-back');
  readingBack?.addEventListener('click',()=>v2Api?.showView('learn'));

  const lessonBackToLearn = () => {
    document.body.classList.remove('koto-legacy-active');
    resetCourseDetail();
    v2Api?.showView('learn');
  };
  const showCourseDetail = () => {
    const courseMount = document.getElementById('koto-course-mount');
    const detailMount = document.getElementById('koto-course-detail-mount');
    const status = document.getElementById('koto-course-status');
    if (courseMount) courseMount.hidden = true;
    if (detailMount) detailMount.hidden = false;
    if (status) status.hidden = true;
    document.body.classList.add('koto-course-detail-open');
    unlockDocumentScroll();
    v2Api?.showView('course');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const originalCloseModal = window.closeModal;
  window.closeModal = function() {
    const wasCourseDetail = document.body.classList.contains('koto-course-detail-open');
    if (typeof originalCloseModal==='function') originalCloseModal();
    if (wasCourseDetail) lessonBackToLearn();
  };
  document.querySelector('#koto-course-detail-mount #modal .modal-sheet > .row button')?.addEventListener('click', lessonBackToLearn);

  const installCourseTabs = (lessonId) => {
    const content = document.getElementById('modalContent');
    if (!content || content.dataset.kotoTabsInstalled==='1') return;
    content.dataset.kotoTabsInstalled='1';
    const source = content.firstElementChild || content;
    const originalChildren = Array.from(source.children);
    const tabBar = document.createElement('div');
    tabBar.className='koto-course-tabs';
    tabBar.setAttribute('role','tablist');
    const labels=[['vocab','本课词汇'],['grammar','本课文法'],['dialogue','场景对话'],['practice','练习']];
    const panels={};
    labels.forEach(([key,label],index)=>{
      const button=document.createElement('button');
      button.type='button';button.textContent=label;button.dataset.courseTab=key;
      button.setAttribute('role','tab');button.setAttribute('aria-selected',String(index===0));
      button.addEventListener('click',()=>{tabBar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b===button)));Object.entries(panels).forEach(([k,p])=>p.hidden=k!==key);});
      tabBar.append(button);
      const panel=document.createElement('section');panel.className='koto-course-tab-panel';panel.dataset.coursePanel=key;panel.hidden=index!==0;panels[key]=panel;
    });

    let currentKey='grammar';
    originalChildren.forEach(node=>{
      const tag=node.tagName;
      const heading=(tag==='H3'||tag==='H4')?(node.textContent||''):(node.querySelector?.('h3,h4')?.textContent||'');
      if(heading){
        if(/词汇|単語|核心词汇/.test(heading))currentKey='vocab';
        else if(/场景对话|情景对话|会話/.test(heading))currentKey='dialogue';
        else if(/练习|测试|四选一|听力练习/.test(heading))currentKey='practice';
        else currentKey='grammar';
      }
      panels[currentKey].append(node);
    });

    if(!panels.vocab.children.length){
      const match=String(lessonId||'').match(/^(n5|n4)-l(\d{2})$/);
      if(match&&Array.isArray(window.KOTONOHA_WORDS)){
        const n=Number(match[2]);
        const lessonLabel=match[1]==='n4'?'N4第'+n+'课':'第'+n+'课';
        const words=window.KOTONOHA_WORDS.filter(word=>word.lesson===lessonLabel);
        words.forEach(word=>{
          const row=document.createElement('div');row.className='koto-course-vocab-row';
          const copy=document.createElement('div');
          const jp=document.createElement('div');jp.className='koto-course-vocab-jp';jp.textContent=word.jp||'';
          const kana=document.createElement('div');kana.className='koto-course-vocab-kana';kana.textContent=word.kana||'';
          const zh=document.createElement('div');zh.className='koto-course-vocab-zh';zh.textContent=word.zh||'';
          copy.append(jp,kana,zh);
          const play=document.createElement('button');play.type='button';play.className='koto-lego-play';play.textContent='▶';play.setAttribute('aria-label','播放 '+(word.jp||''));
          play.addEventListener('click',()=>window.KotonohaAudio?.playEntry(word.id,null,play,word.jp||word.kana||''));
          row.append(copy,play);panels.vocab.append(row);
        });
      }
    }

    if (!panels.dialogue.children.length) {
      const heading=document.createElement('h3');heading.textContent='场景对话跟读';
      const intro=document.createElement('p');intro.className='koto-row-sub';intro.textContent='用本课例句开口跟读，先听一遍，再自己说一遍。';
      panels.dialogue.append(heading,intro);
    }
    if (source===content) content.replaceChildren();
    content.append(tabBar,...Object.values(panels));
    Object.entries(panels).forEach(([key,panel])=>{
      if(!panel.children.length){const note=document.createElement('div');note.className='koto-row-sub';note.textContent='本课该部分尚未形成独立内容，当前没有可展示的完整模块。';panel.append(note);}
    });
  };

  // Lesson hero banners: one unique scene image per lesson (images/lessons/).
  const LESSON_HERO = {
    'n5-l01':'lessons/n5-l01', // 名词判断句: classroom self-introduction
    'n5-l02':'lessons/n5-l02', // 疑问词与助词: desk, asking/checking
    'n5-l03':'lessons/n5-l03', // 物品指示词: shopping street pointing
    'n5-l04':'lessons/n5-l04', // 地点指示词: town street places
    'n5-l05':'lessons/n5-l05', // 存在表达: houses in the morning
    'n5-l06':'lessons/n5-l06', // 日常动作: kitchen daily actions
    'n5-l07':'lessons/n5-l07', // 助词与て形: classroom basics
    'n5-l08':'lessons/n5-l08', // 形容词: describing vegetables
    'n5-l09':'lessons/n5-l09', // 好き・から: bakery, liked food
    'n5-l10':'lessons/n5-l10', // 数量词: counting at shops
    'n5-l11':'lessons/n5-l11', // 时间日程: morning schedule
    'n5-l12':'lessons/n5-l12', // 频率习惯: everyday street
    'n5-l13':'lessons/n5-l13', // 位置方位: neighbourhood layout
    'n5-l14':'lessons/n5-l14', // 交通路线: Osaka station
    'n5-l15':'lessons/n5-l15', // 正在进行: cooking in progress
    'n5-l16':'lessons/n5-l16', // 状态职业: factory work
    'n5-l17':'lessons/n5-l17', // 动作先后: desk routine order
    'n5-l18':'lessons/n5-l18', // 经验经历: Tokyo trip
    'n5-l19':'lessons/n5-l19', // 请求委托: library asking
    'n5-l20':'lessons/n5-l20', // 许可禁止: lecture hall rules
    'n5-l21':'lessons/n5-l21', // 义务不必: workplace duties
    'n5-l22':'lessons/n5-l22', // 能力: study room
    'n5-l23':'lessons/n5-l23', // 过去经验: Osaka trip
    'n5-l24':'lessons/n5-l24', // 给予接受: shop exchange
    'n5-l25':'lessons/n5-l25', // 条件假设: if it rains
    'n4-l01':'lessons/n4-l01', // 说明原因: desk explaining
    'n4-l02':'lessons/n4-l02', // 尝试样态: bakery tasting
    'n4-l03':'lessons/n4-l03', // 同时准备: kitchen preparation
    'n4-l04':'lessons/n4-l04', // 能力变化习惯: study room
    'n4-l05':'lessons/n4-l05', // 计划打算: evening planning
    'n4-l06':'lessons/n4-l06', // 可能形: classroom speaking
    'n4-l07':'lessons/n4-l07', // 被动: rainy street splash
    'n4-l08':'lessons/n4-l08', // 使役: factory leader directing
    'n4-l09':'lessons/n4-l09', // 使役被动: late-night report
    'n4-l10':'lessons/n4-l10', // 条件: sunny vs rainy street
    'n4-l11':'lessons/n4-l11', // てある/ていく/てくる: prepared meeting room
    'n4-l12':'lessons/n4-l12', // 传闻推测: shopping street storm clouds
    'n4-l13':'lessons/n4-l13', // 判断可能: station timetable
    'n4-l14':'lessons/n4-l14', // 引用转述: office phone message
    'n4-l15':'lessons/n4-l15', // 名词修饰: library books and photos
    'n4-l16':'lessons/n4-l16', // 名词化: painting by the river
    'n4-l17':'lessons/n4-l17', // 时间关系: station clock and train
    'n4-l18':'lessons/n4-l18', // 目的: sunrise coastal run
    'n4-l19':'lessons/n4-l19', // 恩惠授受: helping neighbor with bags
    'n4-l20':'lessons/n4-l20', // 比较: fruit market apples vs oranges
    'n4-l21':'lessons/n4-l21', // 动作阶段: bakery fresh bread
    'n4-l22':'lessons/n4-l22', // 意志: planning trip at desk with map
    'n4-l23':'lessons/n4-l23', // 自动他动: living room open window curtains
    'n4-l24':'lessons/n4-l24', // 敬语: office reception bowing
    'n4-l25':'lessons/n4-l25', // 综合应用: food factory morning meeting
  };
  const openLessonOriginal = window.openLesson;
  window.openLesson = function(lessonId,...args) {
    const result = openLessonOriginal.call(this,lessonId,...args);
    unlockDocumentScroll();
    showCourseDetail();
    const modalContent = document.getElementById('modalContent');
    if (modalContent) {
      modalContent.dataset.kotoTabsInstalled='0';
      const oldLego = modalContent.querySelector('.koto-lesson-lego-section');
      if(oldLego)oldLego.remove();
      const section=document.createElement('section');
      section.className='koto-lesson-lego-section';
      const heading=document.createElement('h3');heading.textContent='例句乐高拆解';
      const mount=document.createElement('div');mount.className='koto-lesson-lego-mount';
      section.append(heading,mount);
      v2Api?.mountLessonLegoInto(mount,lessonId);
      installCourseTabs(lessonId);
      const rowTitle=document.querySelector('.lesson[data-lesson-id="'+lessonId+'"] h3')?.textContent?.trim(); const titleText=rowTitle||(document.getElementById('modalTitle')?.textContent||'').trim();
      modalContent.querySelector('.koto-lesson-hero-img')?.remove();
      const heroKey=LESSON_HERO[lessonId];
      if(heroKey){
        const him=document.createElement('img');
        him.className='koto-lesson-hero-img';
        him.src='./images/'+heroKey+'.svg'; him.alt=''; him.loading='eager';
        modalContent.prepend(him);
      }
      if(titleText&&!modalContent.querySelector('.koto-course-title-head')){
        const th=document.createElement('div');th.className='koto-course-title-head';
        const m=String(lessonId).match(/^(n5|n4)-l(\d{2})$/);
        th.innerHTML='<p class="koto-eyebrow">'+(m?m[1].toUpperCase()+' · 第'+Number(m[2])+'课':'课程')+'</p><h2></h2>';
        th.querySelector('h2').textContent=titleText.replace(/^第\d+课[:：]?\s*/,'');
        const heroImg=modalContent.querySelector('.koto-lesson-hero-img'); if(heroImg)heroImg.after(th); else modalContent.prepend(th);
      }
      const grammarPanel=modalContent.querySelector('[data-course-panel="grammar"]');
      (grammarPanel||modalContent).prepend(section);
      const dialoguePanel=modalContent.querySelector('[data-course-panel="dialogue"]');
      if (dialoguePanel && !dialoguePanel.querySelector('.koto-lego-item')) {
        const dialogueMount=document.createElement('div');
        dialogueMount.className='koto-lesson-dialogue-lego';
        dialoguePanel.append(dialogueMount);
        v2Api?.mountLessonLegoInto(dialogueMount,lessonId);
        if (!dialogueMount.children.length) dialogueMount.remove();
      }
      showCourseDetail();
    }
    const detailModal=document.getElementById('modal');
    detailModal?.classList.add('koto-v2-course-modal');
    return result;
  };
  try { if (window.__KOTONOHA_TEST__) window.__KOTONOHA_TEST__.openLesson = window.openLesson; } catch (_) {}


  // ---- 统一复习队列 + 三练落盘 (2026-12-19) ----
  // 数据都在 jpStudyApp_v1 里 (跟备份走): trioResults 记三练每步对错,
  // reviewSchedule 记间隔重复排期。写入必须走 app.js 的 commitState
  // (window.KotonohaCommitState), 直接写 localStorage 会被下一次 save 覆盖。
  const REVIEW_DAY = 86400000;
  const REVIEW_CAP = 20;      // 每日队列上限, 不一次堆几百条吓人
  const REVIEW_WORD_FILL = 10; // 未掌握词汇每日最多补进队列的条数
  let reviewSession = null;    // {items, index, revealed, done}
  let reviewSignature = '';

  function readStudyState() {
    try { return JSON.parse(localStorage.getItem('jpStudyApp_v1') || '{}') || {}; } catch (_) { return {}; }
  }
  function commitStudy(mutator) {
    if (typeof window.KotonohaCommitState === 'function') return window.KotonohaCommitState(mutator);
    return false;
  }
  // 三练落盘: 每步 attempts/correct/lastCorrect, 答错的句子进复习队列,
  // 三步最近一次都对了就自动出队 (排期保留, 以后再错再回来)。
  function recordTrioResult(item, stepName, correct) {
    if (!item?.jp || !['listen','shadow','quiz'].includes(stepName)) return;
    const key = (item.lesson || '') + '|' + item.jp;
    commitStudy(state => {
      if (!state.trioResults || typeof state.trioResults !== 'object' || Array.isArray(state.trioResults)) state.trioResults = {};
      const rec = state.trioResults[key] || { jp: item.jp, cn: item.cn || '', lesson: item.lesson || '' };
      const step = rec[stepName] || { attempts: 0, correct: 0 };
      step.attempts += 1;
      if (correct) step.correct += 1;
      step.lastCorrect = !!correct;
      step.lastAt = new Date().toISOString();
      rec[stepName] = step;
      rec.updatedAt = step.lastAt;
      state.trioResults[key] = rec;
    });
    reviewSignature = '';
  }
  function reviewScheduleOf(state, id) {
    const sch = state.reviewSchedule?.[id];
    return sch && typeof sch === 'object' ? sch : null;
  }
  function reviewIsDue(state, id, now) {
    const sch = reviewScheduleOf(state, id);
    if (!sch || !sch.dueAt) return true; // 没排过期的错题/三练: 立即到期
    return Date.parse(sch.dueAt) <= now;
  }
  // 汇总四路: 课程错题 / 食品错题 / 三练答错句 / 词汇 (到期已掌握 + 未掌握补位)
  function buildReviewQueue() {
    const state = readStudyState();
    const now = Date.now();
    const items = [];
    Object.entries(state.courseWrong || {}).forEach(([key, x]) => {
      const id = 'course:' + key;
      if (reviewIsDue(state, id, now)) items.push({ id, kind: 'course', tag: '课程错题', title: x.question || '未命名题目', sub: x.selected ? '你的答案：' + x.selected : '', answer: x.answer || '', why: x.why || '' });
    });
    (state.industryWrong || []).filter(x => !x.reviewed).forEach(x => {
      const id = 'industry:' + x.id;
      if (reviewIsDue(state, id, now)) items.push({ id, kind: 'industry', tag: '食品错题', title: x.question || '未命名题目', sub: x.selected ? '你的答案：' + x.selected : '', answer: x.answer || '', why: x.why || '' });
    });
    (state.industryKnowledgeWrong || []).filter(x => !x.reviewed).forEach((x, i) => {
      const id = 'knowledge:' + (x.id || (x.session + ':' + x.q + ':' + i));
      if (reviewIsDue(state, id, now)) items.push({ id, kind: 'knowledge', tag: '食品知识', title: x.q || '未命名题目', sub: x.selected ? '你的答案：' + x.selected : '', answer: x.answer || '', why: x.why || '' });
    });
    const stepLabel = { listen: '听', shadow: '跟读', quiz: '小测' };
    Object.entries(state.trioResults || {}).forEach(([key, rec]) => {
      const failed = ['listen','shadow','quiz'].filter(k => rec?.[k] && rec[k].lastCorrect === false);
      if (!failed.length) return;
      const id = 'trio:' + key;
      if (reviewIsDue(state, id, now)) items.push({ id, kind: 'trio', tag: '听力三练', title: rec.jp || '', sub: '上次没过：' + failed.map(k => stepLabel[k]).join('、'), answer: rec.cn || '', why: '', jp: rec.jp || '', hideTitle: failed.includes('listen') });
    });
    const known = new Set(Array.isArray(state.known) ? state.known : []);
    const words = Array.isArray(window.KOTONOHA_WORDS) ? window.KOTONOHA_WORDS : [];
    // 已掌握但排期到期的词回来抽查
    words.forEach(w => {
      const id = 'word:' + w.id;
      const sch = reviewScheduleOf(state, id);
      if (known.has(w.id) && sch?.dueAt && Date.parse(sch.dueAt) <= now) {
        items.push({ id, kind: 'word', tag: '词汇抽查', title: w.jp, sub: w.kana || '', answer: w.zh || '', why: '', jp: w.ttsText || w.kana || w.jp, wordId: w.id });
      }
    });
    // 未掌握词补位: 按日期轮换起点, 每天换一批, 不永远是前十个
    const unknown = words.filter(w => !known.has(w.id) && reviewIsDue(state, 'word:' + w.id, now));
    const room = Math.max(0, Math.min(REVIEW_WORD_FILL, REVIEW_CAP - items.length));
    if (unknown.length && room > 0) {
      const daySeed = Math.floor(now / REVIEW_DAY);
      const start = unknown.length ? (daySeed * REVIEW_WORD_FILL) % unknown.length : 0;
      for (let i = 0; i < Math.min(room, unknown.length); i++) {
        const w = unknown[(start + i) % unknown.length];
        items.push({ id: 'word:' + w.id, kind: 'word', tag: '未掌握词汇', title: w.jp, sub: w.kana || '', answer: w.zh || '', why: '', jp: w.ttsText || w.kana || w.jp, wordId: w.id });
      }
    }
    return items.slice(0, REVIEW_CAP);
  }
  function reviewDueCount() {
    try { return buildReviewQueue().length; } catch (_) { return 0; }
  }
  function reviewNextDueText(state) {
    const future = Object.values(state.reviewSchedule || {}).map(s => Date.parse(s?.dueAt || '')).filter(t => t > Date.now()).sort((a, b) => a - b)[0];
    if (!future) return '';
    const d = new Date(future);
    return '下一次复习：' + (d.getMonth() + 1) + '月' + d.getDate() + '日。';
  }
  // 复习判定落盘: 记住了间隔翻倍 (1→3→7→14→30天), 还不熟明天再来。
  // 错题记住了同时清掉原错题记录 (同「标记已复习」), 词汇记住了进已掌握。
  function gradeReviewItem(item, remembered) {
    commitStudy(state => {
      if (!state.reviewSchedule || typeof state.reviewSchedule !== 'object' || Array.isArray(state.reviewSchedule)) state.reviewSchedule = {};
      const prev = state.reviewSchedule[item.id] || { intervalDays: 0, reps: 0, lapses: 0 };
      const interval = remembered ? Math.min(30, prev.intervalDays ? prev.intervalDays * 2 + 1 : 1) : 1;
      state.reviewSchedule[item.id] = {
        intervalDays: interval,
        reps: (prev.reps || 0) + (remembered ? 1 : 0),
        lapses: (prev.lapses || 0) + (remembered ? 0 : 1),
        lastResult: remembered ? 'remembered' : 'forgot',
        lastAt: new Date().toISOString(),
        dueAt: new Date(Date.now() + interval * REVIEW_DAY).toISOString()
      };
      if (!remembered) return;
      if (item.kind === 'course') {
        const key = item.id.slice('course:'.length);
        if (state.courseWrong) delete state.courseWrong[key];
        if (!state.courseWrongTombstones || typeof state.courseWrongTombstones !== 'object') state.courseWrongTombstones = {};
        state.courseWrongTombstones[key] = new Date().toISOString();
      } else if (item.kind === 'industry') {
        const rec = (state.industryWrong || []).find(x => 'industry:' + x.id === item.id);
        if (rec) rec.reviewed = true;
      } else if (item.kind === 'knowledge') {
        const rec = (state.industryKnowledgeWrong || []).find((x, i) => 'knowledge:' + (x.id || (x.session + ':' + x.q + ':' + i)) === item.id);
        if (rec) rec.reviewed = true;
      } else if (item.kind === 'word' && item.wordId) {
        if (!Array.isArray(state.known)) state.known = [];
        if (!state.known.includes(item.wordId)) state.known.push(item.wordId);
      }
    });
    reviewSignature = '';
  }
  function renderReviewQueue() {
    const mount = document.getElementById('koto-review-queue-mount');
    if (!mount || reviewSession) return;
    const items = buildReviewQueue();
    const signature = items.map(i => i.id).join(',') + '|' + reviewNextDueText(readStudyState());
    if (signature === reviewSignature && mount.dataset.rendered) return;
    reviewSignature = signature;
    mount.dataset.rendered = '1';
    mount.replaceChildren();
    if (!items.length) {
      const p = document.createElement('p');
      p.className = 'koto-review-empty';
      p.textContent = '今日の復習は完了です。' + reviewNextDueText(readStudyState());
      mount.append(p);
      return;
    }
    const counts = {};
    items.forEach(i => { counts[i.tag] = (counts[i.tag] || 0) + 1; });
    const summary = document.createElement('p');
    summary.className = 'koto-review-summary';
    summary.textContent = '今日到期 ' + items.length + ' 条：' + Object.entries(counts).map(([k, v]) => k + ' ' + v).join(' · ');
    const start = document.createElement('button');
    start.type = 'button';
    start.className = 'koto-review-start';
    start.textContent = '復習を始める';
    start.addEventListener('click', () => {
      reviewSession = { items: buildReviewQueue(), index: 0, revealed: false, remembered: 0 };
      renderReviewCard();
    });
    mount.append(summary, start);
  }
  function renderReviewCard() {
    const mount = document.getElementById('koto-review-queue-mount');
    if (!mount || !reviewSession) return;
    const { items, index } = reviewSession;
    mount.replaceChildren();
    if (index >= items.length) {
      const p = document.createElement('p');
      p.className = 'koto-review-empty';
      p.textContent = '復習完了：' + items.length + ' 条，记住 ' + reviewSession.remembered + ' 条。' + reviewNextDueText(readStudyState());
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'koto-review-start is-ghost';
      back.textContent = '閉じる';
      back.addEventListener('click', () => { reviewSession = null; reviewSignature = ''; renderReviewQueue(); });
      mount.append(p, back);
      return;
    }
    const item = items[index];
    const card = document.createElement('div');
    card.className = 'koto-review-card';
    const head = document.createElement('div');
    head.className = 'koto-review-head';
    const tag = document.createElement('span');
    tag.className = 'koto-review-tag';
    tag.textContent = item.tag;
    const pos = document.createElement('span');
    pos.className = 'koto-review-pos';
    pos.textContent = (index + 1) + ' / ' + items.length;
    head.append(tag, pos);
    card.append(head);
    const title = document.createElement('p');
    title.className = 'koto-review-title';
    title.textContent = (item.hideTitle && !reviewSession.revealed) ? '先听一遍，这句话是什么意思？' : item.title;
    card.append(title);
    if (item.sub) {
      const sub = document.createElement('p');
      sub.className = 'koto-review-sub';
      sub.textContent = item.sub;
      card.append(sub);
    }
    if (item.jp) {
      const play = document.createElement('button');
      play.type = 'button';
      play.className = 'koto-review-play';
      play.textContent = '▶ 播放原声';
      play.dataset.trioLabel = '▶ 播放原声';
      play.addEventListener('click', () => {
        loadTrioManifest().then(() => playTrioDirect(item.jp, play, () => { play.textContent = '音频没播出来，再点一次。'; }));
      });
      card.append(play);
    }
    if (!reviewSession.revealed) {
      const reveal = document.createElement('button');
      reveal.type = 'button';
      reveal.className = 'koto-review-start';
      reveal.textContent = '答えを見る';
      reveal.addEventListener('click', () => { reviewSession.revealed = true; renderReviewCard(); });
      card.append(reveal);
    } else {
      const answer = document.createElement('p');
      answer.className = 'koto-review-answer';
      answer.textContent = item.answer || '（无答案记录）';
      card.append(answer);
      if (item.why) {
        const why = document.createElement('p');
        why.className = 'koto-review-why';
        why.textContent = item.why;
        card.append(why);
      }
      const row = document.createElement('div');
      row.className = 'koto-review-grade';
      const forgot = document.createElement('button');
      forgot.type = 'button';
      forgot.className = 'koto-review-forgot';
      forgot.textContent = 'まだ · 明天再来';
      forgot.addEventListener('click', () => { gradeReviewItem(item, false); reviewSession.index += 1; reviewSession.revealed = false; renderReviewCard(); });
      const remembered = document.createElement('button');
      remembered.type = 'button';
      remembered.className = 'koto-review-remembered';
      remembered.textContent = '覚えた';
      remembered.addEventListener('click', () => { gradeReviewItem(item, true); reviewSession.remembered += 1; reviewSession.index += 1; reviewSession.revealed = false; renderReviewCard(); });
      row.append(forgot, remembered);
      card.append(row);
    }
    const quit = document.createElement('button');
    quit.type = 'button';
    quit.className = 'koto-review-quit';
    quit.textContent = '先停一下';
    quit.addEventListener('click', () => { stopTrioDirectAudio(); reviewSession = null; reviewSignature = ''; renderReviewQueue(); });
    card.append(quit);
    mount.append(card);
  }

  let readingMemorySig='';
  const decorateReadingMemoryRows=()=>{
    const memory=readReadingMemory();
    const sig=JSON.stringify(memory);
    if(sig===readingMemorySig)return;
    readingMemorySig=sig;
    document.querySelectorAll('[data-koto-view="learn"] [data-koto-open^="essay-"]').forEach(row=>{
      const label=readingStatusLabel(memory,essayToArticleId(row.dataset.kotoOpen));
      const main=row.querySelector('.koto-row-main'); if(!main)return;
      let span=main.querySelector('.koto-reading-status');
      if(!label){span?.remove();return;}
      if(!span){span=document.createElement('span');main.append(span);}
      span.className='koto-reading-status'+(label.includes('✓')?' is-done':'');
      if(span.textContent!==label)span.textContent=label;
    });
  };
  const syncShellSummary = () => {
    const timer = document.getElementById('timer')?.textContent?.trim();
    const mastered = document.getElementById('myKnown')?.textContent?.trim();
    const due = String(reviewDueCount());
    renderReviewQueue();
    decorateReadingMemoryRows();
    const resume = document.getElementById('homeResumeTitle')?.textContent?.trim();
    // 只在文本真变时写 DOM: 每秒无条件 textContent 会让计时胶囊逐秒重绘
    const setText = (id, value) => { const el = document.getElementById(id); if (el && value && el.textContent !== value) el.textContent = value; };
    const hm = timer ? timer.replace(/^(\d+):(\d+):\d+$/,'$1:$2') : '';
    setText('koto-timer-display', hm);
    syncTimerPill();
    setText('koto-me-mastered', mastered);
    setText('koto-me-due', due);
    const masteredNum=parseInt(mastered,10);
    if(Number.isFinite(masteredNum)){
      const total=(window.KOTONOHA_WORDS||[]).length||446;
      const pct=total?Math.min(100,Math.round(masteredNum/total*100)):0;
      const fill=document.getElementById('koto-me-progress-fill');
      const track=document.getElementById('koto-me-progress-track');
      if(fill&&fill.style.width!==pct+'%')fill.style.width=pct+'%';
      if(track){track.setAttribute('aria-valuemax',String(total));track.setAttribute('aria-valuenow',String(masteredNum));}
      setText('koto-me-progress-text', masteredNum+' / '+total+' · '+pct+'%');
    }
    setText('koto-continue-title', resume);
    const m=(resume||'').match(/第(\d+)[课課]/);
    const meta=document.getElementById('koto-continue-meta');
    const pos=document.getElementById('koto-continue-pos');
    const bar=document.getElementById('koto-continue-progress');
    if(m&&meta&&!meta.dataset.done){
      const n=Number(m[1]); const lessonId='n5-l'+String(n).padStart(2,'0');
      const rows=(v2Api?.datasets?.legoExamples||[]).filter(r=>r.lesson===lessonId);
      const gp=rows[0]?.grammar_point||'';
      meta.textContent=(gp?gp+' · ':'')+'文法 + 例句 '+rows.length+' 题';
      if(pos)pos.textContent='第'+n+'课 / 全25课';
      if(bar)bar.style.width=Math.round(n/25*100)+'%';
      if(rows.length)meta.dataset.done='1';
    }
  };
  syncShellSummary();
  window.setInterval(syncShellSummary, 1000);

  // 首页日期胶囊 (Quinn 2026-12-23): 动态当天日期星期+整行读音, 点按同步发声
  // (iOS 须在点击手势内同步触发 speechSynthesis, 不走异步引擎超时路径)
  const now=new Date();
  const weekdays=['日曜日','月曜日','火曜日','水曜日','木曜日','金曜日','土曜日'];
  const weekdayKana=['にちようび','げつようび','かようび','すいようび','もくようび','きんようび','どようび'];
  const monthKana=['いちがつ','にがつ','さんがつ','しがつ','ごがつ','ろくがつ','しちがつ','はちがつ','くがつ','じゅうがつ','じゅういちがつ','じゅうにがつ'];
  const dayKana=['ついたち','ふつか','みっか','よっか','いつか','むいか','なのか','ようか','ここのか','とおか','じゅういちにち','じゅうににち','じゅうさんにち','じゅうよっか','じゅうごにち','じゅうろくにち','じゅうしちにち','じゅうはちにち','じゅうくにち','はつか','にじゅういちにち','にじゅうににち','にじゅうさんにち','にじゅうよっか','にじゅうごにち','にじゅうろくにち','にじゅうしちにち','にじゅうはちにち','にじゅうくにち','さんじゅうにち','さんじゅういちにち'];
  const dateMain=(now.getMonth()+1)+'月'+now.getDate()+'日・'+weekdays[now.getDay()];
  const dateKana=monthKana[now.getMonth()]+' '+dayKana[now.getDate()-1]+'・'+weekdayKana[now.getDay()];
  const dateMainEl=document.getElementById('koto-date-main');
  const dateKanaEl=document.getElementById('koto-date-kana');
  if(dateMainEl)dateMainEl.textContent=dateMain;
  if(dateKanaEl)dateKanaEl.textContent=dateKana;
  const dateCapsule=document.getElementById('koto-date-capsule');
  if(dateCapsule){
    dateCapsule.setAttribute('aria-label',dateMain+' '+dateKana);
    dateCapsule.addEventListener('click',()=>{
      try{
        if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return;
        window.speechSynthesis.cancel();
        const u=new SpeechSynthesisUtterance(dateKana.replace('・','、'));
        u.lang='ja-JP'; u.rate=0.9;
        const voice=(window.speechSynthesis.getVoices()||[]).find(v=>/^ja([-_]|$)/i.test(v.lang||''));
        if(voice)u.voice=voice;
        window.speechSynthesis.speak(u);
      }catch(e){}
    });
  }


  const learnSearch=document.getElementById('koto-learn-search');
  learnSearch?.addEventListener('input',()=>{
    const q=learnSearch.value.trim().toLowerCase();
    document.querySelectorAll('[data-koto-view="learn"] .koto-row').forEach(row=>{
      row.hidden=!!q&&!(row.textContent||'').toLowerCase().includes(q);
    });
  });

  // global search: words / kana / lessons / readings
  const searchOverlay=document.getElementById('koto-search-overlay');
  const searchInput=document.getElementById('koto-search-input');
  const searchResults=document.getElementById('koto-search-results');
  document.getElementById('koto-search-close')?.addEventListener('click',()=>{if(searchOverlay)searchOverlay.hidden=true;});
  searchOverlay?.addEventListener('click',e=>{if(e.target===searchOverlay)searchOverlay.hidden=true;});
  const kanaIndex='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ'.split('');
  const runSearch=()=>{
    const q=(searchInput?.value||'').trim().toLowerCase(); if(!searchResults)return;
    searchResults.innerHTML='';
    if(!q){searchResults.innerHTML='<p class="koto-row-sub">输入关键词，单词 / 假名 / 短文 / 课程都能找。</p>';return;}
    const add=(label,title,sub,fn)=>{const b=document.createElement('button');b.type='button';b.className='koto-search-item';b.innerHTML='<span class="koto-search-kind"></span><span class="koto-search-main"><b></b><small></small></span>';b.querySelector('.koto-search-kind').textContent=label;b.querySelector('b').textContent=title;b.querySelector('small').textContent=sub;b.addEventListener('click',()=>{searchOverlay.hidden=true;fn();});searchResults.append(b);};
    (window.KOTONOHA_WORDS||[]).filter(w=>[w.jp,w.kana,w.zh].some(x=>String(x||'').toLowerCase().includes(q))).slice(0,12).forEach(w=>add('词汇',w.jp+'（'+(w.kana||'')+'）',w.zh||'',()=>{v2Api?.showView('practice');document.querySelector('[data-ptab="vocab"]')?.click();const lt=document.getElementById('vocabLessonToggle');if(lt&&lt.getAttribute('aria-pressed')==='true')lt.click();const inp=document.getElementById('search');if(inp){inp.value=w.jp;inp.dispatchEvent(new Event('input',{bubbles:true}));}}));
    kanaIndex.filter(k=>k.includes(q)).slice(0,5).forEach(k=>add('假名',k,'五十音 · 点读发音',()=>openLegacyRoute('kana')));
    document.querySelectorAll('#lessonList .lesson, #n4LessonList .lesson').forEach(row=>{if((row.textContent||'').toLowerCase().includes(q))add('课程',row.textContent.trim().slice(0,40),'课程内页',()=>{v2Api?.showView('course');row.click();});});
    [['01 JR大阪駅・車内アナウンス','essay-01-osaka','車内アナウンス'],['02 JR東京駅・車内アナウンス','essay-02-tokyo','車内アナウンス'],['03 八百屋・朝の商店街','essay-03-yaoya','文化・美食'],['04 コンビニ・夜のおにぎりとおでん','essay-04-konbini','文化・美食'],['05 スーパー・半額のお弁当とウーロン茶','essay-05-supermarket','文化・美食'],['06 魚屋・新鮮なまぐろと鮭の刺身','essay-06-sakana','文化・美食'],['07 牛丼屋・牛丼と味噌汁','essay-07-gyudon','文化・美食'],['08 中華料理屋・チャーハンと餃子','essay-08-chuka','文化・美食'],['09 洋食屋・カツカレーとサラダ','essay-09-curry','文化・美食'],['10 寿司屋・まぐろとえびの寿司','essay-10-sushi','文化・美食'],['11 ラーメン屋・しょうゆラーメンと味玉','essay-11-ramen','文化・美食'],['12 居酒屋・焼き鳥と生ビール','essay-12-izakaya','文化・美食'],['13 東京・浅草と雷門','essay-13-tokyo','旅行・街歩き'],['14 大阪・道頓堀とたこ焼き','essay-14-osaka','旅行・街歩き'],['15 京都・雨の祇園と抹茶','essay-15-kyoto','旅行・街歩き'],['16 奈良・秋の奈良公園と鹿','essay-16-nara','旅行・街歩き'],['17 神戸・夏の港と海','essay-17-kobe','旅行・街歩き'],['18 名古屋・冬の名古屋城と味噌うどん','essay-18-nagoya','旅行・街歩き'],['19 おうちごはん・豚足とカニと青菜','essay-19-ouchigohan','文化・美食'],['20 電車に乗る・春日部へ行く','essay-20-densha','旅行・街歩き'],['21 ホテルにチェックインする','essay-21-hotel','旅行・街歩き'],['22 日本で試験を受ける','essay-22-shiken','旅行・街歩き'],['23 食品工場の一日','essay-23-kojo','仕事・日常'],['24 やさしい・朝起きる','essay-24-asa','日常・やさしい'],['25 やさしい・ご飯を食べる','essay-25-gohan','日常・やさしい'],['26 やさしい・買い物をする','essay-26-kaimono','日常・やさしい'],['27 やさしい・夜、寝る','essay-27-yoru','日常・やさしい'],['28 やさしい・公園を散歩する','essay-28-koen','日常・やさしい'],['29 やさしい・コンビニへ行く','essay-29-konbini','日常・やさしい'],['30 やさしい・料理を作る','essay-30-ryori','日常・やさしい'],['31 やさしい・電車に乗る','essay-31-densha-easy','日常・やさしい'],['32 やさしい・雨の日','essay-32-ame','日常・やさしい'],['33 やさしい・友達と話す','essay-33-tomodachi','日常・やさしい'],['34 やさしい・部屋を掃除する','essay-34-heya','日常・やさしい'],['35 やさしい・休みの日','essay-35-yasumi','日常・やさしい']].filter(([t])=>t.toLowerCase().includes(q)||'短文'.includes(q)).forEach(([t,target,cat])=>add('短文',t,cat,()=>document.querySelector('[data-koto-open="'+target+'"]')?.click()));
    if(!searchResults.children.length)searchResults.innerHTML='<p class="koto-row-sub">没找到。换个词试试。</p>';
  };
  searchInput?.addEventListener('input',runSearch);
  if (v2Api) window.KOTONOHA_V2 = v2Api;
  resolveBridgeReady(true);

  // 直达链接 (Quinn 2026-12-19: iPhone 静音键/拍照键快捷指令):
  // ?open=library -> 短文图书馆, ?open=reading01/02/03 -> 01 大阪/02 东京/03 八百屋.
  // 处理后去掉参数, 之后刷新仍按规矩回首页.
  const deepLink = new URLSearchParams(window.location.search).get('open');
  const deepRoutes = { library: 'reading-library', reading01: 'essay-01-osaka', reading02: 'essay-02-tokyo', reading03: 'essay-03-yaoya', reading04: 'essay-04-konbini', reading05: 'essay-05-supermarket', reading06: 'essay-06-sakana', reading07: 'essay-07-gyudon', reading08: 'essay-08-chuka', reading09: 'essay-09-curry', reading10: 'essay-10-sushi', reading11: 'essay-11-ramen', reading12: 'essay-12-izakaya', reading13: 'essay-13-tokyo', reading14: 'essay-14-osaka', reading15: 'essay-15-kyoto', reading16: 'essay-16-nara', reading17: 'essay-17-kobe', reading18: 'essay-18-nagoya', reading19: 'essay-19-ouchigohan', reading20: 'essay-20-densha', reading21: 'essay-21-hotel', reading22: 'essay-22-shiken', reading23: 'essay-23-kojo', reading24: 'essay-24-asa', reading25: 'essay-25-gohan', reading26: 'essay-26-kaimono', reading27: 'essay-27-yoru', reading28: 'essay-28-koen', reading29: 'essay-29-konbini', reading30: 'essay-30-ryori', reading31: 'essay-31-densha-easy', reading32: 'essay-32-ame', reading33: 'essay-33-tomodachi', reading34: 'essay-34-heya', reading35: 'essay-35-yasumi' };
  if (deepRoutes[deepLink]) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('open');
    window.history.replaceState(null, '', cleanUrl);
    openLegacyRoute(deepRoutes[deepLink]);
  }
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