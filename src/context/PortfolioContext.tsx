import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  SEED_ACHIEVEMENTS,
  SEED_BLOG_POSTS,
  SEED_CERTIFICATIONS,
  SEED_CV_VERSIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_PROJECTS,
  SEED_SECTIONS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
  SEED_TESTIMONIALS,
} from '../data/seedPortfolio';
import type {
  AchievementItem,
  BlogPost,
  CertificationItem,
  CvVersion,
  EducationItem,
  ExperienceItem,
  PortfolioSection,
  ProjectItem,
  SiteSettings,
  SkillItem,
  TestimonialItem,
  ThemeMode,
} from '../types/portfolio';
import { sortSections } from '../utils/portfolioLogic';

interface PortfolioContextValue {
  settings: SiteSettings;
  sections: PortfolioSection[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  cvVersions: CvVersion[];
  loading: boolean;
  isUsingSeedData: boolean;
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  user: User | null;
  authReady: boolean;
  adminChecking: boolean;
  isAdminUser: boolean;
  primaryAdminEmail: string;
  refreshAdminAccess: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshPortfolio: () => Promise<void>;
  recordEvent: (type: 'pageview' | 'cv_download' | 'project_view' | 'blog_view', path: string, targetId?: string) => Promise<void>;
  downloadDefaultCv: () => Promise<void>;
  currentPath: string;
  navigate: (to: string) => void;
  submitContactForm: (payload: {
    name: string;
    email: string;
    company?: string;
    subject: string;
    message: string;
  }) => Promise<void>;
}

const ADMIN_EMAIL = 'sadhindatta.techyt@gmail.com';
const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(SEED_SITE_SETTINGS);
  const [sections, setSections] = useState<PortfolioSection[]>(SEED_SECTIONS);
  const [skills, setSkills] = useState<SkillItem[]>(SEED_SKILLS);
  const [experiences, setExperiences] = useState<ExperienceItem[]>(SEED_EXPERIENCES);
  const [projects, setProjects] = useState<ProjectItem[]>(SEED_PROJECTS);
  const [certifications, setCertifications] = useState<CertificationItem[]>(SEED_CERTIFICATIONS);
  const [education, setEducation] = useState<EducationItem[]>(SEED_EDUCATION);
  const [achievements, setAchievements] = useState<AchievementItem[]>(SEED_ACHIEVEMENTS);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(SEED_BLOG_POSTS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(SEED_TESTIMONIALS);
  const [cvVersions, setCvVersions] = useState<CvVersion[]>(SEED_CV_VERSIONS);
  const [loading, setLoading] = useState(true);
  const [isUsingSeedData, setIsUsingSeedData] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem('netarch_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
    return SEED_SITE_SETTINGS.defaultTheme;
  });

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      window.localStorage.setItem('netarch_theme', next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const [pathOnly, hash] = to.split('#');
    const targetPath = pathOnly || '/';
    if (window.location.pathname !== targetPath || hash) {
      window.history.pushState({}, '', to);
      setCurrentPath(targetPath);
    }
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const [isAdminUser, setIsAdminUser] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [primaryAdminEmail, setPrimaryAdminEmail] = useState(ADMIN_EMAIL);

  const refreshAdminAccess = useCallback(async () => {
    if (!user || !user.emailVerified || !user.email) {
      setIsAdminUser(false);
      setAdminChecking(false);
      return;
    }
    const emailLower = user.email.toLowerCase();
    setAdminChecking(true);
    try {
      let authorized = false;
      try {
        const primarySnap = await getDoc(doc(db, 'admin_config', 'primary'));
        if (primarySnap.exists()) {
          const pEmail = String(primarySnap.data().primaryEmail || '').toLowerCase();
          if (pEmail) setPrimaryAdminEmail(pEmail);
          if (pEmail === emailLower) authorized = true;
        } else if (emailLower === ADMIN_EMAIL) {
          authorized = true;
        }
      } catch {
        // Non-admin or unprivileged read on primary config; fall through to own admin_access check
      }

      if (!authorized) {
        try {
          const accessSnap = await getDoc(doc(db, 'admin_access', emailLower));
          if (accessSnap.exists()) {
            authorized = true;
          }
        } catch {
          // Ignore permission denied
        }
      }

      setIsAdminUser(authorized);
    } finally {
      setAdminChecking(false);
    }
  }, [user]);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (authReady) {
      refreshAdminAccess();
    }
  }, [authReady, refreshAdminAccess]);

  const loadCollectionSafe = useCallback(
    async <T,>(
      colName: string,
      publishedOnly = false,
      orderField: string = 'order'
    ): Promise<T[] | null> => {
      try {
        const colRef = collection(db, colName);
        const q = publishedOnly
          ? query(colRef, where('isPublished', '==', true), limit(100))
          : query(colRef, orderBy(orderField, 'asc'), limit(100));
        const snap = await getDocs(q);
        if (snap.empty) return null;
        return snap.docs.map((d) => d.data() as T);
      } catch (err) {
        // Fallback if index/published filter or unseeded collection
        try {
          const fallbackSnap = await getDocs(query(collection(db, colName), limit(100)));
          if (fallbackSnap.empty) return null;
          return fallbackSnap.docs.map((d) => d.data() as T);
        } catch {
          console.warn(`Firestore read skipped for ${colName}:`, err);
          return null;
        }
      }
    },
    []
  );

  const refreshPortfolio = useCallback(async () => {
    setLoading(true);
    try {
      const settingsSnap = await getDoc(doc(db, 'site_settings', 'global')).catch(() => null);
      const hasLiveSettings = Boolean(settingsSnap && settingsSnap.exists());
      if (hasLiveSettings && settingsSnap) {
        const live = settingsSnap.data() as SiteSettings;
        setSettings(live);
        setIsUsingSeedData(false);
        try {
          if (!window.localStorage.getItem('netarch_theme') && (live.defaultTheme === 'light' || live.defaultTheme === 'dark')) {
            setTheme(live.defaultTheme);
          }
        } catch {
          // ignore
        }
      } else {
        setSettings(SEED_SITE_SETTINGS);
        setIsUsingSeedData(true);
      }

      const [
        liveSections,
        liveSkills,
        liveExp,
        liveProjects,
        liveCerts,
        liveEdu,
        liveAch,
        livePosts,
        liveTestimonials,
        liveCvs,
      ] = await Promise.all([
        loadCollectionSafe<PortfolioSection>('portfolio_sections', false, 'order'),
        loadCollectionSafe<SkillItem>('skills', false, 'order'),
        loadCollectionSafe<ExperienceItem>('experiences', false, 'order'),
        loadCollectionSafe<ProjectItem>('projects', !isAdminUser, 'order'),
        loadCollectionSafe<CertificationItem>('certifications', false, 'order'),
        loadCollectionSafe<EducationItem>('education', false, 'order'),
        loadCollectionSafe<AchievementItem>('achievements', false, 'order'),
        loadCollectionSafe<BlogPost>('blog_posts', !isAdminUser, 'publishedAt'),
        loadCollectionSafe<TestimonialItem>('testimonials', !isAdminUser, 'order'),
        loadCollectionSafe<CvVersion>('cv_versions', false, 'label'),
      ]);

      if (liveSections) setSections(sortSections(liveSections));
      if (liveSkills) setSkills(liveSkills);
      if (liveExp) setExperiences(liveExp);
      if (liveProjects) setProjects(liveProjects);
      if (liveCerts) setCertifications(liveCerts);
      if (liveEdu) setEducation(liveEdu);
      if (liveAch) setAchievements(liveAch);
      if (livePosts) setBlogPosts(livePosts);
      if (liveTestimonials) setTestimonials(liveTestimonials);
      if (liveCvs) setCvVersions(liveCvs);
    } finally {
      setLoading(false);
    }
  }, [isAdminUser, loadCollectionSafe, setTheme]);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  // Apply custom accent color, fonts, and SEO defaults
  useEffect(() => {
    if (settings.primaryColor) {
      document.documentElement.style.setProperty('--accent-primary', settings.primaryColor);
    }
    if (settings.seoTitle) {
      document.title = settings.seoTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && settings.seoDescription) {
      metaDesc.setAttribute('content', settings.seoDescription);
    }
  }, [settings]);

  const recordEvent = useCallback(
    async (
      type: 'pageview' | 'cv_download' | 'project_view' | 'blog_view',
      path: string,
      targetId?: string
    ) => {
      try {
        const id = `ev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const payload: Record<string, unknown> = {
          id,
          type,
          path: path.slice(0, 240) || '/',
          createdAt: serverTimestamp(),
        };
        if (targetId) payload.targetId = targetId.slice(0, 120);
        await setDoc(doc(db, 'analytics_events', id), payload);
      } catch {
        // Non-blocking telemetry
      }
    },
    []
  );

  // Record initial route pageview (skip /admin)
  useEffect(() => {
    if (currentPath && !currentPath.startsWith('/admin')) {
      recordEvent('pageview', currentPath);
    }
  }, [currentPath, recordEvent]);

  const downloadDefaultCv = useCallback(async () => {
    const activeCv = cvVersions.find((c) => c.isDefault) || cvVersions[0];
    await recordEvent('cv_download', currentPath, activeCv?.id || 'default');

    if (activeCv && activeCv.fileUrl && activeCv.fileUrl !== '/api/cv/generate-pdf') {
      const a = document.createElement('a');
      a.href = activeCv.fileUrl;
      a.download = activeCv.fileName || 'network-engineer-cv.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    const res = await fetch('/api/cv/generate-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: settings.personalName,
        headline: settings.headline,
        email: settings.contactEmail,
        location: settings.location,
        summary: settings.aboutBio,
        skills: skills.map((s) => `${s.category}: ${s.name}`),
        experiences: experiences.map((e) => `${e.role} — ${e.company} (${e.startDate} to ${e.isCurrent ? 'Present' : e.endDate || 'Past'})`),
      }),
    });
    if (!res.ok) throw new Error('Failed to generate CV PDF');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.personalName.toLowerCase().replace(/\s+/g, '-')}-cv.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [cvVersions, currentPath, recordEvent, settings, skills, experiences]);

  const submitContactForm = useCallback(
    async (payload: {
      name: string;
      email: string;
      company?: string;
      subject: string;
      message: string;
    }) => {
      const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const docData: Record<string, unknown> = {
        id,
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
        status: 'unread',
        createdAt: serverTimestamp(),
      };
      if (payload.company && payload.company.trim()) {
        docData.company = payload.company.trim();
      }
      try {
        await setDoc(doc(db, 'contact_submissions', id), docData);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `contact_submissions/${id}`);
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const value: PortfolioContextValue = {
    settings,
    sections,
    skills,
    experiences,
    projects,
    certifications,
    education,
    achievements,
    blogPosts,
    testimonials,
    cvVersions,
    loading,
    isUsingSeedData,
    theme,
    setTheme,
    toggleTheme,
    user,
    authReady,
    adminChecking,
    isAdminUser,
    primaryAdminEmail,
    refreshAdminAccess,
    signInWithGoogle,
    signOutUser,
    refreshPortfolio,
    recordEvent,
    downloadDefaultCv,
    currentPath,
    navigate,
    submitContactForm,
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
