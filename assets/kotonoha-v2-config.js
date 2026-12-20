/* =========================================================
 * 言和・ことのは / KOTONOHA 全站改版 v2 配置与数据挂载
 * 1. 天气固定取大阪（Quinn 2026-12-19 拍板），不请求定位
 * 2. 直接读取两份现成 JSON，不编造填充
 * ========================================================= */
// 本次打开抽中的主图（模块级缓存，保证初始图与天气回来后是同一张）
let pickedHeroKey = null;
function pickRandomHeroKey(pool) {
  if (pickedHeroKey && pool.includes(pickedHeroKey)) return pickedHeroKey;
  let last = null;
  try { last = localStorage.getItem('kotonoha.hero.last.v1'); } catch {}
  const candidates = pool.filter(k => k !== last);
  const list = candidates.length ? candidates : pool;
  pickedHeroKey = list[Math.floor(Math.random() * list.length)];
  try { localStorage.setItem('kotonoha.hero.last.v1', pickedHeroKey); } catch {}
  return pickedHeroKey;
}

export const KOTONOHA_CONFIG = {
  // 天气固定取大阪，不用定位（免弹窗、免定位失败静默回退）
  weatherMode: 'osaka',
  // 首页主图随机池共 23 张（Quinn 2026-12-19：一张图看腻了，随机多图）：
  // 原住宅街 5 张（晴/阴/雨/雪/夜）+ 新 8 张不同地点（商店街/海边/樱花公园/
  // 车站/稻田/红叶河/河边小镇黄昏/夜晚街道）+ 推荐地点 4 张（镰仓海边列车/
  // 北海道雪/涩谷十字路口/富士山湖畔）+ 2026-12-21 地标与大学 6 张
  // （东京塔/浅草雷门/大阪城/京都五重塔/大学银杏大道/大学图书馆草坪，
  // 大学借氛围不借名头、无校名校徽）。每次打开随机一张，
  // 且不与上次重复；天气行仍固定大阪，主图不再绑定天气/时段。
  heroImagesReady: true,
  heroPool: [
    'hero-day', 'hero-cloudy', 'hero-rain', 'hero-snow', 'hero-night',
    'hero-shotengai', 'hero-seaside', 'hero-park', 'hero-station',
    'hero-ricefield', 'hero-autumn-river', 'hero-riverside-dusk', 'hero-night-street',
    'hero-kamakura', 'hero-hokkaido-snow', 'hero-shibuya', 'hero-fuji',
    'hero-tokyo-tower', 'hero-asakusa', 'hero-osaka-castle', 'hero-kyoto-pagoda',
    'hero-university-ginkgo', 'hero-university-library'
  ],
  osakaCoords: { lat: 34.6937, lon: 135.5023 },

  // 两份现成 JSON 路径（由 ChatGPT 直接从交付文件入库）
  dataUrls: {
    legoExamples: './data/例句乐高标注.json',
    guideN5: './data/防懵锦囊-N5-25课.json'
  },

  // 短文取舍：只保留 01、02 两篇电车アナウンス
  keptEssays: ['01-osaka', '02-tokyo'],

  // 问候语按时段；主图每次打开从随机池抽一张（同一次打开只抽一次，
  // 天气异步回来不换图，避免闪跳），并避开上次那张。
  heroByHour(hour) {
    const greeting = hour >= 5 && hour < 9 ? 'おはようございます'
      : hour >= 9 && hour < 17 ? 'こんにちは' : 'こんばんは';
    return { key: pickRandomHeroKey(this.heroPool), greeting };
  }
};

// 加载两份现成 JSON（原样返回，不做数据改写或编造）
export async function loadKotonohaDatasets() {
  const [legoRes, guideRes, vocabWords] = await Promise.all([
    fetch(KOTONOHA_CONFIG.dataUrls.legoExamples),
    fetch(KOTONOHA_CONFIG.dataUrls.guideN5),
    // 振假名词典来源；失败不阻塞启动（无词典时例句不加标注）
    fetch('./vocabulary.json').then(r => r.ok ? r.json() : []).catch(() => [])
  ]);
  if (!window.KOTONOHA_WORDS && Array.isArray(vocabWords)) window.KOTONOHA_WORDS = vocabWords;

  if (!legoRes.ok) throw new Error('例句乐高标注.json 加载失败');
  if (!guideRes.ok) throw new Error('防懵锦囊-N5-25课.json 加载失败');

  const legoExamples = await legoRes.json();
  const guideN5 = await guideRes.json();
  return { legoExamples, guideN5 };
}

// 首页天气层：固定大阪（Open-Meteo），不请求定位。
// 只更新天气行，主图保持本次打开随机抽中的那张（不绑定天气）；
// 请求失败静默回退，天气行留空、不报错。
export async function resolveHeroWeather(now = new Date()) {
  const base = KOTONOHA_CONFIG.heroByHour(now.getHours());
  try {
    const { lat, lon } = KOTONOHA_CONFIG.osakaCoords;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const fetchTimer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (fetchTimer) clearTimeout(fetchTimer);
    if (!res.ok) return { ...base, weatherLine: '' };

    const data = await res.json();
    const code = data?.current_weather?.weathercode;
    const temp = Math.round(data?.current_weather?.temperature ?? 0);

    let weatherLine;
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) {
      weatherLine = `大阪は雨ですね・${temp}°C`;
    } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
      weatherLine = `大阪は雪ですね・${temp}°C`;
    } else if ([2, 3, 45, 48].includes(code)) {
      weatherLine = `大阪は曇りですね・${temp}°C`;
    } else {
      weatherLine = `大阪はいい天気ですね・${temp}°C`;
    }
    return { key: base.key, greeting: base.greeting, weatherLine };
  } catch {
    return { ...base, weatherLine: '' };
  }
}
