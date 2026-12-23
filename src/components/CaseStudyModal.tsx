import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import type { CaseStudy, ServiceOption } from '../data/portfolioData';
import {
  WEDRINK_WALKTHROUGH_STEPS,
  getNextStepIndex,
  type WalkthroughStep,
} from '../data/wedrinkCaseStudy';
import { MAOMI_WALKTHROUGH_STEPS } from '../data/maomiCaseStudy';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onStartSimilar: (service: ServiceOption, projectTitle: string) => void;
}

interface PresentationSlide {
  id: string;
  stepNumber: string;
  tabLabel: string;
  shortTitle: string;
  screenUrlLabel: string;
  image: string;
  imageAlt: string;
  headline: string;
  caption: string;
  highlights: string[];
  isRealScreen?: boolean;
}

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

const PAKWAY_WALKTHROUGH_STEPS: PresentationSlide[] = [
  {
    id: 'pakway-hero',
    stepNumber: '01',
    tabLabel: '01 Overview',
    shortTitle: 'Platform Overview & Positioning',
    screenUrlLabel: 'pakway.pk',
    image: '/assets/aistudio/image_8871ce59.png',
    imageAlt:
      'PakWay hero interface showing Shop Anything From Pakistan. Delivered Worldwide. with Post a Sourcing Request and Join as Lahore Rider actions',
    headline: 'PakWay — Shop Anything From Pakistan. Delivered Worldwide.',
    caption:
      'An escrow-based cross-border personal shopping and sourcing web platform connecting international buyers (UK, USA, Canada, UAE, Australia) with verified local riders in Lahore to source authentic outfits, custom tailoring, and regional crafts.',
    highlights: [
      'Dual-sided onboarding flow: "Post a Sourcing Request" for global buyers and "Join as Lahore Rider" for local shoppers.',
      'Hyper-local bazaar coverage across Lahore (Liberty Market, Anarkali, Gulberg III, Azam Cloth, Akbari Mandi).',
      'Bank Escrow Protection workflow to keep international transactions secure before dispatch.',
      'Worldwide shipping integration via NexGen Worldwide Logistic Services.',
    ],
    isRealScreen: true,
  },
  {
    id: 'pakway-flow',
    stepNumber: '02',
    tabLabel: '02 Concierge Flow',
    shortTitle: '4-Step Escrow Workflow',
    screenUrlLabel: 'pakway.pk/how-it-works',
    image: '/assets/aistudio/image_659c4936.png',
    imageAlt:
      'How PakWay Works 4-step workflow showing Post Request, Rider Price Lock, Live Video Check, and NexGen Dispatch',
    headline: 'End-to-End 4-Step Verification & Price Lock',
    caption:
      'Structured buyer protection moves every international order through admin request verification, a locked local rider escrow quote, live store video & receipt check, and tracked air dispatch.',
    highlights: [
      '01 Post Request & 02 Rider Price Lock ensure transparent USD quotes with zero hidden markups.',
      '03 Live Video Check verifies authentic embroidery, stitching, and original store receipt before packing.',
      '04 NexGen Dispatch provides Air Waybill tracking with 3–5 day international air delivery.',
    ],
    isRealScreen: true,
  },
  {
    id: 'pakway-status',
    stepNumber: '03',
    tabLabel: '03 Order Status',
    shortTitle: 'Buyer Request History & Tracking',
    screenUrlLabel: 'pakway.pk/orders',
    image: '/assets/aistudio/image_8601fcad.png',
    imageAlt:
      'PakWay Order Request History and Status screen showing submitted Maria B sourcing request, locked USD total, and completed verification badge',
    headline: 'Live Order History & Escrow Verification Portal',
    caption:
      'International shoppers manage submitted bazaar requests, locked escrow totals, custom tailoring instructions, and live fulfillment completion statuses in one portal.',
    highlights: [
      'Centralized Order History & Request Source dashboard for recurring diaspora orders.',
      'Per-item bazaar tagging, custom notes (e.g., embroidery & matching dupatta checks), and locked USD pricing.',
      'Real-time verification milestones from rider pickup through final courier handoff.',
    ],
    isRealScreen: true,
  },
];

const BANANAWEAR_WALKTHROUGH_STEPS: PresentationSlide[] = [
  {
    id: 'bananawear-storefront',
    stepNumber: '01',
    tabLabel: '01 Storefront',
    shortTitle: 'Minimalist Streetwear Storefront',
    screenUrlLabel: 'bananawear.vercel.app',
    image: '/assets/aistudio/image_982703ee.png',
    imageAlt:
      'Bananawear Summer Drop 26 streetwear e-commerce storefront hero with graphic typography and banana emblem',
    headline: 'Bananawear — Independent Streetwear & Graphic Tees.',
    caption:
      'An independent streetwear and graphic T-shirt brand and direct-to-consumer e-commerce storefront designed for clean product discovery, bold oversized apparel presentation, and fast checkout.',
    highlights: [
      'Minimalist, editorial product grid showcasing graphic tees and oversized streetwear essentials.',
      'Clean product detail views built to keep focus on apparel graphics and silhouettes.',
      'Deployed on Vercel for fast load times and reliable storefront performance.',
      'End-to-end brand and digital storefront operation.',
    ],
    isRealScreen: true,
  },
  {
    id: 'bananawear-identity',
    stepNumber: '02',
    tabLabel: '02 Brand Drop',
    shortTitle: 'Summer Premiere Brand Experience',
    screenUrlLabel: 'bananawear.vercel.app/collection',
    image: '/assets/aistudio/image_3168935b.png',
    imageAlt:
      'Bananawear Est. 2026 Summer Premiere branded launch screen featuring minimal emblem and progress bar',
    headline: 'Summer Drop Editorial Brand Identity',
    caption:
      'Custom launch presentation and cohesive drop visual identity pairing bold sans-serif typography, clean navigation across Men, Women, and Store, and responsive Vercel delivery.',
    highlights: [
      'Unified visual language from initial collection preloader through apparel checkout.',
      'Lightweight interactive storefront engineered for mobile-first apparel discovery.',
      'Direct-to-consumer ownership covering brand direction, catalog curation, and UI engineering.',
    ],
    isRealScreen: true,
  },
];

const RUTBA_WALKTHROUGH_STEPS: PresentationSlide[] = [
  {
    id: 'rutba-storefront',
    stepNumber: '01',
    tabLabel: '01 Boutique',
    shortTitle: 'Luxury Editorial Storefront',
    screenUrlLabel: 'rutbabyrutaba.com',
    image: '/assets/aistudio/image_c0c12589.png',
    imageAlt:
      'Rutba Storefront luxury Pakistani fashion digital boutique hero displaying embroidered collections and Ready to Wear / Unstitched navigation',
    headline: 'Rutba Storefront — Pakistani Luxury Fashion Digital Boutique.',
    caption:
      'A luxury Pakistani fashion e-commerce storefront (rutbabyrutaba.com) built to showcase editorial collections, refined product storytelling, and seamless online shopping—paired with a dedicated admin dashboard for effortless catalog and pricing management.',
    highlights: [
      'High-end editorial storefront layout designed for luxury apparel presentation and smooth browsing.',
      'Custom Admin Catalog & Pricing Management Dashboard for quick product updates, inventory control, and pricing changes.',
      'Deployed live at rutbabyrutaba.com with responsive, fast-loading pages across desktop and mobile.',
      'End-to-end architecture covering both customer-facing boutique experience and backend management workflows.',
    ],
    isRealScreen: true,
  },
  {
    id: 'rutba-archive',
    stepNumber: '02',
    tabLabel: '02 Catalog',
    shortTitle: 'Boutique Archive & Multi-Currency Grid',
    screenUrlLabel: 'rutbabyrutaba.com/collections',
    image: '/assets/aistudio/image_3d1347f1.png',
    imageAlt:
      'Rutba collection catalog page featuring Ready to Wear and Unstitched filter taxonomy, product cards, and AED multi-currency pricing',
    headline: 'Structured Collection Archive & Custom Admin CMS',
    caption:
      'Browsing flows cleanly across 65+ seasonal archive articles with Ready To Wear, Unstitched, and embroidered fabric filters backed by real-time admin catalog and pricing controls.',
    highlights: [
      'Category taxonomy covering Best Sellers, Summer Collection, Ready To Wear, and Unstitched ensembles.',
      'Instant Admin Catalog & Pricing Dashboard updates for stock counts, swatches, and international currencies.',
      'Editorial product cards pairing clean photography with ratings, variant dots, and wishlist actions.',
    ],
    isRealScreen: true,
  },
  {
    id: 'rutba-craft',
    stepNumber: '03',
    tabLabel: '03 Heritage',
    shortTitle: 'By Rutaba Razzaq Brand Identity',
    screenUrlLabel: 'rutbabyrutaba.com/atelier',
    image: '/assets/aistudio/image_1294a69a.png',
    imageAlt:
      'Rutba by Rutaba Razzaq calligraphic crest launch screen with Preserving Craft Since 2026 signature on warm ivory',
    headline: 'Calligraphic Heritage & Luxury Brand Experience',
    caption:
      'Custom boutique entry pairing traditional calligraphic identity ("Preserving Craft Since 2026") with global shipping, verified checkout, and 24/7 concierge support.',
    highlights: [
      'Bespoke calligraphic crest and refined warm-ivory & obsidian visual contrast.',
      'Integrated Worldwide Shipping notice, order tracking, and direct WhatsApp concierge support.',
      'Complete brand-to-backend delivery designed for effortless luxury shopping on mobile and desktop.',
    ],
    isRealScreen: true,
  },
];

const STUDIO13_WALKTHROUGH_STEPS: PresentationSlide[] = [
  {
    id: 'studio13-arrangement',
    stepNumber: '01',
    tabLabel: '01 Arrange',
    shortTitle: 'Multi-Track Arrangement View',
    screenUrlLabel: 'apps.microsoft.com/13-studio',
    image: '/assets/aistudio/image_df89ce46.png',
    imageAlt:
      '13 Studio multi-track arrangement timeline showing Audio 1-4, MIDI 5-7, loop region, project assets browser, and track inspector',
    headline: '13 Studio — Streamlined Digital Audio Workstation for Windows.',
    caption:
      'A minimalist, streamlined Digital Audio Workstation (DAW) built for Windows and published on the Microsoft Store under Musico. Designed to give musicians and creators a fast, clutter-free workspace for recording, arranging, and producing audio without the steep learning curve of bloated studio software.',
    highlights: [
      'Clean, focused multi-track production interface built for quick ideation and audio arrangement.',
      'Published live on the Microsoft Store under the Musico brand.',
      'Designed for lightweight desktop performance and distraction-free creative workflows.',
      "Built alongside Musico's companion creative desktop suite (including RetroFilm).",
    ],
    isRealScreen: true,
  },
  {
    id: 'studio13-mixer',
    stepNumber: '02',
    tabLabel: '02 Mixer',
    shortTitle: 'Concert Console & Master Bus',
    screenUrlLabel: 'apps.microsoft.com/13-studio/mixer',
    image: '/assets/aistudio/image_707d8399.png',
    imageAlt:
      '13 Studio Mixer Console showing Audio and MIDI channel strips, inserts, sends, stereo pan, and 13 Master 2-bus stereo engine',
    headline: 'Concert Console v3.5 Pro & 13 Master Engine',
    caption:
      'Full vertical channel strips unify input routing, insert chains, sends, stereo panning, mute/solo/arm switches, and real-time peak/RMS metering beside a dedicated 2-bus stereo master strip.',
    highlights: [
      'Color-coded Audio & MIDI channel faders with instant Mute, Solo, Record Arm, and Monitor toggles.',
      'Per-track insert slots, send routing, and low-latency DSP audio engine monitoring.',
      'Dedicated 13 Master bus with stereo balance control, RMS/Peak readout, and buffer drop tracking.',
    ],
    isRealScreen: true,
  },
  {
    id: 'studio13-pianoroll',
    stepNumber: '03',
    tabLabel: '03 Piano Roll',
    shortTitle: 'MIDI Editor & Chord Builder',
    screenUrlLabel: 'apps.microsoft.com/13-studio/midi',
    image: '/assets/aistudio/image_97711e8c.png',
    imageAlt:
      '13 Studio Piano Roll editor displaying MIDI notes, chord palette, quantize/swing controls, scale highlight, and velocity lane',
    headline: 'Expressive MIDI Piano Roll & Built-In Chord Palette',
    caption:
      'Compose melodies and progressions quickly using one-click Major/Minor/7th chord insertion, scale highlighting, adaptive snap, quantize/swing/humanize tools, and a dedicated velocity lane.',
    highlights: [
      'One-click Chord Palette supporting Major, Minor, Diminished, Sus, 7, Maj7, and more.',
      'Real-time Scale Highlighting, Transpose Clip controls, and Quantize Strength / Swing sliders.',
      'Switchable automation lanes for Velocity, Modulation, Expression, Sustain, Pan, and Pitch Bend.',
    ],
    isRealScreen: true,
  },
  {
    id: 'studio13-launch',
    stepNumber: '04',
    tabLabel: '04 Workspace',
    shortTitle: 'Crystal Red Session Launcher',
    screenUrlLabel: 'apps.microsoft.com/13-studio/workspace',
    image: '/assets/aistudio/image_d45d1faa.png',
    imageAlt:
      '13 Studio clean session start view with Crystal Red theme, 13 billiard ball emblem, VST3 plugin browser, and live input signal meter',
    headline: 'Distraction-Free Crystal Red Theme & VST3 Support',
    caption:
      'Fast project startup with a signature Crystal Red interface, searchable Audio/MIDI/VST3 asset browser (supporting plugins like Splice INSTRUMENT and Surge XT), and live input signal metering.',
    highlights: [
      'Unified 4-stage workflow bar switching cleanly across Arrangement, Mixer, Piano Roll, and Routing Bus.',
      'Built-in Audio, MIDI, and VST3 plugin asset management with direct audio file import.',
      'Real-time L/R stereo input signal meter with Auto-Cue and low DSP overhead.',
    ],
    isRealScreen: true,
  },
];

const RETROFILM_WALKTHROUGH_STEPS: PresentationSlide[] = [
  {
    id: 'retrofilm-pink-crt',
    stepNumber: '01',
    tabLabel: '01 Showcase',
    shortTitle: 'Distraction-Free Vintage Screening',
    screenUrlLabel: 'apps.microsoft.com/retrofilm',
    image: '/assets/aistudio/image_0aa23e74.png',
    imageAlt:
      'RetroFilm Windows desktop app showing a pastel pink vintage CRT television screening a bunny scene in a warm wood-paneled room with collapsible Show Controls button',
    headline: 'RetroFilm — Creative Visual Film Application for Windows.',
    caption:
      'A creative visual film application built for Windows and published on the Microsoft Store under Musico. Designed to help creators craft vintage, film-inspired visuals with an intuitive, distraction-free desktop interface.',
    highlights: [
      'Clean, creator-focused desktop interface tailored for retro film aesthetics and visual styling.',
      'Published live on the Microsoft Store under the Musico brand alongside 13 Studio.',
      'Built for lightweight Windows performance and quick creative workflows.',
    ],
    isRealScreen: true,
  },
  {
    id: 'retrofilm-yellow-crt',
    stepNumber: '02',
    tabLabel: '02 Themes',
    shortTitle: 'Switchable Retro CRT Sets',
    screenUrlLabel: 'apps.microsoft.com/retrofilm/themes',
    image: '/assets/aistudio/image_fe3df3c5.png',
    imageAlt:
      'RetroFilm desktop interface switched to a classic yellow CRT television set with rotary dials and rabbit-ear antennas screening a nostalgic landscape',
    headline: 'Classic Hardware Themes & Collapsible Controls',
    caption:
      'Swap effortlessly between nostalgic television designs—like the pastel pink portable CRT and classic golden dial set—while keeping controls tucked behind a minimal Show Controls toggle.',
    highlights: [
      'Multiple curated retro CRT television frames with tactile dials and rabbit-ear antennas.',
      'Minimal Show Controls toggle keeps the full viewing room unobstructed during screening.',
      'Lightweight Windows build packaged and shipped on the Microsoft Store alongside 13 Studio.',
    ],
    isRealScreen: true,
  },
];

function mapWalkthroughToSlides(steps: WalkthroughStep[]): PresentationSlide[] {
  return steps.map((step) => ({
    id: step.id,
    stepNumber: step.stepNumber,
    tabLabel: step.tabLabel,
    shortTitle: step.shortTitle,
    screenUrlLabel: step.screenUrlLabel,
    image: step.image,
    imageAlt: step.imageAlt,
    headline: step.headline,
    caption: step.caption,
    highlights: step.highlights.map((h) => `${h.label}: ${h.detail}`),
    isRealScreen: true,
  }));
}

function buildSlidesForStudy(study: CaseStudy): {
  slides: PresentationSlide[];
  hasMultiScreens: boolean;
} {
  if (study.id === 'wedrink') {
    return {
      slides: mapWalkthroughToSlides(WEDRINK_WALKTHROUGH_STEPS),
      hasMultiScreens: true,
    };
  }

  if (study.id === 'maomi') {
    return {
      slides: mapWalkthroughToSlides(MAOMI_WALKTHROUGH_STEPS),
      hasMultiScreens: true,
    };
  }

  if (study.id === 'pakway') {
    return {
      slides: PAKWAY_WALKTHROUGH_STEPS,
      hasMultiScreens: true,
    };
  }

  if (study.id === 'bananawear') {
    return {
      slides: BANANAWEAR_WALKTHROUGH_STEPS,
      hasMultiScreens: true,
    };
  }

  if (study.id === 'rutba') {
    return {
      slides: RUTBA_WALKTHROUGH_STEPS,
      hasMultiScreens: true,
    };
  }

  if (study.id === 'musico') {
    return {
      slides: STUDIO13_WALKTHROUGH_STEPS,
      hasMultiScreens: true,
    };
  }

  if (study.id === 'retrofilm') {
    return {
      slides: RETROFILM_WALKTHROUGH_STEPS,
      hasMultiScreens: true,
    };
  }

  const domainLabel = study.liveUrl
    ? study.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : `${study.id}.case-study`;

  return {
    hasMultiScreens: false,
    slides: [
      {
        id: 'overview',
        stepNumber: '01',
        tabLabel: '01 Overview',
        shortTitle: study.subtitle,
        screenUrlLabel: domainLabel,
        image: study.image,
        imageAlt: study.imageAlt,
        headline: study.subtitle,
        caption: study.summary,
        highlights: study.outcomes,
      },
      {
        id: 'architecture',
        stepNumber: '02',
        tabLabel: '02 Build',
        shortTitle: 'Challenge & Execution',
        screenUrlLabel: `${domainLabel}/build`,
        image: study.image,
        imageAlt: study.imageAlt,
        headline: 'Challenge & Execution',
        caption: study.solution,
        highlights: [study.challenge],
      },
      {
        id: 'outcomes',
        stepNumber: '03',
        tabLabel: '03 Impact',
        shortTitle: 'Shipped Outcomes',
        screenUrlLabel: `${domainLabel}/impact`,
        image: study.image,
        imageAlt: study.imageAlt,
        headline: 'Measured Impact',
        caption: `Delivered as ${study.role.toLowerCase()} using ${study.stack.slice(0, 4).join(', ')}.`,
        highlights: study.outcomes,
      },
    ],
  };
}

export default function CaseStudyModal({
  study,
  onClose,
  onStartSimilar,
}: CaseStudyModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [cardTab, setCardTab] = useState<'slide' | 'brief'>('slide');
  const [focusImage, setFocusImage] = useState(false);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const lastWheelAtRef = useRef<number>(0);

  const { slides, hasMultiScreens } = useMemo(() => {
    if (!study) return { slides: [], hasMultiScreens: false };
    return buildSlidesForStudy(study);
  }, [study]);

  const activeSlide = slides[activeIndex] ?? slides[0];

  useEffect(() => {
    setActiveIndex(0);
    setSlideDirection(1);
    setCardTab('slide');
    setFocusImage(false);
    setFitMode('cover');
    setFailedImages({});
  }, [study?.id]);

  const selectSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex === activeIndex) return;
      setSlideDirection(targetIndex > activeIndex ? 1 : -1);
      setActiveIndex(targetIndex);
      setCardTab('slide');
    },
    [activeIndex],
  );

  const stepByDirection = useCallback(
    (direction: 'prev' | 'next') => {
      if (slides.length <= 1) return;
      setSlideDirection(direction === 'next' ? 1 : -1);
      setActiveIndex((prev) => getNextStepIndex(prev, direction, slides.length));
      setCardTab('slide');
    },
    [slides.length],
  );

  // Swipe / drag left or right directly on the full-screen project image
  const handleStageDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (slides.length <= 1) return;
      const distanceThreshold = 42;
      const velocityThreshold = 320;
      if (info.offset.x < -distanceThreshold || info.velocity.x < -velocityThreshold) {
        stepByDirection('next');
      } else if (info.offset.x > distanceThreshold || info.velocity.x > velocityThreshold) {
        stepByDirection('prev');
      }
    },
    [slides.length, stepByDirection],
  );

  // Mouse horizontal/vertical wheel scroll to slide smoothly between project screens
  const handleWheelSlide = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (slides.length <= 1) return;

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const dominantDelta = absX >= absY ? e.deltaX : e.deltaY;

      if (Math.abs(dominantDelta) < 16) return;

      const now = Date.now();
      if (now - lastWheelAtRef.current < 480) return;
      lastWheelAtRef.current = now;

      if (dominantDelta > 0) {
        stepByDirection('next');
      } else {
        stepByDirection('prev');
      }
    },
    [slides.length, stepByDirection],
  );

  useEffect(() => {
    if (!study) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        stepByDirection('next');
      } else if (e.key === 'ArrowLeft') {
        stepByDirection('prev');
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [study, onClose, stepByDirection]);

  const activeImgFailed = activeSlide ? Boolean(failedImages[activeSlide.image]) : false;

  return (
    <AnimatePresence>
      {study && activeSlide && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
          onWheel={handleWheelSlide}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#120405] text-[#F6F2EB]"
        >
          {/* Drag-Enabled Full-Viewport Project Image Stage */}
          <motion.div
            drag={slides.length > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleStageDragEnd}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
            className={`absolute inset-0 z-0 overflow-hidden ${
              slides.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`cs-bg-${study.id}-${activeSlide.id}-${fitMode}`}
                initial={
                  hasMultiScreens
                    ? { opacity: 0, scale: 1.04, x: slideDirection * 72 }
                    : { opacity: 0.85, scale: 1.03 }
                }
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={
                  hasMultiScreens
                    ? { opacity: 0, scale: 0.98, x: slideDirection * -72 }
                    : { opacity: 0.85, scale: 1.02 }
                }
                transition={{ duration: 0.56, ease: EASE_EDITORIAL }}
                className="relative h-full w-full"
              >
                {activeImgFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#1A0608] text-[#F6F2EB]/70">
                    <ImageIcon className="h-10 w-10 opacity-60" />
                    <p className="mt-3 text-sm font-medium">{study.title}</p>
                  </div>
                ) : (
                  <>
                    {fitMode === 'contain' && (
                      <img
                        src={activeSlide.image}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl select-none"
                      />
                    )}
                    <img
                      src={activeSlide.image}
                      alt={activeSlide.imageAlt}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [activeSlide.image]: true }))
                      }
                      className={`relative z-10 block h-full w-full select-none transition-transform duration-700 ${
                        fitMode === 'contain'
                          ? 'object-contain object-center p-4 sm:p-10 md:p-14'
                          : activeSlide.isRealScreen
                            ? 'object-cover object-top'
                            : 'object-cover object-center'
                      }`}
                    />
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Soft Feathered Scrim (No box, no borders — pure edge gradient for crisp transparent text readability) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${
              focusImage ? 'opacity-15' : 'opacity-100'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0C0203]/65 via-[#0C0203]/22 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0C0203]/88 via-[#0C0203]/42 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#0C0203]/86 via-[#0C0203]/38 to-transparent md:h-[48%]" />
          </div>

          {/* Top Floating Transparent Editorial Bar */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.42, delay: 0.08, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-6 pt-5 sm:px-10 md:px-14 md:pt-7"
          >
            <div
              className="pointer-events-auto flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F6F2EB]/90"
              style={{
                fontFamily: 'var(--font-inter)',
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.7)',
              }}
            >
              <span className="text-[#F2B7B4]">
                {study.id === 'retrofilm'
                  ? `CASE STUDY — ${study.categoryLabel}`
                  : `${study.index} / CASE STUDY — ${study.categoryLabel}`}
              </span>
              <span
                className="hidden lowercase tracking-normal text-[#F6F2EB]/65 lg:inline"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                — {activeSlide.screenUrlLabel}
              </span>
            </div>

            {/* Minimal Translucent Text Controls (Zero heavy boxes) */}
            <div className="pointer-events-auto flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setFocusImage((prev) => !prev)}
                aria-pressed={focusImage}
                className="inline-flex items-center gap-1.5 py-1.5 text-xs font-semibold tracking-wide text-[#F6F2EB]/85 transition-colors hover:text-white whitespace-nowrap cursor-pointer"
                style={{
                  fontFamily: 'var(--font-inter)',
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.75)',
                }}
              >
                {focusImage ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Show Text</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Clean Image</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setFitMode((prev) => (prev === 'cover' ? 'contain' : 'cover'))}
                aria-label={fitMode === 'cover' ? 'Fit entire screen inside view' : 'Fill full screen'}
                className="hidden items-center gap-1.5 py-1.5 text-xs font-semibold tracking-wide text-[#F6F2EB]/85 transition-colors hover:text-white sm:inline-flex whitespace-nowrap cursor-pointer"
                style={{
                  fontFamily: 'var(--font-inter)',
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.75)',
                }}
              >
                {fitMode === 'cover' ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" />
                    <span>Fit Screen</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Fill Screen</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F6F2EB]/30 bg-black/20 text-[#F6F2EB] backdrop-blur-xs transition-all duration-200 hover:border-[#F6F2EB] hover:bg-[#F6F2EB] hover:text-[#8B1518] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          {/* Compact Title Only when "Clean Image" is Toggled */}
          <AnimatePresence>
            {focusImage && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                className="pointer-events-none relative z-20 mx-auto mt-auto mb-7 flex w-full max-w-[1440px] items-end justify-between px-6 sm:px-10 md:px-14"
              >
                <div style={{ textShadow: '0 4px 24px rgba(0, 0, 0, 0.85)' }}>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F2B7B4]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {study.categoryLabel} · {activeSlide.tabLabel}
                  </p>
                  <h2
                    className="mt-1 uppercase text-[#F6F2EB]"
                    style={{
                      fontFamily: 'var(--font-editorial)',
                      fontSize: 'clamp(1.65rem, 3vw, 2.5rem)',
                      lineHeight: 0.94,
                    }}
                  >
                    {study.title}
                  </h2>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Transparent Editorial Text Overlay Directly Over Full Image (Clean, Spacious & Box-Free) */}
          <AnimatePresence initial={false}>
            {!focusImage && (
              <motion.div
                key="transparent-editorial-overlay"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 14 }}
                transition={{ duration: 0.44, delay: 0.06, ease: EASE_EDITORIAL }}
                className="pointer-events-none relative z-20 mx-auto mt-auto flex w-full max-w-[1440px] flex-col justify-between gap-8 px-6 pb-7 sm:px-10 md:flex-row md:items-end md:px-14 md:pb-12"
              >
                {/* Left: Minimal Aligned Editorial Narrative */}
                <div
                  className="pointer-events-auto w-full max-w-[490px]"
                  style={{ textShadow: '0 2px 20px rgba(0, 0, 0, 0.72)' }}
                >
                  {/* Clean Eyebrow */}
                  <p
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#F2B7B4]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {study.role}
                  </p>

                  {/* Balanced Display Title */}
                  <h2
                    id="case-study-modal-title"
                    className="mt-2.5 uppercase text-[#F6F2EB]"
                    style={{
                      fontFamily: 'var(--font-editorial)',
                      fontSize: 'clamp(1.85rem, 3vw, 2.7rem)',
                      fontWeight: 400,
                      lineHeight: 0.96,
                      letterSpacing: '0.005em',
                    }}
                  >
                    {study.title}
                  </h2>

                  {/* Spacious Underline Navigation Tabs */}
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#F6F2EB]/15">
                    {slides.map((slide, idx) => {
                      const isActive = idx === activeIndex && cardTab === 'slide';
                      const compactLabel = hasMultiScreens
                        ? `${slide.stepNumber} ${slide.tabLabel.replace(/^\d+\s*/, '').split(' ')[0]}`
                        : slide.tabLabel;

                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => selectSlide(idx)}
                          className={`relative pb-2.5 text-xs font-medium tracking-[0.04em] transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                            isActive
                              ? 'text-[#F6F2EB]'
                              : 'text-[#F6F2EB]/55 hover:text-[#F6F2EB]'
                          }`}
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {compactLabel}
                          {isActive && (
                            <motion.span
                              layoutId={`cs-active-tab-line-${study.id}`}
                              transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                              className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#F2B7B4]"
                            />
                          )}
                        </button>
                      );
                    })}

                    {hasMultiScreens && (
                      <button
                        type="button"
                        onClick={() =>
                          setCardTab((prev) => (prev === 'brief' ? 'slide' : 'brief'))
                        }
                        className={`relative pb-2.5 text-xs font-medium tracking-[0.04em] transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                          cardTab === 'brief'
                            ? 'text-[#F2B7B4]'
                            : 'text-[#F2B7B4]/65 hover:text-[#F2B7B4]'
                        }`}
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        Brief
                        {cardTab === 'brief' && (
                          <motion.span
                            layoutId={`cs-active-tab-line-${study.id}`}
                            transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                            className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#F2B7B4]"
                          />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Clean Concise Narrative Copy */}
                  <div className="mt-5 min-h-[112px]">
                    <AnimatePresence mode="wait" initial={false}>
                      {cardTab === 'slide' ? (
                        <motion.div
                          key={`cs-copy-${study.id}-${activeSlide.id}`}
                          initial={{ opacity: 0, x: slideDirection * 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: slideDirection * -16 }}
                          transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                          className="space-y-2.5"
                        >
                          <h3
                            className="text-[15px] font-semibold tracking-tight text-[#F6F2EB] sm:text-base"
                            style={{ fontFamily: 'var(--font-inter)' }}
                          >
                            {activeSlide.shortTitle}
                          </h3>
                          <p
                            className="max-w-[46ch] text-[13px] leading-[1.65] text-[#F6F2EB]/88 sm:text-sm"
                            style={{ fontFamily: 'var(--font-inter)' }}
                          >
                            {activeSlide.caption}
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`cs-brief-${study.id}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
                          className="space-y-2.5"
                        >
                          <p
                            className="max-w-[46ch] text-[13px] leading-[1.65] text-[#F6F2EB]/90 sm:text-sm"
                            style={{ fontFamily: 'var(--font-inter)' }}
                          >
                            {study.challenge}
                          </p>
                          <p
                            className="text-xs leading-relaxed text-[#F2B7B4]/95"
                            style={{ fontFamily: 'var(--font-inter)' }}
                          >
                            {study.stack.slice(0, 4).join(' · ')}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Clean Action Row */}
                  <div className="mt-6 flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={() => onStartSimilar(study.serviceValue, study.title)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-sm bg-[#F6F2EB] px-5 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[#8B1518] shadow-lg transition-all duration-200 hover:bg-white whitespace-nowrap cursor-pointer"
                      style={{
                        fontFamily: 'var(--font-inter)',
                        textShadow: 'none',
                      }}
                    >
                      <span>Start Similar Project</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    {study.liveUrl && (
                      <a
                        href={study.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border-b border-[#F6F2EB]/50 pb-1 text-xs font-medium uppercase tracking-[0.1em] text-[#F6F2EB]/90 transition-colors hover:border-[#F6F2EB] hover:text-white whitespace-nowrap cursor-pointer"
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        <span>{study.liveLabel || 'Visit Live'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Bottom-Right Minimal Slide Controls */}
                {slides.length > 1 && (
                  <div
                    className="pointer-events-auto flex items-center justify-between gap-4 md:ml-auto md:flex-col md:items-end"
                    style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.75)' }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="text-xs font-medium tracking-[0.12em] text-[#F6F2EB]/80 tabular-nums"
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        {String(activeIndex + 1).padStart(2, '0')} /{' '}
                        {String(slides.length).padStart(2, '0')}
                      </span>
                      <div className="flex items-center gap-2">
                        {slides.map((slide, idx) => (
                          <button
                            key={`slide-dot-${slide.id}`}
                            type="button"
                            onClick={() => selectSlide(idx)}
                            aria-label={`Go to ${slide.tabLabel}`}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                              idx === activeIndex
                                ? 'w-7 bg-[#F6F2EB]'
                                : 'w-2 bg-[#F6F2EB]/40 hover:bg-[#F6F2EB]/75'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className="hidden text-[11px] font-medium tracking-[0.06em] text-[#F6F2EB]/65 sm:inline"
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        Scroll or swipe left to slide
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Previous ${study.title} slide`}
                          onClick={() => stepByDirection('prev')}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F6F2EB]/35 bg-black/20 text-[#F6F2EB] backdrop-blur-xs transition-all duration-200 hover:border-[#F6F2EB] hover:bg-[#F6F2EB] hover:text-[#8B1518] cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Next ${study.title} slide`}
                          onClick={() => stepByDirection('next')}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F6F2EB]/35 bg-[#8B1518]/85 text-[#F6F2EB] backdrop-blur-xs transition-all duration-200 hover:bg-[#A61B1F] cursor-pointer"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
