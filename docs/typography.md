# Typography style guide

Sizes on desktop (1440px) / mobile (390px). The code sets them; nothing needs a Font Size in Sanity.
The Font Size field stays available for rare exceptions ("Leave empty: sizes follow the site style
guide"). Most sizes scale smoothly between the two widths.

| Element | Desktop / mobile | CSS |
|---|---|---|
| Section label ("03 — …"), also the Label style in text and in cards | 16.5 / 15.5px | `.page-section .section-label`, `.page-section .rt-label` (sections.css) |
| Hero heading, dark hero | 56 / 36px | `.hero-block h1` |
| Hero heading, light heroes (White with illustration, Grey, White centred) | 48 / 36px | `.hero-block--light .hero-block__inner--split h1`, `.hero-block--centred h1` |
| Hero subline | 26 / 20px | `.hero-block :is(p, .lead-text)` |
| Section heading and red subheading (Heading 3) | 40 / 28px | `:is(.page-section, .hero-block) h3` |
| Closing band heading | 56 / 36px | `.page-section--closing h2` |
| Body text in sections, also in boxes and the Lead (intro) style | 24 / 20px | `:is(.page-section, .hero-block) :is(p, li)`, `… .lead-text` |
| Closing band body text | 20 / 18px | `.page-section--closing :is(p, li)` |
| Card title | 22 / 20px | `.page-section .rt-box--card h3`, `:is(.rt-box, .rt-column) .rt-box h3` |
| Card text | 18 / 17px | `.page-section .rt-box--card :is(p, li)` |
| Small note (text style "Small note" in Sanity, e.g. the VAT note on Okaloa Flowlab); colour from the Text colour | 16 / 15px | `.page-section p.rt-small-note` |
| Portrait caption: name (paragraph right below an image in a column, e.g. About 03) | 20 / 18px, weight as set (Strong) | `.rt-column > .content-embedded-image + p` |
| Portrait caption: link (e.g. LinkedIn →) | 18 / 16px | `.rt-column > .content-embedded-image + p a` |
| Heading 4 | 28 / 19px | `:is(.page-section, .hero-block) h4` |
| Buttons: Large / Medium / Small | 20 / 18 / 16px (same on mobile) | `.content-button`, `--large`, `--small` |
| Footer copyright | 14.4px | `.footer-bottom` (Layout.astro) |

Not part of this guide, unchanged: menu (14.7 / 16.8px), footer headings (17.6px) and footer
text (15.2px), the Section heading as Heading 2 (62px, 59px in a wide 2/3 column, 36px on
mobile), the Heading 2 in a box (52 / 32px), and the secondary part of a split closing band
(title 22px, text 16px).

Introduced 18 December 2026; all sizes were re-measured on localhost at 1440px and 390px.
