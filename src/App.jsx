import { useCallback, useEffect, useState } from 'react'
import AboutSection from './components/AboutSection'
import AnimationLabSection from './components/AnimationLabSection'
import CustomCursor from './components/CustomCursor'
import ExperienceLabModal from './components/ExperienceLabModal'
import ExperiencesSection from './components/ExperiencesSection'
import Footer from './components/Footer'
import HeroSection from './components/HeroSection'
import Navbar from './components/Navbar'
import Preloader from './components/Preloader'
import { SoundProvider } from './context/SoundContext'

const SECTION_IDS = ['home', 'experiences', 'animation-lab', 'about']

function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [selectedExperience, setSelectedExperience] = useState(null)
  const [preloaderMounted, setPreloaderMounted] = useState(true)
  const [heroEntered, setHeroEntered] = useState(false)

  const handleRevealStart = useCallback(() => {
    setHeroEntered(true)
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderMounted(false)
  }, [])

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id)
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' })
  }, [])

  useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll('.reveal'))
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    )

    revealEls.forEach((el) => revealObserver.observe(el))

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { rootMargin: '-40% 0px -48% 0px' }
    )

    SECTION_IDS.forEach((id) => {
      const section = document.getElementById(id)
      if (section) sectionObserver.observe(section)
    })

    return () => {
      revealObserver.disconnect()
      sectionObserver.disconnect()
    }
  }, [])

  return (
    <SoundProvider>
      {preloaderMounted && (
        <Preloader
          onRevealStart={handleRevealStart}
          onComplete={handlePreloaderComplete}
        />
      )}

      <CustomCursor />

      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

      <main>
        <HeroSection
          entered={heroEntered}
          onExplore={() => scrollToSection('experiences')}
          onDiscover={() => scrollToSection('about')}
        />
        <ExperiencesSection onSelectExperience={setSelectedExperience} />
        <AnimationLabSection />
        <AboutSection onExplore={() => scrollToSection('experiences')} />
      </main>

      <Footer onNavigate={scrollToSection} />

      {selectedExperience && (
        <ExperienceLabModal
          key={selectedExperience.id}
          experience={selectedExperience}
          onClose={() => setSelectedExperience(null)}
          onSelect={setSelectedExperience}
        />
      )}
    </SoundProvider>
  )
}

export default App
