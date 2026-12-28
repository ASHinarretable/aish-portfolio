import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { about, hero, contact, sectionMeta } from '../data/content.js'
import { assetUrl } from '../utils/assetUrl.js'
import { useGameStore } from '../state/useGameStore.js'
import { useMagnetic } from '../hooks/useMagnetic.js'
import CustomCursor from './CustomCursor.jsx'
import AishhChat from './AishhChat.jsx'
import StardustPhoto from './StardustPhoto.jsx'
import Reveal from './Reveal.jsx'
import Avatar from '../avatar/Avatar.jsx'
import AboutContent from './sections/AboutContent.jsx'
import ExperienceContent from './sections/ExperienceContent.jsx'
import ProjectsStage from './ProjectsStage.jsx'
import SkillsStage from './SkillsStage.jsx'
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

// One sheet of paper: heading on the left, her popping up on the right, and
// the content on a torn page she stands behind.
function Sheet({ id, eyebrow, title, act, label, bare, children }) {
  return (
    <section id={id} className={`classic-section sheet sheet-${id}`}>
      <div className="sheet-head">
        <div className="sheet-heading">
          <Reveal className="section-eyebrow">{eyebrow}</Reveal>
          <Reveal as="h2" className="section-title">{title}</Reveal>
        </div>
        <Avatar act={act} label={label} floor={act === 'dhol' ? 610 : act === 'code' ? 528 : undefined} />
      </div>
      {bare ? children : <div className="leaf"><Reveal>{children}</Reveal></div>}
    </section>
  )
}

const twoLines = ([a, b]) => <>{a}<br />{b}</>

export default function ClassicMode({ onPlayGame, showBanner, onDismissBanner }) {
  const [scrolled, setScrolled] = useState(false)
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light')
  const downloadResume = useGameStore((s) => s.downloadResume)
  const heroRef = useRef(null)
  const bannerRef = useRef(null)
  const [bannerHeight, setBannerHeight] = useState(38)
  const viewWorkRef = useMagnetic()
  const getInTouchRef = useMagnetic()
  const resumeRef = useMagnetic()
  const playBtnRef = useMagnetic()

  // The banner wraps on narrow screens, so the menu sits below its real height.
  useEffect(() => {
    if (!showBanner) return
    const ro = new ResizeObserver(() => setBannerHeight(bannerRef.current?.offsetHeight ?? 0))
    ro.observe(bannerRef.current)
    return () => ro.disconnect()
  }, [showBanner])

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 50)
    }
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-tag', { y: 20, opacity: 0, duration: 0.6 })
        .from('.hero-name', { y: 40, opacity: 0, duration: 0.8 }, '-=0.4')
        .from('.hero-title', { y: 20, opacity: 0, duration: 0.6 }, '-=0.5')
        .from('.hero-bubble', { scale: 0, opacity: 0, duration: 0.5, ease: 'back.out(2)' }, '+=0.35')
        .from('.hero-ctas .btn', { y: 20, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.4')

      const leaving = { trigger: '.classic-hero', start: 'top top', end: 'bottom top', scrub: true }
      gsap.utils.toArray('.hero-star').forEach((el, i) => {
        gsap.to(el, { y: -80 - i * 45, rotation: i % 2 ? 160 : -160, ease: 'none', scrollTrigger: leaving })
      })
      gsap.to('.hero-copy', { yPercent: -14, ease: 'none', scrollTrigger: leaving })
    }, heroRef)
    return () => ctx.revert()
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
    localStorage.setItem('paper-theme', newTheme)
  }

  return (
    <div className="classic">
      <CustomCursor />
      <AishhChat />
      {showBanner && (
        <div className="mode-banner" role="banner" ref={bannerRef}>
          <span>There's a GTA-inspired game in here.</span>
          <button onClick={onPlayGame}>Try Game Mode</button>
          <button className="dismiss" onClick={onDismissBanner}>Not now</button>
        </div>
      )}

      <nav className={`classic-nav${scrolled ? ' scrolled' : ''}`} style={{ top: showBanner ? bannerHeight : 0 }}>
        <a href="#hero" className="nav-logo">AP.</a>
        <div className="nav-right">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}><a href={item.href}>{item.label}</a></li>
            ))}
          </ul>
          <div className="nav-actions">
            <a
              href={assetUrl(hero.resumeFile)}
              download
              onClick={() => downloadResume()}
              className="nav-resume-link"
            >
              ↓ Resume
            </a>
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button ref={playBtnRef} onClick={onPlayGame} className="nav-play">🎮 Play</button>
          </div>
        </div>
      </nav>

      <main>
      <section id="hero" className="classic-hero classic-section sheet sheet-hero" ref={heroRef}>
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`hero-star hero-star-${i}`} aria-hidden="true" />)}
        <div className="hero-copy">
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
        </div>
        <div className="hero-avatar">
          <span className="hero-bubble">Hi there!</span>
          <Avatar act="wave" label="Pixel-art Aishwarya waving hello" delay={0.5} />
        </div>
      </section>

      <Sheet id="about" eyebrow={sectionMeta.about.eyebrow} title={about.highlight} act="vibe" label="Aishwarya nodding along to music in headphones">
        <AboutContent />
      </Sheet>

      <Sheet id="experience" eyebrow={sectionMeta.experience.eyebrow} title={twoLines(sectionMeta.experience.title)} act="code" label="Aishwarya writing code on a laptop">
        <ExperienceContent />
      </Sheet>

      <ProjectsStage />

      <Sheet id="skills" eyebrow={sectionMeta.skills.eyebrow} title={twoLines(sectionMeta.skills.title)} act="juggle" label="Aishwarya juggling AI, LLM, RAG, MCP and Python" bare>
        <SkillsStage />
      </Sheet>

      <Sheet id="beyond" eyebrow={sectionMeta.beyond.eyebrow} title={twoLines(sectionMeta.beyond.title)} act="dhol" label="Aishwarya playing a dhol">
        <BeyondContent />
      </Sheet>

      <section id="contact" className="classic-section sheet sheet-contact">
        <StardustPhoto src={assetUrl(hero.photo)} alt="Aishwarya Pawar" size={150} />
        <Reveal as="h2" className="contact-big">
          {contact.headingLine1}<br />{contact.headingPrefix}<span>{contact.headingEmphasis}</span>
        </Reveal>
        <Reveal><ContactContent /></Reveal>
        <Avatar act="bye" label="Aishwarya throwing a paper plane" />
        <p className="footer-line">{contact.footer}</p>
      </section>
      </main>
    </div>
  )
}
