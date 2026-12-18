import {createElement} from 'react'
import {defineType, defineArrayMember} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {UlistIcon} from '@sanity/icons/Ulist'
import {OlistIcon} from '@sanity/icons/Olist'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {imageFields, imagePreview} from './imageBlock'
import {textIcon} from './toolbarIcons'

export default defineType({
  name: 'richText',
  title: 'Rich Text Block',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Heading 2', value: 'h2'},
        {title: 'Heading 3', value: 'h3'},
        {title: 'Heading 4', value: 'h4'},
        {title: 'Align Center', value: 'center'},
        {title: 'Align Right', value: 'right'},
        {title: 'Align Left', value: 'left'},
        {title: 'Align Justify', value: 'justify'},
        {title: 'Lead Text (Larger)', value: 'lead'},
        {title: 'Label (small capitals)', value: 'label'},
        {title: 'Small note', value: 'small'},
        {title: 'Quote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullet Points', value: 'bullet', icon: UlistIcon},
        {title: 'Numbered List', value: 'number', icon: OlistIcon},
        {title: 'Checkmarks', value: 'check', icon: CheckmarkIcon},
      ],
      marks: {
        decorators: [
          {title: 'Strong', value: 'strong'},
          // Semibold (600), between normal text and Strong
          {
            title: 'Semibold',
            value: 'semibold',
            icon: textIcon('SB', 'Semibold', 600),
            component: (props: any) => createElement('span', {style: {fontWeight: 600}}, props.children),
          },
          // Same weight as the headings (800); shown extra bold in the editor too
          {
            title: 'Extra bold',
            value: 'extraBold',
            icon: textIcon('XB', 'Extra bold', 900),
            component: (props: any) => createElement('span', {style: {fontWeight: 800}}, props.children),
          },
          // Wide letter spacing, e.g. for small labels such as "WHAT YOU EXPLORE"
          {
            title: 'Wide letter spacing',
            value: 'wideSpacing',
            icon: textIcon('A B', 'Wide letter spacing', 600),
            component: (props: any) => createElement('span', {style: {letterSpacing: '0.08em'}}, props.children),
          },
          {title: 'Emphasis', value: 'em'},
          {title: 'Underline', value: 'underline'},
          {title: 'Strikethrough', value: 'strike-through'},
          {title: 'Code', value: 'code'},
        ],
        // Order = order in the toolbar; the ones that don't fit go into the "…" menu
        annotations: [
          {name: 'link', type: 'link'},
          {name: 'textColor', type: 'textColor'},
          {name: 'fontSize', type: 'fontSize'},
          {name: 'listMarker', type: 'listMarker'},
          {name: 'pdfDownload', type: 'pdfDownload'},
          {name: 'fontFamily', type: 'fontFamily'},
          {name: 'textAlignment', type: 'textAlignment'},
          {name: 'lineSpacing', type: 'lineSpacing'},
        ]
      }
    }),
    // Order = order in the editor's insert toolbar: the most used blocks first
    defineArrayMember({ type: 'box' }),
    defineArrayMember({ type: 'columns' }),
    defineArrayMember({ type: 'infinityLoop' }),
    defineArrayMember({ type: 'imageBlock' }),
    defineArrayMember({ type: 'separator' }),
    defineArrayMember({ type: 'quote' }),
    defineArrayMember({
      type: 'image',
      // Images dropped or pasted straight into the text end up here
      title: 'Image (pasted)',
      icon: ImageIcon,
      fields: imageFields,
      preview: imagePreview
    })
  ]
})
