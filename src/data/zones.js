// World markers: each is one walkable building/kiosk/monument placed in
// the overworld. Several markers can share the same zoneId (e.g. all 3
// Experience Row buildings open the same full experience modal); `itemId`
// lets Projects/Beyond markers open a focused single-item view.
export const ZONES = [
  { id: 'about-house', zoneId: 'about', x: 480, y: 360, texture: 'building-house', label: 'About' },

  { id: 'exp-synechron', zoneId: 'experience', x: 600, y: 170, texture: 'office-synechron', label: 'Synechron' },
  { id: 'exp-schneider', zoneId: 'experience', x: 680, y: 170, texture: 'office-schneider', label: 'Schneider Electric' },
  { id: 'exp-ieee', zoneId: 'experience', x: 760, y: 170, texture: 'office-ieee', label: 'IEEE Bombay & Alhansat' },

  { id: 'proj-vane', zoneId: 'projects', itemId: 'vane', x: 280, y: 520, texture: 'kiosk-vane', label: 'Vane' },
  { id: 'proj-payguard', zoneId: 'projects', itemId: 'payguard', x: 360, y: 520, texture: 'kiosk-payguard', label: 'PayGuard' },
  { id: 'proj-bappa-check', zoneId: 'projects', itemId: 'bappa-check', x: 440, y: 520, texture: 'kiosk-bappa-check', label: 'bappa-check' },
  { id: 'proj-jobfit', zoneId: 'projects', itemId: 'jobfit', x: 280, y: 600, texture: 'kiosk-jobfit', label: 'JobFit' },
  { id: 'proj-vajra', zoneId: 'projects', itemId: 'vajra', x: 360, y: 600, texture: 'kiosk-vajra', label: 'Vajra' },
  { id: 'proj-visual-alchemy', zoneId: 'projects', itemId: 'visual-alchemy', x: 440, y: 600, texture: 'kiosk-visual-alchemy', label: 'Visual Alchemy' },
  { id: 'proj-water-reminder', zoneId: 'projects', itemId: 'water-reminder', x: 360, y: 670, texture: 'kiosk-water-reminder', label: 'Water Reminder' },

  { id: 'skills-tower', zoneId: 'skills', x: 480, y: 100, texture: 'skills-tower', label: 'Skills & Certifications' },

  { id: 'beyond-arvr', zoneId: 'beyond', itemId: 'arvr-club', x: 120, y: 300, texture: 'monument-arvr', label: 'AR/VR Club' },
  { id: 'beyond-fashion', zoneId: 'beyond', itemId: 'sustainable-fashion', x: 190, y: 300, texture: 'monument-leaf', label: 'Sustainable Fashion' },
  { id: 'beyond-dhol', zoneId: 'beyond', itemId: 'dhol-tasha', x: 260, y: 300, texture: 'monument-drum', label: 'Dhol Tasha' },
  { id: 'beyond-dance', zoneId: 'beyond', itemId: 'dance-drama', x: 120, y: 380, texture: 'monument-dance', label: 'Dance, Drama & Fashion Show' },
  { id: 'beyond-throwball', zoneId: 'beyond', itemId: 'throwball', x: 190, y: 380, texture: 'monument-ball', label: 'Throwball' },
  { id: 'beyond-graduation', zoneId: 'beyond', itemId: 'graduation', x: 260, y: 380, texture: 'monument-gradcap', label: 'Graduation' },

  { id: 'contact-beacon', zoneId: 'contact', x: 860, y: 640, texture: 'contact-beacon', label: 'Contact' },

  // Hidden easter egg — tucked in a far corner, off the paths between
  // districts, not part of the main navigation.
  { id: 'easter-egg', zoneId: 'easter-egg', x: 50, y: 690, texture: 'easter-egg-prop', label: '???' },
]
