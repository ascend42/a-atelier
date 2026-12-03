# Look questions per piece

Asked inside a piece's recipe (SKILL.md §2d), only for pieces the
creator kept on the map. There's no fixed board order: ask a piece's
questions when that piece's recipe is done. Goals and pieces replace the
old series-intent and platform-mix boards (§2a–b).

Options are written per series — the axes below are prompts, not a
menu. For a generated or mixed piece, options show only what its F1
answer allows; generated zones are hatched in references, never
generated without a quoted, approved run.

Each question: **asked for** (the piece), **owner**, **asks**,
**facets** (mix & match units), **writes** (into `series-kit.yaml`),
**reference** (quick / deep).

## recording-spec — Patrick + Lux
- **Asked for:** once, if any kept piece is cut from footage
- **Asks:** What do we capture so every downstream piece works?
- **Facets:** camera angles · framing (vertical-crop safe zone) · B-roll list · thumbnail-face moments · audio (per-speaker tracks, mic) · resolution/frame rate
- **Writes:** `recording_spec`
- **Reference:** quick frame guides over a real frame · deep 16:9 / 9:16 / 1:1 crops of a real clip side by side

## intro-card — Lux
- **Asked for:** a long-form piece with an opening card
- **Asks:** How does every episode open?
- **Facets:** length (2–8 s) · motion style (curve family and timing from `reference/motion.md`) · logo treatment · episode-number/title treatment · music sting
- **Writes:** `templates.intro`, `tokens.motion`
- **Reference:** quick key frames · deep rendered clips with the real logo/name

## end-card — Lux
- **Asked for:** a long-form piece that closes with a card or end screen
- **Asks:** How does every episode close and hand off?
- **Facets:** length · CTA · YouTube end-screen layout (element zones) · next-episode tease · end hold (0.6–1.4 s unless the platform's end screen needs longer)
- **Writes:** `templates.end_card`
- **Reference:** quick frame with end-screen zones overlaid · deep rendered clip

## thumbnail — Lux + Quill
- **Asked for:** a thumbnail piece (or episode art)
- **Asks:** What does every thumbnail look like?
- **Facets:** face (expression, crop) · text (words max, type, placement) · color/background · guest treatment · series branding · for a mix: where the generated part sits
- **Writes:** `templates.thumbnail`, rule `thumbnail-text-max`
- **Reference:** quick mockups from real frames at feed size · deep feed size + mobile size + next to the creator's reference channels

## lower-thirds — Lux
- **Asked for:** a video piece that names speakers or guests on screen
- **Asks:** How are speakers and guests identified on screen?
- **Facets:** position · type · motion · duration
- **Writes:** `templates.lower_third`
- **Reference:** quick still over a real frame · deep rendered on a real clip

## short-form — Patrick + Quill + Lux
- **Asked for:** a shorts/clips piece
- **Asks:** What makes a short from this show, and how is it cut?
- **Facets:** clip length · hook style (cold open / question / claim) · framing (center crop / split speaker / dynamic reframe) · pacing (jump cuts, zooms) · per-episode count
- **Writes:** `shorts.*`
- **Reference:** quick storyboard frames · deep one real moment cut per option (9:16)

## captions — Lux
- **Asked for:** any video piece with captions
- **Asks:** What do captions look like on long-form and shorts?
- **Facets:** words per line · emphasis (keyword highlight) · type · position (inside UI safe zones) · burned-in vs. native
- **Writes:** `captions.*`
- **Reference:** quick still · deep over a real clip with each platform's UI overlay

## titles-descriptions — Quill
- **Asked for:** a piece published with a title and description
- **Asks:** How do we title and describe episodes?
- **Facets:** title formula · length (front-loaded) · description structure · links block · hashtags/tags
- **Writes:** `copy.title`, `copy.description` templates
- **Reference:** a real episode written per option with truncation previews (search, feed, mobile)

## chapters-show-notes — Quill
- **Asked for:** a long-form or podcast piece with chapters or show notes
- **Asks:** How are chapters and show notes written?
- **Facets:** chapter granularity · naming style · show-notes length · timestamps · guest links
- **Writes:** `copy.chapters`, `copy.show_notes`
- **Reference:** a real episode in each format

## social-newsletter — Quill
- **Asked for:** a social post or newsletter piece
- **Asks:** How does the show talk on LinkedIn / X and in the newsletter?
- **Facets:** voice · length · structure · CTA · newsletter shape (recap / essay / key takeaways)
- **Writes:** `copy.social.*`, `copy.newsletter`
- **Reference:** one episode's posts + newsletter intro per option

## quote-cards — Lux + Quill
- **Asked for:** a quote-card piece
- **Asks:** What do pull-quote graphics look like?
- **Facets:** layout · type · photo vs. text-only · sizes (feed 1:1 / 4:5, story 9:16) · for a mix: what the generated part is
- **Writes:** `templates.quote_card`
- **Reference:** real quotes rendered per option at each size

## guest-kit — Patrick
- **Asked for:** a guest-kit piece
- **Asks:** What do guests get to share?
- **Facets:** clips (count, which) · quote cards · copy (suggested post) · delivery (folder / link / email draft)
- **Writes:** the guest-kit piece's recipe (`pieces[].recipe`) and its contents
- **Reference:** the kit contents for one real episode
