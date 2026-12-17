/**
 * One-off: email links open with a subject line already filled in (Home, Learn with us, About,
 * Okaloa Flowlab). Sets the "Email subject" of specific links (by their key, checked against the
 * link text and address), and checks the Learn with us coaches button. Nothing else changes.
 * Links not listed here (e.g. About "Let's talk →" in section 04, the /training and /workshop
 * pages) are left alone.
 *
 * Saves each changed page as a DRAFT; the published documents are not touched.
 * Backs up the published documents to ../reference/ first. Stops if any of these pages has a draft.
 *
 *   PREVIEW_OUT=/path/dir npx sanity exec scripts/email-subjects.ts --with-user-token
 *   npx sanity exec scripts/email-subjects.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})

// page id → [link key, link text (as typed in Sanity), new subject]
const CHANGES: Record<string, [string, string, string][]> = {
  home: [
    ['5c1e659a2982', 'Try it with your team', 'Try de-risking with my company'],
    ['15334ab709fd', 'Let’s talk', 'De-risking interest'],
  ],
  learnWithUs: [['9834c832ff98', "Let's talk", 'Inquiry to start with de-risking for in-company']],
  about: [['6cefd43334b5', "Let's talk", "Let's talk"]],
  flowlab: [['a4caff293fff', 'Get in touch', 'Interest in Okaloa Flowlab']],
}
const COACHES_SUBJECT = 'Inquiry to start with de-risking'

/** Calls cb for every object in the value (depth first). */
function each(v: any, cb: (o: any) => void) {
  if (Array.isArray(v)) return v.forEach((x) => each(x, cb))
  if (v && typeof v === 'object') {
    cb(v)
    Object.values(v).forEach((x) => each(x, cb))
  }
}

async function main() {
  const ids = Object.keys(CHANGES)
  const drafts = await client.fetch(`*[_id in $ids]._id`, {ids: ids.map((id) => `drafts.${id}`)})
  if (drafts.length) throw new Error(`Drafts exist (${drafts.join(', ')}): stop, nothing changed`)
  const docs: any[] = await client.fetch(`*[_id in $ids]`, {ids})
  if (docs.length !== ids.length) throw new Error('Not all pages found: stop, nothing changed')

  const results = docs.map((doc) => {
    const copy = structuredClone(doc)
    for (const [key, label, subject] of CHANGES[doc._id]) {
      let found = 0
      each(copy, (o) => {
        if (o._type !== 'block') return
        const def = (o.markDefs || []).find((m: any) => m._key === key)
        if (!def) return
        const text = (o.children || []).filter((c: any) => (c.marks || []).includes(key)).map((c: any) => c.text).join('')
        if (def._type !== 'link' || !/mailto:|@/.test(def.href || '') || text.trim() !== label) {
          throw new Error(`${doc._id}: link ${key} is not "${label}" (found "${text}", ${def.href}): stop, nothing changed`)
        }
        def.subject = subject
        found++
      })
      if (found !== 1) throw new Error(`${doc._id}: link "${label}" found ${found} times: stop, nothing changed`)
    }
    if (doc._id === 'learnWithUs') {
      const cta = (copy.sections || []).find((s: any) => s?.closing)?.secondaryCta
      if (cta?.subject !== COACHES_SUBJECT) throw new Error(`learnWithUs: coaches button subject is "${cta?.subject}"`)
      console.log(`learnWithUs: coaches button subject already "${COACHES_SUBJECT}"`)
    }
    const {_rev, _createdAt, _updatedAt, ...rest} = copy
    return {doc, draft: {...rest, _id: `drafts.${doc._id}`}}
  })

  if (process.env.PREVIEW_OUT) {
    for (const {draft} of results) writeFileSync(`${process.env.PREVIEW_OUT}/${draft._id}.json`, JSON.stringify(draft, null, 2))
    console.log(`Previews written to ${process.env.PREVIEW_OUT}; nothing changed in Sanity`)
    return
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  for (const {doc} of results) {
    const backup = `../reference/backup-${doc._id.toLowerCase()}-${stamp}.json`
    writeFileSync(backup, JSON.stringify(doc, null, 2))
    console.log(`Backup: ${backup}`)
  }
  const tx = client.transaction()
  for (const {draft} of results) tx.create(draft)
  await tx.commit()
  console.log(`Drafts created: ${results.map((r) => r.draft._id).join(', ')}; the published pages are unchanged`)
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
