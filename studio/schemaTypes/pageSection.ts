import {defineType, defineField} from 'sanity'
import {BOX_BACKGROUNDS} from './box'

export default defineType({
  name: 'pageSection',
  title: 'Page section',
  type: 'object',
  description: 'A full-width band of the page. Hidden on the website while its content is empty.',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description: 'Optional small heading above the content, e.g. "01 — The shift".',
    }),
    defineField({
      name: 'anchorId',
      title: 'Anchor id',
      type: 'string',
      description: 'Optional. Lets links jump to this section: anchor "shift" is reached with the link "#shift". Lowercase letters, numbers and hyphens only.',
      validation: (Rule) =>
        Rule.regex(/^[a-z0-9-]+$/, {name: 'lowercase letters, numbers and hyphens'}),
    }),
    defineField({
      name: 'background',
      title: 'Background colour',
      type: 'string',
      description: 'Fills the full width of the page.',
      options: {list: BOX_BACKGROUNDS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'white',
    }),
    defineField({
      name: 'centred',
      title: 'Centre content',
      type: 'boolean',
      description: 'Centres the label and the text in the middle of the page.',
      initialValue: false,
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'richText',
    }),
  ],
})
