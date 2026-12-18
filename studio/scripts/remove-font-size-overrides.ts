/**
 * One-off: removes every Font Size set on text (the "fontSize" annotation) on Home, Learn with us,
 * In practice, About and Okaloa Flowlab, so the sizes follow the site style guide
 * (../reference/typography.md). Nothing else in the text changes.
 *
 * PUBLISHES directly (patches the published documents). Backs them up to ../reference/ first.
 * Stops if any of these pages has an unpublished draft.
 *
 *   DRY_RUN=1 npx sanity exec scripts/remove-font-size-overrides.ts --with-user-token   (only counts)
 *   npx sanity exec scripts/remove-font-size-overrides.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const IDS = ['home', 'learnWithUs', 'inPractice', 'about', 'flowlab']

/** Removes fontSize mark definitions (and the marks that point to them) from every text block. */
function strip(node: any, found: string[]): any {
  if (Array.isArray(node)) return node.map((n) => strip(n, found))
  if (!node || typeof node !== 'object') return node
  if (node._type === 'block' && Array.isArray(node.markDefs)) {
    const removed = new Set(node.markDefs.filter((d: any) => d._type === 'fontSize').map((d: any) => d._key))
    if (removed.size === 0) return node
    found.push(`${node.style}: ${(node.children || []).map((c: any) => c.text).join('').slice(0, 50)}`)
    return {
      ...node,
      markDefs: node.markDefs.filter((d: any) => !removed.has(d._key)),
      children: (node.children || []).map((c: any) =>
        c.marks ? {...c, marks: c.marks.filter((m: string) => !removed.has(m))} : c
      ),
    }
  }
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, k.startsWith('_') ? v : strip(v, found)]))
}

async function main() {
  const docs: any[] = []
  for (const id of IDS) {
    if (await client.getDocument(`drafts.${id}`)) throw new Error(`${id} has an unpublished draft: stop, nothing changed`)
    const doc = await client.getDocument(id)
    if (!doc) throw new Error(`${id} not found: stop, nothing changed`)
    docs.push(doc)
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  if (!process.env.DRY_RUN) {
    writeFileSync(`../reference/backup-font-sizes-${stamp}.json`, JSON.stringify(docs, null, 2))
    console.log(`Backup: ../reference/backup-font-sizes-${stamp}.json`)
  }

  let total = 0
  const tx = client.transaction()
  for (const doc of docs) {
    const found: string[] = []
    const hero = strip(doc.hero, found)
    const sections = strip(doc.sections, found)
    total += found.length
    console.log(`${doc._id}: ${found.length} blocks`)
    found.forEach((f) => console.log(`  - ${f}`))
    if (found.length) tx.patch(doc._id, (p) => p.ifRevisionId(doc._rev).set({hero, sections}))
  }
  console.log(`Total: ${total} blocks`)
  if (process.env.DRY_RUN) return
  await tx.commit()
  console.log('Published')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
