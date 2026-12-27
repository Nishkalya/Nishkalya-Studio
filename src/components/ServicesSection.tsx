import { ArrowUpRight, Cpu, Layout, ShieldCheck, TrendingUp } from 'lucide-react';
import { SERVICES, type ServiceId } from '../data/studioData';
import { Reveal } from './Reveal';
import { TiltCard } from './TiltCard';

interface ServicesSectionProps {
  onSelectService: (serviceId: ServiceId) => void;
}

const SERVICE_ICONS: Record<ServiceId, typeof Cpu> = {
  erp: Cpu,
  'web-ui': Layout,
  marketing: TrendingUp,
  hosting: ShieldCheck,
};

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section id="services" aria-labelledby="services-heading" className="relative z-10 scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-14 max-w-2xl">
          <p className="mb-3 text-sm font-medium tracking-wide text-[#d8b45c]">
            Four integrated disciplines
          </p>
          <h2
            id="services-heading"
            className="font-display text-3xl font-bold tracking-tight text-[#f2f0ea] [text-wrap:balance] sm:text-4xl lg:text-5xl"
          >
            What we <span className="text-[#d8b45c]">build</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#f2f0ea]/72">
            Software, design, growth, and infrastructure under one roof—so your systems work together without vendor handoff friction.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.id];
            return (
              <Reveal key={service.id} delayMs={idx * 75} className="h-full">
                <TiltCard className="group flex flex-col justify-between rounded-2xl border border-[#d8b45c]/22 bg-[#0e0e15]/92 p-7 hover:border-[#d8b45c]/70 hover:shadow-[0_22px_50px_rgba(216,180,92,0.12)]">
                  <div>
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d8b45c]/30 bg-[#14141f] text-[#d8b45c]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-display text-sm font-medium tabular-nums text-[#f2f0ea]/45">
                        {service.index}.
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#f2f0ea] transition-colors group-hover:text-[#f0d283]">
                      {service.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#f2f0ea]/72">
                      {service.description}
                    </p>

                    <ul className="mt-6 space-y-2 border-t border-[#d8b45c]/15 pt-5 text-xs text-[#f2f0ea]/65">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#d8b45c]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-medium text-[#d8b45c] transition-colors hover:text-[#f0d283]"
                    >
                      <span>Discuss {service.shortLabel}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
