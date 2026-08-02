# NASS Digital Studio

Marketing site for NASS Digital Studio — a Beirut-based web design studio.

> **Websites made for people.**

Static HTML, CSS and JavaScript. No build step, no dependencies, no framework.
Open `index.html` in a browser and it runs.

---

## Make it yours

Everything you need to fill in lives in **one file**: `assets/js/config.js`.

```js
window.NASS_CONFIG = {
  WHATSAPP:      "",  // digits only, e.g. 96170123456
  EMAIL:         "",
  INSTAGRAM:     "",  // full URL
  LINKEDIN:      "",
  BEHANCE:       "",
  HERO_BACKGROUND: "ribbons",   // "ribbons" | "off"
  FORM_ENDPOINT: ""   // e.g. https://formspree.io/f/abcdwxyz
};
```

Any value left empty degrades gracefully instead of breaking:

| Empty value | What the site does |
| --- | --- |
| `WHATSAPP` | WhatsApp buttons scroll to the contact form instead of opening a dead link |
| `EMAIL` / socials | The link renders as a muted placeholder, not a broken link |
| `FORM_ENDPOINT` | The form opens WhatsApp (or your mail app) with the enquiry pre-filled, so nothing is lost |

### Contact form delivery

The form needs somewhere to post. Create a free endpoint at
[Formspree](https://formspree.io), [Web3Forms](https://web3forms.com) or
[Basin](https://usebasin.com), then paste the URL into `FORM_ENDPOINT`.
A honeypot field already filters the obvious bots.

---

## Keeping the numbers honest

The section above the footer prints real measurements of this page — Lighthouse
score, transferred weight, largest paint, third-party request count. It is the
studio's strongest argument, and it only works if it stays true.

**Re-measure whenever you add images or change what loads:**

```bash
python3 -m http.server 8000                     # serve the site
npx lighthouse http://127.0.0.1:8000/index.html --only-categories=performance --view
```

**Run it three times and take the median.** Lighthouse varies by several points
between runs on the same unchanged page — a single run once read 80 for a build
that reliably measures 93. One lucky run is as dishonest as a made-up number,
and one unlucky run will send you chasing a regression that isn't there.

**When the spread is inside the noise, publish the floor, not the median.** The
point of the rule is never to overstate: a visitor who runs the test themselves
should get at least the number you printed. Earlier builds swung 92–95 across
six runs, so the tile carried 92. The current build reads 93 three times out of
three, so it carries 93.

Then update the four `data-perf` values in `index.html` and the "Last measured"
date in the note beneath them. If a number gets worse, publish the worse number
or delete that tile — never leave a stale one up.

Current values were measured on 2 August 2026 with the hero ribbons on:
Lighthouse mobile, simulated slow connection, three runs —
93, 353 KB transferred, 2.9 s largest paint, 0 third-party requests.

The weight has moved twice today and both moves were real: 303 → 311 KB when
the sticky mobile CTA and phone field landed, then 311 → 353 KB for the first
project screenshot. Largest paint went 2.7 → 2.9 s with it. Work images are
the single heaviest thing on this page — that is the cost of having work to
show, and it is worth paying, but pay it in WebP.

Full Lighthouse, all categories: **Performance 93 · Accessibility 100 ·
Best Practices 100 · SEO 100**. Run the audit without `--only-categories`
to check all four; performance alone hides accessibility and SEO
regressions.

The hero background costs a couple of points: `off` measures 95 with 0 ms of
blocking time, `ribbons` around 92-93. Re-measure if you change it.

Each further project screenshot costs about 40 KB. Export them as **WebP** at
1200 × 900 and keep each under ~60 KB and the score should hold. The Teena'z
Spa frame was 67 KB as JPEG and 41 KB as WebP with no visible difference —
the JPEG alone dropped the score 3 points, so the format is not a detail.

No image tooling is needed for the conversion: load the JPEG in a browser,
draw it to a `<canvas>`, and call `canvas.toDataURL('image/webp', 0.82)`.

## The hero background

An interactive canvas sits behind the hero: three soft ribbons — two blues and
a gold — that trail the cursor, hand-written in canvas 2D with no dependencies and no
third-party request. Toggle it in `assets/js/config.js`:

```js
HERO_BACKGROUND: "ribbons"   // "ribbons" | "off"
```

`off` removes the canvas entirely and the hero stands on its typography.

A diagonal CSS mask fades the canvas out over the headline, so the ribbons
occupy the open space beside the type rather than competing with it. If you
ever change the hero layout, adjust that mask in `styles.css` (`.hero__canvas`)
to match — readability of the headline comes first.

It stops rendering the moment the hero scrolls out of view or the tab is
hidden, holds every frame until the page has finished loading, caps at 30 fps,
renders at 1× device pixel ratio, and draws a single still frame under
`prefers-reduced-motion`. With no cursor — on a phone — the ribbons follow a slow
drifting path instead, so it is never frozen.

Those constraints are load-bearing, not polish: without them this effect costs
15 Lighthouse points. Fill rate is the whole expense, so if you make the
ribbons bigger, wider or more numerous, measure again.

## Built for the phone first

Around 90% of the people who open this site will do it on a phone, so the
mobile behaviour is not a fallback — it's the main case. What that means in
the code:

- **Form fields are 16px under `@media (pointer: coarse)`.** Below 16px, iOS
  Safari zooms the whole page when a field takes focus and never zooms back
  out, leaving the form off-screen sideways for the rest of the visit. It is
  keyed to the pointer rather than the width on purpose — an iPad in landscape
  is 1194px wide and zooms exactly the same.
- **A sticky WhatsApp bar** (`.callbar`) rises once the hero has scrolled away
  and drops back down from the contact section onward, so it never covers the
  form's own button or the footer. It carries `inert` whenever it is down —
  an element translated off-screen is still in the tab order otherwise.
- **Every tap target clears 44px.** Watch this when editing the nav: the
  WhatsApp button collapses to an icon on small screens, and its label is
  moved off-screen with `clip-path` rather than `display: none`, because
  `display: none` would drop it from the accessible name computation and leave
  an unnamed link. The SVG beside it is `aria-hidden`, so there would be
  nothing left to announce.
- **The phone field is `type="tel"` with `inputmode="tel"`**, so the keypad
  opens instead of the alphabet. It is optional, and validation only checks
  that it has seven digits — people write numbers a dozen ways and all of them
  are correct.

Re-check after any layout change:

```bash
python3 -m http.server 8000
# then open http://localhost:8000 in a phone-sized window, or on your phone
# over the same wifi at http://<your-computer-ip>:8000
```

## The menu

Under 900px the nav collapses into a staggered panel: a gold layer then a pale
blue one slide in from the right, the paper panel lands on top of them, then the numbered items
rise out of their masks. It is CSS transforms and `transition-delay` — no
animation library.

**The panel is a sibling of `<header>`, not a child of it — keep it that way.**
It is `position: fixed` with `inset: 0`, and the nav gains a `backdrop-filter`
once you scroll past 24px. `backdrop-filter` makes an element a containing
block for fixed descendants, so nested inside the header the panel stopped
measuring against the viewport and collapsed to the height of the header bar:
full height on the hero, 66px tall everywhere else. The CSS reaches it with
`.nav.is-menu-open ~ .menu`. Same trap applies to `filter`, `transform` and
`will-change`.

The behaviour that matters is in `main.js`:

- closed, the panel carries `inert` and `aria-hidden` and sits at
  `visibility: hidden`, so it is out of the tab order and invisible to screen
  readers — otherwise keyboard users tab into a menu they cannot see
- open, focus moves to the first item and **Tab is trapped inside the panel**
- Escape closes it and returns focus to the toggle
- the page behind is scroll-locked while it is open
- growing the viewport past 900px closes it, so an open panel is never stranded
  where its toggle no longer exists

Menu links, and the dimmed area beside the panel, both close it. The WhatsApp
button and the socials inside read from `config.js` like everywhere else.

## Adding your work

The Work section holds one real card and two **empty project slots** — designed
to look intentional while they wait, not broken.

1. Export a screenshot at roughly **1200 × 900** (4:3) into `assets/img/work/`
2. Open `index.html`, find the `HOW TO ADD A REAL PROJECT` comment above the grid
3. Replace one `<article class="work-card is-empty">` block with the real-project
   markup shown in that comment

### Concept work must say so

The Teena'z Spa card carries a `<p class="flag">Concept — self-initiated</p>`
above its title. That is not decoration and it is not optional.

Teena'z Spa is a real business in Sodeco that has not commissioned this site.
Showing it unlabelled would claim a client relationship that doesn't exist —
the same line we refuse to cross with invented testimonials and made-up
project counts. The flag sits above the title at the size the eye reaches
first, because **a disclosure you have to hunt for is not a disclosure**. The
live concept carries the same statement in its own footer.

Use the flag for anything not commissioned by a paying client — concepts,
speculative redesigns, personal projects. Remove it the day the work becomes
a commission, and not before.

There's also a commented-out testimonials section further down. Uncomment it
once you have a real quote — one true sentence beats five invented ones.

---

## Structure

```
index.html                  the whole page
assets/css/fonts.css        self-hosted @font-face declarations
assets/css/styles.css       design tokens + all styling
assets/fonts/               woff2 files (SIL OFL — see LICENSE.md there)
assets/js/config.js         ← your details go here
assets/js/hero-background.js  the interactive hero ribbons
assets/js/main.js           nav, reveals, Beirut clock, form
assets/img/logo.svg         the N mark, standalone
assets/img/favicon.svg      the mark reversed out of navy, for browser tabs
assets/img/apple-touch-icon.png
assets/img/og.jpg           1200×630 link preview — needs your domain in the meta tag
.superdesign/design-system.md   design system, for Superdesign / future work
```

## Design

Blue, white and gold — a cool off-white ground, deep navy ink, brand blue doing
the structural work and gold reserved for display type and marks (it cannot
carry small text on a light ground without failing contrast). Editorial serif
display (Fraunces) over a clean sans (Inter), with IBM Plex Mono as a narrow
utility face for labels, indices, stack lines and data — never headlines, never
body copy. It's the quiet signal that the people who designed this can build it
too. Generous spacing, and motion kept subtle: a staggered headline reveal,
scroll-triggered fades, a slow marquee. Everything respects
`prefers-reduced-motion`.

Full tokens and rules: [`.superdesign/design-system.md`](.superdesign/design-system.md).

## Deploying

There is nothing to build — publish the root directory as-is.

### GitHub Pages (what this repo is set up for)

Repository → **Settings** → **Pages** → Source: **Deploy from a branch**,
branch `claude/nass-digital-studio-site-qbxuuu`, folder `/ (root)` → **Save**.

A minute or two later it is live at
**https://chrisnas3000-cmd.github.io/NASS-Digital-Website/**

`.nojekyll` sits in the root so Pages serves the files as they are instead of
running them through Jekyll. Every path in `index.html` is relative, so the
site works unchanged from a subdirectory like this one.

Netlify Drop, Vercel and Cloudflare Pages all work the same way — point them
at the repo, no build command, publish directory `/`.

### When you buy a domain

`index.html` has four absolute URLs pointing at the github.io address:
`canonical`, `og:url`, `og:image` and `twitter:image`. Change the host in all
four, and set the domain under Settings → Pages → Custom domain.

This matters more than it looks. Most of this site will be shared as a
WhatsApp forward, and link scrapers do not run JavaScript and cannot resolve
a relative path — so if those URLs are wrong, a forwarded link renders as a
blank grey card. The image itself (`assets/img/og.jpg`, 1200 × 630) is
already there and on-brand; it just needs an address that resolves. Check it
by sending yourself the link on WhatsApp.

Serve the `assets/fonts/` directory with a long cache header (`max-age=31536000,
immutable`) — the filenames are stable, and repeat visits then cost nothing.

## Accessibility & performance

Skip link, visible focus rings, labelled form fields with inline errors,
semantic landmarks, reduced-motion support, no layout shift, and no third-party
JavaScript. **Zero external requests** — the three typefaces are self-hosted, so
nothing leaks to a CDN and nothing can be blocked or throttled between your
visitor and your site.
