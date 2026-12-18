/**
 * One-off: creates the "In practice" page (/in-practice), built like the Okaloa Flowlab page
 * (Hero + Sections). Temporary hero, style "White, centred, illustration below": heading
 * "In practice" and a short subline, no illustration and no button. No sections yet.
 *
 * PUBLISHES directly (creates the published document, no draft). First writes a backup to
 * ../reference/ of whatever exists under the ids inPractice / drafts.inPractice (normally nothing).
 * Stops if either document already exists.
 *
 *   npx sanity exec scripts/in-practice-page.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')

const snug = {_key: key(), _type: 'lineSpacing', spacing: 'snug'}

const hero = {
  _type: 'heroSection',
  style: 'whiteCentred',
  content: [
    {
      _key: key(),
      _type: 'block',
      style: 'h2',
      markDefs: [snug],
      children: [{_key: key(), _type: 'span', marks: [snug._key], text: 'In practice'}],
    },
    {
      _key: key(),
      _type: 'block',
      style: 'normal',
      markDefs: [],
      children: [{_key: key(), _type: 'span', marks: [], text: 'Coming soon: how de-risking works out in real organisations.'}],
    },
  ],
}

async function main() {
  // getDocument also returns drafts (a query with this API version only sees published documents)
  const existing = {
    published: await client.getDocument('inPractice'),
    draft: await client.getDocument('drafts.inPractice'),
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-inpractice-${stamp}.json`, JSON.stringify(existing, null, 2))
  console.log(`Backup: ../reference/backup-inpractice-${stamp}.json`)
  if (existing.published || existing.draft) throw new Error('An In practice document already exists: stop, nothing changed')

  await client.create({_id: 'inPractice', _type: 'inPractice', hero, sections: []})
  console.log('Published: inPractice (hero whiteCentred, no sections)')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
