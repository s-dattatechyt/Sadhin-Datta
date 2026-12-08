import React, { useState } from 'react';
import { Plus, Trash2, Edit2, AlertTriangle, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type {
  AchievementItem,
  BlogPost,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  GalleryItem,
  ProjectItem,
  SkillItem,
  SkillProficiency,
  TestimonialItem,
} from '../types/portfolio';
import {
  calculateReadingTime,
  slugify,
  validateSanitizedConfig,
} from '../utils/portfolioLogic';
import { deleteEntityDoc, saveEntityDoc, uploadFileAuthenticated } from './adminService';
import { HighlightSampleText } from '../components/HighlightSampleText';

export type CrudDomain =
  | 'projects'
  | 'experience'
  | 'skills'
  | 'certifications'
  | 'education'
  | 'achievements'
  | 'blog'
  | 'gallery'
  | 'testimonials';

const SKILL_CATEGORIES = [
  'Capability Domain',
  'My Skills',
  'Routing & Switching',
  'ISP Network Operations',
  'MikroTik & RouterOS',
  'GPON / EPON / OLT Technologies',
  'Network Monitoring & Troubleshooting',
  'BGP / OSPF / Static Routing',
  'Network Security',
  'Linux & System Administration',
  'Network Documentation',
  'Tools & Platforms',
];

const PROJECT_CATEGORIES = [
  'ISP Infrastructure',
  'MikroTik Configuration',
  'BGP & Routing',
  'OLT / ONU Management',
  'Network Monitoring',
  'Network Security',
  'Troubleshooting',
  'Home Lab & Virtualization',
];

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
    category: 'BGP & Routing',
    diagramType: 'bgp-core',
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
    category: 'Routing & Switching',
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
    category: 'BGP & Routing',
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
      category: 'BGP & Routing',
      diagramType: 'bgp-core',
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
    setSkillForm({ category: 'Routing & Switching', proficiency: 'Production Experience', isSample: false, order: skills.length + 1 });
    setCertForm({ kind: 'certification', skillsCovered: [], isSample: false, order: certifications.length + 1 });
    setEduForm({ coursework: [], order: education.length + 1 });
    setAchForm({ category: 'Achievement', isSample: false, order: achievements.length + 1 });
    setBlogForm({
      category: 'BGP & Routing',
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
          category: projForm.category || 'BGP & Routing',
          overview: (projForm.overview || '').trim(),
          problemStatement: projForm.problemStatement || '',
          objectives: projForm.objectives || [],
          architectureSummary: projForm.architectureSummary || '',
          diagramType: projForm.diagramType || 'bgp-core',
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
          isSample: Boolean(projForm.isSample),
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
          isSample: Boolean(expForm.isSample),
        };
        await saveEntityDoc('experiences', id, payload, `Saved experience ${payload.role} at ${payload.company}`);
      } else if (domain === 'skills') {
        const id = editingId || `sk_${Date.now()}`;
        const payload = {
          id,
          name: (skillForm.name || '').trim(),
          category: skillForm.category || 'Routing & Switching',
          proficiency: (skillForm.proficiency || 'Production Experience') as SkillProficiency,
          description: (skillForm.description || '').trim(),
          tools: skillForm.tools || '',
          order: Number(skillForm.order) || 1,
          isSample: Boolean(skillForm.isSample),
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
          isSample: Boolean(certForm.isSample),
        };
        await saveEntityDoc('certifications', id, payload, `Saved credential ${payload.name}`);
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
          isSample: Boolean(eduForm.isSample),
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
          isSample: Boolean(achForm.isSample),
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
          category: (blogForm.category || 'BGP & Routing').trim(),
          tags: blogForm.tags || [],
          coverImageUrl: blogForm.coverImageUrl || '',
          codeSnippet: blogForm.codeSnippet || '',
          codeLanguage: blogForm.codeLanguage || 'routeros',
          readingTimeMinutes: calculateReadingTime(content),
          featured: Boolean(blogForm.featured),
          isPublished: blogForm.isPublished !== false,
          isSample: Boolean(blogForm.isSample),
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
          isSample: Boolean(galleryForm.isSample),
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
    skills: 'Technical Capabilities',
    certifications: 'Certifications & Training',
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
              placeholder="Project Title *"
              value={projForm.title || ''}
              onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={projForm.category || 'BGP & Routing'}
              onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="URL Slug (auto-generated if blank)"
              value={projForm.slug || ''}
              onChange={(e) => setProjForm({ ...projForm, slug: e.target.value })}
              className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={projForm.diagramType || 'bgp-core'}
              onChange={(e) => setProjForm({ ...projForm, diagramType: e.target.value as ProjectItem['diagramType'] })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="bgp-core">Diagram: Dual-Homed BGP Core</option>
              <option value="gpon-olt">Diagram: GPON OLT Access</option>
              <option value="mikrotik-edge">Diagram: MikroTik BRAS</option>
              <option value="monitoring-stack">Diagram: POP Telemetry Stack</option>
              <option value="security-dmz">Diagram: Edge CoPP &amp; RTBH</option>
            </select>
            <textarea
              required
              rows={2}
              placeholder="Overview *"
              value={projForm.overview || ''}
              onChange={(e) => setProjForm({ ...projForm, overview: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              placeholder="Problem Statement"
              value={projForm.problemStatement || ''}
              onChange={(e) => setProjForm({ ...projForm, problemStatement: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              placeholder="Architecture Summary"
              value={projForm.architectureSummary || ''}
              onChange={(e) => setProjForm({ ...projForm, architectureSummary: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Technologies (comma-separated: BGP, MikroTik, FRR)"
              value={(projForm.technologies || []).join(', ')}
              onChange={(e) => setProjForm({ ...projForm, technologies: splitCsv(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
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
              placeholder="Troubleshooting Process"
              value={projForm.troubleshooting || ''}
              onChange={(e) => setProjForm({ ...projForm, troubleshooting: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              placeholder="Results & Lessons Learned"
              value={projForm.resultsAndLessons || ''}
              onChange={(e) => setProjForm({ ...projForm, resultsAndLessons: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              placeholder="GitHub / Repository URL"
              value={projForm.repoUrl || ''}
              onChange={(e) => setProjForm({ ...projForm, repoUrl: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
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
                <input
                  type="checkbox"
                  checked={Boolean(projForm.isSample)}
                  onChange={(e) => setProjForm({ ...projForm, isSample: e.target.checked })}
                />
                <span><HighlightSampleText text="Mark as Sample Entry" /></span>
              </label>
            </div>
          </div>
        )}

        {domain === 'experience' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Company Name *"
              value={expForm.company || ''}
              onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Job Title *"
              value={expForm.role || ''}
              onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Start Date (e.g. 2024-01) *"
              value={expForm.startDate || ''}
              onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              disabled={Boolean(expForm.isCurrent)}
              placeholder="End Date (leave blank if current)"
              value={expForm.isCurrent ? 'Present' : expForm.endDate || ''}
              onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 disabled:opacity-50"
            />
            <input
              type="text"
              placeholder="Employment Type (Full-Time, Contract)"
              value={expForm.employmentType || ''}
              onChange={(e) => setExpForm({ ...expForm, employmentType: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Location"
              value={expForm.location || ''}
              onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Technical Environment (e.g. MikroTik CCR, Cisco, OLT)"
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
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(expForm.isCurrent)}
                onChange={(e) => setExpForm({ ...expForm, isCurrent: e.target.checked })}
              />
              <span>Current Role</span>
            </label>
          </div>
        )}

        {domain === 'skills' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Skill or Capability Name (e.g. Networking or Routing) *"
              value={skillForm.name || ''}
              onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={skillForm.category || SKILL_CATEGORIES[0]}
              onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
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
            <input
              type="text"
              placeholder='Tags (Cisco IOS, VLANs) or Bar ("90% | blue")'
              value={skillForm.tools || ''}
              onChange={(e) => setSkillForm({ ...skillForm, tools: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={2}
              placeholder="Practical experience description *"
              value={skillForm.description || ''}
              onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="md:col-span-2 flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={skillForm.order ?? 1}
                  onChange={(e) => setSkillForm({ ...skillForm, order: Number(e.target.value) })}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(skillForm.isSample)}
                  onChange={(e) => setSkillForm({ ...skillForm, isSample: e.target.checked })}
                />
                <span><HighlightSampleText text="Mark as Sample Entry" /></span>
              </label>
            </div>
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
              placeholder="Name (e.g. MTCNA — MikroTik Certified Network Associate) *"
              value={certForm.name || ''}
              onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Issuing Organization *"
              value={certForm.issuer || ''}
              onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Issue Date (e.g. 2025) *"
              value={certForm.issueDate || ''}
              onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Credential ID"
              value={certForm.credentialId || ''}
              onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              placeholder="Verification URL"
              value={certForm.verificationUrl || ''}
              onChange={(e) => setCertForm({ ...certForm, verificationUrl: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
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
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(certForm.isSample)}
                  onChange={(e) => setCertForm({ ...certForm, isSample: e.target.checked })}
                />
                <span><HighlightSampleText text="Mark as Sample Entry" /></span>
              </label>
            </div>
          </div>
        )}

        {domain === 'education' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Institution *"
              value={eduForm.institution || ''}
              onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Degree / Program *"
              value={eduForm.degree || ''}
              onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Department"
              value={eduForm.department || ''}
              onChange={(e) => setEduForm({ ...eduForm, department: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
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
              placeholder="Title *"
              value={achForm.title || ''}
              onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Category (Workshop, Publication, Award) *"
              value={achForm.category || ''}
              onChange={(e) => setAchForm({ ...achForm, category: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Organization"
              value={achForm.organization || ''}
              onChange={(e) => setAchForm({ ...achForm, organization: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Date (e.g. 2025)"
              value={achForm.date || ''}
              onChange={(e) => setAchForm({ ...achForm, date: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="url"
              placeholder="Reference / Documentation URL (optional)"
              value={achForm.linkUrl || ''}
              onChange={(e) => setAchForm({ ...achForm, linkUrl: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={achForm.description || ''}
              onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <label className="md:col-span-2 inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(achForm.isSample)}
                onChange={(e) => setAchForm({ ...achForm, isSample: e.target.checked })}
              />
              <span><HighlightSampleText text="Mark as Sample Entry" /></span>
            </label>
          </div>
        )}

        {domain === 'blog' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Article Title *"
              value={blogForm.title || ''}
              onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Category (e.g. BGP & Routing, MikroTik RouterOS) *"
              value={blogForm.category || ''}
              onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Tags (comma-separated)"
              value={(blogForm.tags || []).join(', ')}
              onChange={(e) => setBlogForm({ ...blogForm, tags: splitCsv(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Publish Date (YYYY-MM-DD)"
              value={blogForm.publishedAt || ''}
              onChange={(e) => setBlogForm({ ...blogForm, publishedAt: e.target.value })}
              className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={2}
              placeholder="Short Excerpt *"
              value={blogForm.excerpt || ''}
              onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={5}
              placeholder="Full Article Body (separate paragraphs with blank line) *"
              value={blogForm.content || ''}
              onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              rows={3}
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
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(blogForm.isSample)}
                  onChange={(e) => setBlogForm({ ...blogForm, isSample: e.target.checked })}
                />
                <span><HighlightSampleText text="Mark as Sample Entry" /></span>
              </label>
            </div>
          </div>
        )}

        {domain === 'gallery' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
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
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(galleryForm.isSample)}
                  onChange={(e) => setGalleryForm({ ...galleryForm, isSample: e.target.checked })}
                />
                <span><HighlightSampleText text="Mark as Sample Entry" /></span>
              </label>
            </div>
          </div>
        )}

        {domain === 'testimonials' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Endorser Full Name *"
              value={testForm.authorName || ''}
              onChange={(e) => setTestForm({ ...testForm, authorName: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Role / Title *"
              value={testForm.authorRole || ''}
              onChange={(e) => setTestForm({ ...testForm, authorRole: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              placeholder="Organization *"
              value={testForm.organization || ''}
              onChange={(e) => setTestForm({ ...testForm, organization: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              rows={3}
              placeholder="Verified Endorsement Quote (min 10 chars) *"
              value={testForm.quote || ''}
              onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })}
              className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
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
                    <HighlightSampleText text={p.title} />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <HighlightSampleText text={p.category} /> · {p.isPublished ? 'Published' : 'Draft'}
                    {p.isSample ? (
                      <>
                        {' · '}
                        <HighlightSampleText text="Sample" />
                      </>
                    ) : null}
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
                    <HighlightSampleText text={`${item.role} — ${item.company}`} />
                  </p>
                  <p className="text-xs font-mono text-slate-500">
                    {item.startDate} to {item.isCurrent ? 'Present' : item.endDate}
                    {item.isSample ? (
                      <>
                        {' · '}
                        <HighlightSampleText text="Sample" />
                      </>
                    ) : null}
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
            skills.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    <HighlightSampleText text={item.name} />
                  </p>
                  <p className="text-xs text-slate-500">
                    <HighlightSampleText text={`${item.category} · ${item.proficiency}`} />
                    {item.isSample ? (
                      <>
                        {' · '}
                        <HighlightSampleText text="Sample" />
                      </>
                    ) : null}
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
            ))}

          {domain === 'certifications' &&
            certifications.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    <HighlightSampleText text={item.name} />
                  </p>
                  <p className="text-xs text-slate-500">
                    <HighlightSampleText text={`${item.kind} · ${item.issuer}`} />
                    {item.isSample ? (
                      <>
                        {' · '}
                        <HighlightSampleText text="Sample" />
                      </>
                    ) : null}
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

          {domain === 'education' &&
            education.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    <HighlightSampleText text={item.degree} />
                  </p>
                  <p className="text-xs text-slate-500">
                    <HighlightSampleText text={`${item.institution} · ${item.period}`} />
                    {item.isSample ? (
                      <>
                        {' · '}
                        <HighlightSampleText text="Sample" />
                      </>
                    ) : null}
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
                    <HighlightSampleText text={item.title} />
                  </p>
                  <p className="text-xs text-slate-500">
                    <HighlightSampleText text={`${item.category} · ${item.date}`} />
                    {item.isSample ? (
                      <>
                        {' · '}
                        <HighlightSampleText text="Sample" />
                      </>
                    ) : null}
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
                    <HighlightSampleText text={item.title} />
                  </p>
                  <p className="text-xs text-slate-500">
                    <HighlightSampleText text={item.category} /> · {item.readingTimeMinutes} min · {item.isPublished ? 'Published' : 'Draft'}
                    {item.isSample ? (
                      <>
                        {' · '}
                        <HighlightSampleText text="Sample" />
                      </>
                    ) : null}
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
                      <HighlightSampleText text={item.title} />
                    </p>
                    <p className="text-xs text-slate-500">
                      <HighlightSampleText text={item.category} /> · {item.isPublished ? 'Published' : 'Hidden'}
                      {item.isSample ? (
                        <>
                          {' · '}
                          <HighlightSampleText text="Sample" />
                        </>
                      ) : null}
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
                      <HighlightSampleText text={`${item.authorName} — ${item.organization}`} />
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      <HighlightSampleText text={item.quote} />
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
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
