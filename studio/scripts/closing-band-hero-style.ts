/**
 * One-off: restyle the homepage section "Closing call to action" like the hero.
 * Its two columns become one centred flow: the heading (now Heading 2, like the hero title),
 * the text, and the "Let's talk" button (now Large, like "Discover how"). The setting
 * "Compact height" is replaced by "Closing band (like the hero)". No text changes.
 * Writes a DRAFT (drafts.home), after a backup of the published homepage in ../reference/.
 *
 *   npx sanity exec scripts/closing-band-hero-style.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  const draft = await client.fetch(`*[_id == "drafts.home"][0]._id`)
  if (draft) throw new Error('drafts.home already exists: stop, nothing changed')

  const home = await client.getDocument('home')
  if (!home) throw new Error('home not found')

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-${stamp}.json`, JSON.stringify(home, null, 2))

  const index = home.sections.findIndex((s: any) => s.label === 'Closing call to action')
  const section = home.sections[index]
  if (!section) throw new Error('section "Closing call to action" not found')
  const [columns] = section.content
  if (section.content.length !== 1 || columns._type !== 'columns' || columns.column1?.length !== 2 || columns.column2?.length !== 1)
    throw new Error('the closing section is not in the expected shape')
  const [heading, text] = columns.column1
  const [button] = columns.column2
  if (heading.style !== 'h4' || text.style !== 'normal' || !button.markDefs?.some((d: any) => d._type === 'link' && d.asButton))
    throw new Error('the closing section content is not in the expected shape')

  const {compact, ...settings} = section
  const closing = {
    ...settings,
    closing: true,
    content: [
      {...heading, style: 'h2'},
      text,
      {
        ...button,
        style: 'normal',
        markDefs: button.markDefs.map((d: any) => (d._type === 'link' && d.asButton ? {...d, buttonSize: 'large'} : d)),
      },
    ],
  }

  const sections = [...home.sections]
  sections[index] = closing
  const {_rev, _updatedAt, _createdAt, _system, ...rest} = home as any
  await client.create({...rest, _id: 'drafts.home', sections})
  console.log('Draft written:', JSON.stringify(closing, null, 2))
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
