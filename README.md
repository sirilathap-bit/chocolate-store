# VINTERLYS — Artisan Nordic Chocolate Store

> *Chocolate for the long nights. Made slowly in a cold country. Unwrapped slowly somewhere warm.*

A full-stack luxury e-commerce web application built with **Next.js 15 (App Router)**, **React 19**, **Node.js API Routes**, **Supabase PostgreSQL**, and custom **JWT Role-Based Access Control (RBAC)** (`admin`, `staff`, `user`).

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Authentication & RBAC Roles](#authentication--rbac-roles)
- [Dummy Test Accounts](#dummy-test-accounts)
- [Database Schema & SQL Queries](#database-schema--sql-queries)
- [API Reference](#api-reference)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Vercel Deployment](#vercel-deployment)
- [Scripts](#scripts)

---

## Features

### Storefront Experience (`/`)
1. **Hero Interactive Bar Carousel** — Full-viewport showcase for all 6 winter bars (`Polar Night`, `Lingonberry Frost`, `Cardamom Gold`, `Spruce & Sea Salt`, `Bilberry Dusk`, `First Snow` light theme) with floating particle canvas, parallax mouse tracking, custom `DRAG` cursor, drag/arrow/dot navigation, weight selector (`50 g`, `100 g`, `350 g`) with dynamic INR pricing, and a **3D beveled chocolate tile wipe transition** between slides.
2. **The Collection / The Cut** — Horizontal 6-slide cross-section gallery with oversized serif watermarks, Nordic horizon line art, 4 annotated layer callouts per bar, and quick-look modals.
3. **Build a Winter Box** — Interactive 5-step gift box configurator (`01 Size`, `02 Fill`, `03 Wrap`, `04 Note`, `05 Close`) with a 3D molded cavity tray (`Quartet` 4, `Octet` 8, `Dozen` 12).
4. **The Lantern** — Starry night showcase featuring an interactive hollow dark chocolate sphere brushed with copper streaks and embossed gold stars; hovering or clicking lifts the dome lid to reveal glowing bonbons.
5. **The Shop** — Warm cream 3×2 product grid with hover backdrop reveals, `QUICK LOOK` modal, weight pills, quantity steppers, and `ADD TO BAG` / `ADD TO BOX`.
6. **Aurora Finale** — Animated emerald northern lights canvas, drifting snow, mountain silhouette, rotating faceted 8-pointed golden star, all 6 orbiting bars, and chiseled metallic gold wordmark.
7. **Footer & Newsletter** — Deep navy footer with live newsletter subscription backed by PostgreSQL.
8. **Shopping Bag Drawer** — Slide-out bag with live quantity controls, subtotal calculation, and order checkout persisted to PostgreSQL.

### Role-Based Dashboards
- **Admin Dashboard (`/admin`)** — Protected route for `admin` only.
  - **Users & Roles:** Create users with any role (`admin`, `staff`, `user`), inline edit name/email/role/optional password, and delete users.
  - **All Orders:** View every order with line items, accept/reject, change status (`pending`, `accepted`, `preparing`, `shipped`, `delivered`, `rejected`, `cancelled`), edit customer email and total amount, and delete orders.
- **Staff Dashboard (`/staff`)** — Protected route for `staff` and `admin`.
  - **Orders Queue:** View all orders with line items and accept, reject, or update any order status.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 15 (App Router, SSR + Dynamic API Routes) |
| UI | React 19, Custom CSS Design System, `lucide-react` |
| Typography | `Cormorant Garamond`, `Playfair Display`, `DM Sans` (Google Fonts) |
| Backend Runtime | Node.js Serverless Route Handlers |
| Database | Supabase PostgreSQL (via `pg` connection pooler) |
| Supabase Client | `@supabase/supabase-js`, `@supabase/ssr` |
| Authentication | Custom **JWT** (`jose` HS256) in HTTP-only cookie (`vinterlys_token`) |
| Password Hashing | `bcryptjs` (10 salt rounds) |
| Hosting | Vercel |

> **Note:** Supabase Auth is intentionally **not** used. All authentication and role checks run through custom JWT tokens backed by the PostgreSQL `users` table.

---

## System Architecture

```mermaid
flowchart TD
  A["Browser Client (React 19)"] -->|"HTTP / Cookies"| B["Next.js Middleware (src/middleware.ts)"]
  B --> C["App Router Pages (/, /admin, /staff)"]
  B --> D["Node.js API Routes (/api/*)"]
  C -->|"SSR JWT Verification"| E["src/lib/jwt.ts (jose HS256)"]
  D -->|"JWT & Role Guard"| E
  D -->|"bcryptjs Password Hash/Verify"| F["Auth Routes (/api/auth/*)"]
  D -->|"Parameterized SQL"| G["src/lib/db.ts (pg.Pool)"]
  G -->|"SSL Connection Pooler"| H["Supabase PostgreSQL"]
```

### Request & Auth Flow
1. **Sign Up (`POST /api/auth/register`)**: Validates input, hashes password with `bcryptjs`, inserts user into `users` with default role `'user'`, signs a 7-day HS256 JWT (`userId`, `email`, `name`, `role`), sets HTTP-only cookie `vinterlys_token`, and redirects to `/`.
2. **Sign In (`POST /api/auth/login`)**: Verifies email and bcrypt password hash against `users`, issues `vinterlys_token` cookie, and redirects to `/`.
3. **SSR & API Protection**:
   - `src/app/admin/page.tsx` verifies the JWT server-side and redirects non-admins to `/`.
   - `src/app/staff/page.tsx` allows `staff` and `admin`, redirecting others to `/`.
   - All privileged API routes return `401 Unauthorized` if unauthenticated and `403 Forbidden` if the role is insufficient.
4. **Sign Out (`POST /api/auth/logout`)**: Expires the `vinterlys_token` cookie immediately.

---

## Project Structure

```text
vinterlys-next/
├── public/
│   └── images/                      # Hero & shop studio product renders
│       ├── hero-polar-night.jpg
│       ├── hero-lingonberry-frost.jpg
│       ├── hero-cardamom-gold.jpg
│       ├── hero-spruce-salt.jpg
│       └── hero-first-snow.jpg
├── scripts/
│   ├── init-db.mjs                  # Creates tables & seeds 6 chocolate bars
│   └── seed-roles.mjs               # Migrates role defaults, seeds dummy users & sample orders
├── src/
│   ├── app/
│   │   ├── admin/page.tsx           # Protected Admin Dashboard (SSR guard)
│   │   ├── staff/page.tsx           # Protected Staff Dashboard (SSR guard)
│   │   ├── api/
│   │   │   ├── admin/users/
│   │   │   │   ├── route.ts         # GET, POST (admin only)
│   │   │   │   └── [id]/route.ts    # PATCH, DELETE (admin only)
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts   # POST login (bcrypt + JWT cookie)
│   │   │   │   ├── logout/route.ts  # POST logout (clear cookie)
│   │   │   │   ├── me/route.ts      # GET current JWT user
│   │   │   │   └── register/route.ts# POST register (default role: 'user')
│   │   │   ├── newsletter/route.ts  # POST email subscriber
│   │   │   ├── orders/
│   │   │   │   ├── route.ts         # GET orders (role-scoped), POST checkout
│   │   │   │   └── [id]/route.ts    # PATCH status/total, DELETE (admin only)
│   │   │   ├── products/route.ts    # GET seeded bars
│   │   │   └── winter-boxes/route.ts# POST saved custom box
│   │   ├── globals.css              # Complete design system & dashboard styles
│   │   ├── layout.tsx               # Root layout + Google Fonts
│   │   └── page.tsx                 # Storefront entry (dynamic SSR)
│   ├── components/
│   │   ├── AdminDashboardClient.tsx # Admin Users CRUD + Orders management UI
│   │   ├── StaffDashboardClient.tsx # Staff Orders queue UI
│   │   ├── AuroraFinaleSection.jsx
│   │   ├── AuthModal.tsx            # Sign in / Sign up modal with redirect to /
│   │   ├── BagDrawer.jsx            # Slide-out shopping bag + order checkout
│   │   ├── CutCollectionSection.jsx
│   │   ├── Footer.jsx
│   │   ├── HeroSection.jsx
│   │   ├── LanternSection.jsx
│   │   ├── Navbar.jsx               # Sticky header + Sign in/up + role links
│   │   ├── QuickLookModal.jsx
│   │   ├── ShopSection.jsx
│   │   ├── VinterlysApp.tsx         # Main client state orchestrator
│   │   └── WinterBoxSection.jsx
│   ├── data/
│   │   └── bars.js                  # UI palettes, weights, box sizes, copy
│   ├── lib/
│   │   ├── db.ts                    # Serverless-tuned pg.Pool helper
│   │   └── jwt.ts                   # jose HS256 sign/verify + cookie options
│   ├── utils/supabase/
│   │   ├── client.ts                # Supabase browser client helper
│   │   ├── middleware.ts            # Supabase SSR middleware helper
│   │   └── server.ts                # Supabase server client helper
│   └── middleware.ts                # Next.js middleware matcher
├── .env.example                     # Safe environment variable template
├── .gitignore
├── next.config.mjs                  # serverExternalPackages: ['pg', 'bcryptjs']
├── package.json
└── tsconfig.json
```

---

## Authentication & RBAC Roles

| Capability | `user` *(default)* | `staff` | `admin` |
| :--- | :---: | :---: | :---: |
| Browse storefront & place orders | Yes | Yes | Yes |
| Subscribe to newsletter | Yes | Yes | Yes |
| View own orders | Yes | Yes | Yes |
| Access `/staff` dashboard | No | Yes | Yes |
| View **all** orders & line items | No | Yes | Yes |
| Accept / reject / change order status | No | Yes | Yes |
| Access `/admin` dashboard | No | No | Yes |
| Edit order total amount / customer email | No | No | Yes |
| Delete orders | No | No | Yes |
| Create / edit / delete users & assign roles | No | No | Yes |

---

## Dummy Test Accounts

Seeded via `scripts/seed-roles.mjs`:

| Role | Email | Password |
| :--- | :--- | :--- |
| `admin` | `admin@vinterlys.com` | `Admin@123` |
| `staff` | `staff@vinterlys.com` | `Staff@123` |
| `user` | `user@vinterlys.com` | `User@123` |

---

## Database Schema & SQL Queries

### 1. Create Tables (DDL)

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  index_label TEXT NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  chocolate TEXT NOT NULL,
  notes TEXT NOT NULL,
  base_price INTEGER NOT NULL,
  is_light BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  customer_email TEXT,
  total_amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT,
  unit_price INTEGER NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS winter_boxes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  size_id TEXT NOT NULL,
  size_name TEXT NOT NULL,
  bonbon_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  wrap_id TEXT NOT NULL,
  recipient TEXT,
  message TEXT,
  price INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 2. Core Application Queries

**Register user (default role `'user'`):**
```sql
INSERT INTO users (name, email, password_hash, role)
VALUES ($1, $2, $3, 'user')
RETURNING id, name, email, role, created_at;
```

**Fetch user for login verification:**
```sql
SELECT id, name, email, password_hash, role
FROM users
WHERE email = $1
LIMIT 1;
```

**Admin — list all users (omitting password hashes):**
```sql
SELECT id, name, email, role, created_at, updated_at
FROM users
ORDER BY created_at DESC;
```

**Admin — delete user:**
```sql
DELETE FROM users WHERE id = $1 RETURNING id;
```

**List orders with aggregated line items (Admin & Staff):**
```sql
SELECT o.id, o.user_id, o.customer_email, o.total_amount, o.status, o.created_at,
       COALESCE(
         json_agg(
           json_build_object(
             'id', oi.id,
             'item_id', oi.item_id,
             'name', oi.name,
             'subtitle', oi.subtitle,
             'unit_price', oi.unit_price,
             'qty', oi.qty
           )
         ) FILTER (WHERE oi.id IS NOT NULL),
         '[]'::json
       ) AS items
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id
ORDER BY o.created_at DESC;
```

**Update order status (Staff & Admin):**
```sql
UPDATE orders
SET status = $1
WHERE id = $2
RETURNING id, user_id, customer_email, total_amount, status, created_at;
```

**Allowed order statuses:**
`pending`, `accepted`, `preparing`, `shipped`, `delivered`, `rejected`, `cancelled`

**Subscribe to newsletter (idempotent):**
```sql
INSERT INTO newsletter_subscribers (email)
VALUES ($1)
ON CONFLICT (email) DO NOTHING;
```

---

## API Reference

| Method | Endpoint | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create user (`role: 'user'`) & set JWT cookie |
| `POST` | `/api/auth/login` | Public | Verify credentials & set JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear JWT cookie |
| `GET` | `/api/auth/me` | Cookie (optional) | Return current authenticated user or `null` |
| `GET` | `/api/products` | Public | Fetch all 6 seeded chocolate bars |
| `POST` | `/api/newsletter` | Public | Store email subscriber |
| `POST` | `/api/winter-boxes` | Public / Auth | Save a custom Winter Box build |
| `GET` | `/api/orders` | Authenticated | All orders (`admin`/`staff`) or own orders (`user`) |
| `POST` | `/api/orders` | Public / Auth | Create order + `order_items` in a SQL transaction |
| `PATCH` | `/api/orders/[id]` | `staff` / `admin` | Update status (`staff`/`admin`); total & email (`admin` only) |
| `DELETE` | `/api/orders/[id]` | `admin` | Delete an order |
| `GET` | `/api/admin/users` | `admin` | List all users |
| `POST` | `/api/admin/users` | `admin` | Create user with any role |
| `PATCH` | `/api/admin/users/[id]` | `admin` | Edit name, email, role, or reset password |
| `DELETE` | `/api/admin/users/[id]` | `admin` | Delete user (self-deletion blocked) |

---

## Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env.local`** from `.env.example` and fill in your Supabase & JWT values (keep `COOKIE_SECURE=false` or unset for local `http://127.0.0.1`).
3. **Initialize database tables and seed products:**
   ```bash
   npm run db:init
   ```
4. **Seed dummy role accounts (`admin`, `staff`, `user`) & sample orders:**
   ```bash
   node scripts/seed-roles.mjs
   ```
5. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://127.0.0.1:3000`.

---

## Environment Variables

Copy `.env.example` to `.env.local` (or configure in **Vercel → Settings → Environment Variables**):

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable/anon key |
| `DATABASE_URL` | Supabase PostgreSQL pooler connection string |
| `JWT_SECRET` | Strong random hex secret for signing HS256 JWTs |
| `COOKIE_SECURE` | Set `true` in HTTPS production (Vercel), `false` locally |

> Never commit `.env.local` or real credentials to Git.

---

## Vercel Deployment

1. Import this repository into **Vercel** (**Add New → Project**).
2. Keep the auto-detected **Framework Preset: Next.js** and root directory `./`.
3. Add all 5 environment variables above with `COOKIE_SECURE=true`.
4. Click **Deploy**.
   - `next.config.mjs` includes `serverExternalPackages: ['pg', 'bcryptjs']` for clean serverless bundling.
   - `src/lib/db.ts` uses a serverless-friendly `pg.Pool` (`max: 5`, `idleTimeoutMillis: 20000`, `connectionTimeoutMillis: 10000`).
   - All authenticated App Router pages use `export const dynamic = 'force-dynamic'`.

---

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js dev server on `http://127.0.0.1:3000` |
| `npm run build` | Compile optimized production build |
| `npm run start` | Run production server on `http://127.0.0.1:3000` |
| `npm run db:init` | Create schema tables & seed 6 bars in PostgreSQL |
| `node scripts/seed-roles.mjs` | Seed dummy `admin`, `staff`, `user` accounts & sample orders |
