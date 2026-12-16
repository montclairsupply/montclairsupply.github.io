# Montclair Supply (Lovable site, rebuilt for GitHub Pages)

Every file from your Lovable `src` folder is included. Folder names were changed to lowercase
(Routes -> routes, Components -> components, etc.) because the code imports them that way.

## Run on Windows (install Node.js LTS from nodejs.org first)
    npm install
    npm run dev        # preview at http://localhost:5173
    npm run build      # final site in /dist
    npm run deploy     # publishes /dist to the gh-pages branch of your GitHub repo

GitHub: create a repo, `git init`, `git remote add origin <repo url>`, commit and push, run `npm run deploy`,
then Settings > Pages > Branch `gh-pages` / root. Page links look like `.../#/shop` (hash URLs) so refresh works.

## What changed to work on GitHub Pages (static hosting, no server)
- TanStack Start (server rendering) -> plain Vite single-page app with hash routing.
- Contact form and newsletter used server functions + Supabase + email, which need a server.
  Now the contact form opens WhatsApp with the message typed out, and the newsletter does the same
  unless Supabase is configured (see "Product management" below; the newsletter table also needs a
  row-level-security policy allowing anonymous inserts on `newsletter_subscribers`).
- The original server files are kept untouched in `reference/server-only/`.

## Where things are edited
- Products, prices, photos: the owner manages them at `https://YOUR-SITE/#/admin` (see below).
- WhatsApp number, slogans, announcement bar: src/lib/site.ts
- Categories and category images: src/lib/catalogue.ts
- Colours and fonts: src/styles.css

## Product management (replaces Shopify)
The owner adds, edits, hides and deletes products, with photos and prices, on the site itself at
`#/admin` (e.g. `https://USERNAME.github.io/REPO/#/admin`). The page isn't linked from the menu. Changes
show on every visitor's screen within seconds, with no rebuild or redeploy.

Products and photos are stored in Supabase (free tier is enough). One-time setup:
1. Create a project at supabase.com.
2. Authentication > Users > Add user: the owner's email and a password (tick "Auto Confirm User").
   Authentication > Sign In / Providers: switch OFF "Allow new users to sign up".
3. SQL Editor: open `supabase/setup.sql`, replace `CLIENT_EMAIL_HERE` with the owner's email, run it.
4. Project Settings > API: copy the Project URL and the publishable (anon) key into a `.env` file
   (copy `.env.example`), then `npm run deploy`. Do this once; later product changes need no redeploy.

Only accounts listed in the `admins` table can change anything; everyone else can only read visible products.

### Basket and orders
There is no payment provider yet. "Order on WhatsApp" sends the basket (items, quantities, total, links)
to the shop's WhatsApp number from `src/lib/site.ts`. To add card payments later (PayFast, Yoco, etc.,
which need a server component), replace `orderHref` in `src/lib/checkout.ts`.

### Things still edited in code
Categories (names, blurbs, images) live in `src/lib/catalogue.ts`; the admin category list reads from there.
