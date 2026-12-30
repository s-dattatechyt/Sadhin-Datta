import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import helmet from 'helmet';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json';
import { buildResumePdfBytes, stripViteClientHmrConnect } from './src/utils/portfolioLogic.ts';

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'sadhindatta.techyt@gmail.com').toLowerCase();

if (!getApps().length) {
  initializeApp({
    projectId: firebaseConfig.projectId,
  });
}
const adminAuth = getAuth();

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const MEDIA_DIR = path.resolve(UPLOADS_ROOT, 'media');
const CV_DIR = path.resolve(UPLOADS_ROOT, 'cv');
fs.mkdirSync(MEDIA_DIR, { recursive: true });
fs.mkdirSync(CV_DIR, { recursive: true });

const app = express();
app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    frameguard: false,
  })
);
app.use(express.json({ limit: '1mb' }));

// Simple sliding-window rate limiter with opportunistic pruning
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    if (rateBuckets.size > 200) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please wait and try again.' });
    }
    bucket.count += 1;
    return next();
  };
}

interface AuthedRequest extends Request {
  adminEmail?: string;
}

async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const token = header.slice('Bearer '.length).trim();
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    if (!decoded.email_verified || !email) {
      return res.status(403).json({ error: 'Forbidden: verified administrator account required' });
    }

    const dbBase = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;
    const primaryRes = await fetch(`${dbBase}/admin_config/primary`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (primaryRes.ok) {
      const primaryDoc = (await primaryRes.json()) as {
        fields?: { primaryEmail?: { stringValue?: string } };
      };
      const primaryEmail = (primaryDoc.fields?.primaryEmail?.stringValue || '').toLowerCase();
      if (primaryEmail === email) {
        req.adminEmail = email;
        return next();
      }
    } else if (primaryRes.status === 404 && email === ADMIN_EMAIL) {
      req.adminEmail = email;
      return next();
    }

    const accessRes = await fetch(`${dbBase}/admin_access/${encodeURIComponent(email)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (accessRes.ok) {
      req.adminEmail = email;
      return next();
    }

    return res.status(403).json({ error: 'Forbidden: verified administrator account required' });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
}

function isValidSafeFilename(name: string): boolean {
  return /^[a-zA-Z0-9._-]+$/.test(name) && !name.includes('..');
}

function resolveConfinedPath(baseDir: string, filename: string): string | null {
  if (!isValidSafeFilename(filename)) return null;
  const resolved = path.resolve(baseDir, filename);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

function verifyMagicBytes(buffer: Buffer, mimeType: string): 'image' | 'pdf' | null {
  if (buffer.length < 4) return null;
  // PNG: 89 50 4E 47
  if (
    mimeType === 'image/png' &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image';
  }
  // JPEG: FF D8 FF
  if (
    (mimeType === 'image/jpeg' || mimeType === 'image/jpg') &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'image';
  }
  // WEBP: RIFF....WEBP
  if (
    mimeType === 'image/webp' &&
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image';
  }
  // PDF: %PDF
  if (mimeType === 'application/pdf' && buffer.subarray(0, 4).toString('ascii') === '%PDF') {
    return 'pdf';
  }
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post(
  '/api/media/upload',
  rateLimit(25, 60_000),
  requireAdmin,
  upload.single('file'),
  (req: AuthedRequest, res: Response) => {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }
    const kind = verifyMagicBytes(file.buffer, file.mimetype);
    if (!kind) {
      return res.status(400).json({
        error: 'Unsupported or invalid file signature. Allowed: PNG, JPEG, WEBP, PDF.',
      });
    }
    if (kind === 'image' && file.size > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Images must be 5 MB or smaller.' });
    }
    const extMap: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/webp': '.webp',
      'application/pdf': '.pdf',
    };
    const ext = extMap[file.mimetype] || '';
    const baseClean = path
      .basename(file.originalname, path.extname(file.originalname))
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .slice(0, 48);
    const id = `${baseClean || 'asset'}-${crypto.randomBytes(4).toString('hex')}`;
    const storedName = `${id}${ext}`;
    const targetDir = req.query.bucket === 'cv' && kind === 'pdf' ? CV_DIR : MEDIA_DIR;
    const destPath = resolveConfinedPath(targetDir, storedName);
    if (!destPath) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    fs.writeFileSync(destPath, file.buffer);
    const urlPath =
      targetDir === CV_DIR ? `/api/cv/file/${storedName}` : `/api/media/file/${storedName}`;
    return res.status(201).json({
      id,
      fileName: storedName,
      url: urlPath,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      kind,
    });
  }
);

app.get('/api/media/file/:filename', (req: Request, res: Response) => {
  const filename = String(req.params.filename || '');
  const resolved = resolveConfinedPath(MEDIA_DIR, filename);
  if (!resolved || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  return res.sendFile(resolved);
});

app.get('/api/cv/file/:filename', (req: Request, res: Response) => {
  const filename = String(req.params.filename || '');
  const resolved = resolveConfinedPath(CV_DIR, filename);
  if (!resolved || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'CV file not found' });
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.sendFile(resolved);
});

app.delete('/api/media/:bucket/:filename', rateLimit(30, 60_000), requireAdmin, (req: Request, res: Response) => {
  const bucket = String(req.params.bucket || '');
  const filename = String(req.params.filename || '');
  const baseDir = bucket === 'cv' ? CV_DIR : MEDIA_DIR;
  const resolved = resolveConfinedPath(baseDir, filename);
  if (!resolved) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
  return res.json({ ok: true });
});

app.post('/api/cv/generate-pdf', rateLimit(20, 60_000), (req: Request, res: Response) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const name = typeof body.name === 'string' && body.name.trim() ? body.name.slice(0, 80) : 'Sadhin Datta';
  const headline =
    typeof body.headline === 'string' && body.headline.trim()
      ? body.headline.slice(0, 140)
      : 'Network Engineer | ISP Infrastructure | Routing & Switching';
  const email =
    typeof body.email === 'string' && body.email.trim() ? body.email.slice(0, 120) : 'sadhindatta.techyt@gmail.com';
  const location =
    typeof body.location === 'string' && body.location.trim() ? body.location.slice(0, 80) : 'Dhaka, Bangladesh';
  const summary =
    typeof body.summary === 'string' && body.summary.trim()
      ? body.summary.slice(0, 800)
      : 'Sample Network Engineer profile resume. Replace with verified CV PDF via the Admin Dashboard.';
  const skills = Array.isArray(body.skills)
    ? body.skills.filter((s: unknown): s is string => typeof s === 'string').slice(0, 12)
    : ['BGP / OSPF Routing', 'MikroTik RouterOS', 'GPON / OLT Operations'];
  const experiences = Array.isArray(body.experiences)
    ? body.experiences.filter((s: unknown): s is string => typeof s === 'string').slice(0, 8)
    : ['Sample Regional ISP — Network Operations Engineer'];

  const bytes = buildResumePdfBytes({
    name,
    headline,
    email,
    location,
    summary,
    skills,
    experiences,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="network-engineer-cv.pdf"');
  res.send(Buffer.from(bytes));
});

app.get('/robots.txt', (req: Request, res: Response) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  res.type('text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req: Request, res: Response) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const routes = [
    '/',
    '/projects',
    '/projects/office-vlan-intervlan-routing',
    '/projects/mikrotik-pppoe-pcq-queues',
    '/projects/single-area-ospf-dual-isp-failover',
    '/projects/gpon-optical-verification-librenms',
    '/blog',
    '/blog/ipv4-subnetting-cidr-practical-guide',
    '/blog/vlan-access-trunk-intervlan-routing',
    '/blog/pppoe-mtu-1492-tcp-mss-clamping',
    '/blog/noc-step-by-step-connectivity-triage',
    '/labs',
    '/gallery',
    '/contact',
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${baseUrl}${r}</loc><changefreq>weekly</changefreq></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml');
  res.send(xml);
});

async function startServer() {
  const httpServer = http.createServer(app);
  const disableHmr = process.env.DISABLE_HMR === 'true';

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });

    if (disableHmr) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) return next();
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-cache');
          return res.send(stripViteClientHmrConnect(result.code));
        } catch {
          return next();
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
