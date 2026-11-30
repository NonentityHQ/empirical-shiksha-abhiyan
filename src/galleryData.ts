/* ------------------------------------------------------------------
   Gallery — every real photo the team has shared.
   To add a photo: drop the .webp into public/images/gallery/ and add a
   line below. `cat` decides which filter / album it appears in.
------------------------------------------------------------------- */
export type GalleryCat = "shiksha" | "swachhata" | "paryavaran" | "swasthya" | "rally";
export type GalleryPhoto = { src: string; caption: string; cat: GalleryCat; area?: ("shiksha" | "swachhata" | "paryavaran" | "swasthya")[]; date?: string };

export const CAT_LABEL: Record<GalleryCat, { en: string; hi: string }> = {
  shiksha: { en: "Team & Education", hi: "टीम और शिक्षा" },
  swachhata: { en: "Cleanliness Drives", hi: "स्वच्छता अभियान" },
  paryavaran: { en: "Trees & Water", hi: "पेड़ और जल स्रोत" },
  swasthya: { en: "Mental Health", hi: "मानसिक स्वास्थ्य" },
  rally: { en: "Awareness Rallies", hi: "जागरूकता रैली" },
};

const g = (n: number) => `images/gallery/photo-${String(n).padStart(2, "0")}.webp`;
const P = (n: number, caption: string, cat: GalleryCat): GalleryPhoto => ({ src: g(n), caption, cat });

export const GALLERY: GalleryPhoto[] = [
  { src: "images/gallery/before-after-before.webp", caption: "Before the cleanup — the waste heap", cat: "swachhata" },
  { src: "images/gallery/before-after-after.webp", caption: "After the cleanup — the volunteer team", cat: "swachhata" },

  P(1, "Shiksha Abhiyan team — group photo", "shiksha"),
  P(2, "Team and students with the banner", "shiksha"),
  P(3, "Group photo on the road", "shiksha"),
  P(5, "Volunteers and students together", "shiksha"),

  P(4, "Planting a sapling together", "paryavaran"),
  P(6, "Students planting a sapling", "paryavaran"),

  P(7, "Volunteers clearing the kund steps", "swachhata"),
  P(8, "Cleanup at the kund — wide view", "swachhata"),
  P(9, "Collecting waste on a tarp at the kund", "swachhata"),
  P(10, "Volunteers at work on the kund steps", "swachhata"),
  P(11, "Carrying waste on a tarp", "swachhata"),
  P(12, "The ground near the kund wall", "swachhata"),
  P(13, "Sweeping the kund steps", "swachhata"),
  P(14, "Carrying waste along the pond edge", "paryavaran"),
  P(15, "Volunteers gathering waste on a tarp", "swachhata"),
  P(16, "Lifting the tarp together", "swachhata"),
  P(17, "Street cleanup drive", "swachhata"),
  P(18, "Collecting leaves and litter from the street", "swachhata"),
  P(19, "Volunteers at the kund wall", "swachhata"),
  P(20, "Picking up litter, glove in hand", "swachhata"),
  P(21, "Volunteers lined up along the road", "swachhata"),
  P(22, "Volunteers gathering for the drive", "swachhata"),
  P(23, "Collecting plastic bottles and cups", "swachhata"),
  P(24, "Street cleanup drive", "swachhata"),
  P(25, "Filling the waste sack", "swachhata"),
  P(26, "Collecting plastic waste", "swachhata"),
  P(27, "Carrying waste to the bin", "swachhata"),
  P(28, "Putting waste in the bin", "swachhata"),
  P(29, "A waste collection point on the roadside", "swachhata"),
  P(30, "Cleaning the roadside", "swachhata"),
  P(31, "Volunteers walking the street", "swachhata"),
  P(32, "Volunteers in a line along the road", "swachhata"),
  P(33, "Waste bins on the roadside", "swachhata"),
  P(34, "Clearing waste by the kund wall", "swachhata"),
  P(35, "Bagging waste near the kund", "swachhata"),
  P(36, "Volunteers during the street drive", "swachhata"),
  P(37, "Carrying a waste sack", "swachhata"),
  P(38, "A volunteer with a waste sack", "swachhata"),
  P(39, "Collecting waste at the water’s edge", "paryavaran"),
  P(40, "Sweeping the kund steps", "swachhata"),

  P(41, "Awareness rally with placards", "rally"),
  P(42, "Marching with placards", "rally"),
  P(43, "Clearing a drain with a long stick", "swachhata"),
  P(44, "Awareness rally through the street", "rally"),
  P(45, "Cleaning the pond edge", "paryavaran"),
  P(46, "Students with a cleanliness placard", "rally"),
  P(47, "Bagging waste by the wall", "swachhata"),
  P(48, "Sweeping debris", "swachhata"),
  P(49, "Volunteers sweeping the steps by the pond", "paryavaran"),
  P(50, "Clearing overgrown weeds", "paryavaran"),
];

/* Curated albums for the four area pages (a photo can sit in more than one). */
export const ALBUMS = {
  shiksha: [1, 2, 3, 5, 41, 42, 44].map((n) => GALLERY.find((p) => p.src === g(n))!),
  swachhata: GALLERY.filter((p) => p.cat === "swachhata" || p.cat === "rally"),
  paryavaran: GALLERY.filter((p) => p.cat === "paryavaran"),
  swasthya: [] as GalleryPhoto[], // no real awareness-session photos yet — page shows a "coming soon" note
};

/* Built-in photos + whatever was uploaded to the Sanity albums (CMS photos are only ever added, never replace).
   Each album can also carry a section time-frame label and YouTube videos that embed next to its photos. */
export type AlbumArea = "shiksha" | "swachhata" | "paryavaran" | "swasthya" | "rally";
export type AlbumVideo = { url: string; title?: string };
export type CmsAlbumSection = { photos: { src: string; caption: string; date?: string }[]; videos: AlbumVideo[]; sectionDate?: string };
export type Albums = typeof ALBUMS;
export function withCms(cms: Record<AlbumArea, CmsAlbumSection>): { gallery: GalleryPhoto[]; albums: Albums; videos: Record<AlbumArea, AlbumVideo[]>; sectionDates: Record<AlbumArea, string | undefined> } {
  const seen = new Set(GALLERY.map((p) => p.src));
  const extra: GalleryPhoto[] = [];
  const albums: Albums = { shiksha: [...ALBUMS.shiksha], swachhata: [...ALBUMS.swachhata], paryavaran: [...ALBUMS.paryavaran], swasthya: [...ALBUMS.swasthya] };
  const videos: Record<AlbumArea, AlbumVideo[]> = { shiksha: [], swachhata: [], paryavaran: [], swasthya: [], rally: [] };
  const sectionDates: Record<AlbumArea, string | undefined> = { shiksha: undefined, swachhata: undefined, paryavaran: undefined, swasthya: undefined, rally: undefined };
  (Object.keys(cms) as (keyof typeof cms)[]).forEach((k) => {
    const section = cms[k];
    sectionDates[k] = section.sectionDate;
    for (const ph of section.photos) {
      if (seen.has(ph.src)) continue;
      seen.add(ph.src);
      const item: GalleryPhoto = { src: ph.src, caption: ph.caption || CAT_LABEL[k].en, cat: k, date: ph.date };
      extra.push(item);
      if (k === "rally") albums.swachhata.push(item); // same rule as the built-in albums (rallies sit with Cleanliness)
      else albums[k].push(item);
    }
    for (const v of section.videos) videos[k].push(v);
  });
  return { gallery: [...GALLERY, ...extra], albums, videos, sectionDates };
}
