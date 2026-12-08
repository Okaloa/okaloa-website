import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'homepage',
  title: 'Homepage (old)',
  type: 'document',
  description: 'No longer shown on the website, kept for reference. The footer tagline is still read from here.',
  fields: [
    // Attention Grabber (Hero)
    defineField({
      name: 'heroHeadline',
      title: 'Attention Grabber Title',
      type: 'string',
      description: 'The main bold title text at the top of the homepage.'
    }),
    defineField({
      name: 'heroSection',
      title: 'Attention Grabber / Hero Section',
      type: 'sectionContent',
      description: 'Hero section content block.'
    }),

    // Healthy Risk Culture Section
    defineField({
      name: 'riskCultureTitle',
      title: 'Healthy Risk Culture — Section Title',
      type: 'string',
      description: 'Heading for the Healthy Risk Culture section. Defaults to "Healthy risk culture".'
    }),
    defineField({
      name: 'riskCultureSection',
      title: 'Healthy Risk Culture Section',
      type: 'sectionContent',
      description: 'Healthy Risk Culture section content block.'
    }),
    defineField({
      name: 'riskCultureColumns',
      title: 'Healthy Risk Culture — Two-column content',
      type: 'object',
      description: 'Optional. Shown side by side directly below the main content.',
      fields: [
        defineField({
          name: 'leftColumn',
          title: 'Left column',
          type: 'richText'
        }),
        defineField({
          name: 'rightColumn',
          title: 'Right column',
          type: 'richText'
        })
      ]
    }),
    defineField({
      name: 'riskCultureSection2',
      title: 'Healthy Risk Culture Section — Content below columns',
      type: 'sectionContent',
      description: 'Optional. Healthy Risk Culture content block shown directly below the two-column content.'
    }),

    // De-risking Section
    defineField({
      name: 'deriskingTitle',
      title: 'De-risking — Section Title',
      type: 'string',
      description: 'Heading for the De-risking section. Defaults to "De-risking".'
    }),
    defineField({
      name: 'deriskingSection',
      title: 'De-risking Section',
      type: 'sectionContent',
      description: 'De-risking section content block.'
    }),

    // Is This For You Section
    defineField({
      name: 'whenTitle',
      title: 'Is This For You — Section Title',
      type: 'string',
      description: 'Heading for the Is This For You section. Defaults to "Is this for you?".'
    }),
    defineField({
      name: 'whenSection',
      title: 'Is This For You Section',
      type: 'sectionContent',
      description: 'Is This For You section content block.'
    }),

    // How We Engage Section
    defineField({
      name: 'engageTitle',
      title: 'How We Engage — Section Title',
      type: 'string',
      description: 'Heading for the How We Engage section. Defaults to "How we engage".'
    }),
    defineField({
      name: 'engageSection',
      title: 'How We Engage Section',
      type: 'sectionContent',
      description: 'How We Engage section content block.'
    }),

    // It's Working Section (Between Is This For You and About)
    defineField({
      name: 'workingTitle',
      title: 'It\'s Working — Section Title',
      type: 'string',
      description: 'Heading for the It\'s Working section. Defaults to "It\'s working".'
    }),
    defineField({
      name: 'workingSection',
      title: 'It\'s Working Section Content',
      type: 'sectionContent',
      description: 'It\'s Working section content block.'
    }),

    // Upcoming Events Section Settings
    defineField({
      name: 'eventsSectionText',
      title: 'Upcoming Events Section Description / Subheader (Optional)',
      type: 'richText',
      description: 'Optional rich text block underneath the Upcoming Events title.'
    }),
    defineField({
      name: 'eventsEmptyText',
      title: 'No Upcoming Events Message (Optional)',
      type: 'richText',
      description: 'Message displayed when there are no upcoming events. Leave blank if you do not want to show any message.'
    }),
    defineField({
      name: 'events',
      title: 'Upcoming Events List',
      type: 'array',
      description: 'Add and manage upcoming events directly here.',
      of: [
        {
          type: 'object',
          name: 'eventItem',
          title: 'Event',
          options: {
            modal: { type: 'dialog', width: 'medium' }
          },
          fields: [
            defineField({
              name: 'title',
              title: 'Event Title',
              type: 'string',
              validation: (Rule) => Rule.required()
            }),
            defineField({
              name: 'date',
              title: 'Event Date',
              type: 'date',
              options: {
                dateFormat: 'YYYY-MM-DD'
              },
              validation: (Rule) => Rule.required()
            }),
            defineField({
              name: 'description',
              title: 'Event Description',
              type: 'richText',
              description: 'Rich text description with links, bold, lists, and formatting options.'
            }),
            defineField({
              name: 'link',
              title: 'Registration Link (URL)',
              type: 'url',
              description: 'Link where users can register.'
            })
          ],
          preview: {
            select: {
              title: 'title',
              date: 'date'
            },
            prepare({ title, date }) {
              return {
                title: title || 'Untitled Event',
                subtitle: date || 'No date set'
              }
            }
          }
        }
      ]
    }),

    // Footer Settings
    defineField({
      name: 'footerTagline',
      title: 'Footer Tagline / Text Under Logo',
      type: 'richText',
      description: 'Text block displayed underneath the Okaloa logo in the website footer. Supports multiple paragraphs, newlines, formatting, and links.'
    }),
  ]
})
