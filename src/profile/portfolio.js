/**
 * @file portfolio.js
 * @description Single source of truth for Sarthak Mangesh Mandhare's portfolio.
 * Pure JavaScript — professional and academic terminology throughout.
 */

export const PERSON = {
  name: 'Sarthak Mangesh Mandhare',
  shortName: 'Sarthak Mandhare',
  givenName: 'Sarthak',
  middleName: 'Mangesh',
  familyName: 'Mandhare',
  initials: 'SM',
  role: 'Full-Stack Software Developer',
  roleLabel: 'FULL-STACK SOFTWARE DEVELOPER',
  specialty: 'Frontend Engineering & Applied AI',
  intro:
    'Software developer specializing in frontend engineering and applied AI systems with React, TypeScript, and Node.js. Experienced in delivering full-stack web applications—including a live production deployment on Vercel—and completing two AICTE virtual internships focused on Google Gemini API integration.',
  location: 'Dombivli, Mumbai, Maharashtra, India',
  shortLocation: 'Dombivli, Mumbai',
  year: '2026',
  copyright: '© 2026 Sarthak Mangesh Mandhare · Full-Stack Software Developer',
};

export const PORTRAIT = {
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
    label: 'Production App (Vercel)',
    icon: 'globe',
  },
  {
    id: 'apps',
    count: 2,
    display: '2',
    label: 'Full-Stack Applications',
    icon: 'layers',
  },
  {
    id: 'internships',
    count: 2,
    display: '2',
    label: 'AICTE Internships',
    icon: 'spark',
  },
  {
    id: 'tests',
    count: 247,
    display: '247',
    label: 'Automated Tests',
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
    context: 'Academic Capstone · Source Repository',
    year: '2026',
    description:
      'AI-assisted symptom triage powered by Gemini Flash with age-aware and emergency fallback rules, practitioner search across 19 Mumbai railway stations (52 sample profiles), appointment scheduling, digital prescriptions, and an Emergency Health Passport. Verified by 247 automated tests across 33 test suites.',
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
        label: 'Source Code',
        href: 'https://github.com/SarthakMandhare34/New-LifeLink-Smart-Healthcare-Assistance-Platform',
        kind: 'external',
      },
    ],
  },
  {
    id: 'luminahub',
    num: '02',
    title: 'LuminaHub',
    subtitle: 'Automated Assignment Evaluation Platform',
    type: 'Applied AI System',
    context: 'IBM SkillsBuild · AICTE Virtual Internship',
    year: '2026',
    description:
      'Evaluates student submissions, identifies conceptual gaps, and generates targeted follow-up exercises. Includes an instructor analytics dashboard for tracking cohort mastery, prototyped and validated in Google AI Studio during a 6-week internship.',
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'Gemini API', 'Google AI Studio'],
    mockup: 'luminahub',
    image: '/images/projects/luminahub.png',
    imageWidth: 1408,
    imageHeight: 872,
    imageAlt: 'LuminaHub assignment evaluation interface',
    links: [
      {
        label: 'Source Code',
        href: 'https://github.com/SarthakMandhare34/lumina-hub-',
        kind: 'external',
      },
      {
        label: 'View Certificate',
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
    subtitle: 'MBTI Personality Assessment Platform',
    type: 'Full-Stack Web Application',
    context: 'Collaborative Project · Live on Vercel',
    year: '2025',
    description:
      'Led frontend engineering for a collaborative MBTI personality assessment platform. Built five responsive views using HTML5, CSS3, and JavaScript, featuring a slide-based questionnaire, percentage trait breakdowns, adaptive light and dark themes, and an interactive HTML5 Canvas backdrop integrated with a Node.js, Express, and MongoDB API.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express', 'MongoDB'],
    mockup: 'knowthyself',
    image: '/images/projects/knowthyself.png',
    imageWidth: 1167,
    imageHeight: 825,
    imageAlt: 'KnowThySelf personality assessment interface',
    links: [
      {
        label: 'Live Application',
        href: 'https://knowthyself-frontend-eight.vercel.app/home.html',
        kind: 'external',
      },
      {
        label: 'Frontend Repository',
        href: 'https://github.com/shubhra-1337/KnowThySelf_CE_Frontend',
        kind: 'external',
      },
      {
        label: 'Backend Repository',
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
    type: 'Applied AI System',
    context: 'Lenovo LEAP · AICTE Virtual Internship',
    year: '2026',
    description:
      'Engineered the React, TypeScript, and Vite frontend for heat-risk assessments, hydration planning, symptom screening, and emergency guidance. Evaluated Gemini API prompt robustness against ambiguous and incomplete user inputs during a 6-week internship.',
    stack: ['React', 'TypeScript', 'Vite', 'Gemini API', 'Prompt Engineering'],
    mockup: 'heatsafe',
    links: [
      {
        label: 'Source Code',
        href: 'https://github.com/SarthakMandhare34/Heat-safe',
        kind: 'external',
      },
      {
        label: 'View Certificate',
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
    title: 'Frontend Engineering',
    items: ['React.js', 'HTML5', 'CSS3', 'Responsive Design', 'UI/UX'],
  },
  {
    num: '03',
    title: 'Backend & APIs',
    items: ['Node.js', 'Express.js', 'REST APIs', 'tRPC', 'SSE'],
  },
  {
    num: '04',
    title: 'Databases & ORM',
    items: ['MySQL', 'MongoDB', 'Drizzle ORM'],
  },
  {
    num: '05',
    title: 'Applied AI',
    items: [
      'Google Gemini API',
      'Prompt Engineering',
      'AI Integration',
      'Google AI Studio',
    ],
  },
  {
    num: '06',
    title: 'Quality & Testing',
    items: ['Unit Testing', 'Integration Testing', 'Test Mocking'],
  },
  {
    num: '07',
    title: 'Tooling & Deployment',
    items: ['Git', 'GitHub', 'npm', 'Render', 'Vercel'],
  },
  {
    num: '08',
    title: 'Security & Auth',
    items: ['OAuth 2.0', 'Session-based Authentication'],
  },
];

export const JOURNEY = [
  {
    id: 'bsc-cs',
    period: 'In Progress · Expected 2027',
    title: 'B.Sc. in Computer Science',
    subtitle: "Keraleeya Samajam's Model College (Autonomous), Dombivli, Mumbai",
    note: '6th Semester · Cumulative GPA: 6.95 / 10',
    meta: 'Languages: English (Fluent), Hindi (Fluent), Marathi (Native)',
    certificate: null,
  },
  {
    id: 'ibm-skillsbuild',
    period: 'June – July 2026 · 6 Weeks',
    title: 'IBM SkillsBuild Virtual Internship',
    subtitle: 'AICTE · BharatCares · AI Automation & Intelligent Solutions',
    note: 'Completed a 6-week virtual internship focused on AI automation and intelligent web solutions, delivered by BharatCares in partnership with AICTE and IBM SkillsBuild.',
    meta: 'Certificate ID: BHIBMAC04046',
    certificate: {
      label: 'View Certificate',
      downloadLabel: 'Download PDF',
      href: '/certificates/IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
      title: 'IBM SkillsBuild Certificate',
      filename: 'IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
    },
  },
  {
    id: 'lenovo-leap',
    period: 'June – July 2026 · 6 Weeks',
    title: 'Lenovo LEAP Virtual Internship',
    subtitle: 'AICTE · BharatCares · Generative AI & Agentic Systems Engineering',
    note: 'Completed a 6-week virtual internship in Generative AI and Agentic Systems Engineering under the Lenovo LEAP NextGen Scholar Program with BharatCares and AICTE.',
    meta: 'Credential ID: 6302092 · Issued 24/07/2026',
    certificate: {
      label: 'View Certificate',
      downloadLabel: 'Download PDF',
      href: '/certificates/Lenovo_LEAP_Certificate_6302092.pdf',
      title: 'Lenovo LEAP Certificate',
      filename: 'Lenovo_LEAP_Certificate_6302092.pdf',
    },
  },
];

export const CONTACT = {
  availabilityNote:
    'Available for software engineering roles (on-site, hybrid, or remote) and applied AI projects.',
  email: 'sarthakmandhare34@gmail.com',
  mailtoUrl: 'mailto:sarthakmandhare34@gmail.com',
  gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=sarthakmandhare34@gmail.com',
  emailNote: 'Typical response time: within 24 hours',
  phoneDisplay: '+91 93263 97599',
  phoneHref: 'tel:+919326397599',
  phoneRaw: '+919326397599',
  phoneNote: 'India Standard Time (IST, UTC+5:30)',
  githubUrl: 'https://github.com/SarthakMandhare34',
  githubHandle: '@SarthakMandhare34',
  linkedinUrl: 'https://www.linkedin.com/in/sarthak-mandhare-8a6730377',
  location: 'Dombivli, Mumbai, Maharashtra, India',
  locationNote: 'Open to on-site, hybrid, and remote opportunities',
};

export const RESUME = {
  url: '/Sarthak_Mandhare_Resume.pdf',
  filename: 'Sarthak_Mandhare_Resume.pdf',
  title: 'Curriculum Vitae — Sarthak Mandhare',
};
