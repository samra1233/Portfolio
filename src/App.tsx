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

  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceOption>('Full-Stack Development');
  const [projectRefNote, setProjectRefNote] = useState('');
  const [focusContactCount, setFocusContactCount] = useState(0);

  // Sync normalized scroll progress (0..1) via Lenis + native scroll fallback
  useEffect(() => {
    const updateScrollProgress = () => {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / scrollable));
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lenis: Lenis | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2,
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

        {/* Sticky 3-zone minimalist glassmorphic header */}
        <Navbar onNavigate={navigateToSection} />

        <div ref={deckRef} className="relative z-10">
          <main id="main-content" className="contents">
            <EditorialDeckSheet sheetId="top" index={0} seamTone="none">
              <HeroSection
                onBookCall={handleBookCall}
                onExploreWork={() => navigateToSection('sample-projects')}
                onScrollDown={() => navigateToSection('about')}
              />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="about"
              index={1}
              seamTone="crimson-on-cream"
              surfaceBgClass="bg-[#F6F2EB]"
            >
              <AboutSection />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="experiences"
              index={2}
              seamTone="crimson-on-cream"
              surfaceBgClass="bg-[#F6F2EB]"
            >
              <ExperiencesSection />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="education"
              index={3}
              seamTone="crimson-on-cream"
              surfaceBgClass="bg-[#F6F2EB]"
            >
              <EducationSection />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="sample-projects"
              index={4}
              headerOffset={64}
              seamTone="cream-on-crimson"
              surfaceBgClass="bg-[#9A1B1E]"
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
              seamTone="dark-editorial"
              surfaceBgClass="bg-[#140506]"
            >
              <DisciplinesSection onSelectService={handleSelectService} />
            </EditorialDeckSheet>

            <EditorialDeckSheet
              sheetId="process"
              index={6}
              headerOffset={64}
              seamTone="dark-editorial"
              surfaceBgClass="bg-[#0A0A0C]"
            >
              <ProcessSection />
            </EditorialDeckSheet>
          </main>

          <EditorialDeckSheet
            sheetId="contact"
            index={7}
            headerOffset={64}
            seamTone="dark-editorial"
            surfaceBgClass="bg-[#0A0A0C]"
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
