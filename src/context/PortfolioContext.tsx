import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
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
  writeBatch,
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
  SEED_GALLERY_ITEMS,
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
  GalleryItem,
  GlobalViewOptions,
  PortfolioSection,
  ProjectItem,
  SiteSettings,
  SkillItem,
  TestimonialItem,
  ThemeMode,
} from '../types/portfolio';
import {
  buildFontStack,
  extractGlobalViewOptions,
  formatExperiencePeriod,
  formatSkillSummaryLine,
  isLegacySeedCertifications,
  isLegacySeedSkills,
  LEGACY_SEED_CERT_IDS,
  LEGACY_SEED_SKILL_IDS,
  sortSections,
  upgradeLegacySections,
  upgradeLegacySiteSettings,
} from '../utils/portfolioLogic';

interface PortfolioContextValue {
  settings: SiteSettings;
  sections: PortfolioSection[];
  viewOptions: GlobalViewOptions;
  skills: SkillItem[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  galleryItems: GalleryItem[];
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
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(SEED_GALLERY_ITEMS);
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
  const migratedSettingsPersistedRef = useRef(false);
  const syncedEduExpRef = useRef(false);
  const syncedSkillsCertsRef = useRef(false);
  const syncedMySkillsSecRef = useRef(false);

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
        return snap.docs.map((d) => d.data() as T);
      } catch (err) {
        // Fallback if index/published filter or unseeded collection
        try {
          const fallbackSnap = await getDocs(query(collection(db, colName), limit(100)));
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
        const rawData = settingsSnap.data() as SiteSettings & {
          createdAt?: unknown;
          updatedAt?: { toMillis?: () => number };
        };
        const updatedAtMs =
          typeof rawData.updatedAt?.toMillis === 'function'
            ? rawData.updatedAt.toMillis()
            : null;
        const { settings: effectiveSettings, migrated } = upgradeLegacySiteSettings(
          rawData,
          updatedAtMs
        );
        setSettings(effectiveSettings);
        setIsUsingSeedData(false);

        if (migrated && isAdminUser && !migratedSettingsPersistedRef.current) {
          migratedSettingsPersistedRef.current = true;
          const { createdAt: _c, updatedAt: _u, ...cleanSettings } = effectiveSettings as SiteSettings & {
            createdAt?: unknown;
            updatedAt?: unknown;
          };
          setDoc(
            doc(db, 'site_settings', 'global'),
            {
              ...cleanSettings,
              id: 'global',
              createdAt: rawData.createdAt || serverTimestamp(),
              updatedAt: serverTimestamp(),
            }
          ).catch(() => {
            migratedSettingsPersistedRef.current = false;
          });
        }

        try {
          if (!window.localStorage.getItem('netarch_theme') && (effectiveSettings.defaultTheme === 'light' || effectiveSettings.defaultTheme === 'dark')) {
            setTheme(effectiveSettings.defaultTheme);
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
        liveGallery,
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
        loadCollectionSafe<GalleryItem>('gallery_items', !isAdminUser, 'order'),
        loadCollectionSafe<CvVersion>('cv_versions', false, 'label'),
      ]);

      if (hasLiveSettings) {
        let upgradedCertSec: PortfolioSection | null = null;
        let addedMySkillsSec: PortfolioSection | null = null;
        if (liveSections && liveSections.length > 0) {
          const {
            sections: nextSections,
            upgradedCertSection,
            addedMySkillsSection,
          } = upgradeLegacySections(liveSections);
          upgradedCertSec = upgradedCertSection;
          addedMySkillsSec = addedMySkillsSection;
          setSections(nextSections);
        }
        const replaceSkills = !liveSkills || liveSkills.length === 0 || isLegacySeedSkills(liveSkills);
        const replaceCerts = !liveCerts || liveCerts.length === 0 || isLegacySeedCertifications(liveCerts);
        setSkills(replaceSkills ? SEED_SKILLS : liveSkills);
        setExperiences(liveExp && liveExp.length > 0 ? liveExp : SEED_EXPERIENCES);
        if (liveProjects) setProjects(liveProjects);
        setCertifications(replaceCerts ? SEED_CERTIFICATIONS : liveCerts);
        setEducation(liveEdu && liveEdu.length > 0 ? liveEdu : SEED_EDUCATION);
        if (liveAch) setAchievements(liveAch);
        if (livePosts) setBlogPosts(livePosts);
        if (liveTestimonials) setTestimonials(liveTestimonials);
        if (liveGallery && liveGallery.length > 0) {
          setGalleryItems([...liveGallery].sort((a, b) => a.order - b.order));
        } else {
          setGalleryItems(SEED_GALLERY_ITEMS);
        }
        if (liveCvs && liveCvs.length > 0) setCvVersions(liveCvs);

        const missingExp = !liveExp || liveExp.length === 0;
        const missingEdu = !liveEdu || liveEdu.length === 0;
        if (isAdminUser && (missingExp || missingEdu) && !syncedEduExpRef.current) {
          let alreadySynced = false;
          try {
            alreadySynced = window.localStorage.getItem('netarch_seeded_edu_exp_v1') === '1';
          } catch {
            alreadySynced = false;
          }
          if (!alreadySynced) {
            syncedEduExpRef.current = true;
            const batch = writeBatch(db);
            const now = serverTimestamp();
            if (missingExp) {
              for (const exp of SEED_EXPERIENCES) {
                batch.set(doc(db, 'experiences', exp.id), { ...exp, createdAt: now, updatedAt: now });
              }
            }
            if (missingEdu) {
              for (const edu of SEED_EDUCATION) {
                batch.set(doc(db, 'education', edu.id), { ...edu, createdAt: now, updatedAt: now });
              }
            }
            batch
              .commit()
              .then(() => {
                try {
                  window.localStorage.setItem('netarch_seeded_edu_exp_v1', '1');
                } catch {
                  // ignore storage errors
                }
              })
              .catch(() => {
                syncedEduExpRef.current = false;
              });
          }
        }

        if (isAdminUser && (replaceSkills || replaceCerts || upgradedCertSec) && !syncedSkillsCertsRef.current) {
          let alreadySyncedSkillsCerts = false;
          try {
            alreadySyncedSkillsCerts = window.localStorage.getItem('netarch_seeded_skills_certs_v2') === '1';
          } catch {
            alreadySyncedSkillsCerts = false;
          }
          if (!alreadySyncedSkillsCerts) {
            syncedSkillsCertsRef.current = true;
            const batch = writeBatch(db);
            const now = serverTimestamp();
            if (upgradedCertSec) {
              batch.set(
                doc(db, 'portfolio_sections', upgradedCertSec.id),
                { ...upgradedCertSec, updatedAt: now },
                { merge: true }
              );
            }
            if (replaceSkills) {
              for (const oldId of LEGACY_SEED_SKILL_IDS) {
                batch.delete(doc(db, 'skills', oldId));
              }
              for (const sk of SEED_SKILLS) {
                batch.set(doc(db, 'skills', sk.id), { ...sk, createdAt: now, updatedAt: now });
              }
            }
            if (replaceCerts) {
              for (const oldId of LEGACY_SEED_CERT_IDS) {
                batch.delete(doc(db, 'certifications', oldId));
              }
              for (const cert of SEED_CERTIFICATIONS) {
                batch.set(doc(db, 'certifications', cert.id), { ...cert, createdAt: now, updatedAt: now });
              }
            }
            batch
              .commit()
              .then(() => {
                try {
                  window.localStorage.setItem('netarch_seeded_skills_certs_v2', '1');
                } catch {
                  // ignore storage errors
                }
              })
              .catch(() => {
                syncedSkillsCertsRef.current = false;
              });
          }
        }

        if (isAdminUser && addedMySkillsSec && !syncedMySkillsSecRef.current) {
          let alreadySyncedMySkills = false;
          try {
            alreadySyncedMySkills = window.localStorage.getItem('netarch_seeded_my_skills_sec_v1') === '1';
          } catch {
            alreadySyncedMySkills = false;
          }
          if (!alreadySyncedMySkills) {
            syncedMySkillsSecRef.current = true;
            const now = serverTimestamp();
            setDoc(doc(db, 'portfolio_sections', addedMySkillsSec.id), {
              ...addedMySkillsSec,
              createdAt: now,
              updatedAt: now,
            })
              .then(() => {
                try {
                  window.localStorage.setItem('netarch_seeded_my_skills_sec_v1', '1');
                } catch {
                  // ignore storage errors
                }
              })
              .catch(() => {
                syncedMySkillsSecRef.current = false;
              });
          }
        }
      } else {
        if (liveSections && liveSections.length > 0) setSections(sortSections(liveSections));
        if (liveSkills && liveSkills.length > 0) setSkills(liveSkills);
        if (liveExp && liveExp.length > 0) setExperiences(liveExp);
        if (liveProjects && liveProjects.length > 0) setProjects(liveProjects);
        if (liveCerts && liveCerts.length > 0) setCertifications(liveCerts);
        if (liveEdu && liveEdu.length > 0) setEducation(liveEdu);
        if (liveAch && liveAch.length > 0) setAchievements(liveAch);
        if (livePosts && livePosts.length > 0) setBlogPosts(livePosts);
        if (liveTestimonials && liveTestimonials.length > 0) setTestimonials(liveTestimonials);
        if (liveGallery && liveGallery.length > 0) {
          setGalleryItems([...liveGallery].sort((a, b) => a.order - b.order));
        }
        if (liveCvs && liveCvs.length > 0) setCvVersions(liveCvs);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdminUser, loadCollectionSafe, setTheme]);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  // Apply custom accent color, fonts, favicon, and SEO/OG defaults
  useEffect(() => {
    if (settings.primaryColor) {
      document.documentElement.style.setProperty('--accent-primary', settings.primaryColor);
    }
    if (settings.fontHeading) {
      document.documentElement.style.setProperty(
        '--font-display',
        buildFontStack(settings.fontHeading, 'system-ui, sans-serif')
      );
    }
    if (settings.fontBody) {
      document.documentElement.style.setProperty(
        '--font-body',
        buildFontStack(settings.fontBody, 'system-ui, sans-serif')
      );
    }
    if (settings.seoTitle) {
      document.title = settings.seoTitle;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', settings.seoTitle);
      const twTitle = document.querySelector('meta[name="twitter:title"]');
      if (twTitle) twTitle.setAttribute('content', settings.seoTitle);
    }
    if (settings.seoDescription) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', settings.seoDescription);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', settings.seoDescription);
      const twDesc = document.querySelector('meta[name="twitter:description"]');
      if (twDesc) twDesc.setAttribute('content', settings.seoDescription);
    }
    if (settings.ogImageUrl) {
      let ogImage = document.querySelector('meta[property="og:image"]');
      if (!ogImage) {
        ogImage = document.createElement('meta');
        ogImage.setAttribute('property', 'og:image');
        document.head.appendChild(ogImage);
      }
      ogImage.setAttribute('content', settings.ogImageUrl);
    }
    if (settings.faviconUrl) {
      let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }
  }, [settings]);

  const viewOptions = React.useMemo(() => extractGlobalViewOptions(sections), [sections]);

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
        skills: skills.map((s) => {
          const formatted = formatSkillSummaryLine(s);
          return `${formatted.label}: ${formatted.detail}`;
        }),
        experiences: experiences.map((e) => `${e.role} — ${e.company} (${formatExperiencePeriod(e)})`),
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
    viewOptions,
    skills,
    experiences,
    projects,
    certifications,
    education,
    achievements,
    blogPosts,
    testimonials,
    galleryItems,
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
