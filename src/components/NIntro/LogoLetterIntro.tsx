import React from 'react'

import type { Page } from '@/payload-types'

import { NIntro } from '@/components/NIntro'
import { getCachedGlobal } from '@/utilities/getGlobals'

// The intro letter is the first letter of the header logo (Globals → Header → Logo),
// so the travelling letter always matches the one it lands on.
export const LogoLetterIntro = async ({ intro }: { intro: NonNullable<Page['intro']> }) => {
  const header = await getCachedGlobal('header', 1)()
  const letter = (header?.logo || '').trim().charAt(0)
  if (!letter) return null
  return (
    <NIntro
      background={intro.background || 'page'}
      caption={intro.caption || undefined}
      color={intro.color || 'lime'}
      letter={letter}
      scrollLength={intro.scrollLength || 'normal'}
      size={intro.size || 'large'}
    />
  )
}
