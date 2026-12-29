# Staff access at admin.camboquest.site

Deploy the same code to two Vercel projects. Keep the current public project and its domains. A separate project keeps [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) scoped to staff. Staff need both deployment access and their existing Supabase sign-in with an authenticator. Sessions stay on the host where they were issued, so staff sign in again after the move.

**Verify the staff project first.** If both projects deploy from `main`, use a production deployment of the release branch on the admin project before merging. Deploying the public changes first will remove the current sign-in page before staff can reach the new one.

## Existing deployment

The Vercel CLI provisioned `camboquest-admin`. Use the existing project for releases. The Terraform files describe a fresh setup. Import the project, environment variable, firewall and domain before managing live resources with Terraform.

## Set up a new project

Use [the Terraform configuration](../infra/admin/main.tf) or the equivalent dashboard steps below. The configuration creates a new `camboquest-admin` project, enables protection on every deployment, installs the firewall rule, sets the production project ID and attaches the subdomain. It does not manage the existing public project, staff accounts or Supabase credentials.

### Terraform

Use Terraform 1.11 or later with the Vercel team that manages `camboquest.site` and has access to the GitHub repository. Supply `VERCEL_API_TOKEN` through your local credential manager and set `TF_VAR_team_id` to the team ID or slug. Run from the repository root.

```sh
terraform -chdir=infra/admin init
terraform -chdir=infra/admin plan
terraform -chdir=infra/admin apply
```

Review the plan for four new resources. Keep the state in a secure location for later changes. If the project or domain is already in use, check ownership before adopting any existing resources. Continue with the environment settings below.

### Vercel dashboard

1. Import the same GitHub repository as a separate project named `camboquest-admin`. Select Astro, Node.js 24 and the repository root.
2. In **Settings → Deployment Protection**, enable **Vercel Authentication → All Deployments**. Standard protection leaves the production domain public. Keep the public project's protection settings unchanged.
3. Enable automatic exposure of [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables). Set `CAMBOQUEST_ADMIN_PROJECT_ID` in Production only to the new project's `prj_…` ID. Leave this variable unset on the public project.
4. In **Firewall**, publish one [rate limit rule](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for POST requests to `/api/admin/signin` and `/admin/2fa`, including both trailing-slash variants. Use a shared fixed window of 12 attempts per IP per 300 seconds and deny excess requests. This allows for both steps and retries. The existing in-process limits still apply. Check plan allowances and pricing before publishing.
5. [Attach the domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain) `admin.camboquest.site` to this project's Production environment. Follow Vercel's DNS instructions for the subdomain and confirm certificate issuance. Keep `www` and the apex domain on the public project.

## Environment and access

- Set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the same Supabase project before building. Redeploy after adding variables, including if Git import started an earlier build.
- Preserve `GEMINI_API_KEY` on the staff project if staff use the AI writer. Keep any existing public automation on the public project.
- Grant named staff deployment access. Avoid shareable bypass links and protection exceptions. The Vercel gate runs before Astro. The app checks the exact HTTPS origin, production environment and project ID, then verifies active Supabase membership and MFA for protected routes. Keep the [database policies and staff roles](admin-production-readiness.md#staff-access) in place.

## Verify and release

1. Run `npm run build`, then `node scripts/verify-admin-hosts.mjs`. This tests the compiled renderer with simulated hostnames offline. Run `node scripts/test-admin-e2e.mjs --auth-only` to exercise the local Supabase fixture, two-step setup and logout.
2. In a private browser window open [the staff site](https://admin.camboquest.site/). Vercel should ask for access before the app presents its login form. After signing in with an approved identity, verify Supabase sign-in, MFA, dashboard, staff search and logout. Check that public guide links open `www.camboquest.site`.
3. Release the same code on the public project. Confirm `/admin`, `/admin/login` and `/api/admin/search-index` return 404 with no redirect. Confirm `/en` and `/km` still load. The public smoke test accepts `BASE_URL=https://www.camboquest.site`.
4. If staff see a 404 after Vercel sign-in, check the subdomain assignment, `VERCEL_ENV=production` and that `CAMBOQUEST_ADMIN_PROJECT_ID` matches `VERCEL_PROJECT_ID`. Redeploy the admin project after fixing settings. Keep the public site closed to staff routes during recovery.
