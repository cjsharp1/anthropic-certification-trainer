/* CCDV-P — hard tier. See data-questions-hard-ao.js for the standard, and
 * VERIFICATION.md for the source behind each answer.
 *
 * Developer Professional is an operations exam, so the hard items here are
 * operating decisions under a stated constraint: a deadline, a compliance
 * rule, a product requirement that takes one option off the table. In each,
 * at least two options would work in some system; the stem says which
 * constraint binds, and the explanation names the tiebreak and the strongest
 * distractor. Where an answer rests on documented API behavior — stop
 * reasons, cache invalidation, batch limits — it is marked volatile and was
 * checked against platform.claude.com/docs on its contentDate.
 *
 * Weighted toward e1 and e2, the two largest domains, with at least one item
 * in each of the eight.
 */
QUESTIONS.push(

/* ---- e1: Advanced Agent Architecture and Orchestration (17%) ---- */

{ id:"hddp-e1-01", exam:"CCDV-P", d:"e1", sk:"DVP-1.1", difficulty:"hard", kind:"scenario",
  q:"A legal-research system has a supervisor dispatch up to eight subagents in parallel, one per jurisdiction, each in an isolated context returning a 300-word memo. It costs about six times a single-agent baseline. On broad questions spanning several jurisdictions it is 18 points more accurate than the baseline; on narrow single-jurisdiction questions, which are 75% of traffic, it is no more accurate. Leadership wants cost cut by at least half without losing accuracy on broad questions. Which change best meets that constraint?",
  a:1,
  opts:["Replace the system with one agent holding every jurisdiction's tools, since a single agent already matches accuracy on narrow questions.",
        "Have the supervisor scale fan-out to the question, dispatching one subagent for narrow questions and several only for broad ones.",
        "Keep eight subagents on every question but move each one to a smaller model tier, since their memos are short and isolated.",
        "Let the subagents share one context window so each can reuse the others' search results and avoid duplicating searches."],
  why:"Two options plausibly halve the cost. A single agent does, but it gives up the 18-point lead on broad questions, which the constraint protects. Scaling fan-out to query complexity removes the spend exactly where the data shows it buys nothing — the 75% of narrow questions — while keeping parallel subagents where they earn their cost, which is the tiebreak: with three quarters of traffic served by a single subagent at near-baseline cost, average cost falls from about six times baseline to three or less. Downgrading every subagent is the strongest distractor: it may cut cost, but nothing in the data shows a smaller tier holds the broad-question accuracy, so it trades a measured gain for a hope. A shared context undoes the isolation that makes parallel research work."},

{ id:"hddp-e1-02", exam:"CCDV-P", d:"e1", sk:"DVP-1.2", difficulty:"hard", kind:"scenario",
  q:"A customer-outreach agent runs multi-hour campaigns and checkpoints its message history after every model turn. It sends mail through a <code>send_email</code> tool whose provider offers no deduplication, though its delivery log can be searched by a custom header set on each message. When the process crashes after a send executes but before the next checkpoint is written, the resumed agent sees a tool call with no result and sends again; about 0.3% of recipients get duplicates. Compliance says duplicates are unacceptable, while a delay of a few minutes per send is fine. Which design best satisfies the requirement?",
  a:3,
  opts:["Checkpoint immediately before each tool call as well as after, so the resumed agent always knows a send was attempted.",
        "On resume, add a system note saying some sends may already have happened and ask the model not to repeat any of them.",
        "Checkpoint every few seconds instead of every turn, so the window between a send and its checkpoint becomes negligible.",
        "Write an intent record with an idempotency key before each send, and on resume reconcile that key against the send log."],
  why:"A pre-call checkpoint and a shorter interval both shrink the problem, and that is what makes them tempting. The pre-call checkpoint is the strongest distractor: it records that a send was attempted but not whether it completed, so on resume the agent faces the same ambiguity and must either risk a duplicate or risk a miss. Shrinking the interval narrows the window but cannot close it. Only an idempotency key recorded before the send, carried in that header and reconciled against the provider's delivery log on resume, answers the question of whether this exact email went out — and the allowed delay of a few minutes covers the extra write and lookup. Asking the model to remember is asking it for information it does not have."},

{ id:"hddp-e1-03", exam:"CCDV-P", d:"e1", sk:"DVP-1.4", difficulty:"hard", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A coding agent averages 180 turns per session. Its context is a cached 30k-token prefix of tools and system prompt, followed by a conversation in which file-read results make up about 70% of the tokens. The team enabled automatic tool-result clearing with a low trigger and no minimum clearing amount. Sessions now stay small, but cost per session went up and cache-write tokens are far higher than before. The goal is lower cost per session with no loss in task success. What change fits best?",
  a:0,
  opts:["Raise the clearing trigger and set a minimum amount to clear on each pass, so every cache invalidation reclaims enough to pay for itself.",
        "Turn clearing off and rely on the cached prefix, since cache reads are cheap enough that carrying the full context costs less overall.",
        "Exclude the file-read tool from clearing, since its results are the largest share of tokens and the most likely to be needed again.",
        "Replace clearing with compaction on every turn, since one summary per turn disturbs the cache less than repeated small clearing passes."],
  why:"Clearing tool results invalidates the cached prefix from the point of clearing, so each pass forces a fresh cache write. With a low trigger and no minimum, the agent clears small amounts often and pays a write each time, which is what the telemetry shows. Anthropic's context-editing documentation recommends a minimum clearing amount for exactly this reason: fewer, larger passes so each invalidation is worth it. Turning clearing off is the strongest distractor — cache reads are cheap — but 180 turns of file reads eventually exhaust the context window, which threatens task success. Excluding the dominant tool defeats the purpose, and compacting every turn rewrites the conversation constantly."},

/* ---- e2: Production Integration, Reliability, and Knowledge Grounding (20%) ---- */

{ id:"hddp-e2-01", exam:"CCDV-P", d:"e2", sk:"DVP-2.1", difficulty:"hard", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A claims platform's reliability layer treats every failed or unusual outcome the same way: three retries with backoff on the primary model, then failover to a secondary model on another platform. A week of logs shows four outcome types: <code>429</code> with a <code>retry-after</code> header, <code>529</code>, <code>stop_reason: \"refusal\"</code> and <code>stop_reason: \"model_context_window_exceeded\"</code>. The team must cut wasted spend without lowering the share of claims processed. Which redesign is best?",
  a:2,
  opts:["Keep backoff retries for all four, but drop the failover step, since the secondary platform adds cost without adding any capability.",
        "Fail over immediately on all four outcomes, since a different model on a different platform sidesteps every one of these conditions.",
        "Honor backoff on 429 and 529, send refusals to a fallback model or review, and shrink the input on context-window stops before retrying.",
        "Retry 429 and 529 only, and record refusals and context-window stops as completed, since both come back as successful HTTP 200 responses."],
  why:"Each outcome has a different cause, so each needs a different response. 429 is a rate limit with a stated wait, and 529 is temporary overload; both are what backoff exists for. A refusal arrives as HTTP 200 with its own stop reason, and Anthropic's documentation notes that retrying on another Claude model usually succeeds, so retrying the same model three times mostly wastes spend. A context-window stop means the input plus output filled the window, and the same input fails anywhere with a similar window until it is trimmed or compacted. Immediate failover for everything is the strongest distractor, since it does help refusals and sustained 529s, but it pays for a second platform on rate limits that only needed a short wait and on context stops it cannot fix."},

{ id:"hddp-e2-02", exam:"CCDV-P", d:"e2", sk:"DVP-2.2", difficulty:"hard", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"An enrichment pipeline must process 2 million product descriptions within 72 hours. Each call carries about 1,200 input tokens, 1,000 of them a shared instruction prefix, and produces about 400 output tokens. At the current tier the real-time path would finish in roughly 30 hours, limited by output tokens per minute. Finance wants the lowest cost that still meets the 72-hour deadline, with the current model and prompt. Which plan is best?",
  a:0,
  opts:["Submit through the Message Batches API with the shared prefix cached, since batch pricing and cache reads stack and the deadline allows async work.",
        "Run on the real-time API with the shared prefix cached, since it finishes in 30 hours and caching already removes most of the input cost.",
        "Request a higher rate-limit tier and run in real time, since output tokens per minute is the constraint that binds on the current plan.",
        "Split the job across several workspaces in the organization, so that each workspace's own limits add up to a higher combined throughput."],
  why:"Two plans meet the deadline, so cost decides. Real-time with caching finishes in 30 hours, which makes it the strongest distractor, but it pays full price for every output token. The Batches API bills at half the standard rate and its discount stacks with prompt caching (cache hits in a batch are best-effort, so the halving is the part to count on). Two million requests split into batches under the per-batch limit of 100,000 requests or 256 MB; most batches finish within an hour and any batch expires after 24, which leaves room inside 72 hours to resubmit expired requests. The binding constraint for this decision is cost, not throughput, so a higher tier solves a problem the deadline does not pose, and splitting across workspaces does not reduce spend at all."},

{ id:"hddp-e2-03", exam:"CCDV-P", d:"e2", sk:"DVP-2.4", difficulty:"hard", kind:"scenario",
  q:"A policy-QA assistant answers 15% of a 400-question labeled set wrongly. Stage-level logs break the failures down: in 60% the gold passage is not among the top 50 candidates at all; in 25% it is in the top 50 but not the final 5; in 15% it is in the final 5 and the answer is still wrong. The documents use internal acronyms heavily, while many failing queries spell the terms out in full. You have budget for one change this sprint. Which is best?",
  a:3,
  opts:["Add a reranker over the top 50 candidates, since rerankers give the largest quality gains in most published retrieval pipelines.",
        "Require the answer to quote its supporting passage, since unsupported answers are the most visible failure to the users.",
        "Pass the top 20 passages to the model instead of the top 5, since the model can locate the gold passage among more candidates.",
        "Add lexical search with acronym expansion to candidate generation, since most failures never reach the top 50 at all."],
  why:"Stage-wise diagnosis assigns each failure to the first stage that lost the gold passage, and the largest share — 60% — is lost at candidate generation. The acronym mismatch explains why: a spelled-out query and an acronym-heavy document match poorly on embeddings alone, and lexical search with expansion addresses that directly. A reranker is the strongest distractor and a sound general practice, but it can only reorder candidates that were found, so its ceiling here is the 25%. Passing more passages also works only on that 25% and adds noise, and quoting requirements touch only the final 15%. With one change to spend, the stage holding the most failures wins."},

/* ---- e3: Observability and Production Monitoring (12%) ---- */

{ id:"hddp-e3-01", exam:"CCDV-P", d:"e3", sk:"DVP-3.1", difficulty:"hard", kind:"scenario",
  q:"A health-tech company runs a Claude-based triage agent under a zero-data-retention arrangement and a policy that no patient data may reach third-party tools. Engineers need to find out why some sessions loop, calling the same tool over and over. The only tracing platform available is a third-party SaaS vendor. Which instrumentation plan best serves both debugging and the policy?",
  a:1,
  opts:["Send full traces with content to the vendor, since the zero-data-retention arrangement already ensures that none of it is stored.",
        "Send spans, tool names, argument hashes and token counts to the vendor, and keep redacted content in an internal access-controlled store.",
        "Disable tracing in production and reproduce looping sessions in staging with synthetic patient data whenever a report comes in.",
        "Send content to the vendor after a PII redactor has run, since redaction removes the identifiers the policy is concerned with."],
  why:"Zero data retention governs Anthropic's handling of requests, not what a tracing vendor stores, so the first option breaks the policy. Redacting before export is the strongest distractor, but redactors are probabilistic and the policy is absolute: any missed identifier is a violation. The tiebreak is that loop detection does not need content at all. Span structure plus a hash of each tool call's arguments shows the same call repeating, token counts show the cost, and the rare case that needs the text can be read from an internal store the company controls. Staging reproduction of a non-deterministic loop with synthetic data may never trigger it."},

/* ---- e4: Advanced Debugging and Incident Response (10%) ---- */

{ id:"hddp-e4-01", exam:"CCDV-P", d:"e4", sk:"DVP-4.1", difficulty:"hard", kind:"scenario",
  q:"A multi-agent coding system with planner, implementer and tester agents fails on about 8% of runs of the same task with identical inputs. In failing runs the tester reports that all tests pass, yet CI fails. Traces show the tester's test command ran in the planner's scratch directory, because the harness reuses one shell session across agents and the planner sometimes ends its turn after a <code>cd</code>. The team wants a fix that removes the failure rather than making it rarer. Which change does that?",
  a:2,
  opts:["Instruct the tester in its system prompt to always change to the repository root before it runs any of the tests.",
        "Tell the planner in its system prompt never to change directories, reinforced with a few-shot example of the rule.",
        "Give each agent its own shell session in the harness, or pass an explicit working directory on every tool call.",
        "Raise the tester's effort level so that it inspects its working environment more carefully before reporting results."],
  why:"The origin is shared mutable state in the harness: one agent's shell state leaks into another's tool calls, and whether it bites depends on how the planner happens to end its turn, which is why the failure is intermittent. Prompting the tester to cd first is the strongest distractor, and it would make failures much rarer, but it relies on the model complying every time, and the constraint asks for removal. Fixing isolation in the harness, with per-agent sessions or an explicit working directory on every call, makes the leak impossible. Prompting the planner moves the same probabilistic fix upstream, and more effort does not repair the environment."},

/* ---- e5: Evaluation Engineering and Quality Assurance (12%) ---- */

{ id:"hddp-e5-01", exam:"CCDV-P", d:"e5", sk:"DVP-5.2", difficulty:"hard", kind:"scenario",
  q:"You calibrate an LLM judge on 500 human-labeled support replies. Overall agreement with humans is 89%. Broken down by the human label, the judge agrees on 96% of replies humans rated acceptable, but on only 41% of the replies humans rated unacceptable, which make up 12% of the set. The judge is meant to gate releases, where shipping a regression is expensive. Which assessment is most accurate?",
  a:0,
  opts:["The judge is not fit to gate yet, because it passes most unacceptable replies, which are the cases a release gate exists to catch.",
        "The judge is fit to gate, because 89% agreement with human labels is within the range usually seen between human raters.",
        "The judge is fit to gate if paired with a stricter pass threshold, since a tighter gate will offset its leniency on bad replies.",
        "The judge needs a far larger calibration set before any conclusion, since 500 labels cannot support any per-class breakdown."],
  why:"Overall agreement is dominated by the 88% of replies that are acceptable, so it hides the number that matters for a gate: how often the judge catches a bad reply. At 41%, it misses most of them. That makes 89% agreement the trap and the second option the strongest distractor. A stricter threshold on an aggregate score cannot recover a reply the judge has already scored as good, and while 60 unacceptable examples is a modest sample, a 41% catch rate is far enough from acceptable that more data will not reverse the conclusion. The judge needs a better rubric or examples for failure cases, then recalibration."},

{ id:"hddp-e5-02", exam:"CCDV-P", d:"e5", sk:"DVP-5.1", difficulty:"hard", kind:"scenario",
  q:"A team's release gate requires a candidate prompt to score at least the baseline on a 600-case golden set. A prompt change passes with 91.5% against a baseline of 91.2%, yet production then regresses on multi-turn conversations, which are 30% of live traffic but only 4% of the golden set. Which change to the release criteria best prevents this class of miss?",
  a:3,
  opts:["Require the candidate to beat the baseline by at least two points, so that small aggregate gains are not mistaken for real improvement.",
        "Double the golden set to 1,200 cases sampled the same way, so that the aggregate score carries a narrower confidence interval.",
        "Add an LLM judge alongside the exact-match checks, so that open-ended multi-turn answers are scored more generously and fairly.",
        "Stratify the set to match traffic, and require no significant regression in any segment rather than only in the aggregate."],
  why:"The miss has two causes: multi-turn traffic is underrepresented, so it barely moves the aggregate, and the gate looks only at the aggregate. Stratifying to traffic and gating per segment fixes both. Doubling the set is the strongest distractor, since a larger sample does tighten the aggregate's interval, but sampled the same way it keeps multi-turn at 4% and keeps averaging the regression away. A higher margin blocks good changes along with bad ones without looking at segments, and a more generous judge addresses scoring style, not coverage."},

/* ---- e6: Cost and Latency Optimization at Scale (8%) ---- */

{ id:"hddp-e6-01", exam:"CCDV-P", d:"e6", sk:"DVP-6.1", difficulty:"hard", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"After a release that personalizes responses, cost per request rose 2.4 times. Usage telemetry shows <code>cache_creation_input_tokens</code> is now nonzero on nearly every request, while <code>cache_read_input_tokens</code> is near zero. The new code inserts the user's name and plan tier into the system prompt, ahead of a 20k-token static policy section that carries the cache breakpoint. Which fix best restores cost while keeping the personalization?",
  a:1,
  opts:["Switch the cache lifetime to one hour, since entries are expiring before the next request from the same user arrives.",
        "Move the personal details after the static policy section, so the cached prefix is byte-identical across every user.",
        "Add a second breakpoint just before the personal details, so the part of the prompt ahead of them is cached on its own.",
        "Accept per-user cache entries, since each user's repeat requests inside the cache lifetime will still read from the cache."],
  why:"A cache hit needs an exact prefix match up to the breakpoint, and the personal details now sit inside that prefix, so every user writes their own copy of the 20k-token policy. Moving variable content after the stable content restores one shared prefix for everyone. A breakpoint before the details is the strongest distractor, and it is valid caching technique, but here it caches only the short text ahead of the details while the large policy section still follows them and stays per-user. Per-user entries hit only for users who return within the lifetime, which the near-zero read rate shows is rare, and a longer lifetime does not fix a prefix that differs by user."},

/* ---- e7: Runtime Guardrails and Production Security (11%) ---- */

{ id:"hddp-e7-01", exam:"CCDV-P", d:"e7", sk:"DVP-7.2", difficulty:"hard", kind:"scenario",
  q:"A sales-research agent reads private CRM records, browses arbitrary public web pages, posts summaries to an internal chat channel and can call a webhook on an enrichment vendor. Product requires it to keep both CRM access and open web browsing. A red team exfiltrated CRM data through a web page that told the agent to call the webhook with records encoded in the query string. Which mitigation best fits the product constraint?",
  a:2,
  opts:["Add an injection classifier on fetched web pages, since blocking malicious instructions at input removes the attack at its source.",
        "Remove open browsing and give the agent a curated set of pre-fetched sources, since untrusted input is the root of the attack.",
        "Fix the webhook's parameters and let browsing fetch only URLs already in context, closing that exfiltration path.",
        "Add a system-prompt rule forbidding the agent from putting CRM data into any tool arguments, reinforced with worked examples."],
  why:"Exfiltration needs three things at once: private data, untrusted input and a channel out. The product constraint fixes the first two in place, so the structural fix must remove the third. Open browsing is itself a channel, since a fetched URL can carry data in its query string, so it has to be constrained along with the webhook: the webhook takes only fixed parameters, and fetches are limited to URLs that already appeared in context, which is the rule Anthropic's web fetch tool applies to make it much harder for the model to compose a URL with records in it, though its documentation notes that some residual risk remains. The agent still reads any page it is led to. Removing browsing is the strongest distractor, and it would break the chain, but the constraint rules it out. A classifier is a useful layer but probabilistic, and a determined injection eventually gets past it; a prompt rule is weaker still."},

{ id:"hddp-e7-02", exam:"CCDV-P", d:"e7", sk:"DVP-7.3", difficulty:"hard", kind:"scenario",
  q:"A platform runs 40 agents that share one cloud service account with broad permissions and a static key. After an incident, the audit log shows only that service account deleting a storage bucket, and nobody can tell which agent did it. Security wants every action attributable and a smaller blast radius; the platform team wants as little per-agent credential maintenance as possible. Which design best meets all three goals?",
  a:3,
  opts:["Keep the shared account, but have each agent write its own name to an application log before every cloud action it takes.",
        "Create a static key for each agent with the same broad permissions, so that each action in the audit log names its agent.",
        "Keep one account with permissions narrowed to the union of what all 40 agents need, and review that union every quarter.",
        "Give each agent its own workload identity with scoped roles and short-lived federated credentials, so logs name every caller."],
  why:"Each partial option satisfies one goal. Per-agent static keys give attribution but keep the broad permissions and add 40 secrets to rotate, so they are the strongest distractor and fail the maintenance goal. A narrowed shared account shrinks the blast radius somewhat but leaves attribution unsolved, and self-reported application logs are not an authoritative audit trail. A workload identity per agent, with roles scoped to that agent's needs and short-lived credentials issued through federation, meets all three at once: the cloud audit log names the agent, each agent can touch only what it needs, and no static secret exists to maintain."},

/* ---- e8: Agent Fleet Operations for Software Delivery (10%) ---- */

{ id:"hddp-e8-01", exam:"CCDV-P", d:"e8", sk:"DVP-8.2", difficulty:"hard", kind:"scenario",
  q:"An AI code reviewer ran in shadow mode for six weeks on 2,400 pull requests. Against human reviewers' findings: on security issues it caught 92% of what humans caught, with one false alarm per 40 PRs; on logic bugs it caught 55%, with one false alarm per 10 PRs; on style it raised many issues humans skipped, with one false alarm per 3 PRs. Leadership wants it gating merges this quarter while keeping developers' trust. Which plan is best?",
  a:0,
  opts:["Gate merges only on security findings, keep logic findings advisory, and turn style findings off or into suggestions.",
        "Gate merges on all three categories, since overall it raises more issues than human reviewers did across the sample.",
        "Gate merges on logic bugs first, since logic errors are the costliest of the three categories when they reach production.",
        "Stay in shadow mode for another quarter, since 55% recall on logic bugs shows it is not yet ready for any merge gating."],
  why:"Calibration is per category, and so is the gating decision. Security findings show high recall and a false-alarm rate developers will tolerate, so they can gate now and meet leadership's deadline. Logic findings are useful but too noisy and too incomplete to block on, so they stay advisory; style findings at one false alarm every three PRs would burn trust in weeks. Staying in shadow is the strongest distractor, since logic recall is genuinely weak, but it treats the reviewer as one undifferentiated tool and ignores a category that has already earned a gate. Gating everything or gating on logic first ignores the measured numbers."}

);
