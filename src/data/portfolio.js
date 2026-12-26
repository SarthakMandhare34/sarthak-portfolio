/**
 * @file portfolio.js
 * @description Single source of truth for Sarthak Mandhare's one-page portfolio.
 * Restored in simple, everyday English from 1623dda. Pure JavaScript — no TypeScript.
 */

export const PERSON = {
  name: 'Sarthak Mangesh Mandhare',
  shortName: 'Sarthak Mandhare',
  givenName: 'Sarthak',
  middleName: 'Mangesh',
  familyName: 'Mandhare',
  heroWord: 'PORTFOLIO',
  displayHeading: 'SARTHAK MANDHARE.',
  displayLines: ['SARTHAK', 'MANDHARE.'],
  initials: 'SM',
  role: 'Full-Stack Software Developer',
  roleLabel: 'FULL-STACK SOFTWARE DEVELOPER',
  specialty: 'Full-Stack (Frontend Focus) · AI',
  intro:
    'Full-stack developer focused on frontend, building AI-powered web apps with React, TypeScript, and Node.js. Built two full-stack apps—one live on Vercel—and finished two AICTE online internships using the Google Gemini API.',
  location: 'Dombivli, Mumbai, Maharashtra, India',
  shortLocation: 'Dombivli, Mumbai',
  year: '2026',
  copyright: '© 2026 Sarthak Mangesh Mandhare',
};

export const PORTRAIT = {
  sketchSrc: '/images/me-sketch.png',
  colorSrc: '/images/me-cutout.png',
  width: 1000,
  height: 1050,
  alt: 'Portrait of Sarthak Mangesh Mandhare',
};

export const STATS = [
  {
    id: 'vercel',
    count: 1,
    display: '1',
    label: 'Live Vercel app',
    icon: 'globe',
  },
  {
    id: 'apps',
    count: 2,
    display: '2',
    label: 'Full-stack apps',
    icon: 'layers',
  },
  {
    id: 'internships',
    count: 2,
    display: '2',
    label: 'AICTE internships',
    icon: 'spark',
  },
  {
    id: 'tests',
    count: 247,
    display: '247',
    label: 'Tests written',
    icon: 'checkShield',
  },
];

export const PROJECTS = [
  {
    id: 'lifelink',
    num: '01',
    title: 'LifeLink',
    subtitle: 'Smart Healthcare Assistance Platform',
    type: 'Full-Stack Healthcare',
    context: 'College Project · Healthcare · Source code only',
    year: '2026',
    description:
      'Symptom check with Gemini Flash and age or emergency backup rules, doctor search across 19 Mumbai railway stations (52 sample doctors), appointment booking, digital prescriptions, and an Emergency Health Passport. Checked by 247 automated tests in 33 test files.',
    stack: [
      'React',
      'TypeScript',
      'Node.js',
      'Express',
      'tRPC',
      'SSE',
      'Drizzle ORM',
      'MySQL',
      'Gemini AI',
    ],
    mockup: 'lifelink',
    image: '/images/projects/lifelink.png',
    imageWidth: 1533,
    imageHeight: 871,
    imageAlt: 'LifeLink healthcare platform interface',
    links: [
      {
        label: 'Source code',
        href: 'https://github.com/SarthakMandhare34/New-LifeLink-Smart-Healthcare-Assistance-Platform',
        kind: 'external',
      },
    ],
  },
  {
    id: 'luminahub',
    num: '02',
    title: 'LuminaHub',
    subtitle: 'Student Assignment Review Tool',
    type: 'AI Internship Project',
    context: 'IBM SkillsBuild · AICTE Internship',
    year: '2026',
    description:
      'Reviews student work, points out weak areas, and creates custom follow-up practice. Includes a teacher dashboard showing class progress, tested in Google AI Studio during a 6-week internship.',
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'Gemini API', 'Google AI Studio'],
    mockup: 'luminahub',
    image: '/images/projects/luminahub.png',
    imageWidth: 1408,
    imageHeight: 872,
    imageAlt: 'LuminaHub student assignment review interface',
    links: [
      {
        label: 'Source code',
        href: 'https://github.com/SarthakMandhare34/lumina-hub-',
        kind: 'external',
      },
      {
        label: 'View certificate',
        href: '/certificates/IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
        kind: 'pdf',
        title: 'IBM SkillsBuild Certificate',
        filename: 'IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
      },
    ],
  },
  {
    id: 'knowthyself',
    num: '03',
    title: 'KnowThySelf',
    subtitle: 'MBTI Assessment Platform',
    type: 'Full-Stack App',
    context: 'Group Project · Live on Vercel',
    year: '2025',
    description:
      'Frontend lead on a group project. Built all 5 frontend pages with HTML5, CSS3, and JavaScript, slide-based MBTI quiz, percent trait scores, mobile-friendly light and dark theme, and an interactive HTML5 Canvas background connected to a Node.js, Express, and MongoDB API.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express', 'MongoDB'],
    mockup: 'knowthyself',
    image: '/images/projects/knowthyself.png',
    imageWidth: 1167,
    imageHeight: 825,
    imageAlt: 'KnowThySelf personality assessment interface',
    links: [
      {
        label: 'Live site',
        href: 'https://knowthyself-frontend-eight.vercel.app/home.html',
        kind: 'external',
      },
      {
        label: 'Frontend repo',
        href: 'https://github.com/shubhra-1337/KnowThySelf_CE_Frontend',
        kind: 'external',
      },
      {
        label: 'Backend repo',
        href: 'https://github.com/shubhra-1337/KnowThySelf_CE_Backend',
        kind: 'external',
      },
    ],
  },
  {
    id: 'heatsafe',
    num: '04',
    title: 'HeatSafe AI',
    subtitle: 'Climate Heatwave Safety Assistant',
    type: 'AI Internship Project',
    context: 'Lenovo LEAP · AICTE Internship',
    year: '2026',
    description:
      'Built the React, TypeScript, and Vite frontend for heat-risk checks, water intake plans, symptom checks, and emergency tips. Tested Gemini API prompts using mixed, unclear, and missing answers during a 6-week internship.',
    stack: ['React', 'TypeScript', 'Vite', 'Gemini API', 'Prompt Engineering'],
    mockup: 'heatsafe',
    links: [
      {
        label: 'Source code',
        href: 'https://github.com/SarthakMandhare34/Heat-safe',
        kind: 'external',
      },
      {
        label: 'View certificate',
        href: '/certificates/Lenovo_LEAP_Certificate_6302092.pdf',
        kind: 'pdf',
        title: 'Lenovo LEAP Certificate',
        filename: 'Lenovo_LEAP_Certificate_6302092.pdf',
      },
    ],
  },
];

export const SKILLS = [
  {
    num: '01',
    title: 'Languages',
    items: ['TypeScript', 'JavaScript', 'Python', 'SQL'],
  },
  {
    num: '02',
    title: 'Frontend',
    items: ['React.js', 'HTML5', 'CSS3', 'Responsive Design', 'UI/UX'],
  },
  {
    num: '03',
    title: 'Backend',
    items: ['Node.js', 'Express.js', 'REST APIs', 'tRPC', 'SSE'],
  },
  {
    num: '04',
    title: 'Databases & ORM',
    items: ['MySQL', 'MongoDB', 'Drizzle ORM'],
  },
  {
    num: '05',
    title: 'AI Integration',
    items: [
      'Google Gemini API',
      'Prompt Engineering',
      'AI Integration',
      'Google AI Studio',
    ],
  },
  {
    num: '06',
    title: 'Testing',
    items: ['Unit Testing', 'Integration Testing', 'Test Mocking'],
  },
  {
    num: '07',
    title: 'Tools & Deployment',
    items: ['Git', 'GitHub', 'npm', 'Render', 'Vercel'],
  },
  {
    num: '08',
    title: 'Authentication',
    items: ['OAuth 2.0', 'Session-based Authentication'],
  },
];

export const JOURNEY = [
  {
    id: 'bsc-cs',
    period: 'Currently studying',
    title: 'B.Sc. in Computer Science',
    subtitle: "Keraleeya Samajam's Model College (Autonomous), Dombivli, Mumbai",
    note: '6th Semester · CGPA 6.95 / 10 · Expected 2027',
    meta: 'Spoken Languages: English (Fluent), Hindi (Fluent), Marathi (Native)',
    certificate: null,
  },
  {
    id: 'ibm-skillsbuild',
    period: '22 June–31 July 2026 · 6 weeks',
    title: 'IBM SkillsBuild Virtual Internship',
    subtitle: 'AICTE · BharatCares · IBM SkillsBuild · AI Automation & Intelligent Solutions',
    note: '6-week internship in AI Automation & Intelligent Solutions, run by BharatCares with AICTE and IBM SkillsBuild.',
    meta: 'Certificate ID: BHIBMAC04046',
    certificate: {
      label: 'View certificate',
      downloadLabel: 'Download PDF',
      href: '/certificates/IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
      title: 'IBM SkillsBuild Certificate',
      filename: 'IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
    },
  },
  {
    id: 'lenovo-leap',
    period: 'June–July 2026 · 6 weeks',
    title: 'Lenovo LEAP Virtual Internship',
    subtitle: 'AICTE · BharatCares · Lenovo LEAP · Generative AI & Agentic Systems Engineering',
    note: '6-week internship in Generative AI & Agentic Systems Engineering under the Lenovo LEAP NextGen Scholar Program, run by BharatCares with AICTE.',
    meta: 'Unique ID: 6302092 · Issued 24/07/2026',
    certificate: {
      label: 'View certificate',
      downloadLabel: 'Download PDF',
      href: '/certificates/Lenovo_LEAP_Certificate_6302092.pdf',
      title: 'Lenovo LEAP Certificate',
      filename: 'Lenovo_LEAP_Certificate_6302092.pdf',
    },
  },
];

export const CONTACT = {
  availabilityNote:
    'Open to on-site, hybrid, and remote developer roles, plus software and AI projects.',
  email: 'sarthakmandhare34@gmail.com',
  mailtoUrl: 'mailto:sarthakmandhare34@gmail.com',
  gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=sarthakmandhare34@gmail.com',
  emailNote: 'Usually replies within 24 hours',
  phoneDisplay: '+91 93263 97599',
  phoneHref: 'tel:+919326397599',
  phoneRaw: '+919326397599',
  phoneNote: 'India Standard Time (IST, UTC+5:30)',
  githubUrl: 'https://github.com/SarthakMandhare34',
  githubHandle: '@SarthakMandhare34',
  linkedinUrl: 'https://www.linkedin.com/in/sarthak-mandhare-8a6730377',
  location: 'Dombivli, Mumbai, Maharashtra, India',
  locationNote: 'Available for on-site, hybrid, and remote roles',
};

export const RESUME = {
  url: '/Sarthak_Mandhare_Resume.pdf',
  filename: 'Sarthak_Mandhare_Resume.pdf',
  title: 'Resume — Sarthak Mandhare',
};
