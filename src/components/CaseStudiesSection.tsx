import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers } from 'lucide-react';
import {
  CASE_STUDIES,
  CASE_STUDY_FILTERS,
  type CaseStudy,
  type CaseStudyCategory,
} from '../data/portfolioData';
import { filterCaseStudies } from '../utils/portfolioLogic';

interface CaseStudiesSectionProps {
  onOpenStudy: (study: CaseStudy) => void;
}

function CaseStudyVisual({ study }: { study: CaseStudy }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-gradient-to-br from-[#161920] via-[#0F1216] to-[#0A0A0C] p-6 text-center">
        <Layers className="h-8 w-8 text-[#10B981]/70" />
        <p className="mt-3 font-display text-sm font-medium text-[#D4D4D8]">{study.title}</p>
        <p className="mt-1 text-xs text-[#8E8E98]">{study.categoryLabel}</p>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#111115]">
      <img
        src={study.image}
        alt={study.imageAlt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/75 via-[#0A0A0C]/10 to-transparent"
      />
    </div>
  );
}

export default function CaseStudiesSection({ onOpenStudy }: CaseStudiesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CaseStudyCategory>('all');
  const [scrollRatio, setScrollRatio] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const visibleStudies = filterCaseStudies(CASE_STUDIES, activeCategory);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: 'auto' });
    setScrollRatio(0);
  }, [activeCategory]);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 1) {
      setScrollRatio(1);
      return;
    }
    setScrollRatio(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
  };

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(320, el.clientWidth * 0.68);
    el.scrollBy({ left: direction === 'next' ? step : -step, behavior: 'smooth' });
  };

  const showScrollControls = visibleStudies.length > 2;

  return (
    <section
      id="case-studies"
      className="relative z-10 py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#10B981]">
              Selected Case Studies
            </p>
            <h2
              className="mt-3 font-display font-semibold tracking-tight text-[#F5F5F7]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', lineHeight: 1.12 }}
            >
              Shipped products, storefronts, and commercial pipelines.
            </h2>
          </div>

          <p className="text-xs font-mono text-[#8E8E98] tabular-nums shrink-0" data-testid="case-study-count">
            Showing {String(visibleStudies.length).padStart(2, '0')} of {String(CASE_STUDIES.length).padStart(2, '0')} projects
          </p>
        </div>

        {/* Filter bar + horizontal track controls */}
        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div
            role="tablist"
            aria-label="Filter case studies by discipline"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111115]/90 p-1"
          >
            {CASE_STUDY_FILTERS.map((filter) => {
              const isActive = activeCategory === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(filter.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#F5F5F7] text-[#0A0A0C]'
                      : 'text-[#A1A1AA] hover:text-[#F5F5F7]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {showScrollControls && (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                aria-label="Scroll case studies left"
                onClick={() => scrollTrack('prev')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-[#111115] text-[#F5F5F7] transition-colors hover:border-[#10B981]/50 hover:text-[#34D399] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Scroll case studies right"
                onClick={() => scrollTrack('next')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-[#111115] text-[#F5F5F7] transition-colors hover:border-[#10B981]/50 hover:text-[#34D399] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal showcase track (switches cleanly to 2-column grid when filtered to <= 2 items) */}
      <div className="mx-auto mt-10 max-w-6xl px-6 md:px-10">
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className={
            showScrollControls
              ? 'no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4'
              : 'grid gap-6 md:grid-cols-2'
          }
        >
          {visibleStudies.map((study, idx) => (
            <motion.article
              key={study.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2), ease: [0.16, 1, 0.3, 1] }}
              className={`group glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-xl ${
                showScrollControls
                  ? 'w-[86vw] shrink-0 snap-start sm:w-[440px] lg:w-[500px]'
                  : 'w-full'
              }`}
            >
              <CaseStudyVisual study={study} />

              <div className="flex flex-1 flex-col justify-between p-6 md:p-7">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#8E8E98]">
                    <span className="font-mono text-[#10B981] tabular-nums">{study.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{study.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{study.year}</span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#F5F5F7] md:text-2xl">
                    {study.title}
                  </h3>

                  <p className="mt-1.5 text-sm font-medium text-[#D4D4D8]">
                    {study.subtitle}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    {study.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                  <span className="truncate text-xs text-[#8E8E98]">
                    {study.stack.slice(0, 3).join(' · ')}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenStudy(study)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F5F7] transition-colors hover:text-[#34D399] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inspect Study
                    <ArrowUpRight className="h-4 w-4 text-[#10B981]" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Subtle horizontal scroll progress indicator */}
        {showScrollControls && (
          <div className="mt-5 flex items-center gap-4">
            <div className="h-px flex-1 overflow-hidden bg-white/[0.08]">
              <div
                className="h-full bg-[#10B981] transition-transform duration-150 origin-left"
                style={{
                  transform: `scaleX(${Math.max(0.16, scrollRatio)})`,
                }}
              />
            </div>
            <span className="text-xs text-[#8E8E98] whitespace-nowrap shrink-0">
              Drag or scroll horizontally
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
