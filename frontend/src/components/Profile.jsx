import { useState, useEffect } from "react";
import api from "../api";

const Profile = ({ user, onProfileUpdated }) => {
  const [name, setName] = useState(user?.name || user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    setName(user?.name || user?.username || "");
    setEmail(user?.email || "");
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");

    if (!userInfo?.token) {
      setError("Please log in again.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.put(
        "/auth/profile",
        { name, email },
        {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        },
      );

      onProfileUpdated?.(response.data);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update profile. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");

    try {
      setPasswordLoading(true);

      const response = await api.put(
        "/auth/change-password",
        { currentPassword, newPassword },
        {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        },
      );

      setPasswordMessage(response.data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Password change failed.",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <section className="min-h-[500px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold tracking-widest text-violet-600">
        ACCOUNT SETTINGS
      </p>

      <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
        My Profile
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Manage your personal account information.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-5 rounded-2xl bg-violet-50 p-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-violet-200 text-4xl text-violet-700">
          👤
        </div>

        <div>
          <h3 className="text-xl font-extrabold text-slate-900">
            {name || "TaskFlow User"}
          </h3>
          <p className="mt-1 text-sm text-slate-600">TaskFlow Account</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </div>

        {message && (
          <p className="rounded-xl bg-green-50 p-3 text-sm font-medium text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-violet-600 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="mt-8 space-y-5 rounded-2xl border border-slate-200 p-6"
      >
        <h3 className="text-xl font-bold text-slate-900">🔐 Change Password</h3>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Current Password
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-violet-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            New Password
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-violet-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Confirm New Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-violet-500"
          />
        </div>

        {passwordMessage && (
          <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {passwordMessage}
          </p>
        )}

        {passwordError && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {passwordError}
          </p>
        )}

        <button
          type="submit"
          disabled={passwordLoading}
          className="rounded-xl bg-violet-600 px-6 py-3 font-bold text-white hover:bg-violet-700 disabled:opacity-60"
        >
          {passwordLoading ? "Changing..." : "Change Password"}
        </button>
      </form>

      <div className="mt-8 rounded-xl border border-violet-100 bg-violet-50 p-5">
        <h3 className="font-bold text-violet-900">🔐 Account Security</h3>
        <p className="mt-2 text-sm leading-6 text-violet-700">
          Password management will be connected securely in a later step.
        </p>
      </div>
    </section>
  );
};

export default Profile;
