import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  computeStickyTopOffset,
  shouldEnableStackedDeck,
} from '../utils/editorialDeck';

export type DeckSeamTone = 'none' | 'crimson-on-cream' | 'cream-on-crimson' | 'dark-editorial';

interface EditorialDeckSheetProps {
  sheetId: string;
  index: number;
  headerOffset?: number;
  seamTone?: DeckSeamTone;
  isLast?: boolean;
  surfaceBgClass?: string;
  children: ReactNode;
}

const SEAM_CLASSES: Record<DeckSeamTone, string> = {
  none: '',
  'crimson-on-cream':
    'border-t border-[#8B1518]/25 shadow-[0_-24px_56px_-14px_rgba(20,5,6,0.28)]',
  'cream-on-crimson':
    'border-t border-[#F6F2EB]/35 shadow-[0_-28px_64px_-14px_rgba(20,5,6,0.52)]',
  'dark-editorial':
    'border-t border-[#F6F2EB]/22 shadow-[0_-28px_72px_-14px_rgba(0,0,0,0.78)]',
};

export function useStackedDeckEnabled() {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return shouldEnableStackedDeck({
      viewportHeight: window.innerHeight,
      prefersReducedMotion: reduced,
    });
  });

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setEnabled(
        shouldEnableStackedDeck({
          viewportHeight: window.innerHeight,
          prefersReducedMotion: media.matches,
        }),
      );
    };

    sync();
    window.addEventListener('resize', sync);
    media.addEventListener('change', sync);

    return () => {
      window.removeEventListener('resize', sync);
      media.removeEventListener('change', sync);
    };
  }, []);

  return enabled;
}

export default function EditorialDeckSheet({
  sheetId,
  index,
  headerOffset = 0,
  seamTone = 'none',
  isLast = false,
  surfaceBgClass = 'bg-[#0A0A0C]',
  children,
}: EditorialDeckSheetProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const nextSentinelRef = useRef<HTMLDivElement | null>(null);

  const stackEnabled = useStackedDeckEnabled();
  const [stickyTop, setStickyTop] = useState<number>(headerOffset);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el || !stackEnabled) {
      setStickyTop(0);
      return;
    }

    const recalculate = () => {
      const nextTop = computeStickyTopOffset({
        viewportHeight: window.innerHeight,
        elementHeight: el.offsetHeight,
        headerOffset,
        enabled: stackEnabled,
      });
      setStickyTop(nextTop);
    };

    recalculate();

    const resizeObserver = new ResizeObserver(recalculate);
    resizeObserver.observe(el);
    window.addEventListener('resize', recalculate);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', recalculate);
    };
  }, [headerOffset, stackEnabled]);

  // Tracks the non-sticky sentinel placed directly beneath this sheet so as the NEXT sheet
  // rises from the bottom of the viewport to cover this sheet, this sheet subtly recedes.
  const { scrollYProgress: coverProgress } = useScroll({
    target: nextSentinelRef,
    offset: ['start end', 'start start'],
  });

  const recedeScale = useTransform(coverProgress, [0, 1], [1, 0.96]);
  const recedeOpacity = useTransform(coverProgress, [0, 1], [1, 0.85]);
  const scrimOpacity = useTransform(coverProgress, [0, 1], [0, 0.34]);

  const applyRecede = stackEnabled && !isLast;

  return (
    <>
      <div
        ref={sheetRef}
        data-deck-sheet={sheetId}
        data-header-offset={headerOffset}
        style={{
          zIndex: 10 + index,
          top: stackEnabled ? `${stickyTop}px` : undefined,
        }}
        className={`relative w-full ${
          stackEnabled ? 'sticky will-change-transform' : ''
        } ${seamTone !== 'none' ? SEAM_CLASSES[seamTone] : ''} ${surfaceBgClass}`}
      >
        <motion.div
          style={
            applyRecede
              ? {
                  scale: recedeScale,
                  opacity: recedeOpacity,
                  transformOrigin: 'center top',
                }
              : undefined
          }
          className="relative w-full"
        >
          {children}

          {/* Subtle darkening veil as the incoming sheet slides up over this sheet */}
          {applyRecede && (
            <motion.div
              aria-hidden="true"
              style={{ opacity: scrimOpacity }}
              className="pointer-events-none absolute inset-0 z-30 bg-[#0A0A0C]"
            />
          )}
        </motion.div>
      </div>

      {/* Zero-height non-sticky scroll sentinel marking where the NEXT sheet enters */}
      {!isLast && (
        <div
          ref={nextSentinelRef}
          aria-hidden="true"
          className="pointer-events-none h-px -mb-px w-full opacity-0"
        />
      )}
    </>
  );
}
