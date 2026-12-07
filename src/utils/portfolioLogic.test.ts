import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateAnalytics,
  buildResumePdfBytes,
  calculateReadingTime,
  exportSubmissionsToCsv,
  filterBlogPosts,
  filterProjects,
  isSafeExternalUrl,
  slugify,
  sortSections,
  validateSanitizedConfig,
} from './portfolioLogic';
import type { BlogPost, ContactSubmission, PortfolioSection, ProjectItem } from '../types/portfolio';

test('slugify generates clean lowercase URL slugs', () => {
  assert.equal(slugify('BGP Multi-Homed Edge Architecture!'), 'bgp-multi-homed-edge-architecture');
  assert.equal(slugify('   '), 'entry');
});

test('calculateReadingTime bounds and estimates properly', () => {
  assert.equal(calculateReadingTime('short note'), 1);
  const longText = Array.from({ length: 650 }, () => 'packet').join(' ');
  assert.equal(calculateReadingTime(longText), 4);
});

test('isSafeExternalUrl allows safe schemes and blocks XSS URIs', () => {
  assert.equal(isSafeExternalUrl('https://github.com/example'), true);
  assert.equal(isSafeExternalUrl('mailto:neteng@example.org'), true);
  assert.equal(isSafeExternalUrl('/projects/bgp-edge'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeExternalUrl('//evil.example.com'), false);
});

test('validateSanitizedConfig flags private RFC1918 IPs and unredacted secrets', () => {
  const safeCfg = validateSanitizedConfig('add address=192.0.2.1/24 interface=ether1\nset secret="<REDACTED>"');
  assert.equal(safeCfg.safe, true);

  const unsafeCfg = validateSanitizedConfig('add address=192.168.88.1/24\nset password=MySecretPassword123');
  assert.equal(unsafeCfg.safe, false);
  assert.equal(unsafeCfg.warnings.length, 2);
});

test('sortSections orders homepage sections deterministically', () => {
  const sections: PortfolioSection[] = [
    { id: 's2', key: 'projects', title: 'Projects', subtitle: '', enabled: true, order: 4, layout: 'grid' },
    { id: 's1', key: 'hero', title: 'Hero', subtitle: '', enabled: true, order: 1, layout: 'split' },
  ];
  assert.deepEqual(sortSections(sections).map((s) => s.key), ['hero', 'projects']);
});

test('filterProjects filters unpublished drafts, categories, and search queries', () => {
  const projects: ProjectItem[] = [
    {
      id: 'p1',
      slug: 'bgp-edge',
      title: 'Dual-Homed BGP Core',
      category: 'BGP & Routing',
      overview: 'Carrier edge peering with RPKI validation',
      objectives: [],
      technologies: ['FRRouting', 'BGP'],
      implementationSteps: [],
      codeSnippets: [],
      featured: true,
      isPublished: true,
      order: 1,
    },
    {
      id: 'p2',
      slug: 'draft-lab',
      title: 'Internal Draft',
      category: 'BGP & Routing',
      overview: 'Hidden draft',
      objectives: [],
      technologies: ['Cisco IOS'],
      implementationSteps: [],
      codeSnippets: [],
      featured: false,
      isPublished: false,
      order: 2,
    },
  ];
  assert.equal(filterProjects(projects, 'All', '').length, 1);
  assert.equal(filterProjects(projects, 'BGP & Routing', 'rpki').length, 1);
  assert.equal(filterProjects(projects, 'Network Security', '').length, 0);
});

test('filterBlogPosts handles category, tag, and keyword filtering', () => {
  const posts: BlogPost[] = [
    {
      id: 'b1',
      slug: 'mikrotik-fasttrack',
      title: 'MikroTik FastTrack & Queue Tree Interactions',
      excerpt: 'How FastTrack bypasses mangle queues',
      content: 'Detailed packet flow walkthrough...',
      category: 'MikroTik RouterOS',
      tags: ['RouterOS', 'QoS'],
      readingTimeMinutes: 5,
      featured: true,
      isPublished: true,
    },
  ];
  assert.equal(filterBlogPosts(posts, 'MikroTik RouterOS', 'QoS', 'mangle').length, 1);
  assert.equal(filterBlogPosts(posts, 'BGP', 'All', '').length, 0);
});

test('aggregateAnalytics summarizes pageviews, CV downloads, and unread submissions', () => {
  const summary = aggregateAnalytics(
    [
      { id: 'e1', type: 'pageview', path: '/', createdAt: '2026-12-01T10:00:00Z' },
      { id: 'e2', type: 'cv_download', path: '/resume', createdAt: '2026-12-01T11:00:00Z' },
      { id: 'e3', type: 'project_view', path: '/projects/bgp', createdAt: '2026-12-02T09:00:00Z' },
    ],
    [
      { id: 'c1', name: 'Recruiter', email: 'rec@example.com', subject: 'Role', message: 'Hello there!', status: 'unread' },
      { id: 'c2', name: 'Hiring Mgr', email: 'hm@example.com', subject: 'Chat', message: 'Following up!', status: 'read' },
    ]
  );
  assert.equal(summary.totalPageviews, 1);
  assert.equal(summary.cvDownloads, 1);
  assert.equal(summary.projectViews, 1);
  assert.equal(summary.unreadSubmissions, 1);
  assert.equal(summary.dailySeries.length, 2);
});

test('exportSubmissionsToCsv neutralizes CSV formula injection', () => {
  const subs: ContactSubmission[] = [
    {
      id: 'c1',
      name: '=cmd|calc',
      email: 'a@b.com',
      subject: '+SUM(1,2)',
      message: 'Hello network team',
      status: 'unread',
    },
  ];
  const csv = exportSubmissionsToCsv(subs);
  assert.ok(csv.includes('"\'=cmd|calc"'));
  assert.ok(csv.includes('"\'+SUM(1,2)"'));
});

test('buildResumePdfBytes creates a valid PDF header and EOF trailer', () => {
  const bytes = buildResumePdfBytes({
    name: 'Sadhin Datta',
    headline: 'Network Engineer',
    email: 'sadhindatta.techyt@gmail.com',
    location: 'Dhaka, Bangladesh',
    summary: 'ISP routing and switching engineer.',
    skills: ['BGP / OSPF', 'MikroTik RouterOS'],
    experiences: ['Sample ISP — Network Engineer'],
  });
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
});
