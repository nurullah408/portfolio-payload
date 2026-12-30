import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: 'Type',
      options: [
        {
          label: 'None',
          value: 'none',
        },
        {
          label: 'High Impact',
          value: 'highImpact',
        },
        {
          label: 'Medium Impact',
          value: 'mediumImpact',
        },
        {
          label: 'Low Impact',
          value: 'lowImpact',
        },
      ],
      required: true,
    },
    {
      name: 'letter',
      type: 'group',
      label: 'Intro letter',
      admin: {
        condition: (_, { type } = {}) => type === 'highImpact',
        description:
          'The page opens on the first letter of the header logo (Globals → Header → Logo), which travels into the logo as the page scrolls. The text and links below follow it.',
      },
      fields: [
        {
          name: 'caption',
          type: 'text',
          admin: { description: 'Optional line under the letter, e.g. your role.' },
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
              name: 'background',
              type: 'select',
              defaultValue: 'page',
              options: [
                { label: 'Deep gray (page)', value: 'page' },
                { label: 'Royal blue', value: 'blue' },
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
        { name: 'arrow', type: 'checkbox', defaultValue: true, label: 'Arrow pointing down' },
        {
          name: 'reveal',
          type: 'checkbox',
          defaultValue: true,
          label: 'Arrive as ASCII characters',
        },
      ],
    },
    {
      name: 'richText',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
    },
    linkGroup({
      overrides: {
        maxRows: 2,
      },
    }),
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) => type === 'mediumImpact',
        description: 'Shown behind the heading.',
      },
      relationTo: 'media',
      required: true,
    },
  ],
  label: false,
}
