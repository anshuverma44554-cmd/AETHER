import { useEffect, useRef } from 'react'

function createRadialSprite(size, stops) {
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const octx = off.getContext('2d')
  if (!octx) return off
  const half = size * 0.5
  const grad = octx.createRadialGradient(half, half, 1, half, half, half)
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1])
  }
  octx.fillStyle = grad
  octx.fillRect(0, 0, size, size)
  return off
}

/**
 * Interactive 3D glass-and-metal digital sculpture rendered on HTML5 Canvas.
 * Pre-caches radial glow & shadow sprites and pre-allocates geometry arrays
 * for zero per-frame heap allocations, pausing when offscreen or hidden.
 */
export default function HeroSculpture({ heroRef, onTiltChange }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    const lowCores =
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4
    const lowMemory =
      typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4
    const isLowPower = coarsePointer || lowCores || lowMemory

    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let isVisible = true

    const REST_TILT_X = 0.34
    const REST_TILT_Y = 0.48
    const targetTilt = { x: REST_TILT_X, y: REST_TILT_Y }
    const currentTilt = { x: REST_TILT_X, y: REST_TILT_Y }
    const targetOffset = { x: 0, y: 0 }
    const currentOffset = { x: 0, y: 0 }
    let lastReportedX = 0
    let lastReportedY = 0

    // Cached offscreen radial sprites (eliminates per-frame createRadialGradient GC)
    const glowSprite = createRadialSprite(160, [
      [0, 'rgba(36, 87, 230, 0.28)'],
      [0.45, 'rgba(36, 87, 230, 0.11)'],
      [0.78, 'rgba(36, 87, 230, 0.03)'],
      [1, 'rgba(8, 10, 13, 0)'],
    ])
    const shadowSprite = createRadialSprite(128, [
      [0, 'rgba(2, 3, 5, 0.72)'],
      [0.55, 'rgba(2, 3, 5, 0.26)'],
      [1, 'rgba(2, 3, 5, 0)'],
    ])

    const RINGS = isLowPower ? 24 : 36
    const SEGS = isLowPower ? 12 : 16
    const totalFaces = RINGS * SEGS
    const ORBIT_SEGS = isLowPower ? 36 : 56

    const baseVertices = new Array(totalFaces)
    const transVertices = new Array(totalFaces)
    const faces = new Array(totalFaces)
    const orbitBase = new Array(ORBIT_SEGS)
    const orbitTrans = new Array(ORBIT_SEGS)

    for (let i = 0; i < RINGS; i++) {
      const u = (i / RINGS) * Math.PI * 2
      for (let j = 0; j < SEGS; j++) {
        const idx = i * SEGS + j
        const v = (j / SEGS) * Math.PI * 2
        const rMajor = 1.02 + 0.16 * Math.cos(u * 3)
        const rMinor = 0.4 + 0.09 * Math.sin(u * 2 + v * 2)
        const twist = v + u * 1.5
        baseVertices[idx] = {
          x: (rMajor + rMinor * Math.cos(twist)) * Math.cos(u),
          y: (rMajor + rMinor * Math.cos(twist)) * Math.sin(u),
          z: rMinor * Math.sin(twist) + 0.22 * Math.sin(u * 3),
        }
        transVertices[idx] = { x: 0, y: 0, z: 0, sx: 0, sy: 0 }
        faces[idx] = {
          a: null,
          b: null,
          c: null,
          d: null,
          depth: 0,
          isGlass: (i + Math.floor(j / 2)) % 3 !== 0,
          isGoldTrim: j % 4 === 0,
        }
      }
    }

    for (let i = 0; i < ORBIT_SEGS; i++) {
      const a = (i / ORBIT_SEGS) * Math.PI * 2
      const r = 1.48
      orbitBase[i] = {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.42,
        z: Math.sin(a) * r * 0.9,
      }
      orbitTrans[i] = { sx: 0, sy: 0, z: 0 }
    }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : 580
      height = rect ? rect.height : 440
      const maxDpr = isLowPower ? 1.5 : 2
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const L1x = 0.52
    const L1y = -0.62
    const L1z = -0.58
    const L2x = -0.68
    const L2y = 0.54
    const L2z = -0.49
    const hx = L1x
    const hy = L1y
    const hz = L1z - 1
    const hLen = Math.hypot(hx, hy, hz) || 1

    const renderFrame = (time) => {
      ctx.clearRect(0, 0, width, height)

      const reduced = motionQuery.matches
      const autoSpin = reduced ? 0.45 : time * 0.00018
      const floatY = reduced ? 0 : Math.sin(time * 0.00085) * 7.5
      const floatScale = reduced ? 1 : 1 + Math.sin(time * 0.00085) * 0.012

      const ease = reduced ? 1 : 0.042
      currentTilt.x += (targetTilt.x - currentTilt.x) * ease
      currentTilt.y += (targetTilt.y - currentTilt.y) * ease
      currentOffset.x += (targetOffset.x - currentOffset.x) * ease
      currentOffset.y += (targetOffset.y - currentOffset.y) * ease

      const rx = currentTilt.x + Math.sin(autoSpin * 0.7) * 0.11
      const ry = currentTilt.y + autoSpin
      const baseScale = Math.min(width, height) * 0.365 * floatScale
      const cx = width * 0.5 + currentOffset.x
      const cy = height * 0.48 + floatY + currentOffset.y

      // 1. Blit cached Electric Cobalt ambient glow sprite
      const glowRadius = baseScale * 1.7
      ctx.drawImage(
        glowSprite,
        cx + 10 - glowRadius,
        cy - 8 - glowRadius,
        glowRadius * 2,
        glowRadius * 2
      )

      // 2. Blit cached soft floor shadow ellipse
      const shadowY = height * 0.87 + currentOffset.y * 0.25
      const shadowW = baseScale * 2.9 * (1 - (floatY / 7.5) * 0.06)
      const shadowH = shadowW * 0.22
      ctx.drawImage(
        shadowSprite,
        cx - shadowW * 0.5,
        shadowY - shadowH * 0.5,
        shadowW,
        shadowH
      )

      const cosY = Math.cos(ry)
      const sinY = Math.sin(ry)
      const cosX = Math.cos(rx)
      const sinX = Math.sin(rx)
      const fov = 4.1

      for (let idx = 0; idx < totalFaces; idx++) {
        const p = baseVertices[idx]
        const x1 = p.x * cosY - p.z * sinY
        const z1 = p.x * sinY + p.z * cosY
        const y2 = p.y * cosX - z1 * sinX
        const z2 = p.y * sinX + z1 * cosX
        const persp = fov / (fov + z2 + 1.5)

        const tv = transVertices[idx]
        tv.x = x1
        tv.y = y2
        tv.z = z2
        tv.sx = cx + x1 * baseScale * persp
        tv.sy = cy + y2 * baseScale * persp
      }

      const orbSpin = ry * 0.65
      const oCosY = Math.cos(orbSpin)
      const oSinY = Math.sin(orbSpin)
      for (let i = 0; i < ORBIT_SEGS; i++) {
        const p = orbitBase[i]
        const x1 = p.x * oCosY - p.z * oSinY
        const z1 = p.x * oSinY + p.z * oCosY
        const y2 = p.y * cosX - z1 * sinX
        const z2 = p.y * sinX + z1 * cosX
        const persp = fov / (fov + z2 + 1.5)

        const ov = orbitTrans[i]
        ov.z = z2
        ov.sx = cx + x1 * baseScale * persp
        ov.sy = cy + y2 * baseScale * persp
      }

      for (let i = 0; i < ORBIT_SEGS; i++) {
        const a = orbitTrans[i]
        const b = orbitTrans[(i + 1) % ORBIT_SEGS]
        if ((a.z + b.z) * 0.5 > 0) {
          ctx.beginPath()
          ctx.moveTo(a.sx, a.sy)
          ctx.lineTo(b.sx, b.sy)
          ctx.strokeStyle = 'rgba(214, 189, 145, 0.2)'
          ctx.lineWidth = 1.1
          ctx.stroke()
        }
      }

      for (let i = 0; i < RINGS; i++) {
        const nextI = (i + 1) % RINGS
        for (let j = 0; j < SEGS; j++) {
          const nextJ = (j + 1) % SEGS
          const idx = i * SEGS + j
          const a = transVertices[idx]
          const b = transVertices[nextI * SEGS + j]
          const c = transVertices[nextI * SEGS + nextJ]
          const d = transVertices[i * SEGS + nextJ]

          const f = faces[idx]
          f.a = a
          f.b = b
          f.c = c
          f.d = d
          f.depth = (a.z + b.z + c.z + d.z) * 0.25
        }
      }

      faces.sort((u, v) => v.depth - u.depth)

      for (let k = 0; k < totalFaces; k++) {
        const f = faces[k]
        const { a, b, c, d, isGlass, isGoldTrim } = f

        const ux = b.x - a.x
        const uy = b.y - a.y
        const uz = b.z - a.z
        const vx = d.x - a.x
        const vy = d.y - a.y
        const vz = d.z - a.z

        let nx = uy * vz - uz * vy
        let ny = uz * vx - ux * vz
        let nz = ux * vy - uy * vx
        const nLen = Math.hypot(nx, ny, nz) || 1
        nx /= nLen
        ny /= nLen
        nz /= nLen

        const facing = Math.max(0, -nz)
        if (!isGlass && facing <= 0.02 && Math.pow(1 - facing, 2.2) < 0.8) {
          continue
        }

        const fresnel = Math.pow(1 - facing, 2.2)
        const diff1 = Math.max(0, nx * L1x + ny * L1y + nz * L1z)
        const diff2 = Math.max(0, nx * L2x + ny * L2y + nz * L2z)
        const spec = Math.pow(
          Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen),
          18
        )

        ctx.beginPath()
        ctx.moveTo(a.sx, a.sy)
        ctx.lineTo(b.sx, b.sy)
        ctx.lineTo(c.sx, c.sy)
        ctx.lineTo(d.sx, d.sy)
        ctx.closePath()

        if (isGlass) {
          const baseAlpha = 0.05 + fresnel * 0.24 + spec * 0.28
          const r = Math.min(255, Math.round(18 + diff1 * 38 + spec * 185 + diff2 * 40))
          const g = Math.min(255, Math.round(44 + diff1 * 76 + spec * 180 + diff2 * 35))
          const bl = Math.min(255, Math.round(115 + diff1 * 125 + spec * 130))
          ctx.fillStyle = `rgba(${r},${g},${bl},${Math.min(0.62, baseAlpha).toFixed(3)})`
          ctx.fill()

          const edgeAlpha = 0.08 + fresnel * 0.34 + spec * 0.4
          ctx.strokeStyle =
            spec > 0.28
              ? `rgba(242,238,230,${Math.min(0.75, edgeAlpha).toFixed(2)})`
              : `rgba(36,87,230,${Math.min(0.58, edgeAlpha + 0.1).toFixed(2)})`
          ctx.lineWidth = spec > 0.3 ? 1.1 : 0.75
          ctx.stroke()
        } else {
          const metalR = Math.min(255, Math.round(10 + diff1 * 28 + diff2 * 48 + spec * 195))
          const metalG = Math.min(255, Math.round(13 + diff1 * 48 + diff2 * 40 + spec * 185))
          const metalB = Math.min(255, Math.round(22 + diff1 * 128 + diff2 * 22 + spec * 175))
          ctx.fillStyle = `rgba(${metalR},${metalG},${metalB},0.88)`
          ctx.fill()

          ctx.strokeStyle = isGoldTrim
            ? `rgba(214,189,145,${(0.18 + spec * 0.6 + fresnel * 0.22).toFixed(2)})`
            : `rgba(242,238,230,${(0.08 + spec * 0.45).toFixed(2)})`
          ctx.lineWidth = isGoldTrim ? 1.0 : 0.65
          ctx.stroke()
        }
      }

      for (let i = 0; i < ORBIT_SEGS; i++) {
        const a = orbitTrans[i]
        const b = orbitTrans[(i + 1) % ORBIT_SEGS]
        if ((a.z + b.z) * 0.5 <= 0) {
          ctx.beginPath()
          ctx.moveTo(a.sx, a.sy)
          ctx.lineTo(b.sx, b.sy)
          ctx.strokeStyle =
            i % 8 === 0
              ? 'rgba(242, 238, 230, 0.78)'
              : 'rgba(214, 189, 145, 0.62)'
          ctx.lineWidth = i % 8 === 0 ? 1.6 : 1.25
          ctx.stroke()
        }
      }
    }

    const loop = (time) => {
      if (!isVisible || document.hidden || motionQuery.matches) {
        rafId = 0
        return
      }
      renderFrame(time)
      rafId = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (motionQuery.matches) {
        renderFrame(0)
      } else if (isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(loop)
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

    const handlePointerMove = (e) => {
      if (coarsePointer || e.pointerType === 'touch' || motionQuery.matches) return
      const container = heroRef?.current || canvas
      const rect = container.getBoundingClientRect()
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5))
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5))

      targetTilt.y = REST_TILT_Y + nx * 0.92
      targetTilt.x = REST_TILT_X + ny * 0.72
      targetOffset.x = nx * 18
      targetOffset.y = ny * 12

      const degX = Math.round(nx * 32)
      const degY = Math.round(ny * 32)
      if (onTiltChange && (degX !== lastReportedX || degY !== lastReportedY)) {
        lastReportedX = degX
        lastReportedY = degY
        onTiltChange({ x: degX, y: degY })
      }
    }

    const handlePointerLeave = () => {
      targetTilt.x = REST_TILT_X
      targetTilt.y = REST_TILT_Y
      targetOffset.x = 0
      targetOffset.y = 0
      if (onTiltChange && (lastReportedX !== 0 || lastReportedY !== 0)) {
        lastReportedX = 0
        lastReportedY = 0
        onTiltChange({ x: 0, y: 0 })
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        } else if (isVisible && !motionQuery.matches && !document.hidden && !rafId) {
          rafId = window.requestAnimationFrame(loop)
        }
      },
      { threshold: 0.05 }
    )

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize()
            if (motionQuery.matches) renderFrame(0)
          })
        : null
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement)
    }

    resize()
    start()
    observer.observe(canvas)

    const trackingTarget = heroRef?.current || canvas
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    trackingTarget.addEventListener('pointermove', handlePointerMove, { passive: true })
    trackingTarget.addEventListener('pointerleave', handlePointerLeave)
    motionQuery.addEventListener('change', start)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      trackingTarget.removeEventListener('pointermove', handlePointerMove)
      trackingTarget.removeEventListener('pointerleave', handlePointerLeave)
      motionQuery.removeEventListener('change', start)
    }
  }, [heroRef, onTiltChange])

  return (
    <canvas
      ref={canvasRef}
      className="hero-sculpture-canvas"
      aria-label="Interactive 3D glass and metal digital art installation"
    />
  )
}
