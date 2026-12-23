import { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Smartphone,
  Laptop,
  ShoppingBag,
  Globe,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { DISCIPLINES, type Discipline, type ServiceOption } from '../data/portfolioData';

interface DisciplinesSectionProps {
  onSelectService: (service: ServiceOption) => void;
}

const PILLAR_ICONS: Record<string, typeof Code2> = {
  fullstack: Code2,
  'app-dev': Smartphone,
  'software-dev': Laptop,
  shopify: ShoppingBag,
  wordpress: Globe,
  'sales-ops': TrendingUp,
};

function PillarCard({
  discipline,
  index,
  onSelectService,
}: {
  discipline: Discipline;
  index: number;
  onSelectService: (service: ServiceOption) => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const IconComponent = PILLAR_ICONS[discipline.id] ?? Code2;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translate3d(0, -6px, 0)`;
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms, box-shadow 220ms, background-color 220ms',
          willChange: 'transform',
        }}
        className="group relative flex h-full flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.05] p-7 md:p-8 backdrop-blur-md shadow-[0_16px_40px_rgba(20,4,6,0.5)] hover:border-[#8B1518] hover:bg-white/[0.08] hover:shadow-[0_24px_60px_-10px_rgba(180,24,28,0.38)]"
      >
        {/* Subtle crimson specular highlight along the card top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-transparent via-[#F29497]/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div>
          {/* Card Top: Number badge in crimson + Format pill + Category icon */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-[#8B1518] text-xs font-bold text-[#F6F2EB] shadow-[0_0_12px_rgba(139,21,24,0.5)] tabular-nums"
                style={{ fontFamily: 'var(--font-inter)' }}
              >
                {discipline.index}
              </span>
              <span
                className="hidden sm:inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-[#F6F2EB]/75"
                style={{ fontFamily: 'var(--font-inter)' }}
              >
                {discipline.engagementFormat.split('·')[0].trim()}
              </span>
            </div>

            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F6F2EB]/80 transition-all duration-300 group-hover:border-[#F29497]/60 group-hover:bg-[#8B1518]/30 group-hover:text-white">
              <IconComponent className="h-4 w-4" />
            </div>
          </div>

          {/* Pillar Title */}
          <h4
            className="mt-5 text-xl font-bold tracking-tight text-[#F6F2EB] transition-colors group-hover:text-white md:text-[22px]"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            {discipline.title}
          </h4>

          {/* Commercial Outcome Headline in rich warm crimson accent */}
          <div className="mt-2.5 flex items-start gap-1.5">
            <span className="text-[#F29497] text-xs shrink-0 mt-0.5 select-none" aria-hidden="true">⚡</span>
            <p
              className="text-[13.5px] font-semibold leading-snug text-[#F29497]"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              {discipline.outcomeHeadline}
            </p>
          </div>

          {/* Detailed Narrative */}
          <p
            className="mt-3 text-[13.5px] leading-relaxed text-[#F6F2EB]/80"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            {discipline.description}
          </p>
        </div>

        {/* Card Bottom: Capability tags + CTA */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex flex-wrap gap-1.5">
            {discipline.capabilities.map((cap) => (
              <span
                key={cap}
                className="rounded-md border border-[#8B1518]/35 bg-[#8B1518]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F6F2EB]/85 transition-colors group-hover:border-[#8B1518]/70 group-hover:bg-[#8B1518]/25 group-hover:text-white"
                style={{ fontFamily: 'var(--font-inter)' }}
              >
                {cap}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onSelectService(discipline.serviceValue)}
            className="group/btn mt-5 inline-flex items-center gap-2.5 text-xs font-bold tracking-[0.08em] uppercase text-[#F6F2EB] transition-all hover:text-white cursor-pointer"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            <span>Discuss this scope</span>
            <div className="flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-white/5 transition-transform duration-200 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-0.5 group-hover/btn:border-[#F6F2EB] group-hover/btn:bg-[#8B1518]">
              <ArrowUpRight className="h-3.5 w-3.5 text-[#F6F2EB]" />
            </div>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function DisciplinesSection({ onSelectService }: DisciplinesSectionProps) {
  return (
    <section
      id="disciplines"
      aria-labelledby="disciplines-heading"
      className="relative z-10 min-h-[100svh] w-full px-6 py-20 md:px-12 md:py-28 text-[#F6F2EB] overflow-hidden"
    >
      {/* Background ambient crimson lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgba(168,26,30,0.22),transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_80%,rgba(139,21,24,0.16),transparent_50%)]"
      />

      {/* Editorial paper grain texture */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.10] mix-blend-overlay"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Section Header: Eyebrow badge + Crimson script + Editorial condensed title + narrative */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col">
            <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1 text-xs font-semibold tracking-[0.18em] uppercase text-[#F6F2EB]/80 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8B1518] shadow-[0_0_8px_#F29497]" />
              <span>04 / CORE DISCIPLINES</span>
            </div>
            <div className="mt-4">
              <p
                aria-hidden="true"
                className="ml-1 text-[#F6F2EB] select-none -mb-2"
                style={{
                  fontFamily: 'var(--font-script)',
                  fontSize: 'clamp(2.2rem, 3.8vw, 3.6rem)',
                  fontWeight: 600,
                  lineHeight: 0.95,
                }}
              >
                Engineering &amp; Revenue
              </p>
              <h2
                id="disciplines-heading"
                className="uppercase text-[#F6F2EB] select-none"
                style={{
                  fontFamily: 'var(--font-editorial)',
                  fontSize: 'clamp(3.5rem, 8.5vw, 7.5rem)',
                  fontWeight: 400,
                  lineHeight: 0.88,
                  letterSpacing: '-0.01em',
                }}
              >
                SIX PILLARS
              </h2>
            </div>
          </div>

          <p
            className="max-w-xl text-sm leading-relaxed text-[#F6F2EB]/80 md:text-base"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            Built to move commercial outcomes. Most builders hand off code and stop there. Every engagement unites clean architecture, conversion UX, and real-world sales pipeline execution.
          </p>
        </div>

        {/* 6 Pillars Grid: 3 columns x 2 rows on desktop */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {DISCIPLINES.map((discipline, idx) => (
            <PillarCard
              key={discipline.id}
              discipline={discipline}
              index={idx}
              onSelectService={onSelectService}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
