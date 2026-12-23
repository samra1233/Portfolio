import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export type DeckSeamTone = 'none' | 'crimson-on-cream' | 'cream-on-crimson' | 'dark-editorial';
export type DeckSheetTheme = 'crimson' | 'cream';

interface EditorialDeckSheetProps {
  sheetId: string;
  index: number;
  headerOffset?: number;
  seamTone?: DeckSeamTone;
  isLast?: boolean;
  surfaceBgClass?: string;
  theme?: DeckSheetTheme;
  children: ReactNode;
}

export default function EditorialDeckSheet({
  sheetId,
  index,
  headerOffset = 0,
  isLast = false,
  theme = 'cream',
  children,
}: EditorialDeckSheetProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Incoming dissolve & gentle upward float as this sheet enters the viewport
  const { scrollYProgress: enterProgress } = useScroll({
    target: sheetRef,
    offset: ['start 94%', 'start 22%'],
  });

  // Outgoing upward drift & smooth dissolve out as the user scrolls to the next page
  const { scrollYProgress: exitProgress } = useScroll({
    target: sheetRef,
    offset: ['end 92%', 'end 20%'],
  });

  const enterOpacity = useTransform(enterProgress, [0, 0.25, 0.75, 1], [0, 0.38, 0.88, 1]);
  const exitOpacity = useTransform(exitProgress, [0, 0.3, 0.8, 1], [1, 0.72, 0.18, 0]);

  const applyEnter = !prefersReducedMotion && index > 0;
  const applyExit = !prefersReducedMotion && !isLast;

  const combinedOpacity = useTransform([enterOpacity, exitOpacity], ([eo, xo]) => {
    const enterVal = applyEnter ? (eo as number) : 1;
    const exitVal = applyExit ? (xo as number) : 1;
    return enterVal * exitVal;
  });

  return (
    <div
      ref={sheetRef}
      data-deck-sheet={sheetId}
      data-header-offset={headerOffset}
      data-sheet-theme={theme}
      className="relative w-full"
    >
      <motion.div
        style={
          !prefersReducedMotion && (applyEnter || applyExit)
            ? {
                y: 0,
                opacity: combinedOpacity,
              }
            : undefined
        }
        className="relative w-full will-change-[opacity] [&>section]:!bg-transparent [&>footer]:!bg-transparent [&>section]:!bg-none [&>footer]:!bg-none [&>section>.paper-grain-mottle]:!hidden [&>section>.paper-grain-fine]:!hidden [&>footer>.paper-grain-mottle]:!hidden [&>footer>.paper-grain-fine]:!hidden"
      >
        {children}
      </motion.div>
    </div>
  );
}
