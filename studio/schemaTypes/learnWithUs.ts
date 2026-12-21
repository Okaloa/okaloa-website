import {defineType, defineField} from 'sanity'
import {showOnWebsiteField} from './pageVisibility'
import {sectionsField} from './sectionsField'

export default defineType({
  name: 'learnWithUs',
  title: 'Learn with us',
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
  preview: {select: {id: '_id'}, prepare: () => ({title: 'Learn with us'})},
})
