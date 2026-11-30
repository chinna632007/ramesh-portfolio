# RAMESH.DEV — Full-Stack Portfolio & In-Place Live Customization System

A high-performance React 19 + Vite portfolio for Dasari Ramesh with smooth motion animations, interactive theme customizer, in-place live visual editing, owner authentication, Vercel serverless API handlers, MongoDB Atlas persistence, and Vercel Blob durable storage.

## Features & Architecture

- **Public Portfolio**:
  - Full-stack sections: Hero, About, Technical Skills, Featured Projects (Smart Polling Booth System featured first), Internship Experience (NIC 6 Months), Education (Andhra Polytechnic 93%+, Gulmohar High School 93.66%), Certifications, Resume, and Contact.
  - Smooth moving animations: 2D interactive canvas constellation particles, fixed top scroll progress beam, floating 3D glassmorphic stat badges, rotating conic gradient avatar aura, and beacon radar ripple effects on timeline nodes.
  - 6 curated accent theme presets (Amethyst Violet, Electric Cyan, Cyber Emerald, Royal Indigo, Hyper Rose, Solar Amber) with instant CSS variable re-theming.
- **In-Place Live Portfolio Customizer & Owner Authentication**:
  - Click **"Edit Portfolio"** in the Navbar or in the Customizer Drawer.
  - Prominent verification modal displays the owner credentials:
    - **Email**: `dasariramesh372007@gmail.com`
    - **Username**: `ramesh`
    - **Default Password**: `Ramesh@2025`
    - **Auto-Fill Button**: 1-click credential insertion into the form.
  - Once verified, the entire portfolio transforms into an **interactive editable form**:
    - Inline editing for titles, greetings, introductions, bio paragraphs, and meta headlines.
    - Direct profile photo upload, preview, and removal right on the avatar container.
    - Inline skill addition and deletion.
    - Inline project editing (titles, descriptions, repo URLs, tech tags) and project creation.
    - Top pinned Live Editor bar to **Save All Changes directly to MongoDB**, toggle preview view, or revert draft edits.
- **Admin Dashboard (`/admin`)**:
  - Comprehensive tabbed dashboard for deep site configuration, visibility toggles, backup export/import, and database status.
- **Serverless API (`api/`)**:
  - `GET /api/portfolio`: Public read serving database or seed defaults.
  - `PUT /api/portfolio`: Server-verified owner mutation with schema sanitization.
  - `POST /api/upload`: Server-verified durable image & resume file uploads.
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`: Rate-limited, signed HTTP-only cookies, fail-closed access control.

## Local Development

1. Install dependencies:
   ```sh
   npm install
   ```
2. Start the local development server (with built-in API middleware):
   ```sh
   npm run dev
   ```
   Open `http://localhost:5173`.
3. Test and build:
   ```sh
   npm run build
   node tests/test_server_and_portfolio.mjs
   ```

## Production Deployment to Vercel

1. Import this repository into Vercel with the Vite preset.
2. In **Vercel → Project Settings → Environment Variables**, add:
   - `OWNER_USERNAME=ramesh`
   - `OWNER_EMAIL=dasariramesh372007@gmail.com`
   - `OWNER_PASSWORD_HASH=<scrypt-hash>` (or `OWNER_PASSWORD=Ramesh@2025`)
   - `SESSION_SECRET=<32-character-random-secret>`
   - `MONGODB_URI=mongodb+srv://...` (MongoDB Atlas connection string)
   - `BLOB_READ_WRITE_TOKEN=...` (Vercel Blob store token)
3. Deploy! The application will automatically serve public visitors with zero exposed dashboard controls, while providing full customization when unlocked by the owner.

## Project layout

- `src/components/` — public portfolio sections and reusable UI.
- `src/data/defaultPortfolioData.js` — editable seed content, aligned to the supplied resume.
- `src/admin/` and `src/pages/AdminDashboard.jsx` — owner-only content editors.
- `api/` — Vercel API handlers and their auth, persistence, and storage helpers.
- `vite.config.js` — local Vite API middleware.
- `vercel.json` — SPA fallback; `/api/*` remains handled by Vercel Functions.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set the variables described below. The dashboard intentionally has no default username, password, or signing secret.
3. Run `npm run dev`, then open `http://localhost:5173`.
4. Run `npm run build` to create the production bundle. The local API middleware is provided by `vite.config.js`; production APIs run as Vercel Functions.

You can generate an owner password and its salted scrypt hash locally with Node.js. Save the generated password in a password manager and put only the hash in `OWNER_PASSWORD_HASH`:

```sh
node --input-type=module -e "import crypto from 'node:crypto'; const password = crypto.randomBytes(24).toString('base64url'); const salt = crypto.randomBytes(16).toString('hex'); const hash = crypto.scryptSync(password, salt, 64).toString('hex'); console.log('Owner password (save it now):', password); console.log('OWNER_PASSWORD_HASH=' + salt + ':' + hash);"
```

Generate a separate session signing secret:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### Environment variables

Set these in local `.env.local` and in **Vercel → Project → Settings → Environment Variables**. Never use `VITE_` prefixes for secrets.

| Variable | Required | Purpose |
| --- | --- | --- |
| `OWNER_USERNAME` | One of username/email | Owner identity accepted at sign-in. |
| `OWNER_EMAIL` | One of username/email | Alternate owner identity accepted at sign-in. |
| `OWNER_PASSWORD_HASH` | Yes | Scrypt record formatted as a 32-character hex salt, colon, then 128-character hex hash. |
| `SESSION_SECRET` | Yes | Random server-only secret, at least 32 characters, for signed HTTP-only sessions. |
| `MONGODB_URI` | Yes for edits | MongoDB Atlas connection string used for durable portfolio data. |
| `MONGODB_DB_NAME` | No | Database name; defaults to `ramesh_portfolio`. |
| `BLOB_READ_WRITE_TOKEN` | Yes for uploads | Vercel Blob read/write token for public portfolio assets. |

Authentication fails closed if the owner allowlist, scrypt hash, or session secret is missing or invalid. `OWNER_PASSWORD` may be used for local development only; production requires `OWNER_PASSWORD_HASH`.

### Persistence and uploads

Create a MongoDB Atlas database/user and allow the deployed Vercel application to connect. The first configured read initializes the `portfolio_data` collection with the seed content. Dashboard writes fail with an explicit error if MongoDB is unavailable; they are never reported as saved to memory.

Create and connect a Vercel Blob store in the Vercel project to provision `BLOB_READ_WRITE_TOKEN`. Owner uploads are validated on both client and server, limited to 3 MB, checked against their file signatures, and saved as public objects so the portfolio can display them. Missing Blob configuration disables uploads rather than storing data URLs or temporary files.

The supplied source resume contains personal details that are not needed on the public site (including date of birth, family details, and a full residential address). It is not copied into the public assets. Before uploading a PDF through the dashboard, prepare a public-safe copy that removes any details you do not want published.

## Security and preview deployments

- `/admin` is gated in the client by a server-verified session; all API mutations and asset operations also require owner authorization.
- Sessions use signed `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production). Mutations require a same-origin `Origin` header.
- Login attempts have an in-process rate limit. Because Vercel Functions can scale across instances and cold starts, configure a Vercel Firewall rate-limit rule for `/api/auth/login` where available; the in-process limit is only an additional safeguard.
- Set production credentials, database access, and Blob tokens for the **Production** environment only. Do not copy production secrets into untrusted Preview deployments. Without auth configuration, owner sign-in and protected writes are denied.
- This custom password/session flow has no OAuth callback. Keep sign-in and dashboard activity on the same deployment origin and use HTTPS in production.

## Vercel deployment checklist

1. Import the existing GitHub repository into Vercel. Use the Vite preset, `npm run build`, and `dist` as the output directory.
2. Add the owner identity, `OWNER_PASSWORD_HASH`, `SESSION_SECRET`, `MONGODB_URI`, and `MONGODB_DB_NAME` under **Production** environment variables. Add `BLOB_READ_WRITE_TOKEN` after connecting a Blob store.
3. Keep secrets server-only (no `VITE_*` secret variables). Avoid enabling production credentials for untrusted Preview branches.
4. Deploy and confirm the Vercel build succeeds. This project has no manual database migration; the API initializes its seed document on first configured read.
5. On the deployed domain, verify the public sections and responsive layout, visit `/admin` and sign in, save an edit, reload to verify MongoDB persistence, upload/replace/remove an image and verify its public URL, then sign out.
6. Confirm unauthenticated `PUT /api/portfolio` and `POST`/`DELETE /api/upload` requests are rejected. Verify the login rate-limit rule in Vercel Firewall if available.

No deployment has been performed or verified as part of this repository change.

## Checks

```sh
npm run build
node tests/test_server_and_portfolio.mjs
```

There is no configured lint or test script in `package.json`; the API/portfolio test file can be run directly with Node.js.
