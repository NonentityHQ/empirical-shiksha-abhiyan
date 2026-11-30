import {defineField, defineType} from 'sanity'

/**
 * Photo albums: ONE album per area. Drop photos in → they appear automatically
 *   • on the Gallery page (under that category), and
 *   • on that area's own page (Education / Cleanliness / Environment / Mental Health).
 * Alt text & caption are optional so many photos can be dragged in at once.
 * Each photo can carry its own date, and the album can carry a section time-frame
 * plus YouTube videos that embed right next to the photos.
 */
export const albumPhoto = defineType({
  name: 'albumPhoto',
  title: 'Photo',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
    defineField({name: 'alt', title: 'Short description (optional)', type: 'string'}),
    defineField({name: 'date', title: 'Date of this photo (optional)', type: 'date', description: 'Jaanch aur samay-frame ke liye dikhega — jaise kisi drive ka din.'}),
  ],
  preview: {select: {title: 'caption', media: 'asset'}, prepare: ({title, media}) => ({title: title || 'Photo', media})},
})

const youtubeVideo = (Rule: any) =>
  Rule.required()
    .uri({scheme: ['https']})
    .custom((v?: string) =>
      !v || /(?:youtube\.com\/(?:watch\?[^ ]*[?&]v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i.test(v)
        ? true
        : 'Paste a YouTube video link — youtube.com/watch?v=… or youtu.be/…',
    )

export const galleryVideo = defineType({
  name: 'galleryVideo',
  title: 'YouTube video',
  type: 'object',
  fields: [
    defineField({name: 'url', title: 'YouTube video link', type: 'url', validation: youtubeVideo}),
    defineField({name: 'title', title: 'Title / caption (optional)', type: 'string'}),
  ],
  preview: {select: {title: 'title', subtitle: 'url'}, prepare: ({title, subtitle}) => ({title: title || 'YouTube video', subtitle})},
})

export const ALBUM_AREAS = [
  {value: 'shiksha', title: 'Education'},
  {value: 'swachhata', title: 'Cleanliness'},
  {value: 'paryavaran', title: 'Environment'},
  {value: 'swasthya', title: 'Mental Health'},
  {value: 'rally', title: 'Awareness Rallies (Gallery only)'},
] as const

export const galleryAlbum = defineType({
  name: 'galleryAlbum',
  title: 'Photo album',
  type: 'document',
  groups: [
    {name: 'photos', title: '1 · Photos & time frame', default: true},
    {name: 'videos', title: '2 · YouTube videos'},
  ],
  fields: [
    defineField({name: 'area', title: 'Album', type: 'string', readOnly: true, hidden: true, options: {list: ALBUM_AREAS.map((a) => ({title: a.title, value: a.value}))}}),
    defineField({
      name: 'sectionDate',
      title: 'Section time frame (optional)',
      description: 'Is section ka samay-frame, jaise "Oct 2026" ya "2024–2026". Website par section heading ke neeche dikhega.',
      type: 'string',
      group: 'photos',
    }),
    defineField({
      name: 'photos',
      title: 'Photos',
      description: 'Photos yahan drag & drop karein (ek saath kai photos bhi). Ye apne-aap Gallery me aur is area ke page par dikhengi. Purani built-in photos hatti nahi hain. Har photo apna date bhi de sakta hai.',
      type: 'array',
      of: [{type: 'albumPhoto'}],
      options: {layout: 'grid'},
      group: 'photos',
    }),
    defineField({
      name: 'videos',
      title: 'YouTube videos for this section',
      description: 'Jo photos ke saath gallery section me embedded chalengi. Ek section me kai videos bhi daal sakte hain.',
      type: 'array',
      of: [{type: 'galleryVideo'}],
      group: 'videos',
    }),
  ],
  preview: {
    select: {area: 'area', id: '_id', sectionDate: 'sectionDate', photos: 'photos', videos: 'videos'},
    prepare: ({area, id, sectionDate, photos, videos}) => ({
      title: ALBUM_AREAS.find((a) => a.value === (area || String(id || '').replace(/^(drafts\.)?album-/, '')))?.title || 'Photo album',
      subtitle: `${(photos || []).length} photos · ${(videos || []).length} videos${sectionDate ? ` · ${sectionDate}` : ''}`,
    }),
  },
})
