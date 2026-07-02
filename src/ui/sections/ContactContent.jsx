import { contact } from '../../data/content.js'

export default function ContactContent() {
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
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  )
}
