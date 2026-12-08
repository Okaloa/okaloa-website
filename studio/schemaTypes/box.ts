import {defineType, defineField} from 'sanity'
import {blocksToPreviewText} from './previewText'

export const BOX_BACKGROUNDS = [
  {title: 'White', value: 'white'},
  {title: 'Light grey', value: 'lightGrey'},
  {title: 'Dark (hero & footer colour)', value: 'dark'},
]

export default defineType({
  name: 'box',
  title: 'Box',
  type: 'object',
  description: 'A coloured container with its own content. Text turns light automatically on a dark background.',
  fields: [
    defineField({
      name: 'content',
      title: 'Box content',
      type: 'richText',
      description: 'Everything the editor offers can go in here, including Columns and other Boxes.',
    }),
    defineField({
      name: 'background',
      title: 'Background colour',
      type: 'string',
      options: {list: BOX_BACKGROUNDS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'white',
    }),
    defineField({
      name: 'topBorder',
      title: 'Top border',
      type: 'string',
      description: 'A thick coloured line along the top edge of the box.',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'Okaloa Red', value: 'red'},
          {title: 'Dark', value: 'dark'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'none',
    }),
    defineField({
      name: 'rounded',
      title: 'Rounded corners',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {content: 'content', background: 'background'},
    prepare({content, background}) {
      const bg = BOX_BACKGROUNDS.find((b) => b.value === background)?.title || 'White'
      return {
        title: blocksToPreviewText(content) || 'Empty box',
        subtitle: `Box · ${bg}`,
      }
    },
  },
})
