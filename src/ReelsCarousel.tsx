import { useCallback, useEffect, useRef, useState } from "react";
import { Bi } from "./lang";
import { IG_PROFILE } from "./data";
import { REEL_COPY, useReelBlock, type Reel, type ReelPage } from "./reels";

/* Rolling Instagram-reel carousel.
   • rolls by itself, loops forever
   • touch / mouse drag moves it freely; it pauses while you touch and resumes after a moment
   • a reel only loads when it is near the screen (22 embeds at once would be slow)
   • tap a card to play it in place (the roll pauses until you tap elsewhere) */

const IgGlyph = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.7-.1-4.9s0-3.6.1-4.9c.1-3.2 1.7-4.8 4.9-4.9 1.3-.1 1.7-.1 4.9-.1zM12 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-10.5a1.4 1.4 0 1 1-2.9 0 1.4 1.4 0 0 1 2.9 0z" />
  </svg>
);

function Card({ reel, idx, active, onActivate }: { reel: Reel; idx: number; active: boolean; onActivate: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(idx < 4);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "0px 700px 0px 700px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-reel-card className="relative h-[560px] w-[min(326px,78vw)] shrink-0 overflow-hidden rounded-[22px] bg-white shadow-[0_14px_40px_-14px_rgba(0,0,0,.55)] ring-1 ring-black/10">
      {near ? (
        <iframe
          src={`https://www.instagram.com/reel/${reel.code}/embed/`}
          title={`Instagram reel ${(idx % 22) + 1}`}
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          scrolling="no"
          className="h-full w-full border-0 bg-white"
        />
      ) : (
        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white"><IgGlyph className="h-12 w-12" /></div>
      )}
      {/* Cover: lets touch/drag scroll the strip. Tap = play this reel. */}
      {!active && (
        <button type="button" onClick={onActivate} aria-label="Play reel" className="absolute inset-0 z-10 cursor-grab bg-transparent active:cursor-grabbing">
          <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
            <Bi en="Tap to play" hi="चलाने के लिए टैप करें" />
          </span>
        </button>
      )}
    </div>
  );
}

export default function ReelsCarousel({ page, tone = "light", bare = false }: { page: ReelPage; tone?: "light" | "dark"; bare?: boolean }) {
  const { enabled, reels, heading, headingHi, subheading, subheadingHi } = useReelBlock(page);
  const copy = REEL_COPY[page];
  const scroller = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const hold = useRef(0); // timestamp until which auto-roll stays paused
  const hover = useRef(false);
  const visible = useRef(true);
  const [active, setActive] = useState<number | null>(null);
  const activeRef = useRef<number | null>(null);
  activeRef.current = active;
  const list = reels.length < 8 ? [...reels, ...reels, ...reels] : [...reels, ...reels]; // enough width to loop
  const half = () => (scroller.current ? scroller.current.scrollWidth / 2 : 0);

  const pause = useCallback((ms = 2600) => { hold.current = performance.now() + ms; }, []);

  // auto-roll
  useEffect(() => {
    const el = scroller.current;
    if (!el || !enabled) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(64, t - last); last = t;
      if (visible.current && !hover.current && activeRef.current === null && t > hold.current && !document.hidden) {
        pos.current += dt * 0.045; // ≈ 45 px / second
        const h = el.scrollWidth / 2;
        if (h && pos.current >= h) pos.current -= h;
        el.scrollLeft = pos.current;
      } else {
        pos.current = el.scrollLeft;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, list.length]);

  // only roll while on screen
  useEffect(() => {
    const el = scroller.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  // seamless loop when the user drags past either end
  const onScroll = () => {
    const el = scroller.current; if (!el) return;
    const h = half(); if (!h) return;
    if (el.scrollLeft >= h) { el.scrollLeft -= h; pos.current = el.scrollLeft; }
    else if (el.scrollLeft <= 0) { el.scrollLeft += h; pos.current = el.scrollLeft; }
  };

  // mouse drag (touch uses native scrolling)
  const drag = useRef<{ x: number; left: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    pause(4000);
    if (e.pointerType !== "mouse" || !scroller.current) return;
    drag.current = { x: e.clientX, left: scroller.current.scrollLeft };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !scroller.current) return;
    scroller.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
    pause(4000);
  };
  const endDrag = () => { drag.current = null; pause(2600); };

  const step = (dir: 1 | -1) => {
    const el = scroller.current; if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-reel-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 326) + 16), behavior: "smooth" });
    pause(4000);
  };

  if (!enabled || !reels.length) return null;
  const dark = tone === "dark";

  const track = (
    <div className="relative" onMouseEnter={() => { hover.current = true; }} onMouseLeave={() => { hover.current = false; }}>
      <div className={`pointer-events-none absolute inset-y-0 left-0 z-20 w-8 sm:w-14 bg-gradient-to-r ${dark ? "from-[#2B459E]" : "from-[#FFFBF1]"} to-transparent`} />
      <div className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-8 sm:w-14 bg-gradient-to-l ${dark ? "from-[#1F2A44]" : "from-[#FFFBF1]"} to-transparent`} />
      <div
        ref={scroller}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onTouchStart={() => pause(4000)}
        onTouchEnd={() => pause(2600)}
        className="reels-scroller flex select-none gap-4 overflow-x-auto overflow-y-hidden px-4 py-3"
        style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch", overscrollBehaviorX: "contain" }}
        role="region"
        aria-label="Instagram reels"
      >
        {list.map((r, i) => (
          <Card key={`${r.code}-${i}`} reel={r} idx={i} active={active === i} onActivate={() => { setActive(i); }} />
        ))}
      </div>
      <button type="button" onClick={() => step(-1)} aria-label="Previous reels" className="absolute left-2 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#1F2A44] shadow-lg transition hover:bg-white md:grid">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" onClick={() => step(1)} aria-label="Next reels" className="absolute right-2 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#1F2A44] shadow-lg transition hover:bg-white md:grid">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <style>{`.reels-scroller::-webkit-scrollbar{display:none}`}</style>
    </div>
  );

  if (bare) return <div className={`py-3 ${dark ? "bg-[#2B459E]" : ""}`}>{track}</div>;

  return (
    <section className="relative overflow-hidden bg-[#FFFBF1] py-12 md:py-16" aria-label="Video section">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-7">
        <div className="mb-6 text-center md:mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[.16em] text-white shadow-sm">
            <IgGlyph className="h-3.5 w-3.5" /><Bi en={copy.eyebrow[0]} hi={copy.eyebrow[1]} />
          </span>
          <h2 className="mt-3 font-display text-[28px] font-extrabold leading-[1.1] tracking-tight text-[#1F2A44] sm:text-[36px] md:text-[42px]">
            <Bi en={heading || copy.title[0]} hi={headingHi || copy.title[1]} />
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-[15px] leading-relaxed text-slate-600 md:text-[17px]">
            <Bi en={subheading || copy.sub[0]} hi={subheadingHi || copy.sub[1]} />
          </p>
        </div>
        {track}
        <div className="mt-5 text-center">
          <a href={IG_PROFILE} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-[#7A4A8E] px-5 text-sm font-bold text-[#7A4A8E] transition hover:bg-[#EFE3F0]">
            <IgGlyph className="h-4 w-4" /><Bi en="Follow us on Instagram" hi="इंस्टाग्राम पर हमें फ़ॉलो करें" /> <span className="opacity-70">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
