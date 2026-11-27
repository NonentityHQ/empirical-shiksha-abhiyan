import {defineField, defineType} from 'sanity'

/* The 22 reels that ship with the website code (src/reels.ts → BUILT_IN_REEL_URLS).
   Keep this list in sync if you add or remove a built-in reel in the code. */
const BUILT_IN = [
  {title: 'Reel 1 — DU28BwwjWkT', value: 'DU28BwwjWkT'},
  {title: 'Reel 2 — DXowQZWjRgg', value: 'DXowQZWjRgg'},
  {title: 'Reel 3 — DYjPLZ5NJ1v', value: 'DYjPLZ5NJ1v'},
  {title: 'Reel 4 — DYrspzCNELp', value: 'DYrspzCNELp'},
  {title: 'Reel 5 — DZPz_LGtV-W', value: 'DZPz_LGtV-W'},
  {title: 'Reel 6 — DZZB33coWgt', value: 'DZZB33coWgt'},
  {title: 'Reel 7 — DZbnsxKyOFR', value: 'DZbnsxKyOFR'},
  {title: 'Reel 8 — DZzz4qISLrn', value: 'DZzz4qISLrn'},
  {title: 'Reel 9 — DZ42-zOtQQt', value: 'DZ42-zOtQQt'},
  {title: 'Reel 10 — DZ-GtunNsp7', value: 'DZ-GtunNsp7'},
  {title: 'Reel 11 — DaITIbjtkkU', value: 'DaITIbjtkkU'},
  {title: 'Reel 12 — DadFzi_NxXp', value: 'DadFzi_NxXp'},
  {title: 'Reel 13 — DbFFi8vIBz2', value: 'DbFFi8vIBz2'},
  {title: 'Reel 14 — DbYJTA-N1W3', value: 'DbYJTA-N1W3'},
  {title: 'Reel 15 — DcLmaRnN8lh', value: 'DcLmaRnN8lh'},
  {title: 'Reel 16 — DcdqAFKymcQ', value: 'DcdqAFKymcQ'},
  {title: 'Reel 17 — DcbCxH-tEmr', value: 'DcbCxH-tEmr'},
  {title: 'Reel 18 — Ddl2IR9NVx3', value: 'Ddl2IR9NVx3'},
  {title: 'Reel 19 — DdsfLZ5oeMd', value: 'DdsfLZ5oeMd'},
  {title: 'Reel 20 — DeEvEOgtzN4', value: 'DeEvEOgtzN4'},
  {title: 'Reel 21 — DewebPLNAWo', value: 'DewebPLNAWo'},
  {title: 'Reel 22 — DTE4Wp-iAB_', value: 'DTE4Wp-iAB_'},
]

const PAGES = [
  {title: 'Home — Instagram section', value: 'home'},
  {title: 'Gallery — Video gallery', value: 'gallery'},
  {title: 'Success Stories', value: 'success'},
  {title: 'Education (Shiksha) page', value: 'shiksha'},
  {title: 'Cleanliness (Swachhata) page', value: 'swachhata'},
  {title: 'Environment (Paryavaran) page', value: 'paryavaran'},
  {title: 'Mental Health (Swasthya) page', value: 'swasthya'},
]

const instagramUrl = (Rule: any) =>
  Rule.required().uri({scheme: ['https']}).custom((v?: string) =>
    !v || /instagram\.com\/(reel|reels|p|tv)\/[A-Za-z0-9_-]+/.test(v) || /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(v) ? true : 'Paste an Instagram reel link (https://www.instagram.com/reel/XXXXXXXX/) or a direct .mp4 video link')

const reelItem = {
  type: 'object',
  fields: [
    {name: 'url', title: 'Instagram reel link or direct .mp4 video link', type: 'url', validation: instagramUrl},
    {name: 'note', title: 'Note for yourself (optional, not shown on website)', type: 'string'},
    {name: 'visible', title: 'Show on website', type: 'boolean', initialValue: true},
  ],
  preview: {select: {title: 'note', subtitle: 'url', visible: 'visible'}, prepare: ({title, subtitle, visible}: any) => ({title: (visible === false ? '🚫 ' : '') + (title || 'Reel'), subtitle})},
}

export const reelBlock = defineType({
  name: 'reelBlock',
  title: 'Video section on one page',
  type: 'object',
  fields: [
    defineField({name: 'page', title: 'Which page?', type: 'string', options: {list: PAGES, layout: 'dropdown'}, validation: (Rule) => Rule.required()}),
    defineField({name: 'enabled', title: 'Show this video section on the page', type: 'boolean', initialValue: true}),
    defineField({name: 'mode', title: 'Which reels does this page show?', type: 'string', options: {layout: 'radio', list: [
      {title: 'Same reels as everywhere (recommended)', value: 'all'},
      {title: 'Only the reels I list below', value: 'custom'},
    ]}, initialValue: 'all'}),
    defineField({name: 'customReels', title: 'Reels for this page only', type: 'array', of: [reelItem], hidden: ({parent}) => parent?.mode !== 'custom'}),
    defineField({name: 'heading', title: 'Section heading (English, optional)', type: 'string'}),
    defineField({name: 'headingHi', title: 'Section heading (हिन्दी, optional)', type: 'string'}),
    defineField({name: 'subheading', title: 'Short line (English, optional)', type: 'string'}),
    defineField({name: 'subheadingHi', title: 'Short line (हिन्दी, optional)', type: 'string'}),
  ],
  preview: {select: {page: 'page', enabled: 'enabled', mode: 'mode'}, prepare: ({page, enabled, mode}: any) => ({
    title: (PAGES.find((p) => p.value === page)?.title) || 'Video section',
    subtitle: `${enabled === false ? 'Hidden' : 'Shown'} · ${mode === 'custom' ? 'own reels' : 'shared reels'}`,
  })},
})

export const reelsSection = defineType({
  name: 'reelsSection',
  title: 'Instagram Reels',
  type: 'document',
  groups: [{name: 'reels', title: '1 · Reels', default: true}, {name: 'pages', title: '2 · Where they appear'}],
  fields: [
    defineField({name: 'builtIn', title: 'The 22 built-in reels', description: 'Switch every built-in reel off if you want ONLY the reels you add below.', type: 'string', group: 'reels', options: {layout: 'radio', list: [
      {title: 'Show the built-in reels', value: 'all'}, {title: 'Hide all built-in reels (use only my own)', value: 'none'},
    ]}, initialValue: 'all'}),
    defineField({name: 'hiddenBuiltIn', title: 'Hide individual built-in reels', description: 'Tick a reel to REMOVE it from the website. Untick to bring it back.', type: 'array', of: [{type: 'string'}], options: {list: BUILT_IN, layout: 'grid'}, group: 'reels'}),
    defineField({name: 'extraReels', title: 'Add new reels (or replace removed ones)', description: 'Paste the reel link. New reels appear after the built-in ones. Drag to reorder.', type: 'array', of: [reelItem], group: 'reels'}),
    defineField({name: 'blocks', title: 'Video section on each page', description: 'Turn the section on/off per page, change its heading, or give a page its own reels.', type: 'array', of: [{type: 'reelBlock'}], group: 'pages',
      initialValue: PAGES.map((p, i) => ({_key: `blk${i}`, _type: 'reelBlock', page: p.value, enabled: true, mode: 'all'}))}),
  ],
  preview: {prepare: () => ({title: 'Instagram Reels', subtitle: 'Add, hide or replace reels · choose which pages show them'})},
})
