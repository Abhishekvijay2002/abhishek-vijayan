export type SkillCategory = 'Frontend' | 'Backend' | 'Databases' | 'Generative AI';

export type ProjectCategory = 'All' | 'Full-Stack' | 'AI Agents' | 'Developer Tools';

export interface OrbitTechBadge {
  id: string;
  label: string;
  role: string;
  accent: 'cyan' | 'amber';
  depth: number;
  positionClass: string;
}

export interface HighlightItem {
  label: string;
  value: string;
}

export interface SiteConfigData {
  name: string;
  role: string;
  degree: string;
  location: string;
  bio: string;
  email: string;
  github: string;
  linkedin: string;
  primaryPortrait: string;
  secondaryPortrait: string;
  highlights: HighlightItem[];
}

export interface CustomSectionItem {
  title: string;
  meta: string;
  description: string;
  linkLabel?: string;
  linkUrl?: string;
}

export type BuiltinSectionKey = 'hero' | 'projects' | 'skills' | 'timeline' | 'contact' | 'none';

export interface PortfolioSectionData {
  id: string;
  slug: string;
  kind: 'builtin' | 'custom';
  builtinKey: BuiltinSectionKey;
  kicker: string;
  title: string;
  subtitle: string;
  layout: 'cards' | 'list' | 'text';
  visible: boolean;
  order: number;
  items: CustomSectionItem[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  summary: string;
  architectureNote: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  liveUrl: string;
  githubUrl: string;
  featured?: boolean;
  visible?: boolean;
  order?: number;
  accent: 'cyan' | 'amber';
  previewType: 'ecommerce' | 'agent' | 'schematool';
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  focus: string;
  proficiency: string;
  visible?: boolean;
  order?: number;
}

export interface TimelineEntry {
  id: string;
  index: string;
  period: string;
  title: string;
  organization: string;
  location: string;
  summary: string;
  highlights: string[];
  visible?: boolean;
  order?: number;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAtLabel: string;
}

export const DEVELOPER_PROFILE = {
  name: 'Abhishek Vijayan',
  role: 'Full-Stack & AI Developer',
  degree: 'MCA Candidate · Class of 2026',
  email: 'bhshkvijayan@gmail.com',
  github: 'https://github.com/abhishekvijayan',
  linkedin: 'https://linkedin.com/in/abhishekvijayan',
  location: 'Bengaluru, India',
  bio: 'Master of Computer Applications student engineering production-grade full-stack web platforms and autonomous AI agent workflows. Focused on clean system architecture, resilient APIs, and responsive 3D interfaces.',
  portraits: {
    primary: '/assets/aistudio/Man_posing_in_sleek_studio_f43e5bed_2K_db64eeb6.png',
    secondary: '/assets/aistudio/Man_in_dark_blazer_posing_0d76bbc0_2K_ad390756.png',
  },
  heroVideoSrc: './hero-bg.mp4',
  profileCutoutSrc: './profile-cutout.png',
};

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  name: DEVELOPER_PROFILE.name,
  role: DEVELOPER_PROFILE.role,
  degree: DEVELOPER_PROFILE.degree,
  location: DEVELOPER_PROFILE.location,
  bio: DEVELOPER_PROFILE.bio,
  email: DEVELOPER_PROFILE.email,
  github: DEVELOPER_PROFILE.github,
  linkedin: DEVELOPER_PROFILE.linkedin,
  primaryPortrait: DEVELOPER_PROFILE.portraits.primary,
  secondaryPortrait: DEVELOPER_PROFILE.portraits.secondary,
  highlights: [
    { label: 'Academic Track', value: 'MCA · 2024–2026' },
    { label: 'Primary Focus', value: 'Full-Stack & GenAI' },
    { label: 'Core Runtime', value: 'TypeScript & Python' },
    { label: 'Availability', value: 'Internships & Roles' },
  ],
};

export const DEFAULT_SECTIONS: PortfolioSectionData[] = [
  {
    id: 'sec-hero',
    slug: 'top',
    kind: 'builtin',
    builtinKey: 'hero',
    kicker: 'Overview',
    title: 'Hero Showcase',
    subtitle: 'Full-bleed portrait, bio, and primary actions.',
    layout: 'text',
    visible: true,
    order: 0,
    items: [],
  },
  {
    id: 'sec-projects',
    slug: 'projects',
    kind: 'builtin',
    builtinKey: 'projects',
    kicker: 'Selected Engineering Work',
    title: 'Systems built for scale & intelligence.',
    subtitle: '',
    layout: 'cards',
    visible: true,
    order: 1,
    items: [],
  },
  {
    id: 'sec-skills',
    slug: 'skills',
    kind: 'builtin',
    builtinKey: 'skills',
    kicker: 'Technical Capabilities',
    title: 'Full-stack rigor meets applied AI.',
    subtitle: '',
    layout: 'cards',
    visible: true,
    order: 2,
    items: [],
  },
  {
    id: 'sec-timeline',
    slug: 'timeline',
    kind: 'builtin',
    builtinKey: 'timeline',
    kicker: 'Academic & Builder Journey',
    title: 'Grounded in computer science fundamentals.',
    subtitle:
      'Combining postgraduate MCA coursework in distributed systems and machine learning with hands-on shipping across modern web and generative AI stacks.',
    layout: 'list',
    visible: true,
    order: 3,
    items: [],
  },
  {
    id: 'sec-contact',
    slug: 'contact',
    kind: 'builtin',
    builtinKey: 'contact',
    kicker: 'Get in Touch',
    title: "Let's build something dependable.",
    subtitle:
      'Open to Full-Stack Engineering internships, AI Agent development roles, and collaborative open-source software projects.',
    layout: 'text',
    visible: true,
    order: 4,
    items: [],
  },
];

export const ORBIT_BADGES: OrbitTechBadge[] = [
  {
    id: 'react',
    label: 'React',
    role: 'UI & 3D WebGL',
    accent: 'cyan',
    depth: 32,
    positionClass: 'top-[36%] -left-4 lg:-left-8',
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    role: 'API Services',
    accent: 'amber',
    depth: 22,
    positionClass: 'top-[42%] right-0 lg:-right-4',
  },
  {
    id: 'mongodb',
    label: 'MongoDB',
    role: 'Document Store',
    accent: 'cyan',
    depth: 26,
    positionClass: 'bottom-32 -left-2 lg:-left-6',
  },
  {
    id: 'python',
    label: 'Python',
    role: 'ML & Services',
    accent: 'amber',
    depth: 18,
    positionClass: 'bottom-20 right-2 lg:-right-2',
  },
  {
    id: 'ai-agents',
    label: 'AI Agents',
    role: 'Tool Orchestration',
    accent: 'cyan',
    depth: 38,
    positionClass: 'bottom-8 left-6 lg:left-4',
  },
];

export const HERO_HIGHLIGHTS = DEFAULT_SITE_CONFIG.highlights;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'meridian-commerce',
    index: '01',
    title: 'Meridian Commerce Platform',
    category: 'Full-Stack',
    year: '2026',
    featured: true,
    visible: true,
    order: 0,
    accent: 'cyan',
    summary:
      'Multi-vendor e-commerce platform built with atomic inventory reservation, role-based storefront management, and server-verified Stripe checkout pipelines.',
    architectureNote:
      'Separated read-heavy catalog queries via Redis-backed caching from transactional MongoDB replica-set writes for cart locking and order settlement.',
    stack: ['React 19', 'Node.js', 'Express', 'MongoDB', 'Stripe'],
    metrics: [
      { label: 'Checkout Flow', value: '3-Step Idempotent' },
      { label: 'Catalog Filtering', value: 'Faceted Indexed' },
      { label: 'Auth Layer', value: 'JWT + RBAC' },
    ],
    liveUrl: '#demo-meridian-commerce',
    githubUrl: 'https://github.com/abhishekvijayan/meridian-commerce',
    previewType: 'ecommerce',
  },
  {
    id: 'orchestra-flow',
    index: '02',
    title: 'OrchestraFlow Agent Studio',
    category: 'AI Agents',
    year: '2026',
    featured: false,
    visible: true,
    order: 1,
    accent: 'amber',
    summary:
      'Stateful multi-agent workflow engine that plans, executes, and verifies tool-calling DAGs across structured document pipelines with human approval gates.',
    architectureNote:
      'Orchestrates Gemini function-calling nodes in Python FastAPI with deterministic JSON schema validation and streamable step checkpoints.',
    stack: ['Python', 'FastAPI', 'Gemini API', 'React', 'WebSockets'],
    metrics: [
      { label: 'Execution Model', value: 'Stateful DAG' },
      { label: 'Tool Contracts', value: 'Typed JSON Schema' },
    ],
    liveUrl: '#demo-orchestra-flow',
    githubUrl: 'https://github.com/abhishekvijayan/orchestra-flow',
    previewType: 'agent',
  },
  {
    id: 'schema-pulse',
    index: '03',
    title: 'SchemaPulse Payload Workbench',
    category: 'Developer Tools',
    year: '2025',
    featured: false,
    visible: true,
    order: 2,
    accent: 'cyan',
    summary:
      'Browser-native API payload inspector and TypeScript interface synthesizer that parses nested JSON responses, highlights schema drift, and exports typed clients.',
    architectureNote:
      'Runs AST-level JSON structural diffing inside a dedicated Web Worker to keep 60fps UI responsiveness even on multi-megabyte API dumps.',
    stack: ['TypeScript', 'React', 'Web Workers', 'Tailwind CSS'],
    metrics: [
      { label: 'Processing', value: '100% Client-Side' },
      { label: 'Output', value: 'TS + Zod Schemas' },
    ],
    liveUrl: '#demo-schema-pulse',
    githubUrl: 'https://github.com/abhishekvijayan/schema-pulse',
    previewType: 'schematool',
  },
];

export const SKILLS: SkillItem[] = [
  {
    id: 'skill-react-ts',
    name: 'React & TypeScript',
    category: 'Frontend',
    focus: 'Component architecture, custom hooks, and strict end-to-end type safety.',
    proficiency: 'Primary Stack',
    visible: true,
    order: 0,
  },
  {
    id: 'skill-next-vite',
    name: 'Next.js & Vite',
    category: 'Frontend',
    focus: 'SSR/RSC routing, asset bundling, and edge-ready deployments on Vercel.',
    proficiency: 'Production',
    visible: true,
    order: 1,
  },
  {
    id: 'skill-three-webgl',
    name: 'Three.js & WebGL',
    category: 'Frontend',
    focus: 'Interactive PBR lighting rigs, procedural geometry, and smooth damped parallax.',
    proficiency: 'Interactive 3D',
    visible: true,
    order: 2,
  },
  {
    id: 'skill-tailwind',
    name: 'Tailwind CSS',
    category: 'Frontend',
    focus: 'Design systems, responsive Bento grids, and accessible dark-mode tokens.',
    proficiency: 'Design Systems',
    visible: true,
    order: 3,
  },
  {
    id: 'skill-node-express',
    name: 'Node.js & Express',
    category: 'Backend',
    focus: 'RESTful APIs, middleware auth guards, rate limiting, and webhook verification.',
    proficiency: 'Primary Stack',
    visible: true,
    order: 4,
  },
  {
    id: 'skill-python-fastapi',
    name: 'Python & FastAPI',
    category: 'Backend',
    focus: 'Async inference microservices, Pydantic validation, and background task queues.',
    proficiency: 'AI Services',
    visible: true,
    order: 5,
  },
  {
    id: 'skill-rest-ws',
    name: 'REST & WebSockets',
    category: 'Backend',
    focus: 'Bi-directional streaming for live agent telemetry and collaborative views.',
    proficiency: 'Real-Time',
    visible: true,
    order: 6,
  },
  {
    id: 'skill-docker-vercel',
    name: 'Docker & Vercel CI',
    category: 'Backend',
    focus: 'Containerized local parity, environment secrets hygiene, and preview builds.',
    proficiency: 'Deployment',
    visible: true,
    order: 7,
  },
  {
    id: 'skill-mongodb',
    name: 'MongoDB & Mongoose',
    category: 'Databases',
    focus: 'Aggregation pipelines, compound indexing, and flexible document schemas.',
    proficiency: 'Primary Store',
    visible: true,
    order: 8,
  },
  {
    id: 'skill-postgresql',
    name: 'PostgreSQL',
    category: 'Databases',
    focus: 'Relational schema design, ACID transactions, and query plan tuning.',
    proficiency: 'Relational',
    visible: true,
    order: 9,
  },
  {
    id: 'skill-redis',
    name: 'Redis',
    category: 'Databases',
    focus: 'Low-latency response caching, session stores, and token-bucket rate limits.',
    proficiency: 'Caching',
    visible: true,
    order: 10,
  },
  {
    id: 'skill-pgvector',
    name: 'Vector Embeddings (pgvector)',
    category: 'Databases',
    focus: 'Hybrid semantic + keyword retrieval pipelines for RAG knowledge bases.',
    proficiency: 'Semantic Search',
    visible: true,
    order: 11,
  },
  {
    id: 'skill-ai-agents',
    name: 'AI Agent Workflows',
    category: 'Generative AI',
    focus: 'Multi-step planning, deterministic tool calling, and human-in-the-loop gates.',
    proficiency: 'Core Focus',
    visible: true,
    order: 12,
  },
  {
    id: 'skill-gemini-sdk',
    name: 'Gemini SDK & Function Calling',
    category: 'Generative AI',
    focus: 'Structured JSON outputs, multimodal reasoning, and streaming responses.',
    proficiency: 'Production',
    visible: true,
    order: 13,
  },
  {
    id: 'skill-rag',
    name: 'RAG & Document Indexing',
    category: 'Generative AI',
    focus: 'Chunking strategies, citation grounding, and retrieval evaluation harnesses.',
    proficiency: 'Applied AI',
    visible: true,
    order: 14,
  },
  {
    id: 'skill-evals',
    name: 'Prompt & Eval Engineering',
    category: 'Generative AI',
    focus: 'Rubric-driven regression suites and latency/token cost optimization.',
    proficiency: 'Quality',
    visible: true,
    order: 15,
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    id: 'timeline-mca',
    index: '01',
    period: '2024 — 2026',
    title: 'Master of Computer Applications (MCA)',
    organization: 'School of Computer Science & Engineering',
    location: 'India',
    summary:
      'Postgraduate specialization in distributed systems, database internals, and applied machine intelligence.',
    highlights: [
      'Coursework in Distributed Computing, Cloud Architecture, and Neural Networks',
      'Capstone research on verifiable multi-agent tool orchestration for enterprise workflows',
    ],
    visible: true,
    order: 0,
  },
  {
    id: 'timeline-builder',
    index: '02',
    period: '2025 — Present',
    title: 'Full-Stack & AI Systems Builder',
    organization: 'Independent Engineering & Open Source',
    location: 'Remote',
    summary:
      'Designing and shipping end-to-end web products combining modern React/TypeScript frontends with Python & Node.js AI backends.',
    highlights: [
      'Built idempotent e-commerce checkout pipelines and real-time agent debugging tools',
      'Standardized WebGL 3D hero scenes with graceful software-rendering fallbacks',
    ],
    visible: true,
    order: 1,
  },
  {
    id: 'timeline-bca',
    index: '03',
    period: '2021 — 2024',
    title: 'Bachelor of Computer Applications (BCA)',
    organization: 'Department of Computer Applications',
    location: 'India',
    summary:
      'Foundational computer science training across data structures, operating systems, OOP, and relational database systems.',
    highlights: [
      'Built full-stack academic projects using MERN stack and SQL relational modeling',
      'Led peer coding workshops on Git workflows, TypeScript, and REST API design',
    ],
    visible: true,
    order: 2,
  },
];
