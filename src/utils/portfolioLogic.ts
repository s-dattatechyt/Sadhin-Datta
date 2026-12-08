import type {
  AnalyticsEvent,
  BlogPost,
  CertificationItem,
  ContactSubmission,
  GalleryItem,
  GlobalViewOptions,
  PortfolioSection,
  ProjectItem,
  SiteSettings,
  SkillItem,
} from '../types/portfolio';

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-_]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || 'entry';
}

export function calculateReadingTime(text: string): number {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
  const minutes = Math.ceil(words / 210);
  return Math.max(1, Math.min(120, minutes));
}

export function isSafeExternalUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

export function validateSanitizedConfig(snippet: string): {
  safe: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];

  // Flag common plaintext secret directives in RouterOS / Cisco IOS / Linux configs
  const secretRegex =
    /(password|secret|pre-shared-key|community|key-string)\s*(=|\s)\s*(?!<REDACTED>|"REDACTED"|\[REDACTED\]|\*\*\*)[A-Za-z0-9!@#$%^&*_+\-=]{4,}/i;
  if (secretRegex.test(snippet)) {
    warnings.push(
      'Potential unredacted secret or password token detected. Replace with <REDACTED> before publishing.'
    );
  }

  // Warn if RFC1918 private space appears outside documentation guidelines
  const rfc1918Regex =
    /\b(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})\b/;
  if (rfc1918Regex.test(snippet)) {
    warnings.push(
      'Private RFC 1918 address detected. Prefer RFC 5737 documentation prefixes (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).'
    );
  }

  return {
    safe: warnings.length === 0,
    warnings,
  };
}

export function sortSections(sections: PortfolioSection[]): PortfolioSection[] {
  return [...sections].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    if (a.id === 'sec_skills' && b.id === 'sec_my_skills') return -1;
    if (a.id === 'sec_my_skills' && b.id === 'sec_skills') return 1;
    return a.id.localeCompare(b.id);
  });
}

export const VIEW_CONFIG_PREFIX = 'view_';

export function isHomepageSection(section: Pick<PortfolioSection, 'id' | 'key'>): boolean {
  return (
    !section.id.startsWith(VIEW_CONFIG_PREFIX) &&
    section.key !== 'projects' &&
    section.key !== 'blog'
  );
}

export function getMainPageSections(sections: PortfolioSection[]): PortfolioSection[] {
  return sortSections(sections).filter((s) => s.enabled && isHomepageSection(s));
}

export interface SampleTextToken {
  text: string;
  isSampleWord: boolean;
}

export function splitSampleTokens(input: string): SampleTextToken[] {
  if (!input) return [];
  const parts = input.split(/(\bsample\b)/gi);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isSampleWord: /^sample$/i.test(part),
    }));
}

export const LEGACY_CONTACT_EMAIL = 'sadhindatta.techyt@gmail.com';
export const DEFAULT_CONTACT_EMAIL = 'sadhindatta999@gmail.com';
export const LEGACY_AVAILABILITY = 'Available for On-Site Roles in Dhaka, Bangladesh';
export const DEFAULT_AVAILABILITY = 'Available for On-Site Roles in Dhaka, Bangladesh and Remote Sites';
export const LEGACY_PROFILE_IMAGE_URL = '/assets/aistudio/Formal_Passport_Portrait_c5a35d22.png';
export const DEFAULT_PROFILE_IMAGE_URL = '/assets/aistudio/midnight_editorial_portrait.jpg';
export const SETTINGS_MIGRATION_CUTOFF_MS = Date.parse('2026-12-07T16:55:00Z');
export const EDITORIAL_MIGRATION_CUTOFF_MS = Date.parse('2026-12-08T15:00:00Z');

export function upgradeLegacySiteSettings(
  settings: SiteSettings,
  updatedAtMs?: number | null
): { settings: SiteSettings; migrated: boolean } {
  if (updatedAtMs == null) {
    return { settings, migrated: false };
  }

  let migrated = false;
  const next = { ...settings };

  if (updatedAtMs < SETTINGS_MIGRATION_CUTOFF_MS) {
    if (next.contactEmail === LEGACY_CONTACT_EMAIL) {
      next.contactEmail = DEFAULT_CONTACT_EMAIL;
      migrated = true;
    }
    if (next.availability === LEGACY_AVAILABILITY) {
      next.availability = DEFAULT_AVAILABILITY;
      migrated = true;
    }
  }

  if (updatedAtMs < EDITORIAL_MIGRATION_CUTOFF_MS) {
    if (next.profileImageUrl === LEGACY_PROFILE_IMAGE_URL) {
      next.profileImageUrl = DEFAULT_PROFILE_IMAGE_URL;
      migrated = true;
    }
    if (!next.heroShowPhoto) {
      next.heroShowPhoto = true;
      migrated = true;
    }
  }

  return { settings: next, migrated };
}

export function filterProjects(
  projects: ProjectItem[],
  category: string,
  search: string
): ProjectItem[] {
  const query = search.trim().toLowerCase();
  return projects
    .filter((p) => p.isPublished)
    .filter((p) => category === 'All' || p.category === category)
    .filter((p) => {
      if (!query) return true;
      return (
        p.title.toLowerCase().includes(query) ||
        p.overview.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.technologies.some((t) => t.toLowerCase().includes(query))
      );
    })
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}

export function filterBlogPosts(
  posts: BlogPost[],
  category: string,
  tag: string,
  search: string
): BlogPost[] {
  const query = search.trim().toLowerCase();
  return posts
    .filter((post) => post.isPublished)
    .filter((post) => category === 'All' || post.category === category)
    .filter((post) => tag === 'All' || post.tags.includes(tag))
    .filter((post) => {
      if (!query) return true;
      return (
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        post.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: string
): GalleryItem[] {
  return items
    .filter((item) => item.isPublished)
    .filter((item) => category === 'All' || item.category === category)
    .sort((a, b) => a.order - b.order);
}

export interface AnalyticsSummary {
  totalPageviews: number;
  cvDownloads: number;
  projectViews: number;
  blogViews: number;
  unreadSubmissions: number;
  dailySeries: { date: string; pageviews: number; cvDownloads: number }[];
}

export function aggregateAnalytics(
  events: AnalyticsEvent[],
  submissions: ContactSubmission[]
): AnalyticsSummary {
  let totalPageviews = 0;
  let cvDownloads = 0;
  let projectViews = 0;
  let blogViews = 0;

  const byDay = new Map<string, { pageviews: number; cvDownloads: number }>();

  for (const ev of events) {
    if (ev.type === 'pageview') totalPageviews += 1;
    if (ev.type === 'cv_download') cvDownloads += 1;
    if (ev.type === 'project_view') projectViews += 1;
    if (ev.type === 'blog_view') blogViews += 1;

    const day = ev.createdAt ? ev.createdAt.slice(0, 10) : 'Recent';
    const current = byDay.get(day) || { pageviews: 0, cvDownloads: 0 };
    if (ev.type === 'pageview' || ev.type === 'project_view' || ev.type === 'blog_view') {
      current.pageviews += 1;
    } else if (ev.type === 'cv_download') {
      current.cvDownloads += 1;
    }
    byDay.set(day, current);
  }

  const dailySeries = Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, counts]) => ({
      date,
      pageviews: counts.pageviews,
      cvDownloads: counts.cvDownloads,
    }));

  return {
    totalPageviews,
    cvDownloads,
    projectViews,
    blogViews,
    unreadSubmissions: submissions.filter((s) => s.status === 'unread').length,
    dailySeries,
  };
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportSubmissionsToCsv(submissions: ContactSubmission[]): string {
  const header = ['ID', 'Name', 'Email', 'Company', 'Subject', 'Status', 'CreatedAt', 'Message'];
  const rows = submissions.map((s) => [
    escapeCsvCell(s.id),
    escapeCsvCell(s.name),
    escapeCsvCell(s.email),
    escapeCsvCell(s.company || ''),
    escapeCsvCell(s.subject),
    escapeCsvCell(s.status),
    escapeCsvCell(s.createdAt || ''),
    escapeCsvCell(s.message),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

function sanitizePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function buildResumePdfBytes(data: {
  name: string;
  headline: string;
  email: string;
  location: string;
  summary: string;
  skills: string[];
  experiences: string[];
}): Uint8Array {
  const lines: { text: string; size: number; gap: number }[] = [
    { text: data.name, size: 18, gap: 24 },
    { text: data.headline, size: 11, gap: 18 },
    { text: `${data.location} | ${data.email}`, size: 10, gap: 22 },
    { text: 'PROFESSIONAL SUMMARY', size: 11, gap: 16 },
  ];

  // Wrap summary at ~85 chars
  const words = data.summary.split(/\s+/);
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 85) {
      lines.push({ text: line.trim(), size: 10, gap: 14 });
      line = word;
    } else {
      line = (line + ' ' + word).trim();
    }
  }
  if (line) lines.push({ text: line.trim(), size: 10, gap: 20 });

  lines.push({ text: 'CORE TECHNICAL CAPABILITIES', size: 11, gap: 16 });
  for (const sk of data.skills.slice(0, 10)) {
    lines.push({ text: `- ${sk.slice(0, 88)}`, size: 10, gap: 14 });
  }

  lines.push({ text: 'EXPERIENCE TIMELINE', size: 11, gap: 18 });
  for (const exp of data.experiences.slice(0, 6)) {
    lines.push({ text: `- ${exp.slice(0, 88)}`, size: 10, gap: 14 });
  }

  let streamOps = 'BT\n';
  let y = 760;
  for (const entry of lines) {
    if (y < 60) break;
    streamOps += `/F1 ${entry.size} Tf\n54 ${y} Td\n(${sanitizePdfText(entry.text)}) Tj\n0 0 Td\n`;
    // Reset matrix each line for clean absolute positioning
    streamOps += `1 0 0 1 0 0 Tm\n`;
    y -= entry.gap;
  }
  streamOps += 'ET';

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamOps.length} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

export function formatFirebaseAuthError(error: unknown): string {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error || '');
  const code =
    rawCode ||
    (rawMessage.match(/\((auth\/[a-z0-9-]+)\)/i)?.[1] ?? '');

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing. Please click "Sign in with Google" and complete sign-in inside the popup window.';
    case 'auth/popup-blocked':
      return 'The sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in popup is already open. Please complete or close it before trying again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Authentication. Add this hostname to Firebase Console > Authentication > Settings > Authorized domains.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your internet connection and try again.';
    default:
      return rawMessage || 'Sign-in could not be completed. Please try again.';
  }
}

export function stripViteClientHmrConnect(code: string): string {
  return code
    .replace(
      /transport\.connect\(\s*createHMRHandler\(\s*handleMessage\s*\)\s*\)\s*;?/g,
      '/* HMR WebSocket disabled via DISABLE_HMR=true */'
    )
    .replace(
      /new WebSocket\(/g,
      '/* HMR disabled */ (() => ({ readyState: 3, addEventListener() {}, close() {}, send() {} }))('
    );
}

export function formatExperiencePeriod(exp: {
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
}): string {
  const start = (exp.startDate || '').trim();
  const end = (exp.endDate || '').trim();
  if (end) {
    return `${start} — ${end}`;
  }
  if (exp.isCurrent) {
    if (/present/i.test(start)) return start;
    return `${start} — Present`;
  }
  if (start.includes('-') || start.includes('—') || start.endsWith(')')) {
    return start;
  }
  return `${start} — Completed`;
}

export type SkillBarColor = 'blue' | 'yellow' | 'green' | 'red' | 'purple' | 'indigo';

const VALID_BAR_COLORS = new Set<SkillBarColor>(['blue', 'yellow', 'green', 'red', 'purple', 'indigo']);

export function parseSkillProgress(skill: Pick<SkillItem, 'category' | 'tools' | 'description'>): {
  percentage: number;
  color: SkillBarColor;
} | null {
  if (skill.category === 'Capability Domain') return null;

  const toolsText = (skill.tools || '').trim();
  const toolsMatch = toolsText.match(/(\d{1,3})\s*%(?:\s*\|\s*(blue|yellow|green|red|purple|indigo))?/i);
  if (toolsMatch) {
    const pct = Math.max(0, Math.min(100, Number(toolsMatch[1])));
    const rawColor = (toolsMatch[2] || 'blue').toLowerCase() as SkillBarColor;
    return {
      percentage: pct,
      color: VALID_BAR_COLORS.has(rawColor) ? rawColor : 'blue',
    };
  }

  if (skill.category === 'My Skills') {
    const descMatch = (skill.description || '').match(/(\d{1,3})\s*%/);
    const pct = descMatch ? Math.max(0, Math.min(100, Number(descMatch[1]))) : 75;
    return { percentage: pct, color: 'blue' };
  }

  return null;
}

export function parseSkillTags(skill: Pick<SkillItem, 'tools'>): string[] {
  return (skill.tools || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatSkillSummaryLine(skill: Pick<SkillItem, 'name' | 'category' | 'tools' | 'description'>): {
  label: string;
  detail: string;
} {
  const progress = parseSkillProgress(skill);
  if (progress) {
    return {
      label: skill.name,
      detail: `${progress.percentage}%`,
    };
  }
  if (skill.category === 'Capability Domain') {
    return {
      label: skill.name,
      detail: skill.tools || skill.description,
    };
  }
  return {
    label: skill.category,
    detail: skill.name,
  };
}

export function parseCertificationParts(cert: Pick<CertificationItem, 'name'>): {
  code: string;
  fullTitle: string;
} {
  const raw = (cert.name || '').trim();
  const separatorMatch = raw.match(/^(.+?)\s+[—-]\s+(.+)$/);
  if (separatorMatch) {
    return {
      code: separatorMatch[1].trim(),
      fullTitle: separatorMatch[2].trim(),
    };
  }
  return {
    code: raw,
    fullTitle: '',
  };
}

export const LEGACY_SEED_SKILL_IDS = new Set([
  'sk_routing_switching',
  'sk_isp_ops',
  'sk_mikrotik',
  'sk_gpon',
  'sk_monitoring',
  'sk_bgp_ospf',
  'sk_security',
  'sk_linux',
  'sk_docs',
  'sk_tools',
]);

export const LEGACY_SEED_CERT_IDS = new Set([
  'cert_sample_1',
  'cert_sample_2',
  'train_sample_1',
  'train_sample_2',
]);

export function isLegacySeedSkills(skills: Pick<SkillItem, 'id'>[]): boolean {
  return skills.length > 0 && skills.every((s) => LEGACY_SEED_SKILL_IDS.has(s.id));
}

export function isLegacySeedCertifications(certs: Pick<CertificationItem, 'id'>[]): boolean {
  return certs.length > 0 && certs.every((c) => LEGACY_SEED_CERT_IDS.has(c.id));
}

export const DEFAULT_MY_SKILLS_SECTION: PortfolioSection = {
  id: 'sec_my_skills',
  key: 'skills',
  title: 'My Skills',
  subtitle: 'Here are my main technical skills and how much progress I have made in them.',
  enabled: true,
  order: 4,
  layout: 'cards',
};

export function upgradeLegacySections(sections: PortfolioSection[]): {
  sections: PortfolioSection[];
  upgradedCertSection: PortfolioSection | null;
  addedMySkillsSection: PortfolioSection | null;
} {
  let upgradedCertSection: PortfolioSection | null = null;
  const next = sections.map((sec) => {
    if (
      sec.key === 'certifications' &&
      sec.title === 'Certifications & Training'
    ) {
      upgradedCertSection = {
        ...sec,
        title: 'Professional Certifications',
        subtitle:
          sec.subtitle === 'Formal credentials and technical workshops'
            ? 'Industry-recognized credentials in routing, switching, and security'
            : sec.subtitle,
      };
      return upgradedCertSection;
    }
    return sec;
  });

  let addedMySkillsSection: PortfolioSection | null = null;
  const hasMySkillsSection = next.some((sec) => sec.id === 'sec_my_skills');
  const skillsSection = next.find((sec) => sec.id === 'sec_skills');
  if (!hasMySkillsSection && skillsSection) {
    addedMySkillsSection = {
      ...DEFAULT_MY_SKILLS_SECTION,
      enabled: skillsSection.enabled,
      order: skillsSection.order,
    };
    next.push(addedMySkillsSection);
  }

  return { sections: sortSections(next), upgradedCertSection, addedMySkillsSection };
}

export const VIEW_DOC_IDS = {
  nav: 'view_nav_controls',
  hero: 'view_hero_controls',
  footer: 'view_footer_controls',
  projects: 'view_page_projects',
  blog: 'view_page_blog',
  gallery: 'view_page_gallery',
  resume: 'view_page_resume',
  contact: 'view_page_contact',
} as const;

export const DEFAULT_GLOBAL_VIEW_OPTIONS: GlobalViewOptions = {
  nav: {
    showAbout: true,
    showStudies: true,
    showCaseStudies: true,
    showKnowledgeHub: true,
    showArticles: true,
    showGallery: true,
    showResume: true,
    showContact: true,
    showCvButton: true,
  },
  hero: {
    showSecondaryCta: true,
    showContactCta: true,
    showResumeLink: true,
    showSocialLinks: true,
    showThemeToggle: true,
    showFocusStrip: true,
  },
  footer: {
    showNavLinks: true,
    showSocialLinks: true,
    showSitemap: true,
    showAdminLink: true,
    showThemeToggle: true,
  },
  pages: {
    projects: {
      enabled: true,
      title: 'Projects & Technical Case Studies',
      subtitle:
        'Sanitized network topologies, RouterOS/IOS configuration patterns, and root-cause troubleshooting guides using RFC 5737 documentation prefixes.',
      layout: 'grid-2',
    },
    blog: {
      enabled: true,
      title: 'Technical Knowledge Hub',
      subtitle:
        'Field notes on BGP troubleshooting, MikroTik RouterOS packet flow, GPON optical budgets, and NOC operations.',
      layout: 'grid-3',
    },
    gallery: {
      enabled: true,
      title: 'Gallery',
      subtitle:
        'Core POP deployments, optical distribution hardware, NOC monitoring setups, and lab infrastructure snapshots managed directly from the Admin CMS.',
      layout: 'grid-3',
    },
    resume: {
      enabled: true,
      title: 'Curriculum Vitae',
      subtitle: 'Recruiter-ready view synchronized with Admin CMS data',
      layout: 'print=1;download=1',
      showPrintButton: true,
      showDownloadButton: true,
    },
    contact: {
      enabled: true,
      title: 'Contact & Hiring Inquiries',
      subtitle:
        'Reach out regarding Network Engineer, ISP Infrastructure, NOC Escalation, or Network Security roles and technical consulting.',
      layout: 'split',
    },
  },
};

export function parseFlagString(raw: string | undefined | null): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  if (!raw) return result;
  for (const part of raw.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [k, v] = trimmed.split('=');
    const key = (k || '').trim();
    const val = (v || '').trim().toLowerCase();
    if (!key) continue;
    if (val === '1' || val === 'true') result[key] = true;
    else if (val === '0' || val === 'false') result[key] = false;
  }
  return result;
}

export function serializeFlagString(flags: Record<string, boolean>): string {
  return Object.entries(flags)
    .map(([k, v]) => `${k}=${v ? '1' : '0'}`)
    .join(';');
}

function readBoolFlag(flags: Record<string, boolean>, key: string, fallback: boolean): boolean {
  return key in flags ? flags[key] : fallback;
}

export function extractGlobalViewOptions(sections: PortfolioSection[]): GlobalViewOptions {
  const byId = new Map(sections.map((s) => [s.id, s]));

  const navDoc = byId.get(VIEW_DOC_IDS.nav);
  const navFlags = parseFlagString(navDoc?.subtitle);

  const heroDoc = byId.get(VIEW_DOC_IDS.hero);
  const heroFlags = parseFlagString(heroDoc?.subtitle);

  const footerDoc = byId.get(VIEW_DOC_IDS.footer);
  const footerFlags = parseFlagString(footerDoc?.subtitle);

  const projectsDoc = byId.get(VIEW_DOC_IDS.projects);
  const blogDoc = byId.get(VIEW_DOC_IDS.blog);
  const galleryDoc = byId.get(VIEW_DOC_IDS.gallery);
  const resumeDoc = byId.get(VIEW_DOC_IDS.resume);
  const resumeFlags = parseFlagString(resumeDoc?.layout);
  const contactDoc = byId.get(VIEW_DOC_IDS.contact);

  const def = DEFAULT_GLOBAL_VIEW_OPTIONS;

  return {
    nav: {
      showAbout: readBoolFlag(navFlags, 'about', def.nav.showAbout),
      showStudies: readBoolFlag(navFlags, 'studies', def.nav.showStudies),
      showCaseStudies: readBoolFlag(navFlags, 'caseStudies', def.nav.showCaseStudies),
      showKnowledgeHub: readBoolFlag(navFlags, 'knowledgeHub', def.nav.showKnowledgeHub),
      showArticles: readBoolFlag(navFlags, 'articles', def.nav.showArticles),
      showGallery: readBoolFlag(navFlags, 'gallery', def.nav.showGallery),
      showResume: readBoolFlag(navFlags, 'resume', def.nav.showResume),
      showContact: readBoolFlag(navFlags, 'contact', def.nav.showContact),
      showCvButton: readBoolFlag(navFlags, 'cvBtn', def.nav.showCvButton),
    },
    hero: {
      showSecondaryCta: readBoolFlag(heroFlags, 'secondaryCta', def.hero.showSecondaryCta),
      showContactCta: readBoolFlag(heroFlags, 'contactCta', def.hero.showContactCta),
      showResumeLink: readBoolFlag(heroFlags, 'resumeLink', def.hero.showResumeLink),
      showSocialLinks: readBoolFlag(heroFlags, 'socialLinks', def.hero.showSocialLinks),
      showThemeToggle: readBoolFlag(heroFlags, 'themeToggle', def.hero.showThemeToggle),
      showFocusStrip: readBoolFlag(heroFlags, 'focusStrip', def.hero.showFocusStrip),
    },
    footer: {
      showNavLinks: readBoolFlag(footerFlags, 'navLinks', def.footer.showNavLinks),
      showSocialLinks: readBoolFlag(footerFlags, 'socialLinks', def.footer.showSocialLinks),
      showSitemap: readBoolFlag(footerFlags, 'sitemap', def.footer.showSitemap),
      showAdminLink: readBoolFlag(footerFlags, 'adminLink', def.footer.showAdminLink),
      showThemeToggle: readBoolFlag(footerFlags, 'themeToggle', def.footer.showThemeToggle),
    },
    pages: {
      projects: {
        enabled: projectsDoc ? Boolean(projectsDoc.enabled) : def.pages.projects.enabled,
        title: projectsDoc?.title?.trim() || def.pages.projects.title,
        subtitle: projectsDoc?.subtitle ?? def.pages.projects.subtitle,
        layout: projectsDoc?.layout || def.pages.projects.layout,
      },
      blog: {
        enabled: blogDoc ? Boolean(blogDoc.enabled) : def.pages.blog.enabled,
        title: blogDoc?.title?.trim() || def.pages.blog.title,
        subtitle: blogDoc?.subtitle ?? def.pages.blog.subtitle,
        layout: blogDoc?.layout || def.pages.blog.layout,
      },
      gallery: {
        enabled: galleryDoc ? Boolean(galleryDoc.enabled) : def.pages.gallery.enabled,
        title: galleryDoc?.title?.trim() || def.pages.gallery.title,
        subtitle: galleryDoc?.subtitle ?? def.pages.gallery.subtitle,
        layout: galleryDoc?.layout || def.pages.gallery.layout,
      },
      resume: {
        enabled: resumeDoc ? Boolean(resumeDoc.enabled) : def.pages.resume.enabled,
        title: resumeDoc?.title?.trim() || def.pages.resume.title,
        subtitle: resumeDoc?.subtitle ?? def.pages.resume.subtitle,
        layout: resumeDoc?.layout || def.pages.resume.layout,
        showPrintButton: readBoolFlag(resumeFlags, 'print', def.pages.resume.showPrintButton),
        showDownloadButton: readBoolFlag(resumeFlags, 'download', def.pages.resume.showDownloadButton),
      },
      contact: {
        enabled: contactDoc ? Boolean(contactDoc.enabled) : def.pages.contact.enabled,
        title: contactDoc?.title?.trim() || def.pages.contact.title,
        subtitle: contactDoc?.subtitle ?? def.pages.contact.subtitle,
        layout: contactDoc?.layout || def.pages.contact.layout,
      },
    },
  };
}

export function buildGlobalViewSectionDocs(options: GlobalViewOptions): PortfolioSection[] {
  return [
    {
      id: VIEW_DOC_IDS.nav,
      key: 'hero',
      title: 'Header & Navigation Controls',
      subtitle: serializeFlagString({
        about: options.nav.showAbout,
        studies: options.nav.showStudies,
        caseStudies: options.nav.showCaseStudies,
        knowledgeHub: options.nav.showKnowledgeHub,
        articles: options.nav.showArticles,
        gallery: options.nav.showGallery,
        resume: options.nav.showResume,
        contact: options.nav.showContact,
        cvBtn: options.nav.showCvButton,
      }).slice(0, 300),
      enabled: true,
      order: 0,
      layout: 'sticky',
    },
    {
      id: VIEW_DOC_IDS.hero,
      key: 'hero',
      title: 'Hero View Options',
      subtitle: serializeFlagString({
        secondaryCta: options.hero.showSecondaryCta,
        contactCta: options.hero.showContactCta,
        resumeLink: options.hero.showResumeLink,
        socialLinks: options.hero.showSocialLinks,
        themeToggle: options.hero.showThemeToggle,
        focusStrip: options.hero.showFocusStrip,
      }).slice(0, 300),
      enabled: true,
      order: 0,
      layout: 'split',
    },
    {
      id: VIEW_DOC_IDS.footer,
      key: 'contact',
      title: 'Footer View Options',
      subtitle: serializeFlagString({
        navLinks: options.footer.showNavLinks,
        socialLinks: options.footer.showSocialLinks,
        sitemap: options.footer.showSitemap,
        adminLink: options.footer.showAdminLink,
        themeToggle: options.footer.showThemeToggle,
      }).slice(0, 300),
      enabled: true,
      order: 0,
      layout: 'standard',
    },
    {
      id: VIEW_DOC_IDS.projects,
      key: 'projects',
      title: (options.pages.projects.title.trim() || DEFAULT_GLOBAL_VIEW_OPTIONS.pages.projects.title).slice(0, 120),
      subtitle: (options.pages.projects.subtitle || '').slice(0, 300),
      enabled: Boolean(options.pages.projects.enabled),
      order: 0,
      layout: (options.pages.projects.layout || 'grid-2').slice(0, 40),
    },
    {
      id: VIEW_DOC_IDS.blog,
      key: 'blog',
      title: (options.pages.blog.title.trim() || DEFAULT_GLOBAL_VIEW_OPTIONS.pages.blog.title).slice(0, 120),
      subtitle: (options.pages.blog.subtitle || '').slice(0, 300),
      enabled: Boolean(options.pages.blog.enabled),
      order: 0,
      layout: (options.pages.blog.layout || 'grid-3').slice(0, 40),
    },
    {
      id: VIEW_DOC_IDS.gallery,
      key: 'about',
      title: (options.pages.gallery.title.trim() || DEFAULT_GLOBAL_VIEW_OPTIONS.pages.gallery.title).slice(0, 120),
      subtitle: (options.pages.gallery.subtitle || '').slice(0, 300),
      enabled: Boolean(options.pages.gallery.enabled),
      order: 0,
      layout: (options.pages.gallery.layout || 'grid-3').slice(0, 40),
    },
    {
      id: VIEW_DOC_IDS.resume,
      key: 'resume',
      title: (options.pages.resume.title.trim() || DEFAULT_GLOBAL_VIEW_OPTIONS.pages.resume.title).slice(0, 120),
      subtitle: (options.pages.resume.subtitle || '').slice(0, 300),
      enabled: Boolean(options.pages.resume.enabled),
      order: 0,
      layout: serializeFlagString({
        print: options.pages.resume.showPrintButton,
        download: options.pages.resume.showDownloadButton,
      }).slice(0, 40),
    },
    {
      id: VIEW_DOC_IDS.contact,
      key: 'contact',
      title: (options.pages.contact.title.trim() || DEFAULT_GLOBAL_VIEW_OPTIONS.pages.contact.title).slice(0, 120),
      subtitle: (options.pages.contact.subtitle || '').slice(0, 300),
      enabled: Boolean(options.pages.contact.enabled),
      order: 0,
      layout: (options.pages.contact.layout || 'split').slice(0, 40),
    },
  ];
}

export function buildFontStack(fontName: string | undefined, fallback: string): string {
  const cleaned = (fontName || '').replace(/['";<>]/g, '').trim();
  if (!cleaned) return fallback;
  return `'${cleaned}', ${fallback}`;
}
