/**
 * One-off: the Learn with us hero illustration is replaced by a version with a fully transparent
 * background, cropped evenly top and bottom (same resolution; file in
 * ../reference/illustrations-transparent/). The alt text stays as it is.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Learn with us has an unpublished draft or the hero image is not the expected one.
 *
 *   npx sanity exec scripts/learn-with-us-hero-illustration-transparent.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {readFileSync, writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const OLD = 'image-86ef2a9ba2138869faa030fcb9611ced48eb077b-1536x1024-png'
const FILE = 'learn-with-us-hero-toolbox-glasses-transparent.png'

async function main() {
  // getDocument also returns drafts (a query with this API version only sees published documents)
  if (await client.getDocument('drafts.learnWithUs')) {
    throw new Error('Learn with us has an unpublished draft: stop, nothing changed')
  }
  const doc = await client.getDocument('learnWithUs')
  if (!doc) throw new Error('learnWithUs not found')
  if (doc.hero?.illustration?.asset?._ref !== OLD) {
    throw new Error(`The hero illustration is not the expected image (${doc.hero?.illustration?.asset?._ref}): stop`)
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-learnwithus-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-learnwithus-${stamp}.json`)

  const asset = await client.assets.upload('image', readFileSync(`../reference/illustrations-transparent/${FILE}`), {filename: FILE})
  await client
    .patch('learnWithUs')
    .ifRevisionId(doc._rev)
    .set({'hero.illustration.asset': {_type: 'reference', _ref: asset._id}})
    .commit()
  console.log(`Published: hero illustration → ${asset._id} (alt kept: ${JSON.stringify(doc.hero.illustration.alt || '')})`)
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
