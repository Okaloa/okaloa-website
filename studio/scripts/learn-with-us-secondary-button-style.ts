/**
 * One-off: Learn with us, closing band: the "Get in touch →" button of the Secondary call to action
 * gets Button style "Secondary on dark" (white outline). Nothing else changes.
 *
 * Saves the result as a DRAFT (drafts.learnWithUs); the published document is not touched.
 * Backs up the published document to ../reference/ first. Stops if a draft already exists.
 *
 *   PREVIEW_OUT=/path/lwu.json npx sanity exec scripts/learn-with-us-secondary-button-style.ts --with-user-token
 *   npx sanity exec scripts/learn-with-us-secondary-button-style.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

async function main() {
  if (await client.fetch(`*[_id == "drafts.learnWithUs"][0]._id`)) {
    throw new Error('drafts.learnWithUs already exists: stop, nothing changed')
  }
  const doc = await client.fetch(`*[_id == "learnWithUs"][0]`)
  if (!doc) throw new Error('learnWithUs not found')

  const sections = structuredClone(doc.sections || [])
  const closing = sections.filter((s: any) => s?.closing)
  if (closing.length !== 1) throw new Error(`Expected one closing band, found ${closing.length}: stop, nothing changed`)
  if (!closing[0].secondaryCta) throw new Error('The closing band has no Secondary call to action: stop, nothing changed')
  closing[0].secondaryCta = {...closing[0].secondaryCta, buttonStyle: 'secondaryOnDark'}

  const {_rev, _createdAt, _updatedAt, ...rest} = doc
  const draft = {...rest, _id: 'drafts.learnWithUs', sections}

  if (process.env.PREVIEW_OUT) {
    writeFileSync(process.env.PREVIEW_OUT, JSON.stringify(draft, null, 2))
    console.log(`Preview written to ${process.env.PREVIEW_OUT}; nothing changed in Sanity`)
    return
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backup = `../reference/backup-learnwithus-${stamp}.json`
  writeFileSync(backup, JSON.stringify(doc, null, 2))
  console.log(`Backup: ${backup}`)
  await client.create(draft)
  console.log('Draft drafts.learnWithUs created; the published page is unchanged')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
