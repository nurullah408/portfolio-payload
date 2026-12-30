import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'

import './hero.css'

type Props = Pick<Page['hero'], 'links' | 'richText'> & {
  /** The bigger heading of the High impact hero. */
  large?: boolean
}

/** A hero's rich text, with its buttons underneath. */
export const HeroText: React.FC<Props> = ({ large, links, richText }) => (
  <>
    {richText && (
      <RichText
        className={cn('hero-text', large && 'is-large')}
        data={richText}
        enableGutter={false}
        enableProse={false}
      />
    )}
    {links && links.length > 0 && (
      <ul className="mt-8 flex flex-wrap gap-3">
        {links.map(({ id, link }) => (
          <li key={id}>
            <CMSLink {...link} size="lg" />
          </li>
        ))}
      </ul>
    )}
  </>
)
