/**
 * One-off: Learn with us gets Hero style "White with illustration" (the illustration itself is
 * uploaded later in Studio). Nothing else changes.
 *
 * PUBLISHES directly (patches the published document), as asked. Backs it up to ../reference/
 * first. Stops if Learn with us has an unpublished draft, so no draft changes are left behind.
 *
 *   npx sanity exec scripts/learn-with-us-hero-white.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  // getDocument also returns drafts (a query with this API version only sees published documents)
  if (await client.getDocument('drafts.learnWithUs')) {
    throw new Error('Learn with us has an unpublished draft: stop, nothing changed')
  }
  const doc = await client.getDocument('learnWithUs')
  if (!doc) throw new Error('learnWithUs not found')
  if (!doc.hero?.content?.length) throw new Error('Learn with us has no hero content: stop, nothing changed')

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-learnwithus-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-learnwithus-${stamp}.json`)
  await client.patch('learnWithUs').ifRevisionId(doc._rev).set({'hero.style': 'white'}).commit()
  console.log('Published: Learn with us hero style "white"')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
