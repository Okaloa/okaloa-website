import {defineType, defineField} from 'sanity'
import {blocksToPreviewText} from './previewText'

export default defineType({
  name: 'columns',
  title: 'Columns',
  type: 'object',
  description: 'Two or three columns side by side. On phones they stack, from left to right.',
  fields: [
    defineField({
      name: 'columnCount',
      title: 'Number of columns',
      type: 'number',
      options: {
        list: [
          {title: '2 columns', value: 2},
          {title: '3 columns', value: 3},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 2,
    }),
    defineField({
      name: 'verticalAlign',
      title: 'Vertical alignment',
      type: 'string',
      description: 'How columns of different heights line up.',
      options: {
        list: [
          {title: 'Top', value: 'top'},
          {title: 'Middle', value: 'middle'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'top',
    }),
    defineField({name: 'column1', title: 'Column 1 (left)', type: 'richText'}),
    defineField({name: 'column2', title: 'Column 2', type: 'richText'}),
    defineField({
      name: 'column3',
      title: 'Column 3 (right)',
      type: 'richText',
      hidden: ({parent}) => parent?.columnCount !== 3,
    }),
  ],
  preview: {
    select: {columnCount: 'columnCount', column1: 'column1', column2: 'column2'},
    prepare({columnCount, column1, column2}) {
      return {
        title: blocksToPreviewText(column1) || blocksToPreviewText(column2) || 'Empty columns',
        subtitle: `Columns · ${columnCount || 2}`,
      }
    },
  },
})
