const STORAGE_KEY = "taskflow.tasks.v1";
let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;
let toastTimer;

const $ = (id) => document.getElementById(id);
const taskDialog = $("taskDialog");
const taskForm = $("taskForm");

function loadTasks() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function dateOnly(value) {
  if (!value) return "";
  return new Date(value + "T00:00:00").toLocaleDateString(undefined, {day:"numeric",month:"short",year:"numeric"});
}
function isOverdue(value) {
  if (!value) return false;
  const today = new Date(); today.setHours(0,0,0,0);
  return new Date(value + "T00:00:00") < today;
}
function render() {
  const completed = tasks.filter(t => t.status === "completed").length;
  $("totalCount").textContent = tasks.length;
  $("progressCount").textContent = tasks.filter(t => t.status === "in-progress").length;
  $("completedCount").textContent = completed;

  const query = $("searchInput").value.trim().toLowerCase();
  let visible = tasks.filter(t => {
    const matchesFilter = currentFilter === "all" ||
      (currentFilter === "active" ? t.status === "active" : t.status === currentFilter);
    const matchesSearch = `${t.title} ${t.description}`.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });
  const sort = $("sortSelect").value;
  visible.sort((a,b) => {
    if (sort === "due") return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
    if (sort === "priority") return ({high:0,medium:1,low:2}[a.priority] - {high:0,medium:1,low:2}[b.priority]);
    return b.createdAt - a.createdAt;
  });

  $("visibleCount").textContent = visible.length;
  $("emptyState").style.display = visible.length ? "none" : "block";
  $("taskList").innerHTML = visible.map(t => `
    <article class="task-item ${t.status === "completed" ? "completed" : ""}" data-id="${t.id}">
      <input class="task-check" type="checkbox" aria-label="Mark ${escapeHTML(t.title)} completed" ${t.status === "completed" ? "checked" : ""} />
      <div class="task-main">
        <p class="task-title">${escapeHTML(t.title)}</p>
        ${t.description ? `<p class="task-description">${escapeHTML(t.description)}</p>` : ""}
        <div class="task-meta">
          <span class="badge priority-${t.priority}">${t.priority} priority</span>
          <span class="badge status-badge">${t.status === "in-progress" ? "In progress" : t.status}</span>
          ${t.dueDate ? `<span class="due-date ${isOverdue(t.dueDate) && t.status !== "completed" ? "overdue" : ""}">${isOverdue(t.dueDate) && t.status !== "completed" ? "Overdue · " : "Due "}${dateOnly(t.dueDate)}</span>` : ""}
        </div>
      </div>
      <div class="task-actions">
        <button class="action-btn edit-btn" title="Edit task" aria-label="Edit task">✎</button>
        <button class="action-btn delete-btn" title="Delete task" aria-label="Delete task">⌫</button>
      </div>
    </article>`).join("");
}
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}
function openDialog(task = null) {
  editingId = task ? task.id : null;
  $("dialogTitle").textContent = task ? "Edit task" : "Create a task";
  $("saveTaskBtn").textContent = task ? "Save changes" : "Save task";
  $("taskTitle").value = task?.title || "";
  $("taskDescription").value = task?.description || "";
  $("taskDue").value = task?.dueDate || "";
  $("taskPriority").value = task?.priority || "medium";
  $("taskStatus").value = task?.status || "active";
  taskDialog.showModal();
  setTimeout(() => $("taskTitle").focus(), 50);
}
function closeDialog() { taskDialog.close(); taskForm.reset(); editingId = null; }

$("addTaskBtn").addEventListener("click", () => openDialog());
$("emptyAddBtn").addEventListener("click", () => openDialog());
$("closeDialog").addEventListener("click", closeDialog);
$("cancelDialog").addEventListener("click", closeDialog);
taskDialog.addEventListener("click", e => { if (e.target === taskDialog) closeDialog(); });

taskForm.addEventListener("submit", e => {
  e.preventDefault();
  const title = $("taskTitle").value.trim();
  if (!title) return;
  const data = {
    title, description: $("taskDescription").value.trim(),
    dueDate: $("taskDue").value, priority: $("taskPriority").value,
    status: $("taskStatus").value
  };
  if (editingId) {
    tasks = tasks.map(t => t.id === editingId ? {...t, ...data} : t);
    showToast("Task updated");
  } else {
    tasks.unshift({id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), ...data, createdAt: Date.now()});
    showToast("Task added");
  }
  saveTasks(); render(); closeDialog();
});

$("taskList").addEventListener("click", e => {
  const item = e.target.closest(".task-item");
  if (!item) return;
  const task = tasks.find(t => t.id === item.dataset.id);
  if (!task) return;
  if (e.target.classList.contains("edit-btn")) openDialog(task);
  if (e.target.classList.contains("delete-btn")) {
    if (confirm(`Delete "${task.title}"?`)) {
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks(); render(); showToast("Task deleted");
    }
  }
});
$("taskList").addEventListener("change", e => {
  if (!e.target.classList.contains("task-check")) return;
  const item = e.target.closest(".task-item");
  const task = tasks.find(t => t.id === item.dataset.id);
  if (!task) return;
  task.status = e.target.checked ? "completed" : "active";
  saveTasks(); render(); showToast(e.target.checked ? "Task completed" : "Task reopened");
});
document.querySelectorAll(".filter-btn").forEach(button => button.addEventListener("click", () => {
  document.querySelector(".filter-btn.active").classList.remove("active");
  button.classList.add("active"); currentFilter = button.dataset.filter; render();
}));
$("searchInput").addEventListener("input", render);
$("sortSelect").addEventListener("change", render);

const now = new Date();
$("todayDate").textContent = now.toLocaleDateString(undefined, {weekday:"short",day:"numeric",month:"short",year:"numeric"});
$("todayLabel").textContent = now.toLocaleDateString(undefined, {month:"long"}).toUpperCase();
render();
