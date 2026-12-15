/**
 * One-off: move the homepage's closing call to action ("What could de-risking mean for you?")
 * out of the dark box at the end of section 06 into its own last section, "Closing call to
 * action": dark background, Compact height, label hidden on the website. The columns inside
 * (heading, text, "Let's talk" button) move unchanged.
 * Writes a DRAFT (drafts.home), after a backup of the published homepage in ../reference/.
 *
 *   npx sanity exec scripts/closing-cta-section.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const SECTION_06_KEY = '4ea14089a9bd'
const BOX_KEY = '0c649f0e9c5f'

async function main() {
  const draft = await client.fetch(`*[_id == "drafts.home"][0]._id`)
  if (draft) throw new Error('drafts.home already exists: stop, nothing changed')

  const home = await client.getDocument('home')
  if (!home) throw new Error('home not found')

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-${stamp}.json`, JSON.stringify(home, null, 2))

  const section06 = home.sections.find((s: any) => s._key === SECTION_06_KEY)
  if (!section06) throw new Error('section 06 not found')
  const box = section06.content.find((b: any) => b._key === BOX_KEY)
  if (!box || box._type !== 'box' || box.background !== 'dark' || box.content?.length !== 1 || box.content[0]._type !== 'columns')
    throw new Error('the dark call-to-action box is not in the expected shape')
  if (home.sections.some((s: any) => s.label === 'Closing call to action'))
    throw new Error('a "Closing call to action" section already exists')

  const closing = {
    _key: randomBytes(6).toString('hex'),
    _type: 'pageSection',
    label: 'Closing call to action',
    hideLabel: true,
    compact: true,
    background: 'dark',
    centred: false,
    content: box.content,
  }

  const sections = home.sections.map((s: any) =>
    s._key === SECTION_06_KEY ? {...s, content: s.content.filter((b: any) => b._key !== BOX_KEY)} : s,
  )
  sections.push(closing)

  const {_rev, _updatedAt, _createdAt, _system, ...rest} = home as any
  await client.create({...rest, _id: 'drafts.home', sections})
  console.log('Draft written: the call to action is now the last section, "Closing call to action".')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
