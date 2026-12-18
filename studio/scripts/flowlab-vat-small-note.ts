/**
 * One-off: the VAT note on Okaloa Flowlab (section 03, "All prices exclude VAT…") gets the text style
 * "Small note". Its Text colour (Muted) stays.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Flowlab has an unpublished draft or the note is not found exactly once.
 *
 *   npx sanity exec scripts/flowlab-vat-small-note.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  if (await client.getDocument('drafts.flowlab')) throw new Error('Flowlab has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('flowlab')
  if (!doc) throw new Error('flowlab not found')

  const sections = structuredClone(doc.sections || [])
  const notes = sections.flatMap((s: any) =>
    (s.content || []).filter(
      (b: any) => b._type === 'block' && (b.children || []).map((c: any) => c.text).join('').startsWith('All prices exclude VAT')
    )
  )
  if (notes.length !== 1) throw new Error(`Found ${notes.length} VAT notes instead of 1: stop, nothing changed`)
  console.log(`VAT note style: ${notes[0].style} → small`)
  notes[0].style = 'small'

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-flowlab-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-flowlab-${stamp}.json`)
  await client.patch('flowlab').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
