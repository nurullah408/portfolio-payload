import type { Block } from 'payload'

import { linkGroup } from '@/fields/linkGroup'
import { sectionSettings } from '@/fields/sectionSettings'

export const Headline: Block = {
  slug: 'headline',
  interfaceName: 'HeadlineBlock',
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      admin: { description: "The page's main heading." },
    },
    { name: 'text', type: 'textarea' },
    linkGroup({
      appearances: ['default', 'outline'],
      overrides: { maxRows: 2, label: 'Buttons' },
    }),
    sectionSettings(),
  ],
}
