import { useCallback, useRef } from 'react'
import HeroSculpture from './HeroSculpture'
import './HeroSection.css'

const BRAND_LETTERS = [
  { char: 'A', accent: false },
  { char: 'E', accent: false },
  { char: 'T', accent: true },
  { char: 'H', accent: true },
  { char: 'E', accent: false },
  { char: 'R', accent: false },
]

export default function HeroSection({ onExplore, onDiscover, entered = true }) {
  const heroRef = useRef(null)
  const coordsRef = useRef(null)

  // Update telemetry text directly via DOM ref to prevent React re-renders on pointermove
  const handleTiltChange = useCallback((next) => {
    if (!coordsRef.current) return
    const xLabel = next.x >= 0 ? `+${next.x}` : `${next.x}`
    const yLabel = next.y >= 0 ? `+${next.y}` : `${next.y}`
    coordsRef.current.textContent = `AX ${xLabel}° / AY ${yLabel}°`
  }, [])

  return (
    <section
      ref={heroRef}
      id="home"
      className={`hero ${entered ? 'is-entered' : 'hero--waiting'}`}
    >
      <div className="hero__lighting" aria-hidden="true">
        <div className="hero__ambient-cobalt" />
        <div className="hero__ambient-gold" />
      </div>

      <div className="hero__inner">
        <div className="hero__meta hero-anim" style={{ '--delay': '120ms' }}>
          <div className="hero__studio-tag">
            <span className="hero__gold-mark" aria-hidden="true" />
            <span>INDEPENDENT DIGITAL EXPERIENCE STUDIO.</span>
          </div>
          <span className="hero__issue">ARCHIVE 2026 // 10 INTERACTIVE STUDIES</span>
        </div>

        <div className="hero__display-wrap">
          <h1 className="hero__brand" aria-label="AETHER">
            <span className="sr-only">AETHER</span>
            <span className="hero__letters" aria-hidden="true">
              {BRAND_LETTERS.map((item, idx) => (
                <span key={idx} className="hero__letter-mask">
                  <span
                    className={`hero__letter ${item.accent ? 'hero__brand-accent' : ''}`}
                    style={{ '--char-delay': `${140 + idx * 180}ms` }}
                  >
                    {item.char}
                  </span>
                </span>
              ))}
            </span>
          </h1>
          <div className="hero__brand-rule" aria-hidden="true">
            <span className="hero__brand-rule-gold" />
            <span className="hero__brand-rule-meta">SERIES 01</span>
          </div>
        </div>

        <div className="hero__split">
          <div className="hero__editorial">
            <h2
              className="hero__headline hero-anim"
              style={{ '--delay': '1140ms' }}
            >
              INTERACTION IS THE NEW{' '}
              <em className="hero__headline-accent">Expression.</em>
            </h2>

            <p
              className="hero__description hero-anim"
              style={{ '--delay': '1340ms' }}
            >
              AETHER is an independent creative technology studio sculpting
              precision web interactions, tactile physics, and editorial motion
              systems engineered for discerning digital flagships.
            </p>

            <div
              className="hero__actions hero-anim"
              style={{ '--delay': '1520ms' }}
            >
              <button
                type="button"
                className="cta-primary"
                onClick={onExplore}
                data-cursor="explore"
              >
                <span>Explore Experiences</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="square"
                  />
                </svg>
              </button>

              <button
                type="button"
                className="cta-secondary"
                onClick={onDiscover}
              >
                <span>Studio Practice</span>
                <span className="cta-secondary__index">03</span>
              </button>
            </div>
          </div>

          <div className="hero__visual hero-anim" style={{ '--delay': '780ms' }}>
            <div className="visual-frame">
              <div className="visual-frame__header">
                <span className="visual-frame__obj">INSTALLATION // FORM-09</span>
                <span ref={coordsRef}>AX +0° / AY +0°</span>
              </div>

              <div className="visual-frame__stage">
                <HeroSculpture heroRef={heroRef} onTiltChange={handleTiltChange} />
                <div className="visual-frame__crosshair" aria-hidden="true" />
              </div>

              <div className="visual-frame__footer">
                <span>GLASS &amp; TITANIUM STUDY</span>
                <span className="visual-frame__badge">60 FPS OPTICAL</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero__bottom-meta">
          <div className="hero__scroll-strip hero-anim" style={{ '--delay': '1680ms' }}>
            <span>CURATED STUDIES 01 — 10</span>
            <button
              type="button"
              className="hero__scroll-btn"
              onClick={onExplore}
            >
              ENTER ARCHIVE ↓
            </button>
          </div>

          <p className="hero__signature">
            ANSHU VERMA — INDEPENDENT CREATOR
          </p>
        </div>
      </div>
    </section>
  )
}
