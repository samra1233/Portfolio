import { useEffect, useRef, useState, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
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
  computeSheetFadeOpacity,
  type CachedSheetBoundary,
} from './utils/editorialDeck';

interface CachedDeckSheet extends CachedSheetBoundary {
  offsetHeight: number;
  applyEnter: boolean;
  applyExit: boolean;
  innerEl: HTMLElement | null;
  lastOpacity: string;
}

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const crimsonBackdropRef = useRef<HTMLDivElement | null>(null);
  const cachedSheetsRef = useRef<CachedDeckSheet[]>([]);

  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceOption>('Full-Stack Development');
  const [projectRefNote, setProjectRefNote] = useState('');
  const [focusContactCount, setFocusContactCount] = useState(0);

  // Sync exact Lenis smooth scroll, backdrop cross-dissolve, and sheet enter/exit fades with zero layout thrashing
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastBackdropOpacity = '';
    let lastAppliedScrollY = -1;
    let lastAppliedVh = -1;

    const measureSheetBoundaries = () => {
      const deckEl = deckRef.current;
      if (!deckEl) return;
      const deckTop = deckEl.offsetTop;
      const prevSheets = cachedSheetsRef.current;
      cachedSheetsRef.current = Array.from(
        deckEl.querySelectorAll<HTMLElement>('[data-deck-sheet]'),
      ).map((el, idx) => ({
        theme: el.dataset.sheetTheme === 'crimson' ? 'crimson' : 'cream',
        offsetTop: deckTop + el.offsetTop,
        offsetHeight: el.offsetHeight,
        applyEnter: el.dataset.fadeEnter === '1',
        applyExit: el.dataset.fadeExit === '1',
        innerEl: el.querySelector<HTMLElement>('[data-deck-sheet-inner]'),
        lastOpacity: prevSheets[idx]?.lastOpacity ?? '',
      }));
      lastAppliedScrollY = -1;
    };

    const applyScrollVisuals = (scrollYOverride?: number) => {
      const scrollY = scrollYOverride ?? window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      if (scrollY === lastAppliedScrollY && vh === lastAppliedVh) return;
      lastAppliedScrollY = scrollY;
      lastAppliedVh = vh;

      const sheets = cachedSheetsRef.current;
      const backdropEl = crimsonBackdropRef.current;
      if (backdropEl && sheets.length > 0) {
        const crimsonAmount = computeBackdropCrimsonAmount(scrollY, vh, sheets);
        const nextBackdrop = crimsonAmount.toFixed(3);
        if (nextBackdrop !== lastBackdropOpacity) {
          lastBackdropOpacity = nextBackdrop;
          backdropEl.style.opacity = nextBackdrop;
        }
      }

      if (prefersReducedMotion) return;

      for (let i = 0; i < sheets.length; i++) {
        const sheet = sheets[i];
        const innerEl = sheet.innerEl;
        if (!innerEl) continue;

        const opacity = computeSheetFadeOpacity({
          scrollY,
          viewportHeight: vh,
          sheetTop: sheet.offsetTop,
          sheetHeight: sheet.offsetHeight,
          applyEnter: sheet.applyEnter,
          applyExit: sheet.applyExit,
        });
        const nextStr = opacity <= 0.001 ? '0' : opacity >= 0.999 ? '1' : opacity.toFixed(3);
        if (nextStr !== sheet.lastOpacity) {
          sheet.lastOpacity = nextStr;
          innerEl.style.opacity = nextStr;
          innerEl.style.willChange = nextStr === '0' || nextStr === '1' ? 'auto' : 'opacity';
        }
      }
    };

    let rafId = 0;
    let lenis: Lenis | null = null;

    measureSheetBoundaries();
    applyScrollVisuals(window.scrollY);

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.15,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', (instance: Lenis) => {
        applyScrollVisuals(instance.scroll);
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    const onNativeScroll = () => {
      applyScrollVisuals(window.scrollY);
    };

    const onResize = () => {
      measureSheetBoundaries();
      applyScrollVisuals(window.scrollY);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && deckRef.current
        ? new ResizeObserver(onResize)
        : null;
    if (resizeObserver && deckRef.current) {
      resizeObserver.observe(deckRef.current);
    }

    if (prefersReducedMotion) {
      window.addEventListener('scroll', onNativeScroll, { passive: true });
    }
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 0.9 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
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
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { duration: 0.9 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
        return;
      }
    }

    const el = document.getElementById(sectionId);
    if (!el) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 0.9 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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
          <div className="paper-grain-mottle absolute inset-0 opacity-[0.06]" />
          <div className="paper-grain-fine absolute inset-0 opacity-[0.08]" />
          <div
            ref={crimsonBackdropRef}
            className="bg-crimson-editorial absolute inset-0 will-change-[opacity]"
            style={{ opacity: 1 }}
          >
            <div className="paper-grain-mottle absolute inset-0 opacity-[0.30]" />
            <div className="paper-grain-fine absolute inset-0 opacity-[0.20]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(92,10,13,0.42)_100%)]" />
          </div>
        </div>

        {/* Sticky 3-zone minimalist glassmorphic header */}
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
