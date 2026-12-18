/**
 * One-off: De-risking page update.
 *  - Hero: two centred lines in one Heading 2, "De-risking" (Dark Charcoal) and "Moving fast without
 *    breaking things." (Okaloa Red); no subline, no illustration (style "White, centred").
 *  - Grey section: intro sentence (Lead style, centred, Dark Charcoal) above the card.
 *  - Card (unchanged style): new texts; label and link in Okaloa Red, body in Dark Charcoal,
 *    the three points as a bulleted list, the link a red text link to /in-practice.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft or is not as expected.
 *
 *   npx sanity exec scripts/de-risking-update.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')
const color = (c: string) => ({_key: key(), _type: 'textColor', color: c})
const span = (text: string, marks: string[] = []) => ({_key: key(), _type: 'span', text, marks})

/** A block whose whole text has the given colour (and other mark definitions) */
function block(style: string, text: string, c: string, extra: any = {}, extraDefs: any[] = []) {
  const col = color(c)
  return {
    _key: key(),
    _type: 'block',
    style,
    markDefs: [col, ...extraDefs],
    children: [span(text, [col._key, ...extraDefs.map((d) => d._key)])],
    ...extra,
  }
}

async function main() {
  if (await client.getDocument('drafts.deRiskingPoster')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('deRiskingPoster')
  if (!doc) throw new Error('deRiskingPoster not found')
  const sections = structuredClone(doc.sections || [])
  const [grey, white] = sections
  const card = grey?.content?.[0]
  if (sections.length !== 2 || grey.background !== 'lightGrey' || grey.content.length !== 1 || card?._type !== 'box' ||
      white?.content?.[0]?._type !== 'imageBlock')
    throw new Error('The page is not as expected: stop, nothing changed')

  // Hero: two lines, second in red
  const red = color('brand-red')
  const snug = {_key: key(), _type: 'lineSpacing', spacing: 'snug'}
  const hero = {
    ...doc.hero,
    style: 'whiteCentred',
    content: [
      {
        _key: key(),
        _type: 'block',
        style: 'h2',
        markDefs: [red, snug],
        children: [span('De-risking\n', [snug._key]), span('Moving fast without breaking things.', [red._key, snug._key])],
      },
    ],
  }
  delete (hero as any).illustration

  // Intro sentence above the card
  const centre = {_key: key(), _type: 'textAlignment', alignment: 'center'}
  const intro = block('lead', 'De-risking is about changing the system that generates risk, rather than managing the risk it creates.', 'dark', {}, [centre])

  // Card texts
  const link = {_key: key(), _type: 'link', linkType: 'page', page: '/in-practice'}
  const bullet = (text: string) => block('normal', text, 'dark', {listItem: 'bullet', level: 1})
  card.content = [
    block('label', 'How to read this poster', 'brand-red'),
    block('normal', 'This poster is a worked example. It grew out of years of working on IT initiatives within a large European incumbent, where the same patterns of risk kept recurring.', 'dark'),
    bullet('Each row explores one of four recurring types of risk: when (execution), what (user adoption), how (integration) and why (validity).'),
    bullet("Each row follows the same chain: assumptions drive decisions, issues surface, and when they aren't contained, they can grow into failures. The issues and failures are often what people recognise first."),
    bullet('On the right, three principles — visibly align, create focus and validate early — give direction to redesigning work in response to these risks.'),
    block('normal', 'In another organisational context, different patterns of risk may emerge. Discovering what creates risk in your organisation is where de-risking starts.', 'dark'),
    block('normal', 'Read the story behind it →', 'brand-red', {}, [link]),
  ]
  grey.content = [intro, card]

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-derisking-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-derisking-${stamp}.json`)
  await client.patch('deRiskingPoster').ifRevisionId(doc._rev).set({hero, sections}).unset(['hero.illustration']).commit()
  console.log('Published: hero, intro sentence and card texts')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
