/**
 * One-off: the failure-chain illustration on Home (Assumption → Decision → Issue → Failure) gets the
 * image option "Reveal animation: Chain reveal". Found by its vertical mobile image, wherever it sits.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Home has an unpublished draft or the image is not found exactly once.
 *
 *   npx sanity exec scripts/home-chain-reveal.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const MOBILE_CHAIN = 'image-a47caa176fdffb8a0ff57283d7d793a51eb392a4-468x2133-png'

function findImages(node: any, found: any[]) {
  if (Array.isArray(node)) node.forEach((n) => findImages(n, found))
  else if (node && typeof node === 'object') {
    if (node._type === 'imageBlock' && node.mobileImage?.asset?._ref === MOBILE_CHAIN) found.push(node)
    Object.entries(node).forEach(([k, v]) => !k.startsWith('_') && findImages(v, found))
  }
}

async function main() {
  if (await client.getDocument('drafts.home')) throw new Error('Home has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('home')
  if (!doc) throw new Error('home not found')

  const sections = structuredClone(doc.sections || [])
  const found: any[] = []
  findImages(sections, found)
  if (found.length !== 1) throw new Error(`Found ${found.length} failure-chain images instead of 1: stop, nothing changed`)
  found[0].animation = 'chain'

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-home-${stamp}.json`)
  await client.patch('home').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published: failure chain has Reveal animation "Chain reveal"')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
