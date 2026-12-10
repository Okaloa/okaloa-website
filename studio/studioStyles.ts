import React from 'react'

// Small layout tweaks for the editing studio (not the website).
// Rich text toolbar: by default Sanity splits it 50/50 between the text options
// (bold, lists, link, colour, font size…) and the insert buttons (Box, Columns, Image…),
// which hides the lists and most text options behind "…". Here the insert buttons move
// to a second row, so the text options get the full width.
// If Sanity changes its toolbar markup these rules simply stop matching and the default layout returns.
const CSS = `
[data-testid="pt-editor__toolbar-card"] div:has(> div > [data-testid="action-menu-auto-collapse-menu"]):has(> div > [data-testid="insert-menu-auto-collapse-menu"]) {
  flex-wrap: wrap;
}
[data-testid="pt-editor__toolbar-card"] div:has(> [data-testid="action-menu-auto-collapse-menu"]),
[data-testid="pt-editor__toolbar-card"] div:has(> [data-testid="insert-menu-auto-collapse-menu"]) {
  flex: 1 0 100% !important;
}
[data-testid="pt-editor__toolbar-card"] div:has(> [data-testid="insert-menu-auto-collapse-menu"]) {
  border-top: 1px solid var(--card-border-color);
}

/* Content editor of a page section (pageSection.ts): as tall as the section window allows,
   instead of Sanity's fixed 19em. --section-editor-offset is the room taken by the window's
   title bar, the Label, the folded Section settings and the margins. The editor can still be
   resized by dragging its bottom corner, and never gets smaller than Sanity's default. */
:root { --section-editor-offset: 35rem; }
[data-section-content] [data-testid="pt-editor"][data-fullscreen="false"] {
  height: max(19em, calc(100vh - var(--section-editor-offset)));
}
`

export function StudioLayout(props: any) {
  return React.createElement(React.Fragment, null, React.createElement('style', null, CSS), props.renderDefault(props))
}
