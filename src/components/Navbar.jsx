import { useState, useRef, useEffect } from "react";
import { ChevronDown, UserPlus, LogIn, User, LogOut, Menu, X } from "lucide-react";

export default function Navbar({
  brandName = "LUCU",
  logo,
  currentUser,
  onGoHome,
  onOpenAdmin,
  onOpenLogin,
  onOpenRegister,
  onOpenProfile,
  onLogout,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleHomeClick = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    onGoHome?.();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToTarget = (id) => {
    setDropdownOpen(false);
    setMobileOpen(false);
    onGoHome?.();
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleRegisterClick = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    onOpenRegister?.();
  };

    return (
    <header className="sticky top-0 z-40 bg-blue-950/95 backdrop-blur-xs text-white border-b border-blue-900">
      <div className="w-full px-3 sm:px-6 h-16 flex items-center justify-between gap-4">
      
               {/* Brand */}
        <button
          type="button"
          onClick={handleHomeClick}
          className="flex items-center gap-3 text-left font-extrabold text-xl sm:text-2xl tracking-tight text-white hover:text-amber-300 transition cursor-pointer shrink-0"
        >
          {logo && (
            <img
              src={logo}
              alt={`${brandName} logo`}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-12 sm:h-14 w-auto max-w-[170px] object-contain shrink-0"
            />
          )}
          <span className="whitespace-nowrap shrink-0">{brandName}</span>
        </button>




        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={handleHomeClick}
            className="text-blue-100 hover:text-amber-300 transition cursor-pointer"
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => scrollToTarget("about")}
            className="text-blue-100 hover:text-amber-300 transition cursor-pointer"
          >
            About
          </button>

          <button
            type="button"
            onClick={() => scrollToTarget("services")}
            className="text-blue-100 hover:text-amber-300 transition cursor-pointer"
          >
            Gatherings
          </button>

          {/* One-Word Communities Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              className="inline-flex items-center gap-1 text-blue-100 hover:text-amber-300 transition cursor-pointer"
            >
              <span>Communities</span>
              <ChevronDown
                size={15}
                className={`transition-transform ${dropdownOpen ? "rotate-180 text-amber-400" : ""}`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 mt-3 w-60 rounded-2xl bg-white text-slate-800 shadow-xl border border-slate-200 py-2 z-50">
                <button
                  type="button"
                  onClick={() => scrollToTarget("ministries")}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-blue-950">Ministries</p>
                  <p className="text-xs text-slate-500">Service &amp; discipleship teams</p>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToTarget("ets")}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-blue-950">Evangelistic Teams</p>
                  <p className="text-xs text-slate-500">Regional ETs &amp; campus missions</p>
                </button>

                <div className="my-1.5 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={handleRegisterClick}
                  className="w-full text-left px-4 py-2.5 bg-amber-50/70 hover:bg-amber-100/70 transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-amber-800">Register for a Team</p>
                  <p className="text-xs text-amber-700/90">Join a Ministry or ET directly</p>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => scrollToTarget("events")}
            className="text-blue-100 hover:text-amber-300 transition cursor-pointer"
          >
            Events
          </button>

          <button
            type="button"
            onClick={() => scrollToTarget("sermons")}
            className="text-blue-100 hover:text-amber-300 transition cursor-pointer"
          >
            Sermons
          </button>

          <button
            type="button"
            onClick={() => scrollToTarget("connect")}
            className="text-blue-100 hover:text-amber-300 transition cursor-pointer"
          >
            Connect
          </button>
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {currentUser ? (
            <>
              {currentUser?.role === "admin" && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-3.5 py-1.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Admin Dashboard
                </button>
              )}
              <button
                type="button"
                onClick={onOpenProfile}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-900 hover:bg-blue-800 text-amber-300 text-xs font-bold border border-blue-700 transition cursor-pointer"
              >
                <User size={14} /> {currentUser.fullName?.split(" ")[0] || "Profile"}
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Logout"
                  className="p-2 rounded-full text-blue-200 hover:text-white hover:bg-blue-900 transition cursor-pointer"
                >
                  <LogOut size={16} />
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-blue-100 hover:text-white transition cursor-pointer"
              >
                <LogIn size={14} /> Login
              </button>
              <button
                type="button"
                onClick={onOpenRegister}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <UserPlus size={14} /> Register
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-lg text-blue-100 hover:bg-blue-900 cursor-pointer"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-blue-950 border-t border-blue-900 px-4 py-4 space-y-2 text-sm font-semibold">
          <button
            type="button"
            onClick={handleHomeClick}
            className="block w-full text-left py-2 text-blue-100 hover:text-amber-300"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollToTarget("about")}
            className="block w-full text-left py-2 text-blue-100 hover:text-amber-300"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => scrollToTarget("services")}
            className="block w-full text-left py-2 text-blue-100 hover:text-amber-300"
          >
            Gatherings
          </button>

          <div className="pt-2 pb-1 border-t border-blue-900/80">
            <p className="text-[11px] uppercase tracking-wider text-amber-400 font-bold mb-1">
              Communities
            </p>
            <button
              type="button"
              onClick={() => scrollToTarget("ministries")}
              className="block w-full text-left py-1.5 pl-2 text-blue-100 hover:text-amber-300"
            >
              Ministries
            </button>
            <button
              type="button"
              onClick={() => scrollToTarget("ets")}
              className="block w-full text-left py-1.5 pl-2 text-blue-100 hover:text-amber-300"
            >
              Evangelistic Teams
            </button>
            <button
              type="button"
              onClick={handleRegisterClick}
              className="block w-full text-left py-1.5 pl-2 text-amber-300 font-bold"
            >
              Register for a Team →
            </button>
          </div>

          <button
            type="button"
            onClick={() => scrollToTarget("events")}
            className="block w-full text-left py-2 text-blue-100 hover:text-amber-300"
          >
            Events
          </button>
          <button
            type="button"
            onClick={() => scrollToTarget("sermons")}
            className="block w-full text-left py-2 text-blue-100 hover:text-amber-300"
          >
            Sermons
          </button>
          <button
            type="button"
            onClick={() => scrollToTarget("connect")}
            className="block w-full text-left py-2 text-blue-100 hover:text-amber-300"
          >
            Connect
          </button>

          <div className="pt-3 border-t border-blue-900 flex items-center gap-3">
            {currentUser ? (
              <>
                {currentUser?.role === "admin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAdmin?.();
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-blue-900 border border-blue-700 text-amber-300 text-center font-bold text-xs"
                  >
                    Admin Dashboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenProfile?.();
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-amber-600 text-white text-center font-bold text-xs"
                >
                  My Profile
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenLogin?.();
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-blue-700 text-blue-100 text-center font-bold text-xs"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={handleRegisterClick}
                  className="flex-1 py-2.5 rounded-xl bg-amber-600 text-white text-center font-bold text-xs"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
