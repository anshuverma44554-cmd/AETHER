import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { soundEngine } from '../utils/soundEngine'
import { SoundContext } from './soundContextObject'

const STORAGE_KEY = 'aether_sound_enabled'

function readSessionPreference() {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function writeSessionPreference(value) {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(STORAGE_KEY, value ? 'true' : 'false')
  } catch {
    // Ignore storage restrictions
  }
}

const HOVER_TARGET_SELECTOR =
  'button:not(:disabled), a[href], [role="tab"], .exp-tile__card'
const CLICK_TARGET_SELECTOR = 'button:not(:disabled), a[href], [role="tab"]'
const NAV_TARGET_SELECTOR =
  '.site-nav__link, .mobile-nav__link, .site-footer__link, .wordmark'

export function SoundProvider({ children }) {
  // Strictly OFF by default; restores only if explicitly toggled ON in this tab session
  const [soundEnabled, setSoundEnabled] = useState(readSessionPreference)
  const lastHoverElRef = useRef(null)

  useEffect(() => {
    // Synchronize enabled flag without unlocking or playing audio on mount
    soundEngine.syncPreference(soundEnabled)
  }, [soundEnabled])

  // Global delegated interaction cues active only when sound is enabled
  useEffect(() => {
    if (!soundEnabled) {
      lastHoverElRef.current = null
      return
    }

    const handleGestureUnlock = () => {
      if (soundEngine.enabled && !soundEngine.unlocked) {
        soundEngine.unlockFromGesture()
        soundEngine.preloadCore()
      }
    }

    const handlePointerOver = (e) => {
      if (e.pointerType === 'touch') return
      const target = e.target instanceof Element ? e.target : null
      const matched = target?.closest(HOVER_TARGET_SELECTOR)
      if (!matched) {
        lastHoverElRef.current = null
        return
      }
      if (lastHoverElRef.current === matched) return
      lastHoverElRef.current = matched

      if (
        matched.dataset.sound === 'none' ||
        matched.dataset.soundHover === 'false'
      ) {
        return
      }

      if (matched.classList.contains('exp-tile__card')) {
        soundEngine.play('cardHover')
      } else {
        soundEngine.play('hover')
      }
    }

    const handleClick = (e) => {
      const target = e.target instanceof Element ? e.target : null
      const matched = target?.closest(CLICK_TARGET_SELECTOR)
      if (!matched) return

      handleGestureUnlock()

      if (
        matched.dataset.sound === 'none' ||
        matched.dataset.soundClick === 'custom'
      ) {
        return
      }

      if (matched.matches(NAV_TARGET_SELECTOR)) {
        soundEngine.play('nav', { fromGesture: true })
        return
      }

      soundEngine.play('click', { fromGesture: true })
    }

    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true })
    window.addEventListener('keydown', handleGestureUnlock)
    document.addEventListener('pointerover', handlePointerOver, { passive: true })
    document.addEventListener('click', handleClick)

    return () => {
      window.removeEventListener('pointerdown', handleGestureUnlock)
      window.removeEventListener('keydown', handleGestureUnlock)
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('click', handleClick)
    }
  }, [soundEnabled])

  const toggleSound = useCallback(() => {
    const next = !soundEnabled
    setSoundEnabled(next)
    writeSessionPreference(next)
    soundEngine.setEnabled(next)
    if (next) {
      soundEngine.play('toggleOn', { fromGesture: true })
    }
  }, [soundEnabled])

  const playSound = useCallback((cue, options) => {
    soundEngine.play(cue, options)
  }, [])

  const preloadLabSounds = useCallback(() => {
    soundEngine.preloadLabs()
  }, [])

  const value = useMemo(
    () => ({
      soundEnabled,
      toggleSound,
      playSound,
      preloadLabSounds,
    }),
    [soundEnabled, toggleSound, playSound, preloadLabSounds]
  )

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}
