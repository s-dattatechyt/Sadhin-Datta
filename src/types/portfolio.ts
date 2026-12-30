export type ThemeMode = 'light' | 'dark';

export type SectionKey =
  | 'hero'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'certifications'
  | 'courses'
  | 'education'
  | 'achievements'
  | 'blog'
  | 'resume'
  | 'contact';

export type SkillProficiency =
  | 'Production Experience'
  | 'Operational Proficiency'
  | 'Lab & Deployment';

export interface SiteSettings {
  id: string;
  siteName: string;
  personalName: string;
  headline: string;
  intro: string;
  aboutBio: string;
  aboutRole: string;
  aboutJourney: string;
  aboutInterests: string;
  aboutPhilosophy: string;
  aboutGoals: string;
  location: string;
  availability: string;
  profileImageUrl: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  fontHeading: string;
  fontBody: string;
  defaultTheme: ThemeMode;
  contactEmail: string;
  linkedinUrl: string;
  githubUrl: string;
  websiteUrl: string;
  footerText: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  heroShowPhoto?: boolean;
  sampleModeNotice: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption?: string;
  imageUrl: string;
  isPublished: boolean;
  isSample?: boolean;
  order: number;
}

export interface PortfolioSection {
  id: string;
  key: SectionKey;
  title: string;
  subtitle: string;
  enabled: boolean;
  order: number;
  layout: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  proficiency: SkillProficiency;
  description: string;
  tools?: string;
  order: number;
  isSample?: boolean;
}

export interface ExperienceItem {
  id: string;
  company: string;
  logoUrl?: string;
  role: string;
  employmentType?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  responsibilities: string[];
  environment?: string;
  contributions: string[];
  achievements: string[];
  order: number;
  isSample?: boolean;
}

export interface CodeSnippet {
  title: string;
  language: 'routeros' | 'cisco' | 'linux' | 'bash' | 'yaml';
  code: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  overview: string;
  problemStatement?: string;
  objectives: string[];
  architectureSummary?: string;
  diagramType?: 'bgp-core' | 'gpon-olt' | 'mikrotik-edge' | 'monitoring-stack' | 'security-dmz';
  coverImageUrl?: string;
  technologies: string[];
  implementationSteps: string[];
  codeSnippets: CodeSnippet[];
  troubleshooting?: string;
  resultsAndLessons?: string;
  repoUrl?: string;
  docsUrl?: string;
  featured: boolean;
  isPublished: boolean;
  isSample?: boolean;
  order: number;
}

export interface CertificationItem {
  id: string;
  kind: 'certification' | 'training';
  name: string;
  issuer: string;
  issueDate: string;
  expirationDate?: string;
  credentialId?: string;
  verificationUrl?: string;
  certificateAssetUrl?: string;
  skillsCovered: string[];
  order: number;
  isSample?: boolean;
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  period: string;
  credentialId?: string;
  description: string;
  verificationUrl?: string;
  order: number;
  isSample?: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  department?: string;
  period: string;
  coursework: string[];
  academicProjects?: string;
  order: number;
  isSample?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: string;
  organization?: string;
  date?: string;
  description?: string;
  linkUrl?: string;
  order: number;
  isSample?: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImageUrl?: string;
  codeSnippet?: string;
  codeLanguage?: string;
  readingTimeMinutes: number;
  featured: boolean;
  isPublished: boolean;
  isSample?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt?: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  organization: string;
  quote: string;
  order: number;
  isPublished: boolean;
}

export interface CvVersion {
  id: string;
  label: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  isDefault: boolean;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText?: string;
  kind: 'image' | 'pdf';
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  createdAt?: string;
}

export interface AnalyticsEvent {
  id: string;
  type: 'pageview' | 'cv_download' | 'project_view' | 'blog_view';
  path: string;
  targetId?: string;
  createdAt?: string;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  action: string;
  resource: string;
  details: string;
  createdAt?: string;
}

export interface AdminAccessItem {
  id: string;
  email: string;
  displayName?: string;
  role: 'primary' | 'admin';
  addedBy: string;
  createdAt?: string;
}

export interface PageViewConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  layout: string;
}

export interface GlobalViewOptions {
  nav: {
    showAbout: boolean;
    showStudies: boolean;
    showCaseStudies: boolean;
    showKnowledgeHub: boolean;
    showArticles: boolean;
    showLabs: boolean;
    showGallery: boolean;
    showResume: boolean;
    showContact: boolean;
    showCvButton: boolean;
  };
  hero: {
    showSecondaryCta: boolean;
    showContactCta: boolean;
    showResumeLink: boolean;
    showSocialLinks: boolean;
    showThemeToggle: boolean;
    showFocusStrip: boolean;
    showConnectBar: boolean;
  };
  footer: {
    showNavLinks: boolean;
    showSocialLinks: boolean;
    showSitemap: boolean;
    showAdminLink: boolean;
    showThemeToggle: boolean;
  };
  pages: {
    projects: PageViewConfig;
    blog: PageViewConfig;
    labs: PageViewConfig;
    gallery: PageViewConfig;
    resume: PageViewConfig & {
      showPrintButton: boolean;
      showDownloadButton: boolean;
    };
    contact: PageViewConfig & {
      showDetails: boolean;
      showForm: boolean;
    };
  };
}

