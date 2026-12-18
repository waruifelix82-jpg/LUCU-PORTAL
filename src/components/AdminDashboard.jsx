import { useState, useMemo, useEffect } from "react";
import {
  ArrowLeft,
  Users,
  Search,
  Download,
  LogOut,
  ShieldCheck,
  Globe,
  UserCheck,
  Trash2,
  Megaphone,
  ImagePlus,
  X,
  CalendarCog,
  BarChart3,
  Plus,
  RotateCcw,
  LayoutDashboard,
} from "lucide-react";

const ANNOUNCEMENTS_KEY = "lucu_announcements";
const USAGE_KEY = "lucu_usage_stats";
const EVENT_CATEGORIES = ["Fellowship", "Missions", "Training", "None"];

const normalizeEventCategory = (category) =>
  typeof category === "string" && category.trim() ? category.trim() : "None";

export default function AdminDashboard({
  currentUser,
  onNavigate,
  onLogout,
  ministries = [],
  evangelisticTeams = [],
  events = [],
  onUpdateEvents,
}) {
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "members" | "announcements" | "events" | "analytics"
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all"); // "all" | "Ministry" | "Evangelistic Team"
  const [filterGroup, setFilterGroup] = useState("all");
  const [members, setMembers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("lucu_members") || "[]");
    } catch {
      return [];
    }
  });

  // Announcements & Poster state
  const [announcements, setAnnouncements] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ANNOUNCEMENTS_KEY) || "[]");
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("All Members");
  const [posterInputUrl, setPosterInputUrl] = useState("");
  const [posterPreview, setPosterPreview] = useState("");
  const [announcementError, setAnnouncementError] = useState("");

  // Upcoming Events add / edit state
  const [editingEventIndex, setEditingEventIndex] = useState(null);
  const [draftEvent, setDraftEvent] = useState(null);
  const [newEvent, setNewEvent] = useState({
    title: "",
    category: "Fellowship",
    date: "",
    time: "",
    location: "",
  });

  // Usage stats version trigger for reset
  const [usageVersion, setUsageVersion] = useState(0);

  const startEditingEvent = (index) => {
    const target = events[index] || {};
    setEditingEventIndex(index);
    setDraftEvent({
      ...target,
      title: target.title || "",
      category: normalizeEventCategory(target.category),
      date: target.date || "",
      time: target.time || "",
      location: target.location || "",
    });
  };

  const handleSaveEvent = (e) => {
    e.preventDefault();
    if (editingEventIndex === null || !draftEvent || !onUpdateEvents) return;

    const updated = events.map((ev, idx) =>
      idx === editingEventIndex
        ? {
            ...ev,
            ...draftEvent,
            title: draftEvent.title?.trim() || ev.title || "",
            category: normalizeEventCategory(draftEvent.category),
            date: draftEvent.date?.trim() || "",
            time: draftEvent.time?.trim() || "",
            location: draftEvent.location?.trim() || "",
          }
        : ev
    );

    onUpdateEvents(updated);
    setEditingEventIndex(null);
    setDraftEvent(null);
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEvent.title.trim() || !onUpdateEvents) return;

    const created = {
      id: Date.now(),
      title: newEvent.title.trim(),
      category: normalizeEventCategory(newEvent.category),
      date: newEvent.date.trim(),
      time: newEvent.time.trim(),
      location: newEvent.location.trim(),
    };

    onUpdateEvents([...events, created]);
    setNewEvent({
      title: "",
      category: "Fellowship",
      date: "",
      time: "",
      location: "",
    });
  };

  const handleDeleteEvent = (index) => {
    if (!onUpdateEvents) return;
    const updated = events.filter((_, idx) => idx !== index);
    onUpdateEvents(updated);
    if (editingEventIndex === index) {
      setEditingEventIndex(null);
      setDraftEvent(null);
    }
  };

  const handleResetUsageStats = () => {
    try {
      localStorage.removeItem(USAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setUsageVersion((v) => v + 1);
  };

  useEffect(() => {
    try {
      localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(announcements));
    } catch {
      setAnnouncementError(
        "Storage limit reached. Try a smaller poster image or use an image path/URL instead."
      );
    }
  }, [announcements]);

  const handlePosterFileChange = (e) => {
    const file = e.target.files?.[0];
    setAnnouncementError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAnnouncementError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }

    // Keep uploaded data URLs reasonably sized for localStorage (~1.5MB raw limit)
    if (file.size > 1.5 * 1024 * 1024) {
      setAnnouncementError(
        "Image is larger than 1.5 MB. Compress it or enter a /images/... path or URL instead."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPosterPreview(reader.result);
        setPosterInputUrl("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePosterUrlChange = (value) => {
    setAnnouncementError("");
    setPosterInputUrl(value);
    setPosterPreview(value.trim());
  };

  const clearPoster = () => {
    setPosterInputUrl("");
    setPosterPreview("");
    setAnnouncementError("");
  };

  const handleCreateAnnouncement = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setAnnouncementError("Please enter both an announcement title and message.");
      return;
    }

    const newItem = {
      id: Date.now(),
      title: title.trim(),
      body: body.trim(),
      audience,
      poster: posterPreview.trim(),
      postedAt: new Date().toLocaleDateString("en-KE", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      author: currentUser?.fullName || "Admin",
    };

    setAnnouncements((prev) => [newItem, ...prev]);
    setTitle("");
    setBody("");
    setAudience("All Members");
    clearPoster();
  };

  const handleDeleteAnnouncement = (id) => {
    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        m.fullName?.toLowerCase().includes(q) ||
        m.regNumber?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q);

      const matchesType =
        filterType === "all" || m.communityType === filterType;

      const matchesGroup =
        filterGroup === "all" || m.ministry === filterGroup;

      return matchesSearch && matchesType && matchesGroup;
    });
  }, [members, search, filterType, filterGroup]);

  const ministryCount = members.filter(
    (m) => m.communityType === "Ministry"
  ).length;
  const etCount = members.filter(
    (m) => m.communityType === "Evangelistic Team"
  ).length;

  const groupOptions = useMemo(() => {
    if (filterType === "Ministry") return ministries.map((m) => m.name);
    if (filterType === "Evangelistic Team")
      return evangelisticTeams.map((e) => e.name);
    return [
      ...ministries.map((m) => m.name),
      ...evangelisticTeams.map((e) => e.name),
    ];
  }, [filterType, ministries, evangelisticTeams]);

  const groupPopulation = useMemo(() => {
    const counts = {};
    for (const m of members) {
      const key = m.ministry?.trim() || "Unassigned";
      counts[key] = (counts[key] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  }, [members]);

  const usageStats = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(USAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }, [members.length, announcements.length, events.length, usageVersion]);

  const pageUsage = useMemo(() => {
    const pages = usageStats.pages || {};
    return Object.entries(pages)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  }, [usageStats]);

  const sectionUsage = useMemo(() => {
    const sections = usageStats.sections || {};
    return Object.entries(sections)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  }, [usageStats]);

  const handleDeleteMember = (id) => {
    const updated = members.filter((m) => m.id !== id);
    setMembers(updated);
    localStorage.setItem("lucu_members", JSON.stringify(updated));
  };

  const handleExportCSV = () => {
    if (filteredMembers.length === 0) return;
    const headers = [
      "Full Name",
      "Reg Number",
      "Email",
      "Phone",
      "Community Type",
      "Group",
      "Joined Date",
    ];
    const rows = filteredMembers.map((m) => [
      `"${m.fullName || ""}"`,
      `"${m.regNumber || ""}"`,
      `"${m.email || ""}"`,
      `"${m.phone || ""}"`,
      `"${m.communityType || ""}"`,
      `"${m.ministry || ""}"`,
      `"${m.joinedAt || ""}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lucu-members-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "members", label: "Members", icon: Users, badge: members.length },
    {
      id: "announcements",
      label: "Notices & Posters",
      icon: Megaphone,
      badge: announcements.length,
    },
    {
      id: "events",
      label: "Events",
      icon: CalendarCog,
      badge: events.length,
    },
    { id: "analytics", label: "Charts & Usage", icon: BarChart3 },
  ];

  const renderSummaryCards = () => (
    <div className="grid sm:grid-cols-3 gap-5">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-950 text-amber-400 flex items-center justify-center shrink-0">
          <Users size={22} />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Members
          </p>
          <p className="text-2xl font-extrabold text-blue-950 mt-0.5">
            {members.length}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <UserCheck size={22} />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            In Ministries
          </p>
          <p className="text-2xl font-extrabold text-blue-950 mt-0.5">
            {ministryCount}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
          <Globe size={22} />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            In Evangelistic Teams
          </p>
          <p className="text-2xl font-extrabold text-blue-950 mt-0.5">
            {etCount}
          </p>
        </div>
      </div>
    </div>
  );

  const renderMembersSection = () => (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-blue-950">
            Member Directory
          </h2>
          <p className="text-xs text-slate-500">
            Filter by community type, ministry/ET group, or export records to CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredMembers.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-950 hover:bg-blue-900 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer self-start sm:self-auto"
        >
          <Download size={14} /> Export CSV ({filteredMembers.length})
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs grid sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search name, reg number, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setFilterGroup("all");
            }}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
          >
            <option value="all">All Types</option>
            <option value="Ministry">Ministries</option>
            <option value="Evangelistic Team">Evangelistic Teams</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
          >
            <option value="all">All Groups</option>
            {groupOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Member</th>
                <th className="px-5 py-3.5">Reg. Number</th>
                <th className="px-5 py-3.5">Community</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-500 text-sm"
                  >
                    No registered members match your current filter.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-blue-950">{m.fullName}</p>
                      <p className="text-xs text-slate-500">{m.email}</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-700">
                      {m.regNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          m.communityType === "Evangelistic Team"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-900"
                        }`}
                      >
                        {m.ministry}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{m.phone}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">
                      {m.joinedAt}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(m.id)}
                        aria-label={`Remove ${m.fullName}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );

  const renderAnnouncementsSection = () => (
    <section className="space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
          Notices &amp; Flyers
        </span>
        <h2 className="text-xl font-extrabold text-blue-950 mt-0.5 flex items-center gap-2">
          <Megaphone size={20} className="text-amber-600" />
          <span>Announcements &amp; Posters</span>
        </h2>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Composer Form */}
        <form
          onSubmit={handleCreateAnnouncement}
          className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4"
        >
          <h3 className="font-bold text-base text-blue-950">
            Post New Announcement
          </h3>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Overnight Kesha & Campus Mission Briefing"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Audience
            </label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
            >
              <option value="All Members">All Members</option>
              <option value="Ministries">Ministries</option>
              <option value="Evangelistic Teams">Evangelistic Teams</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Message / Details
            </label>
            <textarea
              rows={3}
              required
              placeholder="Share venue, time, dress code, or key instructions..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
            />
          </div>

          {/* Poster Upload or Path/URL */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Poster / Flyer (Optional)
              </label>
              {posterPreview && (
                <button
                  type="button"
                  onClick={clearPoster}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  <X size={13} /> Remove Poster
                </button>
              )}
            </div>

            <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-blue-950 cursor-pointer transition">
              <ImagePlus size={16} className="text-amber-600" />
              <span>Upload Poster Image (PNG, JPG, WebP)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePosterFileChange}
                className="hidden"
              />
            </label>

            <input
              type="text"
              placeholder="Or paste image path/URL (e.g., /images/posters/kesha.jpg)"
              value={posterInputUrl}
              onChange={(e) => handlePosterUrlChange(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
            />

            {posterPreview && (
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                <img
                  src={posterPreview}
                  alt="Poster preview"
                  onError={() =>
                    setAnnouncementError(
                      "Could not load poster preview from that path or URL."
                    )
                  }
                  className="max-h-56 w-full object-contain rounded-lg mx-auto"
                />
              </div>
            )}
          </div>

          {announcementError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-xl">
              {announcementError}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-blue-950 hover:bg-blue-900 text-white text-sm font-bold rounded-xl transition cursor-pointer"
          >
            Publish Announcement
          </button>
        </form>

        {/* Published Announcements List */}
        <div className="lg:col-span-6 space-y-4">
          {announcements.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200/90 text-center text-sm text-slate-500">
              No announcements published yet. Use the form on the left to post a
              notice or event poster.
            </div>
          ) : (
            announcements.map((item) => (
              <article
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {item.audience}
                      </span>
                      <span className="text-slate-400">
                        {item.postedAt} • {item.author}
                      </span>
                    </div>
                    <h4 className="font-bold text-base text-blue-950 mt-1.5">
                      {item.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteAnnouncement(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {item.body}
                </p>

                {item.poster && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img
                      src={item.poster}
                      alt={`${item.title} poster`}
                      className="w-full max-h-72 object-contain mx-auto"
                    />
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );

  const renderEventsSection = () =>
    Array.isArray(events) &&
    onUpdateEvents && (
      <section className="space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Calendar &amp; Programs
          </span>
          <h2 className="text-xl font-extrabold text-blue-950 mt-0.5 flex items-center gap-2">
            <CalendarCog size={20} className="text-amber-600" />
            <span>Manage Upcoming Events</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Event List + Add Event Form */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-3">
              {events.length === 0 ? (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/90 text-center text-sm text-slate-500">
                  No upcoming events available. Add one below.
                </div>
              ) : (
                events.map((ev, idx) => (
                  <div
                    key={ev.id ?? `${ev.title}-${idx}`}
                    className={`bg-white p-4 rounded-2xl border transition shadow-xs flex items-start justify-between gap-3 ${
                      editingEventIndex === idx
                        ? "border-amber-500 ring-2 ring-amber-500/20"
                        : "border-slate-200/90"
                    }`}
                  >
                    <div>
                      <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {normalizeEventCategory(ev.category)}
                      </span>
                      <p className="font-bold text-blue-950 text-sm mt-1.5">
                        {ev.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {[ev.date, ev.time, ev.location]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditingEvent(idx)}
                        className="px-3 py-1.5 rounded-lg bg-blue-950 text-white text-xs font-bold hover:bg-blue-900 transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(idx)}
                        aria-label={`Delete event ${ev.title}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Event Form */}
            <form
              onSubmit={handleAddEvent}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3"
            >
              <h3 className="font-bold text-sm text-blue-950 flex items-center gap-1.5">
                <Plus size={16} className="text-amber-600" />
                <span>Add New Event</span>
              </h3>

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Event title"
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                />
                <select
                  value={newEvent.category}
                  onChange={(e) =>
                    setNewEvent({
                      ...newEvent,
                      category: normalizeEventCategory(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                >
                  {EVENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  placeholder="Date (e.g., Sat, 24 Jan)"
                  value={newEvent.date}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, date: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                />
                <input
                  type="text"
                  placeholder="Time (e.g., 2:00 PM)"
                  value={newEvent.time}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, time: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                />
                <input
                  type="text"
                  placeholder="Location (e.g., Vision 2030)"
                  value={newEvent.location}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, location: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Add Event
              </button>
            </form>
          </div>

          {editingEventIndex !== null && draftEvent && (
            <form
              onSubmit={handleSaveEvent}
              className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4"
            >
              <h3 className="font-bold text-base text-blue-950">Edit Event</h3>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    value={draftEvent.title}
                    onChange={(e) =>
                      setDraftEvent({ ...draftEvent, title: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Category
                  </label>
                  <select
                    value={normalizeEventCategory(draftEvent.category)}
                    onChange={(e) =>
                      setDraftEvent({
                        ...draftEvent,
                        category: normalizeEventCategory(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Sat, 24 Jan"
                    value={draftEvent.date}
                    onChange={(e) =>
                      setDraftEvent({ ...draftEvent, date: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Time
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 2:00 PM"
                    value={draftEvent.time}
                    onChange={(e) =>
                      setDraftEvent({ ...draftEvent, time: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Vision 2030"
                    value={draftEvent.location}
                    onChange={(e) =>
                      setDraftEvent({
                        ...draftEvent,
                        location: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-800/30 focus:border-blue-800"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-xs font-bold transition cursor-pointer"
                >
                  Save Event Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingEventIndex(null);
                    setDraftEvent(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    );

  const renderAnalyticsSection = () => (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Insights &amp; Analytics
          </span>
          <h2 className="text-xl font-extrabold text-blue-950 mt-0.5 flex items-center gap-2">
            <BarChart3 size={20} className="text-amber-600" />
            <span>Population &amp; Website Usage</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={handleResetUsageStats}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw size={14} /> Reset Usage Stats
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Member Population by Group */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-blue-950">
              Member Population by Group
            </h3>
            <span className="text-xs font-bold text-slate-500">
              Total: {members.length}
            </span>
          </div>

          {groupPopulation.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No member group data available yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {groupPopulation.map(({ label, count }) => {
                const pct = members.length
                  ? Math.round((count / members.length) * 100)
                  : 0;
                return (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{label}</span>
                      <span>
                        {count} ({pct}%)
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 100 8"
                      preserveAspectRatio="none"
                      className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden"
                      aria-label={`${label}: ${count} members`}
                    >
                      <rect
                        x="0"
                        y="0"
                        width={pct}
                        height="8"
                        rx="4"
                        className="fill-blue-900"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Website Page & Section Usage */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-blue-950">
              Website Page &amp; Section Usage
            </h3>
            <span className="text-xs font-bold text-amber-700">
              Browser Log
            </span>
          </div>

          {pageUsage.length === 0 && sectionUsage.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Navigate pages or sections on the website to record usage.
            </p>
          ) : (
            <div className="space-y-5">
              {pageUsage.length > 0 && (
                <div className="space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Pages Visited
                  </p>
                  {(() => {
                    const maxVal = Math.max(
                      ...pageUsage.map((item) => item.count),
                      1
                    );
                    return pageUsage.map(({ label, count }) => {
                      const widthPct = Math.round((count / maxVal) * 100);
                      return (
                        <div key={label} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-slate-700">
                            <span className="capitalize">{label}</span>
                            <span>{count}</span>
                          </div>
                          <svg
                            viewBox="0 0 100 8"
                            preserveAspectRatio="none"
                            className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden"
                            aria-label={`${label} page visits: ${count}`}
                          >
                            <rect
                              x="0"
                              y="0"
                              width={widthPct}
                              height="8"
                              rx="4"
                              className="fill-amber-600"
                            />
                          </svg>
                        </div>
                      );
                    });
                  })()}
                </div>
              )}

              {sectionUsage.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Section Navigation Clicks
                  </p>
                  {(() => {
                    const maxSec = Math.max(
                      ...sectionUsage.map((item) => item.count),
                      1
                    );
                    return sectionUsage.map(({ label, count }) => {
                      const widthPct = Math.round((count / maxSec) * 100);
                      return (
                        <div key={label} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-slate-700">
                            <span className="capitalize">{label}</span>
                            <span>{count}</span>
                          </div>
                          <svg
                            viewBox="0 0 100 8"
                            preserveAspectRatio="none"
                            className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden"
                            aria-label={`${label} section clicks: ${count}`}
                          >
                            <rect
                              x="0"
                              y="0"
                              width={widthPct}
                              height="8"
                              rx="4"
                              className="fill-emerald-600"
                            />
                          </svg>
                        </div>
                      );
                    });
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-slate-100/90 text-slate-800 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-blue-950 text-white px-4 sm:px-6 py-3.5 flex items-center justify-between border-b border-blue-900 shadow-xs">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-100 hover:text-amber-400 transition cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>Back to Website</span>
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 text-xs text-amber-300 font-bold bg-blue-900/80 px-3 py-1.5 rounded-full border border-blue-800">
            <ShieldCheck size={15} />
            <span>Admin: {currentUser?.fullName}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onLogout();
              onNavigate("home");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      {/* Shell: Sidebar + Main Content */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 grid lg:grid-cols-12 gap-7 items-start">
        {/* Navigation Rail */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3 lg:sticky lg:top-20">
          <div className="px-3 py-2 mb-1 hidden lg:block">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-700">
              LUCU Portal
            </span>
            <p className="text-sm font-extrabold text-blue-950">
              Control Center
            </p>
          </div>

          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? "bg-blue-950 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-blue-950"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      size={16}
                      className={isActive ? "text-amber-400" : "text-slate-400"}
                    />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                        isActive
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-8 min-w-0">
          {/* Page Header */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                LUCU Administration
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-950 mt-0.5">
                Member Management Dashboard
              </h1>
            </div>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filteredMembers.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer self-start sm:self-auto shadow-xs"
            >
              <Download size={15} /> Export CSV ({filteredMembers.length})
            </button>
          </div>

          {activeTab === "overview" && (
            <div className="space-y-8">
              {renderSummaryCards()}
              {renderAnalyticsSection()}
              {renderMembersSection()}
              {renderAnnouncementsSection()}
              {renderEventsSection()}
            </div>
          )}

          {activeTab === "members" && (
            <div className="space-y-6">
              {renderSummaryCards()}
              {renderMembersSection()}
            </div>
          )}

          {activeTab === "announcements" && renderAnnouncementsSection()}

          {activeTab === "events" && renderEventsSection()}

          {activeTab === "analytics" && (
            <div className="space-y-6">
              {renderSummaryCards()}
              {renderAnalyticsSection()}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
