import {defineType, defineField, defineArrayMember} from 'sanity'

// The website footer on every page. The Navigation column is fixed in the code.
export default defineType({
  name: 'footer',
  title: 'Footer',
  type: 'document',
  fields: [
    defineField({
      name: 'tagline',
      title: 'Tagline',
      description: 'Text under the Okaloa logo.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Bold', value: 'strong'},
              {title: 'Italic', value: 'em'},
            ],
            annotations: [{type: 'link'}],
          },
        }),
      ],
    }),
    defineField({
      name: 'contactHeading',
      title: 'Contact heading',
      type: 'string',
      initialValue: 'Contact us',
    }),
    defineField({
      name: 'address',
      title: 'Address',
      description: 'Each line here is a line on the website.',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'vat',
      title: 'VAT number',
      description: 'Shown as "VAT: …".',
      type: 'string',
    }),
    defineField({
      name: 'phone',
      title: 'Phone number',
      description: 'Shown as "Phone: …" and clickable. Write it as people should read it, e.g. +32 473 56 50 98.',
      type: 'string',
    }),
    defineField({
      name: 'email',
      title: 'Email address',
      description: 'Shown as "Email: …" and clickable.',
      type: 'string',
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: 'copyright',
      title: 'Copyright line',
      description: '{year} is replaced by the current year automatically.',
      type: 'string',
      initialValue: '© {year} Okaloa. All rights reserved.',
    }),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'Footer'})},
})
