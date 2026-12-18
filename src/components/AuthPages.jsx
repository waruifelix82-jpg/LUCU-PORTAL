import { useState, useEffect } from "react";
import {
  ArrowLeft,
  UserCheck,
  Lock,
  Mail,
  Phone,
  Hash,
  ShieldCheck,
  LogOut,
  Flame,
  Eye,
  EyeOff,
  CheckCircle2,
  Pencil,
  Save,
} from "lucide-react";

export default function AuthPages({
  page, // "login" | "register" | "profile"
  onNavigate, // (nextPage) => void ("home" | "login" | "register" | "profile")
  ministries = [],
  evangelisticTeams = [],
  preselectedCommunity,
  currentUser,
  onAuthSuccess,
  onLogout,
}) {
  const [error, setError] = useState("");
  const [profileSavedMsg, setProfileSavedMsg] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [communityType, setCommunityType] = useState("Ministry");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    regNumber: "",
    email: "",
    phone: "",
    ministry: ministries[0]?.name || "Praise & Worship",
    password: "",
    confirmPassword: "",
  });
  const [profileDraft, setProfileDraft] = useState({
    fullName: "",
    phone: "",
    communityType: "Ministry",
    ministry: ministries[0]?.name || "Praise & Worship",
  });

  useEffect(() => {
    const nextType =
      preselectedCommunity?.type === "Evangelistic Team"
        ? "Evangelistic Team"
        : "Ministry";
    const options =
      nextType === "Evangelistic Team" ? evangelisticTeams : ministries;
    const defaultTeam =
      preselectedCommunity?.name || options[0]?.name || "";

    setCommunityType(nextType);
    setForm((prev) => ({
      ...prev,
      ministry: defaultTeam,
    }));
  }, [preselectedCommunity, ministries, evangelisticTeams]);

  useEffect(() => {
    if (page === "profile" && currentUser) {
      const nextType =
        currentUser.communityType === "Evangelistic Team"
          ? "Evangelistic Team"
          : "Ministry";
      const options =
        nextType === "Evangelistic Team" ? evangelisticTeams : ministries;
      setProfileDraft({
        fullName: currentUser.fullName || "",
        phone: currentUser.phone || "",
        communityType: nextType,
        ministry: currentUser.ministry || options[0]?.name || "",
      });
      setIsEditingProfile(false);
      setProfileSavedMsg("");
      setError("");
    }
  }, [page, currentUser, ministries, evangelisticTeams]);

  const activeTeamList =
    communityType === "Evangelistic Team" ? evangelisticTeams : ministries;

  const profileTeamList =
    profileDraft.communityType === "Evangelistic Team"
      ? evangelisticTeams
      : ministries;

  const handleCategoryChange = (nextType) => {
    setCommunityType(nextType);
    const options =
      nextType === "Evangelistic Team" ? evangelisticTeams : ministries;
    setForm((prev) => ({
      ...prev,
      ministry: options[0]?.name || "",
    }));
  };

  const handleProfileTypeChange = (nextType) => {
    const options =
      nextType === "Evangelistic Team" ? evangelisticTeams : ministries;
    setProfileDraft((prev) => ({
      ...prev,
      communityType: nextType,
      ministry: options[0]?.name || "",
    }));
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setError("");
    setProfileSavedMsg("");

    if (!currentUser) return;
    const trimmedName = profileDraft.fullName.trim();
    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    const updatedUser = {
      ...currentUser,
      fullName: trimmedName,
      phone: profileDraft.phone.trim() || "Not provided",
      communityType: profileDraft.communityType,
      ministry: profileDraft.ministry,
    };

    try {
      const existingUsers = JSON.parse(
        localStorage.getItem("lucu_members") || "[]"
      );
      const nextUsers = existingUsers.map((u) =>
        u.id === currentUser.id ||
        (u.regNumber &&
          currentUser.regNumber &&
          u.regNumber.toLowerCase() === currentUser.regNumber.toLowerCase())
          ? { ...u, ...updatedUser }
          : u
      );
      localStorage.setItem("lucu_members", JSON.stringify(nextUsers));
      localStorage.setItem("lucu_active_user", JSON.stringify(updatedUser));
    } catch {
      // Ignore storage quota errors
    }

    onAuthSuccess(updatedUser);
    setIsEditingProfile(false);
    setProfileSavedMsg("Member profile updated.");
  };

  const switchPage = (target) => {
    setError("");
    setProfileSavedMsg("");
    setIsEditingProfile(false);
    setForgotMode(false);
    setResetSent(false);
    setResetError("");
    onNavigate(target);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError("");

    if (!agreedToTerms) {
      setError(
        "Please agree to the LUCU Member Terms and Conditions before registering."
      );
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const existingUsers = JSON.parse(
      localStorage.getItem("lucu_members") || "[]"
    );
    const duplicate = existingUsers.some(
      (u) =>
        u.regNumber.trim().toLowerCase() ===
          form.regNumber.trim().toLowerCase() ||
        u.email.trim().toLowerCase() === form.email.trim().toLowerCase()
    );

    if (duplicate) {
      setError(
        "An account with that Registration Number or Email already exists."
      );
      return;
    }

    const newMember = {
      id: Date.now(),
      fullName: form.fullName.trim(),
      regNumber: form.regNumber.trim().toUpperCase(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      communityType,
      ministry: form.ministry,
      password: form.password,
      joinedAt: new Date().toLocaleDateString(),
    };

    localStorage.setItem(
      "lucu_members",
      JSON.stringify([...existingUsers, newMember])
    );
    localStorage.setItem("lucu_active_user", JSON.stringify(newMember));
    onAuthSuccess(newMember);
    onNavigate("home");
  };

  const handleGoogleContinue = () => {
    setError("");

    if (!agreedToTerms) {
      setError("Please agree to the LUCU Member Terms and Conditions first.");
      return;
    }

    const googleName = form.fullName.trim() || "Google Member";
    const googleEmail =
      form.email.trim().toLowerCase() ||
      `member.${Date.now().toString().slice(-4)}@laikipia.ac.ke`;
    const googleReg =
      form.regNumber.trim().toUpperCase() ||
      `GOOGLE-${Date.now().toString().slice(-4)}`;

    const existingUsers = JSON.parse(
      localStorage.getItem("lucu_members") || "[]"
    );
    const existingMatch = existingUsers.find(
      (u) => u.email.toLowerCase() === googleEmail
    );

    if (existingMatch) {
      localStorage.setItem("lucu_active_user", JSON.stringify(existingMatch));
      onAuthSuccess(existingMatch);
      onNavigate("home");
      return;
    }

    const googleMember = {
      id: Date.now(),
      fullName: googleName,
      regNumber: googleReg,
      email: googleEmail,
      phone: form.phone.trim() || "Not provided",
      communityType,
      ministry: form.ministry,
      authProvider: "google",
      joinedAt: new Date().toLocaleDateString(),
    };

    localStorage.setItem(
      "lucu_members",
      JSON.stringify([...existingUsers, googleMember])
    );
    localStorage.setItem("lucu_active_user", JSON.stringify(googleMember));
    onAuthSuccess(googleMember);
    onNavigate("home");
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    const identifier = form.regNumber.trim().toLowerCase();

    // Demo Super Admin account (replace with backend auth in production)
    if (
      (identifier === "admin@lucu.ac.ke" || identifier === "admin") &&
      form.password === "admin123"
    ) {
      const adminUser = {
        id: "admin-1",
        fullName: "LUCU Admin",
        regNumber: "ADMIN",
        email: "admin@lucu.ac.ke",
        role: "admin",
      };
      localStorage.setItem("lucu_active_user", JSON.stringify(adminUser));
      onAuthSuccess(adminUser);
      onNavigate("admin");
      return;
    }

    const existingUsers = JSON.parse(
      localStorage.getItem("lucu_members") || "[]"
    );

    const matchedUser = existingUsers.find(
      (u) =>
        (u.regNumber.toLowerCase() === identifier ||
          u.email.toLowerCase() === identifier) &&
        u.password === form.password
    );

    if (!matchedUser) {
      setError(
        "Invalid Registration Number / Email or Password. Please try again or register."
      );
      return;
    }

    localStorage.setItem("lucu_active_user", JSON.stringify(matchedUser));
    onAuthSuccess(matchedUser);
    onNavigate("home");
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setResetError("");
    if (!resetEmail.trim()) {
      setResetError("Please enter your registered email address.");
      return;
    }
    setResetSent(true);
  };

  const cardWidthClass = page === "register" ? "max-w-2xl" : "max-w-md";

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between">
      {/* Top Bar */}
      <div className="bg-blue-950 text-white px-6 py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => switchPage("home")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-100 hover:text-amber-400 transition cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>Back to LUCU Home</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-900 text-amber-400 flex items-center justify-center">
            <Flame size={18} />
          </div>
          <span className="font-extrabold tracking-tight text-sm">
            LUCU Member Portal
          </span>
        </div>
      </div>

      {/* Main Centered Form Card */}
      <div
        className={`${cardWidthClass} w-full mx-auto px-4 py-12 transition-all`}
      >
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-blue-900 text-white px-8 py-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Laikipia University Christian Union
            </span>
            <h1 className="text-2xl font-extrabold mt-1">
              {page === "profile" && currentUser
                ? "Member Profile"
                : page === "register"
                ? "Create Member Account"
                : "Member Login"}
            </h1>
          </div>

          {page === "profile" && currentUser ? (
            <div className="p-8 space-y-5">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {profileSavedMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{profileSavedMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-blue-900 text-amber-300 font-extrabold text-xl flex items-center justify-center shrink-0">
                    {currentUser.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-lg text-blue-950 truncate">
                      {currentUser.fullName}
                    </h2>
                    <p className="text-xs font-semibold text-amber-700">
                      {currentUser.regNumber}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {currentUser.email}
                    </p>
                  </div>
                </div>

                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileSavedMsg("");
                      setIsEditingProfile(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-blue-950 transition cursor-pointer shrink-0"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileDraft.fullName}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          fullName: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      WhatsApp Phone
                    </label>
                    <input
                      type="tel"
                      value={profileDraft.phone}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          phone: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Community Type
                      </label>
                      <select
                        value={profileDraft.communityType}
                        onChange={(e) => handleProfileTypeChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      >
                        <option value="Ministry">Ministry</option>
                        <option value="Evangelistic Team">
                          Evangelistic Team
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {profileDraft.communityType === "Evangelistic Team"
                          ? "Evangelistic Team"
                          : "Primary Ministry"}
                      </label>
                      <select
                        value={profileDraft.ministry}
                        onChange={(e) =>
                          setProfileDraft({
                            ...profileDraft,
                            ministry: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      >
                        {profileTeamList.map((item) => (
                          <option key={item.name} value={item.name}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 text-sm transition cursor-pointer"
                    >
                      <Save size={16} /> Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProfile(false);
                        setError("");
                      }}
                      className="px-4 py-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-slate-500">
                        {currentUser.communityType === "Evangelistic Team"
                          ? "Evangelistic Team"
                          : "Ministry Team"}
                      </span>
                      <span className="font-semibold text-blue-950">
                        {currentUser.ministry}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-slate-500">WhatsApp Phone</span>
                      <span className="font-semibold text-slate-800">
                        {currentUser.phone}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-slate-500">Member Since</span>
                      <span className="font-semibold text-slate-800">
                        {currentUser.joinedAt}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      onNavigate("home");
                    }}
                    className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <LogOut size={18} /> Sign Out
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="p-8">
              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {page === "login" ? (
                forgotMode ? (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(false);
                        setResetSent(false);
                        setResetError("");
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-950 cursor-pointer"
                    >
                      <ArrowLeft size={14} /> Back to Login
                    </button>

                    {resetSent ? (
                      <div className="text-center py-4 space-y-2">
                        <CheckCircle2
                          size={40}
                          className="text-emerald-600 mx-auto"
                        />
                        <h3 className="text-lg font-extrabold text-blue-950">
                          Check Your Email
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          If an account exists for{" "}
                          <span className="font-bold text-slate-900">
                            {resetEmail}
                          </span>
                          , we&apos;ve sent a password reset link.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotMode(false);
                            setResetSent(false);
                          }}
                          className="mt-4 w-full py-3 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl text-sm transition cursor-pointer"
                        >
                          Return to Login
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleForgotSubmit} className="space-y-4">
                        <div>
                          <h3 className="text-lg font-extrabold text-blue-950">
                            Reset Password
                          </h3>
                          <p className="text-xs text-slate-600 mt-1">
                            Enter your registered email address and we&apos;ll
                            send you a reset link.
                          </p>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail
                              size={16}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                              type="email"
                              required
                              placeholder="you@example.com"
                              value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                            />
                          </div>
                        </div>

                        {resetError && (
                          <p className="text-xs font-semibold text-red-600">
                            {resetError}
                          </p>
                        )}

                        <button
                          type="submit"
                          className="w-full py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition cursor-pointer shadow-sm"
                        >
                          Send Reset Link
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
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
                          onChange={(e) =>
                            setForm({ ...form, regNumber: e.target.value })
                          }
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold text-slate-700">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            if (form.regNumber.includes("@")) {
                              setResetEmail(form.regNumber);
                            }
                            setResetSent(false);
                            setResetError("");
                            setForgotMode(true);
                          }}
                          className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          placeholder="Enter your password"
                          value={form.password}
                          onChange={(e) =>
                            setForm({ ...form, password: e.target.value })
                          }
                          className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-950 transition cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl transition cursor-pointer shadow-sm"
                    >
                      Login
                    </button>

                    <p className="text-center text-xs text-slate-600 pt-2">
                      Don&apos;t have an account yet?{" "}
                      <button
                        type="button"
                        onClick={() => switchPage("register")}
                        className="text-amber-700 font-bold hover:underline cursor-pointer"
                      >
                        Go to Register Page
                      </button>
                    </p>
                  </form>
                )
              ) : (
                <form
                  onSubmit={handleRegister}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name
                    </label>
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
                        onChange={(e) =>
                          setForm({ ...form, fullName: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Reg. Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="SC/COM/0012/23"
                      value={form.regNumber}
                      onChange={(e) =>
                        setForm({ ...form, regNumber: e.target.value })
                      }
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
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      />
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
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Community Type
                    </label>
                    <select
                      value={communityType}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    >
                      <option value="Ministry">Ministry</option>
                      <option value="Evangelistic Team">
                        Evangelistic Team
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {communityType === "Evangelistic Team"
                        ? "Evangelistic Team"
                        : "Primary Ministry"}
                    </label>
                    <select
                      value={form.ministry}
                      onChange={(e) =>
                        setForm({ ...form, ministry: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                    >
                      {activeTeamList.map((item) => (
                        <option key={item.name} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Min 6 chars"
                        value={form.password}
                        onChange={(e) =>
                          setForm({ ...form, password: e.target.value })
                        }
                        className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-950 transition cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        placeholder="Repeat password"
                        value={form.confirmPassword}
                        onChange={(e) =>
                          setForm({ ...form, confirmPassword: e.target.value })
                        }
                        className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-950 transition cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Terms & Conditions Checkbox */}
                  <div className="md:col-span-2 pt-1 space-y-2">
                    <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-blue-800 cursor-pointer"
                      />
                      <span>
                        I agree to the{" "}
                        <button
                          type="button"
                          onClick={() => setShowTerms((prev) => !prev)}
                          className="font-bold text-blue-900 hover:text-amber-700 underline cursor-pointer"
                        >
                          Terms and Conditions
                        </button>{" "}
                        and fellowship guidelines of Laikipia University
                        Christian Union.
                      </span>
                    </label>

                    {showTerms && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                        By registering, you consent to LUCU storing your student
                        and community details for fellowship coordination,
                        ministry/ET communication, and campus event updates in
                        line with union guidelines.
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="md:col-span-2 w-full py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 transition cursor-pointer shadow-sm mt-1"
                  >
                    <ShieldCheck size={18} /> Complete Registration
                  </button>

                  {/* Divider + Continue with Google */}
                  <div className="md:col-span-2 relative py-1 flex items-center justify-center">
                    <div className="border-t border-slate-200 w-full" />
                    <span className="bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      or
                    </span>
                    <div className="border-t border-slate-200 w-full" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleContinue}
                    className="md:col-span-2 w-full py-3 px-4 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm rounded-xl border border-slate-300 inline-flex items-center justify-center gap-2.5 transition cursor-pointer shadow-2xs"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.66-5.17 3.66-8.87z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.21v3.1C3.18 21.3 7.26 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.21A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.21 5.38l4.07-3.1z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.26 0 3.18 2.7 1.21 6.62l4.07 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <p className="md:col-span-2 text-center text-xs text-slate-600 pt-2">
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => switchPage("login")}
                      className="text-blue-900 font-bold hover:underline cursor-pointer"
                    >
                      Go to Login Page
                    </button>
                  </p>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <footer className="bg-blue-950 text-blue-200/80 py-6 px-4 text-center text-xs">
        © {new Date().getFullYear()} Laikipia University Christian Union (LUCU)
      </footer>
    </div>
  );
}
