import { hero, about, experience, projects, skills, beyond, contact } from './content.js'

// ai.shh answers strictly from this site's own content data — never a
// live LLM call — so every answer is traceable to a field in content.js
// and it can't hallucinate a fact that isn't on the page.

function stripTags(html) {
  return html.replace(/<[^>]+>/g, '')
}

function bulletList(items) {
  return items.map((i) => `• ${stripTags(i)}`).join('\n')
}

const MAIN_CHIPS = ['About', 'Experience', 'Projects', 'Skills', 'Beyond', 'Contact']

// Static intents — things about the site/persona that aren't a single
// array in content.js (greetings, resume, meta questions about the site).
const STATIC_INTENTS = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'yo', 'sup', 'start', 'help'],
    respond: () => ({
      text: `Hey, I'm ai.shh — I answer straight from what's actually on this site, so I won't make things up. Ask about ${hero.name.join(' ')}'s experience, projects, skills, or how to reach her.`,
      chips: MAIN_CHIPS,
    }),
  },
  {
    id: 'about',
    keywords: ['about', 'who is', 'who are you', 'background', 'bio', 'intro', 'yourself'],
    respond: () => ({
      text: `${about.highlight}\n\n${stripTags(about.paragraphs[0])}\n\n${stripTags(about.paragraphs[1])}`,
      chips: ['Experience', 'Skills', 'Beyond the code'],
      scrollTo: 'about',
    }),
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'download'],
    respond: () => ({
      text: `You can download her resume right from the nav — the "↓ Resume" link at the top of the page.`,
      scrollTo: 'hero',
    }),
  },
  {
    id: 'contact',
    keywords: ['contact', 'reach', 'email', 'linkedin', 'github', 'hire', 'available', 'open to'],
    respond: () => ({
      text: `${contact.sub}\n\n${contact.links.map((l) => `${l.label}: ${l.href}`).join('\n')}`,
      scrollTo: 'contact',
    }),
  },
  {
    id: 'game-mode',
    keywords: ['game mode', 'game', 'phaser', 'space world', 'play', 'character', 'pixel'],
    respond: () => ({
      text: `There's a whole explorable pixel-art Game Mode — a space world where each section (About, Experience, Projects, Skills, Beyond, Contact) is a planet or station you walk up to. Use the "Play" button in the nav to switch. There's an XP/achievement system and a hidden easter egg too.`,
    }),
  },
  {
    id: 'site-tech',
    keywords: ['tech stack', 'built with', 'how was this site made', 'this site', 'this website'],
    respond: () => ({
      text: `This site itself: React + Vite, Phaser for Game Mode, Zustand for state, GSAP + Lenis for animation/scroll, and hand-authored pixel art rendered straight onto canvas — no image files for the sprites.`,
    }),
  },
]

// Data-driven intents — generated from content.js arrays so adding a
// project, job, or skill to content.js automatically teaches ai.shh
// about it with no extra code.

const experienceIntents = experience.map((e) => ({
  id: `exp-${e.id}`,
  keywords: [e.company.toLowerCase(), e.role.toLowerCase()],
  respond: () => ({
    text: `${e.role} — ${e.company} (${e.date})\n${e.sub}\n\n${bulletList(e.bullets ?? e.projects.flatMap((p) => p.bullets))}`,
    chips: ['Other roles', 'Projects'],
    scrollTo: 'experience',
  }),
}))

const experienceOverviewIntent = {
  id: 'experience-overview',
  keywords: ['experience', 'work history', 'job history', 'career', 'roles', 'other roles'],
  respond: () => ({
    text: `Experience:\n\n${experience.map((e) => `${e.role} — ${e.company} (${e.date})`).join('\n')}\n\nAsk about a specific one, e.g. "tell me about Synechron".`,
    chips: experience.map((e) => e.company),
    scrollTo: 'experience',
  }),
}

const projectIntents = projects.map((p) => ({
  id: `proj-${p.id}`,
  keywords: [p.name.toLowerCase(), ...p.name.toLowerCase().split(/\s+/)],
  respond: () => ({
    text: `${p.name} (${p.num})${p.status ? `\nStatus: ${p.status}` : ''}\n${p.desc}\n\nTags: ${p.tags.join(', ')}${p.link ? `\n${p.linkLabel ?? 'Repo'}: ${p.link}` : ''}`,
    chips: ['Other projects'],
    scrollTo: 'projects',
  }),
}))

const projectsOverviewIntent = {
  id: 'projects-overview',
  keywords: ['project', 'projects', 'built', 'other projects', 'portfolio project'],
  respond: () => ({
    text: `Projects:\n\n${projects.map((p) => `${p.name} — ${p.desc.split('.')[0]}.`).join('\n')}\n\nAsk about any by name for details.`,
    chips: projects.map((p) => p.name),
    scrollTo: 'projects',
  }),
}

const skillsOverviewIntent = {
  id: 'skills-overview',
  keywords: ['skill', 'skills', 'tech', 'technologies', 'stack', 'certification', 'certifications', 'certs'],
  respond: () => ({
    text: `${skills.groups.map((g) => `${g.title}: ${g.tags.join(', ')}`).join('\n\n')}\n\nCertifications: ${skills.certs.map((c) => c.name).join(', ')}.`,
    chips: ['Certifications', 'Experience'],
    scrollTo: 'skills',
  }),
}

const skillGroupIntents = skills.groups.map((g) => ({
  id: `skillgroup-${g.title}`,
  keywords: [g.title.toLowerCase()],
  respond: () => ({
    text: `${g.title}: ${g.tags.join(', ')}`,
    scrollTo: 'skills',
  }),
}))

const certsIntent = {
  id: 'certifications',
  keywords: ['certification', 'certifications', 'certs', 'aws', 'credly'],
  respond: () => ({
    text: skills.certs.map((c) => `${c.name} — ${c.org}`).join('\n'),
    scrollTo: 'skills',
  }),
}

const beyondIntents = beyond.map((b) => ({
  id: `beyond-${b.id}`,
  keywords: [b.title.toLowerCase(), ...b.tags.map((t) => t.toLowerCase())],
  respond: () => ({
    text: `${b.title}\n${b.desc}`,
    chips: ['More beyond the code'],
    scrollTo: 'beyond',
  }),
}))

const beyondOverviewIntent = {
  id: 'beyond-overview',
  keywords: ['beyond', 'hobbies', 'outside of code', 'fun facts', 'more beyond the code', 'interests'],
  respond: () => ({
    text: `Beyond the code:\n\n${beyond.map((b) => `${b.icon} ${b.title}`).join('\n')}\n\nAsk about any of these by name.`,
    chips: beyond.map((b) => b.title),
    scrollTo: 'beyond',
  }),
}

const ALL_INTENTS = [
  ...STATIC_INTENTS,
  ...experienceIntents,
  experienceOverviewIntent,
  ...projectIntents,
  projectsOverviewIntent,
  ...skillGroupIntents,
  certsIntent,
  skillsOverviewIntent,
  ...beyondIntents,
  beyondOverviewIntent,
]

const FALLBACK = {
  text: `I don't have anything on that — I only answer from what's actually on this site. Try asking about her experience, projects, skills, or how to reach her.`,
  chips: MAIN_CHIPS,
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Word-boundary matching, not raw substring — otherwise short keywords
// like "yo" or "hi" false-positive inside "d(yo)u" or "t(hi)s" and hijack
// unrelated questions into the wrong intent.
function matchesKeyword(input, kw) {
  return new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i').test(input)
}

export function askAishh(rawInput) {
  const input = rawInput.toLowerCase().trim()
  if (!input) return FALLBACK

  let best = null
  let bestScore = 0
  for (const intent of ALL_INTENTS) {
    let score = 0
    for (const kw of intent.keywords) {
      if (matchesKeyword(input, kw)) score += kw.length
    }
    if (score > bestScore) {
      bestScore = score
      best = intent
    }
  }

  return best ? best.respond() : FALLBACK
}

export const SUGGESTED_CHIPS = MAIN_CHIPS
