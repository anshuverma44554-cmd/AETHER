export const CORE_LAB_ENTRIES = [
  {
    id: 'cinematic-hero-reveal',
    number: '01',
    name: 'Cinematic Hero Reveal',
    group: 'core',
    summary:
      'Staggered per-letter editorial entrance paired with a sweeping hairline rule and subtle cobalt ambient bloom.',
    explanation:
      'Splits the primary AETHER heading into individual overflow-masked spans with 180ms stagger and 1100ms cubic-bezier(0.16, 1, 0.3, 1) upward translation, gated cleanly behind Preloader handoff via an entered prop. The Champagne Gold rule sweeps in via scaleX while the tagline, copy, and buttons cascade sequentially after the letters settle.',
    technologies: ['React', 'Vanilla CSS Keyframes', 'CSS cqi Sizing', 'prefers-reduced-motion'],
    prompt: `Build a luxury editorial Cinematic Hero Reveal system in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Orchestrate an unhurried, museum-grade hero opening where an oversized display wordmark reveals letter-by-letter out of masked tracks, followed sequentially by an accent divider, editorial tagline, body copy, and interactive call-to-action buttons over a subtle ambient light bloom.

2. VISUAL DESIGN REQUIREMENTS
- Background: Midnight Black (#080A0D) with a large, soft radial Electric Cobalt (#2457E6) glow (opacity 0.24 fading to transparent) and a subtle Champagne Gold (#D6BD91) lower counter-rim wash.
- Wordmark: Cormorant Garamond SemiBold Italic (600) in Warm Ivory (#F2EEE6), with selected center letters accented in Electric Cobalt (#2457E6).
- Hairline rule: 1px horizontal gradient line in Champagne Gold (#D6BD91) fading cleanly toward the right edge.
- Typography contrast: Clean modern sans-serif tagline with an italic Champagne Gold accent word and IBM Plex Mono metadata.

3. EXACT INTERACTION BEHAVIOUR
- Accept an entered boolean prop (defaulting to true, or gated by an initial Preloader reveal callback using .hero--waiting animation-play-state: paused until ready).
- Reveal the soft Electric Cobalt ambient glow first, then reveal each brand letter upward out of an overflow-hidden inline mask.
- Once the final letter begins settling, sweep the 1px horizontal rule from left to right via scaleX(0 -> 1).
- Cascade the tagline, supporting paragraph, CTA buttons, and bottom scroll cue cleanly after the main title.

4. ANIMATION TIMING & EASING
- Easing curve: cubic-bezier(0.16, 1, 0.3, 1) across all entrance keyframes.
- Ambient cobalt bloom: 1800ms duration, 40ms delay, scale(0.92 -> 1) and opacity(0 -> 1).
- Per-letter animation: 1100ms duration with 180ms stagger (140ms, 320ms, 500ms, 680ms, 860ms, 1040ms).
- Horizontal rule sweep: 1150ms duration, 880ms delay, transform-origin: left center.
- Tagline / description / CTA buttons: 1000ms duration at 1140ms, 1340ms, and 1520ms delays.

5. IMPLEMENTATION GUIDANCE
- Render an <h1 aria-label="AETHER"> containing a .sr-only text node plus an aria-hidden="true" flex row of letter masks so screen readers do not spell individual characters.
- Give each .hero__letter-mask generous italic clearance (padding: 0.08em 0.14em 0.1em 0.05em and matching negative margin) so italic glyphs—especially the final R—never clip during or after animation.
- Use container-type: inline-size on the heading wrapper with font-size: clamp(3.1rem, 15.4cqi, 13.2rem) and white-space: nowrap so the full word always fits horizontally.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Desktop (>= 960px): 2-column asymmetrical split below the monumental wordmark.
- Mobile (<= 640px): Single-column stack with full-width CTA buttons while keeping the full wordmark visible on one line without horizontal scroll.

7. PERFORMANCE OPTIMIZATION
- Animate exclusively with transform: translate3d(), transform: scaleX(), and opacity for GPU compositing.
- Do not leave permanent will-change declarations on completed entrance elements.
- Avoid JavaScript timers or React state transitions for the opening choreography.

8. ACCESSIBILITY & REDUCED MOTION
- Under @media (prefers-reduced-motion: reduce), set opacity: 1, transform: none, and animation: none on all hero reveal classes so content appears immediately.
- Maintain clear semantic heading hierarchy (h1 -> h2) and keyboard focus outlines.

9. INTEGRATION INSTRUCTIONS
- Export HeroSection as a standalone component accepting onExplore and onDiscover callbacks.
- Define --ease-luxury: cubic-bezier(0.16, 1, 0.3, 1) and palette CSS variables in your global tokens stylesheet.

10. TESTING REQUIREMENTS
- Verify the complete wordmark (including the final R) renders without clipping at 320px, 375px, 768px, 1024px, and 1440px widths.
- Confirm screen readers announce the brand name once as a whole word.
- Test with OS/DevTools prefers-reduced-motion enabled to confirm instant static visibility.`,
  },
  {
    id: 'interactive-3d-hero-object',
    number: '02',
    name: 'Interactive 3D Hero Object',
    group: 'core',
    summary:
      'Depth-sorted 3D glass-and-metal torus sculpture floating smoothly and responding to hero-wide cursor movement.',
    explanation:
      'Projects a parametric 3D twisted torus and inclined Champagne Gold orbital halo onto HTML5 Canvas using back-to-front Painter’s Algorithm face sorting, Lambertian + Blinn-Phong specular shading, and Fresnel glass transparency. Radial glow and shadow sprites are pre-cached once offscreen, and all geometry buffers are pre-allocated to prevent per-frame garbage collection.',
    technologies: ['React Refs', 'HTML5 Canvas', 'requestAnimationFrame', 'IntersectionObserver'],
    prompt: `Create an Interactive 3D Glass-and-Metal Hero Sculpture in React using HTML5 2D Canvas with zero external 3D dependencies.

1. ANIMATION OBJECTIVE
Render a large, luxury abstract 3D glass-and-metal digital art installation that floats weightlessly, rotates slowly, and responds smoothly to cursor movement across the hero section before returning gracefully to its resting pose when the pointer leaves.

2. VISUAL DESIGN REQUIREMENTS
- Combine translucent Electric Cobalt (#2457E6) glass facets (Fresnel edge rims + diagonal specular reflections) with brushed dark-titanium metallic bands accented by Champagne Gold (#D6BD91) and Warm Ivory (#F2EEE6) highlights.
- Surround the torus with an inclined 3D Champagne Gold metallic orbital ring split into back and front halves around the sculpture.
- Render a soft radial Electric Cobalt glow behind the object and a breathing elliptical floor shadow underneath.

3. EXACT INTERACTION BEHAVIOUR
- Bind pointermove and pointerleave to the entire hero section container (via heroRef) rather than only the small canvas box.
- Moving the pointer smoothly tilts targetTilt.x/y and adds subtle XY depth parallax (targetOffset.x/y).
- Leaving the hero section smoothly returns targetTilt and targetOffset to their initial resting coordinates.
- Update optional tilt degree telemetry via a callback ref to avoid React re-renders.

4. ANIMATION TIMING & EASING
- Continuous rotation: autoSpin = time * 0.00018 (slow, calm, meditative motion).
- Vertical float: Math.sin(time * 0.00085) * 7.5px with 1.2% scale breathing.
- Pointer damping interpolation: linear lerp factor 0.042 per frame for heavy, luxurious museum-object inertia.

5. IMPLEMENTATION GUIDANCE
- Pre-compute parametric twisted-torus vertices (RINGS x SEGS) and pre-allocate transVertices, faces, and orbit arrays once inside useEffect.
- Pre-bake the radial cobalt glow sprite and floor shadow sprite onto offscreen canvases using a createRadialSprite helper on mount.
- Each frame: rotate vertices by rx/ry, apply perspective projection fov / (fov + z + 1.5), sort faces back-to-front by average Z-depth, compute 3D face normals via cross product, and shade diffuse + Blinn-Phong specular + Fresnel terms.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Resize canvas cleanly via getBoundingClientRect() and clamp devicePixelRatio (max 2 on desktop, 1.5 on coarse/low-power devices).
- On coarse touch pointers, disable pointer tilt tracking while preserving the calm floating sculpture.

7. PERFORMANCE OPTIMIZATION
- Perform zero heap allocations and zero createRadialGradient calls inside renderFrame.
- Lower mesh resolution automatically (24x12 vs 36x16) when pointer is coarse, hardwareConcurrency <= 4, or deviceMemory <= 4.
- Pause requestAnimationFrame automatically via IntersectionObserver when scrolled offscreen and via visibilitychange when the tab is hidden.

8. ACCESSIBILITY & REDUCED MOTION
- Add an explicit aria-label describing the interactive 3D installation on the <canvas>.
- Under prefers-reduced-motion: reduce, draw a single crisp static frame at time = 0 and do not schedule requestAnimationFrame.

9. INTEGRATION INSTRUCTIONS
- Mount <HeroSculpture heroRef={heroRef} onTiltChange={handleTiltChange} /> inside your hero vitrine stage.
- Pass a ref to the parent <section> and use a DOM ref callback for any degree telemetry display.

10. TESTING REQUIREMENTS
- Verify zero console warnings and zero memory growth over sustained 60 FPS rotation.
- Confirm rAF stops when scrolling past the hero or switching browser tabs.
- Verify pointerleave from the hero section returns the sculpture smoothly to center.`,
  },
  {
    id: 'magnetic-cursor',
    number: '03',
    name: 'Magnetic Cursor',
    group: 'core',
    summary:
      'Desktop precision dot and soft outer ring with on-demand rAF smoothing and subtle magnetic attraction on controls.',
    explanation:
      'Tracks desktop fine pointers without React re-renders by updating DOM transforms and classes inside an on-demand requestAnimationFrame loop that sleeps automatically when motion settles. Magnetic buttons use individual CSS translate offsets so existing hover scale and lift transforms compose cleanly.',
    technologies: ['React Refs', 'Pointer Events', 'requestAnimationFrame', 'CSS translate'],
    prompt: `Implement a desktop-only Magnetic Custom Cursor system in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Replace the default desktop pointer with a refined central precision dot and a softly trailing outer ring that expands over interactive elements and gently attracts buttons toward the cursor without interfering with clicks or hover transforms.

2. VISUAL DESIGN REQUIREMENTS
- Central dot: 5px Champagne Gold (#D6BD91) circle with crisp positioning.
- Outer ring: 34px circle with 1px Warm Ivory border (rgba(242, 238, 230, 0.36)) and subtle radial Electric Cobalt interior tint.
- Interactive hover state: Ring expands to 48px with Champagne Gold border; on [data-cursor="explore"] targets, expands to 64px in Acid Lime (#C7F36B) displaying an uppercase OPEN mono label.
- Pressed state: Ring contracts smoothly to 24px on pointerdown.

3. EXACT INTERACTION BEHAVIOUR
- On pointermove, detect the nearest interactive ancestor (a, button, [role="button"], [data-cursor]) to update cursor mode classes directly on the cursor root ref.
- Detect matching magnetic targets (.cta-primary, .cta-secondary, [data-magnetic], etc.) and compute clamped pull offsets (±7px X, ±5px Y) toward the pointer.
- Pull the outer ring slightly (18% blend) toward the hovered magnetic button center while active, then spring both button and ring back to rest on pointerleave.

4. ANIMATION TIMING & EASING
- Outer ring lerp: 0.14 per frame; central dot lerp: 0.45 per frame; magnetic target lerp: 0.16 per frame.
- Ring expansion/border transitions: 280ms cubic-bezier(0.16, 1, 0.3, 1).

5. IMPLEMENTATION GUIDANCE
- Store mouse, dot, ring, and magnetStates Map inside useEffect refs—never call React setState on pointermove.
- Apply magnetic displacement using element.style.translate = "Xpx Ypx" so CSS hover transform: translateY(-2px) scale(1.025) continues to compose cleanly.
- Toggle body.has-custom-cursor only when (hover: hover) and (pointer: fine) matches.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Automatically disable event listeners, DOM nodes, and cursor: none styling on touchscreens and coarse pointers via MediaQueryList change listeners.

7. PERFORMANCE OPTIMIZATION
- Run requestAnimationFrame strictly on demand: start on pointermove/pointerleave and stop (rafId = 0) as soon as dot, ring, and all returning magnetic elements settle within 0.08px/0.04px.
- Clean up detached DOM elements from magnetStates and reset inline translate values on unmount.

8. ACCESSIBILITY & REDUCED MOTION
- Render the custom cursor container with aria-hidden="true" and pointer-events: none.
- Preserve native :focus-visible outlines on all interactive controls for keyboard users.
- Under prefers-reduced-motion: reduce, set lerp factors to 1 and disable magnetic pull offsets.

9. INTEGRATION INSTRUCTIONS
- Mount <CustomCursor /> once at the root of App.jsx.
- Add data-cursor="explore" to key showcase buttons and add target selectors or data-magnetic attributes to magnetic controls.

10. TESTING REQUIREMENTS
- Confirm zero React re-renders occur when sweeping the cursor across the screen.
- Verify magnetic buttons return to exact 0px 0px translate on pointerleave and do not conflict with hover scale.
- Test touch emulation in DevTools to confirm the custom cursor unmounts and native touch behavior works.`,
  },
  {
    id: 'interactive-3d-experience-cards',
    number: '04',
    name: 'Interactive 3D Experience Cards',
    group: 'core',
    summary:
      'Perspective-tilting showcase plates featuring cursor-following specular reflections and layered hover reveals.',
    explanation:
      'Each card runs a self-terminating requestAnimationFrame loop that smooths rotateX/rotateY tilt (±8.5° / ±9.5°) and updates CSS variables (--light-x, --light-y, --dx, --dy) for an internal cobalt/ivory light reflection and preview parallax. Dynamic will-change promotion is cleared once the card returns to flat.',
    technologies: ['React Refs', 'CSS 3D Perspective', 'CSS Custom Properties', 'requestAnimationFrame'],
    prompt: `Build Interactive 3D Experience Cards in React + Vanilla CSS with cursor-following light reflections.

1. ANIMATION OBJECTIVE
Transform static showcase cards into tactile, perspective-driven 3D objects that tilt smoothly toward the cursor, reflect a soft directional studio light across their surface, and reveal layered preview and typographic details on hover.

2. VISUAL DESIGN REQUIREMENTS
- Preserve-3d card body inside perspective(1100px) with 1px hairline borders transitioning to Champagne Gold (#D6BD91) on hover.
- Internal light reflection overlay using radial-gradient(360px circle at var(--light-x) var(--light-y), rgba(242,238,230,0.09), rgba(36,87,230,0.14) 32%, transparent 70%).
- Editorial title underline expanding left-to-right from Electric Cobalt (#2457E6) to Champagne Gold (#D6BD91), paired with a subtle description contrast lift and micro launch cue.

3. EXACT INTERACTION BEHAVIOUR
- On pointermove, compute normalized card coordinates px, py in [0, 1].
- Set target tilt angles trx = (0.5 - py) * 8.5deg and try = (px - 0.5) * 9.5deg, plus light coordinates tlx = px * 100%, tly = py * 100%.
- Drive child preview parallax via inherited --dx and --dy CSS variables without triggering React re-renders.
- On pointerleave, ease tilt back to 0deg and light back to 50% / 50%.

4. ANIMATION TIMING & EASING
- Pointer smoothing lerp factor: 0.12 per rAF frame.
- Hover underline, title lift, and reflection fade transitions: 320ms–380ms cubic-bezier(0.16, 1, 0.3, 1).

5. IMPLEMENTATION GUIDANCE
- Manage tilt state per card inside a useEffect bound to cardRef with an innerRef for dynamic will-change: transform.
- Set CSS custom properties (--tilt-x, --tilt-y, --light-x, --light-y, --dx, --dy) directly on cardRef.
- Apply transform: rotateX(var(--tilt-x)) rotateY(var(--tilt-y)) translateZ(0) on the inner card wrapper and translateZ(14px) on the text body for true 3D separation.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Asymmetrical 12-column grid on desktop, 2-column grid on tablet (<= 1024px), single-column stack on mobile (<= 640px).
- Disable 3D tilt and reflection layers on coarse/touch devices via @media (hover: none), (pointer: coarse).

7. PERFORMANCE OPTIMIZATION
- Self-terminate each card's rAF loop once not hovered and settled within 0.03deg / 0.2%, clearing innerRef.style.willChange = '' so idle cards hold zero GPU layers.
- Ensure reveal transition-delay resets to 0ms on .is-visible:hover so hover never lags.

8. ACCESSIBILITY & REDUCED MOTION
- Keep card actions on native semantic <button> elements with accessible aria-label attributes.
- Under @media (prefers-reduced-motion: reduce), force transform: none !important and skip rAF tilt updates.

9. INTEGRATION INSTRUCTIONS
- Encapsulate pointer tilt in an ExperienceCard wrapper component receiving data item props and an onSelect callback.
- Wrap inner previews to consume --light-x, --light-y, --dx, and --dy from the parent card.

10. TESTING REQUIREMENTS
- Confirm zero React re-renders occur on mouse move across all cards.
- Verify idle cards consume zero rAF ticks after pointerleave settles.
- Test keyboard navigation and reduced-motion mode across desktop and mobile viewports.`,
  },
  {
    id: 'scroll-reveal',
    number: '15',
    name: 'Scroll Reveal',
    group: 'core',
    summary:
      'One-shot IntersectionObserver entrance choreography with staggered delays cleared on hover.',
    explanation:
      'Observes all .reveal elements once with IntersectionObserver (threshold: 0.12, rootMargin: -32px), adding .is-visible and immediately unobserving to avoid ongoing scroll overhead. Stagger delays apply only to the entrance transition and reset to 0ms on :hover so interactions stay crisp.',
    technologies: ['IntersectionObserver', 'Vanilla CSS', 'Cubic-Bezier Easing', 'prefers-reduced-motion'],
    prompt: `Implement a high-performance Scroll Reveal system in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Reveal sections, cards, and specification rows gracefully as they enter the viewport with staggered horizontal cadence, without running continuous scroll listeners or delaying future hover interactions.

2. VISUAL DESIGN REQUIREMENTS
- Initial hidden state: opacity: 0 and transform: translateY(26px).
- Revealed state: opacity: 1 and transform: translateY(0) while preserving each element's native surface, border, and layout geometry without layout shift.

3. EXACT INTERACTION BEHAVIOUR
- As the user scrolls down the page, each .reveal element crosses the observer threshold and smoothly fades upward into place once.
- Elements arranged in multi-column grids receive incremental --reveal-delay offsets (e.g. (index % 3) * 60ms) so rows cascade naturally from left to right.
- After entrance, hovering a revealed element responds immediately without inheriting the entrance stagger delay.

4. ANIMATION TIMING & EASING
- Transition: opacity 1000ms cubic-bezier(0.16, 1, 0.3, 1), transform 1000ms cubic-bezier(0.16, 1, 0.3, 1).
- Stagger increments: 60ms–90ms per column slot.

5. IMPLEMENTATION GUIDANCE
- In App.jsx useEffect, query all .reveal elements and create one IntersectionObserver with { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }.
- When entry.isIntersecting is true, call entry.target.classList.add('is-visible') and immediately call revealObserver.unobserve(entry.target).
- Disconnect the observer on unmount.
- For dynamically filtered lists that re-mount, apply a keyframe .tile-enter class instead of .reveal so newly filtered items never remain stuck at opacity: 0.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Works identically across desktop and mobile scroll viewports; use single-column reveal cadence automatically when grids collapse on narrow viewports.

7. PERFORMANCE OPTIMIZATION
- Zero scroll event listeners, zero getBoundingClientRect() polling, and immediate unobserve() after first reveal.
- Animate strictly with GPU-composited opacity and transform.
- Reset transition-delay: 0ms on .is-visible:hover rules so interactive cards stay instantaneous.

8. ACCESSIBILITY & REDUCED MOTION
- Under @media (prefers-reduced-motion: reduce), force .reveal { opacity: 1; transform: none; } so content is always readable without motion.
- Do not hide interactive controls from screen readers or keyboard tab order while awaiting scroll reveal.

9. INTEGRATION INSTRUCTIONS
- Add the .reveal class to section headers, cards, and discipline rows, optionally setting style={{ '--reveal-delay': ... }}.
- Pair with a separate sectionObserver in App.jsx (rootMargin: '-40% 0px -48% 0px') to track the active navigation section ID.

10. TESTING REQUIREMENTS
- Verify elements reveal smoothly on scroll and stay visible without re-triggering or flickering.
- Confirm filtering grids swaps cleanly to visible items with zero invisible-item bugs.
- Verify instant visibility under prefers-reduced-motion.`,
  },
]
