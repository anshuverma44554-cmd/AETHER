import { useEffect, useRef } from 'react'

/**
 * Distinctive, zero-rerender visual previews for all 10 experiences.
 * Driven by CSS variables (--px, --py, --dx, --dy) updated from parent card rAF
 * so pointer interactions run at 60 FPS without React state updates.
 */
export default function ExperiencePreview({ id }) {
  const silkGroupRef = useRef(null)

  useEffect(() => {
    if (id !== 'silk-page') return
    const group = silkGroupRef.current
    if (!group) return
    const card = group.closest('.exp-tile')
    if (!card) return

    const paths = Array.from(group.querySelectorAll('path[data-row]'))
    const updateSilk = (px, py) => {
      for (let i = 0; i < paths.length; i++) {
        const path = paths[i]
        const row = Number(path.dataset.row)
        const y = 26 + row * 21
        const bend = (py - 50) * 0.42 + (row - 3) * 3.2
        path.setAttribute(
          'd',
          `M 14 ${y} Q ${90 + px * 0.44} ${y - 20 + bend}, 170 ${y + bend * 0.5} T 306 ${y}`
        )
      }
    }

    const onMove = (e) => {
      const rect = card.getBoundingClientRect()
      const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
      const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
      updateSilk(px, py)
    }

    const onLeave = () => updateSilk(50, 50)

    card.addEventListener('pointermove', onMove, { passive: true })
    card.addEventListener('pointerleave', onLeave)
    return () => {
      card.removeEventListener('pointermove', onMove)
      card.removeEventListener('pointerleave', onLeave)
    }
  }, [id])

  switch (id) {
    case 'glass-shatter':
      return (
        <div className="exp-preview exp-preview--shatter">
          <svg viewBox="0 0 320 180" className="exp-svg" aria-hidden="true">
            <rect width="320" height="180" fill="#080A0D" />
            <g className="shard shard-a">
              <polygon points="18,16 146,16 118,86 18,98" fill="#0D1016" stroke="#F2EEE6" strokeOpacity="0.28" />
            </g>
            <g className="shard shard-b">
              <polygon points="154,14 298,20 232,90 126,84" fill="#2457E6" fillOpacity="0.45" stroke="#F2EEE6" strokeOpacity="0.52" />
            </g>
            <g className="shard shard-c">
              <polygon points="20,106 122,94 156,164 20,164" fill="#0D1016" stroke="#D6BD91" strokeOpacity="0.68" />
            </g>
            <g className="shard shard-d">
              <polygon points="130,92 234,96 302,164 166,164" fill="#080A0D" stroke="#F2EEE6" strokeOpacity="0.32" />
            </g>
            <polygon points="122,88 158,74 176,104 134,110" fill="#D6BD91" />
            {/* Detailed fracture overlay revealed on hover */}
            <g className="exp-detail shatter-detail">
              <line x1="150" y1="88" x2="290" y2="24" stroke="#C7F36B" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="146" y1="88" x2="36" y2="26" stroke="#D6BD91" strokeWidth="0.9" strokeOpacity="0.7" />
              <line x1="148" y1="92" x2="248" y2="156" stroke="#2457E6" strokeWidth="1.1" />
              <circle cx="150" cy="88" r="24" fill="none" stroke="#F2EEE6" strokeOpacity="0.28" strokeDasharray="2 4" />
            </g>
          </svg>
        </div>
      )

    case 'silk-page':
      return (
        <div className="exp-preview exp-preview--silk">
          <svg viewBox="0 0 320 180" className="exp-svg" aria-hidden="true">
            <rect width="320" height="180" fill="#080A0D" />
            <g ref={silkGroupRef}>
              {[0, 1, 2, 3, 4, 5, 6].map((row) => {
                const y = 26 + row * 21
                return (
                  <path
                    key={row}
                    data-row={row}
                    d={`M 14 ${y} Q 112 ${y - 18 + (row - 3) * 3}, 170 ${y + (row - 3) * 1.5} T 306 ${y}`}
                    fill="none"
                    stroke={row === 3 ? '#D6BD91' : row % 2 === 0 ? '#2457E6' : '#F2EEE6'}
                    strokeOpacity={row === 3 ? 0.92 : 0.42}
                    strokeWidth={row === 3 ? 1.6 : 1.05}
                  />
                )
              })}
            </g>
            <g className="exp-detail">
              <line x1="170" y1="16" x2="170" y2="164" stroke="#D6BD91" strokeOpacity="0.35" strokeDasharray="2 4" />
              <circle cx="170" cy="89" r="3.5" fill="#C7F36B" />
            </g>
          </svg>
        </div>
      )

    case 'flashlight-mode':
      return (
        <div className="exp-preview exp-preview--flashlight">
          <div className="exp-detail flashlight-blueprint" aria-hidden="true" />
          <div className="flashlight-hidden-layer">
            <span>OPTIC // 03</span>
            <strong>DARKNESS REVEALS FORM</strong>
            <span>2457E6 — D6BD91</span>
          </div>
          <div className="flashlight-mask" />
        </div>
      )

    case 'pour-scroll':
      return (
        <div className="exp-preview exp-preview--pour-scroll">
          <div className="pour-vessel">
            <div className="pour-fluid">
              <div className="pour-wave" />
            </div>
            <div className="pour-ticks" aria-hidden="true">
              <span>100%</span>
              <span>50%</span>
              <span>0%</span>
            </div>
            <span className="exp-detail pour-label">FLUID FILL</span>
          </div>
        </div>
      )

    case 'pond-ripple':
      return (
        <div className="exp-preview exp-preview--ripple">
          <div className="exp-detail ripple-grid" aria-hidden="true" />
          <span className="ripple-ring r1" />
          <span className="ripple-ring r2" />
          <span className="ripple-ring r3" />
          <span className="ripple-core" />
        </div>
      )

    case 'photo-trail':
      return (
        <div className="exp-preview exp-preview--trail">
          <div className="trail-plate plate-1">
            <span>01 // RAW</span>
          </div>
          <div className="trail-plate plate-2">
            <span>02 // FRAME</span>
          </div>
          <div className="trail-plate plate-3">
            <span>03 // ARCHIVE</span>
          </div>
        </div>
      )

    case 'sunset-scroll':
      return (
        <div className="exp-preview exp-preview--sunset">
          <div className="sunset-band band-1" />
          <div className="sunset-band band-2" />
          <div className="sunset-band band-3" />
          <div className="sunset-sun" />
          <div className="exp-detail sunset-reflection" aria-hidden="true" />
          <div className="sunset-horizon">
            <span className="exp-detail sunset-coords">HORIZON // 18°–82°</span>
          </div>
        </div>
      )

    case 'follow-text':
      return (
        <div className="exp-preview exp-preview--follow">
          <span className="exp-detail follow-axis" aria-hidden="true" />
          <span className="follow-ghost g2">AETHER</span>
          <span className="follow-ghost g1">AETHER</span>
          <span className="follow-lead">AETHER</span>
        </div>
      )

    case 'book-flip':
      return (
        <div className="exp-preview exp-preview--book">
          <div className="folio-spread">
            <div className="folio-page folio-left">
              <span>FOLIO I</span>
            </div>
            <div className="folio-page folio-leaf-inner exp-detail" />
            <div className="folio-page folio-leaf" />
            <div className="folio-page folio-right">
              <span>09</span>
            </div>
          </div>
        </div>
      )

    case 'liquid-glass':
    default:
      return (
        <div className="exp-preview exp-preview--glass">
          <div className="glass-backdrop-type">OPTICAL // 10</div>
          <div className="glass-lens">
            <span className="glass-lens__refract">OPTICAL // 10</span>
            <span className="exp-detail glass-lens__index">IOR 1.48</span>
          </div>
        </div>
      )
  }
}
