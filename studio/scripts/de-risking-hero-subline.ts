/**
 * One-off: on the De-risking page, the hero subline becomes a plain subline like on the other heroes:
 * the bold italic and the "centred" mark (left from the old poster page) are removed. The text stays.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft or the hero is not as expected.
 *
 *   npx sanity exec scripts/de-risking-hero-subline.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const SUBLINE = 'Changing the system that generates the risk, rather than managing the risk it creates.'

async function main() {
  if (await client.getDocument('drafts.deRiskingPoster')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('deRiskingPoster')
  if (!doc) throw new Error('deRiskingPoster not found')
  const hero = structuredClone(doc.hero)
  const subline = hero?.content?.[1]
  const text = (subline?.children || []).map((c: any) => c.text).join('')
  if (hero?.style !== 'whiteCentred' || hero.content.length !== 2 || subline.style !== 'normal' || text !== SUBLINE)
    throw new Error('The hero is not as expected: stop, nothing changed')

  subline.markDefs = []
  subline.children = subline.children.map((c: any) => ({...c, marks: []}))

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-derisking-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-derisking-${stamp}.json`)
  await client.patch('deRiskingPoster').ifRevisionId(doc._rev).set({hero}).commit()
  console.log('Published: plain hero subline')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
