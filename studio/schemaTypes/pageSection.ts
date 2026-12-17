import React from 'react'
import {defineType, defineField} from 'sanity'
import {BOX_BACKGROUNDS} from './box'
import {customColorField, surfaceHex, swatch} from './palette'
import {firstHeading} from './previewText'
import {BUTTON_STYLES} from './linkAnnotation'

// Wraps the Content editor so studioStyles.ts can make it as tall as the section window allows.
const TallContentInput = (props: any) =>
  React.createElement('div', {'data-section-content': ''}, props.renderDefault(props))

export default defineType({
  name: 'pageSection',
  title: 'Page section',
  type: 'object',
  // Label and Content stay in view; the other settings fold away so the content gets the room.
  fieldsets: [
    {
      name: 'settings',
      title: 'Section settings',
      options: {collapsible: true, collapsed: true},
    },
  ],
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      placeholder: 'Optional, e.g. 01 — The shift',
    }),
    defineField({
      name: 'hideLabel',
      title: 'Hide label on website',
      type: 'boolean',
      fieldset: 'settings',
      description: 'The label then only names the section here in Sanity, e.g. "Closing call to action".',
      initialValue: false,
    }),
    defineField({
      name: 'anchorId',
      title: 'Anchor id',
      type: 'string',
      fieldset: 'settings',
      description: 'Optional. "shift" makes the link "#shift" jump here. Lowercase, numbers and hyphens.',
      validation: (Rule) =>
        Rule.regex(/^[a-z0-9-]+$/, {name: 'lowercase letters, numbers and hyphens'}),
    }),
    defineField({
      name: 'background',
      title: 'Background colour',
      type: 'string',
      fieldset: 'settings',
      options: {list: BOX_BACKGROUNDS},
      initialValue: 'white',
    }),
    {...customColorField('backgroundCustom', 'background'), fieldset: 'settings'},
    defineField({
      name: 'centred',
      title: 'Centre content',
      type: 'boolean',
      fieldset: 'settings',
      description: 'Centres the label and text.',
      initialValue: false,
    }),
    defineField({
      name: 'closing',
      title: 'Closing band (like the hero)',
      type: 'boolean',
      fieldset: 'settings',
      description:
        'For the closing call to action at the end of a page: the hero background with its warm glow, ' +
        'everything centred, Heading 2 at the size of the hero title, and about two thirds of the hero\'s height.',
      initialValue: false,
    }),
    defineField({
      name: 'secondaryCta',
      title: 'Secondary call to action',
      type: 'object',
      fieldset: 'settings',
      description:
        'Only for a closing band. When Heading or Text is filled in, the band gets two parts: the Content ' +
        '(left-aligned) on the left, and this smaller block with an outlined email button on the right, ' +
        'after a thin line (e.g. for independent coaches and consultants). Leave empty for the usual centred band.',
      options: {collapsible: true, collapsed: false},
      hidden: ({parent}) => !parent?.closing,
      fields: [
        defineField({name: 'title', title: 'Heading', type: 'string', placeholder: 'e.g. Working independently?'}),
        defineField({name: 'text', title: 'Text', type: 'text', rows: 4}),
        defineField({name: 'linkTitle', title: 'Button label', type: 'string', placeholder: 'e.g. Get in touch →'}),
        defineField({
          name: 'buttonStyle',
          title: 'Button style',
          type: 'string',
          options: {
            list: BUTTON_STYLES.filter((b) => b.value !== 'round'),
            layout: 'radio',
          },
          initialValue: 'primary',
        }),
        defineField({
          name: 'email',
          title: 'Email address',
          type: 'string',
          initialValue: 'info@okaloa.com',
          validation: (Rule) => Rule.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {name: 'email address'}),
        }),
        defineField({
          name: 'subject',
          title: 'Email subject',
          type: 'string',
          description: 'Pre-fills the subject line of the email.',
        }),
      ],
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'richText',
      components: {input: TallContentInput},
    }),
  ],
  // How the section appears in the Sections list
  preview: {
    select: {label: 'label', content: 'content', background: 'background', backgroundCustom: 'backgroundCustom', centred: 'centred', anchorId: 'anchorId', hideLabel: 'hideLabel', closing: 'closing'},
    prepare({label, content, background, backgroundCustom, centred, anchorId, hideLabel, closing}) {
      const bg = BOX_BACKGROUNDS.find((b) => b.value === (background || 'white'))?.title.replace(/ \(.*\)/, '')
      const bgText = background === 'custom' ? `Custom ${backgroundCustom || ''}`.trim() : bg
      return {
        title: label || firstHeading(content) || 'New section (empty)',
        subtitle: [bgText, closing ? 'closing band' : '', centred ? 'centred' : '', hideLabel && label ? 'label hidden' : '', anchorId ? `#${anchorId}` : ''].filter(Boolean).join(' · '),
        media: swatch(surfaceHex(background || 'white', backgroundCustom) || '#ffffff'),
      }
    },
  },
})
