/**
 * One-off: restructure homepage section "05 — A different question".
 * The dark box keeps only the de-risking reveal; the race car columns and the
 * closing statement move below it. No text changes, only blocks, colours and styles.
 * Writes a DRAFT (drafts.home); publish it in the Studio.
 *
 *   npx sanity exec scripts/restructure-section-05.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const SECTION_KEY = 'd153ca960d2d'

const allText = (blocks: any[]): string =>
  JSON.stringify(blocks, (k, v) => v)
    .match(/"text":"(?:[^"\\]|\\.)*"/g)!
    .join('|')

async function main() {
  const draft = await client.fetch(`*[_id == "drafts.home"][0]._id`)
  if (draft) throw new Error('drafts.home already exists: stop, nothing changed')

  const home = await client.getDocument('home')
  if (!home) throw new Error('home not found')
  const section = home.sections.find((s: any) => s._key === SECTION_KEY)
  if (!section) throw new Error('section 05 not found')

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-section-05-${stamp}.json`, JSON.stringify(section, null, 2))

  const content = section.content
  const originalText = allText(content.slice(0, 3)) // everything except the empty last paragraph
  const [heading, intro, box, trailing] = content
  if (content.length !== 4 || box._type !== 'box' || trailing._type !== 'block' || allText([trailing]) !== '"text":""')
    throw new Error('section 05 is not in the expected shape')
  const [l1, l2, l3, l4, columns, separator, closing] = box.content
  if (box.content.length !== 7 || columns._type !== 'columns' || separator._type !== 'separator' || closing._type !== 'block')
    throw new Error('dark box is not in the expected shape')

  // Brakes statement: line 1 Dark Charcoal, line 2 (incl. the full stop) Okaloa Red
  const [brakes1, brakes2] = columns.column2
  brakes1.markDefs = [{_key: 'c05dark1', _type: 'textColor', color: 'dark'}]
  brakes1.children = brakes1.children.map((c: any) => ({...c, marks: ['c05dark1']}))
  const redKey = brakes2.markDefs.find((d: any) => d._type === 'textColor' && d.color === 'brand-red')._key
  brakes2.children = brakes2.children.map((c: any) => ({...c, marks: [redKey]}))

  // Closing statement: same as section 03 (Heading 4, 28px, bold, default + red)
  const [closeA, closeB] = closing.children
  closing.style = 'h4'
  closing.markDefs = [
    {_key: 'c05red', _type: 'textColor', color: 'brand-red'},
    {_key: 'c05size', _type: 'fontSize', pixels: 28},
  ]
  closing.children = [
    {...closeA, marks: ['strong', 'c05size']},
    {...closeB, marks: ['c05red', 'strong', 'c05size']},
  ]

  const newBox = {...box, content: [l1, l2, l3, l4]}
  const newContent = [heading, intro, newBox, columns, closing]

  // Safety: every text exactly as before (minus the empty trailing paragraph)
  if (allText(newContent) !== originalText) throw new Error('text changed: stop, nothing written')

  const {_rev, _updatedAt, _createdAt, ...rest} = home
  const sections = home.sections.map((s: any) => (s._key === SECTION_KEY ? {...s, content: newContent} : s))
  await client.create({...rest, _id: 'drafts.home', sections})
  console.log('drafts.home created; backup saved in reference/')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
