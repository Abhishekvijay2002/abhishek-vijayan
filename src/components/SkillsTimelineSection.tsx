import { useState } from 'react';
import { Bot, Cpu, Database, Layout, Server } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PortfolioSectionData, SkillCategory } from '../data/portfolio';

const CATEGORIES: SkillCategory[] = ['Frontend', 'Backend', 'Databases', 'Generative AI'];

const CATEGORY_ICONS: Record<SkillCategory, React.ComponentType<{ className?: string }>> = {
  Frontend: Layout,
  Backend: Server,
  Databases: Database,
  'Generative AI': Bot,
};

export function SkillsSection({ section }: { section?: PortfolioSectionData }) {
  const { skills } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory>('Frontend');

  const visibleSkills = skills.filter((s) => s.visible !== false);
  const filteredSkills = visibleSkills.filter((s) => s.category === selectedCategory);

  return (
    <section
      id={section?.slug || 'skills'}
      className="border-b border-zinc-800/80 bg-[#09090b] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-medium text-amber-300">
              {section?.kicker || 'Technical Capabilities'}
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {section?.title || 'Full-stack rigor meets applied AI.'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Technology stack categories"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1"
          >
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive
                        ? 'text-zinc-950'
                        : category === 'Generative AI' || category === 'Backend'
                          ? 'text-amber-400'
                          : 'text-cyan-400'
                    }`}
                  />
                  <span>{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredSkills.map((skill, idx) => {
            const isAmber =
              selectedCategory === 'Generative AI' || selectedCategory === 'Backend';
            return (
              <div
                key={skill.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-950 p-6 transition-colors duration-150 hover:border-zinc-700"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-zinc-500 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span
                      className={`font-medium ${
                        isAmber ? 'text-amber-300/90' : 'text-cyan-300/90'
                      }`}
                    >
                      {skill.proficiency}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-zinc-100">
                    {skill.name}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{skill.focus}</p>
                </div>

                <div className="mt-6 border-t border-zinc-800/70 pt-3 text-xs text-zinc-500">
                  {skill.category}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-zinc-800/80 pt-8 sm:grid-cols-4">
          {CATEGORIES.map((category) => {
            const count = visibleSkills.filter((s) => s.category === category).length;
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
              >
                <div
                  className={`text-xs font-medium transition-colors ${
                    isSelected ? 'text-cyan-300' : 'text-zinc-500 group-hover:text-zinc-300'
                  }`}
                >
                  {category}
                </div>
                <div className="mt-1 font-display text-sm font-semibold text-zinc-200 tabular-nums">
                  {count} Core Modules
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function TimelineSection({ section }: { section?: PortfolioSectionData }) {
  const { siteConfig, timeline } = usePortfolio();
  const [portraitFailed, setPortraitFailed] = useState(false);

  const visibleTimeline = timeline.filter((t) => t.visible !== false);

  return (
    <section
      id={section?.slug || 'timeline'}
      className="border-b border-zinc-800/80 bg-[#09090b] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-cyan-300">
              {section?.kicker || 'Academic & Builder Journey'}
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {section?.title || 'Grounded in computer science fundamentals.'}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              {section?.subtitle ||
                'Combining postgraduate MCA coursework in distributed systems and machine learning with hands-on shipping across modern web and generative AI stacks.'}
            </p>

            <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
              {!portraitFailed ? (
                <img
                  src={siteConfig.secondaryPortrait}
                  alt={`${siteConfig.name} working with code modules`}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="aspect-[16/10] w-full object-cover object-center"
                />
              ) : (
                <div className="flex aspect-[16/10] w-full flex-col items-center justify-center bg-zinc-900 p-6 text-center">
                  <Cpu className="h-8 w-8 text-amber-400" />
                  <span className="mt-2 text-sm font-medium text-zinc-200">
                    {siteConfig.name}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-zinc-800/80 px-5 py-3.5 text-xs text-zinc-400">
                <span>{siteConfig.degree}</span>
                <span className="font-mono text-amber-300">{siteConfig.location}</span>
              </div>
            </div>
          </div>

          <div className="divide-y divide-zinc-800/80 border-t border-b border-zinc-800/80 lg:col-span-7">
            {visibleTimeline.map((entry) => (
              <article key={entry.id} className="py-7 first:pt-2 lg:first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-cyan-300 tabular-nums">{entry.index}.</span>
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <span className="font-medium text-zinc-300">{entry.organization}</span>
                  </div>
                  <span className="font-mono tabular-nums text-zinc-400">{entry.period}</span>
                </div>

                <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-zinc-100">
                  {entry.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{entry.summary}</p>

                {entry.highlights.length > 0 && (
                  <ul className="mt-4 space-y-1.5 text-sm text-zinc-300">
                    {entry.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-400"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
