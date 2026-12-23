import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import HeroGlassCube from './HeroGlassCube';

interface HeroSectionProps {
  onBookCall: () => void;
  onExploreWork: () => void;
  onScrollDown?: () => void;
}

export default function HeroSection({ onExploreWork, onScrollDown }: HeroSectionProps) {
  const handleScrollDown = () => {
    if (onScrollDown) {
      onScrollDown();
      return;
    }
    const nextSection = document.getElementById('disciplines');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onExploreWork();
    }
  };

  return (
    <section
      id="top"
      aria-label="Samra Razzaq Portfolio Cover"
      className="bg-crimson-editorial relative z-20 flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip overflow-y-hidden text-[#F6F2EB]"
    >
      {/* Matte organic paper mottle + fine editorial grain overlays (~10% visual opacity) */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
      />
      {/* Subtle dark corner vignette preserving rich crimson print depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(92,10,13,0.42)_100%)]"
      />

      {/* Top breathing spacer balancing the fixed transparent navbar */}
      <div className="h-16 shrink-0" aria-hidden="true" />

      {/* Centerpiece Editorial Composition */}
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-3 sm:px-6 md:px-10">
        <div className="relative flex w-full max-w-[1440px] flex-col items-center justify-center">
          {/* Script accent positioned cleanly above the 3D cube apex */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 mb-12 sm:mb-16 md:mb-20 lg:mb-[5.25rem] text-center text-[#F6F2EB] select-none"
            style={{
              fontFamily: 'var(--font-script)',
              fontSize: 'clamp(2.35rem, 4.6vw, 4.4rem)',
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: '0.01em',
            }}
          >
            Crafted by
          </motion.p>

          {/* Headline + overlapping centered 3D glassmorphic cube */}
          <div className="relative flex w-full items-center justify-center py-3 sm:py-5 md:py-6">
            <motion.h1
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full text-center uppercase text-[#F6F2EB] select-none whitespace-nowrap"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(3.05rem, 13.8vw, 13.5rem)',
                fontWeight: 400,
                lineHeight: 0.88,
                letterSpacing: '-0.005em',
              }}
            >
              SAMRA RAZZAQ
            </motion.h1>

            {/* Centered 3D Glassmorphic Nested Wireframe Cube overlapping SAMRA RAZZAQ */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 aspect-square"
              style={{
                width: 'clamp(178px, 31vw, 470px)',
                height: 'clamp(178px, 31vw, 470px)',
              }}
            >
              <HeroGlassCube />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Minimal B2B Framing Footer inside the Cover Page */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 w-full px-6 pb-6 pt-4 sm:px-8 md:px-12 md:pb-8"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-3 md:grid md:grid-cols-3 md:items-end">
          {/* Bottom-left location & remote availability */}
          <p
            className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#F6F2EB]/88 md:justify-self-start md:text-[11px] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            <span>LAHORE, PAKISTAN</span>
            <span className="mx-1.5 opacity-60">•</span>
            <span>REMOTE B2B</span>
          </p>

          {/* Bottom-center minimalist scroll indicator */}
          <button
            type="button"
            onClick={handleScrollDown}
            aria-label="Scroll down to explore disciplines"
            className="group order-last inline-flex flex-col items-center gap-1 text-[#F6F2EB]/80 transition-colors hover:text-[#F6F2EB] md:order-none md:justify-self-center cursor-pointer"
          >
            <span className="block h-5 w-px bg-[#F6F2EB]/55 transition-all duration-200 group-hover:h-6 group-hover:bg-[#F6F2EB]" />
            <ChevronDown className="animate-scroll-cue h-4 w-4 stroke-[1.6]" />
          </button>

          {/* Bottom-right capability line */}
          <p
            className="text-center text-[10px] font-medium uppercase tracking-[0.18em] text-[#F6F2EB]/88 md:justify-self-end md:text-right md:text-[11px] md:whitespace-nowrap"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            <span className="whitespace-nowrap">FULL-STACK</span>
            <span className="mx-1.5 opacity-60">•</span>
            <span className="whitespace-nowrap">APPS</span>
            <span className="mx-1.5 opacity-60">•</span>
            <span className="whitespace-nowrap">E-COMMERCE</span>
            <span className="mx-1.5 opacity-60">•</span>
            <span className="whitespace-nowrap">B2B SALES</span>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
