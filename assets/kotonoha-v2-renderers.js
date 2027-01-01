/* =========================================================
 * 通用渲染器（v2.1 安全转义版）：
 * - 新增 escapeHtml()，防止 JSON 字段内容被当作 HTML 执行
 * - renderLegoSentence：读取 例句乐高标注.json
 * - mountGuideN5：读取 防懵锦囊-N5-25课.json（旧 10 课已删除）
 * - mountParticleWall：12 个常用助词墙
 * ========================================================= */

export const PARTICLE_WALL_ITEMS = [
  { p: 'は', hint: '话题聚光灯', en: 'TOPIC · SPOTLIGHT', icon: 'spot', desc: 'は — 提示话题，让句子有了焦点。' },
  { p: 'が', hint: '主角特写', en: 'SUBJECT · CLOSE-UP', icon: 'star', desc: 'が — 把主角推到镜头前。' },
  { p: 'を', hint: '动作靶心', en: 'OBJECT · TARGET', icon: 'target', desc: 'を — 标出动作作用的对象。' },
  { p: 'に', hint: '落脚点', en: 'DESTINATION · POINT', icon: 'pin', desc: 'に — 时间与地点的落脚点。' },
  { p: 'へ', hint: '方向路标', en: 'DIRECTION · SIGNPOST', icon: 'arrow', desc: 'へ — 指向移动的方向。' },
  { p: 'で', hint: '动作舞台', en: 'PLACE · STAGE', icon: 'stage', desc: 'で — 动作发生的舞台。' },
  { p: 'と', hint: '牵手同伴', en: 'WITH · COMPANION', icon: 'people', desc: 'と — 和谁一起、和什么并列。' },
  { p: 'から', hint: '起点', en: 'FROM · START', icon: 'from', desc: 'から — 从这里开始。' },
  { p: 'まで', hint: '终点', en: 'UNTIL · END', icon: 'flag', desc: 'まで — 到这里为止。' },
  { p: 'も', hint: '复制粘贴', en: 'ALSO · COPY', icon: 'copy', desc: 'も — 把前面的情况复制一份。' },
  { p: 'の', hint: '所属粘合', en: 'POSSESSION · GLUE', icon: 'link', desc: 'の — 把所属关系粘在一起。' },
  { p: 'か', hint: '疑问钩子', en: 'QUESTION · HOOK', icon: 'q', desc: 'か — 句尾一钩，变成疑问。' }
];

const PARTICLE_ICONS = {
  spot: '<path d="M7 3h10l-2 6H9z"/><path d="M9 9 5 20M15 9l4 11M12 9v11"/>',
  star: '<path d="m12 4 2.3 4.9 5.2.7-3.8 3.6 1 5.1L12 15.8l-4.7 2.5 1-5.1L4.5 9.6l5.2-.7z"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  pin: '<path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
  arrow: '<path d="M5 19 19 5M10 5h9v9"/>',
  stage: '<path d="M4 20h16M6 20V8l6-4 6 4v12M9.5 20v-6h5v6"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3.5 20c.6-3.2 2.7-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 15.2c2.3.2 3.9 1.8 4.4 4.3"/>',
  from: '<path d="M4 12h15M14 6l6 6-6 6"/>',
  flag: '<path d="M6 21V4m0 1h11l-2.5 3.5L17 12H6"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-5.6-5.6L12 6.8M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 5.6 5.6L12 17.2"/>',
  q: '<path d="M9.5 9.5A2.8 2.8 0 1 1 12 12v2"/><circle cx="12" cy="17.5" r=".6" fill="currentColor"/>'
};
function particleIcon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PARTICLE_ICONS[name] || ''}</svg>`;
}

// 现有 176 条乐高数据把句尾「ですか」整体标为 predicate，没有独立的
// {type:'particle',text:'か'}，导致「か」展开为空。以下三句均取自现有
// 课程原文（N5 第1课疑问句、第2课疑问词），只补乐高分块标注。
export const PARTICLE_FALLBACK_EXAMPLES = {
  'か': [
    { lesson: 'n5-l01', grammar_point: '疑问句', jp: 'あなたは会社員ですか。', cn: '你是公司职员吗？', blocks: [
      { text: 'あなた', type: 'topic', label: '话题' }, { text: 'は', type: 'particle', label: '助词は' },
      { text: '会社員', type: 'other', label: '名词' }, { text: 'です', type: 'predicate', label: '谓语' },
      { text: 'か', type: 'particle', label: '助词か' }, { text: '。', type: 'other', label: '标点' } ] },
    { lesson: 'n5-l02', grammar_point: '疑问词', jp: 'これは何ですか。', cn: '这是什么？', blocks: [
      { text: 'これ', type: 'topic', label: '话题' }, { text: 'は', type: 'particle', label: '助词は' },
      { text: '何', type: 'other', label: '疑问词' }, { text: 'です', type: 'predicate', label: '谓语' },
      { text: 'か', type: 'particle', label: '助词か' }, { text: '。', type: 'other', label: '标点' } ] },
    { lesson: 'n5-l02', grammar_point: '疑问词', jp: '何を食べますか。', cn: '吃什么？', blocks: [
      { text: '何', type: 'object', label: '对象' }, { text: 'を', type: 'particle', label: '助词を' },
      { text: '食べます', type: 'predicate', label: '谓语' }, { text: 'か', type: 'particle', label: '助词か' },
      { text: '。', type: 'other', label: '标点' } ] }
  ]
};

export function particleExamples(allLegoData, particle) {
  const matched = (allLegoData || []).filter(row =>
    (row.blocks || []).some(b => b.type === 'particle' && b.text === particle)
  );
  const fallback = PARTICLE_FALLBACK_EXAMPLES[particle] || [];
  return (matched.length ? matched : fallback).slice(0, 6);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}


// ---------- 振假名：用现有假名数据生成 ruby，不编造读音 ----------
// 数据来源：短文 sentences 的 jp/kana 全文对齐；乐高/锦囊例句无整句读音，
// 用词汇表 window.KOTONOHA_WORDS 与跟读词块 tokens 的 text/ruby 做词典最长匹配，
// 词典里没有的汉字不加标注。
const KANJI_RE = /[一-鿿々ヶ]/;
const toHira = s => String(s || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

// jp 与 kana 全文对齐 -> [{text, reading?}]；对不齐返回 null
export function alignFurigana(jp, kana) {
  const src = String(jp || ''), read = toHira(kana);
  if (!src || !read || !KANJI_RE.test(src)) return null;
  const runs = src.match(/[一-鿿々ヶ]+|[^一-鿿々ヶ]+/g) || [];
  const segs = []; let pos = 0;
  for (let i = 0; i < runs.length; i++) {
    const run = runs[i];
    if (KANJI_RE.test(run[0])) {
      const next = runs[i + 1];
      if (!next) { segs.push({ text: run, reading: read.slice(pos) }); pos = read.length; }
      else {
        const anchor = toHira(next).replace(/は/g, 'わ').replace(/へ/g, 'え');
        const idx = read.indexOf(anchor, pos);
        const idxRaw = read.indexOf(toHira(next), pos);
        const at = idxRaw >= 0 && (idx < 0 || idxRaw <= idx) ? idxRaw : idx;
        if (at < pos) return null;
        segs.push({ text: run, reading: read.slice(pos, at) }); pos = at;
      }
    } else {
      const anchor = toHira(run);
      if (read.startsWith(anchor, pos)) pos += anchor.length;
      else if (read.startsWith(anchor.replace(/は/g, 'わ').replace(/へ/g, 'え'), pos)) pos += anchor.length;
      else if (/^[、。！？・\s]+$/.test(run)) { /* 标点读音可缺 */ }
      else return null;
      segs.push({ text: run });
    }
  }
  if (pos < read.length && read.slice(pos).replace(/[、。！？・\s]/g, '')) return null;
  return segs.some(s => s.reading) ? segs : null;
}

let furiDict = null;
function furiganaDict() {
  if (furiDict) return furiDict;
  const map = new Map();
  const add = (jp, kana) => {
    if (!jp || !kana || !KANJI_RE.test(jp) || map.has(jp)) return;
    const segs = alignFurigana(jp, kana);
    if (segs) map.set(jp, segs);
  };
  (window.KOTONOHA_WORDS || []).forEach(w => add(w.jp, w.kana));
  (window.KOTONOHA_SHADOW_LINES || []).forEach(line => (line.tokens || []).forEach(t => add(t.text, t.ruby)));
  const sources = window.KOTONOHA_READING_SOURCES || {};
  Object.values(sources).forEach(src => (src.articles || []).forEach(a =>
    (a.vocabulary || []).forEach(w => add(w.jp || w.word, w.kana))));
  const entries = [...map.entries()].sort((a, b) => b[0].length - a[0].length);
  if (entries.length) furiDict = entries;
  return furiDict || entries;
}

function dictSegments(text) {
  const dict = furiganaDict(); const segs = []; let buf = '', i = 0;
  const flush = () => { if (buf) { segs.push({ text: buf }); buf = ''; } };
  while (i < text.length) {
    let hit = null;
    if (KANJI_RE.test(text[i])) {
      for (const [word, wordSegs] of dict) {
        if (word.length <= text.length - i && text.startsWith(word, i)) { hit = [word, wordSegs]; break; }
      }
    }
    if (hit) { flush(); segs.push(...hit[1]); i += hit[0].length; }
    else { buf += text[i]; i++; }
  }
  flush();
  return segs;
}

// 把 el 内容替换为带 ruby 的标注；kana 给定时全文对齐，否则词典匹配。
// charSpans=true 时每个原文字符包 .reading-char（短文卡拉OK高亮用）。
export function annotateFurigana(el, jp, kana, { charSpans = false, keywordEnd = -1 } = {}) {
  const text = String(jp ?? el?.textContent ?? '');
  if (!el || !text) return false;
  const segs = (kana && alignFurigana(text, kana)) || dictSegments(text);
  if (!segs.some(s => s.reading)) { el.textContent = text; return false; }
  el.replaceChildren();
  let charIndex = 0;
  const appendText = (parent, str) => {
    if (!charSpans) { parent.append(document.createTextNode(str)); return; }
    for (const ch of str) {
      const span = document.createElement('span');
      span.className = 'reading-char' + (keywordEnd > 0 && charIndex < keywordEnd ? ' is-keyword' : ''); span.dataset.charIndex = String(charIndex++);
      span.textContent = ch; parent.append(span);
    }
  };
  segs.forEach(seg => {
    if (seg.reading) {
      const ruby = document.createElement('ruby');
      appendText(ruby, seg.text);
      const rt = document.createElement('rt'); rt.textContent = seg.reading;
      ruby.append(rt); el.append(ruby);
    } else appendText(el, seg.text);
  });
  el.dataset.furigana = '1';
  return true;
}

// 渲染单条乐高例句（课程内页 / 短文内页 / 助词页 / 工作台共用）
export function renderLegoSentence(item, { onPlay, onShadow, index } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'koto-lego-item';

  if (index != null) {
    const head = document.createElement('div');
    head.className = 'koto-lego-head';
    const pill = document.createElement('span');
    pill.className = 'koto-lego-example-pill';
    pill.textContent = '例 ' + (index + 1);
    head.appendChild(pill);
    wrap.appendChild(head);
  }

  const blocksRow = document.createElement('div');
  blocksRow.className = 'koto-lego-blocks';
  const splitBlocks = pdSplitBlocks((item.blocks || []).filter(b=>b.text!=='。'));
  const totalChars = splitBlocks.reduce((n,b)=>n+[...String(b.text||'')].length,0);
  const legoFont = totalChars<=11?18:totalChars<=14?16:totalChars<=17?14.5:totalChars<=20?13:totalChars<=24?11.5:10.5;
  blocksRow.style.setProperty('--lego-font', legoFont+'px');

  splitBlocks.forEach((b,i) => {
    if(i){const ar=document.createElement('span');ar.className='koto-lego-arrow';ar.textContent='→';blocksRow.appendChild(ar);}
    const block = document.createElement('div');
    const safeType = escapeHtml(b.type || 'other');
    block.className = `koto-block koto-block--${safeType}`;
    block.style.setProperty('flex-grow',String([...String(b.text||'')].length+1.4),'important');

    const chip = document.createElement('span');
    chip.className = 'koto-block-chip';
    annotateFurigana(chip, b.text || '');

    const label = document.createElement('span');
    label.className = 'koto-block-label';
    label.textContent = b.label || '';

    block.append(chip, label);
    blocksRow.appendChild(block);
  });

  const jp = document.createElement('p');
  jp.className = 'koto-lego-jp';
  annotateFurigana(jp, item.jp || '', item.kana);
  const cn = document.createElement('p');
  cn.className = 'koto-lego-cn';
  cn.textContent = item.cn || '';

  const actions = document.createElement('div');
  actions.className = 'koto-lego-actions';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'koto-icon-btn koto-lego-play';
  playBtn.style.border = 'none';
  playBtn.style.cursor = 'pointer';
  playBtn.textContent = '▶ 播放';
  playBtn.onclick = () => onPlay && onPlay(item.jp);

  const shadowBtn = document.createElement('button');
  shadowBtn.type = 'button';
  shadowBtn.className = 'koto-tag koto-tag--ink';
  shadowBtn.style.border = 'none';
  shadowBtn.style.cursor = 'pointer';
  shadowBtn.textContent = '跟读';
  const shadowStatus = document.createElement('p');
  shadowStatus.className = 'koto-lego-shadow-status';
  shadowStatus.setAttribute('role', 'status');
  shadowStatus.setAttribute('aria-live', 'polite');
  shadowBtn.onclick = () => onShadow && onShadow(item.jp, shadowBtn, shadowStatus);

  actions.append(playBtn, shadowBtn);
  const foot = document.createElement('div');
  foot.className = 'koto-lego-foot';
  foot.append(cn, actions);
  wrap.append(blocksRow, jp, foot, shadowStatus);
  return wrap;
}

// 按课号筛选并渲染某课乐高例句
export function mountLessonLego(container, allLegoData, lessonId, handlers) {
  if (!container) return;
  container.innerHTML = '';
  const list = allLegoData.filter(row => row.lesson === lessonId);
  list.forEach((item,index) => container.appendChild(renderLegoSentence(item, { ...handlers, index })));
}

// Quinn 自己总结的看句方法页（2026-12-22）：放在防懵锦囊 25 课目录上方，
// 默认展开、时不时看一眼；重点词颜色与乐高色系一致（谓语墨绿/助词陶土/
// 话题鼠尾草绿/名词暖橙/副词紫），不花哨。
function buildGuideMethodCard(onPlay) {
  const card = document.createElement('article');
  card.className = 'koto-method-card is-open';
  card.dataset.search = '看句四步 分辨词性 句尾 谓语 助词 乐高 标签 中文语序 名词 动词 形容词 小尾巴';
  card.innerHTML = `
    <button type="button" class="koto-method-head" aria-expanded="true">
      <span class="koto-method-badge">我的方法</span>
      <span class="koto-method-headmain">
        <span class="koto-method-title">看句四步・分辨词性</span>
        <small>先看句尾，再找助词拼乐高，贴标签，按中文语序读</small>
      </span>
      <span class="koto-guide-chevron" aria-hidden="true">›</span>
    </button>
    <div class="koto-method-body">
      <ol class="koto-method-steps">
        <li><span class="koto-method-stepnum is-predicate">1</span><p>先看<strong class="koto-hl is-predicate">句尾（谓语）</strong>：定结论、时态、肯否。</p></li>
        <li><span class="koto-method-stepnum is-particle">2</span><p>再找<strong class="koto-hl is-particle">助词</strong>：は・が・を・に・へ・から 是切口，拼出乐高块。</p></li>
        <li><span class="koto-method-stepnum is-topic">3</span><p>给每块贴<strong class="koto-hl is-topic">标签</strong>，明确每个块的意思。</p></li>
        <li><span class="koto-method-stepnum is-noun">4</span><p>按<strong class="koto-hl is-noun">中文语序</strong>拼起来读。</p></li>
      </ol>
      <div class="koto-method-demo">
        <p class="koto-method-demo-jp">今日は日曜日ですから、学校へ行きません。</p>
        <div class="koto-method-lego" aria-label="例句乐高拆解">
          <span class="koto-method-block is-topic" style="flex-grow:2.1"><b>今日は</b><small>话题・今天</small></span><span class="koto-method-arrow" aria-hidden="true">→</span>
          <span class="koto-method-block is-particle" style="flex-grow:3.55"><b>日曜日ですから</b><small>原因・因为是星期日</small></span><span class="koto-method-arrow" aria-hidden="true">→</span>
          <span class="koto-method-block is-noun" style="flex-grow:2.5"><b>学校へ</b><small>方向・往学校</small></span><span class="koto-method-arrow" aria-hidden="true">→</span>
          <span class="koto-method-block is-predicate" style="flex-grow:2.65"><b>行きません</b><small>谓语・不去</small></span>
        </div>
        <div class="koto-method-demo-foot">
          <p class="koto-method-demo-cn">因为今天是星期日，所以不去学校。<small>きょうは にちようびですから、がっこうえ いきません（へ读え）</small></p>
          <button type="button" class="koto-guide-play" data-say="今日は日曜日ですから、学校へ行きません。" aria-label="播放例句">▶</button>
        </div>
      </div>
      <h4 class="koto-method-subtitle">分辨词性・看小尾巴</h4>
      <div class="koto-method-posgrid">
        <section class="koto-method-pos is-noun">
          <h5>名词</h5>
          <p>叫得出名字的东西：人、东西、地点、时间，本身不动。站在助词和です前面。</p>
          <p class="koto-method-posex">日曜日・仕事・学校・りんご・水</p>
        </section>
        <section class="koto-method-pos is-predicate">
          <h5>动词</h5>
          <p>能做出来的动作，吃喝去睡。句尾ます・ません・ました收尾；あります・います表示有、在。</p>
          <p class="koto-method-posex">食べます・飲みます・行きます・寝ます</p>
        </section>
        <section class="koto-method-pos is-iadj">
          <h5>い形容词</h5>
          <p>以い结尾，能直接站句尾，い是它身体的一部分。</p>
          <p class="koto-method-posex">おいしい・高い・暑い</p>
        </section>
        <section class="koto-method-pos is-naadj">
          <h5>な形容词</h5>
          <p>加な修饰名词，句尾加です；名词修饰名词用的是の。</p>
          <p class="koto-method-posex">静かな部屋・便利です・元気です</p>
        </section>
      </div>
      <h4 class="koto-method-subtitle">帮手们</h4>
      <div class="koto-method-helpers">
        <section class="koto-method-helper is-particle"><h5>助词</h5><p>把乐高块粘起来，标明关系。</p><p class="koto-method-posex">は・が・を・に・へ・から</p></section>
        <section class="koto-method-helper is-adverb"><h5>副词</h5><p>修饰动词和形容词，说程度、频率、快慢。</p><p class="koto-method-posex">とても・よく・早く</p></section>
        <section class="koto-method-helper is-topic"><h5>指示词</h5><p>指东西和地点，近的、远的。</p><p class="koto-method-posex">これ・それ・あれ・ここ・そこ</p></section>
        <section class="koto-method-helper is-noun"><h5>代词</h5><p>代替人名，不用每次喊名字。</p><p class="koto-method-posex">私・あなた</p></section>
        <section class="koto-method-helper is-conj"><h5>接续词</h5><p>连接两句话，转折、因果。</p><p class="koto-method-posex">そして・でも・だから</p></section>
        <section class="koto-method-helper is-question"><h5>疑问词</h5><p>提问用的，问什么、在哪、谁、哪个。</p><p class="koto-method-posex">何・どこ・だれ・どれ</p></section>
        <section class="koto-method-helper is-predicate"><h5>助动词</h5><p>跟在后面表礼貌、时态、肯否，就是「小尾巴」。</p><p class="koto-method-posex">です・ます・ません・ました</p></section>
      </div>
    </div>`;
  const head = card.querySelector('.koto-method-head');
  const body = card.querySelector('.koto-method-body');
  head.addEventListener('click', () => {
    const open = card.classList.toggle('is-open');
    body.hidden = !open;
    head.setAttribute('aria-expanded', String(open));
  });
  card.querySelectorAll('[data-say]').forEach(btn => btn.addEventListener('click', () => onPlay && onPlay(btn.dataset.say)));
  return card;
}

// 变形顺序卡（2026-12-22 Quinn 确认）：方法卡下面，动词五形一条线+
// ます四变形+て形音便+形容词/名词四变形，对应言和 N5 1～25 课。
// 例词点按发音复用防懵锦囊现有 onPlay（与方法卡例句同一条路），不动音频引擎。
function buildGuideFormsCard(onPlay) {
  const card = document.createElement('article');
  card.className = 'koto-method-card koto-forms-card is-open';
  card.dataset.search = '变形 变形顺序 辞书形 ます形 て形 ない形 た形 可能形 被动形 使役形 奴隶形 使役被动 意向形 命令形 ば形 音便 形容词 名词 あります います 连接口诀 第八课 易卡点 きれい いい 句尾不加な くて';
  const formKeys = ['dict','masu','te','nai','ta','can','passive','causative','causpassive','volitional','imperative','ba'];
  const verbGroups = [
    ['行く','一类・五段・去　★行って特殊',['行く','行きます','行って','行かない','行った','行ける','行かれる','行かせる','行かせられる','行こう','行け','行けば']],
    ['飲む','一类・五段・喝',['飲む','飲みます','飲んで','飲まない','飲んだ','飲める','飲まれる','飲ませる','飲ませられる','飲もう','飲め','飲めば']],
    ['食べる','二类・一段・吃',['食べる','食べます','食べて','食べない','食べた','食べられる','食べられる','食べさせる','食べさせられる','食べよう','食べろ','食べれば']],
    ['する','三类・不规则・做',['する','します','して','しない','した','できる','される','させる','させられる','しよう','しろ','すれば']],
    ['来る','三类・不规则・来（くる）',['来る','来ます','来て','来ない','来た','来られる','来られる','来させる','来させられる','来よう','来い','来れば']],
  ];
  const rowsHtml = verbGroups.map(g => `
        <div class="koto-forms-verb">
          <p class="koto-forms-verbhead"><b>${g[0]}</b><span>${g[1]}</span></p>
          <div class="koto-forms-grid">
          ${g[2].map((w,i) => `<button type="button" class="koto-forms-word is-${formKeys[i]}" data-say="${w}" aria-label="播放 ${w}">${w}</button>`).join('')}
          </div>
        </div>`).join('');
  card.innerHTML = `
    <button type="button" class="koto-method-head" aria-expanded="true">
      <span class="koto-method-badge">变形</span>
      <span class="koto-method-headmain">
        <span class="koto-method-title">变形顺序・小尾巴对照</span>
        <small>辞书形打头，12形一条线排过去，一框一色</small>
      </span>
      <span class="koto-guide-chevron" aria-hidden="true">›</span>
    </button>
    <div class="koto-method-body">
      <h4 class="koto-method-subtitle">动词・一条线（点词听发音）</h4>
      <div class="koto-forms-flow" aria-label="动词12形顺序">
        <span class="koto-forms-step is-dict"><b>辞书形</b><small>原形・查字典</small></span>
        <span class="koto-forms-step is-masu"><b>ます形</b><small>礼貌・日常说</small></span>
        <span class="koto-forms-step is-te"><b>て形</b><small>连接扣</small></span>
        <span class="koto-forms-step is-nai"><b>ない形</b><small>否定・不</small></span>
        <span class="koto-forms-step is-ta"><b>た形</b><small>过去・经验</small></span>
        <span class="koto-forms-step is-can"><b>可能形</b><small>能做</small></span>
        <span class="koto-forms-step is-passive"><b>被动形</b><small>被</small></span>
        <span class="koto-forms-step is-causative"><b>使役形</b><small>奴隶形・让做</small></span>
        <span class="koto-forms-step is-causpassive"><b>使役被动</b><small>被迫做</small></span>
        <span class="koto-forms-step is-volitional"><b>意向形</b><small>想干・走吧</small></span>
        <span class="koto-forms-step is-imperative"><b>命令形</b><small>命令</small></span>
        <span class="koto-forms-step is-ba"><b>ば形</b><small>如果</small></span>
      </div>
      <h4 class="koto-method-subtitle">三类动词对照・颜色和上面一一对应（点词听发音）</h4>
      <div class="koto-forms-rows">${rowsHtml}
      </div>
      <p class="koto-forms-note koto-forms-aru">⚠ 易错：食べられる既是可能也是被动，看上下文；する可能形是できる，来ない读こない。</p>
      <h4 class="koto-method-subtitle">ます形四变形・第6课</h4>
      <div class="koto-forms-chips">
        <span><b>ます</b><small>现在肯定</small></span>
        <span><b>ません</b><small>现在否定</small></span>
        <span><b>ました</b><small>过去肯定</small></span>
        <span><b>ませんでした</b><small>过去否定</small></span>
      </div>
      <h4 class="koto-method-subtitle">て形音便・第7课</h4>
      <div class="koto-forms-onbin">
        <span>く → <b>いて</b></span><span>ぐ → <b>いで</b></span>
        <span>む・ぶ・ぬ → <b>んで</b></span><span>う・つ・る → <b>って</b></span>
        <span>す → <b>して</b></span><span>行く → <b>行って</b> ★特殊</span>
      </div>
      <p class="koto-forms-note">た形不用另背：把て换た、で换だ（食べて→食べた、飲んで→飲んだ）。</p>
      <h4 class="koto-method-subtitle">形容词・第8课</h4>
      <p class="koto-forms-group">い形　おいしい（好吃）</p>
      <div class="koto-forms-table">
        <span>现在肯定</span><b>おいしいです</b>
        <span>现在否定</span><b>おいしくないです</b>
        <span>过去肯定</span><b>おいしかったです</b>
        <span>过去否定</span><b>おいしくなかったです</b>
        <span>连名词</span><b>おいしいりんご（い直贴）</b>
      </div>
      <p class="koto-forms-group">な形　静か（安静）　★きれい是卧底、いい→よくない</p>
      <div class="koto-forms-table">
        <span>现在肯定</span><b>静かです</b>
        <span>现在否定</span><b>静かではありません</b>
        <span>过去肯定</span><b>静かでした</b>
        <span>过去否定</span><b>静かではありませんでした</b>
        <span>连名词</span><b>静かな部屋（な加な）</b>
      </div>
      <h4 class="koto-method-subtitle">名词・第1课起</h4>
      <div class="koto-forms-table">
        <span>现在肯定</span><b>学生です</b>
        <span>现在否定</span><b>学生ではありません</b>
        <span>过去肯定</span><b>学生でした</b>
        <span>过去否定</span><b>学生ではありませんでした</b>
        <span>连名词</span><b>日本語の本（名加の）</b>
      </div>
      <p class="koto-forms-note koto-forms-aru">あります＝东西有、在　・　います＝人/动物有、在（第5课）</p>
      <div class="koto-forms-mantra">
        <small>连接口诀</small>
        <b>动用て，い直贴，な加な，名加の</b>
        <span>看句四步：先看句尾小尾巴，再找助词拼乐高</span>
      </div>
      <h4 class="koto-method-subtitle">第八课易卡点</h4>
      <div class="koto-forms-pitfalls">
        <p><b>两个卧底死记：</b>きれい是な形（きれいな部屋・きれいで）；いい换よ（よくない・よかった・よくなかった）。</p>
        <p><b>句尾不加な：</b>修饰名词才加な，站句尾不加。</p>
        <p class="koto-forms-examples"><span>✅ 静かな部屋</span><span>✅ 部屋は静かです</span><span class="is-wrong">❌ <s>部屋は静かなです</s></span></p>
        <p><b>连接形「又…又…」：</b>い形去い＋くて，な形＋で。</p>
        <p class="koto-forms-examples"><span>安くて便利です</span><span>静かできれいです</span></p>
      </div>
    </div>`;
  const head = card.querySelector('.koto-method-head');
  const body = card.querySelector('.koto-method-body');
  head.addEventListener('click', () => {
    const open = card.classList.toggle('is-open');
    body.hidden = !open;
    head.setAttribute('aria-expanded', String(open));
  });
  card.querySelectorAll('[data-say]').forEach(btn => btn.addEventListener('click', () => onPlay && onPlay(btn.dataset.say)));
  return card;
}

// 渲染新版防懵锦囊 N5 25课：课次目录手风琴，一次展开一课（内容不改）
export function mountGuideN5(container, guideList, { onPlay } = {}) {
  if (!container) return;
  container.innerHTML = '';
  const searchWrap = document.createElement('div');
  searchWrap.className = 'koto-guide-search';
  searchWrap.innerHTML = '<input type="search" placeholder="⌕ 搜课名、口诀，如 助词 / て形…" aria-label="搜索防懵锦囊">';
  container.appendChild(searchWrap);
  const methodCard = buildGuideMethodCard(onPlay);
  container.appendChild(methodCard);
  const formsCard = buildGuideFormsCard(onPlay);
  container.appendChild(formsCard);
  const list = document.createElement('div');
  list.className = 'koto-guide-list';
  container.appendChild(list);
  const empty = document.createElement('p');
  empty.className = 'koto-guide-empty'; empty.textContent = '没找到这一课，换个词试试。'; empty.hidden = true;
  container.appendChild(empty);

  const items = guideList.map((g, i) => {
    const num = (String(g.lesson || '').match(/(\d+)\s*$/) || [])[1] || String(i + 1);
    const title = String(g.title || '').replace(/^N5\s*第\d+课\s*[｜|]\s*/, '');
    const item = document.createElement('article');
    item.className = 'koto-guide-item' + (i === 0 ? ' is-open' : '');
    item.dataset.search = `${g.title} ${g.mnemonic} ${g.stuck}`.toLowerCase();
    item.innerHTML = `
      <button type="button" class="koto-guide-head" aria-expanded="${i === 0}">
        <span class="koto-guide-num">第${escapeHtml(String(Number(num)))}课</span>
        <span class="koto-guide-headmain"><span class="koto-guide-headtitle">${escapeHtml(title)}</span><small>${escapeHtml(g.mnemonic)}</small></span>
        <span class="koto-guide-chevron" aria-hidden="true">›</span>
      </button>
      <div class="koto-guide-body" ${i === 0 ? '' : 'hidden'}>
        <section class="koto-guide-sec"><h4>卡壳现场</h4><p>${escapeHtml(g.stuck)}</p></section>
        <section class="koto-guide-sec"><h4>大白话破局</h4><p>${escapeHtml(g.explain)}</p></section>
        <p class="koto-guide-mnemonic">一秒口诀 · ${escapeHtml(g.mnemonic)}</p>
        <div class="koto-guide-contrast">
          <div class="koto-guide-ex is-wrong">
            <span class="koto-guide-exlabel">错误</span>
            <div class="koto-guide-exmain"><p class="koto-guide-exjp">${escapeHtml(g.wrong?.jp)}</p><p class="koto-guide-excn">${escapeHtml(g.wrong?.cn)}</p></div>
            <button type="button" class="koto-guide-play" data-say="${escapeHtml(g.wrong?.jp)}" aria-label="播放错误例句">▶</button>
          </div>
          <div class="koto-guide-ex is-right">
            <span class="koto-guide-exlabel">正确</span>
            <div class="koto-guide-exmain"><p class="koto-guide-exjp">${escapeHtml(g.right?.jp)}</p><p class="koto-guide-excn">${escapeHtml(g.right?.cn)}</p></div>
            <button type="button" class="koto-guide-play" data-say="${escapeHtml(g.right?.jp)}" aria-label="播放正确例句">▶</button>
          </div>
        </div>
      </div>`;
    item.querySelector('.koto-guide-head').addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      items.forEach(it => { it.classList.remove('is-open'); it.querySelector('.koto-guide-body').hidden = true; it.querySelector('.koto-guide-head').setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) { item.classList.add('is-open'); item.querySelector('.koto-guide-body').hidden = false; item.querySelector('.koto-guide-head').setAttribute('aria-expanded', 'true'); }
    });
    item.querySelectorAll('.koto-guide-exjp').forEach(el => annotateFurigana(el, el.textContent));
    item.querySelectorAll('[data-say]').forEach(btn => btn.addEventListener('click', () => onPlay && onPlay(btn.dataset.say)));
    list.appendChild(item);
    return item;
  });

  searchWrap.querySelector('input').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    let shown = 0;
    const methodHit = !q || methodCard.dataset.search.includes(q);
    methodCard.hidden = !methodHit; if (methodHit) shown++;
    const formsHit = !q || formsCard.dataset.search.includes(q);
    formsCard.hidden = !formsHit; if (formsHit) shown++;
    items.forEach(it => { const hit = !q || it.dataset.search.includes(q); it.hidden = !hit; if (hit) shown++; });
    empty.hidden = shown > 0;
  });
}


// 乐高展示层 (Quinn 19:25): 谓语整块不拆, 好きです/学生です/わかります
// 一块墨绿标注「谓语」; 句尾纯句尾块 (です/ます等) 与前一实词块合并;
// 其余标注缩短为 主语/话题/对象/助词/副词/地点 等, 不截断. 只改展示, 不改数据.
const PD_PURE_ENDING = /^(です|でした|ではありません|じゃありません|ます|ません|ました|ませんでした|ください|ですか|ますか)$/;
function pdShortLabel(b) {
  if (b.type === 'predicate') return '谓语';
  if (b.type === 'particle') return '助词';
  const raw = String(b.label || '');
  const head = raw.split('·')[0];
  const map = { '对象主语':'对象', '疑问对象':'对象', '疑问主语':'主语', '疑问副词':'副词', '数量疑问':'数量', '疑问时间':'时间', '话题':'话题', '主语':'主语', '对象':'对象', '地点':'地点', '目的地':'地点', '时间':'时间', '副词':'副词', '数量':'数量', '时长':'时间', '交通工具':'地点', '来源':'地点', '起点':'地点', '终点':'地点', '目的':'对象', '修饰':'修饰', '应答':'应答', '感叹':'感叹' };
  if (map[head]) return map[head];
  const names = { topic:'话题', subject:'主语', object:'对象', place:'地点', time:'时间', adverb:'副词', modifier:'修饰', other:'名词' };
  return names[b.type] || head || '成分';
}
function pdSplitBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    const text = String(b.text || '').replace(/[。？?]$/, '');
    if (!text) continue;
    const prev = out[out.length - 1];
    // 句尾纯句尾块与前一实词块合并成谓语 (右側+です -> 右側です)
    if (b.type === 'predicate' && PD_PURE_ENDING.test(text) && prev && prev.type !== 'particle' && prev.type !== 'predicate') {
      prev.text += text; prev.type = 'predicate'; prev.label = '谓语'; continue;
    }
    // 连续谓语块合并 (ご利用くださいまして+ありがとうございました)
    if (b.type === 'predicate' && prev && prev.type === 'predicate' && !/[、,]$/.test(prev.text)) {
      prev.text += text; prev.label = '谓语'; continue;
    }
    out.push({ text, type: b.type || 'other', label: pdShortLabel(b) });
  }
  return out;
}

// 渲染 12 助词墙（按效果图比例重建）：点开为紧凑展开面板，例句可切换/播放
export function mountParticleWall(container, detailContainer, allLegoData, handlers) {
  if (!container || !detailContainer) return;
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'koto-particle-wall';

  const renderDetail = (item) => {
    const matched = particleExamples(allLegoData, item.p);
    let idx = 0;
    const draw = () => {
      // 切句/切助词先释放麦克风, 不让识别对着旧句继续听
      try { window.__kotoStopShadowMic?.(); } catch (_) {}
      const m = matched[idx];
      const blocks = pdSplitBlocks((m?.blocks || []).filter(b => b.text !== '。'));
      const pdChars = blocks.reduce((n,b)=>n+[...b.text].length,0);
      const pdFont = pdChars<=9?19:pdChars<=12?17:pdChars<=15?15:pdChars<=18?13.5:12;
      detailContainer.innerHTML = `
        <div class="koto-pd-panel">
          <div class="koto-pd-head">
            <span class="koto-pd-leaf" aria-hidden="true">✿</span>
            <span class="koto-pd-title">展开 · ${escapeHtml(item.p)}</span>
            <span class="koto-pd-topic">${escapeHtml(item.hint)}</span>
          </div>
          <div class="koto-pd-body">
            <div class="koto-pd-side">
              <div class="koto-pd-card" data-particle="${escapeHtml(item.p)}">
                <span class="koto-pd-card-char">${escapeHtml(item.p)}</span>
                <span class="koto-pd-card-hint">${escapeHtml(item.hint)}</span>
                <span class="koto-pd-card-leaf" aria-hidden="true">✿</span>
              </div>
              <p class="koto-pd-card-desc">${escapeHtml(item.desc)}</p>
            </div>
            <div class="koto-pd-main">
              <div class="koto-pd-main-head">
                <span>✿ 句子拼装</span>
              </div>
              ${m ? `<div class="koto-pd-blocks" style="--lego-font:${pdFont}px">${blocks.map((b,i)=>`${i?'<span class="koto-pd-arrow" aria-hidden="true">→</span>':''}<span class="koto-pd-block koto-pd-block--${escapeHtml(b.type||'other')}" style="flex-grow:${[...b.text].length+1.4}"><i></i><b>${escapeHtml(b.text)}</b><small>${escapeHtml(b.label||'')}</small></span>`).join('')}</div>
              <div class="koto-pd-trans">
                <div><p class="koto-pd-cn">${escapeHtml(m.cn || '')}</p>${m.romaji ? `<p class="koto-pd-romaji">${escapeHtml(m.romaji)}</p>` : ''}</div>
                <button type="button" class="koto-pd-round" data-act="play" aria-label="播放">▶</button>
              </div>` : '<p class="koto-pd-cn">这个助词的例句正在整理中。</p>'}
              <div class="koto-pd-foot">
                <button type="button" data-act="prev" ${idx<=0?'disabled':''}>‹ 上一句</button>
                <span>${matched.length ? idx+1 : 0} / ${matched.length}</span>
                <button type="button" data-act="next" ${idx>=matched.length-1?'disabled':''}>下一句 ›</button>
                <button type="button" data-act="shadow">跟读</button>
              </div>
              <p class="koto-pd-shadow-status" role="status" aria-live="polite"></p>
            </div>
          </div>
        </div>`;
      detailContainer.querySelectorAll('.koto-pd-block b').forEach(el => annotateFurigana(el, el.textContent));
      detailContainer.querySelectorAll('[data-act]').forEach(btn => {
        btn.onclick = () => {
          const act = btn.dataset.act;
          if (act === 'play' && m) handlers?.onPlay && handlers.onPlay(m.jp);
          if (act === 'shadow' && m) handlers?.onShadow && handlers.onShadow(m.jp, btn, detailContainer.querySelector('.koto-pd-shadow-status'));
          if (act === 'prev' && idx > 0) { idx--; draw(); }
          if (act === 'next' && idx < matched.length - 1) { idx++; draw(); }
        };
      });
    };
    draw();
  };

  PARTICLE_WALL_ITEMS.forEach((item, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'koto-particle-tile';
    tile.dataset.particle = item.p;
    tile.dataset.group = ['は','が','も'].includes(item.p) ? 'topic' : ['を','と','の','か'].includes(item.p) ? 'relation' : 'place';
    tile.setAttribute('aria-pressed', 'false');
    tile.innerHTML = `<span class="koto-particle-check" aria-hidden="true">✓</span>
      <span class="koto-particle-char">${escapeHtml(item.p)}</span>
      <span class="koto-particle-hint">${escapeHtml(item.hint)}</span>`;
    tile.onclick = () => {
      grid.querySelectorAll('.koto-particle-tile').forEach(node => { node.classList.toggle('is-selected', node === tile); node.setAttribute('aria-pressed', String(node === tile)); });
      renderDetail(item);
    };
    grid.appendChild(tile);
    if (i === 0) { tile.classList.add('is-selected'); tile.setAttribute('aria-pressed','true'); }
  });

  container.appendChild(grid);
  renderDetail(PARTICLE_WALL_ITEMS[0]);
}
