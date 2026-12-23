import caseWedrinkImg from '../assets/images/case_wedrink_portal_1797933915601.jpg';
import caseRutbaImg from '../assets/images/case_rutba_fashion_1797933915878.jpg';
import casePakwayImg from '../assets/images/case_pakway_logistics_1797933916218.jpg';
import caseMuhasbaImg from '../assets/images/case_muhasba_b2b_1797933915568.jpg';
// Hidden until public launch:
// import caseBananawearImg from '../assets/images/case_bananawear_streetwear_1797933915765.jpg';
import caseMusicoImg from '../assets/images/case_musico_desktop_1797933916420.jpg';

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
    image: caseWedrinkImg,
    imageAlt: 'Dark studio aluminum laptop showing the WeDrink B2B franchise ordering analytics portal',
    liveUrl: 'https://wedrink.vercel.app/',
    liveLabel: 'Visit wedrink.vercel.app',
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
    title: 'Rutba Storefront',
    subtitle: 'Rutba Storefront — Pakistani Luxury Fashion Digital Boutique.',
    category: 'ecommerce',
    categoryLabel: 'E-COMMERCE',
    year: '2026',
    role: 'UI/UX Design, Full-Stack E-Commerce Development & Deployment',
    image: '/assets/aistudio/image_c0c12589.png',
    imageAlt:
      'Rutba Storefront luxury Pakistani fashion digital boutique hero displaying embroidered collections and Ready to Wear / Unstitched navigation',
    liveUrl: 'https://www.rutbabyrutaba.com/',
    liveLabel: 'Visit rutbabyrutaba.com',
    summary:
      'A luxury Pakistani fashion e-commerce storefront (rutbabyrutaba.com) built to showcase editorial collections, refined product storytelling, and seamless online shopping—paired with a dedicated admin dashboard for effortless catalog and pricing management.',
    challenge:
      'Luxury couture collections require refined editorial presentation while giving internal teams fast control over SKU pricing, multi-currency storefront updates, and seasonal stock drops without developer bottlenecks.',
    solution:
      'Engineered an elevated storefront at rutbabyrutaba.com paired with a custom Admin Catalog & Pricing Management Dashboard enabling real-time product updates, inventory control, and streamlined multi-currency checkout.',
    outcomes: [
      'High-end editorial storefront layout designed for luxury apparel presentation and smooth browsing.',
      'Custom Admin Catalog & Pricing Management Dashboard for quick product updates, inventory control, and pricing changes.',
      'Deployed live at rutbabyrutaba.com with responsive, fast-loading pages across desktop and mobile.',
      'End-to-end architecture covering both customer-facing boutique experience and backend management workflows.',
    ],
    stack: ['Full-Stack E-Commerce', 'Admin Catalog CMS', 'Multi-Currency UX', 'Luxury Storefront'],
    serviceValue: 'Shopify & E-Commerce',
  },
  {
    id: 'pakway',
    index: '03',
    title: 'PakWay',
    subtitle: 'PakWay — Shop Anything From Pakistan. Delivered Worldwide.',
    category: 'fullstack',
    categoryLabel: 'E-COMMERCE & B2B',
    year: '2025',
    role: 'Product Design, Full-Stack Development & Platform Architecture',
    image: '/assets/aistudio/image_8871ce59.png',
    imageAlt:
      'PakWay cross-border personal shopping hero screen showing Shop Anything From Pakistan. Delivered Worldwide.',
    summary:
      'An escrow-based cross-border personal shopping and sourcing web platform connecting international buyers (UK, USA, Canada, UAE, Australia) with verified local riders in Lahore to source authentic outfits, custom tailoring, and regional crafts.',
    challenge:
      'International diaspora buyers ordering locally in Pakistan lacked reliable price verification, live quality inspection, and payment protection during cross-border fulfillment.',
    solution:
      'Architected a dual-sided escrow concierge platform pairing global buyer requests with verified Lahore riders across historic bazaars, protected by Bank Escrow Protection and dispatched via NexGen Worldwide Logistic Services.',
    outcomes: [
      'Dual-sided onboarding flow: "Post a Sourcing Request" for global buyers and "Join as Lahore Rider" for local shoppers.',
      'Hyper-local bazaar coverage across Lahore (Liberty Market, Anarkali, Gulberg III, Azam Cloth, Akbari Mandi).',
      'Bank Escrow Protection workflow to keep international transactions secure before dispatch.',
      'Worldwide shipping integration via NexGen Worldwide Logistic Services.',
    ],
    stack: ['Full-Stack Web', 'Bank Escrow Protection', 'NexGen Logistics', 'Lahore Rider Network'],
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
    image: caseMuhasbaImg,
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
  /* Hidden until public launch:
  {
    id: 'bananawear',
    index: '04',
    title: 'Bananawear',
    subtitle: 'Bananawear — Independent Streetwear & Graphic Tees.',
    category: 'ecommerce',
    categoryLabel: 'E-COMMERCE',
    year: '2026',
    role: 'Brand Founder, UI/UX Design & Full-Stack E-Commerce Development',
    image: '/assets/aistudio/image_982703ee.png',
    imageAlt:
      'Bananawear Summer Drop 26 streetwear e-commerce storefront hero with graphic typography and banana emblem',
    liveUrl: 'https://bananawear.vercel.app/',
    liveLabel: 'Visit bananawear.vercel.app',
    summary:
      'An independent streetwear and graphic T-shirt brand and direct-to-consumer e-commerce storefront designed for clean product discovery, bold oversized apparel presentation, and fast checkout.',
    challenge:
      'Standing out in an independent apparel market required combining distinctive brand identity, distraction-free graphic tee presentation, and fast Vercel storefront performance.',
    solution:
      'Designed and built the complete Bananawear brand and D2C storefront—featuring minimalist editorial product grids, sharp oversized silhouette focus, and smooth checkout deployed on Vercel.',
    outcomes: [
      'Minimalist, editorial product grid showcasing graphic tees and oversized streetwear essentials.',
      'Clean product detail views built to keep focus on apparel graphics and silhouettes.',
      'Deployed on Vercel for fast load times and reliable storefront performance.',
      'End-to-end brand and digital storefront operation.',
    ],
    stack: ['Next.js / React', 'Vercel Deployment', 'D2C Storefront', 'Streetwear Brand'],
    serviceValue: 'Shopify & E-Commerce',
  },
  */
  {
    id: 'musico',
    index: '05',
    title: '13 Studio',
    subtitle: '13 Studio — Streamlined Digital Audio Workstation for Windows.',
    category: 'sales-desktop',
    categoryLabel: 'DESKTOP APPS',
    year: '2026',
    role: 'Product Design, Desktop App Development & Microsoft Store Publishing',
    image: '/assets/aistudio/image_df89ce46.png',
    imageAlt:
      '13 Studio Digital Audio Workstation multi-track arrangement view showing Audio and MIDI tracks, waveforms, loop region, and track inspector',
    liveUrl: 'https://apps.microsoft.com/detail/9P64TBXB8HG8?hl=en-us&gl=US&ocid=pdpshare',
    liveLabel: 'View on Microsoft Store',
    summary:
      'A minimalist, streamlined Digital Audio Workstation (DAW) built for Windows and published on the Microsoft Store under Musico. Designed to give musicians and creators a fast, clutter-free workspace for recording, arranging, and producing audio without the steep learning curve of bloated studio software.',
    challenge:
      'Traditional desktop DAWs overwhelm musicians with steep learning curves and cluttered interfaces, while public app store distribution demands responsive low-latency performance and strict certification standards.',
    solution:
      'Designed, built, and published 13 Studio under Musico on the Microsoft Store—uniting Arrangement, Mixer Console, Piano Roll, and Routing Bus workflows inside a lightweight Crystal Red workspace.',
    outcomes: [
      'Clean, focused multi-track production interface built for quick ideation and audio arrangement.',
      'Published live on the Microsoft Store under the Musico brand.',
      'Designed for lightweight desktop performance and distraction-free creative workflows.',
      "Built alongside Musico's companion creative desktop suite (including RetroFilm).",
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
