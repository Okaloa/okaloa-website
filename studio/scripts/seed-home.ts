/**
 * One-off script: uploads the reference images and creates the new
 * "Homepage" (id: home) and empty "Learn with us" (id: learnWithUs) documents.
 *
 * Run from the studio folder:
 *   npx sanity exec scripts/seed-home.ts --with-user-token
 *
 * Safe by design: it never touches existing documents. A document that
 * already exists is left alone (createIfNotExists), so edits made in the
 * studio are never overwritten. Re-uploading the same image reuses the asset.
 */
import {createReadStream} from 'node:fs'
import {basename, resolve} from 'node:path'
import {randomUUID} from 'node:crypto'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-07-01'})
const IMAGES = resolve(process.cwd(), '../reference/images')

// ---------- small Portable Text builders ----------
const key = () => randomUUID().replace(/-/g, '').slice(0, 12)

type Run =
  | string
  | {text: string; color?: string; bold?: boolean; italic?: boolean; size?: string; href?: string; subject?: string; button?: boolean}

function block(style: string, runs: Run[], extra: Record<string, any> = {}) {
  const markDefs: any[] = []
  const children = runs.map((run) => {
    const r = typeof run === 'string' ? {text: run} : run
    const marks: string[] = []
    if (r.bold) marks.push('strong')
    if (r.italic) marks.push('em')
    const def = (d: any) => {
      const k = key()
      markDefs.push({_key: k, ...d})
      marks.push(k)
    }
    if (r.color) def({_type: 'textColor', color: r.color})
    if (r.size) def({_type: 'fontSize', size: r.size})
    if (r.href) def({_type: 'link', href: r.href, subject: r.subject, asButton: r.button || undefined})
    return {_type: 'span', _key: key(), text: r.text, marks}
  })
  return {_type: 'block', _key: key(), style, markDefs, children, ...extra}
}

const p = (...runs: Run[]) => block('normal', runs)
const lead = (...runs: Run[]) => block('lead', runs)
const h2 = (...runs: Run[]) => block('h2', runs)
const h3 = (...runs: Run[]) => block('h3', runs)
const h4 = (...runs: Run[]) => block('h4', runs)
const right = (...runs: Run[]) => block('right', runs)
const bullet = (...runs: Run[]) => block('normal', runs, {listItem: 'bullet', level: 1})
const red = (text: string): Run => ({text, color: 'brand-red'})
// Small bold caps line (e.g. "WHAT YOU EXPLORE")
const kicker = (text: string, color = 'muted'): any => p({text, bold: true, size: 'xs', color})
const button = (text: string, href: string, subject?: string) => p({text, href, subject, button: true})
const separator = () => ({_type: 'separator', _key: key(), style: 'thin'})

const box = (content: any[], opts: {background?: string; topBorder?: string; rounded?: boolean} = {}) => ({
  _type: 'box',
  _key: key(),
  background: opts.background || 'white',
  topBorder: opts.topBorder || 'none',
  rounded: opts.rounded ?? true,
  content,
})

const columns = (verticalAlign: 'top' | 'middle', ...cols: any[][]) => ({
  _type: 'columns',
  _key: key(),
  columnCount: cols.length,
  verticalAlign,
  column1: cols[0],
  column2: cols[1],
  ...(cols[2] ? {column3: cols[2]} : {}),
})

// ---------- images ----------
async function upload(file: string): Promise<string> {
  const asset = await client.assets.upload('image', createReadStream(`${IMAGES}/${file}`), {
    filename: basename(file),
  })
  console.log(`  uploaded ${file} → ${asset._id}`)
  return asset._id
}

const imageRef = (id: string) => ({_type: 'reference', _ref: id})
const image = (id: string, alt: string, mobileId?: string, width: 'full' | 'medium' | 'small' = 'full') => ({
  _type: 'imageBlock',
  _key: key(),
  asset: imageRef(id),
  alt,
  width,
  ...(mobileId ? {mobileImage: {_type: 'image', asset: imageRef(mobileId)}} : {}),
})

const section = (
  label: string,
  content: any[],
  opts: {anchorId?: string; background?: string; centred?: boolean} = {},
) => ({
  _type: 'pageSection',
  _key: key(),
  label,
  anchorId: opts.anchorId,
  background: opts.background || 'white',
  centred: opts.centred || false,
  content,
})

async function main() {
  console.log('Uploading images…')
  const img = {
    aiFork: await upload('ai-fork.svg'),
    topology: await upload('risk-topology.png'),
    stepsDesktop: await upload('risk-steps-desktop.svg'),
    stepsMobile: await upload('risk-steps-mobile.svg'),
    raceCar: await upload('race-car.svg'),
    workshop: await upload('workshop-board.jpg'),
  }

  const home = {
    _id: 'home',
    _type: 'home',
    hero: {
      _type: 'heroSection',
      content: [
        h2('Speed helps you win.'),
        h2(red('But to win, you first need to survive.')),
        p({text: 'Moving fast is one thing. Doing so without breaking things is quite another.', italic: true}),
        button('Discover how', '#shift'),
      ],
    },

    // Sections, in page order (editors can reorder them in Sanity)
    sections: [
    section('01 — The shift', [
      columns(
        'middle',
        [
          h2('With AI, you build faster.'),
          h2(red('But what are you accelerating?')),
          p('We keep finding new ways to work faster. Speed can take you to more value, or to the same problems, sooner.'),
        ],
        [image(img.aiFork, 'Faster development can lead to more value or to more problems')],
      ),
    ], {anchorId: 'shift'}),

    section('02 — Your turn', [
      h2('Think of the initiative on your desk right now. What keeps you up at night?'),
      // Medium width keeps the image at about the reference size
      image(img.topology, 'Risk topology: WHEN, execution risk; HOW, integration risk; WHAT, adoption risk; WHY, validity risk', undefined, 'medium'),
      h3('Does building faster answer any of these questions?'),
      p('Behind each question lies a different kind of risk.'),
      h4({text: 'Execution risk', color: 'risk-blue'}, ' gets most of the attention. ', red('The other three often do more damage, and surface late.')),
    ], {background: 'lightGrey'}),

    section('03 — Where risk comes from', [
      h2('Risk isn’t bad luck. ', red('It’s built into the way you work.')),
      image(img.stepsDesktop, 'Assumption, then Decision, then Issue, then Failure', img.stepsMobile),
      lead('Every failure starts as an assumption. Which ones is your team building on today?'),
      h3('Whether a wrong assumption leads to failure ', red('depends on how you structure your work.')),
    ]),

    section('04 — What AI changes', [
      h2('AI amplifies whatever system it lands in.'),
      h4('Organise work poorly, and AI doesn’t fix it. It accelerates the problems you already have.'),
      h4(red('Make your work AI-ready, and the same speed gives you more room to experiment, learn and seize opportunities.')),
    ], {background: 'dark', centred: true}),

    section('05 — A different question', [
      h2('What if the way you organise work could change the risks you face — ', red('and the rewards you can achieve?')),
      lead('You can’t know in advance what will go wrong, or what opportunities will emerge. But you can design work so that problems stay within bounds and promising ideas have room to grow.'),
      box([
        lead('That’s what we call'),
        h2({text: 'DE-RISKING.', size: 'xxl'}),
        h4(red('Make risk-taking part of how you design work.')),
        p('The goal isn’t to take fewer risks, but to become better at taking them.'),
        columns(
          'middle',
          [image(img.raceCar, 'A race car taking a winding track at speed')],
          [
            h3('Good brakes are what let you go fast.'),
            p('Brakes are designed into the car, not added when it starts to skid.'),
          ],
        ),
        separator(),
        p(
          'Whether you’re pursuing a strategic initiative, running an operational project, leading a transformation or developing a product — ',
          {text: 'how you design work shapes what you can achieve.', bold: true, color: 'white'},
        ),
      ], {background: 'dark'}),
    ]),

    section('06 — Where to start', [
      columns(
        'middle',
        [
          h2('De-risking is easier to experience than to explain.'),
          h4(red('Explore together, discover for yourself.')),
        ],
        [image(img.workshop, 'People working together on a large risk board')],
      ),
      box([
        kicker('INTERACTIVE WORKSHOP · 2 HOURS', 'brand-red'),
        h3('See your own work in a new light.'),
        p({text: 'No slides. No lectures. Starting from your own work.', bold: true, size: 'sm'}),
        columns(
          'top',
          [
            kicker('WHAT YOU EXPLORE'),
            p({text: 'Understanding risk', bold: true, color: 'dark'}, '\nThe four kinds of risk, and how they grow out of the way you work.'),
            p({text: 'What AI changes', bold: true, color: 'dark'}, '\nHow the design of your work shapes what AI accelerates.'),
            p({text: 'Organising work differently', bold: true, color: 'dark'}, '\nHow work design can contain risk, create opportunities and make your work AI-ready.'),
          ],
          [
            kicker('WHAT YOU TAKE AWAY'),
            bullet('A broader view of risk, beyond execution risk.'),
            bullet('A first glimpse of what becomes possible when you organise work differently.'),
            bullet('New questions to ask about the way your work is organised.'),
            bullet('An understanding of how to make work AI-ready.'),
          ],
        ),
        box([
          p({text: 'Been improving ways of working for years?', bold: true, color: 'dark'}),
          h4(red('You’ll discover surprising connections between how work is organised, risk and AI.')),
        ], {background: 'lightGrey'}),
        button('Book a workshop', 'mailto:info@okaloa.com', 'De-risking workshop'),
      ], {background: 'white', topBorder: 'red'}),
      kicker('NEXT STEPS'),
      columns(
        'top',
        [box([kicker('TRAINING · 2 DAYS'), h3('De-risking Training'), p('Develop the understanding and judgement to make better work design choices.')], {topBorder: 'dark'})],
        [box([kicker('ADVANCED · 2 DAYS'), h3('Advanced De-risking Training'), p('Go deeper into work design, and learn to guide others in putting it into practice.')], {topBorder: 'dark'})],
        [box([kicker('ON LIVE INITIATIVES'), h3('Learning by doing'), p('Build your own capability by applying de-risking to real work, alongside us.')], {topBorder: 'dark'})],
      ),
      box([
        columns(
          'middle',
          [
            h4('What could de-risking mean for you?'),
            p('De-risking brings together years of experience and new thinking. We’re looking for organisations that want to explore it with us early.'),
          ],
          [right({text: 'Let’s talk', href: 'mailto:info@okaloa.com', subject: 'De-risking', button: true})],
        ),
      ], {background: 'dark'}),
    ], {anchorId: 'start', background: 'lightGrey'}),
    ],
  }

  const learnWithUs = {_id: 'learnWithUs', _type: 'learnWithUs'}

  // SEED_REPLACE=1 regenerates the Homepage, but only while nobody has edited it
  // since it was created (no draft, and never updated after creation).
  if (process.env.SEED_REPLACE === '1') {
    const current = await client.fetch(
      `{"doc": *[_id == "home"][0]{_createdAt, _updatedAt}, "draft": count(*[_id == "drafts.home"])}`,
    )
    if (current.doc && (current.draft > 0 || current.doc._updatedAt !== current.doc._createdAt)) {
      throw new Error('The Homepage has been edited in the studio; refusing to replace it.')
    }
    await client.createOrReplace(home)
    console.log('Homepage regenerated.')
  } else {
    console.log('Creating documents (existing ones are left untouched)…')
    await client.createIfNotExists(home)
  }
  await client.createIfNotExists(learnWithUs)
  console.log('Done: "Homepage" and "Learn with us" exist and are published.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
