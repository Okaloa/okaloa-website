/**
 * One-off: on the De-risking page, the explanatory text and the "Read the story behind it" link go
 * into one card (as in About 04: white, card style, red accent on the left). "How to read it:"
 * becomes the label "How to read this poster" at the top of the card, with the first paragraph
 * below it. The other texts and the link stay exactly as they are.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft or the section is not as expected.
 *
 *   npx sanity exec scripts/de-risking-poster-card.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')
const plain = (b: any) => (b.children || []).map((c: any) => c.text).join('')

async function main() {
  if (await client.getDocument('drafts.deRiskingPoster')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('deRiskingPoster')
  if (!doc) throw new Error('deRiskingPoster not found')
  const sections = structuredClone(doc.sections || [])
  const content = sections[0]?.content || []
  const [intro, howTo, b1, b2, b3, outro, link, poster] = content
  if (
    sections.length !== 1 || content.length !== 8 || poster?._type !== 'imageBlock' ||
    plain(howTo) !== 'How to read it:' || !plain(link).startsWith('Read the story behind it') ||
    ![b1, b2, b3].every((b) => b.listItem === 'bullet')
  ) throw new Error('The section is not as expected: stop, nothing changed')

  const label = {
    _key: key(),
    _type: 'block',
    style: 'label',
    markDefs: [],
    children: [{_key: key(), _type: 'span', text: 'How to read this poster', marks: []}],
  }
  const card = {
    _key: key(),
    _type: 'box',
    background: 'white',
    card: true,
    rounded: true,
    topBorder: 'red',
    accent: 'left',
    content: [label, intro, b1, b2, b3, outro, link],
  }
  sections[0].content = [card, poster]

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-derisking-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-derisking-${stamp}.json`)
  await client.patch('deRiskingPoster').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published: explanatory text and link in one card above the poster')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
