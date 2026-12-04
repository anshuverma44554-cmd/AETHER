import { useEffect, useState } from 'react'
import './Preloader.css'

const LETTERS = [
  { char: 'A', accent: false },
  { char: 'E', accent: false },
  { char: 'T', accent: true },
  { char: 'H', accent: true },
  { char: 'E', accent: false },
  { char: 'R', accent: false },
]

/**
 * One-time initial loading overlay tied to critical readiness (DOM load + web fonts),
 * with graceful timeout fallback so offline/slow connections never block content.
 */
export default function Preloader({ onRevealStart, onComplete }) {
  const [progress, setProgress] = useState(0.24)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    let cancelled = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const waitForWindowLoad = () =>
      new Promise((resolve) => {
        if (document.readyState === 'complete') {
          resolve()
          return
        }
        const onLoad = () => {
          window.removeEventListener('load', onLoad)
          resolve()
        }
        window.addEventListener('load', onLoad, { once: true })
      })

    const waitForFonts = () => {
      if (!document.fonts?.ready) return Promise.resolve()
      return document.fonts.ready.catch(() => {})
    }

    const waitMs = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms))

    const runSequence = async () => {
      try {
        const minHold = reducedMotion ? 80 : 620
        const hardCap = reducedMotion ? 350 : 2100

        // Step 1: Wait for DOM complete (capped)
        await Promise.race([waitForWindowLoad(), waitMs(1200)])
        if (cancelled) return
        setProgress(0.64)

        // Step 2: Wait for critical fonts + brief optical settle floor (capped)
        await Promise.race([
          Promise.all([waitForFonts(), waitMs(minHold)]),
          waitMs(hardCap),
        ])
        if (cancelled) return
        setProgress(1)

        // Brief beat for progress bar to reach 100% cleanly before exit fade
        await waitMs(reducedMotion ? 40 : 260)
        if (cancelled) return

        setExiting(true)
        onRevealStart?.()

        await waitMs(reducedMotion ? 40 : 680)
        if (cancelled) return
        onComplete?.()
      } catch {
        // Graceful fallback on any unexpected browser API error
        if (!cancelled) {
          setProgress(1)
          setExiting(true)
          onRevealStart?.()
          onComplete?.()
        }
      }
    }

    runSequence()

    return () => {
      cancelled = true
    }
  }, [onRevealStart, onComplete])

  return (
    <div
      className={`preloader ${exiting ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading AETHER"
    >
      <div className="preloader__glow" aria-hidden="true" />

      <div className="preloader__center">
        <div className="preloader__wordmark" aria-hidden="true">
          {LETTERS.map((item, idx) => (
            <span key={idx} className="preloader__letter-mask">
              <span
                className={`preloader__letter ${item.accent ? 'is-cobalt' : ''}`}
                style={{ '--p-delay': `${idx * 75}ms` }}
              >
                {item.char}
              </span>
            </span>
          ))}
        </div>

        <div className="preloader__track" aria-hidden="true">
          <div
            className="preloader__fill"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>

        <p className="preloader__caption">CREATING DIGITAL EXPERIENCES</p>
      </div>
    </div>
  )
}
