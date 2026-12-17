import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'heroSection',
  title: 'Hero',
  type: 'object',
  description: 'The introduction at the top of the page. Hidden on the website while empty.',
  fields: [
    defineField({
      name: 'style',
      title: 'Hero style',
      type: 'string',
      description:
        'Dark: the dark full-screen hero, centred text. White with illustration and Grey: white or light ' +
        'grey background, text on the left and (optionally) the illustration on the right.',
      options: {
        list: [
          {title: 'Dark', value: 'dark'},
          {title: 'White with illustration', value: 'white'},
          {title: 'Grey', value: 'grey'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'dark',
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'richText',
      description: 'Heading 2 is shown as the large page title.',
    }),
    defineField({
      name: 'illustration',
      title: 'Illustration',
      type: 'image',
      description:
        'For the White and Grey hero styles: shown on the right of the text (below it on phones). ' +
        'Without an illustration the text is shown on its own, left-aligned.',
      hidden: ({parent}) => parent?.style !== 'white' && parent?.style !== 'grey',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'What the illustration shows, for screen readers and search engines.',
        }),
      ],
    }),
  ],
})
