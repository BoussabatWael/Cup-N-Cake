# Deploying Cup N Cake (free)

The app is a static site + Supabase. Hosting is free on **Cloudflare Pages**
(business use allowed). Two ways to deploy.

## Option A — Git-connected (recommended, auto-deploys on push)

1. Push this project to a GitHub repo.
2. Go to **Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Pick the repo. Set:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Under **Environment variables**, add:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key
5. **Save and Deploy.** You get a URL like `https://cup-n-cake.pages.dev`.
   Every push to the main branch redeploys automatically.

## Option B — Direct upload (no GitHub, quickest)

```bash
npm run build
npx wrangler pages deploy dist --project-name cup-n-cake
```

(Or drag the `dist/` folder into Cloudflare Pages → Create → Upload assets.)
Re-run after each change.

## After the first deploy — point Supabase auth at the live URL

So the "forgot password" email links go to production:

1. Supabase dashboard → **Authentication → URL Configuration**.
2. **Site URL:** your Pages URL, e.g. `https://cup-n-cake.pages.dev`.
3. **Redirect URLs:** add `https://cup-n-cake.pages.dev/reset`.

## Custom domain (optional, paid)

Buy a domain and add it in Cloudflare Pages → **Custom domains**. The `.pages.dev`
URL keeps working regardless.
