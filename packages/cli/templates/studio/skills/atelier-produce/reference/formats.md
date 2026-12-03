# Formats

```
projects/<series>/
├── PLAN.md                       ← the plan, for reading (absorbs KIT.md)
├── MAP.html                      ← visual map, read-only, rendered from the kit + plan
├── .atelier/
│   ├── series-kit.yaml           ← the decided format (source of truth; enforced every episode)
│   └── sessions/<id>/{session.yaml, refs/}
├── templates/                    ← Hyperframes: intro/, end-card/, lower-third/, short/, thumbnail/
└── episodes/<NNN-slug>/
    ├── media/  transcripts/      ← media/<file>.notes.md = the ledger (provenance, status, for, batch)
    ├── episode.yaml
    ├── review/<piece-id>.html    ← candidate page per piece (when generation or ledger picks are used)
    └── package/
        ├── youtube/     master.mp4, thumbnail.jpg, title.txt, description.md, chapters.txt, tags.txt
        ├── shorts/      <n>-<slug>.mp4 + <n>-<slug>.<platform>.md
        ├── podcast/     audio.mp3 (or .m4a), episode-art.jpg, show-notes.md
        ├── social/      linkedin.md, x.md, quote-cards/
        ├── newsletter/  newsletter.md
        ├── guest-kit/   clips/, quote-cards/, suggested-post.md
        ├── COPY.md        all copy in one place (copy checkpoint)
        ├── CHECKLIST.md   platform checks, Disclosure section, publish steps
        └── PROVENANCE.md  every final asset with generated pixels (from the ledger)
```

Only the folders for kept pieces are made. Older kits may have `KIT.md`;
it's read as the plan until PLAN.md is written. Where standalone pieces
(not made from an episode) live is not decided yet.

## session.yaml (kit)

Same shape as `atelier design` sessions: `id, verb: kit, series, depth,
surface, started, interview[] (question, answer verbatim), brief,
pieces_map, boards[] (one per recipe or look question: id, piece,
owner, question, options[] with recommended/why/writes/facets/concerns,
references_rendered, decision {kind, choice, decided_by, notes[]}),
next {step, why, cost}, closed, summary`.

## series-kit.yaml

Values below are placeholders for structure; never copy them as
answers.

```yaml
version: 1
series: my-podcast
extends: brand                    # inherit _brand/ cascade
goals:                            # from the interview, the creator's words
  - { id: g1, goal: "<verbatim>", success: "<how they'll know, verbatim>", by: "<90 days>" }
  - { id: g2, goal: "<verbatim>", success: "<verbatim>" }
brief: { audience: "...", have: "...", constraints: { time_per_week: "...", credits: "..." }, wont_do: ["..."] }
platforms: [youtube, shorts, apple-podcasts, spotify]   # union of the pieces' platforms
pieces:                           # traced from goals; replaces deliverables.per_episode
  - id: full-episode
    goals: [g1]
    platform: youtube
    cadence: "<per episode>"
    why: "<one line, against g1>"
    recipe: { source: footage, makers: [iris], review: none }
  - id: thumbnail
    goals: [g1]
    platform: youtube
    cadence: each-episode
    why: "<one line>"
    recipe:
      source: mix                 # footage | template | generated | mix — the creator's answer
      makers: [lux, agent+higgsfield]
      review: each-episode        # each-episode | none
      generation:                 # only when source is generated or mix
        allowed: "<F1, creator's words>"
        likeness:                 # F2
          sources: [real-frame-edit]          # real-frames | real-frame-edit | soul-id — creator's picks
          host_consent: { by: "<host>", date: "<date>" }
          guests: written-ok-per-episode
        model: { tool: higgsfield, image: "<default or creator's pick>" }   # F3
        look: "<series look / prompt frame>"
        disclosure: { platforms: [youtube], verify: true }                  # F5
generation_budget:                # set on the first generated or mixed piece
  quote_every_run: true           # fixed: `higgsfield generate cost` before every run
  episode_cap: <creator's number or null>
recording_spec:
  angles: [wide, host-close, guest-close]
  vertical_safe: "keep faces within the center 9:16 band of each close angle"
  audio: "separate track per speaker"
  thumbnail_moments: "capture 5 s of each speaker reacting, looking at camera"
templates:
  intro: { path: templates/intro, length_s: 4 }
  end_card: { path: templates/end-card, length_s: 15, end_screen_zones: true }
  lower_third: { path: templates/lower-third }
  short: { path: templates/short }
  thumbnail: { path: templates/thumbnail, text_max_words: 4 }
  quote_card: { path: templates/quote-card, sizes: ["1080x1080", "1080x1350", "1080x1920"] }
shorts: { length_s: [20, 60], hook: cold-open, framing: split-speaker, per_episode: 4 }
captions: { words_per_line: 3, emphasis: keyword, position: lower-center-safe }
copy:
  title: "<formula>"
  description: "<template>"
  chapters: "<style>"
  show_notes: "<template>"
  social: { linkedin: "<voice + template>", x: "<voice + template>" }
  newsletter: "<shape>"
trim: { noise_db: -30, min_silence_s: 0.35 }
rules:
  - { id: yt-chapters, source: "support.google.com/youtube/answer/9884579", checked: 2026-10-08 }
  - { id: yt-thumb-file, source: "secondary: thumbnailtest.com", checked: 2026-10-08, verify: true }
decisions:
  - { session: 2026-10-08-kit, board: thumbnail-look, choice: { mix: { face: reaction, text: two-word } }, notes: ["no arrows, ever"] }
```

Older kits carry `intent`, `cadence` and `deliverables` instead of
`goals`/`brief`/`pieces`; the episode run still reads them.

## PLAN.md

For reading; `series-kit.yaml` is the source and PLAN.md is rewritten
from it after every decision. Patrick's voice, plain prose:

```markdown
# <Series>: the plan

## Goals
g1 <verbatim> — success: <measure> · g2 …

## Pieces
### <piece> (g1)
Why: … · Platform, cadence: … · How: source, makers, review.
Generated: what may be, likeness, model and look, cap, disclosure (mixed/generated pieces only).

## Each episode
Ingest … package; checkpoints 5, 6 and 8 and which pieces they cover. Nothing is published.

## Credits and disclosure
Quoted every run with Higgsfield's estimate; cap <per episode or none>. Pieces with generated pixels and their platforms (rules marked verify).

## Next
<step> · why: <riskiest goal> · cost: <time; credits "not quoted" until estimated>

## Changelog
<date> — <one line per decision>
```

## episode.yaml

```yaml
id: 012-guest-name
series: my-podcast
started: 2026-10-08T15:00:00Z
sources: [media/cam-a.mp4, media/cam-b.mp4, media/host.wav, media/guest.wav]
consent:                          # before any estimate or generation using a guest's likeness
  guests:
    - { name: "<guest>", written_ok: true, how: "<email / signed form>", date: "<date>", covers: [estimate, generation], pieces: [thumbnail] }
generation_spend:
  cap: <from generation_budget.episode_cap, or null>
  spent: <sum of runs>
  runs:
    # written with state: pending BEFORE the Higgsfield call; set to charged after registration
    - { batch: 012-thumb-a, for: episodes/012-guest-name/thumbnail, model: "<model>", calls: 3, quoted: <n>, approved_by: creator, state: charged, charged: "<reported n, or 'as quoted'>", at: "<iso>" }
steps:
  ingest:     { status: done, qc: ["guest close angle soft focus 12:40-14:10"] }
  transcribe: { status: done, transcript: transcripts/cam-a.json }
  trim:       { status: done, cuts: 143 }
  words:      { status: done }
  shorts:     { status: done, picked: [{ start: "00:12:03", end: "00:12:41", hook: "..." }] }
  thumbnail:  { status: pending, batches: [012-thumb-a] }   # generated batches; real frames are unbatched
  render:     { status: todo }
  copy:       { status: todo }
  check:      { status: todo }
  package:    { status: todo }
```

Resume = first step whose status isn't `done`. Batches already in the
ledger are reused, never regenerated. A `pending` spend run counts
toward the cap: marked charged if its batch is in the ledger, otherwise
the creator is asked before it's run again. `spent` sums pending and
charged runs. Real-frame candidates live in `media/` too, with sidecars
from `atelier media note --no-edit`.

## CHECKLIST.md — Disclosure section

One block per final asset with generated pixels (from the ledger), per
platform it goes to: what in it is generated, the AI-content row from
`reference/platforms.md` (always verify), and "set the platform's label
if it applies: creator, at upload". Atelier never sets the label.

## PROVENANCE.md

One entry per final asset with generated pixels: file, piece, tool,
model, prompt, seed, params, parents (real frames or earlier outputs),
job id, generated_at, batch, who picked it and the note. Real frames
are never registered as generated (their sidecars come from `atelier
media note`), so they never appear here.
