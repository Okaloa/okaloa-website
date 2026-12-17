/**
 * One-off: Learn with us, the illustrations in section 01 ("Group learning ∞ Learning by doing") and
 * section 03 ("Learning by doing") are replaced by versions with a transparent background (made from
 * the originals, same size; files in ../reference/illustrations-transparent/). Alt texts and all
 * other image settings stay as they are.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Learn with us has an unpublished draft or the images are not the expected ones.
 *
 *   npx sanity exec scripts/learn-with-us-transparent-illustrations.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {readFileSync, writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

const DIR = '../reference/illustrations-transparent'
const REPLACE: Record<string, string> = {
  'image-a5b0f2cd02290c3793507b0fdfa2392c210bc21c-1902x827-png': 'learn-with-us-01-scene-txt-transparent.png',
  'image-6b345e6a6402aff9e983929b3067d14ad058a6e5-1448x1086-png': 'learn-with-us-03-patrick-transparent.png',
}

/** Calls cb for every object in the value (depth first). */
function each(v: any, cb: (o: any) => void) {
  if (Array.isArray(v)) return v.forEach((x) => each(x, cb))
  if (v && typeof v === 'object') {
    cb(v)
    Object.values(v).forEach((x) => each(x, cb))
  }
}

async function main() {
  // getDocument also returns drafts (a query with this API version only sees published documents)
  if (await client.getDocument('drafts.learnWithUs')) {
    throw new Error('Learn with us has an unpublished draft: stop, nothing changed')
  }
  const doc = await client.getDocument('learnWithUs')
  if (!doc) throw new Error('learnWithUs not found')

  const sections = structuredClone(doc.sections || [])
  const found: Record<string, any[]> = {}
  each(sections, (o) => {
    if (o._type === 'imageBlock' && REPLACE[o.asset?._ref]) (found[o.asset._ref] ||= []).push(o)
  })
  for (const ref of Object.keys(REPLACE)) {
    if (found[ref]?.length !== 1) throw new Error(`Expected the image ${ref} once, found ${found[ref]?.length || 0}: stop`)
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-learnwithus-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-learnwithus-${stamp}.json`)

  for (const [ref, file] of Object.entries(REPLACE)) {
    const asset = await client.assets.upload('image', readFileSync(`${DIR}/${file}`), {filename: file})
    const block = found[ref][0]
    block.asset = {_type: 'reference', _ref: asset._id}
    console.log(`${file} → ${asset._id} (alt kept: ${JSON.stringify(block.alt || '')})`)
  }

  await client.patch('learnWithUs').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
