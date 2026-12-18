import { useState } from "react";
import { Users, Globe, Clock, MapPin, ArrowRight } from "lucide-react";

export default function CommunitiesSection({
  ministries = [],
  evangelisticTeams = [],
  onRegisterForCommunity,
}) {
  const [activeTab, setActiveTab] = useState("all"); // "all" | "ministries" | "ets"

  const showMinistries = activeTab === "all" || activeTab === "ministries";
  const showETs = activeTab === "all" || activeTab === "ets";

  return (
    <section id="communities" className="max-w-6xl mx-auto py-20 px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Serve &amp; Belong
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 mt-1">
            CU Communities
          </h2>
          <p className="text-slate-600 text-sm mt-2 max-w-xl leading-relaxed">
            Find your place in a service <strong>Ministry</strong> or a regional{" "}
            <strong>Evangelistic Team (ET)</strong>, and register directly for your preferred group.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex p-1.5 rounded-full bg-slate-200/80 border border-slate-300/70 self-start">
          {[
            { id: "all", label: "All Communities" },
            { id: "ministries", label: "Ministries" },
            { id: "ets", label: "Evangelistic Teams" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                activeTab === tab.id
                  ? "bg-blue-950 text-white shadow-xs"
                  : "text-slate-700 hover:text-blue-950"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ministries Subsection */}
      {showMinistries && (
        <div id="ministries" className="mb-14">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-lg bg-blue-950 text-amber-400 flex items-center justify-center">
              <Users size={17} />
            </div>
            <h3 className="text-xl font-extrabold text-blue-950">Service Ministries</h3>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ministries.map((m) => (
              <div
                key={m.name}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-amber-600/60 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900">
                    Ministry
                  </span>
                  <h4 className="font-bold text-lg text-blue-950 mt-3">{m.name}</h4>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{m.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <Clock size={14} className="text-amber-700 shrink-0" /> {m.meeting}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRegisterForCommunity("Ministry", m.name)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition cursor-pointer shrink-0"
                  >
                    Register <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Evangelistic Teams (ETs) Subsection */}
      {showETs && (
        <div id="ets">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center">
              <Globe size={17} />
            </div>
            <h3 className="text-xl font-extrabold text-blue-950">Evangelistic Teams (ETs)</h3>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {evangelisticTeams.map((et) => (
              <div
                key={et.name}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-800/50 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Evangelistic Team
                  </span>
                  <h4 className="font-bold text-lg text-blue-950 mt-3">{et.name}</h4>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{et.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-3">
                  <div className="space-y-1.5 text-xs font-semibold text-slate-600">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-blue-900 shrink-0" />
                      <span>{et.time || et.meeting}</span>
                    </div>
                    {et.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-amber-600 shrink-0" />
                        <span>{et.venue}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRegisterForCommunity("Evangelistic Team", et.name)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-950 text-white text-xs font-bold hover:bg-blue-900 transition cursor-pointer"
                  >
                    Register <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
