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
