import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hero, contact, sectionMeta } from '../data/content.js'
import { assetUrl } from '../utils/assetUrl.js'
import { useGameStore } from '../state/useGameStore.js'
import { useMagnetic } from '../hooks/useMagnetic.js'
import CustomCursor from './CustomCursor.jsx'
import AishhChat from './AishhChat.jsx'
import Reveal from './Reveal.jsx'
import AboutContent from './sections/AboutContent.jsx'
import ExperienceContent from './sections/ExperienceContent.jsx'
import ProjectsContent from './sections/ProjectsContent.jsx'
import SkillsContent from './sections/SkillsContent.jsx'
import BeyondContent from './sections/BeyondContent.jsx'
import ContactContent from './sections/ContactContent.jsx'

gsap.registerPlugin(ScrollTrigger)

const NAV_ITEMS = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#beyond', label: 'Beyond Code' },
  { href: '#contact', label: 'Contact' },
]

export default function ClassicMode({ onPlayGame, showBanner, onDismissBanner }) {
  const [scrolled, setScrolled] = useState(false)
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark')
  const downloadResume = useGameStore((s) => s.downloadResume)
  const heroRef = useRef(null)
  const viewWorkRef = useMagnetic()
  const getInTouchRef = useMagnetic()
  const resumeRef = useMagnetic()
  const playBtnRef = useMagnetic()

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-tag', { y: 20, opacity: 0, duration: 0.6 })
        .from('.hero-name', { y: 40, opacity: 0, duration: 0.8 }, '-=0.4')
        .from('.hero-title', { y: 20, opacity: 0, duration: 0.6 }, '-=0.5')
        .from('.hero-ctas .btn', { y: 20, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.4')

      gsap.to('.hero-bg', {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: { trigger: '.classic-hero', start: 'top top', end: 'bottom top', scrub: true },
      })
    }, heroRef)
    return () => ctx.revert()
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
    localStorage.setItem('theme-preference', newTheme)
  }

  return (
    <div className="classic">
      <CustomCursor />
      <AishhChat />
      {showBanner && (
        <div className="mode-banner" role="banner">
          <span>🎮 There's an interactive version of this site — explore a whole pixel world.</span>
          <button onClick={onPlayGame}>Try Game Mode</button>
          <button className="dismiss" onClick={onDismissBanner}>Not now</button>
        </div>
      )}

      <nav className={`classic-nav${scrolled ? ' scrolled' : ''}`} style={{ top: showBanner ? '2.4rem' : 0 }}>
        <a href="#hero" className="nav-logo">AP.</a>
        <ul className="nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}><a href={item.href}>{item.label}</a></li>
          ))}
          <li>
            <a
              href={assetUrl(hero.resumeFile)}
              download
              onClick={() => downloadResume()}
              style={{ color: 'var(--accent)', border: '1px solid var(--accent)', padding: '0.3rem 0.9rem', borderRadius: '2px' }}
            >
              ↓ Resume
            </a>
          </li>
        </ul>
        <div className="nav-actions">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button ref={playBtnRef} onClick={onPlayGame} className="nav-play">🎮 Play</button>
        </div>
      </nav>

      <main>
      <section id="hero" className="classic-hero classic-section" ref={heroRef}>
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-tag">{hero.tag}</div>
        <h1 className="hero-name">
          {hero.name[0]}<br /><span>{hero.name[1]}</span>
        </h1>
        <p className="hero-title">{hero.title}</p>
        <div className="hero-ctas">
          <a ref={viewWorkRef} href="#projects" className="btn btn-primary">View Work</a>
          <a ref={getInTouchRef} href="#contact" className="btn btn-outline">Get in Touch</a>
          <a ref={resumeRef} href={assetUrl(hero.resumeFile)} download onClick={() => downloadResume()} className="btn btn-outline">↓ Resume</a>
        </div>
      </section>

      <section id="about" className="classic-section" style={{ background: 'var(--surface)' }}>
        <Reveal className="section-eyebrow">{sectionMeta.about.eyebrow}</Reveal>
        <Reveal><AboutContent /></Reveal>
      </section>

      <section id="experience" className="classic-section">
        <Reveal className="section-eyebrow">{sectionMeta.experience.eyebrow}</Reveal>
        <Reveal as="h2" className="section-title">
          {sectionMeta.experience.title[0]}<br />{sectionMeta.experience.title[1]}
        </Reveal>
        <Reveal><ExperienceContent /></Reveal>
      </section>

      <section id="projects" className="classic-section" style={{ background: 'var(--surface)' }}>
        <Reveal className="section-eyebrow">{sectionMeta.projects.eyebrow}</Reveal>
        <Reveal as="h2" className="section-title">
          {sectionMeta.projects.title[0]}<br />{sectionMeta.projects.title[1]}
        </Reveal>
        <Reveal><ProjectsContent /></Reveal>
      </section>

      <section id="skills" className="classic-section">
        <Reveal className="section-eyebrow">{sectionMeta.skills.eyebrow}</Reveal>
        <Reveal as="h2" className="section-title">
          {sectionMeta.skills.title[0]}<br />{sectionMeta.skills.title[1]}
        </Reveal>
        <Reveal><SkillsContent /></Reveal>
      </section>

      <section id="beyond" className="classic-section" style={{ background: 'var(--surface)' }}>
        <Reveal className="section-eyebrow">{sectionMeta.beyond.eyebrow}</Reveal>
        <Reveal as="h2" className="section-title">
          {sectionMeta.beyond.title[0]}<br />{sectionMeta.beyond.title[1]}
        </Reveal>
        <Reveal><BeyondContent /></Reveal>
      </section>

      <section id="contact" className="classic-section" style={{ textAlign: 'center' }}>
        <Reveal className="section-eyebrow" style={{ justifyContent: 'center' }}>{sectionMeta.contact.eyebrow}</Reveal>
        <Reveal as="h2" className="contact-big">
          {contact.headingLine1}<br />{contact.headingPrefix}<span>{contact.headingEmphasis}</span>
        </Reveal>
        <Reveal><ContactContent /></Reveal>
        <Reveal as="p" className="footer-line">{contact.footer}</Reveal>
      </section>
      </main>
    </div>
  )
}
