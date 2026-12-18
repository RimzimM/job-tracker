# Job Tracker

A full-stack job application tracker built with **Next.js 15, React 19 and TypeScript**. Track every application, move it through your pipeline, and see your response and interview rates at a glance. The public demo runs on **Vercel**; the same code deploys to **AWS Amplify** with **DynamoDB** for real, shared storage.

![Desktop view](docs/screenshot-desktop.png)

**Live demo:** https://job-tracker-rimzimm.vercel.app (demo mode: your changes are saved in your own browser, so try anything)

## Features

- Add, edit and delete applications (company, role, location, status, date, salary, posting link, notes)
- Change status inline; moving a job off the wishlist sets today's date automatically
- Filter by status, search across all text fields, and sort four ways
- Summary dashboard: applications sent, response rate, interview rate, offers
- Dependency-free SVG chart of applications per week
- Optimistic updates with rollback if the server rejects a change
- Responsive: a table on desktop, stacked cards on mobile
- Three storage modes behind one interface: browser (public demo), local JSON file (development) and DynamoDB (production)

<img src="docs/screenshot-mobile.png" alt="Mobile view" width="260" />

## Accessibility

Built to WCAG 2.1 AA practices:

- Semantic landmarks, a skip link and a labelled data table with row headers
- The form is a labelled modal dialog: focus moves in on open, Tab is trapped, Escape closes, and focus returns to the button that opened it
- Validation errors are tied to their fields with `aria-invalid` and `aria-describedby`, and focus moves to the first invalid field
- A polite live region announces adds, updates and deletes for screen reader users
- The chart is hidden from assistive tech and backed by an equivalent screen-reader-only data table
- Visible focus styles on every control, and respect for `prefers-reduced-motion`

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Validation | Zod (shared by the form and the API) |
| API | Next.js Route Handlers (REST) |
| Data | DynamoDB on AWS; a local JSON file in development |
| Testing | Jest, React Testing Library, Cypress |
| CI/CD | GitHub Actions, Vercel, AWS Amplify Hosting |

## Architecture

```
Browser (React client components)
   │
   ├── NEXT_PUBLIC_STORAGE=browser → browserClient → localStorage  (public demo)
   │
   │  otherwise: fetch  /api/applications  (GET, POST)
   │         /api/applications/:id  (PATCH, DELETE)
   ▼
Next.js Route Handlers ── validate with Zod
   │
   ▼
ApplicationRepository (interface)
   ├── FileRepository    → .data/applications.json   (no JOBS_TABLE set)
   └── DynamoRepository  → DynamoDB table            (JOBS_TABLE set)
```

Key decisions:

- **Repository pattern.** The API only knows the `ApplicationRepository` interface, so storage switches with one environment variable and each store is tested on its own.
- **One schema, three places.** The same Zod schema validates the form, the API request and the browser demo store. PATCH requests are re-validated against the merged record, so cross-field rules (an applied date is required once a job leaves the wishlist) can't be bypassed.
- **Optimistic concurrency in DynamoDB.** Updates are conditional on `updatedAt`, so two tabs can't silently overwrite each other.
- **Pure logic, easy tests.** Filtering, sorting and stats live in plain functions in `src/lib` with their own unit tests.

## Project structure

```
src/
  app/
    api/applications/        REST route handlers (+ tests)
    layout.tsx, page.tsx
  components/                UI components (+ tests)
  hooks/useApplications.ts   data fetching and optimistic updates
  lib/
    schema.ts                Zod validation
    filters.ts, stats.ts     pure logic (+ tests)
    repository/              file and DynamoDB stores (+ tests)
cypress/e2e/                 end-to-end tests
infra/                       IAM policy for DynamoDB
.github/workflows/ci.yml     CI pipeline
amplify.yml                  AWS Amplify build settings
```

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first run creates `.data/applications.json` with sample data; delete that file to start fresh.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Jest unit and component tests |
| `npm run test:coverage` | Tests with a coverage report |
| `npm run e2e` | Starts the dev server and runs Cypress headlessly |
| `npm run cypress:open` | Cypress interactive runner (start `npm run dev` first) |

## Testing

- **Unit and component tests (Jest + React Testing Library):** 47 tests covering validation, filters, stats, all three storage modes, the API routes, the form dialog (focus, keyboard, errors) and the full page flow with a mocked API. About 88% line coverage.
- **End-to-end (Cypress):** adds, edits status, filters, searches and deletes an application in a real browser, and checks validation and focus.
- **CI:** every push and pull request runs lint, typecheck, unit tests with coverage, a production build and the Cypress suite.

## Deploying to Vercel (public demo)

1. Import the GitHub repo at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically.
2. Add the environment variable `NEXT_PUBLIC_STORAGE=browser`.
3. Deploy. Every push to `main` redeploys.

In this mode each visitor's data lives in their own browser, so the demo needs no database and nobody can change anyone else's data. The server API is switched off.

## Deploying to AWS (real storage)

1. **Create the table** (Canada Central region):

   ```bash
   aws dynamodb create-table \
     --table-name job-tracker-applications \
     --attribute-definitions AttributeName=id,AttributeType=S \
     --key-schema AttributeName=id,KeyType=HASH \
     --billing-mode PAY_PER_REQUEST \
     --region ca-central-1
   ```

2. **Create an IAM role for Amplify** with the policy in `infra/dynamodb-policy.json` (replace `YOUR_ACCOUNT_ID`). Its trust policy must allow `amplify.amazonaws.com`.

3. **Connect the GitHub repo in AWS Amplify Hosting.** Amplify picks up `amplify.yml` automatically.

4. In the Amplify app settings:
   - **Environment variables:** `JOBS_TABLE=job-tracker-applications` and `JOBS_REGION=ca-central-1`
   - **IAM roles → Compute role:** choose the role from step 2

5. Deploy. Amplify only exposes environment variables at build time, so `amplify.yml` writes the `JOBS_*` variables into `.env.production` for the server to read at runtime.

## Roadmap

- Sign-in with Amazon Cognito so each user sees only their own applications
- Interview reminders and follow-up dates
- Drag-and-drop Kanban board view
- CSV import and export

## License

MIT
