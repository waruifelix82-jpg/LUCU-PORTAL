import { BookOpen, Play, Target, Compass, ShieldCheck, Radio } from "lucide-react";

export function AboutSection({ about }) {
  const coreValuesList = Array.isArray(about?.coreValues)
    ? about.coreValues
    : typeof about?.coreValues === "string"
      ? about.coreValues.split(",").map((v) => v.trim()).filter(Boolean)
      : [];

  return (
    <section id="about" className="max-w-6xl mx-auto py-20 px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Identity &amp; Purpose
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 mt-1">
            Who We Are
          </h2>
        </div>
        <p className="text-slate-600 max-w-md text-sm leading-relaxed">
          A fellowship of Christian students united in worship, scripture, and campus witness.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Our Vision */}
        <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center mb-5">
            <Target size={22} />
          </div>
          <h3 className="text-xl font-bold text-blue-950">Our Vision</h3>
          <p className="text-slate-600 text-sm leading-relaxed mt-2.5">
            {about?.vision}
          </p>
        </div>

        {/* Our Mission */}
        <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-5">
            <Compass size={22} />
          </div>
          <h3 className="text-xl font-bold text-blue-950">Our Mission</h3>
          <p className="text-slate-600 text-sm leading-relaxed mt-2.5">
            {about?.mission}
          </p>
        </div>

        {/* Our Core Values */}
        <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="w-11 h-11 rounded-xl bg-slate-200 text-blue-950 flex items-center justify-center mb-5">
            <ShieldCheck size={22} />
          </div>
          <h3 className="text-xl font-bold text-blue-950">Our Core Values</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {coreValuesList.map((val) => (
              <li key={val} className="flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-2 shrink-0" />
                <span>{val}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function SermonsSection({ sermons }) {
  return (
    <section id="sermons" className="bg-blue-950 text-white py-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400">
              <Radio className="animate-pulse" size={14} /> Sermons &amp; Media
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-1">
              Recent Messages
            </h2>
          </div>

          <a
            href="https://www.youtube.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 bg-amber-600 text-white text-sm font-bold rounded-full hover:bg-amber-700 transition"
          >
            <Play fill="currentColor" size={16} /> Watch Live on YouTube
          </a>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {sermons.map((sermon) => (
            <div
              key={sermon.id}
              className="bg-blue-900/60 border border-blue-800 p-6 rounded-2xl flex flex-col justify-between hover:border-amber-500/60 transition"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-blue-200 mb-3">
                  <span>{sermon.date}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-800 text-amber-300 font-medium">
                    Message
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white leading-snug">{sermon.title}</h3>
                <p className="text-sm text-amber-400 font-medium mt-2">{sermon.speaker}</p>
                <p className="text-xs text-blue-200 mt-3 flex items-center gap-1.5">
                  <BookOpen size={14} /> {sermon.scripture}
                </p>
              </div>

              <a
                href={sermon.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 pt-4 border-t border-blue-800/80 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-amber-400 transition"
              >
                <Play size={15} /> Watch Message
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}