import {defineType, defineField} from 'sanity'
import {SyncIcon} from '@sanity/icons/Sync'
import {PALETTE, colorHex, swatch} from './palette'

// Colours a loop can have: the palette without White.
const LOOP_COLORS = PALETTE.filter((c) => c.value !== 'white').map(({title, value}) => ({title, value}))

const loopFields = (side: 'left' | 'right', label: string, defaultColor: string) => [
  defineField({name: `${side}Title`, title: `${label} loop — title`, type: 'string', fieldset: side}),
  defineField({name: `${side}Text`, title: `${label} loop — text`, type: 'text', rows: 3, fieldset: side}),
  defineField({
    name: `${side}Color`,
    title: `${label} loop — colour`,
    type: 'string',
    fieldset: side,
    options: {list: LOOP_COLORS},
    initialValue: defaultColor,
  }),
]

export default defineType({
  name: 'infinityLoop',
  title: 'Infinity loop',
  type: 'object',
  icon: SyncIcon,
  description:
    'Two connected loops, each with a title and a short text inside, in its own colour. ' +
    'On phones they become two stacked blocks with a coloured line on the left.',
  fieldsets: [
    {name: 'left', title: 'Left loop'},
    {name: 'right', title: 'Right loop'},
  ],
  fields: [...loopFields('left', 'Left', 'okaloa-blue'), ...loopFields('right', 'Right', 'okaloa-green')],
  preview: {
    select: {leftTitle: 'leftTitle', rightTitle: 'rightTitle', leftColor: 'leftColor'},
    prepare({leftTitle, rightTitle, leftColor}) {
      return {
        title: [leftTitle, rightTitle].filter(Boolean).join(' ∞ ') || 'Infinity loop (empty)',
        subtitle: 'Infinity loop',
        media: swatch(colorHex(leftColor || 'okaloa-blue')) || SyncIcon,
      }
    },
  },
})
