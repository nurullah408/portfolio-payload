'use client'
import React, { useEffect, useRef } from 'react'

const STEP = { short: '40svh', normal: '60svh', long: '80svh' }
const ROLL = { slow: '1s', normal: '0.7s', fast: '0.45s' }

type Props = {
  count: number
  enabled: boolean
  pace: keyof typeof STEP
  speed: keyof typeof ROLL
}

/**
 * Turns the plain skills list into a pinned stage on larger screens: scrolling picks the skill,
 * and the roll to it always takes the same time. Without JavaScript, with reduced motion, on
 * small screens or when the side list is too tall to fit, the plain list stays.
 */
export const SkillsDrum: React.FC<Props> = ({ count, enabled, pace, speed }) => {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const section = ref.current?.closest('section')
    const body = section?.querySelector<HTMLElement>('.skills-body')
    const index = section?.querySelector<HTMLElement>('.skills-index')
    if (!section || !body || !index || !enabled || count < 2) return

    const query = window.matchMedia(
      '(min-width: 860px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)',
    )
    const names = [...section.querySelectorAll<HTMLElement>('.skills-index-name')]
    const steps = [...section.querySelectorAll<HTMLElement>(':scope > .skills-step')]

    const show = (i: number) => {
      section.style.setProperty('--active', String(i))
      names.forEach((name, n) => name.toggleAttribute('data-on', n === i))
    }

    const apply = () => {
      if (!query.matches) {
        delete section.dataset.mode
        return
      }
      section.dataset.mode = 'drum'
      // A side list taller than the stage could never be seen whole
      if (index.scrollHeight > body.clientHeight) delete section.dataset.mode
    }

    section.style.setProperty('--n', String(count))
    section.style.setProperty('--step', STEP[pace])
    section.style.setProperty('--roll', ROLL[speed])
    show(0)
    apply()

    // One marker per skill; whichever crosses the middle of the screen is shown
    const picker = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && show(steps.indexOf(e.target as HTMLElement))),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    steps.forEach((step) => picker.observe(step))
    window.addEventListener('resize', apply)
    document.fonts?.ready.then(apply)

    return () => {
      picker.disconnect()
      window.removeEventListener('resize', apply)
      delete section.dataset.mode
      for (const property of ['--n', '--step', '--roll', '--active']) {
        section.style.removeProperty(property)
      }
    }
  }, [count, enabled, pace, speed])

  return <span hidden ref={ref} />
}
