# AlterKNITive website

Built with [Astro](https://astro.build). Multi-page, static, zero-JS by default.

## Pages
- `/` — home (hero + the three pastel info cards)
- `/about` — mission, founding story, leadership (Cassie + Jessie)
- `/events` — recurring virtual + in-person schedule
- `/resources` — little free yarn library + patterns
- `/get-involved` — leadership roles + newsletter signup
- `/donate` — KnitForFood + Venmo

## Before you deploy
Every placeholder is tagged `#todo` in a comment, so you can grep for it:
```
grep -rn "#todo" src/
```
As of this build, that's:
- `src/pages/donate.astro` — `knitForFoodUrl` and `venmoUrl` are fake, swap for your real links
- `src/pages/get-involved.astro` — `newsletterAction` points at a placeholder Buttondown URL
- `src/components/Header.astro` and `Footer.astro` — Discord and Facebook links are guessed, not real (Instagram is already correct)
- `src/pages/about.astro` — Cassie and Jessie's blurbs are stand-ins, swap for your own words
- Event days/times in `src/pages/events.astro` aren't tagged but are worth double-checking are still accurate

`hello@`, `cassie@`, and `jessie@alterknitive.org` are used as real mailto addresses throughout — update those if any of them change.

## Local development
```
npm install
npm run dev
```

## Build
```
npm run build
```
Outputs static files to `dist/`. Deploy `dist/` (or connect this repo directly) to Vercel, Cloudflare Pages, or Netlify.

## Editing content
Each page is a single `.astro` file in `src/pages/` — the text and data (like the `events` array) are near the top of the file, HTML/structure below, styles at the bottom in a `<style>` block. No build step needed to see changes — `npm run dev` hot-reloads.

Colors, fonts, and spacing are defined once in `src/styles/global.css` as CSS variables (`--ak-yellow-100`, `--ak-mint-100`, etc.) — change them there to restyle the whole site at once.

## Fonts
Headings use Lora (serif, bold, no italic) and body text uses Atkinson Hyperlegible — a typeface designed by the Braille Institute specifically for readability at low vision and with dyslexia. Both are loaded from Google Fonts in `src/layouts/Layout.astro`.

## Favicon
`public/favicon.png` is cropped straight from one of your flyer images, so it's a little soft at small sizes. If you ever get a vector version of the heart logo (from whoever made the original Canva design), swap it in — it'll render sharper, especially on high-DPI screens.
