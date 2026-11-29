import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Code2, ExternalLink, Play, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PortfolioSectionData, ProjectCategory, ProjectItem } from '../data/portfolio';

const FILTER_OPTIONS: ProjectCategory[] = ['All', 'Full-Stack', 'AI Agents', 'Developer Tools'];

interface TiltCardProps {
  project: ProjectItem;
  isWide: boolean;
  onOpenDemo: (project: ProjectItem) => void;
}

function ProjectVisualDiagram({ project }: { project: ProjectItem }) {
  if (project.previewType === 'ecommerce') {
    return (
      <div className="relative h-full min-h-[190px] w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#0c0c0f] p-4">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5 text-xs text-zinc-400">
          <span className="font-mono text-cyan-300">checkout.pipeline</span>
          <span className="tabular-nums text-zinc-500">ACID · Redis Cache</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {[
            { step: '01', title: 'Cart Lock', detail: 'TTL 15m' },
            { step: '02', title: 'Stripe Intent', detail: 'Idempotent' },
            { step: '03', title: 'Ledger Commit', detail: 'Replica Sync' },
          ].map((node) => (
            <div
              key={node.step}
              className="rounded-lg border border-zinc-800/90 bg-zinc-900/70 p-2.5"
            >
              <div className="font-mono text-[11px] text-cyan-400 tabular-nums">{node.step}</div>
              <div className="mt-1 text-xs font-medium text-zinc-200">{node.title}</div>
              <div className="mt-0.5 text-[11px] text-zinc-500">{node.detail}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-lg border border-zinc-800/70 bg-zinc-900/40 px-3 py-2 text-xs">
          <span className="text-zinc-400">Inventory Reservation</span>
          <span className="font-mono text-emerald-400 tabular-nums">atomic_write: ok</span>
        </div>
      </div>
    );
  }

  if (project.previewType === 'agent') {
    return (
      <div className="relative h-full min-h-[160px] w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#0c0c0f] p-4">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2 text-xs text-zinc-400">
          <span className="font-mono text-amber-300">agent.dag</span>
          <span className="tabular-nums text-zinc-500">3 Nodes · HITL</span>
        </div>
        <div className="mt-3.5 space-y-2">
          {[
            { name: 'Planner Node', status: 'Structured Plan', color: 'text-amber-300' },
            { name: 'Tool Executor', status: 'JSON Validated', color: 'text-cyan-300' },
            { name: 'Approval Gate', status: 'Verified', color: 'text-zinc-300' },
          ].map((row) => (
            <div
              key={row.name}
              className="flex items-center justify-between rounded-md border border-zinc-800/70 bg-zinc-900/50 px-3 py-1.5 text-xs"
            >
              <span className="font-medium text-zinc-200">{row.name}</span>
              <span className={`font-mono text-[11px] ${row.color}`}>{row.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[160px] w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#0c0c0f] p-4">
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2 text-xs text-zinc-400">
        <span className="font-mono text-cyan-300">schema.diff</span>
        <span className="tabular-nums text-zinc-500">WebWorker AST</span>
      </div>
      <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed text-zinc-300">
        <code>{`interface UserEvent {\n  id: string;\n  timestamp: number;\n  payload: Record<string, unknown>;\n}`}</code>
      </pre>
    </div>
  );
}

function TiltProjectCard({ project, isWide, onOpenDemo }: TiltCardProps) {
  const [tiltStyle, setTiltStyle] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTiltStyle({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const glowColor =
    project.accent === 'cyan' ? 'rgba(34, 211, 238, 0.12)' : 'rgba(245, 158, 11, 0.12)';

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tiltStyle.rx}deg) rotateY(${tiltStyle.ry}deg)`,
        transition: tiltStyle.active
          ? 'transform 100ms ease-out, border-color 180ms ease'
          : 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), border-color 180ms ease',
      }}
      className={`group relative flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-950/90 p-6 sm:p-7 hover:border-zinc-700 ${
        isWide ? 'lg:col-span-12' : 'lg:col-span-6'
      }`}
    >
      {/* Cursor-Reactive Specular Rim Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
        style={{
          opacity: tiltStyle.active ? 1 : 0,
          background: `radial-gradient(480px circle at ${tiltStyle.gx}% ${tiltStyle.gy}%, ${glowColor}, transparent 65%)`,
        }}
      />

      <div
        className={`relative z-10 grid gap-6 ${
          isWide ? 'lg:grid-cols-12 lg:items-center lg:gap-8' : 'grid-cols-1'
        }`}
      >
        <div className={isWide ? 'lg:col-span-7' : ''}>
          {/* Unboxed Editorial Metadata Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-400">
            <span className="font-mono text-zinc-300 tabular-nums">{project.index}.</span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span>{project.category}</span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <h3 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-zinc-100">
            {project.title}
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-zinc-300/90">{project.summary}</p>

          <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
            {project.architectureNote}
          </p>

          {/* Clean Unboxed Stack Line */}
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-zinc-400">
            {project.stack.map((tech, idx) => (
              <span key={tech} className="inline-flex items-center gap-2.5">
                <span className={project.accent === 'cyan' ? 'text-cyan-300/90' : 'text-amber-300/90'}>
                  {tech}
                </span>
                {idx < project.stack.length - 1 && (
                  <span aria-hidden="true" className="text-zinc-700">
                    /
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        <div className={isWide ? 'lg:col-span-5' : ''}>
          <ProjectVisualDiagram project={project} />
        </div>
      </div>

      {/* Footer Actions & Compact Metrics */}
      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800/80 pt-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
          {project.metrics.map((metric) => (
            <div key={metric.label} className="flex items-center gap-1.5">
              <span className="text-zinc-500">{metric.label}:</span>
              <span className="font-medium text-zinc-200 tabular-nums">{metric.value}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenDemo(project)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 whitespace-nowrap shrink-0 transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Live Demo</span>
          </button>

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/90 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
          </a>
        </div>
      </div>
    </article>
  );
}

function ProjectDemoModal({
  project,
  onClose,
}: {
  project: ProjectItem;
  onClose: () => void;
}) {
  const [agentStep, setAgentStep] = useState(0);
  const [jsonInput, setJsonInput] = useState(
    '{\n  "id": "usr_9482",\n  "plan": "pro",\n  "credits": 420,\n  "active": true\n}',
  );
  const [cartQty, setCartQty] = useState(1);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  // Interactive TypeScript inference for SchemaPulse demo
  const inferredTs = (() => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return 'type RootPayload = unknown;';
      }
      const lines = Object.entries(parsed).map(([k, v]) => {
        const typeStr = Array.isArray(v) ? 'unknown[]' : typeof v;
        return `  ${k}: ${typeStr};`;
      });
      return `interface GeneratedPayload {\n${lines.join('\n')}\n}`;
    } catch {
      return '// Invalid JSON syntax — edit left pane to synthesize interface';
    }
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#0b0b0e] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <div className="text-xs font-medium text-cyan-300">
              Interactive Architecture Preview · {project.category}
            </div>
            <h3 id="demo-modal-title" className="mt-1 font-display text-xl font-semibold text-zinc-100">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Project-specific interactive sandbox */}
        <div className="mt-5">
          {project.previewType === 'ecommerce' && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Test the atomic cart reservation state machine: adjusting quantity locks stock TTL
                before Stripe payment intent creation.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <div>
                  <div className="text-sm font-semibold text-zinc-100">
                    Obsidian Mechanical Keycap Set
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                    Unit Price: $89.00 · Available Stock: {14 - cartQty}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCartQty((q) => Math.max(1, q - 1))}
                    className="h-8 w-8 rounded-md border border-zinc-700 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono text-sm text-zinc-100 tabular-nums">
                    {cartQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCartQty((q) => Math.min(5, q + 1))}
                    className="h-8 w-8 rounded-md border border-zinc-700 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-500/5 px-4 py-3 text-xs">
                <span className="font-mono text-cyan-300">
                  RESERVE_KEY: cart_8f2a · TOTAL: ${(cartQty * 89).toFixed(2)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Idempotent Ready</span>
                </span>
              </div>
            </div>
          )}

          {project.previewType === 'agent' && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Step through the multi-agent DAG pipeline with deterministic schema verification at
                each checkpoint.
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { title: '1. Planner', detail: 'Decomposes task into typed sub-calls' },
                  { title: '2. Tool Runner', detail: 'Executes Python & API connectors' },
                  { title: '3. Verifier', detail: 'Validates output against rubric' },
                ].map((step, i) => (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => setAgentStep(i)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      agentStep === i
                        ? 'border-amber-400/60 bg-amber-500/10'
                        : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-xs font-semibold text-zinc-100">{step.title}</div>
                    <div className="mt-1 text-[11px] text-zinc-400">{step.detail}</div>
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-xs text-zinc-300">
                {agentStep === 0 &&
                  '{"node":"planner","tasks":["fetch_docs","extract_entities"],"confidence":0.96}'}
                {agentStep === 1 &&
                  '{"node":"tool_runner","tool":"vector_lookup","rows_matched":8,"latency_ms":42}'}
                {agentStep === 2 &&
                  '{"node":"verifier","schema_valid":true,"human_gate":"approved"}'}
              </div>
            </div>
          )}

          {project.previewType === 'schematool' && (
            <div className="space-y-3">
              <p className="text-sm text-zinc-300">
                Edit the JSON payload below to synthesize a live TypeScript interface in real time:
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  rows={6}
                  aria-label="JSON payload input"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200 focus:border-cyan-400 focus:outline-none"
                />
                <pre className="overflow-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-cyan-300">
                  <code>{inferredTs}</code>
                </pre>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
          <span className="text-xs text-zinc-500">Press ESC to close preview</span>
          <div className="flex items-center gap-4">
            {/^https?:\/\//i.test(project.liveUrl) && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
              >
                <span>Open Live Site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
            >
              <span>Inspect Repository</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectsSection({ section }: { section?: PortfolioSectionData }) {
  const { projects } = usePortfolio();
  const [filter, setFilter] = useState<ProjectCategory>('All');
  const [activeDemo, setActiveDemo] = useState<ProjectItem | null>(null);

  const visibleProjects = (
    filter === 'All' ? projects : projects.filter((p) => p.category === filter)
  ).filter((p) => p.visible !== false);

  return (
    <section
      id={section?.slug || 'projects'}
      className="border-b border-zinc-800/80 bg-[#09090b] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-cyan-300">
              {section?.kicker || 'Selected Engineering Work'}
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {section?.title || 'Systems built for scale & intelligence.'}
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Tilt Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {visibleProjects.map((project, idx) => (
            <TiltProjectCard
              key={project.id}
              project={project}
              isWide={filter === 'All' ? idx === 0 : visibleProjects.length === 1}
              onOpenDemo={setActiveDemo}
            />
          ))}
        </div>
      </div>

      {activeDemo && (
        <ProjectDemoModal project={activeDemo} onClose={() => setActiveDemo(null)} />
      )}
    </section>
  );
}
