'use client'

import { AsciiCover } from '@/components/AsciiReveal'
import React, { useEffect, useId, useRef } from 'react'

import './n-intro.css'

const SPIN_SECONDS = { off: 0, slow: 24, normal: 14, fast: 8 }
const PUSH = { off: 0, gentle: 0.7, strong: 1.2 }

type Props = {
  /** Anchor for header links. */
  anchor?: string
  /** A small arrow under the letter that jumps past the intro. */
  arrow?: boolean
  background: 'page' | 'blue'
  caption?: string
  color: 'lime' | 'blue' | 'foreground'
  letter: string
  /** Arrive as ASCII characters. */
  reveal?: boolean
  scrollLength: 'short' | 'normal' | 'long'
  size: 'medium' | 'large' | 'fill'
  /** Set to draw the letter as a solid 3D object that reacts to the pointer. */
  solid?: { reaction: keyof typeof PUSH; spin: keyof typeof SPIN_SECONDS }
}

/**
 * Page introduction: a large bold letter (the header logo's first) in its own section. While the
 * section scrolls past, the letter stays pinned and travels into the header logo.
 * Without scroll-timeline support, with reduced motion, or before JS runs, it is a static
 * section with the letter centred, and the header logo is untouched.
 */
export const NIntro: React.FC<Props> = ({
  anchor,
  arrow,
  background,
  caption,
  color,
  letter,
  reveal,
  scrollLength,
  size,
  solid,
}) => {
  const sectionRef = useRef<HTMLElement>(null)
  const letterRef = useRef<HTMLSpanElement>(null)
  const glyphRef = useRef<HTMLSpanElement>(null)
  const baselineRef = useRef<HTMLElement>(null)
  const endId = useId()
  const reaction = solid?.reaction
  const spin = solid?.spin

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
        // With an arrow underneath, the letter leaves room for it and the caption
        const room = arrow ? vh - 21 * parseFloat(getComputedStyle(root).fontSize) : vh * 0.92
        el.style.fontSize = `${Math.min((vw * 0.92) / perPxW, room / perPxH)}px`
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
  }, [arrow, size, scrollLength])

  useEffect(() => {
    if (!reaction || !spin) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return

    let cancelled = false
    let remove: (() => void) | undefined

    // After the fonts, so the flat letter it is sized from is the real one
    document.fonts.ready
      .then(() => import('./solidLetter'))
      .then(({ mountSolidLetter }) => {
        const section = sectionRef.current
        const el = letterRef.current
        const glyph = glyphRef.current
        const baseline = baselineRef.current
        const logoN = document.querySelector<HTMLElement>('[data-logo-n]')
        if (cancelled || !section || !el || !glyph || !baseline) return

        const styles = getComputedStyle(document.documentElement)
        const token = (name: string) => styles.getPropertyValue(name).trim()
        const face = getComputedStyle(el).color
        // The sides have to stand out from both the face and the background
        const side =
          background === 'blue' ? '--brand-ink' : color === 'blue' ? '--brand-lime' : '--brand-blue'

        remove = mountSolidLetter({
          baseline,
          char: letter,
          colors: {
            face,
            land: logoN ? getComputedStyle(logoN).color : face,
            side: token(side),
          },
          glyph,
          letter: el,
          push: PUSH[reaction],
          section,
          spinSeconds: SPIN_SECONDS[spin],
          // Turned back a little, so it faces the reader when the ASCII cover clears
          startTurn: reveal ? -0.4 : 0,
        })
      })
      .catch((error: unknown) => console.warn('3D letter unavailable', error))

    const onMotion = () => {
      if (reduce.matches) remove?.()
    }
    reduce.addEventListener('change', onMotion)

    return () => {
      cancelled = true
      reduce.removeEventListener('change', onMotion)
      remove?.()
    }
  }, [background, color, letter, reaction, reveal, spin])

  return (
    <>
      <section
        aria-label="Introduction"
        className="n-intro-section"
        data-arrow={arrow || undefined}
        data-background={background}
        data-color={letterColor}
        data-length={scrollLength}
        data-size={size}
        data-solid={solid ? true : undefined}
        id={anchor}
        ref={sectionRef}
      >
        <div className="n-intro-pin">
          {solid ? (
            // The 3D letter and its button are added inside this span, so they travel with it
            <span className="n-intro-letter" ref={letterRef}>
              <span aria-hidden="true" ref={glyphRef}>
                {letter}
              </span>
              <i aria-hidden="true" className="n-intro-baseline" ref={baselineRef} />
            </span>
          ) : (
            <span aria-hidden="true" className="n-intro-letter" ref={letterRef}>
              {letter}
            </span>
          )}
          {caption && <p className="n-intro-caption">{caption}</p>}
          {arrow && (
            <a aria-label="Skip the introduction" className="n-intro-arrow" href={`#${endId}`}>
              <svg aria-hidden="true" height="34" viewBox="0 0 22 34" width="22">
                <path
                  d="M11 1v31M2 23l9 9 9-9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </a>
          )}
          {reveal && <AsciiCover />}
        </div>
      </section>
      {arrow && <span className="n-intro-end" id={endId} />}
    </>
  )
}
