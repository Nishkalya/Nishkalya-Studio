import { useEffect, useRef, useState } from 'react';
import { PROCESS_STEPS, STUDIO_STATS, type StudioStat } from '../data/studioData';
import { interpolateCounter } from '../utils/studioLogic';
import { Reveal } from './Reveal';

function AnimatedCounter({ stat, active }: { stat: StudioStat; active: boolean }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(stat.target);
      return;
    }

    let rafId = 0;
    const durationMs = 1100;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      setValue(interpolateCounter(stat.target, progress, stat.decimals ?? 0));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, stat.decimals, stat.target]);

  const formatted =
    stat.decimals && stat.decimals > 0 ? value.toFixed(stat.decimals) : String(Math.round(value));

  return (
    <span className="font-display block text-4xl font-bold tracking-tight tabular-nums text-[#d8b45c] sm:text-5xl">
      {formatted}
      {stat.suffix}
    </span>
  );
}

export function AboutSection() {
  const statsRef = useRef<HTMLDivElement | null>(null);
  const [countersActive, setCountersActive] = useState(false);

  useEffect(() => {
    const node = statsRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCountersActive(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" aria-labelledby="about-heading" className="relative z-10 scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-6">
            <p className="mb-3 text-sm font-medium tracking-wide text-[#f3da8e]">
              About Nishkalya Studio · India
            </p>
            <h2
              id="about-heading"
              className="font-display text-3xl font-bold tracking-tight text-[#edf2fb] [text-wrap:balance] sm:text-4xl lg:text-5xl"
            >
              Pure creation. <span className="text-[#f3da8e]">Precise craft.</span>
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[#edf2fb]/78 sm:text-lg">
              Nishkalya is a one-stop digital studio in India built for growing shops, mid-sized companies, and institutions. Instead of coordinating separate software developers, web designers, ad agencies, and server technicians, you work with one accountable studio from first blueprint to ongoing growth.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#edf2fb]/68">
              Every system we ship—whether a custom GST-ready ERP, a flagship brand website, or a local Google Search funnel—is documented, hosted securely, and backed by engineers who answer when you call.
            </p>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-6">
            <div
              ref={statsRef}
              data-testid="studio-stats"
              data-counters-active={countersActive ? 'true' : 'false'}
              className="grid grid-cols-2 gap-5"
            >
              {STUDIO_STATS.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-2xl border border-[#2a4a82]/50 bg-[#0c1a36]/92 p-6"
                >
                  <AnimatedCounter stat={stat} active={countersActive} />
                  <p className="font-display mt-2 text-sm font-semibold text-[#edf2fb]">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#edf2fb]/62">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Clean 4-stage studio workflow */}
        <Reveal delayMs={140} className="mt-16 border-t border-[#2a4a82]/45 pt-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div key={step.number}>
                <p className="font-display text-xs font-semibold tabular-nums text-[#2de39a]">
                  {step.number}.
                </p>
                <h3 className="font-display mt-2 text-lg font-semibold text-[#edf2fb]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#edf2fb]/70">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
