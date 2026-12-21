import {defineType, defineField} from 'sanity'
import {showOnWebsiteField} from './pageVisibility'
import {sectionsField} from './sectionsField'

// Built like the Homepage and the About page: a Hero and reorderable Sections.
// The old fields are kept (folded away, read-only) so their content is not lost; the website no longer shows them.
const old = (name: string, title: string, type: string) =>
  defineField({name, title, type, fieldset: 'old', readOnly: true})

export default defineType({
  name: 'flowlab',
  title: 'Okaloa Flowlab',
  type: 'document',
  fieldsets: [
    {
      name: 'old',
      title: 'Old Flowlab page (no longer shown on the website)',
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
    old('aboutFlowlabTitle', 'About Okaloa Flowlab — Section Title', 'string'),
    old('aboutFlowlabSection', 'About Okaloa Flowlab — Section Content', 'sectionContent'),
    old('pricingPhysicalTitle', 'Pricing Physical Material — Section Title', 'string'),
    old('pricingPhysicalSection', 'Pricing Physical Material — Section Content', 'sectionContent'),
    old('pricingOnlineTitle', 'Pricing Online Version — Section Title', 'string'),
    old('pricingOnlineSection', 'Pricing Online Version — Section Content', 'sectionContent'),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'Okaloa Flowlab'})},
})
