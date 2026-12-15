# David Nyamekye — website

A static, multi-page website built with plain HTML, CSS, and vanilla JavaScript. No framework, no build step, no backend.

## Structure

```
david-nyamekye-website/
├── index.html          Home
├── about.html          About
├── solutions.html      Solutions
├── projects.html       Projects
├── news.html           News
├── support.html        Support + FAQ accordion
├── contact.html        Contact form
├── css/
│   └── style.css       One shared stylesheet (design tokens in :root)
├── js/
│   └── main.js         One shared script
├── tools/
│   └── set-site-url.js Writes canonical tags, sitemap.xml, robots.txt
└── assets/
    └── images/
        ├── logo-96.png         Brand mark (nav + footer, shown at 44px)
        ├── logo-240.png        Hero coin faces (shown at 234px on desktop)
        ├── logo-440.png        About portrait (shown at 220px)
        ├── logo.png            Original 480px artwork (source, not loaded)
        ├── favicon-64.png      Browser tab icon
        ├── favicon-180.png     iOS home-screen icon
        ├── favicon.png         Original 128px source
        ├── og-image.jpg        1200x630 social preview card
        ├── project-trustlink.jpg    Screenshot of the TrustLink marketplace home page
        ├── project-rita.jpg         Screenshot of the live Rita Jeans home page
        ├── project-jbrain.jpg       Screenshot of the live JBrain Tech LMS home page
        ├── project-globaltrade.jpg  Screenshot of the Global Trade home page
        ├── project-eog.jpg          Screenshot of the E.O.G Group Savings home page
        ├── project-campus.jpg       Screenshot of the Campus home page
        ├── project-greenfield.jpg   Screenshot of the Greenfield Academy home page
        ├── project-play-book.jpg     Screenshot of the live Play Book home page
        ├── project-prankme.jpg      Screenshot of the PrankMe home page
        ├── project-prankhub.jpg     Screenshot of the PrankHub Windows XP desktop
        ├── project-crush.jpg        Screenshot of the Crush Page Generator form
        ├── project-sweetheart.jpg   Screenshot of the Sweetheart landing page
        ├── project-portfolio.jpg     Screenshot of this site's home page
        └── project-helpdesk.jpg     Screenshot of the locally run manager dashboard
```

Every page contains the same navbar and footer, with the current page highlighted in the nav.

## Images

The artwork is served at three sizes because the same file appeared at three very different display sizes. The brand mark is drawn at 44px but was loading a 480px, 353 KB file on all seven pages; the 96px version is 19 KB.

If you replace `logo.png` (or the favicon), regenerate the smaller files rather than pointing the pages back at the original. `logo-96.png`, `logo-240.png` and `logo-440.png` are plain resizes with the alpha channel snapped to 0 or 255 (the original was exported with alpha 252–253, which blurred the edges and blocked PNG compression). Any image editor or https://squoosh.app can reproduce them.

`og-image.jpg` is what appears when the site is shared on WhatsApp, Facebook, X, or LinkedIn. It is a flat 1200x630 composition and can be re-exported at any time.

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```powershell
python -m http.server 8000
# or, if Node is installed:
npx serve .
```

Then visit http://localhost:8000.

## Contact form

Messages are relayed to `nyamekyedavid663@gmail.com` by [FormSubmit](https://formsubmit.co), which needs no account. The endpoint lives in one attribute on the form:

```html
<form id="contact-form" ... data-endpoint="https://formsubmit.co/ajax/nyamekyedavid663@gmail.com">
```

`js/main.js` posts the form in the background and writes the result into `#form-status`. Hidden fields in `contact.html` set the email subject (`_subject`), the table layout (`_template`), and turn off the captcha page (`_captcha`); `_gotcha` and `_honey` are honeypots for bots.

**One-time activation:** the first submission makes FormSubmit email a confirmation link. Until it is clicked, messages are not delivered. Send one test message after deploying.

To change the destination address, edit the `action` and `data-endpoint` attributes together.

To use Formspree instead, replace `data-endpoint` with `https://formspree.io/f/YOUR_ID` — `js/main.js` accepts either host. If `data-endpoint` is missing or not a known host, the form falls back to a `mailto:` link that opens the visitor's email app.

## Deploy

Vercel or Netlify, no configuration needed:

- **Vercel**: import the repository, framework preset “Other”, leave build command and output directory empty.
- **Netlify**: drag the folder onto app.netlify.com/drop, or connect the repo with no build command and publish directory `.`.
- **GitHub Pages**: push the folder and enable Pages for the branch root.

### After the first deploy: set the site URL

Canonical tags, `sitemap.xml`, `robots.txt`, and the social preview image all need an absolute URL, which does not exist until the site is live. Once you know the address, run this from the project folder:

```powershell
node tools/set-site-url.js https://your-site.example
git add -A
git commit -m "Point canonical URLs and sitemap at the live domain"
git push
```

The script rewrites `<link rel="canonical">`, `og:url`, makes `og:image` absolute, and writes `sitemap.xml` and `robots.txt`. It is safe to run again if you move to a custom domain.

## Editing

- Colours, spacing, fonts, and radii are CSS variables at the top of `css/style.css`.
- The reveal animation is opt-in: add `reveal` to any element and IntersectionObserver handles it.
- Update the year automatically via the `<span data-year>` element in each footer.
- Project screenshots live in `assets/images/project-*.jpg`; keep them at 1200×675 and write meaningful `alt` text.

## Tweaking the hero coin

The coin is pure CSS (no images) and lives in `index.html` inside `.stage`:

- **Spin speed** — `animation: spin 6s ease-in-out infinite;` on `.coin`. Lower is faster, higher is slower; it wobbles between `rotateY(-25deg)` and `rotateY(25deg)`.
- **Size** — `--size: 50cqw;` on `.coin` (50% of the stage width, since `.stage` is a size container). At the full 600px stage that is a 300px coin; it scales down automatically with the layout.
- **Thickness** — add or remove `.rim` spans in the HTML; each one uses a different `--z` offset.
- **Face content** — the coin faces show your logo `assets/images/logo-240.png` (both faces duplicate it so the back reads correctly). Replace that file if you want a different image.
- **Stage size** — `width: min(600px, 100%);` on `.stage`; the orbit is positioned inside it. The hero grid gives the visual column up to `min(600px, 48vw)`.

## Tweaking the orbit

The five service labels ride a ring around the coin. The card class is `.orbit-card`, **not** `.card`, because `.card` styles the grid cards on the other pages.

- **Speed** — `--t: 26s` on `.orbit`; the ring runs `ring` and the cards run `face`, both at that tempo.
- **Radius** — `--r: 36cqw` on `.orbit` (36% of the stage width). Phone widths tighten it to `33cqw` at 620px and `31cqw` at 400px so the cards never touch the screen edges. Card text, padding, and icons also scale in `cqw`.
- **Tilt** — `.tilt` applies `rotateX(calc(var(--tilt) * -1))` with `--tilt: 14deg` on `.stage`, so the ring sits like a halo.
- **More or fewer cards** — add/remove `.slot` elements and space `--a` evenly: 3 at 0°/120°/240°, 5 at 72° steps, 6 at 60° steps.
- **Labels** — edit the text inside `.orbit-card`; each has an `.oc-icon` plus a short label.
- **Pause** — hovering the stage pauses the ring and the cards so they are easy to read.

Coin motion uses the `spin` keyframes (6s ease-in-out, wobble between `rotateY(-25deg)` and `rotateY(25deg)`); the page grid uses the `grid` keyframes (12s); the glow uses `pulse` (4s). All of these are switched off under `prefers-reduced-motion: reduce`.

All coin, orbit, and glow motion is switched off under `prefers-reduced-motion: reduce`.

## Notes

- Content reflects David Nyamekye's real details: Accra, Ghana; email `nyamekyedavid663@gmail.com`; GitHub `nyamekyedavid663-bit`; WhatsApp link `wa.me/233256903036`.
- The WhatsApp number appears only in the link, not as visible text.
- No external logos or third-party branding are used.
