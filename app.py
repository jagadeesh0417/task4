from flask import Flask, render_template, request, redirect, url_for
from datetime import datetime

app = Flask(__name__)

todos = []
counter = 1


@app.route("/")
def index():
    filter_status = request.args.get("filter")
    if filter_status == "completed":
        filtered = [t for t in todos if t["done"]]
    elif filter_status == "pending":
        filtered = [t for t in todos if not t["done"]]
    else:
        filtered = todos
    pending_count = sum(1 for t in todos if not t["done"])
    return render_template("index.html", todos=filtered, pending_count=pending_count, filter_status=filter_status)


@app.route("/add", methods=["POST"])
def add():
    global counter
    title = request.form.get("title", "").strip()
    if title:
        todos.append({
            "id": counter,
            "title": title,
            "done": False,
            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M"),
        })
        counter += 1
    return redirect(url_for("index"))


@app.route("/toggle/<int:todo_id>")
def toggle(todo_id):
    for t in todos:
        if t["id"] == todo_id:
            t["done"] = not t["done"]
            break
    return redirect(url_for("index"))


@app.route("/delete/<int:todo_id>")
def delete(todo_id):
    global todos
    todos = [t for t in todos if t["id"] != todo_id]
    return redirect(url_for("index"))


@app.route("/edit/<int:todo_id>", methods=["GET", "POST"])
def edit(todo_id):
    todo = next((t for t in todos if t["id"] == todo_id), None)
    if not todo:
        return redirect(url_for("index"))
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        if title:
            todo["title"] = title
        return redirect(url_for("index"))
    return render_template("edit.html", todo=todo)


if __name__ == "__main__":
    app.run(debug=True)
