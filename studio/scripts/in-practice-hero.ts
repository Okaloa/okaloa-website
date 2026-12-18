/**
 * One-off: the In practice hero becomes "White with illustration", like Learn with us (but white):
 * a two-line Heading 2 ("The risk is rarely" / "where you expect it.", line 2 in Okaloa Red, snug
 * line spacing), no subline, and the illustration still to be uploaded (alt text filled in, so a
 * placeholder is shown until then; size options as on Learn with us).
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft.
 *
 *   npx sanity exec scripts/in-practice-hero.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')

async function main() {
  if (await client.getDocument('drafts.inPractice')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('inPractice')
  if (!doc) throw new Error('inPractice not found')

  const red = {_key: key(), _type: 'textColor', color: 'brand-red'}
  const snug = {_key: key(), _type: 'lineSpacing', spacing: 'snug'}
  const hero = {
    _type: 'heroSection',
    style: 'white',
    content: [
      {
        _key: key(),
        _type: 'block',
        style: 'h2',
        markDefs: [red, snug],
        children: [
          {_key: key(), _type: 'span', text: 'The risk is rarely\n', marks: [snug._key]},
          {_key: key(), _type: 'span', text: 'where you expect it.', marks: [red._key, snug._key]},
        ],
      },
    ],
    illustration: {
      _type: 'image',
      alt: 'Two people studying the blueprint of a building that grew layer by layer over the years.',
      width: 'full',
      alignment: 'center',
      mobileWidth: 'full',
    },
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-inpractice-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-inpractice-${stamp}.json`)
  await client.patch('inPractice').ifRevisionId(doc._rev).set({hero}).commit()
  console.log('Published: In practice hero (two lines, placeholder illustration)')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
