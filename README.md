# Element Journal — Vercel Export

A self-contained project ready to push to Git and deploy on Vercel.

## Prerequisites

- Node.js 18+
- A PostgreSQL database (e.g. [Neon](https://neon.tech) — free tier works great)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Create a `.env` file (for local dev only — never commit this):

```
DATABASE_URL=postgresql://user:password@host/dbname
```

On Vercel, add `DATABASE_URL` in **Settings → Environment Variables**.

### 3. Push the database schema

Run this once to create the `logs` and `suspects` tables:

```bash
npm run db:push
```

This uses Drizzle Kit to push the schema directly to your database.

### 4. Run locally

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`. API calls go to Vercel's local dev server (you'll need `vercel dev` for full local API testing — see below).

### Local API testing with Vercel CLI

```bash
npm install -g vercel
vercel dev
```

This starts the full Vercel environment locally (frontend + serverless functions) at `http://localhost:3000`.

## Deploy to Vercel

### Option A — Vercel Dashboard (recommended)

1. Push this folder to a GitHub/GitLab/Bitbucket repo
2. Import the repo in [vercel.com/new](https://vercel.com/new)
3. Vercel auto-detects Vite — no framework config needed
4. Add `DATABASE_URL` in Environment Variables
5. Click Deploy

### Option B — Vercel CLI

```bash
vercel
```

## Project structure

```
├── api/                  # Vercel serverless functions (your API)
│   ├── _db.ts            # Shared database connection (Drizzle ORM)
│   ├── _schema.ts        # Database schema (logs + suspects tables)
│   ├── logs/
│   │   ├── index.ts      # GET /api/logs, POST /api/logs
│   │   └── [id].ts       # GET /api/logs/:id
│   ├── suspects/
│   │   ├── index.ts      # GET /api/suspects, POST /api/suspects
│   │   └── [id].ts       # DELETE /api/suspects/:id
│   ├── dashboard/
│   │   ├── summary.ts    # GET /api/dashboard/summary
│   │   ├── correlations.ts # GET /api/dashboard/correlations
│   │   └── detective.ts  # GET /api/dashboard/detective
│   └── export/
│       └── pdf.ts        # POST /api/export/pdf
├── src/                  # React frontend (Vite)
│   ├── lib/api-client/   # Inlined API hooks (React Query)
│   ├── pages/            # Check-in, Dashboard, Suspects, Export
│   └── components/       # UI components (shadcn/ui)
├── vercel.json           # SPA routing config
├── drizzle.config.ts     # Drizzle Kit config (for db:push)
├── vite.config.ts        # Vite build config
└── package.json
```

## Notes

- **No medical language** — this is a personal lifestyle journal only.
- Environmental data (humidity, UV, AQI) is fetched client-side from the free [Open-Meteo API](https://open-meteo.com/) — no API key required.
- PDF export uses [pdfkit](https://pdfkit.org/) running server-side in a Vercel function.
