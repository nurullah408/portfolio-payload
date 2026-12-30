import type { Block } from 'payload'

import { sectionSettings } from '@/fields/sectionSettings'

export const Skills: Block = {
  slug: 'skills',
  interfaceName: 'SkillsBlock',
  labels: { singular: 'Skills', plural: 'Skills' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'groups',
      type: 'array',
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        { name: 'name', type: 'text', required: true, label: 'Group name' },
        {
          name: 'skills',
          type: 'relationship',
          relationTo: 'skills',
          hasMany: true,
          admin: { description: 'Shown in this order.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'display',
          type: 'select',
          defaultValue: 'drum',
          admin: {
            description:
              'The drum shows one skill at a time on larger screens. Phones get the list.',
          },
          options: [
            { label: 'Drum', value: 'drum' },
            { label: 'Plain list', value: 'list' },
          ],
        },
        {
          name: 'pace',
          type: 'select',
          defaultValue: 'normal',
          label: 'Scroll per skill',
          admin: { condition: (_, siblingData) => siblingData?.display === 'drum' },
          options: [
            { label: 'Short', value: 'short' },
            { label: 'Normal', value: 'normal' },
            { label: 'Long', value: 'long' },
          ],
        },
        {
          name: 'speed',
          type: 'select',
          defaultValue: 'normal',
          label: 'Roll speed',
          admin: { condition: (_, siblingData) => siblingData?.display === 'drum' },
          options: [
            { label: 'Slow', value: 'slow' },
            { label: 'Normal', value: 'normal' },
            { label: 'Fast', value: 'fast' },
          ],
        },
      ],
    },
    sectionSettings(),
  ],
}
