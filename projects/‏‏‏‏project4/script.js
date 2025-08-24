let toast;
window.onload = () => {
  const toastEl = document.getElementById('toast');
  toast = new bootstrap.Toast(toastEl);
};

class Task {
  constructor(text, completed = false) {
    this.text = text;
    this.completed = completed;
  }
}

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", e => {
  if (e.key === "Enter") addTask();
});

function addTask() {
  const taskText = taskInput.value.trim();
  if (!taskText) {
    toast.show();
    return;
  }

  const task = new Task(taskText);
  tasks.push(task);
  saveTasks();
  renderTasks();
  taskInput.value = "";
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task-card";
    setTimeout(() => li.classList.add('show'), 10);

    const completeBtn = document.createElement("button");
    completeBtn.innerHTML = task.completed 
      ? '<i class="bi bi-check-circle-fill text-success"></i>' 
      : '<i class="bi bi-circle"></i>';
    completeBtn.className = "task-btn";
    completeBtn.onclick = () => toggleTask(index);

    const span = document.createElement("span");
    span.className = "task-text" + (task.completed ? " completed" : "");
    span.textContent = task.text;
    span.onclick = () => toggleTask(index);

    const delBtn = document.createElement("button");
    delBtn.innerHTML = '<i class="bi bi-trash"></i>';
    delBtn.className = "task-btn text-danger";
    delBtn.onclick = () => removeTask(index, li);

    li.appendChild(completeBtn);
    li.appendChild(span);
    li.appendChild(delBtn);
    taskList.appendChild(li);
  });
}

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
  renderTasks();
}

function removeTask(index, li) {
  li.classList.remove('show');
  setTimeout(() => {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
  }, 300);
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

renderTasks();
