# Anthropic Certification Trainer

A self-contained study app for the five Anthropic Claude certifications. Open
`app/index.html` in a browser — no install, no server, no build step. Progress
saves to browser localStorage, so use the same browser each time.

The repo root `index.html` is a project overview page, not the app.

> **Unofficial.** This is an independent study aid. It is not affiliated with,
> endorsed by, or sponsored by Anthropic. “Claude”, “Anthropic” and the
> certification names are trademarks of their respective owner. The
> questions and notes here are original work written against the publicly
> available exam guides. No exam content is reproduced. See [Sources](#sources).

**Sharing it with someone?** Send them the
[latest release download](https://github.com/cjsharp1/anthropic-certification-trainer/releases/latest/download/anthropic-certification-trainer.html),
or run `node tools/build.js` and send the single file it writes to `dist/`. See
[Sharing](#sharing) below.

## Certifications covered

Listed in the order the official guides' recommended experience implies.
**No exam has prerequisites** — every guide states that explicitly, so this is a
readiness progression, not a required sequence.

| Level | Code | Certification | Items | Fee | Recommended experience |
|---|---|---|---|---|---|
| 1 | **CCAO-F** | Associate — Foundations | 70 | $99 | None |
| 2 | **CCDV-F** | Developer — Foundations | 70 | $125 | 1-5 yrs SWE, 6+ months Claude |
| 2 | **CCAR-F** | Architect — Foundations | 60 | $125 | 6+ months Claude (API/SDK/Code/MCP) |
| 3 | **CCAR-P** | Architect — Professional | 70 | $175 | 3+ yrs systems architecture |
| 3 | **CCDV-P** | Developer — Professional | 70 | $175 | Senior engineers operating Claude in production |

**These are the exams from 2026-12-07.** That day CCAO-F, CCDV-F and CCAR-P
moved to revised guides (v1.1) and CCDV-P was introduced; CCAR-F kept its
guide. The trainer follows the new blueprints only. The four 70-item exams
score 60 items and carry 10 unidentified trial items; practice papers here use
all 70 and score every one.

Developer and Architect Foundations are siblings rather than a sequence: they
overlap heavily (38 bank questions count toward both), so studying one advances
the other. CCDV-P treats the CCDV-F scope as assumed knowledge and moves on to
operating Claude systems in production.

> **Scope.** **CCAR-F (Architect — Foundations)** has the largest exam
> simulation and the most mileage. Every certification now has a simulation bank of at
> least 300 questions, notes and flashcards for every domain, and enough held-out
> questions for a full paper. Material for the new Dec 7 blueprints was
> written in December 2026 and has had less real-world use than CCAR-F's.

All five: 120 minutes, scaled 100-1000, **720 to pass**, 12-month validity.
Credentials expire after 12 months; on-time renewal is a free non-proctored
assessment, but a lapsed credential means retaking the full exam at full fee.

Every certification has more held-out questions than the real exam has items,
so a full-length paper draws a fresh selection each time. The app caps at pool
size rather than repeating questions within one session.

## What it does

**Study plan.** Sequences each domain through read → drill cards → quiz → build,
ordered by how much unearned exam weight the domain still carries. The heaviest
gap is always at the top, and mastered domains sink. Each step is a button that
goes straight to the thing.

**Study notes.** Concept-first explanations covering **100% of exam weight for
all five certifications** (34 domains, ~600 minutes of reading). These teach the
reasoning the scenario questions test rather than listing facts. Each note
layers its content so you can read it at three depths:

- **Takeaways** — 450 pulled-out conclusions across the notes, highlighted
  inline and collected in a list at the top of each domain. Once you've marked
  a domain read, that list opens by default, so re-review is a 30-second scan
  rather than a re-read.
- **Prose, tables and traps** — the full explanation, with comparison tables,
  a "watch for" callout on each trap, and "On the exam" notes saying how a
  point actually gets tested.
- **"Why this works"** — collapsed by default. Mechanism and background for a
  second pass: why caching misses on a prepended block, why the model repeats
  a tool call, why a prompt can't be a guarantee.

Each note also ends with an "easily confused" section pairing the concepts the
exams deliberately conflate, and self-check prompts to answer before quizzing.

**Flashcards.** 462 atomic facts with Leitner spacing across five boxes — got it
promotes, missed resets to box 1 and is due again immediately. Box 5 is
effectively retired at 21 days. For the recall-level facts that benefit from
repetition rather than re-reading.

**Quizzing.** Quick quiz (10), weak-area drill and per-domain drill. Questions
are multiple-choice and multiple-response, matching the exam format. Every
question explains why the wrong options are wrong, not just which one is right.

For **CCAR-F** these three sit alongside the Exam Simulation, which is now the
only full-length sitting: the recall-based "Full-length practice" and "Timed
mock" are retired there, and the quick quiz draws from the held-out pool as
well as the drill pool, since there is no longer a recall sitting to reserve it
for. The hard tier has moved into the simulation bank, where its long scenario
questions get a per-option explanation instead of one shared note.

**CCDV-F**, **CCAO-F**, **CCDV-P** and **CCAR-P** have a simulation too, and
their full-length recall modes retire the same way. Their hard
tiers stay: those simulations were written fresh and hold none of those
questions, so the exam's `sim` block in `data-exams.js` says whether a
simulation absorbed the hard tier (`hardInSim`, CCAR-F only).

CCAR-P gained its simulation bank on 2026-12-01, so its full-length recall
modes retired too; its hard tier stays a drill mode. Nothing in the
saved progress of any certification is affected.

Right-click an option to rule it out, and right-click again to restore it — the
same elimination the real exam offers, and the natural way to work a question
where two of four options would both work. A ruled-out option is only greyed
and struck through, never disabled, so you can still pick it if you change your
mind. Marks clear once the answer is revealed and are never saved between
sessions. On a keyboard, focus an option and press X.

**Exam Simulation.** Each exam's paper is described by a `sim` block in
`data-exams.js`, so the two banks share one engine.

**CCAR-F.** A separate bank of 303 scenario questions, kept
apart from the fact-recall drills because it is a different kind of exam. A
sitting draws 4 of the 6 documented scenarios and asks 15 questions on each —
60 questions in 120 minutes, single-select, long plain-prose stems where two
options often work and one is best. Scenario context is shown at the head of
each block.

**CCDV-F, CCAO-F, CCDV-P and CCAR-P.** 300 questions each, like CCAR-F's
bank, split across domains by blueprint weight so every domain holds about
four papers' worth. Every question added on 2026-12-01 was answered blind by a
second reviewer and its facts re-checked against the documentation before it
shipped. CCDV-F's bank has since been reworked: on 2026-12-04 it gained 98 questions drafted
from the notebooks of
[anthropic-notebook-lab](https://github.com/cjsharp1/anthropic-notebook-lab)
and reviewed against the documentation (not yet answered blind), and on
2026-12-21 a rework archived 101 and added 33 written for the gaps the real
exam stresses, each checked against current documentation. The bank is now
single-select throughout, as the real exam is.

**CCDV-F.** Drawn to the real exam's format: 70
single-select questions in 120 minutes, in runs of 4 to 10 under short
company setups (a company, what it builds, your role and its stack), each
domain still giving its blueprint share (largest-remainder rounding of
weight × 70). The guide names no scenarios, so the 28 setups are our own
fictional companies; a switch on the start screen draws mixed questions
instead. Many questions show an exhibit — Python, a stream, a config file
or a trace — under the stem, and every explanation links the study-note
section it relies on. Results lead with percent correct by
domain, as the real CCDV-F score report does, then by the guide's 24
sub-skills.

**CCAO-F.** Built the same way as CCDV-F's for a
70-item paper across the guide's six domains, with results by domain and then
by its 21 sub-skills. The guide weights only domains, so the sub-skills carry
no weight of their own.

**CCDV-P.** A 70-item paper across eight domains, with
multiple-response items and exhibits (traces, usage data, alert and eval
configs, hook scripts), and results by domain and then by the guide's 25
sub-skills.

**CCAR-P.** A 70-item paper across seven domains, with multiple-response
items and exhibits (draft SLAs, ADR excerpts, handoff checklists, traces), and
results by domain and then by the guide's 39 sub-skills.

Sub-skills that a guide revision retired keep their names in saved results,
so a sitting from before 2026-12-07 still reads correctly in the history.

Run it timed with no feedback until you submit, or in practice mode with
feedback after each answer: why your option falls short, why the best one wins,
the tiebreaker principle that separates them, the rationale, source links, and
a callout where the live product has moved on since the exam guide.

The start screen also carries a tiebreaker guide: the principles that
recur across the bank, each with how to spot it, what the runner-up usually
looks like, and an original worked example, plus a table of familiar symptoms
and the fix the exam expects first. The same guide is in
[docs/TIEBREAKERS.md](docs/TIEBREAKERS.md), generated from
`src/data/data-tiebreakers.js` with `npm run docs:tiebreakers`.

Results come back the way the real score report does — percent correct per test
objective — plus breakdowns by domain and scenario, and a history table showing
each objective across attempts. Every past attempt on the start screen can be
reopened to its results, and the missed-question review lists each question's
four options in the order you saw them, with your answer and the best answer
marked, before the explanations. There is also a drill that takes any set of
objectives you tick. Scaled-score figures are labelled as approximations: the
real exam weights by item difficulty, which can't be reproduced from outside.

Every scenario holds at least 29 questions, so a sitting always draws a full
4 x 15 paper with no top-up and no two sittings repeat the same selection. The
honest-shortfall machinery is still there: if a future selection leaves a
scenario short, the extras appear in their own block and the count is stated on
the start screen and in the results, rather than being passed off as part of a
scenario.

Every one of the 37 score-report objectives has at least 8 questions behind it,
so the objective breakdown has no blank rows and no thin ones, and the
weak-objective drill can take any combination you tick. Section 12 of
`tests/sim-test.js` enforces that floor.

**Weak-area tracking.** Four mechanisms feed it:

- *Mastery scoring* — weighted toward recent answers, so improvement shows and
  old mistakes fade.
- *Confidence rating* — after each answer you mark Confident / Unsure / Guessed.
  A correct-but-guessed answer scores 0.45 instead of 1.0, so luck doesn't read
  as knowledge. Confidently wrong scores below zero, because a believed-false
  fact is worse than a known gap.
- *Manual flags* — flag any domain as "needs work" yourself, for things the app
  can't observe (something you read, a lab that went badly).
- *Spaced repetition* — questions you missed resurface sooner; mastered ones
  recede. Unseen questions come first, and nothing repeats until the pool is
  exhausted.

**Readiness estimate.** A projected scaled score per exam, weighted by real
domain weights, shown against the 720 pass mark. It only counts domains you've
actually attempted, and coverage is reported separately so a high score on 10%
of the bank doesn't read as ready.

**Question exposure.** On the Analytics page, one chart per question pool
showing how many questions have come up how often, and whether you get each
right now. The pools are counted separately because a question is only ever
served by one of them: drill questions by quizzes and drills, held-out
questions by the full mock, and the Exam Simulation bank by sittings and
objective drills. The simulation chart counts sittings rather than individual
answers, and scores each question from the most recent sitting that asked it.
It appears under every certification, since all five have a simulation bank.

**Hands-on labs.** 23 build projects, filtered to the active certification and
grouped Core → Depth → Optional. Every domain of every exam has at least one. The Developer exam
assumes ~6 months of real building and the Architect exams are scenario-based,
so some of this is only learnable by building. Each lab states what it proves, what to build, verifiable checkpoints, a stretch
goal, and the specific mistake worth making on purpose. **All code examples are
TypeScript** (the Developer exam lists TypeScript proficiency under recommended
experience); the hooks lab stays in bash, since Claude Code hooks are shell
commands whatever the project is written in. Each also carries a
collapsed **Getting started** block (setup, the first move, and a code skeleton)
and a **hint for every checkpoint** — 133 in total, hidden until you ask.
Checkpoint progress is tracked.

Keyboard: in quizzes `1`–`6` select an option and `Enter` advances; in
flashcards `space` flips and then `1` / `2` grade.

### Study coverage

Columns follow the pathway order used in the app. The table is generated from
the data files by `npm run docs:counts`, which also fills the counts on the
overview page; a suite fails while either is stale.

<!-- counts:start — generated by tools/counts-doc.js; run npm run docs:counts -->
| | CCAO-F | CCDV-F | CCAR-F | CCAR-P | CCDV-P |
|---|---|---|---|---|---|
| Recall questions | 245 | 341 | 228 | 277 | 297 |
| Simulation questions | 300 | 330 | 303 | 300 | 300 |
| Labs | 3 | 13 | 9 | 9 | 13 |
| Lab domain coverage | 6/6 | 8/8 | 5/5 | 7/7 | 8/8 |
| Notes (domains) | 6/6 | 8/8 | 5/5 | 7/7 | 8/8 |
| Exam weight in notes | 100% | 100% | 100% | 100% | 100% |
| Reading time | 175 min | 213 min | 132 min | 205 min | 177 min |
| Flashcards | 102 | 128 | 70 | 87 | 75 |
<!-- counts:end -->

Notes, flashcards and labs cover **every domain of every certification**.

## Sources

Verified against the **official Anthropic exam guides**, downloaded from the
Partner Academy certifications page and read directly:

- [anthropic-partners.skilljar.com/page/partner-certifications](https://anthropic-partners.skilljar.com/page/partner-certifications)

The blueprints follow the guides that apply from **2026-12-07**, read on
**2026-12-01**: CCAR-F Exam Guide v1.0 (July 2026, unchanged), CCAO-F, CCDV-F
and CCAR-P Exam Guide v1.1, and CCDV-P Exam Guide v1.0 (November 2026).
Blueprint, weights, item counts, fees and domain numbering were checked
against the source PDFs.

Material in sibling folders of this repo is not used as a source of truth.

### Scope markers

The CCAR-F guide publishes an explicit out-of-scope list. Three note sections
cover material it excludes — prompt caching internals, streaming/SSE, and rate
limiting — and each now carries a **Scope** callout saying so. The content is
kept rather than deleted because it is squarely in scope for CCDV-F (Claude API
Mechanics, Cost and Token Management).

### Re-verify before exam day

The guides are marked "subject to change without notice." Re-download them and
re-check `src/data/data-exams.js` before you sit anything. Questions tagged
`volatile: true` depend on specifics that shift between model releases; the app
flags these in the explanation.

## Adding questions

Append to any `src/data/data-questions-*.js` file, or create
`src/data/data-questions-13.js` and add a `<script>` tag for it in
`app/index.html`. Each file calls `QUESTIONS.push(...)`
except the first, which declares the array.

```js
{ id:"ar-d1-99",              // unique; convention: <exam><domain>-<n>
  exam:"CCAR-F",              // code, or ["CCAR-F","CCDV-F"] for shared items
  d:"d1",                     // domain id within the FIRST listed exam
  also:{"CCDV-F":"v3"},       // domain mapping for the other exams (shared only)
  kind:"scenario",            // "scenario" | "recall"
  q:"Question text, may contain <code>markup</code>.",
  multi:true,                 // omit for single-answer
  a:[0,2],                    // index, or array of indexes when multi
  opts:["...","...","...","..."],
  why:"Why the right answer is right AND why each distractor fails.",
  volatile:true               // optional: version-sensitive fact
}
```

Labs live in `src/data/data-labs.js` with the same append-and-go approach.

### Adding notes and flashcards

Both live in `src/data/data-notes.js`. A note teaches one domain:

```js
{ exam:"CCAR-P", d:"p1", mins:7,
  big:"The one idea that unlocks this domain.",
  sections:[
    { h:"Section heading", body:[
      "A paragraph, which may contain <code>markup</code>.",
      { key:"The pulled-out takeaway. Highlighted inline AND collected at the
             top of the note. Use <strong> for the operative words." },
      { table:[["Header","Header"],["cell","cell"]] },   // row widths must match
      { list:["bullet","bullet"] },
      { warn:"A trap or gotcha, rendered with a clay rule." },
      { exam:"How this point actually gets tested." },
      { why:{ q:"Why does this work?", a:"Mechanism, collapsed by default." } }
    ]}
  ],
  confusions:[ {a:"Thing A", b:"Thing B", split:"What actually separates them."} ],
  checks:[ "A prompt to answer before quizzing." ]
}
```

A flashcard is one fact:

```js
{ exam:"CCAR-P", d:"p1", f:"Front — the prompt", b:"Back — the answer",
  volatile:true }   // optional: version-sensitive
```

Card progress is keyed by exam + domain + the first 40 characters of the front,
so keep fronts distinct within a domain. `tools/validate.js` checks for collisions,
malformed tables, domains that don't exist, and notes carrying fewer than one
takeaway per two sections.

### Editing Exam Simulation questions

The CCAR-F Exam Simulation bank lives in `src/data/data-sim-questions.js`
and `data-sim-objectives.js`; CCDV-F's in `data-sim-questions-dv.js` and
`data-sim-objectives-dv.js`, and CCAO-F's in the matching `-ao` files,
which push onto the same two arrays and keep
each question's `volatile` and `contentDate` so stale items can be found. Both were originally generated by an importer
(`tools/import-sim.js`) from JSON drops in `ccar-f-handoff/`. The question
sets are final, so the importer and its input were retired — **these two files
are now the source of truth and are edited directly.**

Section 12 of `tests/sim-test.js` enforces what the importer used to check on
every run: unique ids, exactly four options with exactly one marked correct, a
`correct` key that matches it, an explanation on every option, a scenario that
resolves against the exam guide, the required text fields, and no dangling
question ids in the objectives index. Run it after editing:

```bash
node tests/sim-test.js
```

Note that `tools/validate.js` covers the recall bank (`QUESTIONS`) only — the
simulation bank is checked by that suite instead.

The bank holds 303 questions in six sets: the two from the original handoff,
`reference_mock_v6` (128 questions) converted from an earlier mock
simulator made for this project, the 18-question hard tier, and `objective_balance` (75
questions) written to even out per-objective coverage — before it, the 37
score-report objectives ranged from 2 to 24 questions each, which made
"drill by test objective" far thinner for some objectives than others. Every
objective now has at least 8. `ci_depth` (20 questions) came later: the CI scenario held only 19
questions against a 15-question block, so most sittings repeated the same ones. Each question should carry only the objectives
it actually tests: copying a task statement's whole objective list onto a
question inflates the counts without adding coverage, and an accuracy review
had to undo that on eight questions. Section 12 of the sim suite checks the floor
holds if the bank changes again. Two things about that conversion
are worth knowing if you ever edit those questions:

- **Per-option explanations.** Every option carries its own explanation. The
  earlier simulator instead had a two-part narrative ("why the answer is
  right" and "why the distractors fail"); that narrative is preserved verbatim
  in each question's `rationale`, and the per-option explanations were written
  during conversion against each option's own text.
- **Template placeholders.** 11 questions used `{V}`/`{U}` tokens that the
  source app substituted at render time. This app renders stems as-is, so each
  was resolved to one fixed industry.

The hard-tier questions were written for the drill bank but match the
simulation in style — long narrative stems, concrete figures, a judgement
between close options — so they are served there instead. Each carries its
original drill id in `origin`, and the source verification for every one is
logged in `docs/VERIFICATION.md`. They remain in `QUESTIONS` as well, so
coverage and mastery figures are unaffected; only the separate "Hard
questions" button is retired for CCAR-F.

Scenario identity is by the `scn` id on each question, which matches
`EXAMS['CCAR-F'].scenarios` in `data-exams.js` — that id is what the app
groups and labels by. Each question also carries a `scenario` string recording
how its original source spelled the name, which is why some CI/CD questions
read "Claude Code for CI/CD" where the guide says "Claude Code for Continuous
Integration". Nothing reads that field; the displayed name always comes from
the exam guide via the `scn` id.

### Validating after edits

```bash
node tools/validate.js
```

Checks for duplicate ids, answer indexes out of range, domain ids that don't
exist in the referenced exam, multi/single answer-count mismatches, and thin
explanations. Run it after adding questions — a bad domain id would otherwise
silently exclude a question from drills.

## Sharing

The app has no runtime dependencies — no fetch, no XHR, no dynamic imports — so
everything it needs can live in one file.

```
node tools/build.js         # writes dist/anthropic-certification-trainer.html  (~1 MB)
node tools/build.js --open  # …and opens it
```

Send that one file. The recipient double-clicks it; there is nothing to install
and no server to run. It works offline, though the fonts fall back to Georgia
and the system sans without a connection (Google Fonts is the only remote
reference, and every family has a local fallback).

Each person's progress lives in their own browser's localStorage, so sending a
colleague a newer build never disturbs what they have already answered. They can
replace their copy whenever you ship an update.

`node tests/build-test.js` boots the built file and checks it carries every
question, note and lab the source files hold, and that every page still
renders — run it after `tools/build.js` if you are about to send the file to
someone. It compares against the sources rather than fixed numbers, so it
does not need editing when a bank grows.

### Releases

Every release on GitHub carries the built file as an asset, under the same name
each time, so this link always serves the newest one:

```
https://github.com/cjsharp1/anthropic-certification-trainer/releases/latest/download/anthropic-certification-trainer.html
```

To cut a release, bump the version and push the tag:

```
npm version minor          # or patch / major — commits package.json and tags v1.1.0
git push --follow-tags
```

Choose the bump by what changed for someone studying: **patch** for corrected
answers, typos and layout fixes; **minor** for new questions, notes, labs or
features; **major** for a change that resets or migrates saved progress.

`.github/workflows/release.yml` runs on any `v*` tag. It runs `npm run check`,
refuses the tag if it does not match the version in `package.json`, builds, and
publishes a release with the file attached and notes generated from the commits
since the previous tag. The build stamps that version into the file's
`<meta name="generator">`, so a colleague can tell which release they have.

## Files

The tree separates what ships from what checks it. The app is `app/index.html`,
still a double-click away; everything it loads lives under `src/`. The root
`index.html` is the overview page GitHub Pages publishes.

```
index.html             project overview page (GitHub Pages landing)
README.md
CONTRIBUTING.md        how to report a wrong answer, and how to change things
CODE_OF_CONDUCT.md     Contributor Covenant 2.1

app/
  index.html           app shell, styles, view markup

src/                   the app — what app/index.html loads and build.js inlines
  app.js               state, mastery scoring, selection, rendering
  sim.js               Exam Simulation: sittings, scoring, results
  strikeout.js         right-click to rule an option out
  report.js            question id and prefilled report link under explanations
  data/
    data-exams.js      exam blueprints — domains and weights
    data-questions*.js question bank (11 drill + 4 held-out + 4 hard)
    data-sim-*.js      Exam Simulation banks + objectives (CCAR-F; -dv, -ao)
    data-tiebreakers.js tiebreaker guide (start screen + docs/TIEBREAKERS.md)
    data-labs.js       hands-on build projects
    data-starters.js   lab starter files
    data-notes.js      study notes + flashcards

tools/                 build and audits — never shipped
  paths.js             maps a bare filename to its folder (see below)
  build.js             writes the single-file dist/ build
  run-tests.js         runs every suite (what `npm test` calls)
  validate.js          integrity checker for the data files
  dupcheck.js          near-duplicate question detector
  coverage.js          blueprint coverage report
  notes-consistency.js cross-checks notes against the blueprints
  ui-audit.js          font scale and layout consistency
  html-check.js        tag nesting, head metadata, alt text, anchors
  tiebreakers-doc.js   writes docs/TIEBREAKERS.md from the guide data
  counts-doc.js        writes content counts into README.md and index.html

tests/                 behaviour suites (23) — never shipped
  *-test.js
  tts-highlight-regress.js   mutation harness for the highlight suite
  fixtures/            shared test data (a synthetic CCDV-F sim bank); not run as suites

docs/                  VERIFICATION.md — hard-tier source audit
                       TIEBREAKERS.md — generated tiebreaker guide
.github/workflows/     release.yml — publishes the built file on a v* tag
.github/ISSUE_TEMPLATE/ forms for wrong answers, bugs and suggestions
dist/                  the shareable single file (generated)
```

### How scripts find files

Tools and tests refer to app files by bare name — `app.js`, `data-notes.js`,
`index.html` — rather than by path. `tools/paths.js` turns a name into a
location:

```js
const P = require('../tools/paths');   // from tests/; './paths' from tools/
P.resolve('data-notes.js')             // -> src/data/data-notes.js
P.resolve('app.js')                    // -> src/app.js
P.resolve('docs/VERIFICATION.md')      // already qualified — left alone
```

So moving a file between `src/` and `src/data/` is one edit in `paths.js`
rather than an edit in every script that reads it. Most suites don't even
name the data files: they parse the `<script src>` tags out of `app/index.html`
and load whatever is listed, so adding a data file to the markup is enough.

### Running everything

Node 18 or newer. There are no dependencies to install — `npm` is used only
as a script runner, so `npm install` is unnecessary.

```bash
npm test            # build dist/, then run all 21 suites
npm run validate    # data integrity
npm run build       # write dist/
npm run check       # validate + UI audit + full suite
```

`npm test` builds first because `build-test.js` reads `dist/`. To run the
tools directly instead:

```bash
node tools/validate.js       # data integrity
node tools/build.js          # write dist/
node tools/run-tests.js      # every suite, any platform
```

## Contributing

Found a wrong or out-of-date answer? That's the most useful report there is.
Every explanation in the app ends with the question's id and a **Report a
problem with this question** link, which opens the
[wrong-answer form](https://github.com/cjsharp1/anthropic-certification-trainer/issues/new?template=wrong-answer.yml)
with the id, certification and version filled in. Add a link to the
documentation that shows the right answer. Please never paste
questions from a real exam sitting. [CONTRIBUTING.md](CONTRIBUTING.md) covers
bug reports, suggestions and pull requests, and everyone taking part agrees to
the [code of conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) — © 2026 Chris Sharp.

The `dist/` build is not committed; it is generated output. Run
`node tools/build.js` to produce it.
