import { useState, useEffect } from "react";
import api from "../api";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  const config = {
    headers: {
      Authorization: `Bearer ${userInfo?.token}`,
    },
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get(
        "/tasks",
        config
      );
      setTasks(data);
    } catch (error) {
      console.error(error);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        "/tasks",
        { title, description },
        config
      );

      setTitle("");
      setDescription("");
      fetchTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const toggleTask = async (task) => {
    try {
      await api.put(
        `/tasks/${task._id}`,
        { completed: !task.completed },
        config
      );

      fetchTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(
        `/tasks/${id}`,
        config
      );

      fetchTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const logout = () => {
    localStorage.removeItem("userInfo");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">
            Task Manager Dashboard
          </h1>

          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>

        <form
          onSubmit={addTask}
          className="bg-white p-6 rounded-xl shadow mb-8"
        >
          <h2 className="text-xl font-bold mb-4">
            Add New Task
          </h2>

          <input
            type="text"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border p-3 rounded mb-4"
            required
          />

          <textarea
            placeholder="Task Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-3 rounded mb-4"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded"
          >
            Add Task
          </button>
        </form>

        <h2 className="text-2xl font-bold mb-4">
          My Tasks
        </h2>

        {tasks.map((task) => (
          <div
            key={task._id}
            className="bg-white p-4 rounded-lg shadow mb-3"
          >
            <h3
              className={`font-bold text-lg ${
                task.completed
                  ? "line-through text-gray-400"
                  : ""
              }`}
            >
              {task.title}
            </h3>

            <p className="text-gray-600">
              {task.description}
            </p>

            <p className="mt-2">
              Status: {task.completed ? "Completed" : "Pending"}
            </p>

            <div className="flex gap-3 mt-3">
              <button
                onClick={() => toggleTask(task)}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                {task.completed ? "Undo" : "Complete"}
              </button>

              <button
                onClick={() => deleteTask(task._id)}
                className="bg-red-500 text-white px-4 py-2 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
};

export default Dashboard;