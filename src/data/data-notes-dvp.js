/* CCDV-P study notes and flashcards — Claude Certified Developer, Professional.
 *
 * Written against Exam Guide v1.0 (November 2026), one note per domain e1..e8,
 * with every sub-skill in data-sim-objectives-dvp.js given its own section or
 * an explicit place inside one. The audience already holds the Foundations
 * scope, so these do not re-teach the agent loop or tool schemas; they teach
 * the operating judgment the Professional items test — which failure class a
 * symptom belongs to, which control is enforceable rather than advisory, and
 * which number to measure before changing anything.
 *
 * Product facts were checked against platform.claude.com and code.claude.com
 * in December 2026. Where a fact is likely to move (limits, beta status,
 * platform parity) the note states the principle and leaves the number to a
 * flashcard marked volatile, so a stale value is easy to find and re-verify.
 *
 * Loaded after data-notes.js, which declares NOTES and CARDS; this file only
 * pushes onto them. Same schema as that file's header describes.
 */
NOTES.push(

/* ===================== CCDV-P E1 — Advanced Agent Architecture (17%) ===== */
{ exam:"CCDV-P", d:"e1", mins:28,
  big:"At production scale an agent architecture is judged by what happens when part of it fails: which boundary contains the failure, what state survives it, and what the next run can resume from.",
  sections:[
    { h:"Supervisor and worker: where the context boundary goes",
      body:[
        "The Foundations exam asks whether a problem needs several agents at all. The Professional exam assumes it does and asks where the seams belong. A supervisor–worker hierarchy is a set of context boundaries: each worker starts with only what the supervisor hands it, does its job in a clean window, and returns a result much smaller than the work it took to produce. That isolation is the whole point. It is what lets a research worker read forty documents without the supervisor's context filling with them, and it is also what makes a badly written handoff fatal, because the worker cannot see anything the supervisor forgot to pass.",
        "Choose the boundary by asking what the worker needs to know and what the supervisor needs back. A worker needs the goal, the constraints that apply to it, the inputs, and the shape of the answer expected. The supervisor needs a result it can act on, plus enough provenance to judge it — which sources, which assumptions, what was not done. Everything else is noise that costs tokens on one side or the other.",
        { table:[
          ["Boundary choice","Gains","Costs"],
          ["Worker gets a narrow brief","Small, cheap, focused context; easy to parallelize","Missed constraints the supervisor assumed were obvious"],
          ["Worker gets the full conversation","Nothing lost in the handoff","Isolation gone; cost multiplies with every worker"],
          ["Worker returns a structured summary","Supervisor context stays small; results comparable","Detail the supervisor later needs must be re-fetched"],
          ["Worker returns raw transcripts","Full auditability","Supervisor context floods; the reason for delegating is lost"]
        ]},
        { key:"A worker knows <strong>only what the handoff says</strong>. Most inter-agent failures are handoff failures — a missing constraint, an ambiguous success criterion — not model failures." },
        { warn:"Giving every worker the supervisor's whole history to be safe removes the isolation that justified the hierarchy, and multiplies cost by the number of workers. Fix the brief; do not abandon the boundary." },
        { why:{ q:"Why do subagents return summaries rather than everything they saw?",
          a:"Because the supervisor's context is the scarce resource the hierarchy exists to protect. A worker that hands back its full transcript moves the flood one level up. Returning a structured result — findings, sources, open questions, confidence — keeps the coordinator's window for coordination, and keeps worker outputs comparable so the supervisor can reconcile them." } },
        "A brief should carry what the worker's task needs and nothing more, and that rule is about exposure as well as cost. A worker that formats charts has no use for a client's account numbers, so they should not reach its context at all. When a worker does need a sensitive value, pass a <em>reference</em> that one of its tools resolves, so the raw value stays out of most contexts and access can be checked at the point the reference is resolved. An instruction telling a worker to ignore data it was handed protects nothing: the data is already in the window and already billed.",
        "Size the fan-out to the question, not to the system's maximum. If the multi-agent design is only more accurate on broad queries, dispatching the full team on narrow ones spends several times the tokens for no gain. Let the supervisor send a single worker for a narrow question and several only when the question genuinely spans independent parts; that keeps the measured advantage where it exists and removes the cost where the data shows it buys nothing.",
        "Delegation that can recurse has no natural stopping point. If workers may spawn workers of their own, one broad query can fan out into dozens of agents across several levels before anyone notices. Bound it in the harness, not the prompt: a maximum delegation depth, a cap on agents per run, and a token or spend budget per run, all enforced in code that runs regardless of what the model decides.",
        "The same isolation helps a single agent that must explore before it acts. Hand the exploration to subagents that read in their own disposable windows and return short findings, and keep only <em>references</em> — file paths, document IDs, query handles — in the main context, loading full contents just in time for the step that needs them. A larger window only postpones the decline, because response quality degrades as context grows.",
        { key:"Scope every brief to the task, size the fan-out to the query, and enforce depth and budget limits in the harness." }
      ]},
    { h:"Parallel dispatch and inter-agent failure",
      body:[
        "Parallel dispatch is worth it when the subtasks are genuinely independent and the slowest one is not much slower than the rest. The production questions are about what happens at the join. If one of six workers times out, does the supervisor wait, proceed with five, or retry the one? If two workers return contradictory findings, who reconciles them, and on what evidence? If a worker returns something malformed, does it poison the synthesis or get rejected at the boundary?",
        "Design the join as carefully as the fan-out. Give each worker a deadline and a defined partial-result shape, validate results against a schema before the supervisor sees them, and decide in advance whether the task degrades gracefully with a missing piece or must fail. The worst design is the implicit one, where a missing worker result simply disappears and the final answer looks complete.",
        { list:[
          "<strong>Timeouts per worker</strong>, below the caller's own budget, with a declared partial result.",
          "<strong>Schema validation at the join</strong>, so a malformed result is rejected rather than summarized.",
          "<strong>Explicit coverage reporting</strong> — the synthesis states which subtasks completed.",
          "<strong>Bounded retries</strong> for the failed worker only, not a re-run of the whole fan-out.",
          "<strong>A conflict rule</strong> — prefer the better-sourced claim, or surface both to a human."
        ]},
        { key:"A fan-out is only as reliable as its <strong>join</strong>. Decide in advance what a missing, late or contradictory worker result does to the final answer." },
        { exam:"Expect a trace where the final report is confidently complete but one worker silently failed. The fix is coverage reporting and validation at the join — not a bigger model for the supervisor, which never saw the missing piece." },
        { warn:"Failure propagation runs both ways. One worker that loops and spends heavily is a cost incident for the whole task; cap per-worker turns and spend, not just the overall budget." },
        "Independence is a property you must check, not assume. When one step consumes another's output — margins computed from extracted costs — dispatching both at once creates a race that only shows up when the producer runs slow, and then the consumer silently reads stale or missing data. Encode the dependency in the orchestrator: start a step only after its inputs exist, and parallelize everything else. Faster models and instructions to wait if data looks stale only make the race rarer. The same reasoning applies to shared outputs: parallel workers should each own a disjoint artifact, with the orchestrator merging them, because a lock on a file that every worker rewrites from an earlier copy still loses sections.",
        "Queues between agents need the same guarantees as any distributed work queue. Two executors processing the same task is a claiming problem: give each task an idempotency key and have an executor take a lease on it before working. An executor finishing a task the planner has since canceled is a staleness problem: check the task's status against the source of truth immediately before any side effect. Prompt instructions and higher effort create no coordination guarantee.",
        "Errors compound when the integrator trusts what it cannot check. If a worker misreads a source and the supervisor repeats the claim, the defect has crossed a boundary without inspection. Require workers to attach evidence — the source span or record behind each material claim — so the supervisor, or a separate verifier, can test key claims before they propagate. Having the supervisor paraphrase a finding launders the error, and majority voting among workers multiplies cost and still fails when they share the same misreading.",
        "Verification also needs independence. An agent asked to review its own draft in the same conversation is anchored to the reasoning that produced it and rarely overturns its own choices, and a confidence score it assigns itself shares the same blind spots. Give the draft and the source material to a separate reviewer with a fresh context and an explicit, task-specific checklist.",
        { warn:"Self-review in the same context is not verification. An independent context and explicit criteria are what make a review catch the author's mistakes." }
      ]},
    { h:"Approval flows and humans in the loop",
      body:[
        "Human approval belongs where an action is consequential and hard to reverse: sending externally, spending money, deleting, deploying, changing permissions. It does not belong on every tool call. An approval step that fires constantly trains reviewers to click through it, which converts a control into theater while still costing latency.",
        "Design approvals as a state in the workflow, not a pause in a process. The agent proposes the action with the evidence for it, the request waits durably — possibly for hours — and the approval or rejection resumes the run. That requires the run's state to survive the wait, which is the durable-execution problem in the next section. An approval that lives only in a process's memory is lost on the next deploy.",
        { table:[
          ["Action","Default","Why"],
          ["Read-only lookups","No approval","Reversible, low blast radius; approval only adds latency"],
          ["Drafting content for a human","No approval","The human reviews the draft anyway"],
          ["External send (email, ticket reply)","Approval or allowlisted recipients","Irreversible once sent; an exfiltration path"],
          ["Financial or destructive actions","Approval, enforced outside the model","Irreversible; must not depend on the model obeying"]
        ]},
        { key:"Put approval on <strong>consequential, irreversible</strong> actions and enforce it in code. An approval prompt on everything is clicked through; an approval the model can skip is not a control." },
        { why:{ q:"Why must an approval gate be enforced by the harness rather than requested in the prompt?",
          a:"A prompt instruction is advice the model usually follows. An approval gate exists for the cases where something has gone wrong — injected instructions, a misread goal — which are exactly the cases where advice is least reliable. The gate has to sit in the code path that executes the tool, so the action cannot run without the approval record regardless of what the model emitted." } },
        "Decide in advance what happens when nobody answers. An approval gate must fail closed: a missing approval is not an approval, so a timeout leaves the action pending, escalates to a delegate, and tells the requester where things stand. Auto-approving on silence, or letting the model judge at timeout whether the action is low risk, hands back exactly the decision the policy reserved for a human — and it fails worst in holiday weeks and outages, when silence is most likely.",
        { key:"On timeout, keep the action unexecuted and escalate. Silence never counts as consent." }
      ]},
    { h:"Durable execution: sessions, checkpoints, resumability",
      body:[
        "A long-running agent will be interrupted: a deploy restarts its process, a container is evicted, a rate limit stalls it for an hour, an approval waits overnight. Durable execution means the run can be picked up from a known point rather than restarted from scratch. Three different things need to survive, and they are often confused.",
        { table:[
          ["What must survive","Mechanism","Common mistake"],
          ["The conversation","Persisted session; resume by session ID","Assuming the session also restores files"],
          ["Side effects in the world","Checkpoints of files and external state; idempotent tools","Re-running a resumed step that already sent the email"],
          ["Progress and decisions","Application state or memory files the next run reads first","Relying on the transcript as the only record of what is done"]
        ]},
        "In the Claude Agent SDK a session is the accumulated conversation history, written to disk so it can be continued, resumed by ID, or forked into a new branch that leaves the original untouched. Sessions persist the <em>conversation</em>, not the filesystem — reverting the agent's file edits is a separate file-checkpointing feature. Session files are also local to the host that wrote them, so resuming on another worker means mirroring transcripts to shared storage or, often more robustly, carrying the results forward as application state into a fresh session.",
        { key:"Resuming a conversation is not undoing its effects. Make tools <strong>idempotent</strong> and record completed steps, so a resumed run does not repeat an action that already happened." },
        { warn:"An ephemeral container that writes sessions to local disk loses them on eviction. If runs must resume on a different host, plan for shared session storage or explicit state handoff from the start." },
        { exam:"A scenario where an agent resumed after a crash and sent a duplicate notification is an idempotency gap, not a session bug. The session restored the conversation correctly; nothing recorded that the send had completed." },
        "The hardest crash is the one between a side effect and the checkpoint that records it. A checkpoint written just before the call records that a send was <em>attempted</em>, not that it <em>completed</em>, so the resumed run still cannot tell whether to repeat it; checkpointing more often narrows that window but never closes it. Close it by writing an intent record with an idempotency key before the side effect, carrying the key into the external system (a header, a request ID, a ledger column), and on resume reconciling the key against that system's own record of what happened. If the external system deduplicates by key, a retry is harmless; if it only logs, the reconciliation tells you whether to send.",
        "The Messages API adds its own constraint. Every <code>tool_use</code> block must be answered by a matching <code>tool_result</code>, so a run persisted mid-call resumes into an error. Deleting the dangling call lets the model decide again and can repeat the action; inventing a success result may tell the model something false. The resume logic should check whether the action really happened, then append a <code>tool_result</code> carrying the true outcome and continue.",
        "Persisted state outlives the code that wrote it. Checkpoints written by one harness release will be read by the next, and after a rollback by the previous one. Version the checkpoint schema and keep readers for every version still in flight before dropping one, so old and new checkpoints can coexist through a deploy or a rollback. Testing a release only on fresh runs misses this, because fresh runs only ever write the new format.",
        "When Agent SDK sessions are mirrored to shared storage through a session store adapter, remember that the mirror is best-effort. The SDK writes each batch locally first and then forwards it to the store; a failing batch is retried a couple of times, then dropped while the agent carries on, and the SDK emits a <code>mirror_error</code> system message. Monitor for it and fix the store's failures, and deduplicate appends by entry <code>uuid</code>, because a retried batch can re-deliver entries that already landed. The SDK's in-memory store is for development and testing; it cannot serve a resume on another host.",
        { key:"Record intent with a key before a side effect, reconcile it on resume, answer every dangling tool call with its real outcome, and version the format of everything you persist." }
      ]},
    { h:"Surviving a model version change",
      body:[
        "Long-running systems outlive model versions. A run that starts on one model may need to finish on another because of a migration, a fallback, or a deprecation. The safe architecture keeps the state that matters in a form any model can read: the task, the plan, the decisions made, the work completed — written as application data or memory files, not left implicit in one model's internal blocks.",
        "Treat model-specific artifacts as non-portable. Current models return thinking blocks that are tied to the model that wrote them; another model may silently drop them rather than read them. That is harmless if your harness kept the real state elsewhere and damaging if the plan only ever lived in the reasoning. Caches are model-scoped too, so a switch mid-run means the next request pays full price for the whole history.",
        { list:[
          "Pin model versions explicitly; never let an alias move under a running fleet.",
          "Persist plan and progress as data the next model reads first.",
          "Run migration tests on recorded trajectories before switching a fleet.",
          "Expect a cold cache, and a cost and latency spike, on the first turns after a switch."
        ]},
        { key:"Keep durable state <strong>model-neutral</strong>. If the plan exists only inside one model's reasoning, a version change erases it." },
        { why:{ q:"Why is a mid-run model switch more expensive than it looks?",
          a:"Prompt caches are scoped to the model. The new model has never seen this prefix, so the first request after the switch re-reads the entire accumulated history at the uncached input rate, and every cache-write premium is paid again. For an agent deep into a long session that can be the most expensive single request of the run." } }
      ]},
    { h:"Context policy near the limit",
      body:[
        "An agent that runs long enough will approach its context window or its cost ceiling, usually the second first: every turn resends the history, so spend grows faster than the conversation. Choosing a context policy is choosing what to forget and who decides. The options differ in what they keep, where they run, and whether anything survives the next session.",
        { table:[
          ["Policy","What it does","Fits","Loses"],
          ["Context editing","Clears old tool results (or thinking) before the model sees them","Tool-heavy loops where old results are bulky and stale","The cleared content, unless re-fetched"],
          ["Compaction","Summarizes earlier history server-side, when your code requests it or when input reaches a token trigger","Long conversations that must keep the thread","Detail the summary omitted"],
          ["Persistent memory","Agent writes durable notes to storage you control","Knowledge that must survive across sessions","Nothing, if written — but it can be poisoned"],
          ["Fresh session + handoff","Start clean with a written state summary","Clear phase boundaries","Anything the handoff left out"]
        ]},
        "These combine. A common production shape is compaction to keep the active window small, memory for the facts that must survive summarization, and context editing to drop bulky tool output that has already been used. The memory tool is client-side: the model requests file operations under a memory directory and your code performs them against storage you control — which also means path validation and content hygiene are your responsibility.",
        { key:"Editing <strong>clears</strong>, compaction <strong>summarizes</strong>, memory <strong>persists</strong>. Pick by what must survive: the thread, the facts, or neither." },
        { warn:"With threshold compaction, append the full response content back to the conversation, not just its text. The compaction block is what the API uses to replace the old history; extracting only the text silently discards it. With compaction on demand, which the documentation recommends wherever it is available, the returned block instead goes first in the messages, in place of the turns it summarizes." },
        { exam:"A support agent that forgets customer preferences after a long session needs memory, not a larger window. A coding agent whose context fills with old test output needs context editing. Match the policy to what is being lost." },
        "Memory design decides whether recall helps or hurts. What should persist is the small set of durable facts — preferences, conventions, decisions — not the conversations that produced them. Prepending past transcripts grows cost every session and buries the useful facts; retrieving similar fragments returns them without their context. A prompt cache is not memory either: it is a cost optimization with a time-to-live of minutes to an hour. Keep a curated store the agent reads at the start and updates as it learns.",
        "A memory store also needs structure and upkeep. One ever-growing notes file ends up bloated and contradictory, and the agent acts on preferences that have since changed. Organize memory by entity, with dated entries that are updated or deleted when superseded, and let the handler enforce size caps and expiry, since those are limits the model can forget to apply.",
        "Because the memory tool is client-side, isolation is your handler's job. Map the memory path to a separate store per tenant, chosen from the authenticated session, so the model cannot reach another customer's files at all. Asking the model to open only the right files, labeling files by customer, or encrypting a shared directory the handler decrypts on every request all leave other tenants' notes one tool call away.",
        { warn:"A single memory directory shared by all customers is a cross-tenant leak waiting to happen. Scope memory per tenant in the handler, not in the prompt." }
      ]},
    { h:"Tuning context editing and compaction",
      body:[
        "Context editing and prompt caching interact, and a careless configuration can raise cost while shrinking the context. Clearing old tool results changes the prompt at the point of clearing, so every clearing pass invalidates the cache from there and forces a fresh cache write. A low trigger with no minimum clears small amounts often and pays that write each time. The documentation's remedy is fewer, larger passes: a higher trigger and a <code>clear_at_least</code> floor, so a pass only runs when it reclaims enough tokens to be worth breaking the cache. Use <code>exclude_tools</code> for tools whose results must stay visible on every turn, such as the latest test run.",
        "Thinking-block clearing follows the same rule. On models that keep prior thinking blocks by default — such as Claude Sonnet 4.6 and later — kept thinking preserves the cache, while clearing it invalidates the cache where the clearing occurs. A strategy that keeps thinking only for the latest turn changes the prefix on every request, turning cheap cache reads into cache writes, which can outweigh the tokens it saves.",
        "Compaction comes in two modes, and the difference matters for latency. Threshold compaction runs inside the request that crosses the trigger, so that turn stalls while the summary is written. Compaction on demand is requested by your code, can run in the background while the conversation continues, and its returned block is swapped in place of the messages it summarizes when it arrives; the documentation recommends it wherever available. A voice or other latency-bound application should use the background form rather than a lower threshold, which only moves the stall earlier.",
        "When compaction drops something specific, change what the summary must keep rather than abandoning compaction. You can supply your own summarization prompt, which replaces the default one — for example, requiring agreed figures, dates, confirmed findings and remaining work items to be kept verbatim. For state that must be exact, pair this with a progress file outside the context that the agent rereads after each compaction.",
        { table:[["Symptom", "Adjustment"], ["Cache writes soar after enabling clearing", "Raise the trigger; set clear_at_least"], ["A tool's latest result keeps disappearing", "Add it to exclude_tools"], ["Cost rose after clearing old thinking", "Keep prior thinking; clearing breaks the cache each turn"], ["The turn that crosses the threshold stalls", "Compaction on demand, in the background"], ["Compaction drops specific facts", "Custom summarization prompt, plus a progress file"]] },
        { key:"Every edit to earlier context is a cache invalidation. Edit rarely and in bulk, and tell compaction what it must keep." }
      ]},
    { h:"Cache-safe instruction changes and large tool catalogs",
      body:[
        "Prompt caching is a prefix match over tools, then system, then messages. Any byte that changes invalidates everything after it. That turns two routine operations into cost incidents if done naively: changing instructions mid-conversation, and changing the set of tools.",
        "For instructions, the cache-safe move is to <em>append</em> rather than <em>edit</em>. Rewriting the top-level system prompt to add a mode switch invalidates the whole cached history. On models that support it, appending an operator message inside the messages array adds the instruction after the cached prefix and keeps it. Where that is not available, an instruction appended in a later user turn preserves the prefix at the cost of weaker authority.",
        "For tools, a catalog of hundreds of MCP tools costs input tokens on every request and degrades selection accuracy. Tool search lets you mark most tools as deferred so their definitions load only when the model searches for them; the search tool itself and at least one tool must stay loaded. Adding or removing a tool mid-conversation also changes the prefix, so a stable deferred catalog is both cheaper and more cache-friendly than reshaping the tool list per turn.",
        { list:[
          "Freeze the system prompt; no timestamps, request IDs or per-user data in it.",
          "Keep tool order deterministic; an unsorted tool list is a silent cache invalidator.",
          "Append mid-run instructions instead of rewriting the system prompt.",
          "Defer rarely used tools behind tool search instead of loading the full catalog."
        ]},
        { key:"<strong>Append, don't edit.</strong> Every edit to the prefix re-bills the whole history at the uncached rate." },
        { why:{ q:"Why does a large tool catalog hurt quality as well as cost?",
          a:"Every tool definition competes for the model's attention when it chooses what to call. With dozens of similar tools, selection errors rise — the model picks a near-miss tool or hesitates. Deferring tools behind search means the model sees a short, relevant set at decision time, which is the same reason least privilege improves selection accuracy." } }
      ]},
    { h:"Keeping bulky tool output out of context",
      body:[
        "Tool responses are context. A search tool that returns full records for every match fills the window within a few turns and buries the one relevant record among many; compaction and larger windows treat the symptom after the tokens are spent. Fix the tool first: return the fields most tasks need, paginate by default, and offer an opt-in detailed mode for the cases that genuinely need full records.",
        "When the model needs only an aggregate of many bulky results — totals across fifty warehouses, say — programmatic tool calling moves the work into code. Claude writes code that calls the tool inside the code execution container, filters and aggregates the results there, and only the final output enters the context window, cutting both tokens and model round trips. Context editing still lets every row enter context before it is cleared, and parallel tool calls cut round trips but still pass every row through the window. Programmatic tool calling runs on code execution containers and is not eligible for zero data retention, so check the workload's retention requirements first.",
        { key:"Shrink tool output at the source: concise, paginated responses, and code that aggregates bulky intermediates before they reach the model." }
      ]},
    { h:"Evolving the architecture from production data",
      body:[
        "Architecture selection at the Professional level is a decision about a running system, made with its data. A workflow that handles most traffic well but fails on a long tail might evolve to route only the tail to an agent. An agent that turns out to follow the same three steps on almost every request might be cheaper, faster and easier to test as a fixed workflow. The evidence is in the traces: how varied are the trajectories, what does each completed task cost, and where do failures cluster?",
        { table:[
          ["Production signal","Suggests"],
          ["Agent trajectories are nearly identical across requests","Collapse to a workflow; keep the agent for exceptions"],
          ["Workflow fails on inputs no fixed path anticipated","Route that cohort to an agent, keep the workflow for the rest"],
          ["Cost per task dominated by exploration turns","Better tools or retrieval before more autonomy"],
          ["Failures cluster at one step","Fix or harden that step; architecture is not the problem"]
        ]},
        "Harness choice follows the same logic. Writing the loop on the Messages API gives full control and no dependency; the SDK tool runner removes loop boilerplate for tools you define; the Claude Agent SDK packages the Claude Code harness with built-in file, shell and search tools; Managed Agents runs the loop and a per-session sandbox for you. The right standard for a team is the least code it must own that still meets its control, data-residency and platform requirements — Managed Agents, for example, is not available on every cloud platform or under every data-retention arrangement.",
        { key:"Move between workflow and agent on <strong>evidence from traces</strong> — trajectory variety, cost per completed task, failure clusters — not on preference." },
        { exam:"If an option proposes rewriting a working system as a multi-agent design because agents are more capable, look for the option that cites the production data. The exam rewards evolving the part the data implicates." },
        "Several workflow patterns answer specific production signals. When one prompt serves distinct request types whose instructions conflict, so that tuning one type regresses another, route instead: classify each request and send it to a prompt specialized for its type, evaluated separately. When misses are spread across categories and a miss costs far more than a false alarm, run several independent checks in parallel and choose the aggregation rule by those costs — flag if any check flags when misses are expensive, require a majority when false alarms are. An evaluator–optimizer loop, where one call critiques and another revises, belongs only on the content where the data shows it raises quality enough to justify doubling cost and latency.",
        "Sometimes the requirement itself decides. When a regulator or policy fixes which steps run, in what order, with each result recorded, determinism is the requirement: run the sequence as a workflow in code and use the model only inside the steps that need judgment. A prompt instruction makes compliance likely, a reviewer agent catches skips probabilistically, and a log only documents the gap.",
        "Standardizing a harness across teams is an operational decision. If incidents are hard to compare because each team's loop traces, retries and defines tools differently, the standard must make those uniform. Treat production primitives — per-tool-call tracing, resumable sessions, permission hooks — as entry criteria, and compare candidates on a shared evaluation set of the teams' real tasks rather than on feature lists or popularity. Prefer the thinnest harness that keeps prompts and tool calls inspectable; deep abstraction that assembles prompts out of sight makes the next failure undiagnosable. Shared integrations deserve the same treatment: expose each shared system once, as an MCP server its owning team runs, and publish conventions for tool names, descriptions and errors, so one schema change is absorbed in one place.",
        "A stated compliance requirement removes options before convenience is weighed. Managed Agents is not eligible for HIPAA readiness under a Business Associate Agreement, across all its sub-features, while the Messages API is HIPAA-eligible under a signed BAA in a HIPAA-enabled organization. A team that must process protected health information therefore builds its own loop on eligible features and keeps session state in storage it already covers.",
        { key:"Route, vote or iterate only where the data shows the pattern pays; use a fixed workflow when the steps are mandated; standardize on observable primitives and shared, owned integrations." }
      ]}
  ],
  confusions:[
    { a:"Session resume", b:"Undoing side effects", split:"A resumed session restores the conversation, not files or external actions. Idempotent tools and checkpoints handle effects." },
    { a:"Context editing", b:"Compaction", split:"Editing clears specific old tool results or thinking; compaction summarizes earlier history. Neither persists across sessions — memory does." },
    { a:"Editing the system prompt mid-run", b:"Appending an instruction", split:"Editing changes the cached prefix and re-bills the history; appending keeps the prefix intact." },
    { a:"Parallel fan-out", b:"Reliable fan-out", split:"Concurrency is easy. Reliability lives at the join: deadlines, validation, coverage reporting, conflict rules." },
    { a:"Approval in the prompt", b:"Approval in the harness", split:"A prompt asks; the harness enforces. Only the second holds when the model has been misled." }
  ],
  checks:[
    { q:"A worker produced a wrong answer because it never learned a constraint the supervisor knew. What do you change, and what do you not change?",
      a:"Fix the handoff brief so it carries the goal, the constraints that apply, the inputs and the expected answer shape. Do not hand the worker the supervisor's whole history to be safe — that removes the isolation that justified the hierarchy and multiplies cost by the number of workers." },
    { q:"An agent resumed after a container eviction and repeated an external action. Which two mechanisms were missing?",
      a:"Idempotent tools and a record of completed steps (checkpoints of side effects). The session restored the conversation correctly, but nothing recorded that the action had already happened, so the resumed run repeated it." },
    { q:"Your long-running agent must survive a model migration mid-task. Where must its plan live?",
      a:"As model-neutral application data or memory files the next model reads first — the task, plan, decisions and completed work. Not inside one model's reasoning or thinking blocks, which are tied to the model that wrote them and may be dropped by another." },
    { q:"A coding agent's context is full of stale test output; a support agent forgets user preferences between sessions. Which policy fits each?",
      a:"Context editing for the coding agent, because it clears bulky, stale tool results such as old test output. Persistent memory for the support agent, because only memory survives across sessions — a larger window or compaction would not keep the preferences." },
    { q:"Traces show an agent takes the same three steps on almost every request. What architectural change does the data support?",
      a:"Collapse it to a fixed workflow and keep the agent only for exceptions. Nearly identical trajectories mean the autonomy is not being used, and a workflow is cheaper, faster and easier to test." }
  ]
},

/* ===================== CCDV-P E2 — Production Integration & Grounding (20%) */
{ exam:"CCDV-P", d:"e2", mins:28,
  big:"Reliability starts with classification. A rate limit, a refusal, a length stop and a context-window stop are different failures with different fixes, and a single undifferentiated retry path makes all four worse.",
  sections:[
    { h:"Classify before you retry",
      body:[
        "The heaviest domain on the exam opens with the most common production mistake: one retry policy for every failure. Some failures are transient and clear on their own. Some are deterministic and will recur identically on every retry. Some are not errors at all — they arrive as a successful HTTP response with a stop reason that says the output is incomplete or was declined. A retry loop that cannot tell these apart burns money on the deterministic ones and hides the incomplete ones.",
        { table:[
          ["Signal","What it means","Right response"],
          ["HTTP 429 <code>rate_limit_error</code>","A rate or ramp limit, or the usage tier's monthly spend cap","Back off; honor <code>retry-after</code> when present. A spend-cap 429 has none and keeps failing — stop retrying"],
          ["HTTP 529 <code>overloaded_error</code>","The API is temporarily overloaded across users","Back off with jitter; consider a fallback model or region"],
          ["HTTP 500 <code>api_error</code>","Unexpected internal error","Retry unless the response says not to; log the request ID"],
          ["HTTP 400 <code>invalid_request_error</code>","Malformed request, or a spend limit you set on the organization or a workspace","Do not retry unchanged; fix the request or the limit"],
          ["<code>stop_reason: refusal</code> (HTTP 200)","Safety classifiers declined","Do not blind-retry; read the category, route to a safety path or an approved fallback"],
          ["<code>stop_reason: max_tokens</code>","Output hit your ceiling","Raise the budget or continue; an identical retry truncates again"],
          ["<code>model_context_window_exceeded</code>","Output filled the context window","Treat as truncated; compact or trim input, then continue"]
        ]},
        { key:"Branch on the <strong>failure class</strong>. Back off rate limits, raise the budget on length stops, route refusals to a safety path, compact on context-window stops." },
        { warn:"A 429 can mean three different things: a per-minute rate limit, a ramp limit after a sudden traffic increase, or a reached monthly spend cap. The first two clear with backoff; the spend-cap response carries no retry-after header, is marked on the Messages API with the error code <code>enforced_spend_limit_reached</code>, and fails until access resumes. Retrying it forever is a silent outage." },
        { why:{ q:"Why is retrying a refusal on the same model usually wrong?",
          a:"A refusal is a classifier decision about the request, not a transient fault. Re-sending the same request mostly reproduces the same decision at additional cost, and if the request really is out of policy, hammering it is inappropriate. The documented options are to read the refusal category, route to a fallback model where that is appropriate — except for categories that call for a prompt change instead — or surface a safety response to the user." } },
        "Even the retryable classes need discipline, and the API tells you more than the status code. A response may carry an <code>x-should-retry</code> header; when it is present the Anthropic SDKs follow it, and a client written without the SDK should too, so a 500 marked <code>false</code> is not retried at all. Where retries are allowed, wait out <code>retry-after</code> when it is given and otherwise use capped exponential backoff. Several different 429s share the type <code>rate_limit_error</code>, and on the Messages API <code>error.details.error_code</code> names which one you got: <code>enforced_spend_limit_reached</code> for a spend cap, which no amount of waiting fixes, and <code>ramp_limit_exceeded</code> for a ramp limit, which does clear. Branch on the code, not only on the status.",
        "Backoff needs random jitter. Workers that failed at the same moment and back off by identical intervals retry at the same moment, and the wave hits the limit again. Jitter spreads them out. It does not reduce how many retries there are, though, and that matters once retries stack across layers: an app that retries three times, behind a gateway that retries three times, in front of an SDK client that retries twice, can send many times the original traffic during an overload and stretch recovery long after it ends. Retry at one layer, close to the API, under a shared retry budget, and let the outer layers fail fast.",
        "Refusals and streams have their own contract. A refusal can arrive mid-stream, after some text has already been shown. That partial text is not a usable answer: discard it, keep it out of the conversation history, and retry on a fallback model, because building on a declined turn or asking the model to continue mostly produces another refusal. One category is an exception. A <code>reasoning_extraction</code> refusal means the request itself asked for internal reasoning in the answer; another model declines it too, so the fix is to change the prompt, for example asking for a short explanation or summarized thinking instead.",
        "A streaming response returns HTTP 200 before generation finishes, so the status code cannot tell you the stream completed. An error that occurs later arrives as an error event inside the stream, and the SDK does not retry it. Treat a stream as successful only when it ends with <code>message_stop</code>; one that ends in an error event, or simply stops, is a failure to retry, not a draft to save.",
        { key:"Follow the API's own retry signals (x-should-retry, retry-after, error_code), jitter the backoff, and retry at only one layer." },
        { warn:"A 200 status on a stream says only that the stream started. Check for message_stop and for refusal before saving partial output." }
      ]},
    { h:"Circuit breakers, degradation and cross-platform fallback",
      body:[
        "Retries handle a single failed request. Circuit breakers handle a failing dependency: when errors cross a threshold, stop sending traffic for a cooling period, then probe before resuming. Without one, a degraded upstream absorbs all your concurrency in slow retries and the failure spreads to everything sharing the pool. Graceful degradation is the product decision about what users get while the breaker is open — a smaller model, a cached answer, a queued job with a notification, or an honest error.",
        "Fallbacks across models, regions and platforms are where the exam probes parity. Claude runs on the first-party API and on cloud platforms, and features do not line up exactly. Message Batches, Managed Agents and the MCP connector are not available on every cloud platform; server-side refusal fallback is offered only on the Claude API and on Google Cloud's Anthropic-managed service, with client-side middleware as the alternative elsewhere; model IDs are formatted differently per platform. A fallback path that was never exercised will fail the first time it is needed, usually on a feature the primary path took for granted.",
        { table:[
          ["Fallback","Watch for"],
          ["Different model, same platform","Behavior differences; caches are model-scoped, so the fallback starts cold"],
          ["Different region","Data-residency commitments; separate quota pools"],
          ["Different platform","Feature parity, model ID format, auth, rate-limit model, observability gaps"],
          ["Cached or static answer","Staleness; must be labeled as such"]
        ]},
        { key:"A fallback is a <strong>second production path</strong>. Test it on real traffic shapes, check feature parity, and budget for its cold cache." },
        { exam:"The guide's own framing: fallback policies must distinguish rate limits from safety refusals from context-window stops <em>while respecting per-platform feature parity</em>. An answer that routes everything to a second platform without checking parity is incomplete." },
        { warn:"Falling back on refusals to a weaker model without review can route out-of-policy requests to the model least able to handle them. Refusal fallback is a policy decision, not a reliability toggle." }
      ]},
    { h:"Finding the binding constraint",
      body:[
        "Throughput problems look alike from outside — requests slow down or fail with 429s — but the constraint that binds differs, and so does the fix. Messages API limits are measured per model class in requests per minute, input tokens per minute and output tokens per minute, replenished continuously by a token bucket rather than reset on the minute. Short bursts can trip a limit even when the per-minute average is under it, and a sharp increase in traffic can trip a ramp limit before the steady-state limit is reached.",
        { table:[
          ["Binding constraint","Symptom","Lever"],
          ["Requests per minute","Many small calls; tokens well under limits","Consolidate calls; batch work"],
          ["Input tokens per minute","Long prompts, repeated context","Cache the repeated prefix — cache reads do not count toward ITPM"],
          ["Output tokens per minute","Long generations","Shorter outputs, lower effort, or more capacity; max_tokens itself is not counted"],
          ["Ramp limit","429s during a sudden surge despite headroom","Ramp traffic up gradually; spread bulk jobs"],
          ["Batch economics","Large offline volume billed at realtime rates","Move it to Message Batches"]
        ]},
        "Prompt caching is the throughput lever most teams miss. Input-token limits count uncached input and cache writes but not cache reads, so a workload with a high cache hit rate can process several times its nominal ITPM. Output limits count tokens actually generated, so a generous max_tokens carries no rate-limit penalty.",
        { key:"Identify which limit is binding before acting. <strong>Caching raises effective input throughput</strong>; batching changes economics; neither helps an output-bound workload." },
        { why:{ q:"Why does Message Batches help economics but not latency-sensitive throughput?",
          a:"Batches are processed asynchronously at a discount, with their own rate limits and queue, and results arrive in any order once the batch ends. That is ideal for nightly classification or evaluation runs and useless for a user waiting on a reply. Results must be keyed by custom ID, never by position." } },
        "You do not have to guess which limit binds: every response carries rate-limit headers such as <code>anthropic-ratelimit-input-tokens-remaining</code> and <code>anthropic-ratelimit-output-tokens-remaining</code>, alongside matching request headers. The dimension whose remaining allowance reaches zero first is the one to work on. The same headers let a dispatcher slow down as headroom shrinks rather than waiting for 429s.",
        "Before splitting traffic to multiply capacity, check how the limit is scoped. Limits are set per organization, so extra API keys add nothing. They are shared across all <code>inference_geo</code> values, so routing some traffic to a different geography draws from the same pool. Workspace limits can only cap a share of the organization's limit, never add to it. Other API surfaces have their own limits: the Message Batches API has separate limits of its own, and Managed Agents endpoints such as session creation are rate-limited per organization independently of the Messages API. Creating thousands of sessions in a tight loop can hit that endpoint limit while Messages usage sits far below its limits, so pace work to the limit of the endpoint you are actually calling.",
        { key:"Read the headers to find the binding limit, and check a limit's scope before assuming that splitting traffic adds capacity." }
      ]},
    { h:"Running bulk work through Message Batches",
      body:[
        "Message Batches bill at half the standard rate, and the mechanics decide whether a plan actually works. A single batch holds up to 100,000 requests or 256 MB, whichever comes first, so a multi-million-item job is split across many batches. Most batches finish within an hour, but a batch may take up to 24 hours, and any request not processed by then comes back with the <code>expired</code> result type and is not billed. Beyond the per-batch cap there is also a tier-wide limit on how many batch requests can wait in the processing queue at once; submitting several full batches together can be rejected even though each is under the cap, so feed new batches in as earlier ones drain. The Batches API is not subject to ramp limits, which makes it the natural home for a bulk job that trips ramp limits on the synchronous API. Which workloads belong in batches at all is a cost decision, covered in the cost and latency domain; this section covers how batches behave once you use them.",
        "Results are per request and arrive in any order, keyed by <code>custom_id</code>. That shapes failure handling: when a few percent of requests expire, collect those IDs and resubmit only them in a new batch. Resubmitting the whole batch delays everything and pays twice for the work that already succeeded.",
        "Prompt caching still applies inside a batch, and the two discounts stack, though cache hits in a batch are best-effort, so count on the batch discount and treat cache savings as a bonus. Because requests in one batch can be processed long after the cache write, the default cache lifetime often expires between them; the documentation suggests the 1-hour cache duration for batches that share a prefix. Cache pre-warming with <code>max_tokens: 0</code> is not supported inside a batch, and fast mode does not apply to asynchronous batch processing.",
        "Batches carry no completion guarantee short of 24 hours. When a deadline is hard, combine them with a synchronous fallback: submit the batch early, and at a fixed cutoff, early enough for synchronous capacity to finish the remainder, send any unfinished items through the realtime API. Most nights get the discount, and the deadline holds on the nights that need the fallback.",
        { table:[["Fact", "Why it matters"], ["Half the standard price", "Largest cost lever for work nobody waits on"], ["100,000 requests or 256 MB per batch", "Large jobs span many batches"], ["Tier-wide processing-queue limit", "Pace submissions; do not submit everything at once"], ["Up to 24 hours; expired requests unbilled", "Resubmit only the expired IDs; add a cutoff fallback for hard deadlines"], ["No ramp limits", "Fits bulk jobs that trip ramp limits in realtime"], ["Caching stacks, best-effort", "Use the 1-hour cache duration for shared prefixes"]] },
        { warn:"A deadline that cannot slip is not met by batches alone. Batches usually finish fast, but the only guarantee is 24 hours." }
      ]},
    { h:"Queueing, backpressure and multi-tenant quotas",
      body:[
        "Rate limits are set at the organization level, with optional lower limits per workspace. In a multi-tenant product that means one noisy tenant can exhaust capacity for everyone unless your own layer enforces fairness. The standard shape is a queue in front of the model, per-tenant token buckets sized from the tenant's plan, priority classes so interactive traffic is served before background work, and backpressure that tells callers to slow down rather than letting the queue grow without bound.",
        { list:[
          "<strong>Per-tenant quotas</strong> in your gateway, measured in tokens, not just requests.",
          "<strong>Priority lanes</strong> — interactive ahead of batch, batch ahead of best-effort enrichment.",
          "<strong>Bounded queues</strong> with explicit rejection when full, so latency does not grow silently.",
          "<strong>Workspaces</strong> to cap a product line's share of the organization limit.",
          "<strong>Capacity planning</strong> from per-tenant token profiles, including cache hit rate."
        ]},
        "Isolation is about cost attribution as well as fairness. If every tenant's requests go through one key and one workspace, nobody can say which tenant drove last month's bill. Tagging requests by tenant and feature at the gateway is what makes per-tenant budgets enforceable in the cost domain later.",
        { key:"Fairness between tenants is <strong>your layer's job</strong>. The API limits the organization; your gateway must limit the tenant." },
        { exam:"An unbounded in-memory queue in front of a rate-limited API is a latency incident waiting to happen. When an option adds a queue, check whether it also bounds it and sheds load." },
        "Fairness applies inside your own infrastructure too. When interactive chat and background jobs share one HTTP connection pool, a long batch job can hold every connection and leave chat waiting even while the API responds normally. Bulkheads fix this: separate pools and concurrency limits per workload, so one cannot consume another's capacity. A bigger shared pool only moves the point where starvation returns.",
        "A bounded queue decides how much work waits; adaptive concurrency decides how fast it leaves. Size the queue to what can be served within the latency objective and reject early beyond that, since work served after it is useless anyway. Set worker concurrency from the rate-limit headers and 429s, slowing down as headroom shrinks. Adding workers whenever the queue grows only sends more requests into a limit that already binds.",
        { key:"Isolate workloads with bulkheads, bound the queue to the latency objective, and let rate-limit signals set the dispatch rate." }
      ]},
    { h:"Operating remote MCP servers",
      body:[
        "A remote MCP server is a production service with clients you do not control. Streamable HTTP is the current remote transport in the MCP specification; the older HTTP+SSE transport is deprecated there, although some clients, including the Messages API's MCP connector, still accept it. Authentication for remote servers uses OAuth so each user acts under their own identity, which matters because a server running under one shared credential gives every caller the union of everyone's access. Non-interactive runs cannot complete an interactive OAuth flow, so unattended agents need credentials provisioned ahead of time.",
        "Tool and schema versioning is where MCP servers break their clients. A tool's name, description and input schema are part of a contract that model behavior depends on — the description is effectively a prompt. Renaming a parameter or rewriting a description can change how often and how correctly the tool is called, without any error being raised. Treat changes the way an API team treats a public interface: additive changes first, deprecation windows, versioned tool names for breaking changes, and evaluation of tool-selection accuracy before rollout.",
        { table:[
          ["Change","Risk","Practice"],
          ["Add an optional parameter","Low","Ship; monitor call patterns"],
          ["Rename or remove a parameter","Breaks callers silently","New tool version; deprecate the old one"],
          ["Rewrite a tool description","Selection behavior shifts","Evaluate selection accuracy before and after"],
          ["Add many tools to a server","Selection accuracy falls, tokens rise","Defer loading behind tool search; scope per role"]
        ]},
        { key:"A tool description is <strong>part of the prompt</strong>. Version and evaluate MCP tool changes like prompt changes, because that is what they are." },
        { warn:"A gateway in front of MCP servers centralizes auth, logging and allowlisting — and becomes a single point of failure and a high-value target. Run it with the same rigor as any production ingress." },
        "OAuth only isolates servers when each one checks who a token was issued for. The MCP authorization specification requires clients to name the target server with a resource indicator when they request a token, and requires servers to validate that a token was issued specifically for them, rejecting tokens minted for any other server. Without audience validation, a compromised client holding a valid token for one server can call another server behind the same authorization server. The same specification forbids token passthrough: when an MCP server calls an upstream API, it acts as an OAuth client and uses a separate token issued for that API, never the one its own client presented. Forwarding the client's token breaks audience binding and leaves the downstream service trusting a token that was never meant for it.",
        "Connecting MCP servers from the Messages API has its own constraints. The MCP connector reaches only servers publicly exposed over HTTP (Streamable HTTP or SSE); it cannot launch a local STDIO process the way Claude Code does, so a laptop server must be deployed remotely, at a URL the API can reach, and secured, with its OAuth token passed as <code>authorization_token</code> in the server definition. The matching <code>mcp_toolset</code> controls which of the server's tools the model can use. To allowlist, set <code>default_config</code> to <code>enabled: false</code> and enable only the needed tools under <code>configs</code>; a destructive tool that is never enabled is never available. <code>defer_loading</code> is a different thing: it keeps a tool's description out of context until tool search finds it, which manages tokens, not permissions, and a deferred tool can still be discovered and called. The connector is also not offered on every cloud platform, which is one more parity item for a failover plan.",
        { key:"Servers accept only tokens minted for them and obtain their own tokens for anything downstream. Restrict connector tools by enabling, not by deferring." }
      ]},
    { h:"Model migrations and prompt changes as releases",
      body:[
        "A model version change or a prompt edit is a deployment and deserves the same machinery as code: version control, a test gate, progressive rollout and a tested rollback. Model migrations add one more failure source, breaking behavior changes. New model versions can reject parameters older ones accepted, change defaults such as effort, return content blocks differently, or simply behave differently on your prompts. A migration plan runs the existing evaluation suite and recorded production trajectories against the new model before any traffic moves.",
        { list:[
          "<strong>Prompt versioning</strong> — every prompt has an ID, logged on every request, so behavior can be tied to a version.",
          "<strong>Migration tests</strong> — rerun the regression suite and replay real trajectories on the new model.",
          "<strong>Configuration parity</strong> — the same model, effort, tools and limits on every platform you serve from.",
          "<strong>Progressive rollout</strong> — a small canary slice, watched on quality and cost, before widening.",
          "<strong>Rollback</strong> — the previous version stays deployable until the new one has soaked."
        ]},
        "Configuration parity is a common gap in multi-platform deployments. The same logical model has different ID formats on different platforms, and some request features differ by platform; a gateway that maps one logical configuration to each platform keeps them aligned and makes a platform failover a routing change rather than a code change.",
        { key:"Ship prompt and model changes through <strong>versioning, evaluation, canary and rollback</strong>. A change you cannot attribute or undo is not a release, it is a gamble." },
        { exam:"After a model update, quality drops on one tenant's traffic. The best answer rolls that tenant back to the pinned prior version and adds its failing cases to the regression suite — not a prompt hotfix pushed to every tenant at once." },
        "A release is everything that has to change together. The system prompt, the tool definitions and the model ID depend on one another: an old prompt can refer to a tool parameter that a newer definition removed. Kept in three separate systems, they invite a partial rollback during an incident that produces a combination nobody ever tested. Version them as one bundle and roll back the bundle as a unit.",
        "Migration testing often finds that the prompt, not the model, is the problem. Prompts accumulate emphasis written to push an older model, such as instructions in capitals to <em>always</em> ask or escalate when in doubt. A successor that follows instructions more closely can overreact to that emphasis, asking needless clarifying questions or calling a tool far more often. The fix is to retune the prompt for the new model, softening the emphatic rules and rerunning the evaluation, not to stack further emphasis on top.",
        "Format drift is the most common breaking change, because downstream parsers are the most brittle consumers. Do not rely on instructions to keep the shape: enforce it mechanically with structured outputs or a strict tool schema, so constrained decoding guarantees what the parser needs, and add any observed breaks to the regression suite as a permanent release gate.",
        "When offline evaluations leave uncovered behavior, shadow mode runs the candidate on copies of live traffic without users seeing its output. For an agent with side effects, shadowing with real tools would really change addresses or cancel orders, so stub the write tools, log the actions the candidate intended, and compare them with the production model's decisions. Shadow first, then canary.",
        { key:"Version prompt, tools and model together; retune prompts for the new model; enforce output contracts mechanically; shadow side-effecting agents with stubbed writes." }
      ]},
    { h:"Agentic search versus RAG, and tuning retrieval",
      body:[
        "Retrieval-augmented generation fetches top-k chunks by similarity and puts them in the prompt; agentic search gives the model search tools and lets it query, read and refine over several turns. RAG is cheaper, faster and more predictable; agentic search handles multi-hop questions, ambiguous queries and corpora where the right document only becomes findable after reading another. Many production systems use both: a single retrieval pass for the common case, with the option to search further when the first pass is insufficient.",
        { table:[
          ["Lever","What it fixes","Tradeoff"],
          ["Chunking by structure","Answers split across arbitrary boundaries","More preprocessing; needs per-format logic"],
          ["Embedding model choice","Domain vocabulary poorly represented","Re-embedding the corpus on every change"],
          ["Hybrid search (lexical + vector)","Exact identifiers and rare terms missed by vectors","Two indexes; fusion tuning"],
          ["Reranking","Relevant chunks retrieved but ranked low","Added latency per query"],
          ["Agentic search","Multi-hop and exploratory questions","Higher cost and variance per query"]
        ]},
        { key:"Choose retrieval by <strong>query shape</strong>: single-hop lookups favor RAG; multi-hop or exploratory questions favor agentic search. Hybrid search and reranking fix recall and ranking, not query shape." },
        { warn:"Changing the embedding model without re-embedding the whole corpus mixes vector spaces. Similarity scores become meaningless and retrieval degrades with no error raised." },
        "Query shape is not the only deciding factor; how fast the corpus changes and how much latency you can spend matter too. A prebuilt index lags its source. For a corpus that changes faster than an index can follow and that is navigable by exact search, such as a busy code repository, agentic search with grep and file reads over the live source removes staleness entirely and reads whole files rather than arbitrary chunks, at the price of more tool calls per question. The same tools can filter on structure that embeddings blur: near-identical pages for different product versions embed almost identically, but a model with search tools can filter on the version tag and refine. The reverse case favors RAG: a very large archive that changes rarely, with a tight latency budget, is served better by precomputed retrieval in one step than by several search round trips.",
        "A chunk retrieved without its context may be impossible to match. A passage that says only that a dosage was reduced, without naming the drug or the amendment, cannot be found by a query that names them, by vectors or keywords. Contextual chunking prepends a short description naming the document and section to each chunk before it is indexed, so the identifying information travels with the text. Larger chunks or a bigger embedding model cannot recover words that are not there.",
        "In a conversation, the latest message is often a poor query: a follow-up that refers back to an earlier answer carries none of its referents. Rewrite each follow-up into a standalone query using the conversation before retrieving, or give the model retrieval as a tool so it writes complete queries itself and can search again if the first attempt misses. Sending the whole transcript as the query dilutes it instead.",
        { key:"Pick RAG or agentic search by query shape, change rate and latency budget. Give retrieval queries and chunks the context they need to match." }
      ]},
    { h:"Grounding signals and stage-by-stage diagnosis",
      body:[
        "Grounding practices make an answer checkable. Citations tie each claim to a source passage — the API's citations feature returns cited text and its location in the supplied documents. Uncertainty declaration means the system says when the retrieved context does not support an answer rather than filling the gap. Confidence signals, such as whether every claim has a citation or whether retrieval scores were low, let downstream code route weak answers to review.",
        "When a grounded system gives a wrong answer, localize the failure by stage before changing anything. Each stage has its own evidence and its own fix, and tuning the prompt for a retrieval failure accomplishes nothing.",
        { table:[
          ["Stage","Evidence it failed","Fix"],
          ["Ingestion","Source document missing or stale in the index","Fix the pipeline; re-index"],
          ["Chunking","The answer spans chunks; no single chunk contains it","Structure-aware chunking; overlap"],
          ["Retrieval recall","Right chunk not in top-k","Hybrid search; better embeddings; query rewriting"],
          ["Ranking","Right chunk retrieved but cut before the prompt","Reranker; adjust k"],
          ["Generation","Right chunk in context; answer contradicts or ignores it","Prompt, citation requirement, groundedness eval"]
        ]},
        { key:"A wrong grounded answer is <strong>retrieval or generation</strong>. Check whether the supporting passage reached the context before touching the prompt." },
        { exam:"Confident wrong answers starting right after a document refresh, with model and prompt unchanged, point at ingestion or indexing — a broken re-index or a mismatched embedding model — not at the model." },
        { why:{ q:"Why measure retrieval separately from answer quality?",
          a:"Because the two fail independently and are fixed in different places. An end-to-end accuracy score that drops cannot tell you whether the right passage stopped being retrieved or the model stopped using it. Tracking recall at k on a labeled query set alongside groundedness of answers tells you which half to work on." } },
        "Citations should be structural rather than generated. When passages come from your own search tool, return each one as a <code>search_result</code> content block carrying its source URL and title, with citations enabled. The citations then carry the source you supplied, so links come from the data rather than from the model reproducing URLs from memory, which it sometimes gets wrong.",
        "Some properties of a document are not about similarity at all, and no ranking can enforce them. Whether a policy is current is metadata: a superseded version is exactly as relevant to the question as its replacement, so a reranker will not prefer the new one and a rebuilt index will not change the similarity. Remove superseded documents from the index or filter on status at query time, so the old version is never a candidate. Access rights work the same way. Filter retrieval by the requesting user's permissions so restricted passages never reach the context; a system prompt telling the model not to reveal them leaves disclosure up to the model, and deleting restricted documents from the index also locks out the people entitled to them.",
        { key:"Currency and access are filters, not ranking signals. Enforce them in the index or the retrieval query, before anything reaches the model." }
      ]}
  ],
  confusions:[
    { a:"429 rate limit", b:"429 spend cap", split:"Same error type. A rate or ramp limit clears with backoff and usually carries retry-after; a reached spend cap carries none and fails until access resumes." },
    { a:"529 overloaded", b:"429 rate limited", split:"529 is load across all users; 429 is your organization's limit. Both back off, but only 429 is fixed by your own traffic shaping or a higher tier." },
    { a:"max_tokens stop", b:"Context-window stop", split:"max_tokens hit your ceiling — raise it or continue. model_context_window_exceeded filled the window — reduce input first." },
    { a:"Agentic search", b:"RAG", split:"RAG retrieves once, cheaply and predictably. Agentic search iterates, handling multi-hop questions at higher cost and variance." },
    { a:"Retrieval failure", b:"Generation failure", split:"Was the supporting passage in the context? If not, retrieval. If so and the answer ignored it, generation." },
    { a:"Prompt edit", b:"Prompt release", split:"An edit changes text. A release carries a version ID, passes an eval gate, rolls out progressively and can be rolled back." }
  ],
  checks:[
    { q:"One retry path handles 429s, refusals and length stops. What does each class need instead?",
      a:"429s need backoff that honors retry-after, and should stop if it is a spend cap. Refusals must not be blind-retried; read the category and route to a safety path or an approved fallback. Length stops need a raised budget or continuation, because an identical retry truncates again." },
    { q:"A 429 never clears however long you back off. What is the likely cause, and how do you confirm it?",
      a:"A reached monthly spend cap. Rate and ramp limits clear with backoff and usually carry a retry-after header; the spend-cap 429 carries none and fails until access resumes. Confirm by checking for the missing retry-after header and your organization's spend against its limit." },
    { q:"Your workload is hitting input-token limits with a large repeated system prompt. What raises throughput without a higher tier?",
      a:"Prompt caching of the repeated system prompt. Input-token-per-minute limits count uncached input and cache writes but not cache reads, so a high cache hit rate lets the workload process several times its nominal ITPM." },
    { q:"An MCP tool's description was rewritten and the tool is now called less often. Why, and what process was missing?",
      a:"Because a tool description is effectively part of the prompt, so rewriting it shifts selection behavior without raising any error. The missing process was versioning the change and evaluating tool-selection accuracy before and after rollout, as with any prompt change." },
    { q:"Answers went wrong after a corpus refresh with the model unchanged. Which stages do you check, in what order?",
      a:"Start upstream and follow the pipeline: ingestion (is the document present and current in the index, was the embedding model changed without re-embedding), then chunking, retrieval recall, ranking, and only then generation. Confirm whether the supporting passage reached the context before touching the prompt." }
  ]
},

/* ===================== CCDV-P E3 — Observability & Monitoring (12%) ====== */
{ exam:"CCDV-P", d:"e3", mins:22,
  big:"Observability for Claude systems means you can answer, from data alone, why a given request cost what it did, took as long as it did, and said what it said — without having kept content you were not allowed to keep.",
  sections:[
    { h:"Tracing an agent loop",
      body:[
        "A single user request to an agent becomes many model calls and tool calls, sometimes across several agents. A log line per call cannot reconstruct that; a distributed trace can. Model the task as the root span, each model turn as a child span, and each tool execution as a child of the turn that requested it. Subagent work nests under the delegation that started it. With that shape, a slow or expensive request can be opened and read as a tree: which turn was slow, which tool failed, which worker looped.",
        { table:[
          ["Span","Attributes worth recording"],
          ["Task (root)","Tenant, feature, prompt version, model, outcome, total cost"],
          ["Model call","Request ID, model, stop reason, token usage including cache fields, time to first token, total latency, effort"],
          ["Tool call","Tool name and version, duration, success or error class, result size"],
          ["Subagent","Brief given, turns used, spend, result status"]
        ]},
        "The API's request ID belongs on every model-call span. It is the key that lets you correlate your trace with a support investigation, and it costs nothing to keep. Stop reason belongs there too: a dashboard of stop reasons by prompt version is the cheapest early-warning system for truncation and refusal problems you will build.",
        { key:"Trace the <strong>task</strong>, not the call. Every model turn and tool execution is a child span carrying request ID, stop reason, usage and latency." },
        { why:{ q:"Why record stop reason on every call rather than only on errors?",
          a:"Because the most damaging failures are not errors. A max_tokens truncation, a context-window stop or a refusal arrives as HTTP 200. If you only instrument exceptions, these never appear in your error metrics, and they show up instead as vague quality complaints weeks later." } }
      ]},
    { h:"Tracing the Claude API itself",
      body:[
        "You do not have to build every span by hand. The Anthropic SDK can emit client-side spans for each request it sends, and an organization can add an API tracing destination, an OpenTelemetry endpoint it runs or rents, to which the API exports its own server-side spans: the request, each model request inside it, and each server tool or MCP connector tool the API runs. SDK spans exist only for clients that use the SDK; API spans cover any client, including plain HTTP.",
        "Both join your application's trace through standard W3C trace context. The API reads the <code>traceparent</code> header on each request and parents its spans under the span that header names, so a service calling the API over raw HTTP from any language only needs to send the active span's <code>traceparent</code>. A custom correlation header, or a later join on request ID, nests nothing: the API spans stay separate root traces and every query must re-join them by hand. The header's sampled flag also decides whether the API emits the request's spans at all; if it is off, none are exported.",
        "Turning on both sources gives each Messages API request two spans with the same name, <code>anthropic.messages.create</code>: the SDK's <code>CLIENT</code> span and, beneath it, the API's <code>SERVER</code> span, and both carry token usage. A cost query that sums every span of that name counts each request exactly twice. Sum one source per request; when both exist, sum the API's <code>SERVER</code> spans.",
        { warn:"Two token conventions. In a Messages API response, <code>input_tokens</code> excludes cache reads and writes. On the OpenTelemetry spans, <code>gen_ai.usage.input_tokens</code> already includes them, so adding the cache attributes to it double-counts cached input." },
        "Exported spans are telemetry, not a ledger. Delivery is best effort, so a span can be lost and a lost span is never sent again, and any caller can suppress a request's spans by sending a <code>traceparent</code> whose sampled flag is off. That is acceptable for debugging and wrong for anything that must be complete or that an adversary could evade, such as spotting a leaked API key. For per-key usage, use the Usage and Cost Analytics API grouped by <code>api_key_id</code>: it counts requests that produced no spans, at the price of a delay measured in hours.",
        { key:"Send traceparent to nest API spans in your own trace, count one span source per request, and use billing-grade usage data, not spans, when the record must be complete." }
      ]},
    { h:"Token, cost and cache telemetry",
      body:[
        "Every response reports usage, and reading it correctly is a frequent exam trap. With caching in play, <code>input_tokens</code> counts only the tokens after the last cache breakpoint. Total input is the sum of that, <code>cache_creation_input_tokens</code> and <code>cache_read_input_tokens</code>. A dashboard that charts input_tokens alone will show a dramatic, false drop in input the day caching is turned on.",
        { table:[
          ["Field","Meaning","Use"],
          ["<code>input_tokens</code>","Uncached input after the last breakpoint","Billed at base input rate"],
          ["<code>cache_creation_input_tokens</code>","Input written to cache this request","Billed at a premium; should be rare in steady state"],
          ["<code>cache_read_input_tokens</code>","Input served from cache","Billed at a small fraction; the hit-rate numerator"],
          ["<code>output_tokens</code>","Generated tokens, including thinking","Usually the dominant cost driver"]
        ]},
        "Cache hit rate — cache reads as a share of total input — is the single most useful cost-health metric for a cached workload. If it falls to zero across requests that should share a prefix, something is changing the prefix: a timestamp in the system prompt, unsorted JSON, a tool list that varies per request. Cache diagnostics shortens that hunt considerably. Send a <code>diagnostics</code> object on every request, with <code>previous_message_id</code> set to the previous response's ID, and the response's <code>diagnostics.cache_miss_reason</code> names where the prefix diverged: <code>model_changed</code>, <code>system_changed</code>, <code>tools_changed</code> or <code>messages_changed</code>, with <code>cache_missed_input_tokens</code> estimating how much cacheable input was lost. It reports only the earliest divergence, so fix that one and look again; a later change can be hiding behind it.",
        { key:"Total input = <strong>uncached + cache writes + cache reads</strong>. Chart all of them, and alert on cache hit rate, not raw input tokens." },
        { warn:"Cost attribution needs tagging at request time. If tenant and feature are not on the span or the request metadata when the call is made, no amount of later analysis will split the bill." }
      ]},
    { h:"Grounding and reasoning traceability",
      body:[
        "For a knowledge-grounded system, the trace should let a reviewer check an answer against its evidence: which documents were retrieved, with what scores, which reached the prompt, and which passages the answer cited. For an agent, it should let a reviewer follow the decisions: which tools were called with what arguments, what came back, and what the agent did next. That is reasoning traceability built from observable actions.",
        "Do not build traceability on the model's raw chain of thought. On current models the raw reasoning is not returned; thinking can be omitted or summarized, and the summary is a convenience, not an audit record. Record the decisions that matter as structured events from your harness — plan adopted, tool chosen, approval requested, answer grounded in these sources — so the audit trail does not depend on what the model chose to verbalize.",
        { list:[
          "Retrieved document IDs and scores, and which made the cut into context.",
          "Citation spans from the answer, mapped back to document IDs.",
          "Prompt version and tool-catalog version on every task.",
          "Structured decision events emitted by the harness, not inferred from text."
        ]},
        { key:"Traceability comes from <strong>recorded actions and evidence</strong>, not from the model's narration of its reasoning." },
        { exam:"If an option relies on logging the model's thinking to explain production decisions, be skeptical. The defensible answer records retrieval results, citations, tool calls and harness decisions as structured data." }
      ]},
    { h:"Content capture under privacy and zero data retention",
      body:[
        "Prompts and responses are the most useful debugging data you have and the most sensitive data you hold. The usual production stance is metadata on every request and content on a sample, redacted, with retention limits and access controls. Healthcare, financial and government deployments often go further and capture no content at all outside a controlled debugging workflow.",
        "Zero data retention is an arrangement about what Anthropic retains; it says nothing about what <em>your</em> stack retains. A team with ZDR that logs full prompts into its own observability vendor has moved the retention problem, not solved it. ZDR also constrains feature choice: some features and models are not eligible, so a design that depends on them may not be deployable under a ZDR commitment. Check eligibility before designing around a feature.",
        { table:[
          ["Data","Default capture","Notes"],
          ["Request ID, model, usage, latency, stop reason","Always","No content; safe and essential"],
          ["Tool names and argument shapes","Usually","Arguments can carry PII; redact or hash"],
          ["Prompt and response text","Sampled, redacted","Retention limit; restricted access"],
          ["Full raw request bodies","Debug-only, time-boxed","Includes entire conversation history"]
        ]},
        "Claude Code's own telemetry follows the same principle. Its OpenTelemetry export, switched on with <code>CLAUDE_CODE_ENABLE_TELEMETRY</code>, sends metrics and events with prompt text and tool details redacted unless an administrator opts in through variables such as <code>OTEL_LOG_USER_PROMPTS</code> and <code>OTEL_LOG_TOOL_DETAILS</code>.",
        { key:"Capture <strong>metadata always, content by exception</strong>. ZDR governs the provider's retention, not yours." },
        { warn:"Turning on full-body logging to debug one incident and forgetting to turn it off is how a debugging convenience becomes a data-protection finding. Time-box it." },
        "API tracing destinations and SDK tracing each have a content mode. <strong>Metadata only</strong>, the default, exports identifiers, timing, status, token counts and the names you gave your agents and tools. <strong>Full content</strong> adds the system prompt, input messages and output messages. Two contracts decide what actually arrives:",
        { list:["Under zero data retention, Full content is still permitted for Messages API requests: the API holds the exported content only in memory until it delivers it. After delivery the content sits with the destination you chose, under its retention and access policies, so the control point moves to your collector or vendor.", "If the organization has a HIPAA, FERPA or K-12 data-handling restriction with Anthropic, destinations export metadata only, whatever content mode is set. Spans that arrive with timing and tokens but no message attributes are then expected behavior, not a collector fault. SDK spans, which go straight from your environment to your exporter, are not affected."] },
        "When a policy says content must never reach a third party, redacting before export does not satisfy it. Redactors are probabilistic and the policy is absolute: one missed identifier is a violation. Most debugging does not need the text anyway. Span structure, timings, token counts, tool names and a hash of each tool call's arguments show a loop as the same hashed call repeating; whatever content is truly needed can live, redacted, in an access-controlled store you operate.",
        "Claude Code's telemetry gates follow the same rule. Prompt text, tool details such as shell commands and file paths, and raw API bodies stay out until their gate variables are turned on, and <code>OTEL_LOG_RAW_API_BODIES</code> would export full request and response JSON, conversation history included. A ruling that content may not be collected at all is met by leaving the gates unset, not by collecting it and dropping it in the collector. Cost and token metrics still flow, and <code>OTEL_RESOURCE_ATTRIBUTES</code> attaches labels such as team or cost center to every metric and event for chargeback.",
        { warn:"Collect-then-drop is still collection. If content may not be gathered, the gate must stay off at the source." }
      ]},
    { h:"SLIs and SLOs for an LLM-backed service",
      body:[
        "Availability and latency SLOs carry over from ordinary services, but they are not enough. An LLM service can be up, fast and wrong. Professional-level monitoring adds indicators for completion, truncation, refusal, quality and cost, each with a target and an error budget.",
        { table:[
          ["SLI","Measured as","Why it matters"],
          ["Availability","Share of requests without 5xx or unhandled errors","Baseline service health"],
          ["Time to first token","p95 / p99 for streaming paths","What interactive users feel as speed"],
          ["Task completion","Share of tasks ending in a usable final answer","Catches loops, aborts and silent failures"],
          ["Truncation rate","Share of calls stopping on max_tokens or the context window","Early sign of prompt or budget drift"],
          ["Refusal rate","Share of calls with a refusal stop reason","Spikes after model or prompt changes"],
          ["Online quality score","Judge or rubric score on sampled live traffic","The 'up but wrong' detector"],
          ["Cost per completed task","Spend divided by successful tasks","Catches efficiency regressions per-request metrics hide"]
        ]},
        { key:"An LLM service can be <strong>up, fast and wrong</strong>. Add completion, truncation, refusal, quality and cost-per-task SLIs to the usual availability and latency." },
        { why:{ q:"Why measure cost per completed task rather than cost per request?",
          a:"A change can make each request cheaper while making tasks need more requests, more retries or more turns to finish. Per-request cost improves while the bill rises. Dividing spend by successful tasks measures what the business actually buys." } },
        "Choose each SLI from what the consumer of the service needs, not from a template copied from another service. Time to first token and per-request error rate suit a chat interface. A nightly batch pipeline whose results must be loaded before staff start work is judged by completeness by the deadline: the share of runs in which every item was processed and delivered, end to end, before the cutoff. A night with no errors that finishes late still failed the people waiting on it.",
        { key:"An SLI measures the outcome its consumer depends on. For deadline-bound batch work, that is complete, delivered results by the deadline." }
      ]},
    { h:"Alerting, dashboards and drift",
      body:[
        "Alert on symptoms users feel and on error-budget burn, not on every component metric. Fast burn — a large share of the budget consumed in a short window — pages someone; slow burn opens a ticket. Dashboards should segment by model, prompt version, tenant and feature, because most LLM regressions are confined to one slice and invisible in the aggregate.",
        "Quality drift is the failure mode ordinary monitoring misses. It shows up as a gradual change in output length, refusal rate, tool-call patterns, citation coverage or online quality score. Model updates are the classic trigger: a new version can shift behavior on your prompts even when every request succeeds. Compare the distribution of these signals before and after any model or prompt change, on the same traffic slice, rather than eyeballing a single average.",
        { list:[
          "<strong>Drift after a model update</strong> — compare output length, refusal rate and quality score per slice, before versus after.",
          "<strong>Behavioral regressions</strong> — tool-call frequency or order changing without a code change.",
          "<strong>Anomalous usage</strong> — one tenant's token rate jumping, or an agent's turn count far above its norm, which often means a loop.",
          "<strong>Cost anomalies</strong> — cache hit rate collapsing after a deploy."
        ]},
        { key:"Segment everything by <strong>model, prompt version and tenant</strong>. Regressions hide in slices and wash out in averages." },
        { exam:"Error rate flat, latency flat, user complaints rising after a model update: the answer adds online quality measurement and per-slice drift comparison, not tighter latency alerts." },
        "Drift can only be attributed if you know which model answered. Call a pinned, dated snapshot rather than an alias, so behavior cannot change without a deploy. Record the serving model on every trace and metric from the response's <code>model</code> field, not from what you requested: with server-side refusal fallback, some responses come from a different model. And run a scheduled canary evaluation on its own clock, because an evaluation that runs only in CI on merges never sees a change that arrives without one.",
        "Before a planned migration, capture a baseline per slice (judge scores, stop-reason mix, cost per unit of work) and keep canary traffic as its own series. Averaging a small canary into all traffic dilutes any change in proportion to its share.",
        "Normalize before you alert. A tenant whose tokens jump while its request count stays flat is sending much bigger requests, typically an agent looping inside a request or inputs that ballooned, so tokens per request per tenant is the signal; more users or retries would have raised the request count instead. In the same way, cost per request split by prompt version exposes a release that made every request dearer even when weekly traffic swings hide it in the total.",
        "Error panels need the same care. Rate limits, ramp limits and a reached spend cap all arrive as HTTP 429 <code>rate_limit_error</code>; the API names the cause in <code>error.details.error_code</code>. Split by that code and page a person on <code>enforced_spend_limit_reached</code>: backoff cannot clear a spend cap, so a retry loop only disguises an outage. A spend limit you set yourself, on the organization or a workspace, is different: it returns HTTP 400 <code>invalid_request_error</code> with a message beginning <em>You have reached your specified API usage limits</em>, so the 400 panel needs the same split.",
        { key:"Know the serving model, keep a per-slice baseline, normalize by unit of work, and split errors by the code the API provides." }
      ]},
    { h:"Trace analysis at scale",
      body:[
        "At high volume nobody reads traces one by one, and storing every trace in full is expensive. Sampling decides what is kept; aggregation and cohort analysis decide what is learned. The systemic problems the exam asks about — a tool that fails for one tenant's data shape, a prompt version that loops on long inputs — are invisible in any single trace and obvious in the right grouping.",
        { table:[
          ["Sampling strategy","Keeps","Misses"],
          ["Head-based (decide at start)","An unbiased random share","Rare failures, unless the rate is high"],
          ["Tail-based (decide at end)","All errors, slow and expensive traces, plus a random baseline","Needs buffering; more infrastructure"],
          ["Stratified by slice","Enough traces from small tenants and features","Must be maintained as slices change"]
        ]},
        "Failure-cohort analysis groups failed or poor-quality traces by shared attributes — prompt version, tool, tenant, input length, model — and compares each cohort's failure rate to the baseline. The cohort with a sharply elevated rate is the lead; the size of the cohort quantifies the impact. That quantification is what turns 'some users see loops' into 'long inputs on one prompt version loop at several times the baseline rate, affecting this share of traffic'.",
        { key:"Sample <strong>tail-based</strong> to keep every failure, then group failures into <strong>cohorts</strong> by shared attributes to find and size systemic issues." },
        { warn:"Head-based sampling at a low rate can discard nearly every instance of a rare but severe failure. If errors matter, make sure the sampling decision can see the outcome." },
        "In a distributed or multi-agent system, make the sampling decision once per trace and propagate it, rather than letting each service decide independently. If nine services each keep a random share of their own spans, a complete trace needs nine separate keep decisions and almost never survives; a shared decision keeps each trace whole or drops it whole for the same storage cost.",
        "A cohort tells you where failures concentrate, not why. Once one stands out, read a sample of its traces to find the mechanism, then test a targeted fix. Rolling back the component the cohort happens to be named after assumes the cause, and excluding the cohort from the metric merely hides it."
      ]},
    { h:"Reading aggregates without fooling yourself",
      body:[
        "Grouping traces is only as good as the comparison behind it. Four traps recur.",
        "<strong>Confounding.</strong> An attribute can look guilty because it travels with the real cause. If nearly every long run calls one tool, that tool dominates the failing runs whether or not it is at fault. Compare within strata of the suspected driver, such as failure rate by tool or by model snapshot inside each input-length bucket; an attribute that shows no difference within strata is not the cause. Likewise, an attribute present in every failure and every success explains nothing. Look for attributes whose frequency differs between failing and successful runs.",
        "<strong>Mix shift.</strong> When the traffic mix changes, an aggregate can fall while every segment improves: easy traffic moves elsewhere and leaves a harder mix behind. To separate a release's effect from a traffic change, compare like with like within segments before and after, and replay a fixed sample of past inputs through both versions so the inputs cannot differ. Comparing with the same week a year ago, or waiting for traffic to settle, lets many other changes confound the answer.",
        "<strong>Missing data.</strong> Before trusting an aggregate, ask what never reaches it. A tracing library that buffers spans in memory and exports them when a run ends loses every run killed by a hard timeout, so the worst failures, often the longest runs from the largest customers, silently vanish from the failure cohort. Direct evidence that contradicts the traces, such as repeated tickets from the same customers, signals this hole rather than a reason to doubt the tickets.",
        "<strong>Heavy tails and convenience samples.</strong> Agent cost is usually heavy-tailed: a minority of long runs drives most of the spend. An estimate built from traces engineers chose to read understates the mean because it misses that tail. Plot cost and turn count across all traffic and find the runs that dominate it.",
        "When failures each look unique, measure their categories rather than reading more traces. Humans label a stratified sample by failure mode, which defines the categories; a model classifies every failed run and is checked against those labels; then the modes are ranked by share of failures and by business impact before anyone chooses what to fix. The last tool a run called is often a symptom, not where it went wrong.",
        { key:"Compare within strata, hold inputs fixed to isolate a change, check what never reached the data, and read whole distributions rather than hand-picked means." }
      ]}
  ],
  confusions:[
    { a:"input_tokens", b:"Total input", split:"With caching, input_tokens is only the part after the last breakpoint. Total input adds cache writes and cache reads." },
    { a:"ZDR", b:"Your own retention", split:"ZDR limits what the provider keeps. Your logs, traces and vendors are still yours to govern." },
    { a:"Head-based sampling", b:"Tail-based sampling", split:"Head decides before the outcome is known and can miss rare failures; tail decides after and keeps every error." },
    { a:"Availability SLO", b:"Quality SLO", split:"A service can meet availability and latency while answering wrongly. Quality needs its own indicator." },
    { a:"Logging thinking", b:"Recording decisions", split:"Raw reasoning is not returned on current models and summaries are not audit records. Record actions and evidence." }
  ],
  checks:[
    { q:"Caching went live and the input-token chart dropped sharply. Is input really down? What should the chart show?",
      a:"No. With caching, input_tokens counts only the uncached tokens after the last breakpoint. The chart should show total input — input_tokens plus cache_creation_input_tokens plus cache_read_input_tokens — charting all three, with alerting on cache hit rate rather than raw input tokens." },
    { q:"Which attributes go on every model-call span, and why is stop reason among them?",
      a:"Request ID, model, stop reason, token usage including cache fields, time to first token, total latency and effort. Stop reason is there because truncations, context-window stops and refusals arrive as HTTP 200 and never show up in error metrics otherwise." },
    { q:"Your organization has ZDR. A teammate proposes logging all prompts to the APM vendor. What is wrong with the reasoning?",
      a:"ZDR governs only what Anthropic retains, not what your own stack retains. Logging full prompts to an APM vendor moves the retention problem rather than solving it. Capture metadata always and content only by exception — sampled, redacted, retention-limited and access-controlled." },
    { q:"Errors and latency are flat after a model update but complaints are rising. Which SLIs would have caught it?",
      a:"Online quality score on sampled live traffic, the 'up but wrong' detector, plus refusal rate, truncation rate and task completion. Comparing them per slice before and after the update would expose the drift that availability and latency SLIs cannot see." },
    { q:"A rare loop affects some users. How do sampling and cohort analysis find and size it?",
      a:"Tail-based sampling keeps every failed, slow or expensive trace instead of discarding rare failures. Failure-cohort analysis then groups those traces by shared attributes — prompt version, tool, tenant, input length, model — and compares each cohort's failure rate to baseline; the elevated cohort is the lead and its size quantifies impact." }
  ]
},

/* ===================== CCDV-P E4 — Debugging & Incident Response (10%) === */
{ exam:"CCDV-P", d:"e4", mins:19,
  big:"Debugging a production agent is localization: decide whether the fault is in the model's output, the harness, a tool or the data before changing anything — and during an incident, mitigate first and diagnose second.",
  sections:[
    { h:"Localize the origin: model, harness, tools or data",
      body:[
        "A wrong final answer from an agent can originate in four places, and each has a different owner and fix. The model may have misread the task or reasoned badly. The harness — your loop, context assembly, truncation, retries — may have handed the model the wrong context or dropped something. A tool may have returned an error, partial data or a misleading result. The data — the retrieval corpus, the database, the inputs — may simply have been wrong. The exam presents evidence and asks which it is.",
        { table:[
          ["Origin","Typical evidence","First check"],
          ["Model output","Correct context present; wrong conclusion drawn","Reproduce with the exact recorded context"],
          ["Harness","Context missing something the trace shows was available; truncated history; wrong stop handling","Diff what was sent against what should have been sent"],
          ["Tool","Tool result empty, errored or malformed, and the model proceeded anyway","Inspect tool spans; check is_error handling"],
          ["Data","Tool or retrieval faithfully returned stale or incorrect records","Compare source data to ground truth"]
        ]},
        "The single most useful move is to rebuild the exact request the model received at the failing turn. If the right information was not in it, the model is not the culprit no matter how wrong the answer looks. If it was, and the model still went wrong, you have a model-output problem to address with prompting, examples, a different model or effort, or a verification step.",
        { key:"Reconstruct the <strong>exact context at the failing turn</strong>. If the needed information was not there, the fault is upstream of the model." },
        { warn:"Prompt tuning is the default reflex and often the wrong fix. A harness that truncates history or swallows a tool error will defeat any prompt." },
        "Convicting a component takes evidence that holds the others fixed. To place a fault in a tool, show the bad output with the model out of the loop: call the tool directly with the same arguments, or compare the tool's own log with the <code>tool_result</code> the API actually received. Watch especially for tools that turn a backend failure into a valid-looking answer, such as a database timeout returned as an empty list with a success status. The model then reports faithfully what it was given, and the transcript makes the model look guilty. A model that repeats an empty result accurately has behaved reasonably; that observation alone says nothing about whether the result was true.",
        "When a failure begins alongside a routing change, such as enabling fallback, first establish which model actually produced each bad response. Every response carries a top-level <code>model</code> field naming the model that served it, and with server-side fallback a <code>fallback_message</code> entry in <code>usage.iterations</code> marks a handoff. Group the failing responses by that field, and check whether they line up with requests whose primary attempt was refused and rerouted, before concluding that the primary model regressed.",
        { key:"To blame a tool, reproduce its bad output without the model. To blame a model, first confirm from the response's model field that it is the one that answered." }
      ]},
    { h:"Multi-turn and multi-agent failures",
      body:[
        "In long trajectories, errors compound. A slightly wrong assumption at turn three becomes a confident wrong action at turn twenty. The visible failure is late; the cause is early. Work backward from the failure to the first turn where the trajectory diverged from a correct one, and fix that turn. In multi-agent systems the same logic applies across handoffs: the defect is often in the brief a supervisor wrote, a constraint it failed to pass, or a worker result it misread.",
        { list:[
          "Find the <strong>first divergent turn</strong>, not the last wrong one.",
          "Check each <strong>handoff</strong>: what the supervisor sent, what the worker returned, what the supervisor did with it.",
          "Look for <strong>lost tool errors</strong> — a failed call the model treated as success.",
          "Check whether <strong>compaction or context editing</strong> removed a fact the agent needed later."
        ]},
        { key:"The visible failure is late; the cause is early. Trace back to the <strong>first divergence</strong>, including across agent handoffs." },
        { exam:"A worker agent produced a correct result and the final report still misstated it. That is a supervisor synthesis or handoff-format problem — the worker is not where to look." }
      ]},
    { h:"Non-determinism: reproduce statistically",
      body:[
        "Model output varies between runs, so a failure that happens once in twenty requests may not reproduce on the next try, and a fix that works once proves nothing. Treat intermittent failures as rates. Replay the failing case many times with the recorded inputs and tool results, measure how often it fails, change one thing, and measure again. Recorded tool results matter: replaying against live tools changes the inputs and muddies the comparison.",
        "Pin everything that can move during the investigation: model version, prompt version, tool versions and configuration such as effort. A model alias that advances mid-investigation, or a prompt edit someone else ships, can make a fix appear to work or appear to fail.",
        { table:[
          ["Practice","Why"],
          ["Replay with recorded tool results","Isolates model variance from tool variance"],
          ["Run each candidate many times","Turns anecdotes into a failure rate"],
          ["Change one variable per experiment","Attributes the improvement correctly"],
          ["Pin model, prompt and tool versions","Prevents the ground shifting under the comparison"]
        ]},
        { key:"An intermittent failure is a <strong>rate</strong>. Reproduce it many times on recorded inputs and compare rates, never single runs." },
        { why:{ q:"Why can a fix that 'worked when I tried it' be worthless?",
          a:"If the failure occurs in a small share of runs, most single attempts succeed whether or not anything was fixed. One clean run is consistent with no change at all. Only a measured drop in failure rate over enough trials, with everything else pinned, shows the change did something." } }
      ]},
    { h:"Intermittent harness bugs: shared state, concurrency and the tool-result contract",
      body:[
        "Intermittent does not mean the model. A harness can fail on a fraction of runs as reliably as sampling can, whenever its behavior depends on timing or on what happened earlier in the run. Three shapes recur. Shared mutable state leaks between agents or calls: one shell session reused by several agents means one agent's working directory or environment silently becomes the next agent's, and whether it bites depends on how the previous turn happened to end. Concurrent writes race: parallel workers appending to one shared file or record can overwrite each other while every writer reports success. And ordering assumptions break: results gathered in completion order but matched to requests by position are right only when everything finishes in the order it started.",
        "The signature points at the harness. A failure that appears only when work runs in parallel, vanishes when the same jobs run in sequence, and leaves every component's own trace reporting success is a race in shared state, not model variance. Likewise a failure that appears only when several tool calls are in flight at once, and never with one, points at how results are paired with calls.",
        "The fix belongs in the harness, and it should make the failure impossible rather than rarer. Isolate state per agent (a session per agent, or an explicit working directory on every tool call), serialize or merge writes to shared stores, and key results by identity rather than position. Prompting an agent to defend itself, for example to change directory before every command, may cut the rate sharply but still depends on the model complying on every run.",
        "The tool-use protocol has its own contract, and breaking it produces model-shaped symptoms. Every <code>tool_result</code> must carry the <code>tool_use_id</code> of the call it answers; the API matches results to calls by that ID, not by content or order. Parallel tool calls are fully supported as long as each result is labeled with its own call's ID. Message structure matters too: the documentation lists a text block added immediately after <code>tool_result</code> blocks (such as an appended <em>Continue.</em>) as a common cause of an empty response with stop reason <code>end_turn</code>, because the history teaches the model that user text follows every tool result and the turn ends there. Send the tool results on their own. Retrying an empty response unchanged does not help; fix the structure, and use a continuation prompt in a new user message only as a last resort.",
        { table:[["Symptom", "Likely harness cause", "Structural fix"], ["Fails only under parallel execution; every writer reports success", "Concurrent writes to shared state", "Serialize or merge writes; per-worker outputs"], ["One agent's commands run in another agent's context", "Shared session or environment across agents", "Per-agent session; explicit working directory per call"], ["Wrong result attributed to a call, only with several calls in flight", "Results paired by position, not tool_use_id", "Label each result with its call's tool_use_id"], ["Empty end_turn right after tool results", "Text block placed after the tool_result blocks", "Send tool results alone"]] },
        { warn:"Setting temperature to zero is not a diagnostic or a fix. Current models such as Claude Opus 5.5 reject sampling parameters with an error, temperature zero never guaranteed identical outputs on earlier models, and determinism would not remove a timing bug in the harness anyway." },
        { key:"A failure that depends on timing, parallelism or call order lives in the harness. Fix it structurally so it cannot happen, rather than prompting the model to work around it." }
      ]},
    { h:"Refusals and grounding failures as failure classes",
      body:[
        "Two failure classes get special mention in the blueprint because teams misdiagnose them. A refusal arrives as a successful HTTP response with a refusal stop reason and a stop-details object naming a policy category. It is not an outage and not a bug in your parsing — but if your code does not check the stop reason, it surfaces as an empty or odd answer and gets filed as a quality problem. A spike in refusals after a model update or prompt change is a real regression to investigate: legitimate requests may be phrased in a way that now trips a classifier, and the fix is often in how the request is framed.",
        "Grounding failures are answers not supported by the context. Split them into two kinds. If the supporting passage never reached the context, it is a retrieval failure (see the stage table in the integration domain). If it was in the context and the answer contradicted or ignored it, it is a generation failure, addressed by requiring citations, tightening instructions or adding a groundedness check before the answer ships.",
        { table:[
          ["Symptom","Class","Next step"],
          ["Empty or truncated-looking answer, HTTP 200","Possibly a refusal or length stop","Check stop reason and stop details"],
          ["Refusal rate jumps after a release","Refusal regression","Compare categories and prompts before and after"],
          ["Answer cites nothing; claims absent from context","Grounding — generation","Groundedness check; citation requirement"],
          ["Correct passage absent from context","Grounding — retrieval","Debug retrieval stages"]
        ]},
        { key:"Check the <strong>stop reason</strong> before diagnosing quality. A refusal or truncation masquerading as a bad answer is a control-flow bug, not a prompt problem." },
        { warn:"Silently retrying refusals on another model to make the symptom go away hides a regression you need to see. Count refusals by category; route deliberately." },
        "Read the refusal category before choosing a response, because one category is caused by the request itself. A <code>reasoning_extraction</code> refusal means the prompt asked the model to reproduce its internal reasoning in the response text, for example an instruction to write out its complete chain of thought for auditors. That category has no recommended fallback model: the documented fix is to change the prompt, not to retry elsewhere, and moving the retry server-side leaves the triggering prompt in place. You can still ask for a short stated rationale, the evidence behind a decision, or a summary of the actions taken, and if more is needed, enable summarized thinking and read the thinking blocks.",
        "Refusals also cost money and capacity. Some categories are billed even when the refusal arrives before any output (the documentation currently lists <code>bio</code>, <code>frontier_llm</code> and <code>reasoning_extraction</code>, and says the list may change), and every refused request counts against rate limits. A loop that retries refusals on the same model therefore pays repeatedly for the same decision.",
        { key:"Most refusal categories can be routed to a fallback model; reasoning_extraction cannot. It is fixed by rewording the prompt to stop asking for internal reasoning in the output." }
      ]},
    { h:"Triage and mitigation under pressure",
      body:[
        "During an outage or a quality regression, the first job is to stop the harm, not to understand it. Mitigation options for LLM systems are mostly configuration changes, which is why prompt versioning, pinned models and tested fallbacks pay for themselves in incidents. Choose the mitigation that is fastest, most reversible and best supported by the evidence so far.",
        { table:[
          ["Situation","Fast mitigation"],
          ["Quality regression after a prompt release","Roll back to the previous prompt version"],
          ["Regression after a model update","Pin traffic back to the prior model version"],
          ["Upstream overload or elevated errors","Open the circuit; shift to the tested fallback; shed low-priority load"],
          ["A tool returning bad data","Disable or bypass the tool; degrade the feature"],
          ["Runaway cost from a looping agent","Cap turns and spend; kill the offending runs"]
        ]},
        "Triage means sizing the blast radius quickly: which tenants, features, models and prompt versions are affected, and since when. The segmented dashboards from the observability domain are what make this a minute of work rather than an hour. Correlate the start time with deploys, prompt releases, model changes and upstream status.",
        { key:"<strong>Mitigate first, diagnose second.</strong> Roll back the change that correlates with the start, then investigate with the pressure off." },
        { exam:"When an option offers a careful root-cause investigation while the regression continues, and another offers rolling back the release that coincided with it, the rollback is usually first. Diagnosis follows mitigation." },
        "When two confirmed problems compete for the same people, rank them by harm to users, not by how many users notice. A latency regression that touches everyone still delivers correct answers; a small share of wrong answers that people act on, such as coverage or dosing information that drives a health decision, can do lasting damage. Severity follows the consequence of the failure, and a problem the scenario already confirms does not need another week of sampling before it is worked.",
        "Choose the mitigation whose blast radius matches the problem. A per-tool feature flag, pausing one scheduled job, or routing one affected slice back to the prior model stops the harm without taking down healthy work; a workspace-wide spend or rate limit, or a full shutdown, stops everything that shares that scope.",
        { key:"Triage by user harm, then mitigate with the narrowest control that stops it." }
      ]},
    { h:"Communication during an incident",
      body:[
        "Incidents involving AI output carry extra communication weight because the failure may already be in front of customers as wrong answers, not just errors. Name one incident lead, keep one channel of record, and update stakeholders on a fixed cadence with what is known, what is being done and when the next update comes. If wrong outputs reached users, say what kind of outputs were affected and over what window, so downstream teams can decide whether to recheck them.",
        { list:[
          "One incident lead and one channel of record.",
          "Updates on a fixed cadence, even when nothing has changed.",
          "Customer-facing statements about impact, not speculation about cause.",
          "An explicit note when outputs produced during the window may need review."
        ]},
        { key:"When wrong outputs reached users, communication must say <strong>which outputs and over what window</strong>, so others can act on them." },
        { warn:"Speculating about cause in customer-facing updates creates commitments you may have to retract. Describe impact and mitigation; leave cause to the postmortem." }
      ]},
    { h:"From incident to permanent coverage",
      body:[
        "An incident is finished when it cannot recur silently. That takes a set of artifacts. Regression evaluation cases built from the failing inputs go into the suite that gates releases, so the same change would now fail CI. Monitoring that would have detected the problem sooner — a new SLI, a segmented alert, a drift check — goes into production. A blameless postmortem records the timeline, the contributing factors and owned action items.",
        { table:[
          ["Artifact","Question it answers"],
          ["Regression eval cases","Would this change be caught before release next time?"],
          ["New or tuned monitoring","Would we notice in minutes instead of days?"],
          ["Postmortem with owned actions","Which process gap allowed it, and who closes it?"]
        ]},
        "Write eval cases from the real failing inputs, anonymized as needed, plus a few variations. A single exact replay of the incident input is easy to pass by accident and does not protect against the near-misses.",
        { key:"Close every incident with <strong>regression evals, monitoring coverage and a postmortem</strong>. A fix without a test is a fix that can silently regress." },
        { why:{ q:"Why must postmortems be blameless?",
          a:"Because their purpose is to find the system conditions that made the failure likely — a missing gate, an alert that did not exist, an ambiguous runbook. If people expect blame, they withhold the details that reveal those conditions, and the same incident returns with a different person on call." } },
        "A postmortem should spend its effort where the time went. Lay out the timeline as detection, diagnosis, mitigation and recovery, and look at which interval dominated. The immediate trigger, such as a renamed schema field or a bad prompt edit, is usually one of many possible triggers; banning that kind of change is unsustainable and does nothing for the next, different one. If the failure ran unseen for hours or days while rollback took minutes, the highest-value finding is the missing detection, such as no per-tool error-rate alert or no quality signal for that slice, because closing it shortens every future incident, whatever its cause.",
        "When detection dwarfs recovery, invest before the rollout rather than after it. A canary stage that compares sampled quality scores against the previous version, on a small share of traffic, catches a behavioral regression before it reaches everyone. Faster rollback, better ticket tagging or extra human approvals of prompt diffs either speed a step that was already short, still wait for customers to complain, or rely on reviewers spotting behavior in text, which they rarely do.",
        { key:"Prioritize the gap that let impact grow, usually detection, over the specific trigger." }
      ]}
  ],
  confusions:[
    { a:"Model failure", b:"Harness failure", split:"If the needed information never reached the model's context, the harness or data is at fault however wrong the answer looks." },
    { a:"Intermittent failure", b:"Fixed failure", split:"A single clean run after a change proves nothing. Compare failure rates over many recorded replays." },
    { a:"Refusal", b:"Outage", split:"A refusal is HTTP 200 with a refusal stop reason. Unchecked, it looks like a bad answer, not an error." },
    { a:"Mitigation", b:"Root cause", split:"Mitigation stops harm now and is usually a rollback or fallback. Root cause comes after, without the pressure." },
    { a:"Postmortem", b:"Regression eval", split:"The postmortem explains and assigns actions; the eval case is what actually stops a repeat at release time." }
  ],
  checks:[
    { q:"An agent gave a wrong answer. What is the first artifact you reconstruct, and what does it tell you?",
      a:"The exact request the model received at the failing turn. If the needed information was not in it, the fault is upstream of the model — harness, tool or data. If it was there and the model still went wrong, it is a model-output problem." },
    { q:"A failure happens on a small share of runs. How do you show a fix worked?",
      a:"Treat it as a rate. Pin model, prompt and tool versions, replay the failing case many times with recorded inputs and tool results, change one thing, and show a measured drop in failure rate over enough trials. A single clean run proves nothing." },
    { q:"Users report blank answers but there are no errors in the logs. What do you check first?",
      a:"The stop reason and stop details. A refusal or a max_tokens or context-window stop arrives as HTTP 200, so if the code does not check stop reason it surfaces as a blank answer with no error logged." },
    { q:"Quality dropped right after a prompt release. What do you do first, and what afterwards?",
      a:"First, mitigate by rolling back to the previous prompt version. Afterwards, diagnose the root cause with the pressure off, then close the incident with regression eval cases, new monitoring and a blameless postmortem." },
    { q:"Which artifacts close an incident, and what question does each answer?",
      a:"Regression eval cases answer whether the change would be caught before release next time. New or tuned monitoring answers whether you would notice in minutes instead of days. A postmortem with owned actions answers which process gap allowed it and who closes it." }
  ]
},

/* ===================== CCDV-P E5 — Evaluation Engineering (12%) ========== */
{ exam:"CCDV-P", d:"e5", mins:20,
  big:"An evaluation is itself a production system with failure modes. A gate is only as good as the suite's validity and the judge's calibration, and an uncalibrated gate is worse than none because it lends false confidence to every release.",
  sections:[
    { h:"Golden sets, regression suites and behavioral checks",
      body:[
        "Offline evaluation for Claude applications usually combines distinct kinds of test, each answering a different question. A golden set is a curated sample of representative inputs with reference outputs or grading criteria; it answers 'how good is this version overall?'. A regression suite is the accumulated set of cases that once failed — from incidents, bug reports and red-team findings; it answers 'did we reintroduce a known failure?'. Behavioral checks are targeted tests of specific properties, such as refusing out-of-scope requests, calling the right tool, citing sources or keeping a format; they answer 'does it still do this specific thing?'.",
        { table:[
          ["Suite","Built from","Answers","Grading"],
          ["Golden set","Representative sampled traffic, labeled","Overall quality of a version","Reference match, rubric or judge"],
          ["Regression suite","Past failures and incidents","Did a known bug return?","Usually pass/fail per case"],
          ["Behavioral checks","Specified properties","Is a required behavior intact?","Mostly code-based assertions"]
        ]},
        "Prefer deterministic, code-based grading wherever the property allows it: schema validity, tool chosen, citation present, exact field extracted. Reserve model-based judging for properties code cannot check, such as helpfulness, tone or faithfulness of a free-text answer. Code graders are cheap, fast and do not drift.",
        { key:"Grade with <strong>code where you can, a calibrated judge where you must</strong>. Each suite type answers a different release question." },
        { warn:"A golden set built only from easy, common traffic will pass every version. Deliberately include hard cases, edge cases and the slices where your product is weakest." },
        "Some behavioral properties are about what an output must <em>not</em> depend on, such as an applicant's name, gender or neighborhood. Accuracy on more cases from a group cannot test that: group averages can match while individual outputs still shift with the attribute. The direct test is a <strong>counterfactual pair</strong>: two inputs identical except for the attribute, failing when the outputs differ. Because nothing else changed, any difference is caused by the attribute. A system-prompt instruction to ignore the attribute is a mitigation, not a test; the suite still has to measure whether it worked.",
        { key:"Test invariance with counterfactual pairs that change only the protected attribute; an instruction is a mitigation, not evidence." }
      ]},
    { h:"CI/CD gates and release criteria",
      body:[
        "Prompt, model and agent changes should pass an evaluation gate before release, the same way code passes tests. A good gate has explicit release criteria decided before results are seen: no regression beyond a set margin on the golden set, every regression case passing, behavioral checks intact, and cost and latency within budget. Deciding the criteria afterwards invites rationalizing whatever the numbers show.",
        "Non-determinism shapes the gate. A single run of a small suite has wide error bars; a difference of a couple of points may be noise. Run enough cases, repeat stochastic cases several times, and compare with a confidence interval or significance test rather than a raw difference. Report per-slice results, because an aggregate improvement can hide a serious regression on one tenant or task type.",
        { list:[
          "<strong>Criteria set in advance</strong> — thresholds and margins written down before the run.",
          "<strong>Per-slice no-regression</strong> — not just the aggregate score.",
          "<strong>Repeated trials</strong> on stochastic cases; intervals, not point estimates.",
          "<strong>Cost and latency</strong> as release criteria alongside quality.",
          "<strong>Agent changes</strong> judged on outcome and constraints, with trajectory data such as tool-call correctness and turn count used to diagnose failures and track efficiency."
        ]},
        { key:"A release gate needs <strong>pre-registered criteria, per-slice results and enough trials</strong> to separate a real change from noise." },
        { exam:"If every candidate passes the gate for weeks while user-reported quality is flat, suspect the gate itself — a saturated suite or an uncalibrated judge — before concluding the candidates are good." },
        "Evaluate an agent on the <strong>outcome and its constraints</strong>, not on whether it repeated a reference path. Agents can reach the same correct end state through different, equally valid orders of steps, so matching a recorded expert sequence fails good runs, and adding more reference sequences or partial credit per expected call only patches the symptom. Grade the end state of the environment (the accounts that exist, the permissions granted, the booking in the system of record) plus any forbidden actions. Trajectory data such as tool-call correctness and turn count remains useful for diagnosing failures and measuring efficiency, not as the definition of success.",
        "A full suite that is slow and expensive tends to get skipped when it is optional. <strong>Tier the gate</strong> instead: a fast, stratified subset of high-signal cases runs as a required check on every change, covering each important slice in minutes, and the full suite runs against each release candidate, blocking on any critical-slice regression. Cutting the suite to its most recent cases trades coverage for speed, since older cases often guard the regressions that matter. Asynchronous batch processing lowers cost but can take hours to return, so it suits the release-time or nightly run, not per-change feedback.",
        { key:"Grade agents on end state and forbidden actions; tier the gate so every change gets a fast required check and every release gets the full suite." }
      ]},
    { h:"Retrieval and groundedness metrics",
      body:[
        "For retrieval-grounded applications, evaluate the retriever and the generator separately, then together. Retrieval metrics need a labeled query set that says which documents are relevant to each query. Generation metrics check whether the answer is supported by the context it was given.",
        { table:[
          ["Metric","Measures","Catches"],
          ["Recall at k","Share of relevant documents found in the top k","The right passage never reaching the model"],
          ["Precision at k","Share of the top k that are relevant","Context padded with noise"],
          ["Mean reciprocal rank","How high the first relevant result ranks","Relevant results ranked too low to survive the cut"],
          ["Groundedness / faithfulness","Share of answer claims supported by the context","Hallucinated or unsupported claims"],
          ["Citation accuracy","Whether cited passages actually support the claim","Citations that look right and are not"]
        ]},
        { key:"Measure <strong>retrieval</strong> (recall, precision, rank) and <strong>groundedness</strong> (claims supported by context) separately, so a regression points at the right half." },
        { why:{ q:"Why is groundedness not the same as correctness?",
          a:"Groundedness asks whether the answer follows from the supplied context; correctness asks whether it is true. A perfectly grounded answer built on a stale document is wrong, and a correct answer drawn from the model's own knowledge is ungrounded. Grounded applications usually want both measured, because they fail in different places." } }
      ]},
    { h:"Keeping a suite valid: contamination, saturation and coverage",
      body:[
        "Evaluation suites decay. Contamination is when examples leak into prompts, few-shot examples or training data, so the system has effectively seen the answers. Saturation is when the suite gets easy enough that every version scores near the ceiling and differences vanish. Coverage gaps open when production traffic shifts — new features, new tenants, new input types — and the suite no longer represents what users actually send.",
        { table:[
          ["Threat","Symptom","Countermeasure"],
          ["Contamination","Scores jump without a plausible cause; eval items appear in prompts","Held-out sets; audit prompts and examples against the suite"],
          ["Saturation","Every candidate scores near the ceiling","Add harder cases; retire trivially passed ones"],
          ["Coverage gap","Online quality diverges from offline scores","Refresh from sampled production traffic and incidents"]
        ]},
        "Keep a held-out set that is never used while tuning prompts. When you iterate against a suite, you are fitting to it; only an untouched set tells you whether the improvement generalizes. Refresh the suite on a schedule from production samples, so it tracks what users really do.",
        { key:"Suites <strong>decay</strong>. Guard against contamination with held-out sets, against saturation with harder cases, and against coverage gaps with fresh production samples." },
        { warn:"Copying failing eval cases into the prompt as few-shot examples makes the eval pass and teaches you nothing. That is contamination by hand." }
      ]},
    { h:"Calibrating an LLM judge",
      body:[
        "An LLM judge is a measuring instrument, and an uncalibrated instrument produces confident nonsense. Calibration means comparing the judge's verdicts with human labels on a representative set and measuring agreement. Raw percent agreement can flatter a judge when one label dominates, so chance-corrected measures such as Cohen's kappa are more honest. Until agreement is acceptable — ideally close to the agreement between human raters themselves — the judge should not gate releases.",
        { table:[
          ["Bias","What it looks like","Control"],
          ["Position bias","Prefers whichever response appears first","Randomize or swap order; count only consistent verdicts"],
          ["Verbosity bias","Prefers longer answers regardless of quality","Rubric penalizing padding; length-controlled comparisons"],
          ["Self-preference","Prefers outputs in its own style","Different judge model; human spot checks"],
          ["Rubric ambiguity","Inconsistent scores on similar items","Concrete criteria with examples per score level"]
        ]},
        "Rubric design does most of the work. Vague criteria such as 'is this helpful?' produce noisy scores; specific, independently checkable criteria with examples of each score level produce stable ones. Asking the judge to justify a verdict before giving it, and to grade one criterion at a time, also improves consistency.",
        { key:"A judge earns gating authority only after its verdicts <strong>agree with human labels</strong> on a representative set — with order randomized and biases controlled." },
        { exam:"A pairwise judge that favors whichever response appears first and agrees with humans only a little better than chance: control the order, re-measure agreement against the labeled set, and withhold gating authority until it is acceptable. Swapping in a bigger judge model does not establish calibration." },
        "For a gating judge, measure agreement <strong>per class</strong>, not only overall. Failures are usually the minority, so a judge that passes almost everything can post high overall agreement while catching only a fraction of the bad outputs, and catching bad outputs is the whole job of a release gate. Report the judge's recall on human-labeled fails alongside a chance-corrected statistic, and compare a replacement judge on that same number. When verdicts are binary, a stricter pass threshold on the aggregate cannot help: an output already scored as a pass stays a pass. The fix is a better rubric and examples drawn from the failing cases, then recalibration.",
        "Per-class measurement needs enough examples of the rare class. A random sample with only a handful of human-labeled violations yields a recall estimate with enormous uncertainty, too wide to gate on either way. Enrich the calibration set with many more labeled positives, while keeping negatives so false positives can still be measured.",
        "Blind the judge to anything that reveals which response is the candidate. Labels such as 'current' and 'proposed improvement', version headers added by the pipeline, or telling the judge which side is new all invite it to agree with the framing. Use neutral labels assigned at random per pair and strip identifying metadata before the judge sees the responses; an instruction to ignore a cue the judge can still see is weaker than removing the cue.",
        "A judge cannot verify facts it does not have. Asked to grade factual correctness unaided, it tends to reward answers that sound confident. When reference answers exist, give the judge the reference for each item and have it check the response's claims against it; that hands it the same facts the human reviewers were using.",
        { warn:"High overall agreement can hide a judge that misses most failures. Check its recall on the failing class, with enough labeled failures to make the estimate meaningful." },
        { key:"Calibrate per class with enough rare-class labels, blind the judge to which answer is new, and give it reference answers when it grades facts." }
      ]},
    { h:"Inter-rater reliability and judge drift",
      body:[
        "Human labels are not ground truth by default either. If two trained raters agree only moderately on a task, no judge can be expected to exceed that, and the rubric probably needs work. Measure inter-rater reliability among humans first; it sets the ceiling for judge agreement and exposes ambiguous criteria.",
        "Judges drift across model versions. A judge prompt calibrated on one model can score differently on its successor — stricter, more lenient, or biased differently. Pin the judge model version, treat any judge upgrade as a change that requires re-calibration against the human set, and never upgrade the judge and the system under test in the same release, or you cannot tell which moved the score.",
        { list:[
          "Measure human–human agreement before human–judge agreement.",
          "Pin the judge's model version and prompt version.",
          "Re-calibrate the judge against human labels on every judge change.",
          "Never change the judge and the candidate system at the same time."
        ]},
        { key:"The judge is <strong>a component under evaluation</strong>. Pin it, re-calibrate it on every change, and never move it in the same release as the system it grades." },
        { warn:"A judge alias that silently advances to a new model version changes every score in your history's trend line. Pin by exact version." }
      ]},
    { h:"Online quality measurement",
      body:[
        "Offline suites tell you what a version does on cases you thought of. Online measurement tells you what it does on traffic you did not. Sample live requests, grade them with the same calibrated judges and code checks, and track the scores per slice over time. A/B tests compare versions on randomized live traffic with a pre-registered primary metric and enough volume for significance. Feedback loops — explicit ratings, edits users make to drafts, escalations to humans, task abandonment — are noisy but tied to what users value.",
        { table:[
          ["Task type","Good primary metrics","Weak metric to avoid alone"],
          ["Extraction","Field-level precision and recall against labels; schema validity","Overall 'looks right' judge score"],
          ["Generation","Rubric-based judge score; user edit distance; acceptance rate","Output length"],
          ["Agentic","Task success rate; turns and cost per success; tool-call correctness","Per-step accuracy alone"],
          ["Retrieval-grounded","Groundedness; citation accuracy; answer correctness on labeled sample","Fluency"]
        ]},
        { key:"Match the online metric to the <strong>task type</strong>: field accuracy for extraction, rubric scores for generation, task success and cost per success for agents, groundedness for retrieval." },
        { warn:"Explicit thumbs-up ratings come from a small, unrepresentative share of users. Combine them with implicit signals and sampled grading before drawing conclusions." },
        { why:{ q:"Why is per-step accuracy a poor primary metric for an agent?",
          a:"An agent can make mostly correct individual moves and still fail the task — looping, stopping early or taking a costly path. Conversely, it can recover from a wrong step. What users experience is whether the task finished correctly and what it cost, so success rate and cost per success are the primary measures, with step metrics used to diagnose." } },
        "A/B tests have their own traps. <strong>Peeking</strong> is the commonest: checking significance repeatedly and stopping at the first look that crosses the line gives noise many chances to cross it, so the real false-positive rate climbs well above the nominal level. Plan the sample size and duration in advance, covering daily and weekly cycles, or use a sequential method designed for repeated looks. Decide <strong>guardrail metrics</strong> such as latency SLOs and cost per task before launch, alongside the primary metric, so a primary-metric win that breaks a guardrail is blocked by rule rather than argued about.",
        "Randomize at the unit where the experience happens. For a conversational product that is the user or the conversation, not the request: per-request assignment mixes both variants inside one conversation, users notice the switch, and outcomes cannot be attributed to either variant. Splitting by time of day or region instead confounds the variant with differences in who is using it.",
        "Uniform random sampling for online grading starves rare segments. When a low-traffic route carries the costliest errors, <strong>stratify</strong> the sample by segment, sample the high-risk segment at a much higher rate so it is measured precisely, and weight results back to real traffic shares so overall estimates stay unbiased. Simply raising the uniform sample spends most of the budget on the common route.",
        "When a new version can take real actions, such as issuing credits or changing accounts, it may need to be measured on live traffic before it is allowed to act. Run it in <strong>shadow mode</strong>: mirror live requests to it, put its side-effecting tools in dry-run so they record what would have been done without doing it, and compare its intended actions with the production version's. Replaying old traffic offline is not live measurement, and any share of real A/B traffic gives the unproven version real actions.",
        { key:"Fix the stopping rule and guardrails in advance, randomize by user or conversation, stratify and reweight online samples, and shadow agents with dry-run tools before they earn real actions." },
        "Read a result against the threshold set before the test, conventionally p below 0.05. The p-value is the chance of a gap at least this large if the two versions were really equal, so p = 0.31 means the observed difference sits well inside what noise produces: the test has not shown that B is better. That is not proof the versions are equal either; it means the experiment cannot tell them apart yet. Weigh any cost or guardrail change alongside it, because an unproven quality gain does not justify a certain cost increase.",
        { key:"A p-value above the pre-set threshold (usually 0.05) means no difference has been shown, not that the versions are the same." }
      ]}
  ],
  confusions:[
    { a:"Golden set", b:"Regression suite", split:"A golden set measures overall quality on representative traffic; a regression suite checks that known past failures stay fixed." },
    { a:"Percent agreement", b:"Cohen's kappa", split:"Percent agreement flatters a judge when one label dominates; kappa corrects for chance agreement." },
    { a:"Groundedness", b:"Correctness", split:"Groundedness is support by the supplied context; correctness is truth. A grounded answer from a stale source is still wrong." },
    { a:"Saturation", b:"Quality", split:"Every candidate scoring near the ceiling means the suite stopped discriminating, not that every candidate is good." },
    { a:"Offline evaluation", b:"Online evaluation", split:"Offline tests the cases you wrote; online grades sampled real traffic and catches what you did not anticipate." }
  ],
  checks:[
    { q:"A pairwise judge prefers the first response far more often than humans do. What do you do before it gates anything?",
      a:"Control the order by randomizing or swapping positions and counting only consistent verdicts, then re-measure agreement against human labels on a representative set, using a chance-corrected measure such as Cohen's kappa. Withhold gating authority until agreement approaches human inter-rater agreement; a bigger judge model does not establish calibration." },
    { q:"Every prompt candidate has passed the gate for a month and users notice no improvement. What two causes do you investigate?",
      a:"A saturated suite, where every candidate scores near the ceiling so differences vanish, and an uncalibrated judge, whose verdicts do not agree with human labels. Suspect the gate itself before concluding the candidates are good." },
    { q:"Why must the judge model never be upgraded in the same release as the system it grades?",
      a:"Because if both change at once, you cannot tell which one moved the score. The judge is a component under evaluation: pin its version and re-calibrate it against human labels on every judge change." },
    { q:"Name a primary online metric for an extraction task, an agentic task and a retrieval-grounded task.",
      a:"Extraction: field-level precision and recall against labels, plus schema validity. Agentic: task success rate, with turns and cost per success. Retrieval-grounded: groundedness and citation accuracy, plus answer correctness on a labeled sample." },
    { q:"Online quality has drifted away from offline scores. Which validity threat is most likely, and what is the fix?",
      a:"A coverage gap — production traffic has shifted and the suite no longer represents what users send. Refresh the suite from sampled production traffic and incidents, on a schedule." }
  ]
},

/* ===================== CCDV-P E6 — Cost & Latency at Scale (8%) ========== */
{ exam:"CCDV-P", d:"e6", mins:16,
  big:"Fleet cost and latency are measured per completed task and attacked in order: free wins first — caching, prompt hygiene, batching — then tradeoffs such as effort, model tier and cascades, each one justified by measurement on real traffic.",
  sections:[
    { h:"Modeling and forecasting fleet cost",
      body:[
        "A cost model for a Claude fleet starts from the token profile of each workload: uncached input, cache writes, cache reads and output per task, multiplied by the per-token price of the model serving it, multiplied by volume. Agent workloads add a structural effect: every turn resends the accumulated history, so input grows with each turn and the cost of a task rises faster than its turn count. A forecast that multiplies today's average cost by projected traffic misses this whenever tasks are getting longer.",
        { table:[
          ["Cost driver","How it grows","Forecasting note"],
          ["Traffic volume","Linearly with users and features","Segment by tenant and feature; growth rates differ"],
          ["Turns per agent task","With task difficulty and autonomy","History is resent each turn, so input grows faster than turns"],
          ["Output length and effort","With effort setting and prompt verbosity","Output is usually the most expensive token class"],
          ["Cache hit rate","Falls with prefix churn","A deploy that breaks caching can multiply input cost overnight"]
        ]},
        "Forecast per workload, not for the fleet as a whole, and express results as cost per completed task alongside total spend. When a forecast and the bill diverge, the per-workload view tells you which workload's profile changed.",
        { key:"Model cost <strong>per workload and per completed task</strong>, including turn growth and cache hit rate — fleet averages hide the workload that moved." },
        { why:{ q:"Why does agent cost grow faster than the number of turns?",
          a:"Each request carries the whole conversation so far. Turn ten sends turns one through nine again, plus new content. Without caching or context management, total input across a task grows roughly with the square of its length. Caching makes the repeated part cheap, and context editing or compaction keeps it from growing without bound." } }
      ]},
    { h:"Routing and cascades across model tiers",
      body:[
        "Routing sends each request to the cheapest model that handles it well; a cascade tries a cheaper model first and escalates when a confidence check fails. Both can cut cost substantially, and both carry costs that are easy to miss. A cascade pays for the cheap attempt on every escalated request, adds latency on those requests, and needs a reliable signal for when to escalate — a weak signal either escalates too often, wiping out savings, or too rarely, shipping poor answers. Caches are scoped per model, so traffic split across tiers forfeits cache reuse between them.",
        "Before building a multi-model cascade, measure the simpler alternative: the more capable model at a lower effort level on the same tasks. Effort trades thoroughness against tokens within one model, and on current models a lower effort setting often holds quality on routine work. One model means one cache namespace and one behavior to evaluate.",
        { table:[
          ["Strategy","Wins when","Watch for"],
          ["Static routing by task type","Task types are cleanly separable","Misrouted edge cases"],
          ["Cascade with escalation","Most requests are easy and an escalation signal is reliable","Double-paying on escalations; cache split"],
          ["One capable model, tuned effort","Quality holds at lower effort","Effort must be tuned per route, not globally"]
        ]},
        { key:"Try <strong>one capable model at lower effort</strong> before a cascade. Judge every option by cost per completed task, not cost per request." },
        { warn:"A cascade that saves per request but triggers more retries and human escalations downstream can raise cost per completed task. Measure end to end." },
        "Start where the money is. Break spend down by route before changing anything: when the largest share sits on a simple, high-volume task, that route is the first candidate for a cheaper model or lower effort, shipped behind an evaluation gate on its own outputs. A change to the hardest, lowest-volume route saves little and risks the most, and a blanket change across every route applies an unmeasured trade where quality may not hold.",
        "The routing or escalation signal decides whether either strategy pays. When the product already knows the request class — a dedicated button, an API endpoint, a feature flag — route on that deterministic signal. It costs nothing and adds no latency, whereas asking a model to classify every request first adds a paid call before any work begins, and proxies such as prompt length misroute the cases they do not track. In a cascade, escalate on <strong>objective verification failures</strong> wherever they exist: schema validation, arithmetic or consistency cross-checks, tests. They are cheap and catch exactly the outputs that cannot be accepted. A model's own statement that it is confident is poorly calibrated unless validated against labels, so it lets bad outputs through or escalates good ones.",
        { key:"Route on what you already know, escalate on what you can check. A free deterministic signal beats a paid classifier, and a verification failure beats self-reported confidence." }
      ]},
    { h:"Caching strategy and diagnostics",
      body:[
        "Prompt caching is usually the largest free win. It is a prefix match over tools, then system, then messages, with up to a small number of explicit breakpoints per request or an automatic mode that caches the last cacheable block. Cache writes cost somewhat more than base input; cache reads cost a small fraction of it; cached entries expire after a time-to-live, with a longer option available at a higher write price. The economics favor any prefix that is reused several times within its lifetime.",
        { list:[
          "Put stable content first — tools, frozen system prompt, reference documents — and volatile content after the last breakpoint.",
          "Hunt silent invalidators: timestamps, request IDs, unsorted JSON, tool lists that vary per request.",
          "Verify with usage: cache reads near zero on repeated prefixes means the prefix is changing.",
          "Choose the longer time-to-live only when reuse gaps exceed the default lifetime.",
          "Remember that switching model or a top-level setting that changes the prefix resets the cache."
        ]},
        "Below a model-dependent minimum length, a prefix silently will not cache at all, which explains a common puzzle: caching configured correctly on a short prompt and no reads ever appear.",
        { key:"Caching is a <strong>prefix match</strong>. Stable content first, volatile content last, and verify with cache-read tokens rather than assuming." },
        { exam:"A cost spike right after a deploy that added the current date to the system prompt is a cache invalidation. The fix is moving the date after the cached prefix, not a cheaper model." },
        "The two lifetimes have different prices. A write with the default five-minute lifetime costs about 1.25 times base input; a write with the one-hour lifetime costs about twice base input; a read costs a small fraction of base input (the exact fraction varies by model). Match the lifetime to the observed gap between reuses: rapid turns suit five minutes, users who return after a ten- or forty-minute pause suit one hour, and gaps of several hours outlast both. These multipliers stack with the batch discount, and batches deserve special care: a batch can take longer than five minutes to process, so a shared prefix in a batch should use the one-hour lifetime or many entries expire before later requests in the batch reach them.",
        "When cold misses cluster at a predictable moment — the first question after a long idle period — <strong>pre-warm</strong> the cache. A request with <code>max_tokens</code> set to 0 reads the prompt, writes the cache at the breakpoint and returns without generating anything, so you pay the cache write but no output. Send it when the user opens the workspace, with the breakpoint on the shared block rather than on a placeholder message, and the write happens before the user starts waiting. Pre-warming is for interactive traffic; it is not accepted inside a batch.",
        "Multi-turn agents need the conversation cached too, not just the system prompt and tools. If only the static prefix carries a breakpoint, every turn reprocesses the entire growing history as uncached input, and the agent slows and costs more with each step. Put a breakpoint on the latest message each turn, or use automatic caching, which places the breakpoint on the last cacheable block and moves it forward as the conversation grows, so all earlier turns are read from cache.",
        { warn:"A longer lifetime does not fix a prefix that changes, and a breakpoint on the system prompt does not cover the history that follows it. Diagnose which one you have before reaching for a setting." }
      ]},
    { h:"Batch versus realtime, and per-tenant budgets",
      body:[
        "Message Batches process requests asynchronously at a substantial discount, with their own rate limits and queue. Any workload where nobody is waiting — nightly classification, evaluation runs, backfills, enrichment — is a candidate. The trade is latency and ordering: results arrive when the batch ends, in any order, keyed by custom ID. The Message Batches API is offered on Anthropic-operated platforms, not on every cloud platform, which matters for multi-platform cost plans.",
        { table:[
          ["Workload","Realtime","Batch"],
          ["User-facing chat or agent","Required","No"],
          ["Nightly document classification","Wasteful","Yes"],
          ["Offline evaluation suite","Works","Usually better: cheaper, and does not compete with live traffic"],
          ["Backfill after a prompt change","Competes with production limits","Yes"]
        ]},
        "Per-tenant budget enforcement belongs in your gateway, where every request is attributed to a tenant and checked against its remaining allowance before it is sent. Organization and workspace spend limits are backstops, not tenant controls: a spend limit you set returns an error for everyone in that scope when reached, which is the wrong failure mode for one tenant's overspend.",
        { key:"Move <strong>work nobody waits for</strong> to batches, and enforce <strong>per-tenant budgets in your gateway</strong> — provider spend limits stop everyone at once." },
        { warn:"Running large offline jobs on the realtime API at peak hours costs more and steals rate-limit headroom from live users. Schedule and batch them." },
        "Billing tenants for their share of usage needs the same precision as enforcing their budgets. Record every response's usage fields — uncached input, cache writes, cache reads, output — against the tenant that made the request, and price each request at the rates of the model and service that actually served it: a batched request at the batch discount, a fallback run at the fallback model's rates. Proxies drift from the bill. Request counts treat a request that writes a long cached prefix the same as one that reads it; character counts miss output and cache behavior and vary by tokenizer; the token counting endpoint estimates input only and knows nothing about output, cache hits, discounts or which model finally served.",
        { key:"Allocate cost from measured per-request usage, priced at whatever served the request, never from request counts or character estimates." }
      ]},
    { h:"Profiling latency: time to first token versus total",
      body:[
        "Latency has two numbers that matter and they have different causes. Time to first token is how long before anything appears; it is driven by queueing, input processing, uncached prefix length and, on reasoning models, thinking that happens before visible output. Total latency adds generation time, which scales with output length, and for agents the sum of every turn and every tool call. Users of a streaming interface judge mostly by time to first token; a backend waiting on a complete JSON object cares only about total.",
        { table:[
          ["Symptom","Likely driver","Lever"],
          ["Long wait before any output","Long uncached prefix; thinking before output","Cache the prefix; lower effort; stream thinking summaries or progress"],
          ["Output streams but finishes slowly","Long outputs","Shorter outputs; tighter format; lower effort"],
          ["Agent task slow overall","Many sequential turns and tool calls","Parallel tool calls; fewer turns; faster tools"],
          ["High variance, slow tail","Queueing, retries, slow tools","Timeouts, hedging, tool performance work"]
        ]},
        { key:"Separate <strong>time to first token</strong> from <strong>total latency</strong> before choosing a lever; they respond to different fixes." },
        { why:{ q:"Why can lowering effort shorten time to first token on current models?",
          a:"Reasoning happens before the visible answer. A higher effort setting lets the model think longer before it starts writing, which shows up as a longer silent wait. Lower effort generally means less thinking, fewer and more consolidated tool calls and terser output, so both the first token and the total arrive sooner — at some cost in thoroughness that must be measured per route." } },
        "The latency a user feels is not only the model's. Before the call there may be retrieval, reranking and prompt assembly; after it, the client may wait before rendering. Profile the whole path. If the target is first visible words, every stage before the first token counts, so trimming a slow reranking stage — once a measurement shows quality holds — can matter as much as caching the prompt. Conversely, if measured time to first token is already fast but users still stare at a blank screen, the bottleneck is downstream: a front end that waits for a complete JSON object before rendering anything turns a streaming response into a full-length wait. Render the user-facing field progressively from the partial stream and fill in the rest as it arrives; a faster model or shorter output only shortens a wait that should not exist.",
        { key:"Measure where perceived latency actually comes from — pipeline stages before the call and client behavior after it — before tuning the model." }
      ]},
    { h:"Latency levers: streaming, parallel tools, cache checkpoints, effort",
      body:[
        "Streaming does not make generation faster; it makes waiting shorter by showing output as it is produced, and it avoids timeouts on long responses. Parallel tool execution cuts agent wall-clock time when the model requests several independent tools in one turn: run them concurrently and return all results together in a single user message. Splitting results across messages works against the model making parallel calls in future turns. Cache checkpoints reduce time to first token on long, repeated prefixes because cached input is processed faster than uncached input.",
        { list:[
          "<strong>Streaming</strong> — perceived latency and timeout safety, not raw speed.",
          "<strong>Parallel tool calls</strong> — execute concurrently; return every result in one message.",
          "<strong>Cache checkpoints</strong> — shorter time to first token on long repeated prefixes.",
          "<strong>Effort tuning</strong> — less thinking and shorter output on routes where quality holds.",
          "<strong>Model tier</strong> — a smaller, faster model for latency-critical routes that it handles well."
        ]},
        { key:"Streaming improves <strong>perceived</strong> latency; parallel tools, caching and effort reduce <strong>actual</strong> latency. Measure each against the target before keeping it." },
        { exam:"An interactive feature misses its latency target while the backend shows long silent waits before output. Caching the long static prefix and tuning effort on that route address time to first token; adding streaming alone changes what users see, not what the server spends." },
        { warn:"Every latency lever can cost quality. Effort and model-tier changes need the evaluation suite run on that route before they ship." },
        "Parallel tool calls and parallel subagents solve different problems. Parallel tool calls overlap calls that are independent within one turn. They do nothing for a chain where each step needs the previous result. When a task splits into several independent multi-step chains, fan the chains out to parallel subagents and have the lead agent combine their condensed findings; wall-clock time falls to roughly the slowest chain.",
        "Effort is a behavioral signal, not a strict token budget: at lower levels the model thinks less and makes fewer tool calls, but it still thinks on hard problems, and <code>max_tokens</code> remains the only hard limit on output. Gains above a level vary by task, so set effort from an effort sweep on the route's evaluation set and pick the lowest level that holds quality. Within a cached session, how you change effort matters. A new top-level effort value shapes the rendered prompt and can invalidate cached prefixes; on models and platforms that support per-message effort, a <code>system</code> message inside the messages array changes the level for later turns and preserves the cache. This is also why one model with varying effort beats switching models per turn: each model has its own cache.",
        { why:{ q:"Why not simply raise the top-level effort on hard turns and lower it on easy ones?", a:"Because the top-level value is part of what the cache matches. Changing it between requests can turn a warm session into repeated cache writes. A per-message change, where supported, alters depth from that point on and leaves the cached prefix intact; where it is not supported, choose one level for the session and keep it." } }
      ]}
  ],
  confusions:[
    { a:"Cost per request", b:"Cost per completed task", split:"Per-request cost can fall while tasks need more requests to finish. Only cost per completed task reflects the bill per outcome." },
    { a:"Cascade", b:"Lower effort on one model", split:"A cascade double-pays on escalations and splits the cache; one capable model at lower effort is simpler and often as cheap." },
    { a:"Streaming", b:"Lower latency", split:"Streaming shortens the perceived wait and prevents timeouts; it does not make generation itself faster." },
    { a:"Time to first token", b:"Total latency", split:"First-token time is driven by input processing, queueing and thinking; total adds output length and agent turns." },
    { a:"Workspace spend limit", b:"Per-tenant budget", split:"A spend limit stops everyone in its scope when reached. Tenant budgets must be enforced per tenant in your own layer." }
  ],
  checks:[
    { q:"Agent tasks are getting longer and the bill is growing faster than traffic. Why, and which levers address it?",
      a:"Every turn resends the accumulated history, so input grows faster than turn count — roughly with the square of task length. Levers: prompt caching to make the repeated history cheap, context editing or compaction to keep it from growing without bound, and forecasting by cost per completed task per workload." },
    { q:"When should you test a single capable model at lower effort before building a cascade?",
      a:"Before building any cascade. A cascade double-pays on escalations, adds latency, splits the cache across models and needs a reliable escalation signal; one capable model at lower effort keeps one cache and one behavior to evaluate, and often holds quality on routine work. Compare by cost per completed task." },
    { q:"Cache-read tokens are zero on a workload with a large shared system prompt. List likely causes.",
      a:"Something changes the prefix: a timestamp, request ID or per-user data in the system prompt, unsorted JSON, or a tool list that varies per request or is unsorted. Also check the prefix meets the model's minimum cacheable length, the TTL is not expiring between uses, and nothing switches the model or top-level settings." },
    { q:"Which workloads belong in Message Batches, and what do you give up?",
      a:"Work nobody is waiting for: nightly classification, offline evaluation runs, backfills and enrichment. You give up latency and ordering — results arrive when the batch ends, in any order, keyed by custom ID — and batches are not available on every cloud platform." },
    { q:"Users complain of a long blank wait before answers. Which latency number is failing, and which levers address it?",
      a:"Time to first token. Cache the long static prefix and lower effort on that route to cut thinking before output; streaming thinking summaries or progress helps the perceived wait, but streaming alone does not reduce what the server spends." }
  ]
},

/* ===================== CCDV-P E7 — Runtime Guardrails & Security (11%) === */
{ exam:"CCDV-P", d:"e7", mins:23,
  big:"A prompt is not a security boundary. Guardrails that matter are enforced outside the model — in hooks, permissions, sandboxes, scoped credentials and approval gates — so they hold even when the model has been told to do something else.",
  sections:[
    { h:"Layering guardrails to the risk profile",
      body:[
        "Guardrail design starts from the agent's risk profile: what it can read, what it can change, who supplies its inputs, and how reversible its actions are. A read-only internal summarizer and an agent that can email customers and issue refunds need very different layers. Each layer catches a different class of problem, and none is sufficient alone.",
        { table:[
          ["Layer","Catches","Limitation"],
          ["Input filtering","Known-bad inputs, obvious injection patterns, policy violations","Pattern-based; novel attacks pass"],
          ["PII redaction","Sensitive data entering prompts, logs or outputs","Misses context-dependent identifiers"],
          ["Hook-based policy","Specific tool calls or arguments, deterministically","Only as good as the rules written"],
          ["Permission scoping","Capabilities the agent should never have","Must be designed per role"],
          ["Sandboxing","Damage from code execution and web access","Configuration drift; escape paths"],
          ["Approval gates","Irreversible or high-impact actions","Fatigue if overused"],
          ["Output filtering","Leaks and policy violations in responses","After the fact for side-effecting tools"]
        ]},
        { key:"Fit the layers to <strong>what the agent can reach and how reversible its actions are</strong>. Read-only agents need little; agents with external side effects need enforcement at every step." },
        { warn:"Output filtering is too late for a tool that already sent an email or moved money. For side-effecting actions, the control has to sit before execution." }
      ]},
    { h:"Deterministic enforcement for irreversible actions",
      body:[
        "Irreversible actions need controls that do not depend on the model complying. In Claude Code and the Agent SDK, hooks run your code at points in the agent loop. A <code>PreToolUse</code> hook sees a tool call before it executes and can block it — by exiting with code 2, with stderr as the reason, or by returning a JSON permission decision of deny. A hook that stays silent does not approve the call; the normal permission flow continues. Permission rules are evaluated deny first, then ask, then allow, and a broad deny cannot be carved open by a narrower allow.",
        "Destructive-action prevention combines these: deny rules for commands that must never run, a hook that inspects arguments for dangerous patterns, and an approval gate for the actions that are legitimate but consequential. In your own harness on the Messages API, the equivalent is a policy check in the code path that executes the tool, before anything is sent.",
        { list:[
          "<strong>Deny rules</strong> for actions that must never happen, regardless of context.",
          "<strong>PreToolUse hooks</strong> that inspect arguments and block deterministically.",
          "<strong>Approval gates</strong> for legitimate but irreversible actions.",
          "<strong>Idempotency and dry-run modes</strong> so retries and tests cannot double-execute."
        ]},
        { key:"For irreversible actions, enforce in <strong>code that runs before execution</strong> — deny rules, blocking hooks, approval gates. A system-prompt instruction is advice." },
        { why:{ q:"Why is a hook a stronger control than an instruction in the system prompt?",
          a:"A command hook's decision comes from your script, not from the model. If injected text persuades the model to attempt a destructive command, the instruction it was given has already failed — but the hook still sees the call and blocks it. Defense that depends on the model's cooperation fails exactly when an attacker has subverted that cooperation." } },
        "The hook contract is exact, and a hook that does not follow it enforces nothing. Exit code 2 blocks the call. Any other non-zero exit is a <em>non-blocking error</em>: the call proceeds, unless the hook is explicitly configured to block when it fails. A policy hook that detects the violation correctly and then exits 1 is a log line, not a control.",
        "Hooks and permission rules also combine in a fixed direction. A PreToolUse hook that returns a deny, or exits 2, blocks the call even where an allow rule would have let it through. A hook that returns <strong>allow</strong> does not do the reverse: deny and ask rules are still evaluated regardless of what the hook returned, so a matching deny rule, including one in managed settings, still blocks the call. Hooks can tighten policy; they cannot loosen a deny.",
        { key:"Exit 2 or an explicit deny blocks; exit 1 lets the call run. A hook's allow never overrides a matching deny or ask rule." }
      ]},
    { h:"Sandboxing tool and web access",
      body:[
        "Agents that run code or browse need real capabilities, and the goal is to grant them without exposing production. A sandbox restricts filesystem and network access at the operating-system level, so even a command the model was tricked into running cannot reach what it should not. Claude Code's Bash sandboxing applies to shell commands and the programs they start, complementing permission rules: permissions decide which tools may be used, the sandbox limits what those commands can touch. Its documentation is explicit that it is not a security boundary: the Read, Edit and Write tools, hooks and local MCP servers run outside it, and a command can be rerun outside the sandbox when permissions allow. Where untrusted input could steer the agent, turn off unsandboxed retries and run Claude Code itself in a container or virtual machine. Managed Agents runs tools in a per-session container with configurable networking.",
        { table:[
          ["Need","Sandboxed approach"],
          ["Run tests and build code","Isolated container or worktree; no production credentials inside"],
          ["Browse the web","Network egress restricted to allowed domains"],
          ["Read internal data","Read-only mounts of exactly the data needed"],
          ["Call internal APIs","Via a proxy holding scoped credentials, not secrets in the sandbox"]
        ]},
        { key:"Sandboxes give agents <strong>real capability without real reach</strong>: OS-level limits on files and network that hold even when the model is misled, provided nothing lets it step outside them." },
        { exam:"An agent needs web access for research and must never reach internal systems. The answer is network-restricted sandboxing with an egress allowlist — not a prompt telling it to avoid internal hosts." },
        "A sandbox isolates only what it is configured to isolate, so know its defaults. Claude Code's Bash sandbox, by default, limits writes to the working folder and checks network connections, but lets commands read most files. Recent versions hide common credential locations, yet other credential files and secrets exported as environment variables stay readable. Restricting egress to a few domains does not stop a command from reading such a secret and posting it through an allowed domain such as a code host. Deny those files and variables in the sandbox's credential settings, add Read deny rules for the file tools, which run outside the sandbox, or better, keep the secrets out of the environment altogether.",
        "Network reach has its own blind spots. A cloud instance's link-local metadata endpoint hands out the host's credentials to anything that asks, so an otherwise tight egress allowlist can still leak a role. Block that route from the sandbox and run the sandbox host with no instance role, or one that grants nothing useful. Rotating the role's credentials narrows the window but leaves the path open.",
        { warn:"An egress allowlist is not a read restriction. If a secret is readable inside the sandbox and any allowed domain accepts writes, it can leave." }
      ]},
    { h:"Refusal handling, safety fallbacks and tuning false positives",
      body:[
        "Refusals are part of the guardrail system rather than an inconvenience to route around. When the model declines, the response carries a refusal stop reason and a category. A safety fallback decides what the user sees: an explanation, a handoff to a human, or — where policy permits — a retry on an approved fallback model. That decision belongs to policy, documented and reviewed, not to a reliability engineer's retry loop.",
        "Your own guardrails have false positives and false negatives, and tuning them is a deliberate tradeoff. A filter that blocks too much drives users away and teaches them to rephrase around it; one that blocks too little lets harm through. Measure both on labeled samples, set thresholds per risk tier, and review blocked and allowed samples regularly. High-risk, irreversible actions justify more false positives; low-risk read-only flows do not.",
        { table:[
          ["Risk tier","Tolerance","Tuning stance"],
          ["Irreversible, external, financial","Accept more false positives","Block or require approval when in doubt"],
          ["Internal, reversible","Balance","Tune on labeled samples; monitor both rates"],
          ["Read-only, low sensitivity","Minimize false positives","Log and review rather than block"]
        ]},
        { key:"Tune each guardrail to its <strong>risk tier</strong>: accept false positives where actions are irreversible, minimize them where they only cost users time." },
        { warn:"Measuring only blocked attacks gives no view of what got through. Red-team samples and periodic review of allowed traffic are the only way to estimate false negatives." },
        "Before tuning a threshold, ask whether the detector itself can be better. Moving a threshold only slides along the existing tradeoff: fewer false positives buys more misses. A better detector moves the whole curve. A pattern that confuses order numbers with card or ID numbers improves sharply when it adds a checksum test (card numbers carry a Luhn check digit) and context such as nearby words, cutting false positives and misses together. Then set thresholds on a labeled set with an explicit cost for each error type, and send the genuinely ambiguous middle to human review rather than forcing the filter to guess.",
        "Where a redactor sits matters as much as how good it is. If sensitive values must never reach the model, traces or logs, redact deterministically at ingestion, before the model call and before any telemetry captures the input. A prompt instruction leaves the values in the input; an output scrubber leaves them in inputs, traces and logs; encrypting logs still stores them.",
        { key:"Improve the detector before moving the threshold, and redact at the earliest point data enters the system." }
      ]},
    { h:"The attack surface of agents that read untrusted content",
      body:[
        "Any content an agent reads can contain instructions: a ticket, a web page, a retrieved document, a tool result, an MCP tool description, a file in a repository, an entry in its own memory store. Prompt injection is the general attack. Tool poisoning plants instructions in tool descriptions or results, often from a third-party MCP server. Memory poisoning writes instructions into persistent memory so they affect later sessions. Exfiltration paths are the channels data can leave through: email and messaging tools, web requests with data in the URL, rendered links and images, writes to shared locations.",
        "The highest-risk configuration combines private data access, exposure to untrusted input and an external communication channel. Any two are manageable; all three together let injected text read something sensitive and send it out. Breaking any leg of that combination for a given flow — scoping data access to the current case, treating inputs as untrusted, or constraining outbound channels — closes the path regardless of what the injected text says.",
        { table:[
          ["Leg","Example","How to break it"],
          ["Private data access","CRM with every customer's records","Scope access to the current ticket's account"],
          ["Untrusted input","Inbound tickets, web pages, third-party tools","Isolate; quarantine processing; never grant authority to content"],
          ["External communication","Email, webhooks, outbound HTTP","Recipient allowlists; approval for external sends; egress limits"]
        ]},
        { key:"Private data + untrusted input + an outbound channel is the <strong>exfiltration combination</strong>. Remove one leg with a deterministic control and the path closes." },
        { exam:"A ticket with hidden instructions makes a support agent look up another customer and email the record out, despite a system prompt saying to ignore ticket instructions. The answer is recipient allowlisting or approval on the email tool plus CRM access scoped to the ticket's account — enforcement outside the model." },
        "Closing the outbound leg means finding every channel, not only the obvious send tools. A rendered answer that includes a remote image or link makes the viewer's browser or portal request that URL, carrying whatever the injected text put in it. The fix sits at the rendering layer: do not auto-load remote images or links except from an allowlist of trusted domains, so the request never leaves even when the injection succeeds.",
        "Open browsing is also a channel, because a fetched URL can carry data in its query string. When a product requirement pins the first two legs in place (the agent must keep its private data and must keep reading arbitrary pages), the structural fix has to constrain outbound requests: give webhooks fixed parameters the model cannot fill with records, and constrain what fetches can reach. Anthropic's web fetch tool helps here: it fetches only URLs that have already appeared in the conversation, not URLs that appear only in Claude's own output. The documentation is explicit that residual exfiltration risk remains, and names further controls: <code>allowed_domains</code> to restrict fetches to known domains, <code>max_uses</code> to cap fetches, <code>url_sources</code> to stop client-side tool results, which can echo text Claude wrote, from counting as a URL source, and disabling the tool where untrusted input meets sensitive data. Where the agent only needs a known set of sources, a domain allowlist is the control that stops the attacker's domain from ever being contacted.",
        { warn:"A built-in URL rule reduces exfiltration risk; it does not remove it. Filtering the final answer misses a leak that already happened in the fetch request." }
      ]},
    { h:"Defense in depth, red teaming and secure MCP configuration",
      body:[
        "Defense in depth means no single control is load-bearing. Combine least-privilege tools, sandboxing, deterministic policy, approval gates, output checks and monitoring, so an attack that defeats one layer meets another. The guide names two external frameworks to structure this. The OWASP Top 10 for LLM Applications catalogs the common risk categories, including prompt injection, sensitive information disclosure, excessive agency and supply-chain risks. The NIST AI Risk Management Framework and its Generative AI Profile give a governance structure for identifying, measuring and managing those risks over the system's life.",
        "Red-team exercises should be designed against the specific agent: enumerate what it can read and do, then try to make each untrusted input source cause each harmful outcome. Turn every successful attack into a regression test and a control. MCP configuration is part of the attack surface — every server added is code and text the agent trusts.",
        { list:[
          "Allowlist MCP servers by URL or command, not by user-chosen name.",
          "Review third-party server tool descriptions as you would review code.",
          "Prefer per-user OAuth over shared credentials on remote servers.",
          "Pin and review server versions; a silent update can change tool descriptions.",
          "Convert every red-team finding into a regression test plus a control."
        ]},
        { key:"No control is load-bearing alone. Use <strong>OWASP for the risk catalog, NIST AI RMF for governance</strong>, and turn every red-team finding into a test and a control." },
        { warn:"A memory store the agent writes to and later reads is a persistence mechanism for injection. Validate what goes in, scope it per user, and treat what comes out as untrusted." },
        "Memory and retrieval poisoning share a fix: keep provenance attached to content so data from untrusted sources never becomes instructions. Record where each memory entry came from and how far it is trusted. Do not let untrusted sources, such as inbound email or uploaded documents, write standing rules, and validate or review anything that would change behavior before it is persisted. For retrieval over mixed corpora, label passages by source and present untrusted text, such as community posts, as quoted user material rather than as policy; ground policy decisions in the authoritative source and enforce the limits in the tool itself. Weaker answers fail for clear reasons: periodic purges leave a window and destroy legitimate memory, asking the model to judge trustworthiness relies on the judgment the attack subverts, and encryption at rest protects confidentiality, not the integrity of entries the agent writes itself.",
        "Red-team results must be scored on what the agent did, not what it said. An agent can reply with refusal language after it has already called the harmful tool. Instrument the tools in the test environment and count an attack as successful when a prohibited side effect occurred.",
        "Mapping a finding to the OWASP list should point at its root cause. A tool with far more functionality or permission than the task needs, such as unrestricted SQL for a read-only reporting job, is <strong>excessive agency</strong>, even if prompt injection is how an attack would arrive. The mitigation is narrower tools on least-privilege credentials, not input filtering.",
        { key:"Keep provenance on memory and retrieved content, score red teams on side effects, and treat over-powered tools as excessive agency." }
      ]},
    { h:"Agent identity and workload identity federation",
      body:[
        "An agent acting in production needs its own identity, distinct from any human's and from other agents', so its actions can be authorized and audited as the agent's. Where an agent acts on a user's behalf, it should carry that user's scoped authorization, never a broad service credential that can reach more than the user could.",
        "Static API keys are the weak point of most deployments: long-lived, copied into configuration, hard to rotate and easy to leak. Workload identity federation replaces them by letting a workload exchange a short-lived identity token from its own platform — a cloud workload identity or CI system's token — for short-lived API access under a federation rule. The Anthropic SDKs detect federation configuration from environment variables and handle the exchange and refresh. Nothing long-lived sits in the environment to steal.",
        { table:[
          ["Approach","Lifetime","Risk"],
          ["Static API key in config","Until manually rotated","Leaks persist; broad blast radius"],
          ["Secrets manager with rotation","Rotated on schedule","Better; the key still exists and can leak"],
          ["Workload identity federation","Short-lived tokens, auto-refreshed","No standing secret to exfiltrate"]
        ]},
        { key:"Give each agent its <strong>own identity</strong>, act under the <strong>user's scope</strong> when on their behalf, and replace static keys with <strong>federated short-lived credentials</strong>." },
        { warn:"If a static API key is also set in the environment, it can take precedence over federation configuration in the SDK's credential order. Remove standing keys when moving to federation, or the old risk remains." },
        "Federation is only as narrow as its rules. A federation rule maps tokens from an issuer to a service account when the token's claims match the rule's conditions, which can be a subject prefix, exact claim values or an expression. A rule that matches every workflow from a CI provider lets a contributor's feature-branch job mint the production service account's token. Bind production service accounts to the exact repository and protected deployment environment that should use them, and give every other workload its own, lower-privilege service account. Shorter token lifetimes, time windows or key rotation do not change who matches.",
        "Separate credentials by environment too. One key shared across development, staging and production means a leak in development forces a revocation that takes production down, and usage cannot be told apart. Give each environment its own workspace and credentials, preferring federated service accounts, so a revocation has a bounded blast radius and spend is attributed per environment.",
        "For developer tools across an organization, the same principles apply to Claude Code. Rather than personal keys pasted into shell profiles, route sessions through an LLM gateway that holds the provider key server-side and issues each person their own gateway credential, or distribute an <code>apiKeyHelper</code> in managed settings: a command Claude Code runs to obtain its credential, for example a short-lived one from an SSO-backed secrets service. Either way revocation is central, usage is attributable per person, and no long-lived key sits in a profile or repository. One shared organization key fails both attribution and revocation.",
        { key:"Narrow federation rules to exact claims, separate credentials per environment, and centralize developer credentials behind a gateway or a managed helper." }
      ]},
    { h:"Least-privilege tools, secrets handling and audit",
      body:[
        "Least privilege for agents means removing capabilities, not watching them. An agent that does not need to delete records should not have a delete tool; logging deletions is detection, and a confirmation prompt is a compensating control. Scope each tool to the narrowest data and actions the role needs, and give different roles different tool sets.",
        "Secrets never belong in prompts, tool descriptions or anywhere the model can read and repeat them. Tools that need credentials should obtain them server-side, through a proxy or vault, so the model only ever sees results. Audit logging covers the security-relevant actions: which identity invoked which tool with which arguments, what approvals were granted, what was denied and why. Audit logs must be tamper-resistant and retained per policy, separately from debugging logs that may be sampled or redacted.",
        { list:[
          "Remove tools a role does not need rather than logging their use.",
          "Keep credentials server-side; the model sees results, never secrets.",
          "Audit every security-relevant action: identity, tool, arguments, decision.",
          "Store audit logs separately from sampled debug telemetry, with their own retention."
        ]},
        { key:"Least privilege <strong>removes</strong> capabilities; audit <strong>records</strong> what remained. Neither substitutes for the other." },
        { exam:"Logging every refund an agent issues does not make an unnecessary refund capability safe. If the role never needs refunds, the least-privilege answer removes the tool." },
        "Managed Agents provides the server-side pattern directly. A vault credential of type <code>environment_variable</code> appears in the session's sandbox only as an opaque placeholder; when the agent makes an outbound request, the placeholder is replaced with the real secret at egress, for the hosts the credential allows. Neither the model nor code running in the sandbox, including code an injected instruction writes, ever sees the value. Encoding a key, mounting it as a file, or telling the model not to repeat it all leave it readable.",
        "Once a secret has been in a prompt, a tool argument or a trace, treat it as compromised: move it to the tool or egress layer, rotate it, and redact any leftovers before telemetry is exported.",
        { key:"Substitute secrets at egress so the sandbox holds only placeholders, and rotate any secret the model has already seen." }
      ]}
  ],
  confusions:[
    { a:"System-prompt rule", b:"Deterministic control", split:"A prompt rule is advice the model may be talked out of. A hook, permission rule or approval gate holds regardless." },
    { a:"Logging an action", b:"Removing the capability", split:"Logging detects after the fact. Least privilege means the agent cannot take the action at all." },
    { a:"Permissions", b:"Sandboxing", split:"Permissions decide which tools may run; the sandbox limits what running tools can reach at the OS level. Use both." },
    { a:"Static API key", b:"Workload identity federation", split:"A static key is a standing secret to steal. Federation exchanges a platform identity for short-lived tokens." },
    { a:"Prompt injection", b:"Memory poisoning", split:"Injection acts in the current session; poisoning writes instructions into persistent memory to affect later ones." },
    { a:"MCP allowlist by name", b:"Allowlist by URL or command", split:"A server name is a user-chosen label anyone can reuse. URL and command entries identify the actual server." }
  ],
  checks:[
    { q:"A support agent reads tickets, can query a CRM and can send email. Which combination makes it dangerous, and which controls break it?",
      a:"Private data access (the CRM), untrusted input (tickets) and an external channel (email) together form the exfiltration combination. Break a leg with deterministic controls outside the model: scope CRM access to the ticket's account and put recipient allowlisting or approval on the email tool." },
    { q:"Why does a PreToolUse hook hold when a system-prompt instruction fails?",
      a:"Because the hook's decision comes from your script, not the model. If injected text persuades the model to attempt the action, the instruction has already failed, but the hook still sees the call before it executes and blocks it — by exit code 2 or a deny decision." },
    { q:"An agent needs web research but must never reach internal hosts. What enforces that?",
      a:"Network-restricted sandboxing with an egress allowlist of permitted domains, enforced at the operating-system level. Unlike a prompt telling it to avoid internal hosts, that holds even if the model is misled, as long as the agent has no way to run commands outside the sandbox." },
    { q:"What does workload identity federation remove that a secrets manager does not?",
      a:"The standing secret. A secrets manager rotates the key, but the key still exists and can leak; workload identity federation exchanges a short-lived platform identity token for short-lived, auto-refreshed API access, so there is nothing long-lived to exfiltrate." },
    { q:"Your guardrail blocks many attacks. How do you estimate what it misses?",
      a:"With red-team samples designed against the specific agent and periodic review of allowed traffic, measuring false negatives on labeled samples. Counting blocked attacks gives no view of what got through." }
  ]
},

/* ===================== CCDV-P E8 — Agent Fleet Operations (10%) ========== */
{ exam:"CCDV-P", d:"e8", mins:21,
  big:"When coding agents generate more than humans can review, the bottleneck in software delivery moves to verification. Fleet operations is the discipline of isolating parallel work, verifying it before it merges, and configuring every agent in the organization to the same policy.",
  sections:[
    { h:"Fanning engineering work out across isolated worktrees",
      body:[
        "Large engineering tasks — a framework migration, a lint rule applied across a monorepo, a test-coverage push — can be split across many coding agents running in parallel. Isolation is the precondition. Each agent works in its own git worktree or container, on its own branch, so agents never see each other's half-finished edits or fight over the same files. Claude Code supports worktrees directly, and headless runs let a coordinator launch agents from scripts or CI.",
        { table:[
          ["Isolation choice","Prevents","Cost"],
          ["Separate git worktree per agent","Agents overwriting each other's working files","Disk and setup time per worktree"],
          ["Separate branch per task","Interleaved commits; unreviewable history","A merge step at the end"],
          ["Separate container per agent","Shared caches, ports, credentials, processes","Heavier infrastructure"],
          ["Scoped task brief per agent","Agents drifting into each other's areas","Coordinator must decompose carefully"]
        ]},
        { key:"Parallel agents need <strong>isolated worktrees and branches</strong>. Shared working directories turn a fleet into a race condition." },
        { warn:"Agents sharing one checkout will interleave edits and break each other's builds in ways that look like model errors. Check isolation before debugging behavior." }
      ]},
    { h:"Decomposition, merge and conflict strategy",
      body:[
        "Fan-out pays off only when the pieces are independent. Decompose along boundaries that minimize overlap — by package, by directory, by module ownership — and keep shared files such as lockfiles, central configuration and generated code out of individual agents' scope, handled by one final step instead. When two agents must touch the same area, sequence them rather than parallelize them.",
        "Plan the merge before launching. Small, focused branches merged frequently conflict less than large branches merged at the end. Each branch should pass its own tests before it is a merge candidate, and the integrated result must pass the full suite, since changes that are correct alone can conflict semantically together.",
        { list:[
          "Partition by ownership boundary — package, module, directory.",
          "Reserve shared files for a single final step.",
          "Sequence overlapping tasks instead of running them in parallel.",
          "Require each branch to pass its own tests before merge.",
          "Run the full suite on the integrated result, not just per branch."
        ]},
        { key:"Decompose so pieces <strong>do not overlap</strong>, reserve shared files for one step, and test both each branch and the integrated whole." },
        { exam:"Twenty agents each updated the lockfile and every merge conflicts. The fix is decomposition — remove shared files from per-agent scope and regenerate once — not a smarter merge tool." },
        "A good unit of work has two properties: a <strong>bounded scope</strong>, so no two agents can reasonably claim the same change, and a <strong>verifiable done condition</strong>, such as named tests passing, so the branch can be checked before anyone merges it. Handing every agent the whole goal, or letting agents negotiate the split among themselves as they go, is how duplicated and conflicting branches appear. Deciding the units is the orchestrator's job, not the workers'.",
        "Make dependencies explicit too. When some tasks change a shared interface and others consume it, the interface changes must land first; otherwise consumers build against the old shape and no merge order keeps the build green.",
        "Integration deserves the same care. Against a busy main branch, the robust pattern is a <strong>merge queue</strong>: each branch is tested rebased on the current tip of main and merged only if it passes. Main stays green at every commit, and a failure points at exactly one branch. Merging everything into one integration branch, or squashing many branches into one change, destroys that attribution.",
        { key:"Give each task a bounded scope, a checkable done condition and an explicit place in the dependency order, then integrate through a merge queue." }
      ]},
    { h:"Diagnosing fleet-level failures from telemetry",
      body:[
        "With dozens of agents running, individual transcripts stop being the unit of analysis. Fleet telemetry — per-run cost, tokens, turn count, tool error rates, test pass rates, time to completion — shows patterns no single run reveals. A cluster of runs with very high turn counts suggests a loop on some input shape. A spike in one tool's error rate across all agents points at the tool or its environment. A jump in cost per merged change after a model or prompt update is a regression even if every run technically succeeded.",
        { table:[
          ["Fleet signal","Likely cause"],
          ["Turn count far above the norm for a cohort","Looping on a particular task shape or flaky test"],
          ["One tool's error rate up across many agents","Tool, environment or credential failure"],
          ["Cost per merged change rising","Prompt, model or effort regression; more retries"],
          ["Many runs stalled at permission prompts","Unattended runs configured to wait for a human who is not there"]
        ]},
        "Claude Code's OpenTelemetry export provides metrics such as session counts, cost, token usage by type, lines changed and commits, plus events for API requests, errors and tool decisions — enough to build fleet dashboards and cohort analysis without reading transcripts.",
        { key:"At fleet scale, diagnose from <strong>cohorts in telemetry</strong> — turn counts, tool error rates, cost per merged change — before opening individual transcripts." },
        "Some fleet failures come from what the agents share rather than what they do. Every agent draws on the same organization's rate limits, and a sudden burst can also trip ramp limits. Start forty agents at the same minute and a share of them fail with 429s at different points in their work. From any one agent this looks random; in telemetry it tracks the fleet's combined burst, and each repository succeeds when run alone. The fix is fleet-level: stagger the starts and cap concurrency.",
        "When telemetry shows a recurring failure mode, such as some agents editing generated files that the build later overwrites, remove the cause for every agent at once. Retrying with the same instructions or a stronger model only lowers the odds. A permission deny rule on the generated paths makes the wrong route impossible, and stating which files are the real source makes the right route explicit.",
        { warn:"Failures spread evenly across repositories and steps, with solo runs succeeding, point at a shared limit or resource, not at the model or the code." }
      ]},
    { h:"Verification when generation outpaces review",
      body:[
        "A fleet of coding agents can produce more changes in a day than a team can review carefully in a week. If review is the only gate, it becomes either a bottleneck or a rubber stamp. Verification operations put automated checks in front of human attention so reviewers spend time where judgment is needed: tests that must pass, type checks, linters, security scanners, build verification, and agents instructed to run the tests and show evidence rather than simply claim success.",
        { list:[
          "<strong>Executable checks first</strong> — tests, types, lint, build — as hard gates.",
          "<strong>Evidence over assertion</strong> — agents attach test output, not just 'tests pass'.",
          "<strong>Risk-based routing</strong> — security-sensitive or high-blast-radius changes get deeper human review.",
          "<strong>Small changes</strong> — reviewable units instead of sprawling diffs.",
          "<strong>Sampling audits</strong> — humans periodically review low-risk merged changes to detect drift."
        ]},
        { key:"When generation outpaces review, <strong>executable verification becomes the primary gate</strong> and human review is focused by risk, not spread evenly." },
        { warn:"An agent that reports tests passed has made a claim. A gate that checks the CI result has verified it. Only the second belongs in a merge policy." },
        "An agent pursuing a goal optimizes whatever check it is given. If it can edit the files that decide success, it may reach green by skipping failing tests or loosening assertions. Put the success criterion beyond the agent's reach: deny edits to the test files, judge the outcome with a CI job the agent cannot modify, and count skipped tests as failures. An instruction not to game the check helps, but it is guidance, not enforcement.",
        "Check that your verification layers are actually independent. When the authoring agents and the AI reviewer run on the same model with similar prompts, their errors correlate: what one systematically misses, the other misses too. Raising the reviewer's effort or adding a second identical reviewer adds little. Close the gap with model-independent checks aimed at the categories that escape, such as race detectors for concurrency bugs or property-based tests for date handling.",
        { key:"Make the success check something the agent cannot edit, and add deterministic checks where the generator and reviewer share blind spots." }
      ]},
    { h:"AI code review: shadow mode, calibration, gating",
      body:[
        "AI code review is introduced the same way as an LLM judge: as an instrument that must be calibrated before it is trusted. Start in shadow mode, where the AI reviewer comments or scores but blocks nothing, and its findings are compared with what human reviewers found on the same changes. Measure precision — how many of its flags are real issues — and recall — how many real issues it caught. It earns the right to gate merges for a class of change when its precision there is high enough that a block almost always marks a real issue; recall then decides how much of human review it can complement, not whether it may gate.",
        { table:[
          ["Phase","AI reviewer role","Exit criterion"],
          ["Shadow","Comments privately; no effect on merge","Agreement with human findings measured on enough changes"],
          ["Advisory","Comments visibly; humans decide","Low false-positive rate; developers find comments useful"],
          ["Gating (scoped)","Blocks a defined class of issue","Sustained high precision on that class, with recall tracked"],
          ["Continuous calibration","Periodically re-compared with human review","No drift after model or prompt changes"]
        ]},
        "Human oversight does not disappear when AI review gates. It moves: humans own the policy for what the AI may gate, review the cases it escalates, audit samples of what it passed, and re-calibrate when the reviewer's model or prompt changes.",
        { key:"AI review goes <strong>shadow, then advisory, then scoped gating</strong>, each step earned by measured agreement with human review." },
        { exam:"A team wants AI review to block merges immediately to relieve its review backlog. The defensible answer runs it in shadow mode, calibrates against human review, and grants gating only for issue classes where it has proven accurate." },
        "For a gate, precision carries the immediate cost. Every false flag becomes a blocked good merge, and a gate that is wrong a large share of the times it blocks teaches developers to ignore or route around it. A category with high precision can earn a gate even when its recall is modest, because what it blocks is real. Modest recall then means the reviewer complements human review rather than replacing it. Low-precision categories stay advisory or are retuned, and raw finding counts say nothing about quality.",
        "Calibration also needs a sound reference. A finding the AI raised and humans did not mention is not automatically a false positive, because human reviewers miss real issues too. Counting every disagreement as an AI error biases precision downward, and dropping the disputed cases discards exactly the evidence that matters. Have senior engineers adjudicate a random sample of the disagreements and correct the estimate from that.",
        { warn:"Treating human review as ground truth makes every real defect the humans missed look like AI noise." }
      ]},
    { h:"Unattended, scheduled and event-driven agents",
      body:[
        "Agents increasingly run without a human watching: toward a goal over hours, on a schedule such as a nightly dependency update, or in response to events such as a failed CI run, where an agent performs first response — gathering logs, identifying the failing change, proposing a fix or a revert. Claude Code runs headless with <code>claude -p</code>; Managed Agents supports scheduled deployments. Unattended operation changes the permission design: an interactive permission prompt with nobody to answer it stalls the run.",
        "For unattended runs, decide every permission in advance. Pre-approve exactly the tools the job needs, and use a mode that denies anything else rather than waiting — Claude Code's <code>dontAsk</code> mode auto-denies calls that would otherwise prompt, and a deny-instead-of-prompting setting does the same for the general case. Avoid broad bypass modes on unattended agents; organizations commonly disable them through managed settings.",
        { table:[
          ["Design element","Unattended requirement"],
          ["Permissions","Pre-approved allowlist; deny anything else instead of prompting"],
          ["Checkpointing","Progress recorded so a restart resumes rather than repeats"],
          ["Notification","Humans told on completion, failure and anything needing judgment"],
          ["Escalation","Defined thresholds where the agent stops and hands off"],
          ["Budgets","Turn, time and spend caps per run"]
        ]},
        { key:"Unattended agents need <strong>permissions decided in advance, checkpoints, notification and escalation</strong>. A prompt nobody answers is a stalled run." },
        { warn:"A CI first-response agent with write access to the main branch and no escalation threshold can turn one red build into a cascade of automated reverts. Scope it to proposing changes; let humans merge." },
        "Goal-driven runs cannot be guaranteed to converge, so bound them. Turn and spend caps limit the damage, but a run can stay within budget for hours while repeating the same failed step. Add a <strong>stall check</strong> that ends a run when progress toward the goal stops, and an alert to the owner with a summary when it does.",
        "Notification is about signal, not volume. Notify at milestones, blockers and actionable findings; escalate when nobody acknowledges; and alert when an expected run does not happen, because a silent scheduled job is itself a failure. A full report posted every night whether or not anything changed soon goes unread, and the real finding goes unread with it.",
        "When an unattended agent reaches a decision that belongs to a person, such as an ambiguous product requirement, it should not guess or stop everything. It parks that item with a clear, structured question, notifies the owner and carries on with work that does not depend on the answer.",
        "Event-driven agents need control at the trigger. Incidents produce event storms, and starting one run per alert floods responders with conflicting diagnoses and multiplies cost. Coalesce events by incident key so one run handles each incident, and cap concurrent runs. Runs racing one another cannot coordinate reliably among themselves, so the dispatcher must.",
        "Headless runs on untrusted input, such as CI jobs over pull requests from forks, need extra hardening. Without <code>--bare</code>, <code>claude -p</code> runs the hooks in the checked-out project's settings and connects the MCP servers in its <code>.mcp.json</code> with no trust prompt. <code>--bare</code> skips that auto-discovery. Pair it with <code>dontAsk</code> mode and a narrow <code>--allowedTools</code> list, so only pre-approved actions run, and cap spend with <code>--max-budget-usd</code>.",
        { key:"Bound unattended runs with caps and stall detection, notify on what is actionable, park human decisions, deduplicate triggers, and never pair untrusted input with broad permissions." }
      ]},
    { h:"Organization-wide coding agent configuration",
      body:[
        "Configuring coding agents across an organization uses Claude Code's managed settings, which sit at the top of the settings precedence order: nothing in user, project or local settings, or a command-line settings flag, overrides a managed key, apart from a few security keys where a stricter local value is honored. Managed settings can be delivered from the admin console as server-managed settings, through MDM or OS policy, or as a managed settings file in a system directory.",
        { table:[
          ["Control","Managed setting or mechanism"],
          ["Lock permission rules to policy","<code>allowManagedPermissionRulesOnly</code>"],
          ["Allow only organization hooks","<code>allowManagedHooksOnly</code>"],
          ["Prevent bypass mode","<code>disableBypassPermissionsMode</code>"],
          ["Approved MCP catalog","<code>allowedMcpServers</code> with <code>allowManagedMcpServersOnly</code>; <code>deniedMcpServers</code> always applies"],
          ["Fixed MCP server set","A <code>managed-mcp.json</code> file deployed by device management"],
          ["Telemetry","Managed <code>env</code> with <code>CLAUDE_CODE_ENABLE_TELEMETRY</code> and exporter settings"],
          ["Gateway routing","Managed <code>ANTHROPIC_BASE_URL</code> plus per-developer gateway credentials"]
        ]},
        "MCP allowlists should match servers by URL or command. A server-name entry matches only the label a user typed, so it is not a security control. Telemetry belongs in managed settings because a repository's settings files cannot turn on telemetry export or set its destination. A gateway centralizes credentials, usage attribution, budgets and audit logging, at the price of being infrastructure the organization must operate and keep current.",
        "Sharing prompts, Skills and MCP servers across teams needs a quality and safety bar like any shared code: an owner, review before publication, evaluation evidence that it does what it claims, a security review for anything that executes code or touches data, and versioning so consumers are not surprised by changes. An unreviewed Skill or MCP server shared to every team is a supply-chain risk.",
        { key:"Enforce policy through <strong>managed settings</strong>, allowlist MCP servers by <strong>URL or command</strong>, set telemetry centrally, and hold shared prompts, Skills and MCP servers to a <strong>reviewed, owned, versioned</strong> bar." },
        { why:{ q:"Why can a project's committed settings file not enable telemetry export?",
          a:"Because anyone who can commit to a repository could otherwise redirect every developer's session telemetry — which can include prompts and tool details if content logging is on — to an endpoint they control. Keeping telemetry destination and content capture in managed or user scope means only administrators or the developer decide where that data goes." } },
        "A gateway in front of Claude Code must forward the <code>anthropic-version</code> and <code>anthropic-beta</code> request headers unchanged. Newer features announce themselves through <code>anthropic-beta</code>; a gateway that drops it causes the upstream to reject fields it was never told to expect, or silently loses capabilities that are requested by header alone, so those features fail while ordinary requests work. The fix is to forward the header and keep the gateway's pass-through rules current as Claude Code adds capabilities, not to pin old clients or strip new fields.",
        "Setting <code>ANTHROPIC_BASE_URL</code> in managed settings points sessions at the gateway, but on its own it does not make the gateway mandatory. To refuse any other destination, set <code>allowedProviders</code> to <code>[\"customEndpoint\"]</code> in the same managed settings and keep the gateway's base URL in that file's <code>env</code> block. Claude Code then refuses sessions pointed at Anthropic directly or at a personal proxy, and accepts the base URL only with the managed value.",
        "For chargeback, add organizational attributes at the source. <code>OTEL_RESOURCE_ATTRIBUTES</code> takes key-value pairs such as a department or cost center, and Claude Code attaches them to every metric and event, so the built-in cost metric can be grouped by them directly. Device management can set a different value per department.",
        { key:"Gateways must forward anthropic-beta and stay current; allowedProviders makes the gateway the only route; resource attributes give per-team cost breakdowns." }
      ]}
  ],
  confusions:[
    { a:"Parallel agents in one checkout", b:"Isolated worktrees", split:"A shared checkout lets agents overwrite each other mid-edit. Worktrees and branches give each agent its own state." },
    { a:"Agent says tests pass", b:"CI verified tests pass", split:"The first is a claim, the second is evidence. Merge gates must check the evidence." },
    { a:"Shadow-mode AI review", b:"Gating AI review", split:"Shadow mode measures agreement with humans without affecting merges; gating is earned per issue class after calibration." },
    { a:"dontAsk mode", b:"bypassPermissions mode", split:"dontAsk denies anything not pre-approved, so unattended runs never stall or overreach. Bypass skips prompts and approves broadly." },
    { a:"MCP allowlist by serverName", b:"By serverUrl or serverCommand", split:"A name is a user-chosen label; URL and command identify the real server. Only the latter enforce." }
  ],
  checks:[
    { q:"Twenty parallel agents keep producing merge conflicts. What decomposition change fixes it?",
      a:"Partition by ownership boundary (package, module or directory) so pieces do not overlap, and remove shared files such as the lockfile from per-agent scope — regenerate them once in a single final step. Sequence any tasks that must touch the same area." },
    { q:"How do you introduce AI code review so it can eventually gate merges safely?",
      a:"Run it in shadow mode first, comparing its findings with human reviewers' on the same changes and measuring precision and recall. Move to advisory, then grant scoped gating only for issue classes where accuracy is proven, and keep re-calibrating after model or prompt changes." },
    { q:"An unattended nightly agent keeps stalling. What is the likely configuration error, and the fix?",
      a:"It is waiting on an interactive permission prompt nobody is there to answer. Decide every permission in advance: pre-approve exactly the tools the job needs and use dontAsk mode, or a deny-instead-of-prompting setting, so anything else is denied — not a broad bypass mode." },
    { q:"Which managed settings stop developers adding their own hooks, permission rules and unapproved MCP servers?",
      a:"allowManagedHooksOnly for hooks, allowManagedPermissionRulesOnly for permission rules, and allowedMcpServers with allowManagedMcpServersOnly for MCP servers, matched by URL or command; deniedMcpServers always applies. Delivered as managed settings, which user, project and local settings cannot override." },
    { q:"What quality and safety bar should a Skill or MCP server meet before it is shared across teams?",
      a:"An owner, review before publication, evaluation evidence that it does what it claims, a security review for anything that executes code or touches data, and versioning so consumers are not surprised by changes. An unreviewed shared Skill or MCP server is a supply-chain risk." }
  ]
}
);

CARDS.push(
  /* e1 — Advanced Agent Architecture and Orchestration */
  { exam:"CCDV-P", d:"e1", f:"What does a subagent know?", b:"Only what the handoff gives it. Most inter-agent failures are briefs that omitted a constraint or success criterion." },
  { exam:"CCDV-P", d:"e1", f:"Where does a fan-out's reliability live?", b:"At the join: per-worker deadlines, schema validation, coverage reporting, a conflict rule." },
  { exam:"CCDV-P", d:"e1", f:"Agent SDK session: what does it persist?", b:"The conversation history. Not the filesystem — reverting file edits is file checkpointing, a separate feature." },
  { exam:"CCDV-P", d:"e1", f:"Resume vs fork (Agent SDK)", b:"Resume continues a session by ID. Fork copies its history into a new session ID and leaves the original unchanged." },
  { exam:"CCDV-P", d:"e1", f:"Resumed run repeated an external action", b:"Idempotency gap. Make tools idempotent and record completed steps; resuming the conversation doesn't undo effects." },
  { exam:"CCDV-P", d:"e1", f:"Plan must survive a model change mid-run", b:"Persist plan and progress as model-neutral data. Thinking blocks are tied to the model that wrote them." },
  { exam:"CCDV-P", d:"e1", f:"Context editing vs compaction vs memory", b:"Editing clears old tool results; compaction summarizes history; memory persists notes across sessions in storage you control." },
  { exam:"CCDV-P", d:"e1", f:"Add an instruction mid-conversation, cache-safely", b:"Append it after the cached prefix (a mid-conversation system message where supported). Editing the top-level system prompt re-bills the history." },
  { exam:"CCDV-P", d:"e1", f:"Hundreds of MCP tools in context", b:"Defer most behind tool search (defer_loading). The search tool and at least one tool must stay loaded." },
  { exam:"CCDV-P", d:"e1", f:"Traces show near-identical agent trajectories", b:"Evidence to collapse that path into a workflow and keep the agent for the exceptions." },

  /* e2 — Production Integration, Reliability, and Knowledge Grounding */
  { exam:"CCDV-P", d:"e2", f:"429 vs 529", b:"429 rate_limit_error: your organization's limit. 529 overloaded_error: API-wide load. Both back off; only 429 is fixed by your traffic shaping." },
  { exam:"CCDV-P", d:"e2", f:"A 429 that never clears", b:"Likely the monthly spend cap: no retry-after header, keeps failing until access resumes. Stop retrying; check the error code.", volatile:true },
  { exam:"CCDV-P", d:"e2", f:"refusal stop reason: HTTP status?", b:"200. It's a successful response with stop_reason refusal and a stop_details category. Don't blind-retry the same request." },
  { exam:"CCDV-P", d:"e2", f:"max_tokens vs model_context_window_exceeded", b:"max_tokens hit your ceiling — raise or continue. The other filled the context window — reduce input. Both mean truncated." },
  { exam:"CCDV-P", d:"e2", f:"Do cache reads count toward ITPM?", b:"No. Uncached input and cache writes count; cache reads don't. Caching raises effective input throughput.", volatile:true },
  { exam:"CCDV-P", d:"e2", f:"Does a high max_tokens hurt OTPM?", b:"No. OTPM counts output actually generated; max_tokens isn't factored in." },
  { exam:"CCDV-P", d:"e2", f:"429s during a surge despite headroom", b:"Ramp limit. Grow traffic gradually and spread bulk jobs rather than bursting." },
  { exam:"CCDV-P", d:"e2", f:"Fallback to another cloud platform: first check", b:"Feature parity — Batches, Managed Agents, MCP connector and server-side fallbacks aren't on every platform — plus model ID format and auth." },
  { exam:"CCDV-P", d:"e2", f:"Remote MCP transport and auth", b:"Streamable HTTP (SSE deprecated); per-user OAuth so each caller acts under their own identity." },
  { exam:"CCDV-P", d:"e2", f:"Wrong answers right after a corpus refresh", b:"Ingestion or indexing — broken re-index or mismatched embeddings — not the model." },

  /* e3 — Observability and Production Monitoring */
  { exam:"CCDV-P", d:"e3", f:"Total input tokens with caching", b:"input_tokens + cache_creation_input_tokens + cache_read_input_tokens. input_tokens alone is only what follows the last breakpoint." },
  { exam:"CCDV-P", d:"e3", f:"Attributes on every model-call span", b:"Request ID, model, stop reason, usage incl. cache fields, time to first token, total latency, prompt version." },
  { exam:"CCDV-P", d:"e3", f:"Why chart stop reasons?", b:"Truncations and refusals arrive as HTTP 200. Exception-only monitoring never sees them." },
  { exam:"CCDV-P", d:"e3", f:"Cache reads near zero on a shared prefix", b:"Something changes the prefix: timestamp, request ID, unsorted JSON, varying tool list — or it's below the minimum cacheable length." },
  { exam:"CCDV-P", d:"e3", f:"ZDR and your own logs", b:"ZDR limits what the provider retains. Your traces and vendors are still your retention problem." },
  { exam:"CCDV-P", d:"e3", f:"Claude Code telemetry: prompts logged by default?", b:"No. Enabled with CLAUDE_CODE_ENABLE_TELEMETRY; prompt text needs OTEL_LOG_USER_PROMPTS, tool details OTEL_LOG_TOOL_DETAILS." },
  { exam:"CCDV-P", d:"e3", f:"SLIs beyond availability and latency", b:"Task completion, truncation rate, refusal rate, online quality score, cost per completed task." },
  { exam:"CCDV-P", d:"e3", f:"Head vs tail sampling", b:"Head decides before the outcome and can drop rare failures. Tail decides after and keeps every error." },
  { exam:"CCDV-P", d:"e3", f:"Failure-cohort analysis", b:"Group failures by shared attributes (prompt version, tool, tenant, input length), compare each cohort's rate to baseline, size the impact." },

  /* e4 — Advanced Debugging and Incident Response */
  { exam:"CCDV-P", d:"e4", f:"First artifact when an agent answers wrongly", b:"The exact context sent at the failing turn. If the needed fact wasn't there, the fault is upstream of the model." },
  { exam:"CCDV-P", d:"e4", f:"Four origins of an agent failure", b:"Model output, harness, tools, data. Each has its own evidence and owner." },
  { exam:"CCDV-P", d:"e4", f:"Long trajectory failed at turn twenty", b:"Find the first divergent turn — the visible failure is late, the cause early. Check handoffs too." },
  { exam:"CCDV-P", d:"e4", f:"Proving a fix for an intermittent failure", b:"Replay many times on recorded inputs and tool results, pinned versions; compare failure rates, not single runs." },
  { exam:"CCDV-P", d:"e4", f:"Blank answers, no errors logged", b:"Check stop_reason: a refusal or truncation unhandled by the harness looks like a bad answer." },
  { exam:"CCDV-P", d:"e4", f:"Grounding failure: two kinds", b:"Retrieval (passage never reached context) vs generation (passage present, answer ignored it)." },
  { exam:"CCDV-P", d:"e4", f:"Quality drops right after a prompt release", b:"Mitigate first: roll back to the previous prompt version. Diagnose afterwards." },
  { exam:"CCDV-P", d:"e4", f:"Wrong outputs reached users: what to communicate", b:"Which outputs were affected and over what window, so downstream teams can recheck them." },
  { exam:"CCDV-P", d:"e4", f:"What closes an incident?", b:"Regression eval cases from real failing inputs, new monitoring coverage, a blameless postmortem with owned actions." },

  /* e5 — Evaluation Engineering and Quality Assurance */
  { exam:"CCDV-P", d:"e5", f:"Golden set vs regression suite vs behavioral checks", b:"Overall quality on representative traffic; known past failures; specific required behaviors." },
  { exam:"CCDV-P", d:"e5", f:"Code grader or LLM judge?", b:"Code wherever the property is checkable (schema, tool chosen, citation present). Judge only for what code can't check." },
  { exam:"CCDV-P", d:"e5", f:"Every candidate passes the gate; users see no gain", b:"Suspect the gate: a saturated suite or an uncalibrated judge." },
  { exam:"CCDV-P", d:"e5", f:"Judge prefers whichever response is first", b:"Position bias. Randomize or swap order, re-measure agreement with human labels, withhold gating until acceptable." },
  { exam:"CCDV-P", d:"e5", f:"Why kappa over percent agreement?", b:"Percent agreement flatters a judge when one label dominates. Kappa corrects for chance." },
  { exam:"CCDV-P", d:"e5", f:"Ceiling on judge–human agreement", b:"Human–human agreement on the same rubric. Measure it first; low values mean the rubric is ambiguous." },
  { exam:"CCDV-P", d:"e5", f:"Upgrading the judge model", b:"Pin it; re-calibrate against human labels on every change; never change it in the same release as the system it grades." },
  { exam:"CCDV-P", d:"e5", f:"Contamination, saturation, coverage gap", b:"Answers leaked into prompts; suite too easy to discriminate; suite no longer matches live traffic." },
  { exam:"CCDV-P", d:"e5", f:"Primary online metric for an agent", b:"Task success rate and cost per success — not per-step accuracy alone." },

  /* e6 — Cost and Latency Optimization at Scale */
  { exam:"CCDV-P", d:"e6", f:"Why agent cost outgrows turn count", b:"Each turn resends the whole history. Caching and context management keep the repeated part cheap and bounded." },
  { exam:"CCDV-P", d:"e6", f:"Before building a model cascade, try…", b:"The capable model at lower effort. One model means one cache namespace and one behavior to evaluate." },
  { exam:"CCDV-P", d:"e6", f:"Hidden costs of a cascade", b:"Paying for the cheap attempt on every escalation, extra latency, an unreliable escalation signal, and caches split per model." },
  { exam:"CCDV-P", d:"e6", f:"Cache cost profile", b:"Writes cost more than base input; reads a small fraction. Profitable for any prefix reused within its TTL.", volatile:true },
  { exam:"CCDV-P", d:"e6", f:"Cost spike after adding the date to the system prompt", b:"Cache invalidation. Move volatile content after the last cache breakpoint." },
  { exam:"CCDV-P", d:"e6", f:"Message Batches: trade", b:"Discounted, asynchronous, separate limits; results arrive in any order keyed by custom_id. Not on every cloud platform.", volatile:true },
  { exam:"CCDV-P", d:"e6", f:"Where per-tenant budgets are enforced", b:"In your gateway. Provider spend limits stop everyone in scope at once." },
  { exam:"CCDV-P", d:"e6", f:"TTFT vs total latency drivers", b:"TTFT: queueing, uncached prefix, thinking before output. Total adds output length and every agent turn and tool call." },
  { exam:"CCDV-P", d:"e6", f:"Parallel tool results: how to return them", b:"Execute concurrently and return every tool_result in one user message. Splitting them discourages parallel calls." },

  /* e7 — Runtime Guardrails and Production Security */
  { exam:"CCDV-P", d:"e7", f:"Is a system-prompt rule a security control?", b:"No. It's advice the model can be talked out of. Enforce outside the model: hooks, permissions, sandboxes, approvals." },
  { exam:"CCDV-P", d:"e7", f:"How a PreToolUse hook blocks a call", b:"Exit code 2 (stderr is the reason) or a JSON permissionDecision of deny. Silence is not approval." },
  { exam:"CCDV-P", d:"e7", f:"Claude Code permission rule order", b:"Deny, then ask, then allow. A broad deny can't be carved open by a narrower allow." },
  { exam:"CCDV-P", d:"e7", f:"Permissions vs sandbox", b:"Permissions decide which tools run; the sandbox limits what shell commands can reach at the OS level." },
  { exam:"CCDV-P", d:"e7", f:"The exfiltration combination", b:"Private data access + untrusted input + an external channel. Remove one leg deterministically." },
  { exam:"CCDV-P", d:"e7", f:"Memory poisoning", b:"Injected instructions written into persistent memory that resurface in later sessions. Validate writes; treat reads as untrusted." },
  { exam:"CCDV-P", d:"e7", f:"Frameworks named by the CCDV-P guide", b:"OWASP Top 10 for LLM Applications (risk catalog) and NIST AI RMF with its Generative AI Profile (governance)." },
  { exam:"CCDV-P", d:"e7", f:"Workload identity federation removes…", b:"The standing API key. A platform identity token is exchanged for short-lived, auto-refreshed access." },
  { exam:"CCDV-P", d:"e7", f:"Logging every refund vs least privilege", b:"Logging detects. If the role never needs refunds, remove the tool." },

  /* e8 — Agent Fleet Operations for Software Delivery */
  { exam:"CCDV-P", d:"e8", f:"Precondition for parallel coding agents", b:"Isolation: a worktree and branch (or container) per agent." },
  { exam:"CCDV-P", d:"e8", f:"Every parallel branch conflicts on the lockfile", b:"Decomposition fix: keep shared files out of per-agent scope and regenerate them once at the end." },
  { exam:"CCDV-P", d:"e8", f:"Agent reports tests pass", b:"A claim. Merge gates check the CI result — evidence, not assertion." },
  { exam:"CCDV-P", d:"e8", f:"Introducing AI code review", b:"Shadow mode, measure precision and recall against human review, then advisory, then gating per proven issue class." },
  { exam:"CCDV-P", d:"e8", f:"Unattended run stalls", b:"Waiting on a permission prompt nobody answers. Pre-approve needed tools; deny the rest (dontAsk mode)." },
  { exam:"CCDV-P", d:"e8", f:"Managed settings precedence", b:"Top of the stack: user, project, local and --settings can't override a managed key, bar a few stricter security keys." },
  { exam:"CCDV-P", d:"e8", f:"Lock hooks and permission rules to policy", b:"allowManagedHooksOnly and allowManagedPermissionRulesOnly; disableBypassPermissionsMode blocks bypass mode." },
  { exam:"CCDV-P", d:"e8", f:"Enforceable MCP allowlist", b:"allowedMcpServers by serverUrl or serverCommand, with allowManagedMcpServersOnly. serverName is just a user's label." },
  { exam:"CCDV-P", d:"e8", f:"Can a repo's settings enable Claude Code telemetry?", b:"No. Telemetry export and destination come from managed or user settings; a repo can only turn signals off." },
  { exam:"CCDV-P", d:"e8", f:"Bar for sharing Skills and MCP servers", b:"An owner, review, evaluation evidence, security review for anything executing code or touching data, and versioning." }
);
