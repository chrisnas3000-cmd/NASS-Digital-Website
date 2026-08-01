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

---

## 2. Visual direction — "Warm Mediterranean"

Sand paper and ink brown with a terracotta accent, a quiet olive for status.
Editorial serif display against a clean sans body. Print-magazine restraint:
huge type, wide margins, thin rules, a fine paper grain over everything.
Personal and tactile rather than cold-minimal.

### Colour

| Token | Value | Use |
| --- | --- | --- |
| `--sand` | `#F4EDE4` | page background |
| `--sand-deep` | `#EDE3D6` | image placeholders |
| `--paper` | `#FBF7F1` | alternating sections, inputs |
| `--ink` | `#2A2320` | body text, footer background |
| `--ink-soft` | `#6E625A` | secondary text |
| `--ink-faint` | `#A2958B` | **decorative only** — 2.5:1 on sand, fails AA for any real text |
| `--terracotta` | `#C2603F` | display only — large type, dots, marks |
| `--terracotta-ink` | `#A94E30` | anything with small text on or in it: buttons, links, numbers |
| `--terracotta-d` | `#8F3E22` | hover / pressed |
| `--olive` | `#6B7A5A` | availability dot, success state |
| `--line` | `rgba(42,35,32,0.14)` | rules and borders |
| `--line-soft` | `rgba(42,35,32,0.08)` | section dividers |

Terracotta is an accent, not a surface — one or two uses per viewport.
Split by job, not by taste: `--terracotta` is 3.6:1 on sand, which clears the
3:1 large-text floor and nothing else. Anything at body size — buttons, links,
numbers — uses `--terracotta-ink` at 4.7:1 on sand and 5.2:1 under white.

The same trap caught `--ink-faint`: it is a 2.5:1 wash meant for dashed
placeholder frames, and it failed the moment it was used for readable text
(the performance note and its unit labels). Text a visitor is expected to
read uses `--ink-soft` (5.1:1) or darker — never `--ink-faint`. On the ink
footer, meta text needs `rgba(244,237,228,0.62)`; 0.5 measures 4.42:1.

### Type

- **Display** — Fraunces (variable, `SOFT 40–100`, `WONK 1`), weight 400–500,
  line-height 0.92–1.02, letter-spacing −0.02 to −0.035em
- **Body** — Inter, 400/500/600, line-height 1.65
- **Utility** — IBM Plex Mono 400, for eyebrows, sequence markers (01/02/03),
  meta labels, stack lines and all measured data
- Italic Fraunces in terracotta marks the one emphasised word per headline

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
- One soft terracotta radial glow, top-right of the hero, slowly drifting
- No drop shadows anywhere — depth comes from tone and rules

### Motion

Easing `cubic-bezier(0.22, 1, 0.36, 1)` throughout.

- Hero headline rises line by line out of an overflow mask (120ms stagger)
- Scroll reveals: 26px rise + fade, 850ms, 90ms stagger between siblings, once only
- Buttons: 2px lift, plus an ink fill wiping up from the bottom edge
- Slow horizontal marquee of service names, 38s linear
- Everything collapses under `prefers-reduced-motion: reduce`

### Components

- **Buttons** — pill, 1px border; solid = terracotta on `#FFF6EF`; ghost = hairline border
- **Tags** — pill outlines, `--fs-xs`, `--ink-soft`
- **Work cards** — 4:3 media (max 480px tall), radius 22px, meta below; empty
  slots use warm gradient fields with a dashed border, never grey boxes
- **Service rows** — three columns (`5rem` number / body / `15rem` tags), divided
  by 1px rules, faint terracotta wash on hover
- **Form** — sand panel on paper, paper inputs, terracotta focus ring at 13% alpha,
  inline errors under each field
- **Stack line** — mono, `--fs-xs`, `--ink-faint`, sits between a project's
  description and its tags: what it was actually built with, joined by " · "
- **Hero ribbons** — three soft tapered ribbons in terracotta, deep terracotta
  and clay, trailing the cursor on a rope constraint, drawn in canvas 2D with
  no library. Masked diagonally so they fade out over the headline and live in
  the open space to its right. Alpha stays at 0.045–0.085 so they read as
  atmosphere, never as an object competing with the type.
- **Staggered menu** (under 900px) — two warm layers (terracotta, sand-deep)
  slide in from the right at 0ms and 70ms, the paper panel lands at 140ms, then
  numbered rows rise out of their masks from 240ms at 60ms intervals. Closing
  reverses the order so the panel leaves before its backing layers. The toggle
  cycles Menu/Close in a 1em window and rotates a + into an x.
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
- Mobile-first reality check: readable at 390px, no horizontal scroll, tap
  targets ≥ 44px.
- Anything that opens over the page — menus, dialogs — must be `inert` and
  hidden from screen readers when closed, trap Tab while open, close on Escape,
  return focus to whatever opened it, and lock the page behind it. A panel that
  is merely translated off-screen is still in the tab order.
- No third-party JavaScript. No framework. If a feature needs a build step, it
  probably doesn't belong on this site.
- Decoration yields to the page. Anything animated must hold its frames until
  load finishes, stop when off-screen or the tab is hidden, cap its frame rate,
  and collapse under `prefers-reduced-motion`. Measure the Lighthouse cost
  before and after — the first cut of the hero canvas cost 15 points, and the
  fix was fewer pixels, not fewer ideas.
