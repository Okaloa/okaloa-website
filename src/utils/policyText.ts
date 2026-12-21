// HTML for the Privacy and Cookie Policy text from Sanity: plain headings, paragraphs, lists, bold
// text and links, the same HTML the page had when the text was a Markdown file. Kept apart from
// portableTextToHtml (the other pages), whose extra formatting and classes would change the page.

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttribute = (text: string) => escapeHtml(text).replace(/"/g, '&quot;');

/** Anchor id of a heading, e.g. "1. What data…?" → "1-what-data…" (as on the Markdown page) */
const headingId = (text: string) =>
  text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

function spans(block: any): string {
  const links = new Map((block.markDefs || []).map((def: any) => [def._key, def]));
  return (block.children || []).map((span: any) => {
    let html = escapeHtml(span.text || '');
    for (const mark of span.marks || []) {
      if (mark === 'strong') html = `<strong>${html}</strong>`;
      const link: any = links.get(mark);
      if (link?.href) html = `<a href="${escapeAttribute(link.href)}">${html}</a>`;
    }
    return html;
  }).join('');
}

const plainText = (block: any) => (block.children || []).map((span: any) => span.text || '').join('');

export function policyTextToHtml(blocks: any[] | undefined): string {
  const out: string[] = [];
  let list: string | null = null; // 'ul' or 'ol' while inside a list
  for (const block of blocks || []) {
    if (block?._type !== 'block') continue;
    const tag = block.listItem === 'number' ? 'ol' : block.listItem ? 'ul' : null;
    if (list && tag !== list) {
      out.push(`</${list}>`);
      list = null;
    }
    if (tag) {
      if (!list) out.push(`<${tag}>`);
      list = tag;
      out.push(`<li>${spans(block)}</li>`);
    } else if (block.style === 'h1' || block.style === 'h2') {
      out.push(`<${block.style} id="${headingId(plainText(block))}">${spans(block)}</${block.style}>`);
    } else {
      out.push(`<p>${spans(block)}</p>`);
    }
  }
  if (list) out.push(`</${list}>`);
  return out.join('\n');
}
