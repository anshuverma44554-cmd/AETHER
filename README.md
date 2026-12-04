# AETHER — An Interactive Digital Playground

AETHER is an experimental creative-technology website exploring tactile interfaces, custom HTML5 Canvas 3D geometry, optical refraction, fluid motion physics, spatial typography, and restrained interactive sound design in a dark editorial visual system.

## Key Features & Interactive Experiences

- **Cinematic Preloader & Editorial Hero** — Timed initial-load overlay synced to document and web-font readiness (`Preloader`), opening into an editorial serif display wordmark (`Cormorant Garamond` Italic + `Manrope` + `Space Grotesk` + `IBM Plex Mono`) paired with a real-time **3D Glass-and-Metal Sculpture** (`FORM-09`) rendered on HTML5 2D Canvas with offscreen sprite caching and pointer parallax.
- **Desktop Magnetic Cursor** — On-demand `requestAnimationFrame` dot-and-ring cursor follower that sleeps when idle, expands on interactive elements, and applies magnetic translation offsets to primary actions (`CustomCursor`).
- **Ten Live Interactive Studies** (`ExperiencesSection` & `ExperienceLabModal`):
  1. **Glass Shatter** — Impact-vector polygonal glass fragmentation revealing the next chamber underneath, with **Replay Glass** reset.
  2. **Silk Page** — `28 × 13` spring-mesh fabric simulation on HTML5 Canvas with velocity-driven folds and **Calm Silk** damping reset.
  3. **Flashlight Mode** — Circular optical spotlight piercing an obsidian veil to uncover grid coordinates and hidden typography, with **Illuminate All** toggle.
  4. **Pour Scroll** — Scroll-coupled cobalt liquid vessel with a dual-harmonic champagne meniscus and depth milestones.
  5. **Pond Ripple** — On-demand hydro-wave canvas spawning primary and echo concentric ripples on pointer glide or tap.
  6. **Photo Trail** — Distance-gated inline SVG editorial plates trailing cursor motion and dissolving cleanly over `1800ms`.
  7. **Sunset Scroll** — Scroll-driven atmospheric sky shifting smoothly from daylight cobalt through golden dusk to starlit midnight.
  8. **Follow Text** — Per-character spring-interpolated typography displacement and accent color shifts around the cursor.
  9. **Book Flip** — Scroll-driven 3D double-sided architectural monograph (`perspective: 1400px`) with spine fold shading.
  10. **Liquid Glass** — Floating frosted optical panel applying SVG `feTurbulence` / `feDisplacementMap` refraction over an inverse-tracked grid layer.
- **Animation Lab (15 Systems)** — Filterable archive documenting all core motion systems and interactive experiments with collapsible mechanics summaries, accessible modal inspection (`PromptViewerModal`), and one-click full AI prompt copying (`Copy Full Prompt` with clipboard fallback selection).
- **Interactive Sound System** — Optional ambient soundtrack and contextual tactile feedback controlled from the navigation bar (**OFF** by default).
- **Responsive & Accessible** — Designed across mobile (`320px+`), tablet (`768px–1024px`), and desktop viewports with keyboard navigation and `@media (prefers-reduced-motion: reduce)` fallbacks.

## Tech Stack

- **Framework**: React `19.3.1`
- **Build Tool**: Vite `8.4.0` (`@vitejs/plugin-react`)
- **Language**: JavaScript (ES Modules, JSX)
- **Styling**: Vanilla CSS (`src/styles/tokens.css` custom properties, GPU-composited transforms, CSS Container Query `cqi` fluid display sizing)
- **Rendering & Audio**: HTML5 2D Canvas, Inline SVG filters/art, Web Audio API
- **Linting**: ESLint `10.15.0` (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

## Local Setup

### Prerequisites

- Node.js `18+` (or current LTS) and npm

### Installation

```bash
git clone https://github.com/anshuverma44554-cmd/AETHER.git
cd AETHER
npm install
```

## Development & Build Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Vite development server with Hot Module Replacement |
| `npm run lint` | Run ESLint checks across the codebase |
| `npm run build` | Bundle production static assets into `dist/` |
| `npm run preview` | Serve the built `dist/` bundle locally for verification |

## Project Structure

```text
AETHER/
├── index.html                        # Entry HTML, Google Fonts, SEO, Open Graph & Twitter tags
├── package.json                      # Dependencies and npm scripts
├── vite.config.js                    # Vite React configuration
├── eslint.config.js                  # ESLint flat config
├── public/
│   ├── audio/
│   │   ├── aether-soundtrack.wav     # Original 76.8s looping dark electronic ambient track
│   │   └── *.wav                     # 10 tactile UI & interactive SFX (hover, click, shatter, etc.)
│   ├── favicon.svg                   # Vector AETHER monogram favicon
│   ├── favicon-16x16.png             # 16x16 PNG favicon
│   ├── favicon-32x32.png             # 32x32 PNG favicon
│   ├── apple-touch-icon.png          # 180x180 iOS home screen icon
│   ├── icon-192.png / icon-512.png   # Web manifest app icons
│   ├── og-image.png                  # 1200x630 social preview card
│   ├── site.webmanifest              # Web app manifest
│   ├── robots.txt                    # Crawler directives
│   └── sitemap.xml                   # Root XML sitemap
└── src/
    ├── main.jsx                      # React root mount
    ├── App.jsx                       # Section orchestration, Reveal Observer, Modals
    ├── index.css                     # Global reset, selection, focus, reduced-motion defaults
    ├── styles/
    │   └── tokens.css                # Palette, typography, spacing, and easing tokens
    ├── context/
    │   ├── SoundContext.jsx          # Session state, autoplay-safe gesture gating, delegation
    │   └── soundContextObject.js     # SoundContext & useSound hook
    ├── utils/
    │   ├── soundEngine.js            # Lazy Web Audio asset loader, lane choking, ambient loop
    │   └── clipboard.js              # Clipboard API helper with legacy textarea fallback
    ├── data/
    │   ├── experiences.js            # 10 interactive study definitions & filter metadata
    │   ├── animationLabEntries.js    # 15 Animation Lab entries assembler & filter definitions
    │   ├── labPromptsCore.js         # Entries 01–04 and 15 full prompt specifications
    │   ├── labPromptsOpticsFluid.js  # Entries 05–09 and 14 full prompt specifications
    │   └── labPromptsSpatial.js      # Entries 10–13 full prompt specifications
    └── components/
        ├── Preloader.jsx / .css      # Initial-load readiness preloader
        ├── Navbar.jsx / .css         # Sticky nav, scroll progress, sound toggle, mobile drawer
        ├── HeroSection.jsx / .css    # Monumental headline, studio CTAs, sculpture stage
        ├── HeroSculpture.jsx         # Real-time HTML5 2D Canvas 3D torus renderer
        ├── CustomCursor.jsx / .css   # Desktop magnetic cursor ring and dot
        ├── ExperiencesSection.jsx / .css # 10-card 3D tilt grid & filters
        ├── ExperiencePreview.jsx     # Card visual previews
        ├── ExperienceLabModal.jsx / .css # Interactive playground modal wrapper
        ├── AnimationLabSection.jsx / .css # 15-entry craft index & prompt actions
        ├── PromptViewerModal.jsx / .css # Accessible full-prompt reader & keyboard navigation
        ├── AboutSection.jsx / .css   # Studio methodology manifesto & disciplines
        ├── Footer.jsx / .css         # Navigation links, monumental wordmark, return to top
        └── labs/
            ├── OpticsLabs.jsx        # Glass Shatter, Flashlight Mode, Liquid Glass
            ├── FluidLabs.jsx         # Silk Page, Pour Scroll, Pond Ripple, Sunset Scroll
            └── SpatialLabs.jsx       # Photo Trail, Follow Text, Book Flip
```

## Audio System Architecture

AETHER uses a custom Web Audio API engine ([`src/utils/soundEngine.js`](src/utils/soundEngine.js)) paired with [`src/context/SoundContext.jsx`](src/context/SoundContext.jsx):

- **OFF by Default & No Autoplay**: Audio is disabled initially (`sessionStorage` key `aether_sound_enabled`) and never pre-fetches `.wav` files or initializes `AudioContext` until explicitly turned **ON** by user gesture.
- **Lazy Asset Loading & Reuse**: Enabling sound preloads core UI cues (`toggleOn`, `hover`, `click`, `nav`) and begins a soft faded loop of `public/audio/aether-soundtrack.wav` (`76.8s`, seamless circular wrap). Contextual lab sounds (`shatter`, `shatter-reset`, `card-open`, `transition`, `copy`) load lazily on interaction and reuse decoded `AudioBuffer` instances.
- **Overlap Prevention & Fault Tolerance**: UI interactions use per-cue cooldowns (`65ms–180ms`) and lane-based voice choking (`ui`, `hover`, `fx`, `ambient`), while missing audio assets fail quietly without breaking UI functionality.
- **Immediate Mute**: Turning sound **OFF** stops active voices, ramps gain to `0`, and suspends the `AudioContext`.

## Deployment

AETHER builds to a static Vite bundle in `dist/` with no backend runtime requirements.

1. Run `npm run lint` and `npm run build` locally to confirm a clean build.
2. Push the repository to GitHub (`main` branch).
3. Connect the repository to any static hosting provider (such as Vercel, Netlify, Render Static Site, or Cloudflare Pages) using:
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
4. After deployment, replace root `/` placeholders with your production HTTPS domain in:
   - `index.html` (`<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`)
   - `public/sitemap.xml` (`<loc>`)
   - `public/robots.txt` (`Sitemap:` URL)
