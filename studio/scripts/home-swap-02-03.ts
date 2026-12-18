/**
 * One-off: on Home, "Where risk comes from" comes before "Your turn". Only their order, their
 * numbers ("02 — Where risk comes from", "03 — Your turn") and their backgrounds change (the
 * backgrounds stay with the position, so white and light grey keep alternating). No other text.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Home has an unpublished draft or the sections are not as expected.
 *
 *   npx sanity exec scripts/home-swap-02-03.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  if (await client.getDocument('drafts.home')) throw new Error('Home has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('home')
  if (!doc) throw new Error('home not found')
  const sections = structuredClone(doc.sections || [])
  const [a, b] = [sections[1], sections[2]]
  if (a?.label !== '02 — Your turn' || b?.label !== '03 — Where risk comes from')
    throw new Error('Sections 2 and 3 are not "02 — Your turn" and "03 — Where risk comes from": stop, nothing changed')

  const [bgA, bgB] = [a.background, b.background]
  b.label = '02 — Where risk comes from'
  b.background = bgA
  a.label = '03 — Your turn'
  a.background = bgB
  sections[1] = b
  sections[2] = a

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-home-${stamp}.json`)
  await client.patch('home').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published: 02 — Where risk comes from, 03 — Your turn')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
