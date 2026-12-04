import './AboutSection.css'

const DISCIPLINES = [
  {
    index: '01',
    label: 'INTERACTION ARCHITECTURE',
    detail:
      'Every micro-gesture is treated as a physical material—calibrated with automotive damping, fracture thresholds, and optical weight.',
  },
  {
    index: '02',
    label: 'EDITORIAL TYPOGRAPHY',
    detail:
      'Monumental Warm Ivory forms paired with restrained Electric Cobalt and Champagne Gold create unmistakable authority without visual clutter.',
  },
  {
    index: '03',
    label: '60 FPS ENGINEERING',
    detail:
      'Built on lean React primitives, composited transforms, and direct canvas geometry that respect reduced-motion preferences.',
  },
]

export default function AboutSection({ onExplore }) {
  return (
    <section id="about" className="about-studio" aria-labelledby="about-heading">
      <div className="about-studio__inner">
        <div className="about-studio__statement reveal">
          <div className="about-studio__panel">
            <span className="about-studio__tag">INDEPENDENT STUDIO // 03</span>
            <h2 id="about-heading" className="about-studio__headline">
              Digital flagship craft should feel{' '}
              <em className="about-studio__serif">sculpted,</em> not assembled.
            </h2>
            <p className="about-studio__lead">
              AETHER operates at the intersection of creative engineering,
              luxury motion direction, and spatial interface research—building
              experimental digital systems that command attention through
              restraint and precision.
            </p>
            <button
              type="button"
              className="about-studio__btn"
              onClick={onExplore}
            >
              <span>Browse 10 Experiments</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>

        <div className="about-studio__right">
          <div className="about-studio__specs-head reveal">
            <span>STUDIO METHODOLOGY</span>
            <span>MIDNIGHT / IVORY / COBALT</span>
          </div>
          <div className="about-studio__table">
            {DISCIPLINES.map((item, idx) => (
              <div
                key={item.index}
                className="discipline-row reveal"
                style={{ '--reveal-delay': `${idx * 90}ms` }}
              >
                <span className="discipline-row__num">{item.index}</span>
                <div className="discipline-row__content">
                  <h3 className="discipline-row__title">{item.label}</h3>
                  <p className="discipline-row__text">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
