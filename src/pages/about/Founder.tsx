import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { BarChart3, BookOpen, Briefcase, Check, GraduationCap, Mountain, Monitor, Settings, Target, Trophy, Users } from "lucide-react";
import type { Page } from "../../shared";
import { Flag, Img, Words, vars } from "./bits";
import { useLang } from "../../lang";
import { SHOW_UNCONFIRMED, type FounderData, type IconName } from "./story";

const ICON: Record<IconName, typeof Settings> = { Settings, Target, BookOpen, Users, GraduationCap, Trophy, Briefcase, Mountain, Monitor, BarChart3 };
const I = ({ n, size = 22 }: { n: IconName; size?: number }) => { const C = ICON[n]; return <C size={size} strokeWidth={1.9} aria-hidden />; };
const SKILL_COLORS = ["#E0352B", "#2B7AD8", "#1CA7A0", "#7B4FD6", "#E8791A", "#2E9D4F"];
const ok = (d: { confirm?: boolean }) => !d.confirm || SHOW_UNCONFIRMED;
const d = (s: string, k?: string) => <path d={s} pathLength={1} className="draw" key={k ?? s} />;

const Building = () => (
  <svg className="fd-decor" viewBox="0 0 320 200" fill="none" aria-hidden>
    {d("M30 170H300")}{d("M60 170V70L190 40V170")}{d("M190 40L270 62V170")}{d("M60 70L190 40L270 62")}
    {d("M80 90H120M80 110H120M80 130H120M140 80H175M140 100H175M140 120H175M205 80H255M205 100H255M205 120H255")}
    {d("M20 170V150M20 130A14 18 0 1 1 20 150")}{d("M300 170V140M300 118A16 20 0 1 1 300 140")}
    <text x="88" y="64" className="fd-bld-txt">Empirical</text>
  </svg>
);


/**
 * Fit-to-screen: every size on a founder page is a multiple of --u. Start from the viewport-based
 * size, then shrink --u in small steps until the content really fits the screen. This makes the page
 * correct on any laptop (13", 14", 15", 16") and in Hindi/Marathi (longer text) without clipping.
 * (.fd-probe only switches the layout to natural height while measuring; nothing is painted in between.)
 */
function useFit(ref: RefObject<HTMLElement | null>, vw: number, vh: number) {
  const lang = useLang();
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let timer = 0;
    const run = () => {
      const main = root.querySelector<HTMLElement>(".fd-main");
      if (!main || !root.closest(".film")?.classList.contains("is-desk")) { root.style.removeProperty("--u"); return; }
      const cs = getComputedStyle(root);
      const base = Math.min((vw * window.innerWidth) / 100, (vh * window.innerHeight) / 100);
      const room = () => root.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const boxes = Array.from(root.querySelectorAll<HTMLElement>(".fd-panel, .fd-card"));
      // true only when everything REALLY fits at the current --u
      const fits = () => {
        root.classList.add("fd-probe"); // natural height of the whole content
        const natural = main.offsetHeight <= room();
        root.classList.remove("fd-probe");
        if (!natural) return false;
        // real layout: no card content spilling out of its card (offset* ignores animation transforms)
        const spill = boxes.some((b) => { const l = b.lastElementChild as HTMLElement | null; return !!l && l.offsetTop + l.offsetHeight > b.clientHeight + 2; });
        if (spill) return false;
        // real layout: nothing may end below the bottom of the screen (offsetTop chain = layout, no animation transforms)
        const top = (el: HTMLElement) => { let y = 0; let n: HTMLElement | null = el; while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null; } return y; };
        const limit = top(root) + root.clientHeight - 2;
        const items = [...boxes, main.lastElementChild as HTMLElement | null].filter(Boolean) as HTMLElement[];
        return !items.some((el) => top(el) + el.offsetHeight > limit);
      };
      // start bigger than before (text was too small on wide screens) and shrink until it fits
      let u = Math.min(base * 1.4, 26);
      for (let i = 0; i < 80 && u > 6.5; i++) {
        root.style.setProperty("--u", `${u}px`);
        if (fits()) break;
        u *= 0.975;
      }
    };
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(run, 80); };
    run();
    window.addEventListener("resize", later);
    window.addEventListener("load", later);
    document.fonts?.ready.then(later);
    const t2 = window.setTimeout(run, 400); // after gsap matchMedia has toggled .is-desk
    return () => { window.clearTimeout(timer); window.clearTimeout(t2); window.removeEventListener("resize", later); window.removeEventListener("load", later); root.style.removeProperty("--u"); };
  }, [ref, vw, vh, lang]);
}

export default function Founder({ f, go, h, children }: { f: FounderData; go: (p: Page) => void; h: string; children?: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  useFit(stage, f.side === "r" ? 0.98 : 1.04, f.side === "r" ? 1.48 : 1.6);
  return (
    <section data-scene={f.id} data-tone="paper" className={`scene pin fd-scene fd-${f.side}`} style={vars({ "--h": h })} aria-label={`${f.name} — ${f.role}`}>
      <div className="stage fd" ref={stage}>
        <p className="fd-stick"><span>{f.tag}</span></p>
        <figure className="fd-portrait" data-slide={f.side}>
          <span className="fd-halo" aria-hidden />
          <Img src={f.img} alt={f.alt} />
          <div className="fd-name"><div><b className="display">{f.name}</b><span>{f.role}</span><i /></div></div>
        </figure>

        <div className="fd-main">
          <div className="fd-head">
            <div className="fd-headtxt">
              <h2 className="fd-h display" data-words><Words text={f.head[0]} /> <span className="hl"><Words text={f.head[1]} /></span></h2>
              {f.by && <p className="fd-by hand">{f.by}</p>}
              <p className="fd-intro" data-k>{f.intro}</p>
            </div>
            <div className="fd-side">
              {f.decor === "books" ? (
                <>
                  <div className="fd-teachcard" aria-hidden>
                    <b className="hand">Teacher &amp; Mentor</b>
                  </div>
                  <div className="fd-decor fd-books" aria-hidden>{f.books?.map((b) => <span className="book hand" key={b}>{b}</span>)}</div>
                </>
              ) : <Building />}
              {f.note && <p className="fd-note" data-k><span>{f.note}</span></p>}
            </div>
          </div>

          <div className="fd-stats">
            {f.stats.filter(ok).map((s) => (
              <div className={`fd-stat t-${s.tone}`} data-k key={s.label}>
                <I n={s.icon} size={30} />
                <div><b className="display">{s.big}{s.confirm && <Flag />}</b><span>{s.label}</span></div>
              </div>
            ))}
            {f.cta && <a className="fd-cta" href="#/contact" onClick={(e) => { e.preventDefault(); go(f.cta!.page); }}><Users size={18} aria-hidden />{f.cta.label}</a>}
          </div>

          <div className="fd-panels">
            {f.panels.map((p) => (
              <div className={`fd-panel mk-${p.mark ?? "blue"}`} data-k key={p.title}>
                <h3 className="display"><I n={p.icon} />{p.title}</h3>
                {p.sub && <p>{p.sub}</p>}
                <ul className={p.two ? "two" : ""}>{p.items.map((it, n) => {
                  const [name, yrs] = it.split(" – ");
                  return yrs
                    ? <li className="fd-item fd-skill" key={it}><i style={{ background: SKILL_COLORS[n % SKILL_COLORS.length] }} aria-hidden>{name.replace("Autodesk ", "").charAt(0)}</i><span>{name}</span><em>{yrs}</em></li>
                    : <li className="fd-item" key={it}><Check size={15} strokeWidth={3} aria-hidden />{it}</li>;
                })}</ul>
              </div>
            ))}
            <div className="fd-cards">
              {f.cards.filter(ok).map((c) => (
                <div className={`fd-card t-${c.tone}`} data-k key={c.title}>
                  <h3 className="display"><I n={c.icon} />{c.title}{c.confirm && <Flag />}</h3>
                  {c.sub && <p>{c.sub}</p>}
                  {c.chips && <div className="chips">{c.chips.map((x) => <span key={x}>{x}</span>)}</div>}
                  {c.items && <ul>{c.items.map((it) => <li className="fd-item" key={it}><Check size={14} strokeWidth={3} aria-hidden />{it}</li>)}</ul>}
                </div>
              ))}
            </div>
          </div>

          {f.bottom && (
            <div className="fd-bottom" data-k>
              <div className="fd-phil"><span className="hand">{f.bottom.tag}</span><p>“{f.bottom.quote}”</p></div>
              <div className="fd-pills">{f.bottom.chips.map((c) => <span key={c.label}><I n={c.icon} size={20} />{c.label}</span>)}</div>
            </div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
