import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateAnalytics,
  BLOG_CATEGORY_OPTIONS,
  buildFontStack,
  buildGlobalViewSectionDocs,
  buildResumePdfBytes,
  calculateReadingTime,
  calculateSubnetLabInfo,
  DEFAULT_ABOUT_BIO,
  DEFAULT_GLOBAL_VIEW_OPTIONS,
  exportSubmissionsToCsv,
  extractGlobalViewOptions,
  filterBlogPosts,
  filterGalleryItems,
  filterProjects,
  formatExperiencePeriod,
  formatFirebaseAuthError,
  formatSkillProgressValue,
  formatSkillSummaryLine,
  getMainPageSections,
  isHomepageSection,
  isLegacySeedAchievements,
  isLegacySeedBlogPosts,
  isLegacySeedCertifications,
  isLegacySeedGallery,
  isLegacySeedProjects,
  isLegacySeedSkills,
  isSafeExternalUrl,
  parseCertificationParts,
  parseFlagString,
  parseSkillProgress,
  parseSkillTags,
  PROJECT_CATEGORY_OPTIONS,
  resolveCertificationLogo,
  serializeFlagString,
  slugify,
  sortSections,
  splitSampleTokens,
  stripViteClientHmrConnect,
  upgradeLegacyCvVersions,
  upgradeLegacySections,
  upgradeLegacySiteSettings,
  UPLOADED_CV_FILE_NAME,
  UPLOADED_CV_SIZE_BYTES,
  UPLOADED_CV_URL,
  validateSanitizedConfig,
} from './portfolioLogic';
import type { BlogPost, ContactSubmission, CvVersion, GalleryItem, PortfolioSection, ProjectItem, SiteSettings } from '../types/portfolio';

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

test('getMainPageSections excludes projects and blog even when enabled', () => {
  const sections: PortfolioSection[] = [
    { id: 's1', key: 'hero', title: 'Hero', subtitle: '', enabled: true, order: 1, layout: 'split' },
    { id: 's2', key: 'projects', title: 'Technical Case Studies', subtitle: '', enabled: true, order: 2, layout: 'cards' },
    { id: 's3', key: 'blog', title: 'Knowledge Hub', subtitle: '', enabled: true, order: 3, layout: 'cards' },
    { id: 's4', key: 'contact', title: 'Contact', subtitle: '', enabled: true, order: 4, layout: 'split' },
  ];
  assert.deepEqual(getMainPageSections(sections).map((s) => s.key), ['hero', 'contact']);
});

test('splitSampleTokens highlights sample words case-insensitively without partial-word matches', () => {
  assert.deepEqual(splitSampleTokens(''), []);
  assert.deepEqual(splitSampleTokens('Credential ID: SAMPLE-CREDENTIAL-ID'), [
    { text: 'Credential ID: ', isSampleWord: false },
    { text: 'SAMPLE', isSampleWord: true },
    { text: '-CREDENTIAL-ID', isSampleWord: false },
  ]);
  assert.deepEqual(splitSampleTokens('This is a sample text with sampler untouched'), [
    { text: 'This is a ', isSampleWord: false },
    { text: 'sample', isSampleWord: true },
    { text: ' text with sampler untouched', isSampleWord: false },
  ]);
});

test('upgradeLegacySiteSettings upgrades pre-cutoff legacy contactEmail and availability while respecting post-cutoff edits', () => {
  const base: SiteSettings = {
    id: 'global',
    siteName: 'Sadhin Datta',
    personalName: 'Sadhin Datta',
    headline: 'Network Engineer',
    intro: 'Intro',
    aboutBio: 'Bio',
    aboutRole: 'Role',
    aboutJourney: '',
    aboutInterests: '',
    aboutPhilosophy: '',
    aboutGoals: '',
    location: 'Dhaka, Bangladesh',
    availability: 'Available for On-Site Roles in Dhaka, Bangladesh',
    profileImageUrl: '/img.png',
    logoUrl: '',
    faviconUrl: '',
    primaryColor: '#2563EB',
    secondaryColor: '#0F172A',
    fontHeading: 'Plus Jakarta Sans',
    fontBody: 'DM Sans',
    defaultTheme: 'light',
    contactEmail: 'sadhindatta.techyt@gmail.com',
    linkedinUrl: '',
    githubUrl: '',
    websiteUrl: '',
    footerText: '',
    seoTitle: '',
    seoDescription: '',
    ogImageUrl: '',
    heroPrimaryCtaLabel: 'Download CV',
    heroSecondaryCtaLabel: 'Explore Projects',
    sampleModeNotice: '',
  };

  const preCutoff = Date.parse('2026-12-07T16:52:39Z');
  const upgraded = upgradeLegacySiteSettings(
    {
      ...base,
      profileImageUrl: '/assets/aistudio/Formal_Passport_Portrait_c5a35d22.png',
      heroShowPhoto: false,
    },
    preCutoff
  );
  assert.equal(upgraded.migrated, true);
  assert.equal(upgraded.settings.contactEmail, 'sadhindatta999@gmail.com');
  assert.equal(
    upgraded.settings.availability,
    'Available for On-Site Roles in Dhaka, Bangladesh and Remote Sites'
  );
  assert.equal(
    upgraded.settings.profileImageUrl,
    '/assets/aistudio/midnight_editorial_portrait.jpg'
  );
  assert.equal(upgraded.settings.heroShowPhoto, true);

  const postCutoffLegacyEditorial = Date.parse('2026-12-08T08:00:00Z');
  const editorialUpgraded = upgradeLegacySiteSettings(
    {
      ...base,
      profileImageUrl: '/assets/aistudio/Formal_Passport_Portrait_c5a35d22.png',
    },
    postCutoffLegacyEditorial
  );
  assert.equal(editorialUpgraded.migrated, true);
  assert.equal(editorialUpgraded.settings.contactEmail, 'sadhindatta.techyt@gmail.com');
  assert.equal(
    editorialUpgraded.settings.profileImageUrl,
    '/assets/aistudio/midnight_editorial_portrait.jpg'
  );
  assert.equal(editorialUpgraded.settings.heroShowPhoto, true);

  const postEditorialCutoff = Date.parse('2026-12-08T15:30:00Z');
  const untouched = upgradeLegacySiteSettings(
    {
      ...base,
      profileImageUrl: '/assets/aistudio/Formal_Passport_Portrait_c5a35d22.png',
      heroShowPhoto: false,
    },
    postEditorialCutoff
  );
  assert.equal(untouched.migrated, false);
  assert.equal(untouched.settings.contactEmail, 'sadhindatta.techyt@gmail.com');
  assert.equal(
    untouched.settings.profileImageUrl,
    '/assets/aistudio/Formal_Passport_Portrait_c5a35d22.png'
  );
  assert.equal(untouched.settings.heroShowPhoto, false);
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
    email: 'sadhindatta999@gmail.com',
    location: 'Dhaka, Bangladesh',
    summary: 'ISP routing and switching engineer.',
    skills: ['BGP / OSPF', 'MikroTik RouterOS'],
    experiences: ['Sample ISP — Network Engineer'],
  });
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
});

test('filterGalleryItems excludes unpublished items, filters by category, and sorts by order', () => {
  const items: GalleryItem[] = [
    {
      id: 'g2',
      title: 'OLT Cabinet',
      category: 'FTTH',
      imageUrl: '/olt.jpg',
      isPublished: true,
      order: 2,
    },
    {
      id: 'g1',
      title: 'Core POP',
      category: 'Core',
      imageUrl: '/pop.jpg',
      isPublished: true,
      order: 1,
    },
    {
      id: 'g3',
      title: 'Hidden Draft',
      category: 'Core',
      imageUrl: '/draft.jpg',
      isPublished: false,
      order: 0,
    },
  ];
  assert.deepEqual(
    filterGalleryItems(items, 'All').map((i) => i.id),
    ['g1', 'g2']
  );
  assert.deepEqual(
    filterGalleryItems(items, 'Core').map((i) => i.id),
    ['g1']
  );
});

test('formatFirebaseAuthError maps Firebase auth codes and message-embedded codes cleanly', () => {
  assert.match(
    formatFirebaseAuthError({ code: 'auth/popup-closed-by-user', message: 'Firebase: Error (auth/popup-closed-by-user).' }),
    /popup was closed before finishing/i
  );
  assert.match(
    formatFirebaseAuthError(new Error('Firebase: Error (auth/popup-blocked).')),
    /blocked by your browser/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/cancelled-popup-request' }),
    /already open/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/unauthorized-domain' }),
    /Authorized domains/i
  );
  assert.equal(formatFirebaseAuthError(new Error('Custom error')), 'Custom error');
});

test('stripViteClientHmrConnect removes transport.connect and WebSocket instantiations cleanly', () => {
  const sample = `
let bundledDevClient;
transport.connect(createHMRHandler(handleMessage));
const ws = new WebSocket("ws://localhost:24678", "vite-hmr");
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`;
  const patched = stripViteClientHmrConnect(sample);
  assert.equal(patched.includes('transport.connect('), false);
  assert.equal(patched.includes('new WebSocket('), false);
  assert.ok(patched.includes('export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };'));
});

test('formatExperiencePeriod formats standard and parenthetical ranges without duplicating Present', () => {
  assert.equal(
    formatExperiencePeriod({ startDate: '2025 (July - Present)', endDate: '', isCurrent: true }),
    '2025 (July - Present)'
  );
  assert.equal(
    formatExperiencePeriod({ startDate: '2025 (January - June)', endDate: '', isCurrent: false }),
    '2025 (January - June)'
  );
  assert.equal(
    formatExperiencePeriod({ startDate: '2023-03', endDate: '2025-01', isCurrent: false }),
    '2023-03 — 2025-01'
  );
  assert.equal(
    formatExperiencePeriod({ startDate: '2024-06', endDate: '', isCurrent: true }),
    '2024-06 — Present'
  );
});

test('parseSkillProgress extracts percentage and bar color cleanly and returns null for capability domains', () => {
  assert.deepEqual(
    parseSkillProgress({ category: 'My Skills', tools: '90% | yellow', description: '' }),
    { percentage: 90, color: 'yellow' }
  );
  assert.deepEqual(
    parseSkillProgress({ category: 'My Skills', tools: '120% | purple', description: '' }),
    { percentage: 100, color: 'purple' }
  );
  assert.deepEqual(
    parseSkillProgress({ category: 'My Skills', tools: '', description: 'Linux proficiency 65%' }),
    { percentage: 65, color: 'blue' }
  );
  assert.equal(
    parseSkillProgress({ category: 'Capability Domain', tools: 'Cisco IOS, VLANs', description: '' }),
    null
  );
});

test('parseSkillTags and formatSkillSummaryLine handle capability domains and progress skills', () => {
  assert.deepEqual(parseSkillTags({ tools: 'Cisco IOS, OSPF/BGP, Wireshark' }), [
    'Cisco IOS',
    'OSPF/BGP',
    'Wireshark',
  ]);
  assert.deepEqual(
    formatSkillSummaryLine({
      name: 'Routing',
      category: 'My Skills',
      tools: '90% | blue',
      description: 'Enterprise routing',
    }),
    { label: 'Routing', detail: '90%' }
  );
  assert.deepEqual(
    formatSkillSummaryLine({
      name: 'Networking',
      category: 'Capability Domain',
      tools: 'Cisco IOS, VLANs',
      description: 'Core networking',
    }),
    { label: 'Networking', detail: 'Cisco IOS, VLANs' }
  );
});

test('parseCertificationParts splits short code and full title', () => {
  assert.deepEqual(parseCertificationParts({ name: 'MTCIPv6E — MikroTik Certified IPv6 Engineer' }), {
    code: 'MTCIPv6E',
    fullTitle: 'MikroTik Certified IPv6 Engineer',
  });
  assert.deepEqual(parseCertificationParts({ name: 'Security+ - CompTIA Security+' }), {
    code: 'Security+',
    fullTitle: 'CompTIA Security+',
  });
  assert.deepEqual(parseCertificationParts({ name: 'Cisco CCNA' }), {
    code: 'Cisco CCNA',
    fullTitle: '',
  });
});

test('isLegacySeedSkills and isLegacySeedCertifications identify legacy sample collections only', () => {
  assert.equal(isLegacySeedSkills([{ id: 'sk_routing_switching' }, { id: 'sk_isp_ops' }]), true);
  assert.equal(isLegacySeedSkills([{ id: 'sk_cap_networking' }]), false);
  assert.equal(isLegacySeedSkills([{ id: 'sk_routing_switching' }, { id: 'sk_custom_1' }]), false);

  assert.equal(isLegacySeedCertifications([{ id: 'cert_sample_1' }, { id: 'train_sample_1' }]), true);
  assert.equal(
    isLegacySeedCertifications([
      { id: 'cert_mtcipv6e' },
      { id: 'cert_mtcna' },
      { id: 'cert_mtcre' },
      { id: 'cert_security_plus' },
      { id: 'cert_rhcsa' },
    ]),
    true
  );
  assert.equal(isLegacySeedCertifications([{ id: 'cert_mtcipv6e' }]), false);
  assert.equal(isLegacySeedCertifications([{ id: 'cert_security_plus' }, { id: 'cert_custom_1' }]), false);
  assert.equal(isLegacySeedCertifications([{ id: 'cert_sample_1' }, { id: 'cert_custom_1' }]), false);
});

test('upgradeLegacySections updates legacy Certifications & Training heading and injects sec_courses cleanly', () => {
  const legacySections: PortfolioSection[] = [
    { id: 'sec_certifications', key: 'certifications', title: 'Certifications & Training', subtitle: 'Formal credentials and technical workshops', enabled: true, order: 6, layout: 'split' },
    { id: 'sec_education', key: 'education', title: 'Education', subtitle: '', enabled: true, order: 7, layout: 'list' },
  ];
  const upgraded = upgradeLegacySections(legacySections);
  assert.equal(upgraded.sections[0].title, 'Professional Certifications');
  assert.ok(upgraded.upgradedCertSection !== null);
  assert.ok(upgraded.addedCoursesSection !== null);
  assert.deepEqual(
    upgraded.sections.map((s) => s.id),
    ['sec_certifications', 'sec_courses', 'sec_education']
  );

  const customSections: PortfolioSection[] = [
    { id: 'sec_certifications', key: 'certifications', title: 'Vendor Credentials', subtitle: 'Custom', enabled: true, order: 6, layout: 'grid' },
    { id: 'sec_courses', key: 'courses', title: 'Professional Courses', subtitle: 'Courses', enabled: true, order: 7, layout: 'grid' },
  ];
  const untouched = upgradeLegacySections(customSections);
  assert.equal(untouched.sections[0].title, 'Vendor Credentials');
  assert.equal(untouched.upgradedCertSection, null);
  assert.equal(untouched.addedCoursesSection, null);
});

test('isHomepageSection and getMainPageSections exclude view_* config records along with projects and blog', () => {
  const sections: PortfolioSection[] = [
    { id: 'view_nav_controls', key: 'hero', title: 'Header', subtitle: 'about=1', enabled: true, order: 0, layout: 'sticky' },
    { id: 'sec_hero', key: 'hero', title: 'Hero', subtitle: '', enabled: true, order: 1, layout: 'split' },
    { id: 'sec_projects', key: 'projects', title: 'Case Studies', subtitle: '', enabled: true, order: 2, layout: 'cards' },
    { id: 'sec_blog', key: 'blog', title: 'Knowledge Hub', subtitle: '', enabled: true, order: 3, layout: 'cards' },
    { id: 'sec_contact', key: 'contact', title: 'Contact', subtitle: '', enabled: true, order: 4, layout: 'split' },
  ];
  assert.equal(isHomepageSection(sections[0]), false);
  assert.deepEqual(
    getMainPageSections(sections).map((s) => s.id),
    ['sec_hero', 'sec_contact']
  );
});

test('parseFlagString and serializeFlagString round-trip boolean flags safely', () => {
  const raw = 'about=1;studies=0;gallery=true;resume=false;invalid=';
  const parsed = parseFlagString(raw);
  assert.deepEqual(parsed, {
    about: true,
    studies: false,
    gallery: true,
    resume: false,
  });
  const encoded = serializeFlagString({ about: true, studies: false });
  assert.equal(encoded, 'about=1;studies=0');
});

test('extractGlobalViewOptions and buildGlobalViewSectionDocs round-trip cleanly within Firestore bounds', () => {
  const defaults = extractGlobalViewOptions([]);
  assert.equal(defaults.nav.showGallery, true);
  assert.equal(defaults.pages.gallery.title, DEFAULT_GLOBAL_VIEW_OPTIONS.pages.gallery.title);

  const customized = structuredClone(defaults);
  assert.equal(defaults.hero.showConnectBar, true);
  customized.nav.showGallery = false;
  customized.hero.showFocusStrip = false;
  customized.hero.showConnectBar = false;
  customized.footer.showAdminLink = false;
  customized.pages.gallery.enabled = false;
  customized.pages.gallery.title = 'Infrastructure Photos';
  customized.pages.gallery.layout = 'grid-2';
  customized.pages.resume.showPrintButton = false;

  const docs = buildGlobalViewSectionDocs(customized);
  for (const d of docs) {
    assert.ok(d.id.startsWith('view_'));
    assert.ok(d.title.length >= 1 && d.title.length <= 120);
    assert.ok(d.subtitle.length <= 300);
    assert.ok(d.layout.length <= 40);
    assert.ok(d.order >= 0 && d.order <= 100);
  }

  const rehydrated = extractGlobalViewOptions(docs);
  assert.equal(rehydrated.nav.showGallery, false);
  assert.equal(rehydrated.hero.showFocusStrip, false);
  assert.equal(rehydrated.hero.showConnectBar, false);
  assert.equal(rehydrated.footer.showAdminLink, false);
  assert.equal(rehydrated.pages.gallery.enabled, false);
  assert.equal(rehydrated.pages.gallery.title, 'Infrastructure Photos');
  assert.equal(rehydrated.pages.gallery.layout, 'grid-2');
  assert.equal(rehydrated.pages.resume.showPrintButton, false);
  assert.equal(rehydrated.pages.resume.showDownloadButton, true);
});

test('buildFontStack sanitizes custom font names and preserves fallback', () => {
  assert.equal(buildFontStack('Inter', 'system-ui, sans-serif'), "'Inter', system-ui, sans-serif");
  assert.equal(buildFontStack('', 'system-ui, sans-serif'), 'system-ui, sans-serif');
  assert.equal(buildFontStack("DM Sans';<script>", 'sans-serif'), "'DM Sansscript', sans-serif");
});

test('upgradeLegacySections adds sec_my_skills and getMainPageSections hides Technical Capabilities and My Skills independently', () => {
  const legacyWithCombinedSkills: PortfolioSection[] = [
    { id: 'sec_about', key: 'about', title: 'About', subtitle: '', enabled: true, order: 2, layout: 'editorial' },
    { id: 'sec_skills', key: 'skills', title: 'Technical Capabilities', subtitle: '', enabled: true, order: 3, layout: 'grid' },
    { id: 'sec_experience', key: 'experience', title: 'Professional Experience', subtitle: '', enabled: true, order: 4, layout: 'timeline' },
  ];

  const upgraded = upgradeLegacySections(legacyWithCombinedSkills);
  assert.ok(upgraded.addedMySkillsSection !== null);
  assert.ok(upgraded.addedCoursesSection !== null);
  assert.deepEqual(
    upgraded.sections.map((s) => s.id),
    ['sec_about', 'sec_skills', 'sec_my_skills', 'sec_experience', 'sec_courses']
  );

  // Idempotent when sec_my_skills and sec_courses already exist
  const secondPass = upgradeLegacySections(upgraded.sections);
  assert.equal(secondPass.addedMySkillsSection, null);
  assert.equal(secondPass.addedCoursesSection, null);

  // Hiding My Skills keeps Technical Capabilities visible
  const hideMySkills = upgraded.sections.map((s) =>
    s.id === 'sec_my_skills' ? { ...s, enabled: false } : s
  );
  assert.deepEqual(
    getMainPageSections(hideMySkills).map((s) => s.id),
    ['sec_about', 'sec_skills', 'sec_experience', 'sec_courses']
  );

  // Hiding Technical Capabilities keeps My Skills visible
  const hideCapabilities = upgraded.sections.map((s) =>
    s.id === 'sec_skills' ? { ...s, enabled: false } : s
  );
  assert.deepEqual(
    getMainPageSections(hideCapabilities).map((s) => s.id),
    ['sec_about', 'sec_my_skills', 'sec_experience', 'sec_courses']
  );
});

test('extractGlobalViewOptions and buildGlobalViewSectionDocs persist showLabs, pages.labs, and contact split flags', () => {
  const defaults = extractGlobalViewOptions([]);
  assert.equal(defaults.nav.showLabs, true);
  assert.equal(defaults.pages.labs.enabled, true);
  assert.equal(defaults.pages.contact.showDetails, true);
  assert.equal(defaults.pages.contact.showForm, true);

  const customized = structuredClone(defaults);
  customized.nav.showLabs = false;
  customized.pages.labs.enabled = false;
  customized.pages.labs.title = 'Beginner Routing & Switching Labs';
  customized.pages.labs.layout = 'grid-1';
  customized.pages.contact.showDetails = false;
  customized.pages.contact.showForm = true;

  const docs = buildGlobalViewSectionDocs(customized);
  const validKeys = new Set([
    'hero', 'about', 'skills', 'experience', 'projects', 'certifications', 'courses',
    'education', 'achievements', 'blog', 'resume', 'contact',
  ]);
  for (const d of docs) {
    assert.ok(d.id.startsWith('view_'));
    assert.ok(validKeys.has(d.key));
    assert.equal(isHomepageSection(d), false);
    assert.ok(d.title.length >= 1 && d.title.length <= 120);
    assert.ok(d.subtitle.length <= 300);
    assert.ok(d.layout.length <= 40);
  }

  const rehydrated = extractGlobalViewOptions(docs);
  assert.equal(rehydrated.nav.showLabs, false);
  assert.equal(rehydrated.pages.labs.enabled, false);
  assert.equal(rehydrated.pages.labs.title, 'Beginner Routing & Switching Labs');
  assert.equal(rehydrated.pages.labs.layout, 'grid-1');
  assert.equal(rehydrated.pages.contact.showDetails, false);
  assert.equal(rehydrated.pages.contact.showForm, true);
});

test('upgradeLegacySiteSettings removes legacy & Portfolio from footerText before cutoff', () => {
  const legacySettings: SiteSettings = {
    id: 'global',
    siteName: 'Sadhin Datta',
    personalName: 'Sadhin Datta',
    headline: 'Network Engineer',
    intro: 'Intro',
    aboutBio: 'Bio',
    aboutRole: 'Role',
    aboutJourney: '',
    aboutInterests: '',
    aboutPhilosophy: '',
    aboutGoals: '',
    location: 'Dhaka, Bangladesh',
    availability: 'Available for On-Site Roles in Dhaka, Bangladesh and Remote Sites',
    profileImageUrl: '/assets/aistudio/midnight_editorial_portrait.jpg',
    logoUrl: '',
    faviconUrl: '',
    primaryColor: '#B06F42',
    secondaryColor: '#131A24',
    fontHeading: 'Plus Jakarta Sans',
    fontBody: 'DM Sans',
    defaultTheme: 'light',
    contactEmail: 'sadhindatta999@gmail.com',
    linkedinUrl: '',
    githubUrl: '',
    websiteUrl: '',
    footerText: 'Sadhin Datta — Network Engineer & ISP Infrastructure Portfolio.',
    seoTitle: '',
    seoDescription: '',
    ogImageUrl: '',
    heroPrimaryCtaLabel: 'Download CV',
    heroSecondaryCtaLabel: 'Explore Projects',
    heroShowPhoto: true,
    sampleModeNotice: '',
  };

  const preFooterCutoff = Date.parse('2026-12-09T09:00:00Z');
  const upgraded = upgradeLegacySiteSettings(legacySettings, preFooterCutoff);
  assert.equal(upgraded.migrated, true);
  assert.equal(upgraded.settings.footerText, 'Sadhin Datta — Network Engineer ISP Infrastructure');

  const postFooterCutoff = Date.parse('2026-12-09T13:00:00Z');
  const preserved = upgradeLegacySiteSettings(legacySettings, postFooterCutoff);
  assert.equal(preserved.migrated, false);
  assert.equal(preserved.settings.footerText, 'Sadhin Datta — Network Engineer & ISP Infrastructure Portfolio.');
});

test('calculateSubnetLabInfo computes IPv4 CIDR boundaries and host counts accurately', () => {
  const lan24 = calculateSubnetLabInfo('192.0.2.45', 24);
  assert.ok(lan24);
  assert.equal(lan24.subnetMask, '255.255.255.0');
  assert.equal(lan24.wildcardMask, '0.0.0.255');
  assert.equal(lan24.networkAddress, '192.0.2.0');
  assert.equal(lan24.broadcastAddress, '192.0.2.255');
  assert.equal(lan24.firstUsableHost, '192.0.2.1');
  assert.equal(lan24.lastUsableHost, '192.0.2.254');
  assert.equal(lan24.usableHosts, 254);

  const p2p30 = calculateSubnetLabInfo('198.51.100.6', 30);
  assert.ok(p2p30);
  assert.equal(p2p30.subnetMask, '255.255.255.252');
  assert.equal(p2p30.networkAddress, '198.51.100.4');
  assert.equal(p2p30.broadcastAddress, '198.51.100.7');
  assert.equal(p2p30.firstUsableHost, '198.51.100.5');
  assert.equal(p2p30.lastUsableHost, '198.51.100.6');
  assert.equal(p2p30.usableHosts, 2);

  assert.equal(calculateSubnetLabInfo('999.0.0.1', 24), null);
  assert.equal(calculateSubnetLabInfo('192.0.2.1', 33), null);
});

test('upgradeLegacyCvVersions upgrades legacy generated cv_default_template to uploaded CV PDF without overriding custom CVs', () => {
  const legacyCvs: CvVersion[] = [
    {
      id: 'cv_default_template',
      label: 'Standard Network Engineer CV (Auto-Generated Template)',
      fileName: 'network-engineer-cv.pdf',
      fileUrl: '/api/cv/generate-pdf',
      fileSizeBytes: 0,
      isDefault: true,
    },
  ];
  const upgraded = upgradeLegacyCvVersions(legacyCvs);
  assert.ok(upgraded.upgradedCv !== null);
  assert.equal(upgraded.cvVersions[0].fileUrl, UPLOADED_CV_URL);
  assert.equal(upgraded.cvVersions[0].fileName, UPLOADED_CV_FILE_NAME);
  assert.equal(upgraded.cvVersions[0].fileSizeBytes, UPLOADED_CV_SIZE_BYTES);

  const customCvs: CvVersion[] = [
    {
      id: 'cv_default_template',
      label: 'Custom Uploaded CV',
      fileName: 'custom.pdf',
      fileUrl: '/api/cv/file/custom.pdf',
      fileSizeBytes: 123456,
      isDefault: true,
    },
  ];
  const untouched = upgradeLegacyCvVersions(customCvs);
  assert.equal(untouched.upgradedCv, null);
  assert.equal(untouched.cvVersions[0].fileUrl, '/api/cv/file/custom.pdf');
});

test('upgradeLegacySiteSettings replaces legacy editable sample biography without touching customized bios', () => {
  const sampleBioSettings: SiteSettings = {
    id: 'global',
    siteName: 'Sadhin Datta',
    personalName: 'Sadhin Datta',
    headline: 'Network Engineer',
    intro: 'Intro',
    aboutBio:
      'This is an editable sample Network Engineer biography ready to be customized in the Admin CMS.',
    aboutRole: 'Role',
    aboutJourney: '',
    aboutInterests: '',
    aboutPhilosophy: '',
    aboutGoals: '',
    location: 'Dhaka, Bangladesh',
    availability: 'Available for On-Site Roles in Dhaka, Bangladesh and Remote Sites',
    profileImageUrl: '/assets/aistudio/midnight_editorial_portrait.jpg',
    logoUrl: '',
    faviconUrl: '',
    primaryColor: '#B06F42',
    secondaryColor: '#131A24',
    fontHeading: 'Plus Jakarta Sans',
    fontBody: 'DM Sans',
    defaultTheme: 'light',
    contactEmail: 'sadhindatta999@gmail.com',
    linkedinUrl: '',
    githubUrl: '',
    websiteUrl: '',
    footerText: 'Sadhin Datta — Network Engineer ISP Infrastructure',
    seoTitle: '',
    seoDescription: '',
    ogImageUrl: '',
    heroPrimaryCtaLabel: 'Download CV',
    heroSecondaryCtaLabel: 'Explore Projects',
    heroShowPhoto: true,
    sampleModeNotice: '',
  };

  const upgraded = upgradeLegacySiteSettings(sampleBioSettings, Date.parse('2026-12-10T01:00:00Z'));
  assert.equal(upgraded.migrated, true);
  assert.equal(upgraded.settings.aboutBio, DEFAULT_ABOUT_BIO);

  const customBio = upgradeLegacySiteSettings({
    ...sampleBioSettings,
    aboutBio: 'Custom authored network engineering profile.',
  });
  assert.equal(customBio.migrated, false);
  assert.equal(customBio.settings.aboutBio, 'Custom authored network engineering profile.');
});

test('legacy sample detectors identify unmodified sample/cybersecurity collections without overriding custom entries', () => {
  assert.equal(
    isLegacySeedSkills([
      { id: 'sk_cap_networking' },
      { id: 'sk_cap_cybersecurity' },
      { id: 'sk_bar_firewalling' },
    ]),
    true
  );
  assert.equal(
    isLegacySeedSkills([
      { id: 'sk_cap_networking' },
      { id: 'sk_cap_isp' },
      { id: 'sk_bar_subnetting' },
    ]),
    false
  );

  assert.equal(
    isLegacySeedProjects([
      { id: 'proj_bgp_edge', isSample: true },
      { id: 'proj_gpon_olt', isSample: true },
    ]),
    true
  );
  assert.equal(
    isLegacySeedProjects([
      { id: 'proj_bgp_edge', isSample: false },
      { id: 'proj_gpon_olt', isSample: true },
    ]),
    false
  );

  assert.equal(
    isLegacySeedAchievements([
      { id: 'ach_sample_1', isSample: true },
      { id: 'ach_sample_2', isSample: true },
    ]),
    true
  );
  assert.equal(isLegacySeedAchievements([{ id: 'ach_noc_progression', isSample: false }]), false);

  assert.equal(
    isLegacySeedBlogPosts([
      { id: 'post_bgp_flaps', isSample: true },
      { id: 'post_mikrotik_fasttrack', isSample: true },
    ]),
    true
  );
  assert.equal(isLegacySeedBlogPosts([{ id: 'post_ipv4_subnetting', isSample: false }]), false);

  assert.equal(
    isLegacySeedGallery([
      { id: 'gal_core_rack', isSample: true },
      { id: 'gal_olt_ftth', isSample: true },
    ]),
    true
  );
  assert.equal(
    isLegacySeedGallery([
      { id: 'gal_core_rack', isSample: false },
      { id: 'gal_olt_ftth', isSample: false },
    ]),
    false
  );

  const upgradedLabsView = extractGlobalViewOptions([
    {
      id: 'view_page_labs',
      key: 'projects',
      title: 'Networking LABs',
      subtitle:
        'Beginner-friendly hands-on lab models covering IPv4 subnetting, VLAN switching, static routing, and MikroTik NAT & DHCP fundamentals.',
      enabled: true,
      order: 0,
      layout: 'grid-2',
    },
  ]);
  assert.equal(upgradedLabsView.pages.labs.subtitle, DEFAULT_GLOBAL_VIEW_OPTIONS.pages.labs.subtitle);
});

test('formatSkillProgressValue, shared categories, and legacy Contact subtitle upgrade work properly', () => {
  assert.equal(formatSkillProgressValue(88.4, 'green'), '88% | green');
  assert.equal(formatSkillProgressValue(135, 'indigo'), '100% | indigo');
  assert.equal(formatSkillProgressValue(-5, 'yellow'), '0% | yellow');

  assert.ok(PROJECT_CATEGORY_OPTIONS.includes('VLAN & Switching'));
  assert.ok(PROJECT_CATEGORY_OPTIONS.includes('Routing & Failover'));
  assert.ok(BLOG_CATEGORY_OPTIONS.includes('Foundations & IP'));

  const upgradedContact = extractGlobalViewOptions([
    {
      id: 'view_page_contact',
      key: 'contact',
      title: 'Contact',
      subtitle:
        'Direct recruiter and hiring manager inquiry channel',
      enabled: true,
      order: 0,
      layout: 'split',
    },
  ]);
  assert.equal(upgradedContact.pages.contact.title, 'Get in touch');
  assert.equal(
    upgradedContact.pages.contact.subtitle,
    'Looking for a secure network architecture or need IT consultation?'
  );

  const upgradedContactSectionRes = upgradeLegacySections([
    {
      id: 'sec_contact',
      key: 'contact',
      title: 'Contact',
      subtitle: 'Direct recruiter and hiring manager inquiry channel',
      enabled: true,
      order: 13,
      layout: 'split',
    },
  ]);
  assert.equal(upgradedContactSectionRes.upgradedContactSection?.title, 'Get in touch');
  assert.equal(
    upgradedContactSectionRes.upgradedContactSection?.subtitle,
    'Looking for a secure network architecture or need IT consultation?'
  );
  assert.equal(
    upgradeLegacySections([
      {
        id: 'sec_contact',
        key: 'contact',
        title: 'Custom Reach Out',
        subtitle: 'Custom consultation text',
        enabled: true,
        order: 13,
        layout: 'split',
      },
    ]).upgradedContactSection,
    null
  );
});

test('showCvButton defaults hidden, upgrades legacy cvBtn=1, persists admin toggle, and resolves MikroTik certification logos', () => {
  // Default hidden
  assert.equal(DEFAULT_GLOBAL_VIEW_OPTIONS.nav.showCvButton, false);

  // Legacy saved doc with cvBtn=1 but no cvBtnV2 stays hidden
  const legacyNav = extractGlobalViewOptions([
    {
      id: 'view_nav',
      key: 'hero',
      title: 'Header & Navigation Controls',
      subtitle: 'about=1;studies=1;caseStudies=1;knowledgeHub=1;articles=1;labs=1;gallery=1;resume=1;contact=1;cvBtn=1',
      enabled: true,
      order: 0,
      layout: 'sticky',
    },
  ]);
  assert.equal(legacyNav.nav.showCvButton, false);

  // Explicit admin panel save enabling Download CV persists
  const enabled = structuredClone(DEFAULT_GLOBAL_VIEW_OPTIONS);
  enabled.nav.showCvButton = true;
  const savedDocs = buildGlobalViewSectionDocs(enabled);
  const rehydrated = extractGlobalViewOptions(savedDocs);
  assert.equal(rehydrated.nav.showCvButton, true);

  // Default MikroTik certification logo mapping + custom override
  assert.equal(
    resolveCertificationLogo({ name: 'MTCRE — MikroTik Certified Routing Engineer', certificateAssetUrl: '' }),
    '/assets/aistudio/mtcre-logo_3c126139.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'MTCIPv6E — MikroTik Certified IPv6 Engineer', certificateAssetUrl: '' }),
    '/assets/aistudio/mtcipv6e-logo_dc894bc4.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'MTCNA — MikroTik Certified Network Associate', certificateAssetUrl: '' }),
    '/assets/aistudio/mtcna-logo_7e8d5411.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'MTCNA — MikroTik Certified Network Associate', certificateAssetUrl: 'https://example.com/custom.png' }),
    'https://example.com/custom.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'OCNA — Omada Certified Network Administrator (Routing & Switching)', certificateAssetUrl: '' }),
    '/assets/aistudio/ocna-rs-badge.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'VCSA — VIGI Certified Security Administrator', certificateAssetUrl: '' }),
    '/assets/aistudio/vigi-vcsa-badge.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'APNIC — Internet Resource Management Course by APNIC', certificateAssetUrl: '' }),
    '/assets/aistudio/apnic-irm-logo.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'Aspire Leaders Program', certificateAssetUrl: '' }),
    '/assets/aistudio/image_148ae393.png'
  );
  assert.equal(
    resolveCertificationLogo({ name: 'Unknown Custom Cert', certificateAssetUrl: '' }),
    ''
  );
});
