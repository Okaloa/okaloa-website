/**
 * One-off: new layout for Learn with us, section 03 "Learning by doing" (content only, no code).
 * Splits the one Columns block (heading + subheading + both paragraphs | illustration) into two:
 *   1. Columns, equal, middle: heading + red subheading | illustration
 *   2. Columns, equal, top:    first paragraph | second paragraph ("We don't take over the work…")
 * The texts and the illustration are moved as they are (same blocks, same marks, same keys).
 *
 * Saves the result as a DRAFT (drafts.learnWithUs); the published document is not touched, so
 * nothing changes on the website until the draft is published in Sanity Studio.
 * Backs up the published document to ../reference/ first. Stops if a draft already exists.
 *
 *   PREVIEW_OUT=/path/lwu.json npx sanity exec scripts/learn-with-us-section-03-layout.ts --with-user-token
 *     writes the new document to a file only (nothing changes in Sanity)
 *   npx sanity exec scripts/learn-with-us-section-03-layout.ts --with-user-token
 *     creates the draft
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')
const text = (b: any) => (b?.children || []).map((c: any) => c.text || '').join('')

async function main() {
  if (await client.fetch(`*[_id == "drafts.learnWithUs"][0]._id`)) {
    throw new Error('drafts.learnWithUs already exists: stop, nothing changed')
  }
  const doc = await client.fetch(`*[_id == "learnWithUs"][0]`)
  if (!doc) throw new Error('learnWithUs not found')

  const sections = structuredClone(doc.sections || [])
  const section = sections.find((s: any) => s?.label?.startsWith('03'))
  if (!section) throw new Error('Section 03 not found')

  const i = (section.content || []).findIndex((b: any) => b._type === 'columns')
  const cols = section.content[i]
  const c1 = cols?.column1 || []
  // Expect exactly: heading, red subheading, paragraph 1, paragraph 2
  const ok =
    c1.length === 4 &&
    c1[0].style === 'h3' && text(c1[0]).startsWith('A healthy risk culture') &&
    c1[1].style === 'h3' && text(c1[1]).startsWith('It grows in everyday work') &&
    c1[2].style === 'normal' && text(c1[2]).startsWith('It develops') &&
    c1[3].style === 'normal' && text(c1[3]).startsWith("We don't take over the work") &&
    (cols.column2 || []).some((b: any) => b._type === 'imageBlock')
  if (!ok) throw new Error('Section 03 is not laid out as expected: stop, nothing changed')

  const top = {...cols, column1: [c1[0], c1[1]], verticalAlign: 'middle', widths: 'equal'}
  const body = {
    _key: key(),
    _type: 'columns',
    columnCount: 2,
    widths: 'equal',
    verticalAlign: 'top',
    column1: [c1[2]],
    column2: [c1[3]],
  }
  section.content.splice(i, 1, top, body)

  const {_rev, _createdAt, _updatedAt, ...rest} = doc
  const draft = {...rest, _id: 'drafts.learnWithUs', sections}

  if (process.env.PREVIEW_OUT) {
    writeFileSync(process.env.PREVIEW_OUT, JSON.stringify(draft, null, 2))
    console.log(`Preview written to ${process.env.PREVIEW_OUT}; nothing changed in Sanity`)
    return
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backup = `../reference/backup-learnwithus-${stamp}.json`
  writeFileSync(backup, JSON.stringify(doc, null, 2))
  console.log(`Backup: ${backup}`)
  await client.create(draft)
  console.log('Draft drafts.learnWithUs created; the published page is unchanged')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
