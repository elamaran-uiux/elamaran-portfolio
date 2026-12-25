# Elamaran N G — Portfolio

Personal portfolio of **Elamaran N G**, UI/UX & Product Designer (Bengaluru).
Exported from the original Claude artifact with no visual or content changes, ready to host on **GitHub Pages**.

---

## 1. Technology

| Part | What it is |
|---|---|
| Site | Plain **HTML + CSS + JavaScript**. No framework, no compiler, no `node_modules`. |
| Animations | **GSAP 3.12.5** + **ScrollTrigger** (scroll reveals, staggered entrances, AI workflow path), **Lenis 1.1.13** (smooth scrolling) |
| Résumé viewer | **PDF.js 3.11.174** (renders the PDF inside the page; loaded only when the viewer is opened) |
| Font | **Manrope** (variable, weights 200–800), self-hosted |
| Hosting | GitHub Pages, via the included GitHub Actions workflow |

All libraries, fonts, images and the résumé are stored **inside this project**. The site makes no requests to CDNs or Google Fonts.
Node.js is only used for the optional check/build/preview scripts. The website itself needs nothing installed.

---

## 2. Folder structure

```
portfolio/
├── index.html                      ← the page (all text content lives here)
├── .nojekyll                       ← tells GitHub Pages to serve files as-is
├── assets/
│   ├── css/styles.css              ← all styles (colours, layout, animations)
│   ├── js/
│   │   ├── theme-init.js           ← picks light/dark before the page paints (6 AM–6 PM light)
│   │   ├── projects-data.js        ← ★ case-study popup content for each project
│   │   ├── main.js                 ← theme timer + pull-cord, animations, menus, popups, résumé viewer, Contact Me form
│   │   └── enhancements.js         ← cursor trail, cover hover drift, tap ripple, gallery reveal, footer clock
│   ├── images/
│   │   ├── hero/hero-portrait.jpg              ← ★ hero photo
│   │   ├── about/about-portrait.jpg            ← About section photo
│   │   ├── projects/bakeflow-cover.webp        ← ★ project covers
│   │   ├── projects/crickcraft-cover.jpg
│   │   ├── projects/sbi-cover.jpg
│   │   ├── certificate/aspira-certificate.webp ← ★ certificate
│   │   └── footer/footer-portrait.jpg          ← black-and-white footer portrait
│   ├── resume/Elamaran_NG_UIUX_Resume.pdf      ← ★ résumé (viewer + Download)
│   ├── fonts/manrope/                          ← Manrope .woff2 files + manrope.css
│   ├── vendor/                                 ← gsap/, lenis/, pdfjs/ (unmodified library files)
│   └── favicon.svg
├── scripts/
│   ├── build.mjs                   ← checks every referenced file exists, then copies the site into dist/
│   └── serve.mjs                   ← tiny local preview server
├── .github/workflows/deploy.yml    ← automatic GitHub Pages deployment
├── package.json / package-lock.json← script shortcuts only (no dependencies)
├── LICENSES/                       ← third-party licence notices
└── README.md
```
★ = the files you'll most likely update.

---

## 3. Run it on your computer

> **Use a local server, don't double-click `index.html`.** Opened directly from disk (`file://`), the page and animations display, but browsers block the résumé viewer from reading the PDF. On a server (locally or on GitHub Pages) it works.

**Option A (Node.js 18 or newer):**
```bash
cd portfolio
npm start                 # → open http://localhost:8080
```
**Option B (Python, nothing to install on macOS/Linux):**
```bash
cd portfolio
python3 -m http.server 8080   # → open http://localhost:8080
```
Stop the server with `Ctrl + C`.

## 4. Build (optional)

```bash
npm run check     # verifies every image, font, script, PDF referenced by the site exists
npm run build     # same check, then copies the website files into dist/
npm run preview   # serves dist/ at http://localhost:8080
```
If a referenced file is missing, the build lists it and stops. GitHub runs this same build on every push, so a broken path never goes live.

---

## 5. Publish on GitHub Pages

### 5.1 Upload to GitHub
**In the browser (no Git needed):**
1. Sign in at github.com → **New repository** → name it (e.g. `portfolio`) → **Public** → **Create repository**.
2. On the new repo page, click **uploading an existing file**.
3. Open the `portfolio` folder on your computer, select **everything inside it** (including the hidden `.github` folder and the `.nojekyll` file) and drag it into the page.
   *On macOS press `Cmd + Shift + .` in Finder to show hidden files. On Windows enable View → Hidden items.*
4. Click **Commit changes**.

**Or with Git:**
```bash
cd portfolio
git init
git add .
git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

### 5.2 Turn on Pages
1. In the repository: **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab. The *Deploy portfolio to GitHub Pages* workflow runs on every push to `main` (re-run it from there if it ran before you changed the setting).
4. When it turns green, the address appears in **Settings → Pages** and on the workflow run:
   - repo named `portfolio` → `https://<your-username>.github.io/portfolio/`
   - repo named `<your-username>.github.io` → `https://<your-username>.github.io/`

All paths in the site are relative, so it works at either address without any configuration.

**Without Actions (alternative):** Settings → Pages → Source **Deploy from a branch** → `main` / `/ (root)`. This also works, but it skips the missing-file check.

**Custom domain (optional):** Settings → Pages → Custom domain, then follow GitHub's DNS instructions.

After you push a change, the live site updates in about 1–2 minutes. Hard-refresh (`Ctrl/Cmd + Shift + R`) if you still see the old version.

---

## 6. Updating content

After any change: preview locally (section 3), then commit/upload the changed files. Pages redeploys automatically.

### Replace the hero photo
Overwrite **`assets/images/hero/hero-portrait.jpg`** with your new photo, keeping the same file name.
- Use a portrait photo with the face centred, like the current one (**1254 × 1254 px**), and keep it under ~300 KB. The photo fills its frame (`object-fit: cover`), so square or portrait shapes both work.
- In light theme, a soft wash behind the word "Matter." keeps the heading readable where it overlaps the photo (see the end of `assets/css/styles.css`). Check the heading after changing the photo.
- Using a different name or format (e.g. `.webp`)? Change the `src` of `<img id="heroImg" …>` in `index.html`, and update its `alt` text if the photo changes.

### Replace the résumé
Overwrite **`assets/resume/Elamaran_NG_UIUX_Resume.pdf`** with the new PDF, keeping the **same file name**. All Résumé buttons (navigation bar, hero and mobile menu), the built-in viewer and the **Download** button use this one file.
To use a different file name, change one line near the top of the résumé code in `assets/js/main.js`:
```js
var RESUME_URL='assets/resume/Elamaran_NG_UIUX_Resume.pdf';
```
The name visitors get when downloading is set in `saveResume()` in the same file (`a.download='Elamaran_NG_UIUX_Resume.pdf'`).

### Replace a project cover
Overwrite the file in **`assets/images/projects/`** (`bakeflow-cover.webp`, `crickcraft-cover.jpg`, `sbi-cover.jpg`).
- Covers are shown in a **1672 × 941 px** frame (16:9), the size of the current files. Use the same size or ratio so the frame matches the image exactly.
- Keep each under ~300 KB (export as WebP or JPG at about 80% quality).
- If the cover's content changes, update its `alt` text in `index.html`.
- The case-study popup reuses the card's cover automatically.

### Edit a project's title or description
- **Card text** (title, one-line summary, facts, year) lives in `index.html` inside `<article class="wcard proj" id="bakeflow">` (likewise `id="crickcraft"`, `id="sbi"`).
- **Popup text** lives in `assets/js/projects-data.js`, under the same key (`bakeflow`, `crickcraft`, `sbi`):

| Field | Meaning |
|---|---|
| `k` | small kicker line at the top (category · type · year) |
| `t` | popup title |
| `img` | `id` of the card's cover `<img>` (the popup shows the same picture) |
| `be` | link for the popup's main button (Behance, GitHub page, …) |
| `s` | one-sentence summary |
| `f` | facts as `['Label','Value']` pairs |
| `p` | problem statement (optional) |
| `b` | sections as `['Heading',['point','point',…]]` |
| `o` | optional outcome numbers `['88%','Label']` (add `true` as a 3rd item to mark it "projected") |
| `on` | optional note under the outcomes |
| `cta` | optional button text `{sub:'…', btn:'…'}` (default: "Screens, process and details on Behance" / "Open on Behance ↗") |

Only use real information. Leave out `o` if there are no measured results.

### Add a new project
1. **Cover:** put the image in `assets/images/projects/`, e.g. `myapp-cover.jpg` (1672 × 941 px, 16:9).
2. **Card:** in `index.html`, find `<div class="works gallery">`. Copy one whole `<article class="wcard proj" …> … </article>` block and paste it where the new project should appear (the order on the page is the order in this list). In the copy, change:
   - `id="sbi"` → `id="myapp"` (lower-case, no spaces)
   - **both** `data-open="sbi"` → `data-open="myapp"`
   - `<img id="sbiImg" src="assets/images/projects/sbi-cover.jpg" alt="…">` → `id="myappImg"`, the new `src`, a new `alt`
   - the year, title (`<h3 class="wc-title">`), summary (`<p class="p-sub">`) and facts (`<dl class="wc-facts">`)
   - the external link button, if the copied card has one (e.g. "View on Behance"): change its `href` or delete that `<a>`.
3. **Popup:** in `assets/js/projects-data.js`, add an entry before the final `};` (put a comma after the previous entry):
   ```js
     myapp:{k:'Mobile app · UI/UX case study · 2026',t:'My App',img:'myappImg',be:'https://…',
       s:'One-sentence summary.',
       f:[['Project type','Mobile app UI/UX'],['My role','UI/UX Designer'],['Tools','Figma']],
       b:[['Research',['…','…']],['Design process',['…']],['Testing',['…']]]}
   ```
4. Preview locally, then publish.

The gallery's editorial layout repeats every three projects (large-left → offset-right → centred), so a 4th project automatically takes the first layout, and so on. Its animations, cursor, hover drift and popup work without any JavaScript changes. This was tested with a 4th project on desktop and mobile before export.

To **remove** a project, delete its `<article>` in `index.html` and its entry in `projects-data.js`.

### Replace the certificate
Overwrite **`assets/images/certificate/aspira-certificate.webp`** (currently 1300 × 865 px, frame included). It's shown with "contain" fit, so it's never cropped. The full-screen viewer uses the same file automatically. Different file name? Change the `src` of the `<img>` inside `<button … id="certOpen">` in `index.html`.

### Other common edits
| What | Where |
|---|---|
| About photo / footer portrait | `assets/images/about/about-portrait.jpg`, `assets/images/footer/footer-portrait.jpg` (keep names) |
| Contact e-mail (Contact Me form) | `assets/js/main.js` → `mailto:elamaranng7@gmail.com` in the contact-form code, plus the `mailto:` links in `index.html` |
| WhatsApp number (Contact Me form) | `assets/js/main.js` → `var WHATSAPP_NUMBER='917010805392';` (country code + number, digits only) |
| Social links (footer) | `index.html` → the `<a>` links inside `<footer>` / `.lc` |
| Light/dark switch hours | `assets/js/theme-init.js` (`h>=6&&h<18`) and the matching lines near the top of `assets/js/main.js` (`h>=6&&h<18`, `setHours(6…)` / `setHours(18…)`) |
| Colours | `assets/css/styles.css` → the CSS variables at the top (`--bg`, `--fg`, `--accent` …), separately for dark and `[data-mode="light"]` |

---

## 7. How the special features work (no setup needed)

- **Theme:** light from 6:00 AM to 6:00 PM, dark otherwise, using the **visitor's own device clock** (no location permission). It switches automatically at 6 AM/6 PM while the page is open. Pulling the cord (drag, click, tap, or Enter/Space when focused) overrides it until the next 6 AM/6 PM, saved in the visitor's browser (`localStorage`).
- **Contact Me:** validates name, phone, e-mail and message in the browser, then either opens the **visitor's e-mail app** with a pre-filled message to `elamaranng7@gmail.com`, or opens **WhatsApp** (`wa.me`) with a pre-filled message. Nothing is sent to or stored on any server, and there are no API keys.
- **Résumé:** rendered in the page with PDF.js. **Download** saves the same PDF file.

## 8. Notes and limitations

- The site contains **no API keys, passwords, tokens or other secrets**, and needs none.
- **Contact Me → Email** relies on the visitor having an e-mail app set up (desktop Mail/Outlook, or the phone's mail app). Without one, the browser can't open the `mailto:` link. The page also shows the e-mail address so they can write manually.
- **Contact Me → WhatsApp** opens WhatsApp (app or WhatsApp Web) for `+91 70108 05392`. Confirm this is the number you want; to change it, see section 6.
- The résumé viewer needs the page to be served over http/https (GitHub Pages or a local server). It won't render from `file://`.
- **Download** uses the browser's standard download. Inside claude.ai it went through Claude's save dialog and showed a "Résumé saved" message; on a normal website the browser shows its own download confirmation instead. This is the same thing the original artifact did in a regular browser.
- GSAP is used under GreenSock's free "Standard" licence (fine for a personal portfolio). See `LICENSES/`.
