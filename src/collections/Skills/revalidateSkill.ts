import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

// A skill can be on any page, and editing one doesn't save that page, so refresh them all
export const revalidateSkill: CollectionAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) revalidatePath('/', 'layout')
  return doc
}

export const revalidateSkillDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) revalidatePath('/', 'layout')
  return doc
}
