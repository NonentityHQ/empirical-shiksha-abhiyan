import {defineField, defineType} from 'sanity'

/**
 * Home page collage photos.
 * Every collage frame on the home page (hero circles, featured gallery, about
 * preview) has a fixed "slot". Add/replace photos for a slot here and the
 * website shows them in the same frame — no UI/layout change needed.
 * Photos stay empty → the built-in website photos keep showing.
 */
export const COLLAGE_SLOTS = [
  {value: 'hero-main', title: 'Hero — big round photo'},
  {value: 'hero-top-small', title: 'Hero — upper-right small circle'},
  {value: 'hero-top-mid', title: 'Hero — right upper circle'},
  {value: 'hero-lower-mid', title: 'Hero — right lower circle'},
  {value: 'hero-bottom', title: 'Hero — bottom-right circle'},
  {value: 'featured-main', title: 'Featured Gallery — large image'},
  {value: 'featured-education', title: 'Featured Gallery — Education circle'},
  {value: 'featured-environment', title: 'Featured Gallery — Environment circle'},
  {value: 'featured-awareness', title: 'Featured Gallery — Awareness circle'},
  {value: 'featured-clog-run', title: 'Featured Gallery — Clog Run circle'},
  {value: 'about-main', title: 'About preview — big round photo'},
  {value: 'about-top', title: 'About preview — top-right photo'},
  {value: 'about-bottom', title: 'About preview — bottom-right photo'},
] as const

export const collagePhoto = defineType({
  name: 'collagePhoto',
  title: 'Collage photo',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
    defineField({name: 'alt', title: 'Short description (optional)', type: 'string'}),
  ],
  preview: {select: {title: 'caption', media: 'asset'}, prepare: ({title, media}) => ({title: title || 'Photo', media})},
})

export const collageGroup = defineType({
  name: 'collageGroup',
  title: 'Collage photo group',
  type: 'object',
  fields: [
    defineField({
      name: 'slot',
      title: 'Which collage frame is this?',
      description: 'Dekhne me jaane ke liye sirf ek chunna hai — frames apne-aap fixed hain.',
      type: 'string',
      options: {layout: 'dropdown', list: COLLAGE_SLOTS.map((s) => ({title: s.title, value: s.value}))},
      validation: (Rule) => Rule.required(),
    }),
    defineField({name: 'title', title: 'Name for yourself (optional)', type: 'string'}),
    defineField({
      name: 'photos',
      title: 'Photos (drag to reorder)',
      description: 'Is frame me ye photos round-robin dikheingi (ek saath kai photos daal sakte hain).',
      type: 'array',
      of: [{type: 'collagePhoto'}],
      options: {layout: 'grid'},
    }),
  ],
  preview: {
    select: {slot: 'slot', title: 'title'},
    prepare: ({slot, title}) => ({title: title || COLLAGE_SLOTS.find((s) => s.value === slot)?.title || slot || 'Collage group', subtitle: slot}),
  },
})

export const homeCollage = defineType({
  name: 'homeCollage',
  title: 'Home collage photos',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Document name', type: 'string', readOnly: true}),
    defineField({name: 'visible', title: 'Use these photos on the home page', type: 'boolean', initialValue: true}),
    defineField({
      name: 'groups',
      title: 'Collage photo groups',
      description: 'Home page ke sabhi collage frames ki photos yahan update karein. Sirf photos badalti hain — koi UI/layout change nahi karna padega.',
      type: 'array',
      of: [{type: 'collageGroup'}],
      options: {layout: 'grid'},
    }),
  ],
  preview: {prepare: () => ({title: 'Home collage photos', subtitle: 'Hero + Featured Gallery + About collage photo groups'})},
})
