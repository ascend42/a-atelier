# Atelier — positioning and showcase (series: github)

Patrick, with Quill (words) and Lux (visuals). Answer to kit question 6, 2026-12-04.
Brief confirmed by the creator 2026-12-04 ("That's it"): positioning A as the line, C as the method; g3 approved.

## 1. What Atelier actually is today

Atelier is an npm package (`@a-company/atelier`, MIT) that installs a CLI, an MCP server and two
Claude Code skills, `atelier design` and `atelier produce`, plus a named crew of agents
(Luna and Mika for design; Patrick, Quill, Lux and Iris for content) via `atelier setup`.
In any repo you ask Claude "can we use atelier design for this?" and the crew critiques UI, runs
a direction session, writes a design system and enforces it (`atelier check`, an opt-in UI review gate).
`atelier produce` plans a content series from the creator's goals and then runs each episode
(ingest, transcribe, trim, captions, render, render-check, publish package), stopping only at a few approval points.
Underneath sits the original animation engine (`.atelier` YAML, canvas/SVG/Lottie, MP4/GIF render),
which still ships and is what renders Atelier's own brand reveal.

Where the public story is out of step with what ships:
- README line 10 opens with "AI-native animation engine"; the design and produce studio appears
  only as an install subsection. `brand.yaml` positions it as "a design and content studio: an agent team
  with the knowledge to execute". The README sells the engine and buries the product.
- README says 52 MCP tools; the 1.0.4 changelog counts 75 from a real `tools/list`.
- README "Version History" stops at 1.0.2; the package is at 1.1.0 (generated-asset ledger).
- README has no image, GIF or video, though `.atelier/brand/motion/reveal.mp4` and four keynote clips exist.
- `docs/getting-started.md` is v1 with a retirement banner; there is no v2 getting-started page.
- The Hyperframes pivot (`docs/v2-hyperframes-migration.md`) is still marked "Active" on a branch;
  the adapter is published (0.1.0) but renders need `@hyperframes/producer` installed separately. Planned, partly shipped.
- `atelier design` / `atelier produce` are skills invoked in Claude Code, not CLI subcommands
  (`docs/content-studio-plan.md` lists `atelier produce kit` etc. as plan). Atelier runs no image
  generator itself; Claude runs Higgsfield and Atelier records provenance (1.1.0).

## 2. Positioning options

**A. "A design and content studio your coding agent runs."**
- Does: gives Claude Code a crew that critiques and codifies your UI; plans and runs a content series; vets its own work before you see it.
- For: devs already in Claude Code who ship UI or content and get generic results. Newer devs get "install, then just ask".
- Gains: matches `brand.yaml` and what ships; one sentence covers both skills. Gives up: says little about *how* to work with agents; "studio" is abstract until shown.
- Evidence: skills in `packages/cli/templates/studio/skills/`, `atelier setup`/`doctor`, the UI gate, the brand built with it (4 rounds, 6 blind tests in `brand.yaml`).

**B. "The brand and asset layer for agent-made media."**
- Does: one brand cascade inherited by every repo and series; media ingest, transcripts and asset packs agents can read; a ledger of every generated asset and its source.
- For: creators and teams running several products or series with agents; seasoned agentic devs.
- Gains: a clear technical niche, true to the v2 migration doc. Gives up: narrow, abstract for newcomers, and leans on the Hyperframes pivot, which is not fully landed.
- Evidence: `docs/v2-hyperframes-migration.md`, cascade-merge, `atelier_register_generated` (1.1.0).

**C. "Watch an agent team do real work, then do it yourself."**
- Does: shows full agent sessions (brief, options, review, decision, result) on real repos; installs the same crew with two commands; teaches the pattern (goals first, checkpoints, independent review) by example.
- For: the whole stated range: devs who barely know GitHub see what "asking an agent" looks like; agentic devs see a process with gates and memory.
- Gains: serves goal 1's teaching half directly; every piece of content is also a demo. Gives up: slower to read as a product; needs real, unedited session captures, which take time to make.
- Evidence: the skills are written as visible, stepwise sessions with recorded decisions (`session.yaml`, `brand.yaml` rounds); this series itself is one.

**Decided (creator, 2026-12-04): A as the line, C as the method.** Lead every piece with "a design and content studio
your coding agent runs", and prove it by showing a real session end to end, because that both sells
the tool and teaches the agentic flow the creator says people lack.

## 3. How we showcase it (Lux; screen and motion only, no camera)

1. **One real session, start to finish** (e.g. this kit, or `atelier design critique` on a public repo).
   Screen capture of the terminal and preview boards, cut to 60–90 s with captions from the transcript.
   Proves: the crew is real and works in steps you approve. Serves: everyone; newcomers most.
2. **Before / after of a design session.** Same screen, critique findings, the system written, the revised UI.
   Proves: concrete output on real code. Serves: devs who ship UI, agentic devs judging quality.
3. **The brand reveal plus the rounds.** `reveal.mp4` (3.8 s), preceded by round 1–3 boards and blind-test
   misreadings from `brand.yaml`. Proves: Atelier made its own identity with its own process. Serves: designers, creators.
4. **Terminal to render.** `npm i -g` → `atelier setup` → "can we use atelier design for this?" → a rendered
   clip and `atelier render-check` passing. Proves: install to output in minutes. Serves: newcomers deciding to try.

Generation (Higgsfield), each run quoted and approved first:
- May help with: background textures or plates behind captures, abstract transitions between sections,
  thumbnail backdrops, labelled as generated where platforms ask.
- Must not: stand in for any capture of the tool (terminal, boards, UI, renders are always real recordings);
  redraw, restyle or animate the compass mark (use the SVGs in `.atelier/brand/marks/` and `reveal.mp4` only);
  show results the tool did not produce. Accent vermilion stays on the arc only.

Existing material to start from: `reveal.mp4/.gif`, `docs/keynote/atelier/` (format-gap, the-numbers,
the-pipeline, whats-inside; check claims before reuse), `brand.html`, the `creator/demo` workspace.

## 4. Goals (confirmed brief)

- **g1** "get more devs to star and try atelier". Measure: npm installs cross-referenced with GitHub stars,
  at 90 days (2027-03-04). Baseline 2026-12-04: 700 downloads/month (includes own smoke-test installs), 0 stars.
- **g2** "understand its usages and maybe even the process of 'how to actually use it'" (working in a true
  agentic flow). Measure: same numbers as g1, per the creator; problems surface through DMs and comments.
- **g3** fix the front door so visitors from the content land on the real product: README leads with
  the studio, shows motion, and has a v2 getting-started. Measure: shipped / not shipped.
  Proposed by Patrick, approved by the creator 2026-12-04.

Audience: devs from barely knowing GitHub to seasoned agentic devs. Format: screen and motion only, no camera.
Budget: Higgsfield Lite, 100 credits, every run quoted first. Gap: time per week not stated.
CTA on every piece: "Questions or opportunities? DM ascend.ig on Instagram."
