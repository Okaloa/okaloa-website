import {defineType, defineField} from 'sanity'
import {sectionsField} from './sectionsField'

export default defineType({
  name: 'home',
  title: 'Homepage',
  type: 'document',
  fields: [
    defineField({
      name: 'hero',
      title: 'Hero',
      type: 'heroSection',
      options: {collapsible: true, collapsed: true},
    }),
    sectionsField(),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'Homepage'})},
})
