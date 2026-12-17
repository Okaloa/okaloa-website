/**
 * One-off: Learn with us, the block for independent coaches and consultants moves from section 04
 * to the closing band, which then shows in two parts (content only; the layout is in the code).
 *   - Section 04 "Practical information": removes the "Working independently?" card.
 *   - Closing band: fills in its "Secondary call to action" (heading, text, button label, email,
 *     subject). The main call to action (the band's Content) is left as it is.
 *
 * Saves the result as a DRAFT (drafts.learnWithUs); the published document is not touched.
 * Backs up the published document to ../reference/ first. Stops if a draft already exists.
 *
 *   PREVIEW_OUT=/path/lwu.json npx sanity exec scripts/learn-with-us-closing-split.ts --with-user-token
 *   npx sanity exec scripts/learn-with-us-closing-split.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const text = (b: any) => (b?.children || []).map((c: any) => c.text || '').join('')

const SECONDARY_CTA = {
  title: 'Working independently?',
  text:
    "Are you a coach or consultant curious about de-risking? Whether you'd like to join a public training, " +
    "bring de-risking to your clients or explore ways of working together, we'd love to hear from you.",
  linkTitle: 'Get in touch →',
  email: 'info@okaloa.com',
  subject: 'Inquiry to start with de-risking',
}

async function main() {
  if (await client.fetch(`*[_id == "drafts.learnWithUs"][0]._id`)) {
    throw new Error('drafts.learnWithUs already exists: stop, nothing changed')
  }
  const doc = await client.fetch(`*[_id == "learnWithUs"][0]`)
  if (!doc) throw new Error('learnWithUs not found')

  const sections = structuredClone(doc.sections || [])

  // Section 04: take out the coaches card (directly in the section, or in a Columns block of its own)
  const s04 = sections.find((s: any) => s?.label?.startsWith('04'))
  if (!s04) throw new Error('Section 04 not found')
  const isCoachesCard = (b: any) =>
    b?._type === 'box' && (b.content || []).some((x: any) => text(x).startsWith('Working independently'))
  const before = (s04.content || []).length
  s04.content = (s04.content || []).filter(
    (b: any) => !isCoachesCard(b) && !(b._type === 'columns' && (b.column1 || []).some(isCoachesCard))
  )
  if (s04.content.length !== before - 1) throw new Error('Expected exactly one coaches card in section 04: stop, nothing changed')

  // Closing band: the secondary call to action
  const closing = sections.filter((s: any) => s?.closing)
  if (closing.length !== 1) throw new Error(`Expected one closing band, found ${closing.length}: stop, nothing changed`)
  closing[0].secondaryCta = SECONDARY_CTA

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
