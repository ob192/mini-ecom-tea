# Design

## Overview

Jintea — a Ukrainian shop for leaf tea bought direct from village producers in
Yunnan and Taiwan. Mobile first and not as a figure of speech: over the 90 days
to 2026-09-07 the site took **zero orders from 93 mobile sessions** while Google
Ads sent 72 mobile clicks, so the phone layout is the thing that has to be
right. Desktop and tablet are first-class too, each designed rather than
reflowed.

Character: warm cream paper, near-black ink, photography doing the colour work,
and **one accent reserved for the main action**. Depth comes from the surfaces
(`background` → `subtle` → `card`) and hairlines, not from shadows. Type is one
family at moderate sizes, sentence case. A dark band is a block, never the whole
page.

Values live in [`app/globals.css`](app/globals.css) — one file, three layers.
This file holds the decisions. The live reference is `/playground` (dev only).

The brand hue is **amber** — the colour of a brewed liquor — chosen by the owner
on 2026-11-10 from three rendered candidates. The tea green the shop used before
and a terracotta were the two it was chosen over; both palettes are deleted, not
left lying in the file. Green has not disappeared from the site, it has moved to
where it belongs: the photography.

## Colors

The palette has one neutral family plus one family per brand candidate (`leaf`,
`honey`, `clay`) and four status hues. Components never name a palette shade;
they use the roles below. An opacity modifier on a token is still that token
(`bg-foreground/5`) and is allowed wherever the result passes contrast.

| Token | Role | Use |
|---|---|---|
| `background` / `foreground` | the page and its text | warm cream, warm near-black (16.9:1) |
| `subtle` | a quiet band | sections that alternate with `background` |
| `card` | a surface | product cards, summaries, panels; no border, no shadow |
| `muted-foreground` | secondary text | captions, meta, hints, footer links (6.8:1 on the page, 6.0:1 on a card) |
| `primary` | the main action | one filled button per view, the selected weight chip, the active state, the leaf in the wordmark — and nothing else. Amber takes **ink**, not white: at 6.1:1 the dark label is the readable pair, and it keeps the button from reading as a warning sign. One shade serves both modes. **Never text and never a line on a light surface** — see below |
| `primary-strong` | pressed | `hover:` and `active:` on `bg-primary` |
| `primary-subtle` / `-foreground` | a tinted area | a highlighted row or badge; never a saturated fill at that size. A step deeper than a status tint would be, so a gold area reads as the brand |
| `secondary` | the second button | beside the main action |
| `accent` | hover surface | shadcn's highlight role, **not** a brand colour. A ghost control instead darkens whatever is under it (`foreground/5`, pressed `/10`), so it works on every surface |
| `inverse` / `-foreground` | a dark chip or bar on a light page | small things only; a whole dark band is a `.dark` block instead |
| `border` | a hairline | dividers and decorative edges |
| `border-strong` | a stronger line | hover on a field or an outline control |
| `input` | a field's boundary | 3.9:1 against the page and 3.4:1 on a card, because a field has to be seen (WCAG 1.4.11) |
| `ring` | focus | blue, deliberately not the brand hue, so focus survives a change of brand: 5.0:1 light, 7.4:1 dark |
| `error` `success` `info` (+ `-foreground`, `-subtle`, `-subtle-foreground`) | status | field errors, alerts, stock badges. `destructive` aliases `error` |
| `warning` (+ the same family) | caution | see below — it has no tint of its own |

Every pair above is measured, and the ratio is written beside the token in
`app/globals.css`. `/playground` recomputes them from the resolved colours in the
browser, so a value that drifts shows there rather than in a review.

### Amber is a fill, not a hue for text

`primary` as text measures **2.4–2.8:1** on the three light surfaces. It is a
mid-tone, and no amount of wanting makes it readable. So on a light surface the
brand is only ever a **fill** (a button, a selected chip, a badge) with ink on
it. Where the brand has to appear *as text or as a mark* — a link's hover, a
figure picked out in a sentence, a meaningful icon — the token is
`primary-subtle-foreground` (8.6:1 on the page, 7.5:1 on a card), which is the
same role `error-subtle-foreground` already plays for a field error.

A hovered link is the case that bites: colouring it `primary` makes it *less*
readable than at rest. Links hover to `primary-subtle-foreground`.

Two exceptions exist in the code, both commented where they live:

- the leaf in the logo is `text-primary` at 2.8:1 — part of a logo, which WCAG
  1.4.11 exempts, with the wordmark beside it at 16.9:1;
- inside a `.dark` block amber is 6.1–6.6:1, so it is ordinary text there (the
  hero's checkmarks).

A **selected control** is outlined in `foreground`, not in `primary`: the amber
fill alone is 2.8:1 against the page, under the 3:1 a control's own boundary
needs (C10), while ink is 16.9:1 and reads as "pressed".

### Warning has no tinted surface

The brand owns amber, so a caution cannot have a pale amber banner: measured,
`warning-subtle` as a pale amber against `primary-subtle` is 1.1:1, and the old
`warn-500` against the brand's `honey-500` is 1.3:1 — the same colour to any
eye. So `warning-subtle` **is the card surface**, and the caution is carried by
the deep end of the amber ramp in its icon and its text (6.1:1 on the card),
plus the word itself. C11 asks for that anyway: colour is never the only signal.
The saturated step survives for a small indicator and is dark enough (2.5:1
against the brand) not to be mistaken for an action.

If a warning ever needs to shout, it borrows `error`. Do not invent a fourth
warm hue — the page already carries amber, red and green.

### The dark block (`.dark`)

The page is light. Dark is a **block**: `class="dark"` on a section switches every
semantic token inside it to its dark value, so primitives turn dark on their own
and no `dark:` colour class is ever needed. Two blocks use it today — the footer
(`components/Footer.tsx`) and the discover banner — and any band of imagery with
text over it is one, with the scrim as `bg-background/70`.

This is also why text over a photograph is never `text-primary-foreground`: that
token is white in one brand direction and ink in another, which would put
near-black text on a dark photograph.

In the dark block the page is `neutral-950` (#12110e, warm near-black), a card a
step up at `neutral-900`, hairlines `neutral-800`. The brand needs no dark twin
at all: amber is 6.6:1 against the near-black page and still takes ink — one
shade, both modes, which is one of the reasons it was chosen. `input` keeps its
light value too: one shade clears 3:1 against both pages.

## Typography

One family: **Geist**, self-hosted through `next/font/local` from Vercel's
variable file (`app/fonts/Geist-Variable.woff2`, 69 KB, weights 100–900).

Not `next/font/google`, because of ₴. Google splits Geist into subsets with a
`unicode-range` each: `cyrillic` covers U+0400–045F, U+0490–0491 and № (U+2116);
`latin` stops at €; and ₴ (U+20B4) is assigned to `cyrillic-ext`, which
next/font's own metadata does not even list for Geist. No combination of the
subsets it offers claims U+20B4, so every price would render its currency sign in
the fallback font. The single variable file carries all 728 glyphs — checked with
fontTools for і ї є ґ І Ї Є Ґ ʼ № ₴ « » ’ – —, all present, nothing falling
through.

Sizes are Tailwind's own steps (`text-xs` … `text-9xl`). Line height and tracking
are fitted to Geist and to Ukrainian: measured content area 1.300 em, x/cap 0.75
(a large x-height, so reading text takes the top of its band at 1.55); Й reaches
0.913 em and g falls to −0.162, so two lines touch at line-height **1.073** and
1.1 is the floor for every heading step. Cyrillic takes about half the negative
tracking Latin would, because rows of parallel stems (ш, щ, н, м) crowd sooner.

| Step | Role |
|---|---|
| `text-4xl` → `sm:text-5xl` | the home hero's headline |
| `text-3xl` | page title (`h1`); a section heading from `sm` |
| `text-2xl` | section heading on phones; block title |
| `text-xl` | card title, dialog title |
| `text-lg` | the name of an item in a list; an accordion summary |
| `text-base` | body copy and leads; everything a visitor reads |
| `text-sm` | meta: captions, hints, descriptions, footer links, button labels |
| `text-xs` | labels: badges, eyebrows (`uppercase tracking-wide`), legal lines |

- **Sentence case.** The only uppercase in the system is the `Eyebrow` and the
  wordmark. The old system set every heading, every button label and every nav
  item in uppercase Oswald; Cyrillic all-caps is slower to read, and «ДОДАТИ В
  КОШИК» at 13px was the main action of the whole shop.
- Weights: 400 body, 500 labels and nav, 600 headings and buttons. `6xl`–`9xl`
  are unused — headings keep a moderate size.
- One `h1` per page. The visual step is independent of the tag.
- Headings `text-balance`, paragraphs `text-pretty`, prices and counts
  `tabular-nums`.
- The wordmark is the one place tracking is set by hand (`tracking-widest` caps):
  that is what makes six letters read as a mark rather than a word.

## Layout

Observed practice — the rhythm new screens follow.

- Breakpoints are Tailwind's: `sm` 640, `md` 768 (tablet portrait), `lg` 1024
  (tablet landscape and small laptops), `xl` 1280. Check 320, 375, 768, **1023**
  (the widest a stacked layout ever gets), 1024, 1440, 1920.
- Container: `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8` — 16px gutters on
  phones, 24 on tablets, 32 from `lg`. The header, every band and the footer
  share it. A full-bleed band puts the same container inside itself.
- Sections alternate `background` / `subtle`, with `py-16 md:py-20` between them.
- Cell padding `p-4`–`p-5 sm:p-8` (a product card `p-3`), inner gaps `gap-1.5`–`gap-3`.
- Two columns only from `lg`; below that one column, with the media following the
  actions closely rather than a long run of text, a gap, then a picture.
- Sizes come from the content and the column, never from the viewport: no `vh`
  heights, no unbounded `vw`. A band looks the same at 1920 as at 1440, with more
  margin around it.
- **The shell declares `[&>*]:w-full`** (`app/layout.tsx`), and it is
  load-bearing. An auto cross-axis margin on a flex item turns off
  `align-items: stretch`, so a direct child written as `mx-auto max-w-6xl …` —
  which is the container recipe — sizes itself to its *content*. Without the
  rule the home page's Журнал section came out 1136px wide inside a 375px
  viewport and took the whole page sideways.
- **A touch target is guarded by `pointer-coarse:`, not by a breakpoint.** A
  tablet in landscape is wide *and* touched: the footer's links were given
  `sm:min-h-0` and measured 20px at 1023. The small `Button` sizes, the compact
  weight chip and the footer links all grow to 44px on a coarse pointer at every
  width, and keep their tight rhythm for a mouse.
- The page is full width. The old design capped the canvas at the 1440px Pencil
  frame with a deeper band either side; the hero and footer are full-bleed now
  and the cap is gone.
- The footer is pinned to the bottom of a short page by the shell in
  `app/layout.tsx` (`flex min-h-dvh flex-col`, `[&>footer]:mt-auto`).

### Bottom-anchored layers share `--cookie-notice-h`

`components/CookieConsent.tsx` publishes the notice's height into
`--cookie-notice-h` while it is on screen; `.sticky-bar` adds it to its `bottom`,
and `body` reserves it as `padding-bottom`. Without that handshake the notice —
correctly the higher layer — covered 89% of «Додати в кошик» on a 375×812 phone,
so the tap landed on «Добре» and nothing went into the cart. Every ad click is a
first-time visitor, so every ad click hit it. **Anything else pinned to the
bottom of the viewport joins the handshake, not just picks a z-index.**
`tests/bottom-layers.test.ts` fails if either half goes missing.

What the handshake does **not** cover is ordinary page content that happens to be
under the notice at some scroll position. Measured on `/catalog` at 375×812, the
notice sits over two «У кошик» buttons in the grid; they scroll out from under it
and the notice is dismissed by one 44px tap, so it is left as it is. The incident
the handshake exists for was different in kind: the buy bar is *sticky*, so it was
covered at every scroll position and there was no way to reach it at all.

### A card fills its cell

Every card in a row ends on one line because the card itself is `h-full`. The
card is a flex column whose middle section is `flex-1` with the price on
`mt-auto`; that only distributes slack if the card fills the cell its container
stretched. In the home rail it did not — the flex scroller stretched the
*wrapper* to 442px and the `<article>` inside kept its own 410–442px content
height, so prices sat on three different lines and a card with four weight chips
simply grew. Anything else built as a grid or rail item inherits the same rule.

### The sticky budget

At most one bar is pinned to the top. The header is split: the 56px bar with the
menu, the wordmark and the cart is `sticky`, and the «Назад» row below it scrolls
away with the page — it is a link to a parent, not something anyone needs twice.
Pinning both cost 15% of a 375×812 screen before any content; the bar alone costs
7%. `/catalog` adds its category row (`sticky top-14`, 8%), which is the one place
a second pinned strip earns its height, and that row is a single horizontally
scrolling line — eleven chips wrapped four rows deep.

`scroll-padding-top` in `app/globals.css` is the height of what is actually
pinned (4.5rem), and `tests/anchor-scroll.test.ts` pins it. Keep the sum of
pinned heights under a quarter of the screen.

### Every control states its own press

Tailwind's preflight sets `-webkit-tap-highlight-color: transparent`, which
removes the grey flash a phone browser draws on a tap. Nothing replaces it by
default, so a control with only a `hover:` state gives a touch visitor no
acknowledgement at all — on a phone `hover:` either never fires or sticks after
the finger leaves. Every control therefore carries an `active:` state beside its
hover, defined in the primitive. Interactive elements also take
`touch-action: manipulation` (set once in the base layer), so a quick second tap
is a second tap and not double-tap-to-zoom.

## Elevation & Depth

Flat. Depth is the surface step (`background` → `subtle` → `card`) and a
hairline; a surface is set apart by its colour **or** by a border, never both.
Shadows belong to overlays: `shadow-xl` on a dialog and a toast, and
`shadow-up` — the one shadow Tailwind has no step for — under the mobile buy bar,
which genuinely floats over the page. The scrim under a modal is `bg-inverse/50`;
over a photograph in a dark block it is `bg-background/70`.

## Motion

- Movement is a response to an action: hover, focus, press, a disclosure opening.
  150–200 ms, and `motion-reduce:` turns it off.
- A control over a photograph gets a surface. The discover banner's button was
  `outline` — transparent, so its label sat on whatever the crop put behind it:
  measured on the real pixels the heading held at 9.6:1 and the eyebrow at
  6.2:1, but the button's worst pixel was 3.3:1, and that number moves with
  every width. It is `secondary` now, a solid fill, 11:1 whatever is behind it.
- The home hero's video is a **layer over the still, not a replacement**.
  `components/HeroVideo.tsx` ships `preload="none"` with no `<source>` in the
  markup, so the server HTML carries no video URL; a client effect attaches
  sources only after checking `prefers-reduced-motion`, `connection.saveData`
  and `effectiveType`, then fades the clip in over the poster. Anyone excluded —
  or with JS off, or refused autoplay — downloads zero video bytes and still
  sees a finished hero, and the LCP element stays the next/image poster.
- Anchor jumps are smooth, and instant for a reader who asked for less motion.
  `scroll-padding-top: 6.5rem` on `html` keeps both an anchor target and a
  focused element clear of the sticky header (WCAG 2.4.11).

## Shapes

Square. «Лінійка», chosen by the owner on 2026-12-05 from three directions on
`/playground/strict-grid` (a 2px "tiles" version and a dark editorial grid were
the other two).

Two roles, both 0 today, kept apart so controls and surfaces can move
independently later without touching a component:

| Utility | Variable | Use |
|---|---|---|
| `rounded-control` | `--control-radius` | buttons, fields, chips, the stepper, badges, icon buttons |
| `rounded-surface` | `--surface-radius` | cards, images, dialogs, the sticky bar |

- `@theme` sets `--radius-*: initial`, so Tailwind's own scale is gone: a
  radius step from the default scale (`md`, `xl`…) written out of habit compiles
  to **nothing** and
  the design-system audit reports it. That is deliberate — it is how a stray
  rounded corner gets caught.
- `rounded-full` is a static utility and still exists. It is used for exactly
  one thing: a radio's disc (and its indicator), which is round by convention
  and tells a radio from a checkbox. Badges, the cart count, icon buttons and
  the gallery's overlay controls are square.
- Inline `borderRadius` in components (`ProductImage`, `ProductGallery`) is 0.

## The grid («Лінійка»)

The site is laid out as cells of one hairline grid, like a printed price list.
`components/ui/cell-grid.tsx` is the primitive:

- `CellGrid` draws the top and left hairline; every cell (`Cell`, or
  `cellClass` on any element) draws its own right and bottom. Lines are exactly
  1px wherever cells meet, and a short last row simply ends. (`gap-px` over
  `bg-border` was tried in the exploration: it fills the missing cells of a
  short row with line colour.)
- A cell sits on the page colour. It is **not** a card surface: the lines are
  the separation, so a cell never also takes `bg-card` (colour **or** border,
  never both).
- A cell that is a link (`cellActionClass`) is the whole target, darkens on
  hover and press like a ghost control, and draws its focus ring inset so the
  ring is not cut off by the neighbouring cell.
- Where it is used: the home hero (film + «Який чай вам підійде?»), the
  category cells, every product grid (home, catalogue, category pages, «Вам
  також сподобається»), «Набори під різні цілі», and the product page's
  photograph + buying column.
- A product card is a cell: the photograph runs to the cell's edges at 1:1,
  the text starts under a hairline, the button sits in the cell's padding.

### Sets by purpose

`lib/sets.ts` groups sets by occasion: seven purposes, each a real set
product. The home page shows them as «Набори під різні цілі»; on `/catalog/set`
they order the grid, and every set card's eyebrow names its purpose («Знайти
свій улун») instead of the category, so the page is not the same seven sets
twice. A purpose may instead be a group of separate products shown with the
plain sum, labelled «Разом окремо» — never a bundle price or a discount for
something that is not a product. None is a group today.

Six of the sets were composed on 2026-12-05 from products already in the
catalogue. Since 2026-12-10 a set always costs less than its contents bought
separately (owner's rule): 10% off the sum, rounded down to a multiple of 5;
`tests/sets.test.ts` pins each price to that rule. The exception is the five tea
sets, priced by hand by the owner: «Фокус» 770 (2026-12-11, the set to
advertise), «Бадьорість» 470, «Спокій» 575, «День і ніч» 450 and «Чаювання з
друзями» 420 (2026-12-12). Only «Перша церемонія» still follows the rule.

Their first photo is a **poster of what is inside**, the way tea shops that
sell sets well lead with one: the set's name, then every item as a circle cut
from that product's own catalogue photo, with its weight on an amber tag and
one line of notes taken from its own description. Same page colour, ink, square
hairline cells and amber as the site; no claims, no prices baked in (a price
on an image cannot follow a price change). `tools/set-posters/build.py`
generates them — edit there and re-render, do not retouch the JPEGs. The second
photo is a plain collage of the contents' photos. Both stand in until the
assembled sets are photographed; a real photo then goes first. Purposes name an occasion or a format, never an effect on the
body. `tests/sets.test.ts` fails on a missing slug or a group total that is not
the plain sum.

## Icons

**lucide-react**, outline, default stroke. Sizes follow the text: 14px beside
`text-xs`, 16px beside `text-sm`/`text-base`, 20px beside `text-lg`, in large
controls and as the glyph of an icon-only button, 24px standalone. Set with
`size-*`. Inside a primitive the primitive sets the size (`[&_svg]:size-4`).
lucide renders `aria-hidden` on its own `<svg>`, so a decorative icon needs
nothing; an icon that carries meaning alone turns it off and takes a label.

Other companies' logos are not icons: Instagram, TikTok, Telegram and YouTube
are drawn as assets in `components/BrandMarks.tsx`, because Lucide has two of
the four and a social row from two sources looks like it.

## Components

Primitives live in [`components/ui`](components/ui) (kebab-case files, shadcn
`new-york`, `cssVariables: true`, Radix underneath where a primitive needs it).

- `Button` — variants primary, secondary, outline, ghost, inverse, destructive,
  link; sizes xs 32, sm 36, default 44, lg 56, icon 44, icon-sm 36. The smaller
  steps grow to 44px on a coarse pointer. `pending` shows a spinner, keeps the
  width, ignores presses and keeps focus (`aria-disabled`, not `disabled`).
- `Field` + `FieldGroup` — label, control, hint, error as one unit. The wrapper
  generates the ids and hands the control `id`, `aria-describedby` and
  `aria-invalid`, so no form wires them by hand and none can ship half-wired.
  The error carries `role="alert"`.
- `Input`, `Textarea` — 16px on phones and 14px from `sm`: iOS Safari zooms the
  whole viewport for a focused input under 16px, and the checkout is where the
  mobile funnel dies.
- `RadioGroup` + `Radio` — two to five visible options; the whole row is the
  target, 44px tall, and the choice shows as a filled disc, not colour alone.
- `WeightChip` — one weight tier. The set is a radio group in behaviour
  (`aria-pressed`, the parent owns the selection), and `compact` is the same
  control at catalogue-card scale. The card used to draw look-alike chips that
  answered nothing when pressed.
- `QtyStepper` — 44px hit areas, the value announced through `aria-live`.
- `CellGrid`, `Cell`, `cellClass`, `cellActionClass` — the hairline grid every
  section is built on; see «The grid» above.
- `Accordion` — `<details>`/`<summary>`, not Radix: it works with no client
  JavaScript and keeps its content in the DOM while collapsed, so a crawler
  reads the brewing copy on a product page.
- `Alert`, `Badge`, `Card`, `Dialog`, `Skeleton`, `SectionHeading`, `TextLink`,
  `BackLink`, `InfoRow`, `Eyebrow`, `Label`, and the react-hook-form bridge in
  `form.tsx`.

### Landmarks and the skip link

Every page gives its content a `<main id="main">`, and `app/layout.tsx` puts a
skip link first in the DOM so it is the first thing Tab reaches (NV14). Four
pages — the home page, the cart, the checkout and a product — had no `main`
landmark at all until an axe scan said so, which also meant the skip link had
nothing to aim at.

`main` is a plain block with `[&>*]:w-full`, never `flex`: a flex `main` would
make every section a flex item, and `mx-auto` on a flex item is the collapse the
shell already guards against.

The header's «Назад» row is a `<nav>` named after the page, not a `div` wearing
an `aria-label` — on a div with no role, `aria-label` is ignored by most screen
readers.

### `<Header back>` needs a `backHref`

«Назад» is a real link to the page's parent, never `router.back()`.
History-back dead-ended on any direct landing — a pasted URL, a new tab, an ad
or a search result pointing at a product — and when there *was* a previous entry
it was usually Google, which no browser API distinguishes from one of our own
pages, so back would have returned paid traffic to the auction. The default `/`
is a floor, not an answer: a product's parent is `/catalog?cat=<category>`, which
must match the page's `BreadcrumbList` JSON-LD.
`tests/back-navigation.test.ts` pins both.

## Voice

Ukrainian, «ви», short, no officialese. An error says what happened, what to do
about it, and leaves the phone number as a way through. Prices and dates are
formatted for the locale, never concatenated.

## Do's and Don'ts

- **Do** keep one `bg-primary` button per view; the second action is `secondary`
  or `outline`.
- **Do** make a dark band a `.dark` block, and let the tokens switch.
- **Do** take a one-off shade from the palette only when the design calls for it,
  and say so.
- **Don't** use the brand hue for an area: no brand-coloured footer, no tinted
  card, no status colour as decoration.
- **Don't** write `text-primary-foreground` for "white" — it is ink in one of the
  brand directions.
- **Don't** reach for a raw value. A colour, size or step no token covers is a
  design-system decision.
- **Don't** set a height from the viewport, or a width from `vw` without a cap.
