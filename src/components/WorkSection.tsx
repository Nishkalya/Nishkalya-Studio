import { useEffect, useState } from 'react';
import { ArrowUpRight, Layers, X } from 'lucide-react';
import {
  PROJECTS,
  WORK_CATEGORIES,
  type ProjectItem,
  type ServiceId,
  type WorkCategory,
} from '../data/studioData';
import { filterProjects } from '../utils/studioLogic';
import { Reveal } from './Reveal';

interface WorkSectionProps {
  onRequestSimilar: (serviceId: ServiceId, projectTitle: string) => void;
}

function ProjectImage({ project }: { project: ProjectItem }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#13264c] via-[#0c1a36] to-[#08222a] p-6 text-center">
        <Layers className="mb-3 h-8 w-8 text-[#f3da8e]/80" aria-hidden="true" />
        <span className="font-display text-sm font-semibold text-[#edf2fb]">{project.client}</span>
        <span className="mt-1 text-xs text-[#edf2fb]/65">{project.category}</span>
      </div>
    );
  }

  return (
    <img
      src={project.imageUrl}
      alt={project.imageAlt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
}

export function WorkSection({ onRequestSimilar }: WorkSectionProps) {
  const [activeCategory, setActiveCategory] = useState<WorkCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleProjects = filterProjects(PROJECTS, activeCategory);

  useEffect(() => {
    if (!selectedProject) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  return (
    <section id="work" aria-labelledby="work-heading" className="relative z-10 scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="mb-3 text-sm font-medium tracking-wide text-[#f3da8e]">
              Client deployments
            </p>
            <h2
              id="work-heading"
              className="font-display text-3xl font-bold tracking-tight text-[#edf2fb] [text-wrap:balance] sm:text-4xl lg:text-5xl"
            >
              Selected <span className="text-[#f3da8e]">work</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#2a4a82]/50 bg-[#0c1a36]/95 p-1.5"
          >
            {WORK_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-[#d8b45c] font-semibold text-[#060d1f]'
                      : 'text-[#edf2fb]/76 hover:bg-[#13264c] hover:text-[#edf2fb]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div
          data-testid="work-grid"
          data-project-count={visibleProjects.length}
          className="grid grid-cols-1 gap-8 md:grid-cols-2"
        >
          {visibleProjects.map((project, index) => (
            <Reveal key={project.id} delayMs={index * 70}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#2a4a82]/50 bg-[#0c1a36]/94 transition-colors duration-200 hover:border-[#d8b45c]/70">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#060d1f]">
                  <ProjectImage project={project} />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060d1f]/95 via-[#060d1f]/38 to-transparent"
                    aria-hidden="true"
                  />
                  <p className="absolute bottom-4 left-5 right-5 font-display text-sm font-semibold tabular-nums text-[#f3da8e]">
                    {project.metric}
                  </p>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#edf2fb]/60">
                      <span>{project.client}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>

                    <h3 className="font-display mt-2.5 text-xl font-semibold text-[#edf2fb] transition-colors group-hover:text-[#f3da8e] sm:text-2xl">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#edf2fb]/74">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#2a4a82]/45 pt-5">
                    <span className="text-xs font-medium text-[#f3da8e]/90">{project.category}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-medium text-[#edf2fb] transition-colors hover:text-[#f3da8e]"
                    >
                      <span>View case study</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Case study modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040917]/88 p-4 sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedProject(null);
            }
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2a4a82]/70 bg-[#0c1a36] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#edf2fb]/62">
                  {selectedProject.client} · {selectedProject.location} · {selectedProject.year}
                </p>
                <h3
                  id="case-study-modal-title"
                  className="font-display mt-1.5 text-2xl font-bold text-[#edf2fb] sm:text-3xl"
                >
                  {selectedProject.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Close case study details"
                onClick={() => setSelectedProject(null)}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#2a4a82]/60 bg-[#13264c] text-[#edf2fb] transition-colors hover:border-[#d8b45c] hover:text-[#f3da8e]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-[#2a4a82]/45 bg-[#060d1f]">
              <img
                src={selectedProject.imageUrl}
                alt={selectedProject.imageAlt}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="mt-5 border-b border-[#2a4a82]/45 pb-5">
              <p className="font-display text-base font-semibold tabular-nums text-[#f3da8e]">
                Outcome: {selectedProject.metric}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <h4 className="font-display text-sm font-semibold text-[#f3da8e]">The challenge</h4>
                <p className="mt-2 text-sm leading-relaxed text-[#edf2fb]/78">
                  {selectedProject.challenge}
                </p>
              </div>
              <div>
                <h4 className="font-display text-sm font-semibold text-[#f3da8e]">What Nishkalya built</h4>
                <p className="mt-2 text-sm leading-relaxed text-[#edf2fb]/78">
                  {selectedProject.solution}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-[#2a4a82]/45 pt-5">
              <h4 className="font-display text-sm font-semibold text-[#edf2fb]/82">Key deliverables</h4>
              <p className="mt-2 text-sm text-[#edf2fb]/72">
                {selectedProject.deliverables.join(' · ')}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="min-h-[44px] cursor-pointer rounded-full border border-[#2a4a82]/60 px-5 py-2.5 text-sm font-medium text-[#edf2fb]/82 transition-colors hover:border-[#d8b45c]/70 hover:text-[#edf2fb]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const { serviceId, title } = selectedProject;
                  setSelectedProject(null);
                  onRequestSimilar(serviceId, title);
                }}
                className="btn-gold font-display min-h-[44px] cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                Build something similar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
