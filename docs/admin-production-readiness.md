# Admin production readiness

## Implemented in this pass

- The media library lists the existing bundled images and uploaded images from the `admin-media` Supabase Storage bucket.
- Active admin users can upload JPEG, PNG and WebP images up to 4 MB. Sharp decodes the image, enforces a 40 MP pixel cap, applies orientation, resizes to at most 2000 × 1600 px, converts to WebP, strips source metadata such as GPS coordinates, uses a generated filename, and records an audit event.
- The media library shows stored image dimensions and file size. Place and province editors store English and Khmer alt text plus photo credit. Public pages use alt text in the active language.
- Publishing a place requires bilingual name and summary, a safe image reference, English and Khmer image alt text, at least one HTTP(S) source URL, and a published province. Publishing a province requires bilingual names, banner and alt text, required bilingual guide sections, and at least one source URL. The server checks these requirements and database triggers enforce the core completeness rules for published records.
- Newly created provinces remain unpublished drafts until an admin publishes a complete guide. Existing provinces retain their current published status after migration.
- Place and province forms can choose from recent uploaded or bundled images, preview the current image URL, or paste a URL directly.
- New place and province forms generate a URL-safe slug from the English name. Editors can still override it.
- The Places list has direct filters for missing images and coordinates, search and pagination. The Provinces list has instant search.
- The bucket is public for visitor-facing image delivery. Only active admin users can list or upload objects through the authenticated API.
- Super admins can change linked administrators' roles and active status. A database function enforces super-admin access, prevents self-lockout, serializes changes and prevents removing the last active super admin. Changes are recorded in the audit log.

Apply `supabase/migrations/20261020130000_admin_media_storage.sql`, `supabase/migrations/20261020133000_admin_user_management.sql`, and `supabase/migrations/20261020140000_admin_publishing_media_pipeline.sql` to the Supabase project before deploying these flows. Keep public site image URLs pointed to the returned `admin-media` URL. The application does not delete uploaded objects, which avoids breaking images already used by published content. Existing published places and provinces are not retroactively blocked by the migration; completeness is enforced when records are edited or published.

## Remaining production work

1. Add an admin invitation flow backed by the Supabase Auth admin API; first-user setup and linking Auth identities are still manual.
2. Add password recovery and MFA, then verify authenticated email delivery and account recovery.
3. Verify database migrations and RLS policies in a staging Supabase project, then exercise editor/admin permissions and publishing triggers before production cutover.
4. Configure and test database and uploaded-media backups, plus a supported content rollback flow before enabling destructive delete actions.
