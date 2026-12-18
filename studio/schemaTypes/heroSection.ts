import {defineType, defineField} from 'sanity'
import {imageFields} from './imageBlock'

// The Width, Alignment and Mobile width options of images in sections, also for the hero illustration
const sizeFields = imageFields.filter((f) => ['width', 'alignment', 'mobileWidth'].includes(f.name))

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
        'grey background, text on the left and (optionally) the illustration on the right. ' +
        'White, centred, illustration below: white background, centred text with the illustration below it.',
      options: {
        list: [
          {title: 'Dark', value: 'dark'},
          {title: 'White with illustration', value: 'white'},
          {title: 'Grey', value: 'grey'},
          {title: 'White, centred, illustration below', value: 'whiteCentred'},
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
      name: 'columns',
      title: 'Text and illustration width',
      type: 'string',
      description:
        'For "White with illustration" and "Grey" on wide screens: how the width is shared between the ' +
        'text and the illustration. Wider text suits a long first heading line. Phones: always text above ' +
        'the illustration.',
      options: {
        list: [
          {title: 'Standard (text 55%, illustration 45%)', value: 'standard'},
          {title: 'Wider text (text 65%, illustration 35%)', value: 'wideText'},
        ],
        layout: 'radio',
      },
      initialValue: 'standard',
      hidden: ({parent}) => !['white', 'grey'].includes(parent?.style),
    }),
    defineField({
      name: 'illustration',
      title: 'Illustration',
      type: 'image',
      description:
        'For the light hero styles: shown on the right of the text (below it on phones), or below the ' +
        'text in "White, centred, illustration below". Without an illustration the text is shown on its own. ' +
        'White with illustration and Grey: with only the Alt text filled in (no image yet), a neutral ' +
        'placeholder is shown in the illustration\'s place.',
      hidden: ({parent}) => !['white', 'grey', 'whiteCentred'].includes(parent?.style),
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'What the illustration shows, for screen readers and search engines.',
        }),
        ...sizeFields,
      ],
    }),
  ],
})
