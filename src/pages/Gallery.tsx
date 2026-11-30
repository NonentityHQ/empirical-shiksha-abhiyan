import { Bi, OnlyHi } from "../lang";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { PageHero } from "../shared";
import { LeafBranch } from "../decor";
import ReelsCarousel from "../ReelsCarousel";
import { CAT_LABEL, withCms, type GalleryCat, type GalleryPhoto } from "../galleryData";
import { useAlbums, youtubeEmbedUrl } from "../cms";

/** Format a Sanity date (ISO string) for display; falls back to the raw value. */
function fmtDate(d?: string): string {
  if (!d) return "";
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? d : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

type AreaKey = "shiksha" | "swachhata" | "paryavaran" | "swasthya";

/* ---- Simple flat icons for the numbered circle (match design) ---- */
function SectionIcon({ k }: { k: AreaKey }) {
  const common = { fill: "none", stroke: "white", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === "shiksha")
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden>
        <path d="M3 19 V7 c0-1 .6-1.5 1.4-1.8 L12 3 l7.6 2.2c.8.3 1.4.8 1.4 1.8 v12" {...common} />
        <path d="M3 19 L12 15.5 21 19" {...common} />
        <path d="M12 3.2 V15.5" {...common} />
      </svg>
    );
  if (k === "swachhata")
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden>
        <path d="M14 3 L9 14" {...common} />
        <path d="M6 13 L12 16 L10 21 L5 18 Z" {...common} />
        <path d="M7.5 15.5 L9.5 17.2 M8.5 17 L10.5 18.5" {...common} />
      </svg>
    );
  if (k === "paryavaran")
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden>
        <path d="M12 22v-9" {...common} />
        <path d="M12 13c-4 0-7-3-7-7 4 0 7 3 7 7z" {...common} />
        <path d="M12 13c4 0 7-3 7-7-4 0-7 3-7 7z" {...common} />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden>
      <path d="M3 12h4l2-5 3 10 2-5h5" {...common} />
      <path d="M12 21c-4-3-7-6-7-9a3.5 3.5 0 0 1 7-2 3.5 3.5 0 0 1 7 2c0 3-3 6-7 9z" {...common} />
    </svg>
  );
}

/* ---- Faint line-art decorations (left side of each band) ---- */
function SideDecor({ k, color }: { k: AreaKey; color: string }) {
  return (
    <svg viewBox="0 0 120 520" className="w-full h-full" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {k === "shiksha" && (
        <>
          {/* open book */}
          <path d="M20 70 L55 55 L90 70 L55 90 Z" />
          <path d="M55 90 V55" />
          {/* lightbulb */}
          <circle cx="55" cy="160" r="18" />
          <path d="M48 178 v12 M62 178 v12 M45 198 h20" />
          <path d="M55 142 v-8" />
          {/* school building */}
          <path d="M30 280 h50 v40 H30 z" />
          <path d="M30 280 L55 255 L80 280" />
          <path d="M48 300 v20 M62 300 v20" />
          <path d="M55 255 v-12" />
        </>
      )}
      {k === "swachhata" && (
        <>
          {/* broom */}
          <path d="M70 40 L45 130" />
          <path d="M35 125 L55 135 L48 160 L28 148 Z" />
          {/* bin */}
          <path d="M35 210 h50 l-6 70 H41 z" />
          <path d="M30 210 h60" />
          <path d="M50 225 v40 M60 225 v40" />
          {/* leaves */}
          <path d="M40 340 c-12 0-20-16-12-28 8 4 16 12 12 28z" />
          <path d="M55 360 c12 0 20-16 12-28 -8 4-16 12-12 28z" />
          <path d="M48 332 v40" />
        </>
      )}
      {k === "paryavaran" && (
        <>
          {/* tree */}
          <path d="M55 40 c-22 0-30-28-14-40 6 18 14 28 14 40 0-12 8-22 14-40 16 12 8 40-14 40z" />
          <path d="M55 40 v55" />
          <path d="M40 100 h30" />
          {/* leaf cluster */}
          <path d="M30 180 c-14 0-22-18-10-32 10 6 18 16 10 32z" />
          <path d="M50 200 c14 0 22-18 10-32 -10 6-18 16-10 32z" />
          <path d="M40 168 v40" />
          {/* sprout */}
          <path d="M55 280 v50" />
          <path d="M55 300 c-18-4-24-22-12-34" />
          <path d="M55 310 c18-4 24-22 12-34" />
        </>
      )}
      {k === "swasthya" && (
        <>
          {/* heart */}
          <path d="M55 90 C35 70 20 78 25 98 C30 118 55 135 55 135 C55 135 80 118 85 98 C90 78 75 70 55 90 Z" />
          {/* small heart */}
          <path d="M40 180 C30 170 22 174 24 184 C26 194 40 204 40 204 C40 204 54 194 56 184 C58 174 50 170 40 180 Z" />
          {/* brain / head outline */}
          <circle cx="55" cy="280" r="28" />
          <path d="M40 275 c5-12 15-16 25-10" />
          <path d="M42 290 c8 6 18 6 26-2" />
          {/* pulse */}
          <path d="M25 360 h15 l6-14 8 28 6-14 h20" />
        </>
      )}
    </svg>
  );
}

/* ---- Shared 4-frame collage layout (same arrangement in every section) ---- */
const FRAMES = [
  { rot: -4, pos: "left-[1%] top-[3%] w-[49%] z-[2]", tape: "tl" as const },
  { rot: 3, pos: "right-[1%] top-0 w-[47%] z-[3]", tape: "tr" as const },
  { rot: -2.5, pos: "left-[9%] bottom-[1%] w-[46%] z-[4]", tape: null },
  { rot: 4, pos: "right-[5%] bottom-[6%] w-[44%] z-[5]", tape: null },
];

function Tape({ pos }: { pos: "tl" | "tr" }) {
  return (
    <div
      aria-hidden
      className={`absolute -top-3 z-10 w-16 h-6 rounded-[2px] shadow-sm ${pos === "tl" ? "-left-5 -rotate-[38deg]" : "-right-5 rotate-[38deg]"}`}
      style={{
        background: "repeating-linear-gradient(90deg, rgba(216,80,31,0.9) 0 10px, rgba(216,80,31,0.9) 10px 20px)",
        opacity: 0.92,
      }}
    />
  );
}

/* ---- YouTube video embed for a gallery section (photos ke saath chalta hai) ---- */
function YouTubeEmbed({ url, title }: { url: string; title?: string }) {
  const embed = youtubeEmbedUrl(url);
  if (!embed) return null;
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-md ring-1 ring-black/5">
        <iframe
          src={embed}
          title={title || "YouTube video"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      {title && <figcaption className="mt-2 text-sm font-semibold text-slate-600">{title}</figcaption>}
    </figure>
  );
}

const SECTIONS: {
  key: AreaKey;
  num: string;
  titleHi: string;
  titleEn: string;
  tagline: string;
  hindi: string;
  color: string;
  tint: string;
  collage: string[];
}[] = [
  {
    key: "shiksha",
    num: "01",
    titleHi: "शिक्षा",
    titleEn: "Education",
    tagline: "Learning today for a brighter tomorrow.",
    hindi: "हर बच्चे तक गुणवत्तापूर्ण शिक्षा, उज्जवल समाज की नींव है।",
    color: "#2B459E",
    tint: "#FBF3E4",
    collage: [
      "images/gallery/photo-01.webp",
      "images/gallery/photo-41.webp",
      "images/gallery/photo-44.webp",
      "images/gallery/photo-05.webp",
    ],
  },
  {
    key: "swachhata",
    num: "02",
    titleHi: "स्वच्छता",
    titleEn: "Cleanliness",
    tagline: "Cleaner spaces, healthier communities.",
    hindi: "स्वच्छ वातावरण, स्वस्थ जीवन और सशक्त समाज की ओर।",
    color: "#D8501F",
    tint: "#FBE6C8",
    collage: [
      "images/gallery/photo-07.webp",
      "images/gallery/photo-13.webp",
      "images/gallery/photo-19.webp",
      "images/gallery/photo-28.webp",
    ],
  },
  {
    key: "paryavaran",
    num: "03",
    titleHi: "पर्यावरण",
    titleEn: "Environment",
    tagline: "Greener today for a healthier tomorrow.",
    hindi: "पेड़, प्रकृति और पर्यावरण — एक बेहतर कल के लिए आज ही कदम।",
    color: "#3A7D44",
    tint: "#E4EED8",
    collage: [
      "images/gallery/photo-04.webp",
      "images/gallery/photo-06.webp",
      "images/gallery/photo-45.webp",
      "images/gallery/photo-39.webp",
    ],
  },
  {
    key: "swasthya",
    num: "04",
    titleHi: "मानसिक स्वास्थ्य",
    titleEn: "Mental Health",
    tagline: "Stronger minds, brighter lives.",
    hindi: "मानसिक स्वास्थ्य के प्रति जागरूकता, खुशहाल और आत्मविश्वासी समुदाय के लिए।",
    color: "#D8501F",
    tint: "#FBE6C8",
    collage: [
      "images/init-rally-photo.webp",
      "images/gallery/photo-32.webp",
      "images/gallery/photo-22.webp",
      "images/real-group.webp",
    ],
  },
];


/* ---- Lightbox + grid shared by album pages and the "All Photos" section ---- */
function Lightbox({ photos, index, onClose, onMove }: { photos: GalleryPhoto[]; index: number; onClose: () => void; onMove: (d: number) => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onMove(1);
      else if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose, onMove]);
  const p = photos[index];
  const btn = "absolute top-1/2 -translate-y-1/2 grid h-12 w-12 place-items-center rounded-full bg-white/90 text-ink text-2xl font-bold shadow-lg hover:bg-white";
  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true" aria-label={p.caption} onClick={onClose}>
      <figure className="relative max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <img src={p.src} alt={p.caption} className="max-h-[80vh] w-auto max-w-full rounded-xl object-contain shadow-2xl" />
        <figcaption className="mt-3 text-center text-sm font-semibold text-white">
          {p.caption}
          {p.date && <span className="mt-0.5 block text-[11px] font-medium text-white/60">{fmtDate(p.date)}</span>}
          <span className="mt-0.5 block text-white/60">{index + 1} / {photos.length}</span>
        </figcaption>
      </figure>
      <button type="button" onClick={onClose} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-xl font-bold text-ink shadow-lg hover:bg-white" aria-label="Close">×</button>
      <button type="button" onClick={(e) => { e.stopPropagation(); onMove(-1); }} className={`${btn} left-3`} aria-label="Previous photo">‹</button>
      <button type="button" onClick={(e) => { e.stopPropagation(); onMove(1); }} className={`${btn} right-3`} aria-label="Next photo">›</button>
    </div>,
    document.body,
  );
}

function PhotoGrid({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length));
  return (
    <>
      <div className="columns-2 md:columns-3 lg:columns-4 gap-3 md:gap-4 [&>*]:mb-3 md:[&>*]:mb-4">
        {photos.map((p, i) => (
          <button key={p.src} type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-2xl shadow-md ring-1 ring-black/5 break-inside-avoid focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#EE9B13]">
            <img src={p.src} alt={p.caption} loading="lazy" decoding="async" className="block h-auto w-full transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-3 pt-8 text-left text-[13px] font-semibold leading-snug text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              {p.caption}
              {p.date && <span className="mt-0.5 block text-[11px] font-medium text-white/70">{fmtDate(p.date)}</span>}
            </span>
          </button>
        ))}
      </div>
      {open !== null && <Lightbox photos={photos} index={open} onClose={() => setOpen(null)} onMove={move} />}
    </>
  );
}

function AllPhotos({ GALLERY }: { GALLERY: GalleryPhoto[] }) {
  const [cat, setCat] = useState<GalleryCat | "all">("all");
  const shown = cat === "all" ? GALLERY : GALLERY.filter((p) => p.cat === cat);
  const chip = (active: boolean) => `h-10 rounded-full px-4 text-[13px] font-bold transition ${active ? "bg-ink text-white shadow" : "bg-white text-slate-700 ring-1 ring-black/10 hover:bg-slate-50"}`;
  return (
    <section id="all-photos" className="relative bg-[#FBF3E4] py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 text-center">
          <h2 className="font-display font-extrabold text-[28px] sm:text-[36px] text-ink"><Bi en="All Photos" hi="सभी तस्वीरें" /></h2>
          <p className="mt-1.5 text-[14px] text-slate-600"><Bi en={`${GALLERY.length} real moments from our drives, rallies and plantations. Tap a photo to open it.`} hi={`हमारे अभियानों, रैलियों और पौधारोपण के ${GALLERY.length} असली पल। बड़ा करने के लिए फ़ोटो पर टैप करें।`} /></p>
        </div>
        <div className="mb-7 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setCat("all")} className={chip(cat === "all")}><Bi en="All" hi="सभी" /></button>
          {(Object.keys(CAT_LABEL) as GalleryCat[]).map((k) => (
            <button key={k} type="button" onClick={() => setCat(k)} className={chip(cat === k)}><Bi en={CAT_LABEL[k].en} hi={CAT_LABEL[k].hi} /></button>
          ))}
        </div>
        <PhotoGrid key={cat} photos={shown} />
      </div>
    </section>
  );
}

function getAreaFromHash(): AreaKey | null {
  const h = window.location.hash.replace("#/", "");
  const m = h.match(/^gallery\/(shiksha|swachhata|paryavaran|swasthya)$/);
  return m ? (m[1] as AreaKey) : null;
}

export default function Gallery() {
  const [area, setArea] = useState<AreaKey | null>(getAreaFromHash);
  const cms = useAlbums();
  const { gallery: GALLERY, albums: ALBUMS, videos: VIDEOS, sectionDates: SECTION_DATES } = useMemo(() => withCms(cms), [cms]);
  const COUNT = (k: AreaKey) => ALBUMS[k].length;

  useEffect(() => {
    const on = () => setArea(getAreaFromHash());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  const openArea = (key: AreaKey) => {
    window.location.hash = `/gallery/${key}`;
    setArea(key);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const backToGallery = () => {
    window.location.hash = "/gallery";
    setArea(null);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  /* ---- Detail page ---- */
  if (area) {
    const sec = SECTIONS.find((s) => s.key === area)!;
    return (
      <>
        <PageHero
          eyebrow="Gallery"
          title={
            <span className="text-flame"><Bi en={sec.titleEn} hi={sec.titleHi} /></span>
          }
          sub={sec.tagline}
          img={sec.collage[0]}
        />
        <section className="max-w-7xl mx-auto px-5 py-10 md:py-14">
          <button onClick={backToGallery} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-ink transition mb-8">
            ← Back to Gallery
          </button>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-full grid place-items-center shadow-sm" style={{ background: sec.color }}>
              <SectionIcon k={area} />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-2xl text-ink"><Bi en={sec.titleEn} hi={sec.titleHi} /></h2>
              <p className="text-sm text-slate-500">{COUNT(area) ? `${COUNT(area)} photos from our work` : "Photos coming soon"}</p>
              {SECTION_DATES[area] && (
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[12px] font-semibold text-slate-600 ring-1 ring-black/5">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                    <rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 9h18M8 3v4M16 3v4" />
                  </svg>
                  {SECTION_DATES[area]}
                </span>
              )}
            </div>
          </div>
        {COUNT(area) ? <PhotoGrid photos={ALBUMS[area]} /> : (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-600">
            <Bi en="We are collecting photos from our awareness sessions. They will appear here soon." hi="हम जागरूकता सत्रों की तस्वीरें इकट्ठा कर रहे हैं। वे जल्द ही यहाँ दिखेंगी।" />
          </div>
        )}
        {VIDEOS[area]?.length > 0 && (
          <div className="mt-10">
            <h3 className="mb-4 font-display font-extrabold text-lg text-ink"><Bi en="Videos from this section" hi="इस section के वीडियो" /></h3>
            <div className="grid gap-5 md:grid-cols-2">
              {VIDEOS[area].map((v, i) => <YouTubeEmbed key={`${v.url}-${i}`} url={v.url} title={v.title} />)}
            </div>
          </div>
        )}
      </section>
      <ReelsCarousel page={area} />
    </>
  );
}

  /* ---- Main gallery overview ---- */
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title={<>Moments from <span className="text-flame">the ground</span></>}
        sub="Photographs and stories from our classes, cleanups, environment work and awareness sessions."
        img="images/gallery/photo-07.webp"
      />

      <div>
        {SECTIONS.map((s) => (
          <section key={s.key} className="relative overflow-hidden" style={{ background: s.tint }}>
            {/* Background: watercolour wash, soft waves and leaf sprigs */}
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 60% 50% at 88% 6%, rgba(255,255,255,0.85), transparent 70%), radial-gradient(ellipse 55% 45% at 4% 96%, ${s.color}22, transparent 70%), radial-gradient(ellipse 45% 40% at 96% 92%, ${s.color}16, transparent 70%)`,
                }}
              />
              <svg className="absolute left-0 bottom-0 w-full h-[46%]" viewBox="0 0 1200 240" preserveAspectRatio="none">
                <path d="M0 150 C180 110 320 190 520 150 S860 100 1050 150 S1150 170 1200 150 L1200 240 L0 240 Z" fill={s.color} opacity="0.07" />
                <path d="M0 185 C200 150 380 215 600 180 S980 150 1200 190 L1200 240 L0 240 Z" fill="#ffffff" opacity="0.55" />
              </svg>
              <svg className="absolute right-0 top-0 w-[38%] h-[30%]" viewBox="0 0 400 200" preserveAspectRatio="none">
                <path d="M400 0 L400 60 C330 40 270 90 200 50 S90 10 0 30 L0 0 Z" fill={s.color} opacity="0.05" />
              </svg>
              <LeafBranch className="absolute -left-8 top-[32%] w-[170px] opacity-[0.22] hidden md:block -rotate-[24deg]" />
              <LeafBranch className="absolute -left-10 bottom-[4%] w-[190px] opacity-[0.26] hidden md:block rotate-[6deg]" />
              <LeafBranch className="absolute right-[-40px] top-[14%] w-[150px] opacity-[0.18] hidden lg:block -scale-x-100 -rotate-[6deg]" />
              <LeafBranch className="absolute right-[-30px] bottom-[10%] w-[140px] opacity-[0.2] hidden lg:block -scale-x-100 rotate-[14deg]" />
            </div>

            {/* Side line-art decorations */}
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-[72px] md:w-[100px] lg:w-[120px] opacity-[0.11] hidden sm:block" aria-hidden>
              <SideDecor k={s.key} color={s.color} />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12">
              <div className="mx-auto grid max-w-[1020px] grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-10 lg:gap-16">
                {/* LEFT copy */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full grid place-items-center shadow-md"
                      style={{ background: s.color, boxShadow: `0 8px 24px ${s.color}40` }}
                    >
                      <SectionIcon k={s.key} />
                    </div>
                    <span className="text-[15px] sm:text-base font-bold tracking-[0.18em]" style={{ color: s.color }}>
                      {s.num}
                    </span>
                  </div>

                  <h2 className="font-display font-extrabold text-[32px] sm:text-[38px] md:text-[44px] leading-[1.1] text-ink">
                    <span style={{ color: s.color }}><Bi en={s.titleEn} hi={s.titleHi} /></span>
                  </h2>

                  <p className="mt-3 text-[16px] sm:text-[18px] font-semibold text-slate-700 leading-snug">
                    {s.tagline}
                  </p>
                  <OnlyHi><p className="mt-2 text-[14px] sm:text-[15px] text-slate-600 leading-relaxed max-w-sm notranslate" translate="no">
                    {s.hindi}
                  </p></OnlyHi>

                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[12px] sm:text-[13px] font-semibold text-slate-600 ring-1 ring-black/5">
                    <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    {COUNT(s.key) ? `${COUNT(s.key)} photos` : "Photos coming soon"}
                  </div>
                  {SECTION_DATES[s.key] && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[12px] sm:text-[13px] font-semibold text-slate-600 ring-1 ring-black/5">
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke={s.color} strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                        <rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 9h18M8 3v4M16 3v4" />
                      </svg>
                      {SECTION_DATES[s.key]}
                    </div>
                  )}
                  <div className="mt-6 sm:mt-8 flex items-center gap-3">
                    <button
                      onClick={() => openArea(s.key)}
                      className="inline-flex items-center gap-2 h-11 sm:h-12 px-6 sm:px-7 rounded-full text-white font-bold text-[14px] sm:text-[15px] shadow-lg hover:brightness-110 active:scale-[0.98] transition"
                      style={{ background: s.color, boxShadow: `0 10px 24px ${s.color}45` }}
                    >
                      See More
                      <span className="text-base leading-none">→</span>
                    </button>
                  </div>
                </div>

                {/* RIGHT collage: 4 framed photos */}
                <div>
                  <div className="relative w-full">
                    <div className="relative mx-auto w-full max-w-[420px] md:max-w-[480px] aspect-square md:aspect-[5/4]">
                      {/* scrapbook backdrop in the section colour */}
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-[3%] inset-y-[5%] rounded-[32px] -rotate-[1.5deg]"
                        style={{ background: `${s.color}14`, boxShadow: `inset 0 0 0 1px ${s.color}1f` }}
                      />

                      {/* sparkles */}
                      <svg className="pointer-events-none absolute -left-2 top-[2%] w-7 h-7 hidden sm:block" viewBox="0 0 24 24" aria-hidden>
                        <path d="M12 2 L13.6 10.4 L22 12 L13.6 13.6 L12 22 L10.4 13.6 L2 12 L10.4 10.4 Z" fill={s.color} opacity="0.55" />
                      </svg>
                      <svg className="pointer-events-none absolute right-[2%] bottom-[2%] w-5 h-5 hidden sm:block" viewBox="0 0 24 24" aria-hidden>
                        <path d="M12 2 L13.6 10.4 L22 12 L13.6 13.6 L12 22 L10.4 13.6 L2 12 L10.4 10.4 Z" fill={s.color} opacity="0.4" />
                      </svg>

                      {s.collage.map((src, i) => {
                        const f = FRAMES[i];
                        return (
                          <div
                            key={i}
                            className={`group absolute bg-white p-[6px] sm:p-[9px] rounded-[4px] shadow-[0_14px_30px_rgba(0,0,0,0.16)] ${f.pos}`}
                            style={{ transform: `rotate(${f.rot}deg)` }}
                          >
                            {f.tape && <Tape pos={f.tape} />}
                            <div className="relative aspect-square overflow-hidden">
                              <img
                                src={src}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover transition duration-700 group-hover:scale-110"
                                loading="lazy"
                              />
                            </div>
                          </div>
                        );
                      })}

                      {/* leaf accent */}
                      <svg
                        className="pointer-events-none absolute -right-1 top-[30%] w-8 h-10 opacity-50 hidden sm:block"
                        viewBox="0 0 32 40"
                        fill="none"
                        stroke={s.color}
                        strokeWidth="1.5"
                        aria-hidden
                      >
                        <path d="M16 38 V18" strokeLinecap="round" />
                        <path d="M16 20 C6 20 4 8 10 4 C12 12 16 16 16 20" />
                        <path d="M16 22 C26 22 28 10 22 6 C20 14 16 18 16 22" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
      <ReelsCarousel page="gallery" />
      <AllPhotos GALLERY={GALLERY} />
    </>
  );
}
