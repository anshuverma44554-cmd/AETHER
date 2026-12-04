import { useCallback, useEffect, useRef, useState } from 'react'
import { useSound } from '../context/soundContextObject'
import { ANIMATION_LAB_ENTRIES } from '../data/animationLabEntries'
import { copyToClipboard } from '../utils/clipboard'
import './PromptViewerModal.css'

export default function PromptViewerModal({ entry, onClose, onSelect }) {
  const [copyState, setCopyState] = useState('idle') // 'idle' | 'copied' | 'failed'
  const copyTimerRef = useRef(0)
  const closeBtnRef = useRef(null)
  const codeRef = useRef(null)
  const { playSound } = useSound()

  const currentIndex = entry
    ? ANIMATION_LAB_ENTRIES.findIndex((item) => item.id === entry.id)
    : -1
  const prevEntry =
    currentIndex >= 0
      ? ANIMATION_LAB_ENTRIES[
          (currentIndex - 1 + ANIMATION_LAB_ENTRIES.length) % ANIMATION_LAB_ENTRIES.length
        ]
      : null
  const nextEntry =
    currentIndex >= 0
      ? ANIMATION_LAB_ENTRIES[(currentIndex + 1) % ANIMATION_LAB_ENTRIES.length]
      : null

  const handleCloseWithSound = useCallback(() => {
    playSound('transition', { fromGesture: true })
    onClose()
  }, [onClose, playSound])

  const handleSelectWithSound = useCallback(
    (targetEntry) => {
      if (!targetEntry) return
      playSound('transition', { fromGesture: true })
      onSelect(targetEntry)
    },
    [onSelect, playSound]
  )

  useEffect(() => {
    if (!entry) return
    closeBtnRef.current?.focus({ preventScroll: true })
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseWithSound()
      } else if (e.key === 'ArrowLeft' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        handleSelectWithSound(prevEntry)
      } else if (e.key === 'ArrowRight' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        handleSelectWithSound(nextEntry)
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [entry, prevEntry, nextEntry, handleCloseWithSound, handleSelectWithSound])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  if (!entry || !prevEntry || !nextEntry) return null

  const handleCopy = async () => {
    const ok = await copyToClipboard(entry.prompt)
    if (ok) {
      playSound('copy', { fromGesture: true })
    } else if (codeRef.current && window.getSelection) {
      const sel = window.getSelection()
      sel?.removeAllRanges()
      const range = document.createRange()
      range.selectNodeContents(codeRef.current)
      sel?.addRange(range)
    }
    setCopyState(ok ? 'copied' : 'failed')
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2200)
  }

  return (
    <div
      className="prompt-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseWithSound()
      }}
    >
      <div className="prompt-modal">
        <div className="prompt-modal__bar">
          <div className="prompt-modal__meta">
            <span className="prompt-modal__num">{entry.number}</span>
            <span className="prompt-modal__label">
              ANIMATION LAB // PROMPT {entry.number} OF {ANIMATION_LAB_ENTRIES.length}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="prompt-modal__close"
            data-sound-click="custom"
            onClick={handleCloseWithSound}
            aria-label="Close prompt viewer"
          >
            CLOSE [ESC]
          </button>
        </div>

        <div className="prompt-modal__body">
          <div className="prompt-modal__header">
            <h2 id="prompt-modal-title" className="prompt-modal__title">
              {entry.name}
            </h2>
            <p className="prompt-modal__summary">{entry.summary}</p>
          </div>

          <div className="prompt-modal__section">
            <span className="prompt-modal__section-title">HOW IT WORKS</span>
            <p className="prompt-modal__explanation">{entry.explanation}</p>
          </div>

          <div className="prompt-modal__section">
            <span className="prompt-modal__section-title">TECHNOLOGIES USED</span>
            <div className="prompt-modal__tech">
              {entry.technologies.map((tech) => (
                <span key={tech} className="prompt-tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="prompt-modal__section">
            <div className="prompt-modal__prompt-head">
              <span className="prompt-modal__section-title">
                REUSABLE AI IMPLEMENTATION PROMPT
              </span>
              <button
                type="button"
                className={`prompt-copy-btn ${
                  copyState === 'copied'
                    ? 'is-copied'
                    : copyState === 'failed'
                      ? 'is-error'
                      : ''
                }`}
                data-sound-click="custom"
                onClick={handleCopy}
              >
                {copyState === 'copied'
                  ? 'Copied Full Prompt ✓'
                  : copyState === 'failed'
                    ? 'Copy Blocked — Select Text'
                    : 'Copy Full Prompt'}
              </button>
            </div>
            <pre ref={codeRef} className="prompt-modal__code" tabIndex={0}>
              <code>{entry.prompt}</code>
            </pre>
            <span className="sr-only" aria-live="polite">
              {copyState === 'copied'
                ? 'Full prompt copied to clipboard.'
                : copyState === 'failed'
                  ? 'Clipboard access blocked. Press Ctrl+C inside the code block to copy manually.'
                  : ''}
            </span>
          </div>
        </div>

        <div className="prompt-modal__nav">
          <button
            type="button"
            className="prompt-modal__switch"
            data-sound-click="custom"
            onClick={() => handleSelectWithSound(prevEntry)}
          >
            ← {prevEntry.number} {prevEntry.name}
          </button>
          <button
            type="button"
            className="prompt-modal__switch"
            data-sound-click="custom"
            onClick={() => handleSelectWithSound(nextEntry)}
          >
            {nextEntry.number} {nextEntry.name} →
          </button>
        </div>
      </div>
    </div>
  )
}
