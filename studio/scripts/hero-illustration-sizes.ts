/**
 * One-off: the hero illustration gets the image size options (Width, Alignment, Mobile width).
 * Learn with us keeps its current look: Full, Center, Full on phones (what it showed without a
 * choice). Okaloa Flowlab: Medium, Center (Mobile width Full).
 *
 * PUBLISHES directly (patches the published documents). Backs both up to ../reference/ first.
 * Stops if either page has an unpublished draft or no hero illustration.
 *
 *   npx sanity exec scripts/hero-illustration-sizes.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const PAGES: Record<string, {width: string; alignment: string; mobileWidth: string}> = {
  learnWithUs: {width: 'full', alignment: 'center', mobileWidth: 'full'},
  flowlab: {width: 'medium', alignment: 'center', mobileWidth: 'full'},
}

async function main() {
  const docs: any[] = []
  for (const id of Object.keys(PAGES)) {
    // getDocument also returns drafts (a query with this API version only sees published documents)
    if (await client.getDocument(`drafts.${id}`)) throw new Error(`${id} has an unpublished draft: stop, nothing changed`)
    const doc = await client.getDocument(id)
    if (!doc?.hero?.illustration?.asset) throw new Error(`${id} has no hero illustration: stop, nothing changed`)
    docs.push(doc)
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  for (const doc of docs) {
    writeFileSync(`../reference/backup-${doc._id.toLowerCase()}-${stamp}.json`, JSON.stringify(doc, null, 2))
    console.log(`Backup: ../reference/backup-${doc._id.toLowerCase()}-${stamp}.json`)
  }
  for (const doc of docs) {
    const o = PAGES[doc._id]
    await client
      .patch(doc._id)
      .ifRevisionId(doc._rev)
      .set({'hero.illustration.width': o.width, 'hero.illustration.alignment': o.alignment, 'hero.illustration.mobileWidth': o.mobileWidth})
      .commit()
    console.log(`Published: ${doc._id} hero illustration ${o.width}, ${o.alignment}, mobile ${o.mobileWidth}`)
  }
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
