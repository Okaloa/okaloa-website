/**
 * One-off: Okaloa Flowlab gets the hero style "White, centred, illustration below". The illustration
 * from section 01 "What it is" moves into the hero (transparent version from
 * ../reference/illustrations-transparent/, alt text kept). Section 01 becomes a single left-aligned
 * text column (the Columns block is replaced by the blocks of its first column). Backgrounds after
 * the white hero: 01 grey, 02 white, 03 grey. The closing band stays dark.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Flowlab has an unpublished draft or the content is not as expected.
 *
 *   npx sanity exec scripts/flowlab-hero-centred.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {readFileSync, writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const OLD_IMAGE = 'image-97dd47f0270b2a7f7e79e233220a171f1b0dbfd5-2400x1600-png'
const FILE = 'flowlab-insight-teams-transparent.png'

async function main() {
  // getDocument also returns drafts (a query with this API version only sees published documents)
  if (await client.getDocument('drafts.flowlab')) {
    throw new Error('Flowlab has an unpublished draft: stop, nothing changed')
  }
  const doc = await client.getDocument('flowlab')
  if (!doc) throw new Error('flowlab not found')

  const sections = structuredClone(doc.sections || [])
  const s01 = sections.find((s: any) => s.label?.startsWith('01'))
  const colIndex = s01?.content?.findIndex((b: any) => b._type === 'columns') ?? -1
  if (colIndex < 0) throw new Error('Section 01 has no Columns block: stop, nothing changed')
  const columns = s01.content[colIndex]
  const image = (columns.column2 || []).find((b: any) => b._type === 'imageBlock')
  if (image?.asset?._ref !== OLD_IMAGE || (columns.column2 || []).length !== 1) {
    throw new Error('Column 2 of section 01 is not just the expected illustration: stop, nothing changed')
  }
  s01.content.splice(colIndex, 1, ...columns.column1)
  if (s01.centred) s01.centred = false

  const numbered = sections.filter((s: any) => !s.closing)
  numbered.forEach((s: any, i: number) => {
    if (!['white', 'lightGrey'].includes(s.background)) {
      throw new Error(`Section "${s.label}" has background "${s.background}": stop, nothing changed`)
    }
    s.background = i % 2 === 0 ? 'lightGrey' : 'white'
  })
  console.log(numbered.map((s: any) => `${s.label}: ${s.background}`).join('\n'))

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-flowlab-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-flowlab-${stamp}.json`)

  const asset = await client.assets.upload('image', readFileSync(`../reference/illustrations-transparent/${FILE}`), {filename: FILE})
  const hero = {
    ...doc.hero,
    style: 'whiteCentred',
    illustration: {_type: 'image', asset: {_type: 'reference', _ref: asset._id}, alt: image.alt || ''},
  }
  await client.patch('flowlab').ifRevisionId(doc._rev).set({hero, sections}).commit()
  console.log(`Published: hero whiteCentred with ${asset._id} (alt ${JSON.stringify(image.alt || '')}), section 01 one column`)
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
