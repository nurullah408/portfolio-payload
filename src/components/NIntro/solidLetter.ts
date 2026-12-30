/**
 * The intro letter as a solid 3D object, drawn over the flat one. It spins slowly, turns with a
 * passing mouse, can be dragged, and flattens into the flat letter on its way to the logo.
 * Loaded on demand, so three.js is only downloaded when a page shows a 3D letter.
 */
import {
  AmbientLight,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  ShapePath,
  Vector3,
  WebGLRenderer,
} from 'three'

import { OUTLINES, UNITS_PER_EM } from './outlines'

export type SolidLetterOptions = {
  /** Zero-height inline element inside `letter`, marking the text baseline. */
  baseline: HTMLElement
  char: string
  colors: { face: string; land: string; side: string }
  /** The flat letter, which takes over as the solid one lands. */
  glyph: HTMLElement
  /** The element that travels to the logo. It must be positioned. */
  letter: HTMLElement
  /** How hard a passing mouse pushes. 0 turns mouse and touch reaction off. */
  push: number
  section: HTMLElement
  /** Seconds for one slow turn. 0 turns the slow spin off. */
  spinSeconds: number
  /** Starting angle, in radians. */
  startTurn: number
}

const FOV = 30
const SPEED_LIMIT = 1000 // px per second, so a quick pass doesn't whip the letter round

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from))
  return t * t * (3 - 2 * t)
}

// Each command is a letter followed by its numbers, e.g. "M144 0L42 0Q…Z"
const toShapes = (outline: string) => {
  const path = new ShapePath()
  const xs: number[] = []
  const ys: number[] = []
  for (const [, type, rest] of outline.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const v = rest!.trim().split(' ').map(Number)
    for (let i = 0; i + 1 < v.length; i += 2) {
      xs.push(v[i]!)
      ys.push(v[i + 1]!)
    }
    if (type === 'M') path.moveTo(v[0]!, v[1]!)
    if (type === 'L') path.lineTo(v[0]!, v[1]!)
    if (type === 'Q') path.quadraticCurveTo(v[0]!, v[1]!, v[2]!, v[3]!)
    if (type === 'C') path.bezierCurveTo(v[0]!, v[1]!, v[2]!, v[3]!, v[4]!, v[5]!)
  }
  return {
    shapes: path.toShapes(),
    box: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) },
  }
}

/** Returns a cleanup function. Does nothing, leaving the flat letter, if it can't draw. */
export const mountSolidLetter = ({
  baseline,
  char,
  colors,
  glyph,
  letter,
  push,
  section,
  spinSeconds,
  startTurn,
}: SolidLetterOptions): (() => void) => {
  const outline = OUTLINES[char]
  if (!outline || !document.createElement('canvas').getContext('webgl2')) return () => {}

  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true })
  } catch {
    return () => {}
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))

  const root = document.documentElement
  const { shapes, box } = toShapes(outline)
  const faceColor = new Color(colors.face)
  const landColor = new Color(colors.land)
  const face = new MeshBasicMaterial({ color: faceColor.clone() })
  const side = new MeshStandardMaterial({ color: new Color(colors.side), roughness: 0.55 })

  const scene = new Scene()
  const lamp = new DirectionalLight('white', 2.6)
  lamp.position.set(-1, 1.4, 1)
  scene.add(new AmbientLight('white', 1.5), lamp)
  const camera = new PerspectiveCamera(FOV, 1, 1, 20000)
  const pivot = new Group()
  scene.add(pivot)
  let mesh: Mesh<ExtrudeGeometry> | undefined
  let depth = 0

  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'n-intro-solid'

  // A button when there is a spin to stop, otherwise a plain area for the pointer
  const hit =
    spinSeconds || push ? document.createElement(spinSeconds ? 'button' : 'div') : undefined
  if (hit) {
    hit.className = 'n-intro-spin'
    hit.toggleAttribute('data-drag', push > 0)
    if (hit instanceof HTMLButtonElement) hit.type = 'button'
    else hit.setAttribute('aria-hidden', 'true')
  }
  letter.append(canvas)
  if (hit) letter.append(hit)
  glyph.style.opacity = '0'

  let paused = !spinSeconds
  let last = ''
  const label = () => {
    if (!(hit instanceof HTMLButtonElement)) return
    hit.setAttribute('aria-label', paused ? 'Spin the letter' : 'Stop the spinning letter')
    section.toggleAttribute('data-still', paused)
  }
  label()

  // The automatic spin carries on underneath; the pointer adds a separate rotation on top
  const offset = new Quaternion()
  const held = new Quaternion()
  const step = new Quaternion()
  const home = new Quaternion()
  const axis = new Vector3()
  let radius = 100 // half the letter's height, so the surface keeps up with the pointer
  let dragging = false
  let origin = { x: 0, y: 0 }
  let moved = 0
  let px = 0
  let py = 0
  let dx = 0
  let dy = 0
  let vx = 0
  let vy = 0
  let back = 1 // how far the drift back upright has eased in

  // Right turns about the screen's vertical axis, down about its horizontal one
  const roll = (x: number, y: number) => {
    const distance = Math.hypot(x, y)
    if (!distance) return
    step.setFromAxisAngle(axis.set(y / distance, x / distance, 0), distance / radius)
    offset.premultiply(step).normalize()
  }

  const release = () => {
    dragging = false
    hit?.removeAttribute('data-held')
  }

  const listeners = new AbortController()
  const on = <K extends keyof HTMLElementEventMap>(
    type: K,
    handle: (event: HTMLElementEventMap[K]) => void,
  ) => hit?.addEventListener(type, handle as EventListener, { signal: listeners.signal })

  on('click', (event) => {
    if (!spinSeconds || (event.detail > 0 && moved > 5)) return // a drag, not a click
    paused = !paused
    label()
  })

  if (hit && push) {
    on('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0) return
      hit.setPointerCapture(event.pointerId)
      hit.setAttribute('data-held', '')
      origin = { x: event.clientX, y: event.clientY }
      px = event.clientX
      py = event.clientY
      moved = dx = dy = vx = vy = 0
      dragging = true
    })
    // Measure from where the pointer came in, not from where it last left
    on('pointerenter', (event) => {
      if (dragging) return
      px = event.clientX
      py = event.clientY
    })
    on('pointermove', (event) => {
      // A mouse pushes just by passing over; a finger has to be down
      if (!dragging && event.pointerType !== 'mouse') return
      dx += event.clientX - px
      dy += event.clientY - py
      px = event.clientX
      py = event.clientY
      if (dragging) moved = Math.max(moved, Math.hypot(px - origin.x, py - origin.y))
    })
    on('pointerup', release)
    on('lostpointercapture', release)
    // The browser took the gesture for scrolling, so nothing should fly off
    on('pointercancel', () => {
      release()
      dx = dy = vx = vy = 0
    })
  }

  // Sizes the scene from the flat letter, so one unit is one pixel on the front face
  const layout = () => {
    const scale = parseFloat(getComputedStyle(letter).fontSize) / UNITS_PER_EM
    const width = (box.x1 - box.x0) * scale
    const height = (box.y1 - box.y0) * scale
    const left = box.x0 * scale
    const top = baseline.offsetTop - box.y1 * scale
    const stage = Math.ceil(Math.max(width, height) * 1.6)
    if (!height) return
    depth = height * 0.24

    if (mesh) {
      pivot.remove(mesh)
      mesh.geometry.dispose()
    }
    const geometry = new ExtrudeGeometry(shapes, { depth: depth / scale, bevelEnabled: false })
    geometry.scale(scale, scale, scale)
    geometry.translate(
      -((box.x0 + box.x1) / 2) * scale,
      -((box.y0 + box.y1) / 2) * scale,
      -depth / 2,
    )
    mesh = new Mesh(geometry, [face, side])
    pivot.add(mesh)

    camera.position.z = stage / 2 / Math.tan((FOV / 2) * (Math.PI / 180))
    camera.far = camera.position.z * 3
    camera.updateProjectionMatrix()
    renderer.setSize(stage, stage)
    canvas.style.left = `${left + width / 2 - stage / 2}px`
    canvas.style.top = `${top + height / 2 - stage / 2}px`
    // Square, because a turned letter reaches past its flat outline
    const grab = Math.max(width, height)
    if (hit) {
      hit.style.left = `${left + width / 2 - grab / 2}px`
      hit.style.top = `${top + height / 2 - grab / 2}px`
      hit.style.width = `${grab}px`
      hit.style.height = `${grab}px`
    }
    radius = grab / 2
    last = ''
  }

  let turn = startTurn
  let before = 0
  let frame = 0

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const elapsed = before ? (now - before) / 1000 : 0
    const dt = Math.min(0.05, elapsed)
    before = now

    // How far the letter is on its way to the logo. Read here, so there is no scroll listener.
    let p = 0
    if (root.classList.contains('n-intro')) {
      const start = parseFloat(root.style.getPropertyValue('--n-start'))
      const end = parseFloat(root.style.getPropertyValue('--n-end'))
      p = clamp((window.scrollY - start) / (end - start)) || 0
    }

    if (p > 0) {
      release()
      dx = dy = vx = vy = 0
    } else if (dragging) {
      // Pressed: the letter follows the pointer exactly
      roll(dx, dy)
      if (elapsed) {
        vx += (dx / elapsed - vx) * 0.4
        vy += (dy / elapsed - vy) * 0.4
        const speed = Math.hypot(vx, vy)
        if (speed > 4 * SPEED_LIMIT) {
          vx *= (4 * SPEED_LIMIT) / speed
          vy *= (4 * SPEED_LIMIT) / speed
        }
      }
      back = dx = dy = 0
    } else {
      // Passing over: the pointer pushes, so the letter has some weight
      if ((dx || dy) && elapsed) {
        const k = 1 - Math.exp(-10 * dt)
        vx += ((dx / elapsed) * push - vx) * k
        vy += ((dy / elapsed) * push - vy) * k
        const speed = Math.hypot(vx, vy)
        if (speed > SPEED_LIMIT) {
          vx *= SPEED_LIMIT / speed
          vy *= SPEED_LIMIT / speed
        }
        dx = dy = 0
      }
      if (Math.hypot(vx, vy) > 20) {
        roll(vx * dt, vy * dt)
        vx *= Math.exp(-2.5 * dt)
        vy *= Math.exp(-2.5 * dt)
        back = 0
      } else {
        // Then it drifts upright. A stopped letter straightens too, without spinning again.
        back = Math.min(1, back + dt)
        offset.slerp(home, 1 - Math.exp(-1.5 * back * dt))
        if (!paused) turn += (dt * Math.PI * 2) / spinSeconds
      }
    }

    // Lingers facing the reader and moves faster round the back
    const yaw = turn - 0.5 * Math.sin(turn)
    const front = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2
    const settle = smooth(0, 0.4, p)

    const state = `${yaw.toFixed(4)} ${p.toFixed(4)} ${offset
      .toArray()
      .map((v) => v.toFixed(4))
      .join(' ')}`
    if (state === last || !mesh) return
    last = state

    pivot.rotation.set(0.32 * (1 - settle), yaw + (front - yaw) * settle, 0)
    // The pointer's turn unwinds on the way to the logo, so the landing stays exact
    pivot.quaternion.premultiply(held.copy(offset).slerp(home, settle))
    pivot.scale.z = 1 - 0.98 * smooth(0.1, 0.55, p)
    // Keeps the front face on one plane while flattening, so it matches the flat letter
    pivot.position.z = -(depth / 2) * pivot.scale.z
    face.color.copy(faceColor).lerp(landColor, p)

    canvas.style.opacity = String(1 - smooth(0.66, 0.74, p))
    glyph.style.opacity = String(smooth(0.58, 0.66, p))
    if (hit) hit.style.visibility = p > 0.05 ? 'hidden' : ''
    renderer.render(scene, camera)
  }

  // Only animates while the intro is on screen
  const watch = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    before = 0
    if (entry?.isIntersecting) frame = requestAnimationFrame(tick)
  })
  const resize = new ResizeObserver(layout)

  let removed = false
  const remove = () => {
    if (removed) return
    removed = true
    cancelAnimationFrame(frame)
    listeners.abort()
    watch.disconnect()
    resize.disconnect()
    canvas.remove()
    hit?.remove()
    glyph.style.opacity = ''
    section.removeAttribute('data-still')
    mesh?.geometry.dispose()
    face.dispose()
    side.dispose()
    renderer.dispose()
    // Frees the WebGL context straight away, so visiting back and forth can't run out of them
    renderer.forceContextLoss()
  }
  canvas.addEventListener('webglcontextlost', remove, { signal: listeners.signal })

  layout()
  resize.observe(letter)
  watch.observe(section)

  return remove
}
