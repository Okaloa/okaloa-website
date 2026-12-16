import {defineType, defineField} from 'sanity'
import {SplitVerticalIcon} from '@sanity/icons/SplitVertical'
import {describeContent, firstHeading, firstImage} from './previewText'

export default defineType({
  name: 'columns',
  title: 'Columns',
  type: 'object',
  icon: SplitVerticalIcon,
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
      name: 'widths',
      title: 'Column widths',
      type: 'string',
      description: 'For 2 columns. On phones they always stack.',
      options: {
        list: [
          {title: 'Equal', value: 'equal'},
          {title: '3/5 – 2/5 (left a bit wider)', value: 'wideNarrowSoft'},
          {title: '2/3 – 1/3 (left wider)', value: 'wideNarrow'},
          {title: '1/3 – 2/3 (right wider)', value: 'narrowWide'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'equal',
      hidden: ({parent}) => parent?.columnCount === 3,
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
          {title: 'Bottom', value: 'bottom'},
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
    select: {columnCount: 'columnCount', column1: 'column1', column2: 'column2', column3: 'column3'},
    prepare({columnCount, column1, column2, column3}) {
      const count = columnCount === 3 ? 3 : 2
      const cols = [column1, column2, column3].slice(0, count)
      const image = cols.map(firstImage).find(Boolean)
      // Per column: its first heading, or "image" when it only holds an image
      const headings = cols.map((col) => firstHeading(col, 30) || (firstImage(col) ? '[image]' : '–'))
      const allEmpty = cols.every((col) => describeContent(col) === 'empty')
      return {
        title: allEmpty ? 'Empty columns' : `${count} columns: ${cols.map(describeContent).join(' | ')}`,
        subtitle: allEmpty ? undefined : headings.join(' | '),
        media: image ? {_type: 'image', asset: image.asset} : SplitVerticalIcon,
      }
    },
  },
})
