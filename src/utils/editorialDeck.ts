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
