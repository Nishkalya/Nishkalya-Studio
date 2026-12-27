import { STUDIO_CONTACT } from '../data/studioData';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#d8b45c]/18 bg-[#07070b]/95 px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <a
            href="#hero"
            className="font-display text-base font-bold tracking-[0.16em] text-[#d8b45c]"
          >
            {STUDIO_CONTACT.brand}
          </a>
          <p className="mt-1 text-xs text-[#f2f0ea]/55">{STUDIO_CONTACT.tagline}</p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-[#f2f0ea]/65">
          <a href="#services" className="transition-colors hover:text-[#d8b45c]">
            Services
          </a>
          <a href="#work" className="transition-colors hover:text-[#d8b45c]">
            Work
          </a>
          <a href="#about" className="transition-colors hover:text-[#d8b45c]">
            About
          </a>
          <a href="#contact" className="transition-colors hover:text-[#d8b45c]">
            Contact
          </a>
        </nav>

        <p className="text-xs text-[#f2f0ea]/48">
          © 2026 Nishkalya Studio. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
