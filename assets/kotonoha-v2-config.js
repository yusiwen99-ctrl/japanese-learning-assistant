/* =========================================================
 * 言和・ことのは / KOTONOHA 全站改版 v2 配置与数据挂载
 * 1. 天气固定取大阪（Quinn 2026-12-19 拍板），不请求定位
 * 2. 直接读取两份现成 JSON，不编造填充
 * ========================================================= */
// 本次打开抽中的主图（模块级缓存，保证初始图与天气回来后是同一张，
// 切页不换；刷新/重新打开才抽下一张）
let pickedHeroKey = null;
// 洗牌袋（Quinn 2026-12-21 真机反馈：只避上次一张，刷新几次会跳回
// 刚刚出现过的图）：整池洗牌排成队列，一张张抽，全部轮完一遍才
// 重新洗牌，轮内绝不重复。localStorage 存剩余队列+当前图+池快照；
// 池变化时新图洗入剩余队列、已删的图从队列剔除，不用等下一轮。
const HERO_BAG_KEY = 'kotonoha.hero.bag.v1';
function shuffleHeroKeys(keys) {
  const list = [...keys];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function pickRandomHeroKey(pool) {
  if (pickedHeroKey && pool.includes(pickedHeroKey)) return pickedHeroKey;
  if (!pool.length) return null;
  let state = null;
  try { state = JSON.parse(localStorage.getItem(HERO_BAG_KEY) || 'null'); } catch {}
  let queue = [];
  let current = null;
  // 最近抽过的图（冷却名单）：新一轮洗牌时把它们排到后半段，
  // 避免上一轮靠后出现的图在下一轮开头又跳回来
  let recent = [];
  if (state && Array.isArray(state.queue)) {
    // 剔旧图：队列只留还在池里的、去重、且不含当前图
    current = pool.includes(state.current) ? state.current : null;
    queue = [...new Set(state.queue.filter(k => pool.includes(k) && k !== current))];
    recent = [...new Set((Array.isArray(state.recent) ? state.recent : [])
      .filter(k => pool.includes(k)))];
    // 补新图：池快照里没有的图是新加的，洗入剩余队列随机位置
    const known = new Set(Array.isArray(state.pool) ? state.pool : []);
    const added = pool.filter(k => !known.has(k) && k !== current && !queue.includes(k));
    if (added.length) queue = shuffleHeroKeys([...queue, ...added]);
  } else {
    // 首次/旧版迁移：把旧逻辑记的上次那张排到本轮最后，
    // 保证升级后第一张不跟上次撞、本轮仍是整池轮完
    let last = null;
    try { last = localStorage.getItem('kotonoha.hero.last.v1'); } catch {}
    current = pool.includes(last) ? last : null;
    recent = current ? [current] : [];
    queue = shuffleHeroKeys(pool.filter(k => k !== current));
    if (current) queue.push(current);
  }
  if (!queue.length) {
    // 一轮抽完：整池重新洗牌，冷却名单（最近约半池）排后半段，
    // 任意一张至少隔约半池张数才再出现，轮次交界也不连撞
    const cool = new Set(recent.slice(-Math.min(11, pool.length - 1)));
    queue = [
      ...shuffleHeroKeys(pool.filter(k => !cool.has(k))),
      ...shuffleHeroKeys(pool.filter(k => cool.has(k)))
    ];
  }
  pickedHeroKey = queue.shift();
  recent = [...recent.filter(k => k !== pickedHeroKey), pickedHeroKey].slice(-11);
  try {
    localStorage.setItem(HERO_BAG_KEY, JSON.stringify({ queue, current: pickedHeroKey, pool: [...pool], recent }));
    localStorage.setItem('kotonoha.hero.last.v1', pickedHeroKey);
  } catch {}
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
  // 大学借氛围不借名头、无校名校徽）。洗牌袋轮换：
  // 23 张全部轮完一遍才重复，刷新抽下一张、切页不换；天气行仍固定大阪，主图不再绑定天气/时段。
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
    guideN5: './data/防懵锦囊-N5-25课.json',
    guideN4: './data/防懵锦囊-N4-25课.json'
  },

  // 短文取舍：只保留 01、02 两篇电车アナウンス
  keptEssays: ['01-osaka', '02-tokyo'],

  // 问候语按时段；主图每次打开从洗牌袋抽下一张（同一次打开只抽一次，
  // 天气异步回来不换图、切页不换，避免闪跳），整池轮完才重复。
  heroByHour(hour) {
    const greeting = hour >= 5 && hour < 9 ? 'おはようございます'
      : hour >= 9 && hour < 17 ? 'こんにちは' : 'こんばんは';
    return { key: pickRandomHeroKey(this.heroPool), greeting };
  }
};

// 加载两份现成 JSON（原样返回，不做数据改写或编造）
export async function loadKotonohaDatasets() {
  const [legoRes, guideRes, guideN4Res, vocabWords] = await Promise.all([
    fetch(KOTONOHA_CONFIG.dataUrls.legoExamples),
    fetch(KOTONOHA_CONFIG.dataUrls.guideN5),
    fetch(KOTONOHA_CONFIG.dataUrls.guideN4),
    // 振假名词典来源；失败不阻塞启动（无词典时例句不加标注）
    fetch('./vocabulary.json').then(r => r.ok ? r.json() : []).catch(() => [])
  ]);
  if (!window.KOTONOHA_WORDS && Array.isArray(vocabWords)) window.KOTONOHA_WORDS = vocabWords;

  if (!legoRes.ok) throw new Error('例句乐高标注.json 加载失败');
  if (!guideRes.ok) throw new Error('防懵锦囊-N5-25课.json 加载失败');
  if (!guideN4Res.ok) throw new Error('防懵锦囊-N4-25课.json 加载失败');

  const legoExamples = await legoRes.json();
  const guideN5 = await guideRes.json();
  const guideN4 = await guideN4Res.json();
  return { legoExamples, guideN5, guideN4 };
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
