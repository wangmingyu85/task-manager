const STORE_KEY = 'wm_tasks_v1';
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

function readAll() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function writeAll(arr) {
  localStorage.setItem(STORE_KEY, JSON.stringify(arr));
}

function loadTasks() {
  const all = readAll().sort((a, b) => b.createdAt - a.createdAt);
  const tasks = currentFilter === '全部'
    ? all
    : all.filter((t) => t.priority === currentFilter);
  render(tasks);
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

function addTask() {
  const title = titleInput.value.trim();
  if (!title) {
    alert('请输入任务标题');
    titleInput.focus();
    return;
  }
  const arr = readAll();
  arr.push({
    id: Date.now(),
    title: title,
    priority: prioritySelect.value,
    completed: false,
    createdAt: Date.now()
  });
  writeAll(arr);
  titleInput.value = '';
  loadTasks();
}

function toggleTask(id, completed) {
  const arr = readAll();
  const item = arr.find((t) => t.id === id);
  if (!item) return;
  item.completed = completed;
  writeAll(arr);
  loadTasks();
}

function deleteTask(id) {
  const arr = readAll().filter((t) => t.id !== id);
  writeAll(arr);
  loadTasks();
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
  const id = Number(li.dataset.id);
  if (e.target.classList.contains('btn-delete')) {
    if (confirm('确定删除这条任务吗？')) deleteTask(id);
  } else if (e.target.classList.contains('btn-toggle')) {
    const completed = li.classList.contains('completed');
    toggleTask(id, !completed);
  }
});

loadTasks();
