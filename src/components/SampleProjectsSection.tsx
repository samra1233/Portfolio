import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, type PanInfo } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { CASE_STUDIES, type CaseStudy } from '../data/portfolioData';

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
    image: '/assets/aistudio/image_ddeba6d7.png',
    fallbackImage: '/src/assets/images/case_wedrink_portal_1797933915601.jpg',
  },
  {
    id: 'maomi',
    badge: '02',
    title: 'Maomi Chinese',
    subtitle: 'Gamified Mandarin Language Learning App',
    category: 'EDTECH',
    image: '/assets/aistudio/image_e259a651.png',
    fallbackImage: '/assets/aistudio/image_02384e2e.png',
  },
  {
    id: 'pakway',
    badge: '03',
    title: 'PakWay',
    subtitle: 'Cross-Border E-Commerce & Shipping Platform',
    category: 'E-COMMERCE',
    image: '/src/assets/images/case_pakway_logistics_1797933916218.jpg',
    fallbackImage: '/assets/aistudio/image_1db7763a.png',
  },
  {
    id: 'bananawear',
    badge: '04',
    title: 'Bananawear',
    subtitle: 'Minimalist Streetwear Fashion E-Commerce',
    category: 'E-COMMERCE',
    image: '/src/assets/images/case_bananawear_streetwear_1797933915765.jpg',
  },
  {
    id: 'musico',
    badge: '05',
    title: '13 Studio',
    subtitle: 'Streamlined DAW & Audio Production Software',
    category: 'DESKTOP APPS',
    image: '/src/assets/images/case_musico_desktop_1797933916420.jpg',
  },
  {
    id: 'rutba',
    badge: '06',
    title: 'Rutba Storefront',
    subtitle: 'Luxury Fashion E-Commerce & Digital Boutique',
    category: 'E-COMMERCE',
    image: '/src/assets/images/case_rutba_fashion_1797933915878.jpg',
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
  image: '/assets/aistudio/image_e259a651.png',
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

const FILTER_PILLS = ['ALL', 'B2B', 'EDTECH', 'E-COMMERCE', 'DESKTOP APPS'] as const;

function PolaroidPhoto({
  src,
  alt,
  fallbackLabel,
}: {
  src: string;
  alt: string;
  fallbackLabel: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center bg-[#731013] p-4 text-center text-[#F6F2EB]/90">
        <ImageIcon className="h-6 w-6 opacity-75" />
        <span className="mt-2 text-[11px] font-medium tracking-wide">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div className="aspect-square w-full overflow-hidden bg-[#731013]">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="block h-full w-full object-cover object-center select-none"
      />
    </div>
  );
}

export default function SampleProjectsSection({
  onNavigateToCaseStudies,
  onOpenStudy,
}: SampleProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [currentSlide, setCurrentSlide] = useState<0 | 1>(0);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Parallax curves for floating polaroids on cover
  const topRightY = useTransform(scrollYProgress, [0, 1], [-24, 24]);
  const topRightRotate = useTransform(scrollYProgress, [0, 1], [3, 9]);

  const bottomLeftY = useTransform(scrollYProgress, [0, 1], [24, -22]);
  const bottomLeftRotate = useTransform(scrollYProgress, [0, 1], [-4, -10]);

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
    const found = CASE_STUDIES.find((c) => c.id === item.id);
    if (found) {
      onOpenStudy?.(found);
    }
  };

  const filteredItems = GALLERY_ITEMS.filter((item) => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'B2B') return item.category === 'B2B' || item.id === 'wedrink' || item.id === 'pakway';
    if (activeFilter === 'EDTECH') return item.category === 'EDTECH';
    if (activeFilter === 'E-COMMERCE') return item.category === 'E-COMMERCE';
    if (activeFilter === 'DESKTOP APPS') return item.category === 'DESKTOP APPS';
    return true;
  });

  return (
    <section
      ref={sectionRef}
      id="sample-projects"
      aria-labelledby="sample-projects-heading"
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(92,10,13,0.42)_100%)]"
      />

      {/* Top Floating Slide Switcher & Drag Navigation Cue */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-6 md:px-12 md:pt-8">
        <div className="flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setCurrentSlide(0)}
            className={`rounded-full px-3 py-1 text-[11px] font-bold tracking-wide transition-all duration-200 cursor-pointer ${
              currentSlide === 0
                ? 'bg-[#F6F2EB] text-[#8B1518] shadow-sm'
                : 'text-[#F6F2EB]/80 hover:text-white'
            }`}
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            01 Cover
          </button>
          <button
            type="button"
            onClick={() => setCurrentSlide(1)}
            className={`flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide transition-all duration-200 cursor-pointer ${
              currentSlide === 1
                ? 'bg-[#F6F2EB] text-[#8B1518] shadow-sm'
                : 'text-[#F6F2EB]/80 hover:text-white'
            }`}
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            <span>02 Project Gallery</span>
            <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[9px]">6</span>
          </button>
        </div>

        {/* Drag Hint Tooltip */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#F6F2EB]/75">
          {currentSlide === 0 ? (
            <button
              type="button"
              onClick={() => setCurrentSlide(1)}
              className="group inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
            >
              <span>← Drag left for Project Gallery</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentSlide(0)}
              className="group inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Drag right for Cover →</span>
            </button>
          )}
        </div>
      </div>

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
              className="relative mx-auto flex min-h-[calc(100svh-6rem)] w-full max-w-[1440px] flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 md:px-12 md:py-8"
            >
              {/* Top Row: Top-right clockwise-tilted Polaroid with scroll parallax */}
              <div className="flex w-full justify-end pr-1 md:pr-10 lg:pr-16">
                <motion.figure
                  style={{ y: topRightY, rotate: topRightRotate }}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="w-[118px] shrink-0 origin-center rounded-[2px] bg-[#F6F2EB] p-2 pb-4 shadow-[0_22px_42px_-12px_rgba(32,4,6,0.68)] ring-1 ring-black/10 sm:w-[150px] sm:p-2.5 sm:pb-6 md:w-[172px] md:p-2.5 md:pb-6 lg:w-[192px] will-change-transform"
                >
                  <PolaroidPhoto
                    src="/assets/polaroid_mobile_preview.png"
                    alt="Mobile e-commerce storefront interface preview held against a crimson studio backdrop"
                    fallbackLabel="Mobile Commerce Preview"
                  />
                </motion.figure>
              </div>

              {/* Centerpiece Typography: "Sample" script above-left of "PROJECTS" */}
              <div className="relative z-20 mx-auto my-1 flex w-full max-w-[1120px] flex-col items-start py-1 sm:my-2">
                <p
                  aria-hidden="true"
                  className="mb-2 ml-1 -rotate-3 text-[#F6F2EB] select-none sm:mb-2.5 sm:ml-3 md:mb-3 md:ml-4"
                  style={{
                    fontFamily: 'var(--font-script)',
                    fontSize: 'clamp(2.15rem, 4.8vw, 4.35rem)',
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
                    fontSize: 'clamp(3.65rem, 14.5vw, 12.8rem)',
                    fontWeight: 400,
                    lineHeight: 0.88,
                    letterSpacing: '-0.01em',
                  }}
                >
                  <span className="sr-only">Sample </span>PROJECTS
                </h2>

                {/* Prompt button to slide left into Project Gallery */}
                <div className="mx-auto mt-4 flex items-center justify-center">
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

              {/* Bottom Row: Bottom-left counter-clockwise Polaroid + Navigation Cue */}
              <div className="relative flex w-full flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between md:pl-8 lg:pl-14">
                <motion.figure
                  style={{ y: bottomLeftY, rotate: bottomLeftRotate }}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="w-[122px] shrink-0 origin-center rounded-[2px] bg-[#F6F2EB] p-2 pb-4 shadow-[0_22px_42px_-12px_rgba(32,4,6,0.68)] ring-1 ring-black/10 sm:w-[154px] sm:p-2.5 sm:pb-6 md:w-[176px] md:p-2.5 md:pb-6 lg:w-[196px] will-change-transform"
                >
                  <PolaroidPhoto
                    src="/assets/polaroid_workspace_desk.png"
                    alt="Desk workspace preview with laptop web showcase and crimson studio lamp"
                    fallbackLabel="Web Workspace Preview"
                  />
                </motion.figure>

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
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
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
