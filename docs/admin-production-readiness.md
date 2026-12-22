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

Apply all pending migrations through `20261222092936_partner_campaigns.sql` before deploying these flows. For projects that already have the October 20 publishing pipeline, check for all three October 19 migrations as well. These create the transactional save functions and audit triggers. Keep public site image URLs pointed to the returned `admin-media` URL. The application does not delete uploaded objects, which avoids breaking images already used by published content. Existing published places and provinces remain available. Completeness is enforced when records are edited or published.

## Staff access

Keep **Allow new users to sign up** and **Allow anonymous sign-ins** disabled in Supabase Auth. These project settings are separate from the SQL migrations. After a restore, confirm both settings and the existing email confirmation requirement. Provision the first staff identity through Supabase Auth and explicitly link its user ID to an active staff role. Public visitors do not need an account.

The staff-management function must deny anonymous execution. The authenticated grant lets the application call it, and the function separately requires an active super-admin. Check both effective privileges after a restore.

For the first owner, create the intended identity in Supabase Authentication, verify its email and copy its user UUID. In the table editor add one `admin_users` row with that UUID in `user_id`, a display name, role `super_admin` and `is_active` enabled. Verify the sign-in at `/admin/login`. Keep this account separate from business contacts.

## Partners and sponsors

1. Active admins and super admins can open **Business → Partners & sponsors**. Add an organization once and reuse it across campaigns. Contact details and notes are private. Avoid storing passwords, financial details or documents here.
2. Select **Add campaign**, choose collaboration or sponsorship and save a draft. Use sponsorship for paid placements. Each campaign can credit one destination. Separate campaigns can have different dates, placements and names.
3. Enter the agreed English and Khmer display names and review the preview. With permission to publish, select the destination, set the dates, check **Show this credit during the approved dates** and set **Approved**. Approval alone keeps the campaign private.
4. Check both public language versions. The publication window includes the last day in Cambodia. A cached guide without a credit may take up to three minutes to refresh. Credited responses bypass shared caching. Pause a campaign to stop its credit or archive it to retain the record.

The database exposes only the disclosure type and public names for eligible published destinations. A paused province or destination suppresses its credits. Admin activity records changed field names only. Editors cannot view business activity or manage these records. The feature adds no third-party links, scripts, payments or partner logins.

`npm test` applies the migrations to disposable PostgreSQL and tests the role and date rules. `npm run test:admin:e2e` exercises both language versions against a local mock. Neither test creates production accounts or campaigns.

## Remaining production work

1. Add an admin invitation flow backed by the Supabase Auth admin API; first-user setup and linking Auth identities are still manual.
2. Add password recovery and MFA, then verify authenticated email delivery and account recovery.
3. Verify database migrations and RLS policies in a staging Supabase project, then exercise editor/admin permissions and publishing triggers before production cutover.
4. Configure and test database and uploaded-media backups, plus a supported content rollback flow before enabling destructive delete actions.
