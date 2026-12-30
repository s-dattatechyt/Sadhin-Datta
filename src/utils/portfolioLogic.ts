import type {
  AchievementItem,
  AnalyticsEvent,
  BlogPost,
  CertificationItem,
  ContactSubmission,
  CvVersion,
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
    if (a.id === 'sec_certifications' && b.id === 'sec_courses') return -1;
    if (a.id === 'sec_courses' && b.id === 'sec_certifications') return 1;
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
export const LEGACY_FOOTER_TEXT = 'Sadhin Datta — Network Engineer & ISP Infrastructure Portfolio.';
export const DEFAULT_FOOTER_TEXT = 'Sadhin Datta — Network Engineer ISP Infrastructure';
export const DEFAULT_ABOUT_BIO =
  'Support Engineer at One Sky Communications Limited in Dhaka, Bangladesh, specializing in ISP network operations, routing and switching, and MikroTik RouterOS administration. Certified in MTCNA, MTCRE, MTCIPv6E, TP-Link Omada OCNA, and VIGI VCSA with APNIC training in IPv4/IPv6 Internet resource management, hands-on VLAN segmentation, PPPoE subscriber support, DHCP/DNS diagnostics, and GPON OLT optical power verification.';
export const DEFAULT_HEADLINE =
  'Network Engineer | ISP Infrastructure | Routing & Switching | MikroTik RouterOS';
export const DEFAULT_HERO_INTRO =
  'Building dependable LAN/WAN switching, IPv4/IPv6 subnetting, MikroTik RouterOS access gateways, and GPON fiber troubleshooting workflows with disciplined NOC monitoring.';
export const DEFAULT_ABOUT_ROLE = 'Support Engineer (NOC) & Network Infrastructure Engineer';
export const DEFAULT_ABOUT_JOURNEY =
  'Progressed from ISP internship and broadband customer support into Network Operation Center (NOC) infrastructure monitoring, isolating fiber attenuation, PPPoE drops, VLAN misconfigurations, and static/OSPF routing faults at One Sky Communications Limited.';
export const DEFAULT_ABOUT_INTERESTS =
  'IPv4/IPv6 subnetting and SLAAC/DHCPv6 transition, IEEE 802.1Q VLAN segmentation, MikroTik RouterOS queues and firewall hardening, GPON optical link budgets, and APNIC IRR/RPKI fundamentals.';
export const DEFAULT_ABOUT_PHILOSOPHY =
  'Clean documentation, clear subnetting, and reproducible verification steps prevent downtime. Every VLAN, gateway IP, and firewall rule should be straightforward for the next on-call engineer to audit.';
export const DEFAULT_ABOUT_GOALS =
  'Growing in hands-on Network Engineering and ISP Infrastructure roles in Dhaka, Bangladesh and remote operations teams focused on reliable access, switching, and routing.';

const PREVIOUS_SEED_PROFILE_REPLACEMENTS: Array<[keyof SiteSettings, string, string]> = [
  [
    'headline',
    'Network Engineer | ISP Infrastructure | Routing & Switching | Network Security',
    DEFAULT_HEADLINE,
  ],
  [
    'intro',
    'Designing resilient carrier-grade routing, GPON access infrastructure, and observable Linux/MikroTik core networks with zero-downtime change discipline.',
    DEFAULT_HERO_INTRO,
  ],
  [
    'aboutRole',
    'Network & ISP Infrastructure Engineer',
    DEFAULT_ABOUT_ROLE,
  ],
  [
    'aboutJourney',
    'Started in Tier-2 NOC diagnostics isolating fiber attenuation and PPPoE session drops before progressing into BGP multi-homing design, OSPF area segmentation, and automated configuration auditing.',
    DEFAULT_ABOUT_JOURNEY,
  ],
  [
    'aboutInterests',
    'BGP route security (RPKI/ROA), EVPN/VXLAN fabric automation, FTTH optical power budgeting, and open-source Prometheus/LibreNMS observability.',
    DEFAULT_ABOUT_INTERESTS,
  ],
  [
    'aboutPhilosophy',
    'Predictable topologies beat clever workarounds. Every interface, ASN policy, and firewall rule should be documented, verifiable, and safe for the on-call engineer at 03:00.',
    DEFAULT_ABOUT_PHILOSOPHY,
  ],
  [
    'aboutGoals',
    'Seeking physical/on-site Network Engineer and ISP Infrastructure roles in Dhaka, Bangladesh, as well as remote carrier infrastructure opportunities.',
    DEFAULT_ABOUT_GOALS,
  ],
];

export const UPLOADED_CV_URL = '/assets/aistudio/Sadhin_Datta_FlowCV_Resume_2026-12-09__1__b712fb40.pdf';
export const UPLOADED_CV_FILE_NAME = 'Sadhin_Datta_Resume.pdf';
export const UPLOADED_CV_LABEL = 'Sadhin Datta — Network Engineer CV (PDF)';
export const UPLOADED_CV_SIZE_BYTES = 654583;
export const SETTINGS_MIGRATION_CUTOFF_MS = Date.parse('2026-12-07T16:55:00Z');
export const EDITORIAL_MIGRATION_CUTOFF_MS = Date.parse('2026-12-08T15:00:00Z');
export const FOOTER_MIGRATION_CUTOFF_MS = Date.parse('2026-12-09T12:00:00Z');

export function upgradeLegacySiteSettings(
  settings: SiteSettings,
  updatedAtMs?: number | null
): { settings: SiteSettings; migrated: boolean } {
  let migrated = false;
  const next = { ...settings };

  if (
    typeof next.aboutBio === 'string' &&
    /editable\s+sample\s+Network\s+Engineer\s+biography/i.test(next.aboutBio)
  ) {
    next.aboutBio = DEFAULT_ABOUT_BIO;
    migrated = true;
  }

  for (const [field, legacyVal, nextVal] of PREVIOUS_SEED_PROFILE_REPLACEMENTS) {
    if (next[field] === legacyVal) {
      (next as Record<string, unknown>)[field] = nextVal;
      migrated = true;
    }
  }

  if (updatedAtMs == null) {
    return { settings: next, migrated };
  }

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

  if (updatedAtMs < FOOTER_MIGRATION_CUTOFF_MS) {
    if (next.footerText === LEGACY_FOOTER_TEXT) {
      next.footerText = DEFAULT_FOOTER_TEXT;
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

export const PROJECT_CATEGORY_OPTIONS = [
  'ISP Infrastructure',
  'VLAN & Switching',
  'Routing & Failover',
  'MikroTik Configuration',
  'OLT / ONU Management',
  'Network Monitoring',
  'Troubleshooting',
  'Home Lab & Virtualization',
] as const;

export const BLOG_CATEGORY_OPTIONS = [
  'Foundations & IP',
  'Switching & VLANs',
  'MikroTik RouterOS',
  'NOC Operations',
  'Routing & Failover',
  'OLT / ONU Management',
] as const;

const VALID_BAR_COLORS = new Set<SkillBarColor>(['blue', 'yellow', 'green', 'red', 'purple', 'indigo']);

export function formatSkillProgressValue(percentage: number, color: SkillBarColor = 'blue'): string {
  const safePct = Number.isFinite(percentage) ? Math.max(0, Math.min(100, Math.round(percentage))) : 75;
  const safeColor: SkillBarColor = VALID_BAR_COLORS.has(color) ? color : 'blue';
  return `${safePct}% | ${safeColor}`;
}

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

export const LEGACY_HYBRID_SEED_CERT_IDS = new Set([
  'cert_mtcipv6e',
  'cert_mtcna',
  'cert_mtcre',
  'cert_security_plus',
  'cert_rhcsa',
]);

export const PREVIOUS_DEFAULT_SKILL_IDS = new Set([
  'sk_cap_networking',
  'sk_cap_cybersecurity',
  'sk_cap_sysadmin',
  'sk_bar_routing',
  'sk_bar_switching',
  'sk_bar_firewalling',
  'sk_bar_web_proxy',
  'sk_bar_mail_security',
  'sk_bar_email_encryption',
  'sk_bar_windows_server',
  'sk_bar_linux_server',
  'sk_bar_load_balancer',
  'sk_bar_virtualization',
]);

export const LEGACY_SAMPLE_PROJECT_IDS = new Set([
  'proj_bgp_edge',
  'proj_gpon_olt',
  'proj_mikrotik_bras',
  'proj_monitoring_stack',
]);

export const LEGACY_SAMPLE_ACHIEVEMENT_IDS = new Set([
  'ach_sample_1',
  'ach_sample_2',
]);

export const LEGACY_SAMPLE_BLOG_IDS = new Set([
  'post_bgp_flaps',
  'post_mikrotik_fasttrack',
  'post_gpon_optical',
]);

export const LEGACY_SAMPLE_GALLERY_IDS = new Set([
  'gal_core_rack',
  'gal_olt_ftth',
  'gal_noc_workbench',
]);

export function isLegacySeedSkills(skills: Pick<SkillItem, 'id'>[]): boolean {
  if (skills.length === 0) return false;
  if (skills.every((s) => LEGACY_SEED_SKILL_IDS.has(s.id))) return true;
  const hasPreviousDefault = skills.some(
    (s) => s.id === 'sk_cap_cybersecurity' || s.id === 'sk_bar_firewalling'
  );
  return hasPreviousDefault && skills.every((s) => PREVIOUS_DEFAULT_SKILL_IDS.has(s.id));
}

export function isLegacySeedCertifications(certs: Pick<CertificationItem, 'id'>[]): boolean {
  if (certs.length === 0) return false;
  if (certs.every((c) => LEGACY_SEED_CERT_IDS.has(c.id))) return true;
  const hasRemovedSamplePair = certs.some(
    (c) => c.id === 'cert_security_plus' || c.id === 'cert_rhcsa'
  );
  return hasRemovedSamplePair && certs.every((c) => LEGACY_HYBRID_SEED_CERT_IDS.has(c.id));
}

export function isLegacySeedProjects(projects: Pick<ProjectItem, 'id' | 'isSample'>[]): boolean {
  return (
    projects.length > 0 &&
    projects.every((p) => LEGACY_SAMPLE_PROJECT_IDS.has(p.id) && p.isSample === true)
  );
}

export function isLegacySeedAchievements(
  achievements: Pick<AchievementItem, 'id' | 'isSample'>[]
): boolean {
  return (
    achievements.length > 0 &&
    achievements.every((a) => LEGACY_SAMPLE_ACHIEVEMENT_IDS.has(a.id) && a.isSample === true)
  );
}

export function isLegacySeedBlogPosts(posts: Pick<BlogPost, 'id' | 'isSample'>[]): boolean {
  return (
    posts.length > 0 &&
    posts.every((p) => LEGACY_SAMPLE_BLOG_IDS.has(p.id) && p.isSample === true)
  );
}

export function isLegacySeedGallery(items: Pick<GalleryItem, 'id' | 'isSample'>[]): boolean {
  return (
    items.length > 0 &&
    items.every((g) => LEGACY_SAMPLE_GALLERY_IDS.has(g.id) && g.isSample === true)
  );
}

export function upgradeLegacyCvVersions(cvs: CvVersion[]): {
  cvVersions: CvVersion[];
  upgradedCv: CvVersion | null;
} {
  let upgradedCv: CvVersion | null = null;
  const cvVersions = cvs.map((cv) => {
    if (cv.id === 'cv_default_template' && cv.fileUrl === '/api/cv/generate-pdf') {
      upgradedCv = {
        ...cv,
        label: UPLOADED_CV_LABEL,
        fileName: UPLOADED_CV_FILE_NAME,
        fileUrl: UPLOADED_CV_URL,
        fileSizeBytes: UPLOADED_CV_SIZE_BYTES,
      };
      return upgradedCv;
    }
    return cv;
  });
  return { cvVersions, upgradedCv };
}

export const DEFAULT_MY_SKILLS_SECTION: PortfolioSection = {
  id: 'sec_my_skills',
  key: 'skills',
  title: 'My Skills',
  subtitle: 'Core basic-to-medium networking skills and hands-on operational proficiency.',
  enabled: true,
  order: 4,
  layout: 'cards',
};

export const DEFAULT_COURSES_SECTION: PortfolioSection = {
  id: 'sec_courses',
  key: 'courses',
  title: 'Professional Courses',
  subtitle: 'Structured vendor training, routing labs, and leadership programs',
  enabled: true,
  order: 8,
  layout: 'grid',
};

export const DEFAULT_CONTACT_SECTION_TITLE = 'Get in touch';
export const DEFAULT_CONTACT_SECTION_SUBTITLE =
  'Looking for a secure network architecture or need IT consultation?';
export const LEGACY_CONTACT_SECTION_SUBTITLE =
  'Direct recruiter and hiring manager inquiry channel';

export function upgradeLegacySections(sections: PortfolioSection[]): {
  sections: PortfolioSection[];
  upgradedCertSection: PortfolioSection | null;
  upgradedContactSection: PortfolioSection | null;
  addedMySkillsSection: PortfolioSection | null;
  addedCoursesSection: PortfolioSection | null;
} {
  let upgradedCertSection: PortfolioSection | null = null;
  let upgradedContactSection: PortfolioSection | null = null;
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
    if (
      sec.id === 'sec_contact' &&
      (sec.title === 'Contact' ||
        sec.title === 'Contact & Hiring Inquiries' ||
        sec.subtitle === LEGACY_CONTACT_SECTION_SUBTITLE)
    ) {
      const nextTitle =
        sec.title === 'Contact' || sec.title === 'Contact & Hiring Inquiries'
          ? DEFAULT_CONTACT_SECTION_TITLE
          : sec.title;
      const nextSubtitle =
        sec.subtitle === LEGACY_CONTACT_SECTION_SUBTITLE || !sec.subtitle.trim()
          ? DEFAULT_CONTACT_SECTION_SUBTITLE
          : sec.subtitle;
      upgradedContactSection = {
        ...sec,
        title: nextTitle,
        subtitle: nextSubtitle,
      };
      return upgradedContactSection;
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

  let addedCoursesSection: PortfolioSection | null = null;
  const hasCoursesSection = next.some((sec) => sec.id === 'sec_courses');
  const certSection = next.find((sec) => sec.key === 'certifications');
  if (!hasCoursesSection && next.some(isHomepageSection)) {
    addedCoursesSection = {
      ...DEFAULT_COURSES_SECTION,
      order: certSection ? certSection.order : DEFAULT_COURSES_SECTION.order,
    };
    next.push(addedCoursesSection);
  }

  return {
    sections: sortSections(next),
    upgradedCertSection,
    upgradedContactSection,
    addedMySkillsSection,
    addedCoursesSection,
  };
}

export const VIEW_DOC_IDS = {
  nav: 'view_nav_controls',
  hero: 'view_hero_controls',
  footer: 'view_footer_controls',
  projects: 'view_page_projects',
  blog: 'view_page_blog',
  labs: 'view_page_labs',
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
    showLabs: true,
    showGallery: true,
    showResume: true,
    showContact: true,
    showCvButton: false,
  },
  hero: {
    showSecondaryCta: true,
    showContactCta: true,
    showResumeLink: true,
    showSocialLinks: true,
    showThemeToggle: true,
    showFocusStrip: true,
    showConnectBar: true,
  },
  footer: {
    showNavLinks: true,
    showSocialLinks: true,
    showSitemap: false,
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
        'Practical field guides on IPv4 subnetting, 802.1Q VLANs, PPPoE MTU/MSS tuning, GPON optical budgets, and NOC triage.',
      layout: 'grid-3',
    },
    labs: {
      enabled: true,
      title: 'Networking LABs',
      subtitle:
        'Basic to medium hands-on lab modules covering IPv4 subnetting, VLAN switching, static & OSPF routing, and MikroTik PPPoE/NAT gateways.',
      layout: 'grid-2',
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
      title: DEFAULT_CONTACT_SECTION_TITLE,
      subtitle: DEFAULT_CONTACT_SECTION_SUBTITLE,
      layout: 'details=1;form=1',
      showDetails: true,
      showForm: true,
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
  const labsDoc = byId.get(VIEW_DOC_IDS.labs);
  const galleryDoc = byId.get(VIEW_DOC_IDS.gallery);
  const resumeDoc = byId.get(VIEW_DOC_IDS.resume);
  const resumeFlags = parseFlagString(resumeDoc?.layout);
  const contactDoc = byId.get(VIEW_DOC_IDS.contact);
  const contactFlags = parseFlagString(contactDoc?.layout);

  const def = DEFAULT_GLOBAL_VIEW_OPTIONS;

  return {
    nav: {
      showAbout: readBoolFlag(navFlags, 'about', def.nav.showAbout),
      showStudies: readBoolFlag(navFlags, 'studies', def.nav.showStudies),
      showCaseStudies: readBoolFlag(navFlags, 'caseStudies', def.nav.showCaseStudies),
      showKnowledgeHub: readBoolFlag(navFlags, 'knowledgeHub', def.nav.showKnowledgeHub),
      showArticles: readBoolFlag(navFlags, 'articles', def.nav.showArticles),
      showLabs: readBoolFlag(navFlags, 'labs', def.nav.showLabs),
      showGallery: readBoolFlag(navFlags, 'gallery', def.nav.showGallery),
      showResume: readBoolFlag(navFlags, 'resume', def.nav.showResume),
      showContact: readBoolFlag(navFlags, 'contact', def.nav.showContact),
      showCvButton: 'cvBtnV2' in navFlags ? navFlags.cvBtnV2 : def.nav.showCvButton,
    },
    hero: {
      showSecondaryCta: readBoolFlag(heroFlags, 'secondaryCta', def.hero.showSecondaryCta),
      showContactCta: readBoolFlag(heroFlags, 'contactCta', def.hero.showContactCta),
      showResumeLink: readBoolFlag(heroFlags, 'resumeLink', def.hero.showResumeLink),
      showSocialLinks: readBoolFlag(heroFlags, 'socialLinks', def.hero.showSocialLinks),
      showThemeToggle: readBoolFlag(heroFlags, 'themeToggle', def.hero.showThemeToggle),
      showFocusStrip: readBoolFlag(heroFlags, 'focusStrip', def.hero.showFocusStrip),
      showConnectBar: readBoolFlag(heroFlags, 'connectBar', def.hero.showConnectBar),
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
      labs: {
        enabled: labsDoc ? Boolean(labsDoc.enabled) : def.pages.labs.enabled,
        title: labsDoc?.title?.trim() || def.pages.labs.title,
        subtitle:
          labsDoc?.subtitle ===
          'Beginner-friendly hands-on lab models covering IPv4 subnetting, VLAN switching, static routing, and MikroTik NAT & DHCP fundamentals.'
            ? def.pages.labs.subtitle
            : (labsDoc?.subtitle ?? def.pages.labs.subtitle),
        layout: labsDoc?.layout || def.pages.labs.layout,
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
        title:
          !contactDoc?.title?.trim() ||
          contactDoc.title.trim() === 'Contact' ||
          contactDoc.title.trim() === 'Contact & Hiring Inquiries'
            ? def.pages.contact.title
            : contactDoc.title.trim(),
        subtitle:
          contactDoc?.subtitle === LEGACY_CONTACT_SECTION_SUBTITLE ||
          contactDoc?.subtitle ===
            'Reach out regarding Network Engineer, ISP Infrastructure, NOC Support, or Routing & Switching roles and technical consulting.' ||
          contactDoc?.subtitle ===
            'Reach out regarding Network Engineer, ISP Infrastructure, NOC Escalation, or Network Security roles and technical consulting.' ||
          contactDoc?.subtitle ===
            'Reach out regarding Network Engineer, ISP Infrastructure, or Network Security roles and technical consulting.'
            ? def.pages.contact.subtitle
            : (contactDoc?.subtitle ?? def.pages.contact.subtitle),
        layout: contactDoc?.layout || def.pages.contact.layout,
        showDetails: readBoolFlag(contactFlags, 'details', def.pages.contact.showDetails),
        showForm: readBoolFlag(contactFlags, 'form', def.pages.contact.showForm),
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
        labs: options.nav.showLabs,
        gallery: options.nav.showGallery,
        resume: options.nav.showResume,
        contact: options.nav.showContact,
        cvBtn: options.nav.showCvButton,
        cvBtnV2: options.nav.showCvButton,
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
        connectBar: options.hero.showConnectBar,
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
      id: VIEW_DOC_IDS.labs,
      key: 'projects',
      title: (options.pages.labs.title.trim() || DEFAULT_GLOBAL_VIEW_OPTIONS.pages.labs.title).slice(0, 120),
      subtitle: (options.pages.labs.subtitle || '').slice(0, 300),
      enabled: Boolean(options.pages.labs.enabled),
      order: 0,
      layout: (options.pages.labs.layout || 'grid-2').slice(0, 40),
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
      layout: serializeFlagString({
        details: options.pages.contact.showDetails,
        form: options.pages.contact.showForm,
      }).slice(0, 40),
    },
  ];
}

export function buildFontStack(fontName: string | undefined, fallback: string): string {
  const cleaned = (fontName || '').replace(/['";<>]/g, '').trim();
  if (!cleaned) return fallback;
  return `'${cleaned}', ${fallback}`;
}

export interface SubnetLabResult {
  valid: boolean;
  error?: string;
  cidr: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstUsableHost: string;
  lastUsableHost: string;
  totalAddresses: number;
  usableHosts: number;
}

function intToIpv4(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

export function calculateSubnetLabInfo(ipInput: string, cidrInput: number): SubnetLabResult | null {
  const parts = ipInput.trim().split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p))) {
    return null;
  }
  const octets = parts.map((p) => Number(p));
  if (octets.some((o) => o < 0 || o > 255)) {
    return null;
  }
  if (!Number.isInteger(cidrInput) || cidrInput < 0 || cidrInput > 32) {
    return null;
  }

  const ipInt =
    (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
  const maskInt = cidrInput === 0 ? 0 : ((0xffffffff << (32 - cidrInput)) >>> 0);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - cidrInput);

  let usableHosts = 0;
  let firstHostInt = networkInt;
  let lastHostInt = broadcastInt;

  if (cidrInput === 32) {
    usableHosts = 1;
    firstHostInt = networkInt;
    lastHostInt = networkInt;
  } else if (cidrInput === 31) {
    usableHosts = 2;
    firstHostInt = networkInt;
    lastHostInt = broadcastInt;
  } else {
    usableHosts = Math.max(0, totalAddresses - 2);
    firstHostInt = (networkInt + 1) >>> 0;
    lastHostInt = (broadcastInt - 1) >>> 0;
  }

  return {
    valid: true,
    cidr: cidrInput,
    subnetMask: intToIpv4(maskInt),
    wildcardMask: intToIpv4(wildcardInt),
    networkAddress: intToIpv4(networkInt),
    broadcastAddress: intToIpv4(broadcastInt),
    firstUsableHost: intToIpv4(firstHostInt),
    lastUsableHost: intToIpv4(lastHostInt),
    totalAddresses,
    usableHosts,
  };
}

export const DEFAULT_CERTIFICATION_LOGOS: Record<string, string> = {
  MTCIPV6E: '/assets/aistudio/mtcipv6e-logo_dc894bc4.png',
  MTCRE: '/assets/aistudio/mtcre-logo_3c126139.png',
  MTCNA: '/assets/aistudio/mtcna-logo_7e8d5411.png',
  OCNA: '/assets/aistudio/ocna-rs-badge.png',
  VCSA: '/assets/aistudio/vigi-vcsa-badge.png',
  APNIC: '/assets/aistudio/apnic-irm-logo.png',
  ASPIRE: '/assets/aistudio/image_148ae393.png',
};

export function resolveCertificationLogo(
  cert: Pick<CertificationItem, 'name' | 'certificateAssetUrl'>
): string {
  const custom = (cert.certificateAssetUrl || '').trim();
  if (custom) return custom;
  const upper = (cert.name || '').toUpperCase();
  if (upper.includes('MTCIPV6E')) return DEFAULT_CERTIFICATION_LOGOS.MTCIPV6E;
  if (upper.includes('MTCRE')) return DEFAULT_CERTIFICATION_LOGOS.MTCRE;
  if (upper.includes('MTCNA')) return DEFAULT_CERTIFICATION_LOGOS.MTCNA;
  if (upper.includes('OCNA') || upper.includes('OMADA')) return DEFAULT_CERTIFICATION_LOGOS.OCNA;
  if (upper.includes('VCSA') || upper.includes('VIGI')) return DEFAULT_CERTIFICATION_LOGOS.VCSA;
  if (upper.includes('APNIC') || upper.includes('INTERNET RESOURCE MANAGEMENT')) {
    return DEFAULT_CERTIFICATION_LOGOS.APNIC;
  }
  if (upper.includes('ASPIRE')) return DEFAULT_CERTIFICATION_LOGOS.ASPIRE;
  return '';
}
