
// ==================================
// TASKFLOW - JAVASCRIPT
// ==================================

// Get saved tasks from browser storage

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

let editingId = null;
let currentPage = "dashboard";

// HTML elements

const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const celebration = document.getElementById("celebration");

// Save tasks

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Escape text entered by users

function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

// ==================================
// CREATE TASK
// ==================================

function openForm() {
    editingId = null;
    taskForm.reset();

    document.getElementById("modalTitle").textContent =
        "Create New Task";

    document.getElementById("taskModal").style.display = "flex";
}

function closeForm() {
    taskModal.style.display = "none";
}

document.getElementById("addTaskBtn").onclick = openForm;
document.getElementById("welcomeAddBtn").onclick = openForm;
document.getElementById("closeModal").onclick = closeForm;
document.getElementById("cancelModal").onclick = closeForm;

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newStatus = document.getElementById("taskStatus").value;

    const task = {
        id: editingId || Date.now(),
        title: document.getElementById("taskTitle").value.trim(),
        description: document.getElementById("taskDescription").value.trim(),
        date: document.getElementById("taskDate").value,
        priority: document.getElementById("taskPriority").value,
        status: newStatus
    };

    if (editingId !== null) {

        const oldTask = tasks.find(t => t.id === editingId);

        const becameCompleted =
            oldTask && oldTask.status !== "Completed" &&
            newStatus === "Completed";

        tasks = tasks.map(t => t.id === editingId ? task : t);

        if (becameCompleted) {
            showCelebration();
        }

    } else {

        tasks.push(task);

        if (newStatus === "Completed") {
            showCelebration();
        }
    }

    saveTasks();
    renderTasks();
    closeForm();

    taskForm.reset();
});

// ==================================
// VIEW TASK
// ==================================

function viewTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    alert(
        "✦ TASK DETAILS ✦\n\n" +
        "Title: " + task.title +
        "\nDescription: " + task.description +
        "\nDue Date: " + task.date +
        "\nPriority: " + task.priority +
        "\nStatus: " + task.status
    );
}

// ==================================
// UPDATE TASK
// ==================================

function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    editingId = id;

    document.getElementById("modalTitle").textContent =
        "Update Your Task";

    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskDescription").value = task.description;
    document.getElementById("taskDate").value = task.date;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskStatus").value = task.status;

    taskModal.style.display = "flex";
}

// ==================================
// DELETE TASK
// ==================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(t => t.id !== id);

    saveTasks();
    renderTasks();
}

// ==================================
// MARK TASK COMPLETED
// ==================================

function completeTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task || task.status === "Completed") return;

    task.status = "Completed";

    saveTasks();
    renderTasks();

    showCelebration();
}

// ==================================
// GOLDEN FALLING STAR ANIMATION
// ==================================

function showCelebration() {

    celebration.classList.remove("hidden");

    // Create falling golden stars

    for (let i = 0; i < 45; i++) {

        const star = document.createElement("span");

        star.className = "falling-star";
        star.textContent = "★";

        star.style.left = Math.random() * 100 + "%";
        star.style.animationDelay = Math.random() * 1.5 + "s";
        star.style.fontSize = (12 + Math.random() * 22) + "px";

        celebration.appendChild(star);

        setTimeout(() => star.remove(), 4500);
    }

    // Hide celebration

    setTimeout(() => {
        celebration.classList.add("hidden");
        celebration.querySelectorAll(".falling-star")
            .forEach(star => star.remove());
    }, 3200);
}

// ==================================
// DISPLAY TASKS
// ==================================

function renderTasks() {

    let visibleTasks = tasks;

    // Page filtering

    if (currentPage === "pending") {
        visibleTasks = tasks.filter(t => t.status === "Pending");
    }

    if (currentPage === "progress") {
        visibleTasks = tasks.filter(t => t.status === "In Progress");
    }

    if (currentPage === "completed") {
        visibleTasks = tasks.filter(t => t.status === "Completed");
    }

    // Search filter

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    visibleTasks = visibleTasks.filter(t =>
        t.title.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search)
    );

    // Priority filter

    const priority = document.getElementById("priorityFilter").value;

    if (priority !== "All") {
        visibleTasks = visibleTasks.filter(t =>
            t.priority === priority
        );
    }

    taskList.innerHTML = "";

    if (visibleTasks.length === 0) {

        taskList.innerHTML =
            '<div class="empty-message">✦ No tasks found. Start creating your goals!</div>';

    }

    visibleTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        const statusClass = task.status.replace(" ", "-");

        card.innerHTML = `
            <h3>${safeText(task.title)}</h3>

            <p>${safeText(task.description)}</p>

            <div class="task-info">
                Due: ${safeText(task.date)}
                &nbsp; | &nbsp;
                Priority: ${safeText(task.priority)}
            </div>

            <span class="status ${statusClass}">
                ${safeText(task.status)}
            </span>

            <div class="task-actions">

                <button class="view-btn"
                    onclick="viewTask(${task.id})">
                    View
                </button>

                <button class="edit-btn"
                    onclick="editTask(${task.id})">
                    Edit
                </button>

                <button class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    Delete
                </button>

                ${task.status !== "Completed" ? `
                    <button class="complete-btn"
                        onclick="completeTask(${task.id})">
                        ✓ Complete
                    </button>
                ` : ""}

            </div>
        `;

        taskList.appendChild(card);

    });

    updateStatistics();
}

// ==================================
// DASHBOARD COUNTS
// ==================================


function updateStatistics() {

    const total = tasks.length;

    const pending = tasks.filter(
        t => t.status === "Pending"
    ).length;

    const progress = tasks.filter(
        t => t.status === "In Progress"
    ).length;

    const completed = tasks.filter(
        t => t.status === "Completed"
    ).length;

    // Update dashboard cards

    document.getElementById("totalCount").textContent = total;

    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("progressCount").textContent = progress;

    document.getElementById("completedCount").textContent = completed;

    // Calculate completion percentage

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Update circular progress

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressCompleted").textContent =
        completed;

    document.getElementById("progressTotal").textContent =
        total;

    const circle = document.getElementById("progressCircle");

    circle.style.setProperty(
        "--progress",
        (percentage * 3.6) + "deg"
    );
}

// SIDEBAR NAVIGATION
// ==================================

document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        currentPage = this.dataset.page;

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        const titles = {
            dashboard: "Dashboard",
            tasks: "All Tasks",
            pending: "Pending Tasks",
            progress: "In Progress Tasks",
            completed: "Completed Tasks"
        };

        document.getElementById("pageTitle").textContent =
            titles[currentPage];

        document.getElementById("dashboardPage").classList.remove("hidden");
        document.getElementById("settingsPage").classList.add("hidden");

        document.getElementById("searchInput").value = "";
        document.getElementById("priorityFilter").value = "All";

        renderTasks();

    });

});

// ==================================
// SEARCH
// ==================================

document.getElementById("searchInput").addEventListener(
    "input", renderTasks
);

document.getElementById("priorityFilter").addEventListener(
    "change", renderTasks
);

// ==================================
// SETTINGS
// ==================================

const settingsBtn = document.getElementById("settingsBtn");

settingsBtn.onclick = function() {

    document.getElementById("dashboardPage").classList.add("hidden");
    document.getElementById("settingsPage").classList.remove("hidden");

    document.getElementById("pageTitle").textContent = "Settings";

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const savedName = localStorage.getItem("taskflowName") || "";

    document.getElementById("displayName").value = savedName;
};

document.getElementById("saveSettings").onclick = function() {

    const name = document.getElementById("displayName").value.trim();

    if (!name) {
        alert("Please enter your display name.");
        return;
    }

    localStorage.setItem("taskflowName", name);

    alert("Settings saved successfully!");
};

// ==================================
// DEMO LOGIN AND LOGOUT
// ==================================

const loginModal = document.getElementById("loginModal");

document.getElementById("loginBtn").onclick = function() {
    loginModal.style.display = "flex";
};

document.getElementById("closeLogin").onclick = function() {
    loginModal.style.display = "none";
};

document.getElementById("loginForm").addEventListener(
    "submit", function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value;

        localStorage.setItem("taskflowUser", email);

        loginModal.style.display = "none";

        updateLoginDisplay();

        alert("Demo login successful!");
    }
);

function updateLoginDisplay() {

    const user = localStorage.getItem("taskflowUser");

    document.getElementById("loginBtn").classList.toggle(
        "hidden", !!user
    );

    document.getElementById("logoutBtn").classList.toggle(
        "hidden", !user
    );
}

document.getElementById("logoutBtn").onclick = function() {

    if (confirm("Do you want to logout?")) {

        localStorage.removeItem("taskflowUser");

        updateLoginDisplay();

        alert("Logged out successfully!");
    }
};

// ==================================
// INITIAL DISPLAY
// ==================================

updateLoginDisplay();
renderTasks();
// TASKFLOW BACKEND CONNECTION

const API_URL = "http://localhost:5000/api/tasks";

// Load tasks from backend
async function loadTasksFromBackend() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();

        console.log("Tasks received from backend:", tasks);

    } catch (error) {
        console.error("Backend connection failed:", error);
    }
}

// Test backend connection
loadTasksFromBackend();