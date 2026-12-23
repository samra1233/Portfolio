import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Maximize2,
  X,
} from 'lucide-react';
import {
  getNextStepIndex,
  type WalkthroughStep,
} from '../data/wedrinkCaseStudy';
import type { EditorialCaseStudyData } from '../data/maomiCaseStudy';

interface EditorialCaseStudySectionProps {
  study: EditorialCaseStudyData;
  onRequestSimilar: () => void;
}

function StageScreenshot({
  step,
  fit = 'contain',
  className = '',
}: {
  step: WalkthroughStep;
  fit?: 'cover' | 'contain';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [step.image]);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-[#240B0D] p-8 text-center text-[#F6F2EB] ${className}`}
      >
        <ImageIcon className="h-9 w-9 opacity-70" />
        <p className="mt-3 text-sm font-semibold">{step.headline}</p>
        <p className="mt-1 text-xs text-[#F6F2EB]/70">{step.screenUrlLabel}</p>
      </div>
    );
  }

  return (
    <img
      src={step.image}
      alt={step.imageAlt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`block h-full w-full select-none ${
        fit === 'cover' ? 'object-cover object-top' : 'object-contain object-top'
      } ${className}`}
    />
  );
}

export default function EditorialCaseStudySection({
  study,
  onRequestSimilar,
}: EditorialCaseStudySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [cardTab, setCardTab] = useState<'screen' | 'brief'>('screen');
  const [focusScreen, setFocusScreen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const activeStep = study.walkthroughSteps[activeIndex];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const backdropY = useTransform(scrollYProgress, [0, 1], ['-2.5%', '2.5%']);
  const backdropScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.05, 1, 1.04]);

  const selectStep = (targetIndex: number) => {
    if (targetIndex === activeIndex) return;
    setSlideDirection(targetIndex > activeIndex ? 1 : -1);
    setActiveIndex(targetIndex);
  };

  const stepByDirection = useCallback(
    (direction: 'prev' | 'next') => {
      setSlideDirection(direction === 'next' ? 1 : -1);
      setActiveIndex((prev) =>
        getNextStepIndex(prev, direction, study.walkthroughSteps.length),
      );
    },
    [study.walkthroughSteps.length],
  );

  const handlePrimaryAction = () => {
    if (study.primaryActionMode === 'detail-modal') {
      setDetailModalOpen(true);
      return;
    }

    setFocusScreen(false);
    setCardTab('screen');
    stepByDirection('next');
  };

  // Keyboard navigation & body scroll lock for Lightbox or Detail Modal
  useEffect(() => {
    const anyOverlayOpen = lightboxOpen || detailModalOpen;
    if (!anyOverlayOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          setDetailModalOpen(false);
        }
      } else if (e.key === 'ArrowRight') {
        stepByDirection('next');
      } else if (e.key === 'ArrowLeft') {
        stepByDirection('prev');
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, detailModalOpen, stepByDirection]);

  const headingId = `${study.id}-heading`;
  const slideCounterTestId = `${study.id}-slide-counter`;
  const detailModalTitleId = `${study.id}-detail-title`;
  const lightboxTitleId = `${study.id}-lightbox-title`;

  return (
    <section
      ref={sectionRef}
      id={study.id}
      aria-labelledby={headingId}
      className="relative z-20 flex min-h-[calc(100svh-4rem)] w-full scroll-mt-16 flex-col justify-between overflow-hidden bg-[#140506] text-[#F6F2EB]"
    >
      {/* Full-Page Animated Project Screenshot Canvas (Desktop & Tablet) */}
      <motion.div
        style={{ y: backdropY, scale: backdropScale }}
        className="pointer-events-none absolute inset-0 z-0 hidden will-change-transform md:block"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`fullscreen-slide-${activeStep.id}`}
            initial={{
              opacity: 0,
              scale: 1.06,
              x: slideDirection * 64,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              x: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.97,
              x: slideDirection * -64,
            }}
            transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full"
          >
            <StageScreenshot step={activeStep} fit="cover" />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Soft Mobile Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 md:hidden"
      >
        <StageScreenshot
          step={activeStep}
          fit="cover"
          className="scale-110 opacity-20 blur-xl"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140506]/85 via-[#180708]/78 to-[#120405]/96" />
      </div>

      {/* Subtle Corner Vignettes Only — keeps center, top & right of the full-screen project image bright and unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 hidden md:block"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-[#120405]/70 via-[#120405]/10 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#120405]/55 to-transparent" />
      </div>

      {/* Top Floating Bar Over the Full-Page Image (Right-Aligned Controls + Optional Compact Title Pill when card is hidden) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] items-start justify-between gap-4 px-5 pt-5 sm:px-8 md:px-10 md:pt-6">
        <div className="min-w-0">
          <AnimatePresence>
            {focusScreen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="inline-flex flex-col rounded-md border border-[#F6F2EB]/20 bg-[#140506]/80 px-4 py-2.5 backdrop-blur-md shadow-xl"
              >
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2D5D3]"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  {study.kicker} · {activeStep.tabLabel}
                </span>
                <span
                  className="mt-0.5 text-lg uppercase text-[#F6F2EB]"
                  style={{ fontFamily: 'var(--font-editorial)', lineHeight: 1 }}
                >
                  {study.title}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating Top-Right Screen Inspection Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className="hidden items-center rounded-sm border border-[#F6F2EB]/20 bg-[#140506]/75 px-3 py-2 text-[11px] text-[#F6F2EB]/90 backdrop-blur-md lg:inline-flex"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            https://{activeStep.screenUrlLabel}
          </span>

          <button
            type="button"
            onClick={() => setFocusScreen((prev) => !prev)}
            aria-pressed={focusScreen}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#F6F2EB]/30 bg-[#140506]/80 px-3.5 py-2 text-xs font-semibold text-[#F6F2EB] backdrop-blur-md transition-colors hover:border-[#F6F2EB] hover:bg-[#8B1518] focus-visible:outline-2 focus-visible:outline-[#F6F2EB] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            {focusScreen ? (
              <>
                <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Show Presentation</span>
              </>
            ) : (
              <>
                <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Focus Image</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Zoom active ${study.title} screenshot`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#F6F2EB]/30 bg-[#140506]/80 px-3.5 py-2 text-xs font-semibold text-[#F6F2EB] backdrop-blur-md transition-colors hover:border-[#F6F2EB] hover:bg-[#8B1518] focus-visible:outline-2 focus-visible:outline-[#F6F2EB] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Zoom</span>
          </button>
        </div>
      </div>

      {/* Mobile Full-Width Animated Slide Stage (so mobile shows the full uncropped screen smoothly above the floating card) */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 pt-4 md:hidden">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Inspect enlarged view of ${activeStep.shortTitle}`}
          className="group relative block w-full overflow-hidden rounded-lg border border-[#F6F2EB]/25 bg-[#1A0708]/85 shadow-2xl focus-visible:outline-2 focus-visible:outline-[#F6F2EB] cursor-zoom-in"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`mobile-slide-${activeStep.id}`}
              initial={{ opacity: 0, x: slideDirection * 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: slideDirection * -32 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <img
                src={activeStep.image}
                alt={activeStep.imageAlt}
                referrerPolicy="no-referrer"
                className="block h-auto w-full object-contain select-none"
              />
            </motion.div>
          </AnimatePresence>
        </button>
      </div>

      {/* Clickable Open Desktop Background Trigger (click anywhere on open image to zoom) */}
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label={`Inspect enlarged view of ${activeStep.shortTitle}`}
        className="relative z-10 hidden min-h-[24px] w-full flex-1 cursor-zoom-in focus-visible:outline-none md:block"
      />

      {/* Bottom Floating Presentation Layer OVER the Full-Page Image (Left Floating Editorial Card + Right Floating Slide Switcher) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-4 px-5 pt-3 pb-5 sm:px-8 md:flex-row md:items-end md:px-10 md:pb-6">
        {/* Left Floating Presentation Card */}
        <AnimatePresence initial={false}>
          {!focusScreen && (
            <motion.div
              key="floating-case-card"
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.985 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="w-full rounded-xl border border-[#F6F2EB]/22 bg-[#140506]/88 p-4 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-5 md:w-[510px] lg:w-[535px]"
            >
              {/* Card Header: Kicker + Condensed Title + Section Index */}
              <div className="flex items-start justify-between gap-4 border-b border-[#F6F2EB]/15 pb-2.5">
                <div className="min-w-0">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#F2D5D3]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    <span>{study.kicker}</span>
                    <span aria-hidden="true" className="mx-1.5 opacity-60">
                      ·
                    </span>
                    <span>{study.discipline}</span>
                  </p>
                  <h2
                    id={headingId}
                    className="mt-1 uppercase text-[#F6F2EB]"
                    style={{
                      fontFamily: 'var(--font-editorial)',
                      fontSize: 'clamp(1.65rem, 2.5vw, 2.25rem)',
                      fontWeight: 400,
                      lineHeight: 0.94,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {study.title}
                  </h2>
                </div>

                <span
                  aria-hidden="true"
                  className="shrink-0 text-sm font-bold tracking-[0.08em] text-[#F2D5D3] tabular-nums"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  {study.sectionIndex}
                </span>
              </div>

              {/* Slide Selector Tabs + Animated Progress Bar */}
              <div className="mt-2.5">
                <div
                  role="tablist"
                  aria-label={`${study.title} interactive product walkthrough steps`}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {study.walkthroughSteps.map((step, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => selectStep(idx)}
                        className={`min-h-[36px] rounded-sm border px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'border-[#8B1518] bg-[#8B1518] text-[#F6F2EB]'
                            : 'border-[#F6F2EB]/22 bg-[#F6F2EB]/6 text-[#F6F2EB]/85 hover:border-[#F6F2EB]/55 hover:bg-[#F6F2EB]/12'
                        }`}
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        {step.tabLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Animated Slide Progress Track */}
                <div className="mt-2.5 h-[2px] w-full overflow-hidden bg-[#F6F2EB]/15">
                  <motion.div
                    className="h-full origin-left bg-[#D94A4E]"
                    initial={false}
                    animate={{
                      scaleX: (activeIndex + 1) / study.walkthroughSteps.length,
                    }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              {/* Sub-View Switcher inside Card: Active Screen Story vs Full Project Brief */}
              <div className="mt-2.5 flex items-center justify-between gap-2 border-b border-[#F6F2EB]/12 pb-2">
                <div className="flex items-center gap-3 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setCardTab('screen')}
                    className={`min-h-[32px] px-1 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cardTab === 'screen'
                        ? 'border-b-2 border-[#F2B7B4] text-[#F6F2EB]'
                        : 'text-[#F6F2EB]/65 hover:text-[#F6F2EB]'
                    }`}
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    Slide Presentation
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardTab('brief')}
                    className={`min-h-[32px] px-1 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cardTab === 'brief'
                        ? 'border-b-2 border-[#F2B7B4] text-[#F6F2EB]'
                        : 'text-[#F6F2EB]/65 hover:text-[#F6F2EB]'
                    }`}
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    Project Brief
                  </button>
                </div>

                <span
                  className="text-[11px] font-semibold text-[#F2D5D3] tabular-nums whitespace-nowrap shrink-0"
                  data-testid={slideCounterTestId}
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(study.walkthroughSteps.length).padStart(2, '0')}
                </span>
              </div>

              {/* Animated Card Body Synced with Slide Transitions */}
              <div className="mt-3 min-h-[155px]">
                <AnimatePresence mode="wait" initial={false}>
                  {cardTab === 'screen' ? (
                    <motion.div
                      key={`card-screen-${activeStep.id}`}
                      initial={{ opacity: 0, x: slideDirection * 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDirection * -18 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-2.5"
                    >
                      <div>
                        <h3
                          className="text-sm font-bold text-[#F6F2EB] sm:text-[15px]"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {activeStep.stepNumber}. {activeStep.headline}
                        </h3>
                        <p
                          className="mt-1 text-xs leading-relaxed text-[#F6F2EB]/88"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {activeStep.caption}
                        </p>
                      </div>

                      <div className="space-y-1.5 border-t border-[#F6F2EB]/12 pt-2">
                        {activeStep.highlights.map((item) => (
                          <div key={item.label} className="text-xs leading-snug">
                            <span
                              className="font-bold text-[#F2B7B4]"
                              style={{ fontFamily: 'var(--font-inter)' }}
                            >
                              {item.label}:{' '}
                            </span>
                            <span
                              className="text-[#F6F2EB]/85"
                              style={{ fontFamily: 'var(--font-inter)' }}
                            >
                              {item.detail}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`card-brief-${study.id}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-2.5"
                    >
                      <div>
                        <p
                          className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#F2B7B4]"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {study.roleHeading}
                        </p>
                        <p className="mt-0.5 text-xs leading-snug text-[#F6F2EB]/88">
                          {study.roleText}
                        </p>
                      </div>

                      <div>
                        <p
                          className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#F2B7B4]"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {study.challengeHeading}
                        </p>
                        <p className="mt-0.5 text-xs leading-snug text-[#F6F2EB]/88">
                          {study.challengeText}
                        </p>
                      </div>

                      <div className="border-t border-[#F6F2EB]/12 pt-2">
                        <p
                          className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#F2B7B4]"
                          style={{ fontFamily: 'var(--font-inter)' }}
                        >
                          {study.solutionHeading}
                        </p>
                        <ul className="mt-1 space-y-1">
                          {study.solutionItems.map((item, idx) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-xs leading-snug text-[#F6F2EB]/88"
                            >
                              <span className="font-bold text-[#F2B7B4] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Controls */}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#F6F2EB]/15 pt-3">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm bg-[#8B1518] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F6F2EB] transition-colors duration-150 hover:bg-[#A61B1F] whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  <span>{study.primaryActionLabel}</span>
                  <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>

                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-[#F6F2EB]/40 bg-transparent px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F6F2EB] transition-colors duration-150 hover:border-[#F6F2EB] hover:bg-[#F6F2EB] hover:text-[#140506] whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  <span>{study.liveActionLabel}</span>
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={onRequestSimilar}
                  className="inline-flex min-h-[38px] items-center border-b border-[#F6F2EB]/40 px-1 py-1 text-[11px] font-semibold uppercase tracking-[0.07em] text-[#F2D5D3] transition-colors duration-150 hover:border-[#F6F2EB] hover:text-[#F6F2EB] whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  <span>{study.similarActionLabel}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Floating Slide Switcher Dock (Thumbnails + Prev/Next Slide Arrows) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 self-stretch rounded-xl border border-[#F6F2EB]/20 bg-[#140506]/82 p-2.5 shadow-2xl backdrop-blur-xl md:ml-auto md:self-end">
          <div className="flex items-center gap-2">
            {study.walkthroughSteps.map((step, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={`thumb-${step.id}`}
                  type="button"
                  onClick={() => selectStep(idx)}
                  aria-label={`Slide ${step.stepNumber}: ${step.shortTitle}`}
                  className={`group relative overflow-hidden rounded-md border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'w-24 border-[#D94A4E] ring-1 ring-[#D94A4E] sm:w-28'
                      : 'w-16 border-[#F6F2EB]/25 opacity-75 hover:opacity-100 sm:w-20'
                  }`}
                >
                  <div className="aspect-[16/10] w-full bg-[#240B0D]">
                    <img
                      src={step.image}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <span
                    className="absolute bottom-1 left-1 rounded-xs bg-[#140506]/85 px-1.5 py-0.5 text-[10px] font-bold text-[#F6F2EB] tabular-nums"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {step.stepNumber}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 pl-1">
            <button
              type="button"
              aria-label={`Previous ${study.title} slide`}
              onClick={() => stepByDirection('prev')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F6F2EB]/30 bg-transparent text-[#F6F2EB] transition-colors hover:border-[#8B1518] hover:bg-[#8B1518] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={`Next ${study.title} slide`}
              onClick={() => stepByDirection('next')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F6F2EB]/30 bg-[#8B1518] text-[#F6F2EB] transition-colors hover:bg-[#A61B1F] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Full Case Study Detail View Modal (triggered by "Read Full Case Study →") */}
      <AnimatePresence>
        {detailModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={detailModalTitleId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDetailModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#180708]/88 p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 14 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-[#8B1518]/30 bg-[#F6F2EB] text-[#1F1F1F] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#8B1518]/15 bg-[#EFE9DD] px-6 py-4">
                <div>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B1518]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {study.kicker} · {study.discipline}
                  </p>
                  <h3
                    id={detailModalTitleId}
                    className="mt-1 uppercase text-[#8B1518]"
                    style={{
                      fontFamily: 'var(--font-editorial)',
                      fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)',
                      lineHeight: 0.95,
                    }}
                  >
                    {study.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailModalOpen(false)}
                  aria-label={`Close ${study.title} full detail view`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#8B1518]/35 bg-[#F6F2EB] text-[#8B1518] transition-colors hover:bg-[#8B1518] hover:text-[#F6F2EB] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6 sm:px-8">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <p
                        className="text-xs font-bold uppercase tracking-[0.12em] text-[#8B1518]"
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        {study.roleHeading}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#1F1F1F]">
                        {study.roleText}
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-xs font-bold uppercase tracking-[0.12em] text-[#8B1518]"
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        {study.challengeHeading}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#1F1F1F]">
                        {study.challengeText}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 border-t border-[#8B1518]/15 pt-4 md:border-t-0 md:border-l md:pl-6 md:pt-0">
                    <p
                      className="text-xs font-bold uppercase tracking-[0.12em] text-[#8B1518]"
                      style={{ fontFamily: 'var(--font-inter)' }}
                    >
                      {study.solutionHeading}
                    </p>
                    <ul className="space-y-2.5">
                      {study.solutionItems.map((item, idx) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed">
                          <span className="font-bold text-[#8B1518] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="pt-2 text-xs font-medium text-[#8B1518]/85">
                      {study.stack.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#8B1518]/15 pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {study.walkthroughSteps.map((step, idx) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => selectStep(idx)}
                          className={`min-h-[38px] rounded-sm border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                            idx === activeIndex
                              ? 'border-[#8B1518] bg-[#8B1518] text-[#F6F2EB]'
                              : 'border-[#8B1518]/30 text-[#8B1518] hover:border-[#8B1518]'
                          }`}
                        >
                          {step.tabLabel}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-[#8B1518]/35 px-3 py-1.5 text-xs font-semibold text-[#8B1518] hover:bg-[#8B1518] hover:text-[#F6F2EB] cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Zoom View</span>
                    </button>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-md border border-[#8B1518]/20 bg-[#FAF7F2]">
                    <StageScreenshot step={activeStep} fit="contain" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#8B1518]">
                    {activeStep.stepNumber}. {activeStep.headline}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#1F1F1F]/85">
                    {activeStep.caption}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#8B1518]/15 bg-[#EFE9DD] px-6 py-3.5">
                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#8B1518] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#8B1518] hover:bg-[#8B1518] hover:text-[#F6F2EB] cursor-pointer"
                >
                  <span>{study.liveActionLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setDetailModalOpen(false);
                    onRequestSimilar();
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#8B1518] px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#F6F2EB] hover:bg-[#701013] cursor-pointer"
                >
                  <span>{study.similarActionLabel}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click-to-Zoom Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={lightboxTitleId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#180708]/92 p-4 sm:p-6 md:p-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-[#F6F2EB]/20 bg-[#F6F2EB] text-[#1F1F1F] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#8B1518]/15 bg-[#EFE9DD] px-5 py-3.5">
                <div className="min-w-0">
                  <p
                    id={lightboxTitleId}
                    className="truncate text-sm font-bold text-[#8B1518] sm:text-base"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {activeStep.tabLabel} — {activeStep.shortTitle}
                  </p>
                  <p
                    className="truncate text-xs text-[#1F1F1F]/70"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    https://{activeStep.screenUrlLabel}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={study.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden items-center gap-1.5 rounded-sm border border-[#8B1518]/35 px-3 py-1.5 text-xs font-semibold text-[#8B1518] transition-colors hover:bg-[#8B1518] hover:text-[#F6F2EB] sm:inline-flex whitespace-nowrap shrink-0 cursor-pointer"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    <span>Live Portal</span>
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close enlarged screenshot view"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#8B1518]/35 bg-[#F6F2EB] text-[#8B1518] transition-colors hover:bg-[#8B1518] hover:text-[#F6F2EB] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 overflow-auto bg-[#FAF7F2] p-3 sm:p-5">
                <div className="mx-auto w-full overflow-hidden rounded-sm border border-[#8B1518]/15">
                  <StageScreenshot step={activeStep} fit="contain" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#8B1518]/15 bg-[#F6F2EB] px-5 py-3.5">
                <p
                  className="max-w-2xl text-xs leading-relaxed text-[#1F1F1F]/85 sm:text-sm"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  {activeStep.caption}
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => stepByDirection('prev')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#8B1518]/35 px-3.5 py-2 text-xs font-semibold text-[#8B1518] transition-colors hover:bg-[#8B1518] hover:text-[#F6F2EB] cursor-pointer"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepByDirection('next')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm bg-[#8B1518] px-3.5 py-2 text-xs font-semibold text-[#F6F2EB] transition-colors hover:bg-[#701013] cursor-pointer"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    <span>Next</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
