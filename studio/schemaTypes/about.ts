import {defineType, defineField} from 'sanity'
import {showOnWebsiteField} from './pageVisibility'
import {sectionsField} from './sectionsField'

// Built like the Homepage: a Hero and reorderable Sections.
// The two old fields are kept (folded away, read-only) so their text is not lost; the website no longer shows them.
export default defineType({
  name: 'about',
  title: 'About',
  type: 'document',
  fieldsets: [
    {
      name: 'old',
      title: 'Old About page (no longer shown on the website)',
      options: {collapsible: true, collapsed: true},
    },
  ],
  fields: [
    showOnWebsiteField(),
    defineField({
      name: 'hero',
      title: 'Hero',
      type: 'heroSection',
      options: {collapsible: true, collapsed: true},
    }),
    sectionsField(),
    defineField({
      name: 'aboutTitle',
      title: 'About — Page Title',
      type: 'string',
      fieldset: 'old',
      readOnly: true,
    }),
    defineField({
      name: 'aboutSection',
      title: 'About Page Content',
      type: 'sectionContent',
      fieldset: 'old',
      readOnly: true,
    }),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'About'})},
})
