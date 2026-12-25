# Visit Cambodia full site theme

This theme serves the exact static production build from the `static/` directory. It keeps the project's generated `/en/...` and `/km/...` routes, CSS, JavaScript, fonts, and images together.

## Install on WordPress.com

1. In your site's dashboard, open **Appearance → Themes → Upload theme**.
2. Upload `visit-cambodia-full-site.zip` and activate it.
3. Visit the site root. The English homepage is served at `/`; the Khmer homepage remains at `/km/`.

WordPress.com only shows theme upload on plans that support third-party themes. The package is ready, but your current Free plan may require an upgrade before WordPress.com will accept it.

The public pages use the built project. WordPress dashboard pages remain available to manage the site's existing posts and settings. Server-only Astro routes such as `/admin` and `/api/*` are not included in a static website build.
