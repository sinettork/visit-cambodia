# Staff access at admin.camboquest.site

Deploy the same code to two Vercel projects. Keep the current public project and its domains accessible. On the staff project, [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) protects all deployments, including the production domain. Staff first sign in with an authorized Vercel identity, then use their CamboQuest account and authenticator.

**Verify the staff project first.** If both projects deploy from `main`, use a production deployment of the release branch on the admin project before merging. Deploying the public changes first will remove the current sign-in page before staff can reach the new one.

## Existing deployment

The Vercel CLI provisioned `camboquest-admin`. Use the existing project for releases. The Terraform files describe a fresh setup. Import the project, environment variable, firewall and domain before managing live resources with Terraform.

## Set up a new project

Use [the Terraform configuration](../infra/admin/main.tf) or the equivalent dashboard steps below. The configuration creates a new `camboquest-admin` project, enables Vercel Authentication for all deployments, installs the firewall rules, sets the production project ID and attaches the subdomain. It does not manage the existing public project, staff accounts or Supabase credentials.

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
2. In **Settings → Deployment Protection**, enable **Vercel Authentication → All Deployments** for the staff project only. Keep the public project on Standard Protection. Confirm the owner has access before applying this change.
3. Enable automatic exposure of [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables). Set `CAMBOQUEST_ADMIN_PROJECT_ID` in Production only to the new project's `prj_…` ID. Leave this variable unset on the public project.
4. In **Firewall**, publish one [rate limit rule](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for POST requests to `/api/admin/signin` and `/admin/2fa`, including both trailing-slash variants. Use a shared fixed window of 12 attempts per IP per 300 seconds and deny excess requests. This allows for both steps and retries. Log suspected bots. Deny cross-site POST, PUT, PATCH and DELETE requests. Local and shared limits still apply.
5. [Attach the domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain) `admin.camboquest.site` to this project's Production environment. Follow Vercel's DNS instructions for the subdomain and confirm certificate issuance. Keep `www` and the apex domain on the public project.

## Environment and access

- Set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the same Supabase project before building. Redeploy after adding variables, including if Git import started an earlier build. Register separate [production traffic keys](../README.md#production-traffic-controls) for both projects.
- Preserve `GEMINI_API_KEY` on the staff project if staff use the AI writer. Keep any existing public automation on the public project.
- Before inviting staff, confirm each person can pass the Vercel access check on the production domain. Grant only the access needed for the deployment. The app also checks its HTTPS origin, environment, project ID, membership, current session and verified second factor.

## Staff invitations

Apply `20261229070237_staff_invitations.sql` after the existing migrations. Deploy `supabase/functions/accept-staff-invitation` to the same Supabase project using `supabase functions deploy accept-staff-invitation`. Keep public signups disabled. The function authenticates a single-use invitation before creating a new Supabase Auth identity. It uses the platform's server-side key. Never copy that key into the website or client. The Auth trigger consumes the link and assigns the stored role in the same transaction. A password alone cannot grant access to the dashboard.

1. As a super admin, open **System → Staff management**. Enter a name, work email and role. Editors work on content and media. Admins can also publish and manage business settings.
2. Choose **Create email invitation** and then **Open email draft**. Confirm the recipient and send the draft using your email app. Alternatively, copy the full link into a private email. Anyone with the link and the invited email address can claim the account. Avoid link shorteners and click tracking. The link appears once and expires in 48 hours.
3. The recipient first opens [admin.camboquest.site](https://admin.camboquest.site/) to verify Vercel access. Then they open the invitation in the same browser, enter the invited email, choose a password and complete authenticator setup.
4. Use **Revoke link** to cancel a pending invitation, then create a fresh one if needed. To change a role or suspend an existing account, choose **Manage access**. Suspension takes effect on the next request. Removing a super admin’s privileges also cancels outstanding invitations issued by that account.

For automatic delivery, set the server-only `RESEND_API_KEY` (sending only) and `STAFF_INVITE_FROM` (a verified sender) on the admin project's Production environment and redeploy. Disable click tracking for invitation mail. The button changes to **Send invitation**. If the provider cannot confirm delivery, the same link is available as a draft. Leave these settings empty on the public project.

## Verify and release

1. Run `npm run build`, then `node scripts/verify-admin-hosts.mjs`. This tests the compiled renderer with simulated hostnames offline. Run `node scripts/test-admin-e2e.mjs --auth-only` to exercise the local Supabase fixture, two-step setup and logout.
2. In a private browser window open [the staff site](https://admin.camboquest.site/). Verify that Vercel requires authorization before the CamboQuest login form appears. Verify invitation acceptance, Supabase sign-in, MFA, dashboard, staff search and logout. Check that public guide links open `www.camboquest.site`.
3. Release the same code on the public project. Confirm `/admin`, `/admin/login` and `/api/admin/search-index` return 404 with no redirect. Confirm `/en` and `/km` still load. The public smoke test accepts `BASE_URL=https://www.camboquest.site`.
4. If staff see a 404 on the staff domain, check the subdomain assignment, `VERCEL_ENV=production` and that `CAMBOQUEST_ADMIN_PROJECT_ID` matches `VERCEL_PROJECT_ID`. Redeploy the admin project after fixing settings. Keep the public site closed to staff routes during recovery.
