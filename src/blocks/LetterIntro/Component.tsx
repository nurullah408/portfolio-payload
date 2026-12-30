import React from 'react'

import type { LetterIntroBlock as LetterIntroBlockProps } from '@/payload-types'

import { NIntro } from '@/components/NIntro'
import { getCachedGlobal } from '@/utilities/getGlobals'

// The letter is the first letter of the header logo (Globals → Header → Logo),
// so the travelling letter always matches the one it lands on.
export const LetterIntroBlock = async ({
  anchor,
  arrow,
  background,
  caption,
  color,
  reaction,
  reveal,
  scrollLength,
  size,
  spin,
  threeD,
}: LetterIntroBlockProps) => {
  const header = await getCachedGlobal('header', 1)()
  const letter = (header?.logo || '').trim().charAt(0).toUpperCase()
  if (!letter) return null

  return (
    <NIntro
      anchor={anchor || undefined}
      arrow={arrow !== false}
      background={background || 'page'}
      caption={caption || undefined}
      color={color || 'lime'}
      letter={letter}
      reveal={reveal !== false}
      scrollLength={scrollLength || 'normal'}
      size={size || 'large'}
      solid={
        threeD !== false ? { reaction: reaction || 'gentle', spin: spin || 'normal' } : undefined
      }
    />
  )
}
