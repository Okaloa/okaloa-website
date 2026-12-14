/**
 * One-off: the hero no longer makes its buttons larger by itself, so the "Discover how"
 * button in the homepage hero gets Button size "Large" (exactly its previous size).
 * Saves a backup of the hero first; fails without changes if a draft exists.
 *
 *   npx sanity exec scripts/hero-button-large.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  const draft = await client.fetch(`*[_id == "drafts.home"][0]._id`)
  if (draft) throw new Error('drafts.home exists: publish or discard it first, nothing changed')

  const home = await client.getDocument('home')
  if (!home?.hero) throw new Error('home hero not found')

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-hero-${stamp}.json`, JSON.stringify(home.hero, null, 2))

  const set: Record<string, string> = {}
  for (const block of home.hero.content || []) {
    for (const def of block.markDefs || []) {
      if (def._type === 'link' && def.asButton && !def.buttonSize) {
        const text = (block.children || []).map((c: any) => c.text).join('')
        console.log(`"${text}" → Large`)
        set[`hero.content[_key=="${block._key}"].markDefs[_key=="${def._key}"].buttonSize`] = 'large'
      }
    }
  }
  if (Object.keys(set).length === 0) return console.log('nothing to change')

  await client.patch('home').ifRevisionId(home._rev).set(set).commit()
  console.log('saved; backup in reference/')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
