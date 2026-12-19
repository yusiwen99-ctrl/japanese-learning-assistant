/* =========================================================
 * 言和・ことのは / KOTONOHA 全站改版 v2 配置与数据挂载
 * 1. 天气固定取大阪（Quinn 2026-12-19 拍板），不请求定位
 * 2. 直接读取两份现成 JSON，不编造填充
 * ========================================================= */
export const KOTONOHA_CONFIG = {
  // 天气固定取大阪，不用定位（免弹窗、免定位失败静默回退）
  weatherMode: 'osaka',
  // 首页主图共 5 张：晴天 hero-day / 阴天 hero-cloudy / 下雨 hero-rain /
  // 下雪 hero-snow / 晚上 hero-night（同一条住宅街，红邮筒为锚点）
  heroImagesReady: true,
  osakaCoords: { lat: 34.6937, lon: 135.5023 },

  // 两份现成 JSON 路径（由 ChatGPT 直接从交付文件入库）
  dataUrls: {
    legoExamples: './data/例句乐高标注.json',
    guideN5: './data/防懵锦囊-N5-25课.json'
  },

  // 短文取舍：只保留 01、02 两篇电车アナウンス
  keptEssays: ['01-osaka', '02-tokyo'],

  // 问候语按时段；主图初始/兜底：晚上（19–5 点）夜景图，白天先晴天图，
  // 大阪天气回来后再换阴/雨/雪（夜里不换，夜景优先）
  heroByHour(hour) {
    const greeting = hour >= 5 && hour < 9 ? 'おはようございます'
      : hour >= 9 && hour < 17 ? 'こんにちは' : 'こんばんは';
    const key = (hour >= 19 || hour < 5) ? 'hero-night' : 'hero-day';
    return { key, greeting };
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
// 白天按天气换图（晴/阴/雨/雪），夜里保持夜景图、天气行照常显示；
// 请求失败静默回退到 heroByHour 的初始图，不报错不留空。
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
    const isNight = base.key === 'hero-night';

    let weatherKey, weatherLine;
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) {
      weatherKey = 'hero-rain';   weatherLine = `大阪は雨ですね・${temp}°C`;
    } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
      weatherKey = 'hero-snow';   weatherLine = `大阪は雪ですね・${temp}°C`;
    } else if ([2, 3, 45, 48].includes(code)) {
      weatherKey = 'hero-cloudy'; weatherLine = `大阪は曇りですね・${temp}°C`;
    } else {
      weatherKey = 'hero-day';    weatherLine = `大阪はいい天気ですね・${temp}°C`;
    }
    return { key: isNight ? 'hero-night' : weatherKey, greeting: base.greeting, weatherLine };
  } catch {
    return { ...base, weatherLine: '' };
  }
}
