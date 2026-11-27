import {defineField, defineType} from 'sanity'

export const successStoriesSettings = defineType({
  name: 'successStoriesSettings',
  title: 'Success Stories — Cards',
  type: 'document',
  groups: [{name: 'cards', title: 'Story cards', default: true}],
  fields: [
    defineField({name: 'cards', title: 'Success story cards (drag to reorder)', type: 'array', group: 'cards', of: [{
      type: 'object', name: 'successStoryCard', title: 'Story card',
      fields: [
        defineField({name: 'name', title: 'Person name', type: 'string', validation: (Rule) => Rule.required()}),
        defineField({name: 'role', title: 'Role (Student / Volunteer)', type: 'string'}),
        defineField({name: 'badge', title: 'Optional badge', type: 'string'}),
        defineField({name: 'photo', title: 'Person photo', type: 'image', options: {hotspot: true}}),
        defineField({name: 'quote', title: 'Story / quote', type: 'text', rows: 4, validation: (Rule) => Rule.required()}),
        defineField({name: 'highlights', title: 'Highlights (back of card)', type: 'array', of: [{type: 'string'}]}),
      ],
      preview: {select: {title: 'name', subtitle: 'role', media: 'photo'}},
    }]})
  ],
  preview: {prepare: () => ({title: 'Success Stories — Cards', subtitle: 'Edit the people, photos, quotes and highlights shown on the Success Stories page'})},
})
