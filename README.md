# CyberSafe LASU

Self-paced cybersecurity awareness training for Lagos State University students. A student gives consent, takes a pre-assessment, works through the modules, takes a post-assessment, and finishes with a System Usability Scale survey.

The app runs without the API. Accounts, progress, quiz scores, and survey answers are stored in the browser. Guest progress can be merged into an account when the student registers or logs in.

## Setup

Use Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` only if you need to change a setting:

- `NEXT_PUBLIC_USE_MOCK` — leave unset to use the local services. Set it to `false` when the NestJS API is connected.
- `NEXT_PUBLIC_SITE_URL` — public site URL used for metadata, `robots.txt`, and the sitemap. Defaults to `http://localhost:3000`.

The login page includes a demo administrator account. The email and password are in `demoAdminAccount` in `src/data/admin.ts`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest unit tests |
| `npm run test:e2e` | Run the Playwright end-to-end test |

## Folder structure

```text
public/                 logo and other static files
e2e/                    Playwright tests
src/app/                routes (App Router), root layout, 404, and error boundaries
src/components/         UI, grouped by area (layout, learning, auth, admin, …)
src/data/               modules, lessons, questions, scenarios, and copy
src/hooks/              client hooks for progress and the dashboard
src/lib/                scoring, forms, and view models
src/services/           data access. Each service has a local implementation and an API stub
src/stores/             Zustand stores for the session and progress
src/types/              shared TypeScript types
```

Components read and write data only through `src/services/`. Content lives in `src/data/`, not in the components.

Colours are theme tokens in `src/app/globals.css`. `--lasu-blue` and `--lasu-gold` are placeholders for the official LASU colours. The logo file is `public/lasu-logo.png`.
