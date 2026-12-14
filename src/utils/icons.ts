// Button icons: line icons from Lucide (lucide-static 1.91.0, ISC licence, https://lucide.dev).
// They use the text colour of the button (currentColor) and are sized in CSS (sections.css).

const ICON_PATHS: Record<string, string> = {
  arrowRight: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />',
  download: '<path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" />',
  externalLink: '<path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />',
};

/** The icon as inline SVG ('' for "None" or an unknown name). Hidden from screen readers. */
export function buttonIcon(name: string | undefined): string {
  const paths = name ? ICON_PATHS[name] : undefined;
  if (!paths) return '';
  return `<svg class="button-icon button-icon--${name}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
}
