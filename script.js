const input = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const card = document.getElementById('card');
const cardFooter = document.getElementById('card-footer');
const activeCountEl = document.getElementById('active-count');
const themeBtn = document.getElementById('theme-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let filter = 'all';
let dark = localStorage.getItem('theme') === 'dark';

// Theme
function applyTheme() {
  document.body.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? '☀️' : '🌙';
}

themeBtn.addEventListener('click', () => {
  dark = !dark;
  localStorage.setItem('theme', dark ? 'dark' : 'light');
  applyTheme();
});

applyTheme();

// Input
input.addEventListener('input', () => {
  addBtn.disabled = !input.value.trim();
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

addBtn.addEventListener('click', addTask);

function addTask() {
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now().toString(), text, completed: false });
  input.value = '';
  addBtn.disabled = true;
  save();
  render();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  save();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

document.getElementById('clear-btn').addEventListener('click', () => {
  tasks = tasks.filter(t => !t.completed);
  save();
  render();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function render() {
  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const activeCount = tasks.filter(t => !t.completed).length;
  const hasCompleted = tasks.some(t => t.completed);

  card.style.display = tasks.length ? '' : 'none';
  activeCountEl.textContent = `${activeCount} left`;
  cardFooter.style.display = hasCompleted ? '' : 'none';

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.style.display = '';
    emptyState.textContent =
      filter === 'active'     ? 'No active tasks!' :
      filter === 'completed'  ? 'No completed tasks yet.' :
                                'Your list is empty.';
  } else {
    emptyState.style.display = 'none';

    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' done' : '');
      li.innerHTML = `
        <button class="check-btn" data-id="${task.id}">✓</button>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="delete-btn" data-id="${task.id}">🗑</button>
      `;
      li.querySelector('.check-btn').addEventListener('click', () => toggleTask(task.id));
      li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
      taskList.appendChild(li);
    });
  }
}

render();