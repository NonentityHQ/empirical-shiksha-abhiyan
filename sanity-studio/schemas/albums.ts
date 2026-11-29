import {defineField, defineType} from 'sanity'

/**
 * Photo albums: ONE album per area. Drop photos in → they appear automatically
 *   • on the Gallery page (under that category), and
 *   • on that area's own page (Education / Cleanliness / Environment / Mental Health).
 * Alt text & caption are optional so many photos can be dragged in at once.
 */
export const albumPhoto = defineType({
  name: 'albumPhoto',
  title: 'Photo',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
    defineField({name: 'alt', title: 'Short description (optional)', type: 'string'}),
  ],
  preview: {select: {title: 'caption', media: 'asset'}, prepare: ({title, media}) => ({title: title || 'Photo', media})},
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
  fields: [
    defineField({name: 'area', title: 'Album', type: 'string', readOnly: true, hidden: true, options: {list: ALBUM_AREAS.map((a) => ({title: a.title, value: a.value}))}}),
    defineField({
      name: 'photos',
      title: 'Photos',
      description: 'Photos yahan drag & drop karein (ek saath kai photos bhi). Ye apne-aap Gallery me aur is area ke page par dikhengi. Purani built-in photos hatti nahi hain.',
      type: 'array',
      of: [{type: 'albumPhoto'}],
      options: {layout: 'grid'},
    }),
  ],
  preview: {
    select: {area: 'area', id: '_id', photos: 'photos'},
    prepare: ({area, id, photos}) => ({
      title: ALBUM_AREAS.find((a) => a.value === (area || String(id || '').replace(/^(drafts\.)?album-/, '')))?.title || 'Photo album',
      subtitle: `${(photos || []).length} photos added here`,
    }),
  },
})
