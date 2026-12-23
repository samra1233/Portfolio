import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import HeroGlassCube, { type HeroFallState } from './HeroGlassCube';

interface HeroSectionProps {
  onBookCall: () => void;
  onExploreWork: () => void;
  onScrollDown?: () => void;
}

type FallPhase = 'idle' | 'falling' | 'fallen' | 'rising';

export default function HeroSection(_props: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const travelNormRef = useRef(0.06);
  const isHoveredRef = useRef(false);

  const fallRef = useRef<HeroFallState>({ amount: 0, vel: 0, side: 1 });
  const fallPhaseRef = useRef<FallPhase>('idle');
  const fallYPosRef = useRef(0);
  const fallVyRef = useRef(0);
  const fallTimerRef = useRef(0);
  const fallY = useMotionValue(0);

  const leftPct = useMotionValue(prefersReducedMotion ? 50 : 6);
  const leftStyle = useTransform(leftPct, (v) => `${v.toFixed(3)}%`);

  const phaseRef = useRef(0);
  const dirRef = useRef(1);
  const isTrackHoveredRef = useRef(false);
  const isDirectCharHoveredRef = useRef(false);
  const hoverTargetPctRef = useRef(50);
  const isLockedPausedRef = useRef(false);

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
    if (prefersReducedMotion) return;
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
      travelNormRef.current = next / 100;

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
    travelNormRef.current = next / 100;
  });

  return (
    <section
      id="top"
      aria-label="Samra Razzaq Portfolio Cover"
      className="bg-crimson-editorial relative z-20 flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip overflow-y-hidden text-[#F6F2EB]"
    >
      {/* Matte organic paper mottle + fine editorial grain overlays (~10% visual opacity) */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
      />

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
            className="pointer-events-none relative z-30 mb-24 sm:mb-24 md:mb-28 lg:mb-40 text-center text-[#F6F2EB] select-none"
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

            {/* Animated 3D Character Model gliding from S to Q, pausing on hover & falling on click */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute top-1/2 z-10 -translate-x-1/2 -translate-y-[58%] aspect-square"
              style={{
                left: leftStyle,
                width: 'clamp(240px, 38vw, 540px)',
                height: 'clamp(240px, 38vw, 540px)',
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
                />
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
