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
| `--ink-faint` | `#A2958B` | placeholders, meta labels |
| `--terracotta` | `#C2603F` | primary accent, CTAs, italic emphasis |
| `--terracotta-d` | `#A94E30` | accent hover |
| `--olive` | `#6B7A5A` | availability dot, success state |
| `--line` | `rgba(42,35,32,0.14)` | rules and borders |
| `--line-soft` | `rgba(42,35,32,0.08)` | section dividers |

Terracotta is an accent, not a surface — one or two uses per viewport.
Never place terracotta text on sand at small sizes; keep it to 18px+.

### Type

- **Display** — Fraunces (variable, `SOFT 40–100`, `WONK 1`), weight 400–500,
  line-height 0.92–1.02, letter-spacing −0.02 to −0.035em
- **Body** — Inter, 400/500/600, line-height 1.65
- Italic Fraunces in terracotta marks the one emphasised word per headline

| Role | Size |
| --- | --- |
| Display | `clamp(3.1rem, 12vw, 9.5rem)` |
| H2 | `clamp(2.1rem, 5.6vw, 4.4rem)` |
| H3 | `clamp(1.35rem, 2.2vw, 1.85rem)` |
| Lead | `clamp(1.08rem, 1.5vw, 1.4rem)` |
| Body | `clamp(1rem, 1.05vw, 1.08rem)` |
| Eyebrow / meta | `0.78rem`, uppercase, `0.16em` tracking |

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

---

## 3. Rules

- Never invent client names, testimonials, project counts or statistics.
  Empty states are designed to look intentional — leave them empty until real
  content exists.
- WhatsApp is the primary conversion path; the form is the fallback. Both must
  be reachable from any screenful of the page.
- Mobile-first reality check: readable at 390px, no horizontal scroll, tap
  targets ≥ 44px.
- No third-party JavaScript. No framework. If a feature needs a build step, it
  probably doesn't belong on this site.
