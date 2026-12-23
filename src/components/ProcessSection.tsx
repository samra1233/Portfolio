import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { PROCESS_STEPS } from '../data/portfolioData';

export default function ProcessSection() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="relative z-10 w-full bg-crimson-editorial px-6 py-24 text-[#F6F2EB] sm:px-8 md:px-12 md:py-28 lg:py-32"
    >
      {/* Editorial crimson paper grain overlays */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-overlay"
      />

      <div className="relative z-10 mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Sticky Editorial Header */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <p
            className="italic text-[#F6F2EB] select-none"
            style={{
              fontFamily: 'var(--font-script)',
              fontSize: 'clamp(1.85rem, 2.8vw, 2.5rem)',
              fontWeight: 600,
              lineHeight: 1.05,
            }}
          >
            How I Work
          </p>

          <h2
            id="process-heading"
            className="mt-2 uppercase text-[#F6F2EB]"
            style={{
              fontFamily: 'var(--font-barlow-condensed)',
              fontSize: 'clamp(2.5rem, 4.6vw, 4rem)',
              fontWeight: 800,
              lineHeight: 0.94,
              letterSpacing: '-0.015em',
              textWrap: 'balance',
            }}
          >
            A predictable four-step B2B delivery cadence.
          </h2>

          <p
            className="mt-4 max-w-md text-[15px] leading-relaxed text-[#F6F2EB]/85 md:text-base"
            style={{ fontFamily: 'var(--font-jakarta)' }}
          >
            Clear weekly milestones, transparent technical trade-offs, and direct alignment with how your team acquires and serves paying customers.
          </p>

          {/* Subtle Editorial Cadence Ledger */}
          <dl
            className="mt-8 grid max-w-md grid-cols-2 gap-x-6 gap-y-4 border-t border-[#F6F2EB]/22 pt-6 text-left"
            style={{ fontFamily: 'var(--font-jakarta)' }}
          >
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F6F2EB]/65">
                Typical Sprint
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#F6F2EB] tabular-nums">
                2 – 5 Weeks to Launch
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F6F2EB]/65">
                Reporting Rhythm
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#F6F2EB]">
                Weekly Milestone Demos
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Column: Scroll-Linked Crimson & Ivory 4-Step Cadence */}
        <div ref={timelineRef} className="relative lg:col-span-7">
          {/* Background guide rail */}
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-[19px] w-px bg-[#F6F2EB]/20 sm:left-[21px]"
          />
          {/* Scroll-linked crisp ivory progress rail */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
            className="absolute top-6 bottom-6 left-[19px] w-[2px] -translate-x-[0.5px] bg-[#F6F2EB] sm:left-[21px]"
          />

          <ol className="space-y-6 md:space-y-7" onMouseLeave={() => setHoveredIdx(null)}>
            {PROCESS_STEPS.map((step, idx) => {
              const isFocused = hoveredIdx === idx;
              const hasOtherFocused = hoveredIdx !== null && hoveredIdx !== idx;

              return (
                <motion.li
                  key={step.index}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setHoveredIdx(null);
                    }
                  }}
                  className="relative pl-14 sm:pl-16"
                >
                  {/* Numbered Ivory Medallion Node */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-5 left-0 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-extrabold tabular-nums transition-all duration-200 sm:h-11 sm:w-11 sm:text-[13px] ${
                      isFocused
                        ? 'scale-110 border-[#F6F2EB] bg-[#6E0F14] text-[#F6F2EB] shadow-[0_8px_20px_rgba(20,4,6,0.45)]'
                        : 'border-[#F6F2EB] bg-[#F6F2EB] text-[#6E0F14] shadow-[0_6px_16px_rgba(20,4,6,0.3)]'
                    }`}
                    style={{ fontFamily: 'var(--font-jakarta)' }}
                  >
                    {step.index}
                  </div>

                  {/* Ivory Cream Editorial Card */}
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: isFocused ? -4 : 0,
                            scale: isFocused ? 1.015 : hasOtherFocused ? 0.99 : 1,
                            opacity: hasOtherFocused ? 0.86 : 1,
                          }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 340,
                      damping: 26,
                      opacity: { duration: 0.18 },
                    }}
                    className={`rounded-[20px] bg-[#F6F2EB] p-6 text-[#1A1412] transition-shadow duration-200 md:p-7 ${
                      isFocused
                        ? 'shadow-[0_26px_52px_-14px_rgba(20,4,6,0.58),0_0_0_2px_rgba(246,242,235,0.65)]'
                        : 'shadow-[0_16px_36px_-14px_rgba(20,4,6,0.44)]'
                    }`}
                    style={{ fontFamily: 'var(--font-jakarta)' }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-[19px] font-bold tracking-[-0.015em] text-[#6E0F14] md:text-[21px]">
                        {step.index}. {step.title}
                      </h3>
                      <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#A31B24] tabular-nums whitespace-nowrap">
                        {step.cadence}
                      </span>
                    </div>

                    <p className="mt-3 text-[14.5px] leading-[1.6] text-[#2B2522] md:text-[15px]">
                      {step.description}
                    </p>

                    <div className="mt-5 border-t border-[#8B1518]/18 pt-3.5">
                      <p className="text-[12.5px] font-semibold tracking-tight text-[#6E0F14]/90">
                        {step.deliverables.map((item, itemIdx) => (
                          <span key={item}>
                            {itemIdx > 0 && (
                              <span aria-hidden="true" className="mx-2 text-[#A31B24]/55">
                                ·
                              </span>
                            )}
                            <span>{item}</span>
                          </span>
                        ))}
                      </p>
                    </div>
                  </motion.div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
