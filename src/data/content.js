// Single source of truth for all portfolio copy.
// Consumed by both Game Mode (zone modals) and Classic Mode (section components).

export const hero = {
  tag: 'AI/ML Engineer · Pune, India',
  name: ['Aishwarya', 'Pawar.'],
  title:
    'Building intelligent systems that reduce friction — from capital markets platforms to LLM-powered tools.',
  resumeFile: 'Aishwarya_P_Resume.pdf',
}

export const about = {
  eyebrow: 'About',
  highlight: 'I make AI work in production, not just in notebooks.',
  paragraphs: [
    'I\'m a software engineer at <strong>Synechron</strong>, working on a live investment-grade bond syndication platform for <strong>Mizuho Americas</strong>. I build things end-to-end — from LLM pipelines and RAG systems to Angular frontends and test automation frameworks.',
    'Before this, I interned at <strong>Schneider Electric</strong> where I automated document processing with NLP, cutting manual effort by 70%. I like systems that actually save people time.',
    'Outside of code — I\'ve led a college AR/VR club, played dhol in Dhol Tasha, performed in dance and drama, and launched a sustainable fashion venture upcycling denim. I contain multitudes.',
  ],
  chips: ['Python', 'LangChain', 'RAG', 'FastAPI', 'Angular', 'Playwright', 'React Native', 'Svelte', 'NLP'],
  photos: [
    { src: 'portfolio_me1.jpg', alt: 'Aishwarya Pawar, portrait photo 1' },
    { src: 'portfolio_me2.jpg', alt: 'Aishwarya Pawar, portrait photo 2' },
    { src: 'portfolio_me3.jpg', alt: 'Aishwarya Pawar, portrait photo 3' },
  ],
  badge: {
    name: 'Aishwarya Pawar',
    detail: 'B.Tech · MKSSS Cummins College · 2025',
  },
}

export const experience = [
  {
    id: 'synechron',
    company: 'Synechron',
    date: 'Jun 2025 – Present',
    role: 'Software Engineer — AI & Full Stack',
    sub: 'Client: Mizuho Americas · Pune',
    bullets: [
      'Maintained <strong>99.9% uptime</strong> on a live investment-grade bond syndication platform supporting real-time capital markets operations',
      'Shipped full-stack features across <strong>Python, Node.js, Angular</strong> in bi-weekly sprints, cutting delivery time by ~20%',
      'Built a <strong>Playwright + Pytest</strong> test automation framework achieving 93% coverage and 40% fewer regression defects',
      'Developed a Python pipeline to auto-generate PowerPoint reports — eliminated <strong>8+ hours</strong> of manual effort per weekly cycle',
    ],
  },
  {
    id: 'schneider',
    company: 'Schneider Electric',
    date: 'Jun 2024 – Dec 2024',
    role: 'Data Analyst Intern',
    sub: 'Mumbai',
    bullets: [
      'Deployed an automated <strong>PDF-to-Excel extraction pipeline</strong> using NLP/NER, cutting manual effort by 70% and tripling throughput',
      'Built an <strong>LLM + LangChain chatbot</strong> for internal query resolution — 65% faster response time, deflecting ~30 requests weekly',
    ],
  },
  {
    id: 'ieee',
    company: 'IEEE Bombay & Alhansat',
    date: 'Short-term internship',
    role: 'Frontend Intern',
    sub: 'Remote',
    bullets: [
      'Built an <strong>image extractor website</strong> using Svelte, enabling users to extract and download images from web pages',
      'Gained hands-on experience with <strong>Svelte\'s reactive architecture</strong> and component-driven frontend development',
    ],
  },
]

export const projects = [
  {
    id: 'visual-alchemy',
    num: '01 / Computer Vision',
    metric: 'CV',
    name: 'Visual Alchemy',
    desc: 'Computer vision pipeline enhancing monocular videos with depth-based effects — parallax, lighting, blur, and anaglyph 3D conversion. Deployed as a Streamlit web app.',
    tags: ['OpenCV', 'Depth Estimation', 'Streamlit', 'Python'],
    link: 'https://github.com/ASHinarretable/Visual-Alchemy',
  },
  {
    id: 'water-reminder',
    num: '02 / Mobile · Health',
    metric: '💧',
    name: 'Water Reminder',
    desc: 'Cross-platform mobile app to track daily water intake with smart reminders. Built with React Native frontend and Express.js backend with push notification scheduling.',
    tags: ['React Native', 'Express.js', 'Push Notifications', 'Node.js'],
    link: 'https://github.com/ASHinarretable/AquaRing',
  },
  {
    id: 'image-extractor',
    num: '03 / Web · Svelte',
    metric: '⚡',
    name: 'Image Extractor',
    desc: 'Web tool built with Svelte that extracts and downloads all images from any web page URL. Built during IEEE Bombay × Alhansat internship.',
    tags: ['Svelte', 'Web Scraping', 'IEEE Internship'],
    link: 'https://github.com/ASHinarretable/Devstar_img.extractor',
  },
  {
    id: 'resume-analyzer',
    num: '04 / NLP + LLM',
    metric: '89%',
    name: 'Resume Analyzer',
    desc: 'NLP + LLM resume parser using spaCy and LangChain achieving 89% accuracy on skill extraction. FastAPI backend with React frontend for real-time analysis.',
    tags: ['LangChain', 'spaCy', 'FastAPI', 'React'],
    link: 'https://github.com/ASHinarretable/JobFit',
  },
  {
    id: 'multi-bank',
    num: '05 / DSA · Java',
    metric: '🥇',
    name: 'Multi-Bank Management',
    desc: 'Custom stack-based data structure in Java with O(log n) transaction processing. Won 1st place at Annual DSA Competition among 75+ teams.',
    tags: ['Java', 'Data Structures', 'O(log n)', 'Competition'],
    link: 'https://github.com/ASHinarretable/Buffer',
  },
  {
    id: 'denigen',
    num: '06 / Fashion · Web',
    metric: '♻️',
    name: 'Denigen — Denim Reimagined',
    desc: 'Web platform for a sustainable denim upcycling venture — showcasing reimagined fashion pieces made from repurposed jeans. Bridges entrepreneurship, sustainability, and design.',
    tags: ['Sustainability', 'Fashion Tech', 'Web', 'Upcycling'],
    link: 'https://github.com/ASHinarretable/denigen-denim-reimagined',
  },
]

export const skills = {
  groups: [
    {
      title: 'AI & Data',
      tags: ['Python', 'LangChain', 'RAG', 'NLP', 'LLMs', 'FastAPI', 'Pinecone', 'SQL', 'Snowflake', 'OpenAI API', 'spaCy'],
    },
    {
      title: 'Full Stack & Mobile',
      tags: ['Angular', 'React', 'React Native', 'Svelte', 'Node.js', 'Express.js', 'REST APIs', 'HTML / CSS', 'JavaScript'],
    },
    {
      title: 'Testing & DevOps',
      tags: ['Playwright', 'Pytest', 'Docker', 'Git', 'GitLab CI/CD', 'Azure', 'Jenkins'],
    },
  ],
  certs: [
    {
      id: 'aws-ml-specialty',
      name: 'AWS ML – Specialty',
      org: 'Amazon Web Services',
      url: 'https://www.credly.com/badges/a9bb3369-2740-4ec3-b9ad-c97a7550d518/public_url',
      featured: true,
    },
    {
      id: 'aws-ml-associate',
      name: 'AWS ML – Associate',
      org: 'Amazon Web Services',
      url: 'https://www.credly.com/badges/3a781809-2f3b-49a0-bf76-8e70b5c67be4/public_url',
    },
    {
      id: 'aws-dev-associate',
      name: 'AWS Developer – Associate',
      org: 'Amazon Web Services',
      url: 'https://www.credly.com/badges/314935b3-9302-47a9-975c-d4687c08b604/public_url',
    },
    {
      id: 'gitlab-cicd',
      name: 'GitLab CI/CD Associate',
      org: 'GitLab',
      url: 'https://www.credly.com/badges/ad5a38a3-f263-4665-b25a-929daf9571ac/public_url',
    },
    {
      id: 'pcap',
      name: 'PCAP – Certified Associate in Python',
      org: 'Python Institute',
      url: 'https://www.credly.com/badges/dfdd22f6-b848-47de-b6a7-3ebda32a507e/public_url',
      wide: true,
    },
  ],
}

export const beyond = [
  {
    id: 'arvr-club',
    icon: '🥽',
    title: 'AR/VR Club — PR Head → Event Head',
    desc: 'Started as PR Head for the college AR/VR club, growing the community\'s presence and outreach. Later stepped up to Event Head, planning and running technical events and immersive experience showcases.',
    tags: ['Leadership', 'AR/VR', 'Event Management'],
    photo: { src: 'avatri_portfolio.JPG', alt: 'Aishwarya at an AR/VR club event' },
    wide: true,
  },
  {
    id: 'sustainable-fashion',
    icon: '🌿',
    title: 'Sustainable Fashion Venture',
    desc: 'Co-founded a denim upcycling initiative in college — transforming old jeans into new products. Combined creativity, sustainability, and entrepreneurship before entering tech.',
    tags: ['Entrepreneurship', 'Sustainability'],
  },
  {
    id: 'dhol-tasha',
    icon: '🥁',
    title: 'Dhol Tasha',
    desc: 'Played dhol in the traditional Dhol Tasha ensemble — a vibrant Pune cultural tradition performed during festivals. Rhythm, community, and a lot of noise.',
    tags: ['Music', 'Cultural'],
  },
  {
    id: 'dance-drama',
    icon: '💃',
    title: 'Dance, Drama & Fashion Show',
    desc: 'Active participant in college cultural events — performed in dance, drama productions, and fashion show. Engineers contain multitudes.',
    tags: ['Performing Arts'],
    photo: { src: 'dance_portfolio.JPG', alt: 'Aishwarya performing at a college dance event' },
  },
  {
    id: 'throwball',
    icon: '🏐',
    title: 'Throwball',
    desc: 'Played throwball representing the college. Teamwork, quick reflexes, and the kind of competitive energy that also helps in debugging production incidents at 2am.',
    tags: ['Sports', 'Team Player'],
  },
  {
    id: 'graduation',
    icon: '🎓',
    title: 'MKSSS Cummins College of Engineering',
    desc: 'Four years of building, breaking, and occasionally fixing things. B.Tech graduate, 2025. Cummins taught me to ship things that work and ask better questions.',
    tags: ['B.Tech 2025', 'Pune'],
    photo: { src: 'graduation_portfolio.JPG', alt: 'Aishwarya at her graduation ceremony' },
    wide: true,
  },
]

// Shared section chrome (eyebrow + title) used by both Classic Mode's
// section headers and Game Mode's zone modal headers.
export const sectionMeta = {
  about: { eyebrow: 'About', title: null },
  experience: { eyebrow: 'Experience', title: ['Where I\'ve', 'shipped work.'] },
  projects: { eyebrow: 'Projects', title: ['Things I\'ve', 'actually built.'] },
  skills: { eyebrow: 'Skills & Certifications', title: ['What I work', 'with.'] },
  beyond: { eyebrow: 'Beyond the Code', title: ['The rest', 'of me.'] },
  contact: { eyebrow: 'Contact', title: null },
}

export const contact = {
  headingLine1: 'Let\'s build',
  headingPrefix: 'something ',
  headingEmphasis: 'real.',
  sub: 'Open to AI/ML and full-stack engineering roles. Always up for interesting problems.',
  links: [
    { id: 'email', label: 'Email', href: 'mailto:aishwaryapawar3082002@gmail.com' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/aishwarya-pawar-7057aish2002' },
    { id: 'github', label: 'GitHub', href: 'https://github.com/ASHinarretable' },
  ],
  footer: 'Designed & built with intention · 2025',
}
