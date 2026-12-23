import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PROCESS_STEPS } from '../data/portfolioData';

export default function ProcessSection() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <section
      id="process"
      className="relative z-10 px-6 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-medium text-[#10B981]">
            How I Work
          </p>
          <h2
            className="mt-3 font-display font-semibold tracking-tight text-[#F5F5F7]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', lineHeight: 1.12 }}
          >
            A predictable four-step B2B delivery cadence.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A1A1AA] md:text-base">
            Clear weekly milestones, transparent technical trade-offs, and direct alignment with how your team acquires and serves paying customers.
          </p>
        </div>

        <div ref={timelineRef} className="relative lg:col-span-7">
          {/* Background guide rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[19px] w-px bg-white/[0.1]"
          />
          {/* Scroll-linked emerald progress rail */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
            className="absolute top-2 bottom-2 left-[19px] w-px bg-[#10B981]"
          />

          <div className="space-y-8">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.div
                key={step.index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative pl-14"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-1 left-0 flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#111115] font-mono text-xs font-medium text-[#10B981] tabular-nums"
                >
                  {step.index}
                </div>

                <div className="glass-panel rounded-xl p-6 md:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-[#F5F5F7]">
                      {step.index}. {step.title}
                    </h3>
                    <span className="text-xs font-medium text-[#8E8E98]">
                      {step.cadence}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    {step.description}
                  </p>

                  <p className="mt-4 border-t border-white/[0.08] pt-3.5 text-xs text-[#D4D4D8]">
                    {step.deliverables.join(' · ')}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
