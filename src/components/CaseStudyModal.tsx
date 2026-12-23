import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ExternalLink, Layers } from 'lucide-react';
import type { CaseStudy, ServiceOption } from '../data/portfolioData';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onStartSimilar: (service: ServiceOption, projectTitle: string) => void;
}

export default function CaseStudyModal({
  study,
  onClose,
  onStartSimilar,
}: CaseStudyModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [study?.id]);

  useEffect(() => {
    if (!study) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [study, onClose]);

  return (
    <AnimatePresence>
      {study && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/12 bg-[#111115] shadow-2xl"
          >
            {/* Header close bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#111115]/95 px-6 py-4">
              <p className="text-xs text-[#8E8E98]">
                <span className="font-mono text-[#10B981] tabular-nums">{study.index}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{study.categoryLabel}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="tabular-nums">{study.year}</span>
              </p>

              <button
                type="button"
                aria-label="Close case study details"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-[#D4D4D8] transition-colors hover:border-white/30 hover:text-[#F5F5F7] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Hero image */}
            {imgFailed ? (
              <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-[#0A0A0C]">
                <Layers className="h-8 w-8 text-[#10B981]/60" />
                <p className="mt-3 text-sm text-[#A1A1AA]">{study.title}</p>
              </div>
            ) : (
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#0A0A0C]">
                <img
                  src={study.image}
                  alt={study.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            )}

            {/* Case study narrative */}
            <div className="p-6 md:p-8">
              <h2
                id="case-study-modal-title"
                className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F7] md:text-3xl"
              >
                {study.title}
              </h2>
              <p className="mt-2 text-sm text-[#A1A1AA] md:text-base">
                {study.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-white/[0.08] py-3.5 text-xs text-[#A1A1AA]">
                <span>Role: <strong className="font-medium text-[#F5F5F7]">{study.role}</strong></span>
                <span aria-hidden="true" className="text-[#52525B]">·</span>
                <span>Stack: {study.stack.join(' · ')}</span>
              </div>

              <div className="mt-7 grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-medium text-[#10B981]">Business Challenge</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                    {study.challenge}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-[#10B981]">Architecture &amp; Execution</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                    {study.solution}
                  </p>
                </div>
              </div>

              <div className="mt-7 border-t border-white/[0.08] pt-6">
                <h3 className="text-xs font-medium text-[#10B981]">Key Outcomes</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {study.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]"
                      />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action footer */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                {study.liveUrl ? (
                  <a
                    href={study.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#D4D4D8] transition-colors hover:text-[#34D399]"
                  >
                    {study.liveLabel || 'Visit live project'}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="text-xs text-[#8E8E98]">
                    Detailed walkthrough available on discovery call
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onStartSimilar(study.serviceValue, study.title)}
                  className="inline-flex items-center gap-2 rounded-md bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-[#041A12] transition-colors hover:bg-[#34D399] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start a Similar Project
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
