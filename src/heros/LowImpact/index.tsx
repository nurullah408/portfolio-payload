import React from 'react'

import type { Page } from '@/payload-types'

import { AsciiReveal } from '@/components/AsciiReveal'
import { HeroText } from '@/heros/HeroText'

/** A heading and text on the page background. */
export const LowImpactHero: React.FC<Page['hero']> = ({ links, richText }) => (
  <AsciiReveal className="py-24">
    <div className="container">
      <HeroText links={links} richText={richText} />
    </div>
  </AsciiReveal>
)
