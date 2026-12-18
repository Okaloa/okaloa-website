import {defineType, defineField} from 'sanity'

// Pages of this website that a link can point to (path on the site).
export const INTERNAL_PAGES = [
  {title: 'Home', value: '/'},
  {title: 'Learn with us', value: '/learn-with-us'},
  {title: 'In practice', value: '/in-practice'},
  {title: 'Okaloa Flowlab', value: '/flowlab'},
  {title: 'About', value: '/about'},
  {title: 'Workshop', value: '/workshop'},
  {title: 'Training', value: '/training'},
  {title: 'De-risking Poster', value: '/de-risking-poster'},
]

// Button styles (fixed set). "outline" is the stored value of Secondary on light (it was called Outline).
export const BUTTON_STYLES = [
  {title: 'Primary (filled red)', value: 'primary'},
  {title: 'Secondary on dark (white outline)', value: 'secondaryOnDark'},
  {title: 'Secondary on light (red outline)', value: 'outline'},
  {title: 'Icon only (round)', value: 'round'},
]

// Links saved before "Link to" existed have no linkType and are URL links.
const isPageLink = (parent: any) => parent?.linkType === 'page'
const isRoundButton = (parent: any) => Boolean(parent?.asButton) && parent?.buttonStyle === 'round'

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
      description: 'Shows this link as a button in Okaloa Red instead of underlined text. Two buttons in the same paragraph (separated by a space) sit side by side. For a round button, type any text (e.g. →) to attach the link to: it is not shown.'
    }),
    defineField({
      name: 'buttonStyle',
      type: 'string',
      title: 'Button style',
      options: {
        list: BUTTON_STYLES,
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'primary',
      hidden: ({parent}) => !parent?.asButton,
    }),
    defineField({
      name: 'roundFill',
      type: 'string',
      title: 'Round button fill',
      options: {
        list: [
          {title: 'Outline', value: 'outline'},
          {title: 'Filled', value: 'filled'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'outline',
      hidden: ({parent}) => !isRoundButton(parent),
    }),
    defineField({
      name: 'ariaLabel',
      type: 'string',
      title: 'Accessible label',
      description: 'What the button does, read out by screen readers, e.g. "Explore all the ways to learn with us". The round button shows no text, so this replaces it.',
      hidden: ({parent}) => !isRoundButton(parent),
    }),
    defineField({
      name: 'buttonSize',
      type: 'string',
      title: 'Button size',
      options: {
        list: [
          {title: 'Small', value: 'small'},
          {title: 'Medium', value: 'medium'},
          {title: 'Large', value: 'large'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'medium',
      hidden: ({parent}) => !parent?.asButton,
    }),
    defineField({
      name: 'icon',
      type: 'string',
      title: 'Icon',
      description: 'Shown after the text. A round button shows only the icon (Arrow right when None is chosen).',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'Arrow right', value: 'arrowRight'},
          {title: 'Mail', value: 'mail'},
          {title: 'Download', value: 'download'},
          {title: 'External link', value: 'externalLink'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'none',
      hidden: ({parent}) => !parent?.asButton,
    })
  ]
})
