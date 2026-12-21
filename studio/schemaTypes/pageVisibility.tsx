import {useEffect, useState} from 'react'
import {defineField, useClient, useFormValue, type BooleanInputProps} from 'sanity'
import {Card, Stack, Text} from '@sanity/ui'
import {PAGE_PATHS, DOCUMENT_TITLES, findParagraphs, type Hit} from './pageLinks'

// "Show this page": every page document except the Homepage (always shown) has this checkbox.
// While it is off, the website leaves the page out of the menu and footer, leaves out every
// paragraph on other pages that links to it, and asks search engines not to index the page.
// Empty counts as off, so a new page stays hidden until the box is ticked.
// The same rules are in the website code: src/utils/sanity.ts (keep the two in step).

// A paragraph with more than this many characters besides the link loses more than just the link
const LONG_REST = 60

function ShowThisPageInput(props: BooleanInputProps) {
  const client = useClient({apiVersion: '2025-07-01'})
  const id = String(useFormValue(['_id']) || '').replace(/^drafts\./, '')
  const path = PAGE_PATHS[id]
  const [hits, setHits] = useState<Hit[] | null>(null)

  useEffect(() => {
    if (!path) return
    let cancelled = false
    const others = Object.keys(DOCUMENT_TITLES).filter((other) => other !== id)
    // The latest version of each other page, unpublished changes included
    client
      .withConfig({perspective: 'drafts'})
      .fetch(`*[_id in $ids]`, {ids: others})
      .then((docs: any[]) => {
        if (!cancelled) setHits(docs.flatMap((doc) => findParagraphs(doc, path)))
      })
      .catch(() => !cancelled && setHits(null))
    return () => {
      cancelled = true
    }
  }, [client, id, path])

  const shown = props.value === true
  return (
    <Stack space={3}>
      {props.renderDefault(props)}
      {hits && hits.length > 0 && (
        <Card padding={3} radius={2} tone={shown ? 'neutral' : 'caution'} border>
          <Stack space={3}>
            <Text size={1} weight="semibold">
              {shown
                ? `If you switch this off, these ${hits.length === 1 ? 'paragraph' : `${hits.length} paragraphs`} on other pages will be hidden too (they link to this page):`
                : `While this is off, these ${hits.length === 1 ? 'paragraph' : `${hits.length} paragraphs`} on other pages are hidden (they link to this page):`}
            </Text>
            {hits.map((hit, i) => {
              const long = hit.text.trim().length - hit.linkText.trim().length > LONG_REST
              return (
                <Stack key={i} space={2}>
                  <Text size={1} muted>
                    {hit.page} › {hit.section}
                  </Text>
                  <Text size={1}>“{hit.text.length > 200 ? `${hit.text.slice(0, 200)}…` : hit.text}”</Text>
                  {long && (
                    <Text size={1} weight="semibold">
                      ⚠ This paragraph has more text than the link: all of it is hidden.
                    </Text>
                  )}
                </Stack>
              )
            })}
          </Stack>
        </Card>
      )}
      {hits && hits.length === 0 && (
        <Text size={1} muted>
          No paragraphs on other pages link to this page.
        </Text>
      )}
    </Stack>
  )
}

/** The "Show this page" checkbox, first field of every page document except the Homepage */
export const showOnWebsiteField = () =>
  defineField({
    name: 'showOnWebsite',
    title: 'Show this page',
    description:
      'Off: the page is hidden. It is left out of the menu and the footer, paragraphs on other pages that link to it are not shown, and search engines are asked to skip it. Takes effect when you publish.',
    type: 'boolean',
    initialValue: false, // a new page stays hidden until the box is ticked
    options: {layout: 'checkbox'},
    components: {input: ShowThisPageInput},
  })
