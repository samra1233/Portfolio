export type WalkthroughStepId = 'ordering-flow' | 'catalog-pricing' | 'order-status';

export interface WalkthroughStep {
  id: WalkthroughStepId;
  stepNumber: string;
  tabLabel: string;
  shortTitle: string;
  screenUrlLabel: string;
  image: string;
  imageAlt: string;
  headline: string;
  caption: string;
  highlights: {
    label: string;
    detail: string;
  }[];
}

export const WEDRINK_CASE_STUDY = {
  kicker: 'Case Study 01',
  discipline: 'B2B Franchise Operations',
  stackLabel: 'React & Vite',
  title: 'WeDrink Franchise Ordering System',
  liveUrl: 'https://wedrink.vercel.app/',
  roleOrigin:
    'Started as a Domestic Sales Assistant at WeDrink for 5 months, then engineered and delivered a custom React & Vite franchise ordering management system.',
  challenge:
    'Franchise ordering and branch coordination relied on fragmented manual steps, making order tracking and stock visibility harder to manage at scale.',
  builtItems: [
    'Centralized React & Vite ordering portal for franchise branches',
    'Structured order submission, status tracking, and catalog management',
    'Responsive UI designed for fast daily operational use',
  ],
  stack: ['React', 'Vite', 'Tailwind CSS', 'Franchise Portal UI', 'Admin Ledgers'],
} as const;

export const WEDRINK_WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: 'ordering-flow',
    stepNumber: '01',
    tabLabel: '01 Ordering Flow',
    shortTitle: 'Portal Entry & Guided Flow',
    screenUrlLabel: 'wedrink.vercel.app/portal',
    image: '/assets/aistudio/image_02384e2e.png',
    imageAlt:
      'WeDrink Franchise Management System portal entry screen featuring brand mark and loading indicator on an emerald backdrop',
    headline: 'Dedicated Franchise Entry & Step-Guided Workflow',
    caption:
      'Branded entry into the WeDrink Franchise Management System connecting individual outlets directly to a repeatable five-step ordering workflow.',
    highlights: [
      {
        label: 'Branch-Scoped Access',
        detail: 'Separates outlet ordering portals from central admin ledgers and user permissions.',
      },
      {
        label: 'Guided Progression',
        detail: 'Replaces ad-hoc messages with a predictable five-step order submission flow.',
      },
      {
        label: 'Built from Field Ops',
        detail: 'Structured around workflows observed firsthand during 5 months in domestic sales.',
      },
    ],
  },
  {
    id: 'catalog-pricing',
    stepNumber: '02',
    tabLabel: '02 Catalog & Pricing',
    shortTitle: 'Branch Catalog & Summary',
    screenUrlLabel: 'wedrink.vercel.app/order',
    image: '/assets/aistudio/image_e259a651.png',
    imageAlt:
      'WeDrink Franchise Portal catalog screen for Saddar Gol Chakar Lahore showing Raw Materials, Equipment, and Uniforms with carton pricing and Order Summary panel',
    headline: 'Categorized Franchise Catalog & Live Order Summary',
    caption:
      'Branch teams (such as Saddar Gol Chakar, Lahore Region) filter across Raw Materials, Equipment, and Uniforms with transparent per-carton pricing and a live Order Summary.',
    highlights: [
      {
        label: 'Category Tabs & Search',
        detail: 'Fast switching across Raw Materials, Equipment, and Uniforms plus instant item search.',
      },
      {
        label: 'Transparent Unit Pricing',
        detail: 'Displays SKU pricing clearly per carton alongside one-click "+ Add to Order" controls.',
      },
      {
        label: 'Live Cart Summary',
        detail: 'Persistent Order Summary panel tracks selected items across the five-step flow.',
      },
    ],
  },
  {
    id: 'order-status',
    stepNumber: '03',
    tabLabel: '03 Order Status',
    shortTitle: 'Live Orders & Ledgers',
    screenUrlLabel: 'wedrink.vercel.app/admin/live-orders',
    image: '/assets/aistudio/image_e486d783.png',
    imageAlt:
      'WeDrink Admin Panel Live Orders view showing total and pending orders, franchise search, branch status rows, and financial ledgers',
    headline: 'Centralized Live Orders, Status Tracking & Operations Ledgers',
    caption:
      'Operations leads monitor Live Orders, pending branch dispatches across regions like Lahore and Gujrat, Order History, Inventory, and dedicated financial ledgers in one workspace.',
    highlights: [
      {
        label: 'Live Dispatch Queue',
        detail: 'Surfaces incoming franchise orders with branch location, date, pending status, and amount.',
      },
      {
        label: 'Region & Branch Search',
        detail: 'Filter orders by franchise or region alongside dedicated Region Reports and Region Setup.',
      },
      {
        label: 'Full Operations Ledgers',
        detail: 'Includes Franchise, Revenue, Discount, Gift, Damage Ledgers, Inventory, and Admin roles.',
      },
    ],
  },
];

export function getNextStepIndex(
  currentIndex: number,
  direction: 'prev' | 'next',
  totalSteps: number,
): number {
  if (totalSteps <= 0) return 0;
  const safeCurrent = ((currentIndex % totalSteps) + totalSteps) % totalSteps;
  if (direction === 'next') {
    return (safeCurrent + 1) % totalSteps;
  }
  return (safeCurrent - 1 + totalSteps) % totalSteps;
}
