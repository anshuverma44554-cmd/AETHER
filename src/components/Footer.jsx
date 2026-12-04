import './Footer.css'

const FOOTER_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'animation-lab', label: 'Animation Lab' },
  { id: 'about', label: 'About' },
]

export default function Footer({ onNavigate }) {
  const handleNav = (e, id) => {
    e.preventDefault()
    onNavigate(id)
  }

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__statement">
            <span className="site-footer__label">AETHER DIGITAL EXPERIENCE STUDIO</span>
            <p>
              An independent creative technology studio crafting luxury digital
              interactions, spatial motion systems, and experimental web
              architecture.
            </p>
          </div>

          <nav className="site-footer__nav" aria-label="Footer navigation">
            {FOOTER_LINKS.map((link, idx) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="site-footer__link"
                onClick={(e) => handleNav(e, link.id)}
              >
                <span className="site-footer__link-idx">0{idx + 1}</span>
                <span>{link.label}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="site-footer__wordmark-wrap" aria-hidden="true">
          <div className="site-footer__wordmark">
            AE<span className="site-footer__wordmark-cobalt">TH</span>ER
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© 2026 AETHER STUDIO. ALL RIGHTS RESERVED.</span>
          <button
            type="button"
            className="site-footer__top-btn"
            onClick={() => onNavigate('home')}
          >
            RETURN TO TOP ↑
          </button>
        </div>
      </div>
    </footer>
  )
}
