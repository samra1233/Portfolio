export const MIN_STACK_VIEWPORT_HEIGHT = 580;

export interface DeckSheetLayoutInput {
  id: string;
  height: number;
  headerOffset: number;
}

export function shouldEnableStackedDeck({
  viewportHeight,
  prefersReducedMotion,
}: {
  viewportHeight: number;
  prefersReducedMotion: boolean;
}): boolean {
  if (prefersReducedMotion) return false;
  if (!Number.isFinite(viewportHeight) || viewportHeight < MIN_STACK_VIEWPORT_HEIGHT) {
    return false;
  }
  return true;
}

/**
 * Computes the CSS `top` offset for a `position: sticky` deck sheet.
 * - For sheets that fit within (viewportHeight - headerOffset), pins cleanly at `headerOffset`.
 * - For sheets taller than the viewport, returns a negative offset (`viewportHeight - elementHeight`)
 *   so the user scrolls naturally through all inner content before the sheet pins at its bottom edge
 *   and allows the next sheet to slide over it.
 */
export function computeStickyTopOffset({
  viewportHeight,
  elementHeight,
  headerOffset = 0,
  enabled = true,
}: {
  viewportHeight: number;
  elementHeight: number;
  headerOffset?: number;
  enabled?: boolean;
}): number {
  if (!enabled) return 0;
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) return headerOffset;
  if (!Number.isFinite(elementHeight) || elementHeight <= 0) return headerOffset;

  const availableHeight = Math.max(1, viewportHeight - headerOffset);
  if (elementHeight <= availableHeight) {
    return headerOffset;
  }

  return Math.round(viewportHeight - elementHeight);
}

/**
 * Computes the exact document `scrollY` where `targetId` rests cleanly revealed at its `headerOffset`,
 * avoiding CSS `position: sticky` visual offset distortion when jumping backward or forward via navigation.
 */
export function computeDeckTargetScrollY(
  sheets: DeckSheetLayoutInput[],
  targetId: string,
  deckOriginTop = 0,
): number | null {
  let cumulativeY = deckOriginTop;

  for (const sheet of sheets) {
    if (sheet.id === targetId) {
      return Math.max(0, Math.round(cumulativeY - sheet.headerOffset));
    }
    cumulativeY += Math.max(0, sheet.height);
  }

  return null;
}

export interface CachedSheetBoundary {
  theme: 'crimson' | 'cream';
  offsetTop: number;
}

export function computeBackdropCrimsonAmount(
  scrollY: number,
  viewportHeight: number,
  sheets: readonly CachedSheetBoundary[],
): number {
  if (sheets.length === 0) return 1;

  const vh = Math.max(1, viewportHeight);
  const probeY = scrollY + vh * 0.5;
  const halfTransition = vh * 0.44;

  let crimsonAmount = sheets[0].theme === 'crimson' ? 1 : 0;

  for (let i = 0; i < sheets.length - 1; i++) {
    const currentTheme = sheets[i].theme === 'crimson' ? 1 : 0;
    const nextTheme = sheets[i + 1].theme === 'crimson' ? 1 : 0;
    const boundaryY = sheets[i + 1].offsetTop;

    if (probeY >= boundaryY + halfTransition) {
      crimsonAmount = nextTheme;
    } else if (probeY > boundaryY - halfTransition) {
      const raw = (probeY - (boundaryY - halfTransition)) / (halfTransition * 2);
      const t = Math.max(0, Math.min(1, raw));
      const smooth = t * t * (3 - 2 * t);
      crimsonAmount = currentTheme + (nextTheme - currentTheme) * smooth;
      break;
    } else {
      crimsonAmount = currentTheme;
      break;
    }
  }

  return crimsonAmount;
}

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

/**
 * Exact match for EditorialDeckSheet's enter (['start 94%', 'start 22%'] -> [0, 0.38, 0.88, 1])
 * and exit (['end 92%', 'end 20%'] -> [1, 0.72, 0.18, 0]) scroll fade curves without DOM reads.
 */
export function computeSheetFadeOpacity({
  scrollY,
  viewportHeight,
  sheetTop,
  sheetHeight,
  applyEnter,
  applyExit,
}: {
  scrollY: number;
  viewportHeight: number;
  sheetTop: number;
  sheetHeight: number;
  applyEnter: boolean;
  applyExit: boolean;
}): number {
  const vh = Math.max(1, viewportHeight);
  const span = Math.max(1, vh * 0.72);

  let enterVal = 1;
  if (applyEnter) {
    const p = clamp01((scrollY + vh * 0.94 - sheetTop) / span);
    if (p <= 0) {
      enterVal = 0;
    } else if (p <= 0.25) {
      enterVal = (p / 0.25) * 0.38;
    } else if (p <= 0.75) {
      enterVal = 0.38 + ((p - 0.25) / 0.5) * 0.5;
    } else if (p < 1) {
      enterVal = 0.88 + ((p - 0.75) / 0.25) * 0.12;
    } else {
      enterVal = 1;
    }
  }

  let exitVal = 1;
  if (applyExit) {
    const sheetBottom = sheetTop + Math.max(1, sheetHeight);
    const p = clamp01((scrollY + vh * 0.92 - sheetBottom) / span);
    if (p <= 0) {
      exitVal = 1;
    } else if (p <= 0.3) {
      exitVal = 1 - (p / 0.3) * 0.28;
    } else if (p <= 0.8) {
      exitVal = 0.72 - ((p - 0.3) / 0.5) * 0.54;
    } else if (p < 1) {
      exitVal = 0.18 * clamp01((1 - p) / 0.2);
    } else {
      exitVal = 0;
    }
  }

  return enterVal * exitVal;
}

