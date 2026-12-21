import {defineType, defineField} from 'sanity'
import {sectionsField} from './sectionsField'

// Built like the Okaloa Flowlab page: a Hero and reorderable Sections (page /in-practice).
export default defineType({
  name: 'inPractice',
  title: 'In practice',
  type: 'document',
  fields: [
    // While this is off, the page is hidden from visitors: no menu or footer link, no links to it
    // in other pages' content (the whole paragraph with such a link is left out), and search engines
    // are asked not to index it. The page and its content stay as they are.
    defineField({
      name: 'showOnWebsite',
      title: 'Show In practice page',
      description:
        'Off: the page is hidden. It is left out of the menu and the footer, paragraphs that link to it on other pages are not shown, and search engines are asked to skip it. On: everything is shown again. Takes effect when you publish.',
      type: 'boolean',
      initialValue: false,
      options: {layout: 'checkbox'},
    }),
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
