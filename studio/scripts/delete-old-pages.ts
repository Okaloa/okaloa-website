/**
 * One-off: deletes the old, unused documents Workshop Page (workshop), Training Page (training) and
 * Homepage (old) (homepage). Nothing on the site or in other Sanity content used them.
 *
 * Backs all three up to ../reference/ first. Stops if any of them has an unpublished draft.
 *
 *   npx sanity exec scripts/delete-old-pages.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const IDS = ['workshop', 'training', 'homepage']

async function main() {
  const drafts = await client.fetch('*[_id in $ids]._id', {ids: IDS.map((id) => `drafts.${id}`)})
  if (drafts.length) throw new Error(`Unpublished drafts (${drafts.join(', ')}): stop, nothing changed`)
  const docs = await client.fetch('*[_id in $ids]', {ids: IDS})
  if (docs.length !== IDS.length) throw new Error(`Found ${docs.length} of ${IDS.length} documents: stop, nothing changed`)

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-old-pages-${stamp}.json`, JSON.stringify(docs, null, 2))
  console.log(`Backup: ../reference/backup-old-pages-${stamp}.json`)
  const tx = client.transaction()
  IDS.forEach((id) => tx.delete(id))
  await tx.commit()
  console.log(`Deleted: ${IDS.join(', ')}`)
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
