import { useEffect, useRef, useState } from 'react'
import { useSound } from '../../context/soundContextObject'

function createWaterSheenSprite(size = 128) {
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const octx = off.getContext('2d')
  if (!octx) return off
  const half = size * 0.5
  const grad = octx.createRadialGradient(half, half, 4, half, half, half)
  grad.addColorStop(0, 'rgba(36, 87, 230, 0.2)')
  grad.addColorStop(0.55, 'rgba(36, 87, 230, 0.06)')
  grad.addColorStop(1, 'rgba(8, 10, 13, 0)')
  octx.fillStyle = grad
  octx.fillRect(0, 0, size, size)
  return off
}

export function SilkPageLab() {
  const canvasRef = useRef(null)
  const resetFnRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let isVisible = true

    const COLS = 28
    const ROWS = 13
    const nodes = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => ({
        bx: c / (COLS - 1),
        by: r / (ROWS - 1),
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        sx: 0,
        sy: 0,
      }))
    )

    const pointer = { x: -1, y: -1, px: -1, py: -1, active: false }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : 820
      height = rect ? rect.height : 340
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height)
      const reduced = motionQuery.matches

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const n = nodes[r][c]
          const restX = 28 + n.bx * (width - 56)
          const restY = 34 + n.by * (height - 88)

          if (!reduced) {
            const wave = Math.sin(time * 0.0014 + c * 0.32 + r * 0.45) * 4

            if (pointer.active) {
              const px = pointer.x * width
              const py = pointer.y * height
              const dx = restX + n.ox - px
              const dy = restY + n.oy - py
              const dist = Math.hypot(dx, dy)
              if (dist < 140 && dist > 0.5) {
                const force = (1 - dist / 140) * 1.7
                const velX = (pointer.x - pointer.px) * width * 0.14
                const velY = (pointer.y - pointer.py) * height * 0.14
                n.vx += (dx / dist) * force * 0.55 + velX * 0.18
                n.vy += (dy / dist) * force * 0.55 + velY * 0.18
              }
            }

            n.vx += (-n.ox) * 0.045
            n.vy += (wave - n.oy) * 0.045
            n.vx *= 0.89
            n.vy *= 0.89
            n.ox += n.vx
            n.oy += n.vy
          }

          n.sx = restX + n.ox
          n.sy = restY + n.oy
        }
      }

      pointer.px = pointer.x
      pointer.py = pointer.y

      // Shaded silk fabric folds between adjacent rows
      for (let r = 0; r < ROWS - 1; r++) {
        for (let c = 0; c < COLS - 1; c++) {
          const a = nodes[r][c]
          const b = nodes[r][c + 1]
          const d = nodes[r + 1][c]
          const e = nodes[r + 1][c + 1]

          // Slope-based specular sheen simulating satin fold highlights
          const slope = Math.max(-1, Math.min(1, (b.sy - a.sy) * 0.08))
          const sheen = Math.max(0, slope)
          const alpha = 0.03 + sheen * 0.16

          ctx.beginPath()
          ctx.moveTo(a.sx, a.sy)
          ctx.lineTo(b.sx, b.sy)
          ctx.lineTo(e.sx, e.sy)
          ctx.lineTo(d.sx, d.sy)
          ctx.closePath()
          ctx.fillStyle =
            r % 3 === 0
              ? `rgba(214, 189, 145, ${(alpha * 0.85).toFixed(3)})`
              : `rgba(36, 87, 230, ${alpha.toFixed(3)})`
          ctx.fill()
        }
      }

      // Smooth curved silk weft strands
      for (let r = 0; r < ROWS; r++) {
        ctx.beginPath()
        for (let c = 0; c < COLS; c++) {
          const n = nodes[r][c]
          if (c === 0) ctx.moveTo(n.sx, n.sy)
          else {
            const prev = nodes[r][c - 1]
            ctx.quadraticCurveTo(
              prev.sx,
              prev.sy,
              (prev.sx + n.sx) * 0.5,
              (prev.sy + n.sy) * 0.5
            )
          }
        }
        const last = nodes[r][COLS - 1]
        ctx.lineTo(last.sx, last.sy)

        if (r === Math.floor(ROWS / 2)) {
          ctx.strokeStyle = 'rgba(214, 189, 145, 0.88)'
          ctx.lineWidth = 1.65
        } else if (r % 2 === 0) {
          ctx.strokeStyle = 'rgba(36, 87, 230, 0.65)'
          ctx.lineWidth = 1.15
        } else {
          ctx.strokeStyle = 'rgba(242, 238, 230, 0.34)'
          ctx.lineWidth = 0.9
        }
        ctx.stroke()
      }
    }

    const loop = (time) => {
      if (!isVisible || document.hidden || motionQuery.matches) {
        rafId = 0
        return
      }
      draw(time)
      rafId = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (motionQuery.matches) draw(0)
      else if (isVisible && !document.hidden) rafId = window.requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
      if (!pointer.active) {
        pointer.px = nx
        pointer.py = ny
      }
      pointer.x = nx
      pointer.y = ny
      pointer.active = true
    }

    const onLeave = () => {
      pointer.active = false
    }

    resetFnRef.current = () => {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          nodes[r][c].ox = 0
          nodes[r][c].oy = 0
          nodes[r][c].vx = 0
          nodes[r][c].vy = 0
        }
      }
    }

    const handleVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      } else if (!document.hidden && isVisible && !motionQuery.matches && !rafId) {
        rafId = window.requestAnimationFrame(loop)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        } else if (isVisible && !document.hidden && !motionQuery.matches && !rafId) {
          rafId = window.requestAnimationFrame(loop)
        }
      },
      { threshold: 0.05 }
    )

    resize()
    start()
    observer.observe(canvas)
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    canvas.addEventListener('pointermove', onMove, { passive: true })
    canvas.addEventListener('pointerdown', onMove, { passive: true })
    canvas.addEventListener('pointerleave', onLeave)
    motionQuery.addEventListener('change', start)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      motionQuery.removeEventListener('change', start)
    }
  }, [])

  return (
    <div className="lab-stage lab-silk">
      <canvas ref={canvasRef} className="lab-full-canvas" />
      <div className="lab-controls-bar">
        <span className="lab-status-text">SWEEP TO DEFORM SILK DRAPERY</span>
        <button
          type="button"
          className="lab-control-btn"
          onClick={() => resetFnRef.current?.()}
        >
          Calm Silk
        </button>
      </div>
    </div>
  )
}

export function PourScrollLab() {
  const scrollerRef = useRef(null)
  const canvasRef = useRef(null)
  const targetFillRef = useRef(0.32)
  const redrawRef = useRef(null)
  const [fillPct, setFillPct] = useState(32)
  const { playSound } = useSound()

  useEffect(() => {
    const scroller = scrollerRef.current
    if (scroller) {
      scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) * 0.32
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let isVisible = true
    let currentFill = targetFillRef.current

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : 820
      height = rect ? rect.height : 340
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height)
      const reduced = motionQuery.matches
      currentFill += (targetFillRef.current - currentFill) * (reduced ? 1 : 0.08)

      const fillY = height - currentFill * height

      if (currentFill > 0.005) {
        const grad = ctx.createLinearGradient(0, fillY, 0, height)
        grad.addColorStop(0, 'rgba(36, 87, 230, 0.78)')
        grad.addColorStop(1, 'rgba(10, 22, 56, 0.96)')

        ctx.beginPath()
        ctx.moveTo(0, height)
        for (let x = 0; x <= width; x += 14) {
          const wave = reduced
            ? 0
            : Math.sin(x * 0.018 + time * 0.0032) * 5.5 +
              Math.cos(x * 0.032 - time * 0.0022) * 3
          ctx.lineTo(x, fillY + wave)
        }
        ctx.lineTo(width, height)
        ctx.closePath()
        ctx.fillStyle = grad
        ctx.fill()

        ctx.beginPath()
        for (let x = 0; x <= width; x += 14) {
          const wave = reduced
            ? 0
            : Math.sin(x * 0.018 + time * 0.0032) * 5.5 +
              Math.cos(x * 0.032 - time * 0.0022) * 3
          if (x === 0) ctx.moveTo(x, fillY + wave)
          else ctx.lineTo(x, fillY + wave)
        }
        ctx.strokeStyle = 'rgba(214, 189, 145, 0.88)'
        ctx.lineWidth = 1.6
        ctx.stroke()
      }
    }

    const loop = (time) => {
      if (!isVisible || document.hidden || motionQuery.matches) {
        rafId = 0
        return
      }
      draw(time)
      rafId = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (motionQuery.matches) draw(0)
      else if (isVisible && !document.hidden) rafId = window.requestAnimationFrame(loop)
    }

    const handleVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      } else if (!document.hidden && isVisible && !motionQuery.matches && !rafId) {
        rafId = window.requestAnimationFrame(loop)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        } else if (isVisible && !document.hidden && !motionQuery.matches && !rafId) {
          rafId = window.requestAnimationFrame(loop)
        }
      },
      { threshold: 0.05 }
    )

    redrawRef.current = () => {
      if (motionQuery.matches) draw(0)
    }

    resize()
    start()
    observer.observe(canvas)
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    motionQuery.addEventListener('change', start)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      motionQuery.removeEventListener('change', start)
    }
  }, [])

  const syncScrollProgress = (e) => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    if (max <= 0) return
    const ratio = Math.max(0, Math.min(1, el.scrollTop / max))
    targetFillRef.current = ratio
    setFillPct(Math.round(ratio * 100))
    redrawRef.current?.()
  }

  const jumpToFill = (ratio) => {
    const el = scrollerRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!el || reduced) {
      targetFillRef.current = ratio
      setFillPct(Math.round(ratio * 100))
      redrawRef.current?.()
    }
    if (el) {
      el.scrollTo({
        top: (el.scrollHeight - el.clientHeight) * ratio,
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
  }

  return (
    <div className="lab-stage lab-pour">
      <canvas ref={canvasRef} className="lab-full-canvas" aria-hidden="true" />

      <div
        ref={scrollerRef}
        className="lab-pour__scroller"
        onScroll={syncScrollProgress}
        aria-label="Scrollable liquid fill chamber"
      >
        <div className="lab-pour__spacer">
          {[
            { pct: 25, label: '25% // VISCOSITY' },
            { pct: 50, label: '50% // SUSPENSION' },
            { pct: 75, label: '75% // SATURATION' },
            { pct: 95, label: '100% // IMMERSION' },
          ].map((mark) => (
            <div
              key={mark.pct}
              className={`pour-mark ${fillPct >= mark.pct ? 'is-submerged' : ''}`}
            >
              <span>{mark.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lab-controls-bar">
        <span className="lab-status-text">SCROLL CHAMBER · FILL {fillPct}%</span>
        <div className="lab-control-group">
          <button
            type="button"
            className="lab-control-btn"
            data-sound-click="custom"
            onClick={() => {
              playSound('transition', { fromGesture: true })
              jumpToFill(0)
            }}
          >
            Drain
          </button>
          <button
            type="button"
            className="lab-control-btn"
            data-sound-click="custom"
            onClick={() => {
              playSound('transition', { fromGesture: true })
              jumpToFill(1)
            }}
          >
            Pour Full
          </button>
        </div>
      </div>
    </div>
  )
}

export function PondRippleLab() {
  const canvasRef = useRef(null)
  const calmRef = useRef(null)
  const { playSound } = useSound()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sheenSprite = createWaterSheenSprite(160)
    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let isVisible = true
    let ripples = []
    let lastSpawnX = -100
    let lastSpawnY = -100

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : 820
      height = rect ? rect.height : 340
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      // Cached subtle cobalt water sheen
      ctx.drawImage(sheenSprite, 0, 0, width, height)

      const reduced = motionQuery.matches
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        if (!reduced) {
          r.radius += r.speed
          r.alpha *= 0.968
        }

        if (r.alpha < 0.015 || r.radius > r.maxRadius) {
          ripples.splice(i, 1)
          continue
        }

        ctx.beginPath()
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(242, 238, 230, ${(r.alpha * 0.7).toFixed(3)})`
        ctx.lineWidth = 1.25
        ctx.stroke()

        if (r.radius > 14) {
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius - 12, 0, Math.PI * 2)
          ctx.strokeStyle = r.gold
            ? `rgba(214, 189, 145, ${(r.alpha * 0.55).toFixed(3)})`
            : `rgba(36, 87, 230, ${(r.alpha * 0.75).toFixed(3)})`
          ctx.lineWidth = 0.95
          ctx.stroke()
        }
      }

      if (ripples.length === 0 || !isVisible || document.hidden || reduced) {
        rafId = 0
        return
      }
      rafId = window.requestAnimationFrame(draw)
    }

    const ensureLoop = () => {
      if (!rafId && isVisible && !document.hidden && !motionQuery.matches) {
        rafId = window.requestAnimationFrame(draw)
      } else if (motionQuery.matches) {
        draw()
      }
    }

    const spawn = (x, y, strong = false) => {
      if (ripples.length > 22) ripples.shift()
      ripples.push({
        x,
        y,
        radius: strong ? 8 : 5,
        maxRadius: strong ? 220 : 140,
        speed: strong ? 2.1 : 1.5,
        alpha: strong ? 0.95 : 0.65,
        gold: strong,
      })
      ensureLoop()
    }

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      if (Math.hypot(x - lastSpawnX, y - lastSpawnY) > 26) {
        lastSpawnX = x
        lastSpawnY = y
        spawn(x, y, false)
      }
    }

    const onPointerDown = (e) => {
      const rect = canvas.getBoundingClientRect()
      spawn(e.clientX - rect.left, e.clientY - rect.top, true)
      playSound('nav', { fromGesture: true })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        } else if (isVisible && ripples.length > 0) {
          ensureLoop()
        }
      },
      { threshold: 0.05 }
    )

    calmRef.current = () => {
      ripples = []
      draw()
    }

    resize()
    spawn(width * 0.5, height * 0.48, true)
    observer.observe(canvas)

    window.addEventListener('resize', resize, { passive: true })
    canvas.addEventListener('pointermove', onPointerMove, { passive: true })
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true })

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
    }
  }, [playSound])

  return (
    <div className="lab-stage lab-pond">
      <canvas ref={canvasRef} className="lab-full-canvas" />
      <div className="lab-controls-bar">
        <span className="lab-status-text">MOVE OR TAP SURFACE FOR RIPPLES</span>
        <button
          type="button"
          className="lab-control-btn"
          onClick={() => calmRef.current?.()}
        >
          Calm Water
        </button>
      </div>
    </div>
  )
}

export function SunsetScrollLab() {
  const scrollerRef = useRef(null)
  const [progress, setProgress] = useState(0.45)
  const { playSound } = useSound()

  useEffect(() => {
    const el = scrollerRef.current
    if (el) {
      el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.45
    }
  }, [])

  const handleScroll = (e) => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    if (max <= 0) return
    setProgress(Math.max(0, Math.min(1, el.scrollTop / max)))
  }

  const jumpTo = (target) => {
    const el = scrollerRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!el || reduced) {
      setProgress(target)
    }
    if (el) {
      el.scrollTo({
        top: (el.scrollHeight - el.clientHeight) * target,
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
  }

  const phaseLabel =
    progress < 0.34 ? 'DAYLIGHT' : progress < 0.72 ? 'GOLDEN SUNSET' : 'MIDNIGHT'
  const sunTop = 18 + progress * 70
  const starOpacity = Math.max(0, (progress - 0.58) / 0.42)
  const dayOpacity = Math.max(0, 1 - progress * 1.8)
  const duskOpacity = Math.max(0, 1 - Math.abs(progress - 0.5) * 2.4)

  return (
    <div className="lab-stage lab-sunset-stage">
      <div className="sunset-sky">
        <div className="sunset-layer sunset-layer--day" style={{ opacity: dayOpacity }} />
        <div className="sunset-layer sunset-layer--dusk" style={{ opacity: duskOpacity }} />
        <div className="sunset-stars" style={{ opacity: starOpacity }} aria-hidden="true" />
        <div
          className="sunset-orb"
          style={{
            top: `${sunTop}%`,
            opacity: Math.max(0.15, 1 - Math.max(0, progress - 0.75) * 3.5),
          }}
        />
      </div>

      <div className="sunset-sea">
        <div
          className="sunset-sea__glint"
          style={{ opacity: Math.max(0.12, duskOpacity * 0.9 + dayOpacity * 0.4) }}
        />
      </div>

      <div
        ref={scrollerRef}
        className="sunset-scroller"
        onScroll={handleScroll}
        aria-label="Scroll to transition daylight to sunset and night"
      >
        <div className="sunset-scroller__track">
          <span>I. HIGH NOON</span>
          <span>II. SOLAR DESCENT</span>
          <span>III. COBALT DUSK</span>
          <span>IV. MIDNIGHT</span>
        </div>
      </div>

      <div className="lab-controls-bar">
        <span className="lab-status-text">
          SCROLL ATMOSPHERE · {phaseLabel}
        </span>
        <button
          type="button"
          className="lab-control-btn"
          data-sound-click="custom"
          onClick={() => {
            playSound('transition', { fromGesture: true })
            jumpTo(progress > 0.8 ? 0 : 1)
          }}
        >
          {progress > 0.8 ? 'Replay Daylight' : 'Cycle to Night'}
        </button>
      </div>
    </div>
  )
}
