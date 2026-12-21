import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'
import {StudioLayout} from './studioStyles'

const SINGLETON_TYPES = new Set(['home', 'learnWithUs', 'about', 'flowlab', 'inPractice', 'deRiskingPoster', 'privacyPolicy', 'footer'])
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

const myStructure = (S: any) =>
  S.list()
    .title('Content')
    .items([
      // Single document for the new Homepage
      S.listItem()
        .title('Homepage')
        .id('home-singleton')
        .child(
          S.document()
            .schemaType('home')
            .documentId('home')
            .title('Homepage')
        ),

      // Single document for the Learn with us Page
      S.listItem()
        .title('Learn with us')
        .id('learn-with-us-singleton')
        .child(
          S.document()
            .schemaType('learnWithUs')
            .documentId('learnWithUs')
            .title('Learn with us')
        ),

      // Single document for the In practice Page
      S.listItem()
        .title('In practice')
        .id('in-practice-singleton')
        .child(
          S.document()
            .schemaType('inPractice')
            .documentId('inPractice')
            .title('In practice')
        ),

      // Single document for the De-risking Page (/de-risking; internal name deRiskingPoster)
      S.listItem()
        .title('De-risking')
        .id('de-risking-poster-singleton')
        .child(
          S.document()
            .schemaType('deRiskingPoster')
            .documentId('deRiskingPoster')
            .title('De-risking')
        ),

      // Single document for the Okaloa Flowlab Page
      S.listItem()
        .title('Okaloa Flowlab')
        .id('flowlab-singleton')
        .child(
          S.document()
            .schemaType('flowlab')
            .documentId('flowlab')
            .title('Okaloa Flowlab')
        ),

      // Single document for the About Page
      S.listItem()
        .title('About')
        .id('about-singleton')
        .child(
          S.document()
            .schemaType('about')
            .documentId('about')
            .title('About')
        ),

      S.divider(),

      // Pages only reachable through links, never in the menu
      S.listItem()
        .title('Privacy and Cookie Policy')
        .id('privacy-policy-singleton')
        .child(
          S.document()
            .schemaType('privacyPolicy')
            .documentId('privacyPolicy')
            .title('Privacy and Cookie Policy')
        ),

      S.divider(),

      // Footer on every page (except its Navigation column, which is fixed in the code)
      S.listItem()
        .title('Footer')
        .id('footer-singleton')
        .child(
          S.document()
            .schemaType('footer')
            .documentId('footer')
            .title('Footer')
        ),

    ])

export default defineConfig({
  name: 'default',
  title: 'Okaloa CMS',

  projectId: 'b7wqv3yo',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: myStructure,
    }),
  ],

  schema: {
    types: schemaTypes,
  },

  studio: {
    components: {layout: StudioLayout},
  },

  document: {
    // For singleton types, filter out actions that are not allowed (like delete/duplicate)
    actions: (prev, context) => {
      if (SINGLETON_TYPES.has(context.schemaType)) {
        return prev.filter(({ action }) => action && SINGLETON_ACTIONS.has(action))
      }
      return prev
    },
  },
})

