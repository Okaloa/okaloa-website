/**
 * One-off: sets the new "Show this page" checkbox (showOnWebsite) on every page document, so the
 * pages that are live stay visible: on for Learn with us, De-risking, Okaloa Flowlab and About,
 * off for In practice. Only this one field is set, in the published document and, when there is
 * one, in its unpublished draft (so publishing the draft later keeps the value). Nothing else changes.
 * Skips a document that already has the field.
 *
 *   npx sanity exec scripts/page-visibility-defaults.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-07-01'})

const VALUES: Record<string, boolean> = {
  learnWithUs: true,
  deRiskingPoster: true,
  flowlab: true,
  about: true,
  inPractice: false,
}

async function main() {
  for (const [id, show] of Object.entries(VALUES)) {
    for (const docId of [id, `drafts.${id}`]) {
      const doc = await client.getDocument(docId)
      if (!doc) continue
      if (typeof doc.showOnWebsite === 'boolean') {
        console.log(`${docId}: already ${doc.showOnWebsite ? 'on' : 'off'}, left as is`)
        continue
      }
      await client.patch(docId).set({showOnWebsite: show}).commit()
      console.log(`${docId}: set ${show ? 'on' : 'off'}`)
    }
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
