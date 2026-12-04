import { useEffect, useRef, useState } from 'react'
import './CustomCursor.css'

const MAGNETIC_SELECTOR =
  '.cta-primary, .cta-secondary, .nav-explore-btn, .exp-tile__explore, .filter-pill, .about-studio__btn, .site-footer__top-btn, .hero__scroll-btn, .lab-entry__btn--copy, .prompt-copy-btn, [data-magnetic]'

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor]'

/**
 * Desktop-only magnetic cursor with on-demand requestAnimationFrame smoothing.
 * Automatically sleeps when pointer and magnetic elements settle to rest,
 * avoids React re-renders during movement, and disables on touch pointers.
 */
export default function CustomCursor() {
  const rootRef = useRef(null)
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const labelRef = useRef(null)

  const [enabled, setEnabled] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : false
  )

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let rafId = 0
    let activeListeners = false
    let hasMoved = false

    const mouse = { x: -120, y: -120 }
    const ring = { x: -120, y: -120 }
    const dot = { x: -120, y: -120 }

    let currentMode = 'default'
    let activeMagnet = null
    const magnetStates = new Map()

    const setMode = (nextMode) => {
      if (currentMode === nextMode || !rootRef.current) return
      rootRef.current.classList.remove(`mode-${currentMode}`)
      currentMode = nextMode
      rootRef.current.classList.add(`mode-${currentMode}`)
      if (labelRef.current) {
        labelRef.current.textContent = nextMode === 'explore' ? 'OPEN' : ''
      }
    }

    const animate = () => {
      const reduced = motionQuery.matches
      const ringEase = reduced ? 1 : 0.14
      const dotEase = reduced ? 1 : 0.45

      let targetRingX = mouse.x
      let targetRingY = mouse.y
      if (activeMagnet && !reduced) {
        const rect = activeMagnet.getBoundingClientRect()
        const centerX = rect.left + rect.width * 0.5
        const centerY = rect.top + rect.height * 0.5
        targetRingX = mouse.x + (centerX - mouse.x) * 0.18
        targetRingY = mouse.y + (centerY - mouse.y) * 0.18
      }

      dot.x += (mouse.x - dot.x) * dotEase
      dot.y += (mouse.y - dot.y) * dotEase
      ring.x += (targetRingX - ring.x) * ringEase
      ring.y += (targetRingY - ring.y) * ringEase

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dot.x.toFixed(2)}px, ${dot.y.toFixed(2)}px, 0)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x.toFixed(2)}px, ${ring.y.toFixed(2)}px, 0)`
      }

      let magnetsMoving = false
      magnetStates.forEach((state, el) => {
        if (!el.isConnected) {
          magnetStates.delete(el)
          return
        }
        state.cx += (state.tx - state.cx) * 0.16
        state.cy += (state.ty - state.cy) * 0.16

        if (
          state.tx === 0 &&
          state.ty === 0 &&
          Math.abs(state.cx) < 0.04 &&
          Math.abs(state.cy) < 0.04
        ) {
          el.style.translate = ''
          magnetStates.delete(el)
        } else {
          el.style.translate = `${state.cx.toFixed(2)}px ${state.cy.toFixed(2)}px`
          if (
            Math.abs(state.tx - state.cx) >= 0.04 ||
            Math.abs(state.ty - state.cy) >= 0.04
          ) {
            magnetsMoving = true
          }
        }
      })

      const cursorSettled =
        Math.abs(mouse.x - dot.x) < 0.08 &&
        Math.abs(mouse.y - dot.y) < 0.08 &&
        Math.abs(targetRingX - ring.x) < 0.08 &&
        Math.abs(targetRingY - ring.y) < 0.08

      if (cursorSettled && !magnetsMoving && magnetStates.size === 0) {
        rafId = 0
        return
      }

      rafId = window.requestAnimationFrame(animate)
    }

    const ensureRunning = () => {
      if (!rafId && activeListeners) {
        rafId = window.requestAnimationFrame(animate)
      }
    }

    const handleMove = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY

      if (!hasMoved) {
        ring.x = mouse.x
        ring.y = mouse.y
        dot.x = mouse.x
        dot.y = mouse.y
        hasMoved = true
      }

      if (rootRef.current && !rootRef.current.classList.contains('is-visible')) {
        rootRef.current.classList.add('is-visible')
      }

      const target = e.target instanceof Element ? e.target : null
      const interactive = target?.closest(INTERACTIVE_SELECTOR)
      if (interactive) {
        const customMode = interactive.getAttribute('data-cursor')
        setMode(customMode || 'interactive')
      } else {
        setMode('default')
      }

      const magnetEl = !motionQuery.matches ? target?.closest(MAGNETIC_SELECTOR) : null
      if (activeMagnet && activeMagnet !== magnetEl) {
        const prevState = magnetStates.get(activeMagnet)
        if (prevState) {
          prevState.tx = 0
          prevState.ty = 0
        }
      }

      activeMagnet = magnetEl || null

      if (activeMagnet) {
        const rect = activeMagnet.getBoundingClientRect()
        const centerX = rect.left + rect.width * 0.5
        const centerY = rect.top + rect.height * 0.5
        const dx = mouse.x - centerX
        const dy = mouse.y - centerY
        const pullX = Math.max(-7, Math.min(7, dx * 0.22))
        const pullY = Math.max(-5, Math.min(5, dy * 0.22))

        const entry = magnetStates.get(activeMagnet) || {
          cx: 0,
          cy: 0,
          tx: 0,
          ty: 0,
        }
        entry.tx = pullX
        entry.ty = pullY
        magnetStates.set(activeMagnet, entry)
      }

      ensureRunning()
    }

    const handleDown = () => {
      rootRef.current?.classList.add('is-pressed')
    }

    const handleUp = () => {
      rootRef.current?.classList.remove('is-pressed')
    }

    const handleLeave = () => {
      rootRef.current?.classList.remove('is-visible')
      if (activeMagnet) {
        const st = magnetStates.get(activeMagnet)
        if (st) {
          st.tx = 0
          st.ty = 0
        }
        activeMagnet = null
        ensureRunning()
      }
    }

    const handleEnter = () => {
      if (hasMoved) {
        rootRef.current?.classList.add('is-visible')
      }
    }

    const attach = () => {
      if (activeListeners) return
      activeListeners = true
      window.addEventListener('pointermove', handleMove, { passive: true })
      window.addEventListener('pointerdown', handleDown, { passive: true })
      window.addEventListener('pointerup', handleUp, { passive: true })
      document.documentElement.addEventListener('mouseleave', handleLeave)
      document.documentElement.addEventListener('mouseenter', handleEnter)
    }

    const detach = () => {
      if (!activeListeners) return
      activeListeners = false
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUp)
      document.documentElement.removeEventListener('mouseleave', handleLeave)
      document.documentElement.removeEventListener('mouseenter', handleEnter)
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      magnetStates.forEach((_, el) => {
        if (el.isConnected) el.style.translate = ''
      })
      magnetStates.clear()
    }

    const syncCapability = () => {
      const canUse = pointerQuery.matches
      setEnabled(canUse)
      document.body.classList.toggle('has-custom-cursor', canUse)
      if (canUse) attach()
      else detach()
    }

    syncCapability()
    pointerQuery.addEventListener('change', syncCapability)

    return () => {
      detach()
      document.body.classList.remove('has-custom-cursor')
      pointerQuery.removeEventListener('change', syncCapability)
    }
  }, [])

  if (!enabled) return null

  return (
    <div ref={rootRef} className="custom-cursor mode-default" aria-hidden="true">
      <div ref={ringRef} className="custom-cursor__ring">
        <span ref={labelRef} className="custom-cursor__label" />
      </div>
      <div ref={dotRef} className="custom-cursor__dot" />
    </div>
  )
}
