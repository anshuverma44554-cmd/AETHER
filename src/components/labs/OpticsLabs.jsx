import { useEffect, useRef, useState } from 'react'
import { useSound } from '../../context/soundContextObject'

const SHARDS = [
  { cx: 18, cy: 20, clip: 'polygon(0% 0%, 34% 0%, 28% 42%, 0% 36%)', rot: -14, delay: 0 },
  { cx: 48, cy: 20, clip: 'polygon(34% 0%, 68% 0%, 56% 38%, 28% 42%)', rot: 8, delay: 28 },
  { cx: 84, cy: 22, clip: 'polygon(68% 0%, 100% 0%, 100% 44%, 56% 38%)', rot: 13, delay: 48 },
  { cx: 18, cy: 54, clip: 'polygon(0% 36%, 28% 42%, 38% 72%, 0% 70%)', rot: -10, delay: 62 },
  { cx: 48, cy: 54, clip: 'polygon(28% 42%, 56% 38%, 62% 68%, 38% 72%)', rot: 18, delay: 18 },
  { cx: 82, cy: 56, clip: 'polygon(56% 38%, 100% 44%, 100% 74%, 62% 68%)', rot: -12, delay: 72 },
  { cx: 18, cy: 86, clip: 'polygon(0% 70%, 38% 72%, 30% 100%, 0% 100%)', rot: 11, delay: 86 },
  { cx: 50, cy: 85, clip: 'polygon(38% 72%, 62% 68%, 72% 100%, 30% 100%)', rot: -9, delay: 52 },
  { cx: 84, cy: 86, clip: 'polygon(62% 68%, 100% 74%, 100% 100%, 72% 100%)', rot: 15, delay: 96 },
]

export function GlassShatterLab({ onAdvance }) {
  const [shattered, setShattered] = useState(false)
  const [impact, setImpact] = useState({ x: 50, y: 50 })
  const { playSound } = useSound()

  const triggerShatter = (e) => {
    if (shattered) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100))
    setImpact({ x, y })
    setShattered(true)
    playSound('shatter', { fromGesture: true })
  }

  const toggleShatterState = () => {
    const next = !shattered
    setShattered(next)
    playSound(next ? 'shatter' : 'shatterReset', { fromGesture: true })
  }

  return (
    <div className={`lab-stage lab-shatter ${shattered ? 'is-shattered' : ''}`}>
      {/* Revealed Visual Experience Underneath */}
      <div className="shatter-reveal" aria-hidden={!shattered}>
        <svg viewBox="0 0 420 180" className="shatter-reveal__waves" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((row) => {
            const y = 38 + row * 26
            return (
              <path
                key={row}
                d={`M 0 ${y} Q 110 ${y - 24}, 210 ${y} T 420 ${y}`}
                fill="none"
                stroke={row === 2 ? '#D6BD91' : row % 2 === 0 ? '#2457E6' : '#F2EEE6'}
                strokeOpacity={row === 2 ? 0.72 : 0.34}
                strokeWidth={row === 2 ? 1.5 : 1}
              />
            )
          })}
        </svg>
        <div className="shatter-reveal__halo" />
        <span className="shatter-reveal__tag">NEXT CHAMBER REVEALED // 02</span>
        <h3 className="shatter-reveal__title">
          Silk <em>Resonance</em>
        </h3>
        <p className="shatter-reveal__copy">
          Behind the fractured crystalline plane lies the fluid fabric study.
        </p>
        {onAdvance && (
          <button
            type="button"
            className="lab-action-btn"
            data-sound-click="custom"
            onClick={onAdvance}
          >
            Enter Next Experience →
          </button>
        )}
      </div>

      {/* Interactive Glass Plane */}
      <div
        className="shatter-glass-layer"
        onClick={triggerShatter}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toggleShatterState()
          }
        }}
        aria-label={shattered ? 'Glass shattered' : 'Click glass surface to shatter'}
      >
        {SHARDS.map((shard, idx) => {
          const vx = shard.cx - impact.x
          const vy = shard.cy - impact.y
          const dist = Math.hypot(vx, vy) || 1
          const push = 42 + (idx % 3) * 14
          const tx = (vx / dist) * push
          const ty = (vy / dist) * push

          return (
            <div
              key={idx}
              className="shatter-shard"
              style={{
                clipPath: shard.clip,
                '--tx': `${tx.toFixed(1)}px`,
                '--ty': `${ty.toFixed(1)}px`,
                '--rot': `${shard.rot}deg`,
                '--sdelay': `${shard.delay}ms`,
              }}
            />
          )
        })}

        {!shattered && (
          <div className="shatter-prompt">
            <span>CRYSTALLINE GLASS PLATE</span>
            <strong>CLICK ANYWHERE TO SHATTER</strong>
          </div>
        )}

        {shattered && (
          <span
            className="shatter-impact-ring"
            style={{ left: `${impact.x}%`, top: `${impact.y}%` }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="lab-controls-bar">
        <span className="lab-status-text">
          {shattered ? 'SURFACE FRACTURED' : 'INTACT TENSION'}
        </span>
        <button
          type="button"
          className="lab-control-btn"
          data-sound-click="custom"
          onClick={toggleShatterState}
        >
          {shattered ? 'Replay Glass' : 'Shatter Plate'}
        </button>
      </div>
    </div>
  )
}

export function FlashlightModeLab() {
  const stageRef = useRef(null)
  const [revealAll, setRevealAll] = useState(false)
  const { playSound } = useSound()

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let rafId = 0
    const target = { x: 50, y: 48 }
    const current = { x: 50, y: 48 }

    const tick = () => {
      const ease = motionQuery.matches ? 1 : 0.18
      current.x += (target.x - current.x) * ease
      current.y += (target.y - current.y) * ease

      stage.style.setProperty('--bx', `${current.x.toFixed(2)}%`)
      stage.style.setProperty('--by', `${current.y.toFixed(2)}%`)

      if (Math.abs(target.x - current.x) < 0.08 && Math.abs(target.y - current.y) < 0.08) {
        rafId = 0
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const onMove = (e) => {
      const rect = stage.getBoundingClientRect()
      target.x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
      target.y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    stage.addEventListener('pointermove', onMove, { passive: true })
    stage.addEventListener('pointerdown', onMove, { passive: true })

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerdown', onMove)
    }
  }, [])

  return (
    <div
      ref={stageRef}
      className={`lab-stage lab-flashlight ${revealAll ? 'is-revealed' : ''}`}
    >
      <div className="flashlight-blueprint-bg" aria-hidden="true" />
      <div className="flashlight-secrets">
        <span className="secret-node n1">AXIS // 24.57° N</span>
        <span className="secret-node n2">SPECIMEN // GOLD-03</span>
        <div className="lab-flashlight__content">
          <span>CONCEALED ARCHIVE // AETHER 03</span>
          <h3>
            Light sculpts <em>meaning</em> out of silence.
          </h3>
          <p>COBALT #2457E6 · CHAMPAGNE #D6BD91 · MIDNIGHT #080A0D</p>
        </div>
        <span className="secret-node n3">REFRACT // 1.48</span>
        <span className="secret-node n4">OPTIC APERTURE</span>
      </div>

      <div className="lab-flashlight__veil" aria-hidden="true" />

      <div className="lab-controls-bar">
        <span className="lab-status-text">MOVE CURSOR OR TOUCH-DRAG BEAM</span>
        <button
          type="button"
          className="lab-control-btn"
          data-sound-click="custom"
          onClick={() => {
            playSound('transition', { fromGesture: true })
            setRevealAll((r) => !r)
          }}
        >
          {revealAll ? 'Restore Darkness' : 'Illuminate All'}
        </button>
      </div>
    </div>
  )
}

export function LiquidGlassLab() {
  const stageRef = useRef(null)
  const refractRef = useRef(null)
  const [highRefract, setHighRefract] = useState(true)
  const [lensLabel, setLensLabel] = useState('OPTICS')
  const { playSound } = useSound()

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let rafId = 0
    const target = { x: 50, y: 46 }
    const current = { x: 50, y: 46 }

    const applyPosition = () => {
      stage.style.setProperty('--lx', `${current.x.toFixed(2)}%`)
      stage.style.setProperty('--ly', `${current.y.toFixed(2)}%`)
      if (refractRef.current) {
        const offsetX = (50 - current.x) * 1.4
        const offsetY = (46 - current.y) * 1.1
        refractRef.current.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) scale(1.16)`
      }
    }

    const tick = () => {
      const ease = motionQuery.matches ? 1 : 0.14
      current.x += (target.x - current.x) * ease
      current.y += (target.y - current.y) * ease

      applyPosition()

      if (Math.abs(target.x - current.x) < 0.08 && Math.abs(target.y - current.y) < 0.08) {
        rafId = 0
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const onMove = (e) => {
      const rect = stage.getBoundingClientRect()
      target.x = Math.max(16, Math.min(84, ((e.clientX - rect.left) / rect.width) * 100))
      target.y = Math.max(20, Math.min(74, ((e.clientY - rect.top) / rect.height) * 100))
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    const onLeave = () => {
      target.x = 50
      target.y = 46
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    applyPosition()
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

  const renderUnderlayContent = () => (
    <>
      <span className="lab-glass__kicker">OPTICAL STUDY // {lensLabel}</span>
      <div className="lab-glass__words">
        AETHER <em>Refraction</em>
      </div>
      <div className="lab-glass__subgrid">
        <span>01 / GLASS</span>
        <span>02 / DEPTH</span>
        <span>03 / LENS</span>
      </div>
    </>
  )

  return (
    <div ref={stageRef} className="lab-stage lab-glass">
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <filter id="aether-liquid-refract" x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={highRefract ? '0.024 0.036' : '0.012 0.018'}
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={highRefract ? '18' : '8'}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Crisp normal underlay */}
      <div className="lab-glass__underlay">{renderUnderlayContent()}</div>

      {/* Floating Translucent Liquid Glass Lens with internal cross-browser optical distortion */}
      <div className="lab-glass__panel">
        <div
          ref={refractRef}
          className={`lab-glass__refract-layer ${highRefract ? 'is-warped' : ''}`}
          aria-hidden="true"
        >
          {renderUnderlayContent()}
        </div>
        <div className="lab-glass__sheen" aria-hidden="true" />
        <div className="lab-glass__panel-head">
          <span>LIQUID LENS</span>
          <span>IOR 1.52</span>
        </div>
        <div className="lab-glass__panel-menu">
          {['OPTICS', 'PRISM', 'FLUID'].map((mode) => (
            <button
              key={mode}
              type="button"
              className={`glass-chip ${lensLabel === mode ? 'is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation()
                setLensLabel(mode)
              }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-controls-bar">
        <span className="lab-status-text">MOVE POINTER TO REFRACT UNDERLAY</span>
        <button
          type="button"
          className="lab-control-btn"
          data-sound-click="custom"
          onClick={() => {
            playSound('transition', { fromGesture: true })
            setHighRefract((v) => !v)
          }}
        >
          {highRefract ? 'Soft Frosted' : 'Liquid Warp'}
        </button>
      </div>
    </div>
  )
}
