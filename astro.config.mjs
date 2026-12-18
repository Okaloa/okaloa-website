// @ts-check
import { defineConfig } from 'astro/config';

import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  adapter: vercel(),
  // Old pages: the De-risking page used to be the De-risking Poster page; the old Workshop and
  // Training pages are now covered by Learn with us
  redirects: {
    '/de-risking-poster': '/de-risking',
    '/workshop': '/learn-with-us',
    '/training': '/learn-with-us',
  },
});