import { useEffect, useState } from 'react';

type Image = {url?: string; alt?: string; caption?: string};
type Item = {title?: string; description?: string; value?: string; date?: string; link?: string; image?: Image};
type Section = { _key: string; sectionName?: string; sectionType?: string; eyebrow?: string; heading?: string; subheading?: string; body?: any[]; primaryButtonLabel?: string; primaryButtonUrl?: string; secondaryButtonLabel?: string; secondaryButtonUrl?: string; image?: Image; images?: Image[]; videoUrl?: string; items?: Item[]; backgroundStyle?: string; visible?: boolean };
type PageDoc = { pageTitle?: string; published?: boolean; heroEyebrow?: string; heroHeading?: string; heroDescription?: string; heroImage?: Image; heroMobileImage?: Image; heroVideoUrl?: string; heroButtonLabel?: string; heroButtonUrl?: string; sections?: Section[] };
const projectId = import.meta.env.VITE_SANITY_PROJECT_ID as string | undefined;
const dataset = (import.meta.env.VITE_SANITY_DATASET as string | undefined) || 'production';
const apiVersion = (import.meta.env.VITE_SANITY_API_VERSION as string | undefined) || '2026-07-01';
const enabled = !!projectId && projectId !== 'YOUR_PROJECT_ID';
const imageProjection = '"url":asset->url, alt, caption';
const query = `*[_type == "pageContent" && pageKey == $pageKey && published == true][0]{pageTitle,published,heroEyebrow,heroHeading,heroDescription,heroButtonLabel,heroButtonUrl,heroVideoUrl,"heroImage":heroImage{${imageProjection}},"heroMobileImage":heroMobileImage{${imageProjection}},sections[]{_key,sectionName,sectionType,eyebrow,heading,subheading,body,primaryButtonLabel,primaryButtonUrl,secondaryButtonLabel,secondaryButtonUrl,videoUrl,backgroundStyle,visible,"image":image{${imageProjection}},"images":images[]{${imageProjection}},items[]{title,description,value,date,link,"image":image{${imageProjection}}}}}`;

function RichText({blocks}: {blocks?: any[]}) {
  if (!blocks?.length) return null;
  return <div className="cms-rich">{blocks.map((b, i) => b._type === 'block' ? <p key={b._key || i}>{(b.children || []).map((c: any) => c.text).join('')}</p> : null)}</div>;
}
function Action({label, url}: {label?: string; url?: string}) {
  if (!label || !url) return null;
  const href = url.startsWith('#') || url.startsWith('/') || /^https?:|^mailto:|^tel:/.test(url) ? url : `#/${url}`;
  return <a className="inline-flex items-center rounded-full bg-[#245b9b] px-6 py-3 font-semibold text-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:bg-[#17477f]" href={href}>{label}</a>;
}
function SectionView({s}: {s: Section}) {
  if (s.visible === false) return null;
  const bg: Record<string,string> = {cream:'bg-[#faf7ef]',green:'bg-[#eef7f0]',navy:'bg-[#172b4d] text-white',white:'bg-white'};
  const cls = `my-5 rounded-3xl px-5 py-10 sm:px-10 sm:py-14 ${bg[s.backgroundStyle || 'white'] || bg.white}`;
  const photos = s.images || [];
  return <section key={s._key} className={cls}>
    {s.eyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-[.18em] text-[#27816f]">{s.eyebrow}</p>}
    {s.heading && <h2 className="mb-4 max-w-4xl text-3xl font-bold tracking-tight sm:text-4xl">{s.heading}</h2>}
    {s.subheading && <p className="mb-6 max-w-3xl whitespace-pre-line text-lg leading-8 opacity-80">{s.subheading}</p>}
    <RichText blocks={s.body}/>
    {s.sectionType === 'imageText' && s.image?.url && <div className="mt-7 grid items-center gap-7 md:grid-cols-2"><img className="max-h-[440px] w-full rounded-2xl object-cover" src={s.image.url} alt={s.image.alt || ''}/><div>{s.image.caption && <p className="text-sm opacity-70">{s.image.caption}</p>}</div></div>}
    {s.sectionType === 'gallery' && <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3">{photos.map((p,i)=>p.url?<figure key={i}><img className="aspect-[4/3] w-full rounded-2xl object-cover" src={p.url} alt={p.alt || ''}/>{p.caption && <figcaption className="mt-2 text-sm opacity-70">{p.caption}</figcaption>}</figure>:null)}</div>}
    {s.sectionType === 'marquee' && <div className="mt-7 flex gap-4 overflow-x-auto pb-3">{photos.map((p,i)=>p.url?<img key={i} className="h-48 w-72 shrink-0 rounded-2xl object-cover" src={p.url} alt={p.alt || ''}/>:null)}</div>}
    {s.sectionType === 'stats' && <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4">{(s.items || []).map((it,i)=><div key={i} className="rounded-2xl bg-black/[.04] p-5"><strong className="block text-3xl font-bold">{it.value}</strong><span className="mt-2 block text-sm opacity-75">{it.title || it.description}</span></div>)}</div>}
    {['cards','timeline','faq'].includes(s.sectionType || '') && <div className="mt-7 grid gap-4 md:grid-cols-2">{(s.items || []).map((it,i)=><article key={i} className="rounded-2xl border border-black/10 bg-white/70 p-5 text-[#263449]">{it.image?.url && <img className="mb-4 aspect-[16/9] w-full rounded-xl object-cover" src={it.image.url} alt={it.image.alt || ''}/ >}{it.date && <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#27816f]">{it.date}</p>}{it.title && <h3 className="mb-2 text-xl font-bold">{it.title}</h3>}{it.description && <p className="leading-7 opacity-80">{it.description}</p>}{it.link && <a className="mt-3 inline-block font-semibold text-[#245b9b]" href={it.link}>Read more</a>}</article>)}</div>}
    {s.sectionType === 'video' && s.videoUrl && <div className="mt-7"><a className="font-semibold underline" href={s.videoUrl} target="_blank" rel="noreferrer">Watch video</a></div>}
    <div className="mt-7 flex flex-wrap gap-3"><Action label={s.primaryButtonLabel} url={s.primaryButtonUrl}/><Action label={s.secondaryButtonLabel} url={s.secondaryButtonUrl}/></div>
  </section>;
}
export default function CmsPage({pageKey, fallback}: {pageKey: string; fallback: React.ReactNode}) {
  const [doc,setDoc] = useState<PageDoc | null>(null);
  const [loaded,setLoaded] = useState(false);
  useEffect(()=>{
    if (!enabled) { setLoaded(true); return; }
    const controller = new AbortController();
    const url = `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}&$pageKey=${encodeURIComponent(JSON.stringify(pageKey))}`;
    fetch(url,{signal:controller.signal}).then(r=>{if(!r.ok) throw new Error(`Sanity ${r.status}`); return r.json();}).then(j=>setDoc(j.result || null)).catch(()=>setDoc(null)).finally(()=>setLoaded(true));
    return ()=>controller.abort();
  },[pageKey]);
  // An empty seeded document should not blank the existing designed page. Once a page has CMS content, it becomes the page source.
  const hasContent = !!(doc && (doc.heroHeading || doc.heroDescription || doc.heroImage?.url || doc.sections?.some(s=>s.visible !== false)));
  if (!loaded || !hasContent) return <>{fallback}</>;
  return <div className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-8 sm:px-7">
    {(doc.heroHeading || doc.heroDescription || doc.heroImage?.url || doc.heroVideoUrl) && <header className="relative isolate mb-8 flex min-h-[360px] items-end overflow-hidden rounded-[2rem] bg-[#172b4d] p-7 text-white sm:min-h-[480px] sm:p-12">
      {doc.heroImage?.url && <img src={doc.heroImage.url} alt={doc.heroImage.alt || ''} className="absolute inset-0 -z-20 h-full w-full object-cover"/>}
      {doc.heroVideoUrl && <video className="absolute inset-0 -z-10 h-full w-full object-cover" src={doc.heroVideoUrl} autoPlay muted loop playsInline/>}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101f38]/90 via-[#101f38]/35 to-transparent"/>
      <div className="max-w-3xl">{doc.heroEyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-[.2em]">{doc.heroEyebrow}</p>}{doc.heroHeading && <h1 className="mb-5 text-4xl font-bold leading-tight sm:text-6xl">{doc.heroHeading}</h1>}{doc.heroDescription && <p className="mb-7 max-w-2xl text-lg leading-8 text-white/90">{doc.heroDescription}</p>}<Action label={doc.heroButtonLabel} url={doc.heroButtonUrl}/></div>
    </header>}
    {(doc.sections || []).filter(s=>s.visible !== false).map(s=><SectionView key={s._key} s={s}/>)}
  </div>;
}
