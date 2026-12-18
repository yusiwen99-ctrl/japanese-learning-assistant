/* =========================================================
 * 言和・ことのは / KOTONOHA 全站改版 v2 配置与数据挂载
 * 1. 天气查询取向为单一配置项（默认取当地 local）
 * 2. 直接读取两份现成 JSON，不编造填充
 * ========================================================= */
export const KOTONOHA_CONFIG = {
  // 天气取向：'local'（默认取当地）| 'osaka'（固定取大阪）
  weatherMode: 'local',
  // 首页七张主图尚未入库；图片齐了改 true，避免请求不存在的 hero 图。
  heroImagesReady: true,
  osakaCoords: { lat: 34.6937, lon: 135.5023 },

  // 两份现成 JSON 路径（由 ChatGPT 直接从交付文件入库）
  dataUrls: {
    legoExamples: './data/例句乐高标注.json',
    guideN5: './data/防懵锦囊-N5-25课.json'
  },

  // 短文取舍：只保留 01、02 两篇电车アナウンス
  keptEssays: ['01-osaka', '02-tokyo'],

  // 四时段主图与问候语
  heroByHour(hour) {
    if (hour >= 5 && hour < 9)   return { key: 'hero-morning', greeting: 'おはようございます' };
    if (hour >= 9 && hour < 17)  return { key: 'hero-day',     greeting: 'こんにちは' };
    if (hour >= 17 && hour < 19) return { key: 'hero-evening', greeting: 'こんばんは' };
    return                              { key: 'hero-night',   greeting: 'こんばんは' };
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

// 首页天气层（Open-Meteo，失败时静默回退到纯时间模式，不报错不留空）
export async function resolveHeroWeather(now = new Date()) {
  const base = KOTONOHA_CONFIG.heroByHour(now.getHours());
  try {
    let lat = KOTONOHA_CONFIG.osakaCoords.lat;
    let lon = KOTONOHA_CONFIG.osakaCoords.lon;

    if (KOTONOHA_CONFIG.weatherMode === 'local' && navigator.geolocation) {
      const pos = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3500 })
      );
      lat = pos.coords.latitude;
      lon = pos.coords.longitude;
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const fetchTimer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (fetchTimer) clearTimeout(fetchTimer);
    if (!res.ok) return { ...base, weatherLine: '' };

    const data = await res.json();
    const code = data?.current_weather?.weathercode;
    const temp = Math.round(data?.current_weather?.temperature ?? 0);

    if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
      return { key: 'hero-rain', greeting: base.greeting, weatherLine: `今日は雨ですね・${temp}°C` };
    }
    if ([71, 73, 75, 77, 85, 86].includes(code)) {
      return { key: 'hero-snow', greeting: base.greeting, weatherLine: `今日は雪ですね・${temp}°C` };
    }
    if ([2, 3, 45, 48].includes(code)) {
      return { key: 'hero-cloudy', greeting: base.greeting, weatherLine: `今日は曇りですね・${temp}°C` };
    }
    return { ...base, weatherLine: `今日はいい天気ですね・${temp}°C` };
  } catch {
    return { ...base, weatherLine: '' };
  }
}