import type { JourneyBlock } from '@/payload-types'

/** The settings every section block shares (see `@/fields/sectionSettings`). */
export type SectionSettings = Pick<JourneyBlock, 'anchor' | 'background' | 'reveal' | 'line'>

export const sectionProps = ({ anchor, background, reveal }: SectionSettings) => ({
  className: background === 'blue' ? 'bg-brand-blue' : 'bg-background',
  id: anchor || undefined,
  reveal: reveal !== false,
})
