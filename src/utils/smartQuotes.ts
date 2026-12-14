/**
 * Typographic ("curly") quotes for text that comes from Sanity, applied when the page is rendered.
 * The content in Sanity itself stays unchanged.
 *
 *   isn't → isn’t   users' → users’   'word' → ‘word’   "word" → “word”
 *
 * Only fields that are shown as text are converted (span text, headings/titles, labels, alt texts,
 * captions, accessible labels, quotes); links, colours, sizes and other settings are never touched.
 * Within text, URLs and email addresses are left as they are, and so is text marked as Code.
 */

const WORD = /[\p{L}\p{N}]/u;
const SPACE_OR_OPENING = /[\s([{‘“—–\-\/]/u;
// URLs, www-addresses and email addresses inside text are kept exactly as typed.
const PROTECTED = /(?:https?:\/\/|mailto:|tel:|www\.)\S+|[^\s@]+@[^\s@]+\.[^\s@]+/gi;

/** Converts the straight quotes in `text`; `before`/`after` are the characters around it (for text split into pieces). */
export function smartQuotesText(text: string, before = '', after = ''): string {
  if (!text || !/['"]/.test(text)) return text;
  const protectedAt = new Set<number>();
  for (const m of text.matchAll(PROTECTED)) for (let i = 0; i < m[0].length; i++) protectedAt.add(m.index! + i);

  const chars = [...text];
  // Index in UTF-16 units for the protected check (chars may contain surrogate pairs).
  let unit = 0;
  return chars
    .map((ch, i) => {
      const at = unit;
      unit += ch.length;
      if ((ch !== "'" && ch !== '"') || protectedAt.has(at)) return ch;
      const prev = i > 0 ? chars[i - 1] : before.slice(-1);
      const next = i < chars.length - 1 ? chars[i + 1] : [...after][0] || '';
      const atStart = !prev || SPACE_OR_OPENING.test(prev);
      const nextEmpty = !next || /\s/.test(next);
      if (ch === "'") {
        // Opening quote only at the start of a word that doesn't begin with a digit ('90s is an elision).
        return atStart && !nextEmpty && !/\p{N}/u.test(next) ? '‘' : '’';
      }
      return atStart && !nextEmpty ? '“' : '”';
    })
    .join('');
}

/** Field names whose string value is shown on the page. */
const TEXT_KEYS = new Set(['alt', 'caption', 'ariaLabel', 'label', 'title', 'text', 'author', 'role']);
const isTextKey = (key: string) => TEXT_KEYS.has(key) || /(Title|Headline)$/.test(key);

function convertBlock(block: any): any {
  const children = Array.isArray(block.children) ? block.children : [];
  const texts = children.map((c: any) => (typeof c?.text === 'string' ? c.text : ''));
  const newChildren = children.map((child: any, i: number) => {
    if (typeof child?.text !== 'string' || (child.marks || []).includes('code')) return child;
    // Neighbouring pieces give the context, so a quote right before a bold word still opens.
    const before = texts.slice(0, i).join('');
    const after = texts.slice(i + 1).join('');
    return {...child, text: smartQuotesText(child.text, before, after)};
  });
  return {...block, children: newChildren, markDefs: convertDeep(block.markDefs)};
}

/** Returns a copy of Sanity data with curly quotes in every text field. */
export function convertDeep(value: any): any {
  if (Array.isArray(value)) return value.map(convertDeep);
  if (!value || typeof value !== 'object') return value;
  if (value._type === 'block' && Array.isArray(value.children)) return convertBlock(value);
  const out: any = {};
  for (const [key, v] of Object.entries(value)) {
    out[key] = typeof v === 'string' ? (isTextKey(key) ? smartQuotesText(v) : v) : convertDeep(v);
  }
  return out;
}

/** For a query that returns a string directly (e.g. a title): converts it too. */
export function smartQuotes(value: any): any {
  return typeof value === 'string' ? smartQuotesText(value) : convertDeep(value);
}
