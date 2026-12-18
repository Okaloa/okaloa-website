// @ts-check
import { defineConfig } from 'astro/config';

import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  adapter: vercel(),
  // The De-risking page used to be the De-risking Poster page
  redirects: {
    '/de-risking-poster': '/de-risking',
  },
});