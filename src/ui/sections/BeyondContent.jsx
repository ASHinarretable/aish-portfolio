import { beyond } from '../../data/content.js'
import { assetUrl } from '../../utils/assetUrl.js'

export default function BeyondContent() {
  const row1 = beyond.slice(0, 3)
  const row2 = beyond.slice(3)

  const renderCard = (card) => (
    <div className={`beyond-card${card.wide ? ' wide' : ''}`} key={card.id}>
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

  return (
    <div>
      <div className="beyond-grid">{row1.map(renderCard)}</div>
      <div className="beyond-grid" style={{ marginTop: '1.5px' }}>{row2.map(renderCard)}</div>
    </div>
  )
}
