import type {
  AnalyticsEvent,
  BlogPost,
  ContactSubmission,
  PortfolioSection,
  ProjectItem,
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
  return [...sections].sort((a, b) => a.order - b.order);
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
