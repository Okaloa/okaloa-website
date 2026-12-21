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
    // Old Wix site (okaloa.com before the move to Vercel): every old page sends visitors to the
    // closest new page. All of these are permanent (301) redirects, Astro's default.
    '/dojo-community': '/',
    '/contact-us': '/',
    '/scaling-patterns-masterclass': '/learn-with-us',
    '/our-learning-journeys': '/learn-with-us',
    '/advance-with-okaloa-flowlab': '/flowlab',
    '/find-lab': '/',
    '/about-dojo': '/',
    '/become-facilitator': '/',
    '/faq': '/',
    '/shop': '/',
    '/back-to-agile-basics-clinic': '/learn-with-us',
    '/about-flowlab': '/flowlab',
    '/philosophy': '/',
    '/posters': '/',
    '/copy-of-become-a-facilitator': '/',
    '/about-us': '/about',
    '/creating-traction-with-flowlab': '/',
    '/scaled-agile-clinic': '/learn-with-us',
    '/paywall': '/',
    '/purchase': '/flowlab',
    '/facilitator-journey': '/',
    '/about-clinics': '/learn-with-us',
    '/improving-kaban-training-skills': '/learn-with-us',
    '/physical-material': '/flowlab',
    '/journeys-of-learning': '/learn-with-us',
    '/online-plans': '/flowlab',
    '/book-online': '/',
    '/copy-of-about-okaloa-dojo-1': '/',
    '/embark-with-okaloa-flowlab': '/learn-with-us',
    '/dojo-admin': '/',
    '/product-page/blended-set-4-team-flow-set-online-annual-license': '/flowlab',
    '/product-page/okaloa-flowlab-teal-flow': '/flowlab',
    '/product-page/combi-pack-team-flow-set-multi-team-add-on': '/flowlab',
    '/product-page/blended-team-flow-set-team-flow-embark-training-6-credits': '/flowlab',
    '/product-page/blended-set-1-team-flow-set-embark-training-online-annual-license': '/flowlab',
    '/product-page/blended-set-3-team-flow-set-online-annual-license': '/flowlab',
    '/product-page/multi-team-set': '/flowlab',
    '/pricing-plans/plans-pricing': '/flowlab',
    '/release-notes': '/',
    '/release-notes/categories/release-notes': '/',
    '/release-notes/categories/general-posts': '/',
    // /post/... (the old blog posts) is handled in src/pages/post/[...slug].astro
  },
  // The privacy policy (src/content/privacy-policy.md) is shown exactly as written: straight
  // quotes stay straight
  markdown: {
    smartypants: false,
  },
});