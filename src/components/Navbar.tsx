import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { STUDIO_CONTACT } from '../data/studioData';

interface NavbarProps {
  onConsultationClick: () => void;
}

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
] as const;

export function Navbar({ onConsultationClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMobileConsultation = () => {
    setMobileMenuOpen(false);
    onConsultationClick();
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[#d8b45c]/25 bg-[#07070b]/95'
          : 'border-[#d8b45c]/15 bg-[#07070b]/85'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#hero"
          className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-[0.16em] text-[#d8b45c] transition-colors hover:text-[#f0d283]"
        >
          {STUDIO_CONTACT.brand}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-[#f2f0ea]/80 transition-colors hover:text-[#d8b45c]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onConsultationClick}
            className="btn-gold font-display hidden cursor-pointer whitespace-nowrap shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold sm:inline-flex sm:items-center"
          >
            Free Consultation
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#d8b45c]/25 bg-[#0e0e15] text-[#f2f0ea] transition-colors hover:border-[#d8b45c] hover:text-[#d8b45c] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#d8b45c]/20 bg-[#07070b]/98 px-5 py-5 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#f2f0ea]/90 transition-colors hover:bg-[#14141f] hover:text-[#d8b45c]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleMobileConsultation}
              className="btn-gold font-display mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-5 py-3 text-sm font-semibold"
            >
              Free Consultation
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
