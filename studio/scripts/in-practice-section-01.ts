/**
 * One-off: In practice gets section 01 "Our approach" (light grey, after the white hero): a red
 * Heading 3 subtitle and one body paragraph.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft or already has sections.
 *
 *   npx sanity exec scripts/in-practice-section-01.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')

const BODY =
  'They are rooted in the system its initiatives run in, a system that grew over the years with every new team, ' +
  'activity and technology, without anyone ever designing it as a whole. That\u2019s why we don\u2019t start from a model. ' +
  'We start from your initiatives, and look together with the people doing the work for the patterns that keep ' +
  'turning small problems into big ones. What we find becomes the basis for redesigning how work is organised. ' +
  'Here we share how that unfolds, one organisation at a time.'

async function main() {
  if (await client.getDocument('drafts.inPractice')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('inPractice')
  if (!doc) throw new Error('inPractice not found')
  if (doc.sections?.length) throw new Error('The page already has sections: stop, nothing changed')

  const red = {_key: key(), _type: 'textColor', color: 'brand-red'}
  const section = {
    _key: key(),
    _type: 'pageSection',
    label: '01 — Our approach',
    background: 'lightGrey',
    centred: false,
    content: [
      {
        _key: key(),
        _type: 'block',
        style: 'h3',
        markDefs: [red],
        children: [{_key: key(), _type: 'span', text: 'Every organisation has its own systemic risks.', marks: [red._key]}],
      },
      {_key: key(), _type: 'block', style: 'normal', markDefs: [], children: [{_key: key(), _type: 'span', text: BODY, marks: []}]},
    ],
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-inpractice-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-inpractice-${stamp}.json`)
  await client.patch('inPractice').ifRevisionId(doc._rev).set({sections: [section]}).commit()
  console.log('Published: section 01 — Our approach')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
