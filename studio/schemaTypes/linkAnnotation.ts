import {defineType, defineField} from 'sanity'

// Pages of this website that a link can point to (path on the site).
export const INTERNAL_PAGES = [
  {title: 'Home', value: '/'},
  {title: 'Learn with us', value: '/learn-with-us'},
  {title: 'Okaloa Flowlab', value: '/flowlab'},
  {title: 'About', value: '/about'},
  {title: 'Workshop', value: '/workshop'},
  {title: 'Training', value: '/training'},
  {title: 'De-risking Poster', value: '/de-risking-poster'},
]

// Links saved before "Link to" existed have no linkType and are URL links.
const isPageLink = (parent: any) => parent?.linkType === 'page'

export default defineType({
  name: 'link',
  title: 'Link / Email (mailto:)',
  type: 'object',
  fields: [
    defineField({
      name: 'linkType',
      type: 'string',
      title: 'Link to',
      options: {
        list: [
          {title: 'URL or email', value: 'url'},
          {title: 'Page on this website', value: 'page'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'url',
    }),
    defineField({
      name: 'page',
      type: 'string',
      title: 'Page',
      options: {list: INTERNAL_PAGES},
      hidden: ({parent}) => !isPageLink(parent),
    }),
    defineField({
      name: 'anchor',
      type: 'string',
      title: 'Anchor (optional)',
      description: 'Jump to a section on that page: type its anchor id, e.g. "shift" (without #).',
      hidden: ({parent}) => !isPageLink(parent),
      validation: (Rule) =>
        Rule.regex(/^#?[a-z0-9-]+$/, {name: 'lowercase letters, numbers and hyphens'}),
    }),
    defineField({
      name: 'href',
      type: 'string',
      title: 'URL or Email (e.g. mailto:info@okaloa.com or https://...)',
      hidden: ({parent}) => isPageLink(parent),
    }),
    defineField({
      name: 'subject',
      type: 'string',
      title: 'Email subject (optional, only for mailto: links)',
      description: 'Pre-fills the subject line when the visitor clicks a mailto: link.',
      hidden: ({parent}) => isPageLink(parent),
    }),
    defineField({
      name: 'blank',
      type: 'boolean',
      title: 'Open in new tab'
    }),
    defineField({
      name: 'asButton',
      type: 'boolean',
      title: 'Display as button',
      description: 'Shows this link as a button in Okaloa Red instead of underlined text. Two buttons in the same paragraph (separated by a space) sit side by side.'
    }),
    defineField({
      name: 'buttonStyle',
      type: 'string',
      title: 'Button style',
      options: {
        list: [
          {title: 'Filled', value: 'primary'},
          {title: 'Outline', value: 'outline'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'primary',
      hidden: ({parent}) => !parent?.asButton,
    })
  ]
})
