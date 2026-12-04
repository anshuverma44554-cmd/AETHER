import { useEffect, useRef, useState } from 'react'
import { useSound } from '../context/soundContextObject'
import './Navbar.css'

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'animation-lab', label: 'Animation Lab' },
  { id: 'about', label: 'About' },
]

export default function Navbar({ activeSection, onNavigate }) {
  const headerRef = useRef(null)
  const progressRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const { soundEnabled, toggleSound } = useSound()

  // Update scrolled state and progress bar directly via DOM + rAF without React re-renders
  useEffect(() => {
    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    )
    let rafId = 0

    const measure = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      )
    }

    const sync = () => {
      rafId = 0
      const y = window.scrollY
      headerRef.current?.classList.toggle('is-scrolled', y > 24)
      if (progressRef.current) {
        const progress = Math.min(1, Math.max(0, y / maxScroll))
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`
      }
    }

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(sync)
      }
    }

    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(document.documentElement)

    measure()
    sync()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure, { passive: true })

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth > 768) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen])

  const handleLinkClick = (e, id) => {
    e.preventDefault()
    setMenuOpen(false)
    onNavigate(id)
  }

  return (
    <header ref={headerRef} className="site-header">
      <div
        ref={progressRef}
        className="site-header__progress"
        aria-hidden="true"
      />
      <div className="site-header__inner">
        <a
          href="#home"
          className="wordmark"
          onClick={(e) => handleLinkClick(e, 'home')}
          aria-label="AETHER home"
        >
          <span className="wordmark__text">
            AE<span className="wordmark__cobalt">TH</span>ER
          </span>
          <span className="wordmark__dot" aria-hidden="true" />
        </a>

        <nav className="site-nav" aria-label="Primary navigation">
          <ul className="site-nav__list">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`site-nav__link ${isActive ? 'is-active' : ''}`}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="site-nav__roll">
                      <span>{item.label}</span>
                      <span aria-hidden="true">{item.label}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            className={`nav-sound-toggle ${soundEnabled ? 'is-on' : 'is-off'}`}
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={
              soundEnabled
                ? 'Sound effects enabled. Click to mute'
                : 'Sound effects muted. Click to enable'
            }
            title={soundEnabled ? 'Sound ON' : 'Sound OFF'}
            data-sound-click="custom"
          >
            <span className="nav-sound-toggle__bars" aria-hidden="true">
              <span className="nav-sound-toggle__bar" />
              <span className="nav-sound-toggle__bar" />
              <span className="nav-sound-toggle__bar" />
            </span>
            <span className="nav-sound-toggle__label">SOUND</span>
            <span className="nav-sound-toggle__state">
              {soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            className="nav-explore-btn"
            onClick={(e) => handleLinkClick(e, 'experiences')}
          >
            <span>Explore</span>
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="square"
              />
            </svg>
          </button>

          <button
            type="button"
            className={`nav-toggle ${menuOpen ? 'is-open' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span />
            <span />
          </button>
        </nav>
      </div>

      <div
        id="mobile-nav-drawer"
        className={`mobile-nav ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <ul className="mobile-nav__list">
          {NAV_LINKS.map((item, idx) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`mobile-nav__link ${
                  activeSection === item.id ? 'is-active' : ''
                }`}
                onClick={(e) => handleLinkClick(e, item.id)}
                tabIndex={menuOpen ? 0 : -1}
              >
                <span className="mobile-nav__num">0{idx + 1}</span>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mobile-nav__cta"
          onClick={(e) => handleLinkClick(e, 'experiences')}
          tabIndex={menuOpen ? 0 : -1}
        >
          Explore Experiences
        </button>
      </div>
    </header>
  )
}
