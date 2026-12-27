# Hard-tier verification log

Every question in the `difficulty:"hard"` banks is checked against a primary
source before it ships. A wrong answer in an expert-tier question is worse
than no question at all: it is stated with more confidence, explained at more
length, and the candidate has less ability to tell it is wrong.

**Primary sources, in order of authority**

1. The official Anthropic exam guides (Partner Academy: CCAR-F v1.0, July
   2026; CCAO-F, CCDV-F and CCAR-P v1.1, effective 2026-12-07; CCDV-P v1.0,
   November 2026) — the blueprint, domain weights and task objectives. These define what is *in
   scope*; they rarely settle a factual claim.
2. [platform.claude.com/docs](https://platform.claude.com/docs) — the product
   and API documentation. This settles factual claims about behaviour,
   parameters, limits and recommended practice.
3. Reasoning from documented behaviour, where no page states the answer
   outright. Flagged as `inference` below, with the documented premises named.

A question whose correct answer cannot be grounded in 1 or 2, and cannot be
derived from them by short uncontroversial steps, does not ship.

## Status

| bank | questions | verified |
|---|---|---|
| CCAO-F hard | 16 | 16 |
| CCAR-F hard | 18 | 18 |
| CCDV-F hard | 16 | 16 |
| CCAR-P hard | 19 | 19 |
| CCDV-P hard | 14 | 14 |
| Exam Simulation — fact-bearing | 118 | 118 |
| Exam Simulation — judgement | 152 | not verified |
| CCDV-F simulation set 1 | 62 | facts checked 2026-11-24 (see below) |
| CCDV-F drill set 1 | 59 | facts checked 2026-11-24 (see below) |
| CCAO-F simulation set 1 | 60 | facts checked 2026-11-24 (see below) |
| CCAO-F drill set 1 | 20 | facts checked 2026-11-24 (see below) |
| CCDV-F simulation set 2 | 36 | written against the docs 2026-12-01; no second pass |
| CCAO-F simulation set 2 | 23 | written against the help center 2026-12-01; no second pass |
| CCDV-P simulation set 1 | 91 | written against the docs 2026-12-01; no second pass |
| CCDV-P drill and held-out | 196 | written against the docs 2026-12-01; no second pass |
| Dec 7 additions to CCAO-F, CCDV-F and CCAR-P drill and held-out banks | 90 | written against the docs 2026-12-01; no second pass |
| CCDV-F simulation sets 3–5 (DV-101 to DV-368) | 202 | blind second pass 2026-12-01 |
| CCAO-F simulation sets 3–5 (AO-101 to AO-369) | 217 | blind second pass 2026-12-01 |
| CCDV-P simulation sets 2–4 (DVP-101 to DVP-356) | 209 | blind second pass 2026-12-01 |
| CCAR-P simulation sets 1–4 (PR-001 to PR-387) | 300 | blind second pass 2026-12-01 |
| CCDV-F simulation set 6 (DV-369 to DV-466) | 98 | drafted from anthropic-notebook-lab, facts reviewed against the docs 2026-12-04; no blind second pass |

The rows marked "no second pass" came with the blueprints that apply from
2026-12-07. Their authors checked each product fact against the page it
rests on as they wrote, and marked product-detail questions `volatile`.
Nobody has yet answered them blind and re-checked the key, which is what the
hard tier gets; until that pass, treat them as one check, not two.

### Simulation growth to 300 per exam (2026-12-01)

The four domain-paper banks were grown to 300 questions each, CCAR-P's from
nothing. Each file was written by one author and then checked by a second
who answered every question before reading its key, re-checked every product
fact against current documentation, and confirmed it sat in the tagged guide
domain. Of 928 questions, the reviewers' blind answers disagreed with no key.
What they did change:

- **Facts wrong in a keyed answer or explanation**, fixed: Project memory
  reaching chats outside the Project unless account memory is turned off
  (AO-306); switching organization memory off deleting nothing (AO-357); MCP
  protocol sessions, which the 2026-07-28 specification removed (PR-148);
  varying effort per turn without breaking the cache (DVP-316); what `--bare`
  skips (DVP-350); a HIPAA design leaning on the Agent SDK, which runs Claude
  Code, outside HIPAA readiness (DVP-116); forced `tool_choice` still
  accepted by Haiku 5.5 (PR-359); a permission callback treated as
  deterministic (DV-342); auto mode stalling without a permission host
  (PR-268); Priority Tier on Opus 5.5 (DV-250, DV-256).
- **Arithmetic that did not hold**, fixed: DV-218, DV-221, DV-225, DV-247,
  PR-038, PR-223, PR-351.
- **Two defensible answers**, tightened until one wins: AO-304, AO-342,
  AO-344, DV-143, DV-216, DV-254, DV-331, DVP-134, PR-050, PR-102.
- **Length tells**: the CCAR-P files had the correct option shortest in up
  to a third of questions; rebalanced so neither longest nor shortest exceeds
  a quarter in any bank.
- **Overlap**: DV-211 keyed the same pairing as DV-073; its correct option
  was replaced.

One CCAR-F finding was recorded here before it was fixed: in the original
303-question CCAR-F bank the correct option was the longest in 53% of
single-select questions, about twice chance. The options have since been
rewritten. Measured on 2026-12-24, the correct option is the longest, or tied
for it, in 18 of the 303 (6%).

The hard-tier rows are verified one question at a time. The simulation rows
are the pass recorded under *Exam Simulation bank* below: its fact-bearing
questions were checked by topic cluster against the product documentation,
and its judgement questions — where the answer is a defensible design call
rather than a documented fact — have not been through a verification pass.

## CCAO-F

### Prompting (a4)

**hd-a4-01** — adding evaluative adjectives ("compelling", "on-brand") does
not improve output; supplying information does.
*Source:* Prompting best practices, *Be clear and direct*:
> "Being specific about the output you want can help enhance results. If you
> want Claude to do more than the task strictly requires, explicitly request
> it rather than relying on the model to infer this from vague prompts."

and:
> "Be specific about the output format and constraints you want."

The distractor "evaluative adjectives are discounted during generation" is
rejected: nothing documents a discounting mechanism, and the real reason is
that the adjectives carry no information, not that they are ignored.
**Verified.**

**hd-a4-02** — an approved example beats adjectives for conveying voice, on a
prompt that is already well specified.
*Source:* Prompting best practices, *Use examples effectively*:
> "Examples are one of the most reliable ways to steer Claude's output
> format, tone, and structure. A few well-crafted examples (known as few-shot
> or multishot prompting) improve accuracy and consistency."

Note the documentation specifically names **tone** as something examples
steer, which is the claim the question turns on. **Verified.**

**hd-a4-03** — a prompt that works for its author and not a colleague usually
depends on context the author supplies without noticing.
*Source:* Prompting best practices, *Be clear and direct*:
> "Think of Claude as a brilliant but new employee who lacks context on your
> norms and workflows."
> "**Key test:** Show your prompt to a colleague with minimal context on the
> task and ask them to follow it. If they'd be confused, Claude will be too."

The documentation proposes exactly this test, which makes the scenario a
direct application of it. **Verified.**

### Output evaluation (a1)

**hd-a1-01** — a citation that points at a real section but misstates its
content is a reliability failure, and reclassifies the rest of the document as
unverified. `inference` from the exam guide's Output Evaluation objectives
(verifying claims against sources) plus the ordinary meaning of verification.
No documentation page states this case; the reasoning is short and
uncontroversial. **Verified as inference.**

**hd-a1-02** — an omission cannot be detected from the output, only from the
source. `inference`, and a strong one: the other three options all attempt
detection from the output, which is definitionally impossible for something
absent from it. **Verified as inference.**

**hd-a1-03** — re-running tests stability, not truth; only the source tests
truth. `inference` from documented sampling behaviour: responses vary between
runs, so agreement across runs measures consistency of the model's own
reasoning over the same material. **Verified as inference.**

**hd-a1-04** — "churn fell 12%" is ambiguous between a 12.5% relative fall and
a one-point absolute fall. *Arithmetic:* 8.0 → 7.0 is −1.0 absolute and
−12.5% relative. Both readings are correct; the question is about which a
reader will take. **Verified by arithmetic.**

**hd-a1-05** — a review rule skipped consistently in one place is a design
signal. `inference` from the exam guide's Output Evaluation objective on
scaling review to consequence. **Verified as inference.**

### Workflow (a2)

**hd-a2-01** — two caught errors evidence that the reviewer caught two errors,
not that review catches errors. `inference`; the distinction is about what the
evidence supports, not about product behaviour. **Verified as inference.**

**hd-a2-02** — a first workflow should be frequent and checkable rather than
painful-and-ambiguous. `inference` from the exam guide's Workflow Integration
objectives. Consistent with the existing drill bank's treatment. **Verified as
inference.**

### Governance (a3)

**hd-a3-01** — postcode plus date of birth frequently re-identifies an
individual, so stripping names does not take a dataset out of scope.
*External, well-established:* quasi-identifier re-identification is the
standard result in data-protection practice (the classic finding is that a
small number of quasi-identifiers uniquely identify most of a population).
The question deliberately does not quote a statistic, because the precise
figure varies by population and dataset. **Verified.**

**hd-a3-02** — a performance review is the manager's assessment; summarising
the inputs is a different thing. `inference` from the exam guide's
Governance objectives on accountability for consequential decisions about
individuals. **Verified as inference.**

### Model selection (a5)

**hd-a5-01** — the tier decision is the price difference against 240 items ×
4 minutes. *Arithmetic:* 8,000 × (97% − 94%) = 240 items; × 4 min = 16 hours
per month. The question supplies every figure needed. **Verified by
arithmetic.**

### Troubleshooting (a7)

**hd-a7-01** — re-running on a previously-good input isolates the variable.
`inference`; standard controlled-comparison reasoning, and the only option
that holds the input constant. **Verified as inference.**

**hd-a7-02** — the diagnostic for saturation is whether early detail is still
honoured, not elapsed time. `inference` from documented context behaviour:
the window holds the conversation so far, so what matters is how much has
accumulated rather than how long the session has lasted. **Verified as
inference.**

### Configuration (a6)

**hd-a6-01** — supplied knowledge is treated as current, so a superseded
document must be removed rather than annotated. `inference` from documented
behaviour: material in context is used as given, and nothing marks a document
as stale. The rejected option (an instruction stating precedence) is a
probabilistic control where removal is deterministic — the same
shape-versus-enforce distinction the notes already teach. **Verified as
inference.**

## CCAR-F

Sources: the CCAR-F exam guide for scope, and platform.claude.com/docs for
behaviour. Architect Foundations is largely a judgement exam, so several
answers here are `inference` from documented mechanics rather than quotation.

**hd-d1-01** — a catch-all `stop_reason` branch turns `max_tokens` into a
silent success. Documented stop reasons: `max_tokens` halts generation at the
output ceiling, leaving syntactically plausible but incomplete output.
**Verified.**

**hd-d1-02** — reordering a side-effecting call narrows the race window
without closing it; an idempotency key at the tool is the guarantee.
`inference` from the general property that a lost response is
indistinguishable from a failed call. **Verified as inference.**

**hd-d1-03** — parallelization versus orchestrator–worker turns on whether
the subtasks are known before the run starts. Matches the pattern definitions
in our blueprint-checked d1 notes. **Verified.**

**hd-d1-04** — "never" requires enforcement in code; a system-prompt rule
shifts probability. The shape-versus-enforce distinction the CCAR-F guide
tests directly and the notes cover in d1 and d3. **Verified.**

**hd-d1-05** — a crashed subagent should return a structured failure, not an
empty string, which is indistinguishable from a genuine empty result.
`inference`, consistent with the existing d1 drill questions. **Verified as
inference.**

**hd-d1-06** — an evaluator-optimizer loop needs an iteration cap because
convergence depends on a judgement that may never be reached. `inference`
from the pattern definition. **Verified as inference.**

**hd-d2-01** — tool selection is driven by name, description and input
schema; position in the tool array has no effect. Tool-use documentation on
how Claude chooses a tool. **Verified.**

**hd-d2-02** — Tool versus Resource is a server-side design decision, and a
consuming client cannot reclassify a side-effecting tool but can choose which
tools it exposes. MCP documentation. **Verified.**

**hd-d2-03** — a 400-line stack trace crowds out what the next decision needs
from a tool result. `inference`, consistent with documented guidance on
keeping tool results scoped. **Verified as inference.**

**hd-d3-01** — only exit code 2 blocks a `PreToolUse` hook; exit 1 is a
non-blocking error. Claude Code hooks documentation. This specific fact is
what the question turns on. **Verified.**

**hd-d3-02** — a CI run that comes back incomplete on larger diffs despite
non-interactive mode hit a tool that was not pre-authorized. Corrected
2026-11-18: the question originally said the run *hangs* at a permission
prompt, but the headless documentation says "In a Manual mode `claude -p` run,
a call that needs approval is denied unless something approves it", so the run
continues without that call. The key and the lesson (pre-authorize what a CI
run needs) are unchanged; the symptom is now an incomplete review.
**Verified.**

**hd-d3-03** — a rule engineers must not be able to disable belongs in the
managed layer, because every repository-level layer is editable with commit
access. Settings precedence documentation. **Verified.**

**hd-d4-01** — `tool_choice: any` guarantees that some tool is called, not
which one; naming the tool pins the schema. Tool-use documentation on forcing
tool use. **Verified.**

**hd-d4-02** — zero cache reads across identical-looking requests points at a
varying prefix. Prompt caching documentation:
> "Cache writes occur only at your breakpoint. Marking a block with
> `cache_control` writes exactly one cache entry: a hash of the prefix ending
> at that block. Changing any block at or before the breakpoint produces a
> different hash."

The 12,000-token figure in the stem sits above every model's minimum
cacheable length, so that alternative cause is excluded by construction.
**Verified.**

**hd-d4-03** — long documents go at the top, with the query after them.
Prompting best practices:
> "Put long-form data at the top: Place your long documents and inputs near
> the top of your prompt, above your query, instructions, and examples. This
> improves performance across all models."

and:
> "Queries at the end can improve response quality by up to 30 percent in
> tests, especially with complex, multidocument inputs."

This is a case where the intuitive answer and the measured one differ, which
is why the question exists. **Verified.**

**hd-d5-01** — a 400 is not retryable. API errors documentation: 400 is
`invalid_request_error`, "an issue with the format or content of your
request". The retryable transients are 429, 500 and 529. **Verified.**

**hd-d5-02** — material in the middle of a long prompt carries less weight
than content at either end. Follows from the long-form placement guidance
above, which exists because position affects weighting. **Verified.**

**hd-d5-03** — choosing between pruning, summarizing and restarting depends
on what the remaining work needs. `inference`, consistent with the d5 notes.
**Verified as inference.**

## CCDV-F

Developer Foundations is the exam where specific API behaviour is fair game,
so most of these are quotations rather than inference.

**hd-v1-01** — retrying a 400 resends the identical malformed request. API
errors, 400 `invalid_request_error`. **Verified.**

**hd-v1-02** — 529 is API-side overload; a rate limit is 429. API errors:
> "529 - `overloaded_error`: The API is temporarily overloaded."
> "429 - `rate_limit_error`: Your organization has hit a rate limit..."

The acceleration-limit distractor is also addressed there: those surface as
429, not 529, and are handled by ramping traffic gradually. **Verified.**

**hd-v1-03** — 413 is `request_too_large` and the Messages API limit is
128 MB per request, so splitting does clear the error. API errors, Request
size limits. **Verified.**

**hd-v1-04** — a mid-stream error arrives as an event, not a status, because
200 was already sent. API errors:
> "When receiving a streaming response over server-sent events (SSE), an
> error can occur after the API returns a 200 response. In that case, error
> handling doesn't follow these standard mechanisms."

**Verified.**

**hd-v1-05** — a large `max_tokens` without streaming risks a dropped idle
connection. API errors, Long requests:
> "Some networks might drop idle connections after a variable period of time,
> which can cause the request to fail or time out without receiving a
> response from Anthropic."

with the documented remedy being streaming or the Batches API. **Verified.**

**hd-v1-06** — log the request id, model id and stop reason; sample content
rather than logging every body. API errors on `request-id` for support, plus
our own v1 notes. **Verified.**

**hd-v2-01** — both cache counters at zero means the prompt was never cached,
and the minimum cacheable length varies by model. Prompt caching:
> "Shorter prompts cannot be cached, even if marked with `cache_control`. No
> error is returned; check `cache_creation_input_tokens` and
> `cache_read_input_tokens` in the response - if both are 0, the prompt
> wasn't cached."

The 800-token figure is chosen deliberately: above the 512-token minimum of
current models, below the 1,024-token minimum of several others, which is
why the model in use decides it. **Verified.**

**hd-v2-02** — the cache lifetime runs from the start of the request, so four
minutes of streaming consumes four of the five minutes. Prompt caching:
> "The lifetime is measured from the start of the request that writes or
> reads the cache entry, not from the end of its response. Time spent
> generating a response counts against the lifetime: if a response takes 4
> minutes to stream, a follow-up request that reuses the same cached prefix
> must start within about 1 minute of that response completing."

The question is built directly on this passage. **Verified.**

**hd-v2-03** — retried calls are billed, so cost must be compared per
completed task. Arithmetic plus the per-call billing model. **Verified.**

**hd-v3-01** — an agent on a fixed five-step sequence buys variability for
nothing. `inference`, consistent with the v3 notes. **Verified as
inference.**

**hd-v3-02** — one representation for "no records" and "could not reach the
data" hides the distinction from the next decision. `inference`. **Verified
as inference.**

**hd-v4-01** — injection is mitigated by delimiting untrusted content and
constraining capability, not by instructing the model to ignore
instructions. Our v6 notes, covering the guide's Security objectives.
**Verified.**

**hd-v5-01** — a tool description is guidance; confirmation on a destructive
action has to be enforced outside the model. `inference` from the
shape-versus-enforce distinction. **Verified as inference.**

**hd-v6-01** — file read plus network reach is an exfiltration path neither
capability creates alone. `inference`; the capability-combination idea the v6
notes already teach. **Verified as inference.**

**hd-v7-01** — user-level settings layer over committed project settings, so
two developers sharing a repository can still resolve differently. Settings
precedence documentation. **Verified.**

**hd-v8-01** — a suite that passes while users complain is unrepresentative,
and more cases of the same kind will not close the gap. `inference`,
consistent with the v8 notes. **Verified as inference.**

## CCAR-P

Professional questions turn on tradeoffs rather than facts, so these are
predominantly `inference` from the guide's objectives. Where a claim is
checkable it is checked.

**hd-p1-01** — a silently-served stale fallback makes staleness invisible to
the user and to the logs. `inference`. **Verified as inference.**

**hd-p1-02** — the controls are the requirement; a library delivers them
in-process where a gateway's extra hop does not fit a latency budget.
`inference`. **Verified as inference.**

**hd-p1-03** — reconstructing a past decision needs the model version and
prompt version, not only the inputs and the output. `inference` from the
audit objectives, consistent with the p1 notes. **Verified as inference.**

**hd-p1-04** — without provider-side idempotency, the caller supplies it: an
intent record keyed before the side effect, and a reconcile query before any
retry. Scope: guide v1.1, *Production Reliability Controls* ("idempotency for
side-effecting tools ... without introducing duplicate effects"); the guide's
own Sample 2 turns on the same mechanism with a provider-side key. This
question removes that key, so the stem now states that the provider can list
recent charges with their reference (added 2026-12-01): without some lookup
the reconcile step would rest on an unstated capability. The design is
`inference` from those premises: a timeout leaves the outcome unknown, so
only a query against the provider resolves it; a longer timeout narrows the
window without closing it. **Verified as inference.**

**hd-p2-01** — surface the tradeoff, recommend the simpler design, build what
the client then chooses. The guide's Solution Design objectives on advising
stakeholders. The "present it as what it is not" distractor is rejected on
straightforward grounds. **Verified.**

**hd-p2-02** — a plateau at 94.6% against a 99% bar is closed by routing
low-confidence cases to a human, not by further prompt work. `inference`,
consistent with the p2 notes. **Verified as inference.**

**hd-p2-03** — splitting by privilege boundary contains a compromise that a
single agent holding the union of privileges would not. `inference`, the same
reasoning as the capability-combination questions. **Verified as inference.**

**hd-p2-04** — hosted Claude Managed Agents keeps conversation history,
sandbox state and outputs server-side and is not eligible for zero data
retention; the exception is self-hosted Managed Agents. *Sources*, checked
2026-12-01:
[Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview):
> "Claude Managed Agents is stateful by design: sessions ... store
> conversation history, sandbox state, and outputs server-side. Because of
> this, Managed Agents is not currently eligible for Zero Data Retention ...
> The exception for Zero Data Retention is self-hosted Claude Managed Agents"

[API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention):
the code execution tool is "No" for Legacy ZDR ("Container data retained up
to 30 days"); client-side tools such as Bash run in the customer's
environment and are eligible.
[Claude Platform on AWS](https://platform.claude.com/docs/en/build-with-claude/claude-platform-on-aws):
Anthropic operates it, AWS Marketplace bills it, it "follows the same data
retention policy as the first-party Claude API" with ZDR on request, and it
offers code execution and Managed Agents (so the fourth option is false).

**Rewritten 2026-12-01.** The earlier version put the proposal "in
Anthropic's cloud sandbox, through Amazon Bedrock". That premise is wrong on
two counts: on Bedrock, AWS operates and bills Managed Agents and its
built-in tools run in the customer's AWS account
([Claude in Amazon Bedrock](https://platform.claude.com/docs/en/build-with-claude/claude-in-amazon-bedrock),
*Claude Managed Agents*), and on Bedrock AWS is the data processor, so
Anthropic's ZDR arrangement does not apply there at all. The scenario now
uses Claude Platform on AWS, where the ZDR exclusion is the deciding fact.
Scope: guide v1.1, *Deployment Surface and Agent Runtime Selection*.
**Verified.** Volatile: re-check Managed Agents ZDR eligibility.

**hd-p3-01** — two points on 60 cases is about one item. Arithmetic: 1/60 is
1.67 points, so a two-point gap is roughly one case changing hands.
**Verified by arithmetic.**

**hd-p3-02** — calibrating a judge on a sample drawn from the same
distribution cannot reveal a blind spot shared with the generator.
`inference`. **Verified as inference.**

**hd-p3-03** — with 15% run-to-run label flips, repeated trials per case on a
paired, stratified set beat a larger single-trial set. Arithmetic: 200 cases
x 3 trials x 2 prompts = 1,200 calls; 600 x 2 = 1,200; 40 x 15 x 2 = 1,200;
1,200 split between prompts is 600 each, unpaired. Scope: guide v1.1,
*Experimental Design for Configuration Comparison*, which names "the number
of trials per case needed to separate the configuration effect from
run-to-run variance".

**Fixed 2026-12-01.** As first written the key was contestable: for
estimating the *average* difference, 600 paired cases run once has at least
as small a standard error as 200 cases run three times, because more
distinct cases shrink between-case variance as well as run-to-run variance.
The stem now adds the requirement that settles it: the review must show
which individual cases each prompt gets right reliably rather than by chance.
One trial per case cannot separate a reliable fix from a 15% flip, which the
three-trial design can; the explanation was changed to match. `inference`
from the guide objective and standard sampling arithmetic. **Verified.**

**hd-p4-01** — an approval gate is a control only where refusal is a live
possibility. `inference` from the governance objectives. **Verified as
inference.**

**hd-p4-02** — a version change requires re-validating the safety cases,
because an aggregate score hides movement in low-volume, high-consequence
categories. `inference`, consistent with the p4 notes. **Verified as
inference.**

**hd-p4-03** — location, retention and isolation each need their own control.
Scope: guide v1.1, *Architectural Controls for Compliance Obligations* (data
residency, ZDR configuration, redaction, audit logging, tenant isolation).
*Sources*, checked 2026-12-01:
[Data residency](https://platform.claude.com/docs/en/manage-claude/data-residency):
`inference_geo: "us"` means "Inference runs only in US-based
infrastructure", on the Claude API, Claude Platform on AWS and Google Cloud
(Anthropic managed); on Bedrock and Google-managed Vertex the region comes
from the endpoint or inference profile, and on Azure-hosted Foundry from the
US Data Zone deployment type. `allowed_inference_geos` lets a workspace
enforce it, and the `usage.inference_geo` response field evidences it.
[API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention):
Legacy ZDR covers only features marked eligible ("Features that use
`/v1/messages` but are marked 'No' ... are not covered"), and Covered Models
require 30-day retention, so "ZDR covering every feature in use" is the
phrasing the answer needs. Isolation enforced by the server rather than the
prompt is `inference`. The explanation now also says why the fourth option
fails on retention (redaction changes what is sent, not what is kept).
**Verified.** Volatile.

**hd-p5-01** — a defensible projection is a range with its drivers named.
Arithmetic: 90,000 x $0.012 = $1,080. The reasoning about why a pilot figure
understates production cost is `inference`. **Verified.**

**hd-p5-02** — pinning holds the system still and does nothing about input
drift. `inference`, the complement of the version-pinning questions.
**Verified as inference.**

**hd-p6-01** — a shared parameterized prompt component beats both four
independent prompts and a central team owning all of them. `inference`,
consistent with the p6 notes. **Verified as inference.**

**hd-p6-02** — accumulated stale instructions dilute the current ones.
`inference` from documented attention behaviour over long prompts.
**Verified as inference.**

**hd-p7-01** — adoption, line counts and sentiment all measure activity
rather than outcome. `inference` from the p7 objectives on measuring
developer productivity. **Verified as inference.**

## CCDV-P

Developer Professional is an operations exam: each item is an operating
decision under a stated constraint. Scope for every entry below is the
CCDV-P guide v1.0 (November 2026); the objective named is the one the item
sits under. Where the answer turns on documented API behaviour it is quoted
and marked volatile; where it turns on a design tradeoff it is `inference`
from the named premises. All entries checked 2026-12-01; each question was
answered independently before its key and explanation were read.

**hddp-e1-01** — scale subagent fan-out to query complexity rather than
dropping multi-agent or downgrading every subagent. Scope: *Multi-Agent
Orchestration* (parallel subagent dispatch) and *Architecture Selection at
Scale*. *Source:* Anthropic Engineering,
[How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system):
> "Simple fact-finding requires just 1 agent with 3-10 tool calls"

> "multi-agent research systems excel especially for breadth-first queries"

and multi-agent runs use "about 15× more tokens than chats".
**Fixed 2026-12-01:** with narrow questions at 60% of traffic, routing them
to one subagent cuts average cost from 6x to about 3x baseline before
supervisor overhead, so "at least half" was not reliably met. The share is
now 75%: about 2.25x baseline if a one-subagent run costs the baseline, and
still 3x if it costs double, so the cut is half or more; the explanation
states the arithmetic. **Verified.**

**hddp-e1-02** — a crash between a side effect and its checkpoint is closed
by an idempotency key recorded before the send and reconciled on resume, not
by checkpointing more often. Scope: *Durable Execution and State Management*
(checkpointing, resumability). The same mechanism is the guide-level answer
in the CCAR-P guide v1.1 Sample 2 (idempotency key on a side-effecting
tool). **Fixed 2026-12-01:** the stem said the provider offers no
deduplication yet the answer reconciles against "the send log"; it now
states the delivery log can be searched by a custom header set on each
message, so the reconcile step rests on a stated capability. `inference`
from those premises. **Verified as inference.**

**hddp-e1-03** — frequent small tool-result clearing passes each break the
prompt cache; raise the trigger and set a minimum clearing amount. Scope:
*Context and Memory Architecture* (context editing, cache-safe changes).
*Source:* [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing):
> "**Tool result clearing:** Invalidates cached prompt prefixes when content
> is cleared. To account for this, clear enough tokens to make the cache
> invalidation worthwhile. Use the `clear_at_least` parameter to ensure a
> minimum number of tokens is cleared each time."

> `clear_at_least` ... "This helps determine whether context clearing is
> worth breaking your prompt cache."

The `exclude_tools` distractor is a real parameter ("tool names whose tool
uses and results should never be cleared"), rejected because excluding the
tool that produces 70% of tokens defeats the clearing. That turning clearing
off eventually exhausts the window over 180 turns is `inference`.
**Verified.** Volatile.

**hddp-e2-01** — 429, 529, refusal and context-window stops each need a
different response. Scope: *Reliability Engineering for Claude Services*,
which names distinguishing "rate limits from safety refusals from
context-window stops". *Sources:*
[API errors](https://platform.claude.com/docs/en/api/errors):
> "429 - `rate_limit_error`: Your organization has hit a rate limit"

> "529 - `overloaded_error`: The API is temporarily overloaded."

> "If the response has a `retry-after` header, the SDK waits as long as the
> header says."

[Handling stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons):
> "Safety classifiers return this stop reason as a normal HTTP 200 response,
> not an error."

> "You can usually get a response to a refused request by retrying it on
> another Claude model."

> `model_context_window_exceeded`: "Claude stopped because it reached the
> model's context window limit."

The explanation said retrying on another model "often" succeeds; changed to
"usually" to match the page. **Verified.** Volatile.

**hddp-e2-02** — when two plans meet the deadline, the Batches API with
caching is cheapest. Scope: *Scale and Throughput Management* (identifying
whether batch economics is the binding constraint). *Source:*
[Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing):
> "reducing costs by 50 percent"

> "A Message Batch is limited to either 100,000 Message requests or 256 MB in
> size, whichever is reached first."

> "most batches completing within 1 hour ... Batches expire if processing
> does not complete within 24 hours."

> "The pricing discounts from prompt caching and Message Batches can stack
> ... cache hits are provided on a best-effort basis."

The explanation previously called a 24-hour expiry "comfortably inside 72";
it now says most batches finish within an hour, that expired requests can be
resubmitted inside the window, and that batch cache hits are best-effort.
**Verified.** Volatile.

**hddp-e2-03** — stage-wise diagnosis puts 60% of failures at candidate
generation, where acronym/spelled-out mismatch defeats embeddings; lexical
search with expansion addresses that stage. Scope: *Retrieval and Knowledge
Grounding at Scale* (hybrid search, reranking, "diagnosing retrieval-quality
failures by stage"). *Source:* Anthropic,
[Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval):
> "While embedding models excel at capturing semantic relationships, they
> can miss crucial exact matches."

BM25 is "particularly effective for queries that include unique identifiers
or technical terms", and reranking runs over candidates already retrieved,
which is why its ceiling here is the 25%. **Verified.**

**hddp-e3-01** — ZDR governs Anthropic's retention, not a tracing vendor's;
loop detection needs structure and argument hashes, not content. Scope:
*Telemetry and Instrumentation* ("content-capture configuration under
privacy constraints such as zero-data-retention"). *Source:*
[API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention),
*What Legacy ZDR does not cover*:
> "**Third-party integrations:** Data processed by third-party websites,
> tools, or other integrations is not covered"

and for OpenTelemetry export: "After delivery, the data is held by the
service that you chose, outside Anthropic". That a probabilistic redactor
cannot satisfy an absolute policy is `inference`. The stem's "protected
health information" was changed to "patient data": the same page says an
organization handling PHI should use HIPAA readiness rather than ZDR, and the
question is not about that choice. **Verified.**

**hddp-e4-01** — shared shell state in the harness leaks one agent's `cd`
into another's tool calls; isolate it in the harness rather than prompting
around it. Scope: *Complex Failure Diagnosis* (non-deterministic and
multi-agent failures; isolating origin "among model output, agent harness,
tools, and data"). `inference` from the trace evidence in the stem.
**Verified as inference.**

**hddp-e5-01** — overall judge agreement hides a 41% catch rate on the
minority class a release gate exists to catch. Scope: *LLM-as-Judge
Engineering* (calibration against human-labeled data). Arithmetic: 12% of
500 is 60 unacceptable and 440 acceptable; 96% of 440 plus 41% of 60 is
about 447 agreements, 89.4%. **Fixed 2026-12-01:** the stem gave overall
agreement as 88%, which those per-class figures do not produce; it now says
89%, and the option and explanation that quote it were updated. The
conclusion is `inference` from that arithmetic. **Verified.**

**hddp-e5-02** — an aggregate-only gate on a set that under-samples a
traffic segment averages away that segment's regression; stratify to traffic
and gate per segment. Scope: *Evaluation System Design* (release criteria,
"coverage gaps"). Arithmetic: multi-turn is 4% of the set, so even a large
regression there moves the aggregate little. `inference`. **Verified as
inference.**

**hddp-e6-01** — per-user content ahead of the breakpoint gives every user
their own cache entry; move it after the static prefix. Scope: *Cost
Architecture at Scale* ("caching strategy and cache diagnostics"). *Source:*
[Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching):
> "Cache hits require 100 percent identical prompt segments, including all
> text and images up to and including the block marked with cache control."

> "For a prompt with a varying suffix (timestamps, per-request context, the
> incoming message), place the breakpoint at the end of the static prefix,
> not on the varying block."

`cache_creation_input_tokens` is "Number of tokens written to the cache when
creating a new entry"; the default lifetime is 5 minutes with a 1-hour
option, which does not help a prefix that differs by user. **Verified.**
Volatile.

**hddp-e7-01** — with private data and untrusted input both required, the
fix removes the outbound channel. Scope: *Threat Defense and Adversarial
Testing for Agentic Systems* ("the high-risk combination of private data
access, untrusted input, and external communication"). **Fixed 2026-12-01:**
the keyed option restricted "outbound calls" to the chat channel and the
vendor endpoint, which either breaks the open browsing the stem requires or
leaves browsing as an exfiltration path (a fetched URL can carry data in its
query string). It now fixes the webhook's parameters and limits fetches to
URLs already in context. *Source:*
[Web fetch tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool):
> "To minimize exfiltration risks, Claude cannot fetch URLs that appear only
> in its own output. Claude can only fetch URLs that have previously
> appeared in the conversation"

The page also warns of exfiltration risk wherever untrusted input meets
sensitive data, which the explanation's ranking of classifiers and prompt
rules below structural controls follows. **Verified.**

**hddp-e7-02** — per-agent workload identity with scoped roles and
short-lived federated credentials meets attribution, blast radius and
maintenance together. Scope: *Identity, Secrets, and Audit at Scale*, which
names "agent identity, workload identity federation replacing static API
keys, ... least-privilege tool permissioning, and audit logging". The
comparison among the options is `inference` from that objective.
**Verified as inference.**

**hddp-e8-01** — gating decisions follow per-category calibration: gate on
the category that earned it, keep the rest advisory. Scope: *Verification
and AI Code Review Operations* ("AI code review introduced in shadow mode,
calibration against human review before merge gating"). `inference` from
the measured rates in the stem. **Verified as inference.**

## Exam Simulation bank — fact-based verification

The hard-tier log above checks one question at a time. The simulation bank is
283 questions, and roughly half of them turn on a judgement about architecture
rather than on a documented fact — those are reviewed as reasoning, not
verified against a source, and are not listed here.

This section covers the **118 fact-bearing questions**: the ones whose answer
depends on a flag, an API field, a config key or a documented mechanism, where
a source can confirm or refute the answer outright. They were grouped into 16
topic clusters so one documentation check settles every question that rests on
the same fact, and each cluster was checked against the primary source —
`code.claude.com/docs` for Claude Code behaviour, `platform.claude.com/docs`
for the API.

Verified **2026-11-11**. Each cluster below records what the source says and
what changed as a result.

### Confirmed, no change needed

**Built-in tools** (17 questions) — Grep searches file *contents*, Glob matches
file *paths*, Read reads a file, Bash runs a command. Confirmed verbatim from
the tools reference, which also states the names are exact: "The tool names are
the exact strings you use in permission rules, subagent tool lists, and hook
matchers." Annotated 2026-11-18: the same page now says that on macOS, Linux
and WSL Glob and Grep are left out of the default tool set and Claude searches
through Bash, so the eight questions that teach Glob and Grep as defaults carry
a current-state note.

**Non-interactive CLI** (8) — `-p` / `--print` confirmed: "Add the `-p` (or
`--print`) flag to any `claude` command to run it non-interactively." The
distractors used across these questions are genuinely fictional: no `--batch`
flag and no `CLAUDE_HEADLESS` environment variable appear in the CLI reference.

**Structured CLI output** (2) — `--output-format` with options `text`, `json`,
`stream-json`, and `--json-schema`: "Get validated JSON output matching a JSON
Schema after the agent completes its workflow (print mode only)."

**MCP scope and auth** (4) — scopes are local, project and user, and local
takes precedence. `.mcp.json` is the project-scoped file shared through version
control, and `${VAR}` expansion keeps credentials out of it. `/mcp` shows
server status and per-server tool counts.

**MCP resources vs tools** (2) — the three primitives are confirmed through the
discovery requests `tools/list`, `prompts/list` and `resources/list`. The
read-content-versus-take-action distinction these questions draw is consistent
with that but is not stated as a definition on the page; treated as
`inference`.

**Skills `context: fork`** (9) — confirmed: the frontmatter `context` field set
to `fork` runs the skill "in a forked subagent context", isolated from the
conversation, returning only its result. The docs add a caveat worth knowing:
despite the name it does not fork the current conversation, so a skill that
needs session history should not use it. `BAL-037` already tests exactly that
distinction.

**Hooks** (16) — `PreToolUse` ("Before a tool call executes. Can block it") and
`PostToolUse` ("After a tool call succeeds") confirmed, along with 31 other
events. Hooks live in `settings.json`, not `CLAUDE.md`: "Hooks are defined in
JSON settings files." They can be scoped to a tool: "The `matcher` field
filters when hooks fire."

**stop_reason** (22) — all seven values confirmed: `end_turn`, `max_tokens`,
`stop_sequence`, `tool_use`, `pause_turn`, `refusal`,
`model_context_window_exceeded`. `content_filter` does not exist, which several
questions rely on as a distractor. Checking `stop_reason` rather than
inspecting the text is confirmed as the way to detect truncation — a
`max_tokens` response can look complete.

**tool_choice and parallel tool use** (15 + 1) — the four modes `auto`, `any`,
`tool`, `none` confirmed. `disable_parallel_tool_use` is real and the docs are
explicit about where it lives: "set `disable_parallel_tool_use: true` inside
the `tool_choice` object. It is not a top-level request parameter." Parallel
use is on by default, and all `tool_result` blocks must return "all together in
the next user message" — splitting them is labelled Wrong. A failed tool
returns `tool_result` with `is_error: true`.

**Message Batches** (11) — "All usage is charged at 50 percent of the standard
API prices", "most batches completing within 1 hour", expiring at 24 hours, and
unsuitable for work that needs an immediate response. Results "can be returned
in any order" and must be matched by `custom_id`.

**Context management** (11) — context editing and compaction are confirmed as
different features: the strategies "Clear specific content from conversation
history" while compaction "Generates a summary and replaces full conversation
history." Strategy types `clear_tool_uses_20250919` and
`clear_thinking_20251015` confirmed.

**CLAUDE.md and memory** (26) — `.claude/commands/`, `.claude/rules/` with
`paths` frontmatter globs, and `@path` imports all confirmed. One correction
is recorded below.

### Corrected

**`--allowedTools` does not restrict tools.** The CLI reference defines it as
"Tools that execute without prompting for permission", and says plainly: "To
restrict which tools are available, use `--tools` instead." Two questions used
it as the restriction mechanism in their *correct* answer, which made the
answer wrong.

- **BAL-052** — correct option rewritten from `--allowedTools` to `--tools`.
- **W-009** — same correction; its explanation now names the difference, since
  the confusion is the point worth teaching.

**`--max-budget-usd` is the spend ceiling.** Documented as "Stop the run once
estimated spend on API calls reaches this amount (print mode only)."

- **BAL-051** — the correct option said "a spending cap on the job" without
  naming the flag. It now names it.

### Annotated with a current-state note

These questions test a mechanism that still works, under a name the product has
since changed. The answers stand; each now carries a `current_state_note`,
which is the field the bank already uses for "the guide says X, the product has
moved on".

**The Task tool is now the Agent tool.** From the subagents page: "In version
2.1.63, the Task tool was renamed to Agent. Existing `Task(...)` references in
settings and agent definitions still work as aliases."

- **BAL-033**, **REF-089**, **REF-116** — noted. The mechanism each tests is
  unchanged and the alias still works, so no answer moved.

**`AgentDefinition` is the Agent SDK's subagent type; `allowedTools`
auto-approves.** Corrected 2026-11-18: an earlier version of this entry said
neither name exists in the product. Both do. The Agent SDK subagents page has
an "AgentDefinition configuration" table with `description`, `prompt`, `tools`
("If omitted, inherits every tool available to subagents") and
`disallowedTools`. `allowedTools` is a session option whose examples are
commented "Auto-approve these tools"; it does not restrict a subagent, which is
what the `tools` field does. In Claude Code the same fields are YAML
frontmatter in a Markdown file under `.claude/agents/`.

- **REF-090**, **REF-117** — noted. Both test scoping a subagent to its role,
  which is correct and well documented; the note now describes the SDK type
  accurately.
- **REF-089**, **REF-116**, **BAL-033** — the Task-to-Agent note now also says
  that `allowedTools` is the auto-approve list.

### Not verified

**`max_tokens` splitting (part of the stop_reason cluster).** Several questions
hold that the remedy for truncated structured output is to split the work into
smaller scoped calls rather than raise `max_tokens`. The docs confirm
`max_tokens` has a hard per-model ceiling and cannot be raised indefinitely,
but the splitting recommendation itself is not stated on the pages checked —
the documented remedies are raising the limit and continuation. The answers are
sound engineering and match the exam guide's framing, so they stand as
`inference` rather than as documented fact.

**Retrieval over full-context, and counter-examples.** Two prompt-engineering
claims used in the bank were not found in the current docs: that retrieval is
preferred to putting a large corpus in context, and that counter-examples
reinforce what to avoid. Both are reasonable and widely held; neither is
documented on the pages checked. Recorded as `inference`.

### Source drift found while checking

Worth knowing before the next pass, since several bank citations point at URLs
that have moved:

- `prompt-engineering/long-context-tips` and
  `prompt-engineering/multishot-prompting` now both serve one consolidated page,
  `prompt-engineering/claude-prompting-best-practices`. 10 citations point at
  the old URLs.
- `agents-and-tools/tool-use/implement-tool-use` now serves `define-tools`.
- `api/handling-stop-reasons` gives its canonical URL as
  `build-with-claude/handling-stop-reasons`.

The 230 questions citing only the exam guide still rest on a single source that
establishes scope rather than correctness, and 124 of those citations point at
third-party mirrors of the guide rather than at Anthropic's own partner site.
Replacing those is a separate pass.

Update 2026-11-18: an accuracy review added a documentation source to each
fact-bearing question it could match to a page. 121 of 283 questions now cite
only the exam guide, 52 of them through a third-party mirror. What remains is
mostly judgement questions that no documentation page settles.

### Added 2026-11-18 to hold the objective floor

That day's review cut eight over-tagged questions back to the objectives each
actually tests (REF-018, REF-089, REF-090, REF-116 and REF-117 had all carried
O01, O03, O04, O05 and O06; REF-047, REF-053 and REF-057 were mapped to
objectives they don't test). That would have left O01, O03, O06, O14 and O31
below 8, so thirteen `objective_balance` questions were written. Each was
checked against the page it cites, on 2026-11-18:

- **BAL-063 to BAL-067 (O03)** — "The only content you pass from parent to
  subagent is the Agent tool's prompt string", and a subagent does not receive
  "the parent's system prompt" (Agent SDK subagents). What a complete handoff
  carries is judgement from those premises. **Verified as inference.**
- **BAL-068, BAL-069, BAL-071 (O06)** — the Agent SDK subagents troubleshooting
  list: a new `agents` directory is not watched until restart; programmatic
  `agents` override a filesystem agent with the same name; invalid frontmatter
  or a duplicate `name` stops a definition appearing. **Verified.**
- **BAL-070 (O06)** — `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`: default 3, and
  "`1` stops your subagents from spawning any of their own", leaving the bottom
  layer to do the work itself. **Verified.**
- **BAL-072 (O14)** — skills page: with `context: fork` "The subagent doesn't
  see your conversation history", and the result returns to the main
  conversation. **Verified.**
- **BAL-073, BAL-074 (O31)** — explicit inclusion and exclusion criteria, in
  the same framing as BAL-062 and W-026. **Verified as inference.**
- **BAL-075 (O01)** — parallel tool use page: with `tool_choice` `auto`,
  `disable_parallel_tool_use: true` "means Claude calls at most one tool in
  each response", and parallel use is on by default. **Verified.**

### ci_depth set (CI-001 to CI-020), verified 2026-11-20

Twenty questions added to the CI scenario, which held 19 against a
15-question block. Fact-bearing ones were checked against
`code.claude.com/docs` (headless, CLI reference, GitHub Actions) and the batch
processing page on `platform.claude.com/docs` that day.

- **CI-010** — `--max-budget-usd`: "Stop the run once estimated spend on API
  calls reaches this amount (print mode only)", against a client-side estimate
  that "can pass the cap". `--fallback-model` triggers "when the primary model
  is overloaded or not available". **Verified.**
- **CI-011** — under `-p` with nothing approving it, a call that needs
  approval is denied; `acceptEdits` auto-approves edits and common filesystem
  commands (`mkdir`, `touch`, `mv`, `cp`), and other shell commands still
  need an allow rule. **Verified.**
- **CI-012** — "The space before `*` is important: without it,
  `Bash(git diff*)` would also match `git diff-index`." **Verified.**
- **CI-013** — "If a run ends without valid structured output … the response
  has no `structured_output` field. Before your script uses
  `structured_output`, check that the field is present." **Verified.**
- **CI-014** — `--bare` skips auto-discovery of hooks, skills, plugins, MCP
  servers, auto memory and CLAUDE.md, is "the recommended mode for scripted and
  SDK calls", and takes context through flags including
  `--append-system-prompt-file`. **Verified.**
- **CI-015** — "Without `--bare`, a `-p` session runs the hooks in a
  project's `.claude/settings.json` and connects the servers in its
  `.mcp.json`, even in a folder you've never trusted", with no trust dialog or
  per-server prompt. **Verified.**
- **CI-006 to CI-009** — Message Batches: 50% cost, most batches within an
  hour, expiry if not complete within 24 hours, `custom_id` per request. The
  no-multi-turn-tool-calling point (CI-007) and the SLA arithmetic (CI-009)
  follow the exam guide's Task 4.5 wording. **Verified.**
- **CI-001 to CI-005, CI-016 to CI-020** — judgement questions built on the
  guide's Tasks 3.6, 4.1, 4.2, 4.6 and 5.5 skills (independent review,
  prior findings on re-runs, existing tests in context, fixtures in CLAUDE.md,
  disabling noisy categories, severity criteria, few-shot format,
  integration passes, calibrated confidence). **Reviewed as reasoning.**

### CCDV-F set 1 (DV-001 to DV-062, dvx-001 to dvx-059), checked 2026-11-24

Sixty-two simulation questions (`data-sim-questions-dv.js`) and fifty-nine
drill questions (`data-questions-10.js`) from the architect handoff. The
handoff's fact sheet lists the product facts they depend on, each checked
against the documentation on 2026-11-24; the rows are copied below as
delivered. "Volatile" means the detail has changed before or is likely to.
Every question carries a `contentDate`, and those whose answer turns on a
changeable detail carry `volatile: true`, so `grep volatile` finds what to
re-check first.

The flag is set per question, not per row, and 15 questions listed against a
volatile row do not carry it: DV-006, DV-010, DV-015, DV-018, DV-030, DV-033,
DV-043, DV-049, DV-055, DV-056, DV-057, DV-060, dvx-012, dvx-028 and dvx-039.
Most rest on a stable part of the row (DV-033 on `max_tokens`, not on the
newer stop reasons), but when a row's page changes, check these alongside the
flagged ones.

| Fact | Used by | Source | Volatile |
|---|---|---|---|
| Message Batches: usage billed at 50% of standard prices; batches expire if not done within 24 hours; results unordered, match by `custom_id` | DV-010, DV-015, DV-018, DV-044, dvx-012, dvx-013 | [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) | yes |
| Streaming event order: `message_start`, content blocks (`content_block_start`, `content_block_delta`…, `content_block_stop`), `message_delta`, `message_stop`, plus `ping`; tool input arrives as `input_json_delta.partial_json` fragments to accumulate and parse at block stop; `message_delta` usage is cumulative | DV-014, dvx-014 | [Streaming](https://platform.claude.com/docs/en/build-with-claude/streaming) | no |
| Errors: 429 `rate_limit_error` (rate, acceleration or spend limit), 529 `overloaded_error` (service-wide), 500, 504 `timeout_error`; SDKs retry connection errors, 429 and 5xx with backoff, twice by default, honoring `retry-after`; a spend-cap 429 has no `retry-after` and keeps failing; errors can arrive mid-stream after a 200 | DV-037, DV-038, DV-040, dvx-034, dvx-035 | [API errors](https://platform.claude.com/docs/en/api/errors) | yes |
| For long requests, use streaming or the Message Batches API | dvx-035 | [API errors](https://platform.claude.com/docs/en/api/errors) | no |
| Stop reasons: `end_turn`, `max_tokens`, `stop_sequence`, `tool_use`, `pause_turn` (server-tool loop hit its iteration limit; send the assistant content back), `refusal` (a 200, not an error), `model_context_window_exceeded` | DV-033, DV-057, dvx-028, dvx-055 | [Stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons) | yes |
| Prompt caching: prefix order tools, system, messages; default 5-minute TTL, optional 1-hour TTL; 5m writes 1.25x, 1h writes 2x, reads 0.1x base input; prompts below the model's minimum are silently not cached; usage shows `cache_creation_input_tokens` and `cache_read_input_tokens`; changing `tool_choice` invalidates cached message blocks | DV-043, DV-044, dvx-039, dvx-040 | [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | yes |
| `tool_choice`: `auto` (default with tools), `any`, `tool`, `none`; `disable_parallel_tool_use`. **On Claude Opus 5.5, Sonnet 5.5 and the Fable/Mythos 5.x models, `any` and `tool` return 400**; use `auto` with strict tool use, or structured outputs | DV-050 note; no question uses forced choice as correct | [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools), [Implement tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/implement-tool-use) | yes |
| Structured outputs: JSON outputs via `output_config.format`; strict tool use via `strict: true` (grammar-constrained sampling) | DV-050, DV-049 | [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [Strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use) | yes |
| Effort via `output_config.effort` (low, medium, high, xhigh, max; availability varies by model); adaptive thinking `thinking: {type: "adaptive"}`; fixed `budget_tokens` deprecated on recent models | dvx-032, dvx-033 | [Effort](https://platform.claude.com/docs/en/build-with-claude/effort) | yes |
| Current lineup (Nov 2026): Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5; recent generations use dateless IDs that are pinned snapshots; third-party platforms (Bedrock, Vertex AI) use their own IDs | DV-016, DV-027, dvx-016, dvx-023, dvx-037 | [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) | yes |
| Token counting endpoint: free, rate limited, accepts tools, images and PDFs, returns input tokens; an estimate | dvx-041 | [Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting) | no |
| Claude Code hooks: `PreToolUse` exit 2 blocks the call and sends stderr to Claude; exit 1 is non-blocking; JSON `permissionDecision: "deny"` also blocks; `PostToolUse` cannot block | DV-055, dvx-049, dvx-050 | [Hooks reference](https://code.claude.com/docs/en/hooks) | yes |
| Settings precedence: managed > command line > local (`.claude/settings.local.json`) > project (`.claude/settings.json`) > user (`~/.claude/settings.json`); CLAUDE.md at `~/.claude/CLAUDE.md`, `CLAUDE.md` or `.claude/CLAUDE.md`, and `CLAUDE.local.md` | DV-030, dvx-024, dvx-025 | [Settings](https://code.claude.com/docs/en/settings) | yes |
| Headless: `-p`/`--print`; `--output-format` text, json, stream-json; tokens as generated need `--verbose --include-partial-messages`; `--allowedTools`; `--json-schema`; `--bare` skips hooks, skills, plugins, MCP, memory and CLAUDE.md discovery | DV-031, dvx-026 | [Headless](https://code.claude.com/docs/en/headless) | yes |
| MCP in Claude Code: scopes local (default, `~/.claude.json`), project (`.mcp.json`), user; `${VAR}` and `${VAR:-default}` expansion in `.mcp.json` | DV-056, dvx-052 | [Claude Code MCP](https://code.claude.com/docs/en/mcp) | yes |
| MCP protocol: JSON-RPC 2.0, UTF-8; transports stdio (client launches server; stdout only MCP messages, logs on stderr) and Streamable HTTP (replaced HTTP+SSE); server features: resources, prompts, tools; client features: sampling, roots, elicitation | DV-060, dvx-056, dvx-057 | [MCP transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) | yes |
| Agent SDK permission order: hooks, deny rules, ask rules, permission mode, allow rules, `canUseTool`; auto-approved calls never reach `canUseTool`; logic for every call belongs in a `PreToolUse` hook | DV-006, dvx-003 | [Agent SDK permissions](https://code.claude.com/docs/en/agent-sdk/permissions) | yes |
| Skills use progressive disclosure: name and description load first, body and files on demand; MCP connects to data, Skills teach procedure, subagents isolate context | DV-061, DV-062, dvx-058 | [Skills explained](https://claude.com/blog/skills-explained) | no |

Checked again on import, 2026-11-24:

- **Forced `tool_choice`.** Re-read on the Define tools page ("Forcing tool
  use"): on Claude Fable 5.2, Mythos 5.2, Opus 5.5, Sonnet 5.5, Fable 5.1 and
  Mythos 5.1, `any` and `tool` return a 400, and the page points to `auto`
  with strict tool use, or structured outputs. **Verified.** No CCDV-F set 1
  question treats forced choice as correct. The tiebreaker guide's "Guaranteed
  beats likely" example keeps forcing a strict tool as its best answer, because
  the CCAR-F guide still tests it as a score-report objective; its explanation
  says the newest models return a 400 and that production uses structured
  outputs or strict tools with `tool_choice` auto instead.
- **Links.** Every source URL cited by the 62 simulation questions, and every
  source in the table above, returned 200, including the CCDV-F exam guide PDF
  and the pages the fact sheet had not re-opened (Building effective agents
  among them).
- **Item count.** Guide v1.0 says 53 items in 120 minutes. A prep site reports
  70 items (60 scored) from 2026-12-07; the official guide has not confirmed
  it. The count is `sim.items` in `data-exams.js`, so a confirmed change is
  one number. **Not verified** beyond the guide.
- The judgement questions in both sets, where the answer is a defensible
  design call rather than a documented fact, are **reviewed as reasoning**,
  as for the CCAR-F simulation.

### CCAO-F set 1 (AO-001 to AO-060, aox-001 to aox-020), checked 2026-11-24

Sixty simulation questions (`data-sim-questions-ao.js`) and twenty drill
questions (`data-questions-11.js`) from the architect handoff. Associate
questions lean on claude.ai features, which change faster than anything else
in the trainer, so every row below is volatile. The rows are copied from the
handoff's fact sheet as delivered, checked against Anthropic's help center
on 2026-11-24.

| Fact | Used by | Source |
|---|---|---|
| Exam: 60 multiple-choice and multiple-response items, 120 minutes, pass 720, $99; guide v1.1 changed only registration, ID and support info | blueprint | [Exam guide v1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946524/Claude_Certified_Associate_-_Foundations_Exam_Guide.pdf) |
| Model tiers: Haiku fastest and lowest cost, Opus most capable, Sonnet between; the guide's sample question rewards matching the model to the task | AO-022, AO-023, aox-001 to aox-003 | [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Projects: knowledge and instructions apply across the Project's chats; on paid plans, knowledge near the context limit switches automatically to retrieval (RAG), expanding capacity up to about 10x | AO-025, AO-028, AO-039, aox-019 | [What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects), [RAG for projects](https://support.claude.com/en/articles/11473015-retrieval-augmented-generation-rag-for-projects) |
| Shared Projects (Team and Enterprise): "Can view" members see contents and chat but can't edit; "Can edit" members can modify | aox-020 | [What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects) |
| Research runs multiple searches that build on each other and returns a cited report; it needs web search turned on; paid plans | AO-024, AO-058, aox-004 to aox-006 | [Use research on Claude](https://support.claude.com/en/articles/11088861-use-research-on-claude) |
| Google Workspace connectors: actions on your behalf require approval by default; Drive file reading extracts text only, embedded images aren't processed | AO-040, AO-043, aox-007 to aox-010 | [Use Google Workspace connectors](https://support.claude.com/en/articles/10166901-use-google-workspace-connectors) |
| Memory: Claude saves useful context about you and your work; each Project has its own memory, used alongside memory from chats outside Projects but not other Projects | aox-013, aox-014 | [Chat search and memory](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) |
| Incognito chats aren't saved to history or used in chat search; on Team and Enterprise plans, organization retention policies still apply | aox-015, aox-016 | [Chat search and memory](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) |
| Skills package instructions and files for a workflow; they require code execution and file creation to be enabled (an owner enables it on Team and Enterprise) | AO-059, aox-017, aox-018 | [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) |

Checked again on import, 2026-11-24:

- **Links.** Every source above, and every source the 60 simulation
  questions cite, returned 200, including the prompt engineering overview the
  fact sheet had not re-opened.
- **Volatile audit of the existing CCAO-F bank.** Of 174 existing questions,
  38 mention a claude.ai feature. Eight have an answer that depends on how a
  feature behaves today and now carry `volatile: true` and `contentDate`
  2026-11-24: as-a5-08 and hao-a5-05 (Project instructions and knowledge load
  automatically), as-a5-10 and hao-a5-06 (Research gathers across sources),
  as-a5-11 (Artifacts keep a revisable document), as-a6-04 (Project
  instructions load into every conversation), as-a6-08 (Projects separate
  knowledge from instructions), and as-a6-01. The other thirty name a feature
  while testing prompting, configuration discipline or troubleshooting, or
  state context-window facts that hold whatever the product does.
- **as-a6-01 looks out of date, and was not changed.** Its answer (shared
  Project context that loads automatically) still holds. Its explanation
  dismisses "Ask Claude to remember it" because "each one starts fresh", but
  Memory now carries context across chats (row above). The distractor is
  still the weaker choice for team-wide conventions, since memory is personal
  and unshared, but the stated reason needs rewording.
- The judgment questions in both sets, where the answer is a defensible call
  rather than a documented fact, are **reviewed as reasoning**.

## Re-verification

Claims grounded in documentation should be re-checked when the docs change.
The exam guides are marked "subject to change without notice" and Pearson VUE
lists an exam update for **2026-12-07**, with refreshed guides due
**2026-11-17**.

That applies to the simulation section above as much as to the hard tier. Its
product facts came from `code.claude.com/docs` and `platform.claude.com/docs`
on 2026-11-11, and two of them had already moved under the bank's feet — the
Task tool renamed to Agent, and three documentation URLs consolidated. The
Claude Code surface moves faster than the exam guide, so the CLI, hooks,
subagent and MCP clusters are the ones most worth re-checking first. For
CCDV-F set 1, start with the questions marked `volatile: true`. CCAO-F rests on
claude.ai features, the fastest-moving surface of all, so re-check its set 1
and the eight flagged older questions first.
