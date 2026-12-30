'use client'
import type { JourneyBlock } from '@/payload-types'
import type { RowLabelProps } from '@payloadcms/ui'
import { useRowLabel } from '@payloadcms/ui'

/** Names a chapter in the admin by its year and title, not by its position. */
export const RowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber = 0 } = useRowLabel<NonNullable<JourneyBlock['chapters']>[number]>()
  const label = [data?.period, data?.title].filter(Boolean).join(': ') || `Chapter ${rowNumber + 1}`

  return <div>{label}</div>
}
