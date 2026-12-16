/**
 * One-off: new content for About section "04 — What we do": heading, red subheading, lead text
 * and two cards (Learn with us, Work with us) instead of three (the Flowlab card goes).
 * Changes only that section's content; stops if a draft exists or the section is not as expected.
 *
 *   PREVIEW_OUT=/path/about.json npx sanity exec scripts/about-section-04.ts --with-user-token
 *     writes the changed About document to a file only (nothing changes in Sanity)
 *   npx sanity exec scripts/about-section-04.ts --with-user-token
 *     patches the published About document (backup in ../reference/ first)
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')
const CONTACT = 'mailto:info@okaloa.com'

type Span = {text: string; marks?: string[]}
type Def = Record<string, any>

/** A paragraph or heading. Marks in a span may name a def by its index in `defs` ("#0", "#1", …). */
function block(style: string, spans: (Span | string)[], defs: Def[] = []) {
  const markDefs = defs.map((d) => ({_key: key(), ...d}))
  return {
    _key: key(),
    _type: 'block',
    style,
    markDefs,
    children: spans.map((s) => {
      const span = typeof s === 'string' ? {text: s} : s
      const marks = (span.marks || []).map((m) => (m.startsWith('#') ? markDefs[Number(m.slice(1))]._key : m))
      return {_key: key(), _type: 'span', marks, text: span.text}
    }),
  }
}

const red = {_type: 'textColor', color: 'brand-red'}
const body24 = {_type: 'fontSize', pixels: 24}

/** Charcoal heading + Okaloa Red subheading + body text (24px), like the homepage sections. */
const intro = (heading: string, subheading: string, body: string) => [
  block('h3', [heading]),
  block('h3', [{text: subheading, marks: ['#0']}], [red]),
  block('normal', [{text: body, marks: ['#0']}], [body24]),
]

const image = (alt: string) => ({_key: key(), _type: 'imageBlock', alt})

const columns = (count: 2 | 3, verticalAlign: string, ...cols: any[][]) => ({
  _key: key(),
  _type: 'columns',
  columnCount: count,
  verticalAlign,
  ...(count === 2 ? {widths: 'equal'} : {}),
  ...Object.fromEntries(cols.map((c, i) => [`column${i + 1}`, c])),
})

const section = (label: string, background: string, content: any[], extra: Def = {}) => ({
  _key: key(),
  _type: 'pageSection',
  label,
  background,
  centred: false,
  ...extra,
  content,
})

const card = (title: string, text: string, linkText: string, link: Def) => [
  {
    _key: key(),
    _type: 'box',
    background: 'white',
    topBorder: 'red',
    card: true,
    rounded: true,
    content: [block('h3', [title]), block('normal', [text]), block('normal', [{text: linkText, marks: ['#0']}], [{_type: 'link', ...link}])],
  },
]

const SECTION = '529376aa8a29'

const content = [
  block('h3', ['We help you see your systemic risk,']),
  block('h3', [{text: 'and build the capability to deal with it.', marks: ['#0']}], [red]),
  block('lead', [
    'Systemic risk is built into the way work is organised, and every organisation has its own. We help you map where it sits, and build the capability you need to bring a healthy risk culture to life.',
  ]),
  columns(
    2,
    'top',
    card(
      'Learn with us',
      'Group learning that builds a shared language for risk: from understanding how risk develops to designing work that produces less of it.',
      'Explore the trainings →',
      {linkType: 'page', page: '/learn-with-us'}
    ),
    card(
      'Work with us',
      'We work alongside you on your own initiatives. Together we look at where the systemic risk sits and how to address it, and along the way, you build the capability to do it yourself.',
      "Let's talk →",
      {href: CONTACT}
    )
  ),
]

async function main() {
  const out = process.env.PREVIEW_OUT
  if (await client.fetch(`*[_id == "drafts.about"][0]._id`)) throw new Error('drafts.about exists: stop, nothing changed')
  const about = await client.getDocument('about')
  const section = about?.sections?.find((s: any) => s._key === SECTION)
  if (!section || section.label !== '04 — What we do') throw new Error('section 04 not found')
  const [h, sub, cols, ...rest] = section.content
  if (rest.length || h?.style !== 'h3' || sub?.style !== 'h3' || cols?._type !== 'columns' || cols.columnCount !== 3)
    throw new Error('section 04 is not in the expected shape: stop, nothing changed')

  const sections = about.sections.map((s: any) => (s._key === SECTION ? {...s, content} : s))
  if (out) {
    writeFileSync(out, JSON.stringify({...about, sections}, null, 2))
    console.log('Preview written to', out)
    return
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-about-${stamp}.json`, JSON.stringify(about, null, 2))
  await client.patch('about').ifRevisionId(about._rev).set({[`sections[_key=="${SECTION}"].content`]: content}).commit()
  console.log('Section 04 updated on the published About page')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
