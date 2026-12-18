import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'
import {StudioLayout} from './studioStyles'

const SINGLETON_TYPES = new Set(['home', 'learnWithUs', 'homepage', 'about', 'flowlab', 'inPractice', 'workshop', 'training', 'deRiskingPoster', 'footer'])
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

      // Single document for the Okaloa Flowlab Page
      S.listItem()
        .title('Okaloa Flowlab Page')
        .id('flowlab-singleton')
        .child(
          S.document()
            .schemaType('flowlab')
            .documentId('flowlab')
            .title('Okaloa Flowlab Page')
        ),

      // Single document for the About Page
      S.listItem()
        .title('About Page')
        .id('about-singleton')
        .child(
          S.document()
            .schemaType('about')
            .documentId('about')
            .title('About Page')
        ),

      // Single document for the Workshop Page
      S.listItem()
        .title('Workshop Page')
        .id('workshop-singleton')
        .child(
          S.document()
            .schemaType('workshop')
            .documentId('workshop')
            .title('Workshop Page')
        ),

      // Single document for the Training Page
      S.listItem()
        .title('Training Page')
        .id('training-singleton')
        .child(
          S.document()
            .schemaType('training')
            .documentId('training')
            .title('Training Page')
        ),

      // Single document for the De-risking Page (/de-risking; internal name deRiskingPoster)
      S.listItem()
        .title('De-risking Page')
        .id('de-risking-poster-singleton')
        .child(
          S.document()
            .schemaType('deRiskingPoster')
            .documentId('deRiskingPoster')
            .title('De-risking Page')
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

      S.divider(),

      // Old homepage: no longer shown on the website, kept for reference only
      // (the footer tagline now comes from the Footer document).
      S.listItem()
        .title('Homepage (old)')
        .id('homepage-singleton')
        .child(
          S.document()
            .schemaType('homepage')
            .documentId('homepage')
            .title('Homepage (old)')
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

