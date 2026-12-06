# social-preview: layout (Lux)

Piece: `social-preview` (goal g1). Recipe: mix. A generated backdrop sits behind the real
horizontal lockup SVG and the positioning line. Generation covers the backdrop only.

## Canvas

- **1280 × 640 px, 2:1.** Export PNG under 1 MB.
- **verify:** GitHub's settings page recommends 1280×640 and accepts a minimum of 640×320 (PNG/JPG/GIF, under 1 MB).
  None of this is in `platforms.md` yet. Check the repo's Settings > Social preview text and the
  GitHub docs ("Customizing your repository's social media preview"), then add a `gh-social-preview-size`
  rule to platforms.md with the date checked.
- Unfurl crops differ by site. Treat these as verify items too, until they are recorded in platforms.md:
  - X / LinkedIn / Facebook show about 1.91:1, so roughly 29 px comes off each side (1222 × 640 visible).
  - Slack, Discord and iMessage mostly show the full 2:1 card, scaled down to about 400–500 px wide.
  - Some mobile and compact previews crop to a centred square (640 × 640).

## Composition

A centred, stacked block of lockup over line. Nothing on the card carries meaning except these two
elements. That keeps the 2:1, 1.91:1 and centre-square crops all intact, and the card still reads when it is
scaled to about 400 px wide.

| Element | Source | Box (x, y, w, h) in px | Notes |
|---|---|---|---|
| Lockup | `.atelier/brand/marks/horizontal.svg` (viewBox 145.2 × 62.0), placed as-is | 360, 140, 560, 239 | Ink plus the vermilion arc. Never redraw, recolour or retrace it, and never feed it to a model. Use `horizontal-mono.svg` only if a backdrop fails the arc contrast check below. |
| Positioning line | text, two lines, centred | 340, 419, 600, 98 | "A design and content studio / your coding agent runs." Copy belongs to Quill; I only staged the line break. |
| Backdrop | generated (see prompts.yaml) | 0, 0, 1280, 640 | Full bleed, texture only. |

- **Line type:** Geist 400, 38 px, line-height 1.3, tracking 0, colour ink `#1d1c1a`, centred. The display face
  (Fraunces) already appears in the wordmark, so the line uses the brand's text face and doesn't
  compete with it. The full stop stays. Leave out the label caps style and any tagline rule.
- **Lockup to line gap:** 40 px, about the mark's width. This follows the brand's clearspace rule of
  thumb and separates the two as stated product and claim.
- **Optical centre:** the whole block (y 140–517) sits 8 px below true centre. This
  balances the visual weight of the compass's hinge and handle, which rise above the cap line.
- No frame, container, seal or circle around the lockup (brand misuse). No vermilion anywhere
  except the arc that ships inside the SVG.
- No CTA, URL, stars count or version number on the card. GitHub already shows the repo name beside the card on most
  unfurls.

## Safe margins

- **Type-safe area:** x 120–1160, y 80–560 (1040 × 480). The text block must stay inside it. This
  survives the 1.91:1 side crop with about 90 px to spare.
- **Square-crop check:** the block's widest element (the lockup, 560 px) fits inside the centred
  640 × 640 crop (x 320–960) with 40 px either side. Keep the line at or under 600 px wide. If Quill
  changes the copy, re-break it so both lines fit.
- The backdrop runs full bleed to every edge. No detail the eye needs may sit in the outer 120 px.

## Quiet zone (what the backdrop must keep calm)

- **Quiet zone:** x 280–1000, y 60–597 (720 × 537). That is the text block plus 80 px of padding, and it is the
  area the prompts describe as "calm, bare paper".
- Inside the quiet zone, the backdrop must have:
  - **Relative luminance at or above 0.70** everywhere (about `#dad5cc` or lighter). Paper `#f6f3ee` is the target.
  - **Texture amplitude within ±4 % luminance** (paper grain, the faintest wash). No lines, edges,
    objects or arcs cross it at more than 8 % local contrast.
  - **No hue in the vermilion family.** No orange, red or rust anywhere in the generated image, so the arc stays the
    only accent (brand rule "accent only on the arc").
- Outside the quiet zone (the outer frame), texture, tools, geometry and wash may gather. Their contrast
  should ramp up toward the edges, never toward the text.

## Contrast requirements (checked on the final composite, not the raw backdrop)

- **Line (ink on backdrop):** at least 7:1 (WCAG AAA body). Ink at L 0.012 against 0.70 gives about 12:1, so the luminance floor
  above guarantees it.
- **Lockup wordmark and compass (ink):** at least 7:1, which follows from the same floor.
- **Vermilion arc `#c2410c` against the backdrop under it:** at least 3:1 (WCAG non-text). Against 0.70 it is about 3.7:1, against paper
  about 4.6:1.
- Iris samples the composite at the lockup and line bounding boxes during render-check (mean and min
  luminance, local contrast) and logs the numbers in the piece's checklist. If a backdrop misses,
  lift it in the quiet zone with a soft paper-coloured radial (paper `#f6f3ee`, 0 → 60 % opacity,
  centred on the block). Do this before considering a re-generate. Record that grade in PROVENANCE.md.

## Backdrop handling

- Generate at 16:9, 2k (prompts.yaml). Centre-crop to 2:1 (top and bottom lose about 5.5 % each), then scale to
  1280 × 640. The prompts keep all detail off the top and bottom edges so the crop is free.
- Post-generation grade (allowed, recorded in PROVENANCE.md): desaturate any red or orange hue that slipped in, and level
  the quiet zone to the luminance floor. Do not paint in or clone new detail.
- PROVENANCE.md lists the backdrop as generated, with model, prompt id, job id and date. The lockup and line are
  listed as brand-original. GitHub has no AI label for social previews as far as we know. Mark that **verify** in the
  checklist.
- Layer order (bottom to top): backdrop, optional paper lift, lockup, line.
