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

// 渲染单条乐高例句（课程内页 / 短文内页 / 助词页 / 工作台共用）
export function renderLegoSentence(item, { onPlay, onShadow } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'koto-lego-item';

  const blocksRow = document.createElement('div');
  blocksRow.className = 'koto-lego-blocks';

  (item.blocks || []).forEach(b => {
    const block = document.createElement('div');
    const safeType = escapeHtml(b.type || 'other');
    block.className = `koto-block koto-block--${safeType}`;

    const chip = document.createElement('span');
    chip.className = 'koto-block-chip';
    chip.textContent = b.text || '';

    const label = document.createElement('span');
    label.className = 'koto-block-label';
    label.textContent = b.label || '';

    block.append(chip, label);
    blocksRow.appendChild(block);
  });

  const jp = document.createElement('p');
  jp.className = 'koto-lego-jp';
  jp.textContent = item.jp || '';
  const cn = document.createElement('p');
  cn.className = 'koto-lego-cn';
  cn.textContent = item.cn || '';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'koto-icon-btn koto-lego-play';
  playBtn.style.border = 'none';
  playBtn.style.cursor = 'pointer';
  playBtn.textContent = '▶';
  playBtn.onclick = () => onPlay && onPlay(item.jp);

  const shadowBtn = document.createElement('button');
  shadowBtn.type = 'button';
  shadowBtn.className = 'koto-tag koto-tag--ink';
  shadowBtn.style.border = 'none';
  shadowBtn.style.cursor = 'pointer';
  shadowBtn.textContent = '跟读';
  shadowBtn.onclick = () => onShadow && onShadow(item.jp);

  actions.append(playBtn, shadowBtn);
  wrap.append(blocksRow, jp, cn, actions);
  return wrap;
}

// 按课号筛选并渲染某课乐高例句
export function mountLessonLego(container, allLegoData, lessonId, handlers) {
  if (!container) return;
  container.innerHTML = '';
  const list = allLegoData.filter(row => row.lesson === lessonId);
  list.forEach(item => container.appendChild(renderLegoSentence(item, handlers)));
}

// 渲染新版防懵锦囊 N5 25课（全部使用安全转义/textContent）
export function mountGuideN5(container, guideList, { onPlay } = {}) {
  if (!container) return;
  container.innerHTML = '';
  guideList.forEach(g => {
    const card = document.createElement('article');
    card.className = 'koto-guide-card';
    card.innerHTML = `
      <p class="koto-section-label" style="margin-top:4px;">${escapeHtml(String(g.lesson || '').toUpperCase())}</p>
      <h3 class="koto-guide-title">${escapeHtml(g.title)}</h3>
      <p class="koto-guide-block guide-stuck"><span>卡壳现场</span>${escapeHtml(g.stuck)}</p>
      <p class="koto-guide-block guide-explain"><span>大白话破局</span>${escapeHtml(g.explain)}</p>
      <p class="koto-guide-mnemonic">一秒口诀 · ${escapeHtml(g.mnemonic)}</p>
      <div style="padding:10px 12px;border-radius:10px;background:#FFFDF8;margin-bottom:8px;">
        <div style="font-size:12px;color:#B85C38;margin-bottom:4px;">错误 · ${escapeHtml(g.wrong?.cn)}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-family:var(--font-jp);">${escapeHtml(g.wrong?.jp)}</span>
          <button type="button" class="koto-icon-btn" data-say="${escapeHtml(g.wrong?.jp)}">▶</button>
        </div>
      </div>
      <div style="padding:10px 12px;border-radius:10px;background:#FFFDF8;">
        <div style="font-size:12px;color:#7A8B74;margin-bottom:4px;">正确 · ${escapeHtml(g.right?.cn)}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-family:var(--font-jp);">${escapeHtml(g.right?.jp)}</span>
          <button type="button" class="koto-icon-btn" data-say="${escapeHtml(g.right?.jp)}">▶</button>
        </div>
      </div>
    `;
    card.querySelectorAll('[data-say]').forEach(btn => {
      btn.addEventListener('click', () => onPlay && onPlay(btn.dataset.say));
    });
    container.appendChild(card);
  });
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
      const blocks = (m?.blocks || []).filter(b => b.text !== '。');
      detailContainer.innerHTML = `
        <div class="koto-pd-panel">
          <div class="koto-pd-head">
            <span class="koto-pd-leaf" aria-hidden="true">✿</span>
            <span class="koto-pd-title">展开 · ${escapeHtml(item.p)}</span>
            <span class="koto-pd-detail">DETAIL</span>
            <span class="koto-pd-topic">${escapeHtml(item.hint.split('').slice(0,2).join(''))} · ${escapeHtml(item.en.split(' ·')[0])}</span>
          </div>
          <div class="koto-pd-body">
            <div class="koto-pd-card" data-particle="${escapeHtml(item.p)}">
              <span class="koto-pd-card-char">${escapeHtml(item.p)}</span>
              <span class="koto-pd-card-hint">${escapeHtml(item.hint)}</span>
              <span class="koto-pd-card-desc">${escapeHtml(item.desc)}</span>
            </div>
            <div class="koto-pd-main">
              <div class="koto-pd-main-head">
                <span>✿ 句子拼装 · SENTENCE BLOCKS</span>
                <button type="button" class="koto-pd-play" data-act="play">♪ 播放 ▶</button>
              </div>
              ${m ? `<div class="koto-pd-blocks">${blocks.map((b,i)=>`${i?'<span class="koto-pd-arrow">→</span>':''}<span class="koto-pd-block koto-pd-block--${escapeHtml(b.type||'other')}"><i></i><b>${escapeHtml(b.text)}</b><small>${escapeHtml(b.label||'')}</small></span>`).join('')}<button type="button" class="koto-pd-round" data-act="play" aria-label="播放例句">▶</button></div>
              <p class="koto-pd-cn">${escapeHtml(m.cn || '')}</p>
              <p class="koto-pd-jp">${escapeHtml(m.jp || '')}</p>` : '<p class="koto-pd-cn">这个助词的例句正在整理中。</p>'}
              <div class="koto-pd-foot">
                <button type="button" data-act="prev" ${idx<=0?'disabled':''}>‹ 上一句</button>
                <span>${matched.length ? idx+1 : 0} / ${matched.length}</span>
                <button type="button" data-act="next" ${idx>=matched.length-1?'disabled':''}>下一句 ›</button>
                <button type="button" data-act="shadow">跟读</button>
              </div>
            </div>
          </div>
        </div>`;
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
      <span class="koto-particle-en">${escapeHtml(item.en)}</span>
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
