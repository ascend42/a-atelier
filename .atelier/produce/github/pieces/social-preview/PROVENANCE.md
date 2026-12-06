# social-preview: provenance

Every candidate card has three parts: one generated backdrop, plus the brand-original lockup and line.

| Part | Origin | Detail |
|---|---|---|
| Lockup | brand-original | `.atelier/brand/marks/horizontal.svg`, placed as-is (an `<img>` of the file, not redrawn, recoloured or passed to a model) |
| Positioning line | brand-original copy | "A design and content studio your coding agent runs." (POSITIONING.md, decided by the creator 2026-12-04). Set in Geist 400 at 38 px, ink `#1d1c1a` |
| Backdrop | **generated** | Higgsfield `gpt_image_2_6`, 16:9, 2k, quality high, 1 image per direction, text-to-image only. Prompts: prompts.yaml. Run `social-preview-run-1`, 2026-12-04, 2 credits each (piece.yaml) |

## Backdrops and grades

| Candidate | Backdrop | Job id | Grade applied by Lux (2026-12-04) |
|---|---|---|---|
| A-drafting-table.png | backdrops/sp-drafting-table.png | b0b04437-679b-4500-b126-c91090f8185d | centre-crop 2:1, scale to 1280×640; paper lift `#f6f3ee` at 60 %, an elliptical radial 560×420 px centred at 640,328 that fades to 0 at its edge; ±1/255 quantisation to fit under 1 MB |
| B-construction-study.png | backdrops/sp-construction-study.png | db47154a-adae-485d-8715-1426c306284c | centre-crop 2:1, scale to 1280×640; paper lift at 40 % (same ellipse) |
| C-ink-wash-field.png | backdrops/sp-ink-wash-field.png | 4ea8ce43-59b5-4bfb-8257-728adf1f363c | centre-crop 2:1, scale to 1280×640; paper lift at 60 % (same ellipse) |

No detail was painted in or cloned. No hue correction was needed, because no red, orange or rust pixels were found in any backdrop.

## Disclosure

- GitHub social previews have no AI-content label that we know of. **verify** before upload.
- If the card is reposted to a platform that has an AI label (for example Instagram), apply that platform's rule for "AI-generated background".
