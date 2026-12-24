import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface EducationMilestone {
  id: string;
  period: string;
  title: string;
  institution: string;
  description: string;
}

const EDUCATION_MILESTONES: EducationMilestone[] = [
  {
    id: 'bscs',
    period: '2024 – 2026 (Graduated)',
    title: 'BS in Computer Science ',
    institution: 'NCBA&E, Lahore',
    description:
      'Software engineering, algorithms, database systems, and full-stack web architecture.',
  },
  {
    id: 'aspire',
    period: '2026 (Completed)',
    title: 'Aspire Leaders Program (Entrepreneurship Track)',
    institution: 'Aspire Institute (Harvard-affiliated)',
    description:
      'Entrepreneurship, venture thinking, leadership, and global innovation coursework & final assessment.',
  },
  {
    id: 'adp',
    period: '2022 – 2024',
    title: 'Associate Degree in Computer Science (ADP)',
    institution: 'Riphah International University',
    description:
      'Core computing foundations, databases, and application development.',
  },
  {
    id: 'ics',
    period: '2019 – 2021',
    title: 'Intermediate in Computer Science (ICS – Stats)',
    institution: 'CFE College, Lahore',
    description:
      'Foundational computing, statistics, mathematics, and programming logic.',
  },
];

export default function EducationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [24, -8]);
  const portraitScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.985, 1.0, 1.02]);
  const archY = useTransform(scrollYProgress, [0, 1], [12, 0]);

  return (
    <section
      ref={sectionRef}
      id="education"
      aria-labelledby="education-heading"
      className="relative z-20 min-h-[100svh] w-full scroll-mt-16 overflow-x-clip overflow-y-hidden bg-[#F6F2EB] text-[#1F1F1F]"
    >
      {/* Subtle matching editorial paper grain overlays */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-multiply"
      />



      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1440px] grid-cols-1 items-end gap-10 px-6 pt-20 pb-12 md:px-12 md:pt-24 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Crimson Script + Condensed Header + Semicircle Arch + Portrait Cutout */}
        <div className="relative flex flex-col justify-between self-stretch lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 pr-8"
          >
            <p
              aria-hidden="true"
              className="pl-0.5 text-[#8B1518] select-none md:pl-1"
              style={{
                fontFamily: 'var(--font-script)',
                fontSize: 'clamp(2.2rem, 3.8vw, 3.4rem)',
                fontWeight: 600,
                lineHeight: 0.95,
              }}
            >
              My
            </p>
            <h2
              id="education-heading"
              className="mt-2 uppercase text-[#8B1518] select-none"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(3.6rem, 9.2vw, 7.2rem)',
                fontWeight: 400,
                lineHeight: 0.88,
                letterSpacing: '-0.01em',
              }}
            >
              <span className="sr-only">My </span>EDUCATION
            </h2>
          </motion.div>

          {/* Bottom-anchored Portrait Composition with Solid Crimson Semicircle Accent */}
          <div className="relative mt-10 flex w-full items-end justify-center pt-4 lg:mt-6 lg:justify-start">
            {/* Bold solid crimson semicircle anchored along the bottom edge */}
            <motion.div
              aria-hidden="true"
              style={{ y: archY }}
              className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[210px] w-[420px] -translate-x-1/2 rounded-t-full bg-[#8B1518] sm:h-[240px] sm:w-[480px] lg:left-2 lg:h-[255px] lg:w-[510px] lg:translate-x-0 xl:left-4 xl:h-[275px] xl:w-[550px]"
            />

            {/* Background-removed portrait cutout layered in front of crimson semicircle */}
            <motion.div
              style={{ y: portraitY, scale: portraitScale }}
              className="relative z-20 mx-auto w-[86%] max-w-[340px] origin-bottom sm:w-[68%] sm:max-w-[380px] lg:mx-0 lg:ml-10 lg:w-[78%] lg:max-w-[420px] xl:ml-12 xl:max-w-[440px] will-change-transform"
            >
              <img
                src="/assets/samra_education_cutout.png"
                alt="Graduation portrait of Samra Razzaq in cap and gown"
                loading="lazy"
                decoding="async"
                className="block h-auto w-full object-contain object-bottom drop-shadow-[0_18px_32px_rgba(31,31,31,0.22)] select-none"
              />
            </motion.div>
          </div>
        </div>

        {/* Right Column: Vertical Dashed Crimson Timeline */}
        <div className="relative z-20 pb-14 pt-2 lg:col-span-6 lg:self-center lg:pb-16 lg:pl-6 lg:pt-8">
          <div className="relative ml-2 pl-8 sm:pl-10">
            <ol className="space-y-6 md:space-y-7">
              {EDUCATION_MILESTONES.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.48,
                    delay: 0.06 + idx * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative"
                >
                  {/* Dashed crimson connector spanning cleanly to the next node dot */}
                  {idx < EDUCATION_MILESTONES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[calc(-2rem+5px)] top-4 h-[calc(100%+1.5rem)] w-0 border-l-2 border-dashed border-[#8B1518]/70 sm:left-[calc(-2.5rem+5px)] md:h-[calc(100%+1.75rem)]"
                    />
                  )}

                  {/* Circular timeline node dot aligned vertically with the year pill */}
                  <span
                    aria-hidden="true"
                    className="absolute left-[calc(-2rem+6px)] top-2.5 h-3 w-3 -translate-x-1/2 rounded-full bg-[#8B1518] ring-4 ring-[#F6F2EB] sm:left-[calc(-2.5rem+6px)]"
                  />

                  {/* Crisp crimson outline year pill */}
                  <span
                    className="inline-flex items-center rounded-full border-[1.5px] border-[#8B1518] bg-[#F6F2EB] px-4 py-0.5 text-[13px] font-bold tracking-[0.03em] text-[#8B1518] tabular-nums"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {item.period}
                  </span>

                  <h3
                    className="mt-2.5 text-[18px] font-bold leading-snug text-[#8B1518] md:text-[19.5px]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {item.title}
                  </h3>

                  <p
                    className="mt-0.5 text-[14.5px] font-semibold text-[#8B1518]/85 md:text-[15px]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {item.institution}
                  </p>

                  <p
                    className="mt-1.5 max-w-md text-[14px] leading-[1.58] text-[#1F1F1F] md:text-[15px]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {item.description}
                  </p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
