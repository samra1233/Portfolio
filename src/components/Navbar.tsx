import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'disciplines', label: 'Disciplines' },
  { id: 'case-studies', label: 'Case Studies' },
  { id: 'process', label: 'Process' },
  { id: 'about', label: 'About' },
];

export default function Navbar({ onNavigate }: NavbarProps) {
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // Navbar only shows on the first page (Hero). When scrolling down, it disappears completely.
      const atFirstPageTop = window.scrollY < 50;
      setVisible(atFirstPageTop);
      if (!atFirstPageTop) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-out ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto bg-transparent border-b border-transparent'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 md:px-12">
        {/* Zone 1: Netflix-style curved-arch wordmark */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, 'top')}
          aria-label="Portfolio"
          className="group inline-flex items-start py-1 whitespace-nowrap shrink-0 select-none transition-transform duration-200 hover:scale-[1.03]"
          style={{
            fontFamily: '"Bebas Neue", "Anton", "Oswald", sans-serif',
          }}
        >
          <span className="inline-flex items-start tracking-[0.045em] text-[24px] sm:text-[28px] leading-none font-normal text-[#FFFFFF] drop-shadow-[0_2.5px_0_rgba(32,4,6,0.72)]">
            {'PORTFOLIO'.split('').map((char, idx, arr) => {
              const mid = (arr.length - 1) / 2;
              const d = (idx - mid) / mid;
              const scaleY = 1 + 0.19 * d * d;
              return (
                <span
                  key={`${char}-${idx}`}
                  aria-hidden="true"
                  className="inline-block origin-top transition-colors duration-200 group-hover:text-[#F6F2EB]"
                  style={{
                    transform: `scaleY(${scaleY.toFixed(3)})`,
                  }}
                >
                  {char}
                </span>
              );
            })}
          </span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleLinkClick(e, link.id)}
              className="group relative py-1 text-sm font-medium text-[#F6F2EB]/85 hover:text-[#F6F2EB] transition-colors whitespace-nowrap shrink-0"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-px w-0 bg-[#F6F2EB] transition-all duration-200 group-hover:w-full"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-sm border border-[#F6F2EB]/80 bg-transparent px-4 py-2 text-xs font-semibold text-[#F6F2EB] tracking-[0.06em] uppercase hover:bg-[#F6F2EB] hover:text-[#8B1518] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            Let&apos;s Talk
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#F6F2EB]/40 text-[#F6F2EB] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel (only on first page) */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#F6F2EB]/15 bg-[#8B1518] px-6 pb-6 pt-3 md:hidden shadow-xl"
        >
          <div className="flex flex-col divide-y divide-[#F6F2EB]/15">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleLinkClick(e, link.id)}
                className="py-3.5 text-base font-medium text-[#F6F2EB] hover:text-[#F6F2EB]/75 transition-colors"
                style={{ fontFamily: 'var(--font-inter)' }}
              >
                {link.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="mt-4 w-full rounded-sm border border-[#F6F2EB] bg-[#F6F2EB] px-4 py-3 text-sm font-semibold text-[#8B1518] uppercase tracking-[0.06em] cursor-pointer"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            Let&apos;s Talk
          </button>
        </nav>
      )}
    </header>
  );
}
