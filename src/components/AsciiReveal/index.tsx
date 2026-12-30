'use client'
import { GridRule } from '@/components/Grid'
import { cn } from '@/utilities/ui'
import React, { useEffect, useRef } from 'react'

const GLYPHS = '01#%&@$/\\<>{}[]=+*:;.|_-'
const CELL_W = 10
const CELL_H = 20
const DURATION_MS = 2200

// First non-transparent background walking up from the element, so the cover matches the section
const solidBackground = (el: HTMLElement): string => {
  let node: HTMLElement | null = el
  while (node) {
    const c = getComputedStyle(node).backgroundColor
    if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c
    node = node.parentElement
  }
  // eslint-disable-next-line no-restricted-syntax -- canvas needs a literal fallback colour
  return '#1b1e24'
}

/**
 * A field of ASCII characters over the element it sits in (which must be positioned). When its
 * section scrolls into view, a wave dissolves the characters from top to bottom.
 * The cover is at most one screen tall, so a long section still uncovers and stays quick to draw.
 * It exists only in the browser, so server HTML, no-JS and reduced-motion users see the real
 * content straight away.
 */
export const AsciiCover: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const section = host?.closest('section')
    if (!host || !section || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.className = 'pointer-events-none absolute left-0 top-0'
    canvas.style.maxWidth = 'none'

    // The section's own top rule draws in as the reveal starts
    const rule = section.querySelector<HTMLElement>(':scope > .grid-rule')
    rule?.setAttribute('data-drawn', 'false')

    const root = getComputedStyle(document.documentElement)
    const bg = solidBackground(host)
    // eslint-disable-next-line no-restricted-syntax -- canvas needs a literal fallback colour
    const lime = root.getPropertyValue('--brand-lime').trim() || '#b8f03a'
    const family = root.getPropertyValue('--font-geist-mono').trim() || 'monospace'
    // eslint-disable-next-line no-restricted-syntax -- canvas glyph colours, no token for these tints
    const colors = [lime, '#eceef4', '#6f89e8']

    let w = 0
    let h = 0
    let cols = 0
    let rowsN = 0
    let thresholds = new Float32Array(0)
    let glyphs: string[] = []
    let start = 0
    let raf = 0
    let lastShuffle = 0
    let progress = -1 // below 0 = nothing revealed yet

    const layout = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = host.offsetWidth
      h = Math.min(host.offsetHeight, window.innerHeight)
      canvas.width = Math.ceil(w * dpr)
      canvas.height = Math.ceil(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.font = `16px ${family}`
      ctx.textBaseline = 'top'
      cols = Math.ceil(w / CELL_W)
      rowsN = Math.ceil(h / CELL_H)
      thresholds = new Float32Array(cols * rowsN)
      glyphs = new Array(cols * rowsN)
      for (let y = 0; y < rowsN; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          // The wave sweeps top to bottom, with a little diagonal drift and noise
          thresholds[i] = (y / rowsN) * 0.65 + (x / cols) * 0.1 + Math.random() * 0.25
          glyphs[i] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }
      }
    }

    const draw = (shuffle: boolean) => {
      ctx.clearRect(0, 0, w, h)
      for (let y = 0; y < rowsN; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const t = Math.min(1, Math.max(0, (progress - thresholds[i]) / 0.2))
          if (t >= 1) continue
          if (shuffle && Math.random() < 0.35) {
            glyphs[i] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          }
          ctx.globalAlpha = 1 - t
          ctx.fillStyle = bg
          ctx.fillRect(x * CELL_W, y * CELL_H, CELL_W, CELL_H)
          ctx.fillStyle = colors[Math.floor(thresholds[i] * 1000) % 3]
          ctx.fillText(glyphs[i], x * CELL_W, y * CELL_H + 2)
        }
      }
      ctx.globalAlpha = 1
    }

    const stop = () => {
      io.disconnect()
      ro.disconnect()
      cancelAnimationFrame(raf)
      canvas.remove()
      rule?.setAttribute('data-drawn', 'true')
    }

    const tick = (now: number) => {
      progress = ((now - start) / DURATION_MS) * 1.25
      const shuffle = now - lastShuffle > 60
      if (shuffle) lastShuffle = now
      draw(shuffle)
      if (progress >= 1.25)
        stop() // fully revealed: remove the cover
      else raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        io.disconnect()
        start = performance.now()
        rule?.setAttribute('data-drawn', 'true')
        raf = requestAnimationFrame(tick)
      },
      // Starts when the section's top is 15% up the screen, however tall the section is
      { rootMargin: '0px 0px -15% 0px' },
    )

    let size = ''
    const ro = new ResizeObserver(() => {
      // Only a real change: redrawing on every callback would reshuffle for nothing
      const next = `${host.offsetWidth}x${Math.min(host.offsetHeight, window.innerHeight)}`
      if (next === size) return
      size = next
      layout()
      draw(false)
    })

    size = `${host.offsetWidth}x${Math.min(host.offsetHeight, window.innerHeight)}`
    layout()
    draw(false)
    host.append(canvas)
    io.observe(section)
    ro.observe(host)

    return stop
  }, [])

  return (
    <div
      aria-hidden="true"
      className="ascii-cover pointer-events-none absolute inset-0 z-10"
      ref={hostRef}
    />
  )
}

type Props = {
  children: React.ReactNode
  className?: string
  id?: string
  /** Set to false to show the section without the ASCII arrival. */
  reveal?: boolean
}

/** A page section with its grid rule, arriving as a field of ASCII characters. */
export const AsciiReveal: React.FC<Props> = ({ children, className, id, reveal = true }) => (
  <section className={cn('relative overflow-x-clip', className)} id={id}>
    <GridRule />
    {children}
    {reveal && <AsciiCover />}
  </section>
)
