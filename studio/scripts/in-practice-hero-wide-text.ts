/**
 * One-off: the In practice hero gets "Text and illustration width: Wider text" (65 / 35), so its first
 * heading line fits on one line on desktop. Nothing else changes.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 *
 *   npx sanity exec scripts/in-practice-hero-wide-text.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  if (await client.getDocument('drafts.inPractice')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('inPractice')
  if (!doc?.hero) throw new Error('inPractice hero not found')
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-inpractice-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-inpractice-${stamp}.json`)
  await client.patch('inPractice').ifRevisionId(doc._rev).set({'hero.columns': 'wideText'}).commit()
  console.log('Published: In practice hero with wider text')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
