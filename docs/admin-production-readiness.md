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

Apply all pending migrations through `20261229070237_staff_invitations.sql` before deploying these flows. For projects that already have the October 20 publishing pipeline, check for all three October 19 migrations as well. These create the transactional save functions and audit triggers. Keep public site image URLs pointed to the returned `admin-media` URL. The application does not delete uploaded objects, which avoids breaking images already used by published content. Existing published places and provinces remain available. Completeness is enforced when records are edited or published.

## Staff access

Follow the [admin host rollout](admin-host.md) before switching the public deployment. Super admins manage invitations and roles inside CamboQuest. Staff need their own email address and authenticator app. Staff must pass the Vercel access check for the staff deployment before signing in. They do not need Supabase project membership.

Keep **Allow new users to sign up** and **Allow anonymous sign-ins** disabled in Supabase Auth. These project settings are separate from the SQL migrations. After a restore, confirm both settings and the existing email confirmation requirement. Provision the first staff identity through Supabase Auth and explicitly link its user ID to an active staff role. Public visitors do not need an account.

The staff-management function must deny anonymous execution. The authenticated grant lets the application call it, and the function separately requires an active super-admin. Check both effective privileges after a restore.

For the first owner, create the intended identity in Supabase Authentication, verify its email and copy its user UUID. In the table editor add one `admin_users` row with that UUID in `user_id`, a display name, role `super_admin` and `is_active` enabled. Verify the sign-in at [admin.camboquest.site](https://admin.camboquest.site/). Keep this account separate from business contacts.

## Partners and sponsors

1. Active admins and super admins can open **Business → Partners & sponsors**. Add an organization once and reuse it across campaigns. Contact details and notes are private. Avoid storing passwords, financial details or documents here.
2. Select **Add campaign**, choose collaboration or sponsorship and save a draft. Use sponsorship for paid placements. Each campaign can credit one destination. Separate campaigns can have different dates, placements and names.
3. Enter the agreed English and Khmer display names and review the preview. With permission to publish, select the destination, set the dates, check **Show on the published guide during the approved dates** and set **Approved**. Approval alone keeps the campaign private.
4. Check both public language versions. The publication window includes the last day in Cambodia. A cached guide without a credit may take up to three minutes to refresh. Credited responses bypass shared caching. Pause a campaign to stop its credit or archive it to retain the record.

A paused province or destination suppresses its credits and affiliate links. Admin activity records changed field names only. Editors cannot view business activity or manage these records.

### Affiliate programs

Apply `20261223020154_affiliate_campaigns.sql` before deploying the updated admin screens. It preserves existing partners and credits and creates no applications or campaigns.

1. In **Partners & sponsors**, choose Booking.com, Trip.com, Agoda, Klook or Viator. If the organization is already in your directory, edit that record and choose its program. Only one organization can hold each program.
2. Apply directly with the provider. Use **Application stage** to record progress and **Private notes** to record agreed terms and review dates. Set **Approved** only after the provider confirms acceptance. Changing the stage does not submit an application.
3. Select **Add campaign → Affiliate link**. Pick the published destination or hotel guide and a relevant booking option. Save a private draft while waiting for the link. Use one offer per booking option per guide so readers can distinguish them.
4. Paste the full partner-issued link. Check the destination, tracking parameters and program rules before publication. Only direct HTTPS URLs on the selected domain or its www host are supported. Request a separate review for a network or short domain. Never paste credentials or visitor information into a link.
5. Review the bilingual booking preview, set both offer display dates, approve the campaign and explicitly enable guide display. Use the English and Khmer guide preview links to check the public page. These dates determine when the link appears; they are not guest check-in or check-out dates. For an ongoing offer, choose a future end date and extend it before it expires. The public booking link appears only when the partner and campaign are approved, display is enabled and today's date is in range. Restricted guides omit booking links. Visitors see the provider, booking option and tracking URL. Contact details, application stages and internal notes stay private.
6. Pause a campaign to hide a single link or pause the program to hide all its links. Reapproving a program restores any enabled campaigns still in date. Use the provider dashboard for bookings and commissions.

### Where to stay

Visitors can find accommodation by property name, province or a published landmark. A landmark search shows stays in the same province. The directory uses published guides. Room inventory and prices are confirmed by the provider.

Cards in **Where to Stay** open the guide. A hotel with one approved stay partner links directly to that provider. With multiple providers, **Check availability** opens `/{lang}/booking/{slug}` with one row per provider. An expired or paused comparison returns to the guide. Hotels without active offers have no booking action. Other guides label stay offers as nearby. Booking pages are excluded from search indexing and ads.

To show partner logos, set `PUBLIC_BRANDFETCH_CLIENT_ID` to the public [Brandfetch Logo API client ID](https://developers.brandfetch.com/) in local `.env` or the Vercel build environment. Restart development or rebuild after changing it. Keep private API keys out of public settings. Browsers load the artwork directly from Brandfetch using the program domain and send only the site origin as the referrer. If the setting is empty or an image fails, the partner name still works.

Follow each partner’s brand guidelines. Approved PNG wordmarks in `src/assets/partners/` (for example `booking.com.png`) take precedence in the booking chooser after a rebuild.

Use **Check rates on** for a stay campaign. A direct Booking.com Cambodia hotel URL under `/hotel/kh/` ending in `.html` can carry dates, adults and rooms from the planner. For this to work, use only the provider's `aid`, `label`, `lang`, `selected_currency` or `mcid` parameters. Only use links the program permits you to customize. Other URLs, including links with existing date or guest parameters, are left intact.

Dates and occupancy are optional and stay in the current browser tab. They are excluded from CamboQuest search, sharing and click reports. They travel to the booking provider only when the visitor follows a supported link. The partner handles reservations and payment.

### Affiliate clicks

Open **Business → Affiliate clicks** as an active administrator. The default period includes today and the previous 29 calendar days in Cambodia. Select a partner to narrow the top ten destinations. The total and partner ranking always cover all partners for the selected period. Choose **All partners** to clear the filter.

The site records one increment per eligible link activation across English and Khmer guides. Daily counters contain only the date, affiliate domain, place ID and count. Pausing links preserves historical totals. The analytics feature adds no visitor IDs or cookies.

Direct booking links work even when JavaScript or tracking is blocked. The same-origin endpoint limits requests per server instance, and the database checks for an eligible published offer before incrementing. Anonymous submissions can be repeated, and some browsers may drop events. Use the counts to compare interest. They do not measure unique visitors, bookings or commissions.

`npm test` applies the migrations to disposable PostgreSQL and tests the role and date rules. `npm run test:admin:e2e` exercises both language versions against a local mock. Neither test creates production accounts or campaigns.

## Remaining production work

1. Add an admin invitation flow backed by the Supabase Auth admin API; first-user setup and linking Auth identities are still manual.
2. Add password recovery, then verify authenticated email delivery and recovery for staff who lose their authenticator.
3. Verify database migrations and RLS policies in a staging Supabase project, then exercise editor/admin permissions and publishing triggers before production cutover.
4. Configure and test database and uploaded-media backups, plus a supported content rollback flow before enabling destructive delete actions.
