# Changelog

All notable changes to this project will be documented in this file.

Format: [major.minor.fix] — based on milestone progression.

## [1.1.0] — keep track of generated assets

`@a-company/atelier` 1.1.0 · `@a-company/atelier-mcp` 0.29.0 · `@a-company/atelier-schema` 0.30.0

Atelier still runs no image or video generator itself (TD-088). Claude runs Higgsfield or another generator, downloads the output, and records it in Atelier, which keeps track of what was made, how, for which deliverable, and what got picked.

### Added

- **`atelier_register_generated`** (MCP) copies a generated file into the project's `media/` folder and writes its notes file with where it came from: tool, model, prompt, seed, job id, source URL, and the files it was made from (`parents`). You can also give the deliverable it is for (e.g. `episodes/012/thumbnail`) and a `batch` id that groups one generation run. It never overwrites a file: a name already in use (or held by a leftover notes file) gets `-2`, `-3`. A file already in `media/` that has no notes file is registered where it is.
- **`atelier_list_media`** (MCP) lists a project's media with each file's status, deliverables, batch and generation details. It can filter by status, deliverable, batch, tool, kind or generated-only, and shows the variants made from each file.
- **`atelier_set_asset_status`** (MCP) marks a file `candidate`, `picked`, `rejected` or `final`, adds deliverables, and can record a note. With `exclusive`, picking one candidate rejects the others from the same batch that were only up for the deliverables it covers. A candidate that is also up for another deliverable keeps its status and is listed in `skipped`.
- **Media notes files have four new optional fields**: `generation`, `status`, `for` and `batch`. Older notes files are still valid.
- **`atelier media list`** shows each file's status and the tool that generated it; `--json` includes `status`, `for`, `batch` and `generatedBy`.
- **The `atelier-produce` and `atelier-design` skills** explain the flow: generate with the external tool, register each result, show the candidates, record the pick.

### Fixed

- **Renaming a media file now moves its notes file too.** `atelier_rename_media` and the studio rename left `<file>.notes.md` under the old name, so the notes were no longer attached to the file. A rename also updates other notes files that list the renamed file in `parents`. A rename is refused if a notes file already exists under the new name.

## [1.0.6] — `@a-company/atelier` installs again

### Fixed

- **1.0.5 could not be installed.** Its published `package.json` kept pnpm's `workspace:` links for `@a-company/atelier-mcp` and `@a-company/atelier-studio`, so `npm install` stopped with `EUNSUPPORTEDPROTOCOL`. 1.0.6 is the same code with those resolved to `0.28.0` and `^0.28.3`. Skip 1.0.5.
- **`npm publish` is now refused for this package.** `prepublishOnly` stops with the `pnpm publish` command to use instead, so the `workspace:` links can't ship again.

## [1.0.5] — images with relative paths render from any folder

### Fixed

- **Relative image paths resolve from the document, not from where you ran the command.** `atelier export-image` and `atelier render` (MP4/GIF) looked up an image layer's relative `src` against the working directory, so running them from anywhere but the document's folder drew the image blank. A relative `src` is now looked up beside the `.atelier` file, then in each folder above it (so a nested doc such as `slides/slide-1.atelier` finds `media/` in the project root), then in the working directory, so documents written against it keep rendering. `file:` URLs are read as paths.
- **`atelier still --format png` draws image layers.** It never pre-loaded images, so every image rendered blank.
- **Video sources in nested docs** use the same lookup, so `render` finds `media/` in the project root.
- **An image that fails to load now says so.** It still renders blank, but a warning names the `src` and the path that was tried.

## [hyperframes-adapter 0.1.0] — `@a-company/atelier-hyperframes-adapter` installs with 0 vulnerabilities (producer is an optional peer)

Only `@a-company/atelier-hyperframes-adapter` changes. It is versioned on its own, outside the `@a-company/atelier` release line.

### Security

- **A fresh `npm i @a-company/atelier-hyperframes-adapter` now audits at 0.** 0.0.2 depended on `@hyperframes/producer ^0.6.52`, which audits at 13 (12 high, 1 moderate: puppeteer, extract-zip, and zod 3 through chromium-bidi). The latest producer, 0.8.214, still audits at 6 high: it and `@hyperframes/engine` pin `puppeteer ~25.11.0`, whose `chromium-bidi` 17.0.2 depends on zod 3.25.76 (GHSA-mrhx-c7xc-m3w5, fixed only in zod 4.6.6+). These are upstream advisories, so the producer is now an optional peer dependency (`^0.8.214`) instead of a dependency.

### Changed

- **Rendering needs `@hyperframes/producer` installed next to the adapter** (breaking packaging change, hence 0.1.0). `scaffoldHyperframesProject`, `designToCss`, `storyboardToHtml` and `injectAssets` never load it. `runRender` imports it on its first call; without it, it throws `Install @hyperframes/producer@^0.8.214 to render Hyperframes projects ...`.
- **Targets producer 0.8.** `runRender` drives `createRenderJob` and `executeRenderJob` from producer 0.8.214; their signatures are unchanged from 0.6, and the render config now type-checks without a cast.
- **No `@a-company/atelier-schema` or `@a-company/atelier-types` dependency.** The adapter never imported either (it reads a loose brand slice, not the schema types), so both are dropped and the adapter has no runtime dependencies. It no longer pulls in zod or yaml, and no longer has to wait for a schema release before it can be published.
- Installing the producer still brings its 6 upstream advisories. Until Hyperframes moves off `puppeteer ~25.11.0`, an npm `overrides` entry of `"puppeteer": "^25.13.0"` installs producer 0.8.214 at 0 (puppeteer 25.13+ uses a `chromium-bidi` on zod 4).

### Upgrading

- If you call `runRender`, add `@hyperframes/producer@^0.8.214` to your own dependencies.

## [1.0.4] — `@a-company/atelier` installs with 0 vulnerabilities (zod 4)

### Security

- **A fresh `npm i @a-company/atelier` now audits at 0.** 1.0.3 installed zod 3.25.76, which `npm audit --omit=dev` flags 9 times under GHSA-mrhx-c7xc-m3w5 (zod before 4.6.6 can exhaust memory while validating oversized constrained collections; zod 3 has no fix). `@a-company/atelier-schema`, `@a-company/atelier-mcp` and `@a-company/atelier` now require `zod ^4.6.7`, and `@modelcontextprotocol/sdk ^1.32.2` (which accepts zod 4, so the SDK and its `zod-to-json-schema` share the one zod 4 copy).

### Changed

- **zod's own default messages use zod 4 wording.** A missing field now reads `Invalid input: expected string, received undefined` instead of `Required`, and a bad enum value reads `Invalid option: expected one of "a"|"b"` instead of `Invalid enum value. Expected 'a' | 'b', received 'c'`. Atelier's custom messages (colours, units, canvas size, recipes, slot references) and the flat `{ path, message }` shape are unchanged.
- **Numbers reject `Infinity`.** zod 4's `z.number()` no longer accepts infinite values; whole-number fields already rejected them.
- **A delta's `from` and `to` must be present.** zod 3 let an object skip a key typed `z.unknown()`; zod 4 requires the key (an explicit `null` still passes). So a delta or preset delta without `from`/`to`, a design variance without `value`, and the MCP tools' `color` fields on gradient stops, strokes and shadows are now rejected instead of being stored half-empty. `@a-company/atelier-types` already declared them required, and every `.atelier` file in the repo still validates as it did under 1.0.3.
- **MCP tool schemas.** `tools/list` still has 75 tools with the same fields (checked against a real `tools/list` call on 1.0.3 and 1.0.4). What changes in zod 4's JSON Schema output: `color` is required on `atelier_set_fill` gradient stops, `atelier_set_stroke` and `atelier_set_shadow`, and `from`/`to` on `atelier_add_delta` and `atelier_define_preset` deltas (see above); `additionalProperties: false` is gone everywhere (1.0.3 advertised it 133 times; zod 4 only emits it for `.strict()` objects, and no tool input is strict); whole-number fields carry `maximum: 9007199254740991` (and `minimum: -9007199254740991` where they had no minimum); fixed-length tuples such as `range` carry `additionalItems: false`. Object-typed tool arguments (`fill`, `stroke`, `style`, `recipe`, `bindings`) are string-keyed records, since zod 4 has no one-argument `z.record()`, and carry `propertyNames: { type: "string" }`.
- `@a-company/atelier-schema`'s exported schemas are zod 4 schemas now (minor bump), and `z.unknown()` fields infer as required keys.
- `@a-company/atelier-mcp` goes to 0.28.0 (minor) because its tool contract is stricter: `from`/`to` on `atelier_add_delta` and preset deltas, and `color` on gradient stops, strokes and shadows.

### Upgrading

- Files with a delta missing `from`/`to` now fail `atelier validate`; add `from: null` or the real value.

### Packages

`@a-company/atelier` 1.0.4, `@a-company/atelier-mcp` 0.28.0, `@a-company/atelier-schema` 0.29.0, `@a-company/atelier-core` 0.26.2, `@a-company/atelier-canvas` 0.26.2, `@a-company/atelier-lottie` 0.25.3, `@a-company/atelier-svg` 0.25.3, `@a-company/atelier-studio` 0.28.3, `@a-company/atelier-react` 0.25.3 and `@a-company/atelier-video` 0.1.2. Only schema, mcp and the CLI change code; the others are republished because their pinned workspace dependencies change, so nothing in the tree still pulls in schema 0.28.1 and zod 3. `@a-company/atelier-types` and `@a-company/atelier-math` stay as published. `@a-company/atelier-hyperframes-adapter` is not republished: its `@hyperframes/producer` 0.6 dependency still audits at 12 high and 1 moderate (puppeteer, extract-zip, and zod 3 through chromium-bidi). It ships separately as 0.1.0 (above), with the producer as an optional peer.

## [1.0.3] — `@a-company/atelier` UI review gate stops looping

### Fixed

- **The UI review gate no longer blocks every turn while Mika's review is in progress.** It only knew "reviewed" or "not reviewed", and its bypass needed three blocks inside one turn, so each new turn blocked again, and a review file still being written failed as incomplete. Launching Mika (`atelier-mika`, or an agent told to act as Mika) after the last UI edit now marks the review as requested (a new `pre` mode on `PreToolUse` `Agent|Task`); until a review with a verdict lands, or for 30 minutes, Stop prints an advisory instead of blocking. A block identical to the previous one (same files, same edits, same problems) is also only an advisory, logged to `bypass.jsonl`; a new UI edit re-arms the gate.
- **Subagents' worktree edits no longer hold up the main session.** Edits record their git worktree; the session's Stop answers only for edits in its own worktree, and the review only has to name those. Registered on `SubagentStop`, the gate holds a subagent that edited UI in another worktree (or, when Claude Code reports `agent_id`, the subagent's own edits) until their review is saved.
- **`atelier doctor` checks the gate.** When it's switched on, doctor warns if `~/.atelier/hooks/ui-gate.mjs` is outdated or the gate isn't registered for every event (`PostToolUse`, `PreToolUse`, `Stop`, `SubagentStop`). Existing users: re-run `atelier setup` and add the two new entries from the README.

## [1.0.2] — `@a-company/atelier` studio on a busy port

### Fixed

- **`atelier studio` saves when port 4321 is taken.** Vite falls back to the next free port, but the origin checks still expected 4321, so every save (`/api/*`) and the live `/bridge` connection were rejected with 403 while the editor looked fine. All checks now use the port the server actually bound, through the one shared `isAllowedOrigin` helper (the REST middleware had its own copy).

## [1.0.1] — `@a-company/atelier` fixes found after the 1.0.0 release

A fresh `npm i @a-company/atelier` turned up four broken paths. Only `@a-company/atelier` changes; the other 12 packages stay as published.

### Fixed

- **`atelier render` works on a plain install.** The MP4/GIF pipeline still loaded the old `canvas` (node-canvas) package, which isn't installed by default and needs a native build, so every render failed with "The 'canvas' package is not installed". It now uses `@napi-rs/canvas` like `export-image` and `still` (premultiplied frames as before; straight alpha when overlaying a source video). The unused optional `canvas` peer dependency is gone.
- **`atelier studio` and `atelier init` work in v2 workspaces.** A workspace made by `atelier workspace` (`version: 2.0.0`, a `packs` block, no `default_mode`) failed validation, so studio crashed and init refused to run inside it. The reader now accepts v2 manifests, taking `default_mode` from the workspace's `learning-mode.yaml` (else ambient), and writers no longer rewrite a v2 manifest in the v1 shape. In a v2 workspace, `atelier init <name>` creates `projects/<name>/`, and studio opens one project at a time: `atelier studio <name>`, or run it inside `projects/<name>/`. Elsewhere in the workspace it lists the projects and says how to open one. (Studio's workspace-tree view still covers v1 workspaces only.)
- **`atelier render --format gif` keeps every frame.** The GIF filter built a palette per frame but applied only the first one, so an animation starting on an empty frame came out blank. `paletteuse` now switches palettes per frame (`new=1`).
- **New workspaces get a `.gitignore`.** npm renames `.gitignore` to `.npmignore` on publish, so workspaces got a `.npmignore` and raw media and transcripts weren't ignored. The template now ships as `gitignore` and is written as `.gitignore`; re-running `atelier workspace` keeps an existing one.
- **`atelier carousel <name>` finds project recipes.** It only looked in `~/.atelier/recipes/`, so a recipe made with `atelier recipe new` (saved to `./.atelier/recipes/`) wasn't found. It now checks the current folder first, like the other recipe commands.

## [Unreleased] — v1.0 creator-flow surface

`@a-company/atelier` 1.0.0 carries "brand mode", "brand mode hardening" and "packaging" below; 0.39.0 carried the next two sections ("design playbook v1" and "design systems per product…").

The **v1.0 arc**: schema lock + multi-clip authoring surface + flat-docs UI model + media-bin pivot + bottom timeline. Built end-to-end by the Paradigm agent roster (Arky architect, Kit builder ×N parallel, Aegis security, Scribe documentor, Rune compliance, Judge reviewer, Probe tester). The pre-v1 arc (twelve strategic decisions, three Paradigm-native content-generation agents Quill/Lux/Iris, workspace concept, Paradigm+Atelier symbiosis, artifact schemas, animation library, mind-map stub, sidecar notes) is folded into this release.

### Changed — packaging for public install (1.0.0)

- **MIT license** — `LICENSE` at the root and in every published package; `license`, `author`, `repository` (with `directory`), `homepage` and `bugs` set on all 13 packages so each npm page links back here.
- **Registry description** — `@a-company/atelier` now describes what it is (engine, MCP server, design and produce skills for Claude Code) instead of "CLI tool — validate, preview, render, info commands", and gains keywords.
- **README install** — states the Node 20 requirement and the optional ffmpeg/whisper-cli, adds `atelier --version` and `npx @a-company/atelier setup`, drops the stale "needs a release that includes `setup`" note, separates the global install from the clone workflow, and fixes the stale version line.
- `@a-company/atelier` goes 0.39.0 → 1.0.0 (the first public, licensed release: brand mode plus everything since 0.39.0). The other 12 packages get a patch bump with no code changes, only so the licence and metadata reach their npm pages.

### Fixed — brand mode hardening (from the PR #19 review of #17/#18)

- **Kit paths stay in the kit**: `brand.yaml` file paths that are absolute, climb out with `..` or are symlinks resolving outside the folder now fail `atelier brand check` (`brand-path-outside-kit`) and are never read by the check; the sheet shows "outside the brand folder" instead of an image; a mark path that is a directory reports a missing file instead of throwing.
- **No CSS or URL injection on the pages**: colour values go through `safeColor` (hex, a name, or a colour function with plain arguments; never `var()`, `url()` or `;`), file names are percent-encoded on boards and sheets, and font families are validated before the Google Fonts request. `atelier brand sheet --offline` skips that request.
- **Reversed mark** gets its own dark ground, so a transparent light mark shows on the sheet.
- **Option labels** run A…Z, AA…AZ, BA… (they went wrong past 52 options).
- **SVG checks read the root `<svg>`** for size (px or unitless only, never `%` or a child element) and count CSS named, `rgb()` and `hsl()` colours as well as hex (SMIL keywords and `var()` are not colours).
- **Contrast**: ink is checked on the primary ground (paper, else background, else surface); the accent on every ground, and the message names which.
- **Not found** now says where it looked and searched from.

### Added — brand mode (`atelier design brand`, `atelier brand`)

Allan Peters's logo process, distilled into the neurons brain (region `design/branding`, 10 neurons) and into the agents.

- **The `brand` verb** (`atelier-design/reference/brand.md`): scope (new, refresh, redesign with equity) → strategy truths → a noun list agreed with the creator → round 1 wide → round 2 refine (reduce to the edge, a hidden second read, redraw the type) → round 3 the logo system by media size → codify. The width of round 1 depends on the tools: volume with an image model, 6–9 deliberate SVG mocks without one. Every option passes a blind misreading test (fresh agents see only the image) and the four tests (simple, unique, memorable, ownable) before the creator sees it.
- **`atelier brand board | sheet | check`**: a labelled board per round (large, 64/32/16 px, reversed, one colour, notes per option); the brand sheet; the kit check (strategy before marks, a system from 16 px to the long story, the mark compact and simple, ink and accent contrast).
- **Brand kits** live in `.atelier/brand/`, `.atelier/systems/<product>/brand/` or a workspace `_brand/`; `brand.yaml` is documented in `reference/formats.md`. Five new tells for marks (initial-only, stock symbol, literal add-on, illustration as mark, abstract orb). Mika and Luna know their parts.
- **Atelier's own mark**, made with it: a drafting compass standing as the A, the crossbar the arc it draws (in vermilion), Fraunces wordmark reading "Atelier". Four rounds and six blind tests are recorded in `.atelier/brand/brand.yaml`.

### Added — design playbook v1

The Figma "Design basics" library (74 pages) was digested into the neurons brain (157 new neurons) and audited against WCAG and the research. What survived is now in the agents. Full record in `docs/playbook/proposals.md` §Playbook v1.

- **Token tiers and theme modes**: `roles` (named for the job, a value per theme) between foundation primitives and components. A new `atelier system lint` checks references (no loops or dangling refs; chains allowed, per W3C DTCG 2025.10), text-on-surface contrast per theme, the spacing base unit, the states each component kind needs, and when-to-use for look-alike components. The specimen shows roles per theme and contrast ratios.
- **`atelier check`**: `spacing-off-base`, and `literal-has-token` (a raw value that equals a token).
- **13 new usability rules and 10 new tells.** The rules now ship with the skill as `reference/rules.yaml`, so agents in every repo can cite them; a test keeps both copies identical and every referenced tell real.
- **Mika's review**: grayscale, realistic-data, in-between-state, contrast-per-state, hover-parity, keyboard-only, grouping, reading-text, target and friction-log passes, and an honest scope for her verdict.
- **Luna's sessions**: known vs assumed, flows before screens, refresh vs redesign with a baseline, fidelity matched to the question, trade-offs and assumptions on every option and decision, and a coherence check in the finish review.
- **Video**: grouping by motion, correct-then-grade toward one reference per series, and anchored generated frames (`atelier-produce/reference/motion.md` §8).

### Added — design systems per product, `atelier check`, and the UI review gate

Generated UI kept shipping without UI/UX principles applied (the Gnomon header: seven controls, six styles), and Atelier had no way to define a whole design system, only to record session decisions.

- **`atelier design system`** — a new skill verb (`reference/system.md`, `codify` is an alias): products → extract → draft → reconcile → codify → enforce. Mika drafts the system from what the code actually uses; the creator sees one summary and only the contested decisions (zones and placement, component canon, scales, colour roles, vocabulary).
- **One system per product** — `.atelier/systems.yaml` declares products and their paths. Each has its own system on an optional repo-wide base (`extends` chains, `extends: none` opts out); nested package `.atelier/` folders also work.
- **`design-system.yaml` v2 layers** — `foundations` (= v1 `tokens`), `components` (role, anatomy, variants, sizes, states, token bindings, per-state example markup), `zones` (holds, never, overflow), `content` (vocabulary, retired words, voice), `specimen`, `migration`. v1 files still load.
- **`atelier system list | which | init | extract | specimen`** — `extract` writes an inventory page (values with counts and `file:line`, near-duplicate groups first, on/off-system marks, tokens unused or undefined, class families, copy). `specimen` renders the system with the product's own CSS, each component state in each theme.
- **`atelier check`** — enforces the mechanical rules (`*-off-scale`, `color-off-palette`, `font-off-system`, forbidden lists), retired words and the mechanical tells, respecting overrides. Exit 1 on a fail.
- **UI review gate** — a Claude Code hook script installed to `~/.atelier/hooks/ui-gate.mjs`. After a UI edit it briefs the agent once. At Stop it blocks until an independent review by Mika (rendered, all protocol sections, approved) or a one-line waiver is recorded. It caps out at 3 blocks and logs the bypass. Registering it in `~/.claude/settings.json` is a separate step the user approves.
- **`atelier-mika` agent** — Mika can be spawned as her own reviewer. Her `designer.agent` template gains `review-checklist`, `design-options-protocol` and `ui-build-protocol`, identical to Paradigm's bundled template.

### Added — Atelier Design + Produce install hardening

Triage of a fresh clone where Claude didn't know what `atelier design` was: the skills only exist after `atelier setup`, which a clone never ran, and `npm install` silently left the pnpm workspace unbuilt.

- **`atelier doctor`** — read-only readiness check (Node, skills current vs. this CLI, agent shims, crew personas, config + home studio, CLI on PATH, ffmpeg/whisper-cli for episode runs), each problem with the one command that fixes it.
- **`atelier setup` installs the whole crew** — Mika (designer), Lux, Quill and Iris join Luna and Patrick (skip-if-exists, so a user's own copies are never clobbered), plus `~/.atelier/cascade-merge.md` for repos outside a workspace.
- **CLI from a source build** — setup records `cli:` in `~/.atelier/config.yaml` (`atelier`, or `node <path>` when it isn't on PATH) and the skills use it; setup warns with the fix when `atelier` isn't on PATH.
- **Self-contained skills** — plan docs are background only; nothing a session needs lives only in the Atelier repo.
- **Quieter setup output** — one-line summary (`--verbose` lists files) and a reminder that skills load in a new Claude Code session.
- **pnpm guard** — `devEngines` + a preinstall check stop `npm install` with instructions instead of a broken build.
- **`.claude/skills/atelier-install`** — Claude in a fresh clone can install Atelier when asked; README gains an Atelier Design + Produce install section.

### Added — v2 workspace onboarding (TD-2026-05-28-097)

Hardening for the v2 pure-knowledge pivot, validated by the Ascend brand-establishment retro. Makes a scaffolded workspace correct and self-explanatory for a fresh creator.

- **`atelier workspace` ships `cascade-merge.md`** — the canonical brand-cascade protocol now lands at `.paradigm/personas/_shared/cascade-merge.md` in every scaffolded workspace (the persona shims + `CLAUDE.md` link it as a workspace-relative path). A drift-guard test asserts the shipped copy stays byte-identical to the repo canonical.
- **Persona shims reference the global registry** — the Iris/Lux shims no longer point at an in-workspace `.paradigm/personas/*/skills/` path that isn't shipped; canonical skills/knowledge resolve to `~/.paradigm/notebooks/{persona}/` (matching the agent-def + Quill conventions), with the dev-repo skills path noted as an aside.
- **`SETUP.md` agent-run onboarding runbook** — a creator can ask the agent team **"get me set up"** and they walk an executable checklist (check → pass → fix → re-check → ✓/✗ report): Node 22+, the render toolchain via `npx hyperframes doctor` (ffmpeg + ffprobe + Chrome), optional whisper + Paradigm learning loop, workspace integrity, brand-placeholder + font-staging checks. Wired through the workspace `CLAUDE.md` so the request reliably triggers the runbook. Verified against the live Hyperframes v0.6.57 CLI contract.
- **Workspace `README.md` prerequisites** rewritten to explain Hyperframes (the render engine; `npx` auto-fetches it — no manual install), ffmpeg + headless Chrome render deps, and the "get me set up" flow.
- **`docs/getting-started.md` retired** — stamped with a v2 redirect banner; it documented the deprecated v1 animation engine and is kept for reference only.

### Added — v1.0 media-bin model (TD-2026-05-28)

The drop-anywhere-creates-a-doc model is retired. The new model mirrors FCP/Premiere: media goes into a bin, composition is an explicit verb.

- **`POST /api/media/ingest` (no `targetDocPath`)** — copies the dragged file to `media/`, kicks off background `transcribeMediaToBin` for video/audio, broadcasts `media:ingest:progress` with `phase: "done"` carrying `mediaPath` + `fileKind` + `transcribePending`. Does NOT auto-create a doc.
- **`POST /api/media/ingest?source=existing&path=media/<basename>`** — the sidebar→canvas drag handoff. The file is already in `media/`; this short-circuits the upload step and routes through `composeVideoProject` (or audio-add) against the existing media + cached transcript. Validated server-side via `^valid-media-ref-path` (defense-in-depth: independent of browser-side payload trust).
- **`transcribeMediaToBin`** — new orchestrator entrypoint. Runs whisper.cpp on a standalone source file, writes `transcripts/<stem>.json`, doesn't touch any `.atelier` doc. Idempotent on re-call. Lets the transcript be ready by the time the creator composes with the clip.
- **`routeIngest` collapse** — no-target ingest dispatcher shrinks from a 12-cell file-kind×project-kind matrix to `BinIngestRoute { kind, target: "add-to-bin" | "reject" }`. Project kind no longer matters for bin-add.
- **`MediaRefPayload`** — typed payload `{ path, kind? }` carried over `application/x-atelier-media-ref` MIME for the sidebar→canvas drag. `isValidMediaRefPath` enforces `media/<basename>` shape (no traversal, no nesting, no NUL/control bytes, no backslashes).

### Added — bottom timeline UI (TD-2026-05-28)

A read-only timeline below the canvas. No more "the timeline is just a data block."

- **`TimelineView`** (`packages/cli/src/web/timeline-view.ts`) — single track lane for `track-video-1`, clip blocks proportional to `startFrame`→`endFrame`, frame ruler with second-tick marks, playhead synced with canvas-panel scrubber. Click clip → select; click ruler → seek. Reads `doc.timeline`; shows empty state when no doc loaded.
- **Layout reflow** — `canvasMount` (flex:1) + `timelineMount` (120px fixed) as a flex-column. `AtelierStudio` + `MarkdownView` + `MediaPreview` + `TranscriptViewer` mount into `canvasMount`; `TimelineView` mounts into `timelineMount`.
- **Read-only in v1.0** — click for selection + seek. Drag-to-reposition + trim are explicit v1.1 scope.

### Added — flat-docs UI model (TD-2026-05-27)

The manifest concept retired. `project.atelier` becomes a regular doc; empty projects valid; sidebar collapses to one flat DOCS group. Every doc gets the same context menu (Duplicate, Delete). `+ new doc` modal with 3 kind tiles (video / image / carousel). Carousel `+ add slide` button on the canvas toolbar.

### Added — agent authoring surface (TD-2026-05-27)

Six MCP tools so Lux + Iris can drive multi-clip projects programmatically: `atelier_add_clip`, `atelier_move_clip`, `atelier_trim_clip`, `atelier_remove_clip`, `atelier_transcribe_clip`, `atelier_move_slide`. Plus doc-management (`atelier_create_doc` / `_duplicate_doc` / `_delete_doc` / `_list_docs`) and rename cascade (`atelier_rename_media`).

### Added — v1.0 schema lock (TD-2026-05-27)

- **`AudioVisual`** layer type replaces the per-state `State.audio` field
- **`AtelierDocument.kind`** — `"video" | "image" | "carousel"` (default video)
- **`AtelierDocument.design`** — per-file brand block; self-contained, lineage via `relatedTo[]`
- **`AtelierDocument.slides`** — carousel manifest of `SlideRef[]`; cycle-safe via `detectCarouselCycle`
- **`AtelierDocument.timeline`** — derived clip-placement summary; writer-regenerated, reader-tolerant
- **Multi-clip authoring** — `clip-<slug>` layer IDs (one-to-one with assets), `track-video-1` lazy Group, captions parented to clips with clip-local delta time. Renderer applies ancestor `startFrame` offset on parented layers.

### Fixed — v1.0 triage round 2 (TD-2026-05-28-studio-workspace-link)

The first triage round's "Kit-β letterbox-fit" and "Kit-γ canvas-size dropdown" never reached the running CLI — they shipped to `packages/studio/src` (local v0.28.1) but `packages/cli` depended on `@a-company/atelier-studio: ">=0.25.1"` which pnpm resolved to npm-published **v0.26.1**. Confirmed by grepping the installed dist: zero matches for `atel-canvas-size` / `computeLetterboxFit`. The prior "verified via grep in source + dist" was checking the producer's own dist, not the CLI's `node_modules` copy.

- **Studio workspace link** — `packages/cli/package.json` dep changed from `">=0.25.1"` → `"workspace:^"` so pnpm symlinks the local studio. Letterbox-fit + canvas-size dropdown now actually load. On CLI publish, pnpm rewrites `workspace:^` to the exact studio version at publish time.
- **`.atel-timeline-view*` CSS** — added to `workspace-app.ts` inline styles. `TimelineView` (Kit-B) set only inline `left`/`width` on ticks, clips, and playhead — without the missing `position:absolute` rules, the frame ruler numbers stacked vertically as block elements (exactly the symptom in the owner screenshot). Ruler + lane now `position:relative`; tick / clip / playhead now `position:absolute`. Empty-state centered.

Runtime verification pending owner restart of `atelier studio`. Tests green: 1177 across 10 packages.

### Fixed — v1.0 triage round 3 (preview-mode video provider)

Owner restart of round 2 made the dropdown + ruler + letterbox visible (verified). The canvas was still black where the video should play — diagnosis: `renderFrame()` accepts a `videoFrameProvider` callback that returns a drawable for a `(src, sourceTime)` pair, but **no preview-mode implementation existed anywhere in the codebase**. The interface was defined, the renderer was wired, the export path (Mediabunny/WebCodecs) was apparently written — the browser-side HTMLVideoElement-backed provider was never written, and the studio's `canvas-panel` was calling `renderFrame(ctx, resolved, doc, imageCache)` with no provider at all. Every `VideoVisual` layer therefore silently skipped via the `if (videoFrameProvider)` guard.

- **`BrowserVideoFrameProvider`** (`packages/studio/src/utils/browser-video-frame-provider.ts`) — backs each video src with a lazy `HTMLVideoElement` (muted, playsInline, crossOrigin=anonymous, preload=auto). Debounces `currentTime` seeks at a 16ms epsilon so playback doesn't thrash. Returns `null` while seek is in flight; fires `onReady` on `loadeddata` and `seeked` so canvas-panel re-paints when the freshly decoded frame is actually drawable. `dispose()` releases cached elements on doc swap.
- **`CanvasPanelOptions.srcResolver`** — function that maps a doc-stored relative src (e.g. `media/IMG_7346.MOV`) to a browser-fetchable URL. Used by BOTH the image cache and the video provider so the two stay in lockstep. Defaults to identity. Closes a latent gap: disk-loaded docs with image layers ALSO couldn't fetch their bytes (drag-drop image-drop was data-URL'd, masking it).
- **`StudioOptions.srcResolver`** — forwarded into `CanvasPanel`. The studio doesn't have to know about the host's file API surface; it just hands the function through.
- **Workspace-app + inline-app supply the resolver** — builds `/api/file?path=${encodeURIComponent(joinPath(docDir, src))}` rooted at the loaded doc's directory. Pass-through guard for absolute/protocol/data URLs.

Runtime verification pending owner restart again. Tests green: 1212 across 12 packages.

### Polish — v1.0 pre-test sweep (2026-05-28)

A pre-test polish pass closing the small papercuts surfaced during R2/R3 runtime verification, before owner begins manual testing.

- **Typography overhaul** — switched from Cormorant Garamond (editorial serif, hard to read at dense UI sizes per owner feedback) to Inter (UI-optimized variable sans). Bumped body to 15px / 1.45 line-height, sidebar items 12px → 13px, toolbar buttons 12px → 13px, table-of-contents labels +1-2px each. Antialiased font smoothing on macOS Retina. Updated `getInlineHTML` to preload Inter weights 400/500/600/700 from Google Fonts.
- **`renderVideo` honors `objectFit`** — defaults to `"contain"` (aspect-preserved fit-inside with transparent letterbox) instead of stretching to layer bounds. `"cover"` and `"fill"` work as documented; falls back to fill if the source's intrinsic dimensions can't be read mid-load.
- **Module-level video cache** — `BrowserVideoFrameProvider`'s video elements moved to a module-level `VIDEO_CACHE` keyed by resolved URL, surviving provider disposal. Workspace-app's initial mount cascade (clearMain → currentStudio.destroy → canvasPanel.destroy → videoProvider.dispose) no longer aborts the in-flight 87MB MOV fetch — `dispose()` now just removes listeners. Runtime-verified: 5 ERR_ABORTED → 3 (remaining 3 are normal Chrome Range-request fragments at page close, not the wasteful re-fetch cascade). New `evictFromCache(resolved)` export for media-delete / media-rename flows that need to invalidate.
- **Caption cross-fade reordered** — `buildPhraseDeltas` moved fade-in window from `[start - fadeF, start]` (BEFORE the phrase) to `[start, start + fadeF]` (INSIDE the phrase). For touching transcript phrases (`end_N === start_{N+1}`, the common case) cap-N fades out `[88, 90]` and cap-(N+1) fades in `[90, 92]` — no overlap, captions transition discretely instead of the 2-frame cross-fade that produced the "captions stacking" false-bug report (L-2026-05-28-ascend-151000-001). Existing v1.0-composed docs retain their old overlap deltas until re-transcribed.
- **`import.meta` CJS build warning fixed** — split `cli.ts` and `mcp.ts` entries into ESM-only tsup configs (their binaries are ESM via `dist/cli.js` / `dist/mcp.js`; the `.cjs` builds would crash on `import.meta.url` anyway). Library entry `index.ts` keeps ESM + CJS for `require()` consumers. Build is now warning-free.

### Fixed — empty-project `stale` blocker (2026-05-28)

Owner cleared `creator/demo/` for a fresh-build test, then dragging media triggered `"No active project — select one in the sidebar first"` despite the sidebar correctly showing `demo ← active`. Root cause: `/api/workspace/active` checked for `<project>/project.atelier` to compute staleness, but the v1.0 flat-docs pivot (Kit-E) intentionally removed that auto-file — so every empty v1.0 project always reported `stale: true`, and workspace-app skipped initializing `activeProjectName`. Staleness check now verifies the project DIRECTORY exists (the only thing that genuinely makes the pointer stale). Empty projects are a valid starting state.

### Fixed — preview-mode video playback + audio (2026-05-28)

After the BrowserVideoFrameProvider landed in R3, playback was choppy ("few frames then skip") and muted. Two issues:

- **Choppy playback** — the provider was always in seek-on-divergence mode. At 30fps each Player tick advanced sourceTime past the 16ms epsilon, triggering `currentTime = sourceTime` which canceled the previous in-flight seek before the `seeked` event could fire. Per-tick seeks fought the async decoder pipeline. Provider now has a `setPlaying(bool)` mode: native `video.play()` drives frame advance during playback (bypass per-tick seeks entirely; drawImage paints whatever the video has decoded); per-tick seeks resume during scrubbing. CanvasPanel wires this from togglePlay / pause / scrubber events.
- **No audio** — the provider hardcoded `video.muted = true` (autoplay-policy hedge). togglePlay is a user-gesture, so unmuting is permitted. Provider now unmutes when entering playing mode, with a muted-fallback retry catch if autoplay-policy still rejects.
- **Random audio stutter** — initial fix included a drift-tolerance sync seek (>250ms divergence between Player.frame and video.currentTime) that interrupted the audio decoder. Removed entirely; native decode is the source of truth during playback.

### Fixed — v1.0 export pipeline: video + captions + audio in MP4 (2026-05-28)

Owner exported `animation (1).mp4` — output showed a single static video frame with all 6 captions stacked, no audio. Three compounding bugs across two code paths:

- **Renderer `clear canvas` was a NO-OP under default compositing** — `fillStyle = "transparent"; fillRect(...)` source-over existing pixels = existing pixels unchanged. Latent for ages; masked in the live editor by full-canvas video drawImage but exposed in export where no video painted. Switched to `ctx.clearRect(0, 0, width, height)` which actually resets pixels regardless of compositing. Added `clearRect` to the `RenderContext` interface (both browser Canvas2D and node-canvas implement it).
- **Export pipeline never wired a VideoFrameProvider** — same trap canvas-panel hit pre-R3. New `ExportOptions.videoSeek` async resolver. New `BrowserVideoFrameProvider.awaitSeek(src, sourceTime)` that returns a Promise resolved on the `seeked` event (distinct from the streaming `get()` which can return null). Export loop awaits the seek for every VideoVisual layer per frame BEFORE calling renderFrame, then a per-frame sync provider hands the seeked frames back to the renderer. MP4 + WebM + GIF paths all updated symmetrically.
- **No audio in output** — added **`mediabunny`** dependency (pure-TS MP4/MOV/WebM demuxer). New `ExportOptions.audioSource` takes the resolved URL of the first video layer. `mediabunny.EncodedPacketSink` extracts AAC packets IN-CODEC (no decode/re-encode pass — sub-100ms for typical clips), `mp4-muxer.addAudioChunkRaw` muxes them into the output. First packet timestamp rebased to 0 so AAC priming-sample offset (typically -24ms) doesn't trip mp4-muxer's non-negative-timestamp guard. Sub-frame loss is imperceptible.

Limitations (v1.1):
- MP4 audio only — WebM + GIF audio paths not implemented
- Single-clip audio — multi-clip mixing is v1.1 scope
- AAC + Opus source codecs only (mp4-muxer constraint); MP3/FLAC would need a re-encode pass
- AAC priming-sample offset lost (sub-frame, imperceptible for non-music content)

### Known v1.1 follow-ups

- **Caption text clipping** — long phrases exceed the `width: 972` bounds with center alignment; composer needs a wrap-or-shrink rule
- **Caption placement** — y=1632 (85% of 1920) feels low per owner; composer y-ratio tweak
- **Bottom timeline drag-to-reposition + trim** — explicitly deferred to v1.1
- **Canvas-size custom dimensions** — explicitly deferred to v1.1
- **Carousel pick-existing tab** — explicitly deferred to v1.1
- **Audio in WebM + GIF exports**

### Team execution

This release was built almost entirely via Paradigm agent orchestration:
- **Arky** (paradigm:architect) decomposed every multi-unit bundle into parallel-safe units
- **Kit** (paradigm:builder, ×N parallel spawns) implemented Wave A / Wave B units concurrently
- **Aegis** (paradigm:security) audited every new HTTP endpoint + MCP tool surface (workspace-scoping, path-traversal, manifest refusal, body drain)
- **Scribe** (paradigm:documentor) maintained `.purpose` files across the 7+ commit arc
- **Rune** (paradigm:compliance) ran `paradigm_reindex` + `portal.yaml` updates after every wave
- **Judge** (paradigm:reviewer) cross-builder review caught real bugs (the toast-envelope-fields blocker mid-wave)
- **Probe** (paradigm:tester) gap analysis + determinism check

The roster is recorded as the project's persistent team — see the [[use-the-paradigm-roster]] memory.

### Added — front-of-pipeline artifacts (Hyperframes-style discipline, Atelier-native)
- **Artifact schemas** (`@a-company/atelier-schema`) — `DesignArtifactSchema` / `ScriptArtifactSchema` / `StoryboardArtifactSchema`, typed `SlotKind` reference (`<kind>.<category>.<specifier>` with closed kind enum), `TechniqueLibrarySchema`, hand-rolled YAML+Markdown parser, cross-artifact validator (`validateArtifactSet`) for beat-id coverage + slot validation + duration warnings. Pre-Zod spec at `docs/keynote/paradigm/atelier-front-of-pipeline-artifacts.md`.
- **`atelier artifacts validate <project-dir>`** — reads the three artifacts, runs the validator, exits non-zero on errors. Pure helper `loadArtifactsFromProject(dir)` exported for agent-side reuse.
- **`atelier artifacts scaffold <project-dir>`** — emits canonical templates (with `--only`, `--force`, `--json`). Freshly-scaffolded triple validates clean by construction; pre-flight refuse-to-overwrite is atomic.

### Added — the agent team
- **Quill / Lux / Iris** instantiated at `.paradigm/personas/<id>/` with full system prompts, starter skills, canonical notebook seeds, mode-awareness contract, privacy contract. Wired as Claude Code agents (`.claude/agents/atelier-<name>.md`) using `mcp__atelier__<tool>` convention. Tool names reconciled against the actual MCP surface (see `docs/keynote/paradigm/phase-3-reconciliation-notes.md`).
- **Canonical skill bundles** —
  - Quill: `write-30s-hook-script`, `draft-design-brief`, `reconstruct-script-from-transcript` (the last subsumes transcript-distillation: reads Whisper word-timing, writes SCRIPT.md with `bind_to_transcript: true` on every beat).
  - Lux: `decompose-script-to-storyboard`, `resolve-asset-slot`.
  - Iris: `apply-recipe-to-document`, `run-silence-trim-and-caption`, `compose-animation-from-primitives`, `save-custom-animation-as-preset`.
- **Mode-aware behavior** — every persona reads `<workspace>/.atelier/learning-mode.yaml` at session start; respects Ambient (silent capture + threshold-surfacing) vs Explicit (ask-before-locking). System never auto-prompts to switch modes.
- **Active project awareness** — every persona reads `<workspace>/.atelier/active.yaml` before writing; when cwd is a specific project, that overrides.

### Added — workspace concept
- **`workspace.atelier`** YAML manifest declaring a dir as an Atelier workspace (the layer above Project that holds multiple content Projects with shared creator-level config: learning mode, mind-map, recipes).
- **Context-aware `atelier studio`** — detects whether cwd is a workspace / project / empty and dispatches. `--new [name]` creates a workspace explicitly; `--mode <ambient|explicit>` skips the interactive prompt; `--no-paradigm-integration` skips augmentation.
- **`atelier init <project-dir>`** — first-run setup for a creator Project. Inside a workspace, inherits learning mode (skips the prompt) and writes the project at workspace-relative path. Scaffolds the artifact triple + mind-map dir + minimal `project.atelier`. Idempotent on re-run.
- **HTTP endpoints** on the studio server: `GET /api/workspace`, `GET/POST/DELETE /api/workspace/active`, `POST /api/workspace/projects` — drive workspace-aware UI from the same backend as the existing file API. All localhost-only, origin-checked, safe-path-guarded.

### Added — Paradigm + Atelier symbiosis
- **`atelier studio --new` detects Paradigm-initialized directories** and runs four idempotent augmentations: sentinel-bracketed Atelier section appended to `CLAUDE.md`, three agent files dropped into `.claude/agents/`, `atelier` MCP server merged into `.mcp.json` alongside `paradigm`, three persona entries added to `.paradigm/personas/index.yaml`. No Paradigm files outside the augmentation contract are touched.
- **`packages/cli/src/lib/paradigm-augment.ts`** — `detectParadigm`, `augmentClaudeMd`, `augmentMcpJson`, `augmentPersonasIndex`, `augmentClaudeAgents`, `augmentParadigmWithAtelier`. All idempotent (sentinel-replace for markdown, set-merge for JSON/YAML, canonical sync for agent files).

### Added — media pipeline
- **`media/` folder convention** — canonical place for any source file (video / image / audio / font / other). `atelier media ingest <file>` copies + auto-transcribes (video only, local whisper-cpp) + scaffolds sidecar notes. `atelier media list`, `atelier media note` round out the surface.
- **Effective transcript derivation** — `applyCuts(raw, cuts) → effective` in `transcript-model.ts`. Pure function: drops word entries inside cut ranges, shifts surviving timestamps. Agents read the *effective* transcript (what's currently in the cut) via the new MCP tool — they reason about the trimmed timeline, not the raw recording.
- **Sidecar notes convention** — `<filename>.notes.md` next to each media file. Structured YAML frontmatter (file, added, added_by, tags, constraints { do_not, prefer_for }) + per-author Markdown sections (Lux/Quill/Iris/Creator). Read/write via new MCP tools. Idempotent scaffolding on ingest.

### Added — animation craft
- **Technique library v2** — expanded from 4 starter techniques to ~15 named ones covering text reveals (split-reveal, typewriter, kinetic-keyword-emphasis), image moves (ken-burns, zoom-in, parallax-pan, cross-dissolve), transitions (whip-pan, match-cut, morph-cut, fade-through-color), supers (scale-in-spring, drop-in-staggered), and audio dynamics (fade-under-vo). Each technique decomposes to layers + states + deltas + presets.
- **Iris's animation skills** — `compose-animation-from-primitives` (translate a named technique into MCP calls) + `save-custom-animation-as-preset` (when Iris invents a new animation and the creator likes it, save as a reusable preset; preset gets its own notes sidecar).

### Added — MCP tools
- **`atelier_mind_map_query`** — local-only directory walker returning asset paths matching a slot `kind`, with optional hint filtering, mtime-sorted. ~50-line read-only tool; Phase 4 mind-map stub. Portal gate `^valid-mind-map-query`.
- **`atelier_get_effective_transcript`** — exposes `applyCuts` derivation to agents.
- **`atelier_get_media_notes`** + **`atelier_write_media_note`** — sidecar notes IO. Author-scoped writes (per-section idempotent).

### Decisions (recorded as `TD-2026-05-*`)
Twelve strategic decisions ground the architecture. Highlights:
- **TD-088** image generation stays external (Higgsfield via agents); stable seam for later wrapping.
- **TD-363** agents ship WITH Atelier as a Claude Code skill (not in `a-paradigm`).
- **TD-275** standalone surface + Paradigm-native engine (dual citizenship; no hard Paradigm dep at install).
- **TD-684** open-source. No paid marketplace, no subscriptions, no premium gating.
- **TD-540** local-first wins. No hosted Studio tier. nevr.land scope is only inert public artifacts (supersedes TD-720).
- **TD-271** personal notebooks + mind-map are creator-owned, local-only, never uploaded.
- **TD-229** recipes/skills/asset-packs are inert; assets stay local; recipe install binds slots locally via the mind-map.
- **TD-902** extracted recipes default to `personal-use: true` — not publishable until creator explicitly flips.
- **TD-646** creator picks Ambient or Explicit at workspace setup; system never auto-prompts to switch.
- **TD-210** shared Paradigm-published personas + per-creator notebooks.
- **TD-2026-05-27-723** local-only by default. All third-party integrations are opt-in; online providers are never the silent fallback.

### Testing
- Workspace tests across 12 packages — types 6 / math 29 / schema 88 / core 118 / lottie 37 / canvas 26 / video 8 / svg 32 / react 15 / studio 46 / mcp 175 / cli 302 — **all passing**. Compliance check clean across 496 anchors.

### Known follow-ups (pre-v1)
- **Studio-UI-as-creator-interface bundle** (Phase 2 frontend) — drag-and-drop ingest in the browser, project sidebar + switcher, new-project modal. The creator experience; replaces every "type this CLI command" instruction.
- **Whisper model auto-resolve + auto-download** — short name `large-v3-turbo` resolves to `~/.cache/whisper.cpp/models/ggml-large-v3-turbo.bin`; missing model auto-downloads on first use. Folds in with the studio-UI bundle per TD-2026-05-27-723.
- **End-to-end validation** — record → drag into studio → agents do the rest. v1 publish gated on this working cleanly.

## [0.37.0] — 2026-05-22

### Added
- **Atelier University ships in the npm package.** `@a-company/atelier` now bundles the project's University pack (9 tracks / 53 entries — ATEL-001 through 801) into its tarball, so every published atelier version carries that version's learning content for all users. A `scripts/bundle-university.mjs` step (run by `prepublishOnly`) copies the source-of-truth pack from `.paradigm/university/` into `packages/cli/university/` at publish time; `package.json` declares `paradigm.universityPack: "university/"` so Paradigm's pack loader discovers it from an installed copy. The bundled dir is gitignored — regenerated on each release so it never drifts from source.

## [0.36.1] — 2026-05-20

### Fixed
- **`@a-company/atelier-mcp` bin is now executable** (0.27.1 → 0.27.2). The package's `atelier-mcp` bin points at `dist/index.js`, which auto-starts the stdio server via its `isMain` guard — but the tsup build emitted no `#!/usr/bin/env node` shebang, so `npx @a-company/atelier-mcp` ran it as a shell script and died (`import: command not found`). Added the shebang banner to the mcp build (mirroring what the CLI already does for the same entry). Verified: the bin starts and answers an MCP `initialize` handshake, and the library exports still import cleanly (Node strips the shebang on import). This is what the Claude Code plugin (`ascend42/a-atelier-plugin`) now launches.

## [0.36.0] — 2026-05-19

A **hardening pass** on the v0.34/v0.35 surface: PNG export now works on a plain install, ten audit-confirmed bugs fixed (one was silent `.atelier` corruption), and the studio client extracted from a string into a typechecked module. Package bumps: `@a-company/atelier` 0.36.0, `-studio` 0.28.0, `-mcp` 0.27.1.

### Fixed
- **PNG export works on a fresh `npm i -g`** — swapped the server-side rasterizer from `canvas` (node-canvas; needed `brew install cairo pango ...` via node-gyp) to **`@napi-rs/canvas`** (prebuilt platform binaries, no native build). `export-image`, `carousel`, and `still` now produce real PNGs out of the box. Verified: `file out.png` → `PNG image data, 1080 x 1080`. The 3 previously-skipped PNG tests now run.
- **BLOCKING: autosave could corrupt `.atelier` files** — `loadFile` never cleared the pending 800ms `saveTimeout`, so editing file A then switching to B within the debounce window wrote A's bytes to B's path. Extracted the debounced save into a `SaveCoordinator` that clears the timer and `flushPending()`-writes any unsaved edit to its *own* file before switching.
- **`/mcp` WS endpoint was unreachable by real MCP clients** — the Origin check rejected requests with no Origin header, but non-browser clients (Claude Desktop) send none → every external client got 403. Split the check: `/bridge` keeps strict same-origin; `/mcp` tolerates a missing Origin while still rejecting a foreign one.
- **Phantom "agent edited" toast + disk rewrite on every file open** — a `system`-source store hydration on GET fell through the broadcast filter; now only `llm`-source changes broadcast/persist.
- **New file in a subfolder threw ENOENT** — `POST /api/file` and the WS-bridge `persistHumanPatch` now `mkdir -p` the parent (via `writeFileEnsuringDir`).
- **Slider drag flooded undo + the bridge** — numeric controls now split `onInput` (live canvas preview, ~60Hz) from `onChange` (commit only — one undo entry per drag, one bridge frame), instead of snapshotting history and sending a full-doc frame every tick.
- **`isSafePath` hardened** — dropped the over-broad `".."` substring check (it blocked legit names like `my..backup.atelier`); containment now uses an exact / trailing-separator prefix test that also blocks sibling-prefix escapes.
- **`import-images` copy-on-write** — builds a new doc before `store.set` so the bridge never observes a half-mutated document.
- **`recipe new`/`validate` path resolution unified** — a bare name written by `recipe new` to `./.atelier/recipes/` is now found by `recipe validate` (was resolving against `~/.atelier/recipes/`); fixed the `foo.recipe.yaml` → `foo.recipe.yaml.recipe.yaml` double-extension footgun.

### Changed
- **Studio client extracted to a typechecked module** — the ~700-LOC inline app (previously a template-literal string with no typecheck/lint/tests — the reason the two bugs above hid) now lives in `packages/cli/src/web/inline-app.ts` (`bootStudioApp(config)`), compiled via a dedicated DOM `tsconfig`. The studio command writes a 2-line entry shim. Behavior is byte-for-behavior identical; verified end-to-end (boots, serves, Vite-transpiles cleanly, saves).

### Testing
- Workspace tests **676 → 696 passing, 0 skipped** (was 3 skipped; the PNG tests now run), 23/23 typechecks green. Studio boot + save + the canvas swap all verified end-to-end, not just via unit tests.

## [0.35.0] — 2026-05-19

The **agent-driven content workflow** round: an AI agent can now ingest a folder of images, read/edit recipes conversationally, and batch-export a composed set — the pieces that turn "talk to Claude about a folder of images" into finished posts. Package bumps: `@a-company/atelier` 0.35.0, `-mcp` 0.27.0.

> Design note: Atelier deliberately ships **no** image-generation provider. Generation is chat-orchestrated — the user/agent runs an external tool (e.g. the Higgsfield CLI) and Atelier ingests the resulting files via the tools below. An in-Atelier generator interface was prototyped and intentionally reverted (recoverable via `git cherry-pick e87d29e`); see lore `L-2026-05-20-ascend-035028-001`.

### Added
- **Recipe MCP tools** (`@a-company/atelier-mcp`) — `atelier_recipe_list / get / validate / save / apply`. An agent can read, explain, validate, and edit a Studio Recipe conversationally; `save` refuses to write an invalid recipe; `apply` lands the recipe's `overlay_rules` on the in-store document (trim/transcribe/caption application remains CLI-only). Resolved the cli↔mcp dependency-cycle concern by building on `@a-company/atelier-schema` + `yaml` rather than importing the CLI package.
- **Folder image ingestion** — `atelier_import_images({ documentId, dir, glob?, asLayers? })` lists images in a directory, registers each as an asset, and (by default) creates one fit-to-canvas `ImageVisual` layer per image (reusing the studio's image-drop aspect math). Honors the single-image welcome-background-swap convention. Makes "use the images in this folder" a first-class agent operation.
- **`atelier carousel`** (`@a-company/atelier`) — `atelier carousel <recipe> --inputs <glob> --out-dir <dir> [--width/--height/--frame]`. For each input image, builds a fit-to-canvas doc, applies the recipe's `overlay_rules` with `currentIndex`/`totalCount` threaded into the page-number overlay, renders via the shared `render-image` helper, and writes zero-padded sortable PNGs to the destination. Completes the "folder of images → composed posts → export to a destination" workflow. Extracted `packages/cli/src/lib/render-image.ts` as the shared single-frame render path (consumed by both `export-image` and `carousel`).

### Testing
- Workspace tests **649 → 676 passing** (+27: +11 mcp recipe/import, +16 cli carousel), 3 skipped (node-canvas-dependent render assertions), 23/23 typechecks green.

## [0.34.0] — 2026-05-19

The **Studio v1** milestone: `atelier studio` becomes a locally-launchable editor with a live LLM↔human editing loop, plus the first Atelier University content pack. Package bumps: `@a-company/atelier` 0.34.0, `-types` 0.31.0, `-schema` 0.28.0, `-studio` 0.27.0, `-mcp` 0.26.0.

### Added
- **`atelier studio` first-run + file management**
  - Bundled `welcome.atelier` template (1080×1080 social-square — placeholder background, `@handle` overlay, `01/05` page-number overlay, handle fade-in). An empty working directory now scaffolds it instead of dead-ending.
  - In-app **"+ New" file creation** — sidebar-header button + empty-state button; prompts for a name, builds a minimal starter doc, validates it round-trips, writes via `/api/file`, and opens it.
  - **Layer type picker** — the Layer panel's Add button is now a 5-option menu (Text / Shape / Image / Handle / Page Number); Handle and Page Number emit `tags: ["overlay"]` layers.
  - **Image drag-drop** onto the canvas — creates an `ImageVisual` layer from the dropped file (data URL), aspect-fit and centered; the first drop replaces the `welcome.atelier` placeholder background. The Layer panel "Image" option converges on the same `createImageLayerFromFile` helper via a file picker.
- **Live LLM↔human mutation bridge**
  - `DocumentStore.onChange(listener)` — synchronous emitter firing `(docId, doc, source)` where `source` is `human | llm | system`; returns an unsubscribe.
  - `AtelierStudio.applyMutation(op)` — applies an in-memory doc replacement without echoing back as a human edit (one-tick suppress-notify), preserving current state + selection. LLM mutations are undoable (Cmd-Z).
  - **WebSocket bridge at `/bridge`** — broadcasts non-human store mutations as `llm:mutation` envelopes; inbound `doc:patch` from the browser lands as `source:"human"` (no echo loop). Shared envelope types in `@a-company/atelier-mcp` (`bridge-protocol.ts`).
  - **MCP-over-WebSocket transport** at `/mcp` (`WebSocketServerTransport`) — Claude Desktop / any MCP client can reach `atelier-mcp` over WS, not just stdio; per-connection server, shared store.
  - Browser toast attributes each agent edit (`agent edited <tool> — Cmd-Z to undo`).
- **Recipe `overlay_rules`** promoted from reserved Phase 3 to first-class **Phase 1.5**
  - Types: `OverlayRules`, `OverlayHandleRule`, `OverlayPageNumberRule` in `@a-company/atelier-types`; Zod validation + anchor-enum + format-template checks in `@a-company/atelier-schema` (other Phase 3 fields remain reserved-opaque).
  - `applyRecipeToOverlay` translator (idempotent, drops only `overlay`-tagged layers) threaded into `atelier apply-recipe`; `renderPageNumberFormat` handles `{current}/{total}` and zero-padded `{current:0Nd}` forms.
  - MCP convenience tools `atelier_add_handle` and `atelier_add_page_number`.
- **`atelier export-image`** — single-frame PNG export `--frame N --state NAME --width/--height`, aspect-preserving; foundation for the Studio Export button and the v1.1 carousel batch driver.
- **Atelier University pack v0.1.0** (`.paradigm/university/`) — 4 tracks, 24 validated entries: ATEL-001 (Hello Atelier), ATEL-101 (Document Model), ATEL-201 (Authoring via MCP), ATEL-301 (Visual System). Servable via `paradigm university serve --project`.
- **v1 testing strategy** (`.paradigm/specs/v1-testing-strategy.md`) + a `welcome.atelier` resolveFrame snapshot regression guard.

### Fixed
- **Studio: autoplay-on-load** — opening a file no longer force-starts playback (`autoplay` defaults off in editor context; Showcase opts in).
- **Studio: autosave silent-failure** — `POST /api/file` now returns non-2xx with the error; the client surfaces it in the status bar with a retry affordance instead of falsely showing "saved".
- **Studio: undo state-reset** — undo/redo preserves the current `stateName` when the state still exists, instead of teleporting to the first state.

### Security
- **`^localhost-only` gate** — `atelier studio` binds to `127.0.0.1` (not `0.0.0.0`) and rejects mutating `/api/*` and WS-upgrade requests whose `Origin` is not the loopback host, preventing drive-by writes from arbitrary browser tabs.

### Testing
- Workspace tests **578 → 649 passing** (+71), 2 skipped (pending `node-canvas` binary for the `export-image` suite), across 12 packages. All typechecks green (23/23).

## [0.33.0] — 2026-05-13

### Added
- **Studio Recipe Phase 1** — the value-play feature: bundle silence policy + caption style + phrase grouping as a reusable, shareable, partial-friendly YAML/JSON preset
  - New types in `@a-company/atelier-types`: `StudioRecipe`, `SilencePolicy`, `CaptionStyle`, `CaptionGrouping`, plus six reserved-as-`unknown` fields for Phase 3 forward-compat (`overlay_rules`, `caption_highlight`, `transition_kit`, `palette`, `audio_policy`, `aspect_targets`)
  - New schemas in `@a-company/atelier-schema`: `StudioRecipeSchema` (strict), plus `validateRecipe()` that returns `{ success, data, warnings }` — warnings surface reserved-field usage so Phase 1 authors aren't blindsided when Phase 3 ships
  - New `recipe.ts` lib in CLI: `loadRecipe` (resolves project-local → `~/.atelier/recipes/` → literal path, sniffs YAML vs JSON), `scaffoldRecipeYaml` (commented starter generator), `applyRecipeToTrimOptions` / `applyRecipeToTranscribeOptions` / `applyRecipeToCaptionOptions` (translation with CLI-wins precedence per spec §4.1), `renderRecipeWithDefaults`, `recipeToYaml`
  - **CLI commands**:
    - `atelier recipe new <name>` — scaffold a commented starter recipe with every Phase 1 default present
    - `atelier recipe validate <path>` — `^valid-recipe` gate with reserved-field warnings
    - `atelier recipe show <path> [--with-defaults]` — display recipe; `--with-defaults` overlays code defaults on omitted fields
    - `atelier apply-recipe <project> <recipe>` — convenience verb chaining `trim` + `transcribe` with the same recipe; supports `--reset`, `--no-trim`, `--no-transcribe`
  - **`--recipe <name>` flag added** to `atelier trim`, `atelier transcribe`, and `atelier captions regenerate` — recipe sets baseline; CLI flags still override per-invocation
  - `TrimOptions` extended with `matchTolerance`; `TranscribeOptions` extended with `captionOptions`; both threaded through to underlying pipelines (`mergeWithExisting`, `rewriteCaptionLayers`)
  - 18 new tests covering scaffold→load roundtrip, partial recipes accepted, reserved-field warnings, schema rejection, JSON input, path resolution chain, all three translation functions (CLI-wins, no-recipe passthrough), `renderRecipeWithDefaults`, and YAML round-trip
  - **Zero new npm dependencies** — `yaml` and `zod` already in CLI deps; YAML parser is safe-by-default
  - End-to-end dogfooded: `recipe new` → `recipe validate` → `apply-recipe` pipeline works against the scaffolded starter

## [0.32.0] — 2026-05-13

### Added
- **`atelier transcribe` — Whisper pipeline with editable transcripts** (T-006)
  - `TranscriptWord` is now editable: `detected` (immutable Whisper output) + `text` (user-overridable) + `userEdited`/`userAdded`/`hidden` flags + optional `confidence`
  - `VideoTranscript` bumped to version 1.1 with forward-only migration from 1.0 (flat `word: string` becomes `detected = text = word`)
  - `whisper.ts` lib: `probeWhisper` (whisper-cpp / openai-api / none), `runWhisperCpp` subprocess, `parseWhisperCppJson` (token-level word timing when available, even-split fallback, filters special tokens) — all via `child_process.spawn`
  - `transcript-model.ts` lib: pure functions `flattenWords`, `groupIntoPhrases` (3–5 word phrases on punctuation/pause), `mergeTranscriptWithExisting` (preserves user edits on words matching by start time ±0.3s AND detected text; re-inserts userAdded orphans), `applyTextEdit`, `applyBatchReplace`, `applyHide`, `applyAdd`, `applyMerge`, `applySplit`
  - `caption-builder.ts` lib: `buildCaptionLayers` (transcript → caption-tagged TextVisual + opacity fade deltas), `rewriteCaptionLayers` (drops only caption-tagged layers and their deltas from the default state; preserves silence-trim, overlay, and user-authored layers — the tag-namespace isolation invariant, now proven across both pipelines)
  - CLI commands:
    - `atelier transcribe <project>` — full pipeline with `--model`, `--language`, `--reset`, `--no-captions`, `--dry-run`, `--json`
    - `atelier transcript fix` — single-word or batch `--replace` editing
    - `atelier transcript add` / `delete` / `merge` / `split` — non-destructive edit operations, all set the appropriate flag
    - `atelier transcript list` — print indexed word list for reference
    - `atelier captions regenerate` — re-derive caption layers without re-running Whisper (recipe-swap path)
  - 33 new tests covering Whisper parser edge cases, all 8 transcript transforms, phrase grouping, mergeTranscriptWithExisting preservation invariants, caption layer generation, and the rewrite-preserves-overlays invariant
  - **One optional system binary** — whisper.cpp via subprocess (MIT, install via `brew install whisper-cpp`); no required npm dependencies

## [0.31.0] — 2026-05-13

### Added
- **`atelier trim` — silence-trim pipeline with parametric cuts** (T-007b)
  - `CutEntry` is now parametric: `rawStart`/`rawEnd` (immutable detected boundaries) + `paddingPre`/`paddingPost` (user-tunable seconds)
  - `effectiveSpan(cut, duration)` helper computes the clamped in/out span
  - `cuts.json` bumped to version 1.1 with forward-only migration from 1.0 (flat `{start, end}` becomes `{rawStart, rawEnd, paddingPre: 0, paddingPost: 0}` on read)
  - `rewriteCutLayers` rewrites only layers tagged `silence-trim`; user-authored or differently-tagged layers (captions, overlays) are preserved untouched — the **layer-tag isolation invariant**
  - `silence-detect.ts` lib: `probeSilencedetect`, `probeDuration` (via ffprobe), `runSilenceDetect`, `parseSilenceDetectStderr` — all via `child_process.spawn`, no new dependencies
  - `cut-model.ts` lib: pure functions for `invertToSpeechIntervals`, `buildInitialCuts`, `resolveOverlaps` (split at silence midpoint), `clampBoundaries`, `mergeWithExisting` (preserves user padding on raw-boundary match within 0.5s tolerance), `applyGlobalPadding` (floors at 0)
  - CLI: `atelier trim <project>` with `--noise`, `--min-silence`, `--pad-pre`, `--pad-post`, `--tighten <ms>`, `--loosen <ms>`, `--cut <idx>`, `--reset`, `--dry-run`, `--json`
  - Startup probe via `ffmpeg -filters` fails loud if silencedetect is missing from a custom build
  - 26 new tests covering the silencedetect parser, all five pure cut-model transforms, the migration path, and the rewrite-preserves-overlays invariant
  - **Zero new npm dependencies** — ffmpeg silencedetect via subprocess (same pattern as `render-pipeline.ts`)

## [0.30.0] — 2026-05-10

### Added
- **VideoProject folder structure** (T-004) — local-first video project convention for UGC editing
  - New types in `@a-company/atelier-types`: `CutEntry`, `VideoCutList`, `TranscriptWord`, `TranscriptSegment`, `VideoTranscript`, `VideoProjectManifest`
  - New `VideoProject` filesystem utilities in `@a-company/atelier` CLI: `createVideoProject`, `loadVideoProject`, `readCutList/writeCutList`, `readTranscript/writeTranscript`, `readComposition/writeComposition`
  - Project folder layout: `source.<ext>` / `project.atelier` / `transcript.json` / `cuts.json` / `export/`
  - `createVideoProject` is idempotent — safe to re-run on an existing folder without overwriting
  - Draft composition scaffolded with a single video layer pointing to `source.<ext>` (canvas dimensions and `videoMeta` filled by `atelier edit` at ingest time, T-005)

### Fixed
- **Workspace-wide audit pass** — restored strict typecheck across all packages and full `pnpm -r test` green
  - `packages/canvas`: fixed 3× TS6133 unused-variable errors in test file (replaced meaningless `expect(true).toBe(true)` with a real assertion against `drawCalls`; underscored two unused mock params)
  - `packages/video`: added 8 smoke tests covering `FfmpegEncoder` option defaults, pre-T-003 throw behavior, `WebCodecsVideoProvider.isSupported()`, and dispose safety — `vitest run` no longer exits 1 on the package
  - Dogfooded `atelier lint` against valid and invalid fixtures — confirms correct PASS/FAIL output and exit codes after the 0.29.0 launch

## [0.29.0] — 2026-05-07

### Added
- **`VideoVisual` layer type** — first-class video layer across the full stack
  - `VideoVisual` added to the `Visual` discriminated union with `startFrame`, `sourceOffset`, `sourceEnd`, `playbackRate`, `volume`, `muted`, `objectFit`
  - `"video"` added to `AssetType`; `videoMeta` (duration/fps/width/height) added to `Asset`
  - `VideoVisualSchema` exported from `@a-company/atelier-schema`
  - `videoSourceTime` computed on `ResolvedLayer` in `@a-company/atelier-core` — accounts for `startFrame`, `playbackRate`, `sourceOffset`, and `sourceEnd` clamping
  - `VideoFrameProvider` injectable callback type in `@a-company/atelier-canvas`; `videoFrameProvider` option in `RenderOptions` — supports both preview (HTMLVideoElement) and export (WebCodecs/Mediabunny) backends without coupling to DOM globals
  - New `video-renderer.ts` in `@a-company/atelier-canvas` — follows `image-renderer` injection pattern
- **`validateVideoLayer`** — semantic gate (`^valid-video-layer`) exported from `@a-company/atelier-schema`; enforces `sourceEnd > sourceOffset` and `sourceEnd ≤ videoMeta.duration`
- **`atelier lint`** CLI command — runs all named gates (`^valid-document`, `^valid-delta`, `^valid-video-layer`) across one or more files with gate-grouped output; `--json` flag for CI pipelines

## [0.28.2] — 2026-03-03

### Fixed
- MP4 export now tries H.264 High Profile (Level 5.1/4.2/4.0) before falling back to Baseline 3.1 — fixes `codec not supported` error for 1080p@60fps documents

## [0.28.1] — 2026-03-03

### Fixed
- `atelier --version` now reads from package.json instead of hardcoded `0.1.0`
- Export All batch export now logs errors to browser console for debugging

## [0.28.0] — 2026-03-03

### Added
- **Export filename** — single-file export now uses the loaded file's name (e.g., `the-brain.gif`) instead of hardcoded `animation.gif`
  - `AtelierStudio.setFilename(name)` public API added
  - `ExportDialog.show()` accepts optional `filename` parameter
- **Export All** — batch-export every `.atelier` file from the sidebar in one click
  - Format picker (GIF / MP4 / WebM) in sidebar footer
  - Iterates all files, renders each to offscreen canvas, saves output alongside source file
  - Progress overlay with per-file and overall progress
- **`POST /api/export`** — new binary write endpoint for saving export output to disk
- `ImageCache` re-exported from `@a-company/atelier-studio` for standalone rendering use

## [0.27.4] — 2026-03-03

### Fixed
- CLI `atelier studio` — removed stale `resolve.alias` paths that broke global npm install (was looking for `@a-company/studio/src/index.ts` instead of `@a-company/atelier-studio`)

## [0.25.2] — 2026-03-03

### Fixed
- `@a-company/atelier-types` — added `"linear"` to `EasingPreset` string union (was only accepted as `{ type: "linear" }` object form)
- `@a-company/atelier-schema` — added `"linear"` to `EasingPresetSchema` enum
- `@a-company/atelier-core` — added explicit `"linear"` case in easing resolver string switch
- `@a-company/atelier-core` — overlap validator now allows boundary-touching delta ranges (e.g., `[0-50]` + `[50-90]`); changed from inclusive to strict inequality
- `@a-company/atelier-studio` — version bump to pick up fixed schema/core/types deps

## [0.27.3] — 2026-03-03

### Fixed
- `atelier studio` — replaced hardcoded monorepo alias paths with node_modules symlink into temp dir; now works for both npm global install and monorepo development
- Disabled Vite `server.fs.strict` so the dev server can follow symlinks to package sources

## [0.27.2] — 2026-03-03

### Fixed
- `@a-company/atelier-studio` dependency changed from `workspace:*` to `>=0.25.1` so npm global install works

## [0.27.1] — 2026-03-03

### Fixed
- `atelier studio` — Vite pre-transform error on macOS ("Failed to load url /main.ts") caused by `/var` → `/private/var` symlink mismatch; temp directory now uses `realpathSync` for canonical path
- `atelier studio` — added `server.fs.allow` so Vite can access workspace packages from the temp directory root

## [0.27.0] — 2026-03-03

### Added
- **`atelier studio` CLI command** — launch the browser-based AtelierStudio editor from any directory with `.atelier` files
  - Vite dev server with HMR, serving an inline app with the `AtelierStudio` widget
  - File sidebar grouped by folder, auto-discovers all `.atelier` files recursively
  - REST API middleware: `GET /api/files`, `GET /api/file`, `POST /api/file`, `GET /api/cwd`
  - Auto-save with 800ms debounce and save status indicator
  - Path traversal protection on file API
  - `--port` option (default 4321), `--no-open` to skip browser launch
  - Accepts optional `[file]` argument to open a specific file on launch

### Changed
- `@a-company/atelier` CLI now depends on `vite` and `@a-company/atelier-studio` at runtime (for the studio command)
- `vite` externalized in tsup config to avoid bundling

## [0.26.1] — 2026-02-23

### Changed
- **All 10 subpackages published to npm under `@a-company` scope** — previously private `@atelier/*`, now public:
  - `@a-company/atelier-types` — TypeScript type definitions
  - `@a-company/atelier-math` — Interpolation engine (easing, lerp, spring, color)
  - `@a-company/atelier-schema` — Zod validation schemas
  - `@a-company/atelier-core` — Animation engine (delta resolution, builder API)
  - `@a-company/atelier-canvas` — Canvas 2D renderer and playback controller
  - `@a-company/atelier-studio` — Reusable editor widget
  - `@a-company/atelier-svg` — SVG renderer
  - `@a-company/atelier-lottie` — Lottie JSON exporter
  - `@a-company/atelier-react` — React integration (Animation component and hooks)
  - `@a-company/atelier-mcp` — MCP server for AI authoring
- Renamed all internal imports from `@atelier/*` to `@a-company/atelier-*`
- All subpackages versioned at `0.25.1` to match CLI release
- Added `publishConfig: { "access": "public" }` to all subpackages

## [0.26.0] — 2026-02-22

### Added
- **Spritesheet animation** — grid-based sprite atlas support for image layers
  - `SpritesheetConfig` on `ImageVisual` (columns, rows, frameCount, frameWidth, frameHeight)
  - `frameIndex` animatable property on image layers with step-easing for cell snapping
  - Canvas: 9-arg `drawImage` source-rect calculation from grid coordinates
  - SVG: nested `<svg viewBox>` with full sheet dimensions for correct cropping
  - `@atelier/schema` validation for spritesheet config (positive ints, required dimensions)
- **Source-rect cropping** — viewport cropping for texture atlases and camera pans
  - `sourceRect` on `ImageVisual` (x, y, width, height)
  - All four sourceRect fields independently animatable (`visual.image.sourceRect.x/y/width/height`)
  - Canvas: 9-arg `drawImage` with sourceRect coordinates
  - SVG: nested `<svg viewBox>` crop
- **Animatable visibility** — frame-precise show/hide via boolean midpoint snapping
  - `visible` property on layers with boolean delta support
  - Canvas: invisible layers skipped in render loop
  - SVG: invisible layers omitted from output
- **Image tinting** — color overlay via multiply compositing
  - `tint` property on layers (`{ color: string; amount: number }`)
  - Both `tint.color` (RGBA lerp) and `tint.amount` (linear lerp) are animatable
  - Canvas: offscreen multiply pipeline with `destination-in` alpha clipping
  - SVG: `<filter>` with `feFlood` + `feBlend mode="multiply"`
  - `atelier_set_tint` MCP tool for setting/removing tint
- **Ref layer sub-document composition** — embed one `.atelier` document inside another
  - `DocumentResolver` callback API: `(src: string) => AtelierDocument | undefined`
  - `RenderOptions` interface with `imageCache`, `documentResolver`, `maxRefDepth` (backward-compatible with old `imageCache?` arg)
  - `RefVisual` extended with `state?` and `frame?` fields
  - Canvas: recursive sub-document rendering with context scaling
  - SVG: nested `<svg>` elements with viewBox scaling
  - Cycle detection via visited-ref Set; max depth limiting (default 4)
  - Lottie: warns on ref/spritesheet/sourceRect/tint features (no native equivalent)
- 8 new animatable properties (27→35 total): `visual.image.sourceRect.x/y/width/height`, `visual.image.frameIndex`, `visible`, `tint.color`, `tint.amount`
- ~60 new tests across all 5 packages (core, canvas, svg, schema, mcp)
- Handoff doc for Pretend integration at `a-pretend/docs/ATELIER-INTEGRATION.md`

### Fixed
- Boolean interpolation now snaps at `t >= 0.5` (midpoint) instead of `t >= 1` (end), enabling frame-precise visibility control
- SVG spritesheet viewBox now uses full sheet pixel dimensions (`columns * frameWidth` × `rows * frameHeight`) instead of destination `eff.width/height`

## [0.25.1] — 2026-02-21

### Fixed
- 3 `.purpose` files with YAML syntax errors — `#`-prefixed component IDs in `packages/schema`, `packages/types`, and `packages/math` were parsed as YAML comments; now properly quoted
- 2 unregistered components in `packages/core/.purpose` — `state-machine` and `template-resolver` now use `#` prefix convention
- Root `.purpose` — MCP tool count updated from 27 to 52, CLI commands from 4 to 9, type count from 48 to 60+

### Added
- `packages/svg/.purpose` — 7 components (#svg-renderer, #svg-shapes, #svg-text, #svg-gradients, #svg-filters, #svg-clip, #svg-properties)
- `packages/lottie/.purpose` — 8 components (#lottie-exporter, #lottie-types, #lottie-map-layers, #lottie-map-shapes, #lottie-map-keyframes, #lottie-map-colors, #lottie-map-easing, #lottie-warnings)
- `packages/types/.purpose` — 6 missing type components (#shadow-types, #audio-types, #asset-types, #variable-types, #interaction-types, #preset-types)
- `packages/core/.purpose` — 2 missing engine components (#expression-evaluator, #audio-timing)
- Paradigm symbol count: 74 → 129 (125 components, 3 gates, 1 flow) across 11 .purpose files

## [0.25.0] — 2026-02-21

### Added
- `@atelier/mcp` — 4 new MCP tools (48→52 total) for performance analysis:
  - `atelier_profile` — profile frame resolution with timing breakdown, layer/delta/expression counts
  - `atelier_diff_frames` — compare two frames and return only changed properties per layer
  - `atelier_batch_preview` — resolve multiple frames at once (max 60) with aggregate timing
  - `atelier_complexity` — analyze document complexity: layers, deltas, expressions, interactions, hierarchy depth, animated properties
- ~11 new MCP tests (profile/diff/batch/complexity with timing, hierarchy, interactions)

## [0.24.0] — 2026-02-21

### Added
- `@atelier/mcp` — 2 new MCP tools (46→48 total) for composition/nesting:
  - `atelier_set_ref` — set the source reference on a ref-type layer (file path, URL, or in-memory document ID) with self-reference prevention
  - `atelier_resolve_refs` — check which ref layers resolve to valid in-memory documents with target info
- ~8 new MCP tests (ref set/resolve with in-memory resolution, self-reference prevention, error cases)

## [0.23.0] — 2026-02-21

### Added
- `@atelier/types` — `Interaction` type system: `Trigger` (click, hover, pointerdown, pointerup, timer, signal), `Action` (go-to-state, emit-signal, set-variable, toggle-visibility), `Interaction` interface with id/trigger/action/description
- `@atelier/types` — `interactions?: Interaction[]` on Layer interface
- `@atelier/schema` — `TriggerSchema`, `ActionSchema`, `InteractionSchema` with contextual validation (timer requires delay, signal requires signal name, go-to-state requires state, set-variable requires variable+value)
- `@atelier/schema` — `interactions` field on `LayerSchema`
- `@atelier/mcp` — 3 new MCP tools (43→46 total) for interaction management:
  - `atelier_add_interaction` — add a trigger-action binding to a layer with validation (state exists, target layer exists, timer has delay)
  - `atelier_list_interactions` — list all interactions across all layers or filtered by layer
  - `atelier_remove_interaction` — remove an interaction from a layer
- ~11 new MCP tests (interaction add/list/remove with validation)

## [0.22.0] — 2026-02-21

### Added
- `@atelier/mcp` — 3 new MCP tools (40→43 total) for variable management:
  - `atelier_add_variable` — define a template variable on a document
  - `atelier_list_variables` — list all variables with usage info (referenced vs unused, undeclared references)
  - `atelier_remove_variable` — remove a variable with warnings if still referenced
- `@a-company/atelier` — 1 new CLI command:
  - `atelier variables <file>` — list all variables in an .atelier file with usage info
- ~10 new MCP tests (variable add/list/remove with usage tracking)

## [0.21.0] — 2026-02-21

### Added
- `@atelier/mcp` — 3 new MCP tools (37→40 total) for asset management:
  - `atelier_add_asset` — register an external asset (image, SVG, font, animation, audio) on a document
  - `atelier_list_assets` — list all assets with usage info (which layers/states reference them)
  - `atelier_remove_asset` — remove an asset with warnings if still referenced by layers or state audio
- `@a-company/atelier` — 1 new CLI command:
  - `atelier assets <file>` — list all assets in an .atelier file with usage info
- ~9 new MCP tests (asset add/list/remove with usage tracking)

## [0.20.0] — 2026-02-21

### Added
- `@atelier/mcp` — 10 new MCP tools (27→37 total) for MCP + CLI parity with M7/M8 engine capabilities:
  - **Layer Effects** (5): `atelier_set_blend_mode` (16 blend modes + null clear), `atelier_set_shadow` (color/blur/offset + null remove), `atelier_set_motion_path` (path points/autoRotate + null remove), `atelier_set_clip_path` (rect/ellipse/path + null remove), `atelier_edit_visual` (edit text content/style, image src/assetId, shape/fill/stroke post-creation with type validation)
  - **State Config** (3): `atelier_set_audio` (audio track on state + null remove), `atelier_configure_transition` (state-to-state transitions with easing + null remove, validates target exists, rejects self-transition), `atelier_set_state_parent` (hierarchical state inheritance with cycle detection + null clear)
  - **Export** (2): `atelier_export_svg` (frame→SVG string via `@atelier/svg`), `atelier_export_lottie` (document→Lottie JSON via `@atelier/lottie` with warnings)
- `@a-company/atelier` — 2 new CLI commands:
  - `atelier export-svg <file>` — export a frame as SVG (`-s/--state`, `-f/--frame`, `-o/--output`, `--xml-declaration`)
  - `atelier export-lottie <file>` — export to Lottie JSON (`-s/--state`, `-o/--output`, warnings to stderr)
- `@a-company/atelier` — `atelier still` now supports `--format png` with `-o/--output` for PNG rendering via node-canvas (JSON remains default)
- ~28 new MCP tests (layer effects, state config, export tools, tool listing)
- ~6 new CLI tests (SVG export, Lottie export)

### Changed
- `@atelier/mcp` — `@atelier/svg` and `@atelier/lottie` added as dependencies
- `@a-company/atelier` — `@atelier/svg` and `@atelier/lottie` added as devDependencies

## [0.19.0] — 2026-02-20

### Added
- `@atelier/types` — `parent?: string` on State interface: enables hierarchical state inheritance where child states inherit deltas from parent states (child overrides win on same layer+property)
- `@atelier/types` — `StateTransitionConfig` interface: `duration` (frames) + `easing` for smooth crossfade transitions between states
- `@atelier/types` — `transitions?: Record<string, StateTransitionConfig>` on State interface
- `@atelier/schema` — `StateTransitionConfigSchema` validation; `parent` and `transitions` fields on `StateSchema`
- `@atelier/core` — Hierarchical state resolution: `resolveAncestorChain()` walks parent chain (with cycle detection), `collectDeltas()` merges ancestor deltas (child wins per layer+property)
- `@atelier/core` — State transition interpolation: `transitionTo()` with duration/easing, `isTransitioning()`, `getTransitionProgress()` for smooth crossfade blending
- `@atelier/core` — `blendResolvedFrames()`: frame-level blending for state transitions — lerps numeric properties, color-lerps hex values, snaps discrete values at t >= 0.5, fades in/out layers unique to source/target
- `@atelier/core` — Frame resolver accepts optional `overrideDeltas` parameter for hierarchical state resolution
- `@atelier/svg` — New package: SVG renderer for static frame export (thumbnails, SSR, static export)
  - `renderFrameSVG(doc, state, frame, opts?)` → SVG string with full visual fidelity
  - Shape mapping: rect→`<rect>` (with rounded corners), ellipse→`<ellipse>`, path→`<path>` (with bezier curves)
  - Fill/stroke rendering, linear/radial gradient `<defs>`, shadow `<filter>` (feDropShadow)
  - Clip path support, blend modes via CSS `mix-blend-mode`, image/text layers
  - Transform stack: translate, rotate, scale with anchor point support
  - Options: `xmlDeclaration`, `viewBox`, `indent` control
- `@atelier/lottie` — New package: Lottie JSON exporter (lossy, best-effort)
  - `exportToLottie(doc, opts?)` → `{ json: LottieAnimation; warnings: string[] }`
  - Full mapping: rect, ellipse, path shapes; solid/gradient fills; stroke; position/opacity/rotation animation
  - Easing mapping: linear, cubic-bezier (exact), presets (mapped), spring (approximated as cubic-bezier), step (hold keyframes)
  - Color mapping: hex/RGBA/HSLA → Lottie [r,g,b,a] 0–1 arrays
  - Text layer support (basic), image layer with asset references, blend mode mapping
  - Warnings for unsupported features: audio (dropped), expressions (dropped), shadows (dropped), motion paths, clip paths (partial)
- `@atelier/react` — New package: React integration for embedding Atelier animations
  - `<Animation>` component: renders to canvas with autoplay, loop, width/height, callbacks (onFrame, onComplete)
  - `useAnimation()` hook: play/pause/seek controls, currentFrame/isPlaying state, canvas ref binding
  - `useAnimationState()` hook: state machine controls for multi-state animations
  - `AnimationPlayer` class: requestAnimationFrame loop with frame timing, play/pause/seek/loop
  - Peer dependencies: React >= 18
- 22 new tests for hierarchical states and state transitions (core package)
- 26 new tests for SVG renderer
- 37 new tests for Lottie exporter
- 15 new tests for React integration (happy-dom + @testing-library/react)
- `examples/hierarchical-states.atelier` — Three-level state inheritance (idle → hover → active) with scale/opacity overrides
- `examples/state-transitions.atelier` — Day/night scene with smooth crossfade transition using cubic-bezier easing

## [0.18.0] — 2026-02-20

### Added
- `@atelier/types` — `BlendMode` type (16 Canvas 2D composite operations: multiply, screen, overlay, darken, lighten, color-dodge, color-burn, hard-light, soft-light, difference, exclusion, hue, saturation, color, luminosity)
- `@atelier/types` — `MotionPath` interface: path-based position animation with `points`, `closed`, `autoRotate`, `autoRotateOffset`
- `@atelier/types` — `motionPath.progress` animatable property (0–1, drives position along a motion path)
- `@atelier/types` — `clipPath?: Shape` on Layer — restricts rendering to within a shape (rect, ellipse, path)
- `@atelier/types` — 4 gradient animation properties: `visual.fill.angle`, `visual.fill.center.x`, `visual.fill.center.y`, `visual.fill.radius`
- `@atelier/math` — `evaluatePathAtProgress()`: arc-length parameterized path interpolation with tangent angle computation, cubic bezier segment evaluation, multi-segment support
- `@atelier/schema` — `BlendModeSchema`, `MotionPathSchema` validation schemas; `clipPath` on `LayerSchema`; all new animatable properties in `AnimatablePropertySchema`
- `@atelier/canvas` — Blend mode rendering via `ctx.globalCompositeOperation`; motion path position override and auto-rotation in `buildEffectiveLayer`
- `@atelier/canvas` — Clip path rendering: `applyClipPath()` supports rect (with rounded corners), ellipse, and bezier path clipping via `ctx.clip()`
- `@atelier/canvas` — Gradient animation: animated `angle` on linear gradients, animated `center.x`/`center.y`/`radius` on radial gradients
- `@atelier/canvas` — `globalCompositeOperation` and `clip()` added to `RenderContext` interface
- `@atelier/mcp` — All new animatable properties in delta and preset `AnimatablePropertyEnum`
- `examples/blend-modes.atelier` — Overlapping circles with multiply/screen blend modes
- `examples/motion-path.atelier` — Circle following a figure-eight bezier curve with auto-rotate
- `examples/clip-path.atelier` — Gradient rectangle clipped to ellipse with rotating angle
- `examples/gradient-animation.atelier` — Radial gradient with animated center and radius
- `@atelier/core` — Expression evaluator: safe recursive descent parser (no `eval()`), supports arithmetic (`+ - * / % **`), math functions (`sin cos abs floor ceil round sqrt min max pow clamp`), constants (`pi tau e`), context variables (`t progress frame duration`), comparisons (`< > <= >= == !=`), ternary (`cond ? a : b`)
- `@atelier/core` — Expression integration: `{ expr: "..." }` object form in delta `from`/`to` values, evaluated per-frame with animation context
- `examples/expression-wobble.atelier` — Sine/cosine oscillation using expression-driven position and scale
- `@atelier/types` — `Audio` interface: `src`, `offset`, `volume`, `loop`, `startFrame` for audio tracks on states
- `@atelier/types` — `audio` asset type added to `AssetType` union
- `@atelier/types` — `audio?: Audio` field on `State` interface
- `@atelier/schema` — `AudioSchema` validation (src required, volume 0–1, non-negative offset/startFrame)
- `@atelier/schema` — `"audio"` added to `AssetTypeSchema`
- `@atelier/core` — Audio timing utilities: `frameToTime()`, `timeToFrame()`, `computeAudioState()` (playback state at any frame), `computeAudioCues()` (start/end/loop cue points)
- `examples/audio-sync.atelier` — Pulsing circle synchronized to a looping beat track
- 8 new tests for path interpolation (math package): start/end/midpoint, tangent angles, bezier curves, multi-segment, clamping
- 21 new tests for expression evaluator (core package): arithmetic, precedence, power, unary, variables, constants, functions, comparisons, ternary, error handling, delta integration
- `@atelier/studio` — Easing curve editor: visual canvas-based easing curve graph with interactive cubic-bezier control point dragging
- `@atelier/studio` — Easing picker upgrade: shows curve preview for all easing types, parameter inputs for cubic-bezier (x1/y1/x2/y2), spring (mass/stiffness/damping), and step (steps/position)
- 12 new tests for audio timing (core package): frameToTime, timeToFrame, computeAudioState (basic, offset, volume, delayed start, loop, end), computeAudioCues

## [0.17.3] — 2026-02-20

### Changed
- Renamed repository and folder from `a-maker` to `a-atelier`
- Updated all `a-maker` references across project config, docs, and MCP configs
- Rebuilt Paradigm index files (scan-index, navigator, flow-index) with corrected paths
- `@atelier/cli` renamed to `@a-company/atelier` for npm publishing
- `@atelier/cli` tsup config: two-entry build bundles all `@atelier/*` internals via `noExternal` + MCP server entry from `../mcp/src/index.ts`
- All other packages (`types`, `math`, `schema`, `core`, `canvas`, `mcp`, `studio`) marked `"private": true`

### Added
- `atelier-mcp` binary in `@a-company/atelier` — runs the MCP server standalone
- `publishConfig: { "access": "public" }` and `prepublishOnly` script
- `yaml` added as runtime dependency (required external for ESM compatibility)
- Install via `npm i -g @a-company/atelier` provides both `atelier` CLI and `atelier-mcp` server

## [0.17.2] — 2026-02-20

### Changed
- `README.md` — Full overhaul: version 0.7.2 → 0.17.1, added `@atelier/studio` to packages table (8 total), added `render` CLI command, updated dependency graph, added version history rows for 0.8.0–0.17.1, added Documentation section linking all docs, removed stale test count
- `AGENTS.md` — Added Atelier overview section (what it is, 8 packages, key concepts) above Paradigm boilerplate
- Root `.purpose` — Restored Atelier-specific content: description, context notes, features (animation-engine, rendering, ai-authoring, studio, cli), component references to all 8 packages
- `docs/ai-agent-guide.md` — Updated animatable properties from 16 to 22 (added stroke.start/end, shadow.color/blur/offsetX/offsetY), added ecosystem section for studio and CLI render
- `packages/mcp/.purpose` — Fixed tool count: "25 tools" → "27 tools"

### Added
- `examples/hello-world.atelier` — Minimal example: 1 text layer, fade-in + slide-up
- `examples/easing-race.atelier` — 7 circles racing with different easing types
- `examples/glow-pulse.atelier` — Shadow animation with breathing glow effect
- `examples/traffic-light.atelier` — 3-state animation demonstrating the state machine pattern
- `docs/website-concept.md` — Atelier website page concept: keynote-energy scroll sequence, live canvas demos, technical rendering notes

## [0.17.1] — 2026-02-20

### Changed
- Paradigm config generalized: removed atelier-specific symbol mappings, set discipline to `auto`, added inline documentation comments
- Root `.purpose` reset to generic project template (atelier-specific components/flows/gates/signals removed)
- `CLAUDE.md` / `AGENTS.md` — removed atelier-specific descriptions, added Session Checkpoints section, updated `.purpose` directory paths, removed package-specific logging mappings
- `.paradigm/navigator.yaml` and `.paradigm/scan-index.json` rebuilt from updated `.purpose` files

### Added
- `.claude/hooks/` — Paradigm compliance hooks (post-write, pre-commit, stop)
- `.claude/settings.json` — Claude Code settings
- `.paradigm/flow-index.json` — flow index for `paradigm_flows_affected` queries
- `paradigm_session_checkpoint` documented in AGENTS.md tool table

## [0.17.0] — 2026-02-15

### Added
- `@atelier/studio` — Browser-based Export button in toolbar with modal dialog (format picker, progress bar, download link)
- `@atelier/studio` — MP4 export via WebCodecs `VideoEncoder` + `mp4-muxer` (dynamic import, H.264, 5Mbps)
- `@atelier/studio` — WebM export via WebCodecs VP9 + `webm-muxer` with alpha channel support for transparent video assets; codec fallback chain (VP9+alpha → VP9 → VP8)
- `@atelier/studio` — Built-in GIF89a encoder (~250 lines, zero dependencies): popularity-based color quantization with full 15-bit LUT, numeric hash-trie LZW compression
- `@atelier/studio` — GIF accumulated-time rounding for correct playback tempo across all fps values; frame skipping for high-fps documents (≥34fps) with 3cs minimum delay to avoid browser clamping
- `@atelier/studio` — `VideoEncoder.isConfigSupported()` pre-validation with clear error messages; managed encoder wrapper with async error capture and backpressure (`encodeQueueSize`) draining
- `@atelier/studio` — Public API: `exportDocument()`, `supportsWebCodecs()`, `supportsWebM()`, `supportsGifExport()`, `ExportFormat`, `ExportOptions`, `ExportResult`
- `@atelier/studio` — `CanvasPanel.getCanvas()`, `getImageCache()`, `pause()` public accessors
- `@atelier/studio` — 8 new tests: GIF encoder (header, multi-frame, empty), capability checks (WebCodecs, WebM, GIF)
- Dependencies: `mp4-muxer`, `webm-muxer` added to `@atelier/studio`

## [0.16.0] — 2026-02-15

### Added
- `@atelier/cli` — `atelier render <file>` command: renders animations to MP4 or GIF via FFmpeg
  - Core render pipeline (`render-pipeline.ts`): frame loop with backpressure handling, FFmpeg spawning, image pre-loading via node-canvas `loadImage`
  - Commander wrapper (`render.ts`): `-o/--output`, `-f/--format` (mp4|gif), `-s/--state` options with progress display and ETA
  - Validates H.264 even-dimension requirement, graceful errors for missing FFmpeg / missing `canvas` package
  - `canvas` added as optional peer dependency (`>=2.0.0`)
  - Public API exports: `renderCommand`, `renderDocument`, `buildFfmpegArgs`, `checkFfmpeg`
  - Tests for `buildFfmpegArgs` (MP4 + GIF arg validation) and `checkFfmpeg`

## [0.15.0] — 2026-02-15

### Added
- `@atelier/studio` — Undo/redo system: snapshot-based `History` class (50-entry max) with `Cmd+Z` / `Cmd+Shift+Z` keyboard shortcuts and toolbar buttons
- `@atelier/canvas` — Group layer parent transform inheritance: child layers with `parentId` now accumulate ancestor translate/rotate/scale via `applyAncestorTransforms()` walk
- `@atelier/canvas` — Ref layer placeholder renderer: dashed outline rectangle with "REF: {src}" label text
- `@atelier/canvas` — Asset-to-src resolution: image layers with `assetId` and no `src` resolve from `doc.assets` before rendering
- `@atelier/studio` — Image visual section in property panel: Asset ID input, Src URL input, "Use Asset" button for `doc.assets` resolution
- `@atelier/studio` — Test suite: 21 tests (vitest + happy-dom) covering History, NumberInput, ColorPicker, SliderInput, SelectInput, LayerPanel, PropertyPanel
- `@atelier/canvas` — `maxWidth` optional parameter added to `RenderContext.fillText()` signature
- `@atelier/canvas` — `renderRef` exported from package index

## [0.14.0] — 2026-02-14

### Added
- `@atelier/types` + `@atelier/schema` — `Shadow` interface and `ShadowSchema` (color, blur, offsetX, offsetY) as an optional layer-level property
- `@atelier/types` + `@atelier/schema` — 4 new animatable properties: `shadow.color`, `shadow.blur`, `shadow.offsetX`, `shadow.offsetY`
- `@atelier/canvas` — Shadow rendering via Canvas 2D `shadowColor`/`shadowBlur`/`shadowOffsetX`/`shadowOffsetY`, resolved from layer defaults and animated computed properties
- `@atelier/canvas` — `drawImage` added to `RenderContext` interface; new `ImageCache` (browser-agnostic with injectable `createImage` factory) and `renderImage()` renderer for image layers
- `@atelier/types` + `@atelier/schema` — `src?: string` field on `ImageVisual` for direct URL / data-URL rendering
- `@atelier/studio` — Shadow section in property panel: color picker, blur slider (0–50), offset X/Y inputs, add/remove shadow buttons
- `@atelier/studio` — Keyboard shortcuts: Space (play/pause), ArrowLeft/Right (frame step), Delete/Backspace (remove selected layer)
- `@atelier/studio` — Path point editing in property panel for `PathShape`: per-point X/Y inputs, remove button, closed toggle, add point button
- `@atelier/studio` — Image layer rendering via `ImageCache` integration in canvas panel
- `@atelier/studio` — Shadow animatable properties in delta panel with proper defaults and configs
- `@atelier/mcp` — 4 shadow values added to `AnimatablePropertyEnum` for delta tools
- `@atelier/showcase` — "Glow Pulse" example: circle with animated `shadow.blur` (5→30→5) and `shadow.color` (blue→purple→blue)

## [0.13.0] — 2026-02-14

### Added
- `@atelier/types` + `@atelier/schema` — `strokeStart` (0–1) and `strokeEnd` (0–1) optional fields on `Stroke` interface and `StrokeSchema`
- `@atelier/types` + `@atelier/schema` — `visual.stroke.start` and `visual.stroke.end` added to `AnimatableProperty` union and `AnimatablePropertySchema` enum
- `@atelier/canvas` — Stroke trim rendering via `setLineDash` + `lineDashOffset` simulation in `applyStroke()`
  - Per-shape perimeter helpers: `rectPerimeter`, `ellipsePerimeter` (Ramanujan), `pathPerimeter` (with bezier chord approximation)
  - Trim overrides existing dash pattern when `strokeStart !== 0` or `strokeEnd !== 1`
- `@atelier/canvas` — `lineDashOffset` added to `RenderContext` interface
- `@atelier/canvas` — `buildEffectiveVisual` resolves animated `visual.stroke.start` / `visual.stroke.end` properties
- `@atelier/studio` — Start/End sliders (0–1, step 0.01) in property panel stroke section
- `@atelier/studio` — `visual.stroke.start` and `visual.stroke.end` in delta panel animatable properties with slider controls
- `@atelier/mcp` — `visual.stroke.start` and `visual.stroke.end` in `AnimatablePropertyEnum` for delta tools
- `@atelier/showcase` — "Stroke Trim" example: staggered draw-on and wipe-away across circle, rect, and star path shapes

### Fixed
- `@atelier/core` — Hex color interpolation now lerps through RGBA space instead of snapping between values (fixes Color Shift and all `visual.fill.color` / `visual.stroke.color` animations)
- `@atelier/studio` — Layer panel scroll position no longer resets when selecting a layer
- `@atelier/studio` — Selected layer highlight now uses accent left border + stronger background for better visibility

## [0.12.0] — 2026-02-14

### Added
- `@atelier/types` + `@atelier/schema` — Optional `name?: string` field on `Delta` type and `DeltaSchema`
- `@atelier/studio` — Dual-thumb range slider (`#range-slider`) for visualizing and editing delta frame ranges
  - Two overlaid native `<input type="range">` elements with filled accent track between thumbs
  - Bidirectional sync: slider updates number inputs and vice versa
  - `max` bound to animation duration
- `@atelier/studio` — Optional delta naming: text input in editor, name shown in collapsed header before property label
- `@atelier/studio` — Sort button (`↕ Sort`) in delta panel title row — orders deltas by start frame ascending
- `@atelier/studio` — Mini timeline bar in collapsed delta view — non-interactive accent segment showing frame range position relative to animation duration

## [0.11.0] — 2026-02-14

### Added
- `@atelier/studio` — Drag-to-reorder for layers and deltas
  - Shared `enableDragReorder()` utility (`#drag-reorder`) using HTML5 Drag and Drop API
  - Grip handle (`☰`) on each layer item and delta header, hidden by default, fades in on hover
  - Accent-colored drop indicator line (`box-shadow`) shows above/below target
  - Dragged item reduces opacity; handle-only activation prevents accidental drags
  - `MutationObserver` re-binds handles after each re-render; `AbortController` for clean teardown
  - Layer reordering splices `doc.layers` array directly (affects Z-order / painters algorithm)
  - Delta reordering maps filtered per-layer indices back to absolute positions in `state.deltas` flat array

## [0.10.0] — 2026-02-14

### Added
- `@atelier/studio` — Inline delta editor: clicking a delta header expands an editor with property-matched controls
  - `SliderInput` for opacity (0–1), `ColorPicker` for fill/stroke/style colors, `NumberInput` for position/size/rotation/scale
  - Property dropdown to change animated property (resets from/to to sensible defaults)
  - `EasingPicker` for easing selection, dual `NumberInput` for frame range
  - Only one delta expanded at a time; new deltas auto-expand for immediate editing
  - All edits mutate delta directly and fire `onDeltaChange()` for live canvas updates
  - Added `anchorPoint.x` / `anchorPoint.y` to animatable property list

## [0.9.0] — 2026-02-14

### Changed
- `@atelier/studio` — Side-by-side layout: canvas always visible on left, tabbed right panel (YAML / Editor)
  - Replaced three-way view toggle (`preview` | `yaml` | `editor`) with two-tab right panel (`yaml` | `editor`)
  - `StudioView` type replaced by `RightTab`; `initialView` option replaced by `initialTab`
  - Editor tab shows layers list (top) and property inspector (bottom) in a single right column
- `apps/showcase` — Simplified to always embed studio widget; removed standalone preview mode and view-toggle buttons
- `@atelier/studio` — CSS now bundled via tsup and explicitly imported (`@atelier/studio/styles.css`)

### Fixed
- `@atelier/studio` — CSS was not included in build output (`dist/styles.css` never existed); added `import "./styles.css"` to source and updated package.json export to `dist/index.css`

## [0.8.0] — 2026-02-14

### Added
- `@atelier/studio` — New reusable editor widget package with three view modes:
  - **Preview**: Canvas playback with play/pause/scrub controls
  - **YAML**: Read-only syntax-highlighted YAML viewer with copy-to-clipboard
  - **Editor**: Three-panel layout (layer sidebar | canvas | property inspector)
- Studio panels: `#canvas-panel`, `#layer-panel`, `#property-panel`, `#delta-panel`, `#yaml-panel`
- Reusable controls: `#number-input`, `#color-picker`, `#select-input`, `#slider-input`, `#easing-picker`
- Editor features: add/remove layers, toggle visibility, edit position/size/transform/visual properties, add/remove deltas, state selector for multi-state documents, reset button
- `apps/showcase` — View toggle buttons (Preview / YAML / Editor) in header to embed the studio widget per example
- `docs/getting-started.md` — "See It In Action" section with showcase run instructions

## [0.7.3] — 2026-02-14

### Added
- 22-document documentation suite:
  - **Foundation**: `README.md` (rewrite), `docs/format-spec.md`, `docs/architecture.md`
  - **Package READMEs**: types, math, schema, core, canvas, mcp, cli
  - **App READMEs**: playground, showcase
  - **Deep Reference**: `docs/mcp-reference.md`, `docs/builder-guide.md`, `docs/state-machine-guide.md`, `docs/rendering-pipeline.md`
  - **Guides**: `docs/getting-started.md`, `docs/examples.md`, `docs/contributing.md`, `docs/design-decisions.md`, `docs/glossary.md`, `docs/ai-agent-guide.md`

## [0.7.2] — 2026-02-14

### Changed
- `apps/showcase` — Restyle with Cormorant Garamond font and editorial color palette (Deep Charcoal, Paper White, Terracotta, Instructional Blue) across both themes and all 19 examples

### Fixed
- `@atelier/canvas` — Text layers with `textAlign: "center"` or `"right"` now render correctly within their bounding box. Previously, Canvas 2D alignment anchored at local origin (0,0), pushing right-aligned text off the left edge of the canvas.

## [0.7.1] — 2026-02-14

### Fixed
- `@atelier/core` — Properties no longer revert after a delta's range ends. `resolvePropertyAtFrame` now holds the `to` value of the most recently completed delta, preventing layers from disappearing after their animations finish.

## [0.7.0] — 2026-02-14

### Added
- `apps/showcase` — Interactive animation catalog with 19 examples across 8 categories:
  - **Shapes** (3): primitives, path drawing, animated corner radius
  - **Easing** (2): easing race (7 types side-by-side), bounce vs spring comparison
  - **Motion** (3): slide, spin (720deg), scale pulse
  - **Styles** (3): gradient reveal, animated stroke width, color cycling
  - **Composition** (2): staggered entrance, multi-phase choreography
  - **Presets** (2): fade-in preset, slide-up preset via `expandPreset()`
  - **Templates** (2): branded title card with variables, notification banner
  - **States** (2): intro/outro states, traffic light state machine
- Two themes: **Minimal** (monospace, monochrome) and **Branded** (Inter, red accent, glow effects)
- Theme toggle, sidebar navigation, play/pause/scrub controls, keyboard shortcuts
- All examples use consistent 600x400 canvas at 60fps

## [0.6.0] — 2026-02-14

### Added
- `@atelier/core` — State machine and template system:
  - `StateMachine` class: tick-based playback, state transitions with history, seek/reset, playThrough
  - `instantiateTemplate()`: deep substitution of `{{variableName}}` patterns with type preservation
  - `findTemplateVariables()`: scans document tree for template variable references
- `@atelier/mcp` — 2 new template tools (27 total):
  - `atelier_instantiate_template`: creates new document from template + bindings
  - `atelier_find_variables`: scans document for declared, referenced, and undeclared variables
- 28 new tests: 21 core (state machine + templates), 7 MCP (181 total across workspace)

## [0.5.0] — 2026-02-14

### Added
- `@atelier/cli` — CLI tool with 3 commands:
  - `atelier validate <file>` — schema validation + delta overlap detection
  - `atelier info <file>` — document summary (canvas, layers, states, presets)
  - `atelier still <file> --state <name> --frame <N>` — resolve frame to JSON
- `apps/playground` — Vite dev app with canvas playback:
  - Demo animation using DocumentBuilder (4 layers, 7 deltas, easing)
  - Player class with play/pause/seek/loop via requestAnimationFrame
  - Dark theme UI with scrubber, frame counter, and keyboard controls
- 13 new CLI tests (146 total across workspace)
- `packages/cli/.purpose` with 3 component symbols

## [0.4.0] — 2026-02-14

### Added
- `@atelier/mcp` — MCP server with 25 tools across 7 categories:
  - **Document** (5): `atelier_create`, `atelier_info`, `atelier_load`, `atelier_export`, `atelier_list`
  - **Layer** (5): `atelier_add_layer`, `atelier_edit_layer`, `atelier_remove_layer`, `atelier_list_layers`, `atelier_reorder`
  - **Shape** (3): `atelier_set_shape`, `atelier_set_fill`, `atelier_set_stroke`
  - **State** (4): `atelier_add_state`, `atelier_edit_state`, `atelier_remove_state`, `atelier_list_states`
  - **Delta** (4): `atelier_add_delta`, `atelier_edit_delta`, `atelier_remove_delta`, `atelier_apply_preset`
  - **Preset** (2): `atelier_define_preset`, `atelier_list_presets`
  - **Preview** (2): `atelier_validate`, `atelier_preview`
- In-memory `DocumentStore` for session-scoped animation accumulation
- Structured error responses with AI-readable Zod validation feedback
- StdioServerTransport for CLI usage as MCP server binary
- 43 new tests including full end-to-end workflow (136 total across workspace)
- `packages/mcp/.purpose` with 8 component symbols

## [0.3.0] — 2026-02-14

### Added
- `@atelier/canvas` — Canvas 2D renderer with 6 modules:
  - `renderFrame(ctx, resolvedFrame, doc)` — main entry, clears canvas, iterates layers (painters algorithm), applies transform stack
  - `renderShape()` — rect (with cornerRadius/roundRect fallback), ellipse, path (with bezier curves)
  - `renderText()` — text rendering with font string building and color
  - `buildEffectiveLayer()` — merges computed animation properties over layer defaults, resolves percentage units
  - `colorToCSS()` / `applyFill()` / `applyStroke()` — solid color + linear/radial gradient support, dash patterns
  - `RenderContext` interface — minimal Canvas 2D subset, avoids DOM lib dependency
- 13 new tests for canvas (93 total across workspace)
- `packages/canvas/.purpose` with 5 component symbols

## [0.2.0] — 2026-02-13

### Added
- `@atelier/core` — animation engine with 7 modules:
  - `resolveFrame(doc, stateName, frame)` — full frame resolution, computes all layer states
  - `resolveDeltaValue()` — per-property interpolation with easing
  - `resolveEasing()` — bridges type definitions to executable math functions
  - `DocumentBuilder` — fluent API for constructing documents with live validation
  - `validateNoOverlap()` / `validateAllDeltas()` — delta overlap detection (^no-overlap gate)
  - `resolveUnit()` — percentage-to-pixel conversion
  - `expandPreset()` — expands preset definitions into concrete deltas
- 35 new tests for core (80 total across workspace)

## [0.1.0] — 2026-02-13

### Added
- `@atelier/types` — 44 type definitions across 12 modules: document, layer, delta, state, preset, variable, asset, canvas, shapes, colors, easing, coordinates/units
- `@atelier/math` — pure interpolation engine: linear/cubic-bezier/ease-in-out/step easing, spring physics solver (underdamped/critically/overdamped), numeric lerp, color interpolation (RGB + HSL with shortest hue path)
- `@atelier/schema` — Zod validation schemas mirroring all types, `validateDocument()`/`validateLayer()`/`validateDelta()` with AI-readable errors, YAML parse (`parseAtelier`) and serialize (`serializeAtelier`) with roundtrip support
- Per-package `.purpose` files for types, math, schema
- Paradigm wisdom: decisions 001 (YAML format), 002 (external state management), 003 (no-overlap delta validation)

## [0.0.1] — 2026-02-13

### Added
- Monorepo scaffold with pnpm workspaces and Turborepo
- 7 packages: `@atelier/types`, `@atelier/math`, `@atelier/schema`, `@atelier/core`, `@atelier/canvas`, `@atelier/mcp`, `@atelier/cli`
- 1 app: `@atelier/playground` (Vite dev app)
- tsup build (ESM + CJS + DTS dual output) for all packages
- vitest test runner with placeholder tests
- TypeScript strict mode via shared `tsconfig.base.json`
- Paradigm framework configuration (`.paradigm/config.yaml`, root `.purpose`)
