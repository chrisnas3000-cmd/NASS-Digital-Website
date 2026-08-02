# NASS Digital Studio — Design System

Standalone reference. Everything needed to design a new page in this style
without reading the codebase.

---

## 1. Product context

**What it is** — the marketing site for NASS Digital Studio, a small web design
studio based in Beirut, Lebanon.

**Tagline** — *Websites made for people.*

**Audience** — owners of small and mid-sized businesses in Lebanon and the wider
region: restaurants, clinics, shops, founders. Mostly non-technical. Many arrive
on a phone, often on a slow connection.

**What the site must do**, in order:
1. Show previous work convincingly
2. Explain services in plain language
3. Build trust (small studio, direct contact, fixed prices, no jargon)
4. Get the visitor to start a conversation — WhatsApp first, contact form second

**Voice** — warm, direct, human. Short sentences. Concrete over clever. Names
real constraints ("works on every phone in Lebanon — including the one with the
bad signal"). Never corporate, never hype, never invented statistics.

**Page structure** — single page: nav → hero → marquee → work → services →
process → studio/trust → contact → footer.

The hero opens directly on the headline. It carried an availability eyebrow
("Beirut, Lebanon — taking on new projects") with a pulsing dot; that was
removed deliberately. It was a claim that would go stale the moment the studio
was booked, and after the recolour its green was the only one left on a navy,
blue and gold page.

---

## 2. Visual direction — "Blue, white and gold"

A cool off-white ground, deep navy ink, a brand blue doing all the structural
work, and gold reserved for display. Editorial serif display against a clean
sans body. Print-magazine restraint: huge type, wide margins, thin rules, a
fine grain over everything.

**Gold is the constraint that shapes the whole system.** It is a mid-luminance
colour: on a light ground even a dark antique gold reaches only 4.4:1, under
AA. So gold never carries text below display size and never sits behind small
white text. Blue takes every job that involves reading — buttons, links,
numbers, form focus. Gold gets the hero's italic word, the diagonal in the
logo mark, the marquee dots, the promise rules, one menu layer, one work slot,
and the footer's link hover, where it reaches 9.6:1 against navy. That division is
what keeps the page from looking like a bank.

### Colour

| Token | Value | Use |
| --- | --- | --- |
| `--sand` | `#F2F6FB` | page ground — a cool off-white, never pure white |
| `--sand-deep` | `#E3EBF5` | image placeholders |
| `--paper` | `#FFFFFF` | alternating sections, inputs |
| `--ink` | `#122238` | deep navy: body text, footer ground (14.8:1) |
| `--ink-soft` | `#4C5C71` | secondary text (6.3:1) |
| `--ink-faint` | `#93A2B5` | **decorative only** — 2.4:1, fails AA for any real text |
| `--blue` | `#1B4F8F` | brand blue, display and large use (7.6:1) |
| `--blue-ink` | `#17457E` | anything with small text on or in it: buttons, links, numbers (8.8:1 / 9.6:1 under white) |
| `--blue-d` | `#123A6E` | hover / pressed |
| `--gold` | `#C9A227` | **display only** — 2.2:1 on white. Marks, dots, and the navy footer |
| `--gold-ink` | `#A67F12` | the one gold clearing 3:1 for display type (3.4:1) — the hero italic |
| `--olive` | `#2E7D5B` | form success message |
| `--line` | `rgba(18,34,56,0.14)` | rules and borders |
| `--line-soft` | `rgba(18,34,56,0.08)` | section dividers |

Split every accent by job, not by taste. Three tokens have now failed this
test in turn, always the same way — a colour picked for looks, then used for
text it could not carry:

- `--blue` clears 7.6:1 so it is safe anywhere, but `--blue-ink` is the one to
  reach for by default on buttons and links.
- `--gold` is 2.2:1 on the ground. It fails even the 3:1 large-text floor, so
  it is decoration only. `--gold-ink` at 3.4:1 is display-size or larger.
- `--ink-faint` is a 2.4:1 wash for dashed placeholder frames. Readable text
  uses `--ink-soft` or darker.

On the navy footer, light meta text needs `rgba(242,246,251,0.66)`; anything
near 0.5 lands just under AA.

### Type

- **Display** — Fraunces (variable, `SOFT 40–100`, `WONK 1`), weight 400–500,
  line-height 0.92–1.02, letter-spacing −0.02 to −0.035em
- **Body** — Inter, 400/500/600, line-height 1.65
- **Utility** — IBM Plex Mono 400, for eyebrows, sequence markers (01/02/03),
  meta labels, stack lines and all measured data
- Italic Fraunces in `--gold-ink` marks the one emphasised word per headline

All three are self-hosted woff2 (SIL OFL). No font CDN — the page makes zero
external requests, which is both a performance win and part of the pitch.

**The mono is a scalpel, not a theme.** It exists so a technical visitor reads
competence without the warmth being diluted for everyone else. It never touches
headlines, body copy, buttons or navigation. If mono starts appearing in running
text, the balance has tipped and the studio reads like every other agency.

| Role | Size |
| --- | --- |
| Display | `clamp(3.1rem, 12vw, 9.5rem)` |
| H2 | `clamp(2.1rem, 5.6vw, 4.4rem)` |
| H3 | `clamp(1.35rem, 2.2vw, 1.85rem)` |
| Lead | `clamp(1.08rem, 1.5vw, 1.4rem)` |
| Body | `clamp(1rem, 1.05vw, 1.08rem)` |
| Eyebrow / meta | `0.78rem` mono, uppercase, `0.1em` tracking |

Measure caps: body 52ch, leads 42–46ch, section notes 52ch.

### Space & layout

- Container `1320px`, gutter `clamp(1.25rem, 4vw, 3.5rem)`
- Section rhythm `clamp(5.5rem, 12vw, 11rem)` — err generous
- Radii: `6px` small, `14px` inputs, `22px` cards
- Sections alternate `--sand` and `--paper`, separated by a 1px `--line-soft`
- Numbered eyebrows (`01 — Selected work`) run through the page

### Texture

- Fine SVG `feTurbulence` grain, fixed, `opacity 0.4`, `mix-blend-mode: multiply`
- One soft blue radial glow, top-right of the hero, slowly drifting. It was
  briefly a blue-to-gold fade and read as a grey-yellow haze — gold works as a
  small bright mark, not as a wash over a cool ground.
- No drop shadows anywhere — depth comes from tone and rules

### Motion

Easing `cubic-bezier(0.22, 1, 0.36, 1)` throughout.

- Hero headline rises line by line out of an overflow mask (120ms stagger)
- Scroll reveals: 26px rise + fade, 850ms, 90ms stagger between siblings, once only
- Buttons: 2px lift, plus an ink fill wiping up from the bottom edge
- Slow horizontal marquee of service names, 38s linear
- Everything collapses under `prefers-reduced-motion: reduce`

### Components

- **Buttons** — pill, 1px border; solid = `--blue-ink` under white; ghost = hairline border
- **Tags** — pill outlines, `--fs-xs`, `--ink-soft`
- **Work cards** — 4:3 media (max 480px tall), radius 22px, meta below; empty
  slots use soft gradient fields — three blues and one gold — with a dashed
  border, never grey boxes
- **Service rows** — three columns (`5rem` number / body / `15rem` tags), divided
  by 1px rules, faint blue wash on hover
- **Form** — tinted panel on white, white inputs, blue focus ring at 16% alpha,
  inline errors under each field
- **Stack line** — mono, `--fs-xs`, `--ink-faint`, sits between a project's
  description and its tags: what it was actually built with, joined by " · "
- **Provenance flag** (`.flag`) — a small mono pill in `--blue-ink` above a
  work card's title, saying how the project came to exist when the answer is
  not "a client hired us". Concept and speculative work carries it; commissioned
  work does not. It sits above the title rather than in the footnotes because a
  disclosure that has to be hunted for is not a disclosure.
- **Hero ribbons** — three soft tapered ribbons, two blues and one gold,
  trailing the cursor on a rope constraint, drawn in canvas 2D with
  no library. Masked diagonally so they fade out over the headline and live in
  the open space to its right. They read as
  atmosphere, never as an object competing with the type. Alpha runs
  0.055–0.105, a touch stronger than the warm palette needed: blue has less
  separation from a cool ground than terracotta had from sand.
- **Staggered menu** (under 900px) — two layers (gold, then pale blue)
  slide in from the right at 0ms and 70ms, the paper panel lands at 140ms, then
  numbered rows rise out of their masks from 240ms at 60ms intervals. Closing
  reverses the order so the panel leaves before its backing layers. The toggle
  cycles Menu/Close in a 1em window and rotates a + into an x.
- **Logo mark** — the letter N built from two navy stems capped round like
  figures, joined by a gold diagonal. NASS means people: the stems are the
  people, the gold is what connects them. Drawn on a 32-unit grid so edges land
  on whole pixels at 16 and 32px, and verified legible at 16px before shipping.
  Inline SVG in the nav so it inherits `currentColor` and costs no request;
  reversed out of a navy rounded square for the favicon, because a thin mark on
  a transparent ground vanishes against dark browser chrome. It replaced the
  gold dot in the wordmark — one gold element in the lockup, not two.
- **Sticky call-to-action bar** (`.callbar`, under 900px) — a translucent
  blurred strip at the foot of the screen holding one full-width WhatsApp
  button. It rises after the hero and drops from the contact section onward,
  so it never covers the form's own button or the footer. Clears the iPhone
  home indicator with `env(safe-area-inset-bottom)`. Desktop does not get it:
  the nav button is already in view there.
- **Performance strip** — the one place the page speaks in numbers. Mono
  throughout, 2×2 stat grid, hairline rule above each tile, value above label.
  Reads as instrumentation, not marketing.

---

## 2b. Planned — featured work showcase (NOT BUILT)

Decided, deliberately deferred. Adapted from a GSAP/React "CardSwap" reference:
a stack of project cards in 3D perspective that cycles, one promoted to the
front at a time.

**Deferred because there is no real work to put in it.** Cycling through four
placeholder slots reads as broken, where the static grid reads as a designed
empty state. Build it when two or three real projects exist — not before.

When it is built:

- **Placement**: above the existing work grid, not replacing it. The grid stays
  so every project is scannable at once; the stack is the featured moment. Goal
  #1 is showing work convincingly, and a carousel alone hides three projects out
  of four.
- **Cards**: reuse `.work-card` tone — 4:3 media, radius 22px, warm gradient
  fields, mono stack line. No new visual language.
- **Motion**: cards offset on x/y with negative z and a slight skew for depth.
  CSS 3D transforms and a small JS driver; no GSAP. Elastic overshoot is not
  expressible as a cubic-bezier — use the CSS `linear()` easing function.
- **Controls are mandatory, not optional**: visible previous/next, a pause
  control, click-to-promote, and arrow-key support. WCAG 2.2.2 requires a pause
  mechanism for anything auto-advancing past five seconds, and `pauseOnHover`
  does not exist for keyboard or touch users.
- **Cards behind the front one** are `inert` and out of the tab order, the same
  rule as the menu panel.
- Under `prefers-reduced-motion`, no auto-advance at all: it becomes a static
  stack the visitor steps through.
- One state variable drives order. The reference ran a fixed `setInterval`
  against a ~4s timeline and only updated its order at the very end, so its own
  demo delay of 4000ms let swaps overlap and fight.

---

## 3. Rules

- Never invent client names, testimonials, project counts or statistics.
  Empty states are designed to look intentional — leave them empty until real
  content exists.
- **Say how each project came to exist.** Concept and speculative work is
  legitimate portfolio material — it is how a new studio gets taken seriously
  — but only when it is labelled where the eye lands first, not in the small
  print. Showing unlabelled spec work for a real, named business claims a
  client relationship that never happened, which is the invented-testimonial
  problem wearing a better suit.
- **Every number on the page must be reproducible.** The performance strip
  carries a measurement date; re-measure after any change to what loads. A
  number that can't be verified gets deleted, not rounded up. This is the whole
  reason the strip is persuasive. Take the median of three runs — Lighthouse
  swings several points on an unchanged page, and publishing the best run is
  just a slower way of making the number up.
- Technical credibility is shown, not styled. Add evidence (measurements, stack
  lines, specifics) rather than tech-looking decoration — no dark mode, terminal
  motifs, grid overlays or acid accents. The audience is non-technical business
  owners; the warmth is the differentiator.
- WhatsApp is the primary conversion path; the form is the fallback. Both must
  be reachable from any screenful of the page.
- **The phone is the main case, not the fallback** — around 90% of visits.
  Readable at 390px, no horizontal scroll, tap targets ≥ 44px, and a primary
  action reachable from anywhere in the page rather than only at the bottom
  of it. Measure it on a phone viewport; a desktop audit cannot see most of
  this. Two failures got through a 100/100 Lighthouse accessibility score
  purely because the audit ran at desktop width:
  - form fields under 16px, which make iOS Safari zoom the page on focus and
    never zoom back — key the fix to `pointer: coarse`, not to a width, or
    iPad landscape slips through at 1194px
  - a label hidden with `display: none` on a button whose only other content
    is an `aria-hidden` icon, which leaves an unnamed link. Hide labels
    off-screen with `clip-path`, never with `display: none`.
- Anything that opens over the page — menus, dialogs — must be `inert` and
  hidden from screen readers when closed, trap Tab while open, close on Escape,
  return focus to whatever opened it, and lock the page behind it. A panel that
  is merely translated off-screen is still in the tab order.
- **A full-screen overlay lives at the top level of `<body>`, never inside the
  header.** `backdrop-filter`, `filter`, `transform` and `will-change` all make
  an element a containing block for `position: fixed` descendants — so a fixed
  overlay nested in the sticky nav stops resolving against the viewport the
  moment the nav gains its scrolled blur. The menu shipped this way: full
  height on the hero, 66px tall — the height of the header bar — everywhere
  else. Toggling a class on the nav is fine; being a *child* of it is not.
- No third-party JavaScript. No framework. If a feature needs a build step, it
  probably doesn't belong on this site.
- Decoration yields to the page. Anything animated must hold its frames until
  load finishes, stop when off-screen or the tab is hidden, cap its frame rate,
  and collapse under `prefers-reduced-motion`. Measure the Lighthouse cost
  before and after — the first cut of the hero canvas cost 15 points, and the
  fix was fewer pixels, not fewer ideas.
