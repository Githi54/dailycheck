# DailyCheck

DailyCheck is a small technical-assessment scaffold for checking ad accounts once per day, storing the results in MySQL, and rendering the outcomes in a Next.js UI.

The project is intentionally light on business logic. It gives you the wiring, persistence layer, scheduling entry point, and server-rendered UI without implementing a full production rules engine.

The local dataset lives in [`src/db/data.json`](./src/db/data.json). It was converted from the provided CSV and is used as the source of truth for seeding, so the scaffold does not need a third-party API at this stage.

## Tech Stack

- Next.js App Router
- TypeScript
- Prisma ORM
- MySQL
- n8n

## Project Layout

```text
app/
  api/run-checks/route.ts
  accounts/[id]/page.tsx
  issues/page.tsx
  layout.tsx
  page.tsx
infra/
  docker-compose.yml
  n8n/workflows/daily-check.json
prisma/schema.prisma
src/
  db/data.json
  db/csvImport.ts
  db/seed.ts
  lib/prisma.ts
  modules/check/
    checkEngine.ts
    checkRepository.ts
    checkService.ts
```

## Run With Docker

1. Copy `.env.example` to `.env` if you want local overrides.
2. Start the stack:

```bash
docker-compose up
```

3. Open the app:

```text
http://localhost:3000
```

4. Open n8n:

```text
http://localhost:5678
```

The app container bootstraps the schema with `prisma db push`, then runs the idempotent seed script so the UI has demo data on first launch.

If you prefer the compose file stored under `infra/`, use:

```bash
docker-compose -f infra/docker-compose.yml up
```

## Manual Trigger

The manual trigger is the POST route:

```text
POST /api/run-checks
```

Example:

```bash
curl -X POST http://localhost:3000/api/run-checks
```

You can also submit the form button on the dashboard page.

## n8n Workflow (Cron Setup)

The workflow file that configures daily automated checks lives at:

```text
infra/n8n/workflows/daily-check.json
```

This workflow includes:
- A **daily Cron trigger** (runs every day at 02:00)
- A Manual trigger for testing
- A POST request to `http://app:3000/api/run-checks` with the payload `{"trigger": "SCHEDULED"}`

### How to activate the daily cron:

1. **Open the n8n UI** in your browser at `http://localhost:5678`.
2. **Import the workflow**:
   - In the left sidebar, click **Workflows** → **+ Add Workflow**.
   - In the new workflow view, click the menu button (`...`) in the top right corner.
   - Select **Import from File...**
   - Choose the `infra/n8n/workflows/daily-check.json` file from this project.
3. **Enable the workflow**:
   - Toggle the switch in the top right corner to **Active**.

Once active, n8n will automatically trigger the checks on schedule. The Next.js application will process the data, log the execution as `SCHEDULED`, and update the UI accordingly.

## CSV Import

`src/db/csvImport.ts` loads the local `data.json` file and prepares normalized account, campaign, and stat payloads for Prisma.

The intended flow is:

1. Read the JSON dataset that was converted from the CSV.
2. Map rows into `accounts`, `campaigns`, and `stats`.
3. Persist the rows through Prisma.

The scaffold does not call any external API. If you later want to re-import from a fresh CSV export, you can swap the local JSON loader for a CSV parser without changing the rest of the system.

## Scripts

- `npm run dev`
- `npm run build`
- `npm run db:migrate`
- `npm run db:seed`

## Notes

- The UI is rendered with server components.
- Prisma is used directly in the server layer for the pages.
- The check engine intentionally contains placeholders and simplified comparisons only.
