const STORAGE_KEY = "todo_tasks";

// DOM Elements
const form = document.getElementById("todo-form");
const taskInput = document.getElementById("task-input");
const errorMsg = document.getElementById("error-msg");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");

let editingTaskId = null;
const filterButtons = document.querySelectorAll(".filter-btn");

let currentFilter = "all";

// Retrieve saved tasks from Local Storage on page load
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Save tasks array to Local Storage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Update remaining task counter
function updateCount() {
    const remaining = tasks.filter((task) => !task.completed).length;
    taskCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`;
}

// Render tasks dynamically to the DOM
function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter((task) => {
        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    if (tasks.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-state";
        emptyItem.textContent = "No tasks yet. Add one above!";
        taskList.appendChild(emptyItem);
        updateCount();
        return;
    }

    if (filteredTasks.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-state";
        emptyItem.textContent = `No ${currentFilter} tasks.`;
        taskList.appendChild(emptyItem);
        updateCount();
        return;
    }

    filteredTasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = `task-item ${task.completed ? "completed" : ""}`;

        const leftDiv = document.createElement("div");
        leftDiv.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        const date = document.createElement("small");
        date.className = "task-date";
        date.textContent = `Created: ${task.createdAt}`;

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        const textContainer = document.createElement("div");
        textContainer.className = "task-details";
        textContainer.append(span, date);

        leftDiv.append(checkbox, textContainer);
        li.append(leftDiv, editBtn, deleteBtn);
        taskList.appendChild(li);
    });

    updateCount();
}

// Add a new task
function addTask(text) {
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toLocaleString()
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
}

// Edit an existing task
function editTask(id) {
    const task = tasks.find((task) => task.id === id);

    taskInput.value = task.text;
    editingTaskId = id;

    submitBtn.textContent = "Update";
    cancelBtn.hidden = false;

    taskInput.focus();
}

// Toggle task completion
function toggleTask(id) {
    tasks = tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);

    // Reset edit mode if the deleted task was being edited
    if (editingTaskId === id) {
        editingTaskId = null;
        taskInput.value = "";
        submitBtn.textContent = "Add";
        cancelBtn.hidden = true;
        errorMsg.textContent = "";
    }

    saveTasks();
    renderTasks();
}

// Cancel editing
cancelBtn.addEventListener("click", () => {
    editingTaskId = null;
    taskInput.value = "";
    submitBtn.textContent = "Add";
    cancelBtn.hidden = true;
    errorMsg.textContent = "";
    taskInput.focus();
});

// Clear error message when user starts typing
taskInput.addEventListener("input", () => {
    if (taskInput.value.trim() !== "") {
        errorMsg.textContent = "";
    }
});

// Handle form submission with basic input validation
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();

    if (text === "") {
        errorMsg.textContent = "Please enter a task.";
        taskInput.focus();
        return;
    }

    errorMsg.textContent = "";
    if (editingTaskId !== null) {
        tasks = tasks.map((task) =>
            task.id === editingTaskId ? { ...task, text: text } : task
        );

        saveTasks();
        renderTasks();

        editingTaskId = null;
        submitBtn.textContent = "Add";
        cancelBtn.hidden = true;
    } else {
        addTask(text);
    }
    taskInput.value = "";
    taskInput.focus();
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// Initial render on page load
renderTasks();