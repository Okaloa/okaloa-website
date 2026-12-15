/**
 * One-off: new layout for homepage section "06 — Try it yourself".
 * - Top: Columns 2/3 – 1/3, vertically centred: heading + orange subheading | illustration.
 * - Below: one white card (Box, Card style, red top border) with the label
 *   "Interactive workshop · 2 hours", the intro paragraph (moved out of the top columns),
 *   a thin divider and Columns 2/3 – 1/3: question + answer | button.
 *   The answer becomes normal body text (no orange; it was large orange text).
 * - The divider and "Want to go further?" line below stay as they are.
 * No other text changes. Backs up the published homepage in ../reference/ first.
 *
 *   PREVIEW_OUT=/path/home.json npx sanity exec scripts/workshop-card-layout.ts --with-user-token
 *     writes the restructured homepage to a file only (nothing changes in Sanity)
 *   npx sanity exec scripts/workshop-card-layout.ts --with-user-token
 *     patches the published homepage
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const SECTION = '4ea14089a9bd'
const key = () => randomBytes(6).toString('hex')
const text = (b: any) => (b.children || []).map((c: any) => c.text || '').join('')

async function main() {
  const out = process.env.PREVIEW_OUT
  if (!out && (await client.fetch(`*[_id == "drafts.home"][0]._id`)))
    throw new Error('drafts.home exists: stop, nothing changed')

  const home = await client.getDocument('home')
  if (!home) throw new Error('home not found')
  const section = home.sections.find((s: any) => s._key === SECTION)
  if (!section) throw new Error('section 06 not found')

  const [top, oldBox, buttonPara, separator, further, ...rest] = section.content
  if (rest.length || top?._type !== 'columns' || oldBox?._type !== 'box' || separator?._type !== 'separator' || further?._type !== 'block')
    throw new Error('section 06 is not in the expected shape')
  const [heading, subheading, ...topRest] = top.column1
  const intro = topRest.find((b: any) => b._type === 'block' && /^Bring an initiative/.test(text(b)))
  if (heading.style !== 'h2' || subheading.style !== 'h4' || !intro) throw new Error('top columns not as expected')
  const [question, answer] = oldBox.content
  if (oldBox.content.length !== 2 || !/^Been improving/.test(text(question)) || !['h4', 'normal'].includes(answer.style))
    throw new Error('old callout box not as expected')
  if (!buttonPara.markDefs?.some((d: any) => d._type === 'link' && d.asButton)) throw new Error('button not found')

  // The answer: normal body text, without the orange colour
  const redKeys = new Set(answer.markDefs.filter((d: any) => d._type === 'textColor').map((d: any) => d._key))
  const plainAnswer = {
    ...answer,
    style: 'normal',
    markDefs: answer.markDefs.filter((d: any) => !redKeys.has(d._key)),
    children: answer.children.map((c: any) => ({...c, marks: (c.marks || []).filter((m: string) => !redKeys.has(m))})),
  }
  // The button: left-aligned in its column (drop its "centre" alignment)
  const alignKeys = new Set(buttonPara.markDefs.filter((d: any) => d._type === 'textAlignment').map((d: any) => d._key))
  const button = {
    ...buttonPara,
    markDefs: buttonPara.markDefs.filter((d: any) => !alignKeys.has(d._key)),
    children: buttonPara.children.map((c: any) => ({...c, marks: (c.marks || []).filter((m: string) => !alignKeys.has(m))})),
  }
  const redMark = key()
  const label = {
    _key: key(),
    _type: 'block',
    style: 'label',
    markDefs: [{_key: redMark, _type: 'textColor', color: 'brand-red'}],
    children: [{_key: key(), _type: 'span', marks: [redMark], text: 'Interactive workshop · 2 hours'}],
  }

  const content = [
    {...top, widths: 'wideNarrow', verticalAlign: 'middle', column1: [heading, subheading]},
    {
      _key: key(),
      _type: 'box',
      background: 'white',
      topBorder: 'red',
      card: true,
      rounded: true,
      content: [
        label,
        intro,
        {_key: key(), _type: 'separator', style: 'thin'},
        {
          _key: key(),
          _type: 'columns',
          columnCount: 2,
          widths: 'wideNarrow',
          verticalAlign: 'middle',
          column1: [question, plainAnswer],
          column2: [button],
        },
      ],
    },
    separator,
    further,
  ]

  const sections = home.sections.map((s: any) => (s._key === SECTION ? {...s, content} : s))
  if (out) {
    writeFileSync(out, JSON.stringify({...home, sections}, null, 2))
    console.log('Preview written to', out)
    return
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-home-${stamp}.json`, JSON.stringify(home, null, 2))
  await client.patch('home').ifRevisionId(home._rev).set({[`sections[_key=="${SECTION}"].content`]: content}).commit()
  console.log('Section 06 updated on the published homepage')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
