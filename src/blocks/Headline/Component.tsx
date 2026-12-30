import React from 'react'

import type { HeadlineBlock as HeadlineBlockProps } from '@/payload-types'

import { AsciiReveal } from '@/components/AsciiReveal'
import { CMSLink } from '@/components/Link'
import { sectionProps } from '@/components/Section/settings'
import { cn } from '@/utilities/ui'

export const HeadlineBlock: React.FC<HeadlineBlockProps> = ({
  heading,
  links,
  text,
  ...settings
}) => {
  const { className, ...section } = sectionProps(settings)

  return (
    <AsciiReveal className={cn('flex min-h-[80svh] items-center py-24', className)} {...section}>
      <div className="container">
        <h1 className="max-w-[9em] text-[clamp(3.5rem,11vw,9.5rem)] leading-[0.88] tracking-normal [overflow-wrap:anywhere]">
          {heading}
        </h1>
        {text && <p className="mt-7 max-w-[34em] text-lg text-muted-foreground">{text}</p>}
        {links && links.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-3">
            {links.map(({ id, link }) => (
              <li key={id}>
                <CMSLink {...link} size="lg" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </AsciiReveal>
  )
}
