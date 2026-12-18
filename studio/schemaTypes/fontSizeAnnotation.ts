import React from 'react'
import {defineType, defineField} from 'sanity'
import {textIcon} from './toolbarIcons'

const FontSizeRender = (props: any) => {
  return React.createElement(
    'span',
    { style: { fontStyle: 'inherit' } },
    props.renderDefault(props)
  )
}

export default defineType({
  name: 'fontSize',
  title: 'Font Size',
  type: 'object',
  description: 'Leave empty: sizes follow the site style guide.',
  icon: textIcon('px', 'Font Size'),
  components: {
    annotation: FontSizeRender
  },
  fields: [
    defineField({
      name: 'pixels',
      type: 'number',
      title: 'Size in pixels',
      description: 'Leave empty: sizes follow the site style guide. Only for a rare exception, e.g. 44. Large sizes get smaller automatically on phones (84 becomes about 40). When empty, a preset size below is used if one is chosen.',
      validation: (Rule) => Rule.min(8).max(200),
    }),
    defineField({
      name: 'size',
      type: 'string',
      title: 'Or a preset size',
      description: 'Used when "Size in pixels" is empty.',
      options: {
        list: [
          {title: 'Default (Inherit)', value: 'default'},
          {title: 'Tiny (XXS)', value: 'xxs'},
          {title: 'Extra Small (XS)', value: 'xs'},
          {title: 'Small', value: 'sm'},
          {title: 'Normal', value: 'md'},
          {title: 'Large', value: 'lg'},
          {title: 'Extra Large', value: 'xl'},
          {title: 'XXL — display (very large, for one or two words)', value: 'xxl'},
        ]
      }
    })
  ]
})
