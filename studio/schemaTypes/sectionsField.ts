import {defineArrayMember, defineField} from 'sanity'

/**
 * A list of page sections that editors can add, remove and reorder (drag and drop).
 * Each item is a "Page section" (label, anchor, background, centre content, content).
 */
export function sectionsField() {
  return defineField({
    name: 'sections',
    title: 'Sections',
    type: 'array',
    description: 'Drag ⋮⋮ to reorder. Click a section to edit it. Empty sections are not shown on the website.',
    of: [defineArrayMember({type: 'pageSection'})],
    options: {
      // Edit a section in a wide window, so the text editor has room
      modal: {type: 'dialog', width: 'auto'},
    } as any,
    validation: (Rule) =>
      Rule.custom((sections: any[] | undefined) => {
        const ids = (sections || []).map((s) => s?.anchorId).filter(Boolean)
        const duplicate = ids.find((id, i) => ids.indexOf(id) !== i)
        return duplicate
          ? `Two sections use the anchor id "${duplicate}". Links to #${duplicate} would always jump to the first one.`
          : true
      }).warning(),
  })
}
