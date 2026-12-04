import { useCallback, useEffect } from 'react'
import { useSound } from '../context/soundContextObject'
import { EXPERIENCES } from '../data/experiences'
import {
  PondRippleLab,
  PourScrollLab,
  SilkPageLab,
  SunsetScrollLab,
} from './labs/FluidLabs'
import {
  FlashlightModeLab,
  GlassShatterLab,
  LiquidGlassLab,
} from './labs/OpticsLabs'
import {
  BookFlipLab,
  FollowTextLab,
  PhotoTrailLab,
} from './labs/SpatialLabs'
import './ExperienceLabModal.css'

export default function ExperienceLabModal({ experience, onClose, onSelect }) {
  const { playSound } = useSound()

  const handleCloseWithSound = useCallback(() => {
    playSound('transition', { fromGesture: true })
    onClose()
  }, [onClose, playSound])

  const handleSelectWithSound = useCallback(
    (targetExp) => {
      playSound('transition', { fromGesture: true })
      onSelect(targetExp)
    },
    [onSelect, playSound]
  )

  useEffect(() => {
    if (!experience) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleCloseWithSound()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [experience, handleCloseWithSound])

  if (!experience) return null

  const currentIndex = EXPERIENCES.findIndex((item) => item.id === experience.id)
  const prevExp = EXPERIENCES[(currentIndex - 1 + EXPERIENCES.length) % EXPERIENCES.length]
  const nextExp = EXPERIENCES[(currentIndex + 1) % EXPERIENCES.length]

  const renderPlayground = () => {
    switch (experience.id) {
      case 'glass-shatter':
        return <GlassShatterLab onAdvance={() => handleSelectWithSound(nextExp)} />
      case 'silk-page':
        return <SilkPageLab />
      case 'flashlight-mode':
        return <FlashlightModeLab />
      case 'pour-scroll':
        return <PourScrollLab />
      case 'pond-ripple':
        return <PondRippleLab />
      case 'photo-trail':
        return <PhotoTrailLab />
      case 'sunset-scroll':
        return <SunsetScrollLab />
      case 'follow-text':
        return <FollowTextLab />
      case 'book-flip':
        return <BookFlipLab />
      case 'liquid-glass':
      default:
        return <LiquidGlassLab />
    }
  }

  return (
    <div
      className="lab-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lab-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseWithSound()
      }}
    >
      <div className="lab-modal">
        <div className="lab-modal__bar">
          <div className="lab-modal__meta">
            <span className="lab-modal__num">{experience.number}</span>
            <span className="lab-modal__cat">{experience.category}</span>
          </div>
          <button
            type="button"
            className="lab-modal__close"
            data-sound-click="custom"
            onClick={handleCloseWithSound}
            aria-label="Close interactive lab"
          >
            CLOSE [ESC]
          </button>
        </div>

        <div className="lab-modal__head">
          <div>
            <h2 id="lab-modal-title" className="lab-modal__title">
              {experience.name}
            </h2>
            <p className="lab-modal__desc">{experience.description}</p>
          </div>
          <span className="lab-modal__hint">{experience.hint}</span>
        </div>

        {renderPlayground()}

        <div className="lab-modal__nav">
          <button
            type="button"
            className="lab-modal__switch"
            data-sound-click="custom"
            onClick={() => handleSelectWithSound(prevExp)}
          >
            ← {prevExp.number} {prevExp.name}
          </button>
          <button
            type="button"
            className="lab-modal__switch"
            data-sound-click="custom"
            onClick={() => handleSelectWithSound(nextExp)}
          >
            {nextExp.number} {nextExp.name} →
          </button>
        </div>
      </div>
    </div>
  )
}
