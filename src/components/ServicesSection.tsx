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
          <p className="mb-3 text-sm font-medium tracking-wide text-[#f3da8e]">
            Four integrated disciplines
          </p>
          <h2
            id="services-heading"
            className="font-display text-3xl font-bold tracking-tight text-[#edf2fb] [text-wrap:balance] sm:text-4xl lg:text-5xl"
          >
            What we <span className="text-[#f3da8e]">build</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#edf2fb]/74">
            Software, design, growth, and infrastructure under one roof—so your systems work together without vendor handoff friction.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.id];
            return (
              <Reveal key={service.id} delayMs={idx * 75} className="h-full">
                <TiltCard className="group flex flex-col justify-between rounded-2xl border border-[#2a4a82]/50 bg-[#0c1a36]/92 p-7 hover:border-[#d8b45c]/75 hover:shadow-[0_22px_50px_rgba(6,13,31,0.55)]">
                  <div>
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a4a82]/70 bg-[#13264c] text-[#f3da8e]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-display text-sm font-medium tabular-nums text-[#edf2fb]/48">
                        {service.index}.
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#edf2fb] transition-colors group-hover:text-[#f3da8e]">
                      {service.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#edf2fb]/74">
                      {service.description}
                    </p>

                    <ul className="mt-6 space-y-2 border-t border-[#2a4a82]/45 pt-5 text-xs text-[#edf2fb]/68">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#2de39a]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-medium text-[#f3da8e] transition-colors hover:text-[#d8b45c]"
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
