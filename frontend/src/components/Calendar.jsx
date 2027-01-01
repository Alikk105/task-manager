
import { useMemo, useState } from "react";

const Calendar = ({ tasks = [] }) => {
  const today = new Date();

  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(
    today.toISOString().slice(0, 10)
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const mondayOffset = (firstDay + 6) % 7;

    return [
      ...Array(mondayOffset).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
  }, [year, month]);

  const getDateKey = (day) => {
    if (!day) return "";

    return [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0"),
    ].join("-");
  };

  const getTasksForDate = (dateKey) =>
    tasks.filter((task) => {
      if (!task.dueDate) return false;

      const date = new Date(task.dueDate);

      if (Number.isNaN(date.getTime())) return false;

      const taskDate = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      return taskDate === dateKey;
    });

  const selectedTasks = getTasksForDate(selectedDate);

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <section className="mb-9 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-violet-600">
            PLAN YOUR TIME
          </p>
          <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
            Calendar
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            View your tasks by date.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => changeMonth(-1)}
            className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-violet-50"
            aria-label="Previous month"
          >
            ←
          </button>

          <span className="min-w-32 text-center font-bold text-slate-800">
            {monthName}
          </span>

          <button
            onClick={() => changeMonth(1)}
            className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-violet-50"
            aria-label="Next month"
          >
            →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekdays.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-xs font-bold text-slate-400"
          >
            {day}
          </div>
        ))}

        {days.map((day, index) => {
          const dateKey = getDateKey(day);
          const dayTasks = day ? getTasksForDate(dateKey) : [];
          const isToday = dateKey ===
            [
              today.getFullYear(),
              String(today.getMonth() + 1).padStart(2, "0"),
              String(today.getDate()).padStart(2, "0"),
            ].join("-");

          const isSelected = dateKey === selectedDate;

          return (
            <button
              key={index}
              disabled={!day}
              onClick={() => setSelectedDate(dateKey)}
              className={`relative min-h-16 rounded-xl border p-2 text-sm transition sm:min-h-20 ${
                !day
                  ? "border-transparent"
                  : isSelected
                  ? "border-violet-500 bg-violet-600 font-bold text-white"
                  : isToday
                  ? "border-violet-300 bg-violet-50 font-bold text-violet-700"
                  : "border-slate-100 bg-slate-50 text-slate-700 hover:border-violet-300 hover:bg-violet-50"
              }`}
            >
              {day && (
                <>
                  <span>{day}</span>

                  {dayTasks.length > 0 && (
                    <span
                      className={`mx-auto mt-2 block h-2 w-2 rounded-full ${
                        isSelected ? "bg-white" : "bg-violet-500"
                      }`}
                    />
                  )}

                  {dayTasks.length > 1 && (
                    <span className="mt-1 block text-[10px]">
                      {dayTasks.length} tasks
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-7 border-t border-slate-100 pt-6">
        <h4 className="mb-4 font-extrabold text-slate-900">
          Tasks for {selectedDate}
        </h4>

        {selectedTasks.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            No tasks scheduled for this day.
          </p>
        ) : (
          <div className="space-y-3">
            {selectedTasks.map((task) => (
              <div
                key={task._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div>
                  <p className="font-bold text-slate-800">{task.title}</p>
                  {task.description && (
                    <p className="mt-1 text-sm text-slate-500">
                      {task.description}
                    </p>
                  )}
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                    task.completed
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {task.completed ? "Completed" : "Pending"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Calendar;
