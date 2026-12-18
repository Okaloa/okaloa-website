import {defineType, defineField} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

export const IMAGE_WIDTHS = [
  {title: 'Full', value: 'full'},
  {title: 'Large', value: 'large'},
  {title: 'Medium', value: 'medium'},
  {title: 'Small', value: 'small'},
]

export const IMAGE_MOBILE_WIDTHS = [
  {title: 'Full', value: 'full'},
  {title: 'Large', value: 'large'},
  {title: 'Medium', value: 'medium'},
  {title: 'Small', value: 'small'},
]

export const IMAGE_ALIGNMENTS = [
  {title: 'Left', value: 'left'},
  {title: 'Center', value: 'center'},
  {title: 'Right', value: 'right'},
]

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
    name: 'width',
    title: 'Width',
    type: 'string',
    description: 'Full ≈ 1200px, Large ≈ 880px, Medium ≈ 600px, Small ≈ 400px (smaller inside columns). No choice means Full. For phones, see Mobile width.',
    options: {list: IMAGE_WIDTHS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'full',
  }),
  defineField({
    name: 'alignment',
    title: 'Alignment',
    type: 'string',
    description: 'Where an image narrower than Full sits. No choice means Center. On phones images are always centred.',
    options: {list: IMAGE_ALIGNMENTS},
    initialValue: 'center',
  }),
  defineField({
    name: 'mobileImage',
    title: 'Mobile image',
    type: 'image',
    description: 'Optional. Shown on phones instead of the image above. Leave empty to use the same image everywhere.'
  }),
  defineField({
    name: 'mobileWidth',
    title: 'Mobile width',
    type: 'string',
    description: 'Width on phones: Full 100%, Large 75%, Medium 55%, Small 40%, always centred. No choice means Full.',
    options: {list: IMAGE_MOBILE_WIDTHS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'full',
  }),
  defineField({
    name: 'animation',
    title: 'Reveal animation',
    type: 'string',
    description:
      'Chain reveal: the image appears step by step when it scrolls into view, from left to right (from top to ' +
      'bottom when the mobile image is shown), e.g. the failure chain on Home. Made for that kind of image; ' +
      'leave on None for all other images.',
    options: {
      list: [
        {title: 'None', value: 'none'},
        {title: 'Chain reveal', value: 'chain'},
      ],
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: 'none',
  }),
]

// Preview with the image itself as thumbnail, plus its width, alignment (when narrower than Full)
// whether it has a mobile version and its width on phones (when narrower than Full).
export const imagePreview = {
  select: {asset: 'asset', alt: 'alt', caption: 'caption', width: 'width', alignment: 'alignment', mobileAsset: 'mobileImage.asset', mobileWidth: 'mobileWidth'},
  prepare({asset, alt, caption, width, alignment, mobileAsset, mobileWidth}: any) {
    const widthTitle = IMAGE_WIDTHS.find((w) => w.value === width)?.title || 'Full'
    const alignTitle = IMAGE_ALIGNMENTS.find((a) => a.value === alignment)?.title || 'Center'
    const mobileTitle = IMAGE_MOBILE_WIDTHS.find((w) => w.value === mobileWidth)?.title || 'Full'
    return {
      title: alt || caption || 'Image',
      subtitle: `Image · ${widthTitle} width${widthTitle !== 'Full' ? ` · ${alignTitle}` : ''}${mobileAsset ? ' · with mobile image' : ''}${mobileTitle !== 'Full' ? ` · ${mobileTitle} on phones` : ''}`,
      media: asset ? {_type: 'image', asset} : ImageIcon,
    }
  },
}

export default defineType({
  name: 'imageBlock',
  title: 'Image',
  type: 'image',
  icon: ImageIcon,
  fields: imageFields,
  preview: imagePreview,
})
