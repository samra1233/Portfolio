import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface ExperienceItem {
  id: string;
  role: string;
  description: string;
  linkText?: string;
  linkHref?: string;
  afterLink?: string;
}

const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'wedrink',
    role: 'WeDrink (Systems & Sales Ops):',
    description:
      'Engineered custom React & Vite franchise ordering management portal after domestic sales operations.',
  },
  {
    id: 'rutba',
    role: 'Rutba & Bananawear (E-Commerce):',
    description: 'Engineered luxury storefronts—including Rutba (',
    linkText: 'rutbabyrutaba.com',
    linkHref: 'https://rutbabyrutaba.com',
    afterLink: ') with custom admin catalog CMS.',
  },
  {
    id: 'pakway',
    role: 'PakWay (Platform Architecture):',
    description:
      'Building cross-border escrow sourcing web platform connecting global buyers with local riders.',
  },
  {
    id: 'musico',
    role: 'Musico (Desktop Software):',
    description:
      'Developed and published native Windows applications—13 Studio (DAW) and RetroFilm.',
  },
  {
    id: 'bnu',
    role: 'BNU / British Council Design Lab:',
    description:
      'Researched and documented South Asian heritage textiles for digital archival collections.',
  },
];

export default function ExperiencesSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  // Subtle hardware-accelerated scroll parallax for the right-column portrait cutout
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [18, -10]);
  const portraitScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.99, 1.0, 1.015]);

  return (
    <section
      ref={sectionRef}
      id="experiences"
      aria-labelledby="experiences-heading"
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



      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1440px] flex-col justify-between px-6 pt-20 pb-0 md:px-12 md:pt-20">
        {/* Top Header: Crimson script "My" above massive condensed uppercase "EXPERIENCES" */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 pr-10 md:pr-16"
        >
          <p
            aria-hidden="true"
            className="pl-0.5 text-[#8B1518] select-none md:pl-1"
            style={{
              fontFamily: 'var(--font-script)',
              fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
              fontWeight: 600,
              lineHeight: 0.95,
            }}
          >
            My
          </p>
          <h2
            id="experiences-heading"
            className="mt-2.5 uppercase text-[#8B1518] select-none md:mt-3"
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(3.3rem, 10.6vw, 8.9rem)',
              fontWeight: 400,
              lineHeight: 0.86,
              letterSpacing: '-0.01em',
            }}
          >
            <span className="sr-only">My </span>EXPERIENCES
          </h2>
        </motion.div>

        {/* Split Layout: Left Professional Experience Copy + Right Portrait Cutout */}
        <div className="relative mt-6 grid grid-cols-1 items-end gap-8 md:mt-6 lg:mt-4 lg:flex-1 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Lead Summary + Staggered Bulleted Experience Lines styled exactly like reference image */}
          <div className="relative z-20 pb-6 lg:col-span-7 lg:self-start lg:pt-2 lg:pb-10 lg:pr-4">
            {/* Top Paragraph in dark charcoal (#1F1F1F), bold, crisp leading */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[660px] text-[16px] font-bold leading-[1.38] text-[#1F1F1F] md:text-[17.5px]"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              Engineering high-performance software systems, custom commerce platforms, and revenue-focused sales operations.
            </motion.p>

            {/* Bulleted Experience Items in all-crimson (#8B1518) font format */}
            <ul className="mt-5 max-w-[680px] space-y-3 md:mt-6 md:space-y-3.5">
              {EXPERIENCES.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.08 + idx * 0.055,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex items-start gap-2.5 text-[14.5px] leading-[1.46] text-[#8B1518] md:text-[15px]"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  {/* Crimson bullet marker dot */}
                  <span
                    aria-hidden="true"
                    className="mt-[0.52em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B1518]"
                  />
                  <span>
                    <strong className="font-bold text-[#8B1518]">{item.role}</strong>{' '}
                    <span className="font-semibold text-[#8B1518]">
                      {item.description}
                      {item.linkHref && item.linkText && (
                        <>
                          <a
                            href={item.linkHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-[#8B1518]/50 underline-offset-2 hover:opacity-80"
                          >
                            {item.linkText}
                          </a>
                          {item.afterLink}
                        </>
                      )}
                    </span>
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Right Column: Background-Removed Portrait Cutout with Soft Drop Shadow & Scroll Parallax */}
          <div className="relative flex justify-center lg:col-span-5 lg:justify-end lg:self-end">
            <motion.div
              style={{ y: portraitY, scale: portraitScale }}
              className="relative z-20 w-[64%] max-w-[235px] origin-bottom sm:w-[46%] sm:max-w-[250px] lg:-mt-32 lg:mr-6 lg:w-[70%] lg:max-w-[255px] xl:-mt-36 xl:mr-10 xl:max-w-[265px] will-change-transform"
            >
              <img
                src="/assets/samra_experiences_cutout.png"
                alt="Portrait of Samra Razzaq"
                className="block h-auto w-full object-contain object-bottom drop-shadow-[0_24px_38px_rgba(31,31,31,0.18)] select-none"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
