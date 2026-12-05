'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import type { Header } from '@/payload-types'
import { HeaderNav } from './Nav'
import { GridRule } from '@/components/Grid'

interface HeaderClientProps {
  data: Header
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  /* Storing the value in a useState to avoid hydration errors */
  const [theme, setTheme] = useState<string | null>(null)
  const { headerTheme, setHeaderTheme } = useHeaderTheme()
  const pathname = usePathname()
  const logo = (data?.logo || '').trim()

  useEffect(() => {
    setHeaderTheme(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (headerTheme && headerTheme !== theme) setTheme(headerTheme)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headerTheme])

  return (
    <header className="sticky top-0 z-20 bg-background" {...(theme ? { 'data-theme': theme } : {})}>
      <div className="container">
        <div className="py-8 flex items-center justify-between">
          <Link
            aria-label={`${logo}, home`}
            className="font-display text-3xl font-bold uppercase leading-none tracking-wide"
            href="/"
          >
            <span className="inline-block" data-logo-n>
              {logo.charAt(0)}
            </span>
            <span data-logo-rest>{logo.slice(1)}</span>
          </Link>
          <HeaderNav data={data} />
        </div>
      </div>
      <GridRule position="bottom" />
    </header>
  )
}
