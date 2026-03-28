let tasksData = {};
let currentEditingTask = null;

const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");
const columns = [todo, progress, done];
let dragElement = null;

function addTask(title, desc, column, priority = "medium") {
  const div = document.createElement("div");
  div.classList.add("task");
  div.classList.add(`priority-${priority}`);
  div.setAttribute("draggable", "true");
  div.innerHTML = `
    <div class="priority-badge ${priority}">${priority.toUpperCase()}</div>
    <h2>${title}</h2>
    <p>${desc}</p>
    <div class="task-actions">
      <button class="edit-btn"><span class="material-symbols-outlined">edit</span></button>
      <button class="delete-btn"><span class="material-symbols-outlined">delete</span></button>
    </div>
  `;
  column.appendChild(div);

  div.addEventListener("drag", (e) => {
    dragElement = div;
  });

  // Edit button functionality
  const editButton = div.querySelector(".edit-btn");
  editButton.addEventListener("click", () => {
    const currentTitle = div.querySelector("h2").innerText;
    const currentDesc = div.querySelector("p").innerText;
    const priorityClass = Array.from(div.classList).find((cls) =>
      cls.startsWith("priority-")
    );
    const currentPriority = priorityClass
      ? priorityClass.replace("priority-", "")
      : "medium";
    openEditModal(div, currentTitle, currentDesc, currentPriority);
  });

  // Delete button functionality
  const deleteButton = div.querySelector(".delete-btn");
  deleteButton.addEventListener("click", () => {
    div.remove();
    updateTaskCount();
  });

  return div;
}

function openEditModal(taskElement, title, desc, priority) {
  const editModal = document.querySelector(".edit-task-modal");
  const editTitleInput = document.querySelector("#edit-task-title-input");
  const editDescInput = document.querySelector("#edit-task-desc-input");
  const editPriorityInput = document.querySelector("#edit-task-priority-input");

  editTitleInput.value = title;
  editDescInput.value = desc;
  editPriorityInput.value = priority;

  currentEditingTask = taskElement;
  editModal.classList.add("active");
}

function updateTaskCount() {
  columns.forEach((col) => {
    const tasks = col.querySelectorAll(".task");
    const count = col.querySelector(".right");

    tasksData[col.id] = Array.from(tasks).map((t) => {
      const priorityClass = Array.from(t.classList).find((cls) =>
        cls.startsWith("priority-")
      );
      const priority = priorityClass
        ? priorityClass.replace("priority-", "")
        : "medium";

      return {
        title: t.querySelector("h2").innerText,
        desc: t.querySelector("p").innerText,
        priority: priority,
      };
    });

    // Save to localStorage
    localStorage.setItem("tasks", JSON.stringify(tasksData));
    count.innerText = tasks.length;
  });
}

// Load tasks from localStorage on page load
if (localStorage.getItem("tasks")) {
  const data = JSON.parse(localStorage.getItem("tasks"));

  for (const col in data) {
    const column = document.querySelector(`#${col}`);
    data[col].forEach((task) => {
      addTask(task.title, task.desc, column, task.priority || "medium");
    });
  }
  updateTaskCount();
}

const tasks = document.querySelectorAll(".task");

tasks.forEach((task) => {
  task.addEventListener("drag", (e) => {
    dragElement = task;
  });
});

function addDragEventsOnColumn(column) {
  column.addEventListener("dragenter", (e) => {
    e.preventDefault();
    column.classList.add("hover-over");
  });

  column.addEventListener("dragleave", (e) => {
    e.preventDefault();
    column.classList.remove("hover-over");
  });

  column.addEventListener("dragover", (e) => {
    e.preventDefault();
  });

  column.addEventListener("drop", (e) => {
    e.preventDefault();
    column.appendChild(dragElement);
    column.classList.remove("hover-over");

    updateTaskCount();
  });
}

addDragEventsOnColumn(todo);
addDragEventsOnColumn(progress);
addDragEventsOnColumn(done);

// Add New Task Modal Controls
const toggleModalButton = document.querySelector("#toggle-modal");
const modalBg = document.querySelector(".add-new-task .bg");
const modal = document.querySelector(".add-new-task");
const addTaskButton = document.querySelector("#add-new-task");

toggleModalButton.addEventListener("click", () => {
  modal.classList.toggle("active");
});

modalBg.addEventListener("click", () => {
  modal.classList.remove("active");
});

addTaskButton.addEventListener("click", () => {
  const alert = document.querySelector(".add-new-task .alert");
  const taskTitle = document.querySelector("#task-title-input").value;
  const taskDesc = document.querySelector("#task-desc-input").value;
  const taskPriority = document.querySelector("#task-priority-input").value;

  if (!taskTitle) {
    alert.style.display = "block";
    setTimeout(() => {
      alert.style.display = "none";
    }, 2500);
    return;
  }

  addTask(taskTitle, taskDesc, todo, taskPriority);
  updateTaskCount();
  modal.classList.remove("active");

  document.querySelector("#task-title-input").value = "";
  document.querySelector("#task-desc-input").value = "";
  document.querySelector("#task-priority-input").value = "medium";
});

// Edit Task Modal Controls
const editModalBg = document.querySelector(".edit-task-modal .bg");
const editModal = document.querySelector(".edit-task-modal");
const saveEditButton = document.querySelector("#save-edit-task");

editModalBg.addEventListener("click", () => {
  editModal.classList.remove("active");
  currentEditingTask = null;
});

saveEditButton.addEventListener("click", () => {
  const alert = document.querySelector(".edit-task-modal .alert");
  const newTitle = document.querySelector("#edit-task-title-input").value;
  const newDesc = document.querySelector("#edit-task-desc-input").value;
  const newPriority = document.querySelector("#edit-task-priority-input").value;

  if (!newTitle) {
    alert.style.display = "block";
    setTimeout(() => {
      alert.style.display = "none";
    }, 2500);
    return;
  }

  // Update task content
  currentEditingTask.querySelector("h2").innerText = newTitle;
  currentEditingTask.querySelector("p").innerText = newDesc;

  // Update priority classes and badge
  currentEditingTask.className = `task priority-${newPriority}`;
  currentEditingTask.setAttribute("draggable", "true");
  currentEditingTask.querySelector(
    ".priority-badge"
  ).className = `priority-badge ${newPriority}`;
  currentEditingTask.querySelector(".priority-badge").innerText =
    newPriority.toUpperCase();

  updateTaskCount();
  editModal.classList.remove("active");
  currentEditingTask = null;
});
