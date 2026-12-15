import React from 'react'
import {defineType, defineField} from 'sanity'
import {BOX_BACKGROUNDS} from './box'
import {customColorField, surfaceHex, swatch} from './palette'
import {firstHeading} from './previewText'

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
      name: 'compact',
      title: 'Compact height',
      type: 'boolean',
      fieldset: 'settings',
      description: 'Less space above and below, with body text as in a box. For a band such as the closing call to action.',
      initialValue: false,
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
    select: {label: 'label', content: 'content', background: 'background', backgroundCustom: 'backgroundCustom', centred: 'centred', anchorId: 'anchorId', hideLabel: 'hideLabel', compact: 'compact'},
    prepare({label, content, background, backgroundCustom, centred, anchorId, hideLabel, compact}) {
      const bg = BOX_BACKGROUNDS.find((b) => b.value === (background || 'white'))?.title.replace(/ \(.*\)/, '')
      const bgText = background === 'custom' ? `Custom ${backgroundCustom || ''}`.trim() : bg
      return {
        title: label || firstHeading(content) || 'New section (empty)',
        subtitle: [bgText, compact ? 'compact' : '', centred ? 'centred' : '', hideLabel && label ? 'label hidden' : '', anchorId ? `#${anchorId}` : ''].filter(Boolean).join(' · '),
        media: swatch(surfaceHex(background || 'white', backgroundCustom) || '#ffffff'),
      }
    },
  },
})
