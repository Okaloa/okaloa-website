// Shared helper for editor previews: the first bit of plain text in a rich text value.
export function blocksToPreviewText(blocks: any, maxLength = 60): string {
  if (!Array.isArray(blocks)) return ''
  for (const block of blocks) {
    if (block?._type !== 'block' || !Array.isArray(block.children)) continue
    const text = block.children.map((child: any) => child?.text || '').join('').trim()
    if (text) return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text
  }
  return ''
}
