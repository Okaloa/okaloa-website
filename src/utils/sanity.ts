import {createClient} from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import { PALETTE, paletteKey, isHex, lowOnDark, resolveSurface, resolveBorder, type Surface } from './palette'
import { buttonIcon } from './icons'
import { smartQuotes } from './smartQuotes'

const SANITY_PROJECT_ID = import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'b7wqv3yo';
const SANITY_DATASET = import.meta.env.PUBLIC_SANITY_DATASET || 'production';

const client = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  useCdn: false, // false to ensure published changes appear immediately on refresh
  apiVersion: '2025-07-01'
})

/**
 * Every page loads its content through this. Straight quotes in the text become curly ones
 * (see smartQuotes.ts); the content in Sanity itself is not changed.
 */
export const sanityClient = {
  fetch: async (query: string, params: Record<string, any> = {}): Promise<any> =>
    smartQuotes(await client.fetch(query, params)),
};

const builder = imageUrlBuilder(client)

/** Fetch a single-document page (e.g. "home") by its id; null when it can't be loaded. */
export async function fetchSingleton(id: string): Promise<any> {
  try {
    const [doc, hidden] = await Promise.all([fetchDocument(id), fetchHiddenPages()]);
    // No content anywhere links to a hidden page
    return hidden.length ? withoutLinksTo(hidden, doc) : doc;
  } catch (e) {
    console.error(`Failed to fetch "${id}" from Sanity CMS:`, e);
    return null;
  }
}

function fetchDocument(id: string): Promise<any> {
  return sanityClient.fetch(
    `*[_id in [$id, "drafts." + $id]] | order(_updatedAt desc)[0]`,
    { id }
  );
}

/**
 * The Privacy and Cookie Policy text (document privacyPolicy), exactly as written in Sanity: unlike
 * the other pages, straight quotes are not made curly. null when it can't be loaded.
 */
export async function fetchPrivacyPolicy(): Promise<any> {
  try {
    return await client.fetch(`*[_id == "privacyPolicy"][0]`);
  } catch (e) {
    console.error('Failed to fetch "privacyPolicy" from Sanity CMS:', e);
    return null;
  }
}

/** The footer content from the "Footer" document in Sanity; null when it can't be loaded. */
export async function fetchFooter(): Promise<any> {
  return fetchSingleton('footer');
}

// ---------- Hidden pages ----------
// Every page document except the Homepage has the checkbox "Show this page" at the top in Sanity.
// While it is off (or empty), the page is left out of the menu and footer, every paragraph on other
// pages that links to it is left out, and the page asks search engines not to index it.
// The same rules are in the Studio: studio/schemaTypes/pageVisibility.tsx (keep the two in step).

/** The page documents and their address on the website (the Homepage is always shown) */
export const PAGE_PATHS: Record<string, string> = {
  learnWithUs: '/learn-with-us',
  inPractice: '/in-practice',
  deRiskingPoster: '/de-risking',
  flowlab: '/flowlab',
  about: '/about',
};

/**
 * Addresses of the pages that are switched off in Sanity, e.g. ['/in-practice']. When Sanity can't
 * be reached nothing is hidden (the pages can't show their content then anyway).
 */
export async function fetchHiddenPages(): Promise<string[]> {
  try {
    const shown: string[] = await client.fetch(`*[_id in $ids && showOnWebsite == true]._id`, { ids: Object.keys(PAGE_PATHS) });
    return Object.entries(PAGE_PATHS).filter(([id]) => !shown.includes(id)).map(([, path]) => path);
  } catch {
    return [];
  }
}

/** The page a link goes to ('/about'), or null for a link elsewhere (old addresses count as the new page) */
function linkedPage(def: any): string | null {
  if (def?._type !== 'link') return null;
  if (def.linkType === 'page') return RENAMED_PAGES[def.page] || def.page || null;
  const match = String(def.href || '').trim().match(/^(?:https?:\/\/(?:www\.)?okaloa\.(?:com|vercel\.app))?(\/[^#?]*)/);
  if (!match) return null;
  const path = match[1].replace(/\/+$/, '') || '/';
  return RENAMED_PAGES[path] || path;
}

/** Whether a text block (a paragraph, heading or list item) contains a link to one of `pages` */
function linksToAny(pages: string[], block: any): boolean {
  return block?._type === 'block' && (block.markDefs || []).some((def: any) => pages.includes(linkedPage(def) ?? ''));
}

/** The content without the paragraphs that link to one of `pages` (Sanity itself is not changed) */
function withoutLinksTo(pages: string[], value: any): any {
  if (Array.isArray(value)) {
    return value.filter((item) => !linksToAny(pages, item)).map((item) => withoutLinksTo(pages, item));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutLinksTo(pages, v)]));
  }
  return value;
}

export function urlForImage(source: any): string | null {
  if (!source) return null;
  if (typeof source === 'string') return source;
  if (source.asset) {
    try {
      // Only the asset is passed on, so images are always shown in full (never cropped).
      return builder.image(source.asset).auto('format').url();
    } catch {
      return null;
    }
  }
  return null;
}

function pick(value: any, allowed: string[], fallback: string): string {
  return allowed.includes(value) ? value : fallback;
}

/** True when a rich text value contains anything visible (text, an image, a box, …). */
export function hasContent(blocks: any): boolean {
  if (!Array.isArray(blocks)) return false;
  return blocks.some((block: any) => {
    if (!block) return false;
    if (block._type !== 'block') return true;
    return Array.isArray(block.children) && block.children.some((child: any) => (child?.text || '').trim());
  });
}

/** CSS classes and (for custom colours only) the style setting for a box or section background. */
export function surfaceAttributes(prefix: string, surface: Surface): { classes: string; style: string } {
  return {
    classes: `${prefix}--${surface.key} ${surface.dark ? 'surface-dark' : 'surface-light'}`,
    style: surface.key === 'custom' ? `--surface-bg: ${surface.hex}` : '',
  };
}

/** Text colour / marker colour: palette class, or a custom hex passed as CSS variable. */
function colorAttributes(prefix: string, color: any, custom: any): { classes: string; style: string } | null {
  if (color === 'custom' && isHex(custom)) {
    // Custom colours too dark for dark backgrounds get the light text colour there (see global.css)
    return { classes: `${prefix}-custom${lowOnDark(custom) ? ' color-low-on-dark' : ''}`, style: ` style="--custom-color: ${custom}"` };
  }
  const key = paletteKey(color);
  return key ? { classes: `${prefix}-${key}`, style: '' } : null;
}

interface RenderOptions {
  /** Render "Heading 2" with another tag, e.g. 'h1' in a page hero. */
  h2As?: 'h1' | 'h2';
  /** Leave out empty paragraphs, so a blank line in the editor adds no extra space (also inside boxes and columns). */
  skipEmptyParagraphs?: boolean;
}

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderChildren(block: any): string {
  if (!block.children || !Array.isArray(block.children)) return '';
  
  const markDefsMap: Record<string, any> = {};
  if (block.markDefs && Array.isArray(block.markDefs)) {
    for (const def of block.markDefs) {
      if (def && def._key) {
        markDefsMap[def._key] = def;
      }
    }
  }

  // The button link on a piece of text, if any
  const buttonOf = (child: any) =>
    (child?.marks || []).map((key: string) => markDefsMap[key]).find((def: any) => def?._type === 'link' && def.asButton);
  const hasText = (child: any) => Boolean((child?.text || '').trim());

  // A button that directly follows text gets a gap, and the last word before it is kept on the same
  // line as the button (both wrap together on narrow screens). The last word is split off its piece
  // of text (keeping that text's formatting) and later wrapped together with the button.
  const children: any[] = [];
  const glued = new Set<any>(); // last words that belong with the button after them
  const afterText = new Set<any>(); // buttons that follow text
  for (const child of block.children) {
    const prev = children[children.length - 1];
    // Pieces of the same button (e.g. part of its text made bold) become one button
    if (child && prev && buttonOf(child) && buttonOf(child) === buttonOf(prev)) {
      const merged = { ...prev, text: (prev.text || '') + (child.text || '') };
      if (afterText.has(prev)) afterText.add(merged);
      children[children.length - 1] = merged;
      continue;
    }
    // Pieces with only spaces between the text and the button are dropped: the gap comes from the button
    // (a line break typed there is kept, then the button starts on the next line as intended)
    let textIndex = children.length - 1;
    while (textIndex >= 0 && children[textIndex] && !hasText(children[textIndex]) && !buttonOf(children[textIndex])
      && !(children[textIndex].text || '').includes('\n')) textIndex--;
    const textBefore = children[textIndex];
    if (child && buttonOf(child) && hasText(child) && textBefore && hasText(textBefore) && !buttonOf(textBefore)) {
      children.length = textIndex + 1;
      const prev = textBefore;
      afterText.add(child);
      const match = (prev.text as string).replace(/\s+$/, '').match(/^([\s\S]*?)(\S+)$/);
      if (match) {
        children.pop();
        if (match[1]) children.push({ ...prev, text: match[1] });
        const lastWord = { ...prev, text: match[2] };
        glued.add(lastWord);
        children.push(lastWord);
      }
    }
    children.push(child);
  }

  const parts = children.map((child: any) => {
    if (!child) return '';
    const button = buttonOf(child);
    if (button && hasText(child)) return renderButton(button, child.text, afterText.has(child));
    let text = escapeHtml(child.text || '');
    if (text) {
      text = text.replace(/\n/g, '<br />');
    }
    // If the text is empty or only whitespace/line-breaks, don't wrap it in
    // formatting marks — doing so (e.g. <strong><br /></strong>) produces
    // spurious new lines when Sanity emits boundary spans around bold text.
    if (!child.marks || !Array.isArray(child.marks) || child.marks.length === 0) {
      return text;
    }
    if (!child.text || !child.text.trim()) {
      return text;
    }

    for (const markKey of child.marks) {
      if (markKey === 'strong') {
        text = `<strong>${text}</strong>`;
      } else if (markKey === 'extraBold') {
        text = `<span class="text-extra-bold">${text}</span>`;
      } else if (markKey === 'semibold') {
        text = `<span class="text-semibold">${text}</span>`;
      } else if (markKey === 'wideSpacing') {
        text = `<span class="text-wide-spacing">${text}</span>`;
      } else if (markKey === 'em') {
        text = `<em>${text}</em>`;
      } else if (markKey === 'underline') {
        text = `<u>${text}</u>`;
      } else if (markKey === 'strike-through') {
        text = `<s>${text}</s>`;
      } else if (markKey === 'code') {
        text = `<code>${text}</code>`;
      } else if (markKey.startsWith('color-')) {
        const colorName = markKey.replace('color-', '');
        text = `<span class="text-color-${colorName}">${text}</span>`;
      } else if (markDefsMap[markKey]) {
        const def = markDefsMap[markKey];
        if (def._type === 'link') {
          // Buttons are rendered by renderButton (see renderChildren); this is a normal text link
          text = `<a href="${escapeHtml(linkHref(def))}"${linkTarget(def)} class="content-link">${text}</a>`;
        } else if (def._type === 'fontFamily') {
          if (def.family && def.family !== 'default') {
            text = `<span class="font-family-${def.family}">${text}</span>`;
          }
        } else if (def._type === 'textColor') {
          const color = colorAttributes('text-color', def.color, def.customColor);
          if (color) {
            text = `<span class="${color.classes}"${color.style}>${text}</span>`;
          }
        } else if (def._type === 'fontSize') {
          const px = Math.round(Number(def.pixels));
          if (px >= 8 && px <= 200) {
            // Any size in pixels: the number goes in a CSS variable, the scaling rules are in global.css
            text = `<span class="text-size-px" style="--font-size-px: ${px}">${text}</span>`;
          } else if (def.size && def.size !== 'default') {
            text = `<span class="text-size-${def.size}">${text}</span>`;
          }
        } else if (def._type === 'listMarker') {
          // Colours the list bullet/number (see the list item), not the text itself.
        } else if (def._type === 'textAlignment') {
          // Alignment is applied at the paragraph level (see portableTextToHtml),
          // never as an inline span — so we skip wrapping here intentionally.
        } else if (def._type === 'pdfDownload') {
          // Build CDN URL from Sanity file asset reference
          // ref format: "file-{hash}-pdf" → https://cdn.sanity.io/files/{projectId}/{dataset}/{hash}.pdf
          const assetRef = def.file?.asset?._ref || '';
          let pdfUrl = '';
          if (assetRef) {
            const parts = assetRef.replace(/^file-/, '').split('-');
            const ext = parts.pop(); // last part is the extension (e.g. "pdf")
            const hash = parts.join('-');
            pdfUrl = `https://cdn.sanity.io/files/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${hash}.${ext}`;
          }
          if (pdfUrl) {
            const dlAttr = def.filename ? ` download="${escapeHtml(def.filename)}"` : ' download';
            text = `<a href="${pdfUrl}"${dlAttr} class="content-link pdf-download-link" target="_blank" rel="noopener noreferrer"><svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline;vertical-align:-1px;margin-right:3px"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>${text}</a>`;
          }
        } else if (def._type === 'lineSpacing') {
          if (def.spacing && def.spacing !== 'default') {
            text = `<span class="line-spacing-${def.spacing}">${text}</span>`;
          }
        }
      }
    }
    return text;
  });

  // Join, wrapping each glued last word together with its button
  let html = '';
  children.forEach((child: any, i: number) => {
    html += glued.has(child) ? `<span class="button-glue">${parts[i]}${parts[i + 1]}</span>` : '';
    if (glued.has(child) || glued.has(children[i - 1])) return;
    html += parts[i];
  });
  return html;
}

/** href of a link or button (page on this site, URL or email). */
function linkHref(def: any): string {
  let href = def.linkType === 'page' ? internalHref(def) : (def.href || '#');
  if (href && !href.startsWith('http') && !href.startsWith('mailto:') && !href.startsWith('/') && !href.startsWith('#')) {
    if (href.includes('@')) {
      href = `mailto:${href}`;
    }
  }
  // Append ?subject= for mailto: links when a subject is provided
  if (def.linkType !== 'page' && href.startsWith('mailto:') && def.subject) {
    href += `?subject=${encodeURIComponent(def.subject)}`;
  }
  return href;
}

function linkTarget(def: any): string {
  return def.blank ? ' target="_blank" rel="noopener noreferrer"' : '';
}

/** A link with "Display as button": its look comes only from its own settings (style, size, icon),
 *  never from the formatting of the text around it. */
function renderButton(def: any, rawText: string, afterText: boolean): string {
  const style = pick(def.buttonStyle, ['primary', 'secondaryOnDark', 'outline', 'round'], 'primary');
  const size = pick(def.buttonSize, ['small', 'medium', 'large'], 'medium');
  const classes = ['content-button', `content-button--${size}`];
  if (style !== 'primary') classes.push(`content-button--${style}`);
  if (style === 'round' && def.roundFill === 'filled') classes.push('content-button--round-filled');
  if (afterText) classes.push('content-button--after-text');
  const label = escapeHtml(rawText.replace(/\s+/g, ' ').trim());

  if (style === 'round') {
    // Only an icon; screen readers get the Accessible label (or else the text the link is on)
    const icon = buttonIcon(def.icon && def.icon !== 'none' ? def.icon : 'arrowRight');
    const ariaLabel = escapeHtml((def.ariaLabel || '').trim()) || label;
    return `<a href="${escapeHtml(linkHref(def))}"${linkTarget(def)} class="${classes.join(' ')}" aria-label="${ariaLabel}">${icon}</a>`;
  }
  return `<a href="${escapeHtml(linkHref(def))}"${linkTarget(def)} class="${classes.join(' ')}"><span class="button-label">${label}</span>${buttonIcon(def.icon)}</a>`;
}

// Pages a "Page on this website" link may point to (same list as in the Sanity link options).
const INTERNAL_PAGES = ['/', '/learn-with-us', '/in-practice', '/flowlab', '/about', '/de-risking'];
// Links saved with a page's old path
const RENAMED_PAGES: Record<string, string> = {
  '/de-risking-poster': '/de-risking',
  '/workshop': '/learn-with-us',
  '/training': '/learn-with-us',
};

/** href for a link to a page of this site, with an optional anchor, e.g. "/#shift". */
function internalHref(def: any): string {
  const saved = RENAMED_PAGES[def.page] || def.page;
  const page = INTERNAL_PAGES.includes(saved) ? saved : '/';
  const anchor = (def.anchor || '').replace(/^#/, '').trim();
  return anchor ? `${page}#${anchor}` : page;
}

const IMAGE_WIDTHS = ['full', 'large', 'medium', 'small'];
const IMAGE_ALIGNMENTS = ['left', 'center', 'right'];
const IMAGE_MOBILE_WIDTHS = ['full', 'large', 'medium', 'small'];

/** Width, Alignment and Mobile width classes of an image (the editor's image options). */
export function imageSizeClasses(block: any): string {
  return `rt-image--${pick(block?.width, IMAGE_WIDTHS, 'full')} rt-image-align--${pick(block?.alignment, IMAGE_ALIGNMENTS, 'center')} rt-image-mobile--${pick(block?.mobileWidth, IMAGE_MOBILE_WIDTHS, 'full')}`;
}

/**
 * The size in a Sanity image's asset id (e.g. image-…-2400x1600-png). Given to the <img> as width
 * and height, so the browser reserves the image's space before it has loaded.
 */
export function imageDimensions(source: any): { width: number; height: number } | null {
  const id = source?.asset?._ref || source?.asset?._id || '';
  const match = /-(\d+)x(\d+)-[a-z]+$/.exec(id);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

function imageDimensionAttributes(source: any): string {
  const size = imageDimensions(source);
  return size ? ` width="${size.width}" height="${size.height}"` : '';
}

function renderImage(block: any): string {
  const imgUrl = urlForImage(block);
  if (!imgUrl) return '';
  const mobileUrl = urlForImage(block.mobileImage);
  const img = `<img src="${imgUrl}" alt="${escapeHtml(block.alt || '')}"${imageDimensionAttributes(block)} loading="lazy" />`;
  // With a mobile image, phones (narrower than 768px) get that image instead.
  const media = mobileUrl
    ? `<picture><source media="(max-width: 767px)" srcset="${mobileUrl}"${imageDimensionAttributes(block.mobileImage)} />${img}</picture>`
    : img;
  return `
          <figure class="content-embedded-image ${imageSizeClasses(block)}${block.animation === 'chain' ? ' rt-image-anim--chain' : ''}">
            ${media}
            ${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''}
          </figure>
        `;
}

function renderBox(block: any, options: RenderOptions): string {
  const surface = surfaceAttributes('rt-box', resolveSurface(block.background, block.backgroundCustom));
  const border = resolveBorder(block.topBorder, block.topBorderCustom);
  // Card with Accent "Left": the border colour goes on the left side instead of the top
  const accentLeft = Boolean(block.card && border && block.accent === 'left');
  const classes = [
    'rt-box',
    surface.classes,
    border && !accentLeft ? `rt-box--border-${border.key}` : '',
    accentLeft ? 'rt-box--accent-left' : '',
    block.rounded === false ? '' : 'rt-box--rounded',
    block.centred ? 'rt-box--centred' : '',
    block.card ? 'rt-box--card' : '',
  ].filter(Boolean).join(' ');
  const styles = [
    surface.style,
    border?.key === 'custom' && !accentLeft ? `--box-border-color: ${border.hex}` : '',
    accentLeft ? `--box-accent-color: ${border!.hex}` : '',
  ].filter(Boolean).join('; ');
  const style = styles ? ` style="${styles}"` : '';
  return `<div class="${classes}"${style}><div class="rt-flow">${portableTextToHtml(block.content, options)}</div></div>`;
}

function renderColumns(block: any, options: RenderOptions): string {
  const count = block.columnCount === 3 ? 3 : 2;
  const align = pick(block.verticalAlign, ['top', 'middle', 'bottom'], 'top');
  const columns = [block.column1, block.column2, block.column3].slice(0, count);
  const widths = count === 2 ? pick(block.widths, ['equal', 'wideNarrowSoft', 'wideNarrow', 'narrowWide'], 'equal') : 'equal';
  const inner = columns
    .map((column) => `<div class="rt-column rt-flow">${portableTextToHtml(column, options)}</div>`)
    .join('');
  const widthClass = widths === 'equal' ? '' : ` rt-columns--${widths}`;
  return `<div class="rt-columns rt-columns--${count} rt-columns--${align}${widthClass}">${inner}</div>`;
}

// The two loops of the Infinity loop block (drawn in a 1000 x 420 area; the visible part is 364 high); they meet in the middle.
const LOOP_LEFT = 'M500,210 C440,120 370,40 265,40 C150,40 60,115 60,210 C60,305 150,380 265,380 C370,380 440,300 500,210 Z';
const LOOP_RIGHT = 'M500,210 C560,120 630,40 735,40 C850,40 940,115 940,210 C940,305 850,380 735,380 C630,380 560,300 500,210 Z';

/** Infinity loop: two connected loops, each with a title and text inside, in its own palette colour.
 *  On phones the shape is hidden and the two texts become stacked blocks (see sections.css). */
function renderInfinityLoop(block: any): string {
  const color = (key: any, fallback: string) => PALETTE[paletteKey(key) || ''] || PALETTE[fallback];
  const left = color(block.leftColor, 'okaloa-blue');
  const right = color(block.rightColor, 'okaloa-green');
  const item = (side: string) => {
    const title = escapeHtml(block[`${side}Title`] || '');
    const text = escapeHtml(block[`${side}Text`] || '').replace(/\n/g, '<br />');
    if (!title && !text) return `<div class="rt-loop__item rt-loop__item--${side}"></div>`;
    return `<div class="rt-loop__item rt-loop__item--${side}">${title ? `<p class="rt-loop__title">${title}</p>` : ''}${text ? `<p class="rt-loop__text">${text}</p>` : ''}</div>`;
  };
  return `<div class="rt-loop" style="--loop-left: ${left}; --loop-right: ${right}">`
    + `<svg class="rt-loop__shape" viewBox="0 28 1000 364" aria-hidden="true" focusable="false">`
    + `<path class="rt-loop__path rt-loop__path--left" d="${LOOP_LEFT}" />`
    + `<path class="rt-loop__path rt-loop__path--right" d="${LOOP_RIGHT}" />`
    + `</svg>${item('left')}${item('right')}</div>`;
}

const LIST_OPEN_TAGS: Record<string, string> = {
  bullet: '<ul class="content-list bullet-list">',
  number: '<ol class="content-list number-list">',
  check: '<ul class="content-list check-list">',
};

/** True when a paragraph holds two or more buttons and nothing else: shown as a button row. */
function isButtonRow(block: any): boolean {
  const buttonKeys = new Set(
    (block.markDefs || []).filter((def: any) => def?._type === 'link' && def.asButton).map((def: any) => def._key)
  );
  if (buttonKeys.size === 0) return false;
  const visible = (block.children || []).filter((child: any) => (child?.text || '').trim());
  const buttons = new Set<string>();
  for (const child of visible) {
    const key = (child.marks || []).find((mark: string) => buttonKeys.has(mark));
    if (!key) return false; // other text in the paragraph: leave it as a normal paragraph
    buttons.add(key);
  }
  return buttons.size >= 2;
}

/** Text alignment class from the block style or a Text Alignment annotation ('' when none). */
function blockAlignClass(block: any): string {
  const style = block.style || 'normal';
  if (['center', 'right', 'left', 'justify'].includes(style)) return `text-align-${style}`;
  const alignDef = (block.markDefs || []).find(
    (def: any) => def?._type === 'textAlignment' && def.alignment && def.alignment !== 'default'
  );
  return alignDef ? `text-align-${alignDef.alignment}` : '';
}

export function portableTextToHtml(blocks: any, options: RenderOptions = {}): string {
  if (!blocks) return '';
  if (typeof blocks === 'string') {
    return `<p class="block-paragraph">${escapeHtml(blocks).replace(/\n/g, '<br />')}</p>`;
  }
  if (!Array.isArray(blocks)) return '';

  let html = '';
  let currentListType: string | null = null;

  const closeList = () => {
    if (currentListType === 'bullet' || currentListType === 'check') {
      html += '</ul>';
    } else if (currentListType === 'number') {
      html += '</ol>';
    }
    currentListType = null;
  };

  for (const block of blocks) {
    if (!block) continue;

    // 1. Line Separator element
    if (block._type === 'separator' || block._type === 'hr' || block._type === 'lineBreak') {
      closeList();
      const style = block.style || 'thin';
      html += `<hr class="content-separator separator-${style}" />`;
      continue;
    }

    // 2. Quote Block element
    if (block._type === 'quote') {
      closeList();
      const quoteText = block.text || '';
      const author = block.author || '';
      const role = block.role || '';
      const borderStyle = block.borderStyle || 'accent-left';
      html += `
        <blockquote class="content-quote quote-${borderStyle}">
          <p class="quote-text">"${escapeHtml(quoteText)}"</p>
          ${(author || role) ? `<cite class="quote-author">— ${escapeHtml(author)}${role ? `, <span class="quote-role">${escapeHtml(role)}</span>` : ''}</cite>` : ''}
        </blockquote>
      `;
      continue;
    }

    // 3. Embedded Image element
    if (block._type === 'image' || block._type === 'imageBlock') {
      closeList();
      html += renderImage(block);
      continue;
    }

    // 3b. Box and Columns (each contains its own rich text)
    if (block._type === 'box') {
      closeList();
      html += renderBox(block, options);
      continue;
    }
    if (block._type === 'columns') {
      closeList();
      html += renderColumns(block, options);
      continue;
    }
    if (block._type === 'infinityLoop') {
      closeList();
      html += renderInfinityLoop(block);
      continue;
    }

    // 4. Standard Block element (Paragraphs, Headings, Lists)
    if (block._type === 'block') {
      const isListItem = Boolean(block.listItem);
      const listType = block.listItem; // 'bullet' or 'number'

      if (isListItem) {
        if (currentListType !== listType) {
          closeList();
          currentListType = listType;
          html += LIST_OPEN_TAGS[listType] || LIST_OPEN_TAGS.bullet;
        }
        let innerText = renderChildren(block);
        if (!innerText || !innerText.trim()) {
          innerText = '<br />';
        }
        // "Bullet / number colour" chosen on (part of) this item's text
        const usedMarks = (block.children || []).flatMap((child: any) => child?.marks || []);
        const marker = (block.markDefs || []).find(
          (def: any) => def?._type === 'listMarker' && usedMarks.includes(def._key)
        );
        const markerColor = marker ? colorAttributes('marker', marker.color, marker.customColor) : null;
        // Text Alignment on a list item (centre/right also moves the marker, see global.css)
        const alignClass = blockAlignClass(block);
        const liClasses = [markerColor?.classes, alignClass].filter(Boolean).join(' ');
        html += `<li${liClasses ? ` class="${liClasses}"` : ''}${markerColor?.style || ''}>${innerText}</li>`;
      } else {
        closeList();
        const isEmpty = !(block.children || []).some((child: any) => (child?.text || '').trim());
        if (isEmpty && options.skipEmptyParagraphs) continue;
        let innerText = renderChildren(block);
        if (!innerText || !innerText.trim()) {
          innerText = '<br />';
        }
        const style = block.style || 'normal';
        const alignName = blockAlignClass(block);
        const alignClass = alignName ? ` ${alignName}` : '';

        let tag = 'p';
        if (style === 'h2') tag = options.h2As || 'h2';
        else if (style === 'h3') tag = 'h3';
        else if (style === 'h4') tag = 'h4';
        else if (style === 'blockquote') tag = 'blockquote';

        let extraClass = style === 'lead' ? ' lead-text' : style === 'label' ? ' rt-label' : style === 'small' ? ' rt-small-note' : '';
        if (tag === 'p' && isButtonRow(block)) extraClass += ' rt-button-row';
        if (tag === 'blockquote') extraClass += ' content-quote quote-accent-left';

        html += `<${tag} class="block-paragraph${alignClass}${extraClass}">${innerText}</${tag}>`;
      }
    }
  }

  closeList();
  return html;
}
