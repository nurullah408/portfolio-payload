import type { HeadlineBlock } from '@/payload-types'

/** The settings every section block shares (see `@/fields/sectionSettings`). */
export type SectionSettings = Pick<HeadlineBlock, 'anchor' | 'background' | 'reveal' | 'line'>

export const sectionProps = ({ anchor, background, reveal }: SectionSettings) => ({
  className: background === 'blue' ? 'bg-brand-blue' : 'bg-background',
  id: anchor || undefined,
  reveal: reveal !== false,
})
