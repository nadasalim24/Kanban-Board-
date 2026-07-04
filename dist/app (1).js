"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// --- State ---
let tasks = [];
// --- DOM Elements ---
const modal = document.getElementById('task-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelBtn = document.getElementById('cancel-btn');
const taskForm = document.getElementById('task-form');
const toast = document.getElementById('toast');
// Form Inputs
const inputId = document.getElementById('task-id');
const inputStatus = document.getElementById('task-status');
const inputTitle = document.getElementById('task-title');
const inputPriority = document.getElementById('task-priority');
const inputDate = document.getElementById('task-date');
const inputDesc = document.getElementById('task-desc');
const titleError = document.getElementById('title-error');
const submitBtn = document.getElementById('submit-btn');
const modalTitle = document.getElementById('modal-title');
// Columns
const todoList = document.getElementById('todo-list');
const inprogressList = document.getElementById('inprogress-list');
const completedList = document.getElementById('completed-list');
// Counters
const todoCount = document.getElementById('todo-count');
const inprogressCount = document.getElementById('inprogress-count');
const completedCount = document.getElementById('completed-count');
// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderBoard();
});
// --- LocalStorage ---
function saveTasks() {
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
}
function loadTasks() {
    const saved = localStorage.getItem('kanban_tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}
// --- UI Actions ---
function openModal(taskToEdit) {
    titleError.classList.add('hidden'); // اخفاء الايرور لو موجود
    if (taskToEdit) {
        // حالة التعديل
        modalTitle.textContent = 'Edit Task';
        submitBtn.textContent = 'Save Changes';
        inputId.value = taskToEdit.id;
        inputStatus.value = taskToEdit.status;
        inputTitle.value = taskToEdit.title;
        inputPriority.value = taskToEdit.priority;
        inputDate.value = taskToEdit.dueDate;
        inputDesc.value = taskToEdit.description;
    }
    else {
        // حالة إضافة تاسك جديد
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
function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
// --- Form Submit Handler ---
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
        // Update existing task
        const taskIndex = tasks.findIndex(t => t.id === inputId.value);
        if (taskIndex > -1) {
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title: inputTitle.value.trim(),
                description: inputDesc.value.trim(),
                priority: inputPriority.value,
                dueDate: inputDate.value,
            };
            showToast('Task updated successfully!');
        }
    }
    else {
        // Create new task
        const newTask = {
            id: '#' + Math.floor(1000 + Math.random() * 9000).toString(), // Generate #1234
            title: inputTitle.value.trim(),
            description: inputDesc.value.trim(),
            priority: inputPriority.value,
            dueDate: inputDate.value,
            status: 'To Do',
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
        showToast('Task added successfully!');
    }
    saveTasks();
    renderBoard();
    closeModal();
});
// --- Delete & Move Logic ---
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderBoard();
}
function changeStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        saveTasks();
        renderBoard();
    }
}
// Global function to trigger edit from dynamic HTML
window.editTaskTrigger = (id) => {
    const task = tasks.find(t => t.id === id);
    if (task)
        openModal(task);
};
// --- Rendering Board ---
function renderBoard() {
    // Clear current lists
    todoList.innerHTML = '';
    inprogressList.innerHTML = '';
    completedList.innerHTML = '';
    const todoTasks = tasks.filter(t => t.status === 'To Do');
    const inprogressTasks = tasks.filter(t => t.status === 'In Progress');
    const completedTasks = tasks.filter(t => t.status === 'Completed');
    // Update Counts
    todoCount.textContent = `${todoTasks.length} tasks`;
    inprogressCount.textContent = `${inprogressTasks.length} tasks`;
    completedCount.textContent = `${completedTasks.length} tasks`;
    // Render Empty States if needed
    const emptyHTML = `
        <div class="flex flex-col items-center justify-center text-gray-400 mt-10">
            <svg class="w-12 h-12 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path></svg>
            <p>No tasks yet</p>
            <p class="text-xs mt-1">Click + to add one</p>
        </div>`;
    if (todoTasks.length === 0)
        todoList.innerHTML = emptyHTML;
    if (inprogressTasks.length === 0)
        inprogressList.innerHTML = emptyHTML;
    if (completedTasks.length === 0)
        completedList.innerHTML = emptyHTML;
    // Render Cards
    todoTasks.forEach(task => todoList.appendChild(createCard(task)));
    inprogressTasks.forEach(task => inprogressList.appendChild(createCard(task)));
    completedTasks.forEach(task => completedList.appendChild(createCard(task)));
}
function createCard(task) {
    const card = document.createElement('div');
    card.className = 'bg-white border border-gray-200 p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow relative group';
    // Priority Colors
    let priorityClass = 'text-yellow-600 bg-yellow-50';
    if (task.priority === 'High')
        priorityClass = 'text-red-600 bg-red-50';
    if (task.priority === 'Low')
        priorityClass = 'text-blue-600 bg-blue-50';
    // Overdue Logic
    let isOverdue = false;
    if (task.dueDate && task.status !== 'Completed') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dDate = new Date(task.dueDate);
        if (dDate < today)
            isOverdue = true;
    }
    const overdueBadge = isOverdue ? `<span class="text-xs font-bold px-2 py-1 rounded bg-red-100 text-red-600">▲ OVERDUE</span>` : '';
    // Action Buttons Logic based on Status
    let buttonsHTML = '';
    if (task.status === 'To Do') {
        buttonsHTML = `
            <button onclick="changeStatus('${task.id}', 'In Progress')" class="text-sm font-medium text-yellow-600 hover:text-yellow-700 flex items-center gap-1"><span class="text-lg">▶</span> Start</button>
            <button onclick="changeStatus('${task.id}', 'Completed')" class="text-sm font-medium text-green-600 hover:text-green-700 flex items-center gap-1"><span class="text-lg">✔</span> Complete</button>
        `;
    }
    else if (task.status === 'In Progress') {
        buttonsHTML = `
            <button onclick="changeStatus('${task.id}', 'To Do')" class="text-sm font-medium text-gray-500 hover:text-gray-700 flex items-center gap-1"><span class="text-lg">↩</span> To Do</button>
            <button onclick="changeStatus('${task.id}', 'Completed')" class="text-sm font-medium text-green-600 hover:text-green-700 flex items-center gap-1"><span class="text-lg">✔</span> Complete</button>
        `;
    }
    else {
        buttonsHTML = `
            <button onclick="changeStatus('${task.id}', 'To Do')" class="text-sm font-medium text-gray-500 hover:text-gray-700 flex items-center gap-1"><span class="text-lg">↩</span> To Do</button>
            <button onclick="changeStatus('${task.id}', 'In Progress')" class="text-sm font-medium text-yellow-600 hover:text-yellow-700 flex items-center gap-1"><span class="text-lg">▶</span> Start</button>
        `;
    }
    card.innerHTML = `
        <div class="flex justify-between items-start mb-2">
            <span class="text-xs font-bold text-gray-400">${task.id}</span>
            <div class="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button onclick="window.editTaskTrigger('${task.id}')" class="text-gray-400 hover:text-indigo-600"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg></button>
                <button onclick="deleteTask('${task.id}')" class="text-gray-400 hover:text-red-600"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
            </div>
        </div>
        <h3 class="font-bold text-gray-800 mb-1">${task.title}</h3>
        ${task.description ? `<p class="text-sm text-gray-500 mb-3 line-clamp-2">${task.description}</p>` : ''}
        <div class="flex flex-wrap items-center gap-2 mb-4">
            <span class="text-xs font-bold px-2 py-1 rounded ${priorityClass}">● ${task.priority.toUpperCase()}</span>
            ${overdueBadge}
        </div>
        <div class="flex justify-between items-center border-t pt-3">
            <div class="flex gap-3">
                ${buttonsHTML}
            </div>
        </div>
    `;
    // Make global functions for inline onclick handlers
    window.changeStatus = changeStatus;
    window.deleteTask = deleteTask;
    return card;
}
// --- Event Listeners ---
openModalBtn.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
// Close modal if clicked outside
window.addEventListener('click', (e) => {
    if (e.target === modal)
        closeModal();
});
//# sourceMappingURL=app.js.map