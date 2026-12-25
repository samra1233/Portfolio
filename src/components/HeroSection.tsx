import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import HeroGlassCube, { type CoffeeSipState, type HeroFallState } from './HeroGlassCube';

interface HeroSectionProps {
  onBookCall: () => void;
  onExploreWork: () => void;
  onScrollDown?: () => void;
}

type FallPhase = 'idle' | 'falling' | 'fallen' | 'rising';

const COFFEE_QUOTES = [
  'Enjoy your coffee.',
  'Fresh coffee, big ideas.',
  'Thinking about the next build.',
  'Sip slow, ship fast.',
  'Good coffee, better systems.',
  'Brewing something thoughtful.',
] as const;

export default function HeroSection(_props: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const isHeroInViewRef = useRef(true);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const trackWidthRef = useRef(0);
  const travelNormRef = useRef(0.06);
  const isHoveredRef = useRef(false);

  const fallRef = useRef<HeroFallState>({ amount: 0, vel: 0, side: 1 });
  const fallPhaseRef = useRef<FallPhase>('idle');
  const fallYPosRef = useRef(0);
  const fallVyRef = useRef(0);
  const fallTimerRef = useRef(0);
  const fallY = useMotionValue(0);

  const leftPct = useMotionValue(prefersReducedMotion ? 50 : 6);
  const glideX = useMotionValue(0);

  const phaseRef = useRef(0);
  const dirRef = useRef(1);
  const isTrackHoveredRef = useRef(false);
  const isDirectCharHoveredRef = useRef(false);
  const hoverTargetPctRef = useRef(50);
  const isLockedPausedRef = useRef(false);

  // Synced editorial speech bubble state during the coffee-drinking sip cycle
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [bubbleSide, setBubbleSide] = useState<'right' | 'left'>('right');
  const bubbleSideRef = useRef<'right' | 'left'>('right');
  const hideBubbleTimerRef = useRef<number | null>(null);

  const clearHideTimer = useCallback(() => {
    if (hideBubbleTimerRef.current !== null) {
      window.clearTimeout(hideBubbleTimerRef.current);
      hideBubbleTimerRef.current = null;
    }
  }, []);

  const handleCoffeeStateChange = useCallback(
    (state: CoffeeSipState) => {
      if (fallPhaseRef.current !== 'idle') {
        clearHideTimer();
        setBubbleVisible(false);
        return;
      }

      if (state === 'sipping') {
        clearHideTimer();
        setQuoteIndex((prev) => (prev + 1) % COFFEE_QUOTES.length);
        setBubbleVisible(true);
      } else if (state === 'idle') {
        clearHideTimer();
        hideBubbleTimerRef.current = window.setTimeout(() => {
          setBubbleVisible(false);
          hideBubbleTimerRef.current = null;
        }, 1400);
      }
    },
    [clearHideTimer],
  );

  useEffect(() => clearHideTimer, [clearHideTimer]);

  const syncGlideX = useCallback(
    (pct: number) => {
      glideX.set((pct / 100) * trackWidthRef.current);
    },
    [glideX],
  );

  useLayoutEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const measure = () => {
      trackWidthRef.current = trackEl.offsetWidth;
      syncGlideX(leftPct.get());
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(trackEl);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [leftPct, syncGlideX]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        isHeroInViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const getMaxFallPx = () =>
    Math.min(265, Math.max(145, window.innerHeight * 0.27));

  const handleCharacterClick = () => {
    if (prefersReducedMotion) {
      if (fallPhaseRef.current === 'idle') {
        const maxFall = getMaxFallPx();
        fallPhaseRef.current = 'fallen';
        fallYPosRef.current = maxFall;
        fallY.set(maxFall);
        fallRef.current = { amount: 1, vel: 0, side: fallRef.current.side * -1 };
      } else {
        fallPhaseRef.current = 'idle';
        fallYPosRef.current = 0;
        fallY.set(0);
        fallRef.current = { ...fallRef.current, amount: 0, vel: 0 };
      }
      return;
    }

    if (fallPhaseRef.current === 'idle' || fallPhaseRef.current === 'rising') {
      // Trigger startled knock-up hop + gravity fall down
      clearHideTimer();
      setBubbleVisible(false);
      fallRef.current.side = fallRef.current.side === 1 ? -1 : 1;
      fallPhaseRef.current = 'falling';
      fallVyRef.current = -180;
      fallTimerRef.current = 0;
    } else if (fallPhaseRef.current === 'fallen') {
      // Click while down to bounce right back up early
      fallPhaseRef.current = 'rising';
      fallTimerRef.current = 0;
    }
  };

  const updateTrackPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(
      6,
      Math.min(94, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100),
    );
    hoverTargetPctRef.current = pct;
  };

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion || !isHeroInViewRef.current) return;
    const dt = Math.min(0.05, Math.max(0.001, delta / 1000));
    const maxFall = getMaxFallPx();

    // 1. Update gravity click-fall physics when active
    if (fallPhaseRef.current === 'falling') {
      fallVyRef.current += 2500 * dt;
      fallYPosRef.current += fallVyRef.current * dt;

      if (fallYPosRef.current >= maxFall) {
        fallYPosRef.current = maxFall;
        if (Math.abs(fallVyRef.current) > 130) {
          fallVyRef.current = -fallVyRef.current * 0.34;
        } else {
          fallVyRef.current = 0;
          fallPhaseRef.current = 'fallen';
          fallTimerRef.current = 0;
        }
      } else if (fallYPosRef.current < -18) {
        fallYPosRef.current = -18;
      }

      fallY.set(fallYPosRef.current);
      fallRef.current.amount = Math.max(0, Math.min(1, fallYPosRef.current / maxFall));
      fallRef.current.vel = fallVyRef.current / 900;
    } else if (fallPhaseRef.current === 'fallen') {
      fallTimerRef.current += dt;
      fallRef.current.amount = 1;
      fallRef.current.vel = 0;
      if (fallTimerRef.current >= 2.8) {
        fallPhaseRef.current = 'rising';
        fallTimerRef.current = 0;
      }
    } else if (fallPhaseRef.current === 'rising') {
      fallYPosRef.current *= Math.exp(-6.5 * dt);
      if (fallYPosRef.current <= 0.8) {
        fallYPosRef.current = 0;
        fallPhaseRef.current = 'idle';
      }
      fallY.set(fallYPosRef.current);
      fallRef.current.amount = Math.max(0, Math.min(1, fallYPosRef.current / maxFall));
      fallRef.current.vel = -fallYPosRef.current / maxFall;
    }

    // Freeze horizontal S-to-Q travel while fallen or mid-fall
    if (fallPhaseRef.current !== 'idle') {
      isHoveredRef.current = false;
      return;
    }

    const cur = leftPct.get();

    if (isDirectCharHoveredRef.current) {
      // Directly hovering the 3D character: stop sliding right here & animate playfully
      isLockedPausedRef.current = true;
      isHoveredRef.current = true;
      return;
    }

    if (isTrackHoveredRef.current) {
      const target = hoverTargetPctRef.current;
      const diff = target - cur;
      const absDiff = Math.abs(diff);

      if ((isLockedPausedRef.current && absDiff <= 14) || absDiff <= 4.5) {
        // Reached cursor on the name track: hold position & animate
        isLockedPausedRef.current = true;
        isHoveredRef.current = true;
        return;
      }

      // Cursor moved along the name away from character: glide smoothly toward cursor
      isLockedPausedRef.current = false;
      isHoveredRef.current = false;
      const next = cur + diff * (1 - Math.exp(-5.5 * dt));
      dirRef.current = diff >= 0 ? 1 : -1;
      leftPct.set(next);
      syncGlideX(next);
      travelNormRef.current = next / 100;

      const hoverSide: 'right' | 'left' = next > 52 ? 'left' : 'right';
      if (hoverSide !== bubbleSideRef.current) {
        bubbleSideRef.current = hoverSide;
        setBubbleSide(hoverSide);
      }

      const cosVal = Math.max(-1, Math.min(1, (50 - next) / 44));
      const baseAngle = Math.acos(cosVal);
      phaseRef.current = dirRef.current >= 0 ? baseAngle : Math.PI * 2 - baseAngle;
      return;
    }

    // Autonomous smooth glide from S (6%) to Q (94%) and back
    isLockedPausedRef.current = false;
    isHoveredRef.current = false;
    const omega = (Math.PI * 2) / 11;
    phaseRef.current = (phaseRef.current + omega * dt) % (Math.PI * 2);
    dirRef.current = phaseRef.current <= Math.PI ? 1 : -1;
    const next = 50 - 44 * Math.cos(phaseRef.current);
    leftPct.set(next);
    syncGlideX(next);
    travelNormRef.current = next / 100;

    // Flip speech bubble inward whenever character crosses center so it never clips viewport edges
    const desiredSide: 'right' | 'left' = next > 52 ? 'left' : 'right';
    if (desiredSide !== bubbleSideRef.current) {
      bubbleSideRef.current = desiredSide;
      setBubbleSide(desiredSide);
    }
  });

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Samra Razzaq Portfolio Cover"
      className="bg-crimson-editorial relative z-20 flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip overflow-y-hidden text-[#F6F2EB]"
    >

      {/* Top breathing spacer balancing the fixed transparent navbar */}
      <div className="h-16 shrink-0" aria-hidden="true" />

      {/* Centerpiece Editorial Composition */}
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-3 sm:px-6 md:px-10">
        <div className="relative flex w-full max-w-[1440px] flex-col items-center justify-center">
          {/* Script accent positioned cleanly above the 3D character */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none relative z-30 mb-36 sm:mb-44 md:mb-52 lg:mb-64 text-center text-[#F6F2EB] select-none"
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

          {/* Inline-flex wrapper spans exact width of SAMRA RAZZAQ from S to Q */}
          <div
            ref={trackRef}
            onPointerEnter={(e) => {
              isTrackHoveredRef.current = true;
              updateTrackPointer(e);
            }}
            onPointerMove={(e) => {
              isTrackHoveredRef.current = true;
              updateTrackPointer(e);
            }}
            onPointerLeave={() => {
              isTrackHoveredRef.current = false;
              isDirectCharHoveredRef.current = false;
            }}
            className="relative inline-flex items-center justify-center py-3 sm:py-5 md:py-6"
          >
            <motion.h1
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none relative z-20 text-center uppercase text-[#F6F2EB] select-none whitespace-nowrap drop-shadow-[0_10px_28px_rgba(32,4,6,0.45)]"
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

            {/* Animated 3D Character Model gliding from S to Q via GPU transform, pausing on hover & falling on click */}
            <motion.div
              className="pointer-events-none absolute top-1/2 left-0 z-10 will-change-transform"
              style={{ x: glideX }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none -translate-x-1/2 -translate-y-[74%] aspect-square"
                style={{
                  width: 'clamp(250px, 39vw, 550px)',
                  height: 'clamp(250px, 39vw, 550px)',
                }}
              >
              <motion.div
                onClick={handleCharacterClick}
                onPointerEnter={() => {
                  isDirectCharHoveredRef.current = true;
                }}
                onPointerLeave={() => {
                  isDirectCharHoveredRef.current = false;
                }}
                style={{ y: fallY }}
                className="pointer-events-auto cursor-pointer h-full w-full"
              >
                <HeroGlassCube
                  travelNormRef={travelNormRef}
                  isHoveredRef={isHoveredRef}
                  fallRef={fallRef}
                  onCoffeeStateChange={handleCoffeeStateChange}
                />

                {/* Editorial warm-cream floating speech bubble synced to coffee sips */}
                <AnimatePresence mode="wait">
                  {bubbleVisible && (
                    <motion.div
                      key={`${quoteIndex}-${bubbleSide}`}
                      role="status"
                      aria-live="polite"
                      data-testid="coffee-speech-bubble"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.9, y: 6 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.94, y: 4 }
                      }
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className={`pointer-events-none absolute top-[19%] z-40 w-max max-w-[200px] sm:max-w-[235px] ${
                        bubbleSide === 'right'
                          ? 'left-[79%] sm:left-[78%] origin-bottom-left'
                          : 'right-[79%] sm:right-[78%] origin-bottom-right'
                      }`}
                    >
                      <div className="relative rounded-2xl border border-[#8B1518]/18 bg-[#F6F2EB] px-4 py-2.5 text-left text-[13px] font-semibold leading-snug tracking-[0.01em] text-[#8B1518] shadow-[0_14px_30px_-10px_rgba(32,4,6,0.5)] sm:px-4.5 sm:py-2.5 sm:text-[14px]">
                        <span style={{ fontFamily: 'var(--font-jakarta)' }}>
                          {COFFEE_QUOTES[quoteIndex]}
                        </span>
                        {/* Crisp speech tail pointing gently toward the character */}
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-2.5 h-2.5 w-2.5 rotate-45 bg-[#F6F2EB] ${
                            bubbleSide === 'right'
                              ? '-left-[5px] border-b border-l border-[#8B1518]/18'
                              : '-right-[5px] border-t border-r border-[#8B1518]/18'
                          }`}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Minimal Cover Page Footer */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 w-full px-6 pb-6 pt-4 sm:px-8 md:px-12 md:pb-8"
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-end justify-start">
         
        </div>
      </motion.div>
    </section>
  );
}
