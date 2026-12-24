import { useEffect, useRef, useState, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import DisciplinesSection from './components/DisciplinesSection';
import CaseStudyModal from './components/CaseStudyModal';
import ProcessSection from './components/ProcessSection';
import AboutSection from './components/AboutSection';
import ExperiencesSection from './components/ExperiencesSection';
import EducationSection from './components/EducationSection';
import SampleProjectsSection from './components/SampleProjectsSection';
import ContactFooter from './components/ContactFooter';
import EditorialDeckSheet from './components/EditorialDeckSheet';
import type { CaseStudy, ServiceOption } from './data/portfolioData';
import {
  computeBackdropCrimsonAmount,
  computeDeckTargetScrollY,
  type CachedSheetBoundary,
} from './utils/editorialDeck';

export default function App() {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const crimsonBackdropRef = useRef<HTMLDivElement | null>(null);
  const cachedSheetsRef = useRef<CachedSheetBoundary[]>([]);

  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceOption>('Full-Stack Development');
  const [projectRefNote, setProjectRefNote] = useState('');
  const [focusContactCount, setFocusContactCount] = useState(0);

  // Sync smooth full-viewport background cross-dissolve without layout thrashing
  useEffect(() => {
    let rafPending = false;
    let rafId = 0;
    let lastOpacity = '';

    const measureSheetBoundaries = () => {
      const deckEl = deckRef.current;
      if (!deckEl) return;
      cachedSheetsRef.current = Array.from(
        deckEl.querySelectorAll<HTMLElement>('[data-deck-sheet]'),
      ).map((el) => ({
        theme: el.dataset.sheetTheme === 'crimson' ? 'crimson' : 'cream',
        offsetTop: el.offsetTop,
      }));
    };

    const applyBackdrop = () => {
      rafPending = false;
      const backdropEl = crimsonBackdropRef.current;
      if (!backdropEl) return;
      const amount = computeBackdropCrimsonAmount(
        window.scrollY,
        window.innerHeight,
        cachedSheetsRef.current,
      );
      const next = amount.toFixed(3);
      if (next !== lastOpacity) {
        lastOpacity = next;
        backdropEl.style.opacity = next;
      }
    };

    const scheduleBackdrop = () => {
      if (rafPending) return;
      rafPending = true;
      rafId = window.requestAnimationFrame(applyBackdrop);
    };

    const handleResize = () => {
      measureSheetBoundaries();
      scheduleBackdrop();
    };

    measureSheetBoundaries();
    applyBackdrop();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && deckRef.current
        ? new ResizeObserver(() => {
            measureSheetBoundaries();
            scheduleBackdrop();
          })
        : null;
    if (resizeObserver && deckRef.current) {
      resizeObserver.observe(deckRef.current);
    }

    window.addEventListener('scroll', scheduleBackdrop, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', scheduleBackdrop);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    let targetId = sectionId;
    if (targetId === 'case-studies' || targetId === 'wedrink-case-study' || targetId === 'maomi-case-study') {
      targetId = 'sample-projects';
    }

    const deckEl = deckRef.current;
    if (deckEl) {
      const sheets = Array.from(
        deckEl.querySelectorAll<HTMLElement>('[data-deck-sheet]'),
      ).map((sheetEl) => ({
        id: sheetEl.dataset.deckSheet ?? '',
        height: sheetEl.offsetHeight,
        headerOffset: Number(sheetEl.dataset.headerOffset ?? '0'),
      }));

      const targetY = computeDeckTargetScrollY(sheets, targetId, deckEl.offsetTop);
      if (targetY !== null) {
        window.scrollTo({ top: targetY, behavior });
        return;
      }
    }

    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior, block: 'start' });
  }, []);

  const handleBookCall = useCallback(() => {
    setFocusContactCount((c) => c + 1);
    navigateToSection('contact');
  }, [navigateToSection]);

  const handleSelectService = useCallback(
    (service: ServiceOption) => {
      setSelectedService(service);
      setProjectRefNote('');
      setFocusContactCount((c) => c + 1);
      navigateToSection('contact');
    },
    [navigateToSection],
  );

  const handleStartSimilar = useCallback(
    (service: ServiceOption, projectTitle: string) => {
      setActiveStudy(null);
      setSelectedService(service);
      setProjectRefNote(projectTitle);
      setFocusContactCount((c) => c + 1);
      window.setTimeout(() => navigateToSection('contact'), 120);
    },
    [navigateToSection],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#0A0A0C] text-[#F5F5F7]">
        {/* Skip link for keyboard accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#10B981] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#041A12]"
        >
          Skip to main content
        </a>

        {/* Unified seamless full-viewport editorial backdrop (GPU-composited crimson & cream cross-dissolve) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] bg-[#F6F2EB]"
        >
          <div className="paper-grain-fine absolute inset-0 opacity-[0.14]" />
          <div
            ref={crimsonBackdropRef}
            className="bg-crimson-editorial absolute inset-0 will-change-[opacity]"
            style={{ opacity: 1 }}
          >
            <div className="paper-grain-mottle absolute inset-0 opacity-[0.45]" />
            <div className="paper-grain-fine absolute inset-0 opacity-[0.28]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(92,10,13,0.42)_100%)]" />
          </div>
        </div>

        {/* Sticky 3-zone minimalist editorial header */}
        <Navbar onNavigate={navigateToSection} />

        <div ref={deckRef} className="relative z-10">
          <main id="main-content" className="contents">
            <EditorialDeckSheet sheetId="top" index={0} theme="crimson">
              <HeroSection
                onBookCall={handleBookCall}
                onExploreWork={() => navigateToSection('sample-projects')}
                onScrollDown={() => navigateToSection('about')}
              />
            </EditorialDeckSheet>

            <EditorialDeckSheet sheetId="about" index={1} theme="cream">
              <AboutSection />
            </EditorialDeckSheet>

            <EditorialDeckSheet sheetId="experiences" index={2} theme="cream">
              <ExperiencesSection />
            </EditorialDeckSheet>

            <EditorialDeckSheet sheetId="education" index={3} theme="cream">
              <EducationSection />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="sample-projects"
              index={4}
              headerOffset={64}
              theme="crimson"
            >
              <SampleProjectsSection
                onNavigateToCaseStudies={() => navigateToSection('disciplines')}
                onOpenStudy={(study) => setActiveStudy(study)}
                onNavigateToSection={navigateToSection}
              />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="disciplines"
              index={5}
              headerOffset={64}
              theme="cream"
            >
              <DisciplinesSection onSelectService={handleSelectService} />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="process"
              index={6}
              headerOffset={64}
              theme="crimson"
            >
              <ProcessSection />
            </EditorialDeckSheet>
          </main>

          <EditorialDeckSheet
            sheetId="contact"
            index={7}
            headerOffset={64}
            theme="cream"
            isLast
          >
            <ContactFooter
              selectedService={selectedService}
              projectReferenceNote={projectRefNote}
              focusTrigger={focusContactCount}
              onNavigate={navigateToSection}
            />
          </EditorialDeckSheet>
        </div>

        <CaseStudyModal
          study={activeStudy}
          onClose={() => setActiveStudy(null)}
          onStartSimilar={handleStartSimilar}
        />
      </div>
    </MotionConfig>
  );
}
