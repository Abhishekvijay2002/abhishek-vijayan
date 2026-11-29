import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Bot, Cpu, Database, Download, Layers, Terminal } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { DEVELOPER_PROFILE, ORBIT_BADGES } from '../data/portfolio';
import { downloadDeveloperResume } from '../utils/resumeDownload';

const BADGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  react: Layers,
  nodejs: Terminal,
  mongodb: Database,
  python: Cpu,
  'ai-agents': Bot,
};

export function HeroSection() {
  const { siteConfig, projects, skills, timeline } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const [badgeOffset, setBadgeOffset] = useState({ px: 0, py: 0 });
  const [activePortrait, setActivePortrait] = useState<'primary' | 'secondary'>('primary');
  const [imgError, setImgError] = useState(false);
  const [videoAvailable, setVideoAvailable] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const portraitSrc =
    activePortrait === 'primary' ? siteConfig.primaryPortrait : siteConfig.secondaryPortrait;

  useEffect(() => {
    setImgError(false);
  }, [portraitSrc]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    setBadgeOffset({
      px: nx * 12,
      py: ny * 10,
    });
  };

  const handlePointerLeave = () => {
    setBadgeOffset({ px: 0, py: 0 });
  };

  const handleResumeDownload = () => {
    downloadDeveloperResume(siteConfig, projects, skills, timeline);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border-b border-zinc-800/80 bg-[#09090b]"
    >
      {/* Upper Hero Stage with Full-Bleed Grounded Portrait Background */}
      <div className="relative min-h-[580px] overflow-hidden lg:min-h-[85vh]">
        {/* Layer 0: Full-Bleed Portrait Background Grounded at bottom: 0 with Full Headroom */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <video
            src={DEVELOPER_PROFILE.heroVideoSrc}
            autoPlay
            loop
            muted
            playsInline
            onLoadedData={() => setVideoAvailable(true)}
            onError={() => setVideoAvailable(false)}
            className={`absolute inset-0 h-full w-full object-cover object-[75%_top] transition-opacity duration-300 ${
              videoAvailable ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {!imgError ? (
            <img
              src={portraitSrc}
              alt={`${siteConfig.name} — ${siteConfig.role} studio background portrait`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="absolute inset-0 h-full w-full object-cover object-[75%_top] opacity-90 sm:opacity-95"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-zinc-900 via-[#09090b] to-zinc-950" />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/85 to-[#09090b]/15 sm:via-[#09090b]/75 sm:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-transparent" />
        </div>

        {/* Layer 1: Foreground Content & Floating Orbit Badges */}
        <div className="relative z-10 mx-auto flex min-h-[580px] max-w-[1200px] flex-col justify-end px-5 pt-12 sm:px-8 lg:min-h-[85vh] lg:pt-16">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Bold Clean Typography & Primary CTAs */}
            <div className="flex flex-col justify-center pb-10 sm:pb-14 lg:col-span-6 lg:pb-20">
              <p className="text-sm font-medium tracking-wide text-zinc-400">
                {siteConfig.degree}
                <span aria-hidden="true" className="mx-2 text-zinc-600">
                  ·
                </span>
                {siteConfig.location}
              </p>

              <h1
                className="mt-4 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.65rem] lg:leading-[1.06]"
                style={{ textWrap: 'balance' }}
              >
                {siteConfig.name}
              </h1>

              <p className="mt-3 font-display text-xl font-medium tracking-tight text-cyan-300 sm:text-2xl">
                {siteConfig.role}
              </p>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300/95">
                {siteConfig.bio}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-zinc-950 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]"
                >
                  <span>View Projects</span>
                  <ArrowDownRight className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={handleResumeDownload}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/90 px-5 py-3 text-sm font-medium text-zinc-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-amber-400/60 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]"
                >
                  <Download className="h-4 w-4 text-amber-400" />
                  <span>{downloaded ? 'Resume Downloaded' : 'Download Resume'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Floating Orbiting Tech Cards & Background Switcher */}
            <div className="relative flex flex-col justify-end lg:col-span-6">
              <div className="relative hidden h-[460px] w-full sm:block lg:h-[540px]">
                {ORBIT_BADGES.map((badge, index) => {
                  const Icon = BADGE_ICONS[badge.id] ?? Cpu;
                  const isCyan = badge.accent === 'cyan';
                  const parallaxScale = badge.depth / 22;

                  return (
                    <div
                      key={badge.id}
                      className={`animate-badge-float pointer-events-none absolute z-20 flex items-center gap-2.5 rounded-xl border px-3 py-2 shadow-lg transition-transform duration-200 ease-out ${badge.positionClass} ${
                        isCyan
                          ? 'border-cyan-500/35 bg-[rgba(12,14,18,0.88)]'
                          : 'border-amber-500/35 bg-[rgba(16,14,12,0.88)]'
                      }`}
                      style={{
                        animationDelay: `${index * 0.7}s`,
                        transform: `translate3d(${badgeOffset.px * parallaxScale}px, ${badgeOffset.py * parallaxScale}px, 0)`,
                      }}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                          isCyan
                            ? 'border-cyan-400/30 bg-cyan-500/12 text-cyan-300'
                            : 'border-amber-400/30 bg-amber-500/12 text-amber-300'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="leading-tight">
                        <div className="text-xs font-semibold text-zinc-100 whitespace-nowrap">
                          {badge.label}
                        </div>
                        <div className="text-[11px] text-zinc-400 whitespace-nowrap">
                          {badge.role}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="absolute right-0 bottom-5 z-20 flex items-center gap-1 rounded-lg border border-zinc-700/80 bg-[#09090b]/90 p-1">
                  <button
                    type="button"
                    onClick={() => setActivePortrait('primary')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activePortrait === 'primary'
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Studio I
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePortrait('secondary')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activePortrait === 'secondary'
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Studio II
                  </button>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400 sm:hidden">
                {ORBIT_BADGES.map((badge, idx) => (
                  <span key={badge.id} className="inline-flex items-center gap-2">
                    <span className="font-medium text-zinc-200">{badge.label}</span>
                    {idx < ORBIT_BADGES.length - 1 && (
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Summary Strip Directly Below Grounded Hero Edge */}
      <div className="relative z-10 border-t border-zinc-800/80 bg-[#09090b]/95">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-6 px-5 py-8 sm:grid-cols-4 sm:px-8">
          {siteConfig.highlights.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="text-xs font-medium text-zinc-400">{item.label}</div>
              <div className="font-display text-base font-semibold tracking-tight text-zinc-100 tabular-nums sm:text-lg">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
