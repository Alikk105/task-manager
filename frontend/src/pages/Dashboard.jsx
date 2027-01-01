import { useState, useEffect } from "react";
import api from "../api";
import Calendar from "../components/Calendar";
import FocusTimer from "../components/FocusTimer";
import Notifications from "../components/Notifications";
import Profile from "../components/Profile";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true",
  );
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [activeView, setActiveView] = useState(
    localStorage.getItem("activeView") || "dashboard",
  );

  const [userInfo, setUserInfo] = useState(() =>
    JSON.parse(localStorage.getItem("userInfo") || "null"),
  );

  const config = {
    headers: {
      Authorization: `Bearer ${userInfo?.token}`,
    },
  };

  const handleProfileUpdated = (updatedUser) => {
    const updatedInfo = {
      ...userInfo,
      ...updatedUser,
    };

    localStorage.setItem("userInfo", JSON.stringify(updatedInfo));
    setUserInfo(updatedInfo);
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

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("activeView", activeView);
  }, [activeView]);

  // Tarixi input üçün YYYY-MM-DD formatına çevirir
  const formatDateForInput = (date) => {
    if (!date) return "";

    const dateObject = new Date(date);

    if (Number.isNaN(dateObject.getTime())) return "";

    const localDate = new Date(
      dateObject.getTime() - dateObject.getTimezoneOffset() * 60000,
    );

    return localDate.toISOString().slice(0, 10);
  };

  // Tarixi ekranda göstərmək üçün formatlayır
  const formatDateForDisplay = (date) => {
    if (!date) return "";

    const dateObject = new Date(date);

    if (Number.isNaN(dateObject.getTime())) return "";

    return dateObject.toLocaleDateString();
  };

  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      await api.post(
        "/tasks",
        {
          title: title.trim(),
          description: description.trim(),
          dueDate: dueDate || null,
        },
        config,
      );

      setTitle("");
      setDescription("");
      setDueDate("");

      await fetchTasks();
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

      await fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Task yenilənə bilmədi.");
    }
  };

  const startEditing = (task) => {
    setEditingTask(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditDueDate(formatDateForInput(task.dueDate));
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
          title: editTitle.trim(),
          description: editDescription.trim(),
          dueDate: editDueDate || null,
        },
        config,
      );

      setEditingTask(null);
      setEditTitle("");
      setEditDescription("");
      setEditDueDate("");

      await fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Task redaktə edilə bilmədi.");
    }
  };

  const cancelEditing = () => {
    setEditingTask(null);
    setEditTitle("");
    setEditDescription("");
    setEditDueDate("");
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Bu tapşırığı silmək istəyirsən?")) return;

    try {
      await api.delete(`/tasks/${id}`, config);
      await fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Task silinə bilmədi.");
    }
  };

  const logout = () => {
    localStorage.removeItem("userInfo");
    window.location.href = "/login";
  };

  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 18
        ? "Good afternoon"
        : "Good evening";

  const dailyMessages = [
    "✨ New week, new goals!",
    "💪 Keep moving forward!",
    "🌟 You are making progress!",
    "🚀 Keep chasing your goals!",
    "🎯 Finish the week strong!",
    "😊 Enjoy your productive day!",
    "🌈 Prepare for a fresh start!",
  ];

  const dailyMessage = dailyMessages[new Date().getDay()];

  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  const today = new Date();

  const weekStart = new Date(today);
  weekStart.setHours(0, 0, 0, 0);

  const day = weekStart.getDay();
  const difference = day === 0 ? 6 : day - 1;

  weekStart.setDate(weekStart.getDate() - difference);

  const weeklyTasks = tasks.filter(
    (task) => new Date(task.createdAt) >= weekStart,
  );

  const weeklyCompleted = weeklyTasks.filter((task) => task.completed).length;

  const weeklyPending = weeklyTasks.length - weeklyCompleted;

  const weeklyProgress = weeklyTasks.length
    ? Math.round((weeklyCompleted / weeklyTasks.length) * 100)
    : 0;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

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

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100";

  const actionClass =
    "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0";

  return (
    <div
      className={`min-h-screen md:flex ${
        darkMode
          ? "app-dark bg-slate-950 text-white"
          : "bg-[#f5f6fb] text-slate-800"
      }`}
    >
      {/* SIDEBAR */}
      <aside
        className={`relative z-20 flex w-full shrink-0 flex-col border-b px-5 py-6 md:min-h-screen md:w-[300px] md:border-b-0 md:border-r md:px-7 md:py-8 ${
          darkMode
            ? "border-slate-800 bg-slate-900"
            : "border-slate-200 bg-white"
        }`}
      >
        {/* Logo */}
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-2xl font-black text-white shadow-lg shadow-violet-200">
            ✓
          </div>

          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              TaskFlow
            </h1>
            <p className="text-[10px] font-bold tracking-[0.2em] text-slate-400">
              PRODUCTIVITY SPACE
            </p>
          </div>
        </div>

        {/* Navigation */}
        <p className="mb-3 px-3 text-[10px] font-extrabold tracking-[0.2em] text-slate-400">
          WORKSPACE
        </p>

        {/* Dashboard Navigation */}
        <button
          type="button"
          onClick={() => setActiveView("dashboard")}
          className={`flex w-full items-center gap-3 rounded-2xl px-4 py-4 font-bold transition ${
            activeView === "dashboard"
              ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg"
              : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
          }`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-lg">
            ▣
          </span>
          Dashboard
        </button>

        {/* Profile Navigation */}
        <button
          type="button"
          onClick={() => setActiveView("profile")}
          className={`mt-3 flex w-full items-center gap-3 rounded-2xl px-4 py-4 font-bold transition ${
            activeView === "profile"
              ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg"
              : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
          }`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-lg">
            👤
          </span>
          Profile
        </button>

        <button
          type="button"
          onClick={() => setActiveView("weekly-summary")}
          className={`mt-3 flex w-full items-center gap-3 rounded-2xl px-4 py-4 font-bold transition ${
            activeView === "weekly-summary"
              ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg"
              : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
          }`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-lg">
            👤
          </span>
          Weekly Summary
        </button>

        {/* Focus Timer Navigation */}
        <button
          type="button"
          onClick={() =>
            document.getElementById("focus-timer")?.scrollIntoView({
              behavior: "smooth",
            })
          }
          className="mt-3 flex w-full items-center gap-3 rounded-2xl px-4 py-4 font-bold text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-lg">
            ⏱️
          </span>
          Focus Timer
        </button>

        {/* Dark Mode Toggle */}
        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className={`mt-2 flex w-full items-center gap-3 rounded-2xl px-4 py-4 font-bold transition ${
            darkMode
              ? "bg-slate-800 text-yellow-300 hover:bg-slate-700"
              : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
          }`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-lg">
            {darkMode ? "☀️" : "🌙"}
          </span>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>

        {/* Activity */}
        <div className="mt-9">
          <p className="mb-4 px-3 text-[10px] font-extrabold tracking-[0.2em] text-slate-400">
            YOUR ACTIVITY
          </p>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                  ☷
                </span>
                <span className="text-sm font-semibold text-slate-600">
                  Total tasks
                </span>
              </div>

              <span className="text-lg font-extrabold text-slate-900">
                {tasks.length}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  ◷
                </span>
                <span className="text-sm font-semibold text-slate-600">
                  Pending
                </span>
              </div>

              <span className="text-lg font-extrabold text-slate-900">
                {pending}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  ✓
                </span>
                <span className="text-sm font-semibold text-slate-600">
                  Completed
                </span>
              </div>

              <span className="text-lg font-extrabold text-slate-900">
                {completed}
              </span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-8 rounded-2xl border border-violet-100 bg-violet-50 p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold text-violet-900">Your progress</p>

            <span className="text-sm font-extrabold text-violet-700">
              {progress}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-violet-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-3 text-xs leading-5 text-violet-700">
            {completed} of {tasks.length} tasks completed. Keep going!
          </p>
        </div>

        {/* Motivation */}
        <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#5425c9] to-[#8b5cf6] p-5 text-white shadow-lg shadow-violet-200">
          <span className="text-2xl">✦</span>
          <h3 className="mt-3 font-bold">Stay focused!</h3>
          <p className="mt-2 text-xs leading-5 text-violet-100">
            Every small step brings you closer to your goals.
          </p>
        </div>

        {/* Focus Timer */}
        <div id="focus-timer" className="mt-6">
          <FocusTimer />
        </div>

        {/* Logout */}
        <div className="mt-8 hidden border-t border-slate-100 pt-6 md:mt-auto md:block">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <span className="text-lg">↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="mx-auto w-full max-w-[1500px] p-5 sm:p-8 lg:p-10">
        {activeView === "profile" ? (
          <div>
            <header className="mb-8">
              <p className="text-xs font-bold tracking-[0.2em] text-violet-600">
                ACCOUNT / PROFILE
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                Your Profile
              </h2>
            </header>

            <Profile
              user={userInfo?.user || userInfo}
              onProfileUpdated={handleProfileUpdated}
            />
          </div>
        ) : activeView === "weekly-summary" ? (
          <div>
            <header className="mb-8">
              <p className="text-xs font-bold tracking-[0.2em] text-violet-600">
                PRODUCTIVITY / WEEKLY REPORT
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                Weekly Summary 📊
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Your productivity this week at a glance.
              </p>
            </header>

            <section className="grid gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">
                  Tasks Created
                </p>
                <p className="mt-3 text-4xl font-black text-violet-600">
                  {weeklyTasks.length}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">
                  Completed
                </p>
                <p className="mt-3 text-4xl font-black text-emerald-600">
                  {weeklyCompleted}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">Pending</p>
                <p className="mt-3 text-4xl font-black text-amber-500">
                  {weeklyPending}
                </p>
              </div>
            </section>

            <section className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800">
                  Weekly Progress
                </h3>
                <span className="text-xl font-black text-violet-600">
                  {weeklyProgress}%
                </span>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-violet-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all"
                  style={{ width: `${weeklyProgress}%` }}
                />
              </div>

              <p className="mt-3 text-sm text-slate-500">
                {weeklyCompleted} of {weeklyTasks.length} tasks completed this
                week.
              </p>
            </section>
          </div>
        ) : (
          
          <>
            {/* Header */}
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-bold tracking-[0.2em] text-violet-600">
                  OVERVIEW / DASHBOARD
                </p>

                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Your workspace
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Everything you need to stay organized.
                </p>
              </div>

              <button
                onClick={logout}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                ↪ Logout
              </button>

              <Notifications tasks={tasks} />
            </header>

            {/* Hero */}
            <section className="relative mb-8 overflow-hidden rounded-[28px] bg-gradient-to-r from-[#5425c9] via-[#7040e5] to-[#8b5cf6] p-7 text-white shadow-xl shadow-violet-200 sm:p-10">
              <div className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-28 right-48 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

              <div className="relative z-10 max-w-2xl">
                <p className="mb-3 text-sm font-semibold tracking-wide text-violet-100">
                  📅{" "}
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>

                <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wider text-violet-100">
                  ✦ YOUR PRODUCTIVITY HUB
                </span>

                <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
                  {greeting}, {userInfo?.name || "there"}! 👋
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-6 text-violet-100 sm:text-base">
                  Plan your day, manage your tasks and make every moment count.
                </p>
                <p className="mt-2 text-sm font-semibold text-violet-100">
                  {dailyMessage}
                </p>

                <a
                  href="#create-task"
                  className="mt-6 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 shadow-lg transition hover:-translate-y-1 hover:bg-violet-50"
                >
                  + Create a task
                </a>
              </div>
            </section>

            {/* Statistics */}
            <section className="mb-9 grid gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl text-violet-600">
                    ☷
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    ALL TASKS
                  </span>
                </div>

                <p className="mt-5 text-4xl font-black text-slate-900">
                  {tasks.length}
                </p>

                <p className="mt-1 text-sm font-medium text-slate-500">
                  Total tasks
                </p>

                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-violet-100">
                  <div className="h-full w-full rounded-full bg-violet-500" />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl text-amber-600">
                    ◷
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    IN PROGRESS
                  </span>
                </div>

                <p className="mt-5 text-4xl font-black text-slate-900">
                  {pending}
                </p>

                <p className="mt-1 text-sm font-medium text-slate-500">
                  Pending tasks
                </p>

                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-amber-100">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{
                      width: tasks.length
                        ? `${(pending / tasks.length) * 100}%`
                        : "0%",
                    }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl text-emerald-600">
                    ✓
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    FINISHED
                  </span>
                </div>

                <p className="mt-5 text-4xl font-black text-slate-900">
                  {completed}
                </p>

                <p className="mt-1 text-sm font-medium text-slate-500">
                  Completed tasks
                </p>

                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{
                      width: tasks.length
                        ? `${(completed / tasks.length) * 100}%`
                        : "0%",
                    }}
                  />
                </div>
              </div>
            </section>

            {/* Create Task */}
            <section
              id="create-task"
              className="mb-9 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-2xl text-violet-600">
                  +
                </div>

                <div>
                  <p className="text-xs font-bold tracking-[0.18em] text-violet-600">
                    GET THINGS DONE
                  </p>

                  <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                    Create a new task
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    What would you like to accomplish today?
                  </p>
                </div>
              </div>

              <form
                onSubmit={addTask}
                className="grid gap-4 lg:grid-cols-[1fr_1.5fr_1fr_auto]"
              >
                <input
                  type="text"
                  placeholder="Give your task a title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className={inputClass}
                />

                <input
                  type="text"
                  placeholder="Add a description (optional)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputClass}
                />

                {/* New task due date */}
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={inputClass}
                  aria-label="Task due date"
                />

                <button
                  type="submit"
                  className="rounded-xl bg-violet-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-xl"
                >
                  + Add Task
                </button>
              </form>
            </section>

            {/* Calendar */}
            <Calendar tasks={tasks} />

            {/* Task List */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="mb-1 text-xs font-bold tracking-[0.18em] text-violet-600">
                    YOUR DAILY PLAN
                  </p>

                  <h3 className="text-2xl font-extrabold text-slate-900">
                    My Tasks
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Keep track of everything that matters.
                  </p>
                </div>

                <span className="rounded-full bg-violet-100 px-4 py-2 text-xs font-bold text-violet-700">
                  {filteredTasks.length} tasks
                </span>
              </div>

              {/* Search and Filter */}
              <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                    ⌕
                  </span>

                  <input
                    type="search"
                    placeholder="Search your tasks..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 outline-none focus:border-violet-500"
                >
                  <option value="all">All Tasks</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Tasks */}
              {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                  <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-violet-100 border-t-violet-600" />
                  <p className="text-sm text-slate-500">Loading tasks...</p>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl">
                    📝
                  </div>

                  <h4 className="mt-4 text-lg font-bold text-slate-800">
                    No tasks found
                  </h4>

                  <p className="mt-2 text-sm text-slate-500">
                    Add a task or change your search and filter.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTasks.map((task) => (
                    <div
                      key={task._id}
                      className={`group rounded-2xl border bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                        task.completed
                          ? "border-emerald-200"
                          : "border-slate-200 hover:border-violet-200"
                      }`}
                    >
                      {editingTask === task._id ? (
                        <div className="space-y-3">
                          <input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className={inputClass}
                            placeholder="Task title"
                          />

                          <textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className={`${inputClass} min-h-24 resize-y`}
                            placeholder="Task description"
                          />

                          {/* Edit due date */}
                          <input
                            type="date"
                            value={editDueDate}
                            onChange={(e) => setEditDueDate(e.target.value)}
                            className={inputClass}
                            aria-label="Edit task due date"
                          />

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(task._id)}
                              className={`${actionClass} bg-emerald-600 text-white hover:bg-emerald-700`}
                            >
                              ✓ Save
                            </button>

                            <button
                              type="button"
                              onClick={cancelEditing}
                              className={`${actionClass} border border-slate-200 text-slate-600 hover:bg-slate-50`}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-start gap-4">
                            <div
                              className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${
                                task.completed
                                  ? "bg-emerald-100 text-emerald-600"
                                  : "bg-violet-100 text-violet-600"
                              }`}
                            >
                              {task.completed ? "✓" : "○"}
                            </div>

                            <div className="min-w-0">
                              <h4
                                className={`break-words text-base font-bold ${
                                  task.completed
                                    ? "text-slate-400 line-through"
                                    : "text-slate-900"
                                }`}
                              >
                                {task.title}
                              </h4>

                              {task.description && (
                                <p className="mt-1 break-words text-sm leading-6 text-slate-500">
                                  {task.description}
                                </p>
                              )}

                              {/* Show due date */}
                              {task.dueDate && (
                                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-violet-600">
                                  <span>📅</span>
                                  <span>
                                    Due: {formatDateForDisplay(task.dueDate)}
                                  </span>
                                </p>
                              )}

                              <span
                                className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                  task.completed
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-amber-100 text-amber-700"
                                }`}
                              >
                                {task.completed ? "✓ Completed" : "• Pending"}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 sm:shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditing(task)}
                              className={`${actionClass} border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100`}
                            >
                              ✎ Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleTask(task)}
                              className={`${actionClass} border border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100`}
                            >
                              {task.completed ? "↶ Undo" : "✓ Complete"}
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteTask(task._id)}
                              className={`${actionClass} border border-red-200 bg-red-50 text-red-600 hover:bg-red-100`}
                            >
                              ✕ Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Footer */}
            <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
              TaskFlow · Stay organized. Keep moving forward.
            </footer>

            <div className="mt-4 border-t border-slate-200 pt-4 md:hidden">
              <button
                onClick={logout}
                className="w-full rounded-xl bg-white px-4 py-3 text-left font-semibold text-red-600"
              >
                ↪ Logout
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
