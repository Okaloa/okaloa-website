import {defineType, defineField} from 'sanity'
import {textIcon} from './toolbarIcons'
import {colorOptions, customColorField} from './palette'

// Without this option bullets, numbers and checkmarks are Okaloa Red.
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
      options: {list: colorOptions()},
      initialValue: 'brand-red',
    }),
    customColorField('customColor', 'color'),
  ],
})
