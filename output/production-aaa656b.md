# CamboQuest Admin production release

Vercel completed [deployment 5GymanqbJyJs7zw3fi3Ztaq8hhEQ](https://vercel.com/sinettorks-projects/visit-cambodia/5GymanqbJyJs7zw3fi3Ztaq8hhEQ) on 24 December 2026 at 10:32 Cambodia time. The [release commit](https://github.com/sinettork/visit-cambodia/commit/aaa656be28bdea5431ae8c1a82b0265c08a0ea07) is on `main`. The preceding production revision was `0b5a34c`.

## Verification

- The [live login](https://www.camboquest.site/admin/login) served `admin.B6zmfVeP.css`, matching the release build. Open Sans loaded and the page fit at 390 and 1440 pixels. Unauthenticated visits to the dashboard, banners, partners and affiliate reports redirected to sign-in.
- The [English](https://www.camboquest.site/en) and [Khmer](https://www.camboquest.site/km) homepages returned HTTP 200 with the original panorama. No live banner was scheduled.
- The [desktop](https://www.camboquest.site/banner-templates/desktop.svg), [mobile](https://www.camboquest.site/banner-templates/mobile.svg) and [guide](https://www.camboquest.site/banner-templates/guide.svg) SVGs returned 1920 × 900, 1080 × 1200 and 1740 × 1200 respectively.
- The isolated release build passed 81 tests, Astro type checking, the production build, 93 route checks, two search checks and 23 end-to-end test groups. Authenticated browser tests used mock records. No production login or live test campaign was created.
- [GitHub Verify](https://github.com/sinettork/visit-cambodia/actions/runs/51500618589) passed tests and type checking. It stopped because one or both of `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` were unavailable to the workflow. [Repository Actions secrets](https://github.com/sinettork/visit-cambodia/settings/secrets/actions) were left unchanged.

## Supabase migration history

| Migration | Repository version | Applied production version |
| --- | --- | --- |
| homepage_event_banners | 20261224013734 | 20261224013734 (already present) |
| affiliate_campaigns | 20261223020154 | 20261224032410 |
| affiliate_clicks | 20261223022441 | 20261224032415 |

Supabase assigned the two affiliate versions at application time. Match the names and SQL before any future migration sync to avoid applying them twice. Both partner and campaign tables had zero rows before and after. Read-only checks confirmed the owner role could query the tables and report, anonymous users lacked report execution privileges, and row-level security was enabled on click totals. No clicks were recorded during verification.

Supabase also flagged existing [definer functions](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable) for administrator updates and media logging, [leaked password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) being off and [unused indexes](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index) on the empty business tables. The release left the existing auth settings and functions unchanged.
