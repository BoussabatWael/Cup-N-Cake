# Cup N Cake — Sales Tracker

A simple, single-user sales-tracking and daily cash-reconciliation web app for the
**Cup N Cake** café. Built for one super-admin (the owner), in **French + Arabic**
(with right-to-left support), prices in Tunisian dinar.

## Features

- **Caisse** — tap menu items to build an order, live total, save + print a receipt.
- **Commandes du jour** — today's orders, reprint or delete.
- **Clôture** — end-of-day total + per-item breakdown, enter counted cash, see the écart.
- **Historique** — sales by date range, CSV export.
- **Paramètres** — change password, edit menu & prices, receipt/shop settings, default language.
- Login with email + password; password reset by email.

## Tech stack

- **React + Vite** SPA, **Tailwind CSS**, **react-i18next** (FR/AR + RTL).
- **Supabase** (Postgres + Auth) — no custom backend; the browser talks to Supabase directly with Row-Level Security.
- Deployed as a static site (Cloudflare Pages / Netlify).

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase URL + anon key
npm run dev                  # http://localhost:5173
npm run build                # production build into dist/
```

### Environment variables

| Variable | Where to find it |
|---|---|
| `VITE_SUPABASE_URL` | Supabase dashboard → Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | same page → `anon` `public` key (browser-safe) |

## Database

The full schema + seed menu lives in [`db/schema.sql`](db/schema.sql). Run it once in
the Supabase **SQL Editor**. Create the owner's account in **Authentication → Users**
and turn **off** public sign-ups.

## Printing

Receipts print through the browser. See [`docs/printing.md`](docs/printing.md) for
paper-width options and one-tap "kiosk printing" setup.

## Deployment

See [`docs/deploy.md`](docs/deploy.md).
