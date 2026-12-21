// Which paragraphs link to a page: used by the "Show this page" warning (pageVisibility.tsx).
// The website applies the same rules in src/utils/sanity.ts (keep the two in step).

/** The page documents and their address on the website (the Homepage has no checkbox) */
export const PAGE_PATHS: Record<string, string> = {
  learnWithUs: '/learn-with-us',
  inPractice: '/in-practice',
  deRiskingPoster: '/de-risking',
  flowlab: '/flowlab',
  about: '/about',
}

// Links saved with a page's old address still lead to that page
export const RENAMED_PAGES: Record<string, string> = {
  '/de-risking-poster': '/de-risking',
  '/workshop': '/learn-with-us',
  '/training': '/learn-with-us',
}

// Names of the documents whose paragraphs can be affected, as shown in the warning
export const DOCUMENT_TITLES: Record<string, string> = {
  home: 'Homepage',
  learnWithUs: 'Learn with us',
  inPractice: 'In practice',
  deRiskingPoster: 'De-risking',
  flowlab: 'Okaloa Flowlab',
  about: 'About',
  footer: 'Footer',
}

/** Whether a link points to the page at `path` (a "Page on this website" link, or a URL to it) */
export function linkGoesTo(def: any, path: string): boolean {
  if (def?._type !== 'link') return false
  if (def.linkType === 'page') return (RENAMED_PAGES[def.page] || def.page) === path
  const href = String(def.href || '').trim()
  const match = href.match(/^(?:https?:\/\/(?:www\.)?okaloa\.(?:com|vercel\.app))?(\/[^#?]*)/)
  if (!match) return false
  const linked = match[1].replace(/\/+$/, '') || '/'
  return (RENAMED_PAGES[linked] || linked) === path
}

export type Hit = {page: string; section: string; text: string; linkText: string}

/** Every paragraph (or heading or list item) in `doc` that links to `path`, with the section it is in */
export function findParagraphs(doc: any, path: string): Hit[] {
  const hits: Hit[] = []
  const walk = (value: any, section: string) => {
    if (Array.isArray(value)) return value.forEach((item) => walk(item, section))
    if (!value || typeof value !== 'object') return
    if (value._type === 'block') {
      const keys = new Set((value.markDefs || []).filter((def: any) => linkGoesTo(def, path)).map((def: any) => def._key))
      if (keys.size) {
        const spans = (value.children || []).filter((c: any) => typeof c?.text === 'string')
        hits.push({
          page: DOCUMENT_TITLES[String(doc._id).replace(/^drafts\./, '')] || doc._id,
          section,
          text: spans.map((c: any) => c.text).join(''),
          linkText: spans.filter((c: any) => (c.marks || []).some((m: string) => keys.has(m))).map((c: any) => c.text).join(''),
        })
      }
      return
    }
    for (const [key, child] of Object.entries(value)) {
      if (key.startsWith('_')) continue
      walk(child, key === 'hero' ? 'Hero' : section)
    }
  }
  // Each section is named by its label, as in the Studio
  ;(doc.sections || []).forEach((section: any, i: number) => walk(section, section?.label || `Section ${i + 1}`))
  const {sections, ...rest} = doc
  walk(rest, doc._id === 'footer' ? 'Footer' : 'Page')
  return hits
}
