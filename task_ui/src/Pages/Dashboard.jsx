import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../Context/authContext";
import apiClient from "../API/apiClient";

const emptyForm = {
    title: "",
    description: "",
    isCompleted: false,
    dueDate: "",
};

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || fallback;
}

export default function Dashboard() {
    const { logout } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        apiClient.get("/tasks")
            .then((response) => {
                if (!Array.isArray(response.data)) {
                    throw new Error("The server returned an unexpected task list.");
                }
                if (isMounted) setTasks(response.data);
            })
            .catch((requestError) => {
                if (isMounted) {
                    setError(getErrorMessage(requestError, "Unable to load tasks. Please try again."));
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const completedCount = tasks.filter((task) => task.isCompleted).length;

    const updateForm = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((currentForm) => ({
            ...currentForm,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const startEditing = (task) => {
        setForm({
            title: task.title || "",
            description: task.description || "",
            isCompleted: Boolean(task.isCompleted),
            dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        });
        setEditingId(task._id);
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            isCompleted: form.isCompleted,
            ...(form.dueDate ? { dueDate: form.dueDate } : {}),
        };

        try {
            if (editingId) {
                const response = await apiClient.put(`/tasks/${editingId}`, payload);
                setTasks((currentTasks) => currentTasks.map((task) =>
                    task._id === editingId ? response.data : task
                ));
            } else {
                const response = await apiClient.post("/tasks", payload);
                setTasks((currentTasks) => [response.data, ...currentTasks]);
            }
            resetForm();
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to save this task. Please try again."));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (task) => {
        if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;

        setDeletingId(task._id);
        setError("");
        try {
            await apiClient.delete(`/tasks/${task._id}`);
            setTasks((currentTasks) => currentTasks.filter((item) => item._id !== task._id));
            if (editingId === task._id) resetForm();
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to delete this task. Please try again."));
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="workspace">
            <aside className="workspace-sidebar">
                <a className="workspace-symbol" href="#overview" aria-label="Back to overview">
                    <span />
                    <span />
                    <span />
                </a>
                <div className="sidebar-divider" />
                <nav className="workspace-nav" aria-label="Workspace navigation">
                    <a className="workspace-nav-link is-active" href="#overview" aria-current="page">
                        <span className="nav-icon nav-icon-overview" aria-hidden="true" />
                        <span>Overview</span>
                    </a>
                    <a className="workspace-nav-link" href="#task-list" aria-label="All tasks">
                        <span className="nav-icon nav-icon-tasks" aria-hidden="true" />
                        <span>All tasks</span>
                    </a>
                </nav>
                <div className="sidebar-bottom">
                    <div className="sidebar-tip">
                        <span className="sidebar-tip-mark" aria-hidden="true">✦</span>
                        <p>Make today count, one step at a time.</p>
                    </div>
                    <button className="logout-button" type="button" onClick={logout}>
                        <span className="logout-icon" aria-hidden="true">↗</span>
                        Sign out
                    </button>
                </div>
            </aside>

            <main className="workspace-main">
                <header className="workspace-topbar">
                    <span className="topbar-context">PERSONAL WORKSPACE</span>
                    <a className="top-add-button" href="#task-form-heading">
                        <span aria-hidden="true">＋</span> New task
                    </a>
                </header>

                <div className="dashboard-body">
                    <section className="dashboard-intro" id="overview">
                        <span className="dashboard-eyebrow">YOUR OVERVIEW</span>
                        <h1>A little progress<br className="intro-break" /> adds up.</h1>
                        <p>Keep your focus on what matters today.</p>
                    </section>

                    <section className="dashboard-overview" aria-label="Task summary">
                        <article className="summary-card summary-total">
                            <span className="summary-label">All tasks</span>
                            <div className="summary-value-row">
                                <strong>{tasks.length}</strong>
                                <span className="summary-icon summary-icon-total" aria-hidden="true">↗</span>
                            </div>
                            <span className="summary-caption">Things on your list</span>
                        </article>
                        <article className="summary-card summary-open">
                            <span className="summary-label">In progress</span>
                            <div className="summary-value-row">
                                <strong>{tasks.length - completedCount}</strong>
                                <span className="summary-icon summary-icon-open" aria-hidden="true">◷</span>
                            </div>
                            <span className="summary-caption">One step at a time</span>
                        </article>
                        <article className="summary-card summary-done">
                            <span className="summary-label">Completed</span>
                            <div className="summary-value-row">
                                <strong>{completedCount}</strong>
                                <span className="summary-icon summary-icon-done" aria-hidden="true">✓</span>
                            </div>
                            <span className="summary-caption">Look how far you’ve come</span>
                        </article>
                    </section>

                    <div className="dashboard-content">
                        <section className="task-list-panel" id="task-list" aria-labelledby="task-list-heading">
                            <div className="task-list-heading">
                                <div>
                                    <span className="section-kicker">YOUR PLAN</span>
                                    <h2 id="task-list-heading">Tasks</h2>
                                </div>
                                <span className="task-count">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span>
                            </div>
                            {loading ? (
                                <div className="task-loading" role="status">Loading your tasks...</div>
                            ) : tasks.length === 0 ? (
                                <div className="task-empty-state">
                                    <div className="task-empty-icon" aria-hidden="true">＋</div>
                                    <strong>Your list starts here</strong>
                                    <span>Add a task and make your next step clear.</span>
                                </div>
                            ) : (
                                <div className="task-grid">
                                    {tasks.map((task) => (
                                        <article className={`task-card${task.isCompleted ? " is-completed" : ""}`} key={task._id}>
                                            <div className="task-card-top">
                                                <h3>{task.title}</h3>
                                                <span className={`task-status${task.isCompleted ? " done" : ""}`}>
                                                    {task.isCompleted ? "Completed" : "In progress"}
                                                </span>
                                            </div>
                                            <p className="task-description">{task.description || "No extra details"}</p>
                                            {task.dueDate && (
                                                <div className="task-due-date">
                                                    <span aria-hidden="true">◷</span>
                                                    Due {new Date(`${task.dueDate.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
                                                        year: "numeric",
                                                        month: "short",
                                                        day: "numeric",
                                                    })}
                                                </div>
                                            )}
                                            <div className="task-card-actions">
                                                <button type="button" onClick={() => startEditing(task)}>Edit</button>
                                                <button
                                                    className="task-delete-button"
                                                    type="button"
                                                    onClick={() => handleDelete(task)}
                                                    disabled={deletingId === task._id}
                                                >
                                                    {deletingId === task._id ? "Deleting..." : "Delete"}
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="task-form-panel" aria-labelledby="task-form-heading">
                            <div className="form-panel-mark" aria-hidden="true">✳</div>
                            <span className="section-kicker">{editingId ? "MAKE A CHANGE" : "CAPTURE AN IDEA"}</span>
                            <h2 id="task-form-heading">{editingId ? "Edit task" : "Add a task"}</h2>
                            <p className="task-form-hint">
                                {editingId ? "Update the details and save your changes." : "Get it out of your head and onto your list."}
                            </p>
                            {error && <p className="task-feedback" role="alert">{error}</p>}
                            <form className="task-form" onSubmit={handleSubmit}>
                                <label>
                                    Task title
                                    <input
                                        autoFocus={Boolean(editingId)}
                                        name="title"
                                        value={form.title}
                                        onChange={updateForm}
                                        maxLength={100}
                                        placeholder="What needs doing?"
                                        required
                                    />
                                </label>
                                <label>
                                    A few details <span className="optional-label">OPTIONAL</span>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={updateForm}
                                        placeholder="Add a note to future you..."
                                    />
                                </label>
                                <label>
                                    Due date <span className="optional-label">OPTIONAL</span>
                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={form.dueDate}
                                        onChange={updateForm}
                                    />
                                </label>
                                <label className="task-checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="isCompleted"
                                        checked={form.isCompleted}
                                        onChange={updateForm}
                                    />
                                    <span>Mark as completed</span>
                                </label>
                                <div className="task-form-actions">
                                    <button className="task-primary-button" type="submit" disabled={saving}>
                                        {saving ? "Saving..." : editingId ? "Save changes" : "Add to my list"}
                                        {!saving && <span aria-hidden="true">→</span>}
                                    </button>
                                    {editingId && (
                                        <button className="task-cancel-button" type="button" onClick={resetForm}>
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}
