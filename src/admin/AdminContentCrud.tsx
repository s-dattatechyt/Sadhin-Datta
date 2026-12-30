import React, { useState } from 'react';
import { Plus, Trash2, Edit2, AlertTriangle, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type {
  AchievementItem,
  BlogPost,
  CertificationItem,
  CourseItem,
  EducationItem,
  ExperienceItem,
  GalleryItem,
  ProjectItem,
  SkillItem,
  SkillProficiency,
  TestimonialItem,
} from '../types/portfolio';
import {
  BLOG_CATEGORY_OPTIONS,
  calculateReadingTime,
  formatSkillProgressValue,
  parseSkillProgress,
  PROJECT_CATEGORY_OPTIONS,
  type SkillBarColor,
  slugify,
  validateSanitizedConfig,
} from '../utils/portfolioLogic';
import { deleteEntityDoc, saveEntityDoc, uploadFileAuthenticated } from './adminService';

export type CrudDomain =
  | 'projects'
  | 'experience'
  | 'skills'
  | 'certifications'
  | 'courses'
  | 'education'
  | 'achievements'
  | 'blog'
  | 'gallery'
  | 'testimonials';

const SKILL_CATEGORIES = [
  'Capability Domain',
  'My Skills',
  'Routing & Switching',
  'VLANs & Subnetting',
  'MikroTik & RouterOS',
  'ISP Network Operations',
  'GPON / OLT Access',
  'Network Monitoring & Triage',
  'Linux & System Administration',
  'Network Documentation',
  'Tools & Platforms',
];

const PROJECT_CATEGORIES: string[] = [...PROJECT_CATEGORY_OPTIONS];

const GALLERY_CATEGORIES = [
  'Core & POP Infrastructure',
  'FTTH & OLT Hardware',
  'NOC & Lab Setup',
  'Field Fiber Deployment',
  'Events & Workshops',
];

export function AdminContentCrud({ domain }: { domain: CrudDomain }) {
  const {
    projects,
    experiences,
    skills,
    certifications,
    courses,
    education,
    achievements,
    blogPosts,
    galleryItems,
    testimonials,
    refreshPortfolio,
  } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Generic state forms per domain
  const [projForm, setProjForm] = useState<Partial<ProjectItem>>({
    category: 'VLAN & Switching',
    diagramType: 'mikrotik-edge',
    featured: false,
    isPublished: true,
    isSample: false,
    objectives: [],
    technologies: [],
    implementationSteps: [],
    codeSnippets: [{ title: 'Sanitized Configuration', language: 'routeros', code: '' }],
    order: projects.length + 1,
  });

  const [expForm, setExpForm] = useState<Partial<ExperienceItem>>({
    isCurrent: false,
    responsibilities: [],
    contributions: [],
    achievements: [],
    order: experiences.length + 1,
  });

  const [skillForm, setSkillForm] = useState<Partial<SkillItem>>({
    category: 'Capability Domain',
    proficiency: 'Production Experience',
    isSample: false,
    order: skills.length + 1,
  });

  const [certForm, setCertForm] = useState<Partial<CertificationItem>>({
    kind: 'certification',
    skillsCovered: [],
    isSample: false,
    order: certifications.length + 1,
  });

  const [courseForm, setCourseForm] = useState<Partial<CourseItem>>({
    isSample: false,
    order: courses.length + 1,
  });

  const [eduForm, setEduForm] = useState<Partial<EducationItem>>({
    coursework: [],
    order: education.length + 1,
  });

  const [achForm, setAchForm] = useState<Partial<AchievementItem>>({
    category: 'Achievement',
    isSample: false,
    order: achievements.length + 1,
  });

  const [blogForm, setBlogForm] = useState<Partial<BlogPost>>({
    category: 'Foundations & IP',
    tags: [],
    codeLanguage: 'routeros',
    featured: false,
    isPublished: true,
    isSample: false,
    publishedAt: new Date().toISOString().slice(0, 10),
  });

  const [galleryForm, setGalleryForm] = useState<Partial<GalleryItem>>({
    category: GALLERY_CATEGORIES[0],
    isPublished: true,
    isSample: false,
    order: galleryItems.length + 1,
  });

  const [testForm, setTestForm] = useState<Partial<TestimonialItem>>({
    isPublished: true,
    order: testimonials.length + 1,
  });

  const resetForms = () => {
    setEditingId(null);
    setProjForm({
      category: 'VLAN & Switching',
      diagramType: 'mikrotik-edge',
      featured: false,
      isPublished: true,
      isSample: false,
      objectives: [],
      technologies: [],
      implementationSteps: [],
      codeSnippets: [{ title: 'Sanitized Configuration', language: 'routeros', code: '' }],
      order: projects.length + 1,
    });
    setExpForm({ isCurrent: false, responsibilities: [], contributions: [], achievements: [], order: experiences.length + 1 });
    setSkillForm({ category: 'Capability Domain', proficiency: 'Production Experience', isSample: false, order: skills.length + 1 });
    setCertForm({ kind: 'certification', skillsCovered: [], isSample: false, order: certifications.length + 1 });
    setCourseForm({ isSample: false, order: courses.length + 1 });
    setEduForm({ coursework: [], order: education.length + 1 });
    setAchForm({ category: 'Achievement', isSample: false, order: achievements.length + 1 });
    setBlogForm({
      category: 'Foundations & IP',
      tags: [],
      codeLanguage: 'routeros',
      featured: false,
      isPublished: true,
      isSample: false,
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setGalleryForm({
      category: GALLERY_CATEGORIES[0],
      isPublished: true,
      isSample: false,
      order: galleryItems.length + 1,
    });
    setTestForm({ isPublished: true, order: testimonials.length + 1 });
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const uploaded = await uploadFileAuthenticated(file, 'media');
      if (uploaded.kind !== 'image') {
        throw new Error('Please choose a PNG, JPEG, or WEBP image file for the gallery.');
      }
      await saveEntityDoc(
        'media_assets',
        uploaded.id,
        {
          ...uploaded,
          altText: galleryForm.title?.trim() || file.name,
        },
        `Uploaded gallery image ${uploaded.fileName}`
      );
      setGalleryForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
      setStatusMsg(`Uploaded ${uploaded.fileName} and populated Image URL.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (collectionName: string, id: string, label: string) => {
    setErrorMsg('');
    setStatusMsg('');
    try {
      await deleteEntityDoc(collectionName, id, `Deleted ${label}`);
      await refreshPortfolio();
      setStatusMsg(`Deleted "${label}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete entry.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      if (domain === 'projects') {
        const id = editingId || `proj_${Date.now()}`;
        const slug = slugify(projForm.slug || projForm.title || id);
        const payload = {
          id,
          slug,
          title: (projForm.title || '').trim(),
          category: projForm.category || 'VLAN & Switching',
          overview: (projForm.overview || '').trim(),
          problemStatement: projForm.problemStatement || '',
          objectives: projForm.objectives || [],
          architectureSummary: projForm.architectureSummary || '',
          diagramType: projForm.diagramType || 'mikrotik-edge',
          coverImageUrl: projForm.coverImageUrl || '',
          technologies: projForm.technologies || [],
          implementationSteps: projForm.implementationSteps || [],
          codeSnippets: (projForm.codeSnippets || []).filter((s) => s.code.trim().length > 0),
          troubleshooting: projForm.troubleshooting || '',
          resultsAndLessons: projForm.resultsAndLessons || '',
          repoUrl: projForm.repoUrl || '',
          docsUrl: projForm.docsUrl || '',
          featured: Boolean(projForm.featured),
          isPublished: projForm.isPublished !== false,
          isSample: false,
          order: Number(projForm.order) || 1,
        };
        await saveEntityDoc('projects', id, payload, `Saved project ${payload.title}`);
      } else if (domain === 'experience') {
        const id = editingId || `exp_${Date.now()}`;
        const payload = {
          id,
          company: (expForm.company || '').trim(),
          role: (expForm.role || '').trim(),
          employmentType: expForm.employmentType || '',
          location: expForm.location || '',
          startDate: (expForm.startDate || '').trim(),
          endDate: expForm.isCurrent ? '' : expForm.endDate || '',
          isCurrent: Boolean(expForm.isCurrent),
          responsibilities: expForm.responsibilities || [],
          environment: expForm.environment || '',
          contributions: expForm.contributions || [],
          achievements: expForm.achievements || [],
          order: Number(expForm.order) || 1,
          isSample: false,
        };
        await saveEntityDoc('experiences', id, payload, `Saved experience ${payload.role} at ${payload.company}`);
      } else if (domain === 'skills') {
        const id = editingId || `sk_${Date.now()}`;
        const category = skillForm.category || 'Capability Domain';
        let tools = (skillForm.tools || '').trim();
        if (category === 'My Skills') {
          const parsed = parseSkillProgress({
            category: 'My Skills',
            tools,
            description: skillForm.description || '',
          });
          tools = formatSkillProgressValue(parsed?.percentage ?? 75, parsed?.color ?? 'blue');
        }
        const payload = {
          id,
          name: (skillForm.name || '').trim(),
          category,
          proficiency: (skillForm.proficiency || 'Production Experience') as SkillProficiency,
          description: (skillForm.description || '').trim(),
          tools,
          order: Number(skillForm.order) || 1,
          isSample: false,
        };
        await saveEntityDoc('skills', id, payload, `Saved skill ${payload.name}`);
      } else if (domain === 'certifications') {
        const id = editingId || `cert_${Date.now()}`;
        const payload = {
          id,
          kind: certForm.kind || 'certification',
          name: (certForm.name || '').trim(),
          issuer: (certForm.issuer || '').trim(),
          issueDate: (certForm.issueDate || '').trim(),
          expirationDate: certForm.expirationDate || '',
          credentialId: certForm.credentialId || '',
          verificationUrl: certForm.verificationUrl || '',
          certificateAssetUrl: certForm.certificateAssetUrl || '',
          skillsCovered: certForm.skillsCovered || [],
          order: Number(certForm.order) || 1,
          isSample: false,
        };
        await saveEntityDoc('certifications', id, payload, `Saved credential ${payload.name}`);
      } else if (domain === 'courses') {
        const id = editingId || `course_${Date.now()}`;
        const payload = {
          id,
          title: (courseForm.title || '').trim(),
          provider: (courseForm.provider || '').trim(),
          period: (courseForm.period || '').trim(),
          credentialId: (courseForm.credentialId || '').trim(),
          description: (courseForm.description || '').trim(),
          verificationUrl: (courseForm.verificationUrl || '').trim(),
          order: Number(courseForm.order) || 1,
          isSample: false,
        };
        await saveEntityDoc('courses', id, payload, `Saved course ${payload.title}`);
      } else if (domain === 'education') {
        const id = editingId || `edu_${Date.now()}`;
        const payload = {
          id,
          institution: (eduForm.institution || '').trim(),
          degree: (eduForm.degree || '').trim(),
          department: eduForm.department || '',
          period: (eduForm.period || '').trim(),
          coursework: eduForm.coursework || [],
          academicProjects: eduForm.academicProjects || '',
          order: Number(eduForm.order) || 1,
          isSample: false,
        };
        await saveEntityDoc('education', id, payload, `Saved education ${payload.degree}`);
      } else if (domain === 'achievements') {
        const id = editingId || `ach_${Date.now()}`;
        const payload = {
          id,
          title: (achForm.title || '').trim(),
          category: (achForm.category || 'Achievement').trim(),
          organization: achForm.organization || '',
          date: achForm.date || '',
          description: achForm.description || '',
          linkUrl: achForm.linkUrl || '',
          order: Number(achForm.order) || 1,
          isSample: false,
        };
        await saveEntityDoc('achievements', id, payload, `Saved achievement ${payload.title}`);
      } else if (domain === 'blog') {
        const id = editingId || `post_${Date.now()}`;
        const content = (blogForm.content || '').trim();
        const payload = {
          id,
          slug: slugify(blogForm.slug || blogForm.title || id),
          title: (blogForm.title || '').trim(),
          excerpt: (blogForm.excerpt || '').trim(),
          content,
          category: (blogForm.category || 'Foundations & IP').trim(),
          tags: blogForm.tags || [],
          coverImageUrl: blogForm.coverImageUrl || '',
          codeSnippet: blogForm.codeSnippet || '',
          codeLanguage: blogForm.codeLanguage || 'routeros',
          readingTimeMinutes: calculateReadingTime(content),
          featured: Boolean(blogForm.featured),
          isPublished: blogForm.isPublished !== false,
          isSample: false,
          seoTitle: blogForm.seoTitle || '',
          seoDescription: blogForm.seoDescription || '',
          publishedAt: blogForm.publishedAt || new Date().toISOString().slice(0, 10),
        };
        await saveEntityDoc('blog_posts', id, payload, `Saved article ${payload.title}`);
      } else if (domain === 'gallery') {
        const id = editingId || `gal_${Date.now()}`;
        const payload = {
          id,
          title: (galleryForm.title || '').trim(),
          category: (galleryForm.category || GALLERY_CATEGORIES[0]).trim(),
          caption: (galleryForm.caption || '').trim(),
          imageUrl: (galleryForm.imageUrl || '').trim(),
          isPublished: galleryForm.isPublished !== false,
          isSample: false,
          order: Number(galleryForm.order) || 1,
        };
        await saveEntityDoc('gallery_items', id, payload, `Saved gallery photo ${payload.title}`);
      } else if (domain === 'testimonials') {
        const id = editingId || `test_${Date.now()}`;
        const payload = {
          id,
          authorName: (testForm.authorName || '').trim(),
          authorRole: (testForm.authorRole || '').trim(),
          organization: (testForm.organization || '').trim(),
          quote: (testForm.quote || '').trim(),
          order: Number(testForm.order) || 1,
          isPublished: testForm.isPublished !== false,
        };
        await saveEntityDoc('testimonials', id, payload, `Saved testimonial from ${payload.authorName}`);
      }
      await refreshPortfolio();
      resetForms();
      setStatusMsg('Saved to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const snippetText =
    domain === 'projects'
      ? projForm.codeSnippets?.[0]?.code || ''
      : domain === 'blog'
        ? blogForm.codeSnippet || ''
        : '';
  const configAudit = snippetText ? validateSanitizedConfig(snippetText) : { safe: true, warnings: [] };

  const splitLines = (val: string) =>
    val
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

  const splitCsv = (val: string) =>
    val
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);

  const domainLabelMap: Record<CrudDomain, string> = {
    projects: 'Projects & Technical Case Studies',
    experience: 'Professional Experience & Company',
    skills: 'Capabilities & My Skills',
    certifications: 'Professional Certifications',
    courses: 'Professional Courses',
    education: 'Education',
    achievements: 'Achievements & Community',
    blog: 'Knowledge Hub (Articles)',
    gallery: 'Photo Gallery',
    testimonials: 'Testimonials',
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Manage {domainLabelMap[domain]}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create, edit, or delete entries stored in Firestore.
          </p>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={resetForms}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
          >
            Cancel Edit
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {editingId ? 'Edit Existing Entry' : 'Add New Entry'}
        </h3>

        {domain === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={160}
              placeholder="Project Title *"
              value={projForm.title || ''}
              onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={projForm.category || 'VLAN & Switching'}
              onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {projForm.category && !PROJECT_CATEGORIES.includes(projForm.category) && (
                <option value={projForm.category}>{projForm.category}</option>
              )}
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              maxLength={140}
              placeholder="URL Slug (auto-generated if blank)"
              value={projForm.slug || ''}
              onChange={(e) => setProjForm({ ...projForm, slug: e.target.value })}
              className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={projForm.diagramType || 'mikrotik-edge'}
              onChange={(e) => setProjForm({ ...projForm, diagramType: e.target.value as ProjectItem['diagramType'] })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="mikrotik-edge">Diagram: MikroTik Router &amp; Dual-WAN</option>
              <option value="gpon-olt">Diagram: GPON OLT Access &amp; VLANs</option>
              <option value="bgp-core">Diagram: Campus Routing &amp; Failover</option>
              <option value="monitoring-stack">Diagram: LibreNMS &amp; SNMP Monitoring</option>
              <option value="security-dmz">Diagram: Edge Firewall &amp; DMZ</option>
            </select>
            <textarea
              required
              rows={2}
              maxLength={800}
              placeholder="Overview *"
              value={projForm.overview || ''}
              onChange={(e) => setProjForm({ ...projForm, overview: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              maxLength={2000}
              placeholder="Problem Statement"
              value={projForm.problemStatement || ''}
              onChange={(e) => setProjForm({ ...projForm, problemStatement: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              maxLength={2000}
              placeholder="Architecture Summary"
              value={projForm.architectureSummary || ''}
              onChange={(e) => setProjForm({ ...projForm, architectureSummary: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Technologies (comma-separated: VLANs, MikroTik, OSPF)"
              value={(projForm.technologies || []).join(', ')}
              onChange={(e) => setProjForm({ ...projForm, technologies: splitCsv(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={500}
              placeholder="Cover Image URL (or upload in Media Library)"
              value={projForm.coverImageUrl || ''}
              onChange={(e) => setProjForm({ ...projForm, coverImageUrl: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={3}
              placeholder="Objectives (one per line)"
              value={(projForm.objectives || []).join('\n')}
              onChange={(e) => setProjForm({ ...projForm, objectives: splitLines(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={3}
              placeholder="Implementation Steps (one per line)"
              value={(projForm.implementationSteps || []).join('\n')}
              onChange={(e) => setProjForm({ ...projForm, implementationSteps: splitLines(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={4}
              placeholder="Sanitized Configuration Snippet (Use RFC 5737 IPs & <REDACTED>)"
              value={projForm.codeSnippets?.[0]?.code || ''}
              onChange={(e) =>
                setProjForm({
                  ...projForm,
                  codeSnippets: [
                    {
                      title: projForm.codeSnippets?.[0]?.title || 'Sanitized Configuration',
                      language: projForm.codeSnippets?.[0]?.language || 'routeros',
                      code: e.target.value,
                    },
                  ],
                })
              }
              className="md:col-span-2 px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              maxLength={2500}
              placeholder="Troubleshooting Process"
              value={projForm.troubleshooting || ''}
              onChange={(e) => setProjForm({ ...projForm, troubleshooting: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              maxLength={2500}
              placeholder="Results & Lessons Learned"
              value={projForm.resultsAndLessons || ''}
              onChange={(e) => setProjForm({ ...projForm, resultsAndLessons: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              maxLength={400}
              placeholder="GitHub / Repository URL"
              value={projForm.repoUrl || ''}
              onChange={(e) => setProjForm({ ...projForm, repoUrl: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              maxLength={400}
              placeholder="Documentation URL"
              value={projForm.docsUrl || ''}
              onChange={(e) => setProjForm({ ...projForm, docsUrl: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(projForm.featured)}
                  onChange={(e) => setProjForm({ ...projForm, featured: e.target.checked })}
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={projForm.isPublished !== false}
                  onChange={(e) => setProjForm({ ...projForm, isPublished: e.target.checked })}
                />
                <span>Published</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={projForm.order ?? 1}
                  onChange={(e) => setProjForm({ ...projForm, order: Number(e.target.value) })}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
            </div>
          </div>
        )}

        {domain === 'experience' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Company Name *"
              value={expForm.company || ''}
              onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Job Title *"
              value={expForm.role || ''}
              onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={40}
              placeholder="Start Date (e.g. 2024-01) *"
              value={expForm.startDate || ''}
              onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={40}
              disabled={Boolean(expForm.isCurrent)}
              placeholder="End Date (leave blank if current)"
              value={expForm.isCurrent ? 'Present' : expForm.endDate || ''}
              onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 disabled:opacity-50"
            />
            <input
              type="text"
              maxLength={60}
              placeholder="Employment Type (Full-Time, Contract)"
              value={expForm.employmentType || ''}
              onChange={(e) => setExpForm({ ...expForm, employmentType: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={120}
              placeholder="Location"
              value={expForm.location || ''}
              onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={400}
              placeholder="Technical Environment (e.g. MikroTik RouterOS, Cisco IOS, GPON OLT)"
              value={expForm.environment || ''}
              onChange={(e) => setExpForm({ ...expForm, environment: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={3}
              placeholder="Responsibilities (one per line)"
              value={(expForm.responsibilities || []).join('\n')}
              onChange={(e) => setExpForm({ ...expForm, responsibilities: splitLines(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={3}
              placeholder="Major Contributions (one per line)"
              value={(expForm.contributions || []).join('\n')}
              onChange={(e) => setExpForm({ ...expForm, contributions: splitLines(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              placeholder="Outcomes & Verified Achievements (one per line)"
              value={(expForm.achievements || []).join('\n')}
              onChange={(e) => setExpForm({ ...expForm, achievements: splitLines(e.target.value) })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(expForm.isCurrent)}
                  onChange={(e) => setExpForm({ ...expForm, isCurrent: e.target.checked })}
                />
                <span>Current Role</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={expForm.order ?? 1}
                  onChange={(e) => setExpForm({ ...expForm, order: Number(e.target.value) })}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
            </div>
          </div>
        )}

        {domain === 'skills' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={100}
              placeholder="Skill or Capability Name (e.g. Routing & Switching or Subnetting) *"
              value={skillForm.name || ''}
              onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={skillForm.category || SKILL_CATEGORIES[0]}
              onChange={(e) => {
                const nextCat = e.target.value;
                if (nextCat === 'My Skills') {
                  const parsed = parseSkillProgress({
                    category: 'My Skills',
                    tools: skillForm.tools || '',
                    description: skillForm.description || '',
                  });
                  setSkillForm({
                    ...skillForm,
                    category: nextCat,
                    tools: formatSkillProgressValue(parsed?.percentage ?? 75, parsed?.color ?? 'blue'),
                  });
                } else {
                  const wasProgress = /^\d{1,3}\s*%\s*\|\s*[a-z]+$/i.test((skillForm.tools || '').trim());
                  setSkillForm({
                    ...skillForm,
                    category: nextCat,
                    tools: wasProgress ? '' : skillForm.tools || '',
                  });
                }
              }}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {skillForm.category && !SKILL_CATEGORIES.includes(skillForm.category) && (
                <option value={skillForm.category}>{skillForm.category}</option>
              )}
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={skillForm.proficiency || 'Production Experience'}
              onChange={(e) => setSkillForm({ ...skillForm, proficiency: e.target.value as SkillProficiency })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="Production Experience">Production Experience</option>
              <option value="Operational Proficiency">Operational Proficiency</option>
              <option value="Lab & Deployment">Lab &amp; Deployment</option>
            </select>
            <div className="flex items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Display Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={skillForm.order ?? 1}
                  onChange={(e) => setSkillForm({ ...skillForm, order: Number(e.target.value) })}
                  className="w-24 px-2.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
            </div>
            {skillForm.category === 'My Skills' ? (
              (() => {
                const parsed = parseSkillProgress({
                  category: 'My Skills',
                  tools: skillForm.tools || '',
                  description: skillForm.description || '',
                }) || { percentage: 75, color: 'blue' as SkillBarColor };
                return (
                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5">
                    <div>
                      <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        <span>Skill Proficiency Bar (%)</span>
                        <span className="font-mono text-blue-600 dark:text-blue-400">{parsed.percentage}%</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={parsed.percentage}
                          onChange={(e) =>
                            setSkillForm({
                              ...skillForm,
                              tools: formatSkillProgressValue(Number(e.target.value), parsed.color),
                            })
                          }
                          className="flex-1 accent-blue-600"
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={parsed.percentage}
                          onChange={(e) =>
                            setSkillForm({
                              ...skillForm,
                              tools: formatSkillProgressValue(Number(e.target.value), parsed.color),
                            })
                          }
                          className="w-16 px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Progress Bar Color
                      </label>
                      <select
                        value={parsed.color}
                        onChange={(e) =>
                          setSkillForm({
                            ...skillForm,
                            tools: formatSkillProgressValue(parsed.percentage, e.target.value as SkillBarColor),
                          })
                        }
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 capitalize"
                      >
                        <option value="blue">Blue</option>
                        <option value="green">Green</option>
                        <option value="yellow">Amber / Yellow</option>
                        <option value="indigo">Indigo</option>
                        <option value="purple">Purple</option>
                        <option value="red">Coral / Red</option>
                      </select>
                    </div>
                  </div>
                );
              })()
            ) : (
              <input
                type="text"
                maxLength={200}
                placeholder="Tools & Protocol Tags (comma-separated: Cisco IOS, VLANs, Subnetting)"
                value={skillForm.tools || ''}
                onChange={(e) => setSkillForm({ ...skillForm, tools: e.target.value })}
                className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            )}
            <textarea
              required
              rows={2}
              maxLength={400}
              placeholder="Practical experience description *"
              value={skillForm.description || ''}
              onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
        )}

        {domain === 'certifications' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={certForm.kind || 'certification'}
              onChange={(e) => setCertForm({ ...certForm, kind: e.target.value as 'certification' | 'training' })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="certification">Formal Certification</option>
              <option value="training">Workshop / Technical Training</option>
            </select>
            <input
              type="text"
              required
              maxLength={140}
              placeholder="Name (e.g. MTCNA — MikroTik Certified Network Associate) *"
              value={certForm.name || ''}
              onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Issuing Organization *"
              value={certForm.issuer || ''}
              onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={40}
              placeholder="Issue Date (e.g. 2025) *"
              value={certForm.issueDate || ''}
              onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={100}
              placeholder="Credential ID"
              value={certForm.credentialId || ''}
              onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              maxLength={400}
              placeholder="Verification URL"
              value={certForm.verificationUrl || ''}
              onChange={(e) => setCertForm({ ...certForm, verificationUrl: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={500}
              placeholder="Badge / Logo Image URL (optional)"
              value={certForm.certificateAssetUrl || ''}
              onChange={(e) => setCertForm({ ...certForm, certificateAssetUrl: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Skills Covered (comma-separated)"
              value={(certForm.skillsCovered || []).join(', ')}
              onChange={(e) => setCertForm({ ...certForm, skillsCovered: splitCsv(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={certForm.order ?? 1}
                  onChange={(e) => setCertForm({ ...certForm, order: Number(e.target.value) })}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
            </div>
          </div>
        )}

        {domain === 'courses' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={160}
              placeholder="Course Title (e.g. Aspire Leaders Program) *"
              value={courseForm.title || ''}
              onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Provider / Institute (e.g. MikroTik, APNIC) *"
              value={courseForm.provider || ''}
              onChange={(e) => setCourseForm({ ...courseForm, provider: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={60}
              placeholder="Period (e.g. 11/2025 – Present) *"
              value={courseForm.period || ''}
              onChange={(e) => setCourseForm({ ...courseForm, period: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={100}
              placeholder="Credential / Certificate ID (optional)"
              value={courseForm.credentialId || ''}
              onChange={(e) => setCourseForm({ ...courseForm, credentialId: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              maxLength={400}
              placeholder="Verification / Course URL (optional)"
              value={courseForm.verificationUrl || ''}
              onChange={(e) => setCourseForm({ ...courseForm, verificationUrl: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={3}
              maxLength={1000}
              placeholder="Course Details & Practical Outcomes *"
              value={courseForm.description || ''}
              onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={courseForm.order ?? 1}
                  onChange={(e) => setCourseForm({ ...courseForm, order: Number(e.target.value) })}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
            </div>
          </div>
        )}

        {domain === 'education' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={140}
              placeholder="Institution *"
              value={eduForm.institution || ''}
              onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={140}
              placeholder="Degree / Program *"
              value={eduForm.degree || ''}
              onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={120}
              placeholder="Department"
              value={eduForm.department || ''}
              onChange={(e) => setEduForm({ ...eduForm, department: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={60}
              placeholder="Study Period (e.g. 2018 - 2022) *"
              value={eduForm.period || ''}
              onChange={(e) => setEduForm({ ...eduForm, period: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Relevant Coursework (comma-separated)"
              value={(eduForm.coursework || []).join(', ')}
              onChange={(e) => setEduForm({ ...eduForm, coursework: splitCsv(e.target.value) })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              maxLength={1000}
              placeholder="Academic Projects"
              value={eduForm.academicProjects || ''}
              onChange={(e) => setEduForm({ ...eduForm, academicProjects: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
        )}

        {domain === 'achievements' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={160}
              placeholder="Title *"
              value={achForm.title || ''}
              onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={60}
              placeholder="Category (Workshop, Milestone, Award) *"
              value={achForm.category || ''}
              onChange={(e) => setAchForm({ ...achForm, category: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={120}
              placeholder="Organization"
              value={achForm.organization || ''}
              onChange={(e) => setAchForm({ ...achForm, organization: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={40}
              placeholder="Date (e.g. 2025)"
              value={achForm.date || ''}
              onChange={(e) => setAchForm({ ...achForm, date: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              maxLength={400}
              placeholder="Reference / Documentation URL (optional)"
              value={achForm.linkUrl || ''}
              onChange={(e) => setAchForm({ ...achForm, linkUrl: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              maxLength={1000}
              placeholder="Description"
              value={achForm.description || ''}
              onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
        )}

        {domain === 'blog' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={180}
              placeholder="Article Title *"
              value={blogForm.title || ''}
              onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="w-full">
              <input
                type="text"
                required
                maxLength={80}
                list="blog-category-options"
                placeholder="Category (e.g. Foundations & IP, Switching & VLANs) *"
                value={blogForm.category || ''}
                onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <datalist id="blog-category-options">
                {BLOG_CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            <input
              type="text"
              placeholder="Tags (comma-separated)"
              value={(blogForm.tags || []).join(', ')}
              onChange={(e) => setBlogForm({ ...blogForm, tags: splitCsv(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              maxLength={40}
              placeholder="Publish Date (YYYY-MM-DD)"
              value={blogForm.publishedAt || ''}
              onChange={(e) => setBlogForm({ ...blogForm, publishedAt: e.target.value })}
              className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={2}
              maxLength={400}
              placeholder="Short Excerpt *"
              value={blogForm.excerpt || ''}
              onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={5}
              maxLength={20000}
              placeholder="Full Article Body (separate paragraphs with blank line) *"
              value={blogForm.content || ''}
              onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={3}
              maxLength={5000}
              placeholder="Optional Sanitized Code / CLI Snippet"
              value={blogForm.codeSnippet || ''}
              onChange={(e) => setBlogForm({ ...blogForm, codeSnippet: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(blogForm.featured)}
                  onChange={(e) => setBlogForm({ ...blogForm, featured: e.target.checked })}
                />
                <span>Featured Post</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={blogForm.isPublished !== false}
                  onChange={(e) => setBlogForm({ ...blogForm, isPublished: e.target.checked })}
                />
                <span>Published</span>
              </label>
            </div>
          </div>
        )}

        {domain === 'gallery' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={160}
              placeholder="Photo Title *"
              value={galleryForm.title || ''}
              onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={galleryForm.category || GALLERY_CATEGORIES[0]}
              onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <input
                type="text"
                required
                maxLength={500}
                placeholder="Image URL (paste path or upload photo) *"
                value={galleryForm.imageUrl || ''}
                onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleGalleryImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={2}
              maxLength={600}
              placeholder="Photo Caption / Technical Context"
              value={galleryForm.caption || ''}
              onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={galleryForm.order ?? 1}
                  onChange={(e) => setGalleryForm({ ...galleryForm, order: Number(e.target.value) })}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={galleryForm.isPublished !== false}
                  onChange={(e) => setGalleryForm({ ...galleryForm, isPublished: e.target.checked })}
                />
                <span>Published</span>
              </label>
            </div>
          </div>
        )}

        {domain === 'testimonials' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={100}
              placeholder="Endorser Full Name *"
              value={testForm.authorName || ''}
              onChange={(e) => setTestForm({ ...testForm, authorName: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Role / Title *"
              value={testForm.authorRole || ''}
              onChange={(e) => setTestForm({ ...testForm, authorRole: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Organization *"
              value={testForm.organization || ''}
              onChange={(e) => setTestForm({ ...testForm, organization: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={3}
              minLength={10}
              maxLength={1200}
              placeholder="Verified Endorsement Quote (min 10 chars) *"
              value={testForm.quote || ''}
              onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={testForm.isPublished !== false}
                  onChange={(e) => setTestForm({ ...testForm, isPublished: e.target.checked })}
                />
                <span>Published</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={testForm.order ?? 1}
                  onChange={(e) => setTestForm({ ...testForm, order: Number(e.target.value) })}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
            </div>
          </div>
        )}

        {!configAudit.safe && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              {configAudit.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}</span>
        </button>
      </form>

      {/* Existing Records List */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Existing Records
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {domain === 'projects' &&
            projects.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {p.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {p.category} · {p.isPublished ? 'Published' : 'Draft'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${p.title}`}
                    onClick={() => {
                      setEditingId(p.id);
                      setProjForm(p);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${p.title}`}
                    onClick={() => handleDelete('projects', p.id, p.title)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'experience' &&
            experiences.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.role} — {item.company}
                  </p>
                  <p className="text-xs font-mono text-slate-500">
                    {item.startDate} to {item.isCurrent ? 'Present' : item.endDate || 'Completed'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${item.role}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setExpForm(item);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.role}`}
                    onClick={() => handleDelete('experiences', item.id, item.role)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'skills' &&
            skills.map((item) => {
              const progress = parseSkillProgress(item);
              return (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.category}
                      {progress ? ` · ${progress.percentage}% (${progress.color})` : ''}
                      {` · ${item.proficiency}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => {
                        setEditingId(item.id);
                        setSkillForm(item);
                      }}
                      className="p-2 rounded border border-slate-200 dark:border-slate-700"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => handleDelete('skills', item.id, item.name)}
                      className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

          {domain === 'certifications' &&
            certifications.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.kind} · {item.issuer}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${item.name}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setCertForm(item);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => handleDelete('certifications', item.id, item.name)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'courses' &&
            courses.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.provider} · {item.period}
                    {item.credentialId ? ` · ID: ${item.credentialId}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${item.title}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setCourseForm(item);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => handleDelete('courses', item.id, item.title)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'education' &&
            education.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.degree}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.institution} · {item.period}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${item.degree}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setEduForm(item);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.degree}`}
                    onClick={() => handleDelete('education', item.id, item.degree)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'achievements' &&
            achievements.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.category} · {item.date}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${item.title}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setAchForm(item);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => handleDelete('achievements', item.id, item.title)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'blog' &&
            blogPosts.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.category} · {item.readingTimeMinutes} min · {item.isPublished ? 'Published' : 'Draft'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${item.title}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setBlogForm(item);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => handleDelete('blog_posts', item.id, item.title)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'gallery' &&
            galleryItems.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-16 h-11 rounded object-cover border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-slate-800"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.category} · {item.isPublished ? 'Published' : 'Hidden'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${item.title}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setGalleryForm(item);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => handleDelete('gallery_items', item.id, item.title)}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {domain === 'testimonials' &&
            (testimonials.length === 0 ? (
              <p className="p-6 text-xs text-slate-500">
                No testimonials published yet. Add verified colleague endorsements above.
              </p>
            ) : (
              testimonials.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.authorName} — {item.organization}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.quote}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={`Edit testimonial from ${item.authorName}`}
                      onClick={() => {
                        setEditingId(item.id);
                        setTestForm(item);
                      }}
                      className="p-2 rounded border border-slate-200 dark:border-slate-700"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete testimonial from ${item.authorName}`}
                      onClick={() => handleDelete('testimonials', item.id, item.authorName)}
                      className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ))}
        </div>
      </div>
    </div>
  );
}
