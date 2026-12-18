/**
 * One-off: in the De-risking hero heading, the line break between "De-risking" and the red line goes
 * in its own piece of text (as in the Okaloa Flowlab hero), so the red line always starts on a new line.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 *
 *   npx sanity exec scripts/de-risking-hero-break.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  if (await client.getDocument('drafts.deRiskingPoster')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('deRiskingPoster')
  const hero = structuredClone(doc!.hero)
  const heading = hero.content[0]
  const [first, second] = heading.children
  if (heading.children.length !== 2 || first.text !== 'De-risking\n') throw new Error('The hero heading is not as expected: stop, nothing changed')
  first.text = 'De-risking'
  heading.children = [first, {_key: randomBytes(6).toString('hex'), _type: 'span', text: '\n', marks: []}, second]

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-derisking-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-derisking-${stamp}.json`)
  await client.patch('deRiskingPoster').ifRevisionId(doc!._rev).set({hero}).commit()
  console.log('Published: line break in its own piece of text')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
