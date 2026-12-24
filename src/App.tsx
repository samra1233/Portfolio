import { useEffect, useRef, useState, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import Scene3D from './components/Scene3D';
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
import { computeDeckTargetScrollY } from './utils/editorialDeck';

export default function App() {
  const scrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const crimsonBackdropRef = useRef<HTMLDivElement | null>(null);

  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceOption>('Full-Stack Development');
  const [projectRefNote, setProjectRefNote] = useState('');
  const [focusContactCount, setFocusContactCount] = useState(0);

  // Sync normalized scroll progress (0..1) and smooth full-screen background cross-dissolve
  useEffect(() => {
    const updateScrollBackdrop = () => {
      const backdropEl = crimsonBackdropRef.current;
      const deckEl = deckRef.current;
      if (!backdropEl || !deckEl) return;

      const sheets = Array.from(
        deckEl.querySelectorAll<HTMLElement>('[data-deck-sheet]'),
      );
      if (sheets.length === 0) return;

      const vh = Math.max(1, window.innerHeight);
      const probeY = window.scrollY + vh * 0.5;
      const halfTransition = vh * 0.44;

      // Find the active theme and blend smoothly across section boundaries
      let crimsonAmount = sheets[0].dataset.sheetTheme === 'crimson' ? 1 : 0;

      for (let i = 0; i < sheets.length - 1; i++) {
        const currentTheme = sheets[i].dataset.sheetTheme === 'crimson' ? 1 : 0;
        const nextTheme = sheets[i + 1].dataset.sheetTheme === 'crimson' ? 1 : 0;
        const boundaryY = sheets[i + 1].offsetTop;

        if (probeY >= boundaryY + halfTransition) {
          crimsonAmount = nextTheme;
        } else if (probeY > boundaryY - halfTransition) {
          const raw = (probeY - (boundaryY - halfTransition)) / (halfTransition * 2);
          const t = Math.max(0, Math.min(1, raw));
          const smooth = t * t * (3 - 2 * t);
          crimsonAmount = currentTheme + (nextTheme - currentTheme) * smooth;
          break;
        } else {
          crimsonAmount = currentTheme;
          break;
        }
      }

      backdropEl.style.opacity = crimsonAmount.toFixed(4);
    };

    const updateScrollProgress = () => {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / scrollable));
      updateScrollBackdrop();
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lenis: Lenis | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.15,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', updateScrollProgress);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress);
    updateScrollProgress();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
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

        {/* Fixed studio-lit 3D scroll-animated centerpiece */}
        <Scene3D scrollProgressRef={scrollProgressRef} />

        {/* Unified seamless full-viewport editorial backdrop (cross-dissolves crimson & cream with zero hard seams) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] bg-[#F6F2EB]"
        >
          <div className="paper-grain-mottle absolute inset-0 opacity-[0.05] mix-blend-multiply" />
          <div className="paper-grain-fine absolute inset-0 opacity-[0.05] mix-blend-multiply" />
          <div
            ref={crimsonBackdropRef}
            className="bg-crimson-editorial absolute inset-0"
            style={{ opacity: 1 }}
          >
            <div className="paper-grain-mottle absolute inset-0 opacity-[0.22] mix-blend-multiply" />
            <div className="paper-grain-fine absolute inset-0 opacity-[0.14] mix-blend-overlay" />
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
