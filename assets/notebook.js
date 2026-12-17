(function () {
  'use strict';

  const STORAGE_KEY = 'kotonoha_notebook_v1';
  const $ = (id) => document.getElementById(id);
  let notes = [];
  let selectedId = null;
  let quickNoteId = null;
  let storageReady = true;
  let pageObserver = null;
  let editorDraftTimer = null;
  let editingExistingNote = false;
  let preserveEditorOnBlur = false;

  function readNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((item) =>
        item && typeof item.id === 'string' && typeof item.content === 'string'
      ) : [];
    } catch (error) {
      storageReady = false;
      console.warn('[Kotonoha Notebook] 无法读取随手记数据：', error);
      return [];
    }
  }

  function persist() {
    if (!storageReady) {
      const status = $('notebookSaveStatus');
      if (status) status.textContent = '读取失败，为保护原有笔记，本次已暂停保存。';
      const quickStatus = $('notebookQuickStatus');
      if (quickStatus) quickStatus.textContent = '读取失败，已暂停保存以保护原有笔记。';
      return false;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      return true;
    } catch (error) {
      console.warn('[Kotonoha Notebook] 保存失败：', error);
      const status = $('notebookSaveStatus');
      if (status) status.textContent = '保存失败，请检查 Safari 网站存储空间。';
      const quickStatus = $('notebookQuickStatus');
      if (quickStatus) quickStatus.textContent = '保存失败，请检查浏览器存储空间。';
      return false;
    }
  }

  function makeId() {
    return 'note-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function pageSource() {
    const modal = $('modal');
    if (modal && !modal.classList.contains('hide')) {
      const modalTitle = $('modalTitle')?.textContent.trim();
      if (modalTitle) return modalTitle.slice(0, 30);
    }
    const page = document.querySelector('main section.page:not(.hide)');
    const id = page ? page.id : 'home';
    const labels = {
      home: '首页', courses: '课程学习', kana: '基础假名', vocab: '词汇库',
      grammar: '语法知识库', industry: '食品制造业', progress: '我的页面',
      backup: '数据备份', listening: '听力训练', shadowing: '跟读练习',
      exam: '综合考试', review: '错题复习', shortReading: '短文阅读',
      readingDetail: '短文阅读详情', notebook: '言和随手记'
    };
    const heading = page && page.querySelector('h1,h2,h3');
    return labels[id] || (heading ? heading.textContent.trim().slice(0, 30) : id);
  }

  function formatTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  }

  function createNote(content, source) {
    const now = new Date().toISOString();
    const note = { id: makeId(), content: content || '', source: source || pageSource(), createdAt: now, updatedAt: now };
    notes.unshift(note);
    persist();
    return note;
  }

  function updateNote(id, content) {
    const note = notes.find((item) => item.id === id);
    if (!note) return;
    note.content = content;
    note.updatedAt = new Date().toISOString();
    persist();
    renderList();
    updateStatus();
  }

  function updateStatus() {
    const status = $('notebookSaveStatus');
    if (status) status.textContent = '已自动保存 · ' + formatTime(new Date().toISOString());
    const quickStatus = $('notebookQuickStatus');
    if (quickStatus) quickStatus.textContent = '已自动保存';
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(updateStatus).catch(() => fallbackCopy(value));
    } else fallbackCopy(value);
  }

  function fallbackCopy(value) {
    const field = document.createElement('textarea');
    field.value = value;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    try { document.execCommand('copy'); } catch (error) { console.warn('复制失败', error); }
    field.remove();
  }

  function selectNote(id) {
    if (editorDraftTimer) window.clearTimeout(editorDraftTimer);
    selectedId = id;
    editingExistingNote = true;
    const note = notes.find((item) => item.id === id);
    const editor = $('notebookEditor');
    if (!editor || !note) return;
    editor.value = note.content;
    $('notebookEditorMeta').textContent = note.source + ' · 创建于 ' + formatTime(note.createdAt);
    $('notebookEditor').disabled = false;
    $('notebookEditor').focus();
    renderList();
  }

  function renderList() {
    const host = $('notebookList');
    if (!host) return;
    host.replaceChildren();
    if (!notes.length) {
      const empty = document.createElement('div');
      empty.className = 'notebook-empty';
      empty.textContent = '还没有记录。点击「新建记录」或使用右下角随手记按钮，随时记下日语例句与学习灵感。';
      host.appendChild(empty);
      return;
    }
    notes.forEach((note) => {
      const card = document.createElement('article');
      card.className = 'notebook-note-card' + (note.id === selectedId ? ' is-selected' : '');
      const main = document.createElement('button');
      main.type = 'button';
      main.className = 'notebook-note-main';
      main.addEventListener('click', () => selectNote(note.id));
      const title = document.createElement('strong');
      const firstLine = (note.content.split('\n').find((line) => line.trim()) || '未命名记录').trim();
      title.textContent = firstLine.slice(0, 46);
      const preview = document.createElement('span');
      preview.textContent = note.content.replace(/\s+/g, ' ').slice(0, 100) || '空白记录';
      const meta = document.createElement('small');
      meta.textContent = note.source + ' · ' + formatTime(note.updatedAt);
      main.append(title, preview, meta);
      const actions = document.createElement('div');
      actions.className = 'notebook-note-actions';
      const copy = actionButton('复制', () => copyText(note.content));
      const edit = actionButton('编辑', () => selectNote(note.id));
      const remove = actionButton('删除', () => {
        if (!window.confirm('确定删除这条随手记吗？')) return;
        notes = notes.filter((item) => item.id !== note.id);
        if (selectedId === note.id) {
          selectedId = notes[0] ? notes[0].id : null;
          if (selectedId) selectNote(selectedId);
          else clearEditor();
        }
        persist();
        renderList();
      });
      actions.append(copy, edit, remove);
      card.append(main, actions);
      host.appendChild(card);
    });
  }

  function actionButton(label, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'notebook-action';
    button.textContent = label;
    button.addEventListener('click', handler);
    return button;
  }

  function clearEditor() {
    const editor = $('notebookEditor');
    if (editor) { editor.value = ''; editor.disabled = false; editor.placeholder = '点击这里直接开始记录，输入后会自动创建并保存……'; }
    if ($('notebookEditorMeta')) $('notebookEditorMeta').textContent = '点击这里直接落笔，输入后自动创建并保存；也可以先选择已有记录。';
  }

  function newMainNote() {
    const note = createNote('', pageSource());
    selectNote(note.id);
    renderList();
  }

  function openQuickNote() {
    const overlay = $('notebookQuickOverlay');
    if (!overlay) return;
    if (quickNoteId) {
      const previous = notes.find((item) => item.id === quickNoteId);
      if (previous && !previous.content.trim()) {
        notes = notes.filter((item) => item.id !== quickNoteId);
        persist();
      }
    }
    const note = createNote('', pageSource());
    quickNoteId = note.id;
    $('notebookQuickSource').textContent = '记录来源：' + note.source + ' · ' + formatTime(note.createdAt);
    $('notebookQuickInput').value = '';
    clearLegoFields('notebookQuickLegoPanel');
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('notebook-lock-scroll');
    window.setTimeout(() => $('notebookQuickInput').focus(), 40);
    updateStatus();
  }

  function closeQuickNote() {
    const overlay = $('notebookQuickOverlay');
    if (!overlay) return;
    const draft = notes.find((item) => item.id === quickNoteId);
    if (draft && !draft.content.trim()) {
      notes = notes.filter((item) => item.id !== quickNoteId);
      persist();
      renderList();
    }
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('notebook-lock-scroll');
    quickNoteId = null;
  }

  function bind() {
    $('notebookNew')?.addEventListener('click', newMainNote);
    $('notebookCopyAll')?.addEventListener('click', () => {
      const content = notes.map((note, index) =>
        '【' + (index + 1) + '】' + note.source + ' · ' + formatTime(note.updatedAt) + '\\n' + note.content
      ).join('\\n\\n--------------------\\n\\n');
      if (content) copyText(content);
    });
    $('notebookEditor')?.addEventListener('input', (event) => {
      if (!event.target.value.trim() && !editingExistingNote) return;
      const value = event.target.value;
      if (selectedId) updateNote(selectedId, value);
      else if (value.trim()) {
        const note = createNote(value, pageSource());
        selectedId = note.id;
        $('notebookEditorMeta').textContent = note.source + ' · 创建于 ' + formatTime(note.createdAt);
        renderList();
        updateStatus();
      }
    });
    $('notebookEditor')?.addEventListener('blur', () => {
      if (editingExistingNote || preserveEditorOnBlur) { preserveEditorOnBlur = false; return; }
      const editor = $('notebookEditor');
      if (editor && editor.value.trim()) {
        if (editorDraftTimer) window.clearTimeout(editorDraftTimer);
        editorDraftTimer = window.setTimeout(() => { editor.value = ''; selectedId = null; clearLegoFields('notebookEditorLegoPanel'); }, 0);
      }
    });
    $('notebookQuickButton')?.addEventListener('click', openQuickNote);
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-notebook-entry]') && typeof window.go === 'function') window.go('notebook');
    });
    $('notebookQuickClose')?.addEventListener('click', closeQuickNote);
    $('notebookQuickOverlay')?.addEventListener('click', (event) => {
      if (event.target === $('notebookQuickOverlay')) closeQuickNote();
    });
    $('notebookQuickInput')?.addEventListener('input', (event) => {
      if (quickNoteId) updateNote(quickNoteId, event.target.value);
    });
    $('notebookTemplate')?.addEventListener('click', () => {
      const panel = $('notebookLegoPanel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    $('notebookQuickOpenAll')?.addEventListener('click', () => {
      const id = quickNoteId;
      const input = $('notebookQuickInput');
      if (id && input) updateNote(id, input.value);
      const hasSavedNote = !!(id && notes.some((item) => item.id === id));
      closeQuickNote();
      if (typeof window.go === 'function') window.go('notebook');
      if (hasSavedNote) selectNote(id);
      else clearEditor();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && $('notebookQuickOverlay') && !$('notebookQuickOverlay').hidden) closeQuickNote();
    });
  }

  const LEGO_BLOCKS = [
    ['subject','主语／主题块','例如：私は、田中さんは'],
    ['timeplace','时间／地点块','例如：今日、学校で'],
    ['object','宾语／对象块','例如：水を、本を'],
    ['particle','助词／连接块','例如：は、が、を、に、で、へ'],
    ['predicate','谓语／动作块','例如：食べます、行きました'],
    ['pending','待确认块','放入不确定或有歧义的片段'],
    ['sentence','整句拼装','在这里调整完整日语句子'],
    ['meaning','中文意思','写下整句的中文意思']
  ];

  function appendToInput(inputId, value) {
    const input = $(inputId);
    if (!input) return;
    const addition = String(value || '').trim();
    if (!addition) return;
    const existingLines = input.value.split(/\r?\n/).map((line) => line.trim());
    if (existingLines.includes(addition)) return;
    input.value = input.value.trim() ? input.value.replace(/\s+$/, '') + '\n' + addition : addition;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }

  function clearLegoFields(panelId) {
    const panel = $(panelId);
    if (panel) panel.querySelectorAll('textarea').forEach((field) => { field.value = ''; });
  }

  function syncLegoToDraft(panelId, inputId) {
    const panel = $(panelId);
    const input = $(inputId);
    if (!panel || !input) return;
    const formatted = LEGO_BLOCKS.map(([key, label]) => {
      const value = panel.querySelector('[data-lego-key="' + key + '"] textarea')?.value.trim();
      return value ? '【' + label + '】' + value : '';
    }).filter(Boolean).join('\n');
    if (!formatted) return;
    const sentence = panel.querySelector('[data-lego-key="sentence"] textarea')?.value.trim() || '';
    panel.dataset.syncedDraft = formatted;
    panel.dataset.sourceSentence = sentence;
    if (input.value === formatted) return;
    input.value = formatted;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function mountLegoBlocks(inputId, panelId) {
    const input = $(inputId);
    if (!input || $(panelId)) return;
    const panel = document.createElement('section');
    panel.id = panelId;
    panel.className = 'notebook-lego-panel';
    const heading = document.createElement('div');
    heading.className = 'notebook-lego-heading';
    const title = document.createElement('strong');
    title.textContent = '🧱 乐高方块';
    const split = document.createElement('button');
    split.type = 'button';
    split.className = 'secondary';
    split.textContent = '辅助拆块';
    split.addEventListener('click', () => assistSplit(inputId, panelId));
    heading.append(title, split);
    const grid = document.createElement('div');
    grid.className = 'notebook-lego-grid';
    LEGO_BLOCKS.forEach(([key, label, hint]) => {
      const block = document.createElement('div');
      block.className = 'notebook-lego-block';
      block.dataset.legoKey = key;
      const fieldLabel = document.createElement('label');
      fieldLabel.textContent = label;
      const field = document.createElement('textarea');
      field.rows = key === 'sentence' ? 2 : 1;
      field.placeholder = hint;
      field.setAttribute('aria-label', label);
      const insert = document.createElement('button');
      insert.type = 'button';
      insert.className = 'notebook-lego-insert';
      insert.textContent = key === 'sentence' ? '插入整句' : key === 'meaning' ? '插入中文' : '插入';
      insert.addEventListener('click', () => appendToInput(inputId, '【' + label + '】' + field.value));
      block.append(fieldLabel, field, insert);
      grid.appendChild(block);
    });
    const hint = document.createElement('p');
    hint.className = 'notebook-lego-hint';
    hint.textContent = '辅助试标仅供参考，请按语境随手微调。方块内容会同步到当前草稿并自动保存。';
    panel.append(heading, grid, hint);
    input.parentNode.insertBefore(panel, input);
    if (inputId === 'notebookEditor') panel.addEventListener('pointerdown', () => { preserveEditorOnBlur = true; window.setTimeout(() => { preserveEditorOnBlur = false; }, 0); });
    panel.addEventListener('change', () => syncLegoToDraft(panelId, inputId));
  }

  function assistSplit(inputId, panelId) {
    const input = $(inputId);
    const panel = $(panelId);
    if (!input || !panel) return;
    const sentenceField = panel.querySelector('[data-lego-key="sentence"] textarea');
    const inputValue = input.value.trim();
    const sentence = panel.dataset.syncedDraft === inputValue
      ? (sentenceField?.value.trim() || panel.dataset.sourceSentence || inputValue)
      : inputValue;
    if (!sentence) return;
    const fields = {};
    LEGO_BLOCKS.forEach(([key]) => {
      const host = panel.querySelector('[data-lego-key="' + key + '"] textarea');
      if (host) fields[key] = host;
    });
    Object.values(fields).forEach((field) => { field.value = ''; });
    fields.sentence.value = sentence;
    panel.dataset.sourceSentence = sentence;
    let rest = sentence.replace(/[。！？!?]+$/, '');
    const boundaryParticles = ['から','まで','は','が','を','に','で','へ','と','も','の'];
    const boundary = boundaryParticles.reduce((last, particle) => Math.max(last, rest.lastIndexOf(particle)), -1);
    const predicateTail = rest.slice(boundary + 1);
    const predicate = predicateTail.match(/^([一-龯々ぁ-んァ-ヶー]+(?:ませんでした|ません|ました|ましょう|ませんか|ましたか|ています|ていました|てください|ください|だった|でした|です|ます|する|した|行く|来る|ある|いる))$/);
    if (predicate) {
      fields.predicate.value = predicate[0];
      rest = rest.slice(0, -predicate[0].length);
    }
    const tokens = rest.split(/(は|が|を|に|で|へ|と|も|から|まで|の)/).filter(Boolean);
    const ambiguous = new Set(['と','も','から','まで','の']);
    const particleTarget = (particle) => /^(は|が)$/.test(particle) ? 'subject'
      : particle === 'を' ? 'object'
      : /^(に|で|へ)$/.test(particle) ? 'timeplace' : 'pending';
    for (let index = 0; index < tokens.length; index += 1) {
      const token = tokens[index];
      const isParticle = /^(は|が|を|に|で|へ|と|も|から|まで|の)$/.test(token);
      const nextToken = tokens[index + 1] || '';
      const target = isParticle ? (ambiguous.has(token) ? 'pending' : 'particle')
        : /^(は|が|を|に|で|へ|と|も|から|まで|の)$/.test(nextToken) ? particleTarget(nextToken)
        : 'pending';
      fields[target].value += token;
    }
    if (!fields.predicate.value) fields.pending.value += (fields.pending.value ? '\n' : '') + '句尾谓语未能可靠识别';
    syncLegoToDraft(panelId, inputId);
  }

  function init() {
    notes = readNotes();
    const list = $('notebookList');
    if (!list) return;
    bind();
    renderList();
    clearEditor();
    mountLegoBlocks('notebookQuickInput', 'notebookQuickLegoPanel');
    mountLegoBlocks('notebookEditor', 'notebookEditorLegoPanel');
    const quick = document.createElement('button');
    quick.id = 'notebookQuickButton';
    quick.type = 'button';
    quick.className = 'notebook-fab';
    quick.setAttribute('aria-label', '打开言和随手记');
    quick.innerHTML = '<span aria-hidden="true">✎</span><small>随手记</small>';
    quick.addEventListener('click', openQuickNote);
    document.body.appendChild(quick);
    const refreshFab = () => {
      const notebookPage = $('notebook');
      quick.hidden = !!(notebookPage && !notebookPage.classList.contains('hide'));
    };
    pageObserver = new MutationObserver(refreshFab);
    document.querySelectorAll('main section.page').forEach((page) => pageObserver.observe(page, { attributes: true, attributeFilter: ['class'] }));
    refreshFab();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
