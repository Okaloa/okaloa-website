import {defineType, defineField} from 'sanity'

// Fields shared by every image in the editor (this Image block and images dragged into the text).
export const imageFields = [
  defineField({
    name: 'alt',
    title: 'Alternative Text',
    type: 'string'
  }),
  defineField({
    name: 'caption',
    title: 'Caption',
    type: 'string'
  }),
  defineField({
    name: 'mobileImage',
    title: 'Mobile image',
    type: 'image',
    description: 'Optional. Shown on phones instead of the image above. Leave empty to use the same image everywhere.'
  })
]

export default defineType({
  name: 'imageBlock',
  title: 'Image',
  type: 'image',
  fields: imageFields
})
