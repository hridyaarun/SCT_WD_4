// DOM Elements
const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const taskTime = document.getElementById('taskTime');
const categorySelect = document.getElementById('categorySelect');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalTasksSpan = document.getElementById('totalTasks');
const completedTasksSpan = document.getElementById('completedTasks');

// Modal Elements
const editModal = document.getElementById('editModal');
const closeBtn = document.querySelector('.close');
const editTaskInput = document.getElementById('editTaskInput');
const editTaskDate = document.getElementById('editTaskDate');
const editTaskTime = document.getElementById('editTaskTime');
const editCategorySelect = document.getElementById('editCategorySelect');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// Global State
let tasks = [];
let currentFilter = 'all';
let currentEditingId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    setTodayDate();
    renderTasks();
    addEventListeners();
});

// Event Listeners
function addEventListeners() {
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    closeBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    saveEditBtn.addEventListener('click', saveEdit);

    window.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
}

// Set today's date as default
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    taskDate.value = today;
}

// Add Task
function addTask() {
    const taskText = taskInput.value.trim();
    const date = taskDate.value;
    const time = taskTime.value;
    const category = categorySelect.value;

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        date: date,
        time: time,
        category: category,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    clearInputs();
}

// Clear Inputs
function clearInputs() {
    taskInput.value = '';
    taskTime.value = '';
    setTodayDate();
    categorySelect.value = 'Work';
}

// Render Tasks
function renderTasks() {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<p class="empty-message">No tasks yet. Add one to get started! ✨</p>';
        updateStats();
        return;
    }

    filteredTasks.forEach(task => {
        const li = createTaskElement(task);
        taskList.appendChild(li);
    });

    updateStats();
}

// Create Task Element
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    if (task.completed) li.classList.add('completed');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    const content = document.createElement('div');
    content.className = 'task-content';

    const text = document.createElement('div');
    text.className = 'task-text';
    text.textContent = task.text;

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    if (task.date) {
        const dateDiv = document.createElement('span');
        dateDiv.className = 'task-date';
        dateDiv.textContent = formatDate(task.date);
        meta.appendChild(dateDiv);
    }

    if (task.time) {
        const timeDiv = document.createElement('span');
        timeDiv.className = 'task-time';
        timeDiv.textContent = formatTime(task.time);
        meta.appendChild(timeDiv);
    }

    const categoryDiv = document.createElement('span');
    categoryDiv.className = 'task-category';
    categoryDiv.textContent = task.category;
    meta.appendChild(categoryDiv);

    content.appendChild(text);
    content.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openEditModal(task));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(content);
    li.appendChild(actions);

    return li;
}

// Toggle Complete
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Delete Task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }
}

// Open Edit Modal
function openEditModal(task) {
    currentEditingId = task.id;
    editTaskInput.value = task.text;
    editTaskDate.value = task.date;
    editTaskTime.value = task.time;
    editCategorySelect.value = task.category;
    editModal.classList.add('show');
}

// Close Edit Modal
function closeEditModal() {
    editModal.classList.remove('show');
    currentEditingId = null;
}

// Save Edit
function saveEdit() {
    const task = tasks.find(t => t.id === currentEditingId);
    if (task) {
        task.text = editTaskInput.value.trim();
        task.date = editTaskDate.value;
        task.time = editTaskTime.value;
        task.category = editCategorySelect.value;

        if (task.text === '') {
            alert('Task name cannot be empty!');
            return;
        }

        saveTasks();
        renderTasks();
        closeEditModal();
    }
}

// Update Stats
function updateStats() {
    totalTasksSpan.textContent = tasks.length;
    completedTasksSpan.textContent = tasks.filter(t => t.completed).length;
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Format Time
function formatTime(timeString) {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

// Local Storage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const stored = localStorage.getItem('tasks');
    tasks = stored ? JSON.parse(stored) : [];
}
