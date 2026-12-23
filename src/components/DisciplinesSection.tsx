import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, ArrowUpRight } from 'lucide-react';
import { DISCIPLINES, type Discipline, type ServiceOption } from '../data/portfolioData';

interface DisciplinesSectionProps {
  onSelectService: (service: ServiceOption) => void;
}

interface PillarVisualConfig {
  bg: string;
  text: string;
  secondaryText: string;
  pillBg: string;
  pillText: string;
  chipBg: string;
  chipBorder: string;
  chipText: string;
  divider: string;
  iconBg: string;
  iconColor: string;
  tilt: number;
  staggerY: number;
}

const PILLAR_STYLES: PillarVisualConfig[] = [
  {
    // 01: Vibrant Crimson Red
    bg: '#E63238',
    text: '#FFFFFF',
    secondaryText: 'rgba(255, 255, 255, 0.92)',
    pillBg: 'rgba(26, 20, 18, 0.72)',
    pillText: '#FFFFFF',
    chipBg: 'rgba(26, 20, 18, 0.20)',
    chipBorder: 'rgba(255, 255, 255, 0.20)',
    chipText: '#FFFFFF',
    divider: 'rgba(255, 255, 255, 0.28)',
    iconBg: '#FFFFFF',
    iconColor: '#E63238',
    tilt: -4,
    staggerY: 10,
  },
  {
    // 02: Warm Coral / Red-Orange
    bg: '#F05A3C',
    text: '#1A1412',
    secondaryText: 'rgba(26, 20, 18, 0.88)',
    pillBg: '#1A1412',
    pillText: '#F7F2EB',
    chipBg: 'rgba(26, 20, 18, 0.10)',
    chipBorder: 'rgba(26, 20, 18, 0.16)',
    chipText: '#1A1412',
    divider: 'rgba(26, 20, 18, 0.18)',
    iconBg: '#FFFFFF',
    iconColor: '#1A1412',
    tilt: 2,
    staggerY: 20,
  },
  {
    // 03: Bright Amber / Tangerine
    bg: '#FFA12E',
    text: '#1A1412',
    secondaryText: 'rgba(26, 20, 18, 0.88)',
    pillBg: '#1A1412',
    pillText: '#F7F2EB',
    chipBg: 'rgba(26, 20, 18, 0.10)',
    chipBorder: 'rgba(26, 20, 18, 0.16)',
    chipText: '#1A1412',
    divider: 'rgba(26, 20, 18, 0.18)',
    iconBg: '#FFFFFF',
    iconColor: '#1A1412',
    tilt: -3,
    staggerY: 0,
  },
  {
    // 04: Electric Lime / Chartreuse
    bg: '#A7E642',
    text: '#1A1412',
    secondaryText: 'rgba(26, 20, 18, 0.88)',
    pillBg: '#1A1412',
    pillText: '#F7F2EB',
    chipBg: 'rgba(26, 20, 18, 0.10)',
    chipBorder: 'rgba(26, 20, 18, 0.16)',
    chipText: '#1A1412',
    divider: 'rgba(26, 20, 18, 0.18)',
    iconBg: '#FFFFFF',
    iconColor: '#1A1412',
    tilt: 3,
    staggerY: 14,
  },
  {
    // 05: Fresh Mint / Teal Green
    bg: '#49C79B',
    text: '#1A1412',
    secondaryText: 'rgba(26, 20, 18, 0.88)',
    pillBg: '#1A1412',
    pillText: '#F7F2EB',
    chipBg: 'rgba(26, 20, 18, 0.10)',
    chipBorder: 'rgba(26, 20, 18, 0.16)',
    chipText: '#1A1412',
    divider: 'rgba(26, 20, 18, 0.18)',
    iconBg: '#FFFFFF',
    iconColor: '#1A1412',
    tilt: -2,
    staggerY: 22,
  },
  {
    // 06: Crisp Sky Blue
    bg: '#53C4EE',
    text: '#1A1412',
    secondaryText: 'rgba(26, 20, 18, 0.88)',
    pillBg: '#1A1412',
    pillText: '#F7F2EB',
    chipBg: 'rgba(26, 20, 18, 0.10)',
    chipBorder: 'rgba(26, 20, 18, 0.16)',
    chipText: '#1A1412',
    divider: 'rgba(26, 20, 18, 0.18)',
    iconBg: '#FFFFFF',
    iconColor: '#1A1412',
    tilt: 2,
    staggerY: 6,
  },
];

function useIsDesktopDeck() {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 1280px)').matches;
  });

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1280px)');
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return isDesktop;
}

interface PillarCardProps {
  discipline: Discipline;
  index: number;
  styleConfig: PillarVisualConfig;
  isDesktopDeck: boolean;
  activeIndex: number | null;
  onActivate: (idx: number) => void;
  onDeactivate: () => void;
  onSelectService: (service: ServiceOption) => void;
}

function PillarCard({
  discipline,
  index,
  styleConfig,
  isDesktopDeck,
  activeIndex,
  onActivate,
  onDeactivate,
  onSelectService,
}: PillarCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const isActive = activeIndex === index;
  const hasOtherActive = activeIndex !== null && activeIndex !== index;
  const categoryLabel = discipline.engagementFormat.split('·')[0].trim();

  const animateState = isDesktopDeck
    ? prefersReducedMotion
      ? {
          rotate: isActive ? 0 : styleConfig.tilt,
          y: isActive ? -8 : styleConfig.staggerY,
          x: 0,
          scale: 1,
          opacity: hasOtherActive ? 0.85 : 1,
        }
      : {
          rotate: isActive ? 0 : styleConfig.tilt,
          y: isActive ? -16 : styleConfig.staggerY + (hasOtherActive ? 4 : 0),
          x: hasOtherActive && activeIndex !== null ? (index < activeIndex ? -8 : 8) : 0,
          scale: isActive ? 1.045 : hasOtherActive ? 0.975 : 1,
          opacity: hasOtherActive ? 0.78 : 1,
        }
    : {
        rotate: 0,
        y: isActive && !prefersReducedMotion ? -6 : 0,
        x: 0,
        scale: isActive && !prefersReducedMotion ? 1.015 : 1,
        opacity: hasOtherActive ? 0.86 : 1,
      };

  const zIndex = isActive ? 40 : 10 + index;

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      style={{ zIndex }}
      className={`relative flex xl:flex-1 xl:min-w-0 ${
        index > 0 ? 'xl:-ml-3 2xl:-ml-4' : ''
      }`}
    >
      <motion.article
        animate={animateState}
        transition={{
          type: 'spring',
          stiffness: 320,
          damping: 26,
          mass: 0.85,
          opacity: { duration: 0.2 },
        }}
        onMouseEnter={() => onActivate(index)}
        onMouseLeave={onDeactivate}
        onFocus={() => onActivate(index)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            onDeactivate();
          }
        }}
        style={{
          backgroundColor: styleConfig.bg,
          color: styleConfig.text,
          boxShadow: isActive
            ? '0 28px 56px -14px rgba(26, 20, 18, 0.38), 0 0 0 2px rgba(255, 255, 255, 0.6)'
            : '0 14px 32px -10px rgba(26, 20, 18, 0.22), 0 4px 10px -4px rgba(26, 20, 18, 0.12)',
          fontFamily: 'var(--font-jakarta)',
          willChange: 'transform',
        }}
        className="group relative flex w-full flex-col justify-between rounded-[20px] p-5 xl:min-h-[416px] xl:p-4 2xl:p-5 transition-shadow duration-200"
      >
        <div>
          {/* 1. Top row: Small dark pill badge with index number + short discipline category label */}
          <div className="flex items-center gap-2">
            <span
              style={{
                backgroundColor: styleConfig.pillBg,
                color: styleConfig.pillText,
              }}
              className="inline-flex shrink-0 items-center justify-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide tabular-nums"
            >
              {discipline.index}
            </span>
            <span
              style={{ color: styleConfig.secondaryText }}
              className="truncate text-[11.5px] font-semibold tracking-tight"
            >
              {categoryLabel}
            </span>
          </div>

          {/* 2. Card Title */}
          <h3
            style={{ color: styleConfig.text, fontFamily: 'var(--font-jakarta)' }}
            className="mt-4 text-[18px] font-bold leading-[1.16] tracking-[-0.02em] xl:text-[17.5px] 2xl:text-[18.5px]"
          >
            {discipline.title}
          </h3>

          {/* 3. Lead Line */}
          <p
            style={{ color: styleConfig.text }}
            className="mt-2.5 text-[13px] font-semibold leading-[1.36]"
          >
            {discipline.outcomeHeadline}
          </p>

          {/* 4. Body Copy */}
          <p
            style={{ color: styleConfig.secondaryText }}
            className="mt-2.5 text-[12px] leading-[1.48]"
          >
            {discipline.description}
          </p>

          {/* 5. Tech/Capability Tags */}
          <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Capabilities">
            {discipline.capabilities.map((cap) => (
              <span
                key={cap}
                style={{
                  backgroundColor: styleConfig.chipBg,
                  borderColor: styleConfig.chipBorder,
                  color: styleConfig.chipText,
                }}
                className="rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-tight tracking-tight 2xl:px-2 2xl:text-[10.5px]"
              >
                {cap}
              </span>
            ))}
          </div>
        </div>

        {/* 6. Bottom CTA: Hairline divider above circular chat icon + "Discuss this scope ↗" */}
        <div
          style={{ borderColor: styleConfig.divider }}
          className="mt-5 border-t pt-3.5"
        >
          <button
            type="button"
            onClick={() => onSelectService(discipline.serviceValue)}
            style={{ color: styleConfig.text }}
            className="group/btn inline-flex w-full items-center gap-2 rounded-lg py-1 text-left text-[12px] font-bold tracking-tight transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1412] cursor-pointer 2xl:gap-2.5 2xl:text-[12.5px]"
          >
            <span
              aria-hidden="true"
              style={{
                backgroundColor: styleConfig.iconBg,
                color: styleConfig.iconColor,
              }}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform duration-200 group-hover/btn:scale-105 2xl:h-7 2xl:w-7"
            >
              <MessageCircle className="h-3.5 w-3.5 stroke-[2.2]" />
            </span>
            <span className="whitespace-nowrap">Discuss this scope</span>
            <ArrowUpRight
              aria-hidden="true"
              className="ml-auto h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 2xl:h-4 2xl:w-4"
            />
          </button>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function DisciplinesSection({ onSelectService }: DisciplinesSectionProps) {
  const isDesktopDeck = useIsDesktopDeck();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <section
      id="disciplines"
      aria-labelledby="disciplines-heading"
      className="relative z-10 w-full bg-[#F7F2EB] px-5 py-20 text-[#1A1412] sm:px-8 md:py-24 lg:px-10 xl:px-8 2xl:px-12 xl:py-28"
    >
      {/* Subtle ivory paper grain overlays */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Header Area (Top-Left Aligned) */}
        <header className="max-w-3xl text-left">
          <p
            className="italic text-[#A31B24] select-none"
            style={{
              fontFamily: 'var(--font-script)',
              fontSize: 'clamp(1.75rem, 2.6vw, 2.35rem)',
              fontWeight: 600,
              lineHeight: 1.05,
            }}
          >
            Core Disciplines
          </p>

          <h2
            id="disciplines-heading"
            className="mt-1.5 uppercase text-[#6E0F14]"
            style={{
              fontFamily: 'var(--font-barlow-condensed)',
              fontSize: 'clamp(2.45rem, 4.7vw, 4.15rem)',
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: '-0.015em',
            }}
          >
            <span className="block">SIX PILLARS BUILT TO MOVE</span>
            <span className="block">COMMERCIAL OUTCOMES.</span>
          </h2>

          <p
            className="mt-3 text-[15px] font-medium leading-relaxed text-[#3A3330] md:text-[16px]"
            style={{ fontFamily: 'var(--font-jakarta)' }}
          >
            Architecture, UX, and pipeline reality.
          </p>
        </header>

        {/* Six Tilted Colorful Cards Deck (Desktop Fan >= 1280px, Clean Grid on Tablet/Mobile) */}
        <div
          className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:mt-14 xl:flex xl:flex-row xl:items-stretch xl:gap-0 xl:pt-6 xl:pb-10"
          onMouseLeave={() => setActiveIndex(null)}
        >
          {DISCIPLINES.map((discipline, idx) => (
            <PillarCard
              key={discipline.id}
              discipline={discipline}
              index={idx}
              styleConfig={PILLAR_STYLES[idx]}
              isDesktopDeck={isDesktopDeck}
              activeIndex={activeIndex}
              onActivate={(i) => setActiveIndex(i)}
              onDeactivate={() => setActiveIndex(null)}
              onSelectService={onSelectService}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
