export const OPTICS_FLUID_LAB_ENTRIES = [
  {
    id: 'glass-shatter',
    number: '05',
    name: 'Glass Shatter',
    group: 'optics',
    summary:
      'Click-triggered Voronoi shard fragmentation dispersing away from impact to unveil the chamber beneath.',
    explanation:
      'Covers the interactive stage with 9 clipped polygonal glass shards. Clicking computes normalized radial vectors from the exact click impact coordinates to each shard center, dispersing shards outward with staggered rotation and fade to reveal an animated Silk Resonance preview and replay control.',
    technologies: ['React State', 'CSS clip-path', 'CSS Transitions', 'Inline SVG'],
    prompt: `Build an interactive Glass Shatter experience in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Create a crystalline glass plate covering a hidden visual chamber. When clicked, fracture the glass into polygonal shards radiating away from the exact point of impact, revealing the interactive scene underneath with a replay option.

2. VISUAL DESIGN REQUIREMENTS
- Glass shards: Translucent gradient fill combining Warm Ivory edge glints (rgba(242,238,230,0.12)), Electric Cobalt refraction (rgba(36,87,230,0.22)), and Midnight Black depth with crisp 1px borders.
- Impact feedback: Subtle expanding Champagne Gold (#D6BD91) circular shockwave ring at the click coordinate.
- Revealed chamber underneath: Electric Cobalt radial halo, flowing SVG silk wave lines, editorial serif title, and a primary action button to enter the next experience.

3. EXACT INTERACTION BEHAVIOUR
- Resting state: 9 polygonal shards form a seamless intact glass surface displaying a "CLICK ANYWHERE TO SHATTER" prompt.
- On click (or Enter/Space key): Compute normalized (x%, y%) impact coordinates, calculate each shard's outward displacement vector (shard.center - impact), and apply .is-shattered.
- Once shattered, disable pointer-events on the glass layer so controls underneath are clickable.
- Provide a Replay Glass button to smoothly reassemble all shards back into intact tension.

4. ANIMATION TIMING & EASING
- Shard dispersion: transform 1050ms cubic-bezier(0.16, 1, 0.3, 1), opacity 900ms cubic-bezier(0.16, 1, 0.3, 1) with staggered --sdelay offsets (0ms–100ms).
- Impact ring expansion: 700ms cubic-bezier(0.16, 1, 0.3, 1) from 24px to 160px fading to opacity: 0.

5. IMPLEMENTATION GUIDANCE
- Define 9 non-overlapping polygonal shard regions via CSS clip-path: polygon(...) with stored center points (cx, cy).
- On click, compute vx = shard.cx - impact.x, vy = shard.cy - impact.y, normalize by dist, multiply by push distance, and write --tx, --ty, --rot, and --sdelay inline CSS variables on each shard.
- Toggle pointer-events: none on .shatter-glass-layer when shattered so the revealed CTA underneath receives clicks.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Use percentage-based clip-path polygons so shards scale seamlessly from 320px mobile screens to 960px desktop chambers.
- Support both mouse click and mobile tap on the glass layer.

7. PERFORMANCE OPTIMIZATION
- Animate strictly with GPU-composited transform (translate3d + rotate) and opacity; avoid per-frame DOM particle creation.
- Keep the revealed SVG layer static/lightweight without continuous loops.

8. ACCESSIBILITY & REDUCED MOTION
- Provide role="button", tabIndex={0}, aria-label, and Enter/Space keyboard handlers on the glass trigger, plus a dedicated Replay Glass button.
- Under prefers-reduced-motion: reduce, skip shatter animation delays/motion and toggle cleanly between intact and revealed states.

9. INTEGRATION INSTRUCTIONS
- Export GlassShatterLab accepting an optional onAdvance callback to navigate to the revealed next experience.
- Mount inside a relative stage container with overflow: hidden.

10. TESTING REQUIREMENTS
- Click top-left, center, and bottom-right areas of the glass to verify shards disperse radially away from the exact impact point.
- Confirm the button underneath becomes clickable after shatter and Replay Glass restores the intact plate cleanly.`,
  },
  {
    id: 'silk-page',
    number: '06',
    name: 'Silk Page',
    group: 'fluid',
    summary:
      'Deformable 28 × 13 spring-mesh cloth simulation with slope-shaded satin folds reacting to cursor velocity.',
    explanation:
      'Simulates a grid of spring-damped cloth nodes on HTML5 Canvas. Pointer movement injects radial displacement and directional velocity into nearby vertices while shaded translucent ribbons between rows compute vertical slope sheen for realistic cobalt and champagne silk folds.',
    technologies: ['HTML5 Canvas', 'Spring Physics', 'requestAnimationFrame', 'IntersectionObserver'],
    prompt: `Build a flowing Silk Page fabric simulation in React using HTML5 Canvas.

1. ANIMATION OBJECTIVE
Simulate a luxurious, tactile silk drapery mesh that breathes gently at rest and deforms smoothly with cloth-like spring inertia and satin light folds whenever the user sweeps a cursor or finger across it.

2. VISUAL DESIGN REQUIREMENTS
- Canvas ground: Deep Midnight Black (#080A0D / #080B12).
- Shaded fabric folds: Translucent quad bands between adjacent rows shaded dynamically by vertical wave slope in Electric Cobalt (#2457E6) and Champagne Gold (#D6BD91).
- Silk weft strands: Smooth quadratic-curved horizontal threads in Warm Ivory (#F2EEE6, 0.34 alpha), Electric Cobalt (0.65 alpha), and a central Champagne Gold meridian strand (0.88 alpha).

3. EXACT INTERACTION BEHAVIOUR
- Idle state: Gentle traveling sinusoidal undulation across the mesh.
- On pointermove or pointerdown: Compute pointer coordinates and pointer velocity delta; inject distance-attenuated repulsion and directional momentum into nodes within a 140px radius.
- On pointerleave: Clear active pointer force so spring tension restores all nodes smoothly back to the calm undulation.
- Provide a Calm Silk button to immediately zero out node displacements and velocities.

4. ANIMATION TIMING & EASING
- Ambient wave speed: Math.sin(time * 0.0014 + c * 0.32 + r * 0.45) * 4px.
- Spring physics per frame: Hooke's restoration stiffness k = 0.045 with velocity damping factor 0.89 for fluid, non-jittery silk settling.

5. IMPLEMENTATION GUIDANCE
- Initialize a 28 x 13 matrix of node objects { bx, by, ox, oy, vx, vy, sx, sy } once inside useEffect.
- Compute rest positions from normalized bx/by scaled to current canvas width and height; integrate vx/vy and ox/oy each frame.
- Draw shaded quad strips first using slope = clamp((b.sy - a.sy) * 0.08, -1, 1), then stroke smooth quadratic curves connecting midpoints between consecutive column nodes.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Resize canvas dynamically with window resize and clamp devicePixelRatio <= 2.
- Set touch-action: none on the canvas so mobile touch sweeps deform the silk smoothly without scrolling the page.

7. PERFORMANCE OPTIMIZATION
- Pre-allocate the 28 x 13 node grid once outside the draw loop (zero per-frame array allocations).
- Pause requestAnimationFrame automatically via IntersectionObserver when outside the viewport and via document visibilitychange.

8. ACCESSIBILITY & REDUCED MOTION
- Under prefers-reduced-motion: reduce, render the initial resting silk mesh once without running the physics loop.
- Provide a keyboard-accessible Calm Silk control button.

9. INTEGRATION INSTRUCTIONS
- Export SilkPageLab as a self-contained component inside a sized stage container (height: 300px–420px).
- Attach pointermove, pointerdown, and pointerleave directly on the canvas element.

10. TESTING REQUIREMENTS
- Sweep rapidly across the mesh on desktop and touch emulation to verify smooth cloth wave propagation without tearing or jitter.
- Confirm Calm Silk resets the fabric and rAF pauses when offscreen or tab-hidden.`,
  },
  {
    id: 'flashlight-mode',
    number: '07',
    name: 'Flashlight Mode',
    group: 'optics',
    summary:
      'Dark chamber illuminated by a smooth circular optical beam uncovering hidden blueprints on desktop and touch.',
    explanation:
      'Layers concealed cobalt architectural grids, coordinate markers, and editorial typography beneath a full-stage radial-gradient darkness veil. Pointer coordinates are smoothed in requestAnimationFrame and applied via --bx / --by CSS variables with touch-action: none for mobile drag support.',
    technologies: ['React Refs', 'CSS Radial Mask', 'requestAnimationFrame', 'Touch Pointer Events'],
    prompt: `Implement an interactive Flashlight Mode optical reveal chamber in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Immerse the visitor in a dark architectural environment where a soft circular optical beam follows cursor and touch movement smoothly, illuminating hidden blueprints, technical coordinates, and editorial typography underneath.

2. VISUAL DESIGN REQUIREMENTS
- Darkness veil: Full-stage overlay using radial-gradient(circle 120px at var(--bx, 50%) var(--by, 48%), transparent 0%, rgba(8,10,13,0.8) 58%, rgba(8,10,13,0.98) 100%).
- Concealed layer: 28px Electric Cobalt (#2457E6) blueprint grid lines, corner calibration coordinates in IBM Plex Mono, and a central editorial headline combining Manrope and Cormorant Garamond Italic in Warm Ivory (#F2EEE6) and Champagne Gold (#D6BD91).

3. EXACT INTERACTION BEHAVIOUR
- Moving the mouse or dragging a finger across the stage updates target beam coordinates (x%, y%).
- An on-demand requestAnimationFrame loop smoothly interpolates --bx and --by toward the target without React re-renders.
- An Illuminate All / Restore Darkness toggle button smoothly fades the darkness veil opacity to 0 and back for inspection.

4. ANIMATION TIMING & EASING
- Beam interpolation lerp: 0.18 per rAF frame for fluid optical tracking without lag.
- Veil reveal toggle transition: opacity 420ms ease.

5. IMPLEMENTATION GUIDANCE
- Store target and current { x, y } inside useEffect and write --bx / --by directly on stageRef.current.style.
- Bind both pointermove and pointerdown with { passive: true } and apply touch-action: none on the stage so mobile touch-drag guides the beam seamlessly.
- Make the darkness veil pointer-events: none so underlying controls remain interactive when revealed.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Percentage-based --bx / --by coordinates adapt automatically to any container width and height.
- Support touch-drag on mobile/tablet via pointer events and touch-action: none.

7. PERFORMANCE OPTIMIZATION
- Self-terminate the requestAnimationFrame loop once current beam coordinates converge within 0.08% of target.
- Zero React state updates on pointermove.

8. ACCESSIBILITY & REDUCED MOTION
- Keep concealed text accessible to screen readers in the DOM (do not hide with display: none) and provide the Illuminate All button for users who cannot track with a pointer.
- Under prefers-reduced-motion: reduce, snap beam lerp factor to 1 immediately.

9. INTEGRATION INSTRUCTIONS
- Export FlashlightModeLab inside a relative container with overflow: hidden and bottom padding for the control bar.

10. TESTING REQUIREMENTS
- Verify beam follows pointer smoothly to all four corners to reveal the corner coordinates.
- Confirm touch-drag works on mobile viewport emulation without unintended page scroll, and Illuminate All reveals the full chamber.`,
  },
  {
    id: 'pour-scroll',
    number: '08',
    name: 'Pour Scroll',
    group: 'fluid',
    summary:
      'Scroll-driven fluid vessel filling smoothly with cobalt liquid and a living sinusoidal champagne meniscus.',
    explanation:
      'Syncs scroll position inside an isolated scrollable vessel to a canvas fluid renderer. As the user scrolls from 0% to 100%, the interpolated liquid level rises smoothly with dual-harmonic surface waves and illuminates submerged milestone badges along the chamber wall.',
    technologies: ['HTML5 Canvas', 'Scroll Events', 'requestAnimationFrame', 'IntersectionObserver'],
    prompt: `Build a scroll-driven Pour Scroll liquid-fill experience in React using HTML5 Canvas.

1. ANIMATION OBJECTIVE
Create a tactile glass vessel that gradually fills with fluid Electric Cobalt liquid and a living wave surface as the visitor scrolls, revealing submerged depth milestones along the way.

2. VISUAL DESIGN REQUIREMENTS
- Vessel container: Midnight Black (#080A0D) chamber with right-aligned depth markers (25% VISCOSITY, 50% SUSPENSION, 75% SATURATION, 100% IMMERSION).
- Liquid fill: Vertical gradient from Electric Cobalt (#2457E6, 0.78 alpha) to deep navy-black (#0A1638, 0.96 alpha), crowned by a 1.6px Champagne Gold (#D6BD91) meniscus stroke.
- Submerged milestones transition smoothly to Champagne Gold borders and text once the liquid passes their threshold.

3. EXACT INTERACTION BEHAVIOUR
- Initialize the vessel scroll position at 32% so liquid and surface waves are immediately visible on entry.
- Scrolling inside the vessel maps scrollTop / (scrollHeight - clientHeight) to targetFillRef (0 to 1) and updates the live percentage readout.
- Provide Drain (0%) and Pour Full (100%) buttons that smoothly scroll the track and animate the fluid height.

4. ANIMATION TIMING & EASING
- Fluid height interpolation: currentFill += (targetFill - currentFill) * 0.08 per frame for viscous, calm liquid leveling.
- Meniscus wave: Dual-harmonic sum Math.sin(x * 0.018 + time * 0.0032) * 5.5 + Math.cos(x * 0.032 - time * 0.0022) * 3.

5. IMPLEMENTATION GUIDANCE
- Place a fixed <canvas className="lab-full-canvas"> behind a scrollable overlay <div className="lab-pour__scroller"> with overflow-y: auto and overscroll-behavior: contain.
- Inside the scroller, render a 220% height spacer holding the four milestone markers.
- Sync initial scrollTop on mount in a separate useEffect so the first user scroll starts cleanly from 32% without jumping.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Touch swipes scroll the inner vessel cleanly without chaining scroll to the outer page thanks to overscroll-behavior: contain.
- Keep Drain and Pour Full buttons accessible for one-tap mobile testing.

7. PERFORMANCE OPTIMIZATION
- Step horizontal wave vertices every 14px rather than every 1px for minimal canvas path cost.
- Pause requestAnimationFrame via IntersectionObserver when offscreen and document visibilitychange when backgrounded.

8. ACCESSIBILITY & REDUCED MOTION
- Provide Drain and Pour Full buttons and aria-label on the scrollable region.
- Under prefers-reduced-motion: reduce, render a flat meniscus without wave oscillation and snap liquid level immediately on scroll or button clicks via redrawRef.

9. INTEGRATION INSTRUCTIONS
- Export PourScrollLab as a standalone component with a sized .lab-stage wrapper.

10. TESTING REQUIREMENTS
- Scroll smoothly from 0% to 100% and back to verify viscous fluid level tracking and milestone highlighting.
- Confirm initial scroll from 32% does not snap back to 0%, and test Drain / Pour Full buttons.`,
  },
  {
    id: 'pond-ripple',
    number: '09',
    name: 'Pond Ripple',
    group: 'fluid',
    summary:
      'Interactive water plane casting concentric primary and echo ripples with exponential decay on motion or tap.',
    explanation:
      'Uses an on-demand HTML5 Canvas loop that spawns expanding circular ripples with secondary cobalt or champagne echo rings on click and pointer glide. Background sheen is blitted from a pre-cached offscreen sprite, and the rAF loop automatically sleeps once all ripples fade out.',
    technologies: ['HTML5 Canvas', 'Offscreen Sprite Cache', 'requestAnimationFrame', 'IntersectionObserver'],
    prompt: `Build an interactive Pond Ripple water surface in React using HTML5 Canvas.

1. ANIMATION OBJECTIVE
Simulate a calm, dark architectural reflecting pool where cursor movement and clicks cast realistic concentric water ripples that expand smoothly and dissolve naturally back into stillness.

2. VISUAL DESIGN REQUIREMENTS
- Water surface: Deep Midnight-Navy (#080B12) canvas with a subtle pre-cached radial Electric Cobalt (#2457E6) surface sheen.
- Ripples: Primary expanding Warm Ivory (#F2EEE6) ring paired with a trailing inner echo ring (12px behind) in Electric Cobalt for glide ripples or Champagne Gold (#D6BD91) for strong tap/click ripples.

3. EXACT INTERACTION BEHAVIOUR
- Spawn an initial centered showcase ripple on mount so the water plane immediately demonstrates its behavior.
- On pointermove, distance-gate spawns (every > 26px of travel) to create soft trailing ripples (maxRadius: 140, speed: 1.5).
- On pointerdown, cast a stronger dual-ring ripple (maxRadius: 220, speed: 2.1, Champagne echo).
- Provide a Calm Water button to clear active ripples immediately.

4. ANIMATION TIMING & EASING
- Each frame expands r.radius += r.speed and decays opacity exponentially via r.alpha *= 0.968 until r.alpha < 0.015 or r.radius > r.maxRadius.

5. IMPLEMENTATION GUIDANCE
- Pre-render the radial water sheen onto a 160x160 offscreen canvas once on mount (createWaterSheenSprite) and draw via ctx.drawImage(sheenSprite, 0, 0, width, height) to avoid per-frame gradient allocations.
- Cap active ripples at 22 objects (ripples.shift() when exceeded).
- Scale canvas by clamped DPR (<= 2) on resize.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Set touch-action: none on the canvas so finger drags and taps on mobile cast ripples immediately without scrolling.

7. PERFORMANCE OPTIMIZATION
- Run requestAnimationFrame strictly on demand: wake on spawn() and stop (rafId = 0) as soon as ripples.length === 0.
- Pause and resume cleanly via IntersectionObserver when outside the viewport.

8. ACCESSIBILITY & REDUCED MOTION
- Provide a keyboard-accessible Calm Water button.
- Under prefers-reduced-motion: reduce, draw static concentric rings without continuous frame scheduling.

9. INTEGRATION INSTRUCTIONS
- Export PondRippleLab inside a sized relative stage container.

10. TESTING REQUIREMENTS
- Move pointer rapidly and click repeatedly to confirm smooth ripple capping and fade-out.
- Verify rAF terminates automatically after all ripples disappear and resumes on next pointer event.`,
  },
  {
    id: 'liquid-glass',
    number: '14',
    name: 'Liquid Glass',
    group: 'optics',
    summary:
      'Floating translucent glass lens refracting and distorting underlying typography with specular edge reflections.',
    explanation:
      'Positions a floating rounded glass panel via rAF-smoothed --lx / --ly coordinates. Inside the panel, an inversely offset magnified copy of the underlay passes through an inline SVG feTurbulence + feDisplacementMap filter alongside CSS backdrop-filter blur and specular sheen for cross-browser optical distortion.',
    technologies: ['SVG feDisplacementMap', 'CSS backdrop-filter', 'requestAnimationFrame', 'React Refs'],
    prompt: `Build a floating Liquid Glass optical lens and menu in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Create a floating, translucent curved glass panel with interactive controls that glides smoothly across a typographic grid, visibly distorting and magnifying the content underneath with realistic glass reflections.

2. VISUAL DESIGN REQUIREMENTS
- Underlay: 28px Electric Cobalt (#2457E6) blueprint grid with centered Manrope + Cormorant Garamond Italic typography ("AETHER Refraction") and technical sub-labels.
- Floating glass panel: 260px rounded capsule (border-radius: 22px), translucent dark glass fill (rgba(13,16,22,0.42)), 1px Warm Ivory edge highlight, inset top specular rim, diagonal reflection sheen, and interactive lens chips (OPTICS, PRISM, FLUID).

3. EXACT INTERACTION BEHAVIOUR
- Moving the pointer or dragging on touch smoothly glides the floating glass panel (--lx, --ly clamped to [16%, 84%] X and [20%, 74%] Y).
- When the pointer leaves the stage, the lens returns gracefully to center (50%, 46%).
- Clicking chips inside the floating glass updates the underlying optical study label; a Soft Frosted / Liquid Warp button toggles SVG turbulence distortion intensity.

4. ANIMATION TIMING & EASING
- Panel tracking lerp: 0.14 per rAF frame for smooth optical weight.
- Lens chips: 180ms color/background hover transitions.

5. IMPLEMENTATION GUIDANCE
- Define an inline SVG <filter id="aether-liquid-refract"> containing <feTurbulence type="fractalNoise" numOctaves="2"> and <feDisplacementMap scale="18" />.
- Render the underlay normally, and place a synchronized duplicate inside .lab-glass__panel (.lab-glass__refract-layer) offset inversely via translate3d((50 - x) * 1.4px, (46 - y) * 1.1px, 0) scale(1.16) with filter: url(#aether-liquid-refract) applied directly to the internal clone—ensuring cross-browser distortion alongside backdrop-filter: blur(8px) contrast(125%).

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Clamp panel width to min(260px, 76%) and apply touch-action: none so mobile users can drag the glass lens smoothly.

7. PERFORMANCE OPTIMIZATION
- Update --lx, --ly, and refractRef.style.transform directly inside an on-demand rAF loop that sleeps once settled—zero React re-renders during movement.

8. ACCESSIBILITY & REDUCED MOTION
- Mark decorative underlay clone and SVG filter with aria-hidden="true" so screen readers only read the primary content and interactive menu buttons once.
- Under prefers-reduced-motion: reduce, snap tracking lerp to 1.

9. INTEGRATION INSTRUCTIONS
- Export LiquidGlassLab inside a relative .lab-stage container with overflow: hidden.

10. TESTING REQUIREMENTS
- Drag the floating glass over the centered text to confirm magnification, optical warp alignment, and working chip buttons inside the floating panel.`,
  },
]
