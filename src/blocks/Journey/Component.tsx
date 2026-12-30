import React from 'react'

import type { JourneyBlock as JourneyBlockProps } from '@/payload-types'

import { AsciiReveal } from '@/components/AsciiReveal'
import { GridRule } from '@/components/Grid'
import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { sectionProps } from '@/components/Section/settings'
import { cn } from '@/utilities/ui'

import './journey.css'

export const JourneyBlock: React.FC<JourneyBlockProps> = ({ chapters, heading, ...settings }) => {
  const { className, ...section } = sectionProps(settings)

  return (
    <AsciiReveal className={cn(className)} {...section}>
      {heading && (
        <div className="container">
          <h2 className="pb-4 pt-20 text-[clamp(2.75rem,6vw,5rem)] leading-[0.95] tracking-normal">
            {heading}
          </h2>
        </div>
      )}
      {chapters?.map((chapter) => (
        <article className="relative" key={chapter.id}>
          <GridRule />
          <div className="container grid gap-4 py-12 md:min-h-[60svh] md:grid-cols-[2fr_3fr] md:content-start md:gap-12">
            <p className="journey-year font-display text-[clamp(3.5rem,9vw,7rem)] font-bold leading-[0.9] text-brand-lime">
              {chapter.period}
            </p>
            <div className="min-w-0">
              <h3 className="text-[clamp(2.25rem,4vw,3.25rem)] leading-[0.95] tracking-normal">
                {chapter.title}
              </h3>
              {chapter.story && (
                <RichText
                  className="mx-0 mt-4 max-w-[34em] text-muted-foreground"
                  data={chapter.story}
                  enableGutter={false}
                />
              )}
              {chapter.image && typeof chapter.image === 'object' && (
                <Media className="mt-6 max-w-[34em]" resource={chapter.image} />
              )}
              {chapter.links && chapter.links.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                  {chapter.links.map(({ id, link }) => (
                    <li key={id}>
                      <CMSLink
                        {...link}
                        className="font-semibold underline underline-offset-4 hover:text-brand-lime"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </article>
      ))}
    </AsciiReveal>
  )
}
