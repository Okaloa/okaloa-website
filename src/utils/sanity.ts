import {createClient} from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

const SANITY_PROJECT_ID = import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'b7wqv3yo';
const SANITY_DATASET = import.meta.env.PUBLIC_SANITY_DATASET || 'production';

export const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  useCdn: false, // false to ensure published changes appear immediately on refresh
  apiVersion: '2025-07-01'
})

const builder = imageUrlBuilder(sanityClient)

/** Fetch a single-document page (e.g. "home") by its id; null when it can't be loaded. */
export async function fetchSingleton(id: string): Promise<any> {
  try {
    return await sanityClient.fetch(
      `*[_id in [$id, "drafts." + $id]] | order(_updatedAt desc)[0]`,
      { id }
    );
  } catch (e) {
    console.error(`Failed to fetch "${id}" from Sanity CMS:`, e);
    return null;
  }
}

/** The footer tagline, which is still stored in the old homepage document ("Homepage (old)"). */
export async function fetchFooterTagline(): Promise<any> {
  const tagline = await sanityClient.fetch(
    `*[_type == "homepage" && (_id == "homepage" || _id == "drafts.homepage")] | order(_updatedAt desc)[0].footerTagline`
  ).catch(() => null);
  return tagline ?? undefined; // undefined lets the Layout fall back to its default text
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

// Option values allowed in the Box / Columns / section schemas (anything else falls back to the default).
export const SURFACE_BACKGROUNDS = ['white', 'lightGrey', 'dark'];
const BOX_BORDERS = ['none', 'red', 'dark'];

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

/** The CSS class that sets light or dark text for a background. */
export function surfaceClass(background: string): string {
  return background === 'dark' ? 'surface-dark' : 'surface-light';
}

interface RenderOptions {
  /** Render "Heading 2" with another tag, e.g. 'h1' in a page hero. */
  h2As?: 'h1' | 'h2';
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

  return block.children.map((child: any) => {
    if (!child) return '';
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
          const target = def.blank ? ' target="_blank" rel="noopener noreferrer"' : '';
          const linkClass = def.asButton ? 'content-button' : 'content-link';
          text = `<a href="${escapeHtml(href)}"${target} class="${linkClass}">${text}</a>`;
        } else if (def._type === 'fontFamily') {
          if (def.family && def.family !== 'default') {
            text = `<span class="font-family-${def.family}">${text}</span>`;
          }
        } else if (def._type === 'textColor') {
          if (def.color && def.color !== 'default' && def.color !== 'none') {
            text = `<span class="text-color-${def.color}">${text}</span>`;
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
  }).join('');
}

// Pages a "Page on this website" link may point to (same list as in the Sanity link options).
const INTERNAL_PAGES = ['/', '/learn-with-us', '/flowlab', '/about', '/workshop', '/training', '/de-risking-poster'];

/** href for a link to a page of this site, with an optional anchor, e.g. "/#shift". */
function internalHref(def: any): string {
  const page = INTERNAL_PAGES.includes(def.page) ? def.page : '/';
  const anchor = (def.anchor || '').replace(/^#/, '').trim();
  return anchor ? `${page}#${anchor}` : page;
}

const IMAGE_WIDTHS = ['full', 'medium', 'small'];

function renderImage(block: any): string {
  const imgUrl = urlForImage(block);
  if (!imgUrl) return '';
  const mobileUrl = urlForImage(block.mobileImage);
  const img = `<img src="${imgUrl}" alt="${escapeHtml(block.alt || '')}" loading="lazy" />`;
  // With a mobile image, phones (narrower than 768px) get that image instead.
  const media = mobileUrl
    ? `<picture><source media="(max-width: 767px)" srcset="${mobileUrl}" />${img}</picture>`
    : img;
  return `
          <figure class="content-embedded-image rt-image--${pick(block.width, IMAGE_WIDTHS, 'full')}">
            ${media}
            ${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''}
          </figure>
        `;
}

function renderBox(block: any, options: RenderOptions): string {
  const background = pick(block.background, SURFACE_BACKGROUNDS, 'white');
  const border = pick(block.topBorder, BOX_BORDERS, 'none');
  const classes = [
    'rt-box',
    `rt-box--${background}`,
    surfaceClass(background),
    border !== 'none' ? `rt-box--border-${border}` : '',
    block.rounded === false ? '' : 'rt-box--rounded',
  ].filter(Boolean).join(' ');
  return `<div class="${classes}"><div class="rt-flow">${portableTextToHtml(block.content, options)}</div></div>`;
}

function renderColumns(block: any, options: RenderOptions): string {
  const count = block.columnCount === 3 ? 3 : 2;
  const align = pick(block.verticalAlign, ['top', 'middle'], 'top');
  const columns = [block.column1, block.column2, block.column3].slice(0, count);
  const inner = columns
    .map((column) => `<div class="rt-column rt-flow">${portableTextToHtml(column, options)}</div>`)
    .join('');
  return `<div class="rt-columns rt-columns--${count} rt-columns--${align}">${inner}</div>`;
}

const LIST_OPEN_TAGS: Record<string, string> = {
  bullet: '<ul class="content-list bullet-list">',
  number: '<ol class="content-list number-list">',
  check: '<ul class="content-list check-list">',
};

// Palette for "Bullet / number colour" (same values as Text Color in Sanity).
const MARKER_COLORS = ['brand-red', 'muted', 'dark', 'white', 'navy', 'green', 'amber'];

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
        const markerClass = marker && MARKER_COLORS.includes(marker.color) ? ` class="marker-${marker.color}"` : '';
        html += `<li${markerClass}>${innerText}</li>`;
      } else {
        closeList();
        let innerText = renderChildren(block);
        if (!innerText || !innerText.trim()) {
          innerText = '<br />';
        }
        const style = block.style || 'normal';
        let alignClass = '';
        if (style === 'center') alignClass = ' text-align-center';
        else if (style === 'right') alignClass = ' text-align-right';
        else if (style === 'left') alignClass = ' text-align-left';
        else if (style === 'justify') alignClass = ' text-align-justify';

        // Also pick up textAlignment annotation if applied to any child span
        if (!alignClass && block.markDefs && Array.isArray(block.markDefs)) {
          const alignDef = block.markDefs.find(
            (def: any) => def._type === 'textAlignment' && def.alignment && def.alignment !== 'default'
          );
          if (alignDef) alignClass = ` text-align-${alignDef.alignment}`;
        }

        let tag = 'p';
        if (style === 'h2') tag = options.h2As || 'h2';
        else if (style === 'h3') tag = 'h3';
        else if (style === 'h4') tag = 'h4';
        else if (style === 'blockquote') tag = 'blockquote';

        let extraClass = style === 'lead' ? ' lead-text' : '';
        if (tag === 'blockquote') extraClass += ' content-quote quote-accent-left';

        html += `<${tag} class="block-paragraph${alignClass}${extraClass}">${innerText}</${tag}>`;
      }
    }
  }

  closeList();
  return html;
}
