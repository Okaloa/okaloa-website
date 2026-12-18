/**
 * One-off: on the De-risking page, an explanatory text (body text, with a bulleted list) and the link
 * "Read the story behind it" (to In practice, styled like the link under the dark card on Home 05:
 * bold dark text and the round red arrow button) go above the poster, in the poster's section.
 *
 * PUBLISHES directly (patches the published document). Backs it up to ../reference/ first.
 * Stops if the page has an unpublished draft or the section is not just the poster.
 *
 *   npx sanity exec scripts/de-risking-poster-text.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-07-01'})
const key = () => randomBytes(6).toString('hex')

const span = (text: string, marks: string[] = []) => ({_key: key(), _type: 'span', text, marks})
const para = (text: string) => ({_key: key(), _type: 'block', style: 'normal', markDefs: [], children: [span(text)]})
const bullet = (text: string) => ({...para(text), listItem: 'bullet', level: 1})

async function main() {
  if (await client.getDocument('drafts.deRiskingPoster')) throw new Error('The page has an unpublished draft: stop, nothing changed')
  const doc = await client.getDocument('deRiskingPoster')
  if (!doc) throw new Error('deRiskingPoster not found')
  const sections = structuredClone(doc.sections || [])
  const content = sections[0]?.content || []
  if (sections.length !== 1 || content.length !== 1 || content[0]._type !== 'imageBlock')
    throw new Error('The section is not just the poster: stop, nothing changed')

  const link = {
    _key: key(),
    _type: 'link',
    linkType: 'page',
    page: '/in-practice',
    asButton: true,
    buttonStyle: 'round',
    buttonSize: 'small',
    icon: 'arrowRight',
  }
  const text = [
    para('This poster is a worked example. It grew out of years of de-risking IT initiatives in one organisation, and shows the risks that kept coming back there.'),
    para('How to read it:'),
    bullet('Each row is a type of risk: when (execution), what (user adoption), how (integration) and why (validity).'),
    bullet("Each row follows the same chain: an assumption drives a decision, issues surface, and when they aren't contained, they grow into failure. The issues and failures are the signs teams recognise first."),
    bullet('On the right are the principles that help contain each risk: visually align, create focus, validate early, made concrete for each type of risk.'),
    para('In another context, other risks may matter more. Finding out which ones apply to your work is where de-risking starts.'),
    {
      _key: key(),
      _type: 'block',
      style: 'normal',
      markDefs: [link],
      children: [span('Read the story behind it', ['strong']), span('   '), span('→', ['extraBold', link._key])],
    },
  ]
  sections[0].content = [...text, ...content]

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  writeFileSync(`../reference/backup-derisking-${stamp}.json`, JSON.stringify(doc, null, 2))
  console.log(`Backup: ../reference/backup-derisking-${stamp}.json`)
  await client.patch('deRiskingPoster').ifRevisionId(doc._rev).set({sections}).commit()
  console.log('Published: explanatory text and link above the poster')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
