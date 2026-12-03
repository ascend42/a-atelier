# Atelier Produce — Content Studio Plan

> **Status:** Draft — owner-approved direction 2026-10-08; goals-first kit decided 2026-12-03 (`.atelier/sessions/2026-12-03-produce-generation/`)
> **Scope:** `atelier produce` — the content counterpart to `atelier design` (docs/design-studio-plan.md). Deep, reference-backed direction for static and video content (video first), turned into a repeatable per-episode pipeline with platform knowledge built in.

## Why

A content series is dozens of pieces per episode: the long-form cut, intro/end cards, thumbnails, shorts, captions, descriptions, chapters, podcast feed assets, social posts, newsletter, guest kits. Today each one is re-decided every episode. Atelier already owns brand direction, ingest, transcription, trimming, and Hyperframes rendering. What's missing is **starting from what the creator is trying to achieve, deciding the format once from those goals — and then running it every episode with almost no friction.**

## Two layers

| Layer | When | What happens | Output |
|---|---|---|---|
| **Series kit** | Once per series; revisited when the format changes | Goals first: guided interview → pieces traced from the goals → a recipe per piece → look questions → plan, map and one next step | `series-kit.yaml` + `PLAN.md` (absorbs KIT.md) + `MAP.html` + render templates |
| **Episode run** | Every episode | Raw footage in → kit applied → creator approves at a few checkpoints → publish package out | `episodes/<id>/package/` + publish checklist |

The deep conversation happens once. Repetition happens in the run.

## Invocation

```sh
atelier produce                    # start/continue: goals-first kit if the series has no kit, else a new episode run
atelier produce kit [--deep]       # (re)open the series kit session
atelier produce episode <media>    # run an episode from raw footage
atelier produce plan               # rewrite PLAN.md + the map from the kit (no kit: goals, pieces, recipes, plan)
```

Natural language is the primary entry, via a user-level **`atelier-produce`** skill installed by `atelier setup`:

```
can we use atelier produce for my podcast?
atelier produce the new episode — footage is in ~/Footage/ep12
```

Kickoff: resolve the series → a series with no kit opens with the goals interview; a series with a kit goes to the episode run (kit answers are never re-asked) → load the brand cascade → Quick/Deep is asked before the first look question.

## Where it lives

Workspace = brand, project = series — the existing v2 cascade:

```
<workspace>/
├── _brand/                         ← brand cascade (inherited)
├── _packs/                         ← asset packs (logos, music beds, lower-thirds…)
└── projects/<series>/
    ├── DESIGN.md · SCRIPT.md · STORYBOARD.md   ← existing v2 artifacts (series tier)
    ├── PLAN.md                     ← the plan for reading: goals, pieces (why/how), each episode, credits and disclosure, next, changelog (absorbs KIT.md)
    ├── MAP.html                    ← visual map, read-only, rendered from the kit + plan after every change
    ├── .atelier/
    │   ├── series-kit.yaml         ← decided format: tokens, templates, rules, platform plan
    │   └── sessions/<id>/          ← kit sessions (session.yaml + refs/)
    ├── templates/                  ← Hyperframes intro/end card, lower-third, short layouts, thumbnail template
    └── episodes/<NNN-slug>/
        ├── media/  transcripts/
        ├── episode.yaml            ← run state, checkpoints, decisions
        └── package/
            ├── youtube/            ← master w/ cards, thumbnail(s), title, description, chapters, tags, end screen notes
            ├── shorts/             ← vertical clips + captions + per-platform copy
            ├── podcast/            ← audio master, episode art, show notes
            ├── social/             ← LinkedIn / X posts, quote cards
            ├── newsletter/         ← written piece from the transcript
            ├── guest-kit/          ← clips, quote cards, copy for guests
            ├── CHECKLIST.md        ← publish steps + platform check results + Disclosure section
            └── PROVENANCE.md       ← every final asset with generated pixels, from the ledger
```

## Crew

| Persona | Owns in `atelier produce` |
|---|---|
| **Patrick** — Producer (new) | The plan: deliverable map, platform knowledge + specs, schedule/cadence, the recording spec, and running the episode pipeline end to end. Runs kit sessions (like Luna runs design sessions) and every episode run. |
| **Quill** — Showrunner | Story and words: hooks, titles, descriptions, chapters, show notes, newsletter, social copy; *why* a moment works as a short. |
| **Lux** — Cinematographer | All content visuals, static and moving: intro/end cards, thumbnail system, lower-thirds, vertical framing, caption look, quote cards. |
| **Iris** — Composer | Builds and renders: Hyperframes templates, the long-form master, shorts, thumbnails, audio master. |
| **Luna + Mika** | Consulted when content touches product UI (e.g. app screenshots/demos in an episode); otherwise not involved. |

Disagreements (e.g. Quill's best hook vs. Lux's framing constraint) reach the creator as an annotated choice — same rule as design.

## Series kit — goals first

Decided 2026-12-03 (session `2026-12-03-produce-generation`; comp `refs/direction.html`). The fixed 14-board order is gone: the process is built from the creator's goals.

1. **Guided interview.** Patrick asks six open questions as plain turns, one at a time, with progress shown: what it's for, who it's for, what would tell you it's working in 90 days, what you have, time and budget (credits included), what you won't do. He plays back a brief (goals `g1…` in the creator's words, each with its success measure) and confirms it with one picker.
2. **Pieces traced from the goals.** Each goal lists the pieces that serve it; every piece names its goals, platform, cadence and why. A piece with no goal isn't proposed. The creator keeps, cuts or adds pieces.
3. **A recipe per piece.** Source (footage or frames · template-built · generated · a mix), makers, and whether the creator reviews it each episode — nothing pre-ticked. Only a generated or mixed piece gets the follow-ups: F1 what may be generated · F2 likeness (consent recorded; guests give a written OK each episode; an edit of a real frame counts as a likeness) · F3 model and look · F4 credits (a quote before every run with `higgsfield generate cost`, which uploads local inputs to price them; optional per-episode cap) · F5 disclosure.
4. **Look questions per piece.** The old visual and word boards (intro card, end card, thumbnail, lower-thirds, short-form, captions, titles, chapters, social, quote cards, guest kit, recording spec) are asked inside the recipe of the piece they shape, with the same mechanics as `atelier design`: options visible, **See reference** on demand from the creator's own material, pick / mix / notes / skip.
5. **Plan, kit and map.** `series-kit.yaml` is the source for the run; `PLAN.md` is the readable plan (absorbs KIT.md); `MAP.html` (goals → pieces → recipes, real assets) is rendered from them, read-only, after every change. v1: Patrick writes both by hand; regeneration code and an `atelier produce map` command come later.
6. **One next step.** Patrick recommends one step against the riskiest goal, with why and cost (credits shown as "not quoted" until Higgsfield's estimate comes back).

Pre-footage (new series): references use brand assets + labeled placeholder footage. The recording spec comes first among the look questions whenever any kept piece is cut from footage.

## Generation

Atelier never calls a generator (TD-088); the agent runs the Higgsfield CLI and registers outputs in the ledger (`atelier_register_generated`, `atelier_list_media`, `atelier_set_asset_status`). There is **no default line** between real and generated: the creator decides per series and per piece, in the recipe. Brand misuse rules (e.g. the mark is never redrawn) apply as brand rules. In an episode run, generation is offered only at a piece's own checkpoint, only if its recipe allows it, next to the real-frame variants, and only after a guest's written OK (when their likeness is used) and a quote. Spend is logged in `episode.yaml`; a resumed run reuses registered batches. The package lists generated finals in CHECKLIST.md's Disclosure section (platform rows all verify) and PROVENANCE.md. Atelier never sets a platform label.

## Platform knowledge → rules

Platform rules live in a versioned knowledge file (`platforms/*.yaml`, shipped with Atelier) and are compiled into `series-kit.yaml` rules for the chosen platforms. Every episode package is checked against them before it's marked ready. Initial coverage:

- **YouTube long-form** — thumbnail 1280×720 (16:9), legible at small sizes; title front-loaded for truncation; chapters start at 00:00 with ≥3 entries; end screen in the final 5–20 s with element-safe layout; description structure (hook line, links, chapters, tags).
- **Shorts / Reels / TikTok** — 9:16; hook in the first 1–3 s; captions and key action inside each app's UI safe zone; per-platform length limits; on-screen text legible on mobile.
- **Podcast feeds (Spotify / Apple)** — square show/episode art (3000×3000), audio loudness target, show notes with timestamps and links.
- **LinkedIn / X** — clip aspect + length per platform, native captions, text-post length.
- **AI-generated content** — per platform, a disclosure setting may apply; every row is verify until checked against the platform's current policy.

Platform specs change; each rule cites its source and a `checked:` date, and the Producer flags stale entries.

## Episode run

```
1. Ingest      footage in → media/ ; QC against the recording spec (missing angles, audio issues)
2. Transcribe  transcripts/ (existing atelier transcribe)
3. Trim        silence/false-start trim (existing atelier trim)
4. Words       Quill drafts title options, description, chapters, show notes
5. Shorts      Producer + Quill rank short candidates (hook strength, standalone sense, length fit)
               ▶ CHECKPOINT: creator picks shorts (See reference = rendered previews)
6. Thumbnails  Lux builds variants from real frames using the thumbnail system
               (+ a quoted generation offer if the piece's recipe allows it)
               ▶ CHECKPOINT: creator picks thumbnail + title pair by letter
7. Render      Iris renders: long-form master w/ cards + lower-thirds, shorts w/ captions,
               thumbnails, podcast audio master, quote cards
8. Copy        per-platform copy: social posts, newsletter, guest kit
               ▶ CHECKPOINT: creator approves copy (one screen, editable)
9. Check       platform rules against every asset → CHECKLIST.md (+ Disclosure section)
10. Package    package/ assembled + PROVENANCE.md; publish checklist (Atelier does not auto-publish — TD-902)
```

Steps without a checkpoint run unattended. Generation is offered only inside checkpoints 5, 6 and 8, never as a new interruption. A re-run resumes from `episode.yaml`, so a crash or a change of mind at step 6 doesn't redo 1–5.

## Repeatability and learning

- The kit is the contract: every episode uses the same templates and rules, so output is consistent without re-deciding.
- Per-episode decisions (which shorts, which thumbnail) are recorded; the Producer surfaces patterns ("you always pick the reaction-face thumbnail") per learning mode.
- Later: pull platform analytics back in to rank what performed and suggest kit revisions — a kit session can be re-opened on a single piece.
- Ties to the roadmap item on reference dissection: a reference video can seed kit options ("make our intro feel like this").

## Shared engine with `atelier design`

Both verbs use the same session engine: boards, options, references on demand, decisions → system file, terminal mode now and the studio preview server later. `atelier design` writes `design-system.yaml`; `atelier produce` writes `series-kit.yaml`. Building one advances the other.

## Milestones

1. **Patrick (Producer) persona** + `atelier-produce` skill (terminal mode) + `atelier setup` installs it.
2. **Series kit session** — goals-first (interview, pieces, recipes, look questions), `series-kit.yaml` + `PLAN.md` + `MAP.html`, references rendered via Hyperframes from the creator's footage/brand.
3. **Platform knowledge** — `platforms/*.yaml` with sources, compiled into kit rules; `atelier produce check`.
4. **Episode run v1** — ingest → transcribe → trim → words → shorts checkpoint → thumbnail checkpoint → render → package, resumable via `episode.yaml`.
5. **Extended deliverables** — social posts, quote cards, newsletter, guest kit.
6. **Preview server** — produce boards and checkpoints in the studio Direction mode (shared with design).
7. **Analytics loop** — performance back into kit suggestions.

## Open questions

- ~~Thumbnail generation: compose from real frames only, or allow generated imagery (and where's the line)?~~ **Resolved 2026-12-03:** the creator decides per series and per piece; Atelier sets no default line.
- Routing for older kits without goals: a one-time goals offer is proposed but not approved.
- Whether the interview asks cadence (the decided brief left it "not asked"; cadence is confirmed per piece on the map).
- Where standalone pieces (not made from an episode) live, and where their package goes.
- Quote-card step order: they render at step 7 but are approved at the copy checkpoint (8).
- Unverified Higgsfield facts: whether Lite qualifies for Soul ID training, how to delete a Soul, whether Lite credits renew monthly, whether Higgsfield reports the credits actually charged.
- Platform AI-label rules (YouTube, TikTok, Meta, LinkedIn, X, podcast apps): all verify, not source-checked.
- Not built yet (skill uses a manual fallback): `exclusive_scope: for` on `atelier_set_asset_status`, real-frame batches (real frames get sidecars via `atelier media note --no-edit`, never `atelier_register_generated`), a candidate review page generator, PLAN.md regeneration, `atelier produce map`.
- Music beds / sound design: in the kit from v1, or later?
- Multi-camera / remote-guest recordings (e.g. separate tracks per speaker) — v1 or later?
