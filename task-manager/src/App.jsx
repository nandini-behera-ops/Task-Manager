// App.jsx
import React, { useState, useEffect } from "react";
import "./App.css";

// Custom hook for localStorage
function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return [state, setState];
}

export default function App() {
  const [task, setTask] = useState("");
  const [category, setCategory] = useState("General");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [tasks, setTasks] = useLocalStorage("tasks", []);
  const [filter, setFilter] = useState("all");
  const [theme, setTheme] = useLocalStorage("theme", "light");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  }

  function addTask(e) {
    e.preventDefault();
    const trimmed = task.trim();
    if (!trimmed) return;
    const newTask = {
      id: Date.now(),
      text: trimmed,
      done: false,
      category,
      priority,
      dueDate,
    };
    setTasks([newTask, ...tasks]);
    setTask("");
    setCategory("General");
    setPriority("Medium");
    setDueDate("");
    showToast("Task added!");
  }

  function toggleDone(id) {
    setTasks(tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTask(id) {
    setTasks(tasks.filter(t => t.id !== id));
    showToast("Task removed!");
  }

  function startEdit(id, text) {
    setEditingId(id);
    setEditText(text);
  }

  function saveEdit(id) {
    if (!editText.trim()) return;
    setTasks(tasks.map(t => (t.id === id ? { ...t, text: editText } : t)));
    setEditingId(null);
    setEditText("");
    showToast("Task updated!");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditText("");
  }

  function clearCompleted() {
    setTasks(tasks.filter(t => !t.done));
    showToast("Completed tasks cleared!");
  }

  function clearAll() {
    setTasks([]);
    showToast("All tasks cleared!");
  }

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light");
  }

  const visible = tasks
    .filter(t =>
      (filter === "all" ? true : filter === "active" ? !t.done : t.done) &&
      t.text.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(a.dueDate || Infinity) - new Date(b.dueDate || Infinity));

  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="app">
      {toast && <div className="toast">{toast}</div>}
      <header>
        <h1>TaskMaster</h1>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>
      </header>

      <main>
        <form onSubmit={addTask} className="task-form">
          <input
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Add a new task..."
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>General</option>
            <option>Work</option>
            <option>Study</option>
            <option>Personal</option>
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>

        <input
          type="text"
          className="search-bar"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="progress-bar">
          <div className="progress" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="progress-text">{completed}/{total} tasks done</p>

        <div className="controls">
          <div className="filters">
            <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
            <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>Active</button>
            <button className={filter === 'done' ? 'active' : ''} onClick={() => setFilter('done')}>Done</button>
          </div>
          <div>
            <button className="clear" onClick={clearCompleted}>Clear completed</button>
            <button className="clear" onClick={clearAll}>Clear all</button>
          </div>
        </div>

        <ul className="task-list">
          {visible.length === 0 && <li className="empty">No tasks — add one!</li>}
          {visible.map(t => (
            <li
              key={t.id}
              className={`${t.done ? 'done' : ''} category-${t.category.toLowerCase()}`}
            >
              <div className="task-info">
                <input type="checkbox" checked={t.done} onChange={() => toggleDone(t.id)} />
                {editingId === t.id ? (
                  <>
                    <input
                      className="edit-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(t.id);
                        if (e.key === "Escape") cancelEdit();
                      }}
                      autoFocus
                    />
                    <button className="save" onClick={() => saveEdit(t.id)}>Save</button>
                    <button className="cancel" onClick={cancelEdit}>Cancel</button>
                  </>
                ) : (
                  <>
                    <span className="text">{t.text}</span>
                    <span className="meta">
                      [{t.category}] [{t.priority}] {t.dueDate && `• due ${t.dueDate}`}
                    </span>
                  </>
                )}
              </div>
              <div className="actions">
                <button className="edit" onClick={() => startEdit(t.id, t.text)}>✏️</button>
                <button className="remove" onClick={() => removeTask(t.id)}>❌</button>
              </div>
            </li>
          ))}
        </ul>
      </main>

      <footer>
        <small>{tasks.length} total • {tasks.filter(t => !t.done).length} active</small>
      </footer>
    </div>
  );
}
