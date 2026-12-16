// Shared helpers for editor previews (Box, Columns, sections): summarise rich text without opening it.

const IMAGE_TYPES = ['image', 'imageBlock']

function blockText(block: any): string {
  if (block?._type !== 'block' || !Array.isArray(block.children)) return ''
  return block.children.map((child: any) => child?.text || '').join('').replace(/\s+/g, ' ').trim()
}

function shorten(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text
}

/** The first bit of plain text in a rich text value (looks inside Boxes and Columns too). */
export function blocksToPreviewText(blocks: any, maxLength = 60): string {
  if (!Array.isArray(blocks)) return ''
  for (const block of blocks) {
    const text = blockText(block) || blocksToPreviewText(childContents(block).flat(), maxLength)
    if (text) return shorten(text, maxLength)
  }
  return ''
}

/** The first heading (Heading 2–4); falls back to the first text. */
export function firstHeading(blocks: any, maxLength = 50): string {
  if (!Array.isArray(blocks)) return ''
  for (const block of blocks) {
    if (['h2', 'h3', 'h4'].includes(block?.style)) {
      const text = blockText(block)
      if (text) return shorten(text, maxLength)
    }
  }
  return blocksToPreviewText(blocks, maxLength)
}

/** The rich text values nested inside a Box or Columns block. */
function childContents(block: any): any[][] {
  if (block?._type === 'box') return [block.content || []]
  if (block?._type === 'columns') return [block.column1, block.column2, block.column3].filter(Array.isArray)
  return []
}

/** The first image found (also inside Boxes and Columns), usable as preview thumbnail. */
export function firstImage(blocks: any): any {
  if (!Array.isArray(blocks)) return undefined
  for (const block of blocks) {
    if (IMAGE_TYPES.includes(block?._type) && block.asset) return block
    for (const inner of childContents(block)) {
      const found = firstImage(inner)
      if (found) return found
    }
  }
  return undefined
}

/** What a rich text value contains, e.g. "text + image" or "empty". */
export function describeContent(blocks: any): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return 'empty'
  const kinds: string[] = []
  const add = (kind: string) => !kinds.includes(kind) && kinds.push(kind)
  for (const block of blocks) {
    if (block?._type === 'block') {
      if (blockText(block)) add(block.markDefs?.some((d: any) => d?.asButton) ? 'button' : 'text')
    } else if (IMAGE_TYPES.includes(block?._type)) add('image')
    else if (block?._type === 'box') add('box')
    else if (block?._type === 'columns') add('columns')
    else if (block?._type === 'separator') add('line')
    else if (block?._type === 'quote') add('quote')
    else if (block?._type === 'infinityLoop') add('infinity loop')
  }
  return kinds.length ? kinds.join(' + ') : 'empty'
}
