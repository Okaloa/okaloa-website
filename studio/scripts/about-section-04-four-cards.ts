/**
 * One-off: About, section 04 "What we do": the two cards ("Learn with us", "Work with us") become
 * four cards, two by two (two Columns blocks of two), with the card Accent "Left" (red line on the
 * left side). Below them a sentence and the link "Discover how we can help you →" to /learn-with-us.
 * The label, headings and lead text above the cards stay as they are.
 *
 * Works on the DRAFT: if About already has a draft (e.g. with other unpublished changes), that draft
 * is changed; otherwise a draft is made from the published page. Nothing is published.
 * Backs up the published page (and the draft, if any) to ../reference/ first.
 *
 *   PREVIEW_OUT=/path/about.json npx sanity exec scripts/about-section-04-four-cards.ts --with-user-token
 *   npx sanity exec scripts/about-section-04-four-cards.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')
const text = (b: any) => (b?.children || []).map((c: any) => c.text || '').join('')

const block = (style: string, t: string, marks: string[] = [], markDefs: any[] = []) => ({
  _key: key(),
  _type: 'block',
  style,
  markDefs,
  children: [{_key: key(), _type: 'span', marks, text: t}],
})

const card = (heading: string, body: string) => ({
  _key: key(),
  _type: 'box',
  background: 'white',
  topBorder: 'red',
  accent: 'left',
  card: true,
  rounded: true,
  content: [block('h3', heading), block('normal', body)],
})

const row = (a: any, b: any) => ({
  _key: key(),
  _type: 'columns',
  columnCount: 2,
  widths: 'equal',
  verticalAlign: 'top',
  column1: [a],
  column2: [b],
})

function newBlocks() {
  const link = {_key: key(), _type: 'link', linkType: 'page', page: '/learn-with-us'}
  return [
    row(
      card(
        'Hands-on, from day one.',
        'In our trainings, we work on real situations, ideally your own initiatives, so what you learn is usable the next morning.'
      ),
      card(
        'Built on years in the field.',
        'Our exercises and examples come from years of working alongside teams in very different organisations.'
      )
    ),
    row(
      card(
        'Shaped around the people in the room.',
        'No off-the-shelf training, no slide marathon. Each training is tailored to your organisation and shaped by the questions and challenges participants bring, so they learn from each other as much as from us.'
      ),
      card(
        'Thinking with you, not for you.',
        'When we work alongside you on your own initiatives, we help you find your own answers instead of imposing ours.'
      )
    ),
    block('normal', 'We bring this approach to life through training and hands-on guidance on your own initiatives.'),
    block('normal', 'Discover how we can help you →', [link._key], [link]),
  ]
}

async function main() {
  // getDocument also returns drafts (a query with this API version only sees published documents)
  const published = await client.getDocument('about')
  if (!published) throw new Error('about not found')
  const draft = await client.getDocument('drafts.about')
  const base = draft || published

  const sections = structuredClone(base.sections || [])
  const s04 = sections.find((s: any) => s?.label?.startsWith('04'))
  if (!s04) throw new Error('Section 04 not found')
  const content = s04.content || []
  const i = content.findIndex((b: any) => b._type === 'columns')
  const cols = content[i]
  const headings = [...(cols?.column1 || []), ...(cols?.column2 || [])]
    .flatMap((box: any) => (box.content || []).filter((b: any) => b.style === 'h3').map(text))
  if (i < 0 || headings.join('|') !== 'Learn with us|Work with us') {
    throw new Error(`Section 04 does not have the two expected cards (found: ${headings.join(', ')}): stop, nothing changed`)
  }
  // Replace the Columns block and anything after it (empty paragraphs) with the new blocks
  const after = content.slice(i + 1)
  if (after.some((b: any) => b._type !== 'block' || text(b).trim())) {
    throw new Error('Section 04 has content after the cards: stop, nothing changed')
  }
  s04.content = [...content.slice(0, i), ...newBlocks()]

  if (process.env.PREVIEW_OUT) {
    writeFileSync(process.env.PREVIEW_OUT, JSON.stringify({...base, sections}, null, 2))
    console.log(`Preview written to ${process.env.PREVIEW_OUT} (based on ${base._id}); nothing changed in Sanity`)
    return
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-about-${stamp}.json`, JSON.stringify(published, null, 2))
  console.log(`Backup: ../reference/backup-about-${stamp}.json`)
  if (draft) {
    writeFileSync(`../reference/backup-about-draft-${stamp}.json`, JSON.stringify(draft, null, 2))
    console.log(`Backup: ../reference/backup-about-draft-${stamp}.json`)
    await client.patch('drafts.about').ifRevisionId(draft._rev).set({sections}).commit()
    console.log('Existing draft drafts.about updated; the published page is unchanged')
  } else {
    const {_rev, _createdAt, _updatedAt, ...rest} = published
    await client.create({...rest, _id: 'drafts.about', sections})
    console.log('Draft drafts.about created; the published page is unchanged')
  }
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
