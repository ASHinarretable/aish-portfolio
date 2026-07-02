import { beyond } from '../data/content.js'
import { assetUrl } from '../utils/assetUrl.js'

export default function BeyondDetail({ itemId }) {
  const card = beyond.find((b) => b.id === itemId)
  if (!card) return null

  return (
    <div className="beyond-card" style={{ position: 'static' }}>
      {card.photo && (
        <div className="beyond-media">
          <img src={assetUrl(card.photo.src)} alt={card.photo.alt} />
        </div>
      )}
      <div className="beyond-icon" aria-hidden="true">{card.icon}</div>
      <div className="beyond-title">{card.title}</div>
      <div className="beyond-desc">{card.desc}</div>
      <div>
        {card.tags.map((t) => (
          <span className="beyond-tag" key={t}>{t}</span>
        ))}
      </div>
    </div>
  )
}
