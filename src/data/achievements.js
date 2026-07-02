// Every achievement ties to a real action — no filler. XP is deliberately
// modest so leveling feels achievable in one ~5-10 minute visit.
export const XP = {
  ZONE_VISIT: 15,
  PROJECT_VIEW: 10,
  CERT_VIEW: 8,
  RESUME_DOWNLOAD: 25,
  CONTACT_CLICK: 10,
  EASTER_EGG: 20,
}

export const LEVELS = [
  { level: 1, title: 'Visitor', minXp: 0 },
  { level: 2, title: 'Explorer', minXp: 60 },
  { level: 3, title: "Recruiter's Favorite", minXp: 130 },
  { level: 4, title: 'Power User', minXp: 200 },
  { level: 5, title: 'Portfolio Completionist', minXp: 270 },
]

export function levelForXp(xp) {
  return [...LEVELS].reverse().find((l) => xp >= l.minXp) ?? LEVELS[0]
}

export const ACHIEVEMENTS = [
  { id: 'first_steps', label: 'First Steps', desc: 'Took your first steps into the world.' },
  { id: 'about_visited', label: 'Nice to Meet You', desc: 'Visited the About district.' },
  { id: 'experience_visited', label: 'On the Job', desc: 'Visited the Experience district.' },
  { id: 'projects_visited', label: 'Show and Tell', desc: 'Visited the Projects district.' },
  { id: 'skills_visited', label: 'Leveled Up', desc: 'Visited the Skills & Certifications district.' },
  { id: 'beyond_visited', label: 'More Than Code', desc: 'Visited the Beyond the Code district.' },
  { id: 'contact_visited', label: "Let's Talk", desc: 'Visited the Contact beacon.' },
  { id: 'all_projects_viewed', label: 'Full Portfolio Review', desc: 'Opened all 6 project kiosks.' },
  { id: 'all_certs_viewed', label: 'Credentialed', desc: 'Viewed all 5 certification badges.' },
  { id: 'resume_downloaded', label: 'Paper Trail', desc: 'Downloaded the resume.' },
  { id: 'fully_connected', label: 'Fully Connected', desc: 'Clicked email, LinkedIn, and GitHub.' },
  { id: 'easter_egg_found', label: 'Secret Found', desc: 'Found a hidden easter egg.' },
  { id: 'max_level', label: 'Portfolio Completionist', desc: 'Reached the max level.' },
]

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]))
