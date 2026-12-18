import { useState } from "react";
import { Calendar, MapPin } from "lucide-react";

const normalizeCategory = (category) =>
  typeof category === "string" && category.trim() ? category.trim() : "None";

export default function Events({ events = [] }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const categories = ["All", "Fellowship", "Missions", "Training"];

  const visibleEvents = Array.isArray(events)
    ? events
        .map((ev) => ({
          ...ev,
          category: normalizeCategory(ev.category),
        }))
        .filter((ev) => {
          const hasScheduleOrLocation = Boolean(
            ev.date?.trim() || ev.time?.trim() || ev.location?.trim()
          );
          return ev.category !== "None" && hasScheduleOrLocation;
        })
    : [];

  const filteredEvents =
    activeCategory === "All"
      ? visibleEvents
      : visibleEvents.filter((ev) => ev.category === activeCategory);

  return (
    <section id="events" className="max-w-6xl mx-auto py-20 px-4 sm:px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Calendar
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 mt-1">
            Upcoming Events
          </h2>
        </div>

        <div className="flex flex-wrap gap-2 bg-slate-200/80 p-1.5 rounded-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                activeCategory === cat
                  ? "bg-blue-900 text-white shadow-xs"
                  : "text-slate-700 hover:text-blue-950"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full bg-white p-10 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
            No {activeCategory === "All" ? "" : `${activeCategory} `}events scheduled right now (None).
          </div>
        ) : (
          filteredEvents.map((ev, idx) => (
            <div
              key={ev.id ?? `${ev.title}-${idx}`}
              className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-900 to-amber-600" />
              <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 bg-amber-50 text-amber-800 rounded-full">
                {ev.category}
              </span>
              <h3 className="text-xl font-bold text-blue-950 mt-4">{ev.title}</h3>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                {(ev.date?.trim() || ev.time?.trim()) && (
                  <p className="flex items-center gap-2">
                    <Calendar className="text-blue-800 shrink-0" size={15} />
                    <span>
                      {[ev.date?.trim(), ev.time?.trim()].filter(Boolean).join(" • ")}
                    </span>
                  </p>
                )}
                {ev.location?.trim() && (
                  <p className="flex items-center gap-2">
                    <MapPin className="text-blue-800 shrink-0" size={15} />
                    <span>{ev.location.trim()}</span>
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
