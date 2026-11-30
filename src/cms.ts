/// <reference types="vite/client" />
import { useEffect, useState, useCallback } from "react";
import type { Star, Cat, Badge } from "./stars-data";
import { MILESTONES as STATIC_MILESTONES, STARS as STATIC_STARS, hoursOf as staticHoursOf, DEFAULT_STARS_CONFIG, type StarsConfig } from "./stars-data";

/* ------------------------------------------------------------------
   Tiny read-only Sanity client (plain fetch, no extra dependency).
   - Set VITE_SANITY_PROJECT_ID (+ VITE_SANITY_DATASET) in .env to go live.
   - Without it, or if the request fails, built-in defaults stay active
     so the page never goes blank.
------------------------------------------------------------------- */
const PROJECT_ID = import.meta.env.VITE_SANITY_PROJECT_ID as string | undefined;
const DATASET = (import.meta.env.VITE_SANITY_DATASET as string | undefined) || "production";
const API_VERSION = (import.meta.env.VITE_SANITY_API_VERSION as string | undefined) || "2026-07-01";

export const cmsEnabled = !!PROJECT_ID && PROJECT_ID !== "YOUR_PROJECT_ID";

export async function sanityFetch<T>(query: string, params?: Record<string, string>, signal?: AbortSignal): Promise<T | null> {
  if (!cmsEnabled) return null;
  let url = `https://${PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}/data/query/${DATASET}?query=${encodeURIComponent(query)}`;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url += `&$${k}="${encodeURIComponent(v)}"`;
    }
  }
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Sanity ${res.status}`);
  const json = (await res.json()) as { result: T };
  return json.result ?? null;
}

/** Sanity CDN images: ask for a sensible width + modern format. */
const optimise = (url: string, w = 1400) =>
  url && url.includes("cdn.sanity.io") ? `${url}?w=${w}&auto=format&q=80` : url;

/* ---------------- Before / After section ---------------- */
export type BAPhoto = { src: string; alt: string };
export type BAItem = {
  id: string;
  kicker: string; kickerHi?: string;
  title: string; titleHi?: string;
  description?: string; descriptionHi?: string;
  date?: string;
  beforeLabel?: string; afterLabel?: string;
  start: number; // 0–100 — where the slider handle starts
  before: BAPhoto;
  after: BAPhoto;
};
export type BAData = { items: BAItem[] };

/* Shown until items are added in Sanity (Impact → "Before & After"). */
export const DEFAULT_BEFORE_AFTER: BAData = {
  items: [
    {
      id: "rameshwar-kund",
      kicker: "Every Week at", kickerHi: "हर सप्ताह",
      title: "Rameshwar Kund", titleHi: "रामेश्वर कुंड",
      description: "A community-led cleanup and awareness drive for a cleaner and healthier Khandwa.",
      descriptionHi: "एक स्वच्छ और स्वस्थ खंडवा के लिए समुदाय के नेतृत्व में सफाई और जागरूकता अभियान।",
      start: 50,
      before: { src: "images/gallery/before-after-before.webp", alt: "Volunteers beside a heap of waste, before the cleanup" },
      after: { src: "images/gallery/before-after-after.webp", alt: "The volunteer team on the cleaned ground, after the cleanup" },
    },
  ],
};

const BA_QUERY = `*[_type == "beforeAfterSection" && _id == "before-after-section"][0]{
  visible,
  items[visible != false]{
    _key, kicker, kickerHi, title, titleHi, description, descriptionHi, date,
    beforeLabel, afterLabel, startPosition,
    "before": beforeImage{"url": asset->url, alt},
    "after": afterImage{"url": asset->url, alt}
  }
}`;

type RawBA = {
  visible?: boolean;
  items?: {
    _key: string; kicker?: string; kickerHi?: string; title?: string; titleHi?: string;
    description?: string; descriptionHi?: string; date?: string;
    beforeLabel?: string; afterLabel?: string; startPosition?: number;
    before?: { url?: string; alt?: string }; after?: { url?: string; alt?: string };
  }[];
} | null;

function mapBA(raw: RawBA): BAData | null {
  if (!raw || raw.visible === false) return raw && raw.visible === false ? { items: [] } : null;
  const items: BAItem[] = (raw.items ?? [])
    .filter((i) => i.before?.url && i.after?.url)
    .map((i) => ({
      id: i._key,
      kicker: i.kicker || "",
      kickerHi: i.kickerHi || undefined,
      title: i.title || "",
      titleHi: i.titleHi || undefined,
      description: i.description || undefined,
      descriptionHi: i.descriptionHi || undefined,
      date: i.date || undefined,
      beforeLabel: i.beforeLabel || undefined,
      afterLabel: i.afterLabel || undefined,
      start: typeof i.startPosition === "number" ? Math.min(95, Math.max(5, i.startPosition)) : 50,
      before: { src: optimise(i.before!.url!), alt: i.before?.alt || "Before" },
      after: { src: optimise(i.after!.url!), alt: i.after?.alt || "After" },
    }));
  return items.length ? { items } : null;
}

export function useBeforeAfter(): BAData {
  const [data, setData] = useState<BAData>(DEFAULT_BEFORE_AFTER);
  useEffect(() => {
    if (!cmsEnabled) return;
    const ac = new AbortController();
    sanityFetch<RawBA>(BA_QUERY, undefined, ac.signal)
      .then((raw) => {
        const mapped = mapBA(raw);
        if (mapped) setData(mapped);
      })
      .catch(() => {});
    return () => ac.abort();
  }, []);
  return data;
}

/* ========================= SITE SETTINGS (navbar / footer / logo / contact / social) ========================= */

export type SocialLink = { platform: string; url: string; handle?: string };
export type MarqueeItem = { src: string; alt?: string; label?: string; link?: string };
export type SiteSettings = {
  organisationName?: string;
  logoUrl?: string;
  logoAlt?: string;
  phone?: string;
  email?: string;
  address?: string;
  footerDescription?: string;
  socialLinks: SocialLink[];
  homeMarqueeTitle?: string;
  homeMarqueeImages: MarqueeItem[];
  aboutMarqueeTitle?: string;
  aboutMarqueeImages: MarqueeItem[];
};

const DEFAULT_SITE: SiteSettings = {
  organisationName: "Empirical Shiksha Abhiyan",
  phone: "7400845669",
  email: "empiricalshikshaabhiyan@gmail.com",
  socialLinks: [
    { platform: "instagram", url: "https://www.instagram.com/empirical_institute/", handle: "@empirical_institute" },
    { platform: "youtube", url: "https://www.youtube.com/@empiricalinstituteabhiyan", handle: "YouTube" },
  ],
  homeMarqueeImages: [],
  aboutMarqueeImages: [],
};

const SITE_QUERY = `*[_type == "siteSettings" && _id == "site-settings"][0]{
  organisationName,
  "logoUrl": logo.asset->url,
  "logoAlt": logo.alt,
  phone, email, address, footerDescription,
  socialLinks[]{platform, url, handle},
  homeMarqueeTitle,
  homeMarqueeImages[]{"src": image.asset->url, "alt": image.alt, label, link},
  aboutMarqueeTitle,
  aboutMarqueeImages[]{"src": image.asset->url, "alt": image.alt, label, link}
}`;

export function useSiteSettings(): SiteSettings {
  const [data, setData] = useState<SiteSettings>(DEFAULT_SITE);
  useEffect(() => {
    if (!cmsEnabled) return;
    const ac = new AbortController();
    sanityFetch<any>(SITE_QUERY, undefined, ac.signal)
      .then((raw) => {
        if (!raw) return;
        setData({
          organisationName: raw.organisationName || DEFAULT_SITE.organisationName,
          logoUrl: raw.logoUrl ? optimise(raw.logoUrl, 400) : undefined,
          logoAlt: raw.logoAlt,
          phone: raw.phone || DEFAULT_SITE.phone,
          email: raw.email || DEFAULT_SITE.email,
          address: raw.address,
          footerDescription: raw.footerDescription,
          socialLinks: Array.isArray(raw.socialLinks) && raw.socialLinks.length ? raw.socialLinks : DEFAULT_SITE.socialLinks,
          homeMarqueeTitle: raw.homeMarqueeTitle,
          homeMarqueeImages: (raw.homeMarqueeImages || []).filter((i: any) => i?.src).map((i: any) => ({
            src: optimise(i.src, 800), alt: i.alt, label: i.label, link: i.link,
          })),
          aboutMarqueeTitle: raw.aboutMarqueeTitle,
          aboutMarqueeImages: (raw.aboutMarqueeImages || []).filter((i: any) => i?.src).map((i: any) => ({
            src: optimise(i.src, 800), alt: i.alt, label: i.label, link: i.link,
          })),
        });
      })
      .catch(() => {});
    return () => ac.abort();
  }, []);
  return data;
}

/* ========================= OUR STARS — live volunteer + hours ledger =========================
   Source of truth = volunteerHourEntry documents.
   Leaderboard / ranks / progress recalculate automatically whenever hours change in Sanity.
*/

export type Milestone = { hrs: number; name: string; short: string; icon: string; color?: string };

const VOLUNTEERS_QUERY = `*[_type == "volunteer" && active == true && showPublicly == true] | order(name asc){
  _id, name, "slug": slug.current, role, category,
  "photo": photo.asset->url,
  bio, quote, targetHours, level,
  publicImpact[]{label, value},
  badges[]{name, icon},
  joinedAt,
  pastHours[]{year, month, hours},
  "entries": *[_type == "volunteerHourEntry" && volunteer._ref == ^._id]{date, hours},
  "totalHours": coalesce(math::sum(*[_type == "volunteerHourEntry" && volunteer._ref == ^._id].hours), 0) + coalesce(math::sum(pastHours[].hours), 0),
  "recentEntries": *[_type == "volunteerHourEntry" && volunteer._ref == ^._id] | order(date desc)[0...8]{
    date, activityTitle, hours
  }
}`;

const MILESTONES_QUERY = `*[_type == "milestoneSettings" && _id == "milestone-settings"][0]{
  milestones[]{hours, name, shortName, description, icon, "badgeUrl": badgeImage.asset->url}
}`;

const STARS_SETTINGS_QUERY = `*[_type == "starsSettings" && _id == "stars-settings"][0]{ showLeaderboard, e1MinHours, newMemberMonths, showE2, showE3, foundersOnly }`;

const CAT_COLORS: Record<string, { color: string; tint: string }> = {
  Environment: { color: "#3A7D44", tint: "#E4EED8" },
  Education: { color: "#2B459E", tint: "#E6EAF7" },
  Community: { color: "#D8501F", tint: "#FBE6C8" },
  "Mental Health": { color: "#7A4A8E", tint: "#F0E6F5" },
};

function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "?";
}

function mapVolunteer(raw: any): Star {
  const cat = (raw.category || "Community") as Cat;
  const palette = CAT_COLORS[cat] || CAT_COLORS.Community;
  const total = typeof raw.totalHours === "number" ? raw.totalHours : 0;
  const target = typeof raw.targetHours === "number" && raw.targetHours > 0 ? raw.targetHours : 144;
  // Real month-by-month hours: "hours done before the website" rows + every hour entry, grouped by month.
  const buckets = new Map<number, number>(); // key = year * 12 + (month - 1)
  const addHours = (y: number, m: number, h: number) => {
    if (!y || !m || !Number.isFinite(h)) return;
    const k = y * 12 + (m - 1);
    buckets.set(k, (buckets.get(k) || 0) + h);
  };
  (raw.pastHours || []).forEach((p: any) => addHours(Number(p?.year), Number(p?.month), Number(p?.hours)));
  (raw.entries || []).forEach((e: any) => {
    const m = /^(\d{4})-(\d{2})/.exec(e?.date || "");
    if (m) addHours(Number(m[1]), Number(m[2]), Number(e.hours));
  });
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const nowKey = now.getFullYear() * 12 + now.getMonth();
  // last 11 months, ending with the current month
  const monthKeys = Array.from({ length: 11 }, (_, i) => nowKey - 10 + i);
  const monthly = monthKeys.map((k) => Math.max(0, Math.round((buckets.get(k) || 0) * 10) / 10));
  const monthLabels = monthKeys.map((k) => MON[((k % 12) + 12) % 12]);
  // streaks = consecutive months with hours
  const active = [...buckets.entries()].filter(([, v]) => v > 0).map(([k]) => k).sort((a, b) => a - b);
  let longest = 0, run = 0, prev = -999;
  for (const k of active) { run = k === prev + 1 ? run + 1 : 1; prev = k; if (run > longest) longest = run; }
  const hasMonth = (k: number) => (buckets.get(k) || 0) > 0;
  let cursor = hasMonth(nowKey) ? nowKey : nowKey - 1; // this month may simply not have started yet
  let streak = 0;
  while (hasMonth(cursor)) { streak++; cursor--; }

  return {
    slug: raw.slug || raw._id,
    name: raw.name || "Volunteer",
    initials: initialsOf(raw.name || ""),
    role: raw.role || "Volunteer",
    roleIcon: cat === "Education" ? "cap" : cat === "Environment" ? "leaf" : cat === "Mental Health" ? "heart" : "broom",
    cat,
    photo: raw.photo ? optimise(raw.photo, 400) : undefined,
    color: palette.color,
    tint: palette.tint,
    target,
    monthly,
    monthLabels,
    since: raw.joinedAt ? new Date(raw.joinedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "",
    years: "",
    streak,
    longest,
    quote: raw.quote || "",
    be: raw.bio || "",
    achievements: (raw.badges || []).map((b: any) => ({ name: b.name || "", icon: b.icon || "star" })),
    badges: (raw.badges || []).map((b: any) => ({ name: b.name || "", icon: b.icon || "star", color: palette.color })) as Badge[],
    impact: (raw.publicImpact || []).map((p: any) => ({
      icon: "star",
      value: String(p.value || ""),
      label: p.label || "",
    })),
    recent: (raw.recentEntries || []).map((e: any) => ({
      title: e.activityTitle || "Activity",
      icon: "leaf",
      hrs: e.hours || 0,
      date: e.date ? new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "",
    })),
    levelOverride: raw.level === "E1" || raw.level === "E2" || raw.level === "E3" ? raw.level : undefined,
    joinedISO: raw.joinedAt || undefined,
    // attach live total so hoursOf can prefer it
    _liveHours: total,
  } as Star & { _liveHours?: number };
}

export function liveHoursOf(s: Star): number {
  const anyS = s as Star & { _liveHours?: number };
  if (typeof anyS._liveHours === "number") return anyS._liveHours;
  return staticHoursOf(s);
}

export function useStars(): { stars: Star[]; milestones: Milestone[]; loading: boolean; fromCms: boolean; config: StarsConfig } {
  const [stars, setStars] = useState<Star[]>(STATIC_STARS);
  const [milestones, setMilestones] = useState<Milestone[]>(
    STATIC_MILESTONES.map((m) => ({ hrs: m.hrs, name: m.name, short: m.short, icon: m.icon, color: m.color }))
  );
  const [loading, setLoading] = useState(cmsEnabled);
  const [fromCms, setFromCms] = useState(false);
  const [config, setConfig] = useState<StarsConfig>(DEFAULT_STARS_CONFIG);

  const load = useCallback(() => {
    if (!cmsEnabled) return;
    const ac = new AbortController();
    Promise.all([
      sanityFetch<any[]>(VOLUNTEERS_QUERY, undefined, ac.signal),
      sanityFetch<any>(MILESTONES_QUERY, undefined, ac.signal),
      sanityFetch<any>(STARS_SETTINGS_QUERY, undefined, ac.signal),
    ])
      .then(([vols, ms, cfg]) => {
        setConfig({
          showLeaderboard: cfg?.showLeaderboard === true,
          e1MinHours: typeof cfg?.e1MinHours === "number" && cfg.e1MinHours >= 0 ? cfg.e1MinHours : DEFAULT_STARS_CONFIG.e1MinHours,
          newMemberMonths: typeof cfg?.newMemberMonths === "number" && cfg.newMemberMonths >= 0 ? cfg.newMemberMonths : DEFAULT_STARS_CONFIG.newMemberMonths,
          showE2: cfg?.showE2 === true,
          showE3: cfg?.showE3 === true,
          foundersOnly: cfg?.foundersOnly !== false,
        });
        if (Array.isArray(vols) && vols.length > 0) {
          setStars(vols.map(mapVolunteer));
          setFromCms(true);
        }
        if (ms?.milestones?.length) {
          setMilestones(
            ms.milestones.map((m: any) => ({
              hrs: m.hours || 0,
              name: m.name || "",
              short: m.shortName || m.name || "",
              icon: m.icon || "star",
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ac.abort();
  }, []);

  useEffect(() => {
    let cancelCurrent: (() => void) | undefined;
    const refresh = () => {
      cancelCurrent?.();
      cancelCurrent = load();
    };
    refresh();
    // Refresh the ledger occasionally, but always abort the previous request first.
    if (!cmsEnabled) return () => cancelCurrent?.();
    const id = window.setInterval(refresh, 90_000);
    return () => {
      clearInterval(id);
      cancelCurrent?.();
    };
  }, [load]);

  return { stars, milestones, loading, fromCms, config };
}

/* ========================= REPORTS ========================= */

export type CmsReport = {
  id: string;
  title: string;
  financialYear: string;
  date: string;
  description: string;
  kind: string;
  fileUrl?: string;
  coverUrl?: string;
  published: boolean;
};

const REPORTS_QUERY = `*[_type == "report" && published == true] | order(reportDate desc){
  _id, title, financialYear, reportDate, description,
  "fileUrl": documentFile.asset->url,
  "coverUrl": coverImage.asset->url,
  published
}`;

export function useReports(): { reports: CmsReport[]; byYear: Record<string, CmsReport[]>; loading: boolean; fromCms: boolean } {
  const [reports, setReports] = useState<CmsReport[]>([]);
  const [loading, setLoading] = useState(cmsEnabled);
  const [fromCms, setFromCms] = useState(false);

  useEffect(() => {
    if (!cmsEnabled) {
      setLoading(false);
      return;
    }
    const ac = new AbortController();
    sanityFetch<any[]>(REPORTS_QUERY, undefined, ac.signal)
      .then((raw) => {
        if (!Array.isArray(raw) || !raw.length) return;
        const mapped: CmsReport[] = raw.map((r) => ({
          id: r._id,
          title: r.title || "Report",
          financialYear: r.financialYear || "Other",
          date: r.reportDate
            ? new Date(r.reportDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
            : "—",
          description: r.description || "",
          kind: "Report",
          fileUrl: r.fileUrl || undefined,
          coverUrl: r.coverUrl ? optimise(r.coverUrl, 600) : undefined,
          published: !!r.published,
        }));
        setReports(mapped);
        setFromCms(true);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ac.abort();
  }, []);

  const byYear: Record<string, CmsReport[]> = {};
  for (const r of reports) {
    (byYear[r.financialYear] ||= []).push(r);
  }

  return { reports, byYear, loading, fromCms };
}

/* ========================= GALLERY ========================= */

export type GalleryItem = {
  id: string;
  src: string;
  alt?: string;
  caption?: string;
  category?: string;
};

const GALLERY_QUERY = `*[_type == "pageContent" && pageKey == "gallery" && published == true][0]{
  sections[sectionType == "gallery" && visible != false]{
    _key, heading,
    "images": images[]{"url": asset->url, alt, caption}
  }
}`;

export function useGalleryImages(): { items: GalleryItem[]; loading: boolean; fromCms: boolean } {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(cmsEnabled);
  const [fromCms, setFromCms] = useState(false);

  useEffect(() => {
    if (!cmsEnabled) {
      setLoading(false);
      return;
    }
    const ac = new AbortController();
    sanityFetch<any>(GALLERY_QUERY, undefined, ac.signal)
      .then((raw) => {
        if (!raw?.sections?.length) return;
        const list: GalleryItem[] = [];
        for (const sec of raw.sections) {
          for (const img of sec.images || []) {
            if (!img?.url) continue;
            list.push({
              id: `${sec._key}-${list.length}`,
              src: optimise(img.url, 1200),
              alt: img.alt,
              caption: img.caption || sec.heading,
              category: sec.heading,
            });
          }
        }
        if (list.length) {
          setItems(list);
          setFromCms(true);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ac.abort();
  }, []);

  return { items, loading, fromCms };
}

/* ========================= INITIATIVES ========================= */

export type CmsInitiative = {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  heroUrl?: string;
  gallery: { src: string; alt?: string }[];
  active: boolean;
};

const INITIATIVES_QUERY = `*[_type == "initiative" && active == true] | order(title asc){
  _id, title, "slug": slug.current, shortDescription,
  "heroUrl": heroImage.asset->url,
  "gallery": gallery[]{"src": asset->url, alt},
  active
}`;

export function useInitiatives(): { initiatives: CmsInitiative[]; loading: boolean; fromCms: boolean } {
  const [initiatives, setInitiatives] = useState<CmsInitiative[]>([]);
  const [loading, setLoading] = useState(cmsEnabled);
  const [fromCms, setFromCms] = useState(false);

  useEffect(() => {
    if (!cmsEnabled) {
      setLoading(false);
      return;
    }
    const ac = new AbortController();
    sanityFetch<any[]>(INITIATIVES_QUERY, undefined, ac.signal)
      .then((raw) => {
        if (!Array.isArray(raw) || !raw.length) return;
        setInitiatives(
          raw.map((r) => ({
            id: r._id,
            title: r.title || "",
            slug: r.slug || r._id,
            shortDescription: r.shortDescription,
            heroUrl: r.heroUrl ? optimise(r.heroUrl, 1200) : undefined,
            gallery: (r.gallery || []).filter((g: any) => g?.src).map((g: any) => ({
              src: optimise(g.src, 1000),
              alt: g.alt,
            })),
            active: !!r.active,
          }))
        );
        setFromCms(true);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ac.abort();
  }, []);

  return { initiatives, loading, fromCms };
}


/* ========================= PHOTO ALBUMS =========================
   One Sanity "album" per area (Education, Cleanliness, Environment, Mental Health,
   Rallies). Photos dropped into an album show up automatically on the Gallery page
   (under that category) AND on that initiative's own page. Built-in photos are never
   removed - CMS photos are only ADDED on top. Each album can also carry a section
   time-frame and YouTube videos that embed next to the photos. */
export type AlbumArea = "shiksha" | "swachhata" | "paryavaran" | "swasthya" | "rally";
export type AlbumPhoto = { src: string; caption: string; date?: string };
export type AlbumVideo = { url: string; title?: string };
export type AlbumSection = { photos: AlbumPhoto[]; videos: AlbumVideo[]; sectionDate?: string };
export type CmsAlbums = Record<AlbumArea, AlbumSection>;
const EMPTY_ALBUMS = (): CmsAlbums => ({
  shiksha: { photos: [], videos: [] },
  swachhata: { photos: [], videos: [] },
  paryavaran: { photos: [], videos: [] },
  swasthya: { photos: [], videos: [] },
  rally: { photos: [], videos: [] },
});
const ALBUMS_QUERY = `*[_type == "galleryAlbum"]{ "area": select(defined(area) => area, string::split(_id, "album-")[1]), sectionDate, "videos": videos[]{url, title}, "photos": photos[]{"url": asset->url, alt, caption, date} }`;
let albumsPromise: Promise<CmsAlbums> | null = null;
function loadAlbums(): Promise<CmsAlbums> {
  if (!albumsPromise) {
    albumsPromise = sanityFetch<any[]>(ALBUMS_QUERY)
      .then((rows) => {
        const out = EMPTY_ALBUMS();
        for (const row of rows || []) {
          const key = row?.area as AlbumArea;
          if (!(key in out)) continue;
          if (row.sectionDate) out[key].sectionDate = row.sectionDate;
          for (const ph of row.photos || []) {
            if (!ph?.url) continue;
            out[key].photos.push({ src: optimise(ph.url, 1400), caption: ph.caption || ph.alt || "", date: ph.date || undefined });
          }
          for (const v of row.videos || []) {
            if (!v?.url) continue;
            out[key].videos.push({ url: v.url, title: v.title || undefined });
          }
        }
        return out;
      })
      .catch(() => { albumsPromise = null; return EMPTY_ALBUMS(); })
      .then((v) => v ?? EMPTY_ALBUMS());
  }
  return albumsPromise;
}
export function useAlbums(): CmsAlbums {
  const [albums, setAlbums] = useState<CmsAlbums>(EMPTY_ALBUMS);
  useEffect(() => {
    if (!cmsEnabled) return;
    let live = true;
    loadAlbums().then((a) => { if (live) setAlbums(a); });
    return () => { live = false; };
  }, []);
  return albums;
}

/** Turn any YouTube link (watch, youtu.be, embed, shorts, live) into an embeddable iframe URL. */
export function youtubeEmbedUrl(input?: string | null): string | null {
  const s = (input || "").trim();
  if (!s) return null;
  const m = s.match(/(?:youtube\.com\/(?:watch\?[^ ]*[?&]v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  const v = /[?&]v=([A-Za-z0-9_-]{6,})/.exec(s);
  return v ? `https://www.youtube.com/embed/${v[1]}` : null;
}

/* ========================= HOME COLLAGE =========================
   Home page collage photos, grouped by the fixed frame "slot" they appear in.
   Empty group / offline → the built-in website photos keep showing (no UI change). */
export type CollageGroup = { slot: string; title?: string; src: string[] };
const HOME_COLLAGE_QUERY = `*[_type == "homeCollage" && _id == "home-collage"][0]{ visible, groups[visible != false]{ slot, title, "src": photos[].asset->url } }`;
export function useHomeCollage(): Record<string, string[]> {
  const [map, setMap] = useState<Record<string, string[]>>({});
  useEffect(() => {
    if (!cmsEnabled) return;
    const ac = new AbortController();
    sanityFetch<any>(HOME_COLLAGE_QUERY, undefined, ac.signal)
      .then((raw) => {
        if (!raw?.groups?.length) return;
        const out: Record<string, string[]> = {};
        for (const g of raw.groups) {
          const photos = (g.src || []).filter(Boolean).map((u: string) => optimise(u, 1000));
          if (!photos.length) continue;
          out[g.slot] = photos;
        }
        if (Object.keys(out).length) setMap(out);
      })
      .catch(() => {});
    return () => ac.abort();
  }, []);
  return map;
}

/* ========================= SUCCESS STORIES =========================
   Editable review cards. An empty/unpublished Sanity document deliberately
   keeps the local fallback cards visible instead of blanking the page.
*/
export type CmsSuccessStory = { name: string; role: string; badge?: string; image?: string; quote: string; highlights: string[] };
const SUCCESS_STORIES_QUERY = `*[_type == "successStoriesSettings" && _id == "success-stories-settings"][0]{ cards[]{name, role, badge, "image": photo.asset->url, quote, highlights} }`;
export function useSuccessStories(fallback: CmsSuccessStory[]) {
  const [stories, setStories] = useState<CmsSuccessStory[]>(fallback);
  useEffect(() => {
    if (!cmsEnabled) return;
    const ac = new AbortController();
    sanityFetch<any>(SUCCESS_STORIES_QUERY, undefined, ac.signal)
      .then((doc) => {
        const cards = Array.isArray(doc?.cards) ? doc.cards.filter((c: any) => c?.name && c?.quote).map((c: any) => ({
          name: c.name, role: c.role || "Volunteer", badge: c.badge || undefined,
          image: c.image ? optimise(c.image, 400) : undefined,
          quote: c.quote, highlights: Array.isArray(c.highlights) ? c.highlights.filter(Boolean) : [],
        })) : [];
        if (cards.length) setStories(cards);
      })
      .catch(() => {});
    return () => ac.abort();
  }, []);
  return stories;
}
