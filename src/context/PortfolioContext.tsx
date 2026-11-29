import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ContactMessageItem,
  DEFAULT_SECTIONS,
  DEFAULT_SITE_CONFIG,
  PROJECTS,
  PortfolioSectionData,
  ProjectItem,
  SKILLS,
  SiteConfigData,
  SkillItem,
  TIMELINE,
  TimelineEntry,
} from '../data/portfolio';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

interface PortfolioContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  hasCloudConfig: boolean;
  isCloudSeeded: boolean;
  siteConfig: SiteConfigData;
  sections: PortfolioSectionData[];
  projects: ProjectItem[];
  skills: SkillItem[];
  timeline: TimelineEntry[];
  messages: ContactMessageItem[];
  adminOpen: boolean;
  setAdminOpen: (open: boolean) => void;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  seedDefaultsToFirestore: (overwriteProfile?: boolean) => Promise<void>;
  updateSiteConfig: (config: SiteConfigData) => Promise<void>;
  saveSection: (section: PortfolioSectionData) => Promise<void>;
  deleteSection: (id: string) => Promise<void>;
  moveSectionOrder: (id: string, direction: 'up' | 'down') => Promise<void>;
  saveProject: (project: ProjectItem) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveSkill: (skill: SkillItem) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  saveTimelineEntry: (entry: TimelineEntry) => Promise<void>;
  deleteTimelineEntry: (id: string) => Promise<void>;
  submitContactMessage: (input: { name: string; email: string; message: string }) => Promise<void>;
  updateMessageStatus: (id: string, status: 'new' | 'read' | 'archived') => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  if (cleaned.length > 0) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `section-${Date.now()}`;
}

function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [hasCloudConfig, setHasCloudConfig] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [cloudSections, setCloudSections] = useState<PortfolioSectionData[] | null>(null);
  const [cloudProjects, setCloudProjects] = useState<ProjectItem[] | null>(null);
  const [cloudSkills, setCloudSkills] = useState<SkillItem[] | null>(null);
  const [cloudTimeline, setCloudTimeline] = useState<TimelineEntry[] | null>(null);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);

  const [adminOpen, setAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#admin' || window.location.search.includes('admin=1');
  });

  // Sync URL hash #admin cleanly
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const checkUserAuthorized = useCallback(async (candidate: User): Promise<boolean> => {
    if (!candidate.emailVerified) return false;
    if (candidate.email === ADMIN_EMAIL) return true;
    try {
      const adminDoc = await getDoc(doc(db, 'admins', candidate.uid));
      return adminDoc.exists();
    } catch {
      return false;
    }
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const closeAdminModal = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setAdminOpen(false);
  }, []);

  // Auto-dismiss popup auth notice after 5 seconds
  useEffect(() => {
    if (!authNotice) return;
    const timer = window.setTimeout(() => setAuthNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [authNotice]);

  // Auth listener & admin role resolution (auto-clears unauthorized sessions)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const authorized = await checkUserAuthorized(currentUser);
      if (authorized) {
        setAuthNotice(null);
        setUser(currentUser);
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        await signOut(auth);
      } finally {
        setUser(null);
        setIsAdmin(false);
        setAuthNotice('Unauthorized account');
        closeAdminModal();
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [checkUserAuthorized, closeAdminModal]);

  // Public + Admin live Firestore subscriptions
  useEffect(() => {
    if (!authReady) return;

    const unsubConfig = onSnapshot(
      doc(db, 'site_config', 'main'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setHasCloudConfig(true);
          setSiteConfig({
            name: typeof d.name === 'string' ? d.name : DEFAULT_SITE_CONFIG.name,
            role: typeof d.role === 'string' ? d.role : DEFAULT_SITE_CONFIG.role,
            degree: typeof d.degree === 'string' ? d.degree : DEFAULT_SITE_CONFIG.degree,
            location: typeof d.location === 'string' ? d.location : DEFAULT_SITE_CONFIG.location,
            bio: typeof d.bio === 'string' ? d.bio : DEFAULT_SITE_CONFIG.bio,
            email: typeof d.email === 'string' ? d.email : DEFAULT_SITE_CONFIG.email,
            github: typeof d.github === 'string' ? d.github : DEFAULT_SITE_CONFIG.github,
            linkedin: typeof d.linkedin === 'string' ? d.linkedin : DEFAULT_SITE_CONFIG.linkedin,
            primaryPortrait:
              typeof d.primaryPortrait === 'string'
                ? d.primaryPortrait
                : DEFAULT_SITE_CONFIG.primaryPortrait,
            secondaryPortrait:
              typeof d.secondaryPortrait === 'string'
                ? d.secondaryPortrait
                : DEFAULT_SITE_CONFIG.secondaryPortrait,
            highlights: Array.isArray(d.highlights)
              ? d.highlights
              : DEFAULT_SITE_CONFIG.highlights,
          });
        } else {
          setHasCloudConfig(false);
          setSiteConfig(DEFAULT_SITE_CONFIG);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'site_config/main');
      },
    );

    const sectionsSource = isAdmin
      ? collection(db, 'sections')
      : query(collection(db, 'sections'), where('visible', '==', true));

    const unsubSections = onSnapshot(
      sectionsSource,
      (snap) => {
        if (snap.empty) {
          setCloudSections(null);
          return;
        }
        const list: PortfolioSectionData[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              slug: String(d.slug || docSnap.id),
              kind: d.kind === 'custom' ? 'custom' : 'builtin',
              builtinKey: d.builtinKey || 'none',
              kicker: String(d.kicker || ''),
              title: String(d.title || ''),
              subtitle: String(d.subtitle || ''),
              layout: d.layout === 'list' || d.layout === 'text' ? d.layout : 'cards',
              visible: Boolean(d.visible),
              order: typeof d.order === 'number' ? d.order : 0,
              items: Array.isArray(d.items) ? d.items : [],
            } as PortfolioSectionData;
          })
          .sort((a, b) => a.order - b.order);
        setCloudSections(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'sections');
      },
    );

    const projectsSource = isAdmin
      ? collection(db, 'projects')
      : query(collection(db, 'projects'), where('visible', '==', true));

    const unsubProjects = onSnapshot(
      projectsSource,
      (snap) => {
        if (snap.empty) {
          setCloudProjects([]);
          return;
        }
        const list: ProjectItem[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              index: String(d.index || '01'),
              title: String(d.title || ''),
              category: d.category || 'Full-Stack',
              year: String(d.year || '2026'),
              summary: String(d.summary || ''),
              architectureNote: String(d.architectureNote || ''),
              stack: Array.isArray(d.stack) ? d.stack : [],
              metrics: Array.isArray(d.metrics) ? d.metrics : [],
              liveUrl: String(d.liveUrl || ''),
              githubUrl: String(d.githubUrl || ''),
              featured: Boolean(d.featured),
              visible: Boolean(d.visible),
              order: typeof d.order === 'number' ? d.order : 0,
              accent: d.accent === 'amber' ? 'amber' : 'cyan',
              previewType: d.previewType || 'ecommerce',
            } as ProjectItem;
          })
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setCloudProjects(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'projects');
      },
    );

    const skillsSource = isAdmin
      ? collection(db, 'skills')
      : query(collection(db, 'skills'), where('visible', '==', true));

    const unsubSkills = onSnapshot(
      skillsSource,
      (snap) => {
        if (snap.empty) {
          setCloudSkills([]);
          return;
        }
        const list: SkillItem[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              name: String(d.name || ''),
              category: d.category || 'Frontend',
              focus: String(d.focus || ''),
              proficiency: String(d.proficiency || ''),
              visible: Boolean(d.visible),
              order: typeof d.order === 'number' ? d.order : 0,
            } as SkillItem;
          })
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setCloudSkills(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'skills');
      },
    );

    const timelineSource = isAdmin
      ? collection(db, 'timeline')
      : query(collection(db, 'timeline'), where('visible', '==', true));

    const unsubTimeline = onSnapshot(
      timelineSource,
      (snap) => {
        if (snap.empty) {
          setCloudTimeline([]);
          return;
        }
        const list: TimelineEntry[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              index: String(d.index || '01'),
              period: String(d.period || ''),
              title: String(d.title || ''),
              organization: String(d.organization || ''),
              location: String(d.location || ''),
              summary: String(d.summary || ''),
              highlights: Array.isArray(d.highlights) ? d.highlights : [],
              visible: Boolean(d.visible),
              order: typeof d.order === 'number' ? d.order : 0,
            } as TimelineEntry;
          })
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setCloudTimeline(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'timeline');
      },
    );

    let unsubMessages = () => {};
    if (isAdmin) {
      unsubMessages = onSnapshot(
        collection(db, 'messages'),
        (snap) => {
          const list: ContactMessageItem[] = snap.docs.map((docSnap) => {
            const d = docSnap.data();
            const ts = d.createdAt?.toDate ? d.createdAt.toDate() : null;
            return {
              id: docSnap.id,
              name: String(d.name || ''),
              email: String(d.email || ''),
              message: String(d.message || ''),
              status: d.status === 'read' || d.status === 'archived' ? d.status : 'new',
              createdAtLabel: ts ? ts.toLocaleString() : 'Just now',
            };
          });
          setMessages(list);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'messages');
        },
      );
    } else {
      setMessages([]);
    }

    return () => {
      unsubConfig();
      unsubSections();
      unsubProjects();
      unsubSkills();
      unsubTimeline();
      unsubMessages();
    };
  }, [authReady, isAdmin]);

  const isCloudSeeded = cloudSections !== null && cloudSections.length > 0;

  const sections = useMemo(() => {
    const base = cloudSections ?? DEFAULT_SECTIONS;
    return isAdmin ? base : base.filter((s) => s.visible);
  }, [cloudSections, isAdmin]);

  const projects = useMemo(() => {
    const base = isCloudSeeded ? (cloudProjects ?? PROJECTS) : PROJECTS;
    return isAdmin ? base : base.filter((p) => p.visible !== false);
  }, [isCloudSeeded, cloudProjects, isAdmin]);

  const skills = useMemo(() => {
    const base = isCloudSeeded ? (cloudSkills ?? SKILLS) : SKILLS;
    return isAdmin ? base : base.filter((s) => s.visible !== false);
  }, [isCloudSeeded, cloudSkills, isAdmin]);

  const timeline = useMemo(() => {
    const base = isCloudSeeded ? (cloudTimeline ?? TIMELINE) : TIMELINE;
    return isAdmin ? base : base.filter((t) => t.visible !== false);
  }, [isCloudSeeded, cloudTimeline, isAdmin]);

  const signInAdmin = useCallback(async () => {
    setAuthNotice(null);
    const cred = await signInWithPopup(auth, googleProvider);
    const authorized = await checkUserAuthorized(cred.user);
    if (!authorized) {
      await signOut(auth);
      setUser(null);
      setIsAdmin(false);
      setAuthNotice('Unauthorized account');
      closeAdminModal();
    }
  }, [checkUserAuthorized, closeAdminModal]);

  const signOutAdmin = useCallback(async () => {
    setAuthNotice(null);
    await signOut(auth);
  }, []);

  const seedDefaultsToFirestore = useCallback(
    async (overwriteProfile = false) => {
      try {
        const batch = writeBatch(db);

        if (!hasCloudConfig || overwriteProfile) {
          batch.set(doc(db, 'site_config', 'main'), {
            name: clampStr(DEFAULT_SITE_CONFIG.name, 100),
            role: clampStr(DEFAULT_SITE_CONFIG.role, 120),
            degree: clampStr(DEFAULT_SITE_CONFIG.degree, 120),
            location: clampStr(DEFAULT_SITE_CONFIG.location, 100),
            bio: clampStr(DEFAULT_SITE_CONFIG.bio, 600),
            email: clampStr(DEFAULT_SITE_CONFIG.email, 160),
            github: clampStr(DEFAULT_SITE_CONFIG.github, 240),
            linkedin: clampStr(DEFAULT_SITE_CONFIG.linkedin, 240),
            primaryPortrait: clampStr(DEFAULT_SITE_CONFIG.primaryPortrait, 500),
            secondaryPortrait: clampStr(DEFAULT_SITE_CONFIG.secondaryPortrait, 500),
            highlights: DEFAULT_SITE_CONFIG.highlights.slice(0, 6),
            updatedAt: serverTimestamp(),
          });
        }

        DEFAULT_SECTIONS.forEach((sec) => {
          batch.set(doc(db, 'sections', sanitizeId(sec.id, 'sec')), {
            slug: sanitizeSlug(sec.slug),
            kind: sec.kind,
            builtinKey: sec.builtinKey,
            kicker: clampStr(sec.kicker, 120),
            title: clampStr(sec.title, 160),
            subtitle: clampStr(sec.subtitle, 500),
            layout: sec.layout,
            visible: Boolean(sec.visible),
            order: sec.order,
            items: sec.items.slice(0, 12),
            updatedAt: serverTimestamp(),
          });
        });

        PROJECTS.forEach((proj, idx) => {
          batch.set(doc(db, 'projects', sanitizeId(proj.id, 'proj')), {
            index: clampStr(proj.index, 10),
            title: clampStr(proj.title, 140),
            category: proj.category,
            year: clampStr(proj.year, 16),
            summary: clampStr(proj.summary, 600),
            architectureNote: clampStr(proj.architectureNote, 600),
            stack: proj.stack.slice(0, 10),
            metrics: proj.metrics.slice(0, 6),
            liveUrl: clampStr(proj.liveUrl, 300),
            githubUrl: clampStr(proj.githubUrl, 300),
            featured: Boolean(proj.featured),
            visible: proj.visible !== false,
            order: proj.order ?? idx,
            accent: proj.accent,
            previewType: proj.previewType,
            updatedAt: serverTimestamp(),
          });
        });

        SKILLS.forEach((skill, idx) => {
          batch.set(doc(db, 'skills', sanitizeId(skill.id, 'skill')), {
            name: clampStr(skill.name, 100),
            category: skill.category,
            focus: clampStr(skill.focus, 300),
            proficiency: clampStr(skill.proficiency, 60),
            visible: skill.visible !== false,
            order: skill.order ?? idx,
            updatedAt: serverTimestamp(),
          });
        });

        TIMELINE.forEach((entry, idx) => {
          batch.set(doc(db, 'timeline', sanitizeId(entry.id, 'tl')), {
            index: clampStr(entry.index, 10),
            period: clampStr(entry.period, 60),
            title: clampStr(entry.title, 160),
            organization: clampStr(entry.organization, 160),
            location: clampStr(entry.location, 100),
            summary: clampStr(entry.summary, 500),
            highlights: entry.highlights.slice(0, 8),
            visible: entry.visible !== false,
            order: entry.order ?? idx,
            updatedAt: serverTimestamp(),
          });
        });

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
      }
    },
    [hasCloudConfig],
  );

  const ensureCloudSeeded = useCallback(async () => {
    if (!isCloudSeeded) {
      await seedDefaultsToFirestore(false);
    }
  }, [isCloudSeeded, seedDefaultsToFirestore]);

  const updateSiteConfig = useCallback(async (config: SiteConfigData) => {
    try {
      await setDoc(doc(db, 'site_config', 'main'), {
        name: clampStr(config.name, 100),
        role: clampStr(config.role, 120),
        degree: clampStr(config.degree, 120),
        location: clampStr(config.location, 100),
        bio: clampStr(config.bio, 600),
        email: clampStr(config.email, 160),
        github: clampStr(config.github, 240),
        linkedin: clampStr(config.linkedin, 240),
        primaryPortrait: clampStr(config.primaryPortrait, 500),
        secondaryPortrait: clampStr(config.secondaryPortrait, 500),
        highlights: config.highlights
          .slice(0, 6)
          .map((h) => ({ label: clampStr(h.label, 60), value: clampStr(h.value, 80) })),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'site_config/main');
    }
  }, []);

  const saveSection = useCallback(
    async (section: PortfolioSectionData) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(section.id, 'sec');
      try {
        await setDoc(doc(db, 'sections', docId), {
          slug: sanitizeSlug(section.slug || section.title),
          kind: section.kind,
          builtinKey: section.builtinKey,
          kicker: clampStr(section.kicker, 120),
          title: clampStr(section.title, 160) || 'Untitled Section',
          subtitle: clampStr(section.subtitle, 500),
          layout: section.layout,
          visible: Boolean(section.visible),
          order: Number.isFinite(section.order) ? section.order : 0,
          items: section.items.slice(0, 12).map((item) => ({
            title: clampStr(item.title, 120),
            meta: clampStr(item.meta, 80),
            description: clampStr(item.description, 400),
            linkLabel: clampStr(item.linkLabel || '', 60),
            linkUrl: clampStr(item.linkUrl || '', 300),
          })),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `sections/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const deleteSection = useCallback(
    async (id: string) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(id, 'sec');
      try {
        await deleteDoc(doc(db, 'sections', docId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `sections/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const moveSectionOrder = useCallback(
    async (id: string, direction: 'up' | 'down') => {
      await ensureCloudSeeded();
      const ordered = [...sections].sort((a, b) => a.order - b.order);
      const idx = ordered.findIndex((s) => s.id === id);
      if (idx === -1) return;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= ordered.length) return;

      const current = ordered[idx];
      const target = ordered[swapIdx];

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'sections', sanitizeId(current.id, 'sec')), {
          order: target.order,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'sections', sanitizeId(target.id, 'sec')), {
          order: current.order,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `sections/${id}`);
      }
    },
    [ensureCloudSeeded, sections],
  );

  const saveProject = useCallback(
    async (project: ProjectItem) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(project.id, 'proj');
      try {
        await setDoc(doc(db, 'projects', docId), {
          index: clampStr(project.index || '01', 10),
          title: clampStr(project.title, 140),
          category: project.category,
          year: clampStr(project.year || '2026', 16),
          summary: clampStr(project.summary, 600),
          architectureNote: clampStr(project.architectureNote, 600),
          stack: project.stack.map((s) => clampStr(s, 40)).filter(Boolean).slice(0, 10),
          metrics: project.metrics
            .slice(0, 6)
            .map((m) => ({ label: clampStr(m.label, 50), value: clampStr(m.value, 60) })),
          liveUrl: clampStr(project.liveUrl, 300),
          githubUrl: clampStr(project.githubUrl, 300),
          featured: Boolean(project.featured),
          visible: project.visible !== false,
          order: Number.isFinite(project.order) ? Number(project.order) : 0,
          accent: project.accent,
          previewType: project.previewType,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `projects/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const deleteProject = useCallback(
    async (id: string) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(id, 'proj');
      try {
        await deleteDoc(doc(db, 'projects', docId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const saveSkill = useCallback(
    async (skill: SkillItem) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(skill.id, 'skill');
      try {
        await setDoc(doc(db, 'skills', docId), {
          name: clampStr(skill.name, 100),
          category: skill.category,
          focus: clampStr(skill.focus, 300),
          proficiency: clampStr(skill.proficiency, 60),
          visible: skill.visible !== false,
          order: Number.isFinite(skill.order) ? Number(skill.order) : 0,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `skills/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const deleteSkill = useCallback(
    async (id: string) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(id, 'skill');
      try {
        await deleteDoc(doc(db, 'skills', docId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `skills/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const saveTimelineEntry = useCallback(
    async (entry: TimelineEntry) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(entry.id, 'tl');
      try {
        await setDoc(doc(db, 'timeline', docId), {
          index: clampStr(entry.index || '01', 10),
          period: clampStr(entry.period, 60),
          title: clampStr(entry.title, 160),
          organization: clampStr(entry.organization, 160),
          location: clampStr(entry.location, 100),
          summary: clampStr(entry.summary, 500),
          highlights: entry.highlights.map((h) => clampStr(h, 240)).filter(Boolean).slice(0, 8),
          visible: entry.visible !== false,
          order: Number.isFinite(entry.order) ? Number(entry.order) : 0,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `timeline/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const deleteTimelineEntry = useCallback(
    async (id: string) => {
      await ensureCloudSeeded();
      const docId = sanitizeId(id, 'tl');
      try {
        await deleteDoc(doc(db, 'timeline', docId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `timeline/${docId}`);
      }
    },
    [ensureCloudSeeded],
  );

  const submitContactMessage = useCallback(
    async (input: { name: string; email: string; message: string }) => {
      const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      try {
        await setDoc(doc(db, 'messages', msgId), {
          name: clampStr(input.name, 120),
          email: clampStr(input.email, 160),
          message: clampStr(input.message, 2000),
          status: 'new',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `messages/${msgId}`);
      }
    },
    [],
  );

  const updateMessageStatus = useCallback(
    async (id: string, status: 'new' | 'read' | 'archived') => {
      const msgId = sanitizeId(id, 'msg');
      try {
        await updateDoc(doc(db, 'messages', msgId), { status });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `messages/${msgId}`);
      }
    },
    [],
  );

  const deleteMessage = useCallback(async (id: string) => {
    const msgId = sanitizeId(id, 'msg');
    try {
      await deleteDoc(doc(db, 'messages', msgId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `messages/${msgId}`);
    }
  }, []);

  const value: PortfolioContextValue = {
    user,
    authReady,
    isAdmin,
    authNotice,
    clearAuthNotice,
    hasCloudConfig,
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
    submitContactMessage,
    updateMessageStatus,
    deleteMessage,
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside a PortfolioProvider');
  }
  return ctx;
}
