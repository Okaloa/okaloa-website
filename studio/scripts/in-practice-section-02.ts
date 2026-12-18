/**
 * One-off: In practice gets section 02 "Cases" (white): a "Coming soon" case card in the left half
 * (Columns, 2 equal, right column empty). The card is the existing Box with Card style, like the
 * About 04 cards (white, rounded, red line on the left): label, title, description and a red mailto
 * link (info@okaloa.com, subject "In practice case").
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft or does not have just section 01.
 *
 *   npx sanity exec scripts/in-practice-section-02.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')
const span = (text: string, marks: string[] = []) => ({_key: key(), _type: 'span', text, marks})
const block = (style: string, children: any[], markDefs: any[] = []) => ({_key: key(), _type: 'block', style, markDefs, children})

async function main() {
  if (await client.getDocument('drafts.inPractice')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('inPractice')
  if (!doc) throw new Error('inPractice not found')
  if (doc.sections?.length !== 1 || doc.sections[0].label !== '01 — Our approach')
    throw new Error('The page does not have just section 01: stop, nothing changed')

  const mail = {_key: key(), _type: 'link', linkType: 'url', href: 'mailto:info@okaloa.com', subject: 'In practice case'}
  const red = {_key: key(), _type: 'textColor', color: 'brand-red'}
  const card = {
    _key: key(),
    _type: 'box',
    background: 'white',
    card: true,
    rounded: true,
    topBorder: 'red',
    accent: 'left',
    content: [
      block('label', [span('Coming soon')]),
      block('h3', [span('How de-risking grew at a large European incumbent')]),
      block('normal', [span('From agile training to systemic risk: a journey of several years, still unfolding.')]),
      block('normal', [span('Curious already? Get in touch →', [mail._key, red._key])], [mail, red]),
    ],
  }
  const section = {
    _key: key(),
    _type: 'pageSection',
    label: '02 — Cases',
    background: 'white',
    centred: false,
    content: [
      {_key: key(), _type: 'columns', columnCount: 2, widths: 'equal', verticalAlign: 'top', column1: [card], column2: []},
    ],
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-inpractice-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-inpractice-${stamp}.json`)
  await client.patch('inPractice').ifRevisionId(doc._rev).set({sections: [...doc.sections, section]}).commit()
  console.log('Published: section 02 — Cases with the Coming soon card')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
