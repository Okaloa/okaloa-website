import {defineType, defineField} from 'sanity'
import {textIcon} from './toolbarIcons'

// Same palette as Text Color. Without this option bullets, numbers and checkmarks are Okaloa Red.
export const MARKER_COLORS = [
  {title: 'Okaloa Red (default)', value: 'brand-red'},
  {title: 'Muted Gray', value: 'muted'},
  {title: 'Dark Charcoal', value: 'dark'},
  {title: 'White', value: 'white'},
  {title: 'Navy / Slate', value: 'navy'},
  {title: 'Green', value: 'green'},
  {title: 'Amber', value: 'amber'},
]

export default defineType({
  name: 'listMarker',
  title: 'Bullet / number colour',
  type: 'object',
  icon: textIcon('•', 'Bullet / number colour'),
  description: 'Select the text of one or more list items and choose the colour of their bullets, numbers or checkmarks. The text colour is not changed.',
  fields: [
    defineField({
      name: 'color',
      type: 'string',
      title: 'Colour',
      options: {list: MARKER_COLORS, layout: 'radio'},
      initialValue: 'brand-red',
    }),
  ],
})
