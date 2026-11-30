# RAMESH.DEV — Personal Portfolio of Dasari Ramesh

A dark-themed, responsive personal developer portfolio built with **React**, **Vite**, **React Router**, **Framer Motion**, and **Lucide React**, featuring a private frontend-only customization dashboard at `/admin` powered by **LocalStorage** and **IndexedDB**.

---

## Key Features

- **Dark-Only Developer Aesthetic**: Deep obsidian and charcoal surfaces, refined violet accents, semantic typography (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`), subtle ambient background motion, and `prefers-reduced-motion` support.
- **Resume-Backed Sections**:
  - Sticky Navigation with smooth scrolling, active section indicator, and mobile drawer menu
  - Hero Section with animated typing titles, profile photo/monogram placeholder, and quick actions
  - About Me & Career Objective
  - Categorized Technical & Soft Skills (no invented percentages; optional editable proficiency)
  - Featured Projects verified directly against GitHub repositories (with **Smart Polling Booth Allocation System** featured first)
  - Internship Experience (National Informatics Centre — NIC, 6 Months)
  - Education Timeline (Diploma in Computer Engineering at Andhra Polytechnic, Kakinada & SSC)
  - Certifications & Achievements (with attachable certificate image/PDF modal viewer)
  - Resume Preview & Download + honest **ATS-Friendly Resume** guide
  - Contact Section with one-click Copy Email, configurable phone visibility, and honest `mailto:` email draft composer
- **Private Customization Dashboard (`/admin`)**:
  - Hidden from public navigation; protected by a user-configured local SHA-256 passcode (no hardcoded passwords in source code)
  - Edit profile, bio, contact links, skills (add/edit/delete/reorder), projects (add/edit/delete/reorder/featured toggle), experience, education, certifications, hero text, and section visibility
  - Upload & compress profile photo, project screenshots, certificate images/PDFs, and PDF resumes stored in browser **IndexedDB**
  - Validated **JSON Export / Import** and **Restore Defaults**

---

## Verified Project Repositories

| Project | Repositories | Live Demo |
| --- | --- | --- |
| **Smart Polling Booth Allocation System** *(Featured)* | [election-frontend](https://github.com/chinna632007/election-frontend) · [election-backend](https://github.com/chinna632007/election-backend) · [polling-officer](https://github.com/chinna632007/polling-officer) *(earlier full-stack version)* | Coming Soon |
| **Digital Document Wallet (DocuVault)** | [vault-frontend](https://github.com/chinna632007/vault-frontend) · [vault-backend](https://github.com/chinna632007/vault-backend) | [vault-frontend-ten-nu.vercel.app](https://vault-frontend-ten-nu.vercel.app) |
| **East Godavari Tourism Website** | [tourism](https://github.com/chinna632007/tourism) | Coming Soon |

---

## Project Structure

```text
portfolio/
├── public/
│   ├── images/
│   │   ├── project-polling.svg
│   │   ├── project-vault.svg
│   │   └── project-tourism.svg
│   └── favicon.svg
├── src/
│   ├── admin/
│   │   ├── CertificationsEditor.jsx
│   │   ├── DashboardOverview.jsx
│   │   ├── EducationEditor.jsx
│   │   ├── ExperienceEditor.jsx
│   │   ├── ProfileEditor.jsx
│   │   ├── ProjectsEditor.jsx
│   │   ├── ResumeManager.jsx
│   │   ├── SettingsEditor.jsx
│   │   └── SkillsEditor.jsx
│   ├── components/
│   │   ├── About.jsx
│   │   ├── Certifications.jsx
│   │   ├── Contact.jsx
│   │   ├── Education.jsx
│   │   ├── Experience.jsx
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   ├── Navbar.jsx
│   │   ├── Projects.jsx
│   │   ├── Resume.jsx
│   │   ├── Reveal.jsx
│   │   ├── Skills.jsx
│   │   └── Toast.jsx
│   ├── context/
│   │   └── PortfolioContext.jsx
│   ├── data/
│   │   └── defaultPortfolioData.js
│   ├── hooks/
│   │   ├── useActiveSection.js
│   │   └── useTypewriter.js
│   ├── pages/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminLogin.jsx
│   │   ├── Home.jsx
│   │   └── NotFound.jsx
│   ├── services/
│   │   ├── auth.js
│   │   ├── imageUtils.js
│   │   ├── indexedDB.js
│   │   └── storage.js
│   ├── styles/
│   │   ├── admin.css
│   │   └── global.css
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

---

## Customizing Your Portfolio (`/admin`)

1. Start the site and navigate manually to `/admin`.
2. On your first visit, create your personal local passcode (stored hashed in browser `localStorage`; never committed to Git).
3. Edit profile details, upload a profile photo, upload your `my_resume.pdf`, manage skills/projects/education/experience/certifications, or toggle section visibility.

### Attaching Your Default Resume for All Visitors

To make your resume PDF immediately downloadable for every visitor on Vercel:
1. Copy your original `my_resume.pdf` into `public/default-resume.pdf`.
2. Commit and push to GitHub.

### Important Frontend-Only Limitations

- **Browser-Local Storage**: Because this project has no backend or database, changes made in `/admin` are saved only inside your browser (`LocalStorage` and `IndexedDB`). To publish updated text/projects to all visitors on Vercel, use **Export Portfolio Data (JSON)** in `/admin`, update `src/data/defaultPortfolioData.js`, and push to GitHub.
- **Client-Side Passcode**: The `/admin` passcode is for personal convenience only and is not strong server-side security. Anyone inspecting client-side code or browser storage can bypass it. Do not store private credentials or secrets in the dashboard.
- **Contact Form**: Uses an honest `mailto:` draft composer that opens the visitor's email client instead of pretending to send emails from a backend.

---

## Pushing to GitHub (`ramesh-portfolio`)

> **Tip**: Check existing remotes first (`git remote -v`) before adding or pushing.

```bash
# 1. Initialize Git in the project folder
git init

# 2. Stage all files (node_modules and .env are ignored via .gitignore)
git add .

# 3. Create your initial commit
git commit -m "Build RAMESH.DEV personal portfolio with local admin dashboard"

# 4. Rename default branch to main
git branch -M main

# 5. Create an empty repository named "ramesh-portfolio" on https://github.com/chinna632007
#    Then connect it as origin:
git remote add origin https://github.com/chinna632007/ramesh-portfolio.git

# 6. Push to GitHub
git push -u origin main
```

---

## Deploying to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account (`chinna632007`).
2. Click **Add New… → Project** and import the `ramesh-portfolio` repository.
3. Verify the detected settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. `vercel.json` is already configured with SPA rewrites so `/admin` and direct route refreshes work cleanly.
5. Once finished, Vercel provides your live production URL (e.g., `https://ramesh-portfolio.vercel.app`), and every future push to `main` redeploys automatically.
