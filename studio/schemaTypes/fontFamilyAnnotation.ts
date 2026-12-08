import React from 'react'
import {defineType, defineField} from 'sanity'
import {textIcon} from './toolbarIcons'

const FontFamilyRender = (props: any) => {
  return React.createElement(
    'span',
    { style: { fontStyle: 'inherit' } },
    props.renderDefault(props)
  )
}

export default defineType({
  name: 'fontFamily',
  title: 'Font Type / Family',
  type: 'object',
  icon: textIcon('Ff', 'Font Type'),
  components: {
    annotation: FontFamilyRender
  },
  fields: [
    defineField({
      name: 'family',
      type: 'string',
      title: 'Font Family',
      options: {
        list: [
          {title: 'Default (Standard)', value: 'default'},
          {title: 'Nunito Sans (Standard)', value: 'sans'},
          {title: 'Serif (Fallback)', value: 'serif'},
          {title: 'Monospace (Code / Tech)', value: 'mono'},
        ]
      }
    })
  ]
})
