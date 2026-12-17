/**
 * One-off: Learn with us gets the Grey hero (illustration and alt text kept), a line break in the
 * red hero line after "Not a toolkit to apply.", and section backgrounds starting with white again
 * after the grey hero: 01 white, 02 grey, 03 white, 04 grey. The closing band stays dark.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if Learn with us has an unpublished draft or the content is not as expected.
 *
 *   npx sanity exec scripts/learn-with-us-hero-grey.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'

const client = getCliClient({apiVersion: '2025-07-01'})
const RED_OLD = 'Not a toolkit to apply. A way of seeing.'
const RED_NEW = 'Not a toolkit to apply.\nA way of seeing.'

async function main() {
  // getDocument also returns drafts (a query with this API version only sees published documents)
  if (await client.getDocument('drafts.learnWithUs')) {
    throw new Error('Learn with us has an unpublished draft: stop, nothing changed')
  }
  const doc = await client.getDocument('learnWithUs')
  if (!doc) throw new Error('learnWithUs not found')

  const hero = structuredClone(doc.hero)
  if (!hero?.illustration?.asset) throw new Error('The hero has no illustration: stop, nothing changed')
  const spans = (hero.content || []).flatMap((b: any) => b.children || [])
  const red = spans.filter((c: any) => c.text === RED_OLD)
  if (red.length !== 1) throw new Error(`Expected the red line "${RED_OLD}" once, found ${red.length}: stop`)
  red[0].text = RED_NEW
  hero.style = 'grey'

  const sections = structuredClone(doc.sections || [])
  const numbered = sections.filter((s: any) => !s.closing)
  numbered.forEach((s: any, i: number) => {
    if (!['white', 'lightGrey'].includes(s.background)) {
      throw new Error(`Section "${s.label}" has background "${s.background}": stop, nothing changed`)
    }
    s.background = i % 2 === 0 ? 'white' : 'lightGrey'
  })
  console.log(numbered.map((s: any) => `${s.label}: ${s.background}`).join('\n'))

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-learnwithus-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-learnwithus-${stamp}.json`)
  await client.patch('learnWithUs').ifRevisionId(doc._rev).set({hero, sections}).commit()
  console.log('Published: hero style grey, line break in the red line, backgrounds white first')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
