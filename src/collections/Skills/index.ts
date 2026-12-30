import type { CollectionConfig } from 'payload'

import { anyone } from '@/access/anyone'
import { authenticated } from '@/access/authenticated'

import { revalidateSkill, revalidateSkillDelete } from './revalidateSkill'

/** Each skill is written once here, and picked wherever it is shown. */
export const Skills: CollectionConfig<'skills'> = {
  slug: 'skills',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'description'],
    useAsTitle: 'name',
  },
  defaultPopulate: {
    name: true,
    description: true,
  },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, maxLength: 40 },
    { name: 'description', type: 'textarea', maxLength: 200 },
  ],
  hooks: {
    afterChange: [revalidateSkill],
    afterDelete: [revalidateSkillDelete],
  },
}
