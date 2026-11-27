import { useEffect, useState } from "react";
import { cmsEnabled, sanityFetch } from "./cms";

/* ------------------------------------------------------------------
   Instagram reels shown on Home, Gallery, Success Stories and the four
   initiative pages.

   HOW TO EDIT
   • Easiest: Sanity Studio → "Instagram Reels" (add / hide / replace — no redeploy).
   • Or here: add / remove a line in BUILT_IN_REEL_URLS and rebuild.

   Tracking parameters (?igsh=…, ?fqnt=… etc.) are stripped — only the reel
   code is needed for the embed.
------------------------------------------------------------------- */

export const BUILT_IN_REEL_URLS = [
  "https://www.instagram.com/reel/DU28BwwjWkT/",
  "https://www.instagram.com/reel/DXowQZWjRgg/",
  "https://www.instagram.com/reel/DYjPLZ5NJ1v/",
  "https://www.instagram.com/reel/DYrspzCNELp/",
  "https://www.instagram.com/reel/DZPz_LGtV-W/",
  "https://www.instagram.com/reel/DZZB33coWgt/",
  "https://www.instagram.com/reel/DZbnsxKyOFR/",
  "https://www.instagram.com/reel/DZzz4qISLrn/",
  "https://www.instagram.com/reel/DZ42-zOtQQt/",
  "https://www.instagram.com/reel/DZ-GtunNsp7/",
  "https://www.instagram.com/reel/DaITIbjtkkU/",
  "https://www.instagram.com/reel/DadFzi_NxXp/",
  "https://www.instagram.com/reel/DbFFi8vIBz2/",
  "https://www.instagram.com/reel/DbYJTA-N1W3/",
  "https://www.instagram.com/reel/DcLmaRnN8lh/",
  "https://www.instagram.com/reel/DcdqAFKymcQ/",
  "https://www.instagram.com/reel/DcbCxH-tEmr/",
  "https://www.instagram.com/reel/Ddl2IR9NVx3/",
  "https://www.instagram.com/reel/DdsfLZ5oeMd/",
  "https://www.instagram.com/reel/DeEvEOgtzN4/",
  "https://www.instagram.com/reel/DewebPLNAWo/",
  "https://www.instagram.com/reel/DTE4Wp-iAB_/",
] as const;

export type ReelPage = "home" | "gallery" | "success" | "shiksha" | "swachhata" | "paryavaran" | "swasthya";
export type Reel = { code: string; url: string; video?: string };

/* ------------------------------------------------------------------
   PLAY EVERY REEL INSIDE THE WEBSITE
   Instagram only lets some reels play inside an embed. For the others the
   embed just shows a thumbnail that opens Instagram. To make such a reel
   play on the site itself, put its video file in  public/reels/  and list it
   here (reel code → file). Files up to ~25 MB each work on Cloudflare Pages.
   You can also paste a direct video link (.mp4) in Sanity → Instagram Reels.
------------------------------------------------------------------- */
export const LOCAL_REEL_VIDEOS: Record<string, string> = {
  // "DU28BwwjWkT": "/reels/DU28BwwjWkT.mp4",
};

const VIDEO_RE = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;

/** Accepts a full Instagram URL (with or without tracking params) or a bare reel code. */
export function reelCode(input: string): string | null {
  const s = (input || "").trim();
  const m = s.match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([A-Za-z0-9_-]+)/i);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{8,14}$/.test(s) ? s : null;
}

export const toReel = (input: string): Reel | null => {
  const s = (input || "").trim();
  if (/^(https?:\/\/|\/)/i.test(s) && VIDEO_RE.test(s)) {
    let h = 0;
    for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return { code: `v${h.toString(36)}`, url: s, video: s };
  }
  const code = reelCode(s);
  return code ? { code, url: `https://www.instagram.com/reel/${code}/`, video: LOCAL_REEL_VIDEOS[code] } : null;
};

const dedupe = (list: Reel[]) => {
  const seen = new Set<string>();
  return list.filter((r) => (seen.has(r.code) ? false : (seen.add(r.code), true)));
};

export const DEFAULT_REELS: Reel[] = dedupe(BUILT_IN_REEL_URLS.map(toReel).filter((r): r is Reel => !!r));

/* Default headings for each page's video section (Sanity can override). */
export const REEL_COPY: Record<ReelPage, { eyebrow: [string, string]; title: [string, string]; sub: [string, string] }> = {
  home: { eyebrow: ["Instagram Reels", "इंस्टाग्राम रील्स"], title: ["Watch Our Work in Action", "हमारा काम, सीधे देखें"], sub: ["Real moments from Khandwa.", "खंडवा के असली पल।"] },
  gallery: { eyebrow: ["Video Gallery", "वीडियो गैलरी"], title: ["Our Work, in Motion", "हमारा काम, चलती तस्वीरों में"], sub: ["Swipe through reels from our drives, classes and awareness sessions.", "हमारे अभियानों, कक्षाओं और जागरूकता सत्रों की रील्स देखें।"] },
  success: { eyebrow: ["Stories on Video", "वीडियो में कहानियाँ"], title: ["Hear It From Our Community", "हमारे समुदाय की ज़ुबानी"], sub: ["Students, volunteers and neighbours — in their own moments.", "विद्यार्थी, स्वयंसेवक और पड़ोसी — उनके अपने पलों में।"] },
  shiksha: { eyebrow: ["Education Videos", "शिक्षा वीडियो"], title: ["Eklavya Batch in Action", "एकलव्य बैच की झलक"], sub: ["Free learning support, seen through reels.", "निःशुल्क शिक्षा सहयोग, रील्स में।"] },
  swachhata: { eyebrow: ["Cleanliness Videos", "स्वच्छता वीडियो"], title: ["Clean-ups, Caught on Camera", "सफ़ाई अभियान, कैमरे की नज़र से"], sub: ["Weekly drives at kunds and public spaces.", "कुंडों और सार्वजनिक स्थानों पर साप्ताहिक अभियान।"] },
  paryavaran: { eyebrow: ["Environment Videos", "पर्यावरण वीडियो"], title: ["Trees, Water and Green Khandwa", "वृक्ष, जल और हरा-भरा खंडवा"], sub: ["Plantation drives and water-source care.", "वृक्षारोपण अभियान और जल स्रोतों की देखभाल।"] },
  swasthya: { eyebrow: ["Mental Health Videos", "मानसिक स्वास्थ्य वीडियो"], title: ["Open Conversations, Healthy Minds", "खुली बातचीत, स्वस्थ मन"], sub: ["Awareness sessions on phone use and well-being.", "फ़ोन के उपयोग और मानसिक स्वास्थ्य पर जागरूकता सत्र।"] },
};

/* ---------------- Sanity (optional) ----------------
   Document "reelsSection" (id: reels-section):
     builtIn: "all" | "none"            – show or hide the 22 built-in reels
     hiddenBuiltIn: [reel codes]        – hide single built-in reels
     extraReels: [{url, visible}]       – new reels (added after built-in ones)
     blocks[]: { page, enabled, heading…, mode: "all"|"custom", customReels[] }
   Nothing set / offline → the built-in list shows, so the page never goes empty. */
type RawBlock = { page?: string; enabled?: boolean; heading?: string; headingHi?: string; subheading?: string; subheadingHi?: string; mode?: string; customReels?: { url?: string; visible?: boolean }[] };
type RawReels = { builtIn?: string; hiddenBuiltIn?: string[]; extraReels?: { url?: string; visible?: boolean }[]; blocks?: RawBlock[] } | null;

export type ReelBlock = { enabled: boolean; heading?: string; headingHi?: string; subheading?: string; subheadingHi?: string; reels: Reel[] };
type Config = { base: Reel[]; blocks: Record<string, RawBlock> };

const QUERY = `*[_type == "reelsSection" && _id == "reels-section"][0]{
  builtIn, hiddenBuiltIn, extraReels[]{url, visible},
  blocks[]{page, enabled, heading, headingHi, subheading, subheadingHi, mode, customReels[]{url, visible}}
}`;

const fromUrls = (xs?: { url?: string; visible?: boolean }[]) =>
  dedupe((xs ?? []).filter((x) => x.visible !== false).map((x) => toReel(x.url || "")).filter((r): r is Reel => !!r));

function build(raw: RawReels): Config {
  if (!raw) return { base: DEFAULT_REELS, blocks: {} };
  const hidden = new Set((raw.hiddenBuiltIn ?? []).map((c) => reelCode(c) || c));
  const builtIn = raw.builtIn === "none" ? [] : DEFAULT_REELS.filter((r) => !hidden.has(r.code));
  const base = dedupe([...builtIn, ...fromUrls(raw.extraReels)]);
  const blocks: Record<string, RawBlock> = {};
  (raw.blocks ?? []).forEach((b) => { if (b.page) blocks[b.page] = b; });
  return { base, blocks };
}

let cache: Config | null = null;
let inflight: Promise<Config> | null = null;
const load = () => {
  if (cache) return Promise.resolve(cache);
  if (!cmsEnabled) return Promise.resolve((cache = build(null)));
  inflight ??= sanityFetch<RawReels>(QUERY)
    .then((r) => (cache = build(r)))
    .catch(() => (cache = build(null)));
  return inflight;
};

export function useReelBlock(page: ReelPage): ReelBlock {
  const [cfg, setCfg] = useState<Config>(cache ?? build(null));
  useEffect(() => { let on = true; load().then((c) => on && setCfg(c)); return () => { on = false; }; }, []);
  const b = cfg.blocks[page];
  const custom = b?.mode === "custom" ? fromUrls(b.customReels) : null;
  return {
    enabled: b?.enabled !== false,
    heading: b?.heading, headingHi: b?.headingHi, subheading: b?.subheading, subheadingHi: b?.subheadingHi,
    reels: custom && custom.length ? custom : cfg.base,
  };
}
