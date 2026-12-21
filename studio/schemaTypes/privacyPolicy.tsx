import {defineType, defineField, defineArrayMember, type FieldProps} from 'sanity'
import {Card, Stack, Text} from '@sanity/ui'

// The Privacy and Cookie Policy (/privacy-policy). Always shown (no "Show this page" checkbox) and
// never in the menu: only the footer links to it. The website shows the text exactly as written here
// (straight quotes stay straight), in one reading column. See src/pages/privacy-policy.astro.

/** The policy text, with a clear warning above it: client contracts refer to this text */
function PolicyTextField(props: FieldProps) {
  return (
    <Stack space={3}>
      <Card padding={3} radius={2} tone="caution" border>
        <Stack space={3}>
          <Text size={1} weight="semibold">
            ⚠ Our client contracts refer to this text.
          </Text>
          <Text size={1}>
            Change it only when Okaloa has decided to update the policy, and then also update the
            date on the “Last updated” line. Every change is visible on the website as soon as you
            publish it.
          </Text>
        </Stack>
      </Card>
      {props.renderDefault(props)}
    </Stack>
  )
}

export default defineType({
  name: 'privacyPolicy',
  title: 'Privacy and Cookie Policy',
  type: 'document',
  fields: [
    defineField({
      name: 'body',
      title: 'Policy text',
      description:
        'Title (Heading 1), section headings (Heading 2), paragraphs, lists and bold text. A line break within a paragraph (Shift+Enter) stays a line break on the website.',
      type: 'array',
      components: {field: PolicyTextField},
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Heading 1 (page title)', value: 'h1'},
            {title: 'Heading 2', value: 'h2'},
          ],
          lists: [
            {title: 'Bullet list', value: 'bullet'},
            {title: 'Numbered list', value: 'number'},
          ],
          marks: {
            decorators: [{title: 'Bold', value: 'strong'}],
            annotations: [
              {
                name: 'plainLink',
                title: 'Link or email',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'Address',
                    description: 'A web address (https://…) or an email address as mailto:name@example.com',
                    type: 'url',
                    validation: (rule) => rule.uri({scheme: ['http', 'https', 'mailto']}),
                  }),
                ],
              },
            ],
          },
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Privacy and Cookie Policy'})},
})
