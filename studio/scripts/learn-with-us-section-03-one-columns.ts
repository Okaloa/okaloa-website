/**
 * One-off: Learn with us, section 03 "Learning by doing" back to ONE Columns block (content only, no code).
 * From two Columns blocks
 *   1. heading + red subheading | illustration
 *   2. paragraph 1 | paragraph 2
 * to one Columns block (2 columns, equal, top):
 *   column 1: heading, red subheading, illustration
 *   column 2: paragraph 1, paragraph 2
 * The blocks are moved as they are (texts, marks, keys, illustration settings such as its width).
 *
 * Saves the result as a DRAFT (drafts.learnWithUs); the published document is not touched.
 * Backs up the published document to ../reference/ first. Stops if a draft already exists.
 *
 *   PREVIEW_OUT=/path/lwu.json npx sanity exec scripts/learn-with-us-section-03-one-columns.ts --with-user-token
 *   npx sanity exec scripts/learn-with-us-section-03-one-columns.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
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

  const content = section.content || []
  const i = content.findIndex((b: any) => b._type === 'columns')
  const [top, body] = [content[i], content[i + 1]]
  const isImage = (b: any) => b?._type === 'imageBlock'
  const ok =
    top?._type === 'columns' && body?._type === 'columns' &&
    top.column1?.length === 2 &&
    text(top.column1[0]).startsWith('A healthy risk culture') &&
    text(top.column1[1]).startsWith('It grows in everyday work') &&
    top.column2?.length === 1 && isImage(top.column2[0]) &&
    body.column1?.length === 1 && text(body.column1[0]).startsWith('It develops') &&
    body.column2?.length === 1 && text(body.column2[0]).startsWith("We don't take over the work")
  if (!ok) throw new Error('Section 03 is not laid out as expected: stop, nothing changed')

  const merged = {
    ...top,
    columnCount: 2,
    widths: 'equal',
    verticalAlign: 'top',
    column1: [...top.column1, top.column2[0]],
    column2: [body.column1[0], body.column2[0]],
  }
  content.splice(i, 2, merged)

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
