import {defineType, defineField} from 'sanity'
import {showOnWebsiteField} from './pageVisibility'
import {sectionsField} from './sectionsField'

// The De-risking page (/de-risking; it was the "De-risking Poster Page" at /de-risking-poster).
// Built like the other pages: a Hero and reorderable Sections. The internal name and document id
// stay "deRiskingPoster". The old fields are kept (folded away, read-only) so their content is not
// lost; the website no longer shows them.
const old = (name: string, title: string, type: string) =>
  defineField({name, title, type, fieldset: 'old', readOnly: true})

export default defineType({
  name: 'deRiskingPoster',
  title: 'De-risking',
  type: 'document',
  fieldsets: [
    {
      name: 'old',
      title: 'Old De-risking Poster page (no longer shown on the website)',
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
    old('posterTitle', 'De-risking Poster — Page Title', 'string'),
    old('posterSection', 'De-risking Poster Page Content', 'sectionContent'),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'De-risking'})},
})
