# Radha Krishna Reddi — Premium Cinematic Portfolio

React · Vite · TypeScript · Framer Motion · GSAP · Lucide · Supabase · Web3Forms

A film-set-inspired portfolio for **Radha Krishna Reddi, Senior Graphic Designer** (Visakhapatnam, India).
All 199 designs (1,250 page images), 4 showreels, résumé, logo and profile photo come from your uploads — nothing is invented.

---------------------------------------------------------------------

## 1. Run it locally (2 minutes)

Requires **Node.js 20+**.

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

Production build + local preview of the build:

```bash
npm run build            # type-checks, then outputs ./dist
npm run preview          # http://localhost:4173
```

A ready-made production build is already included in `dist/`.

## 2. Contact form (Web3Forms) — exact setup steps

The form sends **Name, Email, Subject and Message** to `https://api.web3forms.com/submit`, and Web3Forms emails each
message to the address you registered. The access key is **never written in the source code** — it is read from the
environment variable `VITE_WEB3FORMS_ACCESS_KEY`.

**Local development**
1. In the project folder, copy the example file:
   - macOS/Linux: `cp .env.example .env`
   - Windows: `copy .env.example .env`
2. Open `.env` and paste your Form Access Key (from your Web3Forms dashboard / email) after the `=`, no quotes or spaces:
   ```
   VITE_WEB3FORMS_ACCESS_KEY=your-access-key-here
   ```
3. Stop and restart `npm run dev` (Vite reads `.env` only at start-up).
4. Open <http://localhost:5173/#contact>, fill in the form and press **Send Message**. You should see "Sending…", then a
   green success message, and the email should arrive in your inbox (check spam the first time).

**Production (Vercel / Netlify)**
1. Project → *Settings → Environment Variables* → add `VITE_WEB3FORMS_ACCESS_KEY` with your key (all environments).
2. **Redeploy.** Vite embeds the value at build time, so a change needs a new build.
3. If you build yourself: put the key in `.env`, run `npm run build`, upload `dist/`.
   (The `dist/` folder shipped in this ZIP was built *without* a key — rebuild after adding yours.)

**What visitors see**
- Sending: button reads "Sending…" and is disabled.
- Success: green confirmation and the form clears.
- Error (invalid key, Web3Forms/server problem, offline): a red message with the reason and your email as a fallback.
- Key missing: a notice that the form is not connected yet, with your email address.

**Notes**
- A Web3Forms access key is public by design (anything in a browser form is visible). In the Web3Forms dashboard you can
  restrict the key to your domain so others cannot reuse it. `.env` is git-ignored; do not commit it.
- Spam protection: a hidden honeypot field blocks simple bots. Web3Forms also offers captcha options in its dashboard.
- Automated test of the form logic (mocked endpoint, no real email): see `scripts/test-contact.mjs`.

## 3. Admin dashboard (Supabase)

The site works fully without Supabase. Supabase adds `/admin`, where you can add/edit/delete projects,
upload multiple images, pick categories and covers, reorder images, save drafts, publish/unpublish and preview.
Projects you publish appear on the site **in addition to** the bundled designs.

1. Create a free project at <https://supabase.com>.
2. **SQL Editor → New query** → paste the whole of `supabase/schema.sql` → *Run*.
   (Creates tables, Row Level Security, the `portfolio` storage bucket and an admin allow-list.)
3. **Authentication → Users → Add user** → your email + a strong password (tick *Auto Confirm*).
   Then in **Authentication → Providers → Email** turn **off "Allow new users to sign up"** so nobody else can register.
4. Authorise yourself — run this in the SQL Editor with your own email:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'YOUR-EMAIL@example.com';
   ```
5. **Project Settings → API** → copy the *Project URL* and the **anon / publishable** key into `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
6. Restart, open `/admin`, sign in.

**Security notes**
- Only the anon key is used in the browser. **Never** put the `service_role` key in this project.
- Row Level Security means visitors can only read *published* projects. Only users in `public.admins` can write.
- Draft **database rows are private**. Uploaded image *files* live in a public bucket under random UUID paths, so a draft's
  images are not listed or guessable, but anyone who somehow obtained an exact file URL could open it.

## 4. Deploy

**Vercel** (recommended): import the folder/repo → framework *Vite* → add the env vars → deploy. `vercel.json` already
handles the single-page-app routes. **Netlify**: `public/_redirects` is included. Any other static host must rewrite
all unknown paths to `index.html`.

## 5. Adding or changing designs without the admin

The bundled designs live in `public/media/<category>/<project>/` and are listed in `src/data/projects.generated.json`.
To rebuild from new source files, put them in the original folders and use `scripts/process-assets.py` then
`npm run data` (needs Python + Pillow + poppler-utils; paths inside the script point at the original upload folders).
For day-to-day additions, the Admin dashboard is simpler.

## 6. Replace the profile photo later

Drop a new square(ish) image at `public/brand/profile.jpg` (keep the filename). The hero frame uses `object-fit: cover`,
so any higher-resolution photo works. Update the `width`/`height` attributes in `src/components/Hero.tsx` if the new
image is not 400×400.

## 7. Where things are

| Path | What |
|---|---|
| `src/lib/content.ts` | Résumé-based text: about, services, experience, skills, reels |
| `src/components/` | Hero, gallery, lightbox, sections, contact |
| `src/pages/` | Home, Works, WorkDetail, 404, `admin/` |
| `src/styles/global.css` | Dark + light theme tokens and all styling |
| `public/brand/` | Full logo, RK monogram crop, profile photo, résumé PDF |
| `public/media/` | All design images (WebP, original aspect ratios) |
| `public/video/` | Optimised showreels + posters |
| `supabase/schema.sql` | Database, security policies, storage |

## 8. Design notes

- Logo: your original PNG is used unmodified. The navigation uses an RK monogram cut from the top part of that same
  file (no redraw); the hero and footer use the complete logo.
- Dark is the default theme; the toggle choice is remembered. Light mode has its own tuned palette.
- PDFs (brochures, programs, abstract books, ID cards, certificates, UI) show page 1 as the cover; open the project to see
  every page, and use the lightbox for zoom (click / wheel / +/−), arrows and swipe.
- Preview images are optimised WebP (pages at 1100px wide; single images up to 2400px). Your original files are untouched.
- File names are the only source of titles (dates stripped, obvious typos "Resrach/Psges" fixed). Social-media items are
  numbered, and the four UI items and "Mobile UI" were titled from their file names.
- Animations respect `prefers-reduced-motion`.
