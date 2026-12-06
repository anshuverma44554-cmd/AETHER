import { useEffect, useRef, useState } from 'react'
import { useSound } from '../context/soundContextObject'
import {
  ANIMATION_LAB_ENTRIES,
  ANIMATION_LAB_FILTERS,
} from '../data/animationLabEntries'
import { copyToClipboard } from '../utils/clipboard'
import PromptViewerModal from './PromptViewerModal'
import './AnimationLabSection.css'

export default function AnimationLabSection() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [hasFiltered, setHasFiltered] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [copyStatus, setCopyStatus] = useState({ id: null, ok: true })
  const [modalEntry, setModalEntry] = useState(null)
  const copyTimerRef = useRef(0)
  const lastTriggerRef = useRef(null)
  const { playSound, preloadLabSounds } = useSound()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const visibleEntries =
    activeFilter === 'all'
      ? ANIMATION_LAB_ENTRIES
      : ANIMATION_LAB_ENTRIES.filter((entry) => entry.group === activeFilter)

  const handleFilterChange = (filterId) => {
    if (filterId === activeFilter) return
    preloadLabSounds()
    playSound('transition', { fromGesture: true })
    setHasFiltered(true)
    setActiveFilter(filterId)
  }

  const handleViewPrompt = (entry, e) => {
    lastTriggerRef.current = e.currentTarget
    preloadLabSounds()
    playSound('cardOpen', { fromGesture: true })
    setModalEntry(entry)
  }

  const handleCloseModal = () => {
    setModalEntry(null)
    const trigger = lastTriggerRef.current
    if (trigger && trigger.isConnected) {
      window.requestAnimationFrame(() => trigger.focus())
    }
  }

  const handleCopyPrompt = async (entry) => {
    preloadLabSounds()
    const ok = await copyToClipboard(entry.prompt)
    if (ok) {
      playSound('copy', { fromGesture: true })
    }
    setCopyStatus({ id: entry.id, ok })
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus((prev) =>
        prev.id === entry.id ? { id: null, ok: true } : prev
      )
    }, 2200)
  }

  return (
    <section
      id="animation-lab"
      className="anim-lab"
      aria-labelledby="animation-lab-heading"
    >
      <div className="anim-lab__inner">
        <header className="anim-lab__header reveal">
          <div className="anim-lab__header-left">
            <span className="section-kicker">ANIMATION LAB // 15 SYSTEMS</span>
            <h2 id="animation-lab-heading" className="anim-lab__title">
              Explore the interaction. Understand the{' '}
              <em className="anim-lab__title-serif">craft.</em> Build it
              yourself.
            </h2>
          </div>

          <div className="anim-lab__header-right">
            <p className="anim-lab__intro">
              Every motion system, 3D surface, and interactive study across
              AETHER is documented below. Inspect the underlying mechanics and
              copy the complete reusable AI prompts to build them in your own
              projects.
            </p>

            <div
              className="anim-lab__filters"
              role="tablist"
              aria-label="Filter animation lab entries"
            >
              {ANIMATION_LAB_FILTERS.map((filter) => {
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

        <div className="anim-lab__grid">
          {visibleEntries.map((entry, idx) => {
            const isExpanded = expandedId === entry.id
            const isThisCopy = copyStatus.id === entry.id
            const isCopied = isThisCopy && copyStatus.ok
            const isCopyFailed = isThisCopy && !copyStatus.ok

            return (
              <article
                key={entry.id}
                className={`lab-entry ${
                  hasFiltered ? 'tile-enter' : 'reveal'
                } ${isExpanded ? 'is-expanded' : ''}`}
                style={{ '--reveal-delay': `${(idx % 3) * 60}ms` }}
              >
                <div className="lab-entry__top">
                  <span className="lab-entry__num">{entry.number}</span>
                  <button
                    type="button"
                    className="lab-entry__details-toggle"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedId((prev) =>
                        prev === entry.id ? null : entry.id
                      )
                    }
                  >
                    {isExpanded ? 'Hide Details −' : 'Details +'}
                  </button>
                </div>

                <h3 className="lab-entry__name">{entry.name}</h3>
                <p className="lab-entry__summary">{entry.summary}</p>

                {isExpanded && (
                  <div className="lab-entry__details">
                    <p className="lab-entry__explanation">{entry.explanation}</p>
                  </div>
                )}

                <div className="lab-entry__tech">
                  {entry.technologies.map((tech) => (
                    <span key={tech} className="lab-entry__tag">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="lab-entry__actions">
                  <button
                    type="button"
                    className="lab-entry__btn lab-entry__btn--view"
                    data-sound-click="custom"
                    onClick={(e) => handleViewPrompt(entry, e)}
                  >
                    View Prompt
                  </button>
                  <button
                    type="button"
                    className={`lab-entry__btn lab-entry__btn--copy ${
                      isCopied ? 'is-copied' : ''
                    } ${isCopyFailed ? 'is-error' : ''}`}
                    data-sound-click="custom"
                    onClick={() => handleCopyPrompt(entry)}
                  >
                    {isCopied
                      ? 'Copied ✓'
                      : isCopyFailed
                        ? 'Open to Copy'
                        : 'Copy Full Prompt'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {copyStatus.id
          ? copyStatus.ok
            ? 'Full AI implementation prompt copied to clipboard.'
            : 'Clipboard permission blocked. Open View Prompt to copy manually.'
          : ''}
      </span>

      {modalEntry && (
        <PromptViewerModal
          key={modalEntry.id}
          entry={modalEntry}
          onClose={handleCloseModal}
          onSelect={setModalEntry}
        />
      )}
    </section>
  )
}
