
// ===================================
// 1. DOM ELEMENTS
// ===================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const searchInput = document.getElementById("searchInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyMessage = document.getElementById("emptyMessage");
const filterButtons = document.querySelectorAll(".filter-btn");


// ===================================
// 2. STATE ARRAY
// ===================================

let tasks = [];
let currentFilter = "all";
let searchQuery = "";


// ===================================
// 3. LOAD TASKS FROM LOCAL STORAGE
// ===================================

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("myTasks");

        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks);

            // Validate stored data
            if (
                !Array.isArray(parsedTasks) ||
                !parsedTasks.every(task =>
                    task &&
                    typeof task.id === "string" &&
                    typeof task.title === "string" &&
                    typeof task.completed === "boolean"
                )
            ) {
                throw new Error("Invalid task data");
            }

            tasks = parsedTasks;
        }

    } catch (error) {
        console.error("Error loading tasks:", error);
        tasks = [];
    }
}


// ===================================
// 4. SAVE TASKS TO LOCAL STORAGE
// ===================================

function saveTasks() {
    try {
        localStorage.setItem("myTasks", JSON.stringify(tasks));

    } catch (error) {
        console.error("Error saving tasks:", error);
        alert("Unable to save tasks!");
    }
}


// ===================================
// 5. ADD NEW TASK
// ===================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: crypto.randomUUID(),
        title: title,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    renderTasks();

});


// ===================================
// 6. RENDER TASKS
// ===================================

function renderTasks() {

    // Filter tasks using filter()

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchQuery.toLowerCase());

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "done" && task.completed);

        return matchesSearch && matchesFilter;

    });


    // Clear previous HTML

    taskList.innerHTML = "";


    // Display filtered tasks

    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");

        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        li.dataset.id = task.id;

        // Create checkbox

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;


        // Create task title

        const span = document.createElement("span");

        span.textContent = task.title;


        // Create delete button

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.type = "button";


        // Add elements to li

        li.append(checkbox, span, deleteBtn);

        taskList.appendChild(li);

    });


    // Update task counter

    taskCount.textContent = `${tasks.length} Tasks | ${
        tasks.filter(task => task.completed).length
    } Done`;


    // Show empty message

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

}


// ===================================
// 7. EVENT DELEGATION
// Only ONE click listener on UL
// ===================================

taskList.addEventListener("click", function(event) {

    const li = event.target.closest(".task-item");

    if (!li || !taskList.contains(li)) {
        return;
    }

    const taskId = li.dataset.id;


    // Delete task

    if (event.target.classList.contains("delete-btn")) {

        tasks = tasks.filter(function(task) {
            return task.id !== taskId;
        });

        saveTasks();

        renderTasks();

        return;
    }


    // Toggle checkbox

    if (event.target.classList.contains("task-checkbox")) {

        const task = tasks.find(function(task) {
            return task.id === taskId;
        });

        if (task) {
            task.completed = event.target.checked;
        }

        saveTasks();

        renderTasks();

    }

});


// ===================================
// 8. SEARCH TASKS
// ===================================

searchInput.addEventListener("input", function(event) {

    searchQuery = event.target.value.trim();

    renderTasks();

});


// ===================================
// 9. FILTER BUTTONS
// ===================================

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Update current filter

        currentFilter = button.dataset.filter;


        // Update active button

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");


        // Render filtered tasks

        renderTasks();

    });

});


// ===================================
// 10. INITIALIZE APPLICATION
// ===================================

loadTasks();

renderTasks();
