export type ServiceOption =
  | 'Full-Stack Development'
  | 'App Development'
  | 'Software Development'
  | 'Shopify & E-Commerce'
  | 'WordPress & Business Sites'
  | 'B2B Sales & Operations';

export type CaseStudyCategory =
  | 'all'
  | 'fullstack'
  | 'ecommerce'
  | 'sales-desktop';

export interface Discipline {
  id: string;
  index: string;
  title: string;
  serviceValue: ServiceOption;
  outcomeHeadline: string;
  description: string;
  capabilities: string[];
  engagementFormat: string;
}

export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<CaseStudyCategory, 'all'>;
  categoryLabel: string;
  year: string;
  role: string;
  image: string;
  imageAlt: string;
  liveUrl?: string;
  liveLabel?: string;
  summary: string;
  challenge: string;
  solution: string;
  outcomes: string[];
  stack: string[];
  serviceValue: ServiceOption;
}

export interface ProcessStep {
  index: string;
  title: string;
  cadence: string;
  description: string;
  deliverables: string[];
}

export interface Credential {
  id: string;
  period: string;
  title: string;
  institution: string;
  detail: string;
}

export const CONTACT_INFO = {
  email: 'bussinessworkpk@gmail.com',
  whatsappDisplay: '0306-6003307',
  whatsappNumber: '923066003307',
  location: 'Lahore, Pakistan',
  availability: 'Available for remote B2B engagements worldwide',
  linkedinUrl: 'https://www.linkedin.com/in/samra-razzaq-226623312',
  githubUrl: 'https://github.com/samra1233',
};

export const CONSULTATION_TIME_SLOTS = [
  '11:00 AM',
  '1:00 PM',
  '3:00 PM',
  '5:00 PM',
  '7:00 PM',
  '9:00 PM',
] as const;

export const HERO_METRICS = [
  { value: '06', label: 'Shipped B2B, retail & desktop products' },
  { value: '05', label: 'International markets served via PakWay' },
  { value: '06', label: 'Integrated code-to-revenue disciplines' },
  { value: 'End-to-End', label: 'Architecture, build & sales alignment' },
];

export const DISCIPLINES: Discipline[] = [
  {
    id: 'fullstack',
    index: '01',
    title: 'Custom Full-Stack Development',
    serviceValue: 'Full-Stack Development',
    outcomeHeadline: 'Replace manual operations with reliable, scalable web systems.',
    description:
      'Production web platforms architected for multi-branch operations, marketplace workflows, APIs, and custom internal administration dashboards.',
    capabilities: ['MERN Stack', 'Next.js', 'React & Vite', 'Tailwind CSS', 'REST APIs', 'Python'],
    engagementFormat: 'Scoped MVP · Operational Portals · Product Builds',
  },
  {
    id: 'app-dev',
    index: '02',
    title: 'App Development',
    serviceValue: 'App Development',
    outcomeHeadline: 'Ship fast, dependable mobile apps built for daily user retention.',
    description:
      'Cross-platform iOS and Android applications designed for field teams, on-demand ordering, customer marketplaces, and streamlined booking workflows.',
    capabilities: ['Flutter', 'Cross-Platform Mobile', 'Auth & Push Flows', 'API Integration', 'Store Deployment'],
    engagementFormat: 'Mobile MVP · Rider & Client Apps · Store Release',
  },
  {
    id: 'software-dev',
    index: '03',
    title: 'Software Development',
    serviceValue: 'Software Development',
    outcomeHeadline: 'Build custom business and desktop software engineered to ship.',
    description:
      'End-to-end Windows desktop tools, internal automation utilities, and bespoke B2B software covering architecture, packaging, QA, and marketplace release.',
    capabilities: ['Desktop Apps', 'Microsoft Store Shipping', 'Python Automation', 'System Design', 'QA & Packaging'],
    engagementFormat: 'Desktop Products · Business Tools · Custom Systems',
  },
  {
    id: 'shopify',
    index: '04',
    title: 'Shopify & E-Commerce Growth',
    serviceValue: 'Shopify & E-Commerce',
    outcomeHeadline: 'Turn high-intent traffic into repeatable storefront revenue.',
    description:
      'High-converting storefronts paired with custom catalog management, dynamic pricing dashboards, and streamlined mobile-first checkout journeys.',
    capabilities: ['Shopify Storefronts', 'Catalog & Pricing Admin', 'CRO', 'Checkout UX', 'Fulfillment Flows'],
    engagementFormat: 'Store Launch · Custom Admin · Conversion Audit',
  },
  {
    id: 'wordpress',
    index: '05',
    title: 'WordPress & Business Websites',
    serviceValue: 'WordPress & Business Sites',
    outcomeHeadline: 'Establish executive credibility and capture qualified leads.',
    description:
      'Fast, SEO-ready, maintainable corporate sites and targeted landing pages structured so decision-makers understand your offer and book immediately.',
    capabilities: ['WordPress Architecture', 'Technical SEO', 'Lead Capture', 'Speed Optimization', 'CMS Handover'],
    engagementFormat: 'Corporate Site · Landing System · Retainer Care',
  },
  {
    id: 'sales-ops',
    index: '06',
    title: 'B2B Sales & Operations',
    serviceValue: 'B2B Sales & Operations',
    outcomeHeadline: 'Bridge product engineering directly with commercial pipeline.',
    description:
      'Structured outreach execution, pipeline governance, team target calibration, and early market validation so software launches convert into paying accounts.',
    capabilities: ['Pipeline Management', 'Outbound Strategy', 'Target Setting', 'Market Validation', 'CRM Discipline'],
    engagementFormat: 'GTM Alignment · Sales Sprint · Advisory',
  },
];

export const CASE_STUDY_FILTERS: { id: CaseStudyCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'ecommerce', label: 'E-Commerce' },
  { id: 'sales-desktop', label: 'Sales & Desktop' },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'wedrink',
    index: '01',
    title: 'WeDrink Franchise Ordering Portal',
    subtitle: 'Multi-branch B2B ordering management system',
    category: 'fullstack',
    categoryLabel: 'Full-Stack B2B System',
    year: '2025',
    role: 'Full-Stack Engineering & UX',
    image: '/src/assets/images/case_wedrink_portal_1797933915601.jpg',
    imageAlt: 'Dark studio aluminum laptop showing the WeDrink B2B franchise ordering analytics portal',
    summary:
      'Custom React and Vite ordering portal built to centralize supply requests, branch oversight, and fulfillment workflows across franchise locations.',
    challenge:
      'Multi-branch franchise supply ordering relied on fragmented messaging and manual reconciliation, creating stock delays and reporting blind spots for operations leads.',
    solution:
      'Designed and built a structured B2B ordering portal using React and Vite with role-focused workflows, clear inventory selection, centralized order tracking, and rapid dispatch visibility.',
    outcomes: [
      'Unified multi-branch B2B procurement into one structured portal',
      'Reduced manual order entry errors across recurring restock cycles',
      'Delivered fast, responsive operator screens for daily branch teams',
    ],
    stack: ['React', 'Vite', 'Tailwind CSS', 'REST APIs', 'B2B Workflow Design'],
    serviceValue: 'Full-Stack Development',
  },
  {
    id: 'rutba',
    index: '02',
    title: 'Rutba',
    subtitle: 'Luxury Pakistani fashion storefront & admin dashboard',
    category: 'ecommerce',
    categoryLabel: 'Luxury E-Commerce',
    year: '2025',
    role: 'E-Commerce Architecture & Admin Build',
    image: '/src/assets/images/case_rutba_fashion_1797933915878.jpg',
    imageAlt: 'Draped obsidian silk and embroidered ivory organza representing the Rutba luxury couture storefront',
    liveUrl: 'https://rutbabyrutaba.com',
    liveLabel: 'Visit rutbabyrutaba.com',
    summary:
      'Editorial luxury fashion e-commerce platform backed by a bespoke catalog and pricing administration dashboard built for rapid seasonal merchandising.',
    challenge:
      'Luxury couture collections require refined visual merchandising while giving internal teams fast control over SKU pricing, size variants, and seasonal stock updates without developer bottlenecks.',
    solution:
      'Engineered an elevated storefront at rutbabyrutaba.com paired with a custom admin dashboard enabling real-time catalog edits, structured pricing management, and frictionless customer checkout.',
    outcomes: [
      'Self-serve catalog and pricing control for internal merchandising',
      'High-contrast editorial shopping experience optimized for mobile buyers',
      'Streamlined variant browsing built to support high-ticket apparel orders',
    ],
    stack: ['E-Commerce', 'Admin Dashboard', 'Catalog & Pricing CMS', 'Responsive UX'],
    serviceValue: 'Shopify & E-Commerce',
  },
  {
    id: 'pakway',
    index: '03',
    title: 'PakWay',
    subtitle: 'Cross-border escrow sourcing & personal shopping platform',
    category: 'fullstack',
    categoryLabel: 'Marketplace & Escrow',
    year: '2025',
    role: 'Product Architecture & Full-Stack Build',
    image: '/src/assets/images/case_pakway_logistics_1797933916218.jpg',
    imageAlt: 'Architectural obsidian map with emerald global route lines and luxury matte black parcel box for PakWay',
    summary:
      'Trust-centered cross-border platform connecting overseas buyers in five major markets with verified local sourcing riders across Pakistan.',
    challenge:
      'International diaspora buyers ordering locally in Pakistan lacked reliable verification, transparent pricing, and payment protection during fulfillment.',
    solution:
      'Architected an escrow-backed sourcing flow connecting shoppers across the UK, USA, Canada, UAE, and Australia with vetted local riders—incorporating proof milestones before fund release.',
    outcomes: [
      'Designed cross-border fulfillment across UK, USA, Canada, UAE & Australia',
      'Built escrow trust mechanics reducing friction for first-time international buyers',
      'Structured clear rider verification and order-status handoffs',
    ],
    stack: ['Full-Stack Web', 'Escrow Workflow', 'Multi-Market UX', 'Verification Systems'],
    serviceValue: 'Full-Stack Development',
  },
  {
    id: 'muhasba',
    index: '04',
    title: 'Muhasba (Minderfly)',
    subtitle: 'B2B sales operations, outreach & market validation',
    category: 'sales-desktop',
    categoryLabel: 'B2B Sales Operations',
    year: '2024',
    role: 'Sales Operations & GTM Execution',
    image: '/src/assets/images/case_muhasba_b2b_1797933915568.jpg',
    imageAlt: 'Minimalist smoked oak boardroom table displaying a tablet with dark emerald revenue pipeline charts',
    summary:
      'Commercial go-to-market execution, outbound pipeline discipline, team target setting, and real-world market validation driving B2B software adoption.',
    challenge:
      'Translating software capability into recurring B2B adoption required disciplined outbound outreach, measurable rep targets, and structured prospect feedback loops.',
    solution:
      'Led B2B sales operations and validation cycles—structuring outbound messaging, assigning clear team performance targets, tracking conversion stages, and feeding buyer objections back to product.',
    outcomes: [
      'Established repeatable outbound qualification and pipeline cadence',
      'Aligned team targets directly with validated buyer personas',
      'Converted field discovery feedback into sharper positioning and onboarding',
    ],
    stack: ['Pipeline Operations', 'B2B Outreach', 'Target Calibration', 'Market Validation'],
    serviceValue: 'B2B Sales & Operations',
  },
  {
    id: 'bananawear',
    index: '05',
    title: 'Bananawear',
    subtitle: 'Independent streetwear e-commerce brand',
    category: 'ecommerce',
    categoryLabel: 'D2C Brand & Storefront',
    year: '2024',
    role: 'End-to-End Founder & Commerce Build',
    image: '/src/assets/images/case_bananawear_streetwear_1797933915765.jpg',
    imageAlt: 'Minimalist charcoal oversized hoodie and tailored black cargo trousers on steel racks for Bananawear',
    summary:
      'End-to-end creation and scaling of an independent streetwear apparel brand—uniting product positioning, storefront UX, and conversion operations.',
    challenge:
      'Standing out in a crowded independent apparel market meant executing cohesive visual identity, fast mobile shopping, and lean inventory cycles from day one.',
    solution:
      'Built the brand and storefront end-to-end, structuring product drops, crisp lookbook presentation, mobile-optimized checkout, and customer retention touchpoints.',
    outcomes: [
      'Full-cycle ownership from visual positioning through order fulfillment',
      'Fast, minimalist storefront engineered around mobile impulse discovery',
      'Applied direct commercial testing across pricing and drop presentation',
    ],
    stack: ['Shopify & E-Commerce', 'Brand Systems', 'Conversion Design', 'Merchandising'],
    serviceValue: 'Shopify & E-Commerce',
  },
  {
    id: 'musico',
    index: '06',
    title: 'Musico Desktop Apps',
    subtitle: 'Published Windows software on the Microsoft Store',
    category: 'sales-desktop',
    categoryLabel: 'Desktop Product Shipping',
    year: '2024',
    role: 'Desktop Product Engineering & Release',
    image: '/src/assets/images/case_musico_desktop_1797933916420.jpg',
    imageAlt: 'Ultrawide black monitor showing emerald audio waveform ribbons alongside studio knobs and a vintage cinema lens',
    summary:
      'Published native Windows applications—13 Studio (DAW) and RetroFilm—proving disciplined end-to-end shipping from architecture to store compliance.',
    challenge:
      'Shipping creative desktop software to public app marketplaces demands responsive local performance, intuitive studio UX, and strict store certification standards.',
    solution:
      'Built, packaged, and released two distinct creative Windows tools under the Musico banner: 13 Studio for digital audio workflows and RetroFilm for analog-inspired visual editing.',
    outcomes: [
      'Published 13 Studio DAW and RetroFilm live on the Microsoft Store',
      'Demonstrated complete software lifecycle: build, QA, packaging & release',
      'Balanced technical media performance with approachable desktop interfaces',
    ],
    stack: ['Windows Desktop', 'Microsoft Store', '13 Studio DAW', 'RetroFilm'],
    serviceValue: 'Software Development',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    title: 'Audit & Strategy',
    cadence: 'Week 1',
    description:
      'Align on commercial objectives, buyer bottlenecks, and existing technical or sales friction before writing a single line of code.',
    deliverables: ['Scope definition', 'Revenue bottleneck audit', 'Clear milestone plan'],
  },
  {
    index: '02',
    title: 'Architecture & Design',
    cadence: 'Week 1 – 2',
    description:
      'Structure the data model, storefront taxonomy, or sales pipeline alongside clean, high-contrast interfaces built for conversion and speed.',
    deliverables: ['System architecture', 'Interactive wireframes', 'Conversion hierarchy'],
  },
  {
    index: '03',
    title: 'Build & Optimize',
    cadence: 'Weeks 2 – 5',
    description:
      'Ship iteratively in transparent milestones—testing responsiveness, performance, SEO foundations, and admin usability continuously.',
    deliverables: ['Production codebase', 'Admin & CMS handover', 'Performance & QA pass'],
  },
  {
    index: '04',
    title: 'Launch & Sales Alignment',
    cadence: 'Launch & Beyond',
    description:
      'Deploy cleanly, verify analytics and checkout tracking, and align the live product with outbound messaging and team sales targets.',
    deliverables: ['Deployment & monitoring', 'Team documentation', 'Commercial feedback loop'],
  },
];

export const CREDENTIALS: Credential[] = [
  {
    id: 'bscs',
    period: '2024 – 2026 (Graduated)',
    title: 'BS in Computer Science (Post-ADP)',
    institution: 'National College of Business Administration & Economics (NCBA&E), Lahore',
    detail: 'Software engineering, algorithms, database systems, and full-stack web architecture.',
  },
  {
    id: 'aspire',
    period: '2026 (Completed)',
    title: 'Aspire Leaders Program (Entrepreneurship Track)',
    institution: 'Aspire Institute (Harvard-affiliated leadership & entrepreneurship)',
    detail: 'Entrepreneurship, venture thinking, leadership, and global innovation coursework & final assessment.',
  },
  {
    id: 'adp',
    period: '2022 – 2024',
    title: 'Associate Degree in Computer Science (ADP)',
    institution: 'Riphah International University',
    detail: 'Core computing foundations, databases, and application development.',
  },
  {
    id: 'ics',
    period: '2019 – 2021',
    title: 'Intermediate in Computer Science (ICS – Stats)',
    institution: 'CFE College, Lahore',
    detail: 'Foundational computing, statistics, mathematics, and programming logic.',
  },
];

export const SERVICE_OPTIONS: ServiceOption[] = [
  'Full-Stack Development',
  'App Development',
  'Software Development',
  'Shopify & E-Commerce',
  'WordPress & Business Sites',
  'B2B Sales & Operations',
];

export const BUDGET_OPTIONS = [
  '$300 – $800 · Landing / Fix',
  '$800 – $2,000 · Site / Store',
  '$2,000 – $5,000 · Web / MVP',
  '$5,000 – $12,000 · App / Software',
  '$12,000+ · Full Product',
  'Monthly Retainer · Support',
] as const;
