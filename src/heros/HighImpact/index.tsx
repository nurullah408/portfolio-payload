import React from 'react'

import type { Page } from '@/payload-types'

import { AsciiReveal } from '@/components/AsciiReveal'
import { LogoLetterIntro } from '@/components/NIntro/LogoLetterIntro'
import { HeroText } from '@/heros/HeroText'

/** The page's introduction: the logo's first letter, then a large headline. */
export const HighImpactHero: React.FC<Page['hero']> = ({ letter, links, richText }) => (
  <>
    <LogoLetterIntro {...letter} />
    {(richText || (links && links.length > 0)) && (
      <AsciiReveal className="flex min-h-[80svh] items-center py-24">
        <div className="container">
          <HeroText large links={links} richText={richText} />
        </div>
      </AsciiReveal>
    )}
  </>
)
