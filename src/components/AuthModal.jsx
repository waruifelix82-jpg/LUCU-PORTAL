import { useState, useEffect } from "react";
import { X, UserCheck, Lock, Mail, Phone, Hash, ShieldCheck, LogOut } from "lucide-react";

export default function AuthModal({
  isOpen,
  initialMode = "login",
  onClose,
  ministries = [],
  currentUser,
  onAuthSuccess,
  onLogout,
}) {
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    regNumber: "",
    email: "",
    phone: "",
    ministry: ministries[0]?.name || "Praise & Worship",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError("");
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const resetAndSwitch = (nextMode) => {
    setError("");
    setMode(nextMode);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem("lucu_members") || "[]");
    const duplicate = existingUsers.some(
      (u) =>
        u.regNumber.trim().toLowerCase() === form.regNumber.trim().toLowerCase() ||
        u.email.trim().toLowerCase() === form.email.trim().toLowerCase()
    );

    if (duplicate) {
      setError("An account with that Registration Number or Email already exists.");
      return;
    }

    const newMember = {
      id: Date.now(),
      fullName: form.fullName.trim(),
      regNumber: form.regNumber.trim().toUpperCase(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      ministry: form.ministry,
      password: form.password,
      joinedAt: new Date().toLocaleDateString(),
    };

    localStorage.setItem("lucu_members", JSON.stringify([...existingUsers, newMember]));
    localStorage.setItem("lucu_active_user", JSON.stringify(newMember));
    onAuthSuccess(newMember);
    onClose();
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    const existingUsers = JSON.parse(localStorage.getItem("lucu_members") || "[]");
    const identifier = form.regNumber.trim().toLowerCase();

    const matchedUser = existingUsers.find(
      (u) =>
        (u.regNumber.toLowerCase() === identifier || u.email.toLowerCase() === identifier) &&
        u.password === form.password
    );

    if (!matchedUser) {
      setError("Invalid Registration Number / Email or Password. Please try again or register.");
      return;
    }

    localStorage.setItem("lucu_active_user", JSON.stringify(matchedUser));
    onAuthSuccess(matchedUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-blue-950/75 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-8">
        <div className="bg-blue-950 text-white px-7 py-6 flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              LUCU Member Portal
            </span>
            <h2 className="text-2xl font-extrabold mt-1">
              {currentUser
                ? "Member Profile"
                : mode === "login"
                ? "Member Login"
                : "New Registration"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full bg-blue-900/80 text-blue-200 hover:text-white hover:bg-amber-600 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {currentUser ? (
          <div className="p-7 space-y-5">
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="w-14 h-14 rounded-2xl bg-blue-900 text-amber-300 font-extrabold text-xl flex items-center justify-center shrink-0">
                {currentUser.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-lg text-blue-950">{currentUser.fullName}</h3>
                <p className="text-xs font-semibold text-amber-700">{currentUser.regNumber}</p>
                <p className="text-xs text-slate-500 mt-0.5">{currentUser.email}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Ministry Team</span>
                <span className="font-semibold text-blue-950">{currentUser.ministry}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">WhatsApp Phone</span>
                <span className="font-semibold text-slate-800">{currentUser.phone}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Member Since</span>
                <span className="font-semibold text-slate-800">{currentUser.joinedAt}</span>
              </div>
            </div>

            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut size={18} /> Sign Out
            </button>
          </div>
        ) : (
          <div className="p-7">
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => resetAndSwitch("login")}
                className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                  mode === "login"
                    ? "bg-blue-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-blue-950"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => resetAndSwitch("register")}
                className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                  mode === "register"
                    ? "bg-blue-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-blue-950"
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Student Reg. Number or Email
                  </label>
                  <div className="relative">
                    <Hash
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      required
                      placeholder="e.g. SC/COM/0012/23 or email"
                      value={form.regNumber}
                      onChange={(e) => setForm({ ...form, regNumber: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="password"
                      required
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl transition cursor-pointer shadow-sm"
                >
                  Login
                </button>

                <p className="text-center text-xs text-slate-500 pt-1">
                  New to LUCU?{" "}
                  <button
                    type="button"
                    onClick={() => resetAndSwitch("register")}
                    className="text-amber-700 font-bold hover:underline cursor-pointer"
                  >
                    Register here
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <UserCheck
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Felix Warui"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Reg. Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="SC/COM/0012/23"
                      value={form.regNumber}
                      onChange={(e) => setForm({ ...form, regNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      WhatsApp Phone
                    </label>
                    <div className="relative">
                      <Phone
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="0712345678"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    University / Personal Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="email"
                      required
                      placeholder="student@laikipia.ac.ke"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Primary Ministry
                  </label>
                  <select
                    value={form.ministry}
                    onChange={(e) => setForm({ ...form, ministry: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                  >
                    {ministries.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Min 6 chars"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Repeat password"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 transition cursor-pointer shadow-sm mt-1"
                >
                  <ShieldCheck size={18} /> Register
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
