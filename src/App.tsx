import { useCallback, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CrystalScene } from './components/CrystalScene';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { Reveal } from './components/Reveal';
import { ServicesSection } from './components/ServicesSection';
import { WorkSection } from './components/WorkSection';
import type { ServiceId } from './data/studioData';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceId | 'general'>('general');
  const [prefillNote, setPrefillNote] = useState('');
  const [focusTrigger, setFocusTrigger] = useState(0);

  const scrollToContact = useCallback((service: ServiceId | 'general', note = '') => {
    setSelectedService(service);
    setPrefillNote(note);
    setFocusTrigger((prev) => prev + 1);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleConsultationClick = useCallback(() => {
    scrollToContact('general', '');
  }, [scrollToContact]);

  const handleSelectService = useCallback(
    (serviceId: ServiceId) => {
      scrollToContact(serviceId, '');
    },
    [scrollToContact]
  );

  const handleRequestSimilar = useCallback(
    (serviceId: ServiceId, projectTitle: string) => {
      scrollToContact(
        serviceId,
        `We are interested in a project similar to "${projectTitle}". Here is a brief overview of our requirements:`
      );
    },
    [scrollToContact]
  );

  return (
    <div className="relative min-h-screen bg-[#0A1428] text-[#F4E2B0]">
      {/* Full-screen Three.js glowing gold & light navy-green crystal cluster background */}
      <CrystalScene />

      {/* Subtle directional navy vignette behind hero copy for effortless contrast over the 3D canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(ellipse_at_24%_44%,rgba(6,13,31,0.78)_0%,rgba(6,13,31,0.24)_54%,rgba(6,13,31,0.52)_100%)]"
      />

      <Navbar onConsultationClick={handleConsultationClick} />

      <main className="relative z-10">
        {/* Hero section */}
        <section
          id="hero"
          aria-labelledby="hero-heading"
          className="flex min-h-screen items-center px-5 pb-16 pt-28 sm:px-8"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-2xl">
              <Reveal immediate>
                <p className="mb-5 text-sm font-medium tracking-wide text-[#F4E2B0]">
                  Pure creation · Precise craftsmanship · Digital Studio, India
                </p>
              </Reveal>

              <Reveal immediate>
                <h1
                  id="hero-heading"
                  className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-[#F4E2B0] [text-wrap:balance] sm:text-5xl lg:text-[4.25rem]"
                >
                  ERP, websites and growth,{' '}
                  <span className="text-[#F4E2B0]">built with precision.</span>
                </h1>
              </Reveal>

              <Reveal immediate>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F4E2B0]/78 sm:text-lg">
                  One studio for software, UI design, Google marketing, hosting and maintenance. For shops, companies and institutions.
                </p>
              </Reveal>

              <Reveal immediate>
                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleConsultationClick}
                    className="btn-gold font-display inline-flex min-h-[48px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 text-sm font-semibold sm:text-base"
                  >
                    <span>Start a project</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <a
                    href="#services"
                    className="btn-outline-gold font-display inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 text-sm font-semibold sm:text-base"
                  >
                    <span>See services</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </Reveal>

              <Reveal immediate>
                <div className="mt-14 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#2EC4B6]/55 pt-6 text-xs text-[#F4E2B0]/70 sm:text-sm">
                  <span className="whitespace-nowrap">ERP &amp; Software</span>
                  <span aria-hidden="true" className="text-[#2EC4B6]/75">·</span>
                  <span className="whitespace-nowrap">Websites &amp; UI</span>
                  <span aria-hidden="true" className="text-[#2EC4B6]/75">·</span>
                  <span className="whitespace-nowrap">Google Marketing</span>
                  <span aria-hidden="true" className="text-[#2EC4B6]/75">·</span>
                  <span className="whitespace-nowrap">Hosting &amp; Care</span>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <ServicesSection onSelectService={handleSelectService} />
        <WorkSection onRequestSimilar={handleRequestSimilar} />
        <AboutSection />
        <ContactSection
          selectedService={selectedService}
          prefillNote={prefillNote}
          focusTrigger={focusTrigger}
        />
      </main>

      <Footer />
    </div>
  );
}
