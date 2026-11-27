import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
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

/* Keep Instagram from sending people away: without allow-popups, "Watch on Instagram" links inside
   the embed do nothing, so the visitor stays on this website. Set to false to allow them again. */
const BLOCK_INSTAGRAM_REDIRECTS = true;
const EMBED_SANDBOX = BLOCK_INSTAGRAM_REDIRECTS
  ? "allow-scripts allow-same-origin allow-presentation"
  : "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox";

type CardProps = {
  reel: Reel; idx: number; active: boolean; rootRef: RefObject<HTMLDivElement | null>;
  onActivate: () => void; onDeactivate: () => void;
};

function Card({ reel, idx, active, rootRef, onActivate, onDeactivate }: CardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(idx < 4);
  const [loaded, setLoaded] = useState(false);

  // Mount the embed shortly before it scrolls into view, and drop it only when it is far away.
  // The observers use the scroller as their root (the page viewport never "sees" cards that are
  // clipped by the scroller), and the two margins are far apart so nothing mounts/unmounts in a loop.
  useEffect(() => {
    const el = ref.current, root = rootRef.current;
    if (!el || !root || typeof IntersectionObserver === "undefined") { setNear(true); return; }
    const on = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { root, rootMargin: "0px 700px 0px 700px" });
    const off = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { setNear(false); setLoaded(false); } }, { root, rootMargin: "0px 2600px 0px 2600px" });
    on.observe(el); off.observe(el);
    return () => { on.disconnect(); off.disconnect(); };
  }, [rootRef]);

  const mounted = near || active;
  return (
    <div ref={ref} data-reel-card data-active={active ? "true" : "false"} className="relative h-[560px] w-[min(326px,78vw)] shrink-0 overflow-hidden rounded-[22px] bg-white shadow-[0_14px_40px_-14px_rgba(0,0,0,.55)] ring-1 ring-black/10">
      {/* placeholder stays underneath until the reel has really loaded */}
      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white"><IgGlyph className="h-12 w-12" /></div>
      {reel.video ? (
        <video
          src={reel.video}
          className="relative h-full w-full bg-black object-cover"
          controls
          playsInline
          loop
          preload={mounted ? "metadata" : "none"}
          onPlay={onActivate}
          onPause={onDeactivate}
        />
      ) : mounted ? (
        <iframe
          src={`https://www.instagram.com/reel/${reel.code}/embed/`}
          title={`Instagram reel ${idx + 1}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          scrolling="no"
          sandbox={EMBED_SANDBOX}
          onLoad={() => setLoaded(true)}
          className={`relative h-full w-full border-0 bg-white transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      ) : null}
      {/* Cover: lets touch/drag scroll the strip. Tap = play this reel. */}
      {!reel.video && !active && (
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
  const hold = useRef(0); // timestamp until which auto-roll stays paused
  const hover = useRef(false);
  const visible = useRef(true);
  const lastOwn = useRef(0); // scrollLeft after our own last move (to tell user scrolling apart)
  const periodCache = useRef({ w: 0, p: 0 });
  const [active, setActive] = useState<number | null>(null);
  const activeRef = useRef<number | null>(null);
  activeRef.current = active;

  // Three (or more) identical copies; we always stay inside the middle copy and silently hop by one
  // copy-width when we get near either end, so the strip loops without any visible jump.
  const copies = reels.length ? Math.max(3, Math.ceil(30 / reels.length)) : 3;
  const list = useMemo(() => Array.from({ length: copies }, () => reels).flat(), [reels, copies]);

  // width of exactly one copy of the reels (measured from real card positions, so gaps/padding are exact)
  const period = useCallback(() => {
    const el = scroller.current, n = reels.length;
    if (!el || !n) return 0;
    if (periodCache.current.p && periodCache.current.w === el.clientWidth) return periodCache.current.p;
    const cards = el.querySelectorAll<HTMLElement>("[data-reel-card]");
    if (cards.length <= n) return 0;
    const p = cards[n].offsetLeft - cards[0].offsetLeft;
    periodCache.current = { w: el.clientWidth, p };
    return p;
  }, [reels.length]);

  const pause = useCallback((ms = 2600) => { hold.current = performance.now() + ms; }, []);

  // start in the middle copy so scrolling left works from the very first moment
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !enabled) return;
    const p = period();
    if (p) { el.scrollLeft = p; lastOwn.current = el.scrollLeft; }
  }, [enabled, list.length, period]);

  // auto-roll (whole pixels only, so it never trembles)
  useEffect(() => {
    const el = scroller.current;
    if (!el || !enabled) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = performance.now(), acc = 0;
    const tick = (t: number) => {
      const dt = Math.min(64, t - last); last = t;
      if (visible.current && !hover.current && activeRef.current === null && t > hold.current && !document.hidden) {
        acc += dt * 0.05; // ≈ 50 px / second
        const d = Math.floor(acc);
        if (d >= 1) { acc -= d; el.scrollLeft += d; lastOwn.current = el.scrollLeft; }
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

  // tapping anywhere outside the playing reel releases it, so the strip can roll again
  useEffect(() => {
    if (active === null) return;
    const away = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t?.closest?.("[data-reel-card][data-active='true']")) setActive(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [active]);

  const onScroll = () => {
    const el = scroller.current; if (!el) return;
    const p = period(); if (!p) return;
    // any scroll we did not cause (finger, wheel, trackpad, arrows) pauses the auto-roll
    if (Math.abs(el.scrollLeft - lastOwn.current) > 2) pause(1800);
    // seamless loop: hop one copy forward/back when near either end
    if (el.scrollLeft < p * 0.5) { el.scrollLeft += p; lastOwn.current = el.scrollLeft; }
    else if (el.scrollLeft >= p * 2.5) { el.scrollLeft -= p; lastOwn.current = el.scrollLeft; }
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
          <Card key={`${r.code}-${i}`} reel={r} idx={i} active={active === i} rootRef={scroller} onActivate={() => setActive(i)} onDeactivate={() => setActive((a) => (a === i ? null : a))} />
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
