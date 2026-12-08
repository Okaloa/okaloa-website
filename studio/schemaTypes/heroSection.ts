import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'heroSection',
  title: 'Hero',
  type: 'object',
  description: 'The dark full-screen introduction at the top of the page. Hidden on the website while empty.',
  fields: [
    defineField({
      name: 'content',
      title: 'Content',
      type: 'richText',
      description: 'Heading 2 is shown as the large page title.',
    }),
  ],
})
