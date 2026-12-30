import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'
import { sectionSettings } from '@/fields/sectionSettings'

export const Journey: Block = {
  slug: 'journey',
  interfaceName: 'JourneyBlock',
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'chapters',
      type: 'array',
      minRows: 1,
      admin: {
        initCollapsed: true,
        components: { RowLabel: '@/blocks/Journey/RowLabel#RowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'period',
              type: 'text',
              label: 'Year',
              required: true,
              maxLength: 12,
              admin: { description: 'A year, or a word like "Now".' },
            },
            { name: 'title', type: 'text', required: true },
          ],
        },
        {
          name: 'story',
          type: 'richText',
          editor: lexicalEditor({
            features: ({ rootFeatures }) => [
              ...rootFeatures,
              FixedToolbarFeature(),
              InlineToolbarFeature(),
            ],
          }),
        },
        { name: 'image', type: 'upload', relationTo: 'media' },
        linkGroup({ appearances: false, overrides: { maxRows: 3 } }),
      ],
    },
    sectionSettings(),
  ],
}
