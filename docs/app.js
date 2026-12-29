const SB_URL = 'https://lzpqgyvbwjfpueasixll.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx6cHFneXZid2pmcHVlYXNpeGxsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3ODE1NTIsImV4cCI6MjEwOTM1NzU1Mn0.BEjzrt3VClEbhWjq2sTCVNK7zjNHtSmPg3KlWZeoFXU';
const TABLE = SB_URL + '/rest/v1/tasks';
const HEADERS = {
  apikey: SB_KEY,
  Authorization: 'Bearer ' + SB_KEY,
  'Content-Type': 'application/json'
};
let currentFilter = '全部';

const listEl = document.getElementById('task-list');
const emptyTip = document.getElementById('empty-tip');
const titleInput = document.getElementById('title-input');
const prioritySelect = document.getElementById('priority-select');
const addBtn = document.getElementById('add-btn');

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

async function loadTasks() {
  let url = TABLE + '?select=*&order=created_at.desc';
  if (currentFilter !== '全部') {
    url += '&priority=eq.' + encodeURIComponent(currentFilter);
  }
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.message || '加载任务失败');
      return;
    }
    render(await res.json());
  } catch (e) {
    alert('加载任务失败，请检查网络后刷新');
  }
}

function render(tasks) {
  listEl.innerHTML = '';
  emptyTip.hidden = tasks.length > 0;

  tasks.forEach((t) => {
    const li = document.createElement('li');
    li.className = 'task-item' + (t.completed ? ' completed' : '');
    li.dataset.id = t.id;
    li.innerHTML =
      '<div class="task-main">' +
        '<div class="task-title">' + esc(t.title) + '</div>' +
        '<div class="task-meta">' +
          '<span class="badge badge-' + esc(t.priority) + '">' + esc(t.priority) + '</span>' +
          '<span class="status-text">' + (t.completed ? '已完成' : '未完成') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="task-actions">' +
        '<button class="btn-toggle" type="button">' + (t.completed ? '未完成' : '完成') + '</button>' +
        '<button class="btn-delete" type="button">删除</button>' +
      '</div>';
    listEl.appendChild(li);
  });
}

async function addTask() {
  const title = titleInput.value.trim();
  if (!title) {
    alert('请输入任务标题');
    titleInput.focus();
    return;
  }
  try {
    const res = await fetch(TABLE, {
      method: 'POST',
      headers: Object.assign({ Prefer: 'return=representation' }, HEADERS),
      body: JSON.stringify({ title: title, priority: prioritySelect.value })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.message || '添加任务失败');
      return;
    }
    titleInput.value = '';
    loadTasks();
  } catch (e) {
    alert('添加任务失败，请检查网络');
  }
}

async function toggleTask(id, completed) {
  try {
    const res = await fetch(TABLE + '?id=eq.' + id, {
      method: 'PATCH',
      headers: HEADERS,
      body: JSON.stringify({ completed: completed })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.message || '更新状态失败');
      return;
    }
    loadTasks();
  } catch (e) {
    alert('更新状态失败，请检查网络');
  }
}

async function deleteTask(id) {
  try {
    const res = await fetch(TABLE + '?id=eq.' + id, { method: 'DELETE', headers: HEADERS });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.message || '删除任务失败');
      return;
    }
    loadTasks();
  } catch (e) {
    alert('删除任务失败，请检查网络');
  }
}

addBtn.addEventListener('click', addTask);
titleInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });

document.getElementById('filter-bar').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  currentFilter = btn.dataset.filter;
  loadTasks();
});

listEl.addEventListener('click', (e) => {
  const li = e.target.closest('.task-item');
  if (!li) return;
  const id = li.dataset.id;
  if (e.target.classList.contains('btn-delete')) {
    if (confirm('确定删除这条任务吗？')) deleteTask(id);
  } else if (e.target.classList.contains('btn-toggle')) {
    const completed = li.classList.contains('completed');
    toggleTask(id, !completed);
  }
});

loadTasks();
