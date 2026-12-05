# Aquaform – laundry site with admin panel

Static site + 3 tiny serverless functions (`/api`) + Supabase database. Free tiers are enough.

## Files
- `index.html`, `app.js`, `store.js`, `config.js` – the customer site
- `admin.html` – admin panel (open `yoursite.com/admin`)
- `api/` – Vercel serverless functions · `supabase.sql` – database tables

## Go live (about 10 minutes)
1. Upload this folder to a GitHub repo.
2. **Supabase** (supabase.com, free): New project → *SQL Editor* → paste `supabase.sql` → Run.
   Then *Project Settings → API*: copy the **Project URL** and the **service_role** key (keep it secret).
3. **Vercel**: Add New Project → import the repo → before deploying add Environment Variables:
   - `SUPABASE_URL` = your Project URL
   - `SUPABASE_SERVICE_KEY` = the service_role key
   - `ADMIN_PASSWORD` = a strong password of your choice
4. Deploy. Open `/admin`, sign in, go to **Settings**, enter your WhatsApp number (e.g. `971501234567`) and Save.
   The WhatsApp buttons appear on the site straight away. Orders show in **Orders** and refresh every 20 seconds.

## Before step 2 is done (demo mode)
Without the env vars the site still works: customers can send orders by WhatsApp, but orders are saved only in the
browser they were made in, and the admin panel (password `admin123`) only sees that browser's data. Put your number in `config.js`
until the database is connected. Never put the service_role key in any file – only in Vercel env vars.
