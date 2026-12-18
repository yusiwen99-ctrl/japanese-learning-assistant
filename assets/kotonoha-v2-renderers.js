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
    block.style.setProperty('flex-grow',String(Math.max(1,[...String(b.text||'')].length)),'important');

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
  shadowBtn.onclick = () => onShadow && onShadow(item.jp);

  actions.append(playBtn, shadowBtn);
  const foot = document.createElement('div');
  foot.className = 'koto-lego-foot';
  foot.append(cn, actions);
  wrap.append(blocksRow, jp, foot);
  return wrap;
}

// 按课号筛选并渲染某课乐高例句
export function mountLessonLego(container, allLegoData, lessonId, handlers) {
  if (!container) return;
  container.innerHTML = '';
  const list = allLegoData.filter(row => row.lesson === lessonId);
  list.forEach((item,index) => container.appendChild(renderLegoSentence(item, { ...handlers, index })));
}

// 渲染新版防懵锦囊 N5 25课：课次目录手风琴，一次展开一课（内容不改）
export function mountGuideN5(container, guideList, { onPlay } = {}) {
  if (!container) return;
  container.innerHTML = '';
  const searchWrap = document.createElement('div');
  searchWrap.className = 'koto-guide-search';
  searchWrap.innerHTML = '<input type="search" placeholder="⌕ 搜课名、口诀，如 助词 / て形…" aria-label="搜索防懵锦囊">';
  container.appendChild(searchWrap);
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
    items.forEach(it => { const hit = !q || it.dataset.search.includes(q); it.hidden = !hit; if (hit) shown++; });
    empty.hidden = shown > 0;
  });
}


// 展开面板展示层拆分（Quinn 对比效果图）：谓语含句尾时拆成 名词+です 等，
// 块间箭头、成分·释义标注。只拆展示，不改原始标注数据。
const PD_GLOSS = { '私':'我','あなた':'你','彼':'他','彼女':'她','私たち':'我们','これ':'这','それ':'那','あれ':'那（远）','ここ':'这里','そこ':'那里','あそこ':'那里（远）','何':'什么','どこ':'哪里','だれ':'谁','いつ':'什么时候','学生':'学生','先生':'老师','会社員':'公司职员','中国人':'中国人','日本人':'日本人','本':'书','車':'车','教室':'教室','部屋':'房间' };
const PD_PARTICLE_ROLE = { 'は':'话题助词','が':'主语助词','を':'宾语助词','に':'落脚助词','へ':'方向助词','で':'舞台助词','と':'同伴助词','から':'起点助词','まで':'终点助词','も':'也助词','の':'所属助词','か':'疑问助词' };
function pdLabel(b) {
  const t = b.text.replace(/[。？?]$/,'');
  if (b.type === 'particle') return `${PD_PARTICLE_ROLE[t] || '助词'}·——`;
  if (b.type === 'topic') return PD_GLOSS[t] && ['私','あなた','彼','彼女','私たち','これ','それ','あれ'].includes(t) ? `代词·${PD_GLOSS[t]}` : `话题·${PD_GLOSS[t] || t}`;
  const names = { subject:'主语', object:'宾语', place:'地点', time:'时间', adverb:'副词', modifier:'修饰', other:'名词', predicate:'谓语' };
  return `${names[b.type] || '成分'}·${PD_GLOSS[t] || t}`;
}
function pdSplitBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.type !== 'predicate') { out.push({ ...b, label: pdLabel(b) }); continue; }
    let t = b.text.replace(/[。？?]$/,'');
    let tailKa = null;
    if (/(です|ます)か$/.test(t)) { tailKa = 'か'; t = t.slice(0,-1); }
    const rules = [
      ['ではありません','判断·不是'],['じゃありません','判断·不是'],
      ['しませんでした','动词·没做'],['しません','动词·不做'],['しました','动词·做了'],['します','动词·做'],
      ['ませんでした','句尾·没…'],['ません','句尾·不…'],['ました','句尾·…了'],['ます','句尾·礼貌'],
      ['でした','判断·是（过去）'],['です','判断·是'],['ください','请求·请']
    ];
    let done = false;
    for (const [suf, lab] of rules) {
      if (t.length > suf.length && t.endsWith(suf)) {
        const head = t.slice(0, -suf.length);
        const headType = suf.startsWith('し') || suf === 'ください' ? 'other' : (/(です|でした|ではありません|じゃありません)$/.test(suf) ? 'other' : 'predicate');
        out.push({ text: head, type: headType, label: headType === 'other' ? `名词·${PD_GLOSS[head] || head}` : `动词·${head}` });
        out.push({ text: suf, type: 'predicate', label: lab });
        done = true; break;
      }
    }
    if (!done) out.push({ text: t, type: 'predicate', label: '谓语' });
    if (tailKa) out.push({ text: 'か', type: 'particle', label: pdLabel({type:'particle',text:'か'}) });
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
      const m = matched[idx];
      const blocks = pdSplitBlocks((m?.blocks || []).filter(b => b.text !== '。'));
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
              ${m ? `<div class="koto-pd-blocks">${blocks.map((b,i)=>`${i?'<span class="koto-pd-arrow" aria-hidden="true">→</span>':''}<span class="koto-pd-block koto-pd-block--${escapeHtml(b.type||'other')}${b.text.length>=5?' koto-pd-block--long':''}"><i></i><b>${escapeHtml(b.text)}</b><small>${escapeHtml(b.label||'')}</small></span>`).join('')}</div>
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
            </div>
          </div>
        </div>`;
      detailContainer.querySelectorAll('.koto-pd-block b').forEach(el => annotateFurigana(el, el.textContent));
      detailContainer.querySelectorAll('[data-act]').forEach(btn => {
        btn.onclick = () => {
          const act = btn.dataset.act;
          if (act === 'play' && m) handlers?.onPlay && handlers.onPlay(m.jp);
          if (act === 'shadow' && m) handlers?.onShadow && handlers.onShadow(m.jp);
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
      <span class="koto-particle-hint">${escapeHtml(item.hint)}</span>
      <span class="koto-particle-icon">${particleIcon(item.icon)}</span>`;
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
