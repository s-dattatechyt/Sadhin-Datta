# Firestore Security Specification

## 1. Data Invariants
1. Public visitors can only read published portfolio data (`site_settings`, `portfolio_sections`, `skills`, `experiences`, `certifications`, `courses`, `education`, `achievements`, `cv_versions`, `media_assets`, and `projects`/`blog_posts`/`testimonials` where `isPublished == true`).
2. Only verified administrators (`request.auth != null && request.auth.token.email_verified == true` and matching bootstrapped owner email or `/admins/{uid}` record) can create, update, or delete portfolio content, media metadata, or CV records.
3. Contact submissions (`contact_submissions`) contain PII and are strictly write-only (`create` with `status == 'unread'` and `createdAt == request.time`) for public visitors, and read/update/delete only for verified admins.
4. Analytics events (`analytics_events`) are strictly append-only (`create` with bounded keys and `createdAt == request.time`) for public visitors and read/delete only for verified admins.
5. Audit logs (`audit_logs`) are strictly immutable (`create` and `read` by verified admins only; `update` and `delete` denied).
6. Every string and list field enforces strict `.size()` bounds and strict `hasOnly()` / `affectedKeys().hasOnly()` checks to prevent shadow fields and resource exhaustion.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/projects/proj_1` with `{ title: "Hacked" }` -> `PERMISSION_DENIED`.
2. Spoofed admin email with `email_verified: false` attempting write to `/site_settings/global` -> `PERMISSION_DENIED`.
3. Non-admin authenticated user attempting `list` or `get` on `/contact_submissions` -> `PERMISSION_DENIED`.
4. Contact submission with shadow field `{ ..., isAdmin: true }` -> `PERMISSION_DENIED`.
5. Contact submission with `status: "read"` on create -> `PERMISSION_DENIED`.
6. Contact submission with forged past `createdAt` timestamp -> `PERMISSION_DENIED`.
7. Contact submission with 10,000-character message -> `PERMISSION_DENIED`.
8. Non-admin attempting to read `/projects/draft_1` where `isPublished == false` -> `PERMISSION_DENIED`.
9. Non-admin attempting `list` on `/blog_posts` without `isPublished == true` constraint -> `PERMISSION_DENIED`.
10. Admin attempting to mutate `createdAt` on an existing project -> `PERMISSION_DENIED`.
11. Anyone attempting `update` or `delete` on `/audit_logs/log_1` -> `PERMISSION_DENIED`.
12. Path variable ID poisoning (e.g. `id = "invalid/../../path"` or `> 128` chars) -> `PERMISSION_DENIED`.
