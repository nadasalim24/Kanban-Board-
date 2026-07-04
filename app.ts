// --- 1. Types & Interfaces ---
type TaskStatus = 'To Do' | 'In Progress' | 'Completed';
type KanbanPriority = 'Low' | 'Medium' | 'High';

interface Task {
    id: string;
    title: string;
    description: string;
    priority: KanbanPriority;
    dueDate: string;
    status: TaskStatus;
    createdAt: string;
}

// --- 2. State (Data) ---
let tasks: Task[] = [];

// --- 3. DOM Elements ---
const modal = document.getElementById('task-modal') as HTMLDivElement;
const openModalBtn = document.getElementById('open-modal-btn') as HTMLButtonElement;
const closeModalBtn = document.getElementById('close-modal-btn') as HTMLButtonElement;
const cancelBtn = document.getElementById('cancel-btn') as HTMLButtonElement;
const taskForm = document.getElementById('task-form') as HTMLFormElement;
const toast = document.getElementById('toast') as HTMLDivElement;

// Form Inputs
const inputId = document.getElementById('task-id') as HTMLInputElement;
const inputStatus = document.getElementById('task-status') as HTMLInputElement;
const inputTitle = document.getElementById('task-title') as HTMLInputElement;
const inputPriority = document.getElementById('task-priority') as HTMLSelectElement;
const inputDate = document.getElementById('task-date') as HTMLInputElement;
const inputDesc = document.getElementById('task-desc') as HTMLTextAreaElement;
const titleError = document.getElementById('title-error') as HTMLParagraphElement;
const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;
const modalTitle = document.getElementById('modal-title') as HTMLHeadingElement;

// Columns & Counters
const todoList = document.getElementById('todo-list') as HTMLDivElement;
const inprogressList = document.getElementById('inprogress-list') as HTMLDivElement;
const completedList = document.getElementById('completed-list') as HTMLDivElement;
const todoCount = document.getElementById('todo-count') as HTMLSpanElement;
const inprogressCount = document.getElementById('inprogress-count') as HTMLSpanElement;
const completedCount = document.getElementById('completed-count') as HTMLSpanElement;

// --- 4. Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderBoard();
});

// --- 5. LocalStorage ---
function saveTasks() {
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const saved = localStorage.getItem('kanban_tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}

// --- 6. UI Actions & Toast ---
function openModal(taskToEdit?: Task) {
    titleError.classList.add('hidden');
    if (taskToEdit) {
        modalTitle.textContent = 'Edit Task';
        submitBtn.textContent = 'Save Changes';
        inputId.value = taskToEdit.id;
        inputStatus.value = taskToEdit.status;
        inputTitle.value = taskToEdit.title;
        inputPriority.value = taskToEdit.priority;
        inputDate.value = taskToEdit.dueDate;
        inputDesc.value = taskToEdit.description;
    } else {
        modalTitle.textContent = 'Create New Task';
        submitBtn.textContent = '+ Add Task';
        taskForm.reset();
        inputId.value = '';
        inputStatus.value = 'To Do';
    }
    modal.classList.remove('hidden');
}

function closeModal() {
    modal.classList.add('hidden');
}

function showToast(message: string) {
    toast.textContent = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// --- 7. Form Submit Handler ---
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Validation
    if (inputTitle.value.trim().length < 3) {
        titleError.classList.remove('hidden');
        return;
    }
    titleError.classList.add('hidden');

    const isEdit = inputId.value !== '';
    
    if (isEdit) {
        // Update
        const taskIndex = tasks.findIndex(t => t.id === inputId.value);
        if (taskIndex > -1) {
            tasks[taskIndex].title = inputTitle.value.trim();
            tasks[taskIndex].description = inputDesc.value.trim();
            tasks[taskIndex].priority = inputPriority.value as KanbanPriority;
            tasks[taskIndex].dueDate = inputDate.value;
            
            showToast('Task updated successfully!');
        }
    } else {
        // Create
        const newTask: Task = {
            id: '#' + Math.floor(1000 + Math.random() * 9000).toString(),
            title: inputTitle.value.trim(),
            description: inputDesc.value.trim(),
            priority: inputPriority.value as KanbanPriority,
            dueDate: inputDate.value,
            status: 'To Do',
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
        showToast('Task added successfully! 🎉');
    }

    saveTasks();
    renderBoard();
    closeModal();
});

// --- 8. Delete & Move Logic ---
function deleteTask(id: string) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderBoard();
    showToast('Task deleted! 🗑️');
}

function changeStatus(id: string, newStatus: TaskStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        saveTasks();
        renderBoard();
        
        if (newStatus === 'In Progress') {
            showToast('Task started! ⏳');
        } else if (newStatus === 'Completed') {
            showToast('Task completed! ✅');
        } else {
            showToast('Task moved to To Do! 📋');
        }
    }
}

// Global function to trigger edit from dynamic HTML
(window as any).editTaskTrigger = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) openModal(task);
};

// --- 9. Rendering Board ---
function renderBoard() {
    todoList.innerHTML = '';
    inprogressList.innerHTML = '';
    completedList.innerHTML = '';

    const todoTasks = tasks.filter(t => t.status === 'To Do');
    const inprogressTasks = tasks.filter(t => t.status === 'In Progress');
    const completedTasks = tasks.filter(t => t.status === 'Completed');

    todoCount.textContent = `${todoTasks.length} tasks`;
    inprogressCount.textContent = `${inprogressTasks.length} tasks`;
    completedCount.textContent = `${completedTasks.length} tasks`;

    const emptyHTML = `
        <div class="flex flex-col items-center justify-center text-gray-400 mt-10">
            <svg class="w-12 h-12 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path></svg>
            <p>No tasks yet</p>
            <p class="text-xs mt-1">Click + to add one</p>
        </div>`;

    if (todoTasks.length === 0) todoList.innerHTML = emptyHTML;
    if (inprogressTasks.length === 0) inprogressList.innerHTML = emptyHTML;
    if (completedTasks.length === 0) completedList.innerHTML = emptyHTML;

    todoTasks.forEach(task => todoList.appendChild(createCard(task)));
    inprogressTasks.forEach(task => inprogressList.appendChild(createCard(task)));
    completedTasks.forEach(task => completedList.appendChild(createCard(task)));
}

// --- 10. Create Card (The UI for each task) ---
function createCard(task: Task): HTMLElement {
    const card = document.createElement('div');
    card.className = 'bg-white border border-gray-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-all relative group';
    
    let priorityClass = 'text-orange-600 bg-orange-50';
    if (task.priority === 'High') priorityClass = 'text-red-600 bg-red-50';
    if (task.priority === 'Low') priorityClass = 'text-blue-600 bg-blue-50';

    let isOverdue = false;
    if (task.dueDate && task.status !== 'Completed') {
        const today = new Date();
        today.setHours(0,0,0,0);
        const dDate = new Date(task.dueDate);
        if (dDate < today) isOverdue = true;
    }
    
    const overdueBadge = isOverdue 
        ? `<span class="text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide bg-red-100 text-red-600">OVERDUE</span>` 
        : (task.dueDate ? `<span class="text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide bg-orange-100 text-orange-600">DUE SOON</span>` : '');

    const dateObj = new Date(task.createdAt);
    const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    let buttonsHTML = '';
    const startBtn = `<button onclick="changeStatus('${task.id}', 'In Progress')" class="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-600 rounded-lg text-sm font-semibold hover:bg-orange-100 transition-colors"><svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M4 4l12 6-12 6z"/></svg> Start</button>`;
    const completeBtn = `<button onclick="changeStatus('${task.id}', 'Completed')" class="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-sm font-semibold hover:bg-green-100 transition-colors"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg> Complete</button>`;
    const todoBtn = `<button onclick="changeStatus('${task.id}', 'To Do')" class="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg> To Do</button>`;

    if (task.status === 'To Do') {
        buttonsHTML = startBtn + completeBtn;
    } else if (task.status === 'In Progress') {
        buttonsHTML = todoBtn + completeBtn;
    } else {
        buttonsHTML = todoBtn + startBtn;
    }

    card.innerHTML = `
        <div class="flex justify-between items-center mb-3">
            <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-blue-300"></div>
                <span class="text-[11px] font-bold text-gray-400">${task.id}</span>
            </div>
            <div class="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button onclick="window.editTaskTrigger('${task.id}')" class="text-gray-400 hover:text-indigo-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                </button>
                <button onclick="deleteTask('${task.id}')" class="text-gray-400 hover:text-red-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        </div>
        <h3 class="font-bold text-gray-800 mb-1 text-base">${task.title}</h3>
        ${task.description ? `<p class="text-sm text-gray-500 mb-4 line-clamp-2">${task.description}</p>` : ''}
        
        <div class="flex flex-wrap items-center gap-2 mb-4">
            <span class="text-[10px] font-bold px-2 py-1 rounded-md tracking-wide ${priorityClass}">● ${task.priority.toUpperCase()}</span>
            ${overdueBadge}
        </div>

        <div class="flex items-center gap-4 text-xs font-semibold text-gray-400 mb-4">
            <div class="flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                ${formattedDate}
            </div>
            <div class="flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Just now
            </div>
        </div>

        <div class="flex gap-2">
            ${buttonsHTML}
        </div>
    `;

    (window as any).changeStatus = changeStatus;
    (window as any).deleteTask = deleteTask;

    return card;
}

// --- 11. Event Listeners ---
openModalBtn.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);

window.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});