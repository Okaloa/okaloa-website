import {defineType, defineField} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

export const IMAGE_WIDTHS = [
  {title: 'Full', value: 'full'},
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
    description: 'Full uses the whole width of the text or column. Medium is about half, Small about one third. No choice means Full. On phones every image uses the full width.',
    options: {list: IMAGE_WIDTHS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'full',
  }),
  defineField({
    name: 'alignment',
    title: 'Alignment',
    type: 'string',
    description: 'Where the image sits when it is narrower than the text or column (Medium or Small). No effect on Full width images, or on phones, where every image uses the full width. No choice means Center.',
    options: {list: IMAGE_ALIGNMENTS},
    initialValue: 'center',
  }),
  defineField({
    name: 'mobileImage',
    title: 'Mobile image',
    type: 'image',
    description: 'Optional. Shown on phones instead of the image above. Leave empty to use the same image everywhere.'
  })
]

// Preview with the image itself as thumbnail, plus its width, alignment (when narrower than Full)
// and whether it has a mobile version.
export const imagePreview = {
  select: {asset: 'asset', alt: 'alt', caption: 'caption', width: 'width', alignment: 'alignment', mobileAsset: 'mobileImage.asset'},
  prepare({asset, alt, caption, width, alignment, mobileAsset}: any) {
    const widthTitle = IMAGE_WIDTHS.find((w) => w.value === width)?.title || 'Full'
    const alignTitle = IMAGE_ALIGNMENTS.find((a) => a.value === alignment)?.title || 'Center'
    return {
      title: alt || caption || 'Image',
      subtitle: `Image · ${widthTitle} width${widthTitle !== 'Full' ? ` · ${alignTitle}` : ''}${mobileAsset ? ' · with mobile image' : ''}`,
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
