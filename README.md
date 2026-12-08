# Lottae Demo — Lean Assignment App

Fast project-management demo (Jira / Trello / ClickUp style) backed by **Supabase Postgres** + **Prisma**, ready for **Vercel**.

## Features

- Landing page with Three.js hero (lazy-loaded)
- Sign in / Sign up with JWT cookie sessions
- Role-aware navigation (Admin, PM, Scrum Master, Lead, QA, Developer, Client)
- Dashboard, Users, Roles, Projects, Tasks, Subtasks
- Kanban boards with drag status updates
- Sprints, Teams, Reports, Archived, Support, Settings
- Sonner toast notifications
- Mobile-responsive shell and tables

## Stack

Next.js 15 · React 19 · Tailwind · Ant Design · RizzUI · Framer Motion · Three.js · Zustand · Prisma · Supabase · Sonner

## Setup

1. Copy env:

```bash
cp .env.example .env
```

2. Fill `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET`.

3. Install + push schema + seed:

```bash
pnpm install
pnpm db:push
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

Password for all seeded users: `demo1234`

| Role | Name | Email |
|------|------|-------|
| Admin | Ayesha Khan | admin@lottae.app |
| Project Manager | Bilal Ahmed | pm@lottae.app |
| Scrum Master | Sara Malik | scrum@lottae.app |
| Team Lead | Omar Farooq | lead@lottae.app |
| QA Engineer | Hina Raza | qa@lottae.app |
| Developer | Zain Ali | dev@lottae.app |
| Client | Nadia Client | client@lottae.app |

## Vercel

1. Import the GitHub repo.
2. Add env vars: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`.
3. Deploy. Build runs `prisma generate` automatically.

Use the **transaction pooler** URL (`6543` + `pgbouncer=true`) for `DATABASE_URL` on Vercel.

## Security note

Never commit `.env`. If database credentials were shared in chat or screenshots, rotate the Supabase password.
