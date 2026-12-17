import {defineType, defineField} from 'sanity'
import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {describeContent, firstHeading, firstImage} from './previewText'
import {CUSTOM, customColorField, surfacePaletteOptions} from './palette'

// Background choices for boxes and page sections: the three original ones, the palette and a custom colour.
export const BOX_BACKGROUNDS = [
  {title: 'White', value: 'white'},
  {title: 'Light grey', value: 'lightGrey'},
  {title: 'Dark (hero & footer colour)', value: 'dark'},
  ...surfacePaletteOptions(['white']),
  CUSTOM,
]

export default defineType({
  name: 'box',
  title: 'Box',
  type: 'object',
  icon: BlockElementIcon,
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
      options: {list: BOX_BACKGROUNDS},
      initialValue: 'white',
    }),
    customColorField('backgroundCustom', 'background'),
    defineField({
      name: 'topBorder',
      title: 'Top border',
      type: 'string',
      description: 'A thick coloured line along the top edge of the box.',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'Dark (hero & footer colour)', value: 'dark'},
          ...surfacePaletteOptions(),
          CUSTOM,
        ],
      },
      initialValue: 'none',
    }),
    customColorField('topBorderCustom', 'topBorder'),
    defineField({
      name: 'rounded',
      title: 'Rounded corners',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'card',
      title: 'Card style',
      type: 'boolean',
      description:
        'A card: a thin line in the Top border colour along the top, rounded bottom corners, ' +
        'a subtle shadow and generous padding.',
      initialValue: false,
    }),
    defineField({
      name: 'accent',
      title: 'Accent',
      type: 'string',
      description:
        'Top: the thin line in the Top border colour along the top edge (the usual card). ' +
        'Left: a line in that colour along the left side instead, no shadow, rounded corners on the right only.',
      options: {
        list: [
          {title: 'Top', value: 'top'},
          {title: 'Left', value: 'left'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'top',
      hidden: ({parent}) => !parent?.card || !parent?.topBorder || parent?.topBorder === 'none',
    }),
    defineField({
      name: 'centred',
      title: 'Centre content',
      type: 'boolean',
      description: 'Centres all text in the box. Headings break into balanced lines of limited width.',
      initialValue: false,
    }),
  ],
  preview: {
    select: {content: 'content', background: 'background', topBorder: 'topBorder', centred: 'centred', card: 'card'},
    prepare({content, background, topBorder, centred, card}) {
      const bg = BOX_BACKGROUNDS.find((b) => b.value === background)?.title.replace(/ \(.*\)/, '') || 'White'
      const borderTitle = [{title: 'Dark', value: 'dark'}, ...surfacePaletteOptions(), CUSTOM].find((o) => o.value === topBorder)?.title
      const border = borderTitle ? ` · ${borderTitle.replace(' (hex code)', '').toLowerCase()} top border` : ''
      const image = firstImage(content)
      return {
        title: firstHeading(content) || (image ? 'Image' : 'Empty box'),
        subtitle: `${card ? 'Card' : 'Box'} · ${bg}${border}${centred ? ' · centred' : ''} · ${describeContent(content)}`,
        media: image ? {_type: 'image', asset: image.asset} : BlockElementIcon,
      }
    },
  },
})
