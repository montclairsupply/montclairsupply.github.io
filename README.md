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
  unless Supabase is configured (copy `.env.example` to `.env`, add your project URL and publishable key,
  and allow anonymous inserts on `newsletter_subscribers` with a row-level-security policy; rebuild).
- The original server files are kept untouched in `reference/server-only/`.

## Where things are edited
- Products, prices, photos: your Shopify store (src/lib/shopify.ts holds the connection).
- WhatsApp number, slogans, announcement bar: src/lib/site.ts
- Categories and category images: src/lib/catalogue.ts
- Colours and fonts: src/styles.css
