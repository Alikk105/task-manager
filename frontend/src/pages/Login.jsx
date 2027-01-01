
import { useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("userInfo", JSON.stringify(data));
      window.location.href = "/dashboard";
    } catch (error) {
      setMessage(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#111827] via-[#25205B] to-[#43308A] px-4 py-10">

      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#11182B]/95 shadow-2xl shadow-black/30 backdrop-blur-xl md:grid-cols-2">

        {/* Left side */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-violet-600 via-indigo-700 to-[#171B45] p-12 text-white md:flex">

          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-2xl font-bold">
                T
              </div>
              <span className="text-2xl font-bold">TaskFlow</span>
            </div>

            <div className="mt-24">
              <h2 className="text-4xl font-bold leading-tight">
                Organize your work.
                <br />
                Simplify your life.
              </h2>

              <p className="mt-5 max-w-sm leading-7 text-indigo-100">
                Stay focused, manage your tasks and make every day more productive.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <p className="text-lg font-medium">
              "Small steps every day lead to big results."
            </p>
            <p className="mt-3 text-sm text-indigo-200">
              Your productivity journey starts here.
            </p>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center justify-center p-7 sm:p-12">

          <div className="w-full max-w-md">

            <div className="mb-9">
              <div className="mb-6 flex items-center gap-3 md:hidden">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold text-white">
                  T
                </div>
                <span className="text-xl font-bold text-white">
                  TaskFlow
                </span>
              </div>

              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400">
                Welcome back
              </p>

              <h1 className="text-3xl font-bold text-white">
                Login to your account
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Enter your details to access your dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              {message && (
                <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {message}
                </div>
              )}

              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1B2540] px-4 py-3.5 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                  required
                />
              </div>

              <div className="mb-7">
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#1B2540] px-4 py-3.5 pr-20 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-violet-400 hover:text-violet-300"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 py-3.5 font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:from-violet-400 hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login to Dashboard"}
              </button>

            </form>

            <p className="mt-8 text-center text-sm text-gray-400">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-violet-400 transition hover:text-violet-300"
              >
                Create account
              </Link>
            </p>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
