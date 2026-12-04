export const SPATIAL_LAB_ENTRIES = [
  {
    id: 'photo-trail',
    number: '10',
    name: 'Photo Trail',
    group: 'spatial',
    summary:
      'Distance-gated sequence of curated editorial SVG plates trailing the cursor and dissolving smoothly.',
    explanation:
      'Measures pointer travel distance to spawn bespoke vector art plates only every 48px, capping active nodes to 7 frames and pruning expired plates via timestamp cleanup. Each plate enters with slight velocity tilt and fades smoothly out over 1800ms via CSS keyframes.',
    technologies: ['React State', 'Distance Gating', 'Inline SVG Art', 'CSS Keyframes'],
    prompt: `Build a high-performance Photo Trail editorial sequence in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Spawn a curated sequence of framed editorial art plates along the visitor's cursor or touch path so each plate enters smoothly with subtle tilt, lingers briefly, and dissolves gracefully without overwhelming the DOM.

2. VISUAL DESIGN REQUIREMENTS
- Curated 6-plate sequence: Distinct inline SVG architectural compositions (Glass Monolith, Cobalt Horizon, Kinetic Serif, Silk Tension, Gold Meridian, Prism Archive) rendered in Midnight Black (#080A0D), Electric Cobalt (#2457E6), Champagne Gold (#D6BD91), and Warm Ivory (#F2EEE6).
- Each plate is framed in a 146px card with 1px accent border and monospaced caption code + title.

3. EXACT INTERACTION BEHAVIOUR
- Display 3 initial plates on mount so the composition feels alive immediately.
- On pointermove or pointerdown, measure Euclidean distance from the last spawn coordinate; only spawn a new plate if distance >= 48px.
- Cap the active list at 7 items (slice(-6) + new plate) and assign an expiration timestamp (Date.now() + 1800).
- Provide a Clear Trail button to empty all active plates on demand.

4. ANIMATION TIMING & EASING
- Lifecycle keyframe (trailLifecycle, 1800ms cubic-bezier(0.16, 1, 0.3, 1)):
  - 0%: opacity 0, scale(0.92), slight downward offset
  - 18%: opacity 1, scale(1)
  - 75%: opacity 0.9
  - 100%: opacity 0, scale(0.96), slight upward drift

5. IMPLEMENTATION GUIDANCE
- Store lastPosRef and counterRef in React refs so distance checks never trigger unnecessary renders.
- Use a lightweight 260ms interval inside useEffect to prune plates whose expiresAt <= Date.now(), clearing the interval on unmount.
- Clamp spawn coordinates to [12%, 88%] X and [18%, 76%] Y so plates stay cleanly framed inside the stage.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Apply touch-action: none on the stage so mobile touch sweeps deal plates smoothly without scrolling.

7. PERFORMANCE OPTIMIZATION
- Distance gating (>= 48px) and strict 7-plate array capping prevent excessive image/DOM node creation during fast cursor flicks.
- Use inline vector SVG art with unique per-plate gradient IDs so zero network requests or image decode stalls occur.

8. ACCESSIBILITY & REDUCED MOTION
- Mark decorative SVG artwork aria-hidden="true" inside semantic <figure> / <figcaption> elements.
- Under prefers-reduced-motion: reduce, disable the lifecycle drift animation so plates appear statically until cleared.

9. INTEGRATION INSTRUCTIONS
- Export PhotoTrailLab as a self-contained component inside a relative container with overflow: hidden.

10. TESTING REQUIREMENTS
- Sweep rapidly across the stage to confirm DOM count never exceeds 7 trail plates and all spawned plates auto-dissolve after ~1.8s.
- Verify Clear Trail removes all plates immediately.`,
  },
  {
    id: 'sunset-scroll',
    number: '11',
    name: 'Sunset Scroll',
    group: 'fluid',
    summary:
      'Scroll-controlled atmospheric cycle transitioning gradually from daylight through golden sunset to midnight.',
    explanation:
      'Translates vertical scroll progress (0 to 1) inside the horizon chamber into interpolated layer opacities for daylight cobalt sky, golden champagne dusk, twinkling midnight starfield, descending solar disc position, and water glint reflection.',
    technologies: ['React State', 'Scroll Progress Mapping', 'CSS Layer Blending', 'Smooth Scroll'],
    prompt: `Build a scroll-driven Sunset Scroll atmospheric transition in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Create a cinematic horizon stage that transitions smoothly from bright daylight through golden sunset into starlit midnight as the visitor scrolls, shifting sky lighting, solar altitude, and sea reflections in unison.

2. VISUAL DESIGN REQUIREMENTS
- Three stacked sky atmosphere layers: Daylight (#1B3D8F -> #2457E6 -> #7DA4F8), Golden Sunset (#0B1636 -> #2457E6 -> #D6BD91), and Midnight Black base (#080A0D) with radial starfield dots.
- Solar orb: 96px radial Warm Ivory to Champagne Gold disc descending behind a 1px horizon line into a dark ocean plane with a centered Champagne Gold water glint.

3. EXACT INTERACTION BEHAVIOUR
- Start mounted scroll position at 45% (Golden Sunset) for immediate atmospheric impact.
- Scrolling inside the stage updates progress in [0, 1], continuously updating solar disc top% (18% -> 88%), sky layer opacities, starfield fade-in (above 58% scroll), sea glint intensity, and live phase label (DAYLIGHT / GOLDEN SUNSET / MIDNIGHT).
- Provide a Cycle to Night / Replay Daylight button for one-click smooth scroll playback.

4. ANIMATION TIMING & EASING
- Scroll-driven values update smoothly frame-by-frame with natural scroll inertia; button jumps use smooth scroll behavior.

5. IMPLEMENTATION GUIDANCE
- Overlay a transparent scrollable region (.sunset-scroller with height: 240% track and overscroll-behavior: contain) over the fixed sky and sea layers.
- Sync initial scrollTop = (scrollHeight - clientHeight) * 0.45 inside useEffect on mount so the first user scroll moves smoothly from 45% without jumping to 0%.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Use percentage-based sky/sea proportions (64% sky / 36% sea) and overscroll-behavior: contain so mobile touch scrolling stays isolated to the horizon stage.

7. PERFORMANCE OPTIMIZATION
- Cross-fade pre-painted CSS gradient layers using only opacity and top% / transform—avoid recalculating multi-stop CSS gradient strings on every scroll tick.

8. ACCESSIBILITY & REDUCED MOTION
- Provide Cycle to Night / Replay Daylight buttons and aria-label on the scrollable region.
- Support instant jumps when prefers-reduced-motion is active.

9. INTEGRATION INSTRUCTIONS
- Export SunsetScrollLab inside a flex-column .lab-stage container with overflow: hidden.

10. TESTING REQUIREMENTS
- Scroll continuously from 0% (Daylight) to 100% (Midnight) and confirm smooth phase label updates, solar descent below the horizon, and starfield appearance.`,
  },
  {
    id: 'follow-text',
    number: '12',
    name: 'Follow Text',
    group: 'spatial',
    summary:
      'Per-letter interactive editorial typography parting, tilting, and shifting color smoothly around the cursor.',
    explanation:
      'Splits AETHER STUDIO into individual character spans controlled by an on-demand requestAnimationFrame spring simulation. Proximity within 140px gently displaces, tilts, and colors nearby letters in Champagne Gold and Electric Cobalt before restoring them smoothly when the pointer leaves.',
    technologies: ['React Refs', 'Spring Interpolation', 'requestAnimationFrame', 'Cormorant Garamond'],
    prompt: `Build a per-letter Follow Text kinetic typography interaction in React.

1. ANIMATION OBJECTIVE
Make an editorial headline behave like a responsive magnetic ribbon where individual letters gently part, lift, tilt, and shift accent colour as the cursor or finger glides past, then settle back cleanly into alignment.

2. VISUAL DESIGN REQUIREMENTS
- Typography: Cormorant Garamond SemiBold Italic (600) at clamp(2rem, 5.2vw, 4rem) with 0.06em letter spacing.
- Palette progression: Warm Ivory (#F2EEE6) at rest, transitioning to Champagne Gold (#D6BD91) at moderate proximity and Electric Cobalt (#2457E6) when directly under the pointer.

3. EXACT INTERACTION BEHAVIOUR
- On pointermove or pointerdown, compute the distance between the cursor and each character span's resting center (compensated by current offset so letters don't jitter).
- Characters within 140px translate smoothly outward/upward (up to 22px X, 20px Y) and tilt up to ±12deg.
- On pointerleave or clicking Reset Type, smoothly spring every character back to translate3d(0, 0, 0) and 0deg rotation.

4. ANIMATION TIMING & EASING
- Per-letter interpolation lerp factor: 0.14 per frame for smooth, weighty typographic settling.
- Color transition: 220ms ease.

5. IMPLEMENTATION GUIDANCE
- Split the phrase into individual <span> elements stored in a charRefs array, preserving non-breaking spaces for word gaps.
- Run all distance calculations and transform writes inside an on-demand requestAnimationFrame loop in useEffect, bypassing React state updates completely.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Allow flex-wrap centering on narrow screens and set touch-action: none on the stage so mobile touch sweeps interact smoothly with the letters.

7. PERFORMANCE OPTIMIZATION
- Self-terminate requestAnimationFrame once pointer.active is false and all letter offsets settle below 0.08px/0.08deg.
- Animate strictly with translate3d() and rotate() on inline-block character spans.

8. ACCESSIBILITY & REDUCED MOTION
- Keep aria-label="AETHER STUDIO" on the parent line container so screen readers read the full phrase naturally.
- Under prefers-reduced-motion: reduce, skip displacement math and snap all letters to rest.

9. INTEGRATION INSTRUCTIONS
- Export FollowTextLab inside a relative .lab-stage container with a Reset Type control button.

10. TESTING REQUIREMENTS
- Glide across the middle letters and verify adjacent letters part smoothly without jittering.
- Confirm Reset Type and pointerleave return all letters cleanly to baseline and stop the rAF loop.`,
  },
  {
    id: 'book-flip',
    number: '13',
    name: 'Book Flip',
    group: 'spatial',
    summary:
      'Scroll-driven 3D architectural monograph turning double-sided leaves with dynamic fold shadows.',
    explanation:
      'Maps scrollable track progress continuously across three double-sided 3D leaves using perspective(1400px), transform-style: preserve-3d, and backface-visibility: hidden. Dynamic z-index swapping and sinusoidal fold shadow opacity create tactile depth on every page turn.',
    technologies: ['React State', 'CSS 3D Transforms', 'backface-visibility', 'Scroll Mapping'],
    prompt: `Build a scroll-driven 3D Book Flip architectural monograph in React + Vanilla CSS.

1. ANIMATION OBJECTIVE
Create a tactile 3D book spread where scrolling smoothly turns multi-layered, double-sided pages between spreads with realistic spine fold shadows and perspective depth.

2. VISUAL DESIGN REQUIREMENTS
- Spread geometry: Centered two-page spread (min(460px, 88%) x 210px) inside perspective(1400px) with a deep ground shadow.
- Double-sided leaves: Front faces in dark obsidian/elevated surface (#12161F) with Warm Ivory Cormorant Garamond titles and Champagne Gold folio numbers; back faces in deep navy (#101D3B) with crisp editorial copy.
- Dynamic fold shadow: Horizontal linear gradient overlay across each turning leaf modulated by turn angle.

3. EXACT INTERACTION BEHAVIOUR
- Mount at scroll progress ~0.45 leaves turned so the 3D angle and depth are immediately apparent.
- Scrolling vertically inside the monograph track smoothly drives flipProgress continuously from 0 to 3.0 across the three leaves.
- Provide Cover (reset to 0) and Turn -> buttons for one-click/keyboard page turning.

4. ANIMATION TIMING & EASING
- Continuous scroll-coupled angle: angle = -clamp(flipProgress - index, 0, 1) * 176deg.
- Fold shadow intensity: Math.sin(local * Math.PI) * 0.48 peaking cleanly at the 90deg vertical midpoint.

5. IMPLEMENTATION GUIDANCE
- Give each .lab-book__leaf3d transform-origin: left center and transform-style: preserve-3d, containing .leaf-face--front and .leaf-face--back (rotated rotateY(180deg) with backface-visibility: hidden).
- Swap leaf z-index dynamically at local > 0.5 (90deg midpoint) so turned pages stack correctly on the left side while unturned pages stack correctly on the right.
- Sync initial scrollTop on mount so scrolling starts smoothly from the initial partially-turned state.

6. RESPONSIVE DESKTOP & MOBILE BEHAVIOUR
- Size spread width responsively with min(460px, 88%) and use overscroll-behavior: contain on the scroll overlay so mobile touch swipes flip pages cleanly.

7. PERFORMANCE OPTIMIZATION
- Use GPU-accelerated 3D rotateY transforms and opacity-only fold shadows without re-layout during scroll.

8. ACCESSIBILITY & REDUCED MOTION
- Provide Cover and Turn -> buttons for keyboard and assistive-tech users who prefer discrete page controls over scrolling.
- Support instant jump scrolling when prefers-reduced-motion is enabled.

9. INTEGRATION INSTRUCTIONS
- Export BookFlipLab inside a centered .lab-stage container with bottom control bar clearance.

10. TESTING REQUIREMENTS
- Scroll continuously from cover (0/3) to final spread (3/3) and back to verify clean z-index stacking without Z-fighting.
- Confirm Cover and Turn -> buttons synchronize smoothly with the scroll track.`,
  },
]
