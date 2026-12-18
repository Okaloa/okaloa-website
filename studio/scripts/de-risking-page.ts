/**
 * One-off: the De-risking Poster page becomes the De-risking page (/de-risking), built like the other
 * pages (Hero + Sections). The content stays the same:
 *  - Hero "White, centred, illustration below": the page title that the old page showed
 *    ("De-risking - Moving fast without breaking things", its code default) and the text line,
 *    with its bold italic, as in the old page.
 *  - One white section (label hidden) with the poster image at full content width.
 * The old fields stay in the document (read-only in the Studio, no longer shown).
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft, already has a hero or sections, or is not as expected.
 *
 *   npx sanity exec scripts/de-risking-page.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')
const OLD_DEFAULT_TITLE = 'De-risking - Moving fast without breaking things'

async function main() {
  if (await client.getDocument('drafts.deRiskingPoster')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('deRiskingPoster')
  if (!doc) throw new Error('deRiskingPoster not found')
  if (doc.hero || doc.sections) throw new Error('The page already has a hero or sections: stop, nothing changed')

  const content = doc.posterSection?.content || []
  const text = content.filter((b: any) => b._type === 'block')
  const images = content.filter((b: any) => b._type === 'imageBlock')
  if (text.length !== 1 || images.length !== 1 || content.length !== 2)
    throw new Error('The old content is not one text line and one image: stop, nothing changed')

  const titleSnug = {_key: key(), _type: 'lineSpacing', spacing: 'snug'}
  const hero = {
    _type: 'heroSection',
    style: 'whiteCentred',
    content: [
      {
        _key: key(),
        _type: 'block',
        style: 'h2',
        markDefs: [titleSnug],
        children: [{_key: key(), _type: 'span', marks: [titleSnug._key], text: doc.posterTitle || OLD_DEFAULT_TITLE}],
      },
      {...text[0], _key: key()}, // the text line, unchanged (bold italic, centred)
    ],
  }
  const sections = [
    {
      _key: key(),
      _type: 'pageSection',
      label: 'De-risking poster',
      hideLabel: true,
      background: 'white',
      centred: false,
      content: [{...images[0], _key: key(), width: 'full', alignment: 'center', mobileWidth: 'full'}],
    },
  ]

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-derisking-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-derisking-${stamp}.json`)
  await client.patch('deRiskingPoster').ifRevisionId(doc._rev).set({hero, sections}).commit()
  console.log('Published: hero (title + text line) and one section with the poster image')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
