/**
 * One-off: Learn with us (white hero) alternates section backgrounds starting with grey:
 * 01 grey, 02 white, 03 grey, 04 white. The closing band stays dark. Nothing else changes.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Learn with us has an unpublished draft.
 *
 *   npx sanity exec scripts/learn-with-us-backgrounds-grey-first.ts --with-user-token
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

  const sections = structuredClone(doc.sections || [])
  const numbered = sections.filter((s: any) => !s.closing)
  numbered.forEach((s: any, i: number) => {
    if (!['white', 'lightGrey'].includes(s.background)) {
      throw new Error(`Section "${s.label}" has background "${s.background}": stop, nothing changed`)
    }
    s.background = i % 2 === 0 ? 'lightGrey' : 'white'
  })
  console.log(numbered.map((s: any) => `${s.label}: ${s.background}`).join('\n'))

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-learnwithus-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-learnwithus-${stamp}.json`)
  await client.patch('learnWithUs').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
