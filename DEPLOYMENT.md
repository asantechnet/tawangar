# Tawangar deployment

The production layout uses one HTTPS origin: Laravel serves the website and API, and the web server's document root is **`backend/public`**. The React build lives in `backend/public/site`; it is generated and is not committed. Do not point the public document root at the project directory or expose `.env`, `storage`, or `vendor`.

## Prepare on the host or a build machine

1. Install PHP 8.3 or newer with the extensions required by `backend/composer.lock`, Composer, Node.js 20.19+ or 22.12+, a MySQL-compatible database, and a web server. Configure HTTPS and the canonical domain.
2. Copy `backend/.env.production.example` to `backend/.env` on the host. Set the real database credentials, `APP_URL` and `FRONTEND_URL` to the same canonical HTTPS origin, `SANCTUM_STATEFUL_DOMAINS` to the site's actual host(s), and `CORS_ALLOWED_ORIGINS` to the canonical origin. Keep `APP_DEBUG=false`. Store secrets privately; never commit the real `.env`.
3. From `backend`, run `composer install --no-dev --optimize-autoloader`. For a **new** installation only, generate its key with `php artisan key:generate`. Preserve the existing `APP_KEY` when moving an existing database: changing it can invalidate encrypted settings and sessions.
4. Back up any existing target database and uploads. Import the intended Tawangar database and `backend/storage/app/public` files, then run `php artisan migrate --force`. Do not run seeders against existing content without reviewing their effects.
5. Check whether `backend/public/storage` already exists and where it points. If it is absent, run `php artisan storage:link`. Preserve or migrate any real files already at that path before changing it. Make `backend/storage` and `backend/bootstrap/cache` writable by the web server.
6. From `frontend`, run `npm ci` followed by `npm run build`. Deploy the resulting **entire** `backend/public/site` directory, including its hidden `.vite/manifest.json`, alongside the backend code. The default build uses `/site/` for assets and `/api` for API calls; routes use the domain root. If building on another machine, copy the complete output to that location on the host.
7. From `backend`, run `php artisan optimize:clear`, then `php artisan config:cache`, `php artisan route:cache`, and `php artisan view:cache` when the environment and files are in place. Configure the Laravel scheduler (`php artisan schedule:run` every minute) and a supervised queue worker if queued work is enabled.
8. For a fresh database with no administrator, set `INITIAL_ADMIN_EMAIL` and run `php artisan tawangar:admin:create`; enter the password at its hidden prompt. Configure SMTP in the dashboard and test login, password reset, email verification and contact actions using approved destinations.

## Web server and search

Apache can use the provided `backend/public/.htaccess` with rewrite enabled. For Nginx, route non-file requests to `backend/public/index.php` using the standard Laravel front-controller configuration; serve existing files and `/storage` normally. Never cache the HTML, API responses, sitemap or dashboard across users. Compressed, hashed files under `/site/assets` can use long-lived immutable cache headers.

`robots.txt` advertises `https://tawangar.com/sitemap.xml`. The sitemap uses `APP_URL` and includes the main routes and eligible published content in available languages. If the canonical host changes, update **both** `APP_URL` and the sitemap URL in `backend/public/robots.txt`, then rebuild Laravel's configuration cache. Confirm that the robots file and sitemap are accessible on the actual domain, and submit the sitemap in Google Search Console after verifying ownership. Google supplies the DNS or HTML verification token; none can be generated in advance without access to the Search Console property.

## Before switching traffic

Review the actual imported branding, content, media, links, contact details and translations in English, Dari, Pashto, Turkish and German; database content and uploaded files are separate from this repository. Check each language's page direction and navigation, including direct refreshes on nested URLs. Check the hero, public detail pages, dashboard, uploads and generated `/sitemap.xml`. Compare Lighthouse and Chrome Performance traces on the deployed site, including LCP, layout shifts and interaction performance. The site remains a React application, so crawlers that do not execute JavaScript receive metadata but not the full page content.

Review the existing WordPress URLs and plan redirects for URLs that differ from the new routes before replacing the current website. Verify DNS, TLS, backups, server monitoring, email delivery, privacy notices and approved client content with the site owner. These steps depend on the future host and cannot be completed by a local build alone.
