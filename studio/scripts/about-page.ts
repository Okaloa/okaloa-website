/**
 * One-off: content for the new About page, built like the Homepage (Hero + Sections).
 * Only adds the fields `hero` and `sections` to the published About document; the old
 * fields (aboutTitle, aboutSection) stay as they are, so the live site is unchanged until the
 * new code is deployed. Image blocks are left empty: the user uploads the illustrations.
 *
 *   PREVIEW_OUT=/path/about.json npx sanity exec scripts/about-page.ts --with-user-token
 *     writes the new About document to a file only (nothing changes in Sanity)
 *   npx sanity exec scripts/about-page.ts --with-user-token
 *     patches the published About document (stops when it already has hero or sections)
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

const portrait = (name: string, linkedin: string) => [
  image(`Illustrated portrait of ${name}`),
  block(
    'normal',
    [{text: name, marks: ['strong']}, '\n', {text: 'LinkedIn →', marks: ['#0']}],
    [{_type: 'link', href: linkedin, blank: true}]
  ),
]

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

const hero = {
  _type: 'heroSection',
  content: [
    block(
      'h2',
      [
        {text: "We didn't set out to invent de-risking.\n", marks: ['#1']},
        {text: 'We kept running into it.', marks: ['#0', '#1']},
      ],
      [red, {_type: 'lineSpacing', spacing: 'snug'}]
    ),
  ],
}

const sections = [
  section('01 — Where we come from', 'white', [
    ...intro(
      'We started where many did: with agile.',
      'Then we noticed what got lost along the way.',
      "Since 2012, we've worked with organisations on lean-agile coaching, organisational learning and new ways of working. Agile was born to tackle very real problems: projects delivering late, solutions that missed users' needs, integration issues found when they were already expensive to fix. But as agile spread, the attention shifted to methods, practices and transformations. Dealing with the risks behind those failures quietly moved into the background."
    ),
  ]),
  section('02 — What we saw', 'lightGrey', [
    columns(
      2,
      'middle',
      [
        ...intro(
          "The problem wasn't the practices.",
          'It was the system of work itself.',
          'The way work is organised decides which risks build up, and how late they surface. Just as quality has to be built into the system, so does dealing with risk.'
        ),
        // Highlighted block with a red line on the left (text style "Quote")
        block(
          'blockquote',
          [
            "That's what we now call de-risking:\n",
            {text: 'Re-design the work that produces the risk, instead of managing the risk it produces.', marks: ['strong', '#0']},
          ],
          [red]
        ),
      ],
      [image('Illustration: what we saw')]
    ),
  ]),
  section('03 — Who we are', 'white', [
    ...intro(
      'We are Patrick Steyaert and Arlette Vercammen.',
      'Most of the time, we do it together.',
      'Patrick usually leads the thinking and the training room. Arlette challenges it, sharpens it and brings it into the world. Together we founded Okaloa, and together we keep developing de-risking, with the organisations we work with.'
    ),
    columns(
      2,
      'top',
      portrait('Arlette Vercammen', 'https://www.linkedin.com/in/arlette-vercammen-34b131/'),
      portrait('Patrick Steyaert', 'https://www.linkedin.com/in/patricksteyaert/')
    ),
  ]),
  section('04 — What we do', 'lightGrey', [
    block('h3', ['Helping organisations take risks better.']),
    block('h3', [{text: 'In the training room, and in the work itself.', marks: ['#0']}], [red]),
    columns(
      3,
      'top',
      card(
        'Learn with us',
        'From a two-hour workshop that sparks curiosity to in-depth training for those who guide others.',
        'Explore the trainings →',
        {linkType: 'page', page: '/learn-with-us'}
      ),
      card(
        'Work with us',
        'We help organisations uncover their systemic risks and redesign the work that produces them, starting from their own initiatives.',
        "Let's talk →",
        {href: CONTACT}
      ),
      card(
        'Okaloa Flowlab',
        'A simulation where teams experience how the way work is organised shapes flow and results.',
        'Discover Flowlab →',
        {linkType: 'page', page: '/flowlab'}
      )
    ),
  ]),
  section(
    'Closing call to action',
    'dark',
    [
      block('h2', ['Curious how we could think along with you?']),
      block(
        'normal',
        [{text: "Whether it's a first conversation, a workshop or a question about your own initiative, we're happy to talk.", marks: ['#0']}],
        [{_type: 'fontSize', pixels: 20}]
      ),
      block('normal', [{text: "Let's talk", marks: ['#0']}], [{_type: 'link', href: CONTACT, asButton: true, buttonSize: 'large'}]),
    ],
    {closing: true, hideLabel: true}
  ),
]

async function main() {
  const out = process.env.PREVIEW_OUT
  if (await client.fetch(`*[_id == "drafts.about"][0]._id`)) throw new Error('drafts.about exists: stop, nothing changed')
  const about = await client.getDocument('about')
  if (!about) throw new Error('about not found')
  if (about.hero || about.sections) throw new Error('About already has hero or sections: stop, nothing changed')

  if (out) {
    writeFileSync(out, JSON.stringify({...about, hero, sections}, null, 2))
    console.log('Preview written to', out)
    return
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-about-${stamp}.json`, JSON.stringify(about, null, 2))
  await client.patch('about').ifRevisionId(about._rev).set({hero, sections}).commit()
  console.log('Hero and sections added to the published About page')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
