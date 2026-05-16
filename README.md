# BP — Loyalty PWA for BP Lov i Ribolov

A production-ready Progressive Web App for the loyalty program of **BP Lov i Ribolov** (Lazarevac, Serbia).
Customers earn **1 point per 1 RSD spent**; **10,000 points = 10% discount** on the next purchase.

- Default language: **Serbian (Latin)**, with English toggle.
- 3 customer screens: **QR card** (works offline), **Weekly catalog**, **Profile**.
- Admin panel: phone-camera **QR scanner**, **catalog editor**, **customer list**, **manual point adjustments**.
- Installable on Android & iOS home screens (PWA).

## Stack

- **Frontend:** Vite + React 18 + TypeScript, React Router, vite-plugin-pwa.
- **Backend:** Supabase (Postgres + Auth + Storage). No separate Node server.
- **QR:** `qrcode` (render) + `@zxing/browser` (scan via phone camera).

---

## Quick start (local development)

```bash
cd bp-app
cp .env.example .env
# edit .env with your Supabase URL and anon key
npm install
npm run dev
```

Open http://localhost:5173

---

## Deployment

### 1. Backend — Supabase (free tier is enough to start)

1. Create a project at https://supabase.com.
2. Open **Settings → API** and copy:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`
3. Open **SQL Editor**, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql) and **Run**. This creates the tables, RLS policies, the public `catalog` storage bucket, and the admin RPC functions.
4. In **Authentication → Providers → Email**, optionally disable "Confirm email" for fastest onboarding.
5. In **Authentication → URL Configuration**, set **Site URL** to your eventual Vercel URL.
6. See [`supabase/README.md`](./supabase/README.md) for full details and the SQL to **promote the first admin account**.

### 2. Frontend — Vercel

1. Push this repository to GitHub.
2. Go to https://vercel.com → **New Project** → import the repo.
3. **Root directory:** `bp-app` (this folder).
4. **Build command:** `npm run build`. **Output directory:** `dist`. (Vercel detects Vite automatically.)
5. **Environment variables** (Project Settings → Environment Variables):
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
6. Click **Deploy**.

### Alternative: Netlify

The build is identical. In Netlify:
- **Base directory:** `bp-app`
- **Build command:** `npm run build`
- **Publish directory:** `bp-app/dist`
- Add the same two env vars.
- Add a `_redirects` file with `/* /index.html 200` (or use `netlify.toml`) so client-side routes work.

### Alternative: Render (static site)

- **Build command:** `cd bp-app && npm install && npm run build`
- **Publish directory:** `bp-app/dist`
- Same env vars.

---

## Creating the first admin

1. Register a normal account from the deployed app (`/register`).
2. In Supabase SQL editor:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_ADMIN_EMAIL');
```

3. Sign in via `/admin/login` to access the scanner, catalog manager, and customer list.

---

## The logo placeholder

The store logo will be supplied as a PNG **after** development. The app intentionally leaves a clearly-marked empty slot for it on the login, registration, admin login, and QR-card screens.

To install the logo:
1. Save the file as `public/logo.png` in this folder.
2. Redeploy (Vercel will pick it up automatically on the next push).

**Do not generate or substitute** a logo — the slot stays empty until the real one is provided.

The PWA app icon (`public/bp-app-icon.svg`) is a generic geometric mark (an antler + fish-hook motif) and is **not** the store logo. Replace it later if desired by editing the SVG and updating `vite.config.ts`.

---

## Project structure

```
bp-app/
├── public/
│   ├── favicon.svg
│   ├── bp-app-icon.svg               # PWA icon (geometric, NOT store logo)
│   └── bp-app-icon-maskable.svg
├── src/
│   ├── lib/                          # supabase client, session ctx, i18n, formatters
│   ├── components/                   # LogoSlot, BrandMark, TopBar, BottomNav, primitives
│   ├── routes/
│   │   ├── Login.tsx / Register.tsx / AdminLogin.tsx
│   │   ├── customer/                 # QrScreen, CatalogScreen, ProfileScreen
│   │   └── admin/                    # AdminLayout, ScannerScreen, CatalogAdmin, CustomersAdmin
│   ├── styles/                       # theme tokens + globals
│   ├── App.tsx                       # router + auth guards
│   └── main.tsx
├── supabase/
│   ├── schema.sql                    # paste into Supabase SQL editor
│   └── README.md
├── vite.config.ts                    # PWA config
├── .env.example
└── package.json
```

---

## Customer flow

1. Customer visits the deployed URL, registers, gets their unique QR card.
2. In-store, they show the QR card → cashier (admin) scans it.
3. Admin enters purchase amount in RSD → points are credited (1 RSD = 1 point).
4. Customer sees the points immediately on the **Profile** screen and weekly offers on **Katalog**.

## Admin flow

1. Admin opens `/admin/login` and signs in.
2. **Scanner** tab → start camera → scan customer QR → enter amount → confirm.
3. **Catalog** tab → add / edit / delete the weekly offer (image, name, price).
4. **Customers** tab → search the list, view full transaction history, apply manual adjustments.

---

## Offline behavior

- The full app shell is precached by the service worker (workbox via vite-plugin-pwa).
- The customer's QR PNG is generated once and cached in `localStorage`, so the **QR screen renders instantly while offline** after the first successful login.
- Catalog images are runtime-cached for 14 days.

---

## Verification checklist

After deployment, verify:

- [ ] Register a customer → land on QR screen → reload while offline (Chrome DevTools → Network → Offline) → QR still visible.
- [ ] Toggle SR / EN → every label switches instantly with no reload.
- [ ] Promote yourself to admin via SQL → sign in at `/admin/login`.
- [ ] Add a catalog item with an uploaded image → appears on customer Catalog.
- [ ] Scan a customer QR → enter 5000 RSD → customer's Profile shows +5000 points and a new transaction.
- [ ] Manual adjust −100 with a note → appears in customer history.
- [ ] Lighthouse PWA audit ≥ 90 (installable, valid manifest, offline shell).
