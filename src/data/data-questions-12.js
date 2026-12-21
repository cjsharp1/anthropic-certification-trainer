/* CCAR-P drill questions for the objectives guide v1.1 (effective 2026-12-07)
 * added or sharpened: deployment surface and agent runtime selection,
 * value-based decisions under a cost or SLA ceiling, augmented-LLM and
 * Skills-based patterns, contextual retrieval, connection mechanisms,
 * progressive discovery, idempotent side effects, trials per case, judge
 * biases, migration against a deprecation timeline, compliance controls,
 * risk ranking, unsupportable SLAs, decision records, handoff packages,
 * plugin distribution and permission modes.
 *
 * These sit in the drill pool; the held-out bank is data-questions-held-pr.js.
 * Domain ids follow data-exams.js, not the guide's numbering (p2 is guide
 * domain 1, p6 is 2, p1 is 3, p3 is 4, p4 is 5, p5 is 6, p7 is 7).
 *
 * Anything resting on a product detail (which surface offers which feature,
 * which runtime is ZDR-eligible, permission mode names) is marked volatile
 * and dated, so a stale answer can be found when the platform moves. Option
 * lengths are balanced by measurement, not by eye: the validator's length
 * tell counts characters, and so do candidates.
 */
QUESTIONS.push(

/* ---- p2 / D1: Solution Design and Architecture ---- */

{ id:"prx-001", exam:"CCAR-P", d:"p2", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A company standardized on Azure wants Claude for an internal agent that loads Agent Skills, and policy requires that the usage be billed through the Azure Marketplace. Which deployment choice fits both constraints?",
  a:2,
  opts:["A Foundry deployment hosted on Azure, with Skills enabled per request",
        "The Anthropic API directly, billed separately outside the Azure account",
        "A Foundry deployment hosted on Anthropic, which supports Agent Skills",
        "Amazon Bedrock, reached over a cross-cloud private network link"],
  why:"On Microsoft Foundry the hosting option decides feature availability: deployments hosted on Azure reject Agent Skills, code execution, the Files API and programmatic tool calling with a 400, while deployments hosted on Anthropic support them and still bill through the Azure Marketplace. The direct API and Bedrock both break the stated procurement constraint."},

{ id:"prx-002", exam:"CCAR-P", d:"p2", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A team needs agents that run for hours on asynchronous research tasks, with sandboxed code execution and session state that persists between steps. It has no platform team to operate infrastructure and no zero-data-retention requirement. Which agent runtime fits?",
  a:0,
  opts:["Claude Managed Agents, which hosts the loop, sandbox and session state",
        "A Messages API loop written in-house, with state kept in a database",
        "Headless Claude Code run on a self-managed fleet of CI build runners",
        "The Agent SDK embedded inside the team's existing web service process"],
  why:"Managed Agents is the runtime built for long-running asynchronous work: Anthropic runs the harness, the sandbox and the event history, so the team operates none of it. The other three are all viable and each makes the team own the loop, the sandbox or the session store, which the missing platform team rules out. The absent ZDR requirement matters, because hosted Managed Agents sessions are stateful and are not ZDR-eligible."},


{ id:"prx-004", exam:"CCAR-P", d:"p2", kind:"scenario",
  q:"A support platform has a ceiling of $0.40 per ticket, and its stated value pillar this year is solution cost. Proposal A adds a premium-tier agent that resolves 8% more tickets at $0.55 each. Proposal B adds caching and routing that cut cost to $0.22 with resolution unchanged. Which is the sound decision?",
  a:1,
  opts:["Proposal A, since resolution rate is what customers actually experience",
        "Proposal B, since A breaches the per-ticket ceiling whatever it adds",
        "Proposal A, routed only to the hardest tickets to hold the average down",
        "Proposal A, since an 8% gain outweighs a cost difference of this size"],
  why:"A stated ceiling is a constraint, not a weight: an option that breaches it is out before value is compared, and B also serves the named pillar directly. Routing A to the hardest tickets is a good idea in general, but the ceiling here is per ticket, so those tickets still breach it. The honest move with the 8% is to take it to the sponsor as a case for changing the ceiling, not to ship around it."},

{ id:"prx-005", exam:"CCAR-P", d:"p2", kind:"scenario",
  q:"A team needs a single-turn assistant that answers employee policy questions using retrieval and one lookup tool. The steps never vary, and governance wants each answer traceable to its sources. Which architectural pattern fits?",
  a:3,
  opts:["An autonomous agent that plans its own retrieval and tool sequence",
        "An orchestrator that delegates each question to specialist subagents",
        "A multi-step workflow chaining separate summarize and verify calls",
        "An augmented LLM: one call enriched with retrieval, tools and memory"],
  why:"The augmented LLM, a single model call given retrieval, tools and memory, is the building block Anthropic's agent guidance starts from, and it is enough when the path is fixed and single-turn. An agent or orchestrator adds planning freedom the task does not need and makes traceability harder; a chained workflow adds steps without a stated reason such as a separate verification requirement."},

{ id:"prx-006", exam:"CCAR-P", d:"p2", kind:"scenario",
  q:"Five product teams each need the same contract-review procedure: a checklist, reference clauses and a validation script. Governance wants one owned version, with changes reviewed centrally. Which pattern fits the reuse and governance constraints?",
  a:0,
  opts:["Package the procedure as a Skill that agents load when a task needs it",
        "Paste the procedure into each team's prompt, kept in sync by review",
        "Fine-tune a model for each team on correctly reviewed contracts",
        "Build a contract-review agent that every team's agent hands off to"],
  why:"A Skill packages instructions, reference files and scripts as one versioned unit that loads only when relevant, so there is one owner and one change process while each team's agents keep their own context. Copied prompts fork five ways. A dedicated agent is defensible and adds a hop and a service to run for what is a procedure, not a separate actor. A fine-tuned model hides the procedure where no reviewer can see a change to it."},

{ id:"prx-007", exam:"CCAR-P", d:"p2", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A public-sector workload must run on Amazon Bedrock in one specific AWS region. The design assumes the newest model tier and features the team has so far tested only on the Anthropic API. What should be confirmed first?",
  a:3,
  opts:["That the prompt templates render identically on the two endpoints",
        "That the Anthropic API key can be reused for the Bedrock deployment",
        "That Bedrock's rate limits match those of the account used in testing",
        "That the model and the features it relies on are offered in that region"],
  why:"Model and feature availability differ by surface and by region, so a design validated on one surface has to be checked against the target before anything else is built on it. Bedrock authenticates through AWS IAM rather than an Anthropic key, and rate limits are worth checking second; neither matters if the model or a feature the design depends on is not offered where the workload must run."},

/* ---- p1 / D3: Integration ---- */

{ id:"prx-008", exam:"CCAR-P", d:"p1", kind:"scenario",
  q:"A RAG pipeline over contracts retrieves chunks such as \"the term is extended by 12 months\" that lose their meaning once split from their document. Retrieval precision is the binding constraint. Which indexing change addresses it most directly?",
  a:0,
  opts:["Prepend a short generated context of the source document to each chunk",
        "Double the chunk size so each one carries more of its surrounding text",
        "Switch to an embedding model trained specifically on legal language",
        "Retrieve twice as many chunks and let the model sort out relevance"],
  why:"Contextual retrieval prepends a brief, generated description of where a chunk sits in its source before the chunk is embedded and keyword-indexed, so a fragment about \"the term\" becomes findable as part of a named agreement. Larger chunks dilute relevance and cost tokens, a domain embedding model cannot restore context the chunk never had, and wider retrieval swaps a precision problem for a context-noise one."},

{ id:"prx-009", exam:"CCAR-P", d:"p1", kind:"scenario",
  q:"A contextual-retrieval pipeline sometimes returns only low-scoring chunks for queries containing rare product codes. The latency budget allows one extra step. Which fallback configuration maximizes retrieval quality within it?",
  a:2,
  opts:["Answer from whichever chunks rank highest, whatever their scores",
        "Escalate every low-scoring query to a human agent for an answer",
        "Below a score threshold, fall back to exact keyword search on the code",
        "Keep raising the retrieval depth until some scores look acceptable"],
  why:"Rare identifiers such as product codes are exactly where embeddings are weak and lexical matching is strong, so a score threshold that triggers exact keyword search spends the one extra step where it helps. Answering from weak chunks invites unsupported answers, sending every miss to a person ignores that most are recoverable, and deeper retrieval returns more of the same weak matches."},

{ id:"prx-010", exam:"CCAR-P", d:"p1", kind:"scenario",
  q:"One platform team's agent needs to run the team's existing deployment CLI from a CI job. No other team, client or application will use the integration. Which connection mechanism do these constraints favor?",
  a:1,
  opts:["Wrap the CLI in an MCP server so that the agent can discover it",
        "Have the agent call the CLI directly through a scoped shell tool",
        "Hand each deployment off to a separate agent that owns releases",
        "Rebuild the CLI as a REST service that the agent calls over HTTP"],
  why:"MCP earns its overhead through reuse across independently maintained clients; with one consumer, an existing CLI and a CI context, a direct, narrowly allowed shell invocation is the lower-latency choice with fewer moving parts. Agent-to-agent handoff is for passing a stateful task to another actor, and rebuilding the CLI is work with no stated driver."},

{ id:"prx-011", exam:"CCAR-P", d:"p1", kind:"scenario",
  q:"A triage agent must pass a customer case to a billing agent owned by another team, which keeps its own tools, credentials and conversation state for the rest of the case. Which connection mechanism fits?",
  a:3,
  opts:["Expose the billing tools to the triage agent through an MCP server",
        "Give the triage agent the billing team's API credentials directly",
        "Copy the billing agent's system prompt into the triage agent's",
        "An agent-to-agent handoff that passes the case and its context"],
  why:"When the receiving side is an actor with its own state, tools and credentials, and it continues the work, a handoff transfers the task with its context while each team keeps its own security boundary. Exposing billing tools over MCP makes the triage agent hold capability it should not, sharing credentials is a privilege escalation, and copying the prompt duplicates behavior without the other team's tools."},

{ id:"prx-012", exam:"CCAR-P", d:"p1", kind:"scenario",
  q:"An agent can reach 140 tools across a dozen MCP servers, and their definitions alone take a large share of every request. Most tasks use three or four of the tools. Which context strategy fits these economics?",
  a:2,
  opts:["Load every definition up front so the agent never misses a tool",
        "Split the tools evenly across four agents of about thirty-five each",
        "Let the agent search for and load tool definitions as it needs them",
        "Shorten every tool description to a single line to save tokens"],
  why:"Progressive discovery keeps only what the current step needs in context, through a search over tool definitions or Skills whose full content loads on demand, so per-request cost tracks the task rather than the catalog. Loading everything pays for 140 definitions to use four and makes tool selection harder; splitting by count is an arbitrary seam; one-line descriptions degrade selection to save tokens."},

{ id:"prx-013", exam:"CCAR-P", d:"p1", kind:"scenario",
  q:"An agent's create_refund tool times out now and then, and the loop retries it. Finance later finds that some customers were refunded twice. Which reliability control fixes this without giving up the retry?",
  a:0,
  opts:["An idempotency key per refund, which the payment service deduplicates",
        "Remove retries from the tool, and surface every timeout to the user",
        "Lengthen the tool's timeout so that slow calls finish on the first try",
        "Instruct the model in its prompt never to call the refund tool twice"],
  why:"A timeout means the caller did not hear back, not that the refund failed, so a blind retry can repeat a side effect that already happened. An idempotency key generated once per intended refund lets the service recognize the repeat and return the original result. Removing retries loses resilience, a longer timeout narrows the window without closing it, and a prompt instruction is not a guarantee."},

{ id:"prx-014", exam:"CCAR-P", d:"p1", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"Error traces from a production integration show bursts of HTTP 529 overloaded responses on one model, while 429 responses are rare and the account is well under its rate limits. Which reliability control fits this pattern?",
  a:1,
  opts:["Request a higher rate limit, since the account is plainly at its cap",
        "Retry with backoff, then route to a fallback model if overload lasts",
        "Retry each failed request immediately, as many times as it takes",
        "Cache every response so that repeated requests skip the model"],
  why:"A 429 is your own rate limit; a 529 means the service is temporarily overloaded, which a limit increase does not touch. Bounded retry with exponential backoff absorbs short bursts, and a configured fallback to another model or surface keeps the path serving when the overload persists. Immediate unbounded retries add load to an overloaded service, and caching helps only repeated requests."},

/* ---- p3 / D4: Evaluation, Testing, and Optimization ---- */

{ id:"prx-015", family:"repeated-trials-paired-eval", exam:"CCAR-P", d:"p3", kind:"scenario", volatile:true, contentDate:"2026-12-16",
  q:"Two prompt configurations are compared on 80 cases with one run each. Re-running the same configuration flips the outcome on about 10% of cases. Which experimental design gives an interpretable comparison?",
  a:0,
  opts:["Run each case several times per configuration, then compare pass rates",
        "Run each configuration a second time and keep whichever score is higher",
        "Set temperature to zero, which makes every run fully reproducible",
        "Double the set to 160 cases while still running each case only once"],
  why:"When one configuration flips on a tenth of cases from run to run, a single pass per case cannot separate the configuration's effect from sampling noise. Several trials per case give a per-case pass rate under each configuration, and a paired comparison on the same cases shows whether the difference exceeds the variance you measured. Temperature is not a lever: current models and API versions reject sampling parameters, and even temperature zero never guaranteed identical outputs. More single-run cases add power without ever measuring the run-to-run variance."},


{ id:"prx-017", exam:"CCAR-P", d:"p3", kind:"scenario",
  q:"An LLM judge rates support answers for helpfulness, and its scores diverge from human review: the judge consistently prefers longer answers that reviewers mark as padded. Which correction addresses the responsible bias?",
  a:2,
  opts:["Swap the order of candidate answers and average the two judgments",
        "Use a judge from a different model family than the generator",
        "Score against a rubric with explicit criteria that penalize padding",
        "Re-run the judge each week against a fixed, human-labeled anchor set"],
  why:"Verbosity bias is a judge rewarding length as a proxy for quality, so the fix is to grade against explicit criteria that name what counts, concision included, and to check those scores against human labels. Order swapping corrects position bias, a different judge family addresses self-preference, and an anchor set detects drift; each is sound practice aimed at a different bias."},

{ id:"prx-018", exam:"CCAR-P", d:"p3", kind:"scenario",
  q:"A pairwise judge compares outputs from two candidate models, and the judge is the same model as one of the candidates. It prefers that candidate's outputs far more often than blind human raters do. What is the best correction?",
  a:0,
  opts:["Use a judge from a different model, calibrated against human labels",
        "Present the two outputs to the judge in randomized order every time",
        "Ask the judge to explain its reasoning before giving its verdict",
        "Raise the number of cases until the preference rate stabilizes"],
  why:"Self-preference is a judge favoring outputs that resemble its own, and it cannot be prompted away while the judge is one of the contestants. A judge independent of both candidates, checked against human labels, removes the conflict. Randomized order corrects position bias, reasoning first may improve consistency without removing the preference, and more cases make a biased rate more precise rather than less biased."},

{ id:"prx-019", exam:"CCAR-P", d:"p3", kind:"scenario",
  q:"An automated judge's pass rate rose six points over three months with no change to the system under test. The judge is called through a model alias rather than a dated version. What is the likely cause and correction?",
  a:2,
  opts:["Production quality improved, so the suite's bar should now be raised",
        "Position bias: randomize the order in which candidates are shown",
        "Judge drift: pin its version and recheck it against labeled anchors",
        "Verbosity bias: cap response length before the judge sees outputs"],
  why:"A rising score with nothing changed under test points at the measuring instrument. A judge called through an alias can move to a new snapshot, and its standard moves with it. Pin the judge to a dated version and re-score a fixed, human-labeled anchor set periodically, so any shift in the judge shows up as disagreement with the labels rather than as phantom improvement."},


/* ---- p4 / D5: Governance, Safety, and Risk Management ---- */

{ id:"prx-021", exam:"CCAR-P", d:"p4", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A client's compliance obligation requires that prompts and outputs are not retained by the model provider. Which control set evidences that obligation?",
  a:0,
  opts:["A ZDR arrangement plus a check that each feature used is ZDR-eligible",
        "Encryption of every prompt in transit, with keys held by the client",
        "A contractual promise that request logs are deleted within thirty days",
        "PII redaction applied to all prompts before they leave the network"],
  why:"Zero data retention is an arrangement that covers eligible features, not a blanket property: features that keep state server-side, such as hosted Managed Agents sessions, are outside it. The evidence is the arrangement plus a feature inventory showing each one in use is eligible. Encryption in transit says nothing about retention, deletion after thirty days is retention, and redaction lowers sensitivity without stopping retention."},

{ id:"prx-022", exam:"CCAR-P", d:"p4", kind:"scenario",
  q:"A multi-tenant SaaS product keeps every customer's documents in one shared vector index. The retrieval tool filters by a tenant ID that the model passes as an argument in its tool call. What is the compliance flaw?",
  a:1,
  opts:["The tenant ID should be encrypted inside the index metadata at rest",
        "The model chooses the filter, so isolation rests on model behavior",
        "A shared index costs more to run than separate per-tenant indexes",
        "Tool calls should be logged for audit before retrieval is permitted"],
  why:"If the tenant filter is an argument the model supplies, a confused run or an injected instruction can query another tenant's documents. Isolation has to be enforced by the server from the authenticated session, through per-tenant indexes or a filter the application applies and the model cannot set. Audit logging records a breach rather than preventing it."},

{ id:"prx-023", exam:"CCAR-P", d:"p4", kind:"scenario",
  q:"An unattended overnight agent shares one API quota with the customer-facing product and can loop on tool calls. Of the risks listed in its deployment review, which ranks highest by exposure?",
  a:2,
  opts:["Occasional low-quality summaries in the agent's overnight reports",
        "A model deprecation notice arriving within the next eighteen months",
        "Token and quota exhaustion that takes the customer product offline",
        "Slightly higher latency on the agent's tool calls during peak hours"],
  why:"Exposure combines likelihood and consequence: a loop running unattended against a shared quota can plausibly exhaust it, and the consequence lands on customers rather than on the agent. A separate key or per-workload quota, spend caps and loop limits close it. The other risks are real and are either bounded, announced well in advance, or invisible to users."},

{ id:"prx-024", exam:"CCAR-P", d:"p4", kind:"scenario",
  q:"An agent loads a community MCP server from a public registry and a third-party Skill, both set to track their latest versions. Which control addresses the dependency and supply-chain risk?",
  a:3,
  opts:["Run the agent on a larger model that is better at resisting manipulation",
        "Add a system prompt instruction telling the agent to distrust them",
        "Rely on the registry's popularity ratings to vet each new release",
        "Pin reviewed versions, and treat their outputs as untrusted content"],
  why:"Tracking latest means any upstream change, malicious or careless, runs in your agent without review, and a Skill can bundle both instructions and scripts. Pinning reviewed versions makes each update a deliberate decision, and treating MCP responses and Skill content as untrusted keeps them out of the instruction channel. Model size and prompt warnings compete with an attack rather than containing it, and popularity is not review."},

{ id:"prx-025", exam:"CCAR-P", d:"p4", kind:"scenario",
  q:"An eval reports that a support assistant's answers score lower for customers who write in one regional variety of English. Blind human review finds no quality difference, and every reference answer in the eval was written in another variety. What is the bias source?",
  a:2,
  opts:["Training data bias, mitigated by tuning on more text in that variety",
        "Prompt framing bias, mitigated by rewriting the system instructions",
        "Evaluation design bias, fixed by rebuilding the references and rubric",
        "Traffic sampling bias, mitigated by weighting results by region"],
  why:"When blind human review finds parity and the metric does not, the disparity lives in the measurement: references written in one variety penalize correct answers phrased in another. The mitigation belongs in the eval, with references and a rubric that do not reward one variety's surface form. Changing the data or the prompt would alter a system the evidence says is not the source."},

{ id:"prx-026", exam:"CCAR-P", d:"p4", kind:"scenario",
  q:"A regulator requires a complete audit trail for every automated decision, and the privacy team requires that raw personal data never be stored in logs. Which logging design satisfies both obligations?",
  a:1,
  opts:["Log full prompts and outputs to a restricted store with tight access",
        "Log decisions with redacted inputs and references to source records",
        "Skip logging model inputs entirely, keeping only the final decisions",
        "Keep full logs for thirty days, then delete them to meet the privacy rule"],
  why:"Redacting personal data at capture while keeping the decision, the model and prompt versions, the structure of the assembled context and pointers to the governed source records lets an auditor reconstruct a decision without the log becoming a second copy of personal data. A restricted store still stores the data, dropping inputs breaks reconstruction, and deleting after thirty days fails the audit obligation."},

/* ---- p6 / D2: Claude Models, Prompting, and Context Engineering ---- */

{ id:"prx-027", exam:"CCAR-P", d:"p6", kind:"scenario",
  q:"An agent's requests carry a 9,000-token tool and Skill catalog, a 3,000-token policy block, the conversation so far, and a per-request timestamp that currently sits at the top of the system prompt. Which ordering maximizes cache reuse?",
  a:3,
  opts:["Keep the timestamp first, and add a breakpoint after the policy block",
        "Move the catalog to the end, since it is the largest block of the prompt",
        "Order does not matter as long as a breakpoint sits on the final block",
        "Stable catalog and policy first, a breakpoint, then dynamic content"],
  why:"A cache hit needs an identical prefix up to the breakpoint, so anything that changes per request must come after it; a timestamp at the top invalidates everything behind it on every call. Putting the large, stable catalog and policy first with a breakpoint after them, and the conversation and timestamp after that, lets every request reuse the expensive part."},

{ id:"prx-028", exam:"CCAR-P", d:"p6", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A coding agent runs sessions lasting several hours. Old tool results crowd its context, yet a few facts discovered early must stay available for the whole session. Which context lifecycle strategy fits?",
  a:0,
  opts:["Context editing for old tool results, and the memory tool for key facts",
        "Move to a model with a larger context window, so that nothing is dropped",
        "Restart the session every hour with a fresh context and the same task",
        "Raise reasoning effort to max so the model keeps better track of facts"],
  why:"Context editing clears the oldest tool results server-side as the conversation grows, which removes the bulk, and the memory tool lets the agent write facts to files it reads back on demand; Claude is warned before clearing so it can save what matters. Compaction is the alternative when a summary of the whole history is acceptable. A bigger window delays the problem, hourly restarts lose the facts, and effort governs reasoning depth rather than retention."},

{ id:"prx-029", exam:"CCAR-P", d:"p6", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"An orchestrator fans simple lookups out to many subagents, and end-to-end latency is over budget. Quality on the lookups is already at ceiling in the evals. Which adjustment fits the stated constraints?",
  a:2,
  opts:["Move the orchestrator itself to the fastest and cheapest model tier",
        "Raise effort on every agent so that fewer retries are needed overall",
        "Lower the subagents' effort level, and keep the orchestrator's higher",
        "Collapse all the subagents into the orchestrator's own single context"],
  why:"Effort controls how many tokens a response spends, thinking and tool calls included, and Anthropic's guidance names subagents doing simple work as the place for low effort. With lookup quality already at ceiling, lowering it there cuts latency where it is cheap to cut. Downgrading the orchestrator risks the planning that holds the system together, raising effort adds latency, and collapsing subagents trades the latency problem for a context one."},

/* ---- p5 / D6: Stakeholder Communication and Lifecycle Management ---- */

{ id:"prx-030", exam:"CCAR-P", d:"p5", kind:"scenario",
  q:"A draft SLA for a Claude-based claims summarizer commits to \"identical summaries for identical inputs\" and to a 99.9% availability figure inherited from the client's database tier. Which commitment can the architecture not meet as written?",
  a:0,
  opts:["Identical output for identical input, which sampling cannot guarantee",
        "The availability figure, since no cloud service can offer above 99.5%",
        "A length limit on summaries, since output length cannot be bounded",
        "Latency, since an SLA that omits it is invalid until it is stated"],
  why:"Model outputs are not guaranteed identical across calls, and no sampling setting makes them so, so determinism has to be restated as a quality envelope with defined tolerances, or made true architecturally by storing and replaying the first result for a given input. Availability is a real question to check against the provider's commitments and the degraded path, not an impossibility, and max_tokens bounds length."},

{ id:"prx-031", exam:"CCAR-P", d:"p5", kind:"scenario",
  q:"A draft architecture decision record selects a model tier for contract triage and states that \"the model will correctly route all high-risk contracts\". Legal is the stakeholder who must accept the risk. What revision does the ADR need?",
  a:1,
  opts:["Add the benchmarks that justified choosing this model over the others",
        "Replace the certainty with a measured miss rate and the residual risk",
        "Remove the risk discussion, since ADRs record decisions and not risks",
        "Add a sign-off line for legal under the decision, as it stands today"],
  why:"A decision record that overstates certainty about model behavior hides the trade-off from the stakeholder who has to own it. Legal needs the measured miss rate on high-risk contracts, what catches a miss, and the risk that remains after that, stated plainly. Benchmarks describe general capability, and a signature under an unstated risk is not acceptance of it."},

{ id:"prx-032", exam:"CCAR-P", d:"p5", kind:"scenario",
  q:"A delivery team hands a Claude-based intake agent to operations with architecture diagrams, the prompt repository and dashboards. Operations asks what to do when the pinned model's deprecation is announced. What is missing from the handoff?",
  a:3,
  opts:["A commitment from the provider to extend the model's retirement date",
        "The design history of every prompt version tried during the project",
        "A training course for operators on how large language models work",
        "A migration runbook: eval suite, baseline, owners and cutover steps"],
  why:"Deprecation is a scheduled, certain event in a Claude system's life, so the receiving team needs the means to act on it: how to run the eval suite, which baseline to compare against, who signs off, and the cutover and rollback steps. Design history is useful context, general training does not close the procedure gap, and a retirement extension is not something to plan around."},

/* ---- p7 / D7: Developer Productivity and Operational Enablement ---- */

{ id:"prx-033", exam:"CCAR-P", d:"p7", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A team's Claude Code workflow (skills, a PreToolUse hook that blocks writes to production config, two subagents and an MCP server) is being rolled out to 40 teams, some of which run it unattended in CI. What should be enforced centrally?",
  a:1,
  opts:["All of it, copied into each repository so that every team has the files",
        "The hook and permission limits via managed settings; the rest as a plugin",
        "None of it: teams install the plugin from a marketplace when they wish",
        "Only the MCP server configuration, since it is what touches other systems"],
  why:"Distribution and enforcement are different jobs. A plugin from an organization marketplace packages the skills, hooks, subagents and MCP configuration so teams get one versioned workflow, while controls that must hold when it runs unattended, such as the safety hook and permission limits, belong in managed settings that a team cannot override. Repository copies drift and are editable by anyone with commit access, and leaving everything optional leaves the safety hook optional too."},

{ id:"prx-034", exam:"CCAR-P", d:"p7", kind:"scenario", volatile:true, contentDate:"2026-12-01",
  q:"A nightly CI job runs Claude Code headless to fix lint errors. Nobody is present to answer permission prompts, and the job must never run a command outside an approved list. Which permission configuration fits?",
  a:3,
  opts:["bypassPermissions, so that the job never stops waiting on a prompt",
        "plan mode, so the agent explores the code without changing anything",
        "acceptEdits mode, leaving shell commands to prompt as they normally do",
        "dontAsk mode, with the approved commands pre-allowed in settings"],
  why:"In dontAsk mode every call that would otherwise prompt is denied, while tools pre-approved in permission rules still run, so the job neither stalls nor strays outside the list. bypassPermissions skips prompts and also skips the check the requirement depends on; acceptEdits leaves shell commands prompting with no one to answer; plan mode does not edit source files, so the lint errors stay."},

{ id:"prx-035", exam:"CCAR-P", d:"p7", kind:"scenario",
  q:"A team adopting AI-assisted development finds that pull requests are increasingly approved by reviewers who say the code \"came from Claude and passed the tests\". Which control preserves human ownership of the code?",
  a:2,
  opts:["Raise the required test coverage threshold for AI-assisted changes",
        "Label each AI-generated pull request so reviewers know to check it closely",
        "Make the submitting engineer accountable for explaining each change",
        "Have a second AI model review every change before human approval"],
  why:"Ownership means a named person can explain and answer for a change regardless of who or what drafted it; a review where the author cannot explain the code is a review of nobody's work. Labels, coverage gates and an AI second pass are reasonable additions, and each leaves the question of who is accountable unanswered."}

);
