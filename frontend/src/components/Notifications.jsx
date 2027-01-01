
import { useState } from "react";

const Notifications = ({ tasks = [] }) => {
  const [isOpen, setIsOpen] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const notifications = tasks
    .filter((task) => {
      if (!task.dueDate || task.completed) return false;

      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      const difference = Math.round(
        (dueDate - today) / (1000 * 60 * 60 * 24)
      );

      return difference <= 3;
    })
    .map((task) => {
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      const difference = Math.round(
        (dueDate - today) / (1000 * 60 * 60 * 24)
      );

      return {
        ...task,
        message:
          difference < 0
            ? "Overdue task"
            : difference === 0
            ? "Due today"
            : `Due in ${difference} days`,
      };
    });

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl shadow-sm transition hover:bg-violet-50"
        aria-label="Notifications"
      >
        🔔

        {notifications.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-14 z-50 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900">
              Notifications
            </h3>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-700"
            >
              ✕
            </button>
          </div>

          {notifications.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              No new notifications. You're all caught up!
            </p>
          ) : (
            <div className="max-h-80 space-y-3 overflow-y-auto">
              {notifications.map((task) => (
                <div
                  key={task._id}
                  className="rounded-xl border border-violet-100 bg-violet-50 p-3"
                >
                  <p className="font-bold text-slate-800">
                    {task.title}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-violet-700">
                    {task.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
