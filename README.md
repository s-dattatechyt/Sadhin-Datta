# NetArch — Network Engineer & ISP Infrastructure Portfolio

Production-ready, recruiter-focused personal portfolio, technical case-study hub, and full-stack CMS built with React, TypeScript, Tailwind CSS, Express, and Firebase (Firestore + Authentication).

## Key Features

- **Public Portfolio**: Hero overview with interactive BGP topology schematic, About, Categorized Technical Skills (10 domains, no fabricated percentages), Experience Timeline, Filterable Projects & Case Studies with syntax-highlighted RouterOS/IOS/Linux configs, Certifications & Workshops, Education, Achievements, Technical Blog / Knowledge Hub, ATS-friendly Online Resume + PDF CV Download, and Zod-validated Contact Form.
- **Protected Admin CMS (`/admin`)**: Google Sign-In restricted to the verified owner account, Visitor & CV Download Analytics (Recharts), Global Settings & Theme/SEO customization, Section Enable/Disable & Reordering, Full CRUD for all content types, Media Library with server-side magic-byte validation, CV Version Manager, Contact Inbox with CSV export, and Immutable Audit Logs.
- **SEO & Security**: Dynamic `<title>` and `<meta>` updates, JSON-LD `ProfilePage` structured data, `/sitemap.xml`, `/robots.txt`, hardened `firestore.rules`, rate-limited Express APIs, and RFC 5737 / RFC 6996 sanitized configuration examples.

## Data Schema & Security Rules

- `firebase-blueprint.json` defines all 15 Firestore entities and collections.
- `firestore.rules` enforces strict schema validation, PII isolation on `contact_submissions`, append-only `analytics_events`, immutable `audit_logs`, and verified admin RBAC (`email_verified == true`).
- Lint security rules locally:
  ```bash
  npx eslint firestore.rules
  ```

## Environment Variables

See `.env.example`:
- `GEMINI_API_KEY`: Optional AI Studio runtime key.
- `APP_URL`: Public service URL used by `/robots.txt` and `/sitemap.xml`.
- `ADMIN_EMAIL`: Verified Google email authorized for `/admin` media/CV upload endpoints.

## Running & Building

```bash
npm install
npm run dev      # Starts Express + Vite dev server on port 3000
npm run lint     # TypeScript check (tsc --noEmit)
npm run build    # Builds Vite production bundle to dist/
npm start        # Runs production Express server on port 3000
```

## Replacing Sample Content & Admin Setup

1. Navigate to `/admin` and sign in with your authorized Google account.
2. Open **Dashboard Overview** and click **Initialize Sample Content in Database** (first-time setup).
3. Update **Global Settings**, **Experience**, **Skills**, **Certifications**, **Projects**, and **Blog Posts** to replace all sample template entries with verified personal records.
4. Upload your PDF CV under **Resume / CV PDF** and set it as the active default.

## Backup & Restore Guidance

- **Database**: Export Firestore collections periodically via `gcloud firestore export gs://<your-backup-bucket>` from the Google Cloud Console.
- **Uploaded Media & CVs**: Back up the `./uploads/` directory alongside your Firestore export.
- **Configuration**: Keep `firebase-blueprint.json` and `firestore.rules` version-controlled in Git.
