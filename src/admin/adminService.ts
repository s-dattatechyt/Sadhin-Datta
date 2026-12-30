import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  SEED_ACHIEVEMENTS,
  SEED_BLOG_POSTS,
  SEED_CERTIFICATIONS,
  SEED_COURSES,
  SEED_CV_VERSIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_GALLERY_ITEMS,
  SEED_PROJECTS,
  SEED_SECTIONS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
} from '../data/seedPortfolio';
import {
  LEGACY_SAMPLE_ACHIEVEMENT_IDS,
  LEGACY_SAMPLE_BLOG_IDS,
  LEGACY_SAMPLE_GALLERY_IDS,
  LEGACY_SAMPLE_PROJECT_IDS,
  LEGACY_SEED_CERT_IDS,
  LEGACY_SEED_SKILL_IDS,
  PREVIOUS_DEFAULT_SKILL_IDS,
} from '../utils/portfolioLogic';

export async function logAdminAction(action: string, resource: string, details: string) {
  const actorEmail = auth.currentUser?.email || 'admin';
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      id,
      actorEmail: actorEmail.slice(0, 160),
      action: action.slice(0, 80),
      resource: resource.slice(0, 120),
      details: details.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `audit_logs/${id}`);
  }
}

const CORE_PORTFOLIO_COLLECTIONS = new Set([
  'site_settings',
  'portfolio_sections',
  'skills',
  'experiences',
  'projects',
  'certifications',
  'courses',
  'education',
  'achievements',
  'blog_posts',
  'gallery_items',
  'cv_versions',
]);

async function ensurePortfolioInitializedInFirestore() {
  const settingsRef = doc(db, 'site_settings', 'global');
  const snap = await getDoc(settingsRef).catch(() => null);
  if (snap && snap.exists()) return;

  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.set(settingsRef, { ...SEED_SITE_SETTINGS, createdAt: now, updatedAt: now });
  for (const sec of SEED_SECTIONS) {
    batch.set(doc(db, 'portfolio_sections', sec.id), { ...sec, createdAt: now, updatedAt: now });
  }
  for (const sk of SEED_SKILLS) {
    batch.set(doc(db, 'skills', sk.id), { ...sk, createdAt: now, updatedAt: now });
  }
  for (const exp of SEED_EXPERIENCES) {
    batch.set(doc(db, 'experiences', exp.id), { ...exp, createdAt: now, updatedAt: now });
  }
  for (const proj of SEED_PROJECTS) {
    batch.set(doc(db, 'projects', proj.id), { ...proj, createdAt: now, updatedAt: now });
  }
  for (const cert of SEED_CERTIFICATIONS) {
    batch.set(doc(db, 'certifications', cert.id), { ...cert, createdAt: now, updatedAt: now });
  }
  for (const course of SEED_COURSES) {
    batch.set(doc(db, 'courses', course.id), { ...course, createdAt: now, updatedAt: now });
  }
  for (const edu of SEED_EDUCATION) {
    batch.set(doc(db, 'education', edu.id), { ...edu, createdAt: now, updatedAt: now });
  }
  for (const ach of SEED_ACHIEVEMENTS) {
    batch.set(doc(db, 'achievements', ach.id), { ...ach, createdAt: now, updatedAt: now });
  }
  for (const post of SEED_BLOG_POSTS) {
    batch.set(doc(db, 'blog_posts', post.id), { ...post, createdAt: now, updatedAt: now });
  }
  for (const item of SEED_GALLERY_ITEMS) {
    batch.set(doc(db, 'gallery_items', item.id), { ...item, createdAt: now, updatedAt: now });
  }
  for (const cv of SEED_CV_VERSIONS) {
    batch.set(doc(db, 'cv_versions', cv.id), { ...cv, createdAt: now, updatedAt: now });
  }

  await batch.commit();
}

export async function saveEntityDoc(
  collectionName: string,
  id: string,
  payload: Record<string, unknown>,
  auditSummary: string
) {
  const ref = doc(db, collectionName, id);
  try {
    if (CORE_PORTFOLIO_COLLECTIONS.has(collectionName)) {
      await ensurePortfolioInitializedInFirestore();
    }
    const existing = await getDoc(ref);
    const cleaned = Object.fromEntries(
      Object.entries(payload).filter(([, v]) => v !== undefined)
    );
    if (existing.exists()) {
      const existingData = existing.data();
      await setDoc(ref, {
        ...cleaned,
        id,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('UPDATE', `${collectionName}/${id}`, auditSummary);
    } else {
      await setDoc(ref, {
        ...cleaned,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('CREATE', `${collectionName}/${id}`, auditSummary);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${collectionName}/${id}`);
  }
}

export async function deleteEntityDoc(
  collectionName: string,
  id: string,
  auditSummary: string
) {
  try {
    if (CORE_PORTFOLIO_COLLECTIONS.has(collectionName)) {
      await ensurePortfolioInitializedInFirestore();
    }
    await deleteDoc(doc(db, collectionName, id));
    await logAdminAction('DELETE', `${collectionName}/${id}`, auditSummary);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export async function updateContactStatus(
  id: string,
  status: 'unread' | 'read' | 'archived'
) {
  try {
    await updateDoc(doc(db, 'contact_submissions', id), { status });
    await logAdminAction('UPDATE_STATUS', `contact_submissions/${id}`, `Marked as ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contact_submissions/${id}`);
  }
}

export async function listAdminCollection<T>(
  collectionName: string,
  orderField = 'createdAt'
): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), orderBy(orderField, 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const createdAt =
        data.createdAt && typeof (data.createdAt as { toDate?: () => Date }).toDate === 'function'
          ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
          : (data.createdAt as string | undefined);
      return { ...data, createdAt } as T;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionName);
  }
}

export async function seedDefaultPortfolioToFirestore() {
  const batch = writeBatch(db);
  const now = serverTimestamp();

  // Remove any retired legacy default IDs before writing clean records
  for (const oldId of LEGACY_SEED_SKILL_IDS) {
    batch.delete(doc(db, 'skills', oldId));
  }
  for (const prevId of PREVIOUS_DEFAULT_SKILL_IDS) {
    batch.delete(doc(db, 'skills', prevId));
  }
  for (const oldId of LEGACY_SEED_CERT_IDS) {
    batch.delete(doc(db, 'certifications', oldId));
  }
  batch.delete(doc(db, 'certifications', 'cert_security_plus'));
  batch.delete(doc(db, 'certifications', 'cert_rhcsa'));
  for (const oldId of LEGACY_SAMPLE_PROJECT_IDS) {
    batch.delete(doc(db, 'projects', oldId));
  }
  for (const oldId of LEGACY_SAMPLE_ACHIEVEMENT_IDS) {
    batch.delete(doc(db, 'achievements', oldId));
  }
  for (const oldId of LEGACY_SAMPLE_BLOG_IDS) {
    batch.delete(doc(db, 'blog_posts', oldId));
  }
  for (const oldId of LEGACY_SAMPLE_GALLERY_IDS) {
    batch.delete(doc(db, 'gallery_items', oldId));
  }

  batch.set(doc(db, 'site_settings', 'global'), {
    ...SEED_SITE_SETTINGS,
    createdAt: now,
    updatedAt: now,
  });

  for (const sec of SEED_SECTIONS) {
    batch.set(doc(db, 'portfolio_sections', sec.id), { ...sec, createdAt: now, updatedAt: now });
  }
  for (const sk of SEED_SKILLS) {
    batch.set(doc(db, 'skills', sk.id), { ...sk, createdAt: now, updatedAt: now });
  }
  for (const exp of SEED_EXPERIENCES) {
    batch.set(doc(db, 'experiences', exp.id), { ...exp, createdAt: now, updatedAt: now });
  }
  for (const proj of SEED_PROJECTS) {
    batch.set(doc(db, 'projects', proj.id), { ...proj, createdAt: now, updatedAt: now });
  }
  for (const cert of SEED_CERTIFICATIONS) {
    batch.set(doc(db, 'certifications', cert.id), { ...cert, createdAt: now, updatedAt: now });
  }
  for (const course of SEED_COURSES) {
    batch.set(doc(db, 'courses', course.id), { ...course, createdAt: now, updatedAt: now });
  }
  for (const edu of SEED_EDUCATION) {
    batch.set(doc(db, 'education', edu.id), { ...edu, createdAt: now, updatedAt: now });
  }
  for (const ach of SEED_ACHIEVEMENTS) {
    batch.set(doc(db, 'achievements', ach.id), { ...ach, createdAt: now, updatedAt: now });
  }
  for (const post of SEED_BLOG_POSTS) {
    batch.set(doc(db, 'blog_posts', post.id), { ...post, createdAt: now, updatedAt: now });
  }
  for (const item of SEED_GALLERY_ITEMS) {
    batch.set(doc(db, 'gallery_items', item.id), { ...item, createdAt: now, updatedAt: now });
  }
  for (const cv of SEED_CV_VERSIONS) {
    batch.set(doc(db, 'cv_versions', cv.id), { ...cv, createdAt: now, updatedAt: now });
  }

  try {
    await batch.commit();
    await logAdminAction('SEED', 'portfolio', 'Initialized default portfolio records into Firestore');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
  }
}

export async function uploadFileAuthenticated(
  file: File,
  bucket: 'media' | 'cv'
): Promise<{
  id: string;
  fileName: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  kind: 'image' | 'pdf';
}> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Not authenticated');
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`/api/media/upload?bucket=${bucket}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Upload failed');
  }
  return data;
}

export async function deleteUploadedFileAuthenticated(bucket: 'media' | 'cv', fileName: string) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Not authenticated');
  const res = await fetch(`/api/media/${bucket}/${encodeURIComponent(fileName)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to delete stored file');
  }
}

export async function listAdminAccess() {
  try {
    const snap = await getDocs(query(collection(db, 'admin_access'), limit(100)));
    return snap.docs.map((d) => d.data() as {
      id: string;
      email: string;
      displayName?: string;
      role: 'primary' | 'admin';
      addedBy: string;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_access');
  }
}

export async function addAdminAccount(email: string, displayName?: string) {
  const emailLower = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower)) {
    throw new Error('Please enter a valid Google email address.');
  }
  const actor = (auth.currentUser?.email || 'admin').toLowerCase();
  const payload: Record<string, unknown> = {
    id: emailLower,
    email: emailLower,
    role: 'admin',
    addedBy: actor,
  };
  if (displayName && displayName.trim()) {
    payload.displayName = displayName.trim().slice(0, 100);
  }
  await saveEntityDoc('admin_access', emailLower, payload, `Added administrator ${emailLower}`);
}

export async function removeAdminAccount(email: string) {
  const emailLower = email.trim().toLowerCase();
  await deleteEntityDoc('admin_access', emailLower, `Removed administrator ${emailLower}`);
}

export async function changePrimaryAdminEmail(newEmail: string, removePreviousEmail: boolean, previousEmail: string) {
  const nextLower = newEmail.trim().toLowerCase();
  const prevLower = previousEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextLower)) {
    throw new Error('Please enter a valid Google email address.');
  }
  const actor = (auth.currentUser?.email || prevLower).toLowerCase();

  // 1. Ensure the new email is in admin_access first
  await saveEntityDoc(
    'admin_access',
    nextLower,
    {
      id: nextLower,
      email: nextLower,
      role: 'primary',
      addedBy: actor,
    },
    `Promoted ${nextLower} as primary administrator`
  );

  // 2. Clean up or reassign previous primary email while current session still holds privileges
  if (prevLower && prevLower !== nextLower) {
    if (removePreviousEmail) {
      await deleteDoc(doc(db, 'admin_access', prevLower)).catch(() => {});
      await logAdminAction('DELETE', `admin_access/${prevLower}`, `Removed previous primary admin ${prevLower}`);
    } else {
      const prevSnap = await getDoc(doc(db, 'admin_access', prevLower)).catch(() => null);
      if (prevSnap && prevSnap.exists()) {
        await saveEntityDoc(
          'admin_access',
          prevLower,
          {
            id: prevLower,
            email: prevLower,
            role: 'admin',
            addedBy: actor,
          },
          `Reassigned ${prevLower} to co-admin role`
        );
      }
    }
  }

  // 3. Write admin_config/primary override last
  await saveEntityDoc(
    'admin_config',
    'primary',
    {
      id: 'primary',
      primaryEmail: nextLower,
      updatedBy: actor,
    },
    `Changed primary administrator email to ${nextLower}`
  );
}
