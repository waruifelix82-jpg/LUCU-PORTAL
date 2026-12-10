import { Clock, ArrowUpRight } from "lucide-react";

export default function Ministries({ ministries, onSelectMinistry }) {
  return (
    <section id="ministries" className="bg-slate-100 py-20 px-4 sm:px-6 border-y border-slate-200">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Serve & Belong
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 mt-1">
            Our Ministries
          </h2>
          <p className="text-slate-600 text-sm mt-3">
            Find a place to serve, grow your gifts, and build community.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {ministries.map((m, idx) => (
            <div
              key={m.name}
              className="group bg-white p-7 rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-blue-900 bg-blue-50 px-3 py-1 rounded-full">
                    0{idx + 1}
                  </span>
                  <button
                    onClick={() => onSelectMinistry(m.name)}
                    className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 group-hover:bg-blue-900 group-hover:text-white flex items-center justify-center transition cursor-pointer"
                    title={`Join ${m.name}`}
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-blue-950">{m.name}</h3>
                <p className="text-slate-600 text-sm leading-relaxed mt-2">{m.desc}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <Clock className="text-amber-600" size={14} /> {m.meeting}
                </span>
                <button
                  onClick={() => onSelectMinistry(m.name)}
                  className="text-blue-900 font-bold hover:text-amber-700 transition cursor-pointer"
                >
                  Join →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
