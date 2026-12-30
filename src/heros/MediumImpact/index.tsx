import React from 'react'

import type { Page } from '@/payload-types'

import { AsciiReveal } from '@/components/AsciiReveal'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { HeroText } from '@/heros/HeroText'

/** A heading over an image, from rail to rail. */
export const MediumImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  const image = media && typeof media === 'object' ? media : null

  return (
    <AsciiReveal>
      <div className="relative flex min-h-[60svh] items-end">
        {image && (
          <>
            <Media
              fill
              htmlElement={null}
              imgClassName="object-cover"
              priority
              resource={image}
              size="100vw"
              videoClassName="absolute inset-0 h-full w-full object-cover"
            />
            {/* Keeps the text readable over a bright picture */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-background/90 to-background/30"
            />
          </>
        )}
        <div className="container relative py-16">
          <HeroText links={links} richText={richText} />
        </div>
      </div>
      {image?.caption && (
        <div className="container py-3 text-sm text-muted-foreground">
          <RichText data={image.caption} enableGutter={false} enableProse={false} />
        </div>
      )}
    </AsciiReveal>
  )
}
