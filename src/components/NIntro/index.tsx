'use client'

import React, { useEffect, useRef } from 'react'

import './n-intro.css'

type Props = {
  background: 'page' | 'blue'
  caption?: string
  color: 'lime' | 'blue' | 'foreground'
  letter: string
  scrollLength: 'short' | 'normal' | 'long'
  size: 'medium' | 'large' | 'fill'
}

/**
 * Page introduction: a large bold letter (the header logo's first) in its own section. While the
 * section scrolls past, the letter stays pinned and travels into the header logo.
 * Without scroll-timeline support, with reduced motion, or before JS runs, it is a static
 * section with the letter centred, and the header logo is untouched.
 */
export const NIntro: React.FC<Props> = ({
  background,
  caption,
  color,
  letter,
  scrollLength,
  size,
}) => {
  const sectionRef = useRef<HTMLElement>(null)
  const letterRef = useRef<HTMLSpanElement>(null)

  // A blue letter would vanish on a blue background.
  const letterColor = background === 'blue' && color === 'blue' ? 'lime' : color

  useEffect(() => {
    const supported = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!supported || reduce.matches) return

    const root = document.documentElement
    const section = sectionRef.current
    const el = letterRef.current
    const logoN = document.querySelector<HTMLElement>('[data-logo-n]')
    if (!section || !el || !logoN) return

    root.classList.add('n-intro')

    const measure = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const logo = logoN.getBoundingClientRect() // header is sticky, so this is scroll-independent
      const cs = getComputedStyle(logoN)
      const logoSize = parseFloat(cs.fontSize)

      // Match the logo's lettering so the landed letter is pixel-identical to it.
      el.style.fontFamily = cs.fontFamily
      el.style.letterSpacing = '0px'
      el.style.lineHeight =
        cs.lineHeight === 'normal' ? 'normal' : String(parseFloat(cs.lineHeight) / logoSize)

      // "Fill the screen": the largest size whose glyph box fits 92% of the width and height.
      if (size === 'fill') {
        el.style.fontSize = '100px'
        const perPxW = el.offsetWidth / 100
        const perPxH = el.offsetHeight / 100
        el.style.fontSize = `${Math.min((vw * 0.92) / perPxW, (vh * 0.92) / perPxH)}px`
      } else {
        el.style.removeProperty('font-size')
      }
      const fontSize = parseFloat(getComputedStyle(el).fontSize)

      // Position while pinned: the pin is a viewport-tall box at the top, and the letter's
      // offset inside it ignores transforms, so it is the untransformed start position.
      const left = el.offsetLeft
      const top = el.offsetTop

      // The pinned stretch of the section, in document scroll position.
      const start = section.getBoundingClientRect().top + window.scrollY
      const end = start + section.offsetHeight - vh

      root.style.setProperty('--n-start', `${Math.max(0, start)}px`)
      root.style.setProperty('--n-end', `${Math.max(1, end)}px`)
      root.style.setProperty('--n-caption-end', `${Math.max(1, start + (end - start) * 0.25)}px`)
      el.style.setProperty('--n-dx', `${logo.left - left}px`)
      el.style.setProperty('--n-dy', `${logo.top - top}px`)
      el.style.setProperty('--n-scale', String(logoSize / fontSize))
      el.style.setProperty('--n-end-color', cs.color)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    document.fonts?.ready.then(measure)
    const onMotion = () => {
      if (reduce.matches) root.classList.remove('n-intro')
    }
    reduce.addEventListener('change', onMotion)

    return () => {
      ro.disconnect()
      reduce.removeEventListener('change', onMotion)
      root.classList.remove('n-intro')
      ;['--n-start', '--n-end', '--n-caption-end'].forEach((v) => root.style.removeProperty(v))
    }
  }, [size, scrollLength])

  return (
    <section
      aria-label="Introduction"
      className="n-intro-section"
      data-background={background}
      data-color={letterColor}
      data-length={scrollLength}
      data-size={size}
      ref={sectionRef}
    >
      <div className="n-intro-pin">
        <span aria-hidden="true" className="n-intro-letter" ref={letterRef}>
          {letter}
        </span>
        {caption && <p className="n-intro-caption">{caption}</p>}
      </div>
    </section>
  )
}
