import { contact, hero } from '../../data/content.js'
import { assetUrl } from '../../utils/assetUrl.js'
import { useGameStore } from '../../state/useGameStore.js'

export default function ContactContent() {
  const clickContact = useGameStore((s) => s.clickContact)
  const downloadResume = useGameStore((s) => s.downloadResume)

  return (
    <div style={{ textAlign: 'center' }}>
      <p className="contact-sub">{contact.sub}</p>
      <div className="contact-links">
        {contact.links.map((link) => (
          <a
            key={link.id}
            href={link.href}
            target={link.href.startsWith('http') ? '_blank' : undefined}
            rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
            className="contact-link"
            onClick={() => clickContact(link.id)}
          >
            {link.label}
          </a>
        ))}
        <a
          href={assetUrl(hero.resumeFile)}
          download
          className="contact-link"
          onClick={() => downloadResume()}
        >
          ↓ Resume
        </a>
      </div>
    </div>
  )
}
