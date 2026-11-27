import { Bi } from "../lang";
import { useState, useEffect } from "react";
import { Eyebrow, PageHero, SunArc } from "../shared";
import { useReports, type CmsReport } from "../cms";

type Doc = {
  title: string;
  date: string;
  desc: string;
  kind: string;
  status: "sample" | "upcoming" | "live";
  fileUrl?: string;
};

const FALLBACK_YEARS: Record<string, Doc[]> = {
  "FY 2026–27": [
    { title: "Annual Financial Statement", date: "To be published", desc: "Year-end summary of income and expenditure for the first registered financial year.", kind: "Annual Report", status: "upcoming" },
    { title: "Quarterly Expense Report — Q2", date: "Sample entry", desc: "Itemised record of expenses for cleanliness drives and education materials.", kind: "Expense Report", status: "sample" },
    { title: "Quarterly Expense Report — Q1", date: "Sample entry", desc: "Expenses following official registration on 13 July 2026.", kind: "Expense Report", status: "sample" },
  ],
  "FY 2025–26": [
    { title: "Founder-funded activity summary", date: "Sample entry", desc: "Summary of founder-funded spending before registration.", kind: "Summary", status: "sample" },
  ],
};

function toDocs(byYear: Record<string, CmsReport[]>): Record<string, Doc[]> {
  const out: Record<string, Doc[]> = {};
  for (const [year, list] of Object.entries(byYear)) {
    out[year] = list.map((r) => ({
      title: r.title,
      date: r.date,
      desc: r.description,
      kind: r.kind || "Report",
      status: "live" as const,
      fileUrl: r.fileUrl,
    }));
  }
  return out;
}

export default function Reports() {
  const { byYear, fromCms } = useReports();
  const YEARS = fromCms && Object.keys(byYear).length ? toDocs(byYear) : FALLBACK_YEARS;
  const years = Object.keys(YEARS);
  const [fy, setFy] = useState(years[0] || "");
  const [sel, setSel] = useState<Doc | null>(years[0] ? YEARS[years[0]][0] : null);

  useEffect(() => {
    if (!years.includes(fy) && years[0]) {
      setFy(years[0]);
      setSel(YEARS[years[0]][0]);
    }
  }, [years.join("|")]);

  if (!sel || !years.length) {
    return (
      <>
        <PageHero eyebrow="Financial Reports" title={<>Open books, <span className="text-flame">clear trust</span></>} sub="We are fully self-funded by our founders and do not ask for donations. We publish our reports because we believe every community organisation should be open about how it works." img="images/team-gloves.webp" />
        <section className="max-w-7xl mx-auto px-5 py-20 text-center">
          <p className="text-lg text-slate-600"><Bi en="Reports will appear here as soon as they are published in the CMS." hi="CMS में प्रकाशित होते ही रिपोर्ट यहाँ दिखेंगी।" /></p>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Financial Reports" title={<>Open books, <span className="text-flame">clear trust</span></>} sub="We are fully self-funded by our founders and do not ask for donations. We publish our reports because we believe every community organisation should be open about how it works." img="images/team-gloves.webp" />

      <section className="max-w-7xl mx-auto px-5 py-14">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { t: "Self-funded", d: "All activities are funded by our founders: Rahul Gite Sir (Founder) and Jayram Malakar Sir (Co-Founder).", c: "#D8501F" },
            { t: "No fundraising", d: "This website does not request or accept donations.", c: "#2B459E" },
            { t: "Published by year", d: "Reports are organised by financial year and released as they are finalised.", c: "#3A7D44" },
          ].map((x) => (
            <div key={x.t} className="rounded-[28px] bg-white ring-1 ring-orange-100 p-7">
              <div className="w-10 h-10 rounded-t-full rounded-b-xl" style={{ background: x.c }} />
              <h3 className="mt-4 text-2xl font-extrabold text-ink">{x.t}</h3>
              <p className="text-slate-600 mt-1">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 pb-20">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="font-bold text-ink mr-2">Financial year:</span>
          {years.map((y) => (
            <button key={y} onClick={() => { setFy(y); setSel(YEARS[y][0]); }} className={`px-5 py-2.5 rounded-full font-bold text-sm ${fy === y ? "bg-royal text-white" : "bg-white ring-1 ring-slate-200 text-ink"}`}>{y}</button>
          ))}
          {fromCms && <span className="ml-2 text-xs font-semibold text-leaf">● Live from CMS</span>}
        </div>

        <div className="mt-8 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <div className="relative pl-8">
              <div className="absolute left-3 top-2 bottom-2 w-[3px] rounded-full bg-saffron" />
              <div className="space-y-4">
                {(YEARS[fy] || []).map((d) => (
                  <button key={d.title} onClick={() => setSel(d)} className={`relative w-full text-left rounded-3xl p-5 transition ${sel === d ? "bg-white shadow-lg ring-2 ring-saffron" : "bg-white ring-1 ring-slate-200 hover:ring-saffron/50"}`}>
                    <span className={`absolute -left-[30px] top-6 w-5 h-5 rounded-full ring-4 ring-paper ${sel === d ? "bg-flame" : "bg-slate-300"}`} />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-flame">{d.kind}</span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        d.status === "live" ? "bg-green-50 text-leaf" :
                        d.status === "sample" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-700"
                      }`}>
                        {d.status === "live" ? "Published" : d.status === "sample" ? "Sample layout" : "Upcoming"}
                      </span>
                    </div>
                    <div className="mt-1 font-bold text-ink text-lg">{d.title}</div>
                    <div className="text-sm text-slate-500">{d.date}</div>
                    <p className="text-sm text-slate-600 mt-2">{d.desc}</p>
                    <div className="mt-3 flex gap-3 text-sm font-bold">
                      <span className="text-royal">👁 View</span>
                      {d.fileUrl ? (
                        <a href={d.fileUrl} target="_blank" rel="noreferrer" className="text-leaf" onClick={(e) => e.stopPropagation()}>⬇ Download PDF</a>
                      ) : (
                        <span className="text-slate-400">⬇ Download PDF</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="sticky top-24 rounded-[28px] bg-ink p-3 overflow-hidden">
              <SunArc className="absolute -top-6 right-0 w-80 opacity-10" />
              <div className="relative rounded-2xl bg-white p-8 min-h-[420px]">
                <Eyebrow color="#D8501F">{sel.kind}</Eyebrow>
                <h2 className="mt-3 text-3xl font-extrabold text-ink">{sel.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{sel.date} · {fy}</p>
                <p className="mt-5 text-slate-600 leading-relaxed">{sel.desc}</p>
                {sel.fileUrl ? (
                  <a href={sel.fileUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-royal px-6 py-3 font-bold text-white hover:bg-[#17477f]">
                    Open / Download PDF
                  </a>
                ) : (
                  <p className="mt-8 text-sm text-slate-500">
                    <Bi en="Our reports will be available here soon." hi="हमारी रिपोर्ट जल्द ही यहाँ उपलब्ध होंगी।" />
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
