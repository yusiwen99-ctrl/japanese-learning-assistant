(function () {
  'use strict';

  const STORAGE_KEY = 'kotonoha_notebook_v1';
  const TEMPLATE = '例句：\n假名：\n中文：\n备注：';
  const $ = (id) => document.getElementById(id);
  let notes = [];
  let selectedId = null;
  let quickNoteId = null;
  let storageReady = true;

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
    selectedId = id;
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
    if (editor) { editor.value = ''; editor.disabled = true; }
    if ($('notebookEditorMeta')) $('notebookEditorMeta').textContent = '选择一条记录开始编辑，或新建记录。';
  }

  function newMainNote() {
    const note = createNote('', pageSource());
    selectNote(note.id);
    renderList();
  }

  function openQuickNote() {
    const overlay = $('notebookQuickOverlay');
    if (!overlay) return;
    const note = createNote('', pageSource());
    quickNoteId = note.id;
    $('notebookQuickSource').textContent = '记录来源：' + note.source + ' · ' + formatTime(note.createdAt);
    $('notebookQuickInput').value = '';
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
      if (selectedId) updateNote(selectedId, event.target.value);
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
      const input = $('notebookQuickInput');
      input.value = input.value.trim() ? input.value + '\n\n' + TEMPLATE : TEMPLATE;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    });
    $('notebookQuickOpenAll')?.addEventListener('click', () => {
      closeQuickNote();
      if (typeof window.go === 'function') window.go('notebook');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && $('notebookQuickOverlay') && !$('notebookQuickOverlay').hidden) closeQuickNote();
    });
  }

  function init() {
    notes = readNotes();
    const list = $('notebookList');
    if (!list) return;
    bind();
    renderList();
    clearEditor();
    const quick = document.createElement('button');
    quick.id = 'notebookQuickButton';
    quick.type = 'button';
    quick.className = 'notebook-fab';
    quick.setAttribute('aria-label', '打开言和随手记');
    quick.innerHTML = '<span aria-hidden="true">✎</span><small>随手记</small>';
    quick.addEventListener('click', openQuickNote);
    document.body.appendChild(quick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
