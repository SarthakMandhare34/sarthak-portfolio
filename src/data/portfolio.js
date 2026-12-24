/**
 * @file portfolio.js
 * @description Single source of truth for all factual portfolio copy, projects,
 * skills, education, internships, and links. Pure JavaScript data contract.
 */

export const PERSON = {
  name: 'Sarthak Mangesh Mandhare',
  shortName: 'Sarthak Mandhare',
  givenName: 'Sarthak',
  middleName: 'Mangesh',
  familyName: 'Mandhare',
  initials: 'SM',
  role: 'Full-Stack Software Developer',
  specialty: 'Full-Stack (Frontend Focus) · AI',
  location: 'Dombivli, Mumbai, Maharashtra, India',
  shortLocation: 'Dombivli, Mumbai',
  availability: 'Open to developer roles',
  availabilityNote:
    'Open to on-site, hybrid, and remote developer roles, plus software and AI projects.',
  year: '2026',
  edition: 'Portfolio · 2026',
  intro:
    'Full-stack developer focused on frontend, building AI-powered web apps with React, TypeScript, and Node.js. Built two full-stack apps—one live on Vercel—and finished two AICTE online internships using the Google Gemini API.',
};

export const CONTACT = {
  email: 'sarthakmandhare34@gmail.com',
  mailtoUrl: 'mailto:sarthakmandhare34@gmail.com',
  gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=sarthakmandhare34@gmail.com',
  responseNote: 'Usually replies within 24 hours',
  phoneDisplay: '+91 93263 97599',
  phoneHref: 'tel:+919326397599',
  phoneRaw: '+919326397599',
  githubUrl: 'https://github.com/SarthakMandhare34',
  githubHandle: 'SarthakMandhare34',
  linkedinUrl: 'https://www.linkedin.com/in/sarthak-mandhare-8a6730377',
  linkedinHandle: 'sarthak-mandhare-8a6730377',
};

export const RESUME = {
  url: '/Sarthak_Mandhare_Resume.pdf',
  filename: 'Sarthak_Mandhare_Resume.pdf',
  title: 'Resume — Sarthak Mandhare',
};

export const PORTRAIT = {
  src: '/images/sarthak.jpg',
  width: 1000,
  height: 1000,
  alt: 'Portrait of Sarthak Mangesh Mandhare',
  caption: 'Photo 01 — Sarthak Mandhare, Mumbai',
};

export const NAV_ITEMS = [
  { id: 'about', label: 'About', href: '#about', num: '01' },
  { id: 'work', label: 'Work', href: '#work', num: '02' },
  { id: 'practice', label: 'Skills', href: '#practice', num: '03' },
  { id: 'credentials', label: 'Education', href: '#credentials', num: '04' },
  { id: 'contact', label: 'Contact', href: '#contact', num: '05' },
];

export const WORK_FILTERS = [
  { id: 'all', label: 'All work' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'ai', label: 'AI Projects' },
];

export const PROJECTS = [
  {
    id: 'lifelink',
    num: '01',
    title: 'LifeLink',
    subtitle: 'Smart Healthcare Assistance Platform',
    category: 'fullstack',
    categoryLabel: 'Full-Stack App',
    context: 'College Project · Healthcare',
    availability: 'Source code only',
    image: '/images/projects/lifelink.png',
    imageWidth: 1533,
    imageHeight: 871,
    imageAlt: 'LifeLink healthcare platform interface',
    imageCaption: 'Image 01 — LifeLink symptom check and doctor search screen',
    summary:
      'Symptom check with Gemini Flash and age or emergency backup rules, location-based doctor search across 19 Mumbai railway stations, appointment booking, digital prescriptions, and an Emergency Health Passport.',
    detail: [
      'Built with a React and TypeScript frontend paired with a Node.js and Express backend using tRPC for type-safe API calls, Server-Sent Events (SSE) for real-time updates, and Drizzle ORM over MySQL.',
      'Uses Gemini Flash for guided symptom checks backed by safe age and emergency backup rules so key advice never relies only on an AI reply.',
      'Lists 52 sample doctors across 19 Mumbai railway stations along with appointment booking, digital prescriptions, and an Emergency Health Passport. Checked by 247 automated tests across 33 test files.',
    ],
    stack: [
      'React',
      'TypeScript',
      'Node.js',
      'Express',
      'MySQL',
      'Drizzle ORM',
      'Gemini AI',
      'tRPC',
      'SSE',
    ],
    metrics: [
      { value: '52', label: 'Sample doctors' },
      { value: '19', label: 'Railway stations' },
      { value: '247', label: 'Tests in 33 files' },
    ],
    links: [
      {
        label: 'Source code',
        href: 'https://github.com/SarthakMandhare34/New-LifeLink-Smart-Healthcare-Assistance-Platform',
        kind: 'external',
        primary: true,
      },
    ],
  },
  {
    id: 'luminahub',
    num: '02',
    title: 'LuminaHub',
    subtitle: 'Student Assignment Review Tool',
    category: 'ai',
    categoryLabel: 'AI Internship Project',
    context: 'IBM SkillsBuild · AICTE Internship',
    availability: 'Source code & certificate',
    image: '/images/projects/luminahub.png',
    imageWidth: 1408,
    imageHeight: 872,
    imageAlt: 'LuminaHub educational diagnostic pre-grader interface',
    imageCaption: 'Image 02 — LuminaHub review tool and class progress screen',
    summary:
      'Reviews student work, points out weak areas, and creates custom follow-up practice. Includes a teacher dashboard showing class progress, tested in Google AI Studio.',
    detail: [
      'Built during the 6-week IBM SkillsBuild virtual internship in AI Automation & Intelligent Solutions. Uses the Gemini API to review student work, highlight weak areas, and suggest focused follow-up practice.',
      'Connects the AI review flow with a React, TypeScript, Node.js, and Express app featuring a teacher dashboard showing class progress, tested in Google AI Studio.',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'Gemini API', 'Google AI Studio'],
    metrics: [
      { value: '6 wks', label: 'Internship project' },
      { value: 'AI', label: 'AI review' },
    ],
    links: [
      {
        label: 'Source code',
        href: 'https://github.com/SarthakMandhare34/lumina-hub-',
        kind: 'external',
        primary: true,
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
    category: 'fullstack',
    categoryLabel: 'Full-Stack App',
    context: 'Group Project · Live on Vercel',
    availability: 'Live on Vercel',
    image: '/images/projects/knowthyself.png',
    imageWidth: 1167,
    imageHeight: 825,
    imageAlt: 'KnowThySelf personality assessment interface',
    imageCaption: 'Image 03 — KnowThySelf quiz and score screen',
    summary:
      'Built all five frontend pages, slide-based quiz, percent trait scores, mobile-friendly light and dark theme, interactive background, and backend API setup.',
    detail: [
      'As the frontend lead on a group project, built all five pages with vanilla HTML5, CSS3, and JavaScript, including the slide-based MBTI quiz, percent trait scores, mobile-friendly light and dark layout, and an interactive HTML5 Canvas background.',
      'Connected the frontend with a Node.js, Express, and MongoDB backend API and put the site live on Vercel.',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express', 'MongoDB'],
    metrics: [
      { value: '5', label: 'Frontend pages' },
      { value: 'Live', label: 'Live on Vercel' },
    ],
    links: [
      {
        label: 'Live site',
        href: 'https://knowthyself-frontend-eight.vercel.app/home.html',
        kind: 'external',
        primary: true,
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
    category: 'ai',
    categoryLabel: 'AI Internship Project',
    context: 'Lenovo LEAP · AICTE Internship',
    availability: 'Source code & certificate',
    image: null,
    imageWidth: null,
    imageHeight: null,
    imageAlt: '',
    imageCaption: '',
    summary:
      'Built the React and TypeScript frontend for heat-risk checks, water intake plans, symptom checks, and emergency tips, with Gemini prompts tested using mixed and missing answers.',
    detail: [
      'Developed during the 6-week Lenovo LEAP virtual internship in Generative AI & Agentic Systems Engineering. Built the React, TypeScript, and Vite frontend covering heat-risk checks, water intake plans, symptom checks, and emergency tips.',
      'Focused prompt writing on working well even with missing details—testing Gemini prompts with mixed, unclear, and missing user answers.',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Gemini API', 'Prompt Engineering'],
    metrics: [
      { value: '6 wks', label: 'Internship project' },
      { value: 'Edge-case', label: 'Prompt testing' },
    ],
    links: [
      {
        label: 'Source code',
        href: 'https://github.com/SarthakMandhare34/Heat-safe',
        kind: 'external',
        primary: true,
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

export const ABOUT = {
  headline: 'Clear on the outside. Solid code inside.',
  lead:
    'I build full-stack web apps and useful AI tools with a focus on clear screens, clean code, and safe backup rules.',
  figures: [
    { value: '1', label: 'Live Vercel app' },
    { value: '2', label: 'Full-stack apps' },
    { value: '2', label: 'AICTE internships' },
    { value: '247', label: 'Tests written' },
  ],
  essays: [
    {
      num: 'I',
      key: 'profile',
      title: 'Profile',
      heading: 'Product-focused developer',
      body:
        'I enjoy turning hard problems into fast, clean web pages. Alongside my undergraduate degree in Mumbai, I have built full-stack projects—including one live deployment on Vercel—and built AI-assisted tools tested against tricky real-world cases.',
    },
    {
      num: 'II',
      key: 'engineering',
      title: 'Engineering',
      heading: 'Full-stack reliability',
      body:
        'I pair responsive React and TypeScript interfaces with typed Node.js and Express services over REST, tRPC, and SSE. Data is stored cleanly in MySQL and MongoDB with session and OAuth 2.0 authentication, backed by automated tests.',
    },
    {
      num: 'III',
      key: 'ai',
      title: 'Applied AI',
      heading: 'Practical AI integration',
      body:
        'Using the Google Gemini API and Google AI Studio, I design clear prompts with safe backup rules—making sure health checks, grading, and heat-safety tools stay reliable when answers are missing, unclear, or mixed.',
    },
  ],
};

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

export const EDUCATION = {
  degree: 'Bachelor of Science in Computer Science',
  shortDegree: 'B.Sc. in Computer Science',
  institution: "Keraleeya Samajam's Model College (Autonomous)",
  location: 'Dombivli, Mumbai',
  status: 'Currently studying',
  semester: '6th Semester',
  cgpa: '6.95 / 10',
  expectedGraduation: '2027',
  facts: [
    { value: '6th', label: 'Semester' },
    { value: '6.95', label: 'CGPA / 10' },
    { value: '2027', label: 'Expected finish' },
  ],
  languages: [
    { name: 'English', level: 'Fluent' },
    { name: 'Hindi', level: 'Fluent' },
    { name: 'Marathi', level: 'Native' },
  ],
};

export const INTERNSHIPS = [
  {
    id: 'ibm-skillsbuild',
    program: 'IBM SkillsBuild Virtual Internship',
    issuer: 'AICTE · BharatCares · IBM SkillsBuild',
    period: '22 June–31 July 2026',
    duration: '6 weeks',
    focus: 'AI Automation & Intelligent Solutions',
    summary:
      '6-week internship in AI Automation & Intelligent Solutions, run by BharatCares with AICTE and IBM SkillsBuild.',
    credentialLabel: 'Certificate ID',
    credentialId: 'BHIBMAC04046',
    issued: null,
    certificate: {
      label: 'View certificate',
      href: '/certificates/IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
      kind: 'pdf',
      title: 'IBM SkillsBuild Certificate',
      filename: 'IBM_SkillsBuild_Certificate_BHIBMAC04046.pdf',
    },
  },
  {
    id: 'lenovo-leap',
    program: 'Lenovo LEAP Virtual Internship',
    issuer: 'AICTE · BharatCares · Lenovo LEAP',
    period: 'June–July 2026',
    duration: '6 weeks',
    focus: 'Generative AI & Agentic Systems Engineering',
    summary:
      '6-week internship in Generative AI & Agentic Systems Engineering under the Lenovo LEAP NextGen Scholar Program, run by BharatCares with AICTE.',
    credentialLabel: 'Unique ID',
    credentialId: '6302092',
    issued: '24/07/2026',
    certificate: {
      label: 'View certificate',
      href: '/certificates/Lenovo_LEAP_Certificate_6302092.pdf',
      kind: 'pdf',
      title: 'Lenovo LEAP Certificate',
      filename: 'Lenovo_LEAP_Certificate_6302092.pdf',
    },
  },
];
