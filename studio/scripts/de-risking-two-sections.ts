/**
 * One-off: on the De-risking page, the card and the poster each get their own section (no label shown):
 *  1. light grey, with only the "How to read this poster" card (unchanged);
 *  2. white, with only the poster (unchanged).
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft or the section is not just the card and the poster.
 *
 *   npx sanity exec scripts/de-risking-two-sections.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')

async function main() {
  if (await client.getDocument('drafts.deRiskingPoster')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('deRiskingPoster')
  if (!doc) throw new Error('deRiskingPoster not found')
  const old = doc.sections || []
  const [card, poster] = old[0]?.content || []
  if (old.length !== 1 || old[0].content.length !== 2 || card?._type !== 'box' || poster?._type !== 'imageBlock')
    throw new Error('The section is not just the card and the poster: stop, nothing changed')

  const sections = [
    {_key: key(), _type: 'pageSection', label: 'How to read this poster', hideLabel: true, background: 'lightGrey', centred: false, content: [card]},
    {...old[0], label: 'De-risking poster', hideLabel: true, background: 'white', content: [poster]},
  ]

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-derisking-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-derisking-${stamp}.json`)
  await client.patch('deRiskingPoster').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published: grey section with the card, white section with the poster')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
