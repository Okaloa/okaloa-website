import {defineType, defineField} from 'sanity'
import {sectionsField} from './sectionsField'
import {showOnWebsiteField} from './pageVisibility'

// Built like the Okaloa Flowlab page: a Hero and reorderable Sections (page /in-practice).
export default defineType({
  name: 'inPractice',
  title: 'In practice',
  type: 'document',
  fields: [
    showOnWebsiteField(),
    defineField({
      name: 'hero',
      title: 'Hero',
      type: 'heroSection',
      options: {collapsible: true, collapsed: true},
    }),
    sectionsField(),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'In practice'})},
})
