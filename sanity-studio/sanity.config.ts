import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {presentationTool, defineLocations} from 'sanity/presentation'
import {schemaTypes} from './schemas'
import {BulkHoursTool} from './tools/BulkHoursTool'
import {deskStructure} from './structure'

// Everything below comes from environment variables (see .env.example).
// NOTE: SANITY_STUDIO_* values are baked into the public JS bundle at build time,
// so only PUBLIC values (project id, dataset, urls) may be used here. Never a token.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

if (!projectId) {
  throw new Error(
    'SANITY_STUDIO_PROJECT_ID is not set. Add it to sanity-studio/.env (local) or to the Cloudflare build variables.',
  )
}

// Website shown in "Live Website Preview". The Studio is served from <domain>/studio,
// so by default the preview is the same origin. Override with SANITY_STUDIO_PREVIEW_URL
// (e.g. http://localhost:5173 while running `sanity dev`).
const previewUrl =
  process.env.SANITY_STUDIO_PREVIEW_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173')

export default defineConfig({
  name: 'empirical-shiksha',
  title: 'Empirical Shiksha | Website Manager',
  projectId,
  dataset,
  // basePath ('/studio') is set once in sanity.cli.ts (project.basePath). Do NOT repeat it here,
  // the two are joined and the Studio would end up at /studio/studio.
  plugins: [
    structureTool({structure: deskStructure}),
    presentationTool({
      title: 'Live Website Preview',
      previewUrl: {
        initial: previewUrl,
      },
      allowOrigins: [previewUrl],
      resolve: {
        locations: {
          pageContent: defineLocations({
            select: {title: 'pageTitle', pageKey: 'pageKey'},
            resolve: (doc) => ({
              locations: [{
                title: doc?.title || 'Website page',
                href: doc?.pageKey === 'home' ? '/' : `/#/${doc?.pageKey || ''}`,
              }],
            }),
          }),
          beforeAfterSection: defineLocations({
            select: {visible: 'visible'},
            resolve: () => ({locations: [{title: 'Impact — Before & After', href: '/#/impact'}]}),
          }),
          siteSettings: defineLocations({message: 'These settings are used across the whole website.', tone: 'caution'}),
          initiative: defineLocations({
            select: {title: 'title', slug: 'slug.current'},
            resolve: (doc) => ({
              locations: [{title: doc?.title || 'Initiative', href: `/#/initiatives/${doc?.slug || ''}`}],
            }),
          }),
          report: defineLocations({
            select: {title: 'title'},
            resolve: (doc) => ({
              locations: [{title: doc?.title || 'Financial reports', href: '/#/reports'}],
            }),
          }),
          volunteer: defineLocations({
            select: {name: 'name', slug: 'slug.current', showPublicly: 'showPublicly'},
            resolve: (doc) => ({
              locations: doc?.showPublicly && doc?.slug
                ? [{title: doc.name || 'Volunteer profile', href: `/#/stars/${doc.slug}`}]
                : [],
            }),
          }),
          galleryAlbum: defineLocations({message: 'Photos added here appear on the Gallery page and on the matching initiative page.', tone: 'positive'}),
          milestoneSettings: defineLocations({message: 'Milestones are shown on the Our Stars experience.', tone: 'positive'}),
        },
      },
    }),
  ],
  tools: (prev) => [
    ...prev,
    {
      name: 'bulk-hours',
      title: 'Bulk Student Hours',
      component: BulkHoursTool,
    },
  ],
  // Single-copy documents (pages, albums, settings) are opened from the menu - hide them from the "+ Create" list
  // so nobody makes a duplicate by accident.
  document: {
    newDocumentOptions: (prev, {creationContext}) =>
      creationContext.type === 'global'
        ? prev.filter((t) => !['pageContent', 'siteSettings', 'galleryAlbum', 'reelsSection', 'beforeAfterSection', 'successStoriesSettings', 'milestoneSettings', 'starsSettings'].includes(t.templateId))
        : prev,
  },
  schema: {types: schemaTypes},
})