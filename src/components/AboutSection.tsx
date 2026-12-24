import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const CORE_EXPERTISE = [
  'Custom Full-Stack Development (MERN, Next.js, React + Vite, Tailwind, Flutter, Python)',
  'Shopify & WordPress Commerce Systems',
  'B2B Sales Operations, Outreach & Market Validation',
  'Credentials: BSCS (NCBA&E, 2026), Aspire Leaders Program (ALP), and BNU / British Council Design Lab researcher',
];

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  // Subtle hardware-accelerated scroll-linked parallax for the portrait cutout
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [20, 0]);
  const portraitScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.99, 1.01, 1.02]);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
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



      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1440px] grid-cols-1 items-end gap-8 px-6 pt-24 pb-0 md:px-12 md:pt-28 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Oversized stacked crimson title + lower-left anchored portrait with parallax */}
        <div className="relative flex flex-col justify-between self-stretch lg:col-span-6">
          <motion.h2
            id="about-heading"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 uppercase text-[#8B1518] select-none"
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(4.4rem, 11vw, 9.6rem)',
              fontWeight: 400,
              lineHeight: 0.88,
              letterSpacing: '-0.01em',
            }}
          >
            <span className="block">ABOUT</span>
            <span className="block">ME</span>
          </motion.h2>

          {/* True transparent editorial portrait cutout anchored flush to the lower-left edge */}
          <motion.div
            style={{ y: portraitY, scale: portraitScale }}
            className="relative z-20 -mt-6 -ml-6 mr-auto w-[80%] max-w-[340px] origin-bottom-left sm:-mt-8 sm:w-[62%] md:-ml-12 md:mr-auto lg:-mt-28 lg:-ml-12 lg:w-[76%] lg:max-w-[395px] xl:-mt-32 xl:-ml-12 xl:max-w-[415px] will-change-transform"
          >
            <img
              src="/assets/samra_portrait_hq.png"
              alt="Portrait of Samra Razzaq"
              loading="lazy"
              decoding="async"
              className="block h-auto w-full object-contain object-left-bottom select-none"
            />
          </motion.div>
        </div>

        {/* Right Column: Script accent + bold ME sub-header + B2B bio + Core Expertise */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 pb-14 pt-6 lg:col-span-6 lg:self-center lg:pb-16 lg:pl-8 lg:pt-8"
        >
          {/* Script "About" over bold crimson "ME" */}
          <div className="mb-7 md:mb-8">
            <p
              className="text-[#8B1518] select-none"
              style={{
                fontFamily: 'var(--font-script)',
                fontSize: 'clamp(2.2rem, 3.8vw, 3.25rem)',
                fontWeight: 600,
                lineHeight: 0.95,
              }}
            >
              Meet
            </p>
            <p
              className="mt-1 uppercase text-[#8B1518] select-none"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(3.6rem, 6.4vw, 5.75rem)',
                fontWeight: 400,
                lineHeight: 0.88,
                letterSpacing: '-0.01em',
              }}
            >
              SAMRA 
            </p>
          </div>

          {/* Concise B2B Bio */}
          <p
            className="max-w-xl text-base leading-relaxed text-[#1F1F1F] md:text-[18px] md:leading-[1.68]"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
           Computer science graduate, product builder, and B2B growth operator in Lahore. From full-stack web apps and commerce storefronts to structured outreach, I turn complex ideas into reliable, revenue-ready software.
          </p>

          {/* Core Expertise List */}
          <div className="mt-9 max-w-xl border-t border-[#8B1518]/18 pt-7">
            <h3
              className="text-base font-bold tracking-tight text-[#8B1518] md:text-lg"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              Core Expertise:
            </h3>
            <ul className="mt-4 space-y-3">
              {CORE_EXPERTISE.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#1F1F1F] md:text-[15.5px]"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B1518]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
