import {defineType} from 'sanity'
import {sectionsField} from './sectionsField'

export default defineType({
  name: 'learnWithUs',
  title: 'Learn with us',
  type: 'document',
  fields: [sectionsField()],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'Learn with us'})},
})
