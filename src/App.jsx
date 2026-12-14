import { useState, useEffect } from "react";
import {
  MapPin,
  Clock,
  CheckCircle2,
  ArrowRight,
  UserPlus,
  LogIn,
  Compass,
  Users,
  Sparkles,
  BookOpen,
  FileText,
  Download,
  X,
} from "lucide-react";
import Navbar from "./components/Navbar";
import CommunitiesSection from "./components/CommunitiesSection";
import Events from "./components/Events";
import AuthPages from "./components/AuthPages";
import { AboutSection, SermonsSection } from "./components/AboutAndSermons";
import { cuData } from "./data/cuData";

export default function App() {
  const [activePage, setActivePage] = useState("home"); // "home" | "login" | "register" | "profile"
  const [selectedMinistry, setSelectedMinistry] = useState("General Inquiry / Prayer");
  const [preselectedCommunity, setPreselectedCommunity] = useState({
    type: "Ministry",
    name: "",
  });
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    message: "",
  });
  const [submittedMsg, setSubmittedMsg] = useState("");
  const [constitutionOpen, setConstitutionOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("lucu_active_user") || "null");
    } catch {
      return null;
    }
  });

  const heroSlides =
    Array.isArray(cuData.slides) && cuData.slides.length > 0
      ? cuData.slides
      : [
          {
            url: "https://www.pexels.com/photo/woman-studying-bible-with-pink-note-marker-33565388/",
            fallback: "https://www.pexels.com/photo/a-woman-reading-a-book-placed-on-her-lap-10123230/",
            alt: "Believers reading and studying the Bible together",
            caption: "Believers Reading & Studying the Bible • Word Study & Fellowship",
          },
          {
            url: "https://www.pexels.com/photo/vibrant-worship-service-in-a-modern-venue-34595035/",
            fallback: "https://www.pexels.com/photo/people-at-a-concert-17120475/",
            alt: "Campus worship and prayer gathering",
            caption: "Sunday Worship & Prayer • Vision 2030, Main Campus",
          },
        ];

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentSlide = heroSlides[activeSlide] || heroSlides[0];

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogout = () => {
    localStorage.removeItem("lucu_active_user");
    setCurrentUser(null);
  };

  const handleRegisterForCommunity = (type, name) => {
    setPreselectedCommunity({ type, name });
    navigateTo("register");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedMsg(
      `Thank you, ${formData.fullName}! Your message has been received and our team will follow up.`
    );
    setFormData({ fullName: "", phone: "", email: "", message: "" });
  };

  if (activePage !== "home") {
    return (
      <AuthPages
        page={activePage}
        onNavigate={navigateTo}
        ministries={cuData.ministries}
        evangelisticTeams={cuData.evangelisticTeams}
        preselectedCommunity={preselectedCommunity}
        currentUser={currentUser}
        onAuthSuccess={(user) => setCurrentUser(user)}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div
      id="top"
      className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-amber-200 selection:text-blue-950"
    >
      <Navbar
        brandName={cuData.shortName}
        currentUser={currentUser}
        onGoHome={() => navigateTo("home")}
        onOpenLogin={() => navigateTo("login")}
        onOpenRegister={() => {
          setPreselectedCommunity({ type: "Ministry", name: "" });
          navigateTo("register");
        }}
        onOpenProfile={() => navigateTo("profile")}
        onLogout={handleLogout}
      />

      {/* Hero with Background Slideshow */}
      <section className="relative bg-blue-950 text-white overflow-hidden min-h-[560px] flex items-center">
        <div className="absolute inset-0 pointer-events-none">
          {heroSlides.map((slide, index) => {
            const isActive = index === activeSlide;
            return (
              <img
                key={`${slide.url}-${index}`}
                src={slide.url}
                alt={slide.alt}
                onError={(e) => {
                  const fallbackSrc = slide.fallback || "https://www.pexels.com/photo/woman-studying-bible-with-pink-note-marker-33565388/";
                  if (
                    e.currentTarget.dataset.fallbackApplied !== "true" &&
                    e.currentTarget.src !== fallbackSrc
                  ) {
                    e.currentTarget.dataset.fallbackApplied = "true";
                    e.currentTarget.src = fallbackSrc;
                  }
                }}
                className={`w-full h-full object-cover object-center absolute inset-0 transition-opacity duration-1000 ${
                  isActive ? "opacity-50" : "opacity-0"
                }`}
              />
            );
          })}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/80 to-blue-900/55" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 py-20 md:py-24 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-900/90 border border-amber-500/40 text-amber-300 text-xs font-bold tracking-wide uppercase mb-6">
              <span>{cuData.theme.year} Theme</span>
              <span>•</span>
              <span>{cuData.theme.verse}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08]">
              {cuData.theme.title}
            </h1>

            <p className="text-lg text-blue-100/95 mt-6 max-w-xl leading-relaxed">
              Welcome to <strong className="text-white">{cuData.cuName}</strong>—growing together in Christ, biblical truth, fellowship, and campus service.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => navigateTo("profile")}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-amber-600 text-white font-bold rounded-full hover:bg-amber-700 transition shadow-md cursor-pointer"
                >
                  Open Member Profile <ArrowRight size={18} />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setPreselectedCommunity({ type: "Ministry", name: "" });
                      navigateTo("register");
                    }}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-amber-600 text-white font-bold rounded-full hover:bg-amber-700 transition shadow-md cursor-pointer"
                  >
                    <UserPlus size={18} /> Register
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo("login")}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-blue-400/50 bg-blue-900/60 text-white font-semibold hover:bg-blue-900 transition cursor-pointer"
                  >
                    <LogIn size={18} /> Login
                  </button>
                </>
              )}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center gap-2 text-xs text-amber-200/95 font-medium bg-blue-950/75 border border-blue-800/80 px-3.5 py-2 rounded-xl">
                <BookOpen size={15} className="text-amber-400 shrink-0" />
                <span>{currentSlide.caption}</span>
              </div>

              {heroSlides.length > 1 && (
                <div className="flex items-center gap-2" aria-label="Slideshow controls">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={`dot-${idx}`}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Show slide ${idx + 1}: ${slide.caption}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        idx === activeSlide
                          ? "w-7 bg-amber-400"
                          : "w-2.5 bg-blue-400/50 hover:bg-blue-300/80"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="bg-blue-950/85 backdrop-blur-xs border border-blue-700/80 p-7 rounded-3xl shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  Main Weekly Service
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-600/20 text-amber-300 border border-amber-500/30">
                  Every Sunday
                </span>
              </div>
              <h2 className="text-2xl font-bold mt-3">Sunday Worship Service</h2>
              <p className="text-sm text-blue-100/90 mt-2 leading-relaxed">
                Join students across campus for devotion, worship, prayer, and biblical teaching.
              </p>

              <div className="mt-6 pt-5 border-t border-blue-800 space-y-3 text-sm">
                <div className="flex items-start gap-3 text-blue-100">
                  <Clock className="text-amber-400 shrink-0 mt-0.5" size={18} />
                  <div className="space-y-1">
                    <p>Morning Devotion • 6:30 AM – 7:30 AM</p>
                    <p>First Service • 7:30 AM – 10:15 AM</p>
                    <p>Second Service • 10:30 AM – 1:15 PM</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-blue-100 pt-1">
                  <MapPin className="text-amber-400 shrink-0" size={18} />
                  <span>Vision 2030, Main Campus</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="h-1 w-full bg-gradient-to-r from-blue-900 via-amber-600 to-blue-900" />

      {/* Quick-Action Pathway Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 relative z-10">
        <div className="grid md:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => scrollToSection("services")}
            className="text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-600/60 hover:shadow-md transition cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center mb-4 group-hover:bg-blue-900 group-hover:text-white transition">
              <Compass size={20} />
            </div>
            <h3 className="font-bold text-lg text-blue-950">First Time Visiting?</h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Check weekly fellowship times, Bible study venues, and how to join a group.
            </p>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("communities")}
            className="text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-600/60 hover:shadow-md transition cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4 group-hover:bg-amber-600 group-hover:text-white transition">
              <Users size={20} />
            </div>
            <h3 className="font-bold text-lg text-blue-950">Join a Community</h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Explore service ministries and regional evangelistic teams (ETs) on campus.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigateTo(currentUser ? "profile" : "register")}
            className="text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-600/60 hover:shadow-md transition cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-950 text-amber-400 flex items-center justify-center mb-4">
              <Sparkles size={20} />
            </div>
            <h3 className="font-bold text-lg text-blue-950">
              {currentUser ? `Welcome, ${currentUser.fullName.split(" ")[0]}` : "Become a Member"}
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              {currentUser
                ? "View your registered member profile, ministry/ET assignment, and details."
                : "Register your student details or log in to access your member profile."}
            </p>
          </button>
        </div>
      </section>

      <AboutSection about={cuData.about} />

      {/* Weekly Gatherings */}
      <section id="services" className="bg-white py-20 px-4 sm:px-6 border-t border-slate-200">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Fellowship Rhythm
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 mt-1">
              Weekly Gatherings
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {cuData.services.map((s) => (
              <div
                key={s.title}
                className="bg-slate-50 p-7 rounded-2xl border border-slate-200 hover:border-blue-700/40 transition"
              >
                <span className="inline-block text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                  {s.venue}
                </span>
                <h3 className="font-bold text-xl text-blue-950 mt-4">{s.title}</h3>

                {Array.isArray(s.schedule) && s.schedule.length > 0 ? (
                  <ul className="text-sm text-blue-800 font-semibold mt-2 space-y-1">
                    {s.schedule.map((slot) => (
                      <li key={slot}>{slot}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-blue-800 font-semibold mt-1">{s.time}</p>
                )}

                <p className="mt-3 text-slate-600 text-sm leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CommunitiesSection
        ministries={cuData.ministries}
        evangelisticTeams={cuData.evangelisticTeams}
        onRegisterForCommunity={handleRegisterForCommunity}
      />

      <Events events={cuData.events} />

      <SermonsSection sermons={cuData.sermons} />

      {/* Executive Leadership */}
      <section className="max-w-6xl mx-auto py-20 px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Student Leadership
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 mt-1">
            Executive Committee
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Serving the union for the {cuData.theme.year} spiritual year.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
          {cuData.leaders.map((leader) => (
            <div
              key={`${leader.role}-${leader.name}`}
              className="group bg-white rounded-3xl border border-slate-200/90 text-center shadow-xs hover:shadow-xl hover:-translate-y-1 hover:border-amber-500/50 transition-all duration-200 overflow-hidden flex flex-col"
            >
              {leader.image ? (
                <div className="w-full h-60 bg-blue-950 overflow-hidden relative">
                  <img
                    src={leader.image}
                    alt={`${leader.name} - ${leader.role}`}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      if (e.currentTarget.nextElementSibling) {
                        e.currentTarget.nextElementSibling.classList.remove("hidden");
                        e.currentTarget.nextElementSibling.classList.add("flex");
                      }
                    }}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="hidden w-full h-full bg-gradient-to-br from-blue-900 to-blue-950 text-amber-300 font-extrabold items-center justify-center text-3xl tracking-wider">
                    {leader.role.slice(0, 2).toUpperCase()}
                  </div>
                </div>
              ) : (
                <div className="w-full h-60 bg-gradient-to-br from-blue-900 to-blue-950 text-amber-300 font-extrabold flex items-center justify-center text-3xl tracking-wider">
                  {leader.role.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg leading-snug">{leader.name}</h3>
                  <p className="text-sm text-blue-800 font-semibold mt-1">{leader.role}</p>
                </div>
                {leader.year && (
                  <span className="inline-block text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200/70 px-3 py-1 rounded-full mt-3">
                    {leader.year}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Connect / Join Form */}
      <section id="connect" className="bg-slate-100 py-20 px-4 sm:px-6 border-t border-slate-200">
        <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-10 items-center bg-white p-8 md:p-12 rounded-3xl border border-slate-200 shadow-sm">
          <div className="md:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Get Involved
            </span>
            <h2 className="text-3xl font-extrabold text-blue-950">Connect With Us</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Looking for a fellowship group, want to join a ministry or ET, or have a prayer request? Reach out and our team will follow up.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="md:col-span-7 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number (WhatsApp)"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
              />
            </div>

            <input
              type="email"
              required
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
            />

            <textarea
              rows={3}
              required
              placeholder="Message or prayer request..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-blue-800"
            />

            <button
              type="submit"
              className="w-full py-3.5 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 transition cursor-pointer shadow-sm"
            >
              Submit
            </button>

            {submittedMsg && (
              <div className="flex items-start gap-2.5 text-sm font-medium text-blue-950 bg-amber-50 border border-amber-300 p-4 rounded-xl">
                <CheckCircle2 className="text-amber-700 shrink-0 mt-0.5" size={18} />
                <span>{submittedMsg}</span>
              </div>
            )}
          </form>
        </div>
      </section>

      <footer className="bg-blue-950 text-blue-100 border-t border-blue-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: CU Overview & Theme */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                {cuData.shortName} • {cuData.theme.year}
              </span>
              <h3 className="text-xl font-extrabold text-white mt-1">
                {cuData.cuName}
              </h3>
            </div>
            <p className="text-sm text-blue-200/85 leading-relaxed">
              A student fellowship dedicated to knowing Christ, growing in biblical truth, and serving across campus and beyond.
            </p>
            <div className="inline-block text-xs font-semibold text-amber-300 bg-blue-900/90 border border-blue-800 px-3 py-1.5 rounded-xl">
              Theme: {cuData.theme.title} ({cuData.theme.verse})
            </div>
          </div>

          {/* Column 2: Quick Links & Communities */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Explore &amp; Communities
            </h4>
            <ul className="space-y-2.5 text-sm text-blue-200/90">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("about")}
                  className="hover:text-amber-300 transition cursor-pointer"
                >
                  About &amp; Core Values
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("services")}
                  className="hover:text-amber-300 transition cursor-pointer"
                >
                  Weekly Gatherings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("ministries")}
                  className="hover:text-amber-300 transition cursor-pointer"
                >
                  Ministries
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("ets")}
                  className="hover:text-amber-300 transition cursor-pointer"
                >
                  Evangelistic Teams (ETs)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("sermons")}
                  className="hover:text-amber-300 transition cursor-pointer"
                >
                  Sermons &amp; Media
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: School Location & CU Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Location &amp; Contact
            </h4>
            <div className="space-y-3 text-sm text-blue-200/90">
              <div className="flex items-start gap-2.5">
                <MapPin size={16} className="text-amber-400 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Laikipia University</p>
                  <p className="text-xs text-blue-200/80 leading-relaxed">
                    {cuData.contact?.location ||
                      "Main Campus, Nyahururu–Nakuru Highway • Sunday Worship at Vision 2030"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="text-amber-400 font-bold text-xs mt-0.5">@</span>
                <div>
                  <p className="text-xs text-blue-200/75">CU Email</p>
                  <a
                    href={`mailto:${cuData.contact?.email || "lucuinfo@gmail.com"}`}
                    className="font-semibold text-amber-300 hover:underline break-all"
                  >
                    {cuData.contact?.email || "lucuinfo@gmail.com"}
                  </a>
                </div>
              </div>

              <div className="text-xs text-blue-200/75 pt-1 border-t border-blue-900">
                <p className="font-semibold text-blue-100">
                  {cuData.contact?.phone || "+254 701 820 734"}
                </p>
                <p className="mt-0.5">
                  {cuData.contact?.officeHours || "Open to students across all semesters & years"}
                </p>
              </div>
            </div>
          </div>

          {/* Column 4: Social Media & Member Actions */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Social &amp; Media
            </h4>
            <ul className="space-y-2 text-sm">
              {(
                cuData.socials || [
                  { name: "YouTube", handle: "Livestreams & Sermons", url: "https://youtube.com" },
                  { name: "Instagram", handle: "Campus Updates", url: "https://instagram.com" },
                  { name: "Facebook", handle: "Community & Events", url: "https://facebook.com" },
                  { name: "WhatsApp", handle: "Connect With Us", url: "#connect" },
                ]
              ).map((item) => (
                <li key={item.name}>
                  <a
                    href={item.url}
                    target={item.url.startsWith("http") ? "_blank" : undefined}
                    rel={item.url.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group block py-1"
                  >
                    <span className="font-semibold text-white group-hover:text-amber-300 transition">
                      {item.name}
                    </span>
                    <span className="block text-xs text-blue-200/75">{item.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="bg-blue-950/95 border-t border-blue-900 py-5 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-200/80">
            <p>
              © {new Date().getFullYear()} {cuData.cuName} ({cuData.shortName}). All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection("connect")}
                className="hover:text-amber-300 transition cursor-pointer"
              >
                Contact Team
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setConstitutionOpen(true)}
                className="inline-flex items-center gap-1.5 text-amber-300 font-semibold hover:underline transition cursor-pointer"
              >
                <FileText size={14} /> CU Constitution
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setPreselectedCommunity({ type: "Ministry", name: "" });
                  navigateTo("register");
                }}
                className="text-amber-300 font-semibold hover:underline cursor-pointer"
              >
                Join a Community
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => scrollToSection("top")}
                className="hover:text-amber-300 transition cursor-pointer"
              >
                Back to Top ↑
              </button>
            </div>
          </div>
        </div>
      </footer>

      {constitutionOpen && (
        <div
          className="fixed inset-0 z-50 bg-blue-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConstitutionOpen(false)}
        >
          <div
            className="bg-white text-slate-800 w-full max-w-2xl rounded-3xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-blue-950 text-white px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  {cuData.shortName} Governance • {cuData.constitution?.revision || "Official Document"}
                </span>
                <h3 className="text-xl font-extrabold mt-1">
                  {cuData.constitution?.title || `${cuData.cuName} Constitution`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConstitutionOpen(false)}
                aria-label="Close constitution modal"
                className="p-2 rounded-xl text-blue-200 hover:text-white hover:bg-blue-900 transition cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4">
              {cuData.constitution?.pdfUrl && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-80">
                  <iframe
                    src={`${cuData.constitution.pdfUrl}#toolbar=1`}
                    title={cuData.constitution.title || "LUCU Constitution PDF"}
                    className="w-full h-full"
                  />
                </div>
              )}

              {(cuData.constitution?.summaryArticles || []).map((article) => (
                <div
                  key={article.heading}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200"
                >
                  <h4 className="font-bold text-sm text-blue-950">{article.heading}</h4>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{article.text}</p>
                </div>
              ))}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                If the preview does not display on mobile, use Open PDF or Download PDF.
              </p>
              <div className="flex items-center gap-2.5">
                {cuData.constitution?.pdfUrl && (
                  <>
                    <a
                      href={cuData.constitution.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold transition"
                    >
                      Open PDF
                    </a>
                    <a
                      href={cuData.constitution.pdfUrl}
                      download="LUCU-Constitution.pdf"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition"
                    >
                      <Download size={14} /> Download PDF
                    </a>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setConstitutionOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}