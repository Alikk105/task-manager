import { useState, useEffect } from "react";
import api from "../api";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");

  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");

  const config = {
    headers: {
      Authorization: `Bearer ${userInfo?.token}`,
    },
  };

  const fetchTasks = async () => {
    try {
      const { data } = await api.get("/tasks", config);
      setTasks(data);
    } catch (error) {
      console.error("Tasks could not be loaded:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      await api.post("/tasks", {
        title: title.trim(),
        description: description.trim(),
        priority,
      });

      setTitle("");
      setDescription("");
      setPriority("Medium");
      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Task əlavə edilə bilmədi.");
    }
  };

  const toggleTask = async (task) => {
    try {
      await api.put(
        `/tasks/${task._id}`,
        { completed: !task.completed },
        config,
      );
      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Task yenilənə bilmədi.");
    }
  };

  const startEditing = (task) => {
    setEditingTask(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditPriority(task.priority || "Medium");
  };

  const saveEdit = async (id) => {
    if (!editTitle.trim()) {
      alert("Task title boş ola bilməz!");
      return;
    }

    try {
      await api.put(
        `/tasks/${id}`,
        {
          title: title.trim(),
          description: description.trim(),
          priority,
        },
        config,
      );

      setEditingTask(null);
      setEditTitle("");
      setEditDescription("");
      setPriority("Medium");
      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Task redaktə edilə bilmədi.");
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Bu tapşırığı silmək istəyirsən?")) return;

    try {
      await api.delete(`/tasks/${id}`, config);
      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Task silinə bilmədi.");
    }
  };

  const logout = () => {
    localStorage.removeItem("userInfo");
    window.location.href = "/login";
  };

  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "completed" && task.completed) ||
      (filter === "pending" && !task.completed);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#0b1025] text-white md:flex">
      <aside className="flex w-full flex-col border-b border-white/10 bg-[#111832] p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <h1 className="mb-8 text-3xl font-extrabold">
          <span className="text-violet-400">✓</span> TaskFlow
        </h1>

        <div className="rounded-xl bg-violet-600 px-4 py-3 font-semibold shadow-lg shadow-violet-900/30">
          <span className="mr-3">⌂</span> Dashboard
        </div>

        <div className="mt-auto hidden pt-8 md:block">
          <button
            onClick={logout}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-gray-300 transition hover:bg-red-500/20 hover:text-red-300"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-7xl p-5 sm:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-300">
              YOUR WORKSPACE
            </p>
            <h2 className="text-3xl font-bold sm:text-4xl">Welcome back! 👋</h2>
            <p className="mt-2 text-gray-400">
              Organize your tasks and achieve your goals.
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-gray-300 transition hover:bg-red-500/20"
          >
            Logout ↗
          </button>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 to-[#171d3b] p-6">
            <p className="text-sm text-blue-200">Total Tasks</p>
            <p className="mt-3 text-4xl font-bold">{tasks.length}</p>
            <p className="mt-2 text-sm text-gray-400">All your tasks</p>
          </div>

          <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-600/20 to-[#171d3b] p-6">
            <p className="text-sm text-amber-200">Pending Tasks</p>
            <p className="mt-3 text-4xl font-bold">{pending}</p>
            <p className="mt-2 text-sm text-gray-400">Still in progress</p>
          </div>

          <div className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-600/20 to-[#171d3b] p-6">
            <p className="text-sm text-emerald-200">Completed Tasks</p>
            <p className="mt-3 text-4xl font-bold">{completed}</p>
            <p className="mt-2 text-sm text-gray-400">Great work!</p>
          </div>
        </section>

        <section className="mb-8 rounded-2xl border border-violet-400/20 bg-[#171d3b] p-5 sm:p-7">
          <div className="mb-5">
            <h3 className="text-xl font-bold">＋ Create New Task</h3>
            <p className="mt-1 text-sm text-gray-400">
              Add something you want to accomplish.
            </p>
          </div>

          <form
            onSubmit={addTask}
            className="grid gap-3 lg:grid-cols-[1fr_1.4fr_auto]"
          >
            <input
              type="text"
              placeholder="Task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="min-w-0 rounded-xl border border-white/10 bg-[#222a4b] px-4 py-4 text-white outline-none placeholder:text-gray-400 focus:border-violet-400"
            />

            <input
              type="text"
              placeholder="Task description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-w-0 rounded-xl border border-white/10 bg-[#222a4b] px-4 py-4 text-white outline-none placeholder:text-gray-400 focus:border-violet-400"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="min-w-0 rounded-xl border border-white/10 bg-[#222a4b] px-4 py-4 text-white outline-none focus:border-violet-400"
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-7 py-4 font-bold transition hover:bg-violet-500"
            >
              ＋ Add Task
            </button>
          </form>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold">My Tasks</h3>
              <p className="mt-1 text-sm text-gray-400">
                Manage your daily work.
              </p>
            </div>
          </div>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              placeholder="⌕  Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#171d3b] px-4 py-3 outline-none placeholder:text-gray-400 focus:border-violet-400"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#171d3b] px-5 py-3 text-white outline-none focus:border-violet-400"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {loading ? (
            <p className="py-10 text-center text-gray-400">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#171d3b] p-10 text-center">
              <p className="text-3xl">📝</p>
              <h4 className="mt-3 text-lg font-semibold">No tasks found</h4>
              <p className="mt-1 text-sm text-gray-400">
                Add a task or change your search and filter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <div
                  key={task._id}
                  className={`flex flex-col gap-4 rounded-2xl border p-5 transition sm:flex-row sm:items-center sm:justify-between ${
                    task.completed
                      ? "border-emerald-500/50 bg-emerald-500/5"
                      : "border-white/10 bg-[#171d3b] hover:border-violet-400/40"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {editingTask === task._id ? (
                      <div className="space-y-3">
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-lg border border-violet-400 bg-[#222a4b] p-3 text-white outline-none"
                          placeholder="Task title"
                        />

                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="w-full rounded-lg border border-violet-400 bg-[#222a4b] p-3 text-white outline-none"
                          placeholder="Task description"
                        />
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          className="w-full rounded-lg border border-violet-400 bg-[#222a4b] p-3 text-white outline-none"
                        >
                          <option value="High">High Priority</option>
                          <option value="Medium">Medium Priority</option>
                          <option value="Low">Low Priority</option>
                        </select>
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(task._id)}
                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold"
                          >
                            Save
                          </button>

                          <button
                            onClick={() => setEditingTask(null)}
                            className="rounded-lg bg-gray-600 px-4 py-2 text-sm font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h4
                          className={`break-words text-lg font-bold ${
                            task.completed
                              ? "text-gray-400 line-through"
                              : "text-white"
                          }`}
                        >
                          {task.title}
                        </h4>

                        {task.description && (
                          <p className="mt-1 break-words text-sm text-gray-400">
                            {task.description}
                          </p>
                        )}

                        <span
                          className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            task.completed
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {task.completed ? "Completed" : "Pending"}
                          <span
                            className={`mt-2 ml-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              task.priority === "High"
                                ? "bg-red-500/15 text-red-300"
                                : task.priority === "Low"
                                  ? "bg-blue-500/15 text-blue-300"
                                  : "bg-amber-500/15 text-amber-300"
                            }`}
                          >
                            {task.priority || "Medium"} Priority
                          </span>
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => startEditing(task)}
                      className="rounded-lg border border-blue-400/40 px-4 py-2 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20"
                    >
                      ✎ Edit
                    </button>
                    <button
                      onClick={() => toggleTask(task)}
                      className="rounded-lg border border-violet-400/40 px-4 py-2 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20"
                    >
                      {task.completed ? "↶ Undo" : "✓ Complete"}
                    </button>

                    <button
                      onClick={() => deleteTask(task._id)}
                      className="rounded-lg border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
                    >
                      ✕ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
