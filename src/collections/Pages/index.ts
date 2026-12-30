import type { BlocksFieldValidation, CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { Archive } from '@/blocks/ArchiveBlock/config'
import { CallToAction } from '@/blocks/CallToAction/config'
import { Content } from '@/blocks/Content/config'
import { FormBlock } from '@/blocks/Form/config'
import { Headline } from '@/blocks/Headline/config'
import { Journey } from '@/blocks/Journey/config'
import { LetterIntro } from '@/blocks/LetterIntro/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { Skills } from '@/blocks/Skills/config'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { blocks as validateBlocks } from 'payload/shared'
import { populatePublishedAt } from '@/hooks/populatePublishedAt'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

// A letter intro lands in the header logo, so a page has one at most, at the very top.
// A custom `validate` replaces the built-in check, so that one still runs afterwards.
const validateLayout: BlocksFieldValidation = (value, options) => {
  const rows = Array.isArray(value) ? (value as { blockType?: string }[]) : []
  if (rows.some((row, i) => i > 0 && row.blockType === 'letterIntro')) {
    return 'A page can have one Letter intro, and it has to be the first block.'
  }
  return validateBlocks(value, options)
}

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'intro',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  defaultValue: false,
                  label: 'Show logo letter intro',
                  admin: {
                    description:
                      'A large first letter of the header logo that travels into the logo as the page scrolls. Shown above the hero. The letter comes from Globals → Header → Logo.',
                  },
                },
                {
                  name: 'caption',
                  type: 'text',
                  admin: {
                    condition: (_, siblingData) => Boolean(siblingData?.enabled),
                    description:
                      'Optional line under the letter, e.g. your name and role. Fades out as the letter moves.',
                  },
                },
                {
                  type: 'row',
                  admin: { condition: (_, siblingData) => Boolean(siblingData?.enabled) },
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
              ],
            },
          ],
          label: 'Intro',
        },
        {
          fields: [hero],
          label: 'Hero',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: [
                LetterIntro,
                Headline,
                Journey,
                Skills,
                CallToAction,
                Content,
                MediaBlock,
                Archive,
                FormBlock,
              ],
              required: true,
              validate: validateLayout,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Content',
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
