/**
 * One-off: content for the Okaloa Flowlab page, built like the About and Learn with us pages
 * (Hero + Sections). The old fields stay in the document (read-only in the Studio, no longer shown).
 * The current content was backed up in ../reference/backup-flowlab-2026-12-16T18-58-07-808Z.json;
 * this script makes another backup. Product photos and price buttons are not carried over.
 *
 *   PREVIEW_OUT=/path/flowlab.json npx sanity exec scripts/flowlab-page.ts --with-user-token
 *     writes the new document to a file only (nothing changes in Sanity)
 *   npx sanity exec scripts/flowlab-page.ts --with-user-token
 *     patches the published Flowlab document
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


const strong = (text: string): Span => ({text, marks: ['strong', '#0']})
const plain = (text: string): Span => ({text, marks: ['#0']})

// The existing Flowlab illustration (from the old "About Okaloa Flowlab" section)
const ILLUSTRATION = 'image-97dd47f0270b2a7f7e79e233220a171f1b0dbfd5-2400x1600-png'

/** A white card with a red top line: title, text, a thin line and the price in red. */
const priceCard = (title: string, text: string, price: string) => [
  {
    _key: key(),
    _type: 'box',
    background: 'white',
    topBorder: 'red',
    card: true,
    rounded: true,
    content: [
      block('h3', [title]),
      block('normal', [text]),
      {_key: key(), _type: 'separator', style: 'thin'},
      block('h3', [{text: price, marks: ['#0']}], [red]),
    ],
  },
]

/** Small grey text, e.g. the VAT note under the prices */
const note = (text: string) =>
  block('normal', [{text, marks: ['#0', '#1']}], [{_type: 'textColor', color: 'muted'}, {_type: 'fontSize', pixels: 16}])

const groupLabel = (text: string) => block('label', [{text, marks: ['#0']}], [{_type: 'textColor', color: 'muted'}])

const hero = {
  _type: 'heroSection',
  content: [
    block(
      'h2',
      [
        // The line break sits between the two lines (not inside the first): with such a short first
        // line both would otherwise stay on one line on wide screens
        {text: 'Okaloa Flowlab', marks: ['#1']},
        '\n',
        {text: 'See how work really works.', marks: ['#0', '#1']},
      ],
      [red, {_type: 'lineSpacing', spacing: 'snug'}]
    ),
  ],
}

const sections = [
  section('01 — What it is', 'white', [
    columns(
      2,
      'middle',
      [
        block('h3', ['A simulation of how work flows.']),
        block('h3', [{text: 'Experience it together.', marks: ['#0']}], [red]),
        block(
          'normal',
          [
            strong('Okaloa Flowlab'),
            plain(' is a family of experiential simulations. By experimenting together, participants experience how the system of work shapes '),
            strong('flow'),
            plain(', '),
            strong('collaboration'),
            plain(' and '),
            strong('learning'),
            plain(', and how different ways of organising work lead to different outcomes.'),
          ],
          [body24]
        ),
        block(
          'normal',
          [
            plain('Two simulations: '),
            strong('Team Flow'),
            plain(', at team level, and '),
            strong('Multi-team'),
            plain(', across teams. Both are available as physical material for in-person workshops and as an online version.'),
          ],
          [body24]
        ),
      ],
      [{...image('Illustration of Okaloa Flowlab'), asset: {_type: 'reference', _ref: ILLUSTRATION}}]
    ),
  ]),
  section('02 — Physical material', 'lightGrey', [
    block('h3', ['For in-person workshops.']),
    columns(
      3,
      'top',
      priceCard('Team Flow set', 'Three boards, to run the simulation with three teams in parallel.', '€1,100'),
      priceCard('Multi-team set', 'An add-on to the Team Flow set, to run a multi-team simulation.', '€850'),
      priceCard('Combi pack', 'The Team Flow set and the Multi-team add-on together.', '€1,750')
    ),
    note('All prices exclude VAT and shipping costs. For customers based in Belgium, and for individuals within the EU, 21% Belgian VAT is added.'),
  ]),
  section('03 — Online version', 'white', [
    block('h3', ['Online or in the room,']),
    block('h3', [{text: 'with unlimited sessions.', marks: ['#0']}], [red]),
    groupLabel('Organisations'),
    block('normal', ['For companies and organisations using Okaloa Flowlab internally.']),
    columns(
      2,
      'top',
      priceCard('Basic licence', 'Team Flow only. Unlimited sessions.', '€1,100'),
      priceCard('Advanced licence', 'Team Flow and Multi-team. Unlimited sessions.', '€1,300')
    ),
    groupLabel('Independent professionals'),
    block('normal', ['For self-employed professionals buying in their own name, for their own professional use.']),
    columns(
      2,
      'top',
      priceCard('Basic licence', 'Team Flow only. Unlimited sessions.', '€450'),
      priceCard('Advanced licence', 'Team Flow and Multi-team. Unlimited sessions.', '€750')
    ),
    note('All prices exclude VAT. For customers based in Belgium, and for individuals within the EU, 21% Belgian VAT is added.'),
  ]),
  section(
    'Closing call to action',
    'dark',
    [
      block('h2', ['Want to use Okaloa Flowlab?']),
      block(
        'normal',
        [{text: 'Get in touch to order the physical material or to arrange access to the online version.', marks: ['#0']}],
        [{_type: 'fontSize', pixels: 20}]
      ),
      block('normal', [{text: 'Get in touch', marks: ['#0']}], [{_type: 'link', href: CONTACT, asButton: true, buttonSize: 'large'}]),
    ],
    {closing: true, hideLabel: true}
  ),
]

async function main() {
  const out = process.env.PREVIEW_OUT
  if (await client.fetch(`*[_id == "drafts.flowlab"][0]._id`)) throw new Error('drafts.flowlab exists: stop, nothing changed')
  const doc = await client.getDocument('flowlab')
  if (!doc) throw new Error('flowlab not found')
  if (doc.hero || doc.sections || !doc.aboutFlowlabSection)
    throw new Error('The Flowlab page is no longer the old page: stop, nothing changed')

  if (out) {
    writeFileSync(out, JSON.stringify({...doc, hero, sections}, null, 2))
    console.log('Preview written to', out)
    return
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-flowlab-${stamp}.json`, JSON.stringify(doc, null, 2))
  await client.patch('flowlab').ifRevisionId(doc._rev).set({hero, sections}).commit()
  console.log('Hero and sections written to the published Flowlab page')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
