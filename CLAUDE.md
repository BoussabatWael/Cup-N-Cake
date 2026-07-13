# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Cup N Cake** — a single-user sales-tracking + daily cash-reconciliation web app for one café owner (the super-admin). French + Arabic (RTL), light/dark themes, prices in Tunisian dinar. Deployed as a static SPA on Cloudflare Pages; backend is Supabase (no custom server).

## Commands

```bash
npm install            # install deps
npm run dev            # Vite dev server on http://localhost:5173
npm run build          # production build → dist/
npm run preview        # serve the built dist/ locally
```

There is **no test suite and no linter configured** — don't reference `npm test`/`npm run lint`.

Requires a `.env.local` (gitignored) with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Supabase dashboard → Project Settings → API; the `anon`/public key). Without them the app renders a "Configuration requise" screen (`isSupabaseConfigured` gate in `src/lib/supabase.js`).

Deps are pinned to **Vite 5 / Wrangler 3** (originally for Node 18; they work on newer Node too).

### Deploy (manual upload to Cloudflare Pages)

```bash
npm run build
CLOUDFLARE_ACCOUNT_ID=ec8312981ea08e9e03bb87b7c3271b79 \
  npx wrangler@3 pages deploy dist --project-name cup-n-cake --branch main --commit-dirty=true
```

Live at https://cup-n-cake.pages.dev. Supabase URL+anon key are compiled into the bundle at build time, so no env vars are needed on Cloudflare for the upload flow.

## Architecture

**Serverless SPA.** The browser talks **directly to Supabase** via `@supabase/supabase-js`; there is no API server. Every table has row-level security allowing only the `authenticated` role, so all data access requires being logged in as the single super-admin. Public sign-ups are disabled — the account is created from the Supabase dashboard.

**All database access is centralized in `src/lib/api.js`.** Pages never call `supabase` directly for data (except auth). Add new queries there.

**Provider stack** (`src/App.jsx`, outermost → in): `ThemeProvider` → `ToastProvider` → `AuthProvider` → `SettingsProvider` → `PrintProvider` → Router. Each is a context in `src/contexts/`:
- `AuthContext` — Supabase session + `signIn`/`signOut`/`resetPassword`. `RequireAuth` guards the app routes.
- `SettingsContext` — loads the single `settings` row (shop name, receipt text, paper width, currency, default language); also applies `default_language` on first load.
- `ThemeContext` — class-based dark mode; toggles `.dark` on `<html>`, persists `cnc_theme`. A no-FOUC inline script in `index.html` sets it before paint.
- `ToastContext` — `notify(text, 'success'|'error')`; renders animated toasts. Use this for all transient feedback.
- `PrintContext` — `printReceipt(data)` renders `Receipt` into the `#print-root` portal and triggers `window.print()`.

### Money is stored in millimes, shown in dinars

**Critical convention.** All monetary values in the DB (`price`, `total`, `line_total`, `total_sales`, `counted_cash`, `difference`) are **integers in millimes** (1 DT = 1000 millimes). Never display a raw value. Always go through `src/lib/format.js`:
- `formatMoney(millimes)` → e.g. `2000 → "2 DT"`, `2500 → "2.5 DT"`.
- `dinarsToMillimes(input)` / `millimesToDinars(m)` — user inputs (menu price editor, counted cash) and CSV export are in **dinars** and must be converted at the boundary.

### Business day = calendar day at Africa/Tunis midnight

`orders.business_date` is set by a DB default and used to group orders. `businessToday()` (in `format.js`) computes "today" in the café's timezone. This was a deliberate choice over a shift/session model despite the café's variable hours. Order line items **snapshot** `name_fr`/`name_ar`/`unit_price` so historical receipts and totals never change when the menu is later edited.

### i18n / RTL

`react-i18next` with `src/i18n/{fr,ar}.json` (French + Arabic only — no English). Language persists in `localStorage.cnc_lang`; `applyDir()` toggles `<html dir>` for RTL. When adding UI text, add keys to **both** JSON files.

### Styling & theming

Tailwind with semantic component classes defined in `src/index.css` (`.card`, `.btn-primary`, `.btn-ghost`, `.input`, `.label`, `.chip`/`.chip-active`, `.nav-pill`, plus `.surface`/`.soft`/`.text-muted`/`.border-line`). Each has a `.dark` override in the same file. **Prefer these classes over ad-hoc utilities**, and rely on inherited body text color so dark mode works without per-element `dark:` variants. Fonts: Inter (Latin), Cairo (Arabic). Dark mode is neutral near-black (not brown) — keep it that way.

### Receipt printing

`Receipt` (always light, inline styles, width from `settings.paper_width` — 80mm/58mm/A4) renders into `#print-root`. The print CSS in `index.css` sets `#root { display:none }` so the document collapses to just the receipt (a single page). See `docs/printing.md` for the kiosk-printing setup.

## Database

Schema + seed menu: `db/schema.sql` (run once in the Supabase SQL Editor). Wipe transactional data for a fresh start: `db/reset.sql`. Tables: `settings` (single row), `menu_items`, `orders`, `order_items`, `day_closings`; users live in Supabase `auth.users`.

**DB-admin operations cannot be done from the app or the anon key** (DDL, truncates, reading `auth.users`) — they must be run in the Supabase dashboard SQL Editor.
