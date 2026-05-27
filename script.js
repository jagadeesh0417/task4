let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentFilter = "all";

function save() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function render() {
    const list = document.getElementById("todo-list");
    const count = document.getElementById("pending-count");

    let filtered = todos;
    if (currentFilter === "completed") filtered = todos.filter(t => t.done);
    if (currentFilter === "pending") filtered = todos.filter(t => !t.done);

    list.innerHTML = filtered.map(t => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-2">
                <a href="#" class="toggle-link text-decoration-none fs-5" data-id="${t.id}">
                    ${t.done ? '<span class="text-success">&#x2611;</span>' : '<span class="text-secondary">&#x2610;</span>'}
                </a>
                <span class="todo-text ${t.done ? 'text-decoration-line-through text-muted' : ''}">
                    ${t.title}
                </span>
            </div>
            <div class="d-flex gap-1">
                <button class="btn btn-sm btn-outline-warning edit-btn" data-id="${t.id}" title="Edit">&#9998;</button>
                <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${t.id}" title="Delete">&#10005;</button>
            </div>
        </li>
    `).join("");

    count.textContent = `${todos.filter(t => !t.done).length} pending`;
}

document.getElementById("todo-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const input = document.getElementById("todo-input");
    const title = input.value.trim();
    if (!title) return;
    todos.push({ id: Date.now(), title, done: false });
    save();
    render();
    input.value = "";
    input.focus();
});

document.getElementById("todo-list").addEventListener("click", function (e) {
    const id = Number(e.target.closest("[data-id]")?.dataset?.id);
    if (!id) return;

    if (e.target.closest(".toggle-link")) {
        const todo = todos.find(t => t.id === id);
        if (todo) todo.done = !todo.done;
    } else if (e.target.closest(".delete-btn")) {
        if (!confirm("Delete this todo?")) return;
        todos = todos.filter(t => t.id !== id);
    } else if (e.target.closest(".edit-btn")) {
        const todo = todos.find(t => t.id === id);
        if (!todo) return;
        const newTitle = prompt("Edit todo:", todo.title);
        if (newTitle && newTitle.trim()) todo.title = newTitle.trim();
    }
    save();
    render();
});

document.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", function () {
        document.querySelectorAll("[data-filter]").forEach(b => b.classList.remove("active"));
        this.classList.add("active");
        currentFilter = this.dataset.filter;
        render();
    });
});

render();
