# Bvct Medical Shop — Inventory Management

A single-admin inventory manager for a small pharmacy. Built with **Next.js 15**, **Neon Postgres**, and **Tailwind CSS**. Deploy-ready for **Vercel**.

## What's inside

- **Dashboard** — total products, stock value, low-stock alerts, expiring-soon alerts, category breakdown
- **Inventory** — searchable / filterable / sortable table of every product
- **Add / edit product** — full form with name, category, brand, batch, quantity, unit, cost, MRP, expiry, supplier, shelf, reorder level, notes
- **Categories** — Tablets · Tonics · Syrups · Injections · Ointments · Drugs · Other
- **Single admin login** — env-based username/password, JWT cookie session, middleware guards every route

## Local setup

### 1. Install

```bash
cd bvct-medical-shop
npm install
```

### 2. Environment variables

```bash
cp .env.local.example .env.local
```

Then open `.env.local` and fill in:

- `DATABASE_URL` — your **rotated** Neon connection string
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` — the credentials you'll log in with
- `SESSION_SECRET` — a strong random string; generate one with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

### 3. Initialize the database

```bash
npm run db:setup
```

This drops and recreates the `products` table, then seeds ~17 sample medicines (Aspirin, Metformin, Insulin, etc.).

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with the admin credentials from `.env.local`.

## Deploy to Vercel

1. Push this folder to a **new GitHub repo**.
2. In [vercel.com](https://vercel.com) → **New Project** → import the repo.
3. In the project settings, add these **Environment Variables** (Production + Preview):
   - `DATABASE_URL`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
4. Deploy. Vercel will auto-build and give you a URL like `bvct-medical-shop.vercel.app`.
5. Run the DB setup **once** against the production database (locally with `DATABASE_URL` pointing at prod, or via `psql`).

## Project structure

```
bvct-medical-shop/
├── scripts/
│   └── setup-db.mjs           # schema + seed
├── src/
│   ├── middleware.ts          # auth guard
│   ├── lib/
│   │   ├── db.ts              # Neon client
│   │   ├── session.ts         # JWT helpers
│   │   ├── types.ts           # Product + Category
│   │   └── utils.ts           # date/money formatters
│   ├── components/
│   │   ├── Shell.tsx          # nav + layout shell
│   │   ├── LogoutButton.tsx
│   │   ├── InventoryClient.tsx # table with filters
│   │   └── ProductForm.tsx    # add / edit form
│   └── app/
│       ├── layout.tsx
│       ├── globals.css
│       ├── page.tsx           # dashboard
│       ├── login/page.tsx
│       ├── inventory/
│       │   ├── page.tsx       # table
│       │   ├── new/page.tsx
│       │   └── [id]/page.tsx  # edit
│       └── api/
│           ├── auth/{login,logout}/route.ts
│           ├── products/route.ts        # list + create
│           ├── products/[id]/route.ts   # get + patch + delete
│           └── stats/route.ts
├── package.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
├── .env.local.example
└── .gitignore
```

## Notes

- **Auth is intentionally simple** — one admin, env-based credentials, JWT cookie. Fine for a small pharmacy or a class demo. For multi-user or production PHI, switch to a real auth provider (Clerk, Auth.js).
- **No PHI in seed data** — sample medicines only, no patients.
- **Every route is protected** by `middleware.ts`. Only `/login` and `POST /api/auth/login` are public.
- **The DB schema is small on purpose** — one `products` table. Extensions (categories table, sales log, batch tracking) are easy to add later.
