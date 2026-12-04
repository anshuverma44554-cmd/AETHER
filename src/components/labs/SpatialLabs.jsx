import { useEffect, useRef, useState } from 'react'
import { useSound } from '../../context/soundContextObject'

const TRAIL_ARTWORKS = [
  { code: '01', title: 'GLASS MONOLITH', bg: '#0D1016', accent: '#2457E6' },
  { code: '02', title: 'COBALT HORIZON', bg: '#0A1328', accent: '#D6BD91' },
  { code: '03', title: 'KINETIC SERIF', bg: '#080A0D', accent: '#F2EEE6' },
  { code: '04', title: 'SILK TENSION', bg: '#101522', accent: '#2457E6' },
  { code: '05', title: 'GOLD MERIDIAN', bg: '#0D1016', accent: '#D6BD91' },
  { code: '06', title: 'PRISM ARCHIVE', bg: '#090F1E', accent: '#C7F36B' },
]

export function PhotoTrailLab() {
  const stageRef = useRef(null)
  const [plates, setPlates] = useState([
    { id: 1, x: 34, y: 42, rot: -5, art: TRAIL_ARTWORKS[0] },
    { id: 2, x: 52, y: 48, rot: 2, art: TRAIL_ARTWORKS[1] },
    { id: 3, x: 66, y: 40, rot: -2, art: TRAIL_ARTWORKS[2] },
  ])
  const lastPosRef = useRef({ x: -100, y: -100 })
  const counterRef = useRef(3)

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now()
      setPlates((prev) =>
        prev.filter((item) => !item.expiresAt || item.expiresAt > now)
      )
    }, 260)
    return () => window.clearInterval(timer)
  }, [])

  const handleMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    if (Math.hypot(px - lastPosRef.current.x, py - lastPosRef.current.y) < 48) {
      return
    }
    lastPosRef.current = { x: px, y: py }
    const xPct = Math.max(12, Math.min(88, (px / rect.width) * 100))
    const yPct = Math.max(18, Math.min(76, (py / rect.height) * 100))
    const idx = counterRef.current++
    const art = TRAIL_ARTWORKS[idx % TRAIL_ARTWORKS.length]
    const rot = ((idx % 5) - 2) * 3.5

    setPlates((prev) => [
      ...prev.slice(-6),
      {
        id: Date.now() + idx,
        x: xPct,
        y: yPct,
        rot,
        art,
        expiresAt: Date.now() + 1800,
      },
    ])
  }

  return (
    <div
      ref={stageRef}
      className="lab-stage lab-trail"
      onPointerMove={handleMove}
      onPointerDown={handleMove}
    >
      {plates.map((plate, i) => (
        <figure
          key={plate.id}
          className="trail-frame"
          style={{
            left: `${plate.x}%`,
            top: `${plate.y}%`,
            zIndex: i + 1,
            background: plate.art.bg,
            '--trot': `${plate.rot}deg`,
            '--taccent': plate.art.accent,
          }}
        >
          <svg viewBox="0 0 120 82" className="trail-frame__art" aria-hidden="true">
            <defs>
              <linearGradient id={`plateGrad-${plate.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={plate.art.accent} stopOpacity="0.45" />
                <stop offset="100%" stopColor="#080A0D" stopOpacity="0.9" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="112" height="74" fill={`url(#plateGrad-${plate.id})`} stroke={plate.art.accent} strokeOpacity="0.45" />
            <circle cx={38 + (i % 3) * 18} cy="36" r="19" fill={plate.art.accent} fillOpacity="0.34" />
            <polygon points="18,68 58,24 98,68" fill="#F2EEE6" fillOpacity="0.14" stroke="#F2EEE6" strokeOpacity="0.35" />
            <line x1="10" y1="54" x2="110" y2="18" stroke="#D6BD91" strokeOpacity="0.55" />
          </svg>
          <figcaption className="trail-frame__cap">
            <span>{plate.art.code}</span>
            <span>{plate.art.title}</span>
          </figcaption>
        </figure>
      ))}

      <div className="lab-controls-bar">
        <span className="lab-status-text">SWEEP POINTER TO DEAL &amp; DISSOLVE</span>
        <button
          type="button"
          className="lab-control-btn"
          onClick={() => setPlates([])}
        >
          Clear Trail
        </button>
      </div>
    </div>
  )
}

const FOLLOW_CHARS = 'AETHER STUDIO'.split('')

export function FollowTextLab() {
  const stageRef = useRef(null)
  const charRefs = useRef([])
  const resetRef = useRef(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let rafId = 0
    const pointer = { x: -999, y: -999, active: false }
    const states = FOLLOW_CHARS.map(() => ({ x: 0, y: 0, rot: 0, active: 0 }))

    const tick = () => {
      const reduced = motionQuery.matches
      let moving = false

      for (let i = 0; i < FOLLOW_CHARS.length; i++) {
        const node = charRefs.current[i]
        if (!node) continue
        const st = states[i]

        let tx = 0
        let ty = 0
        let trot = 0
        let tActive = 0

        if (pointer.active && !reduced) {
          const rect = node.getBoundingClientRect()
          const cx = rect.left + rect.width * 0.5 - st.x
          const cy = rect.top + rect.height * 0.5 - st.y
          const dx = cx - pointer.x
          const dy = cy - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < 140 && dist > 1) {
            const strength = 1 - dist / 140
            tx = (dx / dist) * strength * 22
            ty = (dy / dist) * strength * 20 - strength * 8
            trot = (dx / dist) * strength * 12
            tActive = strength
          }
        }

        const ease = reduced ? 1 : 0.14
        st.x += (tx - st.x) * ease
        st.y += (ty - st.y) * ease
        st.rot += (trot - st.rot) * ease
        st.active += (tActive - st.active) * ease

        node.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) rotate(${st.rot.toFixed(2)}deg)`
        node.style.color =
          st.active > 0.35
            ? 'var(--cobalt)'
            : st.active > 0.12
              ? 'var(--champagne)'
              : ''

        if (
          Math.abs(tx - st.x) > 0.08 ||
          Math.abs(ty - st.y) > 0.08 ||
          Math.abs(trot - st.rot) > 0.08
        ) {
          moving = true
        }
      }

      if (!moving && !pointer.active) {
        rafId = 0
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const onMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    const onLeave = () => {
      pointer.active = false
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    resetRef.current = onLeave

    stage.addEventListener('pointermove', onMove, { passive: true })
    stage.addEventListener('pointerdown', onMove, { passive: true })
    stage.addEventListener('pointerleave', onLeave)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerdown', onMove)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={stageRef} className="lab-stage lab-follow">
      <div className="lab-follow__line" aria-label="AETHER STUDIO">
        {FOLLOW_CHARS.map((ch, idx) => (
          <span
            key={idx}
            ref={(el) => {
              charRefs.current[idx] = el
            }}
            className={`follow-char ${ch === ' ' ? 'is-space' : ''}`}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </div>

      <div className="lab-controls-bar">
        <span className="lab-status-text">GLIDE OVER LETTERS TO DISPLACE</span>
        <button
          type="button"
          className="lab-control-btn"
          onClick={() => resetRef.current?.()}
        >
          Reset Type
        </button>
      </div>
    </div>
  )
}

const BOOK_LEAVES = [
  {
    frontNum: '01',
    frontTitle: 'Form & Refraction',
    backNum: '02',
    backText: 'Light bends across deliberate surfaces.',
  },
  {
    frontNum: '03',
    frontTitle: 'Kinetic Weight',
    backNum: '04',
    backText: 'Every turn carries spatial resistance.',
  },
  {
    frontNum: '05',
    frontTitle: 'Editorial Silence',
    backNum: '06',
    backText: 'Negative space frames motion.',
  },
]

export function BookFlipLab() {
  const scrollerRef = useRef(null)
  const [flipProgress, setFlipProgress] = useState(0.45)
  const { playSound } = useSound()

  useEffect(() => {
    const el = scrollerRef.current
    if (el) {
      el.scrollTop =
        (el.scrollHeight - el.clientHeight) * (0.45 / BOOK_LEAVES.length)
    }
  }, [])

  const handleScroll = (e) => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    if (max <= 0) return
    const ratio = Math.max(0, Math.min(1, el.scrollTop / max))
    setFlipProgress(ratio * BOOK_LEAVES.length)
  }

  const jumpToPage = (pageNum) => {
    const clamped = Math.max(0, Math.min(BOOK_LEAVES.length, pageNum))
    const el = scrollerRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!el || reduced) {
      setFlipProgress(clamped)
    }
    if (el) {
      const ratio = clamped / BOOK_LEAVES.length
      el.scrollTo({
        top: (el.scrollHeight - el.clientHeight) * ratio,
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
  }

  const activeSpread = Math.min(BOOK_LEAVES.length, Math.round(flipProgress))

  return (
    <div className="lab-stage lab-book">
      <div className="lab-book__spread">
        <div className="lab-book__base-left">
          <span>AETHER MONOGRAPH</span>
          <strong>ARCH // 2026</strong>
        </div>

        <div className="lab-book__base-right">
          <span>FINAL PLATE</span>
          <strong>07 // END</strong>
        </div>

        {BOOK_LEAVES.map((leaf, idx) => {
          // Local 0 -> 1 turn progress for this leaf
          const local = Math.max(0, Math.min(1, flipProgress - idx))
          const angle = -local * 176
          const zIndex = local > 0.5 ? idx + 2 : BOOK_LEAVES.length - idx + 2
          const shadowOpacity = Math.sin(local * Math.PI) * 0.48

          return (
            <div
              key={leaf.frontNum}
              className="lab-book__leaf3d"
              style={{
                zIndex,
                transform: `rotateY(${angle.toFixed(1)}deg)`,
              }}
            >
              <div className="leaf-face leaf-face--front">
                <span>FOLIO {leaf.frontNum}</span>
                <strong>{leaf.frontTitle}</strong>
                <div
                  className="leaf-shadow"
                  style={{ opacity: shadowOpacity.toFixed(2) }}
                  aria-hidden="true"
                />
              </div>
              <div className="leaf-face leaf-face--back">
                <span>FOLIO {leaf.backNum}</span>
                <p>{leaf.backText}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Scrollable overlay track */}
      <div
        ref={scrollerRef}
        className="lab-book__scroller"
        onScroll={handleScroll}
        aria-label="Scroll to turn monograph pages"
      >
        <div className="lab-book__track" />
      </div>

      <div className="lab-controls-bar">
        <span className="lab-status-text">
          SCROLL TO TURN PAGES · SPREAD {activeSpread}/{BOOK_LEAVES.length}
        </span>
        <div className="lab-control-group">
          <button
            type="button"
            className="lab-control-btn"
            data-sound-click="custom"
            onClick={() => {
              playSound('transition', { fromGesture: true })
              jumpToPage(0)
            }}
          >
            Cover
          </button>
          <button
            type="button"
            className="lab-control-btn"
            data-sound-click="custom"
            onClick={() => {
              playSound('transition', { fromGesture: true })
              jumpToPage(activeSpread < BOOK_LEAVES.length ? activeSpread + 1 : 0)
            }}
          >
            Turn →
          </button>
        </div>
      </div>
    </div>
  )
}
