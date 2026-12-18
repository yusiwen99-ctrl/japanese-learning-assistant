/* =========================================================
 * 通用渲染器：
 * - renderLegoSentence：读取 例句乐高标注.json
 * - mountGuideN5：读取 防懵锦囊-N5-25课.json（旧 10 课已删除）
 * - mountParticleWall：12 个常用助词墙
 * ========================================================= */

export const PARTICLE_WALL_ITEMS = [
  { p: 'は', hint: '话题聚光灯' }, { p: 'と', hint: '牵手同伴' },
  { p: 'が', hint: '主角特写'   }, { p: 'から', hint: '起点' },
  { p: 'を', hint: '动作靶心'   }, { p: 'まで', hint: '终点' },
  { p: 'に', hint: '落脚点'     }, { p: 'も', hint: '复制粘贴' },
  { p: 'へ', hint: '方向路标'   }, { p: 'の', hint: '所属粘合' },
  { p: 'で', hint: '动作舞台'   }, { p: 'か', hint: '疑问钩子' }
];

// 渲染单条乐高例句（课程内页 / 短文内页 / 助词页 / 工作台共用）
export function renderLegoSentence(item, { onPlay, onShadow } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'koto-lego-item';

  const blocksRow = document.createElement('div');
  blocksRow.className = 'koto-lego-blocks';

  (item.blocks || []).forEach(b => {
    const block = document.createElement('div');
    block.className = `koto-block koto-block--${b.type || 'other'}`;
    block.innerHTML = `
      <span class="koto-block-chip">${b.text}</span>
      <span class="koto-block-label">${b.label || ''}</span>
    `;
    blocksRow.appendChild(block);
  });

  const cn = document.createElement('p');
  cn.className = 'koto-lego-cn';
  cn.textContent = item.cn || '';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'koto-tag koto-tag--leaf';
  playBtn.style.border = 'none';
  playBtn.style.cursor = 'pointer';
  playBtn.textContent = '播放';
  playBtn.onclick = () => onPlay && onPlay(item.jp);

  const shadowBtn = document.createElement('button');
  shadowBtn.type = 'button';
  shadowBtn.className = 'koto-tag koto-tag--ink';
  shadowBtn.style.border = 'none';
  shadowBtn.style.cursor = 'pointer';
  shadowBtn.textContent = '跟读';
  shadowBtn.onclick = () => onShadow && onShadow(item.jp);

  actions.append(playBtn, shadowBtn);
  wrap.append(blocksRow, cn, actions);
  return wrap;
}

// 按课号筛选并渲染某课乐高例句
export function mountLessonLego(container, allLegoData, lessonId, handlers) {
  container.innerHTML = '';
  const list = allLegoData.filter(row => row.lesson === lessonId);
  list.forEach(item => container.appendChild(renderLegoSentence(item, handlers)));
}

// 渲染新版防懵锦囊 N5 25课（严格保留 卡壳现场/大白话破局/一秒口诀/错误 vs 正确）
export function mountGuideN5(container, guideList, { onPlay } = {}) {
  container.innerHTML = '';
  guideList.forEach(g => {
    const card = document.createElement('article');
    card.className = 'koto-lego-item';
    card.innerHTML = `
      <p class="koto-section-label" style="margin-top:4px;">${g.lesson.toUpperCase()}</p>
      <h3 class="koto-row-title" style="font-size:16px;margin-bottom:10px;">${g.title}</h3>
      <p class="koto-lego-cn"><strong>卡壳现场：</strong>${g.stuck}</p>
      <p class="koto-lego-cn"><strong>大白话破局：</strong>${g.explain}</p>
      <p class="koto-tag koto-tag--terracotta" style="display:inline-block;margin:6px 0 12px;">一秒口诀：${g.mnemonic}</p>
      <div style="padding:10px 12px;border-radius:10px;background:#F9F7F2;margin-bottom:8px;">
        <div style="font-size:12px;color:#C98A5B;margin-bottom:4px;">错误 · ${g.wrong.cn}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-family:var(--font-jp);">${g.wrong.jp}</span>
          <button type="button" class="koto-icon-btn" data-say="${g.wrong.jp}">▶</button>
        </div>
      </div>
      <div style="padding:10px 12px;border-radius:10px;background:#F9F7F2;">
        <div style="font-size:12px;color:#6E9A5E;margin-bottom:4px;">正确 · ${g.right.cn}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-family:var(--font-jp);">${g.right.jp}</span>
          <button type="button" class="koto-icon-btn" data-say="${g.right.jp}">▶</button>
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
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'koto-particle-wall';

  PARTICLE_WALL_ITEMS.forEach(item => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'koto-particle-tile';
    tile.innerHTML = `
      <span class="koto-particle-char">${item.p}</span>
      <span class="koto-particle-hint">${item.hint}</span>
    `;
    tile.onclick = () => {
      detailContainer.innerHTML = `<p class="koto-section-label">助词「${item.p}」・${item.hint}</p>`;
      const matched = allLegoData.filter(row =>
        (row.blocks || []).some(b => b.type === 'particle' && b.text === item.p)
      ).slice(0, 6);
      matched.forEach(m => detailContainer.appendChild(renderLegoSentence(m, handlers)));
    };
    grid.appendChild(tile);
  });

  container.appendChild(grid);
}