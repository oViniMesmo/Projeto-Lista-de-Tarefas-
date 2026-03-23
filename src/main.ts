import './index.css';
import Sortable from 'sortablejs';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

const STORAGE_KEY = 'todo_tasks_v1';

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks(): Task[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Erro ao carregar tarefas:', e);
    }
  }
  return [
    { id: '1', text: 'Estudar modelagem de sistemas', completed: false },
    { id: '2', text: 'Finalizar protótipo da lista', completed: true },
  ];
}

let tasks: Task[] = loadTasks();

const todoListEl = document.getElementById('todo-list')!;
const doneListEl = document.getElementById('done-list')!;
const todoForm = document.getElementById('todo-form') as HTMLFormElement;
const todoInput = document.getElementById('todo-input') as HTMLInputElement;
const totalCountEl = document.getElementById('total-count')!;
const todoCountEl = document.getElementById('todo-count')!;
const doneCountEl = document.getElementById('done-count')!;
const limitWarning = document.getElementById('limit-warning')!;
const addBtn = document.getElementById('add-btn') as HTMLButtonElement;

function render() {
  todoListEl.innerHTML = '';
  doneListEl.innerHTML = '';

  const todoTasks = tasks.filter(t => !t.completed);
  const doneTasks = tasks.filter(t => t.completed);

  todoTasks.forEach(task => {
    todoListEl.appendChild(createTaskElement(task));
  });

  doneTasks.forEach(task => {
    doneListEl.appendChild(createTaskElement(task));
  });

  totalCountEl.textContent = tasks.length.toString();
  todoCountEl.textContent = todoTasks.length.toString();
  doneCountEl.textContent = doneTasks.length.toString();

  const isLimitReached = tasks.length >= 10;
  todoInput.disabled = isLimitReached;
  addBtn.disabled = isLimitReached || !todoInput.value.trim();
  limitWarning.classList.toggle('hidden', !isLimitReached);

  if (todoTasks.length === 0) {
    todoListEl.innerHTML = '<div class="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400"><p class="text-sm">Nenhuma tarefa pendente</p></div>';
  }

  if (doneTasks.length === 0) {
    doneListEl.innerHTML = '<div class="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400"><p class="text-sm">Nada concluído ainda</p></div>';
  }

  saveTasks();
}

function createTaskElement(task: Task): HTMLElement {
  const div = document.createElement('div');
  div.dataset.id = task.id;
  div.className = `group flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl shadow-sm transition-all cursor-grab active:cursor-grabbing ${task.completed ? 'bg-slate-50 border-slate-100' : ''}`;
  
  div.innerHTML = `
    <button class="toggle-btn flex-shrink-0 transition-colors ${task.completed ? 'text-emerald-500' : 'text-slate-300 hover:text-indigo-500'}">
      ${task.completed 
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' 
        : '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle></svg>'}
    </button>

    <span class="flex-grow text-sm font-medium transition-all ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}">
      ${task.text}
    </span>

    <button class="remove-btn p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all md:opacity-0 md:group-hover:opacity-100">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
    </button>
  `;

  div.querySelector('.toggle-btn')!.addEventListener('click', () => {
    task.completed = !task.completed;
    render();
  });

  div.querySelector('.remove-btn')!.addEventListener('click', () => {
    tasks = tasks.filter(t => t.id !== task.id);
    render();
  });

  return div;
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim().substring(0, 25);
  if (text && tasks.length < 10) {
    tasks.push({
      id: Math.random().toString(36).substring(2, 9),
      text,
      completed: false
    });
    todoInput.value = '';
    render();
  }
});

todoInput.addEventListener('input', () => {
  addBtn.disabled = tasks.length >= 10 || !todoInput.value.trim();
});

// Initialize Sortable
const sortableOptions = {
  animation: 150,
  ghostClass: 'opacity-50',
  onEnd: () => {
    // Update tasks array based on new DOM order
    const newTasks: Task[] = [];
    
    // Get all items from both lists in their current order
    const todoIds = Array.from(todoListEl.querySelectorAll('[data-id]')).map(el => (el as HTMLElement).dataset.id);
    const doneIds = Array.from(doneListEl.querySelectorAll('[data-id]')).map(el => (el as HTMLElement).dataset.id);
    
    todoIds.forEach(id => {
      const task = tasks.find(t => t.id === id);
      if (task) {
        task.completed = false;
        newTasks.push(task);
      }
    });
    
    doneIds.forEach(id => {
      const task = tasks.find(t => t.id === id);
      if (task) {
        task.completed = true;
        newTasks.push(task);
      }
    });
    
    tasks = newTasks;
    render();
  }
};

new Sortable(todoListEl, { ...sortableOptions, group: 'tasks' });
new Sortable(doneListEl, { ...sortableOptions, group: 'tasks' });

render();
