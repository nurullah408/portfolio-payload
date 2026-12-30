'use client'
import { GridRule } from '@/components/Grid'
import React, { useEffect, useRef, useState } from 'react'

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

type Props = {
  children: React.ReactNode
  className?: string
  id?: string
}

/**
 * A <section> that arrives as a field of ASCII characters. When it scrolls into view, a wave
 * dissolves the characters from top to bottom and the real content shows through.
 * The cover exists only in the browser, so server HTML, no-JS and reduced-motion users see the
 * real section straight away.
 */
export const AsciiReveal: React.FC<Props> = ({ children, className, id }) => {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [covered, setCovered] = useState(false)
  // The section's top rule draws in when the reveal starts; drawn by default for SSR/no-JS.
  const [drawn, setDrawn] = useState(true)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setCovered(true)
    setDrawn(false)
  }, [])

  useEffect(() => {
    if (!covered) return
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!section || !canvas || !ctx) return

    const root = getComputedStyle(document.documentElement)
    const bg = solidBackground(section)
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
      const rect = section.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = rect.width
      h = rect.height
      canvas.width = Math.ceil(w * dpr)
      canvas.height = Math.ceil(h * dpr)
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

    const tick = (now: number) => {
      progress = ((now - start) / DURATION_MS) * 1.25
      const shuffle = now - lastShuffle > 60
      if (shuffle) lastShuffle = now
      draw(shuffle)
      if (progress >= 1.25)
        setCovered(false) // fully revealed: remove the cover
      else raf = requestAnimationFrame(tick)
    }

    layout()
    draw(false)

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        io.disconnect()
        start = performance.now()
        setDrawn(true)
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.15 },
    )
    io.observe(section)

    const ro = new ResizeObserver(() => {
      layout()
      draw(false)
    })
    ro.observe(section)

    return () => {
      io.disconnect()
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [covered])

  return (
    <section className={`relative overflow-x-clip ${className || ''}`} id={id} ref={sectionRef}>
      <GridRule drawn={drawn} />
      {children}
      {covered && (
        <canvas
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          ref={canvasRef}
        />
      )}
    </section>
  )
}
