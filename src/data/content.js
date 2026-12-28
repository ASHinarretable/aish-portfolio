// Single source of truth for all portfolio copy.
// Consumed by both Game Mode (zone modals) and Classic Mode (section components).

export const hero = {
  tag: 'AI Engineer · Building AI Agents & Intelligent Systems',
  name: ['Aishwarya', 'Pawar.'],
  title:
    'I build LLM-powered agents, ship AI into production, and lead the DevSecOps that keeps it running — from capital markets platforms to open-source tools.',
  resumeFile: 'Aishwarya_P_Resume.pdf',
  photo: 'professionalme.png',
}

export const about = {
  eyebrow: 'About',
  highlight: 'I make AI work in production, not just in notebooks.',
  paragraphs: [
    'I\'m an AI engineer at <strong>Synechron</strong>, working across two systems for <strong>Mizuho Americas</strong> — the IG Syndicate investment platform and a Banking MMM analytics dashboard. I build end-to-end, from LLM pipelines and RAG systems to Angular frontends and test automation frameworks, debug legacy code, and lead DevOps/security operations.',
    'Before this, I interned at <strong>Schneider Electric</strong> where I automated document processing with NLP, cutting manual effort by 70%. I like systems that actually save people time.',
    'Outside of code — I\'ve led a college AR/VR club, played dhol in Dhol Tasha, performed in dance and drama, and launched a sustainable fashion venture upcycling denim. I contain multitudes.',
  ],
  chips: ['Python', 'LLMs', 'AWS', 'REST APIs', 'LangChain', 'RAG', 'FastAPI', 'Angular', 'Playwright'],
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
    role: 'AI Engineer',
    sub: 'Client: Mizuho Americas · Pune',
    description:
      'Maintained, debugged, and enhanced production applications while shipping new features based on business requirements. Led security and DevOps operations for the team.',
    projects: [
      {
        name: 'Development & Bug Fixes',
        bullets: [
          'Debugged and refactored poorly written AI-generated code from legacy systems, identifying root causes and implementing robust solutions in <strong>Python and Angular</strong>',
          'Shipped new features and critical bug fixes across multiple applications, deployed via <strong>Azure</strong> and orchestrated through <strong>Jenkins CI/CD</strong> pipelines',
          'Wrote and maintained <strong>Pytest</strong> test suites to ensure code quality and prevent regression in production environments',
        ],
      },
      {
        name: 'Security & DevOps Leadership',
        bullets: [
          'Owned end-to-end <strong>Jenkins pipeline management</strong> and automated security scanning for the engineering team',
          'Developed a real-time <strong>security operations dashboard</strong> tracking vulnerability status, risk levels, repository health, Jenkins pipeline status, and DevSecOps tickets (AVITs)',
          'Automated security scanning in CI/CD pipelines, reducing vulnerability detection and resolution time by <strong>70%</strong>',
        ],
      },
      {
        name: 'Operational Impact',
        bullets: [
          'Monitored and tracked security waivers and compliance metrics across projects and repositories',
          'Collaborated with the DevSecOps team to address critical vulnerabilities and maintain security posture',
        ],
      },
    ],
  },
  {
    id: 'schneider',
    company: 'Schneider Electric',
    date: 'Jun 2024 – Dec 2024',
    role: 'Data Analyst Intern',
    sub: 'Powai, Mumbai · Team of 8',
    description:
      'Developed AI-powered solutions to streamline data extraction, automate candidate screening, and enhance data analysis, contributing to improved efficiency and decision-making within the organization.',
    projects: [
      {
        name: 'Data Extraction from PDF to Excel',
        bullets: [
          'Developed a <strong>Python</strong> application using <strong>Streamlit</strong> for a user-friendly interface',
          'Employed <strong>Named Entity Recognition</strong> and NLP techniques to extract relevant data from PDF documents and organize it efficiently into Excel spreadsheets',
        ],
        tech: ['Python', 'Streamlit', 'NLP', 'NER', 'MS Excel'],
      },
      {
        name: 'GenAI Projects',
        bullets: [
          '<strong>Resume Chatbot</strong> — a conversational AI chatbot using LangChain and LLMs to interact with resumes, giving HR departments insights and automating candidate screening',
          '<strong>Excel Chatbot</strong> — an AI-powered chatbot to interact with CSV files, helping R&D teams explore data and derive actionable insights',
        ],
        tech: ['Python', 'LangChain', 'LLMs', 'ML Algorithms', 'Streamlit'],
      },
      {
        name: 'Analytics & Research',
        bullets: [
          '<strong>R&D Dashboard</strong> — built dynamic dashboards visualizing key business metrics from SQL and CSV, with filters and interactive charts',
          '<strong>Competitive Intelligence using AI</strong> — researched and gathered competitive information with AI-powered tools',
          '<strong>Sustainability Data Analysis</strong> — analyzed environmental impact and sustainability metrics',
          '<strong>Tableau-Integrated Chatbot</strong> — built conversational, more intuitive access to Tableau dashboards and insights',
        ],
        tech: ['Tableau', 'SQL'],
      },
    ],
  },
  {
    id: 'ieee',
    company: 'IEEE Bombay & Alhansat',
    date: 'Sep 2023 – Oct 2023',
    role: 'Full Stack Developer',
    sub: 'Remote · Team of 4',
    description:
      'Contributed to a web application that leverages AI and ML to extract images from various sources, working alongside Alhansat Solutions with a focus on frontend development in Svelte.',
    projects: [
      {
        name: 'Image Extraction Website (Svelte)',
        bullets: [
          'Developed a user-friendly interface using <strong>HTML, CSS, and JavaScript</strong>',
          'Implemented responsive design for cross-platform compatibility across devices and screen sizes',
          'Collaborated closely with UI/UX designers to bring their designs to life and ensure a seamless user experience',
          'Assisted with data models and database management (<strong>SQL</strong>) to support the image-extraction process',
          'Used <strong>BeautifulSoup</strong> web-scraping techniques to efficiently extract image URLs and metadata from web pages',
          'Wrote unit and integration tests to catch bugs early in the development process',
        ],
        tech: ['Microsoft SQL Server', 'Visual Studio', 'BeautifulSoup'],
      },
    ],
    functionalExpertise: ['Web Service Applications', 'Application Development', 'Graphic Design', 'Web Scraping'],
  },
]

// Project sections, in display order. Each project's `group` matches an id here.
export const projectGroups = [
  { id: 'current', title: 'Working on currently' },
  { id: 'open-source', title: 'Open source' },
  { id: 'previous', title: 'Previous projects' },
]

// `video.youtubeId`: paste the ID from a YouTube link (the part after v=) and the
// project modal embeds YouTube instead of the local clip in public/assets/demos/.
export const projects = [
  {
    id: 'vane',
    group: 'current',
    num: '01 / Voice Assistant · AI Agents',
    metric: '🎙️',
    name: 'Vane',
    status: 'Live, still building',
    desc: 'A personal assistant you can talk to. Say or type your day and Vane sorts it by what is urgent and important, then helps you keep up with your routines and calendar. AI processing is opt-in, and every action it takes in another app waits for your tap.',
    tags: ['Next.js', 'NestJS', 'PostgreSQL', 'pgvector', 'Gemini', 'MCP'],
    link: 'https://www.heyvane.in',
    linkLabel: 'Try Vane',
    screenshots: ['project-vane-1.jpg', 'project-vane-2.jpg', 'project-vane-3.jpg', 'project-vane-4.jpg'],
    video: { youtubeId: '', file: 'demos/vane.mp4' },
  },
  {
    id: 'esp32-s3',
    group: 'current',
    num: '02 / Hardware · Embedded',
    metric: '🔌',
    name: 'ESP32-S3',
    status: 'In progress',
    desc: 'A hardware project I’m building on a Waveshare ESP32-S3 board. It’s still in progress, so more on what it does soon.',
    tags: ['ESP32-S3', 'Waveshare', 'Embedded', 'Hardware'],
    screenshots: ['project-esp32-s3-1.jpg'],
  },
  {
    id: 'payguard',
    group: 'open-source',
    num: '03 / AI Agent Safety · Payments',
    metric: '🛡️',
    name: 'PayGuard',
    desc: 'An open-source safety proxy for AI agents that move money. It sits between the agent and the payment provider, and blocks or escalates refunds that should not happen. In a Razorpay test account, all 3 planted refund scams went to a human instead of being paid.',
    tags: ['Python', 'MCP', 'LLM Evals', 'Next.js', 'Open Source'],
    link: 'https://github.com/ASHinarretable/PayGuard',
    demo: { url: 'https://ashinarretable.github.io/PayGuard/', label: 'Live demo' },
    screenshots: ['project-payguard-1.jpg', 'project-payguard-2.jpg', 'project-payguard-3.jpg', 'project-payguard-4.jpg'],
    video: { youtubeId: '', file: 'demos/payguard.mp4' },
  },
  {
    id: 'bappa-check',
    group: 'open-source',
    num: '04 / Developer Tool · Python',
    metric: '🙏',
    name: 'bappa-check',
    desc: 'An open-source pre-commit checker that catches leaked secrets, merge conflicts, syntax errors and debug leftovers. Clean code gets a blessing from an animated ASCII Ganesha. Published on PyPI.',
    tags: ['Python', 'CLI', 'Git Hooks', 'PyPI', 'Open Source'],
    link: 'https://github.com/ASHinarretable/bappa-check',
    demo: { url: 'https://pypi.org/project/bappa-check/', label: 'PyPI' },
    screenshots: ['project-bappa-check-1.jpg', 'project-bappa-check-2.jpg', 'project-bappa-check-3.jpg'],
    video: { youtubeId: '', file: 'demos/bappa-check.mp4' },
  },
  {
    id: 'jobfit',
    group: 'previous',
    num: '05 / Multi-Agent · LLM Orchestration',
    metric: '7',
    name: 'JobFit',
    desc: 'AI resume tailoring & job-hunt platform — rewrites resumes and re-scores them live. 7 LLM agents orchestrated through a LangGraph state machine with parallel parsing, provider failover, and response caching; job data pulled via Greenhouse/Lever APIs. Runs at $0 infrastructure cost.',
    tags: ['LangGraph', 'Multi-Agent', 'FastAPI', 'React', 'Supabase'],
    link: 'https://github.com/ASHinarretable/JobFit/tree/main',
    screenshots: ['project-jobfit-1.jpg', 'project-jobfit-2.jpg', 'project-jobfit-3.jpg', 'project-jobfit-4.jpg'],
    video: { note: 'Shown with sample data', youtubeId: '', file: 'demos/jobfit.mp4' },
  },
  {
    id: 'vajra',
    group: 'previous',
    num: '06 / Real-Time Data · Fraud Detection',
    metric: '<50ms',
    name: 'Vajra',
    desc: 'Real-time UPI payment analytics & fraud detection platform — a streaming pipeline (Python → Kafka → PostgreSQL) tested against 46,390+ transactions with 99.8% data quality and sub-50ms latency. Orchestrated with Airflow, containerized with Docker.',
    tags: ['Python', 'Kafka', 'PostgreSQL', 'Airflow', 'Grafana', 'Metabase', 'Docker'],
    link: 'https://github.com/ASHinarretable/Vajra',
    screenshots: ['project-vajra-1.jpg', 'project-vajra-2.jpg', 'project-vajra-3.jpg', 'project-vajra-4.jpg', 'project-vajra-5.jpg', 'project-vajra-6.jpg', 'project-vajra-7.jpg', 'project-vajra-8.jpg'],
    video: { note: 'Platform screens are recreated, with sample data', youtubeId: '', file: 'demos/vajra.mp4' },
  },
  {
    id: 'visual-alchemy',
    group: 'previous',
    num: '07 / Computer Vision',
    metric: 'CV',
    name: 'Visual Alchemy',
    desc: 'Computer vision pipeline enhancing monocular videos with depth-based effects — parallax, lighting, blur, and anaglyph 3D conversion. Deployed as a Streamlit web app.',
    tags: ['OpenCV', 'Depth Estimation', 'Streamlit', 'Python'],
    link: 'https://github.com/ASHinarretable/Visual-Alchemy',
    screenshots: ['project-visual-alchemy-1.jpg', 'project-visual-alchemy-2.jpg', 'project-visual-alchemy-3.jpg'],
    video: { youtubeId: '', file: 'demos/visual-alchemy.mp4' },
  },
  {
    id: 'water-reminder',
    group: 'previous',
    num: '08 / Mobile · Health',
    metric: '💧',
    name: 'Water Reminder',
    desc: 'Cross-platform mobile app to track daily water intake with smart reminders. Built with React Native frontend and Express.js backend with push notification scheduling.',
    tags: ['React Native', 'Express.js', 'Push Notifications', 'Node.js'],
    link: 'https://github.com/ASHinarretable/AquaRing',
    screenshots: ['project-water-reminder-1.jpg', 'project-water-reminder-2.jpg', 'project-water-reminder-3.jpg'],
    video: { youtubeId: '', file: 'demos/water-reminder.mp4' },
  },
]

export const skills = {
  groups: [
    {
      title: 'Languages & Frameworks',
      tags: ['Python', 'Java', 'Spring Boot', 'FastAPI', 'Node.js', 'Angular', 'React', 'React Native', 'Svelte', 'Express.js', 'JavaScript', 'SQL', 'HTML / CSS'],
    },
    {
      title: 'AI & LLM Systems',
      tags: ['LLMs', 'LangChain', 'RAG', 'Multi-Agent Orchestration', 'NLP', 'Pinecone', 'spaCy', 'OpenAI API'],
    },
    {
      title: 'Cloud & DevOps',
      tags: ['AWS', 'Azure', 'Docker', 'Kubernetes', 'GitLab CI/CD', 'Git', 'Jenkins'],
    },
    {
      title: 'Data & Automation',
      tags: ['REST API Design', 'Kafka', 'Airflow', 'Snowflake', 'Tableau'],
    },
    {
      title: 'Testing & Practices',
      tags: ['Playwright', 'Pytest', 'Agile / Scrum', 'Jira', 'Test Automation'],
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
    },
    {
      id: 'claude-architect',
      name: 'Claude Architect – Professional',
      org: 'Anthropic',
      url: 'https://www.credly.com/badges/4c09af0c-ed4e-46f9-bf45-521989a0879d/public_url',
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
  projects: { eyebrow: 'Projects', title: ['What I\'ve', 'built (beyond the day job).'] },
  skills: { eyebrow: 'Skills & Certifications', title: ['What I work', 'with.'] },
  beyond: { eyebrow: 'Beyond the Code', title: ['The rest', 'of me.'] },
  contact: { eyebrow: 'Contact', title: null },
}

export const contact = {
  headingLine1: 'Let\'s build',
  headingPrefix: 'something ',
  headingEmphasis: 'real.',
  sub: 'Open to complex problems, AI solutions and anything interesting.',
  links: [
    { id: 'email', label: 'Email', href: 'mailto:aishwaryapawar3082002@gmail.com' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/aishwarya-pawar-7057aish2002' },
    { id: 'github', label: 'GitHub', href: 'https://github.com/ASHinarretable' },
  ],
  footer: `© ${new Date().getFullYear()} Aishwarya Pawar. All rights reserved.`,
}
