import type { Field } from 'payload'

/** Settings shared by the page's section blocks. */
export const sectionSettings = ({ line = true }: { line?: boolean } = {}): Field => ({
  type: 'collapsible',
  label: 'Section settings',
  admin: { initCollapsed: true },
  fields: [
    {
      name: 'anchor',
      type: 'text',
      label: 'Menu anchor',
      admin: {
        description:
          'Optional. A header link to /#journey jumps to the section with the anchor "journey".',
      },
      validate: (value: null | string | undefined) =>
        !value || /^[a-z][a-z0-9-]*$/.test(value)
          ? true
          : 'Use lowercase letters, numbers and hyphens, starting with a letter.',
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
      name: 'reveal',
      type: 'checkbox',
      defaultValue: true,
      label: 'Arrive as ASCII characters',
    },
    ...(line
      ? [
          {
            name: 'line',
            type: 'checkbox',
            defaultValue: false,
            label: 'Lime line',
            admin: {
              description:
                'The line runs down the page from the first section with this on to the last.',
            },
          } satisfies Field,
        ]
      : []),
  ],
})
