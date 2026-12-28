import { STUDIO_CONTACT } from '../data/studioData';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#2EC4B6]/45 bg-[#0A1428]/95 px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <a
            href="#hero"
            className="font-display text-base font-bold tracking-[0.16em] text-[#F4E2B0]"
          >
            {STUDIO_CONTACT.brand}
          </a>
          <p className="mt-1 text-xs text-[#F4E2B0]/58">{STUDIO_CONTACT.tagline}</p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-[#F4E2B0]/68">
          <a href="#services" className="transition-colors hover:text-[#F4E2B0]">
            Services
          </a>
          <a href="#work" className="transition-colors hover:text-[#F4E2B0]">
            Work
          </a>
          <a href="#about" className="transition-colors hover:text-[#F4E2B0]">
            About
          </a>
          <a href="#contact" className="transition-colors hover:text-[#F4E2B0]">
            Contact
          </a>
        </nav>

        <p className="text-xs text-[#F4E2B0]/50">
          © 2026 Nishkalya Studio. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
