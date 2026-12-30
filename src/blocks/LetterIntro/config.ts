import type { Block } from 'payload'

import { sectionSettings } from '@/fields/sectionSettings'

export const LetterIntro: Block = {
  slug: 'letterIntro',
  interfaceName: 'LetterIntroBlock',
  labels: { singular: 'Letter intro', plural: 'Letter intros' },
  fields: [
    {
      name: 'caption',
      type: 'text',
      admin: {
        description:
          'Optional line under the letter, e.g. your role. The letter itself comes from Globals → Header → Logo.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'size',
          type: 'select',
          defaultValue: 'large',
          label: 'Start size',
          options: [
            { label: 'Medium', value: 'medium' },
            { label: 'Large', value: 'large' },
            { label: 'Fill the screen', value: 'fill' },
          ],
        },
        {
          name: 'color',
          type: 'select',
          defaultValue: 'lime',
          label: 'Letter colour',
          options: [
            { label: 'Lime', value: 'lime' },
            { label: 'Royal blue', value: 'blue' },
            { label: 'Light (text colour)', value: 'foreground' },
          ],
        },
        {
          name: 'scrollLength',
          type: 'select',
          defaultValue: 'normal',
          label: 'Scroll length',
          options: [
            { label: 'Short (half a screen)', value: 'short' },
            { label: 'Normal (one screen)', value: 'normal' },
            { label: 'Long (one and a half screens)', value: 'long' },
          ],
        },
      ],
    },
    { name: 'threeD', type: 'checkbox', defaultValue: true, label: '3D letter' },
    {
      type: 'row',
      admin: { condition: (_, siblingData) => Boolean(siblingData?.threeD) },
      fields: [
        {
          name: 'spin',
          type: 'select',
          defaultValue: 'normal',
          label: 'Slow spin',
          options: [
            { label: 'Off', value: 'off' },
            { label: 'Slow', value: 'slow' },
            { label: 'Normal', value: 'normal' },
            { label: 'Fast', value: 'fast' },
          ],
        },
        {
          name: 'reaction',
          type: 'select',
          defaultValue: 'gentle',
          label: 'Mouse reaction',
          options: [
            { label: 'Off', value: 'off' },
            { label: 'Gentle', value: 'gentle' },
            { label: 'Strong', value: 'strong' },
          ],
        },
      ],
    },
    {
      name: 'arrow',
      type: 'checkbox',
      defaultValue: true,
      label: 'Arrow pointing down',
    },
    sectionSettings({ line: false }),
  ],
}
