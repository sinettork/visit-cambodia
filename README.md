# CamboQuest

[CamboQuest](https://www.camboquest.site/) is a bilingual Cambodia travel guide built with Astro 7, Supabase and Vercel.

## Stack

- Astro 7 / TypeScript
- Supabase PostgreSQL
- Supabase Auth for admin sessions
- Supabase Storage for production media
- Vercel adapter
- The public site uses Huawei Sans for English. Khmer text across the site and admin uses the locally hosted [Google Sans](https://fonts.google.com/specimen/Google+Sans) Khmer subset (weights 400–700, [SIL Open Font License](public/fonts/google-sans-OFL.txt)). The public site keeps Noto Sans Khmer as a fallback.
- Admin pages and sign-in use Open Sans for English, bundled locally with `@fontsource-variable/open-sans`. The CamboQuest wordmark keeps its original typeface.

The local preview uses the regular and bold Huawei Sans web fonts from [Huawei’s English homepage](https://www.huawei.com/en/). Confirm web embedding and redistribution rights before publishing. See [travel photography credits](docs/travel-photos.md) for the local images.

## Development

Use Node.js 24 (see .nvmrc).

1. If you don't already have a local `.env`, copy `.env.example` to `.env`.
2. Set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the same Supabase project. Restart the dev server after changing either value.
3. Run npm ci (or npm install).
4. Run npm run dev.

The public site is rendered primarily as Astro HTML. Interactive behavior is limited to small client-side scripts/islands.

## Production

- npm run check
- npm run build
- node scripts/verify-admin-hosts.mjs

The build prerenders pages from Supabase, so PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_PUBLISHABLE_KEY must be set (locally in .env, on Vercel in project settings, in GitHub Actions as repository secrets).

The public and staff Vercel projects use the same Astro code. [Set up and test the protected admin project](docs/admin-host.md) before releasing this change to the public site. The public project always returns 404 for staff routes.

## Routes

Public routes use /en/... and /km/....

Staff enter at [admin.camboquest.site](https://admin.camboquest.site/). Super admins invite Editors and Admins from **System → Staff management**. The staff domain requires a Vercel identity with deployment access before the CamboQuest login page. Supabase Auth, active staff membership, two-step verification and PostgreSQL RLS control access inside the app. All `/admin` and `/api/admin` paths below refer to that host. Local development uses `http://localhost:4321/admin` with `npm run dev`.

## Admin AI writer

**Local setup**

1. Sign in to [Google AI Studio](https://aistudio.google.com/apikey). Use a dedicated **Free Tier** project with billing disabled. Complete [project verification](https://aistudio.google.com/docs/verification) if requested.
2. Create a Gemini API key for that project. In the project root, set `GEMINI_API_KEY` in the ignored `.env.local` file. Keep the key on the server and never prefix it with `PUBLIC_`.
3. Restart the development server with Node 24 and `npm run dev`. Open **Content → Places** and choose a place or **New place**.

**Generate all content** opens an editable preview of the place name, province and current guide text. Add verified facts, then generate the summary, about, history, highlights, visit plan and traveler tips in English and Khmer. One request produces up to twelve drafts. Uncheck any fields you want to keep. **Apply all** or **Apply selected** only changes the form. You can undo the most recent application. Save separately after checking the facts and translations.

**Content → AI writer** and the individual **AI writer** buttons in place, province and homepage banner forms also support single-field drafts, translation and editing. **Copy prompt** still works without a key. Paste a reply with `EN:` and `KM:` headings into either box to separate the drafts.

Generation sends the visible notes and instructions to Google. Use only public information. [Google's unpaid service terms](https://aistudio.google.com/docs/terms#unpaid-services) describe how prompts and replies may be used. The server calls [Gemini 3.1 Flash-Lite](https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite) with no tools, automatic retries or paid fallback. It cannot determine your billing tier from a key. A paid project can incur charges. Check the [active quota](https://aistudio.google.com/rate-limit) if requests are limited. The app also limits generation to ten requests per minute per staff account across production instances.

## Production traffic controls

Both Vercel projects log suspected bots. On the public project, the edge rule allows 240 requests per IP per minute across the root, language pages and APIs. Keep static assets outside the rule. On the staff project, the edge rule limits sign-in and verification submissions to 12 per IP per five minutes and a separate rule denies cross-site mutations.

Staff permissions require an active staff record, a valid MFA session in Supabase Auth and the verified TOTP factor bound to that session. Sign-in and enrollment stay accessible. Removing a session or its factor withdraws access without waiting for the access token to expire.

The shared limiter uses a distinct production-only `CQ_BUDGET_KEY` on each project. After applying the migrations, generate 32 random bytes as 64 hexadecimal characters for each key. Store the exact text in the corresponding Vercel sensitive variable and register only the SHA-256 digest of that text in `cq_guard.keys.digest` as a bytea value. The two scopes are `public` for visit-cambodia and `staff` for camboquest-admin. Never commit raw values, expose them to clients or use a Supabase service-role key here. Refresh both the registration and the corresponding deployment during rotation.

The application checks local rolling counters first. The database enforces fixed windows for each operation, using keyed pseudonyms for client IPs or staff IDs. The public project covers free-text searches and affiliate clicks. The staff project covers sign-in, invitations, MFA and writing. Rejected requests get HTTP 429. If the shared service times out, local and edge limits stay in effect while the application backs off for ten seconds. Staff session verification still denies access when unavailable. Review server logs for shared budget warnings and compare aggregate traffic with normal usage before changing limits.

## Search indexing

Use `https://www.camboquest.site` for both languages. The permanent redirect in `vercel.json` keeps old links working and leaves the Google and Bing verification files accessible on the previous host. Keep those files in `public/`.

The [IndexNow key file](public/1eb0b9a2d6ad491d98de78a4fcb24d88.txt) is public proof of host ownership for URL notifications. Only notify search engines about URLs that have changed. The site does not submit anything automatically during builds.

`/robots.txt` points to `/sitemap.xml` and excludes `/api/` from crawling. Neither file lists staff URLs. The public project returns 404 for both admin route families without redirecting to the staff host.

The sitemap uses published Supabase record and guide edits for destination and province pages. Directory dates reflect the listings on each page. When a source-authored page changes substantially, update its entry in `src/data/page-revisions.ts` with the actual content revision time. Omit an unknown date. Rebuilds and styling changes alone do not change these dates.

## Supabase

The app reads the project URL and publishable key from the environment. When changing projects, verify the catalogue in the destination before switching hosted builds. Rebuild to refresh prerendered pages.

For an empty Supabase project, apply the migrations in `supabase/migrations` in filename order, then load `supabase/seed.sql` once. The seed contains the bilingual public catalogue. It uses upserts and can overwrite editorial changes if rerun. Auth accounts, administrator assignments, audit history and Storage uploads require a separate backup.

Core public tables:

- provinces
- places
- province_guides
- place_guides

Admin tables:

- admin_users
- admin_audit_log
- homepage_banners
- partners
- partner_campaigns

See [staff setup and partner campaigns](docs/admin-production-readiness.md#partners-and-sponsors) for the first administrator, private contacts, bilingual guide credits, [affiliate programs](docs/admin-production-readiness.md#affiliate-programs) and [click reports](docs/admin-production-readiness.md#affiliate-clicks).

RLS is enabled on all exposed application tables.

## Homepage event banners

Apply `supabase/migrations/20261224013734_homepage_event_banners.sql` after the existing admin migrations. An admin or super admin can open **Content → Homepage banners** at `/admin/banners`. Choose a festival such as Khmer New Year to link the relevant guide and fill both titles, or enter a custom event in English and Khmer.

Upload one to eight slides per event. Use the arrows to order them, choose 3–30 seconds per slide and set the first and last days in Cambodia. Set both dates to the same day for a one-day event. Choose **Published** and save. Overlapping events play in ascending display order. Drafts, paused events and dates outside the schedule leave the original Angkor Wat banner in place unless another event is live. Changes appear on the next homepage cache refresh.

| Design | Canvas | How it displays |
| --- | --- | --- |
| Homepage desktop | 1920 × 900 px | Required for every slide. The title and controls sit below the image. |
| Homepage mobile | 1080 × 1200 px | Optional up to 680 CSS pixels wide. Phones otherwise show the complete desktop artwork. |
| Province and place photo | 1740 × 1200 px | Recommended source size. Keep subjects near the center for square crops. |

Download SVG templates from **Media library** or the banner editor. Remove guides before exporting JPEG, PNG or WebP files up to 4 MB each. Use the banner editor to upload homepage artwork so the server checks the exact dimensions. Uploaded files are public media, including those attached to drafts. Removing a slide or deleting an event leaves the files available for reuse.

## Migration status

The legacy Next.js + MySQL runtime has been removed from the migration branch. The current branch is the replacement architecture and is intended to preserve the existing visual DNA while reducing runtime complexity and client JavaScript.

The previous MySQL schema and runtime are not part of the active application. Supabase migrations under supabase/migrations are the source of truth for the production database schema.

Before production cutover, create the first admin user in Supabase Auth and link it in admin_users, then verify Vercel environment variables and media storage.
