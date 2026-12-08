import {defineType, defineField} from 'sanity'
import {BOX_BACKGROUNDS} from './box'
import {customColorField, surfaceHex, swatch} from './palette'
import {firstHeading} from './previewText'

export default defineType({
  name: 'pageSection',
  title: 'Page section',
  type: 'object',
  description: 'A full-width band of the page. Hidden on the website while its content is empty.',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description: 'Optional small heading above the content, e.g. "01 — The shift".',
    }),
    defineField({
      name: 'anchorId',
      title: 'Anchor id',
      type: 'string',
      description: 'Optional. Lets links jump to this section: anchor "shift" is reached with the link "#shift". Lowercase letters, numbers and hyphens only.',
      validation: (Rule) =>
        Rule.regex(/^[a-z0-9-]+$/, {name: 'lowercase letters, numbers and hyphens'}),
    }),
    defineField({
      name: 'background',
      title: 'Background colour',
      type: 'string',
      description: 'Fills the full width of the page.',
      options: {list: BOX_BACKGROUNDS},
      initialValue: 'white',
    }),
    customColorField('backgroundCustom', 'background'),
    defineField({
      name: 'centred',
      title: 'Centre content',
      type: 'boolean',
      description: 'Centres the label and the text in the middle of the page.',
      initialValue: false,
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'richText',
    }),
  ],
  // How the section appears in the Sections list
  preview: {
    select: {label: 'label', content: 'content', background: 'background', backgroundCustom: 'backgroundCustom', centred: 'centred', anchorId: 'anchorId'},
    prepare({label, content, background, backgroundCustom, centred, anchorId}) {
      const bg = BOX_BACKGROUNDS.find((b) => b.value === (background || 'white'))?.title.replace(/ \(.*\)/, '')
      const bgText = background === 'custom' ? `Custom ${backgroundCustom || ''}`.trim() : bg
      return {
        title: label || firstHeading(content) || 'New section (empty)',
        subtitle: [bgText, centred ? 'centred' : '', anchorId ? `#${anchorId}` : ''].filter(Boolean).join(' · '),
        media: swatch(surfaceHex(background || 'white', backgroundCustom) || '#ffffff'),
      }
    },
  },
})
