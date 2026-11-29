import { ArrowUpRight } from 'lucide-react';
import { PortfolioSectionData } from '../data/portfolio';

export function CustomSectionRenderer({ section }: { section: PortfolioSectionData }) {
  return (
    <section
      id={section.slug}
      className="border-b border-zinc-800/80 bg-[#09090b] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="max-w-2xl">
          {section.kicker && (
            <p className="text-sm font-medium text-cyan-300">{section.kicker}</p>
          )}
          <h2
            className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {section.title}
          </h2>
          {section.subtitle && (
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              {section.subtitle}
            </p>
          )}
        </div>

        {section.items.length > 0 && section.layout === 'cards' && (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {section.items.map((item, idx) => (
              <article
                key={`${section.id}-card-${idx}`}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-950 p-6 transition-colors hover:border-zinc-700"
              >
                <div>
                  {item.meta && (
                    <div className="text-xs font-medium text-amber-300/90">
                      {item.meta}
                    </div>
                  )}
                  <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-zinc-100">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                      {item.description}
                    </p>
                  )}
                </div>

                {item.linkUrl && (
                  <div className="mt-5 border-t border-zinc-800/70 pt-3">
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                    >
                      <span>{item.linkLabel || 'View Details'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {section.items.length > 0 && section.layout === 'list' && (
          <div className="mt-10 divide-y divide-zinc-800/80 border-t border-b border-zinc-800/80">
            {section.items.map((item, idx) => (
              <article
                key={`${section.id}-list-${idx}`}
                className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="font-mono text-cyan-300 tabular-nums">
                      0{idx + 1}.
                    </span>
                    {item.meta && (
                      <>
                        <span aria-hidden="true" className="text-zinc-600">
                          ·
                        </span>
                        <span>{item.meta}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-zinc-100">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {item.description}
                    </p>
                  )}
                </div>

                {item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap shrink-0 transition-colors hover:border-cyan-400/50 hover:text-white"
                  >
                    <span>{item.linkLabel || 'Open'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}

        {section.items.length > 0 && section.layout === 'text' && (
          <div className="mt-8 space-y-6 max-w-3xl">
            {section.items.map((item, idx) => (
              <div key={`${section.id}-text-${idx}`} className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-zinc-100">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-sm leading-relaxed text-zinc-300">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
