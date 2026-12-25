import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion, type PanInfo } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowLeft } from 'lucide-react';
import { CASE_STUDIES, type CaseStudy } from '../data/portfolioData';
import caseWedrinkImg from '../assets/images/case_wedrink_portal_1797933915601.jpg';
import casePakwayImg from '../assets/images/case_pakway_logistics_1797933916218.jpg';
// Hidden until public launch:
// import caseBananawearImg from '../assets/images/case_bananawear_streetwear_1797933915765.jpg';
import caseMusicoImg from '../assets/images/case_musico_desktop_1797933916420.jpg';
import caseRutbaImg from '../assets/images/case_rutba_fashion_1797933915878.jpg';

interface SampleProjectsSectionProps {
  onNavigateToCaseStudies: () => void;
  onOpenStudy?: (study: CaseStudy) => void;
  onNavigateToSection?: (sectionId: string) => void;
}

const GALLERY_ITEMS = [
  {
    id: 'wedrink',
    badge: '01',
    title: 'WeDrink B2B Portal',
    subtitle: 'Franchise Order & Supply Management System',
    category: 'B2B',
    image: '/assets/aistudio/image_e259a651.png',
    fallbackImage: caseWedrinkImg,
  },
  {
    id: 'maomi',
    badge: '02',
    title: 'Maomi Chinese',
    subtitle: 'Gamified Mandarin Language Learning App',
    category: 'EDTECH',
    image: '/assets/aistudio/image_ddeba6d7.png',
    fallbackImage: '/assets/aistudio/image_7c5a7b93.png',
  },
  {
    id: 'pakway',
    badge: '03',
    title: 'PakWay',
    subtitle: 'Cross-Border Personal Shopping & Escrow Sourcing Platform',
    category: 'E-COMMERCE · B2B',
    categories: ['E-COMMERCE', 'B2B'] as string[],
    image: '/assets/aistudio/image_8871ce59.png',
    fallbackImage: casePakwayImg,
  },
  /* Hidden until public launch:
  {
    id: 'bananawear',
    badge: '04',
    title: 'Bananawear',
    subtitle: 'Minimalist Streetwear Fashion E-Commerce',
    category: 'E-COMMERCE',
    image: '/assets/aistudio/image_982703ee.png',
    fallbackImage: caseBananawearImg,
  },
  */
  {
    id: 'musico',
    badge: '04',
    title: '13 Studio',
    subtitle: 'Streamlined DAW & Audio Production Software',
    category: 'DESKTOP APPS',
    image: '/assets/aistudio/image_df89ce46.png',
    fallbackImage: caseMusicoImg,
  },
  {
    id: 'rutba',
    badge: '05',
    title: 'Rutba Storefront',
    subtitle: 'Luxury Fashion E-Commerce & Digital Boutique',
    category: 'E-COMMERCE',
    image: '/assets/aistudio/image_c0c12589.png',
    fallbackImage: caseRutbaImg,
  },
  {
    id: 'retrofilm',
    badge: '06',
    title: 'RetroFilm',
    subtitle: 'Creative Visual Film & Retro Styling Desktop App',
    category: 'DESKTOP APPS',
    image: '/assets/aistudio/image_0aa23e74.png',
    fallbackImage: '/assets/aistudio/image_fe3df3c5.png',
  },
];

const MAOMI_FULL_STUDY: CaseStudy = {
  id: 'maomi',
  index: '02',
  title: 'Maomi Chinese',
  subtitle: 'Gamified Mandarin Language Learning App (HSK 1–4)',
  category: 'fullstack',
  categoryLabel: 'EdTech & Gamified Learning',
  year: '2025',
  role: 'Product Concept, Frontend Engineering & Deployment',
  image: '/assets/aistudio/image_ddeba6d7.png',
  imageAlt: 'Maomi Chinese gamified Mandarin learning interface showing HSK character progression',
  liveUrl: 'https://maomi-chinese.vercel.app',
  liveLabel: 'Visit maomi-chinese.vercel.app',
  summary:
    'Gamified HSK 1–4 Mandarin learning web app structured around character recognition, Pinyin mapping, and four-tone recall.',
  challenge:
    'Early-stage Mandarin learners often struggle with character recognition, Pinyin mapping, and four-tone recall when using static word lists or cluttered flashcards.',
  solution:
    'Built gamified character-matching gameplay structured around HSK 1–4 progression with immediate visual feedback for recognition speed and accuracy.',
  outcomes: [
    'Interactive HSK 1–4 tier progression and gameplay loop',
    'Immediate visual feedback for character and tone recall',
    'Lightweight web architecture deployed on Vercel for instant browser access',
  ],
  stack: ['React', 'Vite', 'Tailwind CSS', 'Gamified UX', 'Vercel Deployment'],
  serviceValue: 'Full-Stack Development',
};

const RETROFILM_FULL_STUDY: CaseStudy = {
  id: 'retrofilm',
  index: '06',
  title: 'RetroFilm',
  subtitle: 'RetroFilm — Creative Visual Film Application for Windows.',
  category: 'sales-desktop',
  categoryLabel: 'DESKTOP APPS',
  year: '2026',
  role: 'Product Design, Desktop App Development & Microsoft Store Publishing',
  image: '/assets/aistudio/image_0aa23e74.png',
  imageAlt:
    'RetroFilm creative visual film Windows desktop interface displaying a pastel pink vintage CRT television inside a warm wood-paneled room with floating Show Controls toggle',
  liveUrl: 'https://apps.microsoft.com/detail/9PC3SH16PVZ1?hl=en-us&gl=US&ocid=pdpshare',
  liveLabel: 'View on Microsoft Store',
  summary:
    'A creative visual film application built for Windows and published on the Microsoft Store under Musico. Designed to help creators craft vintage, film-inspired visuals with an intuitive, distraction-free desktop interface.',
  challenge:
    'Creators looking for nostalgic film presentation often face bloated editing suites or harsh UI chrome that distracts from mood, framing, and vintage styling.',
  solution:
    'Designed and shipped RetroFilm for Windows under the Musico brand—pairing switchable vintage CRT television environments, nostalgic warmth, and collapsible controls inside a lightweight desktop package.',
  outcomes: [
    'Clean, creator-focused desktop interface tailored for retro film aesthetics and visual styling.',
    'Published live on the Microsoft Store under the Musico brand alongside 13 Studio.',
    'Built for lightweight Windows performance and quick creative workflows.',
  ],
  stack: ['Windows Desktop', 'Microsoft Store', 'RetroFilm', 'Musico Suite'],
  serviceValue: 'Software Development',
};

const FILTER_PILLS = ['ALL', 'B2B', 'EDTECH', 'E-COMMERCE', 'DESKTOP APPS'] as const;

interface FloatingDeviceCutoutProps {
  src: string;
  alt: string;
  floatVariant: 'phone' | 'laptop';
  prefersReducedMotion: boolean | null;
  onClick?: () => void;
  className?: string;
}

function FloatingDeviceCutout({
  src,
  alt,
  floatVariant,
  prefersReducedMotion,
  onClick,
  className = '',
}: FloatingDeviceCutoutProps) {
  const isPhone = floatVariant === 'phone';
  const floatClass = prefersReducedMotion
    ? ''
    : isPhone
      ? 'animate-device-float-phone'
      : 'animate-device-float-laptop';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={alt}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.06, y: isPhone ? -8 : -6 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative block w-full cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F6F2EB] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`block h-auto w-full object-contain drop-shadow-[0_24px_34px_rgba(24,3,5,0.68)] transition-[filter,transform] duration-300 group-hover:drop-shadow-[0_32px_42px_rgba(24,3,5,0.85)] will-change-transform select-none ${floatClass}`}
      />
    </motion.button>
  );
}

export default function SampleProjectsSection({
  onNavigateToCaseStudies,
  onOpenStudy,
}: SampleProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastWheelAtRef = useRef<number>(0);
  const [currentSlide, setCurrentSlide] = useState<0 | 1>(0);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Smooth parallax curves for floating device cutouts on cover
  const topRightY = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const topRightRotate = useTransform(scrollYProgress, [0, 1], [2, 7]);

  const bottomLeftY = useTransform(scrollYProgress, [0, 1], [12, -12]);
  const bottomLeftRotate = useTransform(scrollYProgress, [0, 1], [-3, -8]);

  // Handle Drag Gesture: Dragging left on Slide 0 slides to Gallery (Slide 1)
  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const swipeDistanceThreshold = 45;
      const swipeVelocityThreshold = 350;

      if (currentSlide === 0) {
        // Dragging left (negative x) reveals Project Gallery
        if (info.offset.x < -swipeDistanceThreshold || info.velocity.x < -swipeVelocityThreshold) {
          setCurrentSlide(1);
        }
      } else {
        // Dragging right (positive x) goes back to Cover
        if (info.offset.x > swipeDistanceThreshold || info.velocity.x > swipeVelocityThreshold) {
          setCurrentSlide(0);
        }
      }
    },
    [currentSlide],
  );

  // Handle horizontal scroll wheel / trackpad swipe left-right (without hijacking vertical page scroll)
  const handleHorizontalWheel = useCallback(
    (e: React.WheelEvent<HTMLElement>) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const isShiftScroll = e.shiftKey && absY > 14;
      const horizontalDelta = absX >= absY && absX > 14 ? e.deltaX : isShiftScroll ? e.deltaY : 0;

      if (Math.abs(horizontalDelta) < 14) return;

      const now = Date.now();
      if (now - lastWheelAtRef.current < 520) return;
      lastWheelAtRef.current = now;

      if (horizontalDelta > 0 && currentSlide === 0) {
        setCurrentSlide(1);
      } else if (horizontalDelta < 0 && currentSlide === 1) {
        setCurrentSlide(0);
      }
    },
    [currentSlide],
  );

  // Keyboard navigation between slides
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && currentSlide === 0) {
        setCurrentSlide(1);
      } else if (e.key === 'ArrowLeft' && currentSlide === 1) {
        setCurrentSlide(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide]);

  // Clicking any card opens its detailed modal directly on demand
  const handleCardClick = (item: (typeof GALLERY_ITEMS)[0]) => {
    if (item.id === 'maomi') {
      onOpenStudy?.(MAOMI_FULL_STUDY);
      return;
    }
    if (item.id === 'retrofilm') {
      onOpenStudy?.(RETROFILM_FULL_STUDY);
      return;
    }
    const found = CASE_STUDIES.find((c) => c.id === item.id);
    if (found) {
      onOpenStudy?.(found);
    }
  };

  const filteredItems = GALLERY_ITEMS.filter((item) => {
    if (activeFilter === 'ALL') return true;
    const itemCategories = 'categories' in item && Array.isArray(item.categories)
      ? item.categories
      : [item.category];
    if (activeFilter === 'B2B') return itemCategories.includes('B2B') || item.id === 'wedrink';
    if (activeFilter === 'EDTECH') return itemCategories.includes('EDTECH');
    if (activeFilter === 'E-COMMERCE') return itemCategories.includes('E-COMMERCE');
    if (activeFilter === 'DESKTOP APPS') return itemCategories.includes('DESKTOP APPS');
    return true;
  });

  return (
    <section
      ref={sectionRef}
      id="sample-projects"
      aria-labelledby="sample-projects-heading"
      onWheel={handleHorizontalWheel}
      className="bg-crimson-editorial relative z-20 min-h-[100svh] w-full scroll-mt-16 overflow-x-hidden text-[#F6F2EB]"
    >
      {/* Subtle organic crimson paper mottle & fine editorial grain overlays */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
      />

      {/* Main Drag-Enabled Horizontal Slider Stage */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.25}
        onDragEnd={handleDragEnd}
        className="relative z-20 w-full cursor-grab active:cursor-grabbing"
      >
        <AnimatePresence mode="wait" initial={false}>
          {currentSlide === 0 ? (
            /* SLIDE 0: Sample Projects Iconic Editorial Cover */
            <motion.div
              key="slide-cover"
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1440px] flex-col justify-between gap-2 px-5 py-5 sm:px-8 sm:py-6 md:px-12 md:py-7"
            >
              {/* Top Row: Background-removed animated floating iPhone showcase */}
              <div className="flex w-full justify-end pr-2 md:pr-10 lg:pr-16">
                <motion.div
                  style={{ y: topRightY, rotate: topRightRotate }}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="w-[112px] shrink-0 origin-center sm:w-[142px] md:w-[166px] lg:w-[184px] will-change-transform"
                >
                  <FloatingDeviceCutout
                    src="/assets/sample-phone-cutout.png"
                    alt="Open PakWay mobile commerce case study"
                    floatVariant="phone"
                    prefersReducedMotion={prefersReducedMotion}
                    onClick={() => {
                      const pakway = GALLERY_ITEMS.find((g) => g.id === 'pakway');
                      if (pakway) handleCardClick(pakway);
                    }}
                  />
                </motion.div>
              </div>

              {/* Centerpiece Typography: "Sample" script above-left of "PROJECTS" */}
              <div className="relative z-20 mx-auto flex w-full max-w-[1120px] flex-col items-start">
                <p
                  aria-hidden="true"
                  className="mb-1.5 ml-1 -rotate-3 text-[#F6F2EB] select-none sm:mb-2 sm:ml-3 md:ml-4"
                  style={{
                    fontFamily: 'var(--font-script)',
                    fontSize: 'clamp(2.05rem, 4.4vw, 4rem)',
                    fontWeight: 600,
                    lineHeight: 0.95,
                    letterSpacing: '0.01em',
                  }}
                >
                  Sample
                </p>

                <h2
                  id="sample-projects-heading"
                  className="w-full text-center uppercase text-[#F6F2EB] select-none whitespace-nowrap"
                  style={{
                    fontFamily: 'var(--font-editorial)',
                    fontSize: 'clamp(3.45rem, 13vw, 11.4rem)',
                    fontWeight: 400,
                    lineHeight: 0.88,
                    letterSpacing: '-0.01em',
                  }}
                >
                  <span className="sr-only">Sample </span>PROJECTS
                </h2>

                {/* Prompt button to slide left into Project Gallery */}
                <div className="mx-auto mt-3.5 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setCurrentSlide(1)}
                    className="group inline-flex items-center gap-2 rounded-full border border-[#F6F2EB]/40 bg-white/10 px-5 py-2 text-xs font-semibold tracking-wider uppercase text-[#F6F2EB] backdrop-blur-md transition-all hover:border-[#F6F2EB] hover:bg-[#F6F2EB] hover:text-[#8B1518] cursor-pointer"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    <span>Slide Left To Explore Project Gallery</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Bottom Row: Background-removed animated floating MacBook showcase + Navigation Cue */}
              <div className="relative flex w-full flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between md:pl-8 lg:pl-14">
                <motion.div
                  style={{ y: bottomLeftY, rotate: bottomLeftRotate }}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="w-[162px] shrink-0 origin-center sm:w-[208px] md:w-[242px] lg:w-[268px] will-change-transform"
                >
                  <FloatingDeviceCutout
                    src="/assets/sample-laptop-cutout.png"
                    alt="Open WeDrink B2B web dashboard case study"
                    floatVariant="laptop"
                    prefersReducedMotion={prefersReducedMotion}
                    onClick={() => {
                      const wedrink = GALLERY_ITEMS.find((g) => g.id === 'wedrink');
                      if (wedrink) handleCardClick(wedrink);
                    }}
                  />
                </motion.div>

                <div className="flex w-full justify-center sm:w-auto sm:pb-1 md:pr-4">
                  <button
                    type="button"
                    onClick={onNavigateToCaseStudies}
                    className="group inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#F6F2EB]/45 bg-[#8B1518]/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F2EB] transition-all duration-200 hover:border-[#F6F2EB] hover:bg-[#F6F2EB] hover:text-[#8B1518] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F2EB] whitespace-nowrap shrink-0 cursor-pointer"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    <span>Scroll to Disciplines</span>
                    <ArrowDown
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
                    />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* SLIDE 1: Project Gallery (Matching Reference Screenshot) */
            <motion.div
              key="slide-gallery"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto flex w-full max-w-[1440px] flex-col justify-between px-6 py-6 md:px-12 md:py-8"
            >
              {/* Header Row: Eyebrow + Script/Condensed Title + Frosted Filter Pills */}
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex flex-col">
                  <span
                    className="text-xs font-bold tracking-[0.16em] text-[#F6F2EB]/80 uppercase"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    03 / PROJECT GALLERY
                  </span>
                  <div className="mt-2.5">
                    <p
                      aria-hidden="true"
                      className="ml-1 text-[#F6F2EB] select-none"
                      style={{
                        fontFamily: 'var(--font-script)',
                        fontSize: 'clamp(2.2rem, 4vw, 3.8rem)',
                        fontWeight: 600,
                        lineHeight: 0.95,
                      }}
                    >
                      Project
                    </p>
                    <h3
                      className="uppercase text-[#F6F2EB] select-none"
                      style={{
                        fontFamily: 'var(--font-editorial)',
                        fontSize: 'clamp(3.2rem, 8.5vw, 7.5rem)',
                        fontWeight: 400,
                        lineHeight: 0.88,
                        letterSpacing: '-0.01em',
                      }}
                    >
                      GALLERY
                    </h3>
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0">
                  {FILTER_PILLS.map((filter) => {
                    const isActive = activeFilter === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setActiveFilter(filter)}
                        className={`rounded-full px-4 py-2 text-xs font-bold tracking-[0.08em] transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'bg-[#F6F2EB] text-[#8B1518] shadow-[0_4px_16px_rgba(246,242,235,0.25)]'
                            : 'border border-white/25 bg-white/10 text-[#F6F2EB] backdrop-blur-md hover:bg-white/20 hover:border-white/50'
                        }`}
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        {filter}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3x2 Grid of 6 Frosted Glass Cards */}
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filteredItems.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => handleCardClick(item)}
                      className="group relative flex flex-col justify-between rounded-2xl border border-white/20 bg-white/[0.08] p-5 shadow-[0_18px_44px_rgba(25,3,5,0.45)] backdrop-blur-md transition-all duration-300 hover:border-white/40 hover:bg-white/[0.13] hover:shadow-[0_24px_56px_rgba(25,3,5,0.6)] cursor-pointer"
                    >
                      {/* Top Row: Number Badge */}
                      <div className="flex items-center justify-between">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-[#160305]/65 text-xs font-bold text-[#F6F2EB] shadow-sm tabular-nums">
                          {item.badge}
                        </span>
                        <span className="text-[11px] font-semibold tracking-wider text-[#F6F2EB]/60 uppercase">
                          {item.category}
                        </span>
                      </div>

                      {/* Screen Preview Thumbnail Frame */}
                      <div className="relative mt-3.5 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-black/25">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            if (item.fallbackImage) {
                              (e.target as HTMLImageElement).src = item.fallbackImage;
                            }
                          }}
                          className="block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105 select-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60" />
                      </div>

                      {/* Card Content */}
                      <div className="mt-4 flex flex-col">
                        <h4
                          className="text-lg font-bold text-[#F6F2EB] group-hover:text-white"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {item.title}
                        </h4>
                        <p
                          className="mt-1 text-xs font-medium text-[#F6F2EB]/75 line-clamp-1"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {item.subtitle}
                        </p>
                      </div>

                      {/* Bottom Action Pill */}
                      <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3.5">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#F6F2EB] uppercase transition-all duration-200 group-hover:border-[#F6F2EB] group-hover:bg-[#F6F2EB] group-hover:text-[#8B1518]"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          <span>CASE STUDY</span>
                          <ArrowRight className="h-3 w-3" />
                        </span>

                        <span className="text-[11px] font-semibold text-[#F6F2EB]/50 group-hover:text-[#F6F2EB]/80">
                          Click to view →
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Bottom Back Button */}
              <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentSlide(0)}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F6F2EB]/80 hover:text-white cursor-pointer"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Return to Cover</span>
                </button>

                <button
                  type="button"
                  onClick={onNavigateToCaseStudies}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F6F2EB]/80 hover:text-white cursor-pointer"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  <span>Continue to Disciplines</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
