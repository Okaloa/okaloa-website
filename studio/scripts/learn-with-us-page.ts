/**
 * One-off: content for the Learn with us page, built like the About page (Hero + Sections).
 * Replaces the test content of the published Learn with us document (backed up beforehand in
 * ../reference/backup-learnwithus-2026-12-16T14-53-42-150Z.json; this script makes another backup).
 * The image in section 03 is left empty: the user may add an illustration later.
 *
 *   PREVIEW_OUT=/path/lwu.json npx sanity exec scripts/learn-with-us-page.ts --with-user-token
 *     writes the new document to a file only (nothing changes in Sanity)
 *   npx sanity exec scripts/learn-with-us-page.ts --with-user-token
 *     patches the published Learn with us document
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


const lead = (text: string) => block('lead', [text])

const trainingCard = (label: string, title: string, tagline: string, text: string, forLine: string) => [
  {
    _key: key(),
    _type: 'box',
    background: 'white',
    topBorder: 'red',
    card: true,
    rounded: true,
    content: [
      block('label', [label]),
      block('h3', [title]),
      block('normal', [{text: tagline, marks: ['#0', 'semibold']}], [red]),
      block('normal', [text]),
      {_key: key(), _type: 'separator', style: 'thin'},
      block('normal', [forLine]),
    ],
  },
]

const hero = {
  _type: 'heroSection',
  content: [
    block(
      'h2',
      [
        {text: 'De-risking is a capability.\n', marks: ['#1']},
        {text: 'Not a toolkit to apply, but a way of seeing to develop.', marks: ['#0', '#1']},
      ],
      [red, {_type: 'lineSpacing', spacing: 'snug'}]
    ),
  ],
}

const sections = [
  section('01 — How you learn de-risking', 'white', [
    block('h3', ['Two ways of learning.']),
    block('h3', [{text: 'Each makes the other stronger.', marks: ['#0']}], [red]),
    lead(
      "What if some of the risks you accept as inevitable don't have to be? Learning to see them, and to do something about them, takes time and practice. That's why we combine group learning with learning by doing. Together, they build the capability that a healthy risk culture grows from."
    ),
    {
      _key: key(),
      _type: 'infinityLoop',
      leftTitle: 'Group learning',
      leftText: 'Understand how risk develops and explore how to design work so it produces less of it.',
      leftColor: 'okaloa-blue',
      rightTitle: 'Learning by doing',
      rightText: 'Deepen your understanding and develop your de-risking instinct in your own work.',
      rightColor: 'okaloa-green',
    },
    block(
      'center',
      [{text: 'Group learning gives you the concepts and a shared language. Learning by doing turns them into judgement in your own work.', marks: ['strong', '#0']}],
      [{_type: 'textColor', color: 'dark'}]
    ),
  ]),
  section('02 — Group learning', 'lightGrey', [
    block('h3', ['Learning together, across roles.']),
    block('h3', [{text: 'Building a shared language for risk.', marks: ['#0']}], [red]),
    lead(
      'Through exercises, real field accounts and discussion, you discover how risk develops and how the way work is organised can prevent it, together with the people you work with.'
    ),
    columns(
      2,
      'top',
      trainingCard(
        'Training · 2 days',
        'De-risking foundations',
        'Understand how risk develops.',
        'Why do initiatives run into trouble, even when everyone seems to be doing the right things? Starting from an initiative you imagine has failed, and from real field accounts, you trace problems back to the assumptions and decisions behind them, and learn to challenge those before they become hard to reverse.',
        'For everyone involved in making initiatives succeed, from strategy to execution.'
      ),
      trainingCard(
        'Training · 2 days',
        'De-risking by design',
        'Design work that produces less risk.',
        'How work is organised shapes the risks an initiative faces. You compare different ways of organising the same work, weigh their trade-offs, and learn how to help others change established ways of working.',
        'For coaches and others who help teams and organisations improve how work gets done. Follows De-risking foundations.'
      )
    ),
  ]),
  section('03 — Learning by doing', 'white', [
    columns(
      2,
      'middle',
      intro(
        "A healthy risk culture isn't built in a training room.",
        'It grows in everyday work.',
        "It develops when people start making different choices in their daily work. That's why we work alongside you, in practice and with guidance, on your own initiatives: spotting risks early, rethinking how work is organised and putting de-risking into practice. Over time, de-risking becomes less something you consciously apply and more a natural part of how your organisation works."
      ),
      [image('Illustration: learning by doing')]
    ),
  ]),
  section('04 — Practical information', 'lightGrey', [
    ...intro(
      'In your organisation,',
      'with the right people in the room.',
      "Our trainings are delivered in-company and in person, tailored to your organisation's context. We recommend bringing together a cross-section of your organisation: people from different roles and levels who work on the same initiatives. Risk rarely sits in one place, and different perspectives reveal what no single role can see on its own."
    ),
  ]),
  section(
    'Closing call to action',
    'dark',
    [
      block('h2', ['Interested in one of these trainings?']),
      block('normal', [{text: "Get in touch and we'll explore what fits your organisation.", marks: ['#0']}], [{_type: 'fontSize', pixels: 20}]),
      block('normal', [{text: "Let's talk", marks: ['#0']}], [{_type: 'link', href: CONTACT, asButton: true, buttonSize: 'large'}]),
    ],
    {closing: true, hideLabel: true}
  ),
]

async function main() {
  const out = process.env.PREVIEW_OUT
  if (await client.fetch(`*[_id == "drafts.learnWithUs"][0]._id`)) throw new Error('drafts.learnWithUs exists: stop, nothing changed')
  const doc = await client.getDocument('learnWithUs')
  if (!doc) throw new Error('learnWithUs not found')
  if (doc.hero || (doc.sections || []).length !== 1 || doc.sections[0].label)
    throw new Error('Learn with us is no longer the single test section: stop, nothing changed')

  if (out) {
    writeFileSync(out, JSON.stringify({...doc, hero, sections}, null, 2))
    console.log('Preview written to', out)
    return
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-learnwithus-${stamp}.json`, JSON.stringify(doc, null, 2))
  await client.patch('learnWithUs').ifRevisionId(doc._rev).set({hero, sections}).commit()
  console.log('Hero and sections written to the published Learn with us page')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
