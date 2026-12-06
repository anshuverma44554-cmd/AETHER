import { useEffect, useRef, useState } from 'react'
import { useSound } from '../context/soundContextObject'
import { EXPERIENCE_FILTERS, EXPERIENCES } from '../data/experiences'
import ExperiencePreview from './ExperiencePreview'
import './ExperiencesSection.css'

/**
 * Individual 3D tiltable experience card with on-demand rAF perspective,
 * dynamic will-change promotion, cursor-following light reflection,
 * and zero per-frame React re-renders.
 */
function ExperienceCard({ exp, index, useTileEnter, onSelect }) {
  const cardRef = useRef(null)
  const innerRef = useRef(null)

  useEffect(() => {
    const el = cardRef.current
    const inner = innerRef.current
    if (!el || !inner) return

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let rafId = 0
    let hovered = false

    const state = {
      rx: 0,
      ry: 0,
      trx: 0,
      try_: 0,
      lx: 50,
      ly: 50,
      tlx: 50,
      tly: 50,
    }

    const tick = () => {
      const ease = motionQuery.matches ? 1 : 0.12
      state.rx += (state.trx - state.rx) * ease
      state.ry += (state.try_ - state.ry) * ease
      state.lx += (state.tlx - state.lx) * ease
      state.ly += (state.tly - state.ly) * ease

      el.style.setProperty('--tilt-x', `${state.rx.toFixed(2)}deg`)
      el.style.setProperty('--tilt-y', `${state.ry.toFixed(2)}deg`)
      el.style.setProperty('--light-x', `${state.lx.toFixed(1)}%`)
      el.style.setProperty('--light-y', `${state.ly.toFixed(1)}%`)
      el.style.setProperty('--dx', ((state.lx - 50) * 0.5).toFixed(2))
      el.style.setProperty('--dy', ((state.ly - 50) * 0.5).toFixed(2))

      const settled =
        !hovered &&
        Math.abs(state.rx) < 0.03 &&
        Math.abs(state.ry) < 0.03 &&
        Math.abs(state.lx - 50) < 0.2 &&
        Math.abs(state.ly - 50) < 0.2

      if (settled) {
        el.style.setProperty('--tilt-x', '0deg')
        el.style.setProperty('--tilt-y', '0deg')
        el.style.setProperty('--light-x', '50%')
        el.style.setProperty('--light-y', '50%')
        el.style.setProperty('--dx', '0')
        el.style.setProperty('--dy', '0')
        inner.style.willChange = ''
        rafId = 0
        return
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const handleMove = (e) => {
      if (!pointerQuery.matches || motionQuery.matches) return
      const rect = el.getBoundingClientRect()
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))

      hovered = true
      inner.style.willChange = 'transform'
      state.trx = (0.5 - py) * 8.5
      state.try_ = (px - 0.5) * 9.5
      state.tlx = px * 100
      state.tly = py * 100

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handleLeave = () => {
      hovered = false
      state.trx = 0
      state.try_ = 0
      state.tlx = 50
      state.tly = 50
      if (!rafId && pointerQuery.matches && !motionQuery.matches) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    el.addEventListener('pointermove', handleMove, { passive: true })
    el.addEventListener('pointerleave', handleLeave)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      inner.style.willChange = ''
      el.removeEventListener('pointermove', handleMove)
      el.removeEventListener('pointerleave', handleLeave)
    }
  }, [])

  return (
    <article
      ref={cardRef}
      className={`exp-tile exp-tile--${exp.span} exp-tile--tone-${exp.tone} ${
        useTileEnter ? 'tile-enter' : 'reveal'
      }`}
      style={{ '--reveal-delay': `${(index % 3) * 70}ms` }}
    >
      <div ref={innerRef} className="exp-tile__card">
        <div className="exp-tile__reflection" aria-hidden="true" />

        <div className="exp-tile__top">
          <span className="exp-tile__num">{exp.number}</span>
          <span className="exp-tile__cat">{exp.category}</span>
        </div>

        <div className="exp-tile__preview-wrap">
          <ExperiencePreview id={exp.id} />
        </div>

        <div className="exp-tile__body">
          <div className="exp-tile__heading-row">
            <h3 className="exp-tile__name">{exp.name}</h3>
            <button
              type="button"
              className="exp-tile__explore"
              onClick={() => onSelect(exp)}
              data-cursor="explore"
              data-sound-click="custom"
              aria-label={`Explore ${exp.name}`}
            >
              <span>Explore</span>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </button>
          </div>
          <p className="exp-tile__desc">{exp.description}</p>
          <span className="exp-tile__cue" aria-hidden="true">
            INTERACTIVE STUDY // CLICK EXPLORE
          </span>
        </div>
      </div>
    </article>
  )
}

export default function ExperiencesSection({ onSelectExperience }) {
  const sectionRef = useRef(null)
  const [activeFilter, setActiveFilter] = useState('all')
  const [hasFiltered, setHasFiltered] = useState(false)
  const { playSound, preloadLabSounds } = useSound()

  const handleFilterChange = (filterId) => {
    if (filterId === activeFilter) return
    playSound('transition', { fromGesture: true })
    setHasFiltered(true)
    setActiveFilter(filterId)
  }

  const handleSelectCard = (exp) => {
    preloadLabSounds()
    playSound('cardOpen', { fromGesture: true })
    onSelectExperience(exp)
  }

  // Pause ambient preview animations when the showcase is outside the viewport
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true
        section.classList.toggle('is-offscreen', !visible)
      },
      { threshold: 0.01, rootMargin: '120px 0px' }
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const visibleExperiences =
    activeFilter === 'all'
      ? EXPERIENCES
      : EXPERIENCES.filter((exp) => exp.group === activeFilter)

  return (
    <section
      ref={sectionRef}
      id="experiences"
      className="showcase"
      aria-labelledby="showcase-heading"
    >
      <div className="showcase__inner">
        <header className="showcase__header reveal">
          <div className="showcase__header-left">
            <span className="section-kicker">CURATED ARCHIVE // 01 — 10</span>
            <h2 id="showcase-heading" className="showcase__title">
              Ten Studies in Tactile{' '}
              <em className="showcase__title-serif">Expression.</em>
            </h2>
          </div>
          <div className="showcase__header-right">
            <p className="showcase__lead">
              High-contrast interaction studies crafted for kinetic feedback,
              optical depth, and responsive precision. Hover any plate or launch
              the live studio lab.
            </p>

            <div className="showcase__filters" role="tablist" aria-label="Filter experiences">
              {EXPERIENCE_FILTERS.map((filter) => {
                const isSelected = activeFilter === filter.id
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`filter-pill ${isSelected ? 'is-active' : ''}`}
                    data-sound-click="custom"
                    onClick={() => handleFilterChange(filter.id)}
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>
          </div>
        </header>

        <div
          className={`showcase__grid ${activeFilter !== 'all' ? 'is-filtered' : ''}`}
          onPointerEnter={preloadLabSounds}
        >
          {visibleExperiences.map((exp, idx) => (
            <ExperienceCard
              key={exp.id}
              exp={exp}
              index={idx}
              useTileEnter={hasFiltered}
              onSelect={handleSelectCard}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
