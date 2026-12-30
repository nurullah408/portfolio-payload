import React from 'react'

import type { Page } from '@/payload-types'

import { NIntro } from '@/components/NIntro'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Settings = NonNullable<Page['hero']['letter']>

/** The intro letter's settings, filled in, around the first letter of the header logo. */
export const LogoLetterIntro = async ({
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
}: Settings) => {
  // From Globals → Header → Logo, so the travelling letter matches the one it lands on
  const header = await getCachedGlobal('header', 1)()
  const letter = (header?.logo || '').trim().charAt(0).toUpperCase()
  if (!letter) return null

  return (
    <NIntro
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
