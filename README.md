# Aquaform – laundry site with admin panel

Static site (HTML/CSS/JS) + Supabase database. No server code and no secret keys in Vercel.

## Files
- `index.html`, `app.js`, `store.js`, `config.js` – customer site
- `admin.html` – admin panel (`yoursite.com/admin`)

## How it connects
`config.js` holds the Supabase project URL and the **publishable** key (safe to be public).
Tables are locked; the site only calls password-checked database functions (`aq_*`).
Admin password is checked inside the database, with lockout after repeated wrong attempts.

## Admin
Open `/admin`, sign in, then **Settings** to change the site name, tagline, intro text,
WhatsApp number, pickup areas, time slots and prices. Changes appear on the live site immediately.

## Deploy
Push to `main`; Vercel deploys automatically. No environment variables needed.
Never put a `service_role` key in any file.

