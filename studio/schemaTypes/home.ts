import {defineType, defineField} from 'sanity'

const section = (name: string, title: string, type = 'pageSection') =>
  defineField({name, title, type, options: {collapsible: true, collapsed: true}})

export default defineType({
  name: 'home',
  title: 'Homepage',
  type: 'document',
  fields: [
    section('hero', 'Hero', 'heroSection'),
    section('shift', '01 — The shift'),
    section('yourTurn', '02 — Your turn'),
    section('riskOrigin', '03 — Where risk comes from'),
    section('aiChanges', '04 — What AI changes'),
    section('differentQuestion', '05 — A different question'),
    section('whereToStart', '06 — Where to start'),
  ],
  preview: {select: {id: '_id'}, prepare: () => ({title: 'Homepage'})},
})

export {section}
