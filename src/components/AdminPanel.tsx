import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Database,
  Eye,
  EyeOff,
  Inbox,
  Layers,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  CustomSectionItem,
  PortfolioSectionData,
  ProjectCategory,
  ProjectItem,
  SiteConfigData,
  SkillCategory,
  SkillItem,
  TimelineEntry,
} from '../data/portfolio';

type AdminTab = 'sections' | 'profile' | 'projects' | 'skills' | 'timeline' | 'inbox';

export function AdminPanel() {
  const {
    user,
    authReady,
    isAdmin,
    authNotice,
    clearAuthNotice,
    isCloudSeeded,
    siteConfig,
    sections,
    projects,
    skills,
    timeline,
    messages,
    adminOpen,
    setAdminOpen,
    signInAdmin,
    signOutAdmin,
    seedDefaultsToFirestore,
    updateSiteConfig,
    saveSection,
    deleteSection,
    moveSectionOrder,
    saveProject,
    deleteProject,
    saveSkill,
    deleteSkill,
    saveTimelineEntry,
    deleteTimelineEntry,
    updateMessageStatus,
    deleteMessage,
  } = usePortfolio();

  const [tab, setTab] = useState<AdminTab>('sections');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Profile form state
  const [profileDraft, setProfileDraft] = useState<SiteConfigData>(siteConfig);
  useEffect(() => {
    setProfileDraft(siteConfig);
  }, [siteConfig]);

  // Section editor state
  const [editingSection, setEditingSection] = useState<PortfolioSectionData | null>(null);

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [projectStackInput, setProjectStackInput] = useState('');
  const [projectMetricsInput, setProjectMetricsInput] = useState('');

  // Skill editor state
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);

  // Timeline editor state
  const [editingTimeline, setEditingTimeline] = useState<TimelineEntry | null>(null);
  const [timelineHighlightsInput, setTimelineHighlightsInput] = useState('');

  useEffect(() => {
    if (!adminOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAdminOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [adminOpen, setAdminOpen]);

  const toastPopup = authNotice ? (
    <div
      role="alert"
      className="fixed top-20 right-5 z-50 flex items-center gap-3 rounded-xl border border-amber-500/40 bg-zinc-950/95 px-4 py-3 text-sm font-medium text-amber-200 shadow-2xl"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
      <span>{authNotice}</span>
      <button
        type="button"
        onClick={clearAuthNotice}
        aria-label="Dismiss notification"
        className="ml-1 text-zinc-400 hover:text-zinc-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  ) : null;

  if (!adminOpen) return toastPopup;

  const flash = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3200);
  };

  const formatErrorMessage = (err: unknown): string => {
    if (!(err instanceof Error)) return 'Operation failed.';
    try {
      const parsed = JSON.parse(err.message);
      if (parsed && typeof parsed.error === 'string') return parsed.error;
    } catch {
      // ignore non-JSON error messages
    }
    return err.message;
  };

  const runAction = async (fn: () => Promise<void>, successText: string) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await fn();
      flash(successText);
    } catch (err) {
      setErrorMsg(formatErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const openNewCustomSection = () => {
    const nextOrder =
      sections.length > 0 ? Math.max(...sections.map((s) => s.order)) + 1 : 5;
    setEditingSection({
      id: `sec-custom-${Date.now()}`,
      slug: `custom-${Date.now().toString().slice(-4)}`,
      kind: 'custom',
      builtinKey: 'none',
      kicker: 'Featured',
      title: 'New Custom Section',
      subtitle: 'Add a short description for this section.',
      layout: 'cards',
      visible: true,
      order: nextOrder,
      items: [
        {
          title: 'First Highlight Item',
          meta: '2026',
          description: 'Describe your certification, publication, award, or testimonial.',
          linkLabel: '',
          linkUrl: '',
        },
      ],
    });
  };

  const openProjectEditor = (proj?: ProjectItem) => {
    if (proj) {
      setEditingProject({ ...proj });
      setProjectStackInput(proj.stack.join(', '));
      setProjectMetricsInput(
        proj.metrics.map((m) => `${m.label}: ${m.value}`).join('\n'),
      );
    } else {
      const nextNum = String(projects.length + 1).padStart(2, '0');
      setEditingProject({
        id: `proj-${Date.now()}`,
        index: nextNum,
        title: '',
        category: 'Full-Stack',
        year: String(new Date().getFullYear()),
        summary: '',
        architectureNote: '',
        stack: ['React', 'TypeScript'],
        metrics: [{ label: 'Status', value: 'Production' }],
        liveUrl: '#demo-new',
        githubUrl: siteConfig.github,
        featured: false,
        visible: true,
        order: projects.length,
        accent: 'cyan',
        previewType: 'ecommerce',
      });
      setProjectStackInput('React, TypeScript');
      setProjectMetricsInput('Status: Production');
    }
  };

  const openSkillEditor = (skill?: SkillItem) => {
    if (skill) {
      setEditingSkill({ ...skill });
    } else {
      setEditingSkill({
        id: `skill-${Date.now()}`,
        name: '',
        category: 'Frontend',
        focus: '',
        proficiency: 'Production',
        visible: true,
        order: skills.length,
      });
    }
  };

  const openTimelineEditor = (entry?: TimelineEntry) => {
    if (entry) {
      setEditingTimeline({ ...entry });
      setTimelineHighlightsInput(entry.highlights.join('\n'));
    } else {
      const nextNum = String(timeline.length + 1).padStart(2, '0');
      setEditingTimeline({
        id: `tl-${Date.now()}`,
        index: nextNum,
        period: '2026 — Present',
        title: '',
        organization: '',
        location: siteConfig.location,
        summary: '',
        highlights: [],
        visible: true,
        order: timeline.length,
      });
      setTimelineHighlightsInput('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Admin Studio"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090b] shadow-2xl">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-100">
                Portfolio Admin Studio
              </h2>
              <p className="text-xs text-zinc-400">
                {user
                  ? `Signed in as ${user.email}`
                  : 'Sign in with Google to manage sections and content'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isAdmin && !isCloudSeeded && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  runAction(
                    () => seedDefaultsToFirestore(false),
                    'Default sections and content synced to Firestore.',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
              >
                <Database className="h-3.5 w-3.5" />
                <span>Initialize Cloud Data</span>
              </button>
            )}

            {user && (
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                clearAuthNotice();
                if (window.location.hash === '#admin') {
                  window.history.replaceState(null, '', window.location.pathname);
                }
                setAdminOpen(false);
              }}
              aria-label="Close Admin Studio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sign-In Error Banner (when modal remains open) */}
        {!isAdmin && errorMsg && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-500/10 px-5 py-2.5 text-xs font-medium text-amber-200 sm:px-6"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="Dismiss notification"
              className="shrink-0 text-amber-300 hover:text-amber-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Auth Gate */}
        {!authReady ? (
          <div className="p-10 text-center text-sm text-zinc-400">Checking authentication...</div>
        ) : !user || !isAdmin ? (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <LogIn className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-zinc-100">
              Admin Sign-In Required
            </h3>
            <p className="mt-2 max-w-md text-sm text-zinc-400">
              Sign in with the portfolio owner&apos;s Google account to add, edit, reorder, or remove
              sections, projects, skills, and timeline entries in real time.
            </p>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                void signInAdmin().catch((err) => setErrorMsg(formatErrorMessage(err)));
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-cyan-300"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-950/60 px-5 py-2.5 sm:px-6">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'sections', label: 'Sections' },
                    { id: 'profile', label: 'Hero & Profile' },
                    { id: 'projects', label: 'Projects' },
                    { id: 'skills', label: 'Skills' },
                    { id: 'timeline', label: 'Timeline' },
                    { id: 'inbox', label: `Inbox (${messages.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      tab === t.id
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {isCloudSeeded && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () => seedDefaultsToFirestore(true),
                      'All default content reset and synced to Firestore.',
                    )
                  }
                  className="text-xs font-medium text-zinc-400 hover:text-amber-300"
                >
                  Reset / Sync Defaults
                </button>
              )}
            </div>

            {/* Status / Error Banner */}
            {(statusMsg || errorMsg) && (
              <div
                className={`border-b px-6 py-2.5 text-xs font-medium ${
                  errorMsg
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                }`}
              >
                {errorMsg || statusMsg}
              </div>
            )}

            {/* Main Workspace Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* TAB 1: SECTIONS */}
              {tab === 'sections' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-zinc-100">
                        Manage &amp; Reorder Page Sections
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Show, hide, reorder built-in sections, or add brand-new custom sections.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openNewCustomSection}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-cyan-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Custom Section</span>
                    </button>
                  </div>

                  {editingSection ? (
                    <SectionEditorForm
                      section={editingSection}
                      busy={busy}
                      onCancel={() => setEditingSection(null)}
                      onSave={(sec) =>
                        runAction(async () => {
                          await saveSection(sec);
                          setEditingSection(null);
                        }, `Saved section "${sec.title}".`)
                      }
                    />
                  ) : (
                    <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950">
                      {sections.map((sec, idx) => (
                        <div
                          key={sec.id}
                          className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono text-cyan-300 tabular-nums">
                                #{idx + 1}
                              </span>
                              <span className="text-zinc-500">·</span>
                              <span className="text-zinc-400">
                                {sec.kind === 'builtin' ? `Built-in (${sec.builtinKey})` : `Custom (${sec.layout})`}
                              </span>
                              {!sec.visible && (
                                <>
                                  <span className="text-zinc-500">·</span>
                                  <span className="text-amber-300">Hidden</span>
                                </>
                              )}
                            </div>
                            <div className="mt-1 font-display text-sm font-semibold text-zinc-100">
                              {sec.title}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy || idx === 0}
                              onClick={() =>
                                runAction(
                                  () => moveSectionOrder(sec.id, 'up'),
                                  'Moved section up.',
                                )
                              }
                              aria-label="Move section up"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:border-zinc-700 disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy || idx === sections.length - 1}
                              onClick={() =>
                                runAction(
                                  () => moveSectionOrder(sec.id, 'down'),
                                  'Moved section down.',
                                )
                              }
                              aria-label="Move section down"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:border-zinc-700 disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  () => saveSection({ ...sec, visible: !sec.visible }),
                                  sec.visible ? 'Section hidden.' : 'Section visible.',
                                )
                              }
                              aria-label={sec.visible ? 'Hide section' : 'Show section'}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:border-zinc-700"
                            >
                              {sec.visible ? (
                                <Eye className="h-3.5 w-3.5 text-cyan-300" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSection({ ...sec })}
                              aria-label="Edit section"
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-800 px-2.5 text-xs font-medium text-zinc-200 hover:border-zinc-700"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            {sec.kind === 'custom' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  runAction(
                                    () => deleteSection(sec.id),
                                    `Deleted "${sec.title}".`,
                                  )
                                }
                                aria-label="Delete custom section"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:border-amber-500/40 hover:text-amber-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: HERO & PROFILE */}
              {tab === 'profile' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runAction(
                      () => updateSiteConfig(profileDraft),
                      'Hero & profile settings updated.',
                    );
                  }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FieldInput
                      label="Display Name"
                      value={profileDraft.name}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, name: v }))}
                    />
                    <FieldInput
                      label="Headline Role"
                      value={profileDraft.role}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, role: v }))}
                    />
                    <FieldInput
                      label="Degree / Academic Track"
                      value={profileDraft.degree}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, degree: v }))}
                    />
                    <FieldInput
                      label="Location"
                      value={profileDraft.location}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, location: v }))}
                    />
                    <FieldInput
                      label="Public Email"
                      value={profileDraft.email}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, email: v }))}
                    />
                    <FieldInput
                      label="GitHub URL"
                      value={profileDraft.github}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, github: v }))}
                    />
                    <FieldInput
                      label="LinkedIn URL"
                      value={profileDraft.linkedin}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, linkedin: v }))}
                    />
                    <FieldInput
                      label="Primary Portrait Path / URL"
                      value={profileDraft.primaryPortrait}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, primaryPortrait: v }))}
                    />
                    <FieldInput
                      label="Secondary Portrait Path / URL"
                      value={profileDraft.secondaryPortrait}
                      onChange={(v) => setProfileDraft((p) => ({ ...p, secondaryPortrait: v }))}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300">Short Bio</label>
                    <textarea
                      rows={3}
                      value={profileDraft.bio}
                      onChange={(e) => setProfileDraft((p) => ({ ...p, bio: e.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-300">
                        Hero Summary Strip Items (max 6)
                      </span>
                      {profileDraft.highlights.length < 6 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProfileDraft((p) => ({
                              ...p,
                              highlights: [...p.highlights, { label: 'Metric', value: 'Value' }],
                            }))
                          }
                          className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                        >
                          + Add Highlight
                        </button>
                      )}
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {profileDraft.highlights.map((h, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5"
                        >
                          <input
                            type="text"
                            value={h.label}
                            placeholder="Label"
                            onChange={(e) => {
                              const next = [...profileDraft.highlights];
                              next[i] = { ...next[i], label: e.target.value };
                              setProfileDraft((p) => ({ ...p, highlights: next }));
                            }}
                            className="w-1/2 rounded border border-zinc-800 bg-[#09090b] px-2.5 py-1.5 text-xs text-zinc-200"
                          />
                          <input
                            type="text"
                            value={h.value}
                            placeholder="Value"
                            onChange={(e) => {
                              const next = [...profileDraft.highlights];
                              next[i] = { ...next[i], value: e.target.value };
                              setProfileDraft((p) => ({ ...p, highlights: next }));
                            }}
                            className="w-1/2 rounded border border-zinc-800 bg-[#09090b] px-2.5 py-1.5 text-xs text-zinc-100"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProfileDraft((p) => ({
                                ...p,
                                highlights: p.highlights.filter((_, idx) => idx !== i),
                              }))
                            }
                            aria-label="Remove highlight"
                            className="text-zinc-500 hover:text-amber-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-zinc-800 pt-4">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-cyan-300 disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" />
                      <span>Save Profile Changes</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: PROJECTS */}
              {tab === 'projects' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-zinc-100">
                      Projects ({projects.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => openProjectEditor()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-cyan-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {editingProject ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const parsedStack = projectStackInput
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                        const parsedMetrics = projectMetricsInput
                          .split('\n')
                          .map((line) => {
                            const [label, ...rest] = line.split(':');
                            if (!label || rest.length === 0) return null;
                            return { label: label.trim(), value: rest.join(':').trim() };
                          })
                          .filter((x): x is { label: string; value: string } => x !== null);

                        const toSave: ProjectItem = {
                          ...editingProject,
                          stack: parsedStack,
                          metrics: parsedMetrics,
                        };
                        void runAction(async () => {
                          await saveProject(toSave);
                          setEditingProject(null);
                        }, `Saved project "${toSave.title}".`);
                      }}
                      className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <FieldInput
                          label="Index (e.g. 01)"
                          value={editingProject.index}
                          onChange={(v) => setEditingProject({ ...editingProject, index: v })}
                        />
                        <FieldInput
                          label="Project Title"
                          value={editingProject.title}
                          onChange={(v) => setEditingProject({ ...editingProject, title: v })}
                        />
                        <FieldInput
                          label="Year"
                          value={editingProject.year}
                          onChange={(v) => setEditingProject({ ...editingProject, year: v })}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-300">Category</label>
                          <select
                            value={editingProject.category}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                category: e.target.value as Exclude<ProjectCategory, 'All'>,
                              })
                            }
                            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                          >
                            <option value="Full-Stack">Full-Stack</option>
                            <option value="AI Agents">AI Agents</option>
                            <option value="Developer Tools">Developer Tools</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300">Accent</label>
                          <select
                            value={editingProject.accent}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                accent: e.target.value as 'cyan' | 'amber',
                              })
                            }
                            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                          >
                            <option value="cyan">Cyan</option>
                            <option value="amber">Amber</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300">
                            Sandbox Preview Style
                          </label>
                          <select
                            value={editingProject.previewType}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                previewType: e.target.value as ProjectItem['previewType'],
                              })
                            }
                            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                          >
                            <option value="ecommerce">Pipeline / E-Commerce</option>
                            <option value="agent">Agent DAG Flow</option>
                            <option value="schematool">JSON / Schema Workbench</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">Summary</label>
                        <textarea
                          rows={2}
                          value={editingProject.summary}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, summary: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Architecture Note
                        </label>
                        <textarea
                          rows={2}
                          value={editingProject.architectureNote}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              architectureNote: e.target.value,
                            })
                          }
                          className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FieldInput
                          label="Tech Stack (comma separated)"
                          value={projectStackInput}
                          onChange={setProjectStackInput}
                        />
                        <FieldInput
                          label="GitHub URL"
                          value={editingProject.githubUrl}
                          onChange={(v) => setEditingProject({ ...editingProject, githubUrl: v })}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Metrics (one per line as Label: Value)
                        </label>
                        <textarea
                          rows={3}
                          value={projectMetricsInput}
                          onChange={(e) => setProjectMetricsInput(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-cyan-300"
                        >
                          Save Project
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950">
                      {projects.map((proj) => (
                        <div
                          key={proj.id}
                          className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
                        >
                          <div>
                            <div className="text-xs text-zinc-400">
                              <span className="font-mono text-cyan-300">{proj.index}.</span> ·{' '}
                              {proj.category} · {proj.year}
                              {proj.visible === false && (
                                <span className="ml-2 text-amber-300">· Hidden</span>
                              )}
                            </div>
                            <div className="mt-1 font-display text-sm font-semibold text-zinc-100">
                              {proj.title}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  () =>
                                    saveProject({
                                      ...proj,
                                      visible: proj.visible === false,
                                    }),
                                  proj.visible === false ? 'Project visible.' : 'Project hidden.',
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:border-zinc-700"
                            >
                              {proj.visible === false ? (
                                <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
                              ) : (
                                <Eye className="h-3.5 w-3.5 text-cyan-300" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openProjectEditor(proj)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-800 px-2.5 text-xs font-medium text-zinc-200 hover:border-zinc-700"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  () => deleteProject(proj.id),
                                  `Deleted "${proj.title}".`,
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:border-amber-500/40 hover:text-amber-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SKILLS */}
              {tab === 'skills' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-zinc-100">
                      Skills ({skills.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => openSkillEditor()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-cyan-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Skill</span>
                    </button>
                  </div>

                  {editingSkill ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void runAction(async () => {
                          await saveSkill(editingSkill);
                          setEditingSkill(null);
                        }, `Saved skill "${editingSkill.name}".`);
                      }}
                      className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <FieldInput
                          label="Skill Name"
                          value={editingSkill.name}
                          onChange={(v) => setEditingSkill({ ...editingSkill, name: v })}
                        />
                        <div>
                          <label className="block text-xs font-medium text-zinc-300">Category</label>
                          <select
                            value={editingSkill.category}
                            onChange={(e) =>
                              setEditingSkill({
                                ...editingSkill,
                                category: e.target.value as SkillCategory,
                              })
                            }
                            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                          >
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Databases">Databases</option>
                            <option value="Generative AI">Generative AI</option>
                          </select>
                        </div>
                        <FieldInput
                          label="Proficiency / Tag"
                          value={editingSkill.proficiency}
                          onChange={(v) => setEditingSkill({ ...editingSkill, proficiency: v })}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Focus Description
                        </label>
                        <textarea
                          rows={2}
                          value={editingSkill.focus}
                          onChange={(e) =>
                            setEditingSkill({ ...editingSkill, focus: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                        />
                      </div>

                      <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
                        <button
                          type="button"
                          onClick={() => setEditingSkill(null)}
                          className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-zinc-950"
                        >
                          Save Skill
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950">
                      {skills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex flex-wrap items-center justify-between gap-4 px-4 py-3"
                        >
                          <div>
                            <div className="text-xs text-zinc-400">
                              {skill.category} · {skill.proficiency}
                              {skill.visible === false && (
                                <span className="ml-2 text-amber-300">· Hidden</span>
                              )}
                            </div>
                            <div className="mt-0.5 font-display text-sm font-semibold text-zinc-100">
                              {skill.name}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  () =>
                                    saveSkill({
                                      ...skill,
                                      visible: skill.visible === false,
                                    }),
                                  skill.visible === false ? 'Skill shown.' : 'Skill hidden.',
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300"
                            >
                              {skill.visible === false ? (
                                <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
                              ) : (
                                <Eye className="h-3.5 w-3.5 text-cyan-300" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openSkillEditor(skill)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-800 px-2.5 text-xs font-medium text-zinc-200"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  () => deleteSkill(skill.id),
                                  `Deleted "${skill.name}".`,
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:text-amber-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: TIMELINE */}
              {tab === 'timeline' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-zinc-100">
                      Timeline Entries ({timeline.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => openTimelineEditor()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-cyan-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Entry</span>
                    </button>
                  </div>

                  {editingTimeline ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const toSave: TimelineEntry = {
                          ...editingTimeline,
                          highlights: timelineHighlightsInput
                            .split('\n')
                            .map((h) => h.trim())
                            .filter(Boolean),
                        };
                        void runAction(async () => {
                          await saveTimelineEntry(toSave);
                          setEditingTimeline(null);
                        }, `Saved timeline entry "${toSave.title}".`);
                      }}
                      className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <FieldInput
                          label="Index (e.g. 01)"
                          value={editingTimeline.index}
                          onChange={(v) => setEditingTimeline({ ...editingTimeline, index: v })}
                        />
                        <FieldInput
                          label="Period"
                          value={editingTimeline.period}
                          onChange={(v) => setEditingTimeline({ ...editingTimeline, period: v })}
                        />
                        <FieldInput
                          label="Location"
                          value={editingTimeline.location}
                          onChange={(v) => setEditingTimeline({ ...editingTimeline, location: v })}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FieldInput
                          label="Role / Degree Title"
                          value={editingTimeline.title}
                          onChange={(v) => setEditingTimeline({ ...editingTimeline, title: v })}
                        />
                        <FieldInput
                          label="Organization / University"
                          value={editingTimeline.organization}
                          onChange={(v) =>
                            setEditingTimeline({ ...editingTimeline, organization: v })
                          }
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">Summary</label>
                        <textarea
                          rows={2}
                          value={editingTimeline.summary}
                          onChange={(e) =>
                            setEditingTimeline({ ...editingTimeline, summary: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Bullet Highlights (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={timelineHighlightsInput}
                          onChange={(e) => setTimelineHighlightsInput(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
                        />
                      </div>

                      <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
                        <button
                          type="button"
                          onClick={() => setEditingTimeline(null)}
                          className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-zinc-950"
                        >
                          Save Entry
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950">
                      {timeline.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
                        >
                          <div>
                            <div className="text-xs text-zinc-400">
                              <span className="font-mono text-cyan-300">{entry.index}.</span> ·{' '}
                              {entry.organization} · {entry.period}
                            </div>
                            <div className="mt-0.5 font-display text-sm font-semibold text-zinc-100">
                              {entry.title}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openTimelineEditor(entry)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-800 px-2.5 text-xs font-medium text-zinc-200"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  () => deleteTimelineEntry(entry.id),
                                  `Deleted "${entry.title}".`,
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:text-amber-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: INBOX */}
              {tab === 'inbox' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-zinc-100">
                      Contact Inquiries
                    </h3>
                    <span className="text-xs text-zinc-400">{messages.length} total</span>
                  </div>

                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-10 text-center">
                      <Inbox className="h-8 w-8 text-zinc-600" />
                      <p className="mt-3 text-sm text-zinc-400">
                        No contact messages received yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-zinc-100">{m.name}</span>
                              <span className="text-zinc-500">·</span>
                              <a
                                href={`mailto:${m.email}`}
                                className="text-cyan-300 hover:underline"
                              >
                                {m.email}
                              </a>
                              <span className="text-zinc-500">·</span>
                              <span className="text-zinc-400">{m.status}</span>
                            </div>
                            <span className="text-zinc-500">{m.createdAtLabel}</span>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                            {m.message}
                          </p>
                          <div className="mt-3 flex items-center gap-2">
                            {m.status === 'new' && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => updateMessageStatus(m.id, 'read'),
                                    'Marked as read.',
                                  )
                                }
                                className="rounded-md border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:border-cyan-400"
                              >
                                Mark Read
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                runAction(() => deleteMessage(m.id), 'Message deleted.')
                              }
                              className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-zinc-400 hover:text-amber-300"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-300">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100 focus:border-cyan-400 focus:outline-none"
      />
    </div>
  );
}

function SectionEditorForm({
  section,
  busy,
  onCancel,
  onSave,
}: {
  section: PortfolioSectionData;
  busy: boolean;
  onCancel: () => void;
  onSave: (sec: PortfolioSectionData) => void;
}) {
  const [draft, setDraft] = useState<PortfolioSectionData>(section);

  const updateItem = (idx: number, patch: Partial<CustomSectionItem>) => {
    const next = [...draft.items];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, items: next });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(draft);
      }}
      className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldInput
          label="Section Title"
          value={draft.title}
          onChange={(v) => setDraft({ ...draft, title: v })}
        />
        <FieldInput
          label="Kicker / Eyebrow"
          value={draft.kicker}
          onChange={(v) => setDraft({ ...draft, kicker: v })}
        />
        <FieldInput
          label="Anchor Slug (lowercase, hyphens)"
          value={draft.slug}
          onChange={(v) => setDraft({ ...draft, slug: v })}
        />
        {draft.kind === 'custom' && (
          <div>
            <label className="block text-xs font-medium text-zinc-300">Layout Style</label>
            <select
              value={draft.layout}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  layout: e.target.value as PortfolioSectionData['layout'],
                })
              }
              className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
            >
              <option value="cards">3-Column Cards</option>
              <option value="list">Editorial List</option>
              <option value="text">Prose Blocks</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-300">Subtitle / Intro Copy</label>
        <textarea
          rows={2}
          value={draft.subtitle}
          onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100"
        />
      </div>

      {draft.kind === 'custom' && (
        <div className="space-y-3 border-t border-zinc-800 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-200">
              Section Items ({draft.items.length}/12)
            </span>
            {draft.items.length < 12 && (
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    items: [
                      ...draft.items,
                      { title: '', meta: '', description: '', linkLabel: '', linkUrl: '' },
                    ],
                  })
                }
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
              >
                + Add Item
              </button>
            )}
          </div>

          {draft.items.map((item, i) => (
            <div
              key={i}
              className="space-y-3 rounded-lg border border-zinc-800 bg-[#09090b] p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-400">Item #{i + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      items: draft.items.filter((_, idx) => idx !== i),
                    })
                  }
                  className="text-xs text-zinc-500 hover:text-amber-300"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FieldInput
                  label="Item Title"
                  value={item.title}
                  onChange={(v) => updateItem(i, { title: v })}
                />
                <FieldInput
                  label="Metadata / Date / Issuer"
                  value={item.meta}
                  onChange={(v) => updateItem(i, { meta: v })}
                />
                <FieldInput
                  label="Optional Link Label"
                  value={item.linkLabel || ''}
                  onChange={(v) => updateItem(i, { linkLabel: v })}
                />
                <FieldInput
                  label="Optional Link URL"
                  value={item.linkUrl || ''}
                  onChange={(v) => updateItem(i, { linkUrl: v })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">Description</label>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => updateItem(i, { description: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-zinc-950"
        >
          Save Section
        </button>
      </div>
    </form>
  );
}
