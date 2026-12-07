import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'
import { Content } from '@/blocks/Content/config'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { name: 'heading', type: 'text', defaultValue: 'Get in touch' },
            {
              name: 'note',
              type: 'textarea',
              admin: {
                description: 'One or two lines: what you are open to and how fast you reply.',
              },
            },
            {
              name: 'email',
              type: 'email',
              admin: { description: 'Shown large as the main way to reach you.' },
            },
            {
              name: 'socials',
              type: 'array',
              maxRows: 6,
              admin: { initCollapsed: true, description: 'e.g. GitHub, LinkedIn, CV.' },
              fields: [link({ appearances: false })],
            },
          ],
        },
        {
          label: 'Links',
          fields: [
            {
              name: 'navItems',
              type: 'array',
              label: 'Site links',
              fields: [
                link({
                  appearances: false,
                }),
              ],
              maxRows: 6,
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: '@/Footer/RowLabel#RowLabel',
                },
              },
            },
            {
              name: 'owner',
              type: 'text',
              defaultValue: 'Nurullah',
              admin: { description: 'Used in the copyright line: © year owner.' },
            },
          ],
        },
        {
          label: 'Extra content',
          fields: [
            {
              name: 'Content',
              type: 'blocks',
              blocks: [Content],
              admin: { description: 'Optional rich text shown under the email.' },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
