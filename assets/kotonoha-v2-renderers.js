/* =========================================================
 * 通用渲染器（v2.1 安全转义版）：
 * - 新增 escapeHtml()，防止 JSON 字段内容被当作 HTML 执行
 * - renderLegoSentence：读取 例句乐高标注.json
 * - mountGuideN5：读取 防懵锦囊-N5-25课.json（旧 10 课已删除）
 * - mountParticleWall：12 个常用助词墙
 * ========================================================= */

export const PARTICLE_WALL_ITEMS = [
  { p: 'は', hint: '话题聚光灯' }, { p: 'が', hint: '主角特写' }, { p: 'を', hint: '动作靶心' },
  { p: 'に', hint: '落脚点' }, { p: 'へ', hint: '方向路标' }, { p: 'で', hint: '动作舞台' },
  { p: 'と', hint: '牵手同伴' }, { p: 'から', hint: '起点' }, { p: 'まで', hint: '终点' },
  { p: 'も', hint: '复制粘贴' }, { p: 'の', hint: '所属粘合' }, { p: 'か', hint: '疑问钩子' }
];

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
    card.className = 'koto-lego-item';
    card.innerHTML = `
      <p class="koto-section-label" style="margin-top:4px;">${escapeHtml(String(g.lesson || '').toUpperCase())}</p>
      <h3 class="koto-row-title" style="font-size:16px;margin-bottom:10px;">${escapeHtml(g.title)}</h3>
      <p class="koto-lego-cn"><strong>卡壳现场：</strong>${escapeHtml(g.stuck)}</p>
      <p class="koto-lego-cn"><strong>大白话破局：</strong>${escapeHtml(g.explain)}</p>
      <p class="koto-tag koto-tag--terracotta" style="display:inline-block;margin:6px 0 12px;">一秒口诀：${escapeHtml(g.mnemonic)}</p>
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

// 渲染 12 助词墙，点开展示对应乐高例句
export function mountParticleWall(container, detailContainer, allLegoData, handlers) {
  if (!container || !detailContainer) return;
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'koto-particle-wall';

  PARTICLE_WALL_ITEMS.forEach(item => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'koto-particle-tile';
    tile.dataset.particle = item.p;
    tile.dataset.group = ['は','が','も'].includes(item.p) ? 'topic' : ['を','と','の','か'].includes(item.p) ? 'relation' : 'place';
    tile.setAttribute('aria-pressed', 'false');

    const ch = document.createElement('span');
    ch.className = 'koto-particle-char';
    ch.textContent = item.p;

    const hint = document.createElement('span');
    hint.className = 'koto-particle-hint';
    hint.textContent = item.hint;

    tile.append(ch, hint);
    tile.onclick = () => {
      grid.querySelectorAll('.koto-particle-tile').forEach(node => { node.classList.toggle('is-selected', node === tile); node.setAttribute('aria-pressed', String(node === tile)); });
      detailContainer.innerHTML = '';
      const heading = document.createElement('p');
      heading.className = 'koto-section-label';
      heading.textContent = `助词「${item.p}」・${item.hint}`;
      detailContainer.appendChild(heading);

      const matched = particleExamples(allLegoData, item.p);
      if (!matched.length) {
        const note = document.createElement('p');
        note.className = 'koto-row-sub';
        note.textContent = '这个助词的例句正在整理中。';
        detailContainer.appendChild(note);
      }
      matched.forEach(m => detailContainer.appendChild(renderLegoSentence(m, handlers)));
    };
    grid.appendChild(tile);
  });

  container.appendChild(grid);
}