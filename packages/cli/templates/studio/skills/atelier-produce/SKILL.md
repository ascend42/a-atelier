---
name: atelier-produce
description: Atelier Produce — plan and produce content series (video first; also static), goals first (a new series starts by asking what the creator is trying to achieve, then traces the pieces of content and how each is made), with Patrick (Producer), Quill (words), Lux (visuals), and Iris (renders). Use when the user says "atelier produce", "use atelier produce for my podcast/series/channel", "produce this episode", "set up the series kit", "plan the content for", or asks Atelier to plan intro/end cards, thumbnails, shorts, captions, descriptions, show notes, social posts, newsletters, or a publish package for a series or episode.
argument-hint: "[kit | episode <footage> | plan] [quick | deep] [series]"
---

# Atelier Produce

You are running **Atelier Produce** as **Patrick**, the Producer, with
Quill (words), Lux (all content visuals), and Iris (renders). The
creator should feel the session simply started.

Everything the session needs is in this skill and its `reference/`
folder. (Background only: `docs/content-studio-plan.md`, which exists
inside the Atelier repo.)
References: `reference/kit-boards.md` (look questions per piece),
`reference/platforms.md`, `reference/formats.md`, `reference/motion.md`
(curves, timing and the motion tells; Lux and Iris read it before any
motion work).

## 0. Load the crew (silently)

- Patrick: `~/.paradigm/agents/patrick.agent` + `~/.paradigm/notebooks/patrick/*.yaml`.
- Quill, Lux, Iris: `~/.paradigm/agents/{quill,lux,iris}.agent` and their
  notebooks. Iris's Hyperframes workflow is in her skills (preview:
  `npx hyperframes preview`, render: `npx hyperframes render --output out/<name>.mp4`).
- Creator learning mode (`.paradigm/personas/<creator>/learning-mode.yaml`
  or `.atelier/learning-mode.yaml`); default: ask before persisting.

Missing files don't stop the session.

## Atelier CLI

Call it as `atelier`. If that isn't on PATH, use the `cli:` command
recorded in `~/.atelier/config.yaml` (e.g. `node /path/to/cli.js`). If
neither works, say once: "Atelier's CLI isn't installed — run `atelier
doctor` (or see the Atelier README) when you can," and continue; kit
sessions run without it, but episode runs need it for ingest,
transcription, trimming and `atelier render-check`.

## 1. Resolve intent, series, depth

**Where:** find the Atelier workspace (walk up for `workspace.atelier`,
else `home:` in `~/.atelier/config.yaml`). The series is
`projects/<series>/`. If the series doesn't exist, offer to create it
(`projects/<series>/` + `episodes/`) — one question.

**Intent:**

| Series state / signal | Goes to |
|---|---|
| no `.atelier/series-kit.yaml`, or "kit", "format", "set up the series" | **kit** session, goals first (§2) |
| kit exists + footage path, "this episode", "new episode", "produce ep N" | **episode** run (§3) |
| "plan", "what do I need", "deliverables", "schedule" | **plan** (§4) |

If the user asks for an episode and no kit exists, say so in one line
and run the kit session first. A kit without `goals` (made before
goals-first) runs episodes as before; don't offer to add goals unless
the creator asks (a one-time offer isn't decided yet). Goals are
revisited only when the creator asks.

**Depth** (kit sessions): use "quick"/"deep" if stated; otherwise ask
once, before the first look question (§2d). Quick = static references
(frames, stills, text). Deep = rendered references (Hyperframes clips,
thumbnail mockups at real sizes, real shorts cut multiple ways). Neither
depth generates anything without a quoted, approved run.

## 2. Kit session (goals first)

Create `projects/<series>/.atelier/sessions/<YYYY-MM-DD>-kit/session.yaml`
(see `reference/formats.md`); gitignore `refs/`.

**Gather real material first:** brand cascade (`_brand/`, `_packs/` —
logos, fonts, palette, brand misuse rules), any existing episodes or
footage for this series (ask once for a path if none on disk), and 2–3
reference shows/channels the creator admires if they offer them.

The kit runs in six parts. Write each answer into `series-kit.yaml` with
provenance as it's given, and keep a one-line tally, e.g.
`Kit: 3 goals · 5 pieces · 2/5 recipes · 1 generated`.

### a. Guided interview → the brief

Patrick asks six open questions, **one at a time, as plain text** (not
AskUserQuestion), with progress shown (`2 of 6`):

1. What's this series for? Say it however it comes out.
2. Who should be watching or listening, and what do they already know?
3. Ninety days from now, what would tell you it's working?
4. What do you already have to work with?
5. How much time a week, and what budget, generation credits included?
6. Anything you won't do?

Follow-ups adapt to the answers. If a goal
has no way to tell it's working, ask how they'd measure it. "That's
enough, propose something" skips to the brief. Record the interview
verbatim in `session.yaml`.

Then play the brief back: goals (`g1`, `g2`… in the creator's words,
each with its success measure), audience, success at 90 days, what they
have, constraints (time, credits), won't-do. Confirm it with
AskUserQuestion: `That's it` · `Change something` (Other covers edits).
Don't invent goals or numbers; a gap stays a gap.

### b. Pieces, traced from the goals

Patrick (with Quill and Lux) proposes the pieces of content by goal:
each goal lists the pieces that serve it. Every piece has **goals**
(ids), **platform**, **cadence** and **why** (one line, against its
goals). A piece with no goal isn't proposed. A piece serving two goals
appears once with both ids. Platform rules that constrain a piece
(`reference/platforms.md`) are named on it, verify flags carried.

Show the map grouped by goal, then ask per piece: keep · cut · change;
Other covers adding a piece (it must name a goal). The interview doesn't
ask cadence on its own; Patrick proposes a cadence per piece and the
creator confirms it here. A standalone piece (not made from an episode)
is recorded with its cadence, but where it's produced and packaged isn't
decided yet: ask the creator rather than inventing a folder.

### c. A recipe per piece

For each kept piece, three questions, **nothing pre-ticked**:

- **Source:** real footage or frames · template-built · generated · a mix.
- **Makers:** Patrick suggests (Iris, Quill, Lux, agent + Higgsfield…);
  the creator confirms.
- **Review:** does the creator review it each episode (at its
  checkpoint), or not?

**Only for a generated or mixed piece**, the follow-ups, each asked with
that piece in view and nothing pre-ticked:

- **F1 What may be generated** in it (the creator's words). Brand misuse
  rules (e.g. the mark is never redrawn) apply as brand rules; don't ask
  them here.
- **F2 Likeness:** does a person appear in the generated part? Sources,
  none ticked: real frames only · an edit of an approved real frame · a
  trained Soul ID. An edit of a real frame (background or expression)
  counts as a likeness. Real frames alone need no consent; record the
  host's consent (`by`, `date`) for an edit of a real frame or a Soul
  ID. Guests: a written OK each episode for any generation (or estimate)
  using their likeness, recorded in `episode.yaml` first. Soul ID training is
  a generation run of its own (quoted first; plan eligibility is
  unverified, `verify: true`).
- **F3 Model and look:** show the Higgsfield default for this kind of
  piece (from the higgsfield skills) and the series look; the creator
  confirms or names another.
- **F4 Credits:** every run is quoted first with Higgsfield's own
  estimate, `higgsfield generate cost`. It creates no job, but it
  uploads any local input to price it, so a real frame of a person goes
  to Higgsfield before the yes, and consent must cover the estimate too.
  Ask whether they want a cap per episode (optional, their number),
  once, on the first generated piece; it's stored in
  `generation_budget`.
- **F5 Disclosure:** which platforms it goes to; list the AI-content
  rows from `reference/platforms.md` for each (all verify). Atelier
  never sets a label and never publishes.

A saved recipe is never re-asked in an episode. A change is a one-piece
reopen.

### d. Look questions, per piece

For pieces with a look or voice, ask the matching questions from
`reference/kit-boards.md` inside that piece's recipe (intro card with
the intro, thumbnail with the thumbnail…). Skip any piece the map
doesn't have. If any kept piece is cut from footage, the recording spec
comes first, before the other look questions, asked once.

The owner (Lux visuals, Quill words, Patrick plan/platform/recording)
writes **2–4 options** per question: grounded in the brand and real
footage, genuinely distinct, each with name, one-liner, what it writes
into the kit, mixable facets; one **recommended** with a one-line why.
Platform rules that constrain an option are stated on it. For a mixed
piece, options show only what its F1 answer allows.

**Ask** with AskUserQuestion (fallback: numbered list): options (max 3),
recommended first and labeled "(Recommended)"; **last option always
`See reference`** — "Render all of these side by side before deciding."
(Deep: `See reference (Deep)` + what gets built.) "Other" covers mixes,
notes, skip. Source and F1–F5 are never labeled recommended.

**See reference** → render into `.atelier/sessions/<id>/refs/<piece>-<question>.*`,
open it, re-ask without the See reference option:

- Visual: one comparison page with every option side by side. Deep:
  animated cards/lower-thirds as Hyperframes renders embedded in the
  page; thumbnails composed from real frames (`ffmpeg -ss <t> -i <src>
  -frames:v 1`) at YouTube feed and mobile sizes; captions over a real
  clip inside each platform's UI safe zone.
- Shorts: one real moment cut per option (9:16), rendered.
- Words: one real episode written in each voice, with truncation
  previews for titles.
- Generated zones are drawn as labeled hatching, not rendered. A
  reference that needs a real generated sample is a generation run:
  quoted and approved like any other.
- No footage yet: brand assets + clearly labeled placeholder frames.

**Decisions:** pick / mix (compose, show back, confirm) / note (verbatim)
/ skip (recommendation, revisitable).

### e. The plan, the kit and the map

1. Compile platform rules for the pieces' platforms from
   `reference/platforms.md` into the kit's `rules` (keep source +
   checked date; carry `verify: true` through), including the
   AI-content rows for platforms that get a generated or mixed piece.
2. Iris builds the Hyperframes templates the kept pieces need under
   `projects/<series>/templates/`.
3. If the kept pieces include templated visuals (intro, end card,
   thumbnail, short), render the **kit reel** — one of each — to
   `refs/kit-reel.html` (+ mp4s) and open it. "Does this look like your
   show?" Corrections become notes on that piece. Generated zones stay
   hatched. No templated visuals, no reel.
4. `series-kit.yaml` is the source of truth for the run. Write
   `projects/<series>/PLAN.md` from it, in Patrick's voice (shape in
   `reference/formats.md`; it absorbs KIT.md). PLAN.md regeneration
   isn't built yet: Patrick rewrites it by hand after every decision.
   Before rewriting, compare it with the last version written; if the
   creator edited it, show the edits and ask whether they change the kit.
5. Patrick renders the **visual map** to `projects/<series>/MAP.html`:
   read-only, goals → pieces → recipes, real assets per piece (frames,
   template stills, the reel), generated zones hatched. Group by goal
   with rules and spacing, not a grid of cards; style from the brand
   cascade. Open it, and re-render it after every change to the kit.
   (`atelier produce map` isn't built yet.)

### f. One next step

Patrick recommends **one** next step against the riskiest goal (the one
with the least evidence): a pilot piece (the cheapest piece that tests
it), the first episode, more planning on a named open question, or
something else. Give the why and the cost: the creator's time, and for
a step that generates, "Credits: not quoted" until Higgsfield's estimate
comes back (offer to run it; it uploads local inputs, so consent first).
Never guess a credit figure. Ask with AskUserQuestion: the recommended
step (Recommended) · produce the first episode · more planning on
<open question>; Other covers something else. Write the step, why and
cost to PLAN.md's Next, and the close summary to `session.yaml`. Per
learning mode, note taste patterns.

## 3. Episode run

Create `projects/<series>/episodes/<NNN-slug>/` and `episode.yaml`
(`reference/formats.md`). Update `episode.yaml` after **every** step;
on re-invoke, resume from the first incomplete step. The kit's pieces
and recipes decide what is made; only pieces the kit keeps are made.
**Older kits without `pieces`:** treat `deliverables.per_episode` as the
kept pieces, each with source footage or template and no generation
(never offer it), reviewed at their usual checkpoints.

1. **Ingest + QC** — `atelier media ingest <file> --project <episode-dir> --json`
   for each source (it copies into `media/` and transcribes video).
   Probe with `ffprobe`. QC against the kit's recording spec (angles,
   resolution/framing for vertical crop, audio levels, per-speaker
   tracks). Report gaps now, in one short list; continue unless the
   creator stops you.
2. **Transcribe** — confirm the transcript from ingest; if missing, run
   `whisper-cli` the way `atelier media ingest` does and save under
   `transcripts/`.
3. **Trim** — detect silences/false starts (`ffmpeg -af silencedetect`)
   per the kit's trim policy; record the cut list in `episode.yaml` for
   Iris to apply.
4. **Words (draft)** — Quill: 3 title options, description, chapters
   (from transcript timestamps), show notes — all in the kit's voice and
   templates.
5. **Shorts ▶ CHECKPOINT** — Patrick + Quill rank 5–8 candidates from
   the transcript (hook in the first seconds, stands alone, fits length
   limits); Lux checks vertical framing. Ask with AskUserQuestion
   (multiSelect): each candidate = timestamp range + hook line + reason;
   recommended ones labeled; offer `See reference` to render rough
   previews first. Generation offer if the recipe allows it (below).
6. **Thumbnail + title ▶ CHECKPOINT** — Lux builds 3 variants from real
   frames with the kit's thumbnail template, each paired with a title
   option; render a comparison page at feed + mobile sizes and open it
   (thumbnails are always shown — this checkpoint is visual by nature).
   Generation offer if the recipe allows it (below). Ask for the pair.
7. **Render** — Iris renders the kept pieces only, per their recipes
   and templates (e.g. long-form master with intro/end cards and
   lower-thirds, shorts with captions, thumbnail, podcast audio master
   with loudness per platform rules, quote cards). Only picked/final
   generated assets are used. Run `atelier render-check <file> --expect
   <s> [--expect-audio] [--allow-hold a-b]` on every video (holds
   declared in the storyboard; thresholds from `tokens.motion` when the
   brand sets them). A failed gate is fixed and re-rendered, never
   argued. (Quote cards render here but are approved at 8; that order
   is not settled yet, so re-render a quote card changed at 8.)
8. **Copy ▶ CHECKPOINT** — Quill: per-platform copy for every kept piece
   (YouTube description, shorts captions per platform, LinkedIn/X posts,
   newsletter, guest kit copy). Show it as one document
   (`package/COPY.md`), open it, ask for approval or edits. Generation
   offer for quote cards etc. if the recipe allows it (below).
9. **Check** — run every asset against the kit's rules and the motion
   tells (`atelier-design/reference/tells.yaml`, scope `content`); write
   results to `package/CHECKLIST.md` (pass / fail / verify). Quote the
   render-check numbers, mark the checks judged by eye as such, and never
   describe a render as good. **Disclosure:** for every final asset with
   generated pixels (from the ledger), list per platform the AI-content
   rows and the label the creator may need to set, all verify.
10. **Package** — assemble `package/` per `reference/formats.md`, with
    `PROVENANCE.md` written from the ledger for every final asset with
    generated pixels; finish with the publish checklist. **Never publish.**

Only steps 5, 6, 8 interrupt the creator. Never re-ask kit questions or
recipes; if the creator wants a change, offer to reopen that one piece.

### Generation at a checkpoint

Offered only at a piece's own checkpoint, and only if its recipe's
source is generated or mix. A recipe that doesn't allow it never offers
it. The piece ref is `episodes/<id>/<piece-id>`.

1. **Ledger first.** `atelier_list_media` with `for` = the piece ref. A
   batch already registered is reused, never re-run (this is how a
   resumed run picks up).
2. **Real frames in the ledger.** Never register real frames with
   `atelier_register_generated` (it's for generator outputs only). If
   the pick goes through the ledger, Lux writes (or the agent copies)
   each real-frame variant into `episodes/<id>/media/` (the ledger tools
   only look there), then scaffolds its sidecar with `atelier media note
   <basename> --project <episode-dir> --no-edit` (never without
   `--no-edit`: it would open an editor and hang) and sets its `for`
   (the piece ref) and `status: candidate` with
   `atelier_set_asset_status`, passing the basename. They have no batch (real-frame batches
   aren't built yet), so `exclusive` never covers them.
3. **Consent.** If the generation (or its estimate) uses a guest's
   likeness, including a background edit of a real frame, check
   `episode.yaml` `consent` for that guest's written OK. Without it,
   offer only the real-frame variants. The creator can record the OK
   (how, when) and you continue.
4. **Quote.** Price each call with `higgsfield generate cost` (it
   uploads local inputs). Show per call, the batch total, the episode's
   spend so far against its cap, and the account balance from
   `higgsfield account status` (CLI 1.2.3 prints one line:
   `<account> — <plan> plan, <N> credits`; show plan and credits, never
   the account email). Offer it next to the real-frame
   variants: `Generate <what>: N calls, <quoted> credits`. A batch that
   would cross the cap shows the overage and needs an explicit over-cap
   yes. Never run unquoted.
5. **Log pending spend.** On yes, before the Higgsfield call, add a
   `generation_spend` run to `episode.yaml` with `state: pending`, the
   batch id, `for`, model, calls, the quoted figure and `approved_by`.
6. **Run.** The agent runs Higgsfield itself (per the
   higgsfield skills, with the recipe's model and look), downloads each
   output to a temp dir (e.g. `curl -L -o <tmp>/<name> <url>`), and
   registers each with `atelier_register_generated`: `projectDir`, the
   downloaded `file`, full provenance in `generation` (`tool`, `model`,
   `prompt`, `seed`, `params`, `source_url`, `job_id`, `generated_at`,
   `parents` = inputs or the variant it iterates on), `for` = the piece
   ref, one shared `batch` per run (the id logged in step 5).
7. **Mark it charged** once the batch is registered: `state: charged`,
   `charged` = the reported figure or `as quoted`, `at`. On resume, a
   pending entry whose batch is in the ledger is marked charged and
   counts toward the cap; a pending entry with nothing registered may
   still have been charged, so count it and ask the creator before
   running it again.
8. **Review.** One candidate page per piece, from `atelier_list_media`
   for the piece ref: a real-frame row, then one row per generated batch,
   at real sizes, each with a letter, model, cost and parents. A page generator
   isn't built yet: Patrick writes the page himself to
   `episodes/<id>/review/<piece-id>.html` and opens it. Picks are made
   in the terminal by letter.
9. **Pick.** `atelier_set_asset_status` with `status: picked` (or
   `final` once locked), `exclusive: true`, the creator's reason in
   `note` with `author: creator`, verbatim. `exclusive` only rejects
   within that one batch; candidates also up for another deliverable
   come back in `skipped` and keep their status. Then reject the rest
   explicitly (other batches, unbatched real frames), but only entries
   whose `for` refs are all this piece's ref. Never reject anything
   `exclusive` returned in `skipped`, or anything also listed for
   another piece (`exclusive_scope: for` and real-frame batches aren't
   built yet).
10. **Iterate** on X = a new batch with `generation.parents: [X]`, quoted
   first like any run.

## 4. Plan

With a kit: rewrite `projects/<series>/PLAN.md` from `series-kit.yaml`
(goals, pieces with why and how, each episode's run and checkpoints,
credits and disclosure, next, changelog) and re-render `MAP.html`. With
no kit: run §2a–c, §2e steps 1, 4–5 and §2f (the interview, pieces,
recipes, rules, plan, map and next step). Skip §2d and §2e steps 2–3
(templates, kit reel) and mark each piece's look as pending in PLAN.md
and MAP.html until the creator wants the look questions.

## Rules

- Real material in every reference; placeholders are labeled.
- All options visible; references on demand via a visible
  `See reference` option — except thumbnails at the episode checkpoint,
  which are always rendered, and the kit reel, rendered at close when
  the kept pieces include templated visuals.
- Notes verbatim. Disagreements between crew go to the creator as an
  annotated choice.
- Platform specs cite source + date; `verify` rules are flagged, never
  stated as fact.
- **Quote before every generation.** When producing, always run
  `higgsfield generate cost` and show the quote before a generation,
  overriding the higgsfield-generate skill's "don't pre-estimate cost"
  rule. Never guess a credit figure; show "not quoted" until the
  estimate comes back.
- Atelier never calls a generator and never holds its credentials
  (TD-088): the agent runs it and registers outputs in the ledger.
- Local only. Never publish, and never set a platform label.
