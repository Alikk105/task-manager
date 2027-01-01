
import { useEffect, useState } from "react";

const FOCUS_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

const FocusTimer = () => {
  const [seconds, setSeconds] = useState(FOCUS_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  const formatTime = (value) => {
    const minutes = Math.floor(value / 60);
    const remainingSeconds = value % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const switchMode = () => {
    setIsRunning(false);
    setIsBreak((prev) => !prev);
    setSeconds(isBreak ? FOCUS_TIME : BREAK_TIME);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSeconds(isBreak ? BREAK_TIME : FOCUS_TIME);
  };

  const totalTime = isBreak ? BREAK_TIME : FOCUS_TIME;
  const progress = ((totalTime - seconds) / totalTime) * 100;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-xs font-bold tracking-widest text-violet-600">
        PRODUCTIVITY TOOL
      </p>

      <h3 className="mt-1 text-xl font-extrabold text-slate-900">
        Focus Timer
      </h3>

      <div className="my-6 text-center">
        <div className="text-5xl font-black tracking-tight text-violet-700">
          {formatTime(seconds)}
        </div>

        <p className="mt-2 text-sm font-semibold text-slate-500">
          {isBreak ? "☕ Break time" : "🎯 Focus time"}
        </p>
      </div>

      <div className="mb-6 h-2 overflow-hidden rounded-full bg-violet-100">
        <div
          className="h-full rounded-full bg-violet-600 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setIsRunning((prev) => !prev)}
          disabled={seconds === 0}
          className="rounded-xl bg-violet-600 px-5 py-3 font-bold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {isRunning ? "Pause" : "Start"}
        </button>

        <button
          onClick={resetTimer}
          className="rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 hover:bg-slate-50"
        >
          Reset
        </button>

        <button
          onClick={switchMode}
          className="rounded-xl border border-violet-200 px-4 py-3 font-bold text-violet-700 hover:bg-violet-50"
        >
          {isBreak ? "Focus" : "Break"}
        </button>
      </div>
    </section>
  );
};

export default FocusTimer;
