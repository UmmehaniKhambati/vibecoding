# Build Your Own Inventory System

> A hand-off prompt for **students of the Bversity workshop**.
> Paste the block below into **Antigravity, Claude Code, Cursor, or any AI coding tool** and answer the questions it asks.
> The AI will then generate a fully working inventory management app — customized to your choices — using the same architecture as [`Medical-inventory-system`](https://github.com/sritharun242004/Medical-inventory-system).

---

## What you're about to build

The reference app is a **single-admin inventory management system** for a pharmacy called **Bversity Medical Shop**. It has:

- A **login page** (single admin, env-based credentials, JWT cookie)
- A **dashboard** with stat cards, alert banners, and quick actions
- An **inventory table** with search, category filter, sort, low-stock and expiring-soon toggles, and inline +/− quantity steppers
- **Add / edit / delete product** with grouped form sections (basics, stock & pricing, notes) and category chip selectors
- **REST API** for products (`GET/POST/PATCH/DELETE`), stats, and auth
- **Toast notifications**, **theme toggle** (system / light / dark), and **responsive design** (mobile / tablet / desktop / projector)
- Deployable to **Vercel** with a **Neon Postgres** database

**Your version can look completely different** — different colors, different pages, different item categories, even a different domain (bookshop, hardware store, cafe supplies). The AI will ask what you want.

---

## Step 1 · Prepare your tools

Before you paste the prompt, make sure you have:

1. **Node.js 24 LTS** installed → [nodejs.org](https://nodejs.org)
2. **A code editor with AI**: [Antigravity](https://antigravity.google) *(recommended — most free credits)*, [Cursor](https://cursor.com), or [Claude Code](https://claude.com/claude-code)
3. **A GitHub account** → [github.com](https://github.com)
4. **A Vercel account** → [vercel.com](https://vercel.com) *(free tier)*
5. **A Neon Postgres account** → [neon.tech](https://neon.tech) *(free tier — get your `DATABASE_URL` from the dashboard)*

---

## Step 2 · Copy the prompt below

Open your AI coding tool (Antigravity / Cursor / Claude Code) in a **new empty folder**. Paste **everything inside the fenced block below** and hit Enter.

The AI will read your answers, then build the whole app.

````markdown
# YOUR TASK

Build a full-stack inventory management web application, customized to the choices I make below. Use the **Bversity Medical Shop** open-source reference implementation as your architectural blueprint:

Reference repo: https://github.com/sritharun242004/Medical-inventory-system

You must **replicate the same architecture, patterns, and quality** as that project — but customize the branding, pages, categories, and content based on my answers.

---

## STEP 1 — Ask me these questions BEFORE writing any code

Ask them **one at a time**, wait for my answer, then move to the next. Show me a short recap of my answers at the end and confirm before you start building.

### 1. Business & Branding
1.1. What kind of shop / business is this for? *(examples: pharmacy, bookstore, hardware store, art supplies, coffee bean roaster, plant nursery, lab-supply store, jewelry shop, bakery)*
1.2. What's the **name** of the shop?
1.3. What's a **short tagline** (one sentence)?
1.4. Do you have a **logo image**? If yes, tell me the path or URL. If no, I'll use a placeholder wordmark.

### 2. Color & aesthetic
2.1. Pick a **primary accent color** — either a named vibe *(green / orange / blue / purple / warm-neutral / monochrome black)* or a specific hex code like `#C4551D`.
2.2. Should the app default to **light**, **dark**, or **follow the system**?
2.3. Aesthetic direction: *(clinical & minimal / warm & inviting / bold & playful / retro terminal / editorial magazine)*

### 3. Item categories
3.1. What **categories** should items be grouped by? *(examples for a pharmacy: Tablets, Syrups, Injections, Ointments, Drugs; for a bookstore: Fiction, Non-fiction, Children, Academic, Comics)*
   → Give me 4 to 8 categories.
3.2. Should I generate **realistic sample data** (~15-20 items) so the app has something to show on first run? *(yes/no)*

### 4. Which pages / features do you want?

Start from this default set and tell me what to **keep**, **remove**, or **add**:

| # | Page | Default |
|---|---|---|
| 1 | **Login** (single admin) | keep |
| 2 | **Dashboard** (stat cards + alerts + quick actions) | keep |
| 3 | **Inventory table** (search, filter, sort, inline edit) | keep |
| 4 | **Add product** form | keep |
| 5 | **Edit product** form | keep |
| Optional pages you can request: |
| 6 | **Suppliers** page | ask me |
| 7 | **Sales log** (record each sale, deduct stock) | ask me |
| 8 | **Reports** page (PDF/CSV export of low-stock or full inventory) | ask me |
| 9 | **Customers** page | ask me |
| 10 | **Multi-user auth** (Clerk or Auth.js instead of single-admin) | ask me |

### 5. Item fields
The default fields are: `name`, `category`, `brand`, `batch_no`, `quantity`, `unit`, `cost_price`, `mrp`, `expiry_date`, `supplier`, `shelf`, `reorder_level`, `notes`.
5.1. Should any of these be **removed**?
5.2. Should any new fields be **added**? *(examples: barcode, SKU, image URL, tax rate, discount, dimensions, weight, ISBN for books, allergens for food)*

### 6. Currency & locale
6.1. Currency symbol / format? *(default: `₹` with Indian number grouping — e.g. `₹1,01,215.00`)*
6.2. Date format? *(default: `DD MMM YYYY` — e.g. `24 Aug 2026`)*

### 7. Alerts
7.1. Which alerts should the dashboard highlight? *(default: expired items, low stock, expiring within 60 days)*
7.2. Should I add any new alerts? *(examples: negative-margin items, stale items, top movers)*

---

## STEP 2 — Confirm my choices back to me

After I answer all the questions, show a short summary like:

> **Building:** *Cafe Beans Store · "Every roast, every batch, brewed daily"*
> **Colors:** warm orange, dark default
> **Categories:** Espresso · Filter · Decaf · Blend · Single-origin
> **Pages:** Login, Dashboard, Inventory, Add, Edit + Sales log
> **Fields:** default set + `roast_date` and `origin_country`
> **Sample data:** yes (~18 sample coffees)
>
> Confirm to build?

Wait for my "yes" or my corrections. Only then start writing code.

---

## STEP 3 — Now build it

Follow the exact architecture of the reference repo. Do not invent alternatives — use what already works.

### Tech stack (non-negotiable)

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 3 + a design-token CSS layer (colors, elevation, radii, spacing) in `src/app/globals.css`
- **Database:** Neon Postgres via `@neondatabase/serverless` — use **tagged-template queries only** (`sql\`...\``), NOT `sql.query()`
- **Auth:** Single admin using `jose` JWT in an HTTP-only cookie, guarded by `src/middleware.ts`
- **Validation:** `zod` for all API request bodies
- **Icons:** `lucide-react`
- **Date utils:** `date-fns`
- **Utility classes:** `clsx`

### Project structure (match this exactly)

```
your-app/
├── scripts/
│   └── setup-db.mjs          # drops + recreates schema, seeds sample data
├── public/
│   └── logo.png              # (if user supplied one)
├── src/
│   ├── middleware.ts         # auth guard for every route except /login and static files
│   ├── lib/
│   │   ├── db.ts             # Neon client
│   │   ├── session.ts        # JWT create/verify with SESSION_SECRET
│   │   ├── types.ts          # Category constants, Product type, row normalization
│   │   └── utils.ts          # formatDate, formatINR (or user's currency), daysUntil, expiryStatus
│   ├── components/
│   │   ├── Shell.tsx         # sticky header nav with logo + tabs + Add + theme + logout
│   │   ├── ThemeToggle.tsx   # 3-state system/light/dark toggle, persisted to localStorage
│   │   ├── LogoutButton.tsx
│   │   ├── Toaster.tsx       # ToastProvider + useToast hook (success/warn/danger/info)
│   │   ├── InventoryClient.tsx # table with client-side filter/sort + inline +/- stepper
│   │   └── ProductForm.tsx   # Basics / Stock & Pricing / Notes sections + sticky action bar
│   └── app/
│       ├── layout.tsx        # ToastProvider + theme-init inline script (no FOUC)
│       ├── globals.css       # design tokens + component styles
│       ├── page.tsx          # dashboard (parallelized SQL with Promise.all + subqueries)
│       ├── login/page.tsx    # split-screen: form left, brand pane right
│       ├── inventory/
│       │   ├── page.tsx
│       │   ├── new/page.tsx
│       │   └── [id]/page.tsx
│       └── api/
│           ├── auth/login/route.ts
│           ├── auth/logout/route.ts
│           ├── products/route.ts               # GET (with filters), POST
│           ├── products/[id]/route.ts          # GET, PATCH (full update), DELETE
│           ├── products/[id]/quantity/route.ts # PATCH { delta: number }, atomic
│           └── stats/route.ts                  # aggregates + counts + top-6 lists
├── .env.local.example
├── .gitignore                # must ignore .env.local, node_modules, .next, .vercel
├── package.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
└── README.md                 # how to run locally + deploy to Vercel
```

### Non-negotiable quality rules

1. **`Promise.all` for parallel queries** on the dashboard. Never sequential awaits.
2. **All aggregate counts in a single SQL** using subqueries — one round-trip for `total_products`, `total_units`, `stock_value_mrp`, `stock_value_cost`, `low_stock`, `expiring_soon`, `expired`.
3. **Atomic quantity update** — use `GREATEST(0, quantity + delta)` in SQL so two clients can't race into negatives.
4. **Client-side filtering + sorting** in `InventoryClient.tsx` — load once, filter in memory. Only refetch on demand or after mutations.
5. **Optimistic UI** for the +/- quantity stepper — snap the number immediately, reconcile with server, rollback on error with a red toast.
6. **Responsive breakpoints:** 640 (sm), 900, 1100, 1200, 1400. Test each. Header collapses to icon-only on tablet, subtitle hides.
7. **Table on mobile:** table gets `min-width: 780px` and horizontal scroll — never let columns collapse.
8. **Middleware `STATIC_EXT` regex** so `.png`, `.avif`, `.svg`, `.ico`, `.woff2`, etc. bypass auth. Otherwise assets 307-redirect to login.
9. **No hardcoded secrets.** `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET` all come from `.env.local`.
10. **Theme init script** in `layout.tsx` via `next/script` `strategy="beforeInteractive"` so there is no light/dark flash on first paint.
11. **Neon date columns** come back as JS `Date`, not strings — `formatDate()` must accept `string | Date | null`.

### Setup steps to write in the generated `README.md`

```bash
# 1. install
npm install

# 2. env
cp .env.local.example .env.local
# fill in DATABASE_URL (from neon.tech), ADMIN_USERNAME, ADMIN_PASSWORD
# generate SESSION_SECRET: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 3. schema + seed
npm run db:setup

# 4. run
npm run dev
# open http://localhost:3000
```

### Deploy steps to include

```bash
# push to a NEW GitHub repo (do NOT commit .env.local)
git init && git add . && git commit -m "initial"
gh repo create --public --source . --push
# or push to a manually-created repo

# then in vercel.com: New Project → import → add the 4 env vars → Deploy
```

---

## STEP 4 — After you finish

- Verify the app runs locally on the first `npm run dev`.
- Confirm every button, filter, and CRUD action works.
- Print a summary of what was built and how to log in (username + password from `.env.local`).
- Highlight any TODOs the user should complete before deploying.

**Do not skip STEP 1 (asking the questions).** The whole point is that my version is different from every classmate's version.

Begin.
````

---

## Step 3 · Run what the AI built

After the AI finishes generating the code, run these commands in your project folder:

```bash
npm install
cp .env.local.example .env.local
# open .env.local and fill in the real values (see below)
npm run db:setup
npm run dev
```

Open **http://localhost:3000** and sign in with the admin credentials you set in `.env.local`.

### What to fill into `.env.local`

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | [neon.tech](https://neon.tech) → your project → **Connection string** |
| `ADMIN_USERNAME` | You pick — e.g. `admin` |
| `ADMIN_PASSWORD` | You pick — make it strong |
| `SESSION_SECRET` | Run this in a terminal: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

---

## Step 4 · Push to GitHub and deploy to Vercel

Once the app runs locally:

```bash
git init
git add .
git commit -m "my customized inventory system"
```

Create a new empty repo on **github.com**, then:

```bash
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git branch -M main
git push -u origin main
```

Then go to **[vercel.com](https://vercel.com) → New Project → import your repo**.
Add the four environment variables from `.env.local` in the Vercel project settings.
Click **Deploy**. In 30 seconds you'll have a live URL like `your-shop.vercel.app`.

---

## Common issues

| Problem | Fix |
|---|---|
| `DATABASE_URL is not set` | You forgot to fill in `.env.local`. Restart `npm run dev` after adding it. |
| `SESSION_SECRET must be set` | Same as above — generate one and paste it in `.env.local`. |
| Static image `/logo.png` shows a login redirect | The `middleware.ts` regex for static files is missing your file's extension. Ask the AI to add it. |
| `sql.query is not a function` | The AI used the wrong Neon API. Ask it to rewrite using **tagged template queries only**: `` sql`SELECT ...` `` |
| Dates appear as `[object Date]` in the UI | The `formatDate()` utility isn't handling `Date` objects. Update it to accept `string \| Date \| null`. |
| Vercel deploy fails on missing env var | You didn't add all four env vars in the Vercel project settings before deploying. |

---

## What you're expected to submit

By the end of the workshop:

1. A **GitHub repo link** to your customized project
2. A **live Vercel URL** for it
3. A **screenshot** of your dashboard
4. A **one-paragraph write-up** on what you customized and why

Good luck. When in doubt, ask the AI *why* it made a decision — that's half the learning.
