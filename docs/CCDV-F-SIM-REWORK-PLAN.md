# CCDV-F Exam Simulation rework plan

Status: proposed, December 18, 2026. Not started.

The CCDV-F simulation should feel like the real exam. Today it doesn't. This
plan says what to change and in what order. Pick it up one phase at a time.

## Why

Chris passed CCDV-F on December 18, 2026 with 757 (pass mark 720) after doing
well in this simulation. The real exam felt very different from the sim. What
he remembered afterward (themes and format only, no exam content):

- **Format.** 70 items in 2 hours. Short setup scenarios: the company, what it
  does, your role, what stack it uses. Each setup is followed by about 4 to 10
  questions on one theme. A setup doesn't jump between topics.
- **Stems.** Almost every one asks for a decision: what would you do, what's
  the right plan, what should change. Little filler. Nearly everything in the
  stem matters, and the wording is dense enough that he reread many questions
  several times.
- **Options.** All four tend to be reasonable engineering moves. There was
  rarely an obvious "hope" option (like "update the prompt") for a tiebreaker
  to knock out. The mechanism decides, not the rule.
- **Time.** He finished with about 2 minutes left and never reviewed his flags.
  Reading took the time.
- **Code.** Several questions showed Python and asked what to change.
- **Topics.** Heavy on tool use. Lighter on prompting than expected. A
  noticeable amount of evals, testing and debugging. A couple of security
  questions. Claude Code questions about managed settings, permissions and
  hooks.
- **Evals** were about change, not output quality: what to compare after a model
  or prompt change, and an LLM judge disagreeing with human-reviewed results.
  Options mentioning a rubric weren't reliably right.
- **Score report:** Claude Code 100%; prompt and context engineering, tools and
  MCP, and eval/testing/debugging each 67%. Domain percentages only, small
  counts, so treat them as a pointer.

The sim currently draws by domain quota (`data-exams.js`, `sim.mode:
"domain"`) with `scn: null` on every item, so each question stands alone. The
bank holds 398 CCDV-F items, about 100 more than the other exams. 145 have an
exhibit, 30 of them Python.

## Goals

1. Papers are built from scenario setups, each followed by a themed cluster of
   questions, like the real exam.
2. Stems read like the real exam: scenario first, a decision to make, dense but
   fair.
3. Wrong options are good answers that are slightly worse, not lazy ones.
4. More Python reading, eval regression and judge calibration, tool use, and
   permissions and security.
5. The bank shrinks to about 250 strong sim items. Nothing useful is thrown
   away.
6. Every question is answerable from the study notes.
7. Every explanation still says why each option wins or loses and ties back to
   the tiebreakers.

## Phase 1: Scenario setups

Add a pool of CCDV-F scenario setups, starting around 25 to 30. More can come
later as the bank grows.

- Each setup is two to four sentences: the company, what it builds, your role,
  and the stack in play (Messages API, Agent SDK, Managed Agents, Claude Code,
  MCP servers, Batch API and so on).
- Each has one theme or a close pair: tool use loop, MCP integration, Claude
  Code settings and hooks, prompt injection and permissions, eval regression,
  judge calibration, cost and latency, context and caching, structured output.
- Original fictional companies only. No exam content.
- Store them on the CCDV-F entry in `data-exams.js` like CCAR-F's `scenarios`,
  each with `id`, `name`, `ctx`, a theme tag, and the domains it covers.

**Sim change.** Add a mode that draws setups at random, takes 4 to 10
questions from each, and stops at 70. The paper should still land near the
guide's domain weights. Simplest approach: pick setups whose domain mix fills
the remaining quota, and top up from the closest setup. Keep the rotation
logic (`sim.js`, around line 269) so setups don't repeat while fresh ones
remain. Keep the domain mode behind a setting until the scenario mode has
enough questions.

## Phase 2: Triage the existing 398

Do this as a script-assisted pass with a human-readable report, not a blind
bulk rewrite.

1. **Tag.** Give each item a theme and a candidate setup. Check `objectives`
   are right.
2. **Sort** each item into one of three piles:
   - **Keep and rework.** Strong items. Lightly rewrite the stem so it hangs
     off a setup and asks for a decision. Set `scn` to the setup id. These
     make up the sim.
   - **Move to drills.** Recall items ("what does this parameter do"),
     near-duplicates and items that don't fit any setup. Move them to the drill
     banks (`data-questions-*`) with `kind: "recall"`. They stay in the app,
     just not in the sim. Use `family` for duplicates you keep in both places.
   - **Retire.** Items that are wrong, stale (`volatile` and failing a check
     against current docs) or weak. Map each id in `RENAMED_QIDS` to its
     closest survivor so saved progress carries over. Never reuse an id.
3. **Target** about 250 in the sim, in line with the other exams.
4. Write the triage result to a report file before changing data, so Chris can
   review the piles first.

**Rewrite rules for kept items:**

- The setup gives the context. The stem adds only what this question needs.
- Ask for a decision: "What should the team change?", "Which approach should
  they take?"
- Dense, not confusing. Every detail should matter, and nothing should be
  vague or ambiguous on purpose. If a reader needs the setup to answer, that's
  correct. If a reader can't tell what's being asked, rewrite it.
- Don't change the correct answer while reworking unless it's wrong. Note any
  answer change in the PR.

## Phase 3: Better distractors

Go through the kept items and replace weak wrong answers.

- Each wrong option should be a real engineering move that someone might
  reasonably pick. It loses on one specific point: it misses a stated
  requirement, fixes a symptom, costs more, breaks under a condition in the
  stem, or relies on how something seems to work instead of how it does work.
- Cut options that are lazy on their face ("just tell the model to be
  careful") unless that's the actual trap being tested.
- Keep options parallel in length and specificity (see CLAUDE.md).
- Include some items where a familiar tiebreaker points to the wrong answer,
  like "least work" choosing a patch when the stem requires real error
  handling. These train the trap Chris hit.

## Phase 4: Fill the gaps with new questions

Write new items, each attached to a setup, for:

- **Python reading.** Short snippets (10 to 30 lines): a tool use loop, tool
  results with ids, `stop_reason` handling, retries, streaming, structured
  output, an MCP server handler, a hook script. Ask what's wrong or what to
  change. Use the existing `exhibit` field.
- **Eval regression.** A model, prompt or tool changes; what do you rerun and
  compare, and how do you tell a real regression from noise.
- **Judge calibration.** An LLM judge disagrees with human review; how to
  measure the judge against human labels before trusting it, and when a code
  check beats a judge or a rubric.
- **Tool use.** Tool design, descriptions, errors that help the model recover,
  `tool_choice`, parallel tools, loop termination.
- **Permissions and security.** Managed settings versus project and user
  settings, deny rules versus hooks, prompt injection through tool results,
  least privilege.

Fewer prompting-only items than now.

## Phase 5: Study notes coverage

Rule: every sim question points to the note section it relies on. If none
exists, add to the notes first.

- The notes teach the mechanism. The question applies it.
- Add short worked examples to the CCDV-F notes for the key patterns, so code
  in the sim isn't the first time a reader sees it: a minimal tool use loop, a
  before-and-after eval comparison, a judge-agreement check, a settings
  precedence example, a hook that blocks or rewrites a call.
- Add a `note` field (or reuse an existing link field if there is one) on each
  sim item and have `npm run validate` fail when it's missing or points
  nowhere.

## Phase 6: Explanations

Every item keeps its feedback, and the format becomes:

1. The mechanism that decides it, in a sentence or two.
2. Why the correct answer wins.
3. Why each wrong option loses, one line each, naming the specific point.
4. The `tiebreaker`, only when it actually decides the item. When a familiar
   tiebreaker would mislead, say so: "Least work would steer you to B here, but
   the stem requires..."

Update `data-tiebreakers.js` if a new recurring principle shows up, then run
`npm run docs:tiebreakers`.

## Phase 7: Exam feel

- **Light theme** that matches the exam (dark text on white), selectable for
  the sim.
- **Strict pacing.** 70 items, 120 minutes is already set. Add an optional
  per-question pace indicator (about 1:43 per item) so slow reading shows up
  in practice.
- **Flag review** at the end, with time left shown, so the flag-and-return habit
  gets practiced.

## Order of work

1. Phase 1 setups (data only) and Phase 2 triage report. Chris reviews the
   report.
2. Phase 2 moves and retirements, Phase 5 notes for the topics touched.
3. Phases 3, 4 and 6 in batches by theme, a few setups per PR.
4. Phase 1 sim mode once enough setups have 4+ questions. Switch the default
   when every setup in the pool can fill a block.
5. Phase 7 any time.

Release as a minor version when the scenario mode becomes the default.

## Checks for every PR

- `npm run validate`, `npm test`, and `npm run docs:counts` after adding or
  removing questions.
- Answers touching the API (model ids, parameters, limits) checked against
  current docs, with `contentDate` updated.
- No exam content. Original scenarios and questions only.
