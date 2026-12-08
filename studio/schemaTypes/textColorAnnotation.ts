import React from 'react'
import {defineType, defineField} from 'sanity'
import {ColorWheelIcon} from '@sanity/icons/ColorWheel'
import {colorHex, colorOptions, customColorField} from './palette'

// Shows the chosen colour on the text in the editor too
const TextColorRender = (props: any) => {
  const color = colorHex(props.value?.color, props.value?.customColor)
  return React.createElement(
    'span',
    { style: { color: color || 'inherit', fontStyle: 'inherit' } },
    props.renderDefault(props)
  )
}

export default defineType({
  name: 'textColor',
  title: 'Text Color',
  type: 'object',
  icon: ColorWheelIcon,
  components: {
    annotation: TextColorRender
  },
  fields: [
    defineField({
      name: 'color',
      type: 'string',
      title: 'Color',
      description: 'On dark backgrounds, colours that would be hard to read are shown in the normal light text colour.',
      options: {
        list: colorOptions([{title: 'Default / None (Inherit)', value: 'default'}])
      }
    }),
    customColorField('customColor', 'color'),
  ]
})
