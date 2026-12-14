/**
 * One-off: remove empty paragraphs that sit directly before or after a Columns block
 * in the homepage sections (published document "home"). Saves a backup of all
 * sections in reference/ first. Fails without changing anything if a draft exists
 * or if the document changed in the meantime.
 *
 *   npx sanity exec scripts/remove-empty-paragraphs-around-columns.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

const isEmptyParagraph = (block: any) =>
  block?._type === 'block' &&
  !block.listItem &&
  !(block.children || []).some((child: any) => (child?.text || '').trim())

async function main() {
  const draft = await client.fetch(`*[_id == "drafts.home"][0]._id`)
  if (draft) throw new Error('drafts.home exists: publish or discard it first, nothing changed')

  const home = await client.getDocument('home')
  if (!home) throw new Error('home not found')

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-sections-${stamp}.json`, JSON.stringify(home.sections, null, 2))

  const unset: string[] = []
  for (const section of home.sections || []) {
    const content = section.content || []
    content.forEach((block: any, i: number) => {
      const nextToColumns = content[i - 1]?._type === 'columns' || content[i + 1]?._type === 'columns'
      if (isEmptyParagraph(block) && nextToColumns) {
        console.log(`remove empty paragraph in "${section.label}" (${block._key})`)
        unset.push(`sections[_key=="${section._key}"].content[_key=="${block._key}"]`)
      }
    })
  }
  if (unset.length === 0) return console.log('nothing to remove')

  await client.patch('home').ifRevisionId(home._rev).unset(unset).commit()
  console.log(`removed ${unset.length}; backup saved in reference/`)
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
