# PLUS-MCQ web app

The front end for PLUS-MCQ, the MCQ practice platform for Bangladeshi students in classes 5–12. One Next.js app serves all four surfaces:

| Surface | Start at | Who |
| --- | --- | --- |
| Student app (PWA) | `/today` | Students: practice, exams, live tests, games, AI tutor, progress |
| Parent app | `/parent` | Guardians: weekly reports, payments, controls |
| Institution portal | `/org` | Coaching centres and schools: batches, assignments, papers, analytics |
| Studio and admin | `/cms`, `/admin/*` | Content team and support: authoring, review, quality, payments, live control room |

Public pages (landing, blog, help, status, SEO question pages) live at `/`.

Every screen runs on seed data today. The data layer is written against the REST contract of the NestJS API, so switching to the real backend is one environment variable (see below).

## Run it

Needs Node 20.9 or newer. The repo uses pnpm through Corepack, which ships with Node:

```bash
corepack enable          # once per machine; provides pnpm 10
pnpm install
pnpm dev                 # http://localhost:3000
```

No Corepack? `npx pnpm@10 install` and `npx pnpm@10 dev` work the same.

Production build:

```bash
pnpm build && pnpm start
```

Other scripts: `pnpm typecheck`, `pnpm lint`, `pnpm coverage` (checks every feature in `catalogue.json` is traced to code).

### Shareable build (no server)

```bash
pnpm build:spa           # writes apps/web/dist-spa/
```

This bundles the same app into one page (`dist-spa/index.html`) plus its image folders, so it can be hosted anywhere static, opened from a link, or served with `npx serve apps/web/dist-spa`. Nothing is rewritten by hand: `apps/web/spa/` holds a small hash router that reads the pages and layouts in `src/app`, and shims for the few Next.js server pieces (`next/navigation`, `next/link`, `next/image`, `next/headers`, `next-intl`). Server components run in the browser against the same seed data.

- Inside the build every address is `#/path`, for example `#/learn/physics`.
- A shared link can open any screen with a plain token, dots for slashes: `…#today`, `…#parent`, `…#org`, `…#cms.review`, `…#admin.live`.
- Language, theme and sign-in are kept in the viewer's browser, like the server build.

## Try the demo

- **Sign in** at `/login` with any of the demo numbers shown under the form, then any six-digit code:
  - `01711-234567` student (Nusrat, class 9)
  - `01999-000111` new student (onboarding)
  - `01819-876543` guardian
  - `01712-441022` teacher
  - `01700-000001` content staff
- **Switch surfaces** from the account menu at the bottom of the sidebar on a tablet or desktop, or from the menu in the portal and studio on phones. In the student and parent apps on a phone, sign out from Settings and pick another demo number.
- **Language**: Bangla and English toggle in the sidebar or the top bar; Bangla digits can be turned off in Settings.
- **Install** from the browser menu ("Add to home screen" / "Install app") to get the standalone PWA with offline practice.

Progress, sessions and settings are kept in the browser's local storage, so a refresh never loses an answer. Clear site data to start fresh.

## Stack

- Next.js 16 (App Router, Turbopack, React 19, View Transitions), TypeScript
- Tailwind CSS v4 and shadcn/ui (Radix)
- Motion for interaction and page transitions; reduced-motion respected
- next-intl for locale plumbing, plus a typed bilingual copy system (below)
- zustand for on-device state, TanStack Table for staff tables
- KaTeX with mhchem for maths and chemistry
- DiceBear Notionists avatars, Microsoft Fluent 3D emoji, real NCTB covers and school crests

## How the code is organised

```
apps/web/src
  app/            routes only: (student) (focus) (auth) (site) (parent) (org) (studio)
  features/<x>/   one folder per feature: views, copy.ts, small helpers
  components/
    ui/           shadcn primitives
    shared/       app-wide building blocks (Screen, PageHeader, ListRow, MasterDetail, Segmented …)
    brand/        the OMR answer bubble, logo, OMR grid
    media/        avatars, covers, school crests, 3D emoji, brand logos
    app/          shells: sidebar rail, phone tab bar, focus frame
  services/
    api/types.ts  the repository interfaces (Api)
    mock/         seed-data implementation
    http/         REST implementation for the NestJS API
  stores/         zustand stores (progress, sessions, account)
  data/           seed data
  hooks/ lib/ i18n/
packages/contracts  DTO types shared with the NestJS API
ops/                load test, backups, monitoring notes
scripts/            feature coverage check
```

Rules the code follows:

- **Pages fetch, features render.** Route files are thin server components that call `api` and pass plain data into a feature view.
- **Depend on the interface.** Pages import `api` from `@/services` and never know whether it is the seed data or HTTP (`services/index.ts` picks one).
- **Copy lives next to the feature.** Each feature has a `copy.ts` built with `defineCopy({ key: { bn, en } })`; read it with `useCopy` in client components or `getCopy` on the server. Numbers, dates and money go through `useFormat()` / `getFormat()` so Bangla digits and Taka formatting are consistent.
- **Renders stay pure.** Time comes from `useNow()` / `useSecondClock()`, browser-only values from `useClientValue()`, so there are no hydration mismatches and the React Compiler lint passes.
- **Small, composable components.** Shared pieces (lists, sheets, master–detail, meters, pills) are reused across all four surfaces.

## Connect the NestJS backend

```bash
# apps/web/.env.local
NEXT_PUBLIC_API_MODE=http
NEXT_PUBLIC_API_URL=https://api.plusmcq.com
NEXT_PUBLIC_RELEASE=2027.08.0   # optional, tags error reports
```

Every endpoint the app calls is in `apps/web/src/services/http/index.ts` (all under `/v1`), and the request and response types are in `packages/contracts`. Errors are expected as RFC 9457 problem JSON. The live exam player buffers answers on the phone and flushes them every 15 seconds (`PUT /v1/exams/:id/answers`), then submits once (`POST /v1/exams/:id/submit`).

With `NEXT_PUBLIC_API_MODE` unset, the seed data is used and nothing leaves the browser.

## Quality checks

- `pnpm typecheck`, `pnpm lint` and `pnpm build` pass with no errors or warnings.
- `pnpm coverage`: 246 of 246 catalogue features traced to code.
- Every route checked on a phone and a desktop viewport, light and dark, Bangla and English, with no console errors or sideways scrolling.
- axe (WCAG 2.1 AA) run on the main screens of every surface; colour tokens were adjusted to pass contrast.

## Images and credits

Textbook covers are the NCTB 2026 editions; school crests come from Wikipedia; payment logos belong to their owners and are shown only to name the payment method. Full list with sources and licences at `/credits`. Three covers that NCTB did not publish as images (Class 9–10 English-version Chemistry, HSC English, HSC Geography) fall back to a titled book tile.

## Ops

See `ops/README.md` for error and performance monitoring, the 50k/100k live-exam load test, PostgreSQL backups with a monthly restore drill, and the status page.
# plus-mcq
# plus-mcq
