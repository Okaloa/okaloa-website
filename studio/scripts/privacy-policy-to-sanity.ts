/**
 * One-off: creates the "Privacy and Cookie Policy" document (privacyPolicy) from the policy text
 * that was in the code (reference/privacy-policy-2026-12-21.md), unchanged: headings, paragraphs
 * (line breaks within a paragraph kept), numbered and bullet lists, bold text, and the email
 * addresses and www. address as links (as the website showed them). Stops when the document
 * already exists, so nothing in Sanity is overwritten.
 *
 *   npx sanity exec scripts/privacy-policy-to-sanity.ts --with-user-token
 *   (add -- --dry-run to only print the result)
 */
import {getCliClient} from 'sanity/cli'
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const SOURCE = new URL('../../reference/privacy-policy-2026-12-21.md', import.meta.url)
const key = () => randomBytes(6).toString('hex')

/** Text with **bold** and email / www. addresses as links, as Portable Text spans + link marks */
function inline(text: string) {
  const children: any[] = []
  const markDefs: any[] = []
  const LINK = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|www\.[\w-]+(?:\.[\w-]+)+)/g
  text.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
    if (!part) return
    const bold = part.startsWith('**') && part.endsWith('**')
    const plain = bold ? part.slice(2, -2) : part
    plain.split(LINK).forEach((piece, i) => {
      if (!piece) return
      const marks = bold ? ['strong'] : []
      if (i % 2 === 1) {
        const linkKey = key()
        markDefs.push({_key: linkKey, _type: 'plainLink', href: piece.includes('@') ? `mailto:${piece}` : `http://${piece}`})
        marks.push(linkKey)
      }
      children.push({_key: key(), _type: 'span', text: piece, marks})
    })
  })
  return {children, markDefs}
}

const block = (text: string, extra: Record<string, any> = {}) => ({
  _key: key(),
  _type: 'block',
  style: 'normal',
  ...extra,
  ...inline(text),
})

function toPortableText(markdown: string) {
  const blocks: any[] = []
  // Paragraphs are separated by empty lines; list items and headings are one line each
  for (const chunk of markdown.replace(/\r\n/g, '\n').split(/\n{2,}/)) {
    const lines = chunk.split('\n').filter((l) => l.trim() !== '')
    if (!lines.length) continue
    if (lines.every((l) => /^- /.test(l))) {
      lines.forEach((l) => blocks.push(block(l.slice(2), {listItem: 'bullet', level: 1})))
    } else if (lines.every((l) => /^\d+\. /.test(l))) {
      lines.forEach((l) => blocks.push(block(l.replace(/^\d+\. /, ''), {listItem: 'number', level: 1})))
    } else if (lines.length === 1 && /^## /.test(lines[0])) {
      blocks.push(block(lines[0].slice(3), {style: 'h2'}))
    } else if (lines.length === 1 && /^# /.test(lines[0])) {
      blocks.push(block(lines[0].slice(2), {style: 'h1'}))
    } else if (lines.some((l) => /^(#|- |\d+\. )/.test(l))) {
      throw new Error(`Unexpected mix of lines, stop: ${JSON.stringify(lines)}`)
    } else {
      blocks.push(block(lines.join('\n'))) // line breaks within a paragraph stay
    }
  }
  return blocks
}

async function main() {
  const body = toPortableText(readFileSync(SOURCE, 'utf8'))
  if (process.argv.includes('--dry-run')) {
    console.log(JSON.stringify(body, null, 2))
    return
  }
  const client = getCliClient({apiVersion: '2025-07-01'})
  if ((await client.getDocument('privacyPolicy')) || (await client.getDocument('drafts.privacyPolicy'))) {
    throw new Error('privacyPolicy already exists: stop, nothing changed')
  }
  await client.create({_id: 'privacyPolicy', _type: 'privacyPolicy', body})
  console.log(`Created privacyPolicy with ${body.length} blocks`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
