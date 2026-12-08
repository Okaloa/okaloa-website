import {defineType} from 'sanity'
import {section} from './home'

export default defineType({
  name: 'learnWithUs',
  title: 'Learn with us',
  type: 'document',
  fields: [
    section('hero', 'Hero', 'heroSection'),
    section('section1', 'Section 1'),
    section('section2', 'Section 2'),
    section('section3', 'Section 3'),
    section('section4', 'Section 4'),
    section('section5', 'Section 5'),
    section('section6', 'Section 6'),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'Learn with us'})},
})
