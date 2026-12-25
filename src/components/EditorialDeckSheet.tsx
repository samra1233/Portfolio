import type { ReactNode } from 'react';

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
  return (
    <div
      data-deck-sheet={sheetId}
      data-header-offset={headerOffset}
      data-sheet-theme={theme}
      data-fade-enter={index > 0 ? '1' : '0'}
      data-fade-exit={!isLast ? '1' : '0'}
      className="relative w-full"
    >
      <div
        data-deck-sheet-inner
        className="relative w-full [&>section]:!bg-transparent [&>footer]:!bg-transparent [&>section]:!bg-none [&>footer]:!bg-none [&>section>.paper-grain-mottle]:!hidden [&>section>.paper-grain-fine]:!hidden [&>footer>.paper-grain-mottle]:!hidden [&>footer>.paper-grain-fine]:!hidden"
      >
        {children}
      </div>
    </div>
  );
}

