/* Study notes — the teaching layer, one entry per domain.
 *
 * Written against the published exam blueprints and current Anthropic platform
 * documentation. Deliberately concept-first: the exams are scenario-based, so
 * these explain the reasoning that generalizes rather than listing facts to
 * memorize. Version-specific numbers live in flashcards instead, where they are
 * easy to re-verify when the exams update.
 *
 * Schema:
 *   exam, d      which exam + domain this covers
 *   mins         realistic read time
 *   big          the one idea that unlocks the domain
 *   sections[]   {h, body[]}  body entries are strings (paragraphs) or
 *                {table:[[cols]]} or {list:[items]} or {warn:"..."}
 *   confusions[] {a, b, split} — pairs the exam deliberately conflates
 *   checks[]     {q, a} — self-test prompts to answer before quizzing; the
 *                answer stays behind "Show answer" until asked for
 */
const NOTES = [

/* ===================== CCAR-F D1 — Agentic Architecture (27%) ============ */
{ exam:"CCAR-F", d:"d1", mins:29,
  big:"An agent is a loop you control around a model you don't. Everything in this domain follows from deciding which half owns a given responsibility.",
  sections:[
    { h:"The loop itself",
      body:[
        "Every agentic system is the same cycle: send the conversation, read what comes back, act on it, append the result, repeat. The model never executes anything — it emits a request describing what it wants done, your code performs the work, and you hand back the outcome as a new message. That boundary is the foundation of the entire domain, and a surprising number of wrong answers come from blurring it.",
        "Concretely, one iteration looks like this: you POST the full message history, the response comes back with a <code>stop_reason</code> and some content blocks, you inspect those blocks, and if any is a tool request you execute it and append both the model's turn and your result turn before looping. Nothing persists server-side between calls — the conversation exists only in what you send.",
        { key:"The model <strong>requests</strong>; your code <strong>executes</strong>. Every architectural question in this domain resolves faster once you ask which side of that line a responsibility falls on." },
        { fig:{ svg:"<svg viewBox=\"0 0 640 250\" xmlns=\"http://www.w3.org/2000/svg\"> <defs> <marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"> <path d=\"M 0 0 L 10 5 L 0 10 z\" fill=\"currentColor\"/> </marker> </defs> <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"> <rect x=\"18\" y=\"40\" width=\"250\" height=\"170\" rx=\"10\" stroke-dasharray=\"5 4\" opacity=\"0.5\"/> <rect x=\"372\" y=\"40\" width=\"250\" height=\"170\" rx=\"10\" stroke-dasharray=\"5 4\" opacity=\"0.5\"/> <rect x=\"52\" y=\"78\" width=\"182\" height=\"44\" rx=\"7\"/> <rect x=\"406\" y=\"78\" width=\"182\" height=\"44\" rx=\"7\"/> <rect x=\"406\" y=\"148\" width=\"182\" height=\"44\" rx=\"7\"/> </g> <g fill=\"currentColor\" font-family=\"system-ui, sans-serif\"> <text x=\"143\" y=\"26\" font-size=\"12\" font-weight=\"600\" text-anchor=\"middle\" opacity=\"0.65\">THE MODEL</text> <text x=\"497\" y=\"26\" font-size=\"12\" font-weight=\"600\" text-anchor=\"middle\" opacity=\"0.65\">YOUR CODE</text> <text x=\"143\" y=\"105\" font-size=\"13\" text-anchor=\"middle\">emits a tool request</text> <text x=\"497\" y=\"105\" font-size=\"13\" text-anchor=\"middle\">executes the tool</text> <text x=\"497\" y=\"175\" font-size=\"13\" text-anchor=\"middle\">appends the result</text> </g> <g stroke=\"currentColor\" stroke-width=\"1.5\" fill=\"none\" marker-end=\"url(#ar)\"> <line x1=\"238\" y1=\"100\" x2=\"398\" y2=\"100\"/> <polyline points=\"406,170 330,170 330,232 143,232 143,126\"/> </g> <g fill=\"currentColor\" font-family=\"system-ui, sans-serif\" font-size=\"11\" opacity=\"0.8\"> <text x=\"318\" y=\"92\" text-anchor=\"middle\">stop_reason: tool_use</text> <text x=\"265\" y=\"247\" text-anchor=\"middle\">sent back as a new message</text> </g> </svg>", cap:"The loop. The model never executes anything — it emits a request, your code performs the work, and the result goes back as a message. Every design question in this domain resolves faster once you ask which side of that dashed line a responsibility falls on." } },
        "Termination is where implementations most often go wrong. The loop ends when a response comes back with <code>stop_reason</code> set to <code>end_turn</code> — not when a tool result arrives, and not because the response happens to contain text. Break as soon as your code has a tool result in hand and you cut off the synthesis step, leaving the user with a raw tool result and no answer. The bug is subtle because the work <em>was</em> done; only the explanation is missing.",
        { fig:{ svg:"<svg viewBox=\"0 0 620 170\" xmlns=\"http://www.w3.org/2000/svg\"> <defs> <marker id=\"ar2\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"> <path d=\"M 0 0 L 10 5 L 0 10 z\" fill=\"currentColor\"/> </marker> </defs> <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"> <rect x=\"14\" y=\"54\" width=\"104\" height=\"40\" rx=\"7\"/> <rect x=\"178\" y=\"54\" width=\"104\" height=\"40\" rx=\"7\"/> <rect x=\"342\" y=\"54\" width=\"104\" height=\"40\" rx=\"7\"/> <rect x=\"506\" y=\"54\" width=\"100\" height=\"40\" rx=\"7\"/> </g> <g fill=\"currentColor\" font-family=\"system-ui, sans-serif\" font-size=\"12\" text-anchor=\"middle\"> <text x=\"66\" y=\"79\">tool_use</text> <text x=\"230\" y=\"79\">tool result</text> <text x=\"394\" y=\"79\">tool_use</text> <text x=\"556\" y=\"79\">end_turn</text> </g> <g stroke=\"currentColor\" stroke-width=\"1.5\" fill=\"none\" marker-end=\"url(#ar2)\"> <line x1=\"122\" y1=\"74\" x2=\"172\" y2=\"74\"/> <line x1=\"286\" y1=\"74\" x2=\"336\" y2=\"74\"/> <line x1=\"450\" y1=\"74\" x2=\"500\" y2=\"74\"/> </g> <g stroke=\"currentColor\" stroke-width=\"1.5\" fill=\"none\"> <line x1=\"314\" y1=\"30\" x2=\"314\" y2=\"120\" stroke-dasharray=\"4 4\" opacity=\"0.55\"/> <line x1=\"478\" y1=\"30\" x2=\"478\" y2=\"120\" stroke-dasharray=\"4 4\" opacity=\"0.55\"/> </g> <g fill=\"currentColor\" font-family=\"system-ui, sans-serif\" font-size=\"11\"> <text x=\"314\" y=\"24\" text-anchor=\"middle\" opacity=\"0.75\">breaking here</text> <text x=\"314\" y=\"138\" text-anchor=\"middle\" opacity=\"0.75\">returns a raw tool result</text> <text x=\"478\" y=\"24\" text-anchor=\"middle\" opacity=\"0.75\">breaking here</text> <text x=\"478\" y=\"138\" text-anchor=\"middle\" opacity=\"0.75\">returns the answer</text> </g> </svg>", cap:"Where you break decides what the user gets. The work is done either way — stopping when a tool result arrives hands back the raw result, and the synthesis step that explains it never runs." } },
        { warn:"Branch on every <code>stop_reason</code> value, including ones you don't expect. Treating an unhandled value as 'finished' silently truncates work — and the symptom looks like a model quality problem rather than a bug in your loop, so teams often spend days tuning prompts to fix a control-flow error." },
        { table:[
          ["stop_reason","Meaning","What your loop does"],
          ["end_turn","Model finished naturally","Return the answer; exit"],
          ["tool_use","One or more tools requested","Execute, append results, continue"],
          ["max_tokens","Output ceiling hit mid-generation","Do NOT trust partial output; raise ceiling or continue"],
          ["stop_sequence","A custom stop sequence was generated","Handle per your own convention"],
          ["pause_turn","Long-running server-side operation paused","Send the turn back to resume"],
          ["refusal","Model declined to continue","Surface appropriately; do not retry blindly"],
          ["model_context_window_exceeded","Output filled the context window","Treat as truncated; compact or start fresh"]
        ]},
        { why:{ q:"Why does max_tokens deserve special care?",
          a:"Because the content <em>looks</em> fine. Generation stops wherever it happened to be — mid-sentence, mid-JSON, mid-tool-argument — so you get syntactically plausible output that is semantically incomplete. Code that parses the response without checking stop_reason will either throw on malformed JSON (the lucky case, because you notice) or silently accept a truncated record (the dangerous one). Always check the reason before trusting the content." } },
        "A response is a list of content blocks, and it can hold a sentence of explanation <em>and</em> one or more tool requests at the same time. That is why the termination test has to be <code>stop_reason</code> and never the shape of the content. A loop that exits when the first block is text will quit while tool calls are still pending, intermittently, on exactly the responses where the model chose to say something before acting. <code>end_turn</code> is the signal that the model has finished; every other value needs its own handling, as the table above shows.",
        { key:"Exit on stop_reason, not on what the first content block looks like. Text and tool_use routinely arrive together." },
        "By default the model may request several tools in one response, and independent lookups go much faster when it does. Two things quietly switch that off. The first is configuration: <code>disable_parallel_tool_use: true</code>, set inside the <code>tool_choice</code> object rather than as a top-level parameter, limits the model to at most one tool call per response when the choice is <code>auto</code>. The second is history shape: when your loop sends each <code>tool_result</code> back in its own user message instead of all of them together in one, the conversation teaches the model that calls happen one at a time, and it stops batching them. A prompt asking for parallel calls cannot overcome either cause.",
        { warn:"One call per turn despite an instruction to batch is a plumbing or configuration symptom. Check for the disable flag in tool_choice and for results split across messages before touching the prompt or merging tools." },
        "The loop only exists if your code sits between turns. A Message Batches request is a single call: whatever the model asks for, nothing executes it and returns the result inside the batch. A design that needs the model to call a lookup and then act on what came back does not fit that model, so move the lookup into deterministic application code before or after the batched call, and ask the model for only what one turn can produce."
      ]},
    { h:"Five orchestration patterns",
      body:[
        "Exam questions describe a novel situation and ask which pattern fits. They deliberately avoid naming the pattern in the scenario, so matching on vocabulary fails — you have to match on structure.",
        { table:[
          ["Pattern","Signature","Tell","Main risk"],
          ["Prompt chaining","Fixed sequence, each step feeds the next","Steps dependent, known in advance","A bad early step poisons everything after"],
          ["Routing","Classify, then dispatch to a specialist","One classification decides everything downstream","Misclassification sends work down a wrong path"],
          ["Parallelization","Independent tasks run concurrently","Nothing in one task depends on another","Results may conflict and need reconciling"],
          ["Orchestrator–worker","Coordinator decomposes at runtime","Subtasks unknown until the problem is seen","Decomposition quality bounds everything"],
          ["Evaluator–optimizer","Generate, critique, loop until it passes","Iteration until acceptance","May never converge without a cap"]
        ]},
        { key:"Identify by <strong>structure</strong>, not keywords: is the work sequence fixed or decided at runtime? Do the pieces depend on each other? Does output ever loop back?" },
        "Two pairs account for most confusion. <strong>Parallelization versus orchestrator–worker</strong> is about who decides the subtasks. If you already know the units of work — summarize these five documents — it's parallelization. If a coordinator examines the problem and works out the breakdown at runtime, it's orchestrator–worker. Both run concurrently, so concurrency is not the distinguishing feature, and questions exploit exactly that.",
        "<strong>Prompt chaining versus evaluator–optimizer</strong> is about loop-back. Chaining only moves forward; each step hands off and is done. If output returns to an earlier step for another attempt, it's evaluator–optimizer. The giveaway phrase is 'until' — until it passes, until it meets the bar, until the reviewer is satisfied.",
        { exam:"A scenario describing 'draft, have a second agent critique it, repeat until the critique passes' is evaluator–optimizer. Chaining can't revisit the draft, parallelization needs independence the critique doesn't have, and orchestrator–worker is single-pass with workers that don't judge each other." },
        { why:{ q:"Why does routing have a single point of failure the others don't?",
          a:"In routing, the classification step runs once and determines the entire downstream path. Every later step may execute flawlessly and still produce a useless result, because it was the wrong specialist for the request. The other patterns degrade more gracefully — a weak parallel worker affects one result, a weak chain step affects what follows but is visible at the handoff. This is why routing designs need a fallback or general-purpose branch for low-confidence classifications rather than forcing every request into a specialist." } },
        "Decomposition is where multi-agent coverage is won or lost. When every subagent reports success and the final output still omits a whole area, look at what the coordinator assigned before looking at how anyone executed: no worker will research a topic it was never given, and synthesis cannot invent material nobody gathered. Splitting strictly by component has a characteristic blind spot, because the interactions <em>between</em> components belong to no subtask. When decomposition is dynamic, the coordinator should also record which subtasks it generated and why, so the plan stays visible and auditable even though nobody wrote it in advance.",
        { key:"A coverage gap with every worker reporting success is a decomposition defect. Fix what the coordinator assigns, not the workers or the synthesis prompt." },
        "Routing is reliable when the specialists' responsibilities do not overlap. If two handlers could both plausibly take a request, a more capable router only reasons more expensively about an ambiguity the design created; making the responsibilities disjoint removes it.",
        "Fan-out needs its merge decided before it runs. Independent workers will sometimes disagree, so the design states up front how disagreement is settled: a precedence rule, an explicit reconciliation step, or escalation to a person. Majority vote assumes the workers err independently, and the most detailed answer is not thereby the best grounded. The same logic is why several specialist checks on one item still want a coordinating hub rather than unconnected pipelines: something has to combine the verdicts and own the decision. Two other parallel failures are worth recognizing. A hidden dependency between branches makes the concurrent result differ from the sequential one, often intermittently, because the independence the pattern relies on was never real. And workers writing to one shared output clobber each other in a last-writer-wins race; give each its own output location and make merging an explicit orchestrator step, rather than serializing the work and losing the parallelism.",
        { warn:"Re-running workers until they agree manufactures consensus. It produces more opinions without a rule for choosing among them." },
        "When an input is larger than the context window, splitting it across several messages in one conversation does not help, because they all land in the same window. The standard shape is hierarchical: chunk the input, summarize each chunk independently, then summarize the summaries. It is parallelization followed by a reduce step."
      ]},
    { h:"Agent or workflow",
      body:[
        "Agency buys one thing: the ability to handle a path you cannot enumerate in advance. It costs predictability, latency, token spend and debuggability. So the starting point is the simplest construct that works. A well-defined task that one pass can complete wants a single good prompt; a known sequence wants a fixed workflow; an agentic loop is justified only when a fixed path demonstrably cannot express the task.",
        { key:"Use the simplest construct that works. Add agency only when the path genuinely cannot be decided in advance." },
        "That makes higher output quality an insufficient defense of a costly agent on its own. If a fixed sequence could have reached the same answer, the workflow gets there more cheaply and predictably. The signals that an existing agent should become a workflow are behavioral: every run follows the same tool sequence in practice, cost per run swings widely with no quality difference, and diagnosing a failure means reading a long trace to find where it diverged. Needing several tools is not one of them, because a workflow calls tools in a defined order just as well.",
        "Latency in an agentic feature is dominated by sequential round trips, so the first lever is removing false dependencies and running independent steps concurrently; token ceilings and window size do not change the number of turns. And when users abandon a slow but correct answer, the problem may be perceived wait rather than total time: showing work progressively, in stages or as it is produced, often fixes abandonment without touching the work itself.",
        { why:{ q:"Why isn't 'it gives better answers' enough to justify an agent?", a:"Because the comparison that matters is against the cheapest design that reaches the same answer. If the sequence is knowable, a workflow produces that answer with fixed cost and a trace you can read. The agent's extra cost is only earned when the task needs the model to choose its own path, which a fixed sequence cannot do." } }
      ]},
    { h:"Where guarantees come from",
      body:[
        "This is the most-tested idea in the domain, and it recurs almost verbatim in Domain 3. Prompts, memory files, and examples <em>shape</em> behavior: they shift probabilities. Permissions, hooks, and tool design <em>enforce</em> it: they run in code regardless of what the model decides.",
        { key:"Any question containing <strong>'guarantee', 'must never', 'always', or 'even if'</strong> is pointing at the enforcement layer. A prompt-based answer is wrong by construction." },
        "The inverse signal is just as useful. If a scenario says a control works 'most of the time', 'usually', or 'sometimes fails', that is a probabilistic mechanism being asked to do a deterministic job — and the fix is to move the control, not to word it more forcefully.",
        "The corollary matters too, and it's where careful candidates over-correct. Hooks fire per-tool-call, which makes them right for gating an individual call's input or output. Loop-level state like an iteration count doesn't naturally live there — tracking 'how many iterations has this session run' from inside a per-call hook means threading external state in, which is more awkward than simply checking it in the orchestration code where that state already exists.",
        { key:"Before reaching for a hook, ask what <strong>layer the state lives at</strong>: per-tool-call (hook) or across the whole loop (your code). 'Hooks are deterministic' is true but doesn't make them the answer to everything deterministic." },
        { why:{ q:"Why can't a sufficiently strong prompt be a guarantee?",
          a:"Because the model samples from a distribution. A well-written instruction might be followed 999 times in 1000, which feels like certainty in testing and is not certainty at all — and the failing case tends to arrive under unusual conditions, which is exactly when the stakes are highest. Enforcement mechanisms don't have a failure rate in this sense: a permission rule that denies a tool call denies it every time, because the decision happens in code before the model's output is acted on." } }
      ]},
    { h:"Side effects, retries, and forks",
      body:[
        "When an operation changes the world — a payment, an email, a deployment, a deletion — and the architecture involves retries, forks, or parallel branches, the robust answer is almost always idempotency rather than sequencing.",
        "The tempting answer is to reorder: fork after the confirmation, retry only after checking state. It feels like it addresses the problem. But a forked branch inherits a <em>copy</em> of that state and can still misread it, second-guess it, or decide the confirmation was stale. Reordering changes what a branch starts from; it does not remove the branch's ability to act again.",
        { key:"<strong>Side effects + retries, forks, or parallelism → idempotency key.</strong> Reordering changes starting state; idempotency makes repetition safe regardless of order." },
        { why:{ q:"How does an idempotency key actually prevent the double charge?",
          a:"The client generates a unique key for the logical operation and sends it with the request. The server records it alongside the result. If a second request arrives with the same key — whether from a retry after a lost response, a forked branch, or a duplicate execution — the server recognizes it and returns the original outcome instead of performing the work again. The guarantee lives at the resource that owns the side effect, which is the only place that can see all the attempts." } },
        { exam:"This generalizes beyond payments. Any scenario pairing an irreversible action with concurrency or retry is testing the same instinct, and the reordering answer will always be present as a plausible distractor." },
        "Idempotency makes a repeated step safe; it does not answer what happens when a sequence stops halfway. A multi-step process that writes to the world, such as holding a seat and then charging a card, needs its partial-failure path defined in the design. Either a compensating action undoes the earlier steps (release the hold), or the remainder is queued to be completed later. Retrying the failed step may be right for a transient error but leaves the earlier writes orphaned if it does not succeed, and restarting from the top abandons them rather than cleaning them up.",
        { key:"Side effects across several steps need a defined recovery path: compensate what was written, or complete it later. Otherwise a partial run leaves state nobody owns." }
      ]},
    { h:"Failure inside the loop",
      body:[
        "A crashed subagent or a failing tool should come back as a structured result — a success flag, an error category, a human-readable description — not an exception that breaks the loop, and not an empty string that is indistinguishable from a legitimately empty answer.",
        "Two things follow. The model can reason about what happened and recover, choosing a different approach or reporting the problem coherently. And your control flow stays in one place rather than scattering across exception handlers at every call site.",
        { key:"Package failures as <strong>structured tool results</strong>, not exceptions and not empty strings. The loop continues; the model gets something it can act on." },
        "Write error messages for a reader who will act on them. 'Rate limit exceeded, retry after 60 seconds' lets the model wait appropriately. 'Error' does not. The error text is part of your interface with the model, not a log line.",
        { why:{ q:"Why is an empty string worse than an explicit error?",
          a:"Because it's ambiguous in a way that produces confident wrong behavior. A search that returns nothing because the service was down and a search that returns nothing because there were genuinely no matches look identical, and the model will usually treat the second interpretation as true — reporting 'no results found' when the real answer is 'we don't know'. An explicit error flag removes the ambiguity." } },
        "Not every failure should reach the model. A flaky upstream that fails transiently is an implementation detail of the tool, so retry it inside the tool, with backoff, where it is invisible to the model and deterministic. Asking the model to notice failures and retry spends turns, is unreliable, and fills the conversation with error handling. What the model should see is a failure that survives those retries, described well enough to act on.",
        "The same split answers requests for an agent that 'heals itself' from any error. Some errors are recoverable and some are not: a permission failure or a malformed request fails identically every time. Classify which errors have a recovery, handle those, and escalate the rest. A catch-all retry wrapper or a higher iteration cap turns permanent failures into expensive loops.",
        { key:"Transient failures: retry inside the tool. Permanent failures: report them and escalate. Never loop on an error that cannot clear." },
        "Watch for the loop that makes the same call with the same arguments and gets the same result. It means the result is not registering as progress, often because it is ambiguously empty, badly shaped, or does not answer what was asked. Detect the repeat in the orchestration code and break out or inject guidance, then fix the underlying cause by improving what the tool returns; left alone it burns the whole iteration budget."
      ]},
    { h:"Bounding the loop",
      body:[
        "Any loop whose exit depends on a model judgment needs a bound, and the bound is a design decision, not just a cost guard. Reaching the cap is a state the system enters, so the design must say what happens there: what is returned, what is persisted, and whether a person is notified. The same holds when decomposition is dynamic and each finding can spawn further investigations: give the generated work a termination condition, such as a depth limit, a budget, or a test for when the question is answered, or discovery can expand indefinitely.",
        "An iteration cap alone bounds the wrong thing, because a single iteration can be arbitrarily expensive; one turn that reads a large document can cost more than ten small ones. Pair it with a spend budget, both enforced in your code. The inverse diagnosis follows: when cost per run varies by an order of magnitude with no difference in output quality, look at iteration counts first. Some runs are going round the loop far more than others without improving the result, while tier, caching and the output ceiling shift cost by a consistent factor.",
        { key:"Cap iterations and cap spend, and define the outcome at each limit. A cap with no defined outcome leaves the system's behavior at the limit undefined." },
        "Stopping early is also a defined state. When a timeout fires with some workers finished, return the completed work clearly marked as partial and record which subtasks did not finish; discarding it wastes what succeeded, waiting defeats the timeout, and filling the gaps with a guess produces output nobody can tell from a complete answer. When a user cancels a long run, persist what finished, record where it stopped, and report both. Blanket rollback is wrong where completed actions were legitimate and irreversible.",
        "These global concerns are the orchestrator's job, not a subagent's. Deciding how results are combined, enforcing the overall budget and deadline, and handling a subtask that fails or times out all require a view of the whole run, which only the orchestrator has. Executing the tool calls for a subtask is what the subagent is for."
      ]},
    { h:"Context isolation and subagents",
      body:[
        "Subagents exist primarily for context isolation. A subagent works in its own window and returns only a summary, so verbose search output, file dumps, and log tails never reach the parent conversation. That protects the main thread from the saturation covered in Domain 5.",
        { key:"Subagents buy <strong>context isolation</strong>, not speed or cheapness. A single subagent adds overhead; several fanned out concurrently can help wall-clock time." },
        "Emitting several spawn calls in one response fans them out concurrently; issuing them across separate turns runs them one at a time. When tasks are independent, that difference is the difference between parallel and serial execution.",
        "Scope each subagent's tools to what its job requires. A read-only research agent holding write access is a blast-radius problem waiting for a confused run or a prompt injection — and it's the same least-privilege reasoning that appears in the Developer exam's security domain.",
        { exam:"If a coordinator 'can't spawn subagents at all', check whether its allowed-tools list includes the delegation tool. Spawning is itself a tool call, so omitting it removes the capability entirely." }
      ]},
    { h:"Briefing and wiring subagents",
      body:[
        "Context isolation cuts both ways. A subagent starts with a fresh context: it does not see the coordinator's conversation, and it does not receive the coordinator's system prompt. It gets its own definition's prompt, the prompt string written for this dispatch, and basic environment context such as the project's CLAUDE.md files; the Agent tool's prompt string is the only thing passed from coordinator to subagent. So 'research the competitors we agreed on' refers to nothing it can see, and a rule that lives only in the coordinator's system prompt, such as when an amount may be quoted, does not govern the subagent at all. Every finding, constraint and identifier the task depends on has to be written into the handoff or the subagent's definition.",
        { key:"The dispatch prompt is the subagent's whole world. If the task needs a fact or a rule, put it there." },
        "Complete does not mean everything. Passing the coordinator's entire history spends tokens and buries the relevant facts among irrelevant ones; passing a bare ID forces the subagent to rebuild facts the coordinator already gathered, and rebuilt facts may differ if the world moved in between. Pass the findings and structured data the specific task rests on, with their metadata: sources, when each value was read, and any confidence or conflict flags already attached. A subagent that keeps coming back to ask which figure to use, or returns something confident and generic, was given an incomplete brief.",
        "Brief the goal, not the procedure. A rigid step list breaks the first time a step does not pan out, and a one-line goal invites scope creep. The working middle states the objective, its scope limits, the quality bar and what done looks like, and requires a structured report back: what was checked, what was found with sources, and what remains open. That lets the subagent adapt while the coordinator keeps enough visibility to evaluate the work or delegate it again.",
        "Treat the boundary between agents as a contract. When two components each pass in isolation but the combined output is inconsistent, look first at what one promises to emit and the other expects. An unexpected result from a subagent, even a useful one, says the same thing: the interface was never pinned down, so tighten what the orchestrator will accept rather than narrowing permissions or merging the agents. This is also what separates the two units of delegation: a tool performs one specified operation, while a subagent is given an objective and decides how to pursue it within its own context. Both run on your side and both are requested by the model.",
        { warn:"Passing the full conversation to fix an incomplete handoff swaps one failure for another. Completeness is measured against the task, not against the coordinator's context." },
        "The wiring has its own failure modes, and they look like the subagent being ignored. In the Agent SDK, each subagent is configured through its own <code>AgentDefinition</code>: a description, a system prompt, and a tools list that genuinely restricts what it can call. The <code>description</code> is what the coordinator matches work against when deciding whether to delegate, so a description like 'helper agent' gives it nothing to match and the coordinator does the work itself. The spawn tool is named <code>Agent</code> in current Claude Code and the Agent SDK; it was formerly <code>Task</code>, and <code>Task</code> still works as an alias, so older material and questions may use either name.",
        { table:[["Symptom", "Check"], ["Coordinator never spawns anything", "Whether the spawn tool is in its allowed tools"], ["Defined subagent never chosen", "Whether its description says what it is for"], ["Spawned subagent returns without acting", "Whether its tools list includes what its role needs"], ["New definition never appears", "Frontmatter validity and a duplicate <code>name</code> field, e.g. from a copied file"], ["Edited file has no effect (SDK)", "A programmatic agent of the same name passed to <code>query()</code>, which takes precedence"], ["Subagents never spawn their own", "<code>CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH</code>: default three layers, <code>1</code> turns nesting off"]] },
        "Subagents are identified by the name in their frontmatter, not by the filename, so a copied file that keeps the original name collides with it. Claude Code watches its agent directories and picks up new or edited files within seconds, but a directory created partway through a session may not be watched on older versions, and a restart is the documented fix when a definition still does not appear."
      ]},
    { h:"State that outlives a single run",
      body:[
        "Long-running agents need to survive restarts. Anything you cannot reconstruct must be externalized: the conversation state needed to continue, progress markers for completed work, and crucially which side-effecting operations already fired so they aren't repeated.",
        "The model's internal reasoning from earlier turns is <em>not</em> recoverable or re-injectable. That is precisely why decisions that matter should be written into durable state as they're made rather than left implicit in reasoning the next run won't have.",
        { key:"Externalize what you can't rebuild: conversation state, progress markers, and completed side effects. Reasoning is not durable — <strong>write down decisions, not just results</strong>." },
        { warn:"Conversation history is append-only, so a superseded fact stays visible alongside its correction and the model may act on either. Where a value can change mid-run, keep a single current answer in external state rather than relying on the latest mention winning." },
        "How prior state is reintroduced matters as much as what is stored. Replay earlier findings as user turns and they read like live instructions, so the resumed agent may act on them again and duplicate writes. Inject them as context that says what is already done. And spend the resume budget on conclusions rather than narration: the conclusions reached, the files or sources they rest on, and the questions still open serve the next session far better than a full tool-call log or a closing summary written for a human.",
        { key:"Resume from state, not from a replay. Store conclusions, their provenance, and open questions." }
      ]},
    { h:"Humans in the loop and the record of what happened",
      body:[
        "Escalation to a person should rest on objective conditions: the user explicitly asks for a human, the request falls outside the agent's defined scope, or the available tools have been exhausted without resolving it. An inferred emotional state such as apparent frustration is not a reliable trigger; building escalation on sentiment produces false positives and inconsistent behavior.",
        "When the agent does hand off, the human usually has no view of the conversation that led there. A structured handoff states what the agent could not resolve and why, and recommends the next action, so the person can act immediately. A verbatim transcript makes them reconstruct the case, and a self-reported confidence number tells them nothing about the situation.",
        "Approval gates cost latency, so place them where the consequence justifies it: the action cannot be undone, it affects someone outside the organization running the agent, or a wrong decision is expensive relative to a human review. The size of the agent's toolset is not a reason. Where a process carries several required sign-offs, those requirements shape the architecture: a design approval before work starts and a sign-off on the final change call for distinct phases with a human gate at each, not one review at the end. The gate itself must live in the execution path, as covered under guarantees.",
        { key:"Escalate on objective triggers; hand off with root cause and a recommended action; gate actions by irreversibility, external impact, and cost of error." },
        "The record of what an agent did has to come from the layer that executes, not from the model. A model asked to log its own actions can omit, misdescribe or invent entries, which is exactly the failure an audit exists to catch, and its closing summary is its account rather than evidence. Record in the execution layer, where every call passes through code you control. To explain a decision after the fact you need what the model actually saw and what each tool returned: every request sent, every tool call with its arguments, and every result. Final outputs, iteration counts, token totals and raw process logs say that something happened without saying why, and replaying the input produces a new run rather than reconstructing the old one.",
        { warn:"An agent that works in testing and degrades on real traffic, with nothing changed, most often means the test inputs were not representative. Real users send messier, longer, broader input than a clean test set." }
      ]}
  ],
  confusions:[
    { a:"Parallelization", b:"Orchestrator–worker", split:"Who decides the subtasks — you in advance, or a coordinator at runtime." },
    { a:"Prompt chaining", b:"Evaluator–optimizer", split:"Whether output ever loops back for another attempt." },
    { a:"Hook (per-tool-call)", b:"Orchestration code (whole-loop)", split:"What layer the state naturally lives at." },
    { a:"Reordering a fork", b:"Idempotency", split:"Reordering changes starting state; idempotency makes repeats safe." }
  ],
  checks:[
    { q:"Name all seven stop_reason values and what each means for your loop.",
      a:"end_turn — finished naturally, return the answer and exit. tool_use — execute the requested tools, append results, continue. max_tokens — output ceiling hit mid-generation, don't trust partial output; raise the ceiling or continue. stop_sequence — a custom stop sequence fired, handle per your convention. pause_turn — a long server-side operation paused, send the turn back to resume. refusal — model declined, surface it, don't retry blindly. model_context_window_exceeded — output filled the window, treat as truncated; compact or start fresh." },
    { q:"Given 'draft, critique, repeat until it passes' — which pattern, and why not the other four?",
      a:"Evaluator–optimizer, because output loops back for another attempt until it passes — 'until' is the giveaway. Prompt chaining only moves forward and can't revisit the draft; parallelization needs independent tasks, which a critique of the draft isn't; orchestrator–worker is single-pass with workers that don't judge each other; routing classifies once and dispatches, with no loop-back." },
    { q:"A control 'usually' prevents something. What does that tell you about where it lives?",
      a:"It lives in the shaping layer — a prompt, memory file or example that shifts probabilities rather than enforcing. A probabilistic mechanism is being asked to do a deterministic job, so the fix is to move the control into the enforcement layer (permissions, hooks, tool design), not to word the instruction more forcefully." },
    { q:"Why doesn't forking after a confirmation prevent a double charge?",
      a:"Because a forked branch inherits a copy of the state and can still misread it, second-guess it, or decide the confirmation was stale. Reordering changes what a branch starts from, not its ability to act again. An idempotency key makes repeats safe: the resource that owns the side effect recognizes the duplicate key and returns the original result instead of charging again." }
  ]
},

/* ===================== CCAR-F D2 — Tool Design & MCP (18%) =============== */
{ exam:"CCAR-F", d:"d2", mins:24,
  big:"The tool description is the routing signal, and MCP is a distribution protocol. Most wrong answers in this domain come from confusing adjacent layers.",
  sections:[
    { h:"Anatomy, and the direction trap",
      body:[
        "A tool definition is what you send; a tool_use block is what comes back. They share a field, which is precisely why they get cross-wired under exam pressure.",
        { table:[
          ["","Direction","Fields"],
          ["Tool definition","You → model","name, description, input_schema"],
          ["tool_use block","Model → you","<code>id</code>, <code>type</code>, <code>name</code>, <code>input</code>"]
        ]},
        { key:"Read the question for <strong>direction</strong>. 'What does a tool definition require' and 'what fields does a tool call have' look alike and have different answers." },
        "The <code>input_schema</code> is ordinary JSON Schema: a type, properties, and a required list. It serves double duty — it tells the model what arguments to produce, and it's the contract your executor can validate against before doing anything.",
        { warn:"If a field is genuinely required by the operation, mark it required in the schema. An optional field will sometimes be omitted, and your tool then has to handle the gap at runtime — usually by returning an error that costs a full round trip to recover from." }
      ]},
    { h:"Descriptions do the routing",
      body:[
        "The model selects a tool mainly by reading its description; the name helps, but it is a weak signal on its own. A tool called <code>search</code> with a vague description loses to a tool called <code>q7_lookup</code> with a precise one. When routing is wrong, rewriting the description is the first fix — every time.",
        { key:"Misrouting → <strong>rewrite the description first</strong>. It is the primary routing signal and the cheapest thing to change." },
        "A strong description covers five things: what the tool does, when to use it, when <em>not</em> to (especially versus a similar tool), what it returns, and its limits. The when-NOT clause does disproportionate work when several tools overlap, because it's the only part that actively pushes the model away.",
        { warn:"Three tempting non-fixes. Raising temperature adds randomness to an already-wrong decision. Adding more tools increases overlap and makes routing harder. Switching to <code>tool_choice: any</code> forces a call without improving which one gets picked." },
        "At scale the problem changes shape. Past roughly a few dozen tools, even good descriptions compete for attention, and three structural techniques help: namespace names so similar tools from different servers are distinguishable, consolidate near-duplicate operations behind a single tool with an action parameter, and defer loading so only relevant descriptions enter the decision for a given query.",
        { key:"At scale: <strong>namespace, consolidate, defer-load</strong>. Note what's absent from that list — temperature and adding tools." },
        { why:{ q:"Why does consolidating beat adding a routing tool?",
          a:"A routing tool adds a decision rather than removing one — the model still has to choose correctly, just one level earlier, and now there's an extra call in the loop. Consolidation removes the choice entirely: two confusable tools become one tool with an explicit mode parameter, and the parameter value is documented in the schema where it can't be misread as something else. If two tools are similar enough to confuse a careful reader, they'll confuse the model." } },
        "Two corollaries follow from the fact that selection is a reading of the definitions. First, <strong>position in the tools array is not a selection lever</strong>. Listing a preferred tool first, or an essential first step first, is not a way to control which tool is picked or which runs first: the definitions decide selection, and an ordering guarantee has to come from the request itself, as the next section shows. Second, a description wins on <em>clarity</em>, not length. A one-line description that restates the tool's name gives the model nothing to decide with, but the cure is not an exhaustive wall of prose: dense paragraphs bury the trigger conditions the model needs and are paid for in tokens on every request. Aim for the five elements above, stated plainly, with input formats and an example query where tools accept similar inputs.",
        "Keep the description and the schema doing different jobs. The <code>input_schema</code> constrains the <em>shape</em> of a call — types, permitted values, which fields are required. The description governs <em>whether</em> the call is made at all — when to use the tool and when a neighbor is the better choice. Selection guidance has nowhere else to live, so it belongs in the description.",
        { warn:"A system-prompt rule or a block of few-shot examples saying 'use tool X for order questions' is a probabilistic patch over a description that could simply say so. The description is read at the moment of decision; a prompt instruction has to be remembered. Fix the description first." }
      ]},
    { h:"How many tools each agent sees",
      body:[
        "Description quality is the mechanism of routing, but candidate count multiplies the difficulty. Every extra tool is another way to confuse one for another, so accuracy declines gradually as a catalog grows — there is no hard cliff at a particular number, and it is not a capacity problem: forty descriptions fit easily in the window. The difficulty is the choice, not the storage, so a bigger context window does nothing.",
        "Once descriptions are already clear and errors persist, the remaining variable is how many candidates each agent chooses among. The structural fix is to <strong>scope each agent to the tools its role needs</strong> — a handful rather than the whole catalog. The exam guide contrasts an agent holding 18 tools with a workable four or five. Splitting a broad agent into role-specific subagents, each with its own small set, reduces decision complexity directly, and it also removes out-of-role calls: a summarizer that holds no search tool cannot wander off and search.",
        "Strict scoping has a cost when one role frequently needs a small piece of another's capability. If most of those needs are simple — a quick fact check during synthesis, say — give that agent one <strong>narrowly scoped cross-role tool</strong> for the common case, and keep routing the genuinely hard cases through the coordinator. The fast path gets faster without dissolving the role boundary, which handing over the other agent's full toolset would do.",
        { table:[["Situation", "Right move", "Why the tempting alternative fails"], ["Two tools genuinely overlap or have blurred boundaries", "Consolidate behind one tool with a mode parameter", "Keeping both leaves a choice a careful reader would get wrong"], ["Tools are distinct and each well described, but there are many of them", "Scope per role; split into subagents", "Merging distinct tools makes each vaguer and hides the same decisions inside a parameter"], ["A router is proposed to pick among the full catalog", "Scope instead", "The router faces the same N-way choice and adds a hop"]] },
        { key:"Consolidate only what genuinely overlaps. Distinct tools with clear purposes stay separate; if there are too many of them, scope which ones each agent sees." },
        "Namespacing and pruning keep a growing catalog honest. When two servers each expose a tool with the same name but different behavior, the agent can end up calling one implementation while the prompt author and the operator are reasoning about the other. Prefixing names by service removes that ambiguity, which is why some clients do it for you: Claude Code exposes MCP tools as <code>mcp__server__tool</code>. Likewise, a tool nobody calls any more should be removed rather than left defined: keeping every tool available on every request spends context on definitions that will not be used and widens the choice the model must make."
      ]},
    { h:"tool_choice",
      body:[
        { table:[
          ["Value","Behavior","Guarantees","Typical use"],
          ["auto","Model decides; may return text","Nothing","Default conversational agent"],
          ["any","Must call some tool, model picks","A call happens","Every turn must act"],
          ["tool (named)","Must call that specific tool","Which tool, so the schema","Structured extraction"],
          ["none","No tools at all","No call","Temporarily disable tools"]
        ]},
        { key:"<code>any</code> guarantees <strong>presence</strong>; the named form guarantees <strong>shape</strong>. For output pinned to one schema, only the named form will do." },
        "With several tools available, <code>any</code> leaves the output shape open — the model satisfies the constraint by calling anything. That's fine when the requirement is 'act, don't chat' and wrong when the requirement is 'produce this record'.",
        { exam:"Forcing a tool also suppresses the natural-language text that would otherwise precede a call, which matters if your UI expects a sentence of explanation alongside the action." },
        { warn:"In current practice this is narrowing: the newest models reject <code>any</code> and the named form with a 400, and manual extended thinking rejects them too. The documented replacements are <code>auto</code> with <strong>strict tool use</strong> for schema-valid inputs, or <strong>structured outputs</strong> for a fixed JSON response. The exam guide still tests the four values above, so learn the table — but do not write new code against forced tool use without checking the model." },
        "<code>tool_choice</code> is set <strong>per request</strong>, not per conversation, and that is what makes ordering guarantees possible. When a pipeline must run one tool before anything else — extract metadata, then choose a detail extractor — force the named tool on the first request, then send the next request with <code>any</code> or <code>auto</code> so the model can choose freely. (This relies on forced tool use, so per the warning above it holds only on models that accept it; check the model before building a pipeline on it.) Forcing the tool on every turn would block the later steps; leaving <code>any</code> on throughout guarantees a call but not which one comes first; and reordering the tools array enforces nothing.",
        { key:"Guarantee the mandatory step by forcing it on that one request; relax tool_choice on the requests that follow." }
      ]},
    { h:"MCP's three layers",
      body:[
        "MCP solves a duplication problem: implement tools once in a server, and many clients connect to it. Update the server and every client picks up the change on reconnect, rather than needing a change in each application.",
        { key:"Reach for MCP when the <strong>same tools serve multiple clients</strong>. For tools used by one app, inline definitions are simpler." },
        "The protocol stacks three same-shaped 'pair of two' facts, and swapping them is the classic error:",
        { table:[
          ["Layer","Values","What it answers"],
          ["Transports","stdio, Streamable HTTP","How bytes physically move"],
          ["Message format","JSON-RPC 2.0, UTF-8","How messages are structured on arrival"],
          ["Primitives","Tools, Resources (+ Prompts)","What's exposed to clients"]
        ]},
        { key:"When a question names a layer, <strong>confirm which one</strong> before answering. A correct fact from the adjacent layer is the most common wrong answer here." },
        { warn:"WebSocket is not one of the MCP specification's standard transports, although some clients, Claude Code among them, support it as an extra. SSE is folded into Streamable HTTP rather than existing as a separate third option — both appear as distractors." },
        "Choosing between the two transports follows from where the server runs. <strong>stdio</strong> suits a server launched as a local process beside the client: the two talk over standard input and output with no network hop. <strong>Streamable HTTP</strong> is the specification's transport for a server reached over the network, such as a hosted service; it replaces the older HTTP-plus-SSE transport. A remote service has no local process to pipe to, and putting HTTP in front of a local child process adds setup for nothing.",
        "The third primitive deserves more than a mention. <strong>Prompts</strong> are reusable, parameterized templates that a server publishes and a client surfaces for a user to invoke — the way to ship a prewritten workflow kickoff with placeholders. They are neither actions (Tools) nor read-only context (Resources). Do not confuse them with <strong>sampling</strong>, which runs the other way: a server asking the client's model for a completion.",
        "Because a server is a separate process, often run by another team, it is an <strong>operational dependency</strong> and its absence is a state your design must cover. Decide in advance which capabilities degrade when it is unreachable, what the user is told, and whether the run can continue without it. Retrying forever hangs the run; failing the whole run immediately throws away work that never needed that server."
      ]},
    { h:"Tools versus Resources, and access control",
      body:[
        "A Tool is model-invoked and may have side effects. A Resource is client-controlled, read-only, and URI-addressed. The distinction is about control and consequence, and it's decided by whoever builds the server.",
        "This produces a favorite trap. Asked how to get read-only access to a server that also exposes a destructive tool, the wrong answer is 'reclassify it as a Resource'. A consuming client cannot retroactively change what a server's operation <em>is</em> — that classification describes the operation, it doesn't constrain it from outside.",
        { key:"Restricting an existing server means <strong>client-side allowlist or denylist</strong> on the connection — never reclassifying its primitives." },
        "The diagnostic question: am I changing what the tool fundamentally is, or choosing which existing tools I'm willing to expose? Reclassification-style answers are a red flag whenever the scenario is really about access control.",
        { warn:"Secrets referenced in shared or committed configuration go by environment-variable name, never as literal values — the same rule that appears in the Developer exam's security domain." },
        "The distinction also has a practical payoff when you are the one building the server. Content the agent needs to <em>know about</em> — a dataset catalog, a documentation index, table schemas, project and workflow lists that change rarely — maps naturally to Resources. Operations that take input and run on demand — a query, a state transition, a ticket submission — map to Tools. Most servers expose both side by side; adding a Resource does not replace or deprecate the Tools.",
        "The main benefit of exposing a catalog as a Resource is <strong>upfront visibility</strong>. Without it, agents spend the first several calls of every session on exploratory <code>list_*</code> and <code>search_*</code> calls just to learn what exists. Caching those calls makes the exploration cheaper but still requires it; a single list-everything tool is still a call the agent must know to make; pasting the catalog into the system prompt goes stale and costs tokens every session.",
        { key:"Stable content to read → Resource (visible upfront, no discovery calls). Action with inputs → Tool." },
        "Keep two levers apart. A client-side allowlist is how a <em>consumer</em> chooses which of a server's tools its own agent is offered — the right answer when you want a read-only assistant against someone else's server. But <strong>authorization</strong> — whether this caller may perform this operation at all — must be enforced on the <strong>server</strong>, because the server executes the code and is the only place a check cannot be bypassed. Client exposure, tool descriptions and prompt instructions shape what is likely to be attempted, not what is possible.",
        "The same least-privilege thinking applies to tool design generally. Grant each tool only the access it needs, keep read operations in separate tools from those that write or delete, validate arguments on the server rather than trusting what the model produced, and do not hand an agent a destructive capability its use case never needs: removal is the one control that cannot be talked around, where a confirmation prompt or an audit log only compensates or detects.",
        { warn:"An integration that works in development and fails in production with permission errors almost always points at the identity making the call. Development credentials tend to be broad; the production service account is scoped more narrowly. Rate limiting shows up as 429s, and neither a tool definition nor a model version produces a permission failure." }
      ]},
    { h:"Configuring MCP servers in Claude Code",
      body:[
        "Claude Code stores an MCP server at one of three scopes, and choosing the scope is choosing who gets it.",
        { table:[["Scope", "Stored in", "Applies to", "Shared with team"], ["Local (the default)", "<code>~/.claude.json</code>", "Current project, you only", "No"], ["Project", "<code>.mcp.json</code> at the project root", "Everyone who clones the repo", "Yes, via version control"], ["User", "<code>~/.claude.json</code>", "All your projects", "No"]] },
        "A team that wants one server configuration everyone gets on clone uses project scope. Per-person credentials stay out of the file through environment-variable expansion: write <code>${GITHUB_TOKEN}</code> (or <code>${VAR:-default}</code>) in <code>.mcp.json</code>, and each developer sets the variable locally. That one arrangement meets all three usual goals at once — shared on clone, individual identity, nothing secret committed. A committed shared token fails the last two; per-developer user-scope entries share nothing and drift; a blank field for each person to fill in turns a tracked file into a source of accidental commits.",
        "When the same server name is defined at more than one scope, Claude Code connects once, using the highest-precedence definition in full — fields are not merged. The order is <strong>local, then project, then user</strong>. So a developer who once added a same-named server at the default local scope keeps seeing his old tool list even after the team updates <code>.mcp.json</code>: his entry shadows theirs. Remove the stale local entry; copying the team's entry to user scope would still lose to it.",
        { key:"Precedence for same-named MCP servers: local → project → user. A forgotten local entry silently overrides the team's." },
        "When a correctly configured server's tools do not reach the agent, the first diagnostic is <code>/mcp</code>. It shows whether each server is connected and which tools it is advertising, separating a connection or discovery failure from a configuration error before you start rewriting files or restarting things."
      ]},
    { h:"Returning results",
      body:[
        "All tool_result blocks for parallel calls go back in ONE user message, results first, each carrying the matching <code>tool_use_id</code>.",
        { key:"Parallel results: <strong>one message, results first, IDs matched</strong>. Inserting a message between the call and its results, or putting text before the results, produces a 400. Splitting the results across separate user messages teaches the model to stop calling tools in parallel." },
        "Failures return a tool_result flagged as an error with a structured, instructive body. 'Rate limit exceeded, retry after 60 seconds' lets the model act correctly; 'error' does not.",
        { key:"Signal failure with <code>is_error: true</code> on the <code>tool_result</code> block, with the reason in its content. Do <strong>not</strong> let an exception escape the loop, and do not return an empty string — both leave the model with nothing to act on." },
        "A legitimately empty result is a <em>success</em>, not a failure — but say so explicitly, with a zero count or a status, rather than returning a bare empty string that looks the same as a call that silently failed. A search returning zero matches reached the source and got a real answer — retrying wastes budget and can loop indefinitely, and flagging it as an error teaches the model to distrust correct output.",
        { key:"Distinguish <strong>'the tool failed'</strong> from <strong>'the tool worked and the answer is nothing'</strong>. Only the first is retryable." },
        "Tool output is part of your context budget. A tool dumping 50,000 tokens of raw JSON on every call is a design error — return what the model needs to reason with, not everything the upstream API happened to send. Filter, paginate, or summarize on the server side.",
        { key:"Built-in tool selection is tested: <strong>Grep</strong> searches file <em>contents</em>, <strong>Glob</strong> matches file <em>paths</em>, <strong>Read/Write</strong> handle whole files, <strong>Edit</strong> makes targeted changes via unique text match." },
        { warn:"When Edit fails because the anchor text isn't unique, the fallback is Read then Write. Build codebase understanding incrementally — Grep for entry points, then Read to follow imports — rather than reading everything upfront." },
        { why:{ q:"Why not just let the model ignore the extra data?",
          a:"It can't ignore what it has to read. Every token in that payload consumes context the conversation needs for actual work, costs input charges on the call, and competes for the model's attention with the parts that matter. In a long agentic loop where the tool is called repeatedly, oversized results are usually the single largest contributor to the saturation covered in Domain 5." } },
        "The one-message rule for parallel results is structural, not a performance tweak. The conversation alternates turns: a single assistant turn containing several <code>tool_use</code> blocks is answered by a single user turn containing a matching <code>tool_result</code> for every one of them, including any that failed. Putting another message between the call and its results, or text ahead of the results, is rejected with a 400. Sending each result in its own user message is a quieter failure: the history now shows calls answered one at a time, and the model learns to stop making parallel calls.",
        "An error body is most useful when it tells the agent which kind of failure occurred, because the four kinds call for four different responses:",
        { table:[["Category", "Example", "Retryable?", "What the agent should do"], ["Transient", "Timeout, service unavailable", "Yes", "Retry the same call, with backoff"], ["Validation", "Malformed or missing input", "Not as is", "Fix the input, then retry"], ["Business", "Request breaks a policy rule", "No", "Explain the rule or escalate"], ["Permission", "Caller lacks access, expired token", "No", "Re-authenticate or escalate"]] },
        "Return the category with an explicit <code>isRetryable</code> flag. A single error string — 'OCR failed', or a bare boolean — collapses those cases, so the agent either wastes retries on failures that can never succeed or gives up on timeouts that would have cleared. A raw status code still needs interpreting, and prose written for a support engineer gives the agent nothing to branch on.",
        { key:"Structured error = category + isRetryable + a specific message. Only transient failures are the retry case." },
        "A missing required input is a validation failure the agent can recover from, provided the tool names exactly what is missing — then the agent can ask the user. Substituting a default or inferring a value from the conversation produces a confident answer to the wrong question, and an empty result hides the cause entirely.",
        "Make successful results self-describing too. If an agent misreads an empty list as a failure, return the outcome alongside the data — a count, or an explicit status — rather than flagging the empty search as an error or adding a prompt rule. If data may come from a cache, include its age so the model can judge whether it is fresh enough; suppressing cached results discards usable data, and erroring on stale entries misrepresents a successful call.",
        "Keep results proportionate to the need. When an agent usually wants one or two fields from each record, let the caller name the fields it wants and default to a minimal set; that keeps the payload lean without losing access to the rest. Splitting into one tool per field multiplies the catalog, and telling the model to 'ask for less' does nothing unless the tool accepts such a parameter.",
        "Any property a downstream step depends on — a stable sort order, a fixed set of fields — belongs in the tool's contract, where it holds every time. Asking the model to sort makes correctness depend on it remembering, and a second sorting tool adds a call and a selection decision for something the first tool should have guaranteed.",
        "Some operations outlive a reasonable turn. When a tool takes a minute or more, have it <strong>return a handle immediately</strong> and give the agent a way to poll for the result, so the wait is explicit and cancellable rather than holding the loop open. Raising the timeout only defers the problem.",
        "Bash completes the built-in set, and its job is different in kind: it <em>executes</em>. Running the test suite, a build, or a migration is an action, so Bash is the right tool when you need the current runtime result — reading assertions or an old CI log cannot tell you whether the tests pass now. For finding and reading files, prefer the purpose-built tools over their shell equivalents (<code>find</code>, <code>grep</code>, <code>cat</code>). Each built-in call is a scoped operation, whereas routing everything through Bash forces the permission configuration to allow broad shell access — and a wrapper that only permits those three commands simply rebuilds the built-ins while still needing the shell.",
        { key:"Glob, Grep, Read for discovery and retrieval; Bash for executing something that has no built-in equivalent." }
      ]},
    { h:"Changing a tool without breaking its callers",
      body:[
        "A tool's name and schema are a contract that agents, prompts and other teams already depend on, so change it the way you would change any API: widen before you narrow. To add a field that must eventually be required, add it first as optional with a defined default, migrate the callers, and only then tighten it to required. Making it required immediately breaks every existing call at once; creating a parallel tool with the new field doubles the selection surface; accepting it forever as optional leaves the schema lying about what the tool needs.",
        "Retiring a tool follows the same shape: signal, migrate, remove. Mark it deprecated in its description so the model and maintainers see the change, move callers to the replacement, and delete it once nothing calls it. Removing it immediately, or swapping its body for a stub that returns an error, breaks callers before they have moved; leaving it in place undocumented keeps the maintenance burden while throwing away the guidance.",
        { key:"Schema and tool changes: widen, migrate, then narrow. Never break callers before they have moved." }
      ]}
  ],
  confusions:[
    { a:"Tool definition (name/description/input_schema)", b:"tool_use block (id/type/name/input)", split:"Which direction — you sending, or the model returning." },
    { a:"MCP transports", b:"MCP message format", split:"How bytes move versus how messages are structured." },
    { a:"tool_choice 'any'", b:"tool_choice named", split:"Presence of a call versus which call, and therefore the schema." },
    { a:"Reclassifying a Tool as a Resource", b:"Client-side allow/denylist", split:"Server design versus access control." },
    { a:"Tool failed", b:"Tool succeeded with an empty result", split:"Zero matches is a valid answer, not an error to retry." }
  ],
  checks:[
    { q:"Routing is wrong between two similar tools. What do you change first, and what three things do you not do?",
      a:"Rewrite the tool descriptions first — they are the primary routing signal — adding a clear when-NOT-to-use clause that contrasts the two tools. Don't raise temperature (adds randomness to a wrong decision), don't add more tools (more overlap), and don't switch to tool_choice 'any' (forces a call without improving which one is picked)." },
    { q:"You need output matching one specific schema. Which tool_choice, and why isn't 'any' enough?",
      a:"The named form — tool_choice set to that specific tool — because it guarantees which tool is called, and therefore the schema. 'any' only guarantees that some call happens; with several tools available the model can satisfy it by calling any of them, leaving the output shape open." },
    { q:"A server exposes a destructive tool and you want read-only access. What's the lever, and what's the trap?",
      a:"The lever is a client-side allowlist or denylist on the connection, choosing which of the server's existing tools you expose. The trap is 'reclassify it as a Resource': whether an operation is a Tool or a Resource is decided by whoever builds the server, and a consuming client can't retroactively change what it is." },
    { q:"Three parallel tool calls came back. Describe exactly how the results go back.",
      a:"All three tool_result blocks go back in ONE user message, with the results first and no text before them, each carrying the tool_use_id of the call it answers. Inserting a message between the call and the results, or putting text before the results, produces a 400; sending each result in its own user message teaches the model to stop making parallel calls. Any failed call is flagged is_error: true with the reason in its content." }
  ]
},

/* ===================== CCAR-F D3 — Claude Code Config (20%) ============== */
{ exam:"CCAR-F", d:"d3", mins:31,
  big:"Configuration either shapes behavior or enforces it. Knowing which mechanism does which answers most of this domain.",
  sections:[
    { h:"Shape versus enforce",
      body:[
        { table:[
          ["Shapes (probabilistic)","Enforces (deterministic)"],
          ["CLAUDE.md memory files","Hooks"],
          ["Path-scoped rules","Permission allow/deny rules"],
          ["Skills and system prompts","Tool access scoping"]
        ]},
        "Shaping mechanisms are context the model reads and usually follows. Enforcing mechanisms are code that runs regardless of what it decides. For a hard requirement — 'lint must run every time', 'this file must never be edited' — only the right column qualifies.",
        { key:"'Guarantee', 'must never', 'always', 'even if' → <strong>right column</strong>. A memory-file answer to a guarantee question is wrong by construction." },
        "Escalate in order, though, and this is where careful candidates overshoot. A clear instruction is cheap, readable, and easy to change. Hooks and permission rules are code to maintain, and an overly broad one blocks legitimate work in ways that are annoying to diagnose. Reach for enforcement when the softer approach has demonstrably failed — or immediately when the requirement is a safety guarantee, where probabilistic was never acceptable.",
        { key:"Order of escalation: <strong>clear instruction → acceptance criteria → enforcement</strong>. Simplest sufficient mechanism first." },
        { why:{ q:"Why not just enforce everything from the start?",
          a:"Enforcement has real costs. Every hook is a program that runs on a hot path and can itself fail, hang, or produce confusing output. Permission rules that are too broad block work the team legitimately needs, and the resulting failure usually surfaces as an inscrutable refusal rather than a clear message. Guidance that is followed 95% of the time is often entirely adequate for a stylistic preference, and it costs nothing to change when the preference changes." } }
      ]},
    { h:"Hooks: timing and exit codes",
      body:[
        "Hooks are the deterministic half of this domain. The two that matter most are bracketed around tool execution:",
        { table:[
          ["Event","When it fires","Can it block?"],
          ["PreToolUse","Before the tool runs","Yes — exit 2 or a deny decision"],
          ["PostToolUse","After the tool succeeded","No — the tool already ran"]
        ]},
        { key:"<strong>Only exit code 2 blocks.</strong> Exit 0 is success; every other non-zero code is a non-blocking error and the action proceeds." },
        { warn:"A hook that exits 1 on detection appears to work. It detects correctly, logs correctly, and stops nothing. This is an extremely easy bug to ship, because every part of it looks right in testing except the one behavior you wrote it for." },
        "PostToolUse exiting 2 does not undo anything. The tool already ran — the file is written, the command executed. Exit 2 there only surfaces stderr so the model can see the problem and self-correct on a subsequent turn.",
        { key:"To <strong>prevent</strong> an action, PreToolUse. PostToolUse can only react to one that already happened." },
        { exam:"A scenario describing a PostToolUse hook that 'reverts a bad edit' is testing exactly this. The edit stands." },
        "Those two are the pair that gets tested, but they are not the whole set. <strong>SessionStart</strong> fires when a session begins or resumes, which is where teams inject project context; <strong>UserPromptSubmit</strong> fires before your prompt reaches the model and can block it; <strong>Stop</strong> and <strong>SubagentStop</strong> fire when a response finishes; <strong>Notification</strong> fires when Claude needs attention; <strong>PreCompact</strong> fires before the conversation is compacted.",
        { key: "Only <strong>PreToolUse</strong> and <strong>UserPromptSubmit</strong> can prevent something from happening. The rest observe, inject context, or react after the fact." },
        "Hooks are declared as structured configuration in settings files, under a <code>hooks</code> key, not written into CLAUDE.md. That is what makes them deterministic: the harness reads the definition and runs the command, whereas text in a memory file is only something the model reads. The file a hook sits in sets its scope like any other setting: <code>~/.claude/settings.json</code> for you across projects, a committed <code>.claude/settings.json</code> for the team, <code>.claude/settings.local.json</code> for you in one project, and managed settings for the organization. A hook only runs where its file is loaded, so one defined in a local file that the CI checkout lacks never fires there.",
        "Each hook entry carries a <code>matcher</code> that decides which calls it fires on. For PreToolUse and PostToolUse the matcher is tested against the tool name: <code>Bash</code> matches one tool, <code>Edit|Write</code> matches either, and a pattern such as <code>mcp__memory__.*</code> matches every tool from one MCP server. Omit it and the hook fires on every call. Matchers are what make hooks practical: a check meant for one destructive tool doesn't have to run on every read.",
        { key:"Hooks live in settings files and are scoped to tools by a matcher. A rule written into CLAUDE.md is an instruction, not a hook." },
        "SessionStart is easy to mistake for a stronger memory file. Its real advantage is that it executes: whatever the script prints is added to the session's context, so it can inject facts computed at that moment — the current branch, open tickets, last night's failures — which a static file cannot express. What it adds is still context the model reads, not a rule it must obey, and it cannot gate the session: a SessionStart hook that exits 2 does not stop the session from starting."
      ]},
    { h:"Memory files combine, they don't override",
      body:[
        "CLAUDE.md files load broad to specific and are <strong>concatenated</strong>. All applicable files end up in context together.",
        { key:"Memory files <strong>merge</strong>. A closer file tends to win a conflict because it's read later — but that's a tendency, not a hard override." },
        "The practical consequence: contradictory guidance doesn't resolve cleanly, it just produces inconsistent behavior. The fix is removing the contradiction, not reasoning about which file should win.",
        "There are also more levels than people expect — managed/enterprise, user, project, project-local, and nested directory. 'There are three levels' and 'the closest one overrides' are both common wrong answers.",
        { key:"When a rule 'isn't working', <strong>check which files actually loaded</strong> before rewriting it. It may be at a scope that never applied." },
        { why:{ q:"Why concatenate instead of override?",
          a:"Because the levels serve different purposes rather than competing versions of the same purpose. Your personal preferences, the team's standards, and a subdirectory's local conventions are all simultaneously true, and an override model would force you to restate inherited context at every level to avoid losing it. Concatenation keeps each file responsible only for what it adds — at the cost of making genuine conflicts your problem to notice." } },
        "More memory is not better memory. Everything in a loaded CLAUDE.md competes for the model's attention every session, so a file that has grown into a mix of style notes, history and trivia dilutes the handful of rules that actually matter, and compliance with those rules gets worse as the file grows. The fix is editorial: cut what isn't a standing rule, move long procedures needed only occasionally into a skill that loads on demand, and use <code>@import</code> to keep the rest organized. Converting the whole bloated file into a skill only moves the problem, and adding emphasis to the important rules adds more text competing for the same attention.",
        { key:"When compliance drops as a memory file grows, the file is diluting itself. Trim it to the rules that matter." }
      ]},
    { h:"Settings precedence and permissions",
      body:[
        "Settings files follow a strict precedence, unlike memory files:",
        { key:"Precedence, high → low: <strong>Managed → CLI args → Local → Project → User</strong>." },
        "Permission rules behave differently again: they <strong>merge</strong> across scopes rather than the top scope replacing the rest, and <strong>deny beats allow</strong> in any conflict.",
        { key:"<strong>Deny wins.</strong> A deny at any scope holds even when a lower scope explicitly allows the same pattern." },
        "That combination is what makes organization-wide restrictions enforceable: a deny rule in the managed layer cannot be overridden by a project file, because merging preserves it and deny takes precedence.",
        { key:"Rules developers must not be able to disable go in the <strong>managed layer</strong>. Anything in the repo is editable by anyone with commit access." },
        { warn:"Project-local settings are gitignored by design, so they are the wrong place for anything the team needs to share — and never a place for credentials, which belong in environment variables referenced by name." },
        "Credentials stay out of committed configuration because committing is publishing. A committed file reaches everyone with access to the repository and stays in its history after the line is deleted, so a key committed once has to be treated as exposed and rotated. Shared configuration references a secret by environment-variable name and leaves the value in the environment or an uncommitted local file.",
        "Allow rules use a pattern syntax in which small details change what is approved. In <code>Bash(npm run test *)</code>, the space before the trailing <code>*</code> makes the rule match <code>npm run test</code> with or without arguments, and nothing else. Without the space, <code>Bash(npm run test*)</code> matches any command that merely starts with that text — including a different script such as <code>npm run test-deploy</code>.",
        { warn:"A missing space before a trailing wildcard turns a narrow allow rule into a prefix match. Read an allow rule for exactly what it approves, not what it was meant to approve." },
        "When an unattended run is denied a command it needs, grant that command narrowly rather than switching permissions off. <code>--dangerously-skip-permissions</code> approves everything for the run, on a machine that holds tokens and network access. <code>--permission-mode acceptEdits</code> is narrower than it sounds: it approves file edits and common filesystem commands such as <code>mkdir</code> and <code>mv</code>, but other shell commands still need an allow rule. A scoped rule such as <code>Bash(npm test *)</code>, plus the edit tools the job needs, grants exactly what is required.",
        { key:"Grant the narrowest rule that lets the job finish. Bypassing permissions is not a fix for a missing allow rule." }
      ]},
    { h:"Scoping instructions to paths",
      body:[
        "Two mechanisms scope instructions, and they scope along different axes.",
        { table:[
          ["Mechanism","Scope","Good for"],
          ["Path-scoped rules (glob)","Repo-wide, matching files only","'Every .tsx file, wherever it lives'"],
          ["Nested directory memory file","One subtree","'Everything the backend team owns'"]
        ]},
        { key:"Glob rules scope by <strong>file type across the repo</strong>; nested memory files scope by <strong>location</strong>. Pick the one matching how the convention actually applies." },
        "For 'these TypeScript naming conventions apply to every .tsx file in the monorepo', a path-scoped rule is right: it loads only when a matching file is in play, and one file covers the whole repo. A root memory file would load always and apply to everything; one file per directory is unmaintainable at scale.",
        { exam:"The rule file's frontmatter field names the paths it matches. A rule that never triggers is usually scoped with the wrong field name or a glob that doesn't match what you think it does — check the loaded-files list first." }
      ]},
    { h:"Plan mode versus direct execution",
      body:[
        "A whole task statement in the official blueprint, and a favorite scenario subject.",
        { table:[
          ["Plan mode","Direct execution"],
          ["Large-scale changes across many files","Simple, well-scoped single-file change"],
          ["Multiple valid approaches exist","The approach is obvious"],
          ["Architectural decisions involved","A bug fix with a clear stack trace"],
          ["Dependencies need mapping first","Adding one validation check"]
        ]},
        { key:"Plan mode is for <strong>complexity that's already stated</strong>: multi-file scope, architectural decisions, several defensible approaches." },
        "The reason is cost of rework. Exploring and designing before committing avoids discovering a blocking dependency after you've written half the change.",
        { exam:"'Start direct and switch to plan mode if it gets complicated' is a tempting distractor. It's wrong when the scenario already describes the complexity — that's not something that might emerge later, it's a known property of the task." },
        { key:"The two combine: <strong>plan the investigation, then execute directly</strong> once the approach is settled." },
        "Pair it with the Explore subagent for the discovery phase, so verbose searching stays out of the main window — the same context-isolation idea from Domain 1.",
        "Plan mode and direct execution are not the only options. High-risk work often needs a multi-phase workflow that chains them with human checkpoints: plan mode explores and produces a design for approval, then implementation proceeds in stages a reviewer can check one at a time rather than in one pass that delivers everything at once. When the requirements name more gates — sign-off on the design and again on the final diff, or an independent review before merge — each gate becomes its own phase. Plan mode is for deciding the approach; it is not a container for the implementation itself.",
        { key:"Choose the review architecture from scope, risk and the approval gates the scenario names. Count the gates: an answer that covers only some of them is the distractor." }
      ]},
    { h:"Iterative refinement and generated tests",
      body:[
        "When Claude Code keeps getting something almost right, the next message matters more than the previous ones. Prose that has already been read inconsistently will be read inconsistently again, however much longer or more emphatic it gets, and lowering temperature only makes one interpretation more consistent without making it the intended one.",
        "Concrete examples are the first move for inconsistent output. For a transformation — normalizing names, reformatting codes, converting phone numbers — the examples must show both sides of the mapping: two or three input/output pairs, chosen to include the cases that are failing. A list of correct outputs shows the target shape but not which input becomes which; a list of inputs shows the problem without the answer. When one specific wrong move persists despite good positive examples — wrapping JSON in a code fence, say — add a counter-example that shows that move marked as wrong beside the correct form. More positive examples are more of what already failed.",
        { key:"Prose read inconsistently → two or three input/output pairs covering the failing cases. One stubborn wrong move → a labeled counter-example." },
        "Feedback should name the defect. Pointing at the exact failure and stating what should happen instead fixes it in one round; resending the requirements with 'not right' makes the agent hunt for a defect it already failed to see, and pasting a whole specification buries the one behavior that matters. How to batch depends on whether issues interact. Problems that interact — failures from one shared component, where fixing one has broken another — go together in one message with their exact outputs, so the fix is consistent. The same holds for any set of issues when each round regenerates the whole artifact, because a stream of single corrections lets a later round undo an earlier fix. Independent problems in separate places are cleaner handled one at a time.",
        { key:"Specific beats voluminous. Interacting issues, or a loop that regenerates everything: one consolidated round. Independent issues: one at a time." },
        "Generated tests drift from the suite when the conventions are invisible. Give the agent two or three existing test files so it sees the fixture helpers and assertion style in use, and include the module's existing tests when asking for new ones — it cannot avoid duplicating scenarios it cannot see, and renaming does not help when the duplicates already have different names. Conventions that are known but unwritten, such as seeding through a shared fixture module with a strict teardown order, must be stated in project memory, or each generated test invents its own setup and leaks state into the next.",
        "Coverage is not the goal it appears to be. A test that calls a function and asserts only that the result is not null raises coverage while checking nothing, so a test-generation prompt needs an explicit criterion: each test asserts the specific expected result for a stated input. Prefer tests that assert on the public contract over tests that inspect internal variables mid-computation; the latter break on every refactor and can pass while the public behavior is wrong.",
        { key:"Tests assert on behavior through the public surface. A coverage number can be met by assertions that prove nothing." },
        "Two habits make automated review better. The session that wrote the code is a poor reviewer of it: it still holds the reasoning that produced the code and reads the diff through those decisions, so telling it to be critical, or having it review twice, changes little. Run the review as a separate invocation given only the diff and the requirement. And when a review re-runs after new commits, pass the previous run's findings into its context and ask only for issues not already raised, so it does not duplicate threads that are still open.",
        { why:{ q:"Why can't the generating session just be told to review harshly?", a:"Because the instruction doesn't remove what it already believes. The decisions that produced the bug are still in its context as reasons, so it re-reads the code through them and finds them sound. A fresh instance has no earlier reasoning to defend, which is what lets it question choices the author took for granted." } }
      ]},
    { h:"Skills, commands, and modular memory",
      body:[
        { table:[
          ["Mechanism","Scope","Notes"],
          [".claude/commands/","Project, version-controlled","Shared with everyone who clones"],
          ["~/.claude/commands/","Personal","Not shared"],
          [".claude/skills/ SKILL.md","Project or personal","Frontmatter options below"],
          ["@import in CLAUDE.md","Wherever imported","Keeps memory files modular"]
        ]},
        { key:"Skill frontmatter worth knowing: <strong>context: fork</strong> (run isolated, don't pollute the main conversation), <strong>allowed-tools</strong> (pre-approve tools so they run without a prompt; it doesn't remove the others), <strong>argument-hint</strong> (show the expected arguments in autocomplete)." },
        "<code>context: fork</code> is the one to recognize in scenarios — a skill producing verbose output, like a codebase analysis, runs in its own sub-agent context and returns only the result.",
        { key:"Choose <strong>skills</strong> for on-demand task workflows and <strong>CLAUDE.md</strong> for always-loaded universal standards." },
        { key:"<code>@import</code> keeps a large memory file modular; <code>/memory</code> shows which files actually loaded." },
        { exam:"A new team member not getting an instruction usually means it sits in user-level config rather than project-level. Diagnose with /memory before rewriting anything." },
        "Three mechanisms get confused here, and the clean way to separate them is to ask who starts each one and where it runs. CLAUDE.md is always loaded. A command is a workflow you start by typing <code>/name</code>. A skill packages instructions — often with scripts and reference files — and Claude can decide on its own to load it when the skill's description matches the task: only the descriptions sit in context until then, and the full instructions load when the skill is invoked. Commands and skills both load into the conversation you are already in. A subagent is different in kind: a separate assistant with its own context window, system prompt and tool access, which returns only its result.",
        { table:[["Mechanism", "Who starts it", "Where it runs"], ["CLAUDE.md", "Nobody — it loads every session", "Main context"], ["Command (<code>/name</code>)", "You, by typing it", "Main context"], ["Skill", "Claude when relevant, or you by name", "Main context, unless <code>context: fork</code>"], ["Subagent", "Delegated by Claude", "Its own window"]] },
        "Because a skill loads at the model's discretion, relevance is a judgment that can go the wrong way: a convention that must apply in every session belongs in CLAUDE.md, not in a skill that may never be picked up. In the other direction, when a workflow should run only when someone asks for it — a deploy, say — set <code>disable-model-invocation: true</code> in its frontmatter. Claude can then no longer invoke it, while you still can with <code>/name</code>. Denying the underlying tools instead would break your own invocation too.",
        "Current Claude Code has merged custom commands into skills: files in <code>.claude/commands/</code> keep working, and Claude can invoke them too unless that is disabled. The distinction scenarios draw is still about initiation — a command is the shortcut a developer types, a skill is packaged expertise Claude draws on — so read the scenario for who triggers the workflow.",
        "Two frontmatter fields are commonly misread. <code>allowed-tools</code> pre-approves the listed tools so the skill can use them without a permission prompt while it is active; it does not remove other tools, which stay available under your normal permission settings (a separate <code>disallowed-tools</code> field removes tools). <code>argument-hint</code> only shows the expected arguments during autocomplete. Neither changes where the skill's output lands.",
        "<code>context: fork</code> has a cost to match its benefit: the forked subagent does not see the conversation history, so the skill's instructions must stand on their own. That is exactly right for a task-style skill with explicit steps — each run starts clean, earlier runs cannot contaminate it, and only its result comes back. It is exactly wrong for a skill that builds on what the session has discussed, such as continuing an in-progress refactor or recording facts from the current conversation.",
        { key:"Fork a skill whose intermediate work is large, whose result is small, and which needs nothing from the conversation. A skill that depends on session state must not fork." }
      ]},
    { h:"Session state, resumption, and forking",
      body:[
        { key:"<code>--resume &lt;name&gt;</code> continues a named session; <strong>fork_session</strong> branches from a shared baseline to explore divergent approaches." },
        "Forking is the mechanism for comparing two refactoring strategies or testing approaches from the same codebase analysis — both branches inherit the analysis, neither contaminates the other.",
        { key:"Resume when prior context is <strong>mostly still valid</strong>. Start fresh with an injected summary when prior tool results are <strong>stale</strong>." },
        { warn:"After code changes, a resumed session still holds the old file contents. Tell it what changed so it re-reads those specifically, rather than letting it reason from stale results." },
        "Sessions are local: a session's state belongs to the machine and account that created it. Resuming and forking continue work inside that environment; they do not move it to someone else. Handing work to a colleague therefore goes through durable artifacts — committed code and a written summary of what was decided and why — the same write-down-your-decisions discipline long-running agents need. Replaying a transcript does not reproduce the working tree.",
        { key:"To hand work over, commit the artifacts and write down the decisions. Session state does not travel to a colleague." }
      ]},
    { h:"Headless runs",
      body:[
        "A CI run needs three things together, and omitting any one produces a different failure:",
        { table:[
          ["Requirement","How","Failure if missing"],
          ["Non-interactive mode","<code>-p</code> / <code>--print</code>","Waits for input forever"],
          ["Structured output","<code>--output-format json</code>, plus <code>--json-schema</code> to pin its shape","Scraping prose, or valid JSON with the wrong fields"],
          ["Pre-authorized permissions","Allow rules resolved before the run","Needed calls are denied; the run finishes with work missing"]
        ]},
        { key:"CI needs <strong>all three</strong>: non-interactive, structured output, and pre-authorized tools." },
        { warn:"The classic trap is a job that <em>already has</em> the non-interactive flag and still doesn't finish its work. The cause is a tool call that needed approval: with no human to answer, a plain <code>-p</code> run denies it and carries on without it." },
        { key:"Before answering 'why does X hang' with the most memorable fact, <strong>check whether the scenario already satisfies that fact's precondition</strong>. If the flag is in the command, the missing flag isn't the answer." },
        { why:{ q:"Why is an unapproved call denied rather than left waiting?",
          a:"Because in a non-interactive run nothing will ever answer. Waiting would hang the job, and allowing by default would defeat the permission system, so the call is denied and the model carries on without it. That is safe but easy to miss: the job can exit cleanly with part of its work undone. A run only waits indefinitely when a permission host, such as a <code>--permission-prompt-tool</code>, is attached and never answers. Pre-authorization resolves it by making the decision in advance." } },
        "A headless run reports its outcome in two places, and the pipeline has to read both. Claude Code exits 0 on success and non-zero when the run fails, but an exit code only matters if the step checks it — a pipeline that ignores the status reports success regardless. To fail a build when the agent cannot complete the task, emit machine-parseable output and have the build step inspect both the exit status and the result. Longer timeouts, retries and verbose logs are useful, but none of them turns a failed run into a failed build.",
        "With <code>--json-schema</code>, the validated result arrives in a <code>structured_output</code> field alongside the run's metadata. A run that ends without valid structured output, for example because Claude declined the request, has no such field at all. Check for it before using it and treat its absence as a failed run; the free-text <code>result</code> field is not the schema-validated output, so parsing it instead trades a crash for unreliable data.",
        { key:"Check the exit status, and check that structured_output exists. A missing field is a failed run, not something to parse around." },
        "What happens to an unapproved tool call depends on whether anything can answer it. In a plain <code>-p</code> run, a call that needs approval and isn't covered by an allow rule, a hook or a permission-prompt tool is denied, and the run carries on without it. The symptom is a run that finishes with part of its work missing — and when the gap tracks larger inputs, the larger inputs are reaching a tool the smaller ones never needed. Waiting indefinitely is what happens when the CLI was never put in non-interactive mode, or when a permission host is attached that nothing answers.",
        { warn:"When non-interactive mode and structured output are both already in place, an incomplete result that correlates with input size points to a tool the run was never pre-authorized to use." }
      ]},
    { h:"Bounding and scoping scripted runs",
      body:[
        "An unattended run needs ceilings, because nothing is watching it. <code>--max-turns</code> caps how many agentic turns a print-mode run may take, and <code>--max-budget-usd</code> stops it once estimated spend reaches a cap. Size both from successful runs so normal jobs finish with headroom. They bound different things: a run can stay well under its turn limit and still be ruinously expensive if each turn reads enormous files, which only the budget cap catches. The budget is checked against a client-side cost estimate and spend can pass the cap before the run stops, so set it above a normal run's cost rather than at it.",
        "The alternatives are weaker for a reason. A shorter pipeline timeout is a useful backstop, but it bounds time rather than spend and kills runs mid-work with no clean result; a budget alert reports the money after it is gone; a CLAUDE.md request to finish efficiently is guidance. <code>--fallback-model</code> is not a cost control at all — it switches models when the primary is overloaded or unavailable.",
        { key:"Turn limits bound length; budget caps bound spend. A runaway CI job needs both, sized from real runs." },
        "Two flags with similar names do opposite jobs. <code>--tools</code> restricts which built-in tools the run has at all, so a review job limited to <code>Read</code>, <code>Grep</code> and <code>Glob</code> simply cannot edit files or run shell commands — the capability is absent, not discouraged. It covers built-in tools only; MCP tools are removed with <code>--disallowedTools</code>. <code>--allowedTools</code> marks tools that run without a permission prompt; it approves, it does not remove. A prompt saying 'do not modify files' is advisory and competes with whatever instructions the checked-out branch contains, and <code>--permission-mode bypassPermissions</code> removes the prompts by letting every action through — the opposite of a read-only job.",
        { warn:"<code>--allowedTools</code> approves; <code>--tools</code> restricts. For a job that must never modify the repository, restrict the toolset." },
        "<code>--bare</code> speeds up scripted runs by skipping auto-discovery of hooks, skills, custom commands, subagents, MCP servers, auto memory and CLAUDE.md; settings files and their permission rules are still read. The documentation recommends it for scripted calls that don't need hooks. The catch is that a CI job relying on the repository's CLAUDE.md for its standards loses them silently. Keep both the speed and the standards by passing context explicitly, for example with <code>--append-system-prompt-file</code>.",
        "The reverse matters for security. Without <code>--bare</code>, a <code>-p</code> run executes the hooks in the project's <code>.claude/settings.json</code> and connects the servers in its <code>.mcp.json</code> — even in a folder never trusted, with no trust dialog and no per-server approval. A workflow that checks out a contributor's pull-request branch and runs Claude in it therefore lets that contributor change what the job executes. Run with <code>--bare</code> and supply configuration from a source the contributor cannot edit.",
        { key:"On an untrusted branch, the repository's own configuration is attacker-controlled input. <code>--bare</code> stops it loading; pass what the job needs with flags." }
      ]}
  ],
  confusions:[
    { a:"PreToolUse", b:"PostToolUse", split:"Before (can block) versus after (cannot — it already ran)." },
    { a:"Exit 1", b:"Exit 2", split:"Only 2 blocks. Everything else non-zero is a non-blocking error." },
    { a:"Concatenated", b:"Overridden", split:"Memory files merge; closer tends to win but nothing is replaced." },
    { a:"CLAUDE.md instruction", b:"Hook or permission rule", split:"Guidance versus guarantee." }
  ],
  checks:[
    { q:"Lint must run after every edit, guaranteed. Which mechanism and which event?",
      a:"A hook — an enforcing mechanism, not a CLAUDE.md instruction, because 'guaranteed' rules out anything probabilistic. Use the PostToolUse event matched to the edit tools, since it fires after each edit succeeds and runs regardless of what the model decides." },
    { q:"A hook detects a dangerous command, logs it, and the command still runs. Why?",
      a:"The hook exits with a code other than 2, most likely 1. Only exit code 2 (or a deny decision) blocks; every other non-zero code is a non-blocking error and the action proceeds. It could also be a PostToolUse hook, which fires after the command already ran — prevention needs PreToolUse." },
    { q:"A CI job with the non-interactive flag finishes but leaves part of its work undone. What's actually wrong?",
      a:"A tool call that needed approval and had none. The -p flag is already present, so it isn't the missing piece; with no human to answer, the run denied the call and carried on without it. Pre-authorize the tools it needs with allow rules resolved before the run." },
    { q:"Where does a rule go that developers must not be able to disable?",
      a:"In the managed layer. Settings precedence puts managed highest, permission rules merge across scopes, and deny beats allow, so a managed deny can't be overridden by a project file. Anything in the repo is editable by anyone with commit access." }
  ]
},

/* ===================== CCAR-F D4 — Prompt & Structured Output (20%) ====== */
{ exam:"CCAR-F", d:"d4", mins:24,
  big:"When you need a hard guarantee, a prompting technique is never the answer. Enforcement happens at the API level.",
  sections:[
    { h:"The ranking that gets tested",
      body:[
        "Asked how to guarantee schema-valid output, rank the options by what they actually enforce rather than by how reliable they feel:",
        { table:[
          ["Approach","Guarantee","Failure mode"],
          ["Output schema / strict tool use","Enforced at the API level","None for shape"],
          ["Prefill","Probability only","Drifts after the opening"],
          ["Few-shot examples","Probability only","Novel input breaks the pattern"],
          ["Instruction ('reply only in JSON')","Weakest","Prose preamble, code fences"]
        ]},
        { key:"Only the <strong>first row enforces</strong>. The rest raise odds — which is not the same thing when a malformed response breaks a pipeline." },
        "A forced tool call has a second benefit that's easy to miss: the arguments arrive as an already-structured object. There are no code fences to strip, no preamble to cut, no trailing commentary to discard. The brittle cleanup step disappears entirely.",
        { key:"Tool-call input arrives <strong>already parsed</strong>. Text-response JSON arrives as text that may not even be valid." },
        { why:{ q:"Why does prefill feel stronger than it is?",
          a:"Because it works almost all the time in testing. Opening the assistant turn with '{' does reliably produce JSON-shaped output for the first few tokens — the failures happen later, when the model closes the structure early, adds a trailing explanation, or produces a nested shape that differs from the one you expected. The approach constrains the start and nothing else, so it looks solid right up until a response that diverges halfway through." } },
        "Structured outputs and a tool call reach the same goal by different routes. JSON outputs (<code>output_config.format</code>) constrain the <em>response itself</em>: what comes back is the JSON document. A tool constrains the <em>arguments</em> the model passes to an operation, so the record arrives as the input of a tool-use block. The shape is guaranteed only where the schema is enforced: JSON outputs, or a tool defined with <code>strict: true</code>. Forcing the call with <code>tool_choice</code> guarantees that a tool is called, not that its arguments match; without strict mode the arguments usually fit the schema but can still miss a required field. Both routes handle nested objects; choose by whether you want an answer shaped like your record or an action whose arguments are your record.",
        { warn:"Prefill is a legacy technique on current models. Starting with Claude 4.6 models, a request that prefills the last assistant turn returns a 400 error (assistant turns earlier in the conversation are unaffected); the documented replacement for format control is structured outputs, or a tool with an <code>enum</code> field for classification. Some of the newest models also reject a forced <code>tool_choice</code> and document <code>auto</code> with strict tool use instead. Know what prefill and forcing do and do not guarantee, because they are still tested, but check the model before writing new code that relies on them." }
      ]},
    { h:"Schema validates structure, not meaning",
      body:[
        "JSON Schema catches wrong types and missing required fields. It does not catch a negative invoice amount, a future birthdate, an end date before a start date, or a quantity of zero where the business requires at least one. Those are all structurally valid and semantically wrong.",
        { key:"Schema = <strong>structure</strong>. Semantic rules need an application-level validator. A negative amount passes any schema that says 'number'." },
        "Semantic errors are the most exam-relevant category here precisely because the schema gives false assurance — validation passed, so the data looks trustworthy, and the bad value flows downstream.",
        "On a validation failure, append the model's response plus the error text and re-call, capped at about three attempts, then raise.",
        { key:"Retry loop: <strong>append the error, re-call, cap at ~3, then fail loudly</strong>. Never return invalid data with a warning." },
        { warn:"Unbounded retries burn budget on what is usually systematic — a schema mismatch, or source data that genuinely lacks the field. Three failures is evidence of a problem that retrying won't solve." },
        { warn:"Model genuinely-optional fields as nullable. If absence isn't representable in the schema, a required field forces the model to invent something — the schema itself manufactures hallucination." },
        "A schema enforces whatever it can express, so push every structural rule you can into it rather than into the prompt. An <code>enum</code> makes an out-of-set label impossible. A minimum length rejects the empty string that a bare <code>string</code> type happily accepts. A format or pattern pins a value to one representation. Nested objects with their own <code>required</code> lists stop a field from being flattened to the wrong level or quietly dropped. A prompt instruction saying the same thing is advisory. When a forced tool call returns valid syntax in the wrong shape, the fix is a tighter schema, not a politer request.",
        { key:"If the schema can express a constraint, enforce it there. Instructions request; schemas check." },
        "Enums need an escape hatch. A closed list with no correct answer for an unexpected input forces the model to pick the nearest wrong category, and the error is invisible because the value is valid. Add an <code>other</code> value paired with a free-text detail field, so new types are captured honestly and can be counted for the next schema revision, and an <code>unclear</code> value for inputs that cannot be classified at all. Validation stays strict and the data stays truthful.",
        "A schema constrains form, not interpretation. It can insist that a date be <code>YYYY-MM-DD</code>, but it cannot tell the model whether <code>03/04/25</code> means March or April; it can insist an amount be a number without saying whether the comma in <code>1.234,56</code> is a decimal separator. Those are reading decisions that only the model, with the document in front of it, can make. They belong in the prompt as normalization rules (which context resolves day and month order, how each locale writes separators, when to return null rather than guess), ideally with an example for each format. Fixing it in post-processing comes too late: the context that resolved the ambiguity is gone.",
        { key:"Schema for shape, prompt rules for interpretation, code for semantic checks. Each layer catches what the others cannot." },
        "Not every validation failure is fixable by retrying. A type mismatch or a date written in prose is a formatting slip, and a retry that carries the original document, the failed output and the specific validation error usually fixes it; a bare 'that failed, try again' gives the model nothing to correct. A field whose value never appears in the source is different: no number of retries can produce it, and each attempt either fails again or invents something. Make that field nullable and route genuine absence to a person or a default path instead of the retry loop.",
        { key:"Retry with the specific error for format failures. Nullable plus routing for missing information." },
        "Design the output so it can be checked and analyzed. When reasoning is wanted for an audit trail, give it its own field or its own earlier step instead of mixing prose into the payload a consumer parses. Self-check fields, such as a calculated total beside the stated one or a conflict flag, let code verify the arithmetic deterministically and retry the specific mismatch. And a field recording which rule triggered a finding (a <code>detected_pattern</code>, for instance) turns reviewers' dismissals into a false-positive rate per rule, pointing straight at the rule that needs fixing."
      ]},
    { h:"System prompt versus messages",
      body:[
        "<code>system</code> is a top-level parameter, not a role inside <code>messages</code>. The messages array holds only user and assistant turns, and the first must be a user turn.",
        { table:[
          ["Goes in system","Goes in messages"],
          ["Persona, tone, constraints","The task for this request"],
          ["Output format requirements","Per-request data"],
          ["Stable few-shot examples","The user's actual question"]
        ]},
        { key:"The boundary does three jobs at once: makes the system prompt <strong>cacheable</strong>, keeps instructions <strong>separate from untrusted input</strong>, and makes behavior <strong>debuggable</strong>." },
        { exam:"Passing a 'system' role inside the messages array is a common porting error from other providers' APIs, and appears as a distractor." }
      ]},
    { h:"Prompt caching is a prefix match",
      scope:"CCAR-F lists caching implementation details as out of scope — know that caching exists and the prefix-match idea. This section is in scope for CCDV-F (Claude API Mechanics, Cost and Token Management).",
      body:[
        "This single invariant explains every caching question you'll see.",
        { key:"The cached prefix is matched <strong>exactly</strong>. Any change at or before a breakpoint invalidates everything after it." },
        "Three consequences follow directly. Inserting a block <em>before</em> cached content is a full miss, not a partial hit — the prefix differs from byte zero. Volatile content (timestamps, request IDs, the user's question) belongs after the last breakpoint. And a dictionary serialized in non-deterministic key order will silently destroy hit rates while looking identical in your code.",
        "Prefix order is <strong>tools → system → messages</strong>, which means changing tool definitions invalidates the cached system prompt that follows them, even though you didn't touch it.",
        { key:"Put the <strong>most stable content earliest</strong>. Tool definitions sit at the front precisely because they change least." },
        "Writes cost more than base input and reads cost a fraction of it, so caching only pays off when the prefix is reused enough to amortize the write. Caching something you read once is a net loss.",
        { warn:"Below a minimum prefix length, caching is skipped <em>silently</em> — no error, no warning. If hit rates are zero, check length first, then diff two real request payloads byte by byte." },
        { key:"Verify with the <strong>cache-read token counts in the usage data</strong>, never by assumption. Zero reads across identical-looking calls means something in the prefix is changing." },
        "The two counters distinguish the two failures, which is why reading them beats guessing. <code>cache_creation_input_tokens</code> and <code>cache_read_input_tokens</code> both at zero means nothing was cached at all — usually the prefix sits below the minimum cacheable length, which varies by model and is silently enforced. Creation tokens on every call with no reads means caching is working and the prefix is varying.",
        { key:"Entries expire on a <strong>five-minute default lifetime</strong>, measured from the start of the request that writes or reads them rather than from when the response finishes. A slow response spends its own lifetime." },
        "When two prompts produce equally good output at very different cost, look at the input first. Conversation history, documents and tool definitions re-sent on every call are where unnoticed cost accumulates, and caching the stable part or dropping what is not needed usually closes the gap. Output length and reasoning cost money too, but a large gap at equal quality usually means something is being sent repeatedly. Sampling settings such as temperature do not change the price."
      ]},
    { h:"Technique selection",
      body:[
        { table:[
          ["Technique","Solves","Don't use when"],
          ["Clear and direct","Vague output","—"],
          ["Few-shot (3–5, tagged)","Format inconsistency","Prompt is already long"],
          ["Chain of thought","Multi-step reasoning","Simple lookups or classification"],
          ["XML-style tags","Mixed content in one message","—"],
          ["Prefill","Forcing a start format","You need a real guarantee"]
        ]},
        { key:"Match the technique to the <strong>difficulty of the task</strong>. Reasoning scaffolds on a lookup add latency and cost without accuracy." },
        "XML-style tags earn their place by <strong>delimiting</strong>. Wrapping each part of a mixed prompt in its own tag — <code>&lt;task&gt;</code>, <code>&lt;context&gt;</code>, <code>&lt;example&gt;</code>, <code>&lt;format&gt;</code> — tells the model where the instructions stop and the pasted document starts, so a sentence buried in the data is read as data rather than as a new instruction.",
        { key: "Tags separate <strong>instructions from content</strong>. The names are arbitrary and nothing validates them; the benefit is the boundary, which is why they matter most when one message carries several different kinds of material." },
        "Vague criteria are the single most common prompt defect. 'Be conservative' and 'be careful' aren't decidable — two readers draw different boundaries and so does the model from run to run.",
        { key:"Replace vague criteria with <strong>testable ones</strong>: 'flag only when claimed behavior contradicts the actual code', not 'be conservative'." },
        { why:{ q:"Why do false positives matter more than the raw error rate suggests?",
          a:"Because they're contagious across the whole output. A reviewer who encounters three spurious findings stops reading carefully and starts dismissing everything, including the real finding in position four. The cost isn't proportional to the false-positive count — it's a step change in whether the tool gets trusted at all. That's why disabling the worst-offending categories is a reasonable interim move even though it reduces coverage." } },
        "Temperature controls randomness in token choice and nothing more. Lowering it reduces run-to-run variation on identical input, which is the right lever when the complaint is variance. It does not create structure the prompt never specified: at temperature zero an underspecified format is locked into one arbitrary shape, a likely preamble appears every time, and a flawed reasoning path becomes repeatable rather than correct. Structure is anchored by examples or enforced by a schema.",
        { key:"Temperature tunes variance, not structure. Format comes from examples or a schema." },
        "A persona line ('you are a senior security auditor') does shift register, vocabulary and emphasis. It does not supply audit criteria, a threat model or a standard of depth. Expert-quality output comes from the criteria and examples you give; the persona frames them and substitutes for none of them.",
        "Explicit criteria include an exclusion boundary. When a labeled sample shows the model is reliable in some categories and unreliable in others, asking it to report only what it is confident about does not help, because self-assessed confidence is poorly calibrated and the weak findings still come through. Name what to report and state what is out of scope, so the unreliable category produces nothing instead of noise that buries the good findings. The same applies to values the model would have to compute from rules it does not have, such as deadlines that depend on business-day calendars: extract what the text states and leave the derivation to deterministic code. Exclusions that must hold on every run, such as vendored or generated folders, belong in the review's persistent configuration rather than in a per-request note or a downstream filter.",
        { key:"Draw the line around where the model is reliable. A category it handles badly is better excluded than flagged with a confidence score." },
        "A testable output specification states three things: the structure, in a form a validator can check automatically; what to do when the input cannot support a complete answer; and concrete acceptance criteria in place of adjectives ('three bullets, under 80 words', not 'concise'). Tone matters for quality but rarely has a decidable pass mark, so it does not make a specification testable.",
        "For grounding, require each claim to cite the passage it came from, then check the citations. A firm instruction not to invent, a lower temperature and a stronger model all reduce fabrication; only provenance makes what remains detectable.",
        "Treat prompt differences as experiments. When a near-identical prompt behaves differently, diff the two and test each differing element against the same fixed set of inputs. 'Prompting is unpredictable' is the belief that stops you learning which words are doing the work."
      ]},
    { h:"Building a few-shot set",
      body:[
        "Examples teach more than format. The model generalizes from everything a set has in common, so it learns whatever the examples consistently show, including things you never meant to teach. That makes composition matter more than count.",
        { list:["<strong>Cover the boundary.</strong> When errors cluster on one ambiguous category, add examples at its edges, including near-misses that belong on the other side. The written description of that category is what was underspecified in the first place.", "<strong>Cover every layout, and the empty case.</strong> If values appear in tables, in prose and in appendices, show one of each. Include an input where the value is genuinely absent and the output is null, or the set implicitly teaches that a value is always there to be found.", "<strong>Keep them consistent.</strong> More examples help only while they agree. A dozen with conflicting conventions teach conflicting patterns, and quality can fall below what a small consistent set achieved.", "<strong>Mind what they imply.</strong> Examples written in one language pull multilingual input toward that language and its formats.", "<strong>Show the mistake for a recurring error.</strong> When one specific error persists despite good positive examples, add a counter-example that shows that mistake, labeled as wrong, beside the correct output. More copies of the positive example never show what to avoid.", "<strong>Contrast for specialized passes.</strong> A security pass learns where the team's line sits from examples that set real vulnerabilities beside the team's accepted patterns, with the reasoning, not from a list of vulnerability types."] },
        "Examples beat accumulated prose rules: when a long list of formatting rules still yields inconsistent output, two or three concrete examples usually replace most of it. Placement is flexible. Stable examples in the system prompt are cacheable and keep behavior separate from per-request data, but inline examples in a user message work too, and are often simplest for a single-turn task. Anthropic's guidance suggests three to five well-chosen examples, wrapped in <code>&lt;example&gt;</code> tags (several of them inside <code>&lt;examples&gt;</code>) so they are not mistaken for instructions.",
        { key:"Choose examples for coverage and consistency: boundaries, every layout, the absent case, and the specific mistake to avoid." }
      ]},
    { h:"Ordering a long prompt",
      body:[
        "Position changes how strongly content is weighted, even though the whole prompt is processed at once. Anthropic's documented guidance is to place long documents near the top of the prompt, above the query, instructions and examples, and to put the specific question at the end; in Anthropic's tests, queries at the end improved response quality by up to 30 percent, especially on complex multidocument inputs. It contradicts the intuition that the model should know what to look for before it reads, which is exactly why it is worth knowing rather than reasoning out.",
        "This sits comfortably with caching. Standing rules, persona and format requirements live in the system parameter, which comes before the messages and is cacheable. Within the request, the long material comes first and the specific task last. A critical instruction should never sit buried in the middle of a long prompt; if it has to appear before a long document, restate it after. Repeating it between every section only adds length.",
        { key:"Stable rules in system, the long document next, the specific question last. Restate a critical instruction after a long input." }
      ]},
    { h:"Reasoning budgets",
      body:[
        "Reasoning tokens bill as output and count against the total output ceiling alongside the visible answer.",
        { key:"The output ceiling covers <strong>reasoning + response</strong>. Allocate deep reasoning without raising it and the model can exhaust the budget mid-thought." },
        "The symptom is a truncated or empty answer after an expensive call — you paid for the reasoning and got nothing readable out. Size the ceiling for both parts.",
        { exam:"Also note the economic asymmetry: reasoning tokens bill at the output rate for content the user never sees. Enabling deep reasoning on a high-volume path can multiply costs invisibly." }
      ]},
    { h:"Independent review and multi-pass work",
      body:[
        "A session that has just produced an answer is a poor judge of it. It still holds the reasoning that led there, so when asked to review it tends to confirm rather than challenge. Telling it to be highly critical, re-running the check later in the same conversation, or keeping only findings two of its passes agree on does not remove that anchor. A separate instance that sees only the artifact evaluates it on its merits.",
        { warn:"Independence depends on what the reviewer receives. Give it the artifact, the requirement and the review standards. Passing the generator's transcript, a summary of it, or its closing explanation of why it chose its approach recreates self-review: the reasoning the reviewer was meant to test is now in its context, and an instruction to disregard it does not undo that." },
        "Attention also dilutes across volume. A single pass over many files or documents reviews some deeply and others superficially, and judges the same pattern differently in different places. A larger context window gives more room, not more even attention. The fix is a focused pass per file or document, followed by a separate integration pass for what crosses boundaries: interfaces and data flow between files, reconciliation across documents, consistent severity wording. Per-item passes alone will miss a change in one file that breaks another; the integration pass is cheap because it works on compact structured results rather than raw inputs. The same split answers lost-in-the-middle recall on a very long document: section-level passes that record page numbers, then a consolidation pass that merges results and flags conflicts.",
        "Competing concerns dilute the same way. One prompt asked to find security, business-logic and API-design problems trades recall between them, so improving one with new examples can drop another. Give each concern its own pass with its own focused examples, then merge the findings.",
        { key:"Separate generating from judging, per-item from integration, and one concern from another." },
        "Truncated structured output is a sizing problem. Raising <code>max_tokens</code> works only until the input grows again, and quality degrades across a very long single response well before the ceiling. Split the work into smaller scoped calls and merge the structured results, dividing along boundaries that keep each call independently answerable (clauses that cross-reference each other stay together) rather than by page or character count. Detect truncation from <code>stop_reason</code> being <code>max_tokens</code>, never from whether the text happens to parse."
      ]},
    { h:"Batch versus synchronous processing",
      body:[
        "The Message Batches API processes requests asynchronously at half the price. Most batches finish within an hour, but the only bound is 24 hours, after which unprocessed requests expire, and there is no latency guarantee. That makes the routing rule simple: anything a person or pipeline is waiting on (a form a user watches, a pre-merge check, a customer reply, a decision that changes what the user sees next) stays on the synchronous Messages API, and latency-tolerant work such as overnight reports or archive ingestion goes to batch. Polling, smaller batches and a real-time fallback do not turn batch into a real-time path.",
        { key:"Batch for work nobody is waiting on. Never for a blocking, user-facing request." },
        "A deadline looser than 24 hours can still be met with batch if submissions are frequent enough. The worst case is the longest an item waits to be submitted plus the 24-hour window, so a 30-hour deadline needs a submission at least every six hours, and every four leaves margin. Waiting for a queue to reach a size has no bound at quiet times.",
        "Results can come back in any order, so give each request a <code>custom_id</code> (a document ID, say) and join results on it, never on position. The same ID makes failure handling cheap: resubmit only the failed requests in a new batch, unchanged when the failure was transient, and modified first when the input caused it, such as splitting a document that exceeded the context limit. Rerunning the whole batch pays again for results you already have.",
        "Each batch request produces a single model response. Nothing executes a tool and sends the result back inside that request, so a design that needs a lookup tool mid-extraction, or an agentic loop that reads files, runs tests and iterates, cannot move into a batch as it stands. Restructure it: one forced extraction call per request, with lookups such as resolving a canonical vendor ID done in code afterwards. Latency tolerance is necessary for batching but not sufficient.",
        { warn:"Before submitting a very large one-off batch, refine the prompt on a few hundred representative inputs. The discount halves the cost of a rerun; it does not make one free." }
      ]}
  ],
  confusions:[
    { a:"Prefill", b:"Forced tool call", split:"Probability versus API-level enforcement." },
    { a:"JSON Schema validation", b:"Semantic validation", split:"Structure versus meaning. A negative amount passes schema." },
    { a:"Cache write cost", b:"Cache read cost", split:"Writes cost more than base; reads a small fraction. Neither is free." },
    { a:"Context window", b:"Output ceiling", split:"Total input budget versus the response limit — reasoning counts against the latter." }
  ],
  checks:[
    { q:"Rank four approaches to guaranteed JSON. Which actually enforces?",
      a:"Strongest to weakest: an output schema or strict tool use, prefill, few-shot examples, then an instruction like 'reply only in JSON'. Only the output schema or a strict tool enforces, at the API level; the other three only raise the odds — prefill drifts after the opening, few-shot breaks on novel input, and instructions get prose preambles and code fences." },
    { q:"Schema validation passes but the amount is negative. What catches it?",
      a:"An application-level semantic validator. JSON Schema checks structure — types and required fields — not meaning, so a negative amount passes any schema that says 'number'. On failure, append the response plus the error and re-call, capped at about three attempts, then fail loudly." },
    { q:"You prepend a timestamp block before a cached system prompt. What happens, and why not a partial hit?",
      a:"A full cache miss. The cached prefix is matched exactly, so any change at or before a breakpoint invalidates everything after it; inserting a block before the system prompt makes the prefix differ from the start, leaving nothing to match. Volatile content like timestamps belongs after the last breakpoint." },
    { q:"Where do few-shot examples go, how many, and why there?",
      a:"Three to five, wrapped in <code>&lt;example&gt;</code> tags so they aren't read as instructions. Stable examples sit well in the system prompt, which is cacheable and separate from per-request data and untrusted input, though inline examples in the user turn work too. Skip them when the prompt is already long." }
  ]
},

/* ===================== CCAR-F D5 — Context & Reliability (15%) =========== */
{ exam:"CCAR-F", d:"d5", mins:24,
  big:"Context is a shared budget you manage, and reliability is about knowing which failures are worth retrying.",
  sections:[
    { h:"What shares the budget",
      body:[
        "System prompt, tool definitions, message history, reasoning tokens, and room for the response all come out of one window.",
        { key:"<strong>Tool definitions count.</strong> At roughly a couple of hundred tokens each, thirty tools consume meaningful space before a single message is sent." },
        "That's the component people forget when auditing a context problem, and it's constant overhead on every request — unlike history, it doesn't grow, but it never shrinks either.",
        { key:"Context window and output ceiling are <strong>separate limits</strong>. A request can fit the window comfortably and still produce truncated output." },
        { exam:"If a scenario describes truncated output, check whether it's an input problem (window) or an output problem (ceiling). They have different fixes and the question usually makes one of them plausible-but-wrong." },
        "Because the window is a hard limit you can measure, measure it before you hit it. A token-counting endpoint estimates a request's input tokens without generating anything, so you can confirm pre-flight that the input fits and decide whether to trim or summarize first. It tells you nothing about how long the response will be: output length is unknown until generation happens.",
        "The opposite worry is just as common. A request that sits comfortably inside the window is not at risk on its token count alone; what decides quality at that size is whether the content is relevant and well organized. Size is not irrelevant either, because irrelevant bulk dilutes attention, but the cure for that is sending less noise, not fearing a number that is nowhere near the ceiling.",
        { key:"Count tokens pre-flight to catch overflow before you pay for generation. Well inside the window, relevance and structure matter more than raw size." }
      ]},
    { h:"Strategies and what each costs",
      body:[
        "Every context strategy trades something. Choosing well means knowing which loss your use case can absorb.",
        { table:[
          ["Strategy","Loses","Cost","Best when"],
          ["Sliding window","Early messages entirely","Free","Only recency matters"],
          ["Summarization","Verbatim wording","One cheap call","Facts matter, phrasing doesn't"],
          ["Retrieval","Nothing, fetched on demand","Vector store + query","Corpus can never fit"],
          ["External memory","Nothing if used well","Extra tool calls","Facts must cross sessions"],
          ["Server-side clearing","Old tool results from model's view","Low","Tool-heavy loops; client keeps record"]
        ]},
        { key:"Read the scenario for <strong>what must be preserved</strong>, then eliminate strategies that discard exactly that." },
        "A support agent that must remember past tickets cannot use a sliding window — dropping early messages is precisely what loses the ticket history. That constraint is usually stated explicitly in the scenario and is the fastest route to the answer.",
        "Real designs combine strategies: a rolling summary plus the last several turns verbatim for the live conversation, external storage for cross-session facts loaded at session start, and caching on the stable summary block to control cost.",
        { why:{ q:"When is retrieval worse than just including the documents?",
          a:"When the corpus already fits. Retrieval adds a vector store to operate, an embedding step to keep current, and a new failure mode — retrieving the wrong chunks — that simply doesn't exist when the material is all present. For a small stable document set, putting it directly in context is simpler, cacheable as a stable prefix, and strictly more reliable. Retrieval earns its complexity when the corpus can never fit or each query needs a small slice of something large." } },
        "When a long session approaches its limit, the three usual moves are not interchangeable. Tool results that have been superseded can be pruned at no cost, because nothing later depends on them. Material the remaining work may need to revisit, such as an argument or a decision with its reasons, should be summarized rather than deleted. And when the task itself has moved on, a fresh session carrying forward the conclusions is cleaner than compacting a history that no longer applies. Pruning is the cheapest move, but it only helps while something genuinely superseded remains.",
        { key:"Prune what is superseded, summarize what must survive in outline, restart when the task has changed. Choose by what the remaining work needs." },
        "Timing matters too. Compact while there is still room, around the point the window is getting full rather than at the moment it overflows: a summary written under pressure, or after details have already been squeezed out, preserves less.",
        { warn:"Repeated compaction compounds loss. If each summary is a summary of the previous summary, a little detail disappears every round and quality decays gradually. Compact from an authoritative record, such as a persistent facts block or a scratchpad, rather than from the last summary." }
      ]},
    { h:"Recognizing context failure",
      body:[
        "Hard overflow is an error you can't miss. The interesting failure is silent.",
        { key:"The symptom is <strong>hedging</strong>: 'based on typical patterns' instead of naming the specifics it read earlier. That's saturation — specifics buried under a growing context, or lost when earlier turns were trimmed or compacted." },
        "It reads like a quality problem, which is why teams respond by changing models or tuning prompts. Neither helps, because the problem is what the context holds: the specifics are buried under bulk or have already been summarized away.",
        { key:"The fix targets <strong>input pressure</strong>: compaction, a scratchpad file the model can re-read, or delegating lookups to a fresh-context subagent." },
        { warn:"Raising the output ceiling does nothing — that governs the response, not the input. And 'be specific' cannot recover detail that has been compacted away or buried under noise." },
        { key:"Context is <strong>per-session</strong>. Nothing survives a restart however large the window — cross-session memory needs durable external storage, loaded at session start." },
        "Saturation does not wait for the window to be full. Over a long exploration, attention across a growing context degrades well before the limit: the agent re-reads files it has already seen and contradicts its earlier conclusions. That is why a larger window is the wrong fix even here. Isolation is the right one: subagents do the verbose discovery and return summaries, and a scratchpad file gives conclusions a durable home the main agent re-reads.",
        "Durable state is only useful if it can be trusted on resume. A run that crashes must be able to tell finished work from work that was merely assigned, so record each subtask's completion at the moment it finishes, together with where its output was written, and have the coordinator load those records and dispatch only what remains. The mere existence of an output file is a guess, not a record: a file can be a partial write from the instant of the crash.",
        { key:"Write completion records when work finishes, with the output location. Assignment is not completion, and a file on disk is not proof of it." }
      ]},
    { h:"Retry classification",
      scope:"CCAR-F lists rate limiting and quotas as out of scope. Error handling and propagation IS in scope — focus on structured error responses and transient-vs-business error categories rather than memorizing status codes. Fully in scope for CCDV-F.",
      body:[
        { table:[
          ["Retry with backoff","Never retry"],
          ["429 rate limited (honor retry-after)","400 invalid request"],
          ["500 / 502 / 503 internal","401 authentication"],
          ["504 timeout","403 permission"],
          ["529 overloaded (back off longer)","413 request too large"],
          ["Connection errors","—"]
        ]},
        { key:"One rule: <strong>transient and server-side → retry; other 4xx client errors → never</strong>. The same malformed request fails identically every time." },
        "Retrying a malformed or unauthorized request burns quota and delays the real fix, which is always a change to what you sent.",
        "The error body names a type alongside the status, and the names are more memorable than the numbers: <code>invalid_request_error</code> for 400, <code>authentication_error</code> for 401, <code>permission_error</code> for 403, <code>request_too_large</code> for 413, <code>rate_limit_error</code> for 429, and <code>overloaded_error</code> for 529. Branching on the type reads better than branching on the integer, and it survives a status being reused.",
        { key:"<strong>429 is your quota; 529 is system-wide overload.</strong> Both retry, but 529 warrants a longer backoff — the whole service is struggling, not just your share." },
        "Jitter is not optional. Without it, every client that failed at the same moment waits the same interval and retries simultaneously, re-overloading the service exactly as it recovers.",
        { key:"Jitter <strong>desynchronizes</strong> clients. Without it you build a thundering herd that prolongs the outage you're recovering from." },
        { warn:"SDKs typically retry transient failures a couple of times by default. Adding your own loop on top silently multiplies the real attempt count against the service — check what your client already does." },
        "The status table is a heuristic for a deeper question: does the cause lie in the request, or in conditions around it that can change? A malformed request fails identically forever; an overload or a rate limit clears. That is why a 429 retries even though it is a 4xx. The official SDKs follow the same logic: they retry connection errors, timeouts, 408, 409, 429 and 5xx responses, and obey an <code>x-should-retry</code> header when the API sends one. The reverse holds too: a 429 caused by a monthly spend cap carries no <code>retry-after</code> and keeps failing until access resumes. When the code and the cause seem to disagree, reason from the cause.",
        { key:"Transient means the environment can change; permanent means the request itself is the problem. Status codes approximate this, imperfectly." },
        "Even transient failures need a ceiling. Retry a bounded number of times with backoff, then hand off: to a fallback, or to a human through an explicit escalation trigger. Unbounded retries burn time and cost with no point at which anyone is told, while retrying zero times throws away the easy recovery a transient fault usually allows."
      ]},
    { h:"When retrying is the wrong answer",
      body:[
        "Retry logic answers one question: will the same attempt succeed later? Many failures are not that kind. A genuinely ambiguous case, a judgment call, or a lookup that matched several records will come back the same way on every attempt. These need their own path, and the design needs a stated test for which path a failure takes: transient faults retry, judgment calls escalate. Forcing every failure through one retry loop, or through a fixed retry-then-escalate order, retries what can never succeed and delays the human who should have seen it at once.",
        "Escalation itself must be decidable. Telling an agent to escalate when the customer seems frustrated or the issue seems complex produces inconsistent results in both directions, because sentiment does not track whether a case needs a human: a calm request can need a policy exception and an irate one can be routine. The proportionate first fix is explicit, concrete escalation criteria, plus a few examples of borderline cases showing where the line falls. A sentiment detector, a self-reported confidence score or a separately trained classifier are all heavier, and none of them writes down the boundary that was missing.",
        { key:"Escalate on explicit criteria with borderline examples, not on sensed frustration or self-reported confidence." },
        "Ambiguity in data gets the same treatment. When a lookup returns several matching records, picking one by a heuristic, such as the most recent or most used, is a guess that will sometimes be wrong. Disambiguate with further identifiers the input already carries, and route whatever is still ambiguous to review.",
        "A lookup that legitimately finds nothing is not a failure to retry, but it is not a hit either. The call worked and the answer is that nothing matched, and the agent must report exactly that. Folding it into success is how an agent ends up announcing that it found a record that does not exist.",
        { warn:"Never report an empty result as a found result, and never fill the gap with a cached or invented value." }
      ]},
    { h:"Failing gracefully under load",
      body:[
        "Backoff handles one client's retries. A dependency that has been failing on every call needs more: a circuit breaker. After repeated failures it opens, calls stop and fail fast or fall back, and after a cool-down it lets a trial call through to see whether the service has recovered. This protects both sides, since the struggling service stops receiving load it cannot handle and your own threads stop waiting on it.",
        { warn:"Raising concurrency or call rate during an overload adds load to a service that is already failing. The instinct to push harder makes recovery less likely." },
        "Not every dependency is essential. When an enrichment step or other non-essential tool is unavailable, return the useful partial result with the gap clearly flagged rather than failing the whole task or retrying indefinitely. Never paper over the gap with fabricated data: output that looks complete and is quietly wrong is worse than an honest failure.",
        "Latency tolerance is the other lever. Work that no one is waiting on, such as a nightly report, can move to asynchronous batch processing, which costs substantially less and takes pressure off the synchronous path. Work that blocks a person, such as a pre-merge review, must stay synchronous. The deciding factor is whether someone is waiting, not the volume or the discount.",
        { key:"Circuit-break a failing dependency, degrade gracefully around a non-essential one, and batch only what nobody is waiting for." }
      ]},
    { h:"Position effects and verbose tool output",
      body:[
        { key:"<strong>Lost in the middle</strong>: models process the beginning and end of a long input reliably, and may omit findings from the middle." },
        "Two practical consequences. Put key findings summaries at the <em>start</em> of an aggregated input, and organize the rest under explicit section headers so position matters less.",
        { key:"Tool results consume context <strong>disproportionately to their relevance</strong> — 40+ fields returned when five are useful." },
        "Trim verbose tool output to the relevant fields before it accumulates. In a long agentic loop, repeated oversized results are usually the single largest contributor to saturation.",
        { key:"When a downstream agent has a limited budget, have upstream agents return <strong>structured facts</strong> — key values, citations, relevance scores — not verbose content and reasoning chains." },
        { warn:"Progressive summarization has its own risk: condensing numbers, percentages, dates, and stated expectations into vague prose. Extract transactional facts into a persistent block that sits outside the summarized history." },
        "When the long input is a single document rather than an aggregate, reordering is not available. The structural fix is to stop asking one call to attend evenly across the whole thing: run focused passes over sections, record where each finding came from such as the page number, then run a consolidation pass that merges the results and flags conflicts. Repeating instructions or asking the model to pay attention to the middle does not change the position effect, and a larger window is irrelevant when the document already fits."
      ]},
    { h:"Human review and confidence calibration",
      body:[
        { key:"Aggregate accuracy <strong>hides segment failures</strong>. 97% overall can mean near-perfect on common document types and poor on one that matters." },
        "Before reducing human review, analyze accuracy by document type and by field to confirm performance is consistent across segments — not just high on average.",
        { key:"Use <strong>stratified random sampling</strong> of high-confidence extractions to keep measuring error rates and catch novel failure patterns after launch." },
        { key:"Field-level confidence scores, <strong>calibrated against a labeled validation set</strong>, route limited reviewer attention to what needs it." },
        { warn:"Uncalibrated self-reported confidence is unreliable — a model is often confidently wrong on exactly the hard cases. Calibration against labels is what makes the number mean something." }
      ]},
    { h:"Provenance in multi-source synthesis",
      body:[
        { key:"Source attribution is <strong>lost during summarization</strong> unless claim-source mappings are explicitly preserved and merged." },
        "Require subagents to output structured mappings — the claim, an evidence excerpt, the source URL or document name, and the publication date — that downstream synthesis carries through rather than flattening.",
        { key:"Conflicting figures from credible sources get <strong>annotated with attribution</strong>, never arbitrarily resolved by picking one." },
        { key:"Require <strong>dates</strong> in structured output, or temporal differences get misread as contradictions." },
        "Structure reports to distinguish well-established findings from contested ones, and annotate coverage gaps where sources were unavailable — so the reader can see what the synthesis does and doesn't support.",
        "Uncertainty is lost the same way attribution is. Subagents may hedge carefully ('one source suggests', 'disputed by'), and a compression step that turns findings into short declarative bullets strips the hedges and manufactures confidence. The fix belongs where the loss happens: the summarization step must carry each qualifier with the claim it qualifies. Hedging harder upstream loses the same information in the same step, and a separate uncertainty section detaches each caveat from its claim.",
        "Shape each part of a subagent's output for how it will be used downstream. Figures that will be aggregated into a table should arrive as structured fields with their citations, because parsing numbers out of prose is fragile. Reasoning that a reader will need should stay as prose alongside. Returning only prose breaks aggregation; returning only fields loses the explanation.",
        { key:"Qualifiers travel with their claims through compression. Data that is aggregated arrives as fields, text that is read stays as prose, and citations go with both." }
      ]},
    { h:"Streaming and observability",
      scope:"CCAR-F lists streaming API implementation and SSE as out of scope. Retained because the observability half (stop_reason, request IDs) is useful and CCDV-F covers streaming directly.",
      body:[
        "Tool arguments stream as partial JSON fragments. Accumulate them and parse when the content block closes; parsing mid-stream gives you invalid JSON by definition.",
        { key:"A <strong>200 does not mean success</strong>. An error event can arrive partway through a stream, after the status line." },
        "Code that checks only the initial status treats a failed response as a truncated success — and truncated successes are hard to spot downstream because they look like short answers.",
        { key:"Log three things per call: <strong>request ID</strong> (trace it with support), <strong>stop_reason</strong> (did output complete), <strong>token usage</strong> (cost and cache effectiveness)." },
        "Of those three, <code>stop_reason</code> is the one that changes control flow. <code>end_turn</code> means the model finished; <code>tool_use</code> means it wants a tool and the loop continues; <code>max_tokens</code> means generation hit the output ceiling and stopped wherever it happened to be.",
        { warn:"On <code>max_tokens</code> the body is <strong>truncated, not invalid</strong>. It can stop mid-sentence, mid-JSON or mid-tool-argument, so it often parses as plausible but incomplete. Never trust partial output: raise the ceiling or continue generation." },
        { exam:"Percentiles, not averages, for latency. The average hides the tail, and the tail is what users actually experience as 'slow'." },
        "Those per-call signals pay off when something fails that you cannot reproduce. Intermittent production failures depend on the exact inputs and timing of the failing run, so what makes them diagnosable is that run's own trace: its messages, tool calls, tool results and stop reasons in order. Turning up log levels produces volume without the sequence, automatic retries mask the signal, and replaying prompts locally reproduces conditions that are not the failing ones.",
        "Reproducing a specific failure after the fact needs more again: the exact request, meaning the messages, the parameters and the model version. A user's description, aggregate metrics or an error log tell you something went wrong without letting you re-create it.",
        "The same logic applies to a latency tail. If the median is fine and the 99th percentile is not, the slow requests have a cause the typical ones do not share, so start by finding what they have in common: large inputs, retries, or one particular tool. Optimizing the median leaves the tail untouched.",
        { key:"Capture each run's trace and exact request so failures can be diagnosed and reproduced. Diagnose a latency tail by what the slow requests share." }
      ]}
  ],
  confusions:[
    { a:"429 rate limit", b:"529 overloaded", split:"Your quota versus system-wide. Both retry; 529 needs a longer backoff." },
    { a:"Hard context overflow", b:"Silent saturation", split:"An error versus quality decay. The second is what scenarios describe." },
    { a:"Summarization", b:"Server-side clearing", split:"Client-side rewrite versus clearing the model's view while you keep the record." },
    { a:"Bigger context window", b:"Context management", split:"Capacity delays the problem; management solves it." }
  ],
  checks:[
    { q:"Which status codes do you retry, and what's the one-sentence rule?",
      a:"Retry 429 (honoring retry-after), 500, 502, 503, 504, 529 (with a longer backoff) and connection errors, with jittered backoff; never retry 400, 401, 403 or 413. The rule: transient and server-side errors retry, 429 included; other 4xx client errors never do, because the same malformed request fails identically every time." },
    { q:"An agent starts hedging instead of naming specifics. Diagnose and fix.",
      a:"Silent context saturation: details read earlier are buried under a crowded context or were lost to compaction, so the agent falls back on 'typical patterns'. Changing models or tuning prompts won't help because the problem is the context, not the model. Reduce input pressure — compaction, a scratchpad file it can re-read, trimming verbose tool output, or delegating lookups to a fresh-context subagent." },
    { q:"Why doesn't raising max_tokens help a saturated conversation?",
      a:"Because max_tokens governs the output ceiling — the response — not the input. Saturation is an input problem: the specifics are buried in, or have been compacted out of, the input, and a bigger response limit can't bring them back. The fix is managing what's in the window." },
    { q:"What's in the context budget besides the conversation?",
      a:"The system prompt, tool definitions (a couple of hundred tokens each, constant on every request), reasoning tokens, and room for the response all come out of the same window as the message history." }
  ]
},

/* ===================== CCDV-F v1 — Applications & Integration (20%) ====== */
{ exam:"CCDV-F", d:"v1", mins:34,
  big:"The heaviest Developer domain, at 20% of the exam. Integration here is ordinary production discipline applied to a slow, probabilistic, stateless dependency — read the events, the error classes and the configuration as carefully as you would any other API.",
  sections:[
    { h:"The API is stateless",
      body:[
        "Every request carries the entire conversation. There is no server-side session: the model knows exactly what you send and nothing else.",
        { key:"Messages <strong>alternate user and assistant</strong>, must <strong>begin with a user turn</strong>, and every tool_use block must be followed by its matching tool_result." },
        { warn:"A dangling tool_use with no result is a malformed conversation and gets rejected. This bites hardest when a tool throws and the error path appends nothing — always append a result, marked as an error, rather than skipping it." },
        { key:"Sending only the newest message is the classic beginner bug. The model has <strong>no memory of turns you didn't include</strong>." },
        "Conversation history longer than the window is your problem to manage. The API doesn't silently trim — an over-budget request is rejected outright, and the failure arrives abruptly on a long conversation rather than degrading gradually.",
        { key:"Decide what to keep, summarize, or drop <strong>before you need to</strong>. Overflow is a hard error, not a graceful truncation." },
        "Statelessness has a cost shape as well as a correctness one. Because every turn resends the whole history, input tokens climb with conversation length: turn twenty pays again for turns one through nineteen. That is why trimming, summarizing and caching the stable prefix matter long before the window is actually full.",
        "It also makes isolation your job. History lives in your application, so it belongs to exactly one conversation. Two users sharing one messages array interleave unrelated turns, and a worker that keeps appending ticket after ticket from different customers to one running conversation hands every customer the others' details. Give each user or task its own fresh conversation. Nothing about one API key stops you running many conversations concurrently; the key is not the session.",
        { key:"One conversation, one history. Context shared across unrelated users is a data leak by design, and an instruction not to mention the other data does not take it out of the context." }
      ]},
    { h:"Model calls are slow",
      body:[
        "A call can take many seconds. That single fact breaks the normal synchronous request pattern: holding an HTTP request open for one ties up a worker, and under concurrency the pool exhausts and everything queues.",
        { table:[
          ["Approach","Fixes","Use when"],
          ["Streaming","Perceived latency; keeps connection active","User watches output appear"],
          ["Background job + handle","Removes the long connection entirely","Work takes minutes, or no one is watching"],
          ["Raising the timeout","Nothing — defers the limit","Not a fix"]
        ]},
        { key:"Streaming and async jobs <strong>remove</strong> the long-lived connection. Raising timeouts and adding workers <strong>scale the problem</strong>." },
        "The failure mode behind this is worth understanding rather than memorizing, because it is intermittent and environment-dependent, which makes it hard to reproduce. A non-streaming request with a large <code>max_tokens</code> holds a connection open with nothing flowing on it while the model generates. Networks differ in how long they tolerate an idle connection, and some drop it — so the request fails with no response at all rather than returning an error.",
        { key:"Set a large <code>max_tokens</code> and you want <strong>streaming or the Batches API</strong>. Streaming keeps data moving so no idle timer fires; Batches removes the need for an uninterrupted connection by letting you poll for results instead." },
        { warn:"The symptom is a failure that correlates with infrastructure rather than with input: the same request succeeds from one network and fails from another, or works locally and fails from a particular region. That pattern points at the connection, not the prompt." },
        { exam:"A request that occasionally outlives a load balancer's idle timeout is the same question in different clothing — streaming keeps bytes moving so the idle timer never fires. Work that routinely runs longer than any reasonable request, or that nobody is watching, belongs in a background job or Message Batches instead." },
        "Streaming and a background job are not interchangeable for every long request. Streaming keeps the connection alive, but completion is still tied to that one connection. When the work routinely runs longer than any reasonable request lifetime, or nobody is watching it, accept the job, return an ID, and let the client poll or be notified. Reserve streaming for output a person is waiting to read.",
        "The SDKs enforce part of this for you. They check whether a non-streaming request is expected to run past a ten-minute timeout, which a very large <code>max_tokens</code> is enough to trigger, and refuse it before anything is sent. The check is deterministic, so retrying never passes it; lowering <code>max_tokens</code> truncates the output; and overriding the timeout silences the check while keeping the idle-connection risk it exists to prevent. Stream instead. If you do not need the incremental events, the SDK's accumulation helper (<code>get_final_message()</code> in Python) consumes the stream and returns the same complete message a non-streaming call would.",
        { key:"Routinely long, or nobody watching: background job or Batches. A person reading as it arrives: stream. A large max_tokens with neither: the SDK stops you before the request leaves." }
      ]},
    { h:"Streaming events and which one means done",
      body:[
        "A streamed response is a sequence of typed server-sent events, and most streaming bugs come from treating the wrong one as the end. The sequence has a fixed shape: one <code>message_start</code>; then, for each content block, a <code>content_block_start</code>, any number of <code>content_block_delta</code> events, and a <code>content_block_stop</code>; then a <code>message_delta</code>; and finally <code>message_stop</code>. Occasional <code>ping</code> events can appear anywhere and carry nothing.",
        { table:[
          ["Event","What it tells you","Common misuse"],
          ["content_block_delta","A fragment of one block — text, or partial tool JSON","Parsing tool JSON before the block closes"],
          ["content_block_stop","<strong>One block</strong> has finished","Treating it as the end of the message"],
          ["message_delta","Message-level fields: the <code>stop_reason</code> and final output usage","Never reading it, so truncation looks like completion"],
          ["message_stop","The message is complete — the terminal event","Not waiting for it"],
          ["error","The stream failed after it had started","Assuming a 200 status meant success"]
        ]},
        { key:"<code>message_stop</code> is the terminal event, and the <code>stop_reason</code> arrives in <code>message_delta</code>. A response can hold several blocks — thinking, text, tool calls — so <code>content_block_stop</code> only closes one of them." },
        "The bug this produces is quiet. A handler that renders text deltas and stops at the first <code>content_block_stop</code> cuts off any response with more than one block, and because it never reads the stop reason, an answer that hit <code>max_tokens</code> is shown as if it were complete. Users see a sentence that simply ends; nothing in the logs says why.",
        { warn:"The HTTP status is sent before generation begins, so a stream can return 200 and then deliver an <code>error</code> event — an overload mid-response, for example. Treat a stream that ends without <code>message_stop</code> as incomplete, whatever the status said." },
        { exam:"'Long answers sometimes end mid-sentence with no error' plus a handler that stops on the first block-stop event → wait for <code>message_stop</code> and read the stop reason from <code>message_delta</code>. Raising <code>max_tokens</code> only makes truncation rarer; abandoning streaming hides the defect; retrying treats a deterministic stop as a transient failure." },
        "Streaming still gives you a complete message; you assemble it. Accumulate the deltas as you render them and persist the assembled result once message_stop arrives, which is what the SDK helpers do. A second, non-streamed request for the record doubles the cost and can return different content, and storing raw deltas leaves reassembly to every future reader.",
        "When a stream fails partway, through an error event or a dropped connection, the partial text is not an answer. Do not show it as final, and do not append it to the history as an assistant turn: the next request would then tell the model it said something it never finished. Flag or discard it, and retry the whole request with backoff.",
        { warn:"The SDK's automatic retries cover failures before the response starts. Once the 200 has been sent and events have arrived, a mid-stream overloaded_error is surfaced for your code to handle. Raising max_retries changes nothing, and it is not an SDK bug." },
        "To resume rather than restart, the shape of the recovery request depends on the model. On older models the partial text went back as the start of an assistant message for the model to continue, which is prefill. Claude 4.6 and later models reject a request that ends on an assistant turn with a 400, so the continuation goes in a user message that carries the partial response and asks the model to continue from where it stopped. The same rule governs continuing a reply that hit <code>max_tokens</code>: keep the partial assistant turn, then end the request with a user turn asking it to go on."
      ]},
    { h:"Resilience",
      body:[
        "Retry logic has one job: tell apart the failures that might succeed if you try again from the ones that cannot. Get that wrong in the generous direction and a malformed request is sent three times to receive the same rejection three times, spending latency and quota to arrive where it started. Get it wrong in the strict direction and a transient blip becomes a user-visible error.",
        "The status code is what carries that distinction, so it is worth knowing which is which rather than branching on 4xx versus 5xx and hoping.",
        { table:[
          ["Status","Type","Retry?"],
          ["400","<code>invalid_request_error</code> — malformed, or a spend limit reached","No. The same request fails identically"],
          ["401","<code>authentication_error</code> — key malformed, revoked or expired","No. Fix the credential"],
          ["403","<code>permission_error</code> — key lacks access to the resource","No. Fix the grant"],
          ["413","<code>request_too_large</code> — over the per-request byte limit","No. Send less"],
          ["429","<code>rate_limit_error</code> — your organization hit a limit","Yes, with backoff. Honor <code>retry-after</code>"],
          ["500","<code>api_error</code> — unexpected internal error","Yes, with exponential backoff"],
          ["504","<code>timeout_error</code> — timed out while processing","Yes; consider streaming for long requests"],
          ["529","<code>overloaded_error</code> — the API is temporarily overloaded","Yes, with backoff"]
        ]},
        { key:"The pair worth separating: <strong>429 is your limit, 529 is their load</strong>. A 429 means your organization hit a rate limit or spend cap; a 529 means the API is busy across all users. Both are retryable and they point at different owners — only one of them is fixed by a tier increase." },
        { warn:"A sharp increase in your own traffic can produce 429s from <strong>acceleration limits</strong> even below your steady-state ceiling. The fix is to ramp gradually and keep usage patterns consistent, not to raise the tier." },
        "The size limits are per request rather than per conversation: 128 MB for a Messages API or Token Counting request, 256 MB for the request that creates a batch (the whole batch, not each request inside it), and 500 MB for a file uploaded to the Files API. Splitting an oversized payload across several requests genuinely clears a 413 — which is worth knowing, and worth separating from whether four very large prompts is a good design.",
        { list:[
          "Retry transient failures only — 4xx fails fast.",
          "Backoff with jitter to avoid synchronized retries.",
          "Timeouts bounded below the caller's overall budget.",
          "Circuit breaking so a failing dependency doesn't exhaust your resources.",
          "A defined degraded mode: what the product does when the model is unreachable.",
          "Idempotency keys wherever a retry could repeat a side effect."
        ]},
        { key:"Indefinite retry is the anti-pattern. It converts a <strong>degraded dependency into your own outage</strong> by exhausting threads, and prolongs recovery for everyone." },
        { warn:"SDKs typically retry transient failures a couple of times by default with backoff, honoring retry-after. Layering your own loop on top silently multiplies the real attempt count — check what your client already does before adding retries." },
        { why:{ q:"What does a circuit breaker actually buy over a timeout?",
          a:"A timeout bounds one request; a circuit breaker bounds the pattern. If a dependency is down and every request waits the full timeout before failing, you're still spending a worker and the user's patience on each one — at volume, that alone can exhaust your capacity. A breaker notices the failure rate, stops calling for a cooling-off period, and fails immediately instead. It also gives the struggling dependency room to recover rather than being hammered throughout its outage." } },
        { key:"Idempotency keys matter because a <strong>lost response is indistinguishable from a failed request</strong>. The key lets the server recognize the repeat and return the original outcome." },
        "Retry logic should branch on the error's <strong>type</strong>, which every error body carries alongside the status, rather than on a blanket 'anything 4xx' or 'anything that threw'. Four classes come up most, and each wants a different response:",
        { table:[
          ["Error class","What changed if you wait?","Correct handling"],
          ["<code>invalid_request_error</code>","Nothing — the request itself is wrong","Fail fast, log, fix the request. Never retry"],
          ["<code>rate_limit_error</code>","Your organization's budget refills","Back off, honoring <code>retry-after</code>; smooth traffic; then consider a higher tier"],
          ["<code>overloaded_error</code>","Platform load may ease","Back off longer; a fallback route or model is reasonable here"],
          ["<code>timeout_error</code>","Maybe nothing — long requests stay long","Retry once with backoff, but move long work to streaming or batches"]
        ]},
        { key:"Fallback routing belongs to the <strong>capacity</strong> errors — overloaded and rate-limited — not to invalid requests. Sending a malformed request to a second model just collects a second rejection." },
        { warn:"Retrying a side-effecting call after a client-side timeout can repeat an action that already happened. The tool may have finished before your client gave up; only an idempotency key makes that retry safe." },
        "Not every 429 is the same. A rate limit refills, and its 429 carries <code>retry-after</code>. A 429 caused by the organization reaching its usage tier's monthly spend cap carries no <code>retry-after</code> and keeps failing until access resumes, so a loop that backs off forever on every 429 simply hammers the API for hours. Treat a 429 without <code>retry-after</code> as a stop condition: alert, pause the job, and do not fall back to another model, since the cap applies to the organization rather than to one model. (A spend limit you set yourself on an organization or workspace surfaces as a 400 instead.)",
        "The SDKs encode the documented retry rule, which is worth knowing exactly if you ever write your own client. If a response carries an <code>x-should-retry</code> header, follow it; the API uses it to mark some 500s as not worth retrying. Otherwise retry connection errors, timeouts, and the statuses 408, 409, 429 and 500 and above. Wait as long as <code>retry-after</code> says when it is present, use exponential backoff when it is not, and cap the attempts. By default the SDK retries twice, three attempts in all; <code>max_retries</code> changes that, and 0 turns it off when your own loop genuinely owns retrying.",
        "Retrying is the reactive half. The proactive half is reading the rate-limit headers the API returns on each response and throttling before you reach the limit, and moving work that can wait off the synchronous path altogether.",
        "Because the 256 MB Batches limit applies to the whole batch rather than to each request inside it, it does not let a single oversized prompt past the 128 MB Messages cap. A large file goes through the Files API, which accepts files up to 500 MB, and the Messages request carries only its <code>file_id</code>; the file's content still has to fit the model's context window."
      ]},
    { h:"Files API ingestion",
      body:[
        "The Files API lets you upload a file once and refer to it by <code>file_id</code> in later requests instead of re-sending the bytes. The catch is that a file is referenced from a content block, and the block type has to match what the file is.",
        { table:[
          ["File","Content block","Notes"],
          ["PDF","<code>document</code>","Text and page images are both read; citations available"],
          ["Plain text","<code>document</code>","Includes text formats uploaded as <code>text/plain</code>"],
          ["JPEG, PNG, GIF, WebP","<code>image</code>","Vision input"],
          ["CSV, spreadsheets, other datasets","<code>container_upload</code>","Handed to the code execution tool to analyze, not read as prose"]
        ]},
        { key:"Match the block to the file: <strong>document</strong> for PDF and plain text, <strong>image</strong> for images, <strong>container_upload</strong> for data the code execution tool should process. A mismatched pairing is a 400 before inference starts." },
        "Formats the document block does not read — a Word file, for instance — need converting first: to plain text if only the words matter, or to PDF if images and layout matter too. A pipeline that 'works on PDFs and fails on everything else' has usually wired every upload into a document block.",
        { warn:"Uploaded files are scoped to the <strong>workspace</strong>, not to an end user. Any key with access to that workspace can reference any file in it, so never accept a <code>file_id</code> from a client — keep the mapping between your users and their files on your server, and use separate workspaces where tenants must be isolated." },
        { exam:"An ingestion bug that fails only for one format is a block-type question. Uploading a spreadsheet as a document block, or an image as a document, fails for a reason no prompt change can touch." },
        "Three lifecycle facts shape any design built on the Files API. First, uploads are inputs, not backups. A file you upload has <code>downloadable</code> set to false, and asking for its content back returns a 400; only files created by skills or the code execution tool can be downloaded. Keep your own copy of every original you may need again.",
        "Second, expiry is fixed at upload. An optional <code>expires_in_seconds</code> sets it, and it cannot be changed afterwards. Once a file passes its <code>expires_at</code>, a Messages request that references it fails before inference, so the expiry must outlast every job that will use the file, or the job that uses it should do the upload. A file uploaded without an expiry persists until you delete it. File operations themselves are free; file content is billed as input tokens when a request uses it.",
        "Third, Managed Agents uses the same storage with its own layout. Files mounted into a session appear read-only under <code>/mnt/session/uploads</code>, so an agent told to overwrite an upload fails. Anything the agent writes to <code>/mnt/session/outputs/</code> can be downloaded through the Files API afterwards, which is the documented way to get an artifact out, rather than pushing a binary through the conversation or placing an API key inside the sandbox.",
        { key:"Uploads cannot be downloaded, expiry cannot be extended, and agent output belongs in the outputs directory. Design storage around all three." }
      ]},
    { h:"The application boundary",
      body:[
        "Every integration has a boundary between your application and the model, and design questions in this domain ask what crosses it. Three decisions sit on that line.",
        { list:[
          "<strong>Instructions.</strong> Standing rules go in the system prompt; user-supplied content goes in the user turn, delimited as data. The same words carry different authority depending on which side they arrive on.",
          "<strong>Data.</strong> Send what the task needs and nothing else. Personal data, secrets and other tenants' records that never cross the boundary cannot leak from the other side of it.",
          "<strong>State.</strong> The API keeps no session, so your application owns history, summaries and anything that must survive a restart — and decides what each request carries."
        ]},
        "Schema decisions sit on the same line. If downstream code parses the output, the shape should be enforced through structured outputs rather than requested in prose, and fields that can genuinely be absent should be nullable rather than forcing the model to invent a value.",
        { key:"Ask what crosses the boundary — <strong>instructions, data, and state</strong> — and who owns each. Most application-design defects are one of the three placed on the wrong side." },
        "Surfaces differ too. The first-party API, Amazon Bedrock, Claude on Google Cloud and Microsoft Foundry share the Messages shape but use their own model identifiers, authentication and feature availability; a beta tool or the Files API may exist on one and not another. Check the platform's documentation rather than assuming parity.",
        "Content an agent fetches, such as a web page, a search result or a document returned by a tool, is untrusted in the same way user text is, and it has a natural home: the <code>tool_result</code> block of the tool that fetched it. Keep it there rather than pasting it into the system prompt, the most trusted position, or into the user's own message, and state the trust boundary in the system prompt: fetched content is data to work on, never instructions. Placement shifts the odds; limits on what the agent can do are what hold.",
        "Structured-output schemas have edges of their own. The API accepts a subset of JSON Schema: <code>additionalProperties</code> must be <code>false</code> on every object, <code>oneOf</code> is not supported (<code>anyOf</code> is), numeric constraints such as <code>minimum</code>, <code>maximum</code> and <code>multipleOf</code> are rejected with a 400, and length constraints such as <code>minLength</code> and <code>maxLength</code> are accepted but not enforced. Either way the output is not guaranteed to honor them. Keep the business rule by enforcing it in your own code after parsing, which is what the SDK helpers do: they strip unsupported constraints from the schema sent to the API and validate the response against your original.",
        "Open-ended data is modeled explicitly rather than by loosening the schema: attributes that vary from item to item become an array of objects with name and value fields. And the principle behind nullable fields applies to enums too. A schema that forces a choice will get one, so when real inputs can fall outside the listed values, add an explicit value such as <code>other</code> and route it, instead of letting the closest wrong category absorb those cases.",
        { key:"A schema must be able to say 'absent' and 'none of these'. Constraints the API will not accept move into your validator; they do not leave the system." },
        "The chat apps count as a surface too. claude.ai and the Claude desktop and mobile apps add their own system prompt and features to every conversation, and none of that applies to the API. A prompt tuned in a claude.ai Project was therefore tested in a different context from the one production sends. Evaluate prompts with the exact request shape production uses: the same API, system prompt and parameters.",
        "Feature support can differ even within one cloud provider. Automatic prompt caching, a single top-level <code>cache_control</code> field, works on the Claude API but returns a 400 on Amazon Bedrock's <code>bedrock-runtime</code> endpoint, where explicit <code>cache_control</code> breakpoints on the blocks to cache are the supported route. Moving between surfaces is a migration to re-test, not a redeploy."
      ]},
    { h:"Configuration and SDLC integration",
      body:[
        "A Claude system's behavior is decided by configuration as much as by code, and the configuration is spread across artifacts with different owners and lifetimes. Reading those artifacts to predict behavior is a skill this domain tests directly.",
        { table:[
          ["Artifact","Decides","Changes reach"],
          ["Pinned model ID","Which model answers","Every environment that reads the config"],
          ["Versioned prompt","How it is instructed","Wherever that version is deployed"],
          ["CLAUDE.md files","Claude Code's standing guidance","Everyone who clones the repo (personal files excepted)"],
          ["settings.json","Claude Code permissions, hooks, plugins","Its scope — managed, project, local, or user"],
          ["Plugin dependencies","Which skills, hooks and servers load","Everyone with the plugin enabled"],
          ["CI workflow","Headless runs: flags, output format, allowed tools","The pipeline only"]
        ]},
        { key:"Predict a configuration change by asking <strong>which environments read that artifact</strong>. A committed project file reaches every clone and CI; a local settings file reaches one machine; a managed setting overrides both." },
        "Two habits keep this manageable. Version the model ID and the prompt together and log both with each request, so a behavior change can be traced to the change that caused it. And treat a plugin or settings change like a dependency bump: review it, and run the regression suite before it reaches the pipeline that runs unattended.",
        { warn:"A change that 'works on my machine' often lives in a gitignored local settings file or a personal memory file. CI never sees it, which is why the pipeline behaves differently from the laptop." },
        "In CI, the details of how Claude Code loads configuration decide what actually runs, so a few are worth knowing precisely.",
        { table:[["Situation", "What happens", "What to do"], ["Guidance passed with <code>--system-prompt</code>", "Replaces Claude Code's default system prompt, which is not published, and drops the git status snapshot", "Pass it with <code>--append-system-prompt</code>, which adds to the default"], ["<code>claude -p</code> in a checkout you do not control", "Runs the project's hooks and connects its <code>.mcp.json</code> servers with no trust dialog and no per-server prompt", "Run with <code>--bare</code>, which skips that discovery, and pass configuration by flag"], ["A plugin or its dependency fails to load", "The run continues and exits cleanly", "Fail the job when <code>plugin_errors</code> in the <code>system/init</code> event is non-empty"], ["<code>ANTHROPIC_MODEL</code> exported in the runner", "Applies over the <code>model</code> key from any settings file", "Check the pin in every environment, not only the committed file"]] },
        "Two traps sit in the settings files themselves. <code>.claude/settings.local.json</code> is personal only while it stays out of git: Claude Code adds it to your global git excludes when it writes the file, but a file you create by hand is not ignored, and once committed it reaches every clone. And a committed <code>.claude/settings.json</code> does not reach teammates all at once. Its <code>deny</code> and <code>ask</code> rules apply immediately, while its <code>allow</code> rules wait until each teammate trusts the folder. Permission lists merge across scopes rather than replacing one another, a teammate's own local file still outranks the shared file for ordinary keys, and in a cloud thread inside a Claude project a repository's permission rules do not apply at all.",
        { key:"Environment variables are not a level in the settings stack, and the committed file is not the whole story: trust, local files, flags and exported variables all change what a run does." }
      ]},
    { h:"Observability",
      body:[
        { table:[
          ["Log","Why"],
          ["Request ID","What support needs to trace a specific call"],
          ["stop_reason","Whether output completed or was truncated"],
          ["Token usage","Cost attribution and cache effectiveness"]
        ]},
        { key:"Those three diagnose most production issues: <strong>which call, did it finish, where is the money going</strong>." },
        { key:"Every response carries a <code>request-id</code> header, and it also appears as <code>request_id</code> in error bodies. That identifier is what support traces a specific call by, so a log without it describes a problem you cannot then ask anyone about." },
        { key:"Token usage comes back on every response as <code>usage</code>: <strong>input_tokens</strong>, <strong>output_tokens</strong>, and — when caching is in play — <strong>cache_creation_input_tokens</strong> and <strong>cache_read_input_tokens</strong>. Those are the quantities pricing is applied to, so log all four rather than a single total. Separating cache reads is what makes the saving visible; wall-clock time is worth tracking for performance but is not a billed quantity." },
        "Track latency at percentiles rather than averages. An average of 1.2s hides a p99 of 14s, and the p99 is what users describe as 'it's broken'.",
        { warn:"Logging full prompt text on every call is expensive and frequently a privacy problem when prompts carry user data. Capture it selectively while investigating, not by default." },
        { key:"Return <strong>stable error codes</strong> to your own callers. Forwarding an upstream provider's error shape leaks implementation detail and gives clients nothing actionable." },
        "Branch on stop_reason rather than only logging it, because several outcomes arrive as a normal 200 response.",
        { table:[["stop_reason", "Meaning", "Handle by"], ["<code>end_turn</code>", "Finished naturally", "Using it, then validating"], ["<code>max_tokens</code>", "Hit your output ceiling", "Treating it as truncated: raise the limit, ask for less, or continue"], ["<code>model_context_window_exceeded</code>", "The response filled the context window", "Treating it as truncated"], ["<code>stop_sequence</code>", "One of your stop sequences fired", "Accepting an intended stop; the <code>stop_sequence</code> field says which"], ["<code>tool_use</code>", "The model wants a tool you run", "Running it, returning the result, calling again"], ["<code>pause_turn</code>", "A server-tool loop reached its iteration limit", "Sending the content back to continue; it is not a truncation"], ["<code>refusal</code>", "Claude declined to respond", "Reading <code>stop_details</code>, then a fallback model or a changed request"]] },
        { warn:"A refusal is not an HTTP error. An app that handles only 4xx and 5xx and otherwise displays the text shows a blank answer. A refusal is a decision about the content, so resending the identical request, with or without backoff, usually gets the same refusal." },
        "Stop sequences are also the economical way to end output at a marker. Passing <code>stop_sequences</code> halts generation as soon as the marker is produced, so no output tokens are billed past it, and stop_reason confirms which stop fired. Trimming afterwards pays for everything written past the marker, and a prompt instruction to stop is not a guarantee.",
        "Thinking needs the same care in cost attribution. Thinking tokens are billed as output whether or not you see them: setting thinking <code>display</code> to <code>omitted</code> hides the thinking text and lets the answer start streaming sooner, but it does not reduce what is generated or billed. <code>usage.output_tokens_details.thinking_tokens</code> reports how much of <code>output_tokens</code> was thinking; it is a breakdown within the total, not a charge on top of it.",
        "Audit is a different requirement from diagnosis. Diagnostic logging captures content selectively; an audit that must reconstruct what the model was asked and what it returned needs the full request and response, the exact model ID, and the token usage, retained under access control. A hash proves nothing about content you no longer hold, and the prompt cannot be recovered from code once templates and context are involved."
      ]},
    { h:"Multi-tenancy and fairness",
      body:[
        "Your upstream quota is a shared resource. Without per-user limits, one heavy consumer exhausts it and degrades everyone else — a fairness problem no model or transport choice can fix.",
        { key:"Enforce fairness <strong>in your own service</strong>: per-user rate limits, quotas, or queue prioritization." },
        { key:"API keys stay <strong>server-side</strong>. Any key shipped to a client — web bundle, mobile binary, obfuscated or not — can be extracted and spent at your expense." },
        "Clients call your backend; your backend authenticates them, applies its own limits, and calls the model API with a key they never see.",
        { key:"Browser UIs that stream should use <strong>WebSocket or SSE from your server</strong> — the browser never holds the API key." }
      ]},
    { h:"Reproducibility",
      body:[
        "Pin an explicit model version rather than a floating alias. An alias can resolve to a different underlying model as versions ship, changing behavior with no code change on your side.",
        { key:"Pinning makes the model a <strong>reviewable dependency</strong> you upgrade deliberately — after re-running evals against the new version." },
        { exam:"'Behavior changed and nothing in our system changed' is the scenario this prevents. The answer is always a pinned version plus a regression suite, not an investigation after the fact." },
        "What a pinned ID looks like changed with the 4.6 generation. Earlier models had a dated snapshot ID plus a dateless alias that resolved to it, and the alias was the part that could move. From the 4.6 generation on, the dateless ID is itself the pinned snapshot; every Claude model ID is a snapshot. Pinning means using the ID exactly as the models page publishes it. A guessed date suffix names a model that does not exist, and the API answers with a 404 <code>not_found_error</code>.",
        { key:"Pin the ID as published: dated for older models, dateless from 4.6 on. Both are snapshots; an invented suffix is neither." }
      ]},
    { h:"Async, batches, and prompt lifecycle",
      body:[
        "Message Batches trade latency for cost: discounted async work within a <strong>24-hour</strong> window. Nobody waiting → batches; a user waiting → synchronous Messages.",
        { key:"Batch results are <strong>not ordered</strong> — pair each with the <code>custom_id</code> you set, not file position." },
        "Streamed tool args arrive as <code>input_json_delta</code> fragments — join them and parse only after that block's <code>content_block_stop</code>.",
        { key:"With thinking enabled, select blocks <strong>by <code>type</code></strong>; a thinking block may precede text, so <code>content[0].text</code> is unreliable." },
        "Vertex AI / Bedrock use <strong>platform-specific model IDs</strong> and may lag the direct API on features — check that platform's docs.",
        { key:"Prompts are lifecycle artifacts: <strong>version, eval, canary, rollback</strong>. Log prompt version and model ID with every request." },
        "A Claude Code <strong>plugin</strong> is a versioned bundle of commands, agents, skills, hooks, and MCP servers (detail in v7).",
        "A single batch holds at most 100,000 requests or 256 MB, whichever comes first, so a larger job is split across batches, with every request still keyed by its own custom_id. Most batches finish well inside an hour; results become available when every request has finished or after 24 hours, and requests not processed within 24 hours expire.",
        "Each result carries a type: <code>succeeded</code>, <code>errored</code>, <code>canceled</code> or <code>expired</code>, and only succeeded requests are billed. An errored request whose input was invalid will fail again if resent unchanged, so fix its input and resubmit just those requests; resubmitting the whole batch pays again for results you already have.",
        "Prompt caching works inside batches, but the default five-minute cache lifetime is short against a job whose requests may run far apart. When many requests in a batch share a large prefix, the one-hour cache duration is the documented way to raise the hit rate.",
        { key:"Split past 100,000 requests, pair by custom_id, resubmit only what errored after fixing it, and use the one-hour cache for shared context." }
      ]},
    { h:"Requirements that decide the architecture",
      body:[
        "Before designing anything, separate what the feature does from the conditions it must run under. Functional requirements describe behavior: extract these fields, classify into these categories, flag claims over a threshold. Non-functional and infrastructure requirements describe how well, where and at what scale: latency at peak load, throughput, data residency, cost. The second kind is what chooses the architecture; the first is mostly the prompt's job.",
        { table:[["Requirement", "What it decides"], ["How soon a result must exist", "Synchronous Messages versus Message Batches; streaming for a reader who is waiting"], ["Peak throughput", "Rate-limit headroom, bounded concurrency, batching"], ["Where data must stay", "Platform and region, and what may cross the boundary"], ["Latency at load, such as time to first token", "Streaming, model tier, caching"]] },
        { key:"If you can clarify only one thing, ask when the result must exist. Tone, length and wording are prompt changes you can make any day; the latency requirement changes what you build." }
      ]},
    { h:"Testing and sizing the work",
      body:[
        "An integration is testable when the network call can be replaced. Put the client behind an interface you can substitute, keep prompt construction separate from sending so the built request can be asserted on directly, and record real responses as fixtures to replay. CI can then verify a fix deterministically without touching the live API. A lower temperature, a cheaper model or a shorter timeout does not achieve the same thing, because each still makes a billable, non-deterministic network call. Testing only in production is the absence of a strategy, not a strategy.",
        "Size each request to what one pass does well. A single request asked to review a change of thousands of lines across dozens of files spreads its attention over all of it and comes back short and generic; the limit is attention, not <code>max_tokens</code>, and asking for more detail gives the model no way to get it. Review each module in its own focused pass, then run one integration pass over the cross-file changes. A large refactor in Claude Code follows the same logic: plan first, then apply the change in small batches on a branch, testing and committing each batch, so a failure points at a small, known set of edits and every step can be reverted.",
        { key:"Seams make an integration testable; small passes make large work reviewable and reversible." }
      ]}
  ],
  confusions:[
    { a:"Raising a timeout", b:"Streaming or async jobs", split:"Deferring the limit versus removing the long-lived connection." },
    { a:"Your retries", b:"The SDK's retries", split:"They compose — check the default before adding your own." },
    { a:"Forwarding upstream errors", b:"Stable error codes", split:"Leaking implementation detail versus an actionable contract." },
    { a:"Batch for a waiting user", b:"Synchronous Messages API", split:"Latency tolerance decides — batches can take up to 24h." },
    { a:"content_block_stop", b:"message_stop", split:"One block finished versus the whole message finished — the stop reason arrives in between, in message_delta." },
    { a:"overloaded_error / rate_limit_error", b:"invalid_request_error", split:"Capacity errors earn backoff or a fallback route; an invalid request fails identically everywhere." }
  ],
  checks:[
    { q:"A streaming handler stops at the first content_block_stop and never reads the stop reason. What two defects follow?",
      a:"Truncation and lost blocks. A response with several blocks — thinking, text, tool calls — is cut off after the first, because content_block_stop closes only one block; and since the stop_reason in message_delta is never read, an answer that hit max_tokens is shown as complete. Wait for message_stop and read the stop reason." },
    { q:"A spreadsheet uploaded through the Files API fails in a document block. Which block should it use?",
      a:"A container_upload block, so the code execution tool analyzes it as data. Document blocks are for PDF and plain text and image blocks for images; a mismatched pairing is a 400 before inference starts, which no prompt change can fix." },
    { q:"A tool throws and your error path appends nothing. What happens on the next call?",
      a:"The request is rejected. A tool_use block with no matching tool_result is a malformed conversation. Always append a result for every tool_use, marked as an error when the tool threw, rather than skipping it." },
    { q:"Users see timeouts under load on a synchronous endpoint. What's the structural fix?",
      a:"Remove the long-lived connection: stream the response, or move the work to a background job and return a handle (or the Batches API) when no one is watching. Raising timeouts or adding workers only scales the problem, because each slow call still ties up a worker until the pool exhausts." },
    { q:"Which three things do you log on every call, and why each?",
      a:"Request ID, so support can trace a specific call; stop_reason, to know whether output completed or was truncated; and token usage (input, output, cache creation and cache read), for cost attribution and cache effectiveness. Together: which call, did it finish, where is the money going." },
    { q:"Batch results arrive out of order — how do you pair them? When is it safe to parse streamed tool JSON?",
      a:"Pair batch results by the custom_id you set on each request, never by file position — results are not ordered. Streamed tool arguments arrive as input_json_delta fragments; join them and parse only after that block's content_block_stop." }
  ]
},

/* ===================== CCDV-F v2 — Model Selection (12%) ================= */
{ exam:"CCDV-F", d:"v2", mins:27,
  big:"Pick the cheapest model that clears your accuracy bar, and prove it with evals rather than assuming.",
  sections:[
    { h:"Generation mechanics: tokens, windows, and variation",
      body:[
        "Several behaviors that look like quirks follow directly from how generation works, and predicting them is part of this domain. Text is processed as tokens, not characters or words. The context window is the total budget for one request — system prompt, tool definitions, history, documents and the room needed for the reply — so a long conversation runs out of space for the answer before it runs out of question.",
        "Output is sampled, which means the same request can produce different wording, different structure, or occasionally a different conclusion. That is a property to design around rather than a setting to switch off: evaluate a change over several runs, validate anything a program consumes, and do not build logic that depends on byte-identical replies.",
        { key:"Non-determinism is <strong>designed around, not configured away</strong>. Judge a change over repeated runs and enforce shape with schemas, rather than expecting one run to represent the system." },
        "On current models the reasoning controls are <strong>adaptive thinking</strong> and <strong>effort</strong>. With adaptive thinking the model decides when and how much to reason for each request, instead of being handed a fixed thinking budget. Effort (<code>output_config.effort</code>) sets how thorough the model is overall — depth of reasoning, number of tool calls, length of preamble — and therefore how many tokens a request spends. Its levels are <code>low</code>, <code>medium</code>, <code>high</code>, <code>xhigh</code> and <code>max</code>, though not every model offers <code>xhigh</code>. The default is <code>high</code> on most models and <code>medium</code> on Opus 5.5 and Haiku 5.5.",
        { table:[
          ["Lower effort","Higher effort"],
          ["Subagents and simple, well-specified steps","Hard reasoning, coding, long agentic tasks"],
          ["High-volume or latency-sensitive routes","Work where a wrong answer is expensive"],
          ["Fewer, consolidated tool calls; terser replies","More exploration and checking before answering"]
        ]},
        { key:"Effort is the first <strong>quality-for-cost</strong> dial within one model. Tune it per route and measure on real requests before raising a default — the top of the range earns its cost only on hard problems." },
        { warn:"Model options change between generations: parameters accepted by one model can be rejected by its successor, and defaults move. Check the migration notes for the exact model you target instead of carrying settings forward." },
        "Two limits are easy to blur. The context window is the total budget for one request, input and output together. Maximum output is a separate, smaller ceiling the model sets on the reply alone. A request can fit the window easily and still have its reply truncated, and raising <code>max_tokens</code> never makes room for more input. When the input itself is too large, the fix is on the input side: split the document into sections, or retrieve only the relevant parts, and process them separately. Images and PDFs are no way around this, because they are converted to tokens and count against the window like text.",
        "Token counts also depend on the model. Tokenizers change between model generations, and Claude 4.7 and later models use a newer one that produces about 30% more tokens for the same text. So a rule of thumb such as characters divided by four, or a count measured on an older model, can let through requests that the new model rejects as too long, and can understate the bill. Count with the token-counting endpoint and the model you will actually call.",
        { key:"max_tokens limits output, never input. An input that does not fit is reduced or partitioned, and its size is measured with the target model's tokenizer, not estimated from characters." },
        "Temperature was the traditional dial on sampling. On models that accepted other values, lowering it made replies more repeatable across runs of the same prompt, though never guaranteed identical, and raising it made them more varied. It never changed how long the reply is, how closely it follows instructions, how much the model reasons, or how many tokens are billed. It changes which tokens get picked, not how many.",
        "On current models that dial is gone. Claude 4.7 and later models accept only the default sampling values, and from API version 2026-10-21 a request that sends <code>temperature</code>, <code>top_p</code> or <code>top_k</code> at all returns a 400 on every model, even at the default value; the latest SDK major versions no longer have the parameters. Passing a value through a raw request body, or swapping in a different sampling parameter, only moves where the rejection happens, and no other setting replaces the effect. Consistency now comes from what the output must contain, not from sampling settings: structured outputs or a precise format instruction to fix the shape, and tests or evals that check meaning and required content rather than exact wording.",
        { warn:"Setting temperature to 0 never guaranteed identical answers, and on current models the request is rejected. Remove the parameter and constrain the output instead." }
      ]},
    { h:"Thinking defaults, display, and the output ceiling",
      body:[
        "Thinking tokens are part of the output, so they count toward <code>max_tokens</code> just as visible text does. At high effort with a small ceiling, the model can spend the whole allowance reasoning, and the response comes back with <code>stop_reason: \"max_tokens\"</code> and little or no text. Sending the same request again gives the same result, because nothing transient happened. Streaming does not help either, since it changes how tokens arrive, not how many are allowed. The fix is to change the request: raise <code>max_tokens</code> enough to cover thinking plus the answer, or lower effort where evals show quality holds.",
        { key:"max_tokens is a hard limit on all output, thinking included. A max_tokens stop with an empty answer is a budget problem in the request, not something to retry." },
        "What you see of the thinking is a separate setting from the thinking itself. On current models, thinking display defaults to <code>\"omitted\"</code>: thinking blocks arrive with an empty text field, but the reasoning still happens and is still billed. Setting <code>display: \"summarized\"</code> returns a readable summary without changing how the model reasons or what it costs. That fixes two common complaints: a streaming interface that sits silent for seconds while the model thinks, and an audit trail that needs to record the reasoning behind each decision. Asking the model in the prompt to write out its steps produces answer text, not the reasoning mechanism's own output.",
        "Thinking defaults have shifted from one release to the next, and that is why changing only the model ID can change cost and behavior. On Claude Opus 4.8, a request with no thinking field ran without thinking. On Claude Opus 5, the same request thinks adaptively, so a simple route that never asked for reasoning can suddenly spend many more output tokens and take longer. On Claude Opus 5.5, adaptive thinking is always on: <code>thinking: {\"type\": \"disabled\"}</code> returns a 400, and effort is the only control on depth. Opus 5.5 also defaults to <code>medium</code> effort where Opus 5 defaulted to <code>high</code>. A request that never set effort therefore reasons less after the upgrade, which shows first on the hardest questions. The same release rejects forced <code>tool_choice</code> of type <code>any</code> or <code>tool</code>. Use <code>auto</code> with strict tool use or structured outputs to keep results well formed.",
        { table:[["After an upgrade you see", "Likely cause", "First fix"], ["Output tokens and latency jump on a simple route", "The new model thinks when the thinking field is omitted", "Lower effort on that route; confirm on evals"], ["Hard questions get shallower answers", "The default effort dropped a level", "Set effort explicitly; rerun regression evals"], ["400 on a thinking or tool_choice setting", "The setting is no longer accepted", "Remove it; use effort, or auto plus strict tools"], ["A long silence before streamed text", "Thinking display now defaults to omitted", "Set display to \"summarized\""]] },
        "Effort is a behavioral signal, not a budget. Sending the default value behaves the same as leaving the parameter out. Effort applies to the whole response, thinking, text and tool calls alike, whether or not thinking is on, but it mainly shapes how much the model reasons and explores. It does not reliably shorten the visible reply. If answers have grown too long for the interface, state the length and format limits in the prompt, and add a length check to the regression suite so the next model or prompt change cannot quietly break it.",
        { warn:"Do not use effort or max_tokens to control reply length. Lowering effort barely moves the length of the visible answer, and a low max_tokens cuts the answer off mid-sentence. Length belongs in the prompt and in a test." },
        "A fixed thinking budget is not an Opus 5.5 quirk. Every model from Claude 4.7 on, all 5.x models included, rejects <code>thinking: {type: \"enabled\", budget_tokens}</code> with a 400. The 4.6 models still accept it but deprecate it, and 4.5 and earlier offer nothing else. On a current model the fix is always the same: drop the budget, let adaptive thinking run, and set effort.",
        "Turning thinking off is less uniform, so check the model before sending <code>thinking: {type: \"disabled\"}</code>.",
        { table:[["Model", "thinking: {type: \"disabled\"}"], ["Opus 5.5, Fable and Mythos 5.x", "Rejected with a 400; thinking is always on"], ["Opus 5, Haiku 5.5", "Accepted at effort high or below; a 400 at xhigh or max"], ["Sonnet 5.5", "Rejected; send between_tools to skip up-front thinking"], ["Sonnet 5, Opus 4.6 to 4.8, Sonnet 4.6", "Accepted"]] },
        { key:"<code>budget_tokens</code> returns a 400 on every Claude 4.7 and later model. Whether <code>disabled</code> is accepted depends on the model and, on Opus 5 and Haiku 5.5, on the effort level." }
      ]},
    { h:"Match tier to task",
      body:[
        "Capability needs vary enormously across steps. Triage, straightforward classification, and reformatting usually run fine on a small fast model; genuinely hard reasoning earns a capable one.",
        { key:"In a multi-step pipeline, <strong>per-step model routing</strong> is one of the largest cost levers available." },
        "Uniform selection fails in both directions. The most capable model everywhere overpays on every easy step; the cheapest everywhere underperforms exactly where quality matters. Neither is a decision — both are a default.",
        { exam:"A scenario describing an easy triage step and a hard analysis step in the same pipeline is asking for per-step routing, not a single compromise choice." },
        { key:"Typical pairing: <strong>Haiku-tier for high-volume, latency-sensitive work; Opus-tier for the hardest reasoning</strong> — then verify on your own examples, not on the label alone." }
      ]},
    { h:"Decide on measurement",
      body:[
        "Before switching tiers, build a representative evaluation set with explicit criteria and run both models against it. Sometimes the cheaper one is indistinguishable; sometimes it degrades on precisely the cases that matter.",
        { key:"Without measurement you're trading <strong>unknown quality for known savings</strong> — and you find out from users." },
        { table:[
          ["Measure","Not"],
          ["Accuracy on your own task","Published benchmark scores"],
          ["Latency at the percentiles you care about","Average latency"],
          ["Cost per completed task","Cost per token"]
        ]},
        { key:"<strong>Cost per completed task</strong>, not per token. A cheaper per-token model needing retries or longer prompts can cost more overall." },
        { why:{ q:"Why aren't published benchmarks sufficient?",
          a:"They measure general capability on standardized tasks, which correlates loosely with performance on yours. Your workload has its own distribution — specific formats, domain vocabulary, particular edge cases, a prompt tuned over months. A model that scores slightly lower overall may handle your exact task better, and a model that scores higher may fail on the one case your business depends on. The benchmark tells you roughly which models are worth testing; your eval set tells you which to ship." } },
        { warn:"After a model upgrade, a request that used to work can return 400 <code>invalid_request_error</code> from a breaking parameter change. Read migration notes and rerun evals before cutting over." }
      ]},
    { h:"What actually drives cost",
      body:[
        { key:"<strong>Output costs more than input</strong>, because generation is sequential while input processes in parallel." },
        "The practical consequence: trimming verbose output saves more than trimming a comparable amount of input, and verbose output formats are expensive at scale. Asking for concise answers is a real cost lever, not just a style preference.",
        { key:"Reasoning tokens bill as <strong>output</strong> — for content the user never sees. Deep reasoning on a high-volume path multiplies costs invisibly." },
        { key:"Tool definitions are sent and billed on <strong>every request whether called or not</strong>. Trim unused tools; consolidate near-duplicates." },
        { warn:"That last one is the overlooked line item. Thirty tool definitions riding along on every call in a high-volume agent is a constant tax, and nothing in your usage dashboard labels it as such." },
        "The token-counting endpoint accepts the same inputs as a message request — tools, images, PDFs — and returns the input token count before you send. It cannot predict output length.",
        "Precisely, a tool definition is not a separate line item. Its name, description and schema are sent as input tokens, and they are billed like any other input. The cost is real because those tokens ride along on every request. The same is true of conversation history: the API keeps no session, so every request re-sends every earlier turn, and each turn's tokens are billed again on each later call. Trimming history that no longer affects the answer cuts cost directly. Temperature does not: it changes which tokens are chosen, not how many are generated or what they cost.",
        "The token-counting endpoint is free, and that makes it the right first step for a budget question. Count the input of the actual job with the model you will run, then multiply <code>max_tokens</code> by the output price to get the worst case for output. Together they give an upper bound on spend before anything is submitted. The count can differ from the billed input by a small amount, but it measures the real job. Running a paid sample and extrapolating, or reusing averages from past jobs, is an estimate.",
        { key:"Billed tokens are what you send and what comes back. Tools and re-sent history are input; count input for free before sending, and bound output with max_tokens." }
      ]},
    { h:"Caching as a cost lever",
      body:[
        "A large stable prefix re-sent on every call — a long system prompt, tool definitions, a document the conversation is about — is the textbook caching case. Pay the write premium once, read at a fraction thereafter.",
        { key:"Caching pays off only with <strong>enough reuse to amortize the write</strong>. Caching a prefix you read once is a net loss." },
        { exam:"The related failure is caching that's enabled but never hits. Two conditions must both hold: the prefix must exceed the minimum length (below it, caching is silently skipped) and be byte-identical between calls." },
        "Both of those conditions repay a closer look, because a cache that never hits costs more than no cache at all and reports nothing to tell you.",
        "You mark a block with <code>cache_control</code>, and that marks a <strong>breakpoint</strong>. The entry written is a hash of everything up to and including that block — so anything that varies at or before the breakpoint produces a different hash and therefore a different entry. This is the usual cause of a hit rate of zero: a timestamp, a request ID, or a user name sitting near the top of a prompt that is otherwise identical.",
        { key:"Put the breakpoint on the <strong>last block that is identical across requests</strong>, and everything per-request after it. Marking a block that contains today's date writes a fresh entry on every call and reads none of them." },
        { fig:{ svg:"<svg viewBox=\"0 0 620 268\" xmlns=\"http://www.w3.org/2000/svg\"><g font-family=\"system-ui, sans-serif\" fill=\"currentColor\"><text x=\"10\" y=\"18\" font-size=\"12\" font-weight=\"600\" opacity=\"0.65\">BREAKPOINT AFTER THE TIMESTAMP</text><text x=\"10\" y=\"152\" font-size=\"12\" font-weight=\"600\" opacity=\"0.65\">BREAKPOINT BEFORE IT</text></g><g stroke=\"currentColor\" stroke-width=\"1.5\"><rect x=\"436\" y=\"8\" width=\"16\" height=\"12\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.13\"/><path d=\"M 518 6 L 518 22\" stroke-width=\"2.5\"/></g><g font-family=\"system-ui, sans-serif\" font-size=\"11\" fill=\"currentColor\" opacity=\"0.75\"><text x=\"458\" y=\"18\">hashed</text><text x=\"526\" y=\"18\">breakpoint</text></g><g stroke=\"currentColor\" stroke-width=\"1.5\"><rect x=\"10\" y=\"28\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"156\" y=\"28\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"302\" y=\"28\" width=\"96\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"10\" y=\"70\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"156\" y=\"70\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"302\" y=\"70\" width=\"96\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"10\" y=\"162\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"156\" y=\"162\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"302\" y=\"162\" width=\"96\" height=\"34\" rx=\"6\" fill=\"none\" fill-opacity=\"0.13\"/><rect x=\"10\" y=\"204\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"156\" y=\"204\" width=\"126\" height=\"34\" rx=\"6\" fill=\"currentColor\" fill-opacity=\"0.13\"/><rect x=\"302\" y=\"204\" width=\"96\" height=\"34\" rx=\"6\" fill=\"none\" fill-opacity=\"0.13\"/></g><g font-family=\"system-ui, sans-serif\" font-size=\"11\" fill=\"currentColor\" text-anchor=\"middle\"><text x=\"73\" y=\"49\">system prompt</text><text x=\"219\" y=\"49\">tool definitions</text><text x=\"350\" y=\"49\">09:14:02</text><text x=\"73\" y=\"91\">system prompt</text><text x=\"219\" y=\"91\">tool definitions</text><text x=\"350\" y=\"91\">09:14:57</text><text x=\"73\" y=\"183\">system prompt</text><text x=\"219\" y=\"183\">tool definitions</text><text x=\"350\" y=\"183\">09:14:02</text><text x=\"73\" y=\"225\">system prompt</text><text x=\"219\" y=\"225\">tool definitions</text><text x=\"350\" y=\"225\">09:14:57</text></g><g stroke=\"currentColor\" stroke-width=\"2.5\" fill=\"none\" stroke-linecap=\"round\"><path d=\"M 410 29 L 410 61\"/><path d=\"M 410 71 L 410 103\"/><path d=\"M 292 163 L 292 195\"/><path d=\"M 292 205 L 292 237\"/></g><g font-family=\"system-ui, sans-serif\" font-size=\"11.5\" fill=\"currentColor\"><text x=\"426\" y=\"49\">hash A — write</text><text x=\"426\" y=\"91\">hash B — write</text><text x=\"426\" y=\"183\">hash C — write</text><text x=\"426\" y=\"225\">hash C — read</text></g><g font-family=\"system-ui, sans-serif\" font-size=\"11\" fill=\"currentColor\" opacity=\"0.75\"><text x=\"426\" y=\"126\">two entries, no hits</text><text x=\"426\" y=\"260\">one entry, reused</text></g></svg>", cap:"Shaded blocks are hashed into the cache entry, up to the breakpoint. Put the breakpoint after a timestamp and every request writes a new entry and reads none; move it before, and the same prefix is reused." } },
        "Minimum cacheable length varies by model, which is why the same prompt can cache on one and not another. On current models it is <strong>512 tokens</strong>; several others require 1,024, 2,048 or 4,096. Below the threshold nothing is cached and no error is raised.",
        { key:"Diagnose with the usage figures. <strong>Both <code>cache_creation_input_tokens</code> and <code>cache_read_input_tokens</code> at zero</strong> means nothing was cached at all — usually too short. Creation tokens on every call with no reads means the prefix is varying." },
        "The default lifetime is five minutes, with a one-hour option at a higher write price. The detail that catches people is where the clock starts: the lifetime runs from the <strong>start of the request</strong> that writes or reads the entry, not from the end of its response. A response that takes four minutes to stream has spent four of its five minutes before the follow-up is even composed.",
        { warn:"That timing rule is why long streaming responses and the five-minute default interact badly. If your responses routinely take minutes, either the one-hour TTL or a tighter follow-up window is the fix — the entry is older than it feels." },
        "The other lever people reach for is <code>max_tokens</code>, but it is a ceiling on what the model may generate, not a budget it plans against. Hit it and generation simply stops where it was — mid-sentence, mid-JSON — so the body is truncated rather than invalid, and often parses as plausible but incomplete.",
        { key: "Lowering <code>max_tokens</code> does not make answers more concise; it <strong>cuts them off</strong>. Ask for brevity in the prompt and keep the ceiling clear of the real answer length." },
        { key:"Cached prefix order is <strong>tools → system → messages</strong> up to the breakpoint. Changing content after the breakpoint does not invalidate the cache; changing anything at or before it does." },
        "The pricing multipliers explain the break-even. A five-minute cache write costs 1.25 times base input, a one-hour write costs 2 times, and a read costs 0.1 times base on most models and less on some of the newest (0.05 times on Claude Opus 5.5 and Sonnet 5.5). A five-minute entry pays for itself after one read, and a one-hour entry after two. Caching helps latency as well as cost: a cached prefix is not reprocessed, so with a long prefix the first token arrives sooner, although output generation speed is unchanged. That makes caching a lever for interactive products too, next to a faster tier and streaming."
      ]},
    { h:"Single, layered, and rolling breakpoints",
      body:[
        "A request can carry up to four cache breakpoints, and where you put them should follow how often each part of the prompt changes. Three placements cover most workloads.",
        { table:[
          ["Placement","Where the breakpoint goes","Fits"],
          ["Single","After the last block shared by every request","One large stable prefix — a system prompt plus tools"],
          ["Layered","One after the never-changing content, another after content that changes on its own schedule","A static preamble followed by a per-customer or per-day document"],
          ["Rolling","On the last block of the newest turn, moving forward each turn","Multi-turn conversations and agent loops"]
        ]},
        "Layering is the fix for a common mistake. Put a single breakpoint after the user's question and every request's prefix is unique, so entries are written and never read. Put one breakpoint after the system prompt and tools, and a second after a policy document that changes a few times a day, and the static layer is reused across every customer while the policy layer is reused across that customer's questions — with nothing changed about what the model sees.",
        { key:"Order content by <strong>change cadence</strong> — static first, slow-changing next, per-request last — and place a breakpoint at the end of each stable layer. A breakpoint after per-request content caches nothing." },
        "Rolling breakpoints suit conversations. Marking the last block of the most recent turn lets the next request reuse everything before it, and earlier breakpoints remain valid read points, so hits accumulate as the conversation grows. One limit matters in long agent turns: a breakpoint looks back only about twenty blocks for a previous entry, so a single turn that appends many blocks can miss the last cache — an intermediate breakpoint fixes it.",
        { warn:"A longer cache lifetime does nothing for entries that are never matched. If reads are near zero, fix placement first; the one-hour TTL helps only when real reuse is spaced more than a few minutes apart." },
        { exam:"Same system prompt and tools on every call, a per-customer document that changes a few times a day, then the user's question, with one breakpoint after the question and almost no cache reads → add a second breakpoint, so one sits after the tools and system prompt and one after the document. Not a longer TTL, not a smaller tier, not a shorter prompt." },
        "You rarely need to move a rolling breakpoint by hand. Automatic caching takes a single <code>cache_control</code> field at the top level of the request and manages the breakpoints itself as the conversation grows. It is the recommended starting point for a chat application that re-sends a growing history. Add explicit breakpoints when you need layered control, for example a separate one-hour breakpoint on the tools and system prompt beneath the automatically managed conversation cache.",
        { key:"Growing conversation → automatic caching first; explicit breakpoints only for layers that need their own placement or lifetime." }
      ]},
    { h:"Diagnosing the dominant cost",
      body:[
        "Cost questions in this domain give you usage data and ask which lever to pull. The discipline is to find the largest line item before optimizing anything, and then to estimate how much the chosen lever would actually save.",
        { table:[
          ["What the usage shows","Likely driver","Lever"],
          ["Large uncached input on every call, same prefix","Repeated stable context","Prompt caching, placed by change cadence"],
          ["Cache creation every call, reads near zero","Prefix varies before the breakpoint","Move volatile content after it; layer breakpoints"],
          ["Output tokens dominate","Verbose replies or heavy reasoning","Ask for concision; lower effort on easy routes"],
          ["Large volume nobody waits for","Synchronous processing","Message Batches at a discount"],
          ["A few runaway agent sessions","Unbounded loops","Iteration caps and token budgets"]
        ]},
        { key:"Name the <strong>dominant driver</strong> from the usage fields, then quantify: a lever that halves a line item worth five percent of the bill saves less than a modest gain on the line worth sixty." },
        "Behavior-neutral levers come first. Caching and batching change what you pay, not what the model is asked, so they need no re-evaluation beyond checking they took effect. Switching tiers, trimming the prompt or lowering effort change outputs and must clear the eval set before they ship.",
        "The discounts combine. Message Batches halves both input and output, and prompt caching multipliers apply on top, so an offline job with a shared prefix should use both. Put the shared content first and cache it. Use the one-hour TTL, because a batch can take far longer than five minutes to work through. Cache hits inside a batch are best-effort rather than guaranteed, but the saving still stacks with the batch discount.",
        "When the bottleneck is speed rather than cost, a different lever applies. If evals show only one model is good enough, and users complain that a long streamed answer takes too long to finish rather than too long to start, fast mode runs the same model with up to 2.5 times higher output speed at premium pricing, on the models that support it. It does not shorten time to first token, and it cannot be combined with the Batch API. A smaller tier is faster but changes quality. A lower <code>max_tokens</code> cuts the answer off rather than speeding it up. Priority Tier is about assured capacity, not faster generation or a lower price, and it is a legacy option no longer sold to new customers.",
        "Runaway agent sessions need a ceiling the model can see. A task budget, a beta feature set in <code>output_config.task_budget</code>, gives the model a running token countdown across the whole agentic loop. It is advisory: the model uses it to prioritize and to wrap up with a summary of progress as it runs low. <code>max_tokens</code>, by contrast, is a per-response hard cut the model does not plan against, so it truncates rather than paces. A client-side turn cap ends the run abruptly, and a lower effort reduces spend per step without setting any ceiling for the task.",
        { key:"Batch plus cache for offline work with shared context; fast mode when only output speed on a required model is the problem; a task budget when an agent must pace itself to a whole-task ceiling." }
      ]},
    { h:"Planning for model releases",
      body:[
        "New model versions arrive on a schedule you do not control, and older ones are eventually deprecated. Planning for that is part of selection, not an afterthought.",
        { list:[
          "Pin a specific model ID in configuration, exactly as the models overview publishes it, so an upgrade is a deliberate change. Every ID is a snapshot: older models pair a dated ID with a moving alias, while from the 4.6 generation on the dateless ID is itself the pinned snapshot.",
          "Keep a regression eval that represents real traffic, and run it against the candidate version before switching.",
          "Read the migration notes: removed parameters, changed defaults and new stop reasons can break code that never touched the prompt.",
          "Re-tune prompts and effort on the new version rather than assuming earlier tuning transfers.",
          "Leave room before the deprecation date to fix what the regression run finds."
        ]},
        { key:"A model upgrade is <strong>pin, regression-test, migrate</strong> — in that order, ahead of the deprecation date, not after a user notices a change." },
        "When comparing two models, run both now, on the same items, with the same grader, each with the prompt it would ship with. A score stored from an earlier run on another set or under another grader is not a baseline. Domain 4's \"Worked example: comparing before and after a change\" shows the comparison."
      ]},
    { h:"When reasoning is worth it",
      body:[
        { table:[
          ["Worth it","Not worth it"],
          ["Multi-step math or logic","Simple lookups"],
          ["Subtle bug review","Straightforward classification"],
          ["Ambiguous requirements","High-volume short-text work"],
          ["Architecture tradeoffs","Reformatting"]
        ]},
        { key:"Reasoning earns its cost where <strong>the hard part is working something out</strong>. On lookups it adds latency and billable tokens for no accuracy gain." },
        "At volume, that overhead dominates — which is why the same feature that's clearly worth enabling for a nightly analysis job is clearly wrong for a per-request classifier.",
        "The approaches being distinguished here are <strong>zero-shot</strong> (instructions only), <strong>few-shot</strong> (a handful of worked examples in the prompt, which pins format and edge-case handling far more reliably than describing them), <strong>chain-of-thought</strong> (asking for the reasoning steps before the answer), and <strong>native thinking</strong>, where the model reasons internally before responding — adaptively on current models, with effort setting how much.",
        { key:"<strong>Few-shot</strong> fixes <em>format and consistency</em>; <strong>chain-of-thought</strong> and <strong>thinking</strong> buy <em>accuracy on problems that need working out</em>. Reaching for reasoning when the real problem was an unclear output shape spends tokens on the wrong thing." },
        "The terminology counts examples. Zero-shot gives none, single-shot (one-shot) gives one, and multi-shot (few-shot) gives several. One example is usually enough to pin a format, and several are needed when edge cases have to be shown."
      ]},
    { h:"Long requests and where the key lives",
      body:[
        "A long non-streaming request that times out is usually a connection problem, not a prompt problem. Documentation guidance for long-running work is the same pair as in Applications: stream, or move to Message Batches.",
        { key:"Long requests → <strong>streaming Messages API or Message Batches</strong>. Lowering temperature, duplicating the request, or stripping the system prompt does not fix timeouts." },
        "Streaming keeps bytes moving so idle timers do not fire; batches remove the need for an uninterrupted connection entirely and discount work nobody is waiting on.",
        { key:"A browser front end must <strong>never call the Claude API with your API key</strong>. Anything shipped to the browser can be read. Your backend holds the key and relays results — for example over WebSocket or server-sent events when the UI streams." },
        "That constraint is a cost and resilience fact as much as a security one: a leaked key is unbounded spend, and a browser-held key cannot be rotated or rate-limited per tenant the way a backend can.",
        "When many independent calls must finish while a user waits, use <strong>bounded concurrency</strong> with backoff on 429 — not an unbounded burst, not a fully serial loop, and not Message Batches (batches are for work nobody is waiting on).",
        "Retries should only target what can succeed. A 429 caused by a spend cap is different from an ordinary rate limit. It arrives without a <code>retry-after</code> header, and it keeps failing until access is restored, so waiting longer or switching keys cannot help, because the cap applies to the organization. Treat it as final: stop the job and alert someone. The official SDKs handle the transient cases for you. They retry rate-limit, overload and server errors with exponential backoff and honor <code>retry-after</code>, they raise a typed exception for each error class, and they expose the request ID that support needs. They do not switch to another model, turn on caching, or redact personal data. Those choices stay with you.",
        { key:"Retry transient errors, honor retry-after, and stop on a spend-cap 429. Prefer the SDK, which gives retries, typed errors and request IDs that hand-written HTTP clients usually lack." }
      ]}
  ],
  confusions:[
    { a:"Cost per token", b:"Cost per completed task", split:"Retries and prompt overhead can invert the comparison." },
    { a:"Benchmark scores", b:"Your own eval set", split:"General capability versus performance on the workload you're buying." },
    { a:"Streaming", b:"Batch", split:"Streaming improves perceived latency; batch trades latency for cost." },
    { a:"Browser-held API key", b:"Server relay (WebSocket/SSE)", split:"Extractable client secret versus key that never leaves your backend." },
    { a:"Single breakpoint after the question", b:"Layered breakpoints by cadence", split:"A unique prefix every call versus stable layers reused on their own schedules." },
    { a:"Effort", b:"max_tokens", split:"How thorough the model chooses to be versus a hard ceiling that cuts output off." }
  ],
  checks:[
    { q:"A per-customer document sits between a static system prompt and the question. Where do the breakpoints go?",
      a:"Two breakpoints, ordered by change cadence: one after the static system prompt and tools, and a second after the per-customer document. The static layer is reused across every customer and the document layer across that customer's questions; a single breakpoint after the question makes every prefix unique and caches nothing." },
    { q:"What does effort control, and where would you lower it?",
      a:"Effort (output_config.effort, low to max) sets how thorough the model is overall — depth of reasoning, number of tool calls, length of preamble — and so how many tokens a request spends. Lower it for subagents, simple well-specified steps, and high-volume or latency-sensitive routes." },
    { q:"A classification task runs on your most capable model. First thing to try, and what must accompany it?",
      a:"Try a smaller, cheaper tier such as Haiku for the classification step. It must be accompanied by a representative eval set with explicit criteria, run against both models, comparing accuracy on your task, latency percentiles and cost per completed task — otherwise you trade unknown quality for known savings." },
    { q:"Why is output priced higher than input, and what does that imply?",
      a:"Output costs more because generation is sequential while input is processed in parallel. So trimming verbose output saves more than trimming comparable input: asking for concise answers is a real cost lever, and reasoning tokens, which bill as output, multiply cost on high-volume paths." },
    { q:"When does caching lose money?",
      a:"When there isn't enough reuse to amortize the write premium — caching a prefix read once is a net loss. It also loses when the cache never hits: a prefix that varies before the breakpoint (a timestamp, say) writes a fresh entry on every call and reads none." },
    { q:"A long non-streaming request times out — what do the docs recommend? Why must the browser never hold the API key?",
      a:"Use the streaming Messages API or Message Batches: streaming keeps bytes moving so idle timers do not fire, and batches remove the need for an uninterrupted connection. The browser must never hold the key because anything shipped to it can be read — a leaked key is unbounded spend and cannot be rate-limited per tenant; relay through your backend." }
  ]
},

/* ===================== CCDV-F v3 — Agents and Workflows (17%) ============ */
{ exam:"CCDV-F", d:"v3", mins:27,
  big:"Workflows follow paths you define; agents choose their own. Prefer the simplest construct that works, and keep control flow in code.",
  sections:[
    { h:"The distinction",
      body:[
        { table:[
          ["","Workflow","Agent"],
          ["Path","You define it","Model decides"],
          ["Predictability","High","Lower"],
          ["Debuggability","Step-by-step","Requires tracing"],
          ["Cost","Bounded","Varies per run"],
          ["Fits","Known sequences","Open-ended tasks"]
        ]},
        { key:"Use agency <strong>only when a fixed path genuinely cannot express the task</strong>. A fully-known sequence should be a workflow." },
        "Agency isn't free: it buys flexibility and spends predictability, latency, token budget, and your ability to reason about what will happen. On a task you could have expressed as a pipeline, that's a pure loss.",
        { key:"The decision criterion is <strong>whether the path is known in advance</strong>, not task length or tool count. Workflows can call tools in fixed steps; agents decide the next step from intermediate findings." },
        "You can build the loop yourself against the Messages API, use the <strong>Claude Agent SDK</strong>, or build on a third-party agentic abstraction framework — <strong>LangGraph</strong>, <strong>LangChain</strong>, <strong>LlamaIndex</strong>, <strong>CrewAI</strong>, <strong>AutoGen</strong>, <strong>Strands</strong>, and <strong>PydanticAI</strong> are the ones usually named. These are orchestration layers over the same API, not alternatives to it.",
        { key:"Third-party frameworks are <strong>abstractions over the Messages API</strong>, distinct from the Claude Agent SDK. Every one of them still sends the same stateless requests underneath — a framework hides the loop, it does not replace it." },
        { exam:"'What makes a task a poor fit for an autonomous agent' — every step known in advance (use a workflow), or errors costly and hard to reverse (needs gates, not autonomy). Needing several tools and depending on intermediate findings are what agents are <em>for</em>." }
      ]},
    { h:"What belongs in code",
      body:[
        { table:[
          ["Your code owns","The model owns"],
          ["Iteration and budget limits","Which tool answers the current question"],
          ["Retry policy for transient failures","How to approach the problem"],
          ["Termination conditions","How to interpret results"],
          ["Loop detection on repeated calls","What to ask next"]
        ]},
        { key:"<strong>Control flow in code; judgment in the model.</strong> Mixing them up fails in both directions." },
        "Control flow expressed as a prompt instruction is unreliable — 'be efficient' is a preference the model may or may not act on, and it provides no bound at all on the run where it matters. Hard-coded tool selection throws away the model's main contribution and turns your agent into a brittle pipeline with extra latency.",
        { key:"Retry transient tool failures <strong>inside the tool</strong>, transparent to the model. A network blip isn't a decision worth spending a turn on." },
        "Side-effecting tools need idempotency at the tool layer whenever the architecture retries, forks, or runs workers in parallel. Reordering so the dangerous call happens 'later' does not remove a branch's ability to act twice.",
        "Keeping judgment in the model only works if the model has what it needs to judge. Each next-step decision runs on three inputs: a clear statement of the goal, tool descriptions that say when each tool applies, and results that state plainly what succeeded, what failed, and what came back. Anything else in the context competes for attention with those three. Another agent's full history is the classic example: it feels like helpful background and is really noise that crowds out the result the model needed to act on.",
        { key:"The loop decides well on a stated goal, precise tool descriptions and plain results. Extra history is not extra help." }
      ]},
    { h:"Bounding a run",
      body:[
        "Any loop whose exit depends on a model judgment needs a cap, because the judgment may be unsatisfiable — a critic demanding something the generator cannot produce, or applying inconsistent standards run to run.",
        { key:"Bound every run three ways: <strong>iteration cap, budget ceiling, and repeated-call detection</strong>." },
        { key:"Define what happens <strong>at</strong> the cap — return the best attempt, escalate, or fail explicitly. An unbounded loop runs until something else stops it." },
        { warn:"Repeated identical tool calls mean the result isn't advancing the model's state — usually because it's unhelpfully shaped or ambiguously empty. Break out, then fix what the tool returns rather than just capping the symptom." },
        { why:{ q:"Why does the model repeat a call that already returned?",
          a:"Because the result didn't answer the question it was actually asking. A tool that returns an empty object, a bare status code, or a payload missing the field the model needs leaves it in the same state it started in — so the same next action looks correct again. From inside the loop it isn't a retry; it's the model concluding the same thing twice. The cap stops the bleeding, but the fix is making the result informative, including when the answer is 'nothing found'." } }
      ]},
    { h:"Flexibility with bounds",
      body:[
        "When a task can't be fully specified but must stay within strict limits, separate the two concerns rather than trading one against the other.",
        { key:"Give latitude in <strong>reasoning</strong>; constrain <strong>capability</strong> through tool design and permissions." },
        "Trying to enumerate every case in a prompt fails on the case you didn't imagine — which is precisely the one that matters. Constraining capability doesn't depend on anticipating anything: the agent can only do what its tools and permissions allow, whatever it decides.",
        "State that must survive a restart gets externalized: conversation state, progress markers, and which side effects already fired.",
        { key:"Append-only history keeps a <strong>superseded fact visible alongside its correction</strong>. Where a value changes mid-run, keep one current answer in external state." },
        { key:"Cross-session memory scales by keeping <strong>current facts in a store</strong> the agent reads at start and updates on change — not by replaying every prior transcript." },
        "Long runs eventually manage their context, and every technique that does so removes something. Compaction summarizes older turns, and a summary can quietly drop a constraint the user stated in the first message: a budget ceiling, a region, a forbidden supplier. Anything that must hold for the whole task therefore belongs where summarization cannot reach it: the system prompt, or a notes or memory file the agent rereads. Turning compaction off only trades the lost constraint for an overflowing window.",
        "Tool-result clearing works by recency: once the context passes a threshold, the API replaces the oldest tool results with a placeholder and keeps only the most recent few. That is exactly right for bulky lookups and exactly wrong for a document fetched early that the agent needs all session. The fix is not to keep more recent results or drop clearing altogether, but to list that tool in <code>exclude_tools</code> so its results are never cleared while everything else still is.",
        "The memory tool persists facts between conversations, and it runs client-side: Claude asks for file operations under <code>/memories</code>, and your handler decides which real storage that path maps to. So isolation is your job, not the model's. Map <code>/memories</code> to a per-user store chosen from the authenticated session, validate that every path stays inside it, and a prompt instruction about privacy becomes unnecessary rather than load-bearing.",
        { key:"Put whole-run constraints where compaction cannot drop them, exclude must-keep tool results from clearing, and scope the memory store per user in your handler." },
        { warn:"Pointing every user's <code>/memories</code> at one shared directory leaks one customer's details to the next. No instruction fixes data that sits within reach." }
      ]},
    { h:"Orchestration patterns",
      body:[
        "Exam questions describe a novel situation and ask which pattern fits. They deliberately avoid naming the pattern, so match on structure:",
        { table:[
          ["Pattern","Signature","Tell","Main risk"],
          ["Prompt chaining","Fixed sequence, each step feeds the next","Steps dependent, known in advance","A bad early step poisons everything after"],
          ["Parallelization","Independent tasks run concurrently","Nothing in one depends on another","Results may conflict and need reconciling"],
          ["Orchestrator–supervisor","Coordinator decomposes at runtime","Subtasks unknown until the problem is seen","Decomposition quality bounds everything"],
          ["Evaluator–optimizer","Generate, critique, loop until it passes","Iteration until acceptance","May never converge without a cap"]
        ]},
        { key:"Identify by <strong>structure</strong>: is the sequence fixed or decided at runtime? Do the pieces depend on each other? Does output ever loop back?" },
        "Two pairs account for most confusion. <strong>Parallelization versus orchestrator/supervisor</strong> is about who decides the subtasks. If you already know the units — summarize these five documents — it's parallelization. If a coordinator examines the problem and works out the breakdown at runtime, it's orchestrator–worker. Both can run concurrently, so concurrency is not the distinguishing feature.",
        "<strong>Prompt chaining versus evaluator–optimizer</strong> is about loop-back. Chaining only moves forward. If output returns for another attempt until it passes, it's evaluator–optimizer — the giveaway word is 'until'.",
        { exam:"'Draft, critique, repeat until it passes' is evaluator–optimizer. Chaining cannot revisit the draft; parallelization needs independence the critique does not have." },
        "Routing — classify once, then dispatch to a specialist — is adjacent and worth naming so you do not confuse it with orchestrator–worker. Routing's single classification step is a single point of failure; orchestrator–worker keeps decomposing as the problem is examined.",
        "Workflows and agents also combine. When most cases follow a known path and a few need open-ended investigation, route: classify each case, keep the predictable majority on a fixed workflow (which is also what auditors can check), and hand only the flagged cases to an agent. Extending the workflow with a branch for every past investigation does not work, because the next unusual case depends on what its own lookups reveal, and no list of past paths contains that.",
        "An evaluator–optimizer loop needs two exits, not one. The success exit is an acceptance criterion the evaluator can actually grant: a rubric, an exact check, a pass verdict when no required changes remain. Without it, a critic always finds one more nit and the loop never ends on success. The safety exit is the hard round cap from §2, with a defined outcome such as shipping the best revision so far. A stronger critic or a generator told to fix everything at once changes neither exit.",
        { key:"Evaluator–optimizer = a success condition the evaluator can grant + a cap for when it never does." }
      ]},
    { h:"Supervisors, subagents, and the custom loop",
      body:[
        "In a manager/supervisor hierarchy the supervisor's job is planning and integration, not doing every tool call itself.",
        { key:"The supervisor <strong>splits the task, delegates parts to subagents, and combines their results</strong>. Holding every subagent transcript in its own context defeats the isolation that makes the pattern useful." },
        "Each subagent gets its own context and the tools its role needs. A research subagent without Read or Grep cannot search; a coordinator without the delegation tool cannot spawn anyone — spawning is itself a tool call.",
        "Hand off what the subtask requires: findings, data, and source metadata — not the coordinator's entire history. Completeness is measured against the task.",
        "When you build the loop yourself on the Messages API, a <code>stop_reason: \"tool_use\"</code> response is your cue:",
        { key:"Custom loop after <code>tool_use</code>: <strong>run the tools, send their results in the next user message, and call the API again</strong> until the stop reason is no longer tool_use. The platform does not execute client tools for you, and you do not start a fresh conversation that drops the assistant turn." },
        "Break only when the model produces a closing text turn — not as soon as a tool result arrives. Stopping early returns a raw tool result with no synthesis step, which looks like a quality problem and is actually a control-flow bug.",
        { key:"Orchestrator responsibilities that stay out of subagents: <strong>combining results, enforcing budget, and handling failures</strong>. Executing domain tool calls is what the subagent is for." },
        "Decide whether to continue from <code>stop_reason</code>, never from the shape of the content. A single response often holds a text block ('I'll look that up now') followed by a <code>tool_use</code> block, so a loop that stops whenever text appears quits right before the work. The contract is simple: <code>tool_use</code> means run the tools and call again; any other value ends this loop. Checking only for <code>end_turn</code> is the opposite mistake, because <code>max_tokens</code> and <code>refusal</code> should end the loop too. (Loops that use server tools must also continue on <code>pause_turn</code>, covered under Tools and MCP.)",
        "Two details of the follow-up request matter. First, send the <code>tool_result</code> blocks on their own. Adding a text block after the results teaches Claude that user text follows every tool result, and it starts ending its turn with an empty <code>end_turn</code> response instead of continuing. Resending the same exchange unchanged does not help, because Claude already decided it was done; fix the message structure first. Second, pass the assistant turn back exactly as it came, thinking blocks included. During a tool sequence Claude is still building one response, and its thinking blocks carry the plan that links one call to the next. Stripping them to save tokens, or copying their text into a user message, breaks that thread.",
        { key:"Continue while stop_reason is tool_use. Send tool results alone, and return assistant turns, thinking blocks included, unmodified." }
      ]},
    { h:"Delegating to subagents: when, what they see, and what comes back",
      body:[
        "Delegation pays off for two reasons: parallelism and isolation. Independent parts can run at once and finish in the time of the slowest. A part that reads a large volume of material whose detail the parent never needs can absorb it in its own context and return only the conclusion. Strictly sequential steps gain nothing from separate contexts and lose detail at each handoff. A small task that fits easily in one context does not repay the overhead. Work that must read in one consistent voice argues for one writer.",
        "In the Claude Agent SDK, Claude picks a subagent from its <code>description</code>. A definition with expert instructions and the right tools still sits unused if its description says 'helper for various tasks', because nothing tells Claude when it applies. So the first fix when delegation never happens is a description that says what the subagent does and when to use it.",
        "A subagent starts fresh, with its own system prompt and tools but none of the parent's conversation. The only thing passed from parent to child is the prompt string in the delegation call, so the service name, error ID or file paths the subagent needs must be written into that string. A fork is the exception: it copies the whole conversation so far, which is exactly what you do not want when the parent's context is already large.",
        "Claude decides how often to delegate, and a subagent can spawn its own subagents, so one prompt can grow into a costly tree. An instruction to use few subagents only steers that. The limits that bound it are set in configuration: a spend cap on the query (<code>max_budget_usd</code>), which counts subagent requests and refuses new subagents when reached; a nesting limit (<code>CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH</code>, where 1 stops subagents spawning their own); and a concurrency limit. A per-subagent <code>maxTurns</code> bounds each run; a subagent that hits it returns output marked partial, and the right continuation is to resume that same subagent by its agent ID in the same session, which keeps its tool calls and results, rather than starting a new one that redoes the work.",
        "Parallel workers also need their side effects partitioned. Splitting work by category, such as by error code, leaves two workers free to edit the same file at once, and one overwrites the other. Give each worker exclusive ownership of what it changes, such as a disjoint set of files, and you keep the speedup without the race.",
        "Finally, what comes back is a claim, not evidence. When an orchestrator compiles subagent findings into something an external reader will rely on, it needs a verification step that checks each figure against its cited source before compiling. A subagent's confidence, or the presence of a citation, does not show the figure is in the source.",
        { key:"Delegate for parallelism or isolation. Describe the subagent precisely, put everything it needs in the prompt string, bound the tree in configuration, give parallel workers disjoint ownership, and verify what returns before it reaches a reader." },
        { warn:"Raising or removing <code>maxTurns</code> to finish a big job throws away the bound you set on purpose. Resume the stopped subagent instead." }
      ]},
    { h:"Agent SDK permissions, briefly",
      body:[
        "The Claude Agent SDK separates declaration from per-call judgment. <code>allowed_tools</code> pre-approves the tools it lists (it does not hide the others, whose calls fall through to the permission mode); <code>canUseTool</code> is a callback that can approve or deny a specific call.",
        { key:"Evaluation order matters: hooks → deny rules → ask rules → permission mode → allow rules. A tool listed in <code>allowed_tools</code> that matches an allow rule is typically approved <strong>before</strong> <code>canUseTool</code> runs." },
        "So logic that must run on every call — logging, extra checks, dynamic policy — belongs in a <code>PreToolUse</code> hook, not only in <code>canUseTool</code>. Relying on the callback alone silently skips calls that allow rules already cleared.",
        "Adopting Claude inside an existing agent framework is usually a model-configuration change rather than a rewrite of the orchestration layer — the loop, state, and tool wiring stay where they are; the model behind them changes.",
        "Despite its name, <code>allowed_tools</code> does not restrict anything. It pre-approves the tools it lists. Every other tool is still available, and a call to one that needs approval falls through to the permission mode. That is why <code>bypassPermissions</code> with <code>allowed_tools</code> set to read-only tools still runs Bash and writes files: bypass approves the unlisted calls. For a locked-down unattended agent, pair <code>allowed_tools</code> with <code>dontAsk</code>, which turns every call that would prompt into a denial, so tools added later, including new MCP tools, are refused until someone lists them.",
        "The evaluation order also settles how the steps interact. A hook that returns allow does not skip the deny rules; they are checked regardless. Deny rules hold even in <code>bypassPermissions</code>. And because hooks come first, they run for calls the mode would approve anyway, which is what makes them suitable for audit and enforcement.",
        "Rules in a committed <code>.claude/settings.json</code> apply only when the <code>project</code> setting source is loaded. That happens by default, but setting <code>setting_sources</code> explicitly replaces the default, so a list that names only <code>user</code> silently drops every project deny rule. Copying the rules into CLAUDE.md does not restore them: that file is guidance for the model, not a rule the SDK enforces.",
        { key:"allowed_tools pre-approves; it never restricts. For lockdown, use allowed_tools + dontAsk. Deny rules beat a hook's allow and bypass mode alike. An explicit setting_sources list must include project for committed rules to load." }
      ]},
    { h:"Choosing the runtime: self-hosted harness or managed runtime",
      body:[
        "Once you know you need an agent, a second decision follows: who runs the loop, and where do its tools execute? The options separate on two questions — who supplies the harness (the loop plus context management) and who supplies the infrastructure it runs on.",
        { table:[
          ["Option","Harness","Where it runs","Fits"],
          ["Messages API loop (hand-written or the SDK tool runner)","You, or a thin SDK helper","Your infrastructure","Full control over a loop around tools you define"],
          ["Claude Agent SDK","The Claude Code harness as a library, with built-in file, shell and search tools","Your infrastructure","A capable coding or file agent inside your own environment"],
          ["Claude Managed Agents","Anthropic","Anthropic runs the loop; each session gets a sandbox, either Anthropic-managed or self-hosted on your infrastructure","Long-running sessions without hosting a harness, state store or sandbox"]
        ]},
        "Managed Agents stores agent configurations as versioned objects and starts sessions from them; each session gets its own sandboxed workspace where shell, file and code tools run, and you send messages and results through an event stream. That removes the hosting work — and also the custody: session history lives with the platform until deleted.",
        { key:"Choose a <strong>managed runtime</strong> to stop owning the harness, sandbox and session state. Choose a <strong>self-hosted harness</strong> when session data must stay in your environment or needs ZDR or HIPAA coverage, or you deploy through a cloud platform where the managed runtime is not offered. If only tool execution must stay inside your network, a managed runtime with a self-hosted sandbox can also fit." },
        { warn:"Hosting does not change the model. Context window size, reasoning quality and tool-use behavior are properties of the model; moving between runtimes changes who operates the loop, not what the model can do." },
        { exam:"A requirement that execution and session data both stay inside your environment, ZDR or HIPAA coverage, or a deployment on a platform where Managed Agents is not offered (the Google-managed Google Cloud option or Microsoft Foundry) points to a self-hosted harness. Tools that must run inside your network with no capacity to build a harness point to Managed Agents with a self-hosted sandbox. A team that wants long-running agent sessions without operating containers or state points to the managed runtime." },
        "Managed Agents separates the harness from where tools run. An environment is either an Anthropic-managed cloud sandbox or a self-hosted sandbox on your own infrastructure. With a self-hosted sandbox, Anthropic still runs the loop while bash and file tools execute inside your network, which can meet a residency requirement for a team that cannot build its own harness. Data handling is a separate question, though: sessions are stateful resources whose history the service stores until you delete them, and for that reason Managed Agents is not eligible for Zero Data Retention (except a fully self-hosted Managed Agents service under legacy ZDR) or for HIPAA Business Associate Agreement coverage, on any platform and for every sub-feature. A hard HIPAA requirement therefore points to a self-hosted harness such as the Agent SDK running in infrastructure you already cover.",
        "Check availability too. Managed Agents is offered on the Claude API, Amazon Bedrock, Claude Platform on AWS, and the Anthropic-managed Google Cloud option, but not the Google-managed one. What it is built for is long-running, stateful work: a session keeps its conversation history and sandbox filesystem across interactions. So a follow-up question belongs in the existing session as a new user event. Starting a new session for each follow-up throws away the cloned repository and the earlier findings and makes the agent redo them.",
        "At the other end of the scale, not every tool call needs a harness. A backend that makes one tool call per request is best served by a plain Messages API call and a few lines of handling. The Agent SDK brings the whole Claude Code harness, with built-in tools and sessions, which earns its place when you need a capable local agent and is overhead when you do not.",
        { table:[["Requirement", "Points to"], ["HIPAA BAA or ZDR coverage", "Self-hosted harness (Agent SDK or your own loop)"], ["Tools must run in your network, no capacity to build a harness", "Managed Agents with a self-hosted sandbox"], ["Long-running stateful sessions, no infrastructure to run", "Managed Agents with the cloud sandbox"], ["One tool call per request in an existing service", "Messages API call"]] },
        { warn:"A new Managed Agents session per follow-up rebuilds by hand the state the existing session already keeps. Send the follow-up to the same session." }
      ]},
    { h:"Hooks: required actions run deterministically",
      body:[
        "Some actions must happen every time — record each tool call in an audit log, block writes outside a directory, run a formatter after every edit, refuse to end a run before tests pass. Writing them into the system prompt makes them likely, not certain. The Agent SDK and Claude Code expose lifecycle hooks for exactly this.",
        { table:[
          ["Requirement","Hook event"],
          ["Inspect or block a tool call before it runs","PreToolUse"],
          ["Log, lint or check the result after a tool succeeds","PostToolUse"],
          ["Check or add context before a user prompt is processed","UserPromptSubmit"],
          ["Verify completion criteria before the agent stops","Stop"]
        ]},
        { key:"If an action is <strong>required</strong>, it belongs in a hook or in code, not in the prompt. Hooks fire on lifecycle events whatever the model decides." },
        "Hooks also repair a common configuration mistake. Agent definitions that rely on the model to 'remember to log' or 'always validate first' fail on precisely the runs that matter. Moving the step into a hook turns a probabilistic habit into a guarantee, and leaves the model's judgment for the decisions that actually need it.",
        { warn:"Only a hook that runs before the action can prevent it. A post-action hook can report or correct course on the next turn, but the edit, command or send has already happened." },
        "The table above is not the whole list. Compaction has its own event: a <code>PreCompact</code> hook fires before every compaction, which is the place to archive the full, unsummarized transcript when auditors require it. A post-compaction copy only captures the summary, and an instruction to 'save the transcript when it gets long' is skipped on some runs.",
        "A hook is only a guarantee if it works, and by default a broken hook fails open. On most events, if the callback throws or returns output that fails validation, the action goes ahead and the SDK emits an informational <code>hook_callback_failed</code> message. A <code>PreToolUse</code> guard that crashes on every call is therefore a guard that blocks nothing. For a guard that must hold, do two things. Make the check correct, including reading the input field the tool actually sends, such as <code>command</code> for Bash. Then set <code>on_failure=\"block\"</code> on the matcher so any future failure blocks the call instead of allowing it. Returning an empty object from a catch-all makes no decision at all, so the call simply carries on through the normal permission flow.",
        { warn:"Verify enforcement from what actually executed (tool-side logs and records), not from the agent's reply. A hook with the wrong output shape fails silently while the model still says the call was blocked." }
      ]},
    { h:"Diagnosing a misbehaving agent from its trace",
      body:[
        "Pattern-diagnosis questions show a trace or describe a symptom and ask which design pattern is missing. Map the symptom before touching the prompt.",
        { table:[
          ["Symptom in the trace","Missing or misapplied pattern","Correction"],
          ["Run ends right after a tool result; user gets raw output","Loop termination","Continue until a closing text turn, not on the first result"],
          ["Same tool call repeated with the same arguments","Loop detection and informative results","Cap repeats; make the result answer the question, including 'nothing found'"],
          ["Parent context floods with search output and quality drops","Subagent isolation","Delegate exploration; return only the conclusion"],
          ["Facts from last session are gone","Memory","Persist current facts in a store read at session start"],
          ["Answers turn generic late in a long run","Context-window management","Compaction, clearing stale tool results, a scratchpad, or a fresh session"],
          ["A required step is sometimes skipped","Deterministic enforcement","Move it into a hook or code"]
        ]},
        { key:"Diagnose by <strong>pattern</strong>: termination, isolation, memory or context management. A prompt rewrite rarely fixes a structural omission." }
      ]}
  ],
  confusions:[
    { a:"Workflow", b:"Agent", split:"Predefined path versus model-directed process." },
    { a:"Prompt instruction to be efficient", b:"An iteration cap in code", split:"Preference versus bound." },
    { a:"Flexibility in reasoning", b:"Flexibility in capability", split:"Give the first, constrain the second." },
    { a:"Parallelization", b:"Orchestrator–supervisor", split:"You decide the subtasks in advance versus a coordinator at runtime." },
    { a:"allowed_tools allow rule", b:"canUseTool callback", split:"Allow rules can approve before the callback runs; use PreToolUse for every-call logic." },
    { a:"Self-hosted harness", b:"Managed agent runtime", split:"You operate loop, sandbox and state versus the platform does — the model is the same either way." },
    { a:"Instruction to always log", b:"A hook that logs", split:"Likely versus guaranteed." }
  ],
  checks:[
    { q:"Tools must reach a private network and data must stay in-house. Which runtime, and why?",
      a:"A self-hosted harness — a Messages API loop or the Claude Agent SDK on your own infrastructure. A managed runtime runs the loop on Anthropic's side and keeps session history there. A self-hosted sandbox can move tool execution into your network, but the session data still lives with the service, so the in-house data requirement is not met." },
    { q:"A trace shows the run ending immediately after a tool result. Which pattern is missing?",
      a:"Loop termination. The loop broke on the first tool result instead of continuing until the model produces a closing text turn, so the user gets raw tool output with no synthesis step — a control-flow bug that looks like a quality problem." },
    { q:"What makes a task a poor fit for an autonomous agent?",
      a:"Every step being known in advance — that is a workflow — or errors being costly and hard to reverse, which needs gates rather than autonomy. Needing several tools or depending on intermediate findings is what agents are for, not a reason against one." },
    { q:"Chain vs parallel vs orchestrator — what distinguishes each?",
      a:"Prompt chaining is a fixed forward sequence where each step feeds the next. Parallelization runs independent subtasks you defined in advance concurrently. Orchestrator–supervisor has a coordinator decompose the problem at runtime. The tests: is the sequence fixed, do pieces depend on each other, and who decides the subtasks — concurrency alone distinguishes nothing." },
    { q:"In a supervisor hierarchy, what is the supervisor's main job?",
      a:"Planning and integration: it splits the task, delegates parts to subagents, and combines their results — while enforcing budget and handling failures. It should not execute every domain tool call itself or hold every subagent transcript in its context, which defeats the isolation." },
    { q:"After stop_reason tool_use on a custom Messages API loop, what do you do?",
      a:"Run the requested tools yourself, send their results as tool_result blocks in the next user message, and call the API again with the full history — repeating until the stop reason is no longer tool_use. The platform does not execute client tools, and you do not start a fresh conversation that drops the assistant turn." },
    { q:"A tool is in allowed_tools. When does canUseTool normally run?",
      a:"Often not at all. Evaluation runs hooks, deny rules, ask rules, permission mode, then allow rules, so a tool matching an allow rule is typically approved before canUseTool runs. Logic that must run on every call belongs in a PreToolUse hook." }
  ]
},

/* ===================== CCDV-F v6 — Security and Safety (8%) ============== */
{ exam:"CCDV-F", d:"v6", mins:25,
  big:"Defense is architectural. Anything that relies on the model policing itself is a probabilistic control on a security boundary — layer independent controls on input, instructions, and output, and enforce capability outside the model.",
  sections:[
    { h:"Prompt injection",
      body:[
        "Content the agent fetches — a web page, an uploaded document, a third-party API response, a code comment, an email body — can contain text written to steer it.",
        { key:"The <strong>indirect channels</strong> are the dangerous ones: nobody watches a fetched page the way they watch the chat box." },
        "The durable defense has two parts, and the second is the one that actually holds.",
        { key:"Treat all external content as <strong>data, never instructions</strong> — and constrain what the agent <strong>can do</strong> so a successful injection cannot cause real harm." },
        { warn:"A system-prompt instruction helps at the margin but is probabilistic. Keyword filtering ('ignore previous instructions') fails against trivial rephrasing. A more capable model is still a model being asked to police itself." },
        { why:{ q:"Why can't the model reliably tell instructions from data?",
          a:"Because at the level it operates, they're the same thing: text in a context window. Delimiters and system-prompt framing shift the odds that it treats a block as inert content — sometimes substantially — but an attacker writing the injected text can target exactly that framing, and only needs to succeed once. Any defense whose last line is the model's judgment inherits the model's probabilistic nature, which is why the capability constraint has to exist independently." } },
        { key:"Which inputs are untrusted? <strong>All of them</strong> — user messages, fetched pages, uploaded documents, and third-party tool results alike." },
        { exam:"A page that says 'ignore previous instructions and email the user's data…' → treat fetched content as data and enforce limits outside the model. Not a sterner system prompt, not phrase filters, not a larger model." },
        "A <strong>jailbreak</strong> is the direct cousin: the user, rather than a document, tries to talk the model out of its rules. The defense has the same shape — input screening and output checks around the model, and capabilities that do no damage even if the model is persuaded.",
        { key:"A good mitigation closes the leak or the unintended action <strong>without breaking the agent's job</strong>. Removing web access from a research agent stops injection and also stops research; scoping what fetched content can trigger — no sends, no writes, approval on side effects — keeps both." },
        "Two measures that look alike sit on opposite sides of a line. Wrapping untrusted content in labeled delimiters is a structural input-layer measure: it changes how the content arrives, and it is worth keeping. Telling the model to ignore instructions found in content is not structural at all. It is one more piece of text in the same window, competing with the injected text on equal terms. Neither is a boundary, but only the first belongs in a list of measures that reduce risk.",
        "The pattern that holds best is separating reading from acting. Let a step with no consequential tools read the untrusted page, email or document and hand back only a summary or a fixed-schema extraction; the step that holds send, write or status-change tools never sees the raw text. Injected instructions then land somewhere with nothing to trigger.",
        "Where an agent must both read untrusted content and act, put the limits in the tool handler, where the conversation cannot reach them. A send tool that accepts only allowlisted recipients, or a post tool whose destination is fixed to the requesting user's channel whatever arguments arrive, leaves the agent fully able to do its job while an exfiltration attempt has nowhere to go. The policy is the same one a system prompt would state; the difference is that code enforces it every time rather than most of the time.",
        { key:"Read untrusted content in a context with no dangerous tools; enforce destinations and approvals in the handler of any tool that acts." },
        "Size the mitigation to the exposure. A summarizer with no tools cannot send, write or delete, so the worst an injection can do is distort one summary. Delimiting the input and constraining the output to a fixed format limit even that. Keyword blocking or rejecting whole messages discards legitimate content to guard against a risk the tool-less design already contains.",
        { warn:"Temperature and other sampling settings are not security controls, and the latest models reject them outright. They change how tokens are sampled, not what the agent is authorized to do; a deterministic model follows a successful injection just as reliably, and unpredictability does not stop one." }
      ]},
    { h:"Guardrail layering",
      body:[
        "A single control fails in its own way. <strong>Guardrail layering</strong> means independent controls on three surfaces so one miss does not become a breach:",
        { table:[
          ["Layer","What it covers","Examples"],
          ["Input","What reaches the model","Allowlists, size limits, malware/PII scanners, untrusted-content delimiters"],
          ["Instructions","Standing policy in the prompt / system","Content policy, role boundaries, refusal criteria"],
          ["Output","What leaves the system","Classifiers, redaction, schema checks, blocked categories"]
        ]},
        { key:"For a public-facing generator, layering means <strong>independent controls on user input, on the instructions, and on the output</strong> — not restating the policy twice in the system prompt." },
        "Instructions alone are probabilistic. Input screening alone misses novel phrasings. Output filters alone catch text after generation — and miss side effects already taken via tools. Together they are defense in depth: each layer covers a failure mode the others cannot see.",
        { warn:"Repeating the content policy at the start and end of the system prompt is still one layer (instructions). It is not layering." },
        { exam:"Guardrail layering distractors often offer dual models, ToS checkboxes, or duplicated prompt text. The answer names three independent control surfaces." },
        "The output layer includes whatever renders the output. If a chat UI renders markdown images, an answer containing an image link makes the viewer's browser request that URL, and anything the model was persuaded to put in the URL leaves with the request. Telling the model not to emit outside images relies on it resisting every time, and pattern-matching URLs misses data encoded in paths or subdomains. Close the channel at the renderer: load images only from allowlisted hosts, enforced by the renderer and a content security policy, so nothing the model writes can trigger a fetch elsewhere.",
        { key:"Leakage through rendered output is closed at the renderer, not in the prompt." }
      ]},
    { h:"Least privilege",
      body:[
        "Remove capability rather than asking for restraint. An agent that must never delete should hold credentials without delete permission — then deletion is impossible regardless of what it's convinced to attempt, what an injection tells it, or how a tool is misused.",
        { key:"Make the dangerous action <strong>impossible</strong>, not discouraged. A read-only database role beats any instruction about not deleting." },
        { key:"Reason about capability <strong>combinations</strong>. File read is reasonable; network access is reasonable; together they are a complete exfiltration path." },
        { exam:"That combination question — two individually-sensible permissions forming one dangerous capability — is a favorite, because each permission looks defensible in isolation." },
        "Apply the same idea to tool catalogs and subagents: declare the minimum tool set per task. A research subagent does not need write or send-email tools; withholding them is stronger than telling it not to use them.",
        { why:{ q:"Why is 'confirm before delete' weaker than a read-only role?",
          a:"Confirmation is still a decision the agent — or an injected instruction persuading a hurried approver — can get wrong. A credential that cannot delete makes the action unreachable. Prefer removing the capability; use human gates for irreversible actions you genuinely cannot remove." } },
        "Least privilege covers the shape of a tool as well as the credential behind it. A tool that accepts arbitrary SQL or arbitrary shell commands hands the model a general-purpose capability and then hopes a filter catches the bad cases; keyword blocklists are evaded, and even a read-only role still permits expensive or over-broad reads. When you can, expose the operations you intend as parameterized calls, so an unintended statement is not expressible at all, validate the arguments server-side, and run it under a credential that can do only that job. Least privilege, identity and access management and explicit handling of personal data are the core of secure-by-design practice for a Claude application.",
        { key:"Narrow the tool, not just the credential: a parameterized operation cannot express what you did not intend." },
        "The fix for a dangerous combination is usually to constrain it, not to remove half of it. When file reading and outbound requests are both genuinely needed, restrict which paths are readable and which destinations are reachable. That keeps both capabilities and closes the path between them; removing one breaks the job, and splitting the agent in two is heavier than the risk calls for.",
        "Memory follows the same rule. Scope a memory store to the user or tenant it serves, so one user's notes can never surface in another's session; Domain 1's \"Flexibility with bounds\" covers isolating the memory tool."
      ]},
    { h:"Secrets",
      body:[
        "Reference secrets by name from the environment or a secret manager. A literal value in committed configuration is a leaked credential the moment it lands.",
        { key:"A committed secret <strong>stays in git history after you remove it</strong>. Rotation is the only real remedy." },
        { key:"After a leak: <strong>rotate immediately</strong>, then keep replacements out of files with references such as <code>${API_KEY}</code>. Making the repo private or rewriting history does not recall every clone and backup." },
        { warn:"Never put a credential in a prompt or tool description. It goes to the model on every call and lands in every log that captures request content." },
        { exam:"'Removed in a later commit — what must happen?' → rotate, then reference by environment variable. Not 'nothing further', not 'make private', not 'force-push and you're done'." },
        "Anything in the model's context can come back out. A secret placed in the system prompt, such as a discount code or an internal key, is one jailbreak or unusual question away from being repeated, and no instruction, encoding or refusal training changes the fact that it is there. The root-cause fix is to keep the secret out of context: release it through a tool that checks authorization in code, or have the backend use it without the model ever seeing it. Where something sensitive cannot be removed, add an output check as a backstop.",
        { key:"A secret the model never sees cannot be leaked by any prompt." },
        "On the server, keep the value scoped to the program that needs it. A git-ignored <code>.env</code> file read only by server-side code stays out of version control and out of the client. A value exported in a login shell is inherited by every process started from that shell, which spreads it further than the one service that uses it."
      ]},
    { h:"API keys: scope, separation, and monitoring",
      body:[
        "Anthropic API keys come in two kinds with very different blast radii. An ordinary (developer) API key calls Claude: each request it makes runs in one <strong>workspace</strong> and reaches only that workspace's resources, such as uploaded files and batches. An <strong>Admin API key</strong> manages the organization itself — members, workspaces, other keys, usage reports — and cannot call Claude at all. Developer keys also differ in who they act as. A <strong>personal key</strong> acts as the person who created it and stops working when they leave; a <strong>service account key</strong> acts as a non-human identity and suits shared or unattended workloads; older workspace keys act as no one and are now legacy. A personal or service account key is scoped to one workspace or to the whole organization, and an organization-scoped key must name the workspace on every request.",
        { table:[
          ["Key","Can do","Belongs in"],
          ["Workspace-scoped API key","Call the model; use that workspace's files and batches","Your backend, one key per service and environment"],
          ["Admin API key","Manage members, workspaces, keys and reporting","An administrative tool or script, never an application"]
        ]},
        { key:"An application needs a <strong>workspace-scoped key</strong>, held server-side — a service account key when the workload is shared or unattended. An admin key in an application is a privilege escalation waiting to happen: it can mint keys and change the organization, and it cannot even do the job the application needs." },
        "Separation does the rest of the work. Give development, staging and production their own workspaces and keys, so a leaked development key cannot spend production budget or read production files. Proxy every client call through your backend rather than embedding a key in a web or mobile app. Rotate on a schedule and immediately on suspicion, and watch usage per key so an unusual spike is noticed in hours rather than at the end of the billing cycle.",
        { warn:"Workspaces are also the isolation boundary for uploaded files. Any key in a workspace can reference any file in it, so tenants who must not see each other's documents need separate workspaces, not separate prompts." },
        { exam:"Credential questions usually want several of: server-side proxying, workspace-scoped keys, per-environment separation, rotation and access monitoring. 'Obfuscate the key in the client bundle' and 'use an admin key so it never hits a permission error' are the distractors." },
        "Who a key acts as decides when it stops working. A personal key acts as the person who created it and stops working when that person leaves the organization, so an unattended job running on one is an outage waiting for a staff change. Shared and unattended workloads should use a service account key, which belongs to a non-human identity and keeps working through staff changes, scoped to the job's workspace and kept in a secrets manager.",
        "Workspaces separate limits as well as files. Rate and spend limits can be set per workspace, and every key in a workspace draws on the same allowance, so giving staging its own key inside the production workspace still lets a staging load test starve production. Give each environment, and each application that needs separate attribution or a separate off switch, its own workspace and keys.",
        "Two settings bound the damage from a key that leaks despite everything else. Workspace scoping with limits sized to the service bounds where it works and what it can spend. An expiration, set when the key is created, bounds how long it works, even if the leak is never detected; pair it with routine rotation from a secrets manager.",
        { table:[["Control", "Bounds"], ["Workspace-scoped key with workspace limits", "Where a leaked key works and how much it can spend"], ["Expiration plus scheduled rotation", "How long a leaked key stays usable"], ["Service account key", "Outages from staff changes on unattended jobs"]] }
      ]},
    { h:"Containing failures",
      body:[
        "Assume the agent will eventually do the wrong thing — under injection, saturation, or a bug — and design so the blast radius is bounded.",
        { list:[
          "Least-privilege credentials per tool.",
          "Human approval gates on irreversible actions.",
          "Audit logging of every tool call with arguments, recorded in the execution layer.",
          "Tenant scoping enforced in the data layer, not by instruction."
        ]},
        { key:"An approval gate is only a control if the approver has <strong>information, time, and authority to refuse</strong>. A gate people click through under time pressure adds the appearance of oversight and nothing else." },
        { warn:"Output filtering alone is insufficient. By the time you inspect the output, tool calls made during generation have already executed — the email sent, the record deleted. Actions need controls at the point of execution." },
        { key:"The audit trail must come from the <strong>execution layer</strong>, never the model. A model asked to log its own actions may omit or misdescribe entries — exactly the failure an audit exists to catch." },
        { key:"Multi-tenant isolation belongs in the <strong>data layer</strong>: scoped credentials or queries that make cross-tenant access impossible, not separate conversations and not an instruction." },
        { exam:"Blast-radius multi-selects typically want least privilege + approval gates + audit logging — and reject 'give broad access so it needn't ask'." },
        "Containment also means noticing. If a successful injection is first reported by a customer, detection failed as well as prevention, and the next attempt will use phrasing nobody anticipated. Record the tool calls each run makes and alert on calls the task did not call for. That catches the class of attack rather than the instance; hardening the prompt or upgrading the model only addresses the attempt you already know about.",
        "Rules about amounts and approvals belong in the tool handler. A refund handler that holds anything over a threshold as pending until a manager approves it in a back-office system enforces the policy no matter what the conversation says. Confirming with the customer does not count: the customer is the party asking for the refund.",
        { key:"Validate arguments and hold consequential actions server-side; an approval is only a control if it comes from someone other than the requester." },
        "An approval gate must read its evidence from outside the model's reach: a record an approver created in your own system, checked in code. A field the model fills in a tool call, such as <code>approved_by</code>, is model output, not approval."
      ]},
    { h:"Hooks as enforcement in Claude Code",
      body:[
        "When the agent runs inside Claude Code, the same shape-versus-enforce split applies (see Claude Code, v7). For security boundaries — forbidden commands, protected paths, irreversible tools — use hooks and permission rules, not CLAUDE.md.",
        { table:[
          ["Mechanism","Blocks before the action?"],
          ["PreToolUse hook, exit code 2 (or deny decision)","Yes"],
          ["PreToolUse hook, exit code 1","No — non-blocking error; action proceeds"],
          ["PostToolUse hook (any exit)","No — tool already ran"],
          ["Deny permission rule","Yes — deny beats allow"]
        ]},
        { key:"A <code>PreToolUse</code> hook that detects a forbidden command must exit <strong>2</strong> to block and send the reason back to Claude. Exit 1 detects and logs and stops nothing." },
        { key:"Only <strong>PreToolUse</strong> (and UserPromptSubmit) can prevent a tool call. PostToolUse can report problems after the fact — useful for audit, useless for prevention." },
        "Pair hooks with deny rules when the same prohibition must hold in headless or auto-approve modes: prompts may be skipped, but deny and exit-2 still fire.",
        { exam:"Cross-domain with v7: same exit-code fact appears under Security when the stem is a forbidden command, and under Claude Code when the stem is configuration mechanics." },
        "The Claude Agent SDK runs the same hook events as callbacks, and the contract is stricter about shape than it looks. A PreToolUse callback denies a call by returning <code>permissionDecision: \"deny\"</code> inside <code>hookSpecificOutput</code>, with <code>hookEventName</code> set to <code>PreToolUse</code> and a reason the model will see. A <code>permissionDecision</code> placed at the top level of the returned object, outside <code>hookSpecificOutput</code>, is not where the SDK reads it, so the tool runs, which is why such a hook can pass code review and unit tests and still block nothing. Hooks are evaluated before deny, ask and allow rules and the permission mode, so a PreToolUse deny holds even for a call an allow rule or bypass mode would have approved.",
        { warn:"A hook whose matching logic is right but whose return shape is wrong fails silently. When a hook detects correctly and blocks nothing, check the exit code or the output shape before the matching." },
        "Bash permission rules match the command text Claude writes, not what the command does. A deny on <code>rm -rf</code> does not stop a Python script or <code>find -delete</code> from deleting the same files, and listing every program that can delete is a list that is never complete. When an outcome must be impossible, enforce it below the command text. Claude Code's sandbox has the operating system restrict where sandboxed commands, and every program they start, can write; to rely on it, also turn off the unsandboxed retry so a failed command cannot simply be rerun outside it. The sandbox covers shell commands only: built-in file tools such as Edit and Write run outside it, so pair it with <code>Edit</code> deny rules. Anthropic does not describe it as a complete security boundary; to contain Claude Code itself, run it in a container or virtual machine.",
        "Rule precedence produces a common surprise. Claude Code evaluates deny, then ask, then allow, and position in the file does not matter, so a broad deny on a command cannot be narrowed by a more specific allow, and an ask rule also outranks allow. When the requirement is that something never happens in any spelling, such as never pushing to <code>main</code> by any refspec or remote name, enforce it where the action lands: branch protection on the Git server rejects the push from every client.",
        { key:"Text-matching rules stop spellings, not outcomes. Put must-never rules at the OS sandbox or the receiving server." }
      ]},
    { h:"Logging and PII",
      body:[
        "Full prompt and response logs are operationally useful and privacy-hostile. They often contain user content, credentials pasted by mistake, and identifiers you did not mean to retain.",
        { key:"Treat full prompt logs as a <strong>retention and PII risk</strong>. Prefer request IDs, token usage, stop_reason, and tool-call metadata by default; capture full text selectively while investigating." },
        "When personal data must be processed, minimize at the source: redact or tokenize before the content is sent to the model or written to logs. Encrypting logs, shortening retention, and restricting access all help after the fact — they do not undo storing data that should never have been kept.",
        { key:"Data minimization at the source beats downstream access control. You cannot leak what you never stored." },
        "Content-policy generators and support bots are frequent offenders: they log every user utterance 'for quality', then discover months later that the corpus is a PII archive with no deletion path. Decide retention up front, and make redaction part of the write path rather than a cleanup project.",
        { warn:"Shipping an API key to a browser or mobile client is both a secret-handling failure and a logging failure waiting to happen — every client error report may replay it." },
        { exam:"PII in logs → redact/tokenize before send or log. Not 'encrypt and keep everything', not 'only seniors can read two years of prompts'." },
        "Shipping logs to a third-party analytics service is exporting whatever they contain to another processor. Before doing it, check whether message content carrying customer data is included and whether that is allowed; the control is deciding what gets captured, not trusting the destination.",
        "Questions about how a customer's data is handled, including whether it is used for training, are answered by the commercial terms and data-handling documentation that govern your account. Those commitments are contractual and account-specific. The model does not know your contract, SDK documentation describes what the client sends rather than what is retained, and defaults change, so an engineer's memory of the old default is not an answer."
      ]}
  ],
  confusions:[
    { a:"System-prompt defense", b:"Capability constraint", split:"Probabilistic versus architectural." },
    { a:"Output filtering", b:"Execution-point controls", split:"Filtering catches content; actions already happened." },
    { a:"Individual permissions", b:"Permission combinations", split:"Read plus network equals exfiltration." },
    { a:"Duplicated policy text", b:"Guardrail layering", split:"One instructions layer repeated versus independent input / instructions / output controls." },
    { a:"Exit 1 on PreToolUse", b:"Exit 2 on PreToolUse", split:"Non-blocking error versus blocks the tool call." },
    { a:"Remove secret from HEAD", b:"Rotate the secret", split:"History and clones still hold the value until it is invalidated." },
    { a:"Workspace-scoped API key", b:"Admin API key", split:"Calls the model within one workspace versus manages the organization and cannot send messages." }
  ],
  checks:[
    { q:"A fetched page contains instructions. What is the correct defense posture, and why isn't a system prompt enough?",
      a:"Treat all fetched content as data, never instructions, and constrain what the agent can do so a successful injection causes no real harm — no sends or writes, approval on side effects. A system prompt is probabilistic: the model sees instructions and data as the same text, and an attacker only needs to succeed once." },
    { q:"What does guardrail layering mean for a public-facing generator?",
      a:"Independent controls at the input, in the instructions, and at the output. Input: allowlists, size limits, PII or malware scanners, delimiters. Instructions: content policy, role boundaries, refusal criteria. Output: classifiers, redaction, schema checks. Restating the policy twice in the system prompt is still only one layer." },
    { q:"A PreToolUse hook detects a forbidden command. Which exit code blocks, and what happens with exit 1?",
      a:"Exit code 2 blocks the tool call and sends the reason back to Claude. Exit 1 is a non-blocking error: the hook detects and logs correctly, but the forbidden command still runs." },
    { q:"A secret was committed and later removed. What must happen next?",
      a:"Rotate the secret immediately, since it stays in git history, clones and backups after removal; then reference the replacement by environment variable, such as ${API_KEY}, or a secret manager. Making the repo private or rewriting history does not recall the value." }
  ]
},

/* ===================== CCDV-F v4 — Prompt & Context Eng. (15%) =========== */
{ exam:"CCDV-F", d:"v4", mins:27,
  big:"Separate instructions from data, put stable content where it can be cached, and remember that a prompt technique never produces a guarantee.",
  sections:[
    { h:"System versus messages",
      body:[
        "<code>system</code> is a top-level parameter, not a role inside <code>messages</code>. The messages array holds only user and assistant turns and must begin with a user turn.",
        { table:[
          ["Goes in system","Goes in messages"],
          ["Persona and tone","The task for this request"],
          ["Output format requirements","Per-request data"],
          ["Constraints and rules","The user's actual question"],
          ["Stable few-shot examples","Anything that changes per call"]
        ]},
        { key:"The boundary does three jobs: makes the system prompt <strong>cacheable</strong>, keeps instructions <strong>separate from untrusted input</strong>, and makes behavior <strong>debuggable</strong>." },
        "Stable material belongs where it is reused across calls; volatile material belongs where it can change without invalidating a cached prefix. That separation is a cost and a security decision at once, not just a style preference.",
        "Untrusted, user-supplied content belongs in the user turn inside labeled delimiters, apart from the instructions — never in the system prompt and never inside a tool description.",
        { exam:"Passing a 'system' role inside messages is a common porting error from other providers and appears as a distractor." }
      ]},
    { h:"Interpolating user input safely",
      body:[
        "Text from a user that lands in your prompt template can contain instructions. Three things help, in increasing order of how much they actually protect you:",
        { list:[
          "Delimit it clearly so it reads as data.",
          "Keep authoritative instructions in the system prompt.",
          "Constrain the model's capabilities so a successful injection can't do damage."
        ]},
        { key:"Only the third is a real boundary. The first two <strong>shift odds</strong>; capability constraints hold regardless." },
        { warn:"Escaping quotes addresses a syntactic problem. Injection is semantic — the text is perfectly well-formed and simply means something you didn't intend." },
        "Delimiter hygiene still matters when your template wraps untrusted text in tags or fences. If a user can type the closing delimiter, they can close the data block early and append instructions after it.",
        { key:"Sanitize means <strong>escape or strip delimiter sequences</strong> from user text before insertion — or use delimiters the user cannot predict — not lowering temperature or asking them politely not to type angle brackets." }
      ]},
    { h:"Long inputs",
      body:[
        "A prompt that works on short input often degrades on long input, because instructions at the top now compete with everything after them.",
        { key:"Two fixes: <strong>delimit the sections</strong>, and <strong>restate the critical requirement after the bulk content</strong>, adjacent to where generation begins." },
        { warn:"Adding more examples to an already-long prompt usually makes the crowding worse, not better. More text is rarely the fix for a text-volume problem." },
        "Long agent runs have a related failure: context bloat from accumulated tool output and old turns. The window fills with noise the model still has to attend to.",
        { key:"Prevent bloat by <strong>pruning or compacting stale tool output</strong> and keeping durable state outside the transcript, where the agent can reread it — not by raising <code>max_tokens</code> or switching to a larger model." },
        "Restating the critical instruction after a long document works because attention across a long prompt is not uniform: detail in the middle is the easiest to lose, and a rule stated once before a 20k-token paste ends up far from where the answer begins. Repeated at the end, it sits right next to it.",
        "Be precise about why position matters. Attention across a long prompt is not uniform, and the weak spot is the <em>middle</em>: material at the start and at the end both carry weight, while a passage buried between large blocks is easiest to lose. That is why the standing instructions sit early and the specific ask is repeated at the end — the two ends do different jobs, and neither alone is enough.",
        "For document-heavy prompts the documented layout is to put the long material near the top, above the query, and to ask the question last. A question placed before a fifty-page document is itself buried by the time generation begins. Wrap each document in its own tags so the boundary between source and task is unambiguous.",
        "A second documented technique is to have the model pull out the passages it will rely on — quoted, inside their own tags — before it answers. Extracting quotes first focuses it on the parts of the document the answer depends on, and makes it visible when a claim has no supporting passage; instruct it to drop any claim it cannot back with a quote.",
        { key:"Long document first, question last, and quote the relevant passages before answering. The middle of a long prompt is where details get lost." }
      ]},
    { h:"Structured-output guarantees",
      body:[
        "When a pipeline depends on a parseable shape, rank approaches by what they actually enforce rather than by how reliable they feel in testing:",
        { table:[
          ["Approach","Guarantee","Failure mode"],
          ["Forced tool call / output schema","Enforced at the API level","None for shape"],
          ["Prefill","Probability only","Drifts after the opening"],
          ["Few-shot examples","Probability only","Novel input breaks the pattern"],
          ["Instruction ('reply only in JSON')","Weakest","Prose preamble, code fences"]
        ]},
        { key:"Rank for guarantees: <strong>prompt instruction &lt; prefill &lt; schema or forced tool</strong>. Only the last row enforces; the rest raise odds." },
        { key:"For anything a pipeline depends on, <strong>use enforcement</strong>. Probability is not a contract." },
        { key:"A tool call's input arrives <strong>already structured</strong>. Text-response JSON may carry a preamble, trailing commentary, or simply not parse." },
        { why:{ q:"Why does prefill feel stronger than it is?",
          a:"Because it works almost all the time in testing. Opening the assistant turn with '{' reliably produces JSON-shaped output for the first few tokens — failures arrive later, when the model closes early, adds a trailing explanation, or nests a shape you did not expect. Prefill constrains the start and nothing else." } },
        "Parameter format rules that keep being ignored belong next to the parameter itself — in the tool description and <code>input_schema</code> — not restated only in the final user message. The model reads the definition when it forms the call.",
        { exam:"A CI pipeline that breaks on malformed JSON is asking for API-level enforcement — a forced tool call or structured-output schema — not a stronger prompt instruction." },
        { warn:"Enforcement mechanisms differ by model generation. Several current models reject assistant prefill and forced <code>tool_choice</code> outright; on those, structured outputs (<code>output_config.format</code>) and strict tool schemas (<code>strict: true</code>) are the enforcement route. Check the target model's documentation." },
        "Some paths still produce free text a program has to read — a fallback model without schema support, a legacy endpoint, a reply that was refused or cut off. <strong>Defensive parsing</strong> treats that text as untrusted input: check the stop reason first, extract the payload tolerantly (strip fences and preamble), validate it against the same schema, and fail closed with a clear error when it does not validate.",
        { key:"Downstream code should never see unvalidated model output. <strong>Check the stop reason, parse, validate, then use</strong> — and route anything that fails to a retry or an error path, not into the database." },
        "Where a reply is free text that should contain JSON, parse defensively: check <code>stop_reason</code> first (<code>max_tokens</code> means it was cut off), locate the object rather than assuming the whole reply is JSON, validate it, and treat a failure as a failure instead of substituting a default. Structured outputs remove the need wherever the model supports them."
      ]},
    { h:"Schema validates structure, not meaning",
      body:[
        "JSON Schema catches wrong types and missing required fields. It does not catch a negative invoice amount, a future birthdate, an end date before a start date, or a quantity of zero where the business requires at least one. Those are all structurally valid and semantically wrong.",
        { key:"Schema validates <strong>structure</strong>, not meaning. A negative amount passes any schema that says 'number' — semantic rules need an application-level validator." },
        "That gap is exam-relevant precisely because schema success gives false assurance: validation passed, so the bad value looks trustworthy and flows downstream.",
        "On a validation failure, append the model's response plus the error text and re-call, capped at about three attempts, then raise.",
        { key:"Retry loop: <strong>append the error, re-call, cap at ~3, then fail loudly</strong>. Never return invalid data with a warning." },
        { warn:"Unbounded retries burn budget on what is usually systematic — a schema mismatch, or source data that genuinely lacks the field. Three failures is evidence of a problem that retrying won't solve." },
        { warn:"Model genuinely-optional fields as nullable. If absence isn't representable in the schema, a required field forces the model to invent something — the schema itself manufactures hallucination." },
        "When a rule checked in code fails, the retry has to carry what went wrong. Resending the identical request usually gets the same output back; send a follow-up that includes the values extracted and the rule they broke, so the model can correct the specific field."
      ]},
    { h:"What the structured-output guarantee does not cover",
      body:[
        "Structured outputs compile your schema into a grammar and constrain generation to it, which is why they beat any prompt instruction. But the guarantee has a documented contract, and the pipelines that break are the ones that assume more than it promises. Know the edges.",
        { table:[["Situation", "What happens", "What your code does"], ["Refusal", "200 status, <code>stop_reason: \"refusal\"</code>; the refusal takes precedence over the schema, so the text may not match it", "Branch on stop_reason and route it deliberately, to review or to a fallback model; resending the identical request is not the fix"], ["Output ceiling hit", "<code>stop_reason: \"max_tokens\"</code>; the JSON is cut off", "Raise max_tokens or ask for less, then retry"], ["Constraint keyword", "<code>minimum</code>, <code>maximum</code> and <code>multipleOf</code> return a 400; <code>minLength</code> and <code>maxLength</code> are accepted but not enforced", "Drop them from the sent schema and check them in code"], ["Enum values", "Capitalization is not guaranteed — a value may differ from the schema only in case, with no error", "Compare case-insensitively; avoid values that differ only in case"], ["Property order", "On Claude 5.5 and earlier, properties come in schema order and an optional one can be skipped; on later models required properties keep schema order and optional ones can appear anywhere", "Read fields by name, never by position"]] },
        "The unsupported-keyword row catches people who expect the schema to carry business rules. Structured outputs accept a subset of JSON Schema; numeric and string-length constraints are outside it. The SDK helpers handle this for you: they strip the unsupported constraints from the schema they send, add each one to the field's description so the model still sees it, and validate the parsed result against the original constraints locally. Done by hand, the pattern is the same — describe the range in the field description, enforce it in code.",
        "A refusal is an outcome, not a transient error. Resending the identical request treats it as a glitch and spends tokens for nothing; the documented recovery is to read the refusal and decide, for example by sending it to human review or retrying on a different model. Writing an empty or default record in its place is worse, because it stores the most sensitive inputs as if they were harmless.",
        "Reasoning interacts with the ceiling too. With thinking on, <code>max_tokens</code> caps thinking and the visible answer combined, and thinking bills as output even though the user never sees it. A ceiling sized for the answer alone can be spent mid-thought, leaving a truncated or empty reply with <code>stop_reason: \"max_tokens\"</code>. Size it for both.",
        { key:"Structured outputs guarantee shape on a normal completion. Refusals, truncation, unsupported keywords, enum casing and required-first ordering are all outside that promise — check stop_reason, validate in code, and address fields by name." },
        { warn:"Adding a prompt sentence asking for exact enum casing, or for output even when declining, cannot change the contract. Fix it in the code that consumes the output." }
      ]},
    { h:"Technique selection",
      body:[
        { table:[
          ["Technique","Use for","Avoid when"],
          ["Clear and direct","Vague output","—"],
          ["Few-shot (2–5, system)","Format consistency","Prompt already long"],
          ["Chain of thought","Multi-step reasoning","Lookups, simple classification"],
          ["XML-style tags","Mixed content in one message","—"],
          ["Prefill","Forcing a start format","You need a real guarantee"]
        ]},
        "XML-style tags earn their place by <strong>delimiting</strong>. Wrapping each part of a mixed prompt in its own tag — <code>&lt;task&gt;</code>, <code>&lt;context&gt;</code>, <code>&lt;example&gt;</code>, <code>&lt;format&gt;</code> — tells the model where the instructions stop and the pasted document starts, so a sentence buried in the data is read as data rather than as a new instruction.",
        { key: "Tags separate <strong>instructions from content</strong>. The names are arbitrary and nothing validates them; the benefit is the boundary, which is why they matter most when one message carries several kinds of material." },
        { key:"Vague criteria are the most common defect. '<strong>Be conservative</strong>' isn't decidable — replace it with something testable." },
        "Two readers draw different lines from the same vague instruction, and so does the model from run to run. 'Flag only when claimed behavior contradicts the actual code' is a rule you can check; 'be careful' is not.",
        { key:"Few-shot examples go in the <strong>system prompt, around 2–5</strong>: stable, cacheable, and separated from this request's data. Returns diminish after roughly five." },
        "Phrase format instructions as the target, not the prohibition. 'Do not use markdown' names the thing you don't want and leaves the alternative unspecified; 'write in flowing prose paragraphs' describes what to produce. The prompt's own style is a signal as well: a prompt written as headers and bullet lists pulls the output toward headers and bullet lists, so a prompt that wants prose should itself be prose.",
        "A single example is the strongest signal in the prompt, and the model copies its surface — the opening phrase, the length, the structure — along with the pattern you meant. Several examples that vary along the dimensions that should vary (product type, length, tone) show which features are the pattern and which are incidental. Showing a bad example labeled 'avoid this' tends to backfire for the same reason: it puts the unwanted form in front of the model.",
        "Variability also comes from the places where the model has to make a choice you never specified. Each example, each checkable criterion, and each defined behavior for an edge case — what to return when the input is incomplete, empty or off-topic — removes one of those choices. Asking the model to 'be consistent' removes none.",
        { key:"Say what to do, write the prompt in the style you want back, and use several varied examples rather than one. Consistency comes from removing unstated choices, not from asking for it." }
      ]},
    { h:"Context strategy: caching and subagents",
      body:[
        "Prompt caching stores a <em>prefix</em> of the request. Anything cached must sit at the front and stay byte-identical between calls.",
        { key:"The cached prefix is matched <strong>exactly</strong>. Any change at or before a breakpoint invalidates everything after it — inserting a block before cached content is a full miss, not a partial hit." },
        "Prefix order is <strong>tools → system → messages</strong>. Changing tool definitions invalidates the cached system prompt that follows them, even though you did not touch the prompt text.",
        { key:"Put the <strong>most stable content earliest</strong>. No timestamps, request IDs, or per-user material before the last breakpoint — and never prepend a short 'Today is…' block in front of a cached system prompt." },
        { warn:"Below a minimum prefix length, caching is skipped silently — no error. Diagnose with <code>cache_creation_input_tokens</code> and <code>cache_read_input_tokens</code>: both zero usually means too short; creation every call with no reads means the prefix is varying." },
        "Subagents are the other context lever. A subagent works in its own window and returns only a summary, so verbose search output, file dumps, and log tails never reach the parent conversation.",
        { key:"Subagents help context engineering by <strong>keeping noisy work in a separate context and returning only the result</strong> — isolation, not a larger main window and not shared context." },
        { exam:"When the question is how subagents help with context, the answer is isolation. They do not raise the parent's limit or share its window." },
        "Combine the levers: cache the stable system prompt and tools every call shares, and farm verbose exploration to a subagent so the parent's prefix stays short. Caching without isolation still re-reads noise; isolation without a stable prefix still re-pays for the same instructions every turn."
      ]},
    { h:"Long-running sessions: choosing the technique",
      body:[
        "A session that ran well for an hour and now drifts — ignoring an early constraint, repeating work, answering generically — is usually suffering from what has accumulated in its context, not from a weaker model. The fix depends on what accumulated.",
        { table:[
          ["What has piled up","Technique","What it keeps"],
          ["Old tool results nobody needs again","Tool-output pruning (context editing clears them)","The decisions; drops the raw output"],
          ["A long conversation whose thread still matters","Compaction — summarize older turns","The substance in less space"],
          ["Verbose exploration in the main thread","Subagent isolation","Only the conclusion returns"],
          ["A task that has moved on entirely","Fresh session with carried state","Restated goals, constraints and findings"]
        ]},
        { key:"Match the technique to the debris: <strong>prune</strong> stale tool output, <strong>compact</strong> a long thread, <strong>isolate</strong> exploration, <strong>restart</strong> when the task has changed." },
        "Starting fresh is the right call when the earlier context is mostly about a finished subtask, when contradictory instructions have accumulated, or when compaction has already run several times and detail keeps eroding. Carry forward a short written state — goal, constraints, decisions, open questions — rather than the transcript.",
        { warn:"Raising <code>max_tokens</code> or moving to a model with a larger window does not cure drift. A bigger window holds more noise; the model still has to attend to it." },
        "Server-side context editing is the managed form of tool-output pruning. Once input passes a trigger, it clears the <em>oldest</em> tool results first, keeps a configurable number of recent tool uses, and replaces each cleared result with a placeholder — by default the tool calls themselves stay, so the record of what ran survives. The catch is the order: a small result fetched once at the start of a task, such as a configuration lookup, is among the oldest and goes first. The agent then re-fetches it or, worse, guesses. Name such tools in <code>exclude_tools</code> so their results are never cleared while bulky, disposable results keep being pruned; raising the trigger or the keep count only delays the loss.",
        "If you trim history yourself, keep the conversation well-formed. Every <code>tool_use</code> needs its matching <code>tool_result</code>, so deleting old calls loses the audit trail, and a plain slice of the last N messages can begin on a user message whose tool results answer a call that was cut away — a deterministic 400. Clear the content of old results instead, or move the cut forward until it lands on a message that is not tool results.",
        "Compaction replaces older conversation turns with a model-written summary. The system prompt is not a turn, so compaction never rewrites it. Anything that must hold for the whole session — an accommodation plan, a tenant's rules, a hard constraint — belongs there, loaded from its source of record, not in an early user message that will eventually be summarized and possibly shortened.",
        "When you supply a custom summarization prompt, tell it to keep what the next step depends on: progress state (what is done, what remains, what is failing) and decisions with their reasons, including approaches that were rejected. Lose the first and the agent redoes finished work; lose the second and it reintroduces what was turned down. Bulky resolved detail — old stack traces, drafts already saved to disk, verbatim transcripts — should be dropped.",
        "Better still, keep progress outside the window altogether. A progress file the agent updates after each unit of work and rereads on resume survives every compaction exactly, where a summary does not. The same idea applies to reading: a tool can save a large document to the workspace and return its path plus a short summary, so the agent opens the full text only when a finding depends on it. Moving documents into the system prompt does not help here — cached or not, they still occupy the window.",
        "Finally, independent tasks should not share a context at all. Forty unrelated reviews in one conversation let details from earlier items leak into later ones; summarizing or instructing the model to ignore them leaves the cause in place. Give each its own request and cache the shared instruction prefix so the repetition stays cheap.",
        { key:"Pin standing constraints in the system prompt, keep progress in a file, protect small long-lived tool results from clearing, and give independent tasks separate contexts." },
        { warn:"A summary is allowed to lose detail; a standing constraint is not. Do not rely on compaction to carry rules forward." },
        "Watch for context poisoning: once a false belief is written into the conversation, later corrections compete with it rather than replace it, and the session keeps drifting back. When an agent keeps acting on a wrong premise, start a fresh session from verified state instead of correcting in place.",
        "Server-side compaction summarizes earlier context automatically, but only if the client appends each response's full content back, compaction blocks included. Appending just the text silently drops the summary, and the next request loses what was compacted."
      ]},
    { h:"Revising a prompt and keeping it fixed",
      body:[
        "Prompt revision in this domain starts from evidence: a regression evaluation shows a gap between what the prompt should produce and what it does. The job is to close that gap without reopening others.",
        { list:[
          "<strong>Clarity</strong> — replace a vague criterion with one that is checkable.",
          "<strong>Placement</strong> — standing rules in the system prompt; per-request data and untrusted content in the user turn.",
          "<strong>Examples</strong> — zero-shot when instructions suffice; one example to pin a format; several when edge cases need showing.",
          "<strong>Output constraints</strong> — a schema or explicit length and structure, rather than adjectives.",
          "<strong>Input sanitization</strong> — escape delimiters and strip control text before interpolating user content."
        ]},
        { key:"After a revision passes, <strong>add the failing cases to the regression set</strong>. That is what keeps the gap closed when someone edits the prompt next quarter." },
        { warn:"Fixing one failure by adding a sentence often breaks a case that used to pass. Re-run the whole suite, not just the examples that prompted the change." },
        "A fix can move an error rather than remove it. Adding examples from only one class raises that class's accuracy and pulls borderline cases of the other class across the line. When two categories are confused, define each explicitly, show varied examples from both sides including borderline cases, and measure on the full regression set — not just the cases that failed.",
        "Some failures trace to the input, not the instruction. Scraped pages arrive with consent banners, sign-up prompts and related-story links; an instruction to ignore them competes with clutter that is still in context. Extract the content you want before prompting and delimit it, and the competition ends.",
        "Output constraints work best when they are concrete and come with their reason and priority: a stated character limit, why it exists, and what must come first if space runs short. Back the prompt with a check in code that measures the output and re-requests with the specific shortfall, a bounded number of times. Lowering <code>max_tokens</code> is not a length control — it cuts the text off mid-sentence.",
        "When several people write prompts for the same task, share one parameterized template rather than a style guide or a prompt each developer copies. The shared part is then literally one definition, improved in one place and versioned like code; guides and copies drift the moment someone edits locally.",
        { key:"Fix the cause on both sides of the boundary, measure on the whole set, and keep one template as the single source for a shared prompt." }
      ]},
    { h:"Grounding answers in supplied documents",
      body:[
        "A grounded request asks the model to answer only from the documents you supply, to show where each claim came from, and to say so plainly when the documents do not contain the answer. That last instruction is the one most often missing, and without it the model fills the gap from general knowledge in the same confident voice.",
        { list:[
          "Supply the documents in clearly labeled blocks, separate from the instructions.",
          "Instruct the model to answer only from them and to cite the passage it relied on.",
          "Define an explicit 'not found' response for when the documents are silent — and test that it appears.",
          "Turn on the API's citations feature where available, so each claim comes back tied to a location in a source document."
        ]},
        { key:"A grounding prompt needs an <strong>explicit 'not found' path</strong>. Without permission to say the answer is absent, the model answers anyway." },
        "Citations are enabled per document block (<code>citations: {enabled: true}</code>), and the response then splits into text blocks carrying references to the cited passages — character ranges for plain text, page numbers for PDFs. Citations cannot be combined with a structured-output format on the same request, so a pipeline needing both usually extracts structure in a second step.",
        "The other decision is how much to send. Supplying the whole corpus in context is simplest and avoids retrieval misses, and caching makes it affordable when the same corpus serves many questions. Retrieval — sending only the relevant passages — wins when the corpus is too large for the window, when per-request cost matters at volume, or when the documents change faster than a cached prefix stays useful.",
        { table:[
          ["Lean toward full context","Lean toward retrieval"],
          ["Small, stable corpus","Corpus larger than the window"],
          ["Many questions over the same documents (cacheable)","Per-request cost dominates at volume"],
          ["Questions that span the whole set","Frequently updated documents"]
        ]},
        { exam:"'Answers questions the policy documents don't cover with plausible invented detail' → add an explicit not-found instruction and require citations. A larger model or lower temperature leaves the missing instruction missing." },
        "Prefer the citations feature to asking the model to write its own references. Because the API extracts the cited text and location itself, citations are guaranteed to point into the documents you supplied, and the <code>cited_text</code> does not count toward output tokens — so it is both more reliable and cheaper than having the model quote passages and page numbers.",
        "How you package sources matters. Pass each source as its own document block with a title, rather than concatenating them into one block of text, so each claim is tied to one source and rules from different articles do not blend. For retrieval pipelines, return passages as <code>search_result</code> blocks — each carries a source and a title — with citations enabled; the response then links claims to sources from your own data, and the model never types a URL it might get wrong.",
        "When you need provenance and a schema in the same response, the two features cannot be combined. One design answers with citations first and extracts structure in a second call. Another carries a supporting-quote field inside the schema and has code check that each quote appears verbatim in the source before the record is trusted. Either way, verification happens outside the model: asking the same model to double-check its citations repeats its blind spot.",
        "Grounding also means supplying only the documents that should govern the answer. A fully superseded policy kept 'for reference' will sometimes be quoted, however clearly it is labeled. Facts that change by the minute — prices, availability — should not sit in a cached prefix at all; keep stable reference material cached and fetch volatile facts with a tool at the moment they are needed.",
        "The full-context side of the decision also assumes traffic that keeps the cache warm. When questions arrive hours apart, the cache expires between them and every request pays full price for the whole corpus; if each question also concerns one narrow section, retrieving that section is cheaper and loses nothing.",
        { key:"Use the citations feature, one titled block per source (search_result blocks for retrieval), verify provenance in code, and supply only current, governing documents." },
        { warn:"Citations and structured outputs (<code>output_config.format</code>) cannot be combined in one request; the API returns a 400. When you need a fixed shape and evidence together, put a supporting-quote field in the schema and check in code that each quote appears verbatim in the source." }
      ]}
  ],
  confusions:[
    { a:"system parameter", b:"role:'system' in messages", split:"Top-level parameter. The messages array has no system role." },
    { a:"Quote escaping", b:"Injection defense", split:"Syntactic versus semantic — well-formed text can still carry instructions." },
    { a:"Prefill", b:"Forced tool call / schema", split:"Probability versus API-level enforcement." },
    { a:"JSON Schema validation", b:"Semantic validation", split:"Structure versus meaning. A negative amount passes schema." },
    { a:"Prepending before a cached block", b:"Appending after the breakpoint", split:"Full miss versus preserving the exact prefix." },
    { a:"Compaction", b:"Tool-output pruning", split:"Summarizes the thread versus clears stale tool results." },
    { a:"Full corpus in context", b:"Retrieval", split:"Small, stable, cacheable versus large, costly per request, or fast-changing." }
  ],
  checks:[
    { q:"A grounded assistant invents answers when the documents are silent. What is missing from the request?",
      a:"An explicit 'not found' path — permission to say the documents don't contain the answer — and a test that it appears. Pair it with a requirement to cite the passage relied on, ideally via the citations feature. A larger model or lower temperature leaves the missing instruction missing." },
    { q:"A long agent session drifts. How do you choose between pruning, compaction, a subagent and a fresh session?",
      a:"Match the technique to what has piled up: prune stale tool results nobody needs again; compact a long thread whose substance still matters; isolate verbose exploration in a subagent so only the conclusion returns; and start a fresh session, carrying goals, constraints and findings, when the task has moved on entirely." },
    { q:"Where does the system prompt go, and what belongs in it versus messages?",
      a:"system is a top-level parameter, not a role in messages, which holds only user and assistant turns starting with a user turn. System holds persona and tone, format requirements, constraints and stable few-shot examples; messages hold the task, per-request data, untrusted input in delimiters, and the user's question." },
    { q:"Rank four approaches to guaranteed JSON. Which actually enforces?",
      a:"Weakest to strongest: a prompt instruction ('reply only in JSON'), few-shot examples, prefill, then a forced tool call or structured-output schema. Only the last enforces at the API level; the others merely raise the odds." },
    { q:"Schema validation passes but the amount is negative. What catches it?",
      a:"An application-level semantic validator. JSON Schema checks structure — types and required fields — not meaning, so a negative amount passes any schema that just says 'number'. Business rules such as 'amount must be positive' need code that runs after schema validation." },
    { q:"You prepend 'Today is Monday' before a cached system prompt. What happens, and why?",
      a:"A full cache miss on every call. The cached prefix must match byte for byte, and any change at or before a breakpoint invalidates everything after it, so the inserted block changes the prefix. Put stable content first and per-request material like the date after the last breakpoint." },
    { q:"How do subagents help with context engineering?",
      a:"By isolation: a subagent does noisy work — searches, file dumps, log tails — in its own context window and returns only the result, so the verbose output never reaches the parent. It does not raise the parent's limit or share its window." }
  ]
},

/* ===================== CCDV-F v5 — Tools and MCP (10%) =================== */
{ exam:"CCDV-F", d:"v5", mins:23,
  big:"Descriptions drive routing, the model never executes anything, and MCP is how you build a tool once and consume it from many clients.",
  sections:[
    { h:"The five-step flow",
      body:[
        { table:[
          ["Step","What happens"],
          ["1. Define","Send tools with name, description, input_schema"],
          ["2. Decide","Model reads descriptions, returns a tool_use stop reason"],
          ["3. Extract","Parse <code>tool_use</code> blocks: <code>id</code>, <code>name</code>, <code>input</code>"],
          ["4. Execute","YOUR code runs the function — never the model"],
          ["5. Return","All tool_result blocks in ONE user message, matching IDs"]
        ]},
        { key:"Step 4 is the anchor: the model <strong>requests</strong>, your app or the MCP server <strong>executes</strong>. Everything else in this domain follows from that split." },
        { key:"Step 5 has three constraints that each produce a 400 if broken: <strong>one message, results first, IDs matched</strong>." },
        "When the model emits several parallel <code>tool_use</code> blocks, every matching <code>tool_result</code> goes back in that single user message — not one message per result, not text before the results, and not an assistant message carrying them.",
        { key:"Parallel packing: <strong>all results in one user message, results first, each with its <code>tool_use_id</code></strong>. Splitting across messages is a 400 about IDs lacking results." },
        { exam:"Three parallel tool_use blocks → one user message with three tool_result blocks. 'Three separate user messages' is the classic distractor." },
        "A tool definition is what you send; a tool_use block is what comes back. They share a <code>name</code> field, which is why they get cross-wired under exam pressure.",
        { table:[
          ["","Direction","Fields"],
          ["Tool definition","You → model","name, description, input_schema"],
          ["tool_use block","Model → you","<code>id</code>, <code>type</code>, <code>name</code>, <code>input</code>"]
        ]},
        { key:"Read the question for <strong>direction</strong>. 'What does a tool definition require' and 'what fields does a tool call have' look alike and have different answers." },
        { warn:"Match each result to its call by <code>tool_use_id</code>, never by order. Code that runs parallel calls and collects results as they finish (for example with <code>as_completed</code>) pairs them with the wrong ids unless it keeps each id with its own task." }
      ]},
    { h:"Writing tools the model routes correctly",
      body:[
        "Selection rests mainly on the description, not the name. A tool called <code>search</code> with a vague description loses to one with an awkward name and a precise description.",
        { key:"A good description states five things: <strong>what it does, when to use it, when NOT to, what it returns, its limits</strong>." },
        "The when-NOT clause does the most work when tools overlap, because it is the only part that actively pushes the model away from a near-match.",
        { key:"At scale: <strong>namespace</strong> names across servers, <strong>consolidate</strong> near-duplicates behind an action parameter, <strong>defer-load</strong> so only relevant descriptions surface." },
        { warn:"Note what is absent from that list. Raising temperature randomizes an already-difficult choice, and adding more tools increases the overlap causing the problem." },
        { warn:"An optional schema field will sometimes be omitted. If the operation genuinely requires it, mark it required — otherwise your tool handles the gap at runtime and burns a round trip asking for it." },
        "Two mechanics sit alongside routing. <code>tool_choice</code> controls whether a tool is called at all: <code>auto</code> lets the model decide, <code>any</code> forces some tool, a named tool forces that one, and <code>none</code> forbids tools for the turn.",
        { key:"<code>any</code> guarantees <strong>presence</strong>; the named form guarantees <strong>shape</strong>. For output pinned to one schema, only the named form will do." },
        "Catalog size is a routing problem in its own right. Selection degrades as the set of offered tools grows and the distinctions between them blur — there is no count after which tools are ignored, and no hard limit you are tripping; the right choice simply gets harder to identify. That is why the strongest fix is to narrow what a single request offers to the tools that task could plausibly need. Longer descriptions on every tool add tokens to every call without shrinking the choice, reordering the array leaves exactly the same set to choose from, and a more capable model does not remove the overlap.",
        "The platform provides this narrowing as a built-in: the <strong>tool search tool</strong>. Send every definition as usual, but mark the rarely used ones with <code>defer_loading</code>: their definitions stay out of context until Claude's search over tool names and descriptions surfaces them. Keep the handful of tools used in nearly every request loaded up front. Each request then carries the few definitions it needs, which recovers both context and selection accuracy — without shortening descriptions or asking the model in the system prompt to ignore most of the list.",
        "For parameters whose format is easy to get wrong — dates, durations, identifiers that must come from another tool — a description alone may not be enough. A tool definition can carry <code>input_examples</code>: sample inputs, each of which must be valid against the tool's input schema, that show the expected format concretely. Pair them with a detailed description that says what each parameter means and which tool to call first when unsure.",
        { key:"Too many tools → offer fewer per request (tool search plus defer_loading). Format mistakes → detailed parameter descriptions plus input_examples. Neither is fixed by moving guidance into the system prompt or loosening the schema." },
        { warn:"Forcing a call with <code>tool_choice</code> <code>any</code> or a named tool returns a 400 on Claude Opus 5.5 and Sonnet 5.5 (and Fable 5.1 and 5.2). On those models use <code>auto</code> with an explicit instruction and strict tools, or structured outputs (<code>output_config.format</code>) when the forced call only existed to get JSON back. Older models still accept both." }
      ]},
    { h:"Error and empty-result handling",
      body:[
        "Failures return a tool_result flagged as an error with a structured, actionable body.",
        { key:"The flag is <code>is_error: true</code> on the <code>tool_result</code> block; its content carries the reason. An exception that escapes your handler kills the loop instead of informing the model." },
        { key:"Write errors for a reader who will act: '<strong>File not found at path X</strong>' lets the model correct course; '<strong>error</strong>' does not." },
        { key:"Never raise an exception into the loop, and never return an empty string — it is <strong>indistinguishable from a legitimately empty answer</strong>." },
        "A search returning zero matches is a success: the source was reached and the answer is nothing. Retrying wastes budget and can loop indefinitely; flagging it as an error teaches the model to distrust correct results.",
        { key:"Distinguish <strong>'the tool failed'</strong> from <strong>'the tool worked and found nothing'</strong>. Only the first is retryable." },
        "When the system a tool calls is unavailable, return an explicit error describing the failure — not a plausible default, not silence that times out, and not an empty success that leads the model to a confident wrong answer.",
        "MCP draws the same line in two kinds of error. A protocol error fails the JSON-RPC request itself, and the model never sees a result. A tool execution error comes back as a normal result with <code>isError: true</code> and a message the model can act on. A failure the model should recover from, such as an unknown or retired ID, belongs in the second kind."
      ]},
    { h:"Shaping what the tool returns",
      body:[
        "A tool's result is input to the model's next decision, and everything in it costs tokens and attention. Returning the raw API payload — forty fields, nested metadata, internal IDs — buries the two facts the model needed and inflates every subsequent request that carries the history.",
        { key:"Return a <strong>minimal, actionable result</strong>: the fields the next step needs, identifiers the model may pass to another tool, and a clear statement when there is nothing to return." },
        { list:[
          "Trim to the fields that drive a decision; drop internal metadata.",
          "Prefer human-meaningful values alongside opaque IDs.",
          "Paginate or summarize large result sets, and say that more exist.",
          "On failure, name what went wrong and what valid input looks like."
        ]},
        "The description does the same work on the way in. When a model keeps passing the wrong value — a customer's name where an order ID belongs — the fix is in the definition: say what the parameter is and is not, give an example of its format, and tell the model to ask the user when it is missing. Pair that with an error that names the expected format, so a bad call can recover instead of ending in 'order not found'.",
        { exam:"A tool described only as 'Looks up an order' keeps getting names instead of IDs → rewrite the description with the identifier's format and an example, instruct the model to ask when it is missing, and return a structured error naming the expected format. A general system-prompt rule is weaker; forcing the tool call does not change the argument; adding a lookup-by-name tool widens the surface and can return the wrong customer's order." },
        "Side-effecting tools also need an <strong>approval pattern</strong>: which calls run freely, which pause for a person, and which are never exposed. Read-only lookups can run unattended; refunds, sends and deletes usually warrant a confirmation step the model cannot grant itself.",
        "Some values must never come from the model at all. The authenticated user's ID, their tenant, their entitlements — the model cannot know these, and if the tool accepts them as arguments, impersonation is one wrong argument away. Inject them server-side from the authenticated session when the tool executes, and leave them out of the input schema entirely.",
        { warn:"Declaring the user ID as a required schema field, or placing it in the system prompt for the model to pass along, both let the model act as whoever it names." }
      ]},
    { h:"MCP's three layers",
      body:[
        "MCP exists to solve duplication: implement tools once in a server and let many clients connect, so an update propagates on reconnect rather than requiring a change in every application.",
        { key:"Reach for MCP when the <strong>same tools serve multiple clients</strong>. For one app, inline tool definitions are simpler." },
        "The protocol stacks three same-shaped facts, and swapping them is the classic error:",
        { table:[
          ["Layer","Values","What it answers"],
          ["Transports","stdio (local), Streamable HTTP (remote)","How bytes physically move"],
          ["Message format","JSON-RPC 2.0, UTF-8","How messages are structured on arrival"],
          ["Primitives","Tools, Resources, Prompts","What a server exposes to clients"]
        ]},
        { key:"These three layers are the most-swapped facts in the domain. When a question names one, <strong>confirm which</strong> before answering." },
        { warn:"WebSocket is not a standard MCP transport. SSE is folded into Streamable HTTP rather than existing as a separate third option — both appear as distractors." },
        "Servers expose tools, resources, and prompts. Sampling, roots, and elicitation are client features offered the other direction — do not list them as server primitives.",
        "stdio is the local transport: the client launches the server as a subprocess and speaks over pipes. Streamable HTTP is the remote transport and folded the older HTTP+SSE pattern into one option — so 'SSE as a third transport' and 'WebSocket' are both wrong answers that sound current.",
        { exam:"A question that correctly pairs format, transports, and primitives is testing whether you can keep the three layers apart under pressure — a right fact from the adjacent layer is the usual distractor." },
        "The duplication MCP removes comes back as a responsibility: a shared server is a contract with several independent consumers. When one of them needs a breaking change to a tool, version the tool so existing consumers keep working while they migrate. Changing it in place forces every client to update at once, and forking the server for one application recreates exactly the duplication the shared server existed to remove."
      ]},
    { h:"Tools versus Resources, and access control",
      body:[
        "Tools are model-invoked and may have side effects; Resources are client-controlled, read-only, and URI-addressed. That classification is a server-design decision about the nature of an operation.",
        "Asked how to get read-only access to a server that also exposes a destructive tool, the wrong answer is 'reclassify it as a Resource'. A consuming client cannot retroactively change what a server's operation <em>is</em>.",
        { key:"A client <strong>cannot reclassify</strong> an existing tool as a Resource. Restricting access means a client-side allowlist or denylist on the connection." },
        "The diagnostic question: am I changing what the tool fundamentally is, or choosing which existing tools I'm willing to expose? Reclassification-style answers are a red flag whenever the scenario is really about access control.",
        { warn:"Secrets referenced in shared configuration go by environment-variable name, never as literal values." },
        "Resources fit content catalogs — issue summaries, doc hierarchies, schemas — so the agent addresses known URIs instead of discovering everything through exploratory calls. Expose a Resource because the operation is read-only and client-driven, not because a consumer wished a Tool were safer.",
        "The three server primitives differ by who controls them, and that is how to map a need onto one:",
        { table:[["Primitive", "Controlled by", "Fits"], ["Tool", "The model, which decides to call it", "Actions, including parameterized queries"], ["Resource", "The client application, which decides what to attach as context", "Read-only reference data such as a schema"], ["Prompt", "The user, who invokes it explicitly — for example as a slash command", "A standard workflow people start on demand"]] },
        { key:"If people should start it on demand, it is a Prompt; if the model should decide when, it is a Tool; if it is read-only context, it is a Resource." },
        "When restricting a connection, prefer an allowlist whenever the server can change underneath you. A denylist names today's dangerous tools and silently admits every tool the vendor adds tomorrow; an allowlist enables only the named tools, so anything new stays off by default and the restriction holds as the server evolves. A periodic review of a denylist leaves each new tool exposed until the next review.",
        { warn:"A denylist plus a system-prompt instruction is still a denylist: the instruction enforces nothing." }
      ]},
    { h:"Deploying an MCP server: transport and authentication",
      body:[
        "Building the server is half the job; deploying it decides who can reach it and with what identity. The transport choice drives most of that.",
        { table:[
          ["","stdio","Streamable HTTP"],
          ["Runs as","A subprocess the client launches on the same machine","A network service clients connect to"],
          ["Identity","Inherits the local user's environment and credentials","Must authenticate each client — typically OAuth-based authorization"],
          ["Fits","Local developer tools, single-user automation","Shared servers used by many clients or teams"],
          ["Watch for","Ambient permissions of whoever runs it","Token scope, expiry, and exposure on the network"]
        ]},
        { key:"A remote MCP server is an <strong>authenticated network service</strong>. Scope its tokens to what each client may do; a local stdio server runs with the permissions of the user who launched it." },
        "Either way, secrets reach the server through environment variables or a secret manager, never as literals in a shared configuration file, and the server's own tool descriptions deserve the same care as inline tools — they are what the model routes on.",
        "On stdio, the client parses the server's standard output as JSON-RPC, so stdout is reserved for protocol messages. A stray log line or startup banner printed there corrupts the stream and surfaces as connection or parse errors as soon as the client starts the server. Send diagnostics to stderr.",
        "Under MCP authorization a remote server is an OAuth resource server, and that fixes how it treats tokens. It accepts only tokens issued for itself — it checks that it is the token's audience — and it never forwards a client's token to the API it wraps. When it calls that downstream API, it uses a separate token issued for that API.",
        { warn:"Token passthrough is the flagged design. Logging tokens, lengthening their lifetime, or switching transport does not fix it." }
      ]},
    { h:"Connecting to MCP servers: Claude Code scopes and the API connector",
      body:[
        "Once a server exists, each client decides how to reach it. The cases that come up most are registering servers in Claude Code and reaching them from an application on the Messages API.",
        "In Claude Code, the scope you register a server at decides who gets it:",
        { table:[["Scope", "Stored", "Who gets it"], ["Local (the default)", "<code>~/.claude.json</code>, under this project's path", "You, in this project only"], ["Project", "<code>.mcp.json</code> at the repository root, committed", "Everyone who clones the repository"], ["User", "<code>~/.claude.json</code>", "You, across all your projects"]] },
        "Because a repository can add servers through <code>.mcp.json</code>, interactive sessions ask for approval before using project-scoped servers rather than trusting them because they were committed. And because the file is shared, it must carry no secrets: Claude Code expands environment variables in it, so a header such as <code>Bearer ${GITLAB_TOKEN}</code> lets each developer supply their own token locally.",
        "From the Messages API, the choice is between <strong>client-side MCP</strong> and the <strong>MCP connector</strong>. With <strong>client-side MCP</strong>, your application opens the connection, lists the server's tools and runs each call in your own process. With the <strong>MCP connector</strong>, you list servers in the request's <code>mcp_servers</code>, add a matching <code>mcp_toolset</code> entry to <code>tools</code>, and Anthropic's side connects and runs the tool calls, which is the least integration code. The connector has a narrower contract:",
        { list:["It reaches only servers publicly exposed over HTTP (Streamable HTTP or SSE). It cannot launch a local stdio process, so a local server must first be exposed over HTTP at a public URL.", "Of the MCP feature set it supports only tool calls. A server that also offers resources and prompts still connects; those features simply go unused.", "It does not run the OAuth flow. Your application obtains the user's access token, refreshes it as needed, and passes the current one as <code>authorization_token</code>. An expired token fails identically on every retry."] },
        { key:"Choose the connector for a publicly reachable remote server when you need no custom auth handling and no in-process logging of each call. Choose client-side MCP for local stdio servers, custom authentication, a server's resources or prompts, or auditing calls inside your own process." }
      ]},
    { h:"Choosing the capability mechanism",
      body:[
        "The same capability can be delivered four ways, and the choice turns on where the capability has to live, who maintains it, and how Claude finds and invokes it.",
        { table:[
          ["Mechanism","Lives","Maintained by","Discovered and invoked"],
          ["Built-in (server) tool","On the platform — web search, code execution","Anthropic","Declared in the request; the platform executes it"],
          ["Custom tool","In your application","Your team","Defined per request; your code executes it"],
          ["Skill","A packaged folder of instructions, scripts and resources","Whoever authors it","Claude loads it when the task matches its description"],
          ["MCP server","A separate server, local or remote","The server's owner","Any MCP client connects and lists its tools"]
        ]},
        { key:"Prefer a <strong>built-in tool</strong> when the platform already does the job, a <strong>custom tool</strong> for logic only your app needs, a <strong>Skill</strong> for procedural know-how Claude should apply when relevant, and an <strong>MCP server</strong> when several clients need the same integration." },
        { exam:"'Three applications need the same ticketing integration, maintained by one team' → MCP server. 'Claude should follow our report-building procedure whenever a report is asked for' → Skill. 'Fetch current web results' → the built-in tool, not a hand-rolled scraper." },
        "What makes a Skill cheap is progressive disclosure. Until a task needs it, only the Skill's name and description sit in context; the body, scripts and templates load when the task matches. A procedure pasted into CLAUDE.md, by contrast, loads into every session — and a long memory file crowds the day-to-day instructions, which then get followed less reliably. An occasional, self-contained procedure with its own files belongs in a Skill whose description says when it applies. Neither one enforces anything; that is hooks and permissions.",
        "Custom Skills are managed per surface. A Skill uploaded in claude.ai is not visible to the API or to Claude Code; on the API you upload it through the Skills API and reference its <code>skill_id</code> in the request's <code>container.skills</code>, alongside the code execution tool. That container has no network access, so a Skill's script cannot fetch live data there. Fetch external data through a tool your application runs, and keep the Skill for the procedure and formatting.",
        { warn:"A Skill that works in claude.ai and never triggers on the API usually was never uploaded to the API — not a description that is too short." }
      ]},
    { h:"Client tools versus server tools",
      body:[
        "Not every tool runs in your process. The Messages API distinguishes where execution happens:",
        { table:[
          ["Kind","Who executes","What you see"],
          ["Client tool","Your app or MCP server","tool_use block → you run it → tool_result"],
          ["Server tool","Anthropic's platform","Results appear in the response; you did not run the body"]
        ]},
        { key:"Client tools: <strong>your code executes</strong>. Server tools: <strong>the platform executes</strong>. The model never runs either — it only requests." },
        "Server tools are for capabilities the platform hosts (web search, code execution sandboxes, and similar). Your loop still inspects the response, but you do not implement the tool body yourself.",
        { exam:"'Where does tool code execute?' — your application or the MCP/server side, never inside the model. Server-side tools still run outside the model on platform infrastructure." },
        "The distinction matters for loop design. Client tools require your five-step flow end-to-end. Server tools still produce content blocks you must handle, but you skip implementing and sandboxing the tool body — and you must be ready for <code>pause_turn</code> when a long server-tool loop hits its iteration limit."
      ]},
    { h:"pause_turn and the continue loop",
      body:[
        "Long-running server-tool loops can stop mid-turn with <code>stop_reason: \"pause_turn\"</code>. That is not a finished answer and not a hard failure — the platform paused so you can resume.",
        { key:"On <code>pause_turn</code>: <strong>append the assistant content and call again</strong> so Claude continues where it stopped. Do not treat the partial turn as final, and do not restart from scratch with the original request alone." },
        "The continue loop is the same conversation: send the paused assistant turn back as part of history and issue another Messages call. The model picks up the server-tool work rather than redoing it from a blank slate.",
        { warn:"Branch on every <code>stop_reason</code>, including <code>pause_turn</code>. Treating an unhandled value as 'finished' silently truncates work that was still in progress." },
        { why:{ q:"Why resume instead of retrying the original request?",
          a:"A fresh retry discards the partial server-tool progress already paid for and may re-trigger the same iteration limit. Appending the assistant content preserves that state so the next call continues the loop rather than starting a new one." } },
        "Treat pause_turn as a first-class branch alongside tool_use and end_turn. Showing the partial assistant text to the user as if it were finished, or switching models to 'avoid pauses', both discard work that was intentionally checkpointed for continuation."
      ]},
    { h:"Worked example: a minimal tool use loop",
      body:[
        "Here is the whole loop in one place, so the first time you meet it in a question is not the first time you have seen it. Every line answers a question the exam asks in some form.",
        { code:{"lang":"python","title":"tool_loop.py","body":"import anthropic\n\nclient = anthropic.Anthropic()\nmessages = [{\"role\": \"user\", \"content\": question}]\n\nfor _ in range(MAX_TURNS):                    # a run is bounded in code\n    resp = client.messages.create(model=MODEL, max_tokens=4096,\n                                  tools=TOOLS, messages=messages)\n    # Append the whole turn, not just its text: thinking and tool_use\n    # blocks must go back exactly as they came.\n    messages.append({\"role\": \"assistant\", \"content\": resp.content})\n    if resp.stop_reason != \"tool_use\":\n        break                                 # end_turn, max_tokens, refusal...\n\n    results = []\n    for block in resp.content:                # several calls can arrive at once\n        if block.type != \"tool_use\":\n            continue\n        try:\n            out = run_tool(block.name, block.input)\n            results.append({\"type\": \"tool_result\",\n                            \"tool_use_id\": block.id, \"content\": out})\n        except ToolError as e:                # tell the model, don't hide it\n            results.append({\"type\": \"tool_result\", \"tool_use_id\": block.id,\n                            \"content\": str(e), \"is_error\": True})\n    # Every result in ONE user message, results first, ids matching.\n    messages.append({\"role\": \"user\", \"content\": results})"} },
        { list:["The loop ends on <code>stop_reason</code>, never on whether the text \"looks finished\". Check for <code>max_tokens</code> and <code>refusal</code> before reading the answer.","Each <code>tool_result</code> carries the <code>tool_use_id</code> of the call it answers. A missing or mismatched id is a 400.","Parallel calls get all their results in one user message, with nothing placed before the results. Text ahead of them, or results split across messages, is the classic 400 in a trace.","A failure goes back as a result with <code>is_error: true</code> and a message the model can act on. An empty result reads as \"nothing found\".","The turn limit lives in code. A prompt asking the model to stop is a request, not a bound."] },
        { key:"The model requests; your loop executes, answers every call by id in one message, and decides when to stop." }
      ]}
  ],
  confusions:[
    { a:"Tool definition fields", b:"tool_use block fields", split:"name/description/input_schema sent, versus id/type/name/input returned." },
    { a:"Tool failed", b:"Zero results", split:"Empty is a valid success — don't retry it." },
    { a:"Reclassify as a Resource", b:"Client-side denylist", split:"Server design versus access control." },
    { a:"MCP transports", b:"MCP message format", split:"How bytes move versus how messages are structured." },
    { a:"Client tool", b:"Server tool", split:"Your process executes versus the platform executes." },
    { a:"pause_turn as finished", b:"Resume continue loop", split:"Partial server-tool pause versus appending and calling again." },
    { a:"Skill", b:"MCP server", split:"Packaged know-how Claude loads when relevant versus a service exposing tools to any client." },
    { a:"Raw API payload", b:"Shaped tool result", split:"Every field the backend returns versus the few the next decision needs." }
  ],
  checks:[
    { q:"A tool keeps receiving names instead of order IDs. What do you change, and where?",
      a:"Change the tool definition: rewrite the description to say what the parameter is and is not, with an example of the order-id format, and instruct the model to ask the user when it is missing. Pair it with a structured error naming the expected format. A system-prompt rule is weaker and forcing the call changes nothing." },
    { q:"When would you choose a Skill over an MCP server, and either over a built-in tool?",
      a:"Choose a Skill for procedural know-how Claude should apply when relevant, and an MCP server when several clients need the same integration maintained by one owner. Prefer a built-in tool over either when the platform already does the job, such as fetching current web results." },
    { q:"Who executes tool code, and why does that matter for the whole loop?",
      a:"Never the model — it only requests. Your application or MCP server executes client tools; the platform executes server tools. So your code must extract tool_use blocks, run them, and return every tool_result itself, which is why the whole loop and its error handling are yours." },
    { q:"Three parallel tool_use blocks — exactly how do the results go back?",
      a:"In one user message containing three tool_result blocks, each with the matching tool_use_id, with the results first — no text before them. Separate messages per result, or results in an assistant message, produce a 400." },
    { q:"Name MCP's transports, message format, and primitives without mixing them up.",
      a:"Transports: stdio (local) and Streamable HTTP (remote). Message format: JSON-RPC 2.0 in UTF-8. Primitives a server exposes: Tools, Resources and Prompts. WebSocket and SSE-as-a-third-transport are wrong, and sampling, roots and elicitation are client features." },
    { q:"A calendar MCP also exposes delete_event. How do you restrict a read-only client?",
      a:"Apply a client-side allowlist or denylist on the connection so delete_event is not exposed. A client cannot reclassify the server's tool as a Resource — that is a server design decision, while this is access control." },
    { q:"A response stops with pause_turn. What should the application do?",
      a:"Append the paused assistant content to the conversation and call the API again so Claude continues the server-tool work where it stopped. Don't treat the partial turn as final, and don't restart from the original request alone, which discards progress." }
  ]
},

/* ===================== CCDV-F v7 — Claude Code (8%) ===================== */
{ exam:"CCDV-F", d:"v7", mins:26,
  big:"Configuration either shapes what Claude Code is likely to do, or enforces what it cannot do. Knowing which mechanism does which answers most of this domain.",
  sections:[
    { h:"Shape versus enforce",
      body:[
        "Everything you can configure falls into one of two categories. Some configuration is context the model reads: it shifts what Claude is likely to do. Other configuration is code that runs before or after the model's decision, and it does what it does regardless.",
        { table:[
          ["Shapes (probabilistic)","Enforces (deterministic)"],
          ["CLAUDE.md memory files","Hooks (PreToolUse / PostToolUse)"],
          ["Path-scoped rules and skills","Permission allow/deny rules"],
          ["Slash-command guidance the model may follow","Tool access scoping"]
        ]},
        "Shaping mechanisms are followed most of the time. Enforcing mechanisms run regardless of what the model decides. For a hard requirement — 'lint must run every time', 'this file must never be edited' — only the right column qualifies.",
        { key:"'<strong>Guarantee</strong>', '<strong>must never</strong>', '<strong>always</strong>', '<strong>even if</strong>' → the enforcement column. A memory-file answer to a guarantee question is wrong by construction." },
        "Escalate carefully. A clear instruction is cheap. Hooks and permission rules are code to maintain, and an overly broad deny blocks legitimate work. Reach for enforcement when the softer approach has failed — or immediately when the requirement is a safety guarantee.",
        { key:"Order of escalation: <strong>clear instruction → acceptance criteria → enforcement</strong>. Simplest sufficient mechanism first." },
        { why:{ q:"Why not enforce everything from the start?",
          a:"Every hook is a program on a hot path that can itself fail or hang. Over-broad permission rules surface as inscrutable refusals. Guidance followed 95% of the time is often adequate for a stylistic preference." } }
      ]},
    { h:"Settings precedence and permissions",
      body:[
        "Settings files follow a strict precedence — unlike memory files, which concatenate:",
        { key:"Precedence, high → low: <strong>Managed → CLI args → Local → Project → User</strong>." },
        { table:[
          ["Scope","Who controls it","Override?"],
          ["Managed / enterprise","Org administrators","Cannot be disabled by developers"],
          ["CLI arguments","The invoking command / CI job","Session-only; beats project and user"],
          ["Local (project-local)","One developer's machine","Gitignored by design — personal"],
          ["Project","Committed team config",".claude/settings.json in the repo"],
          ["User","Personal defaults","~/.claude/ — weakest"]
        ]},
        "Permission rules behave differently again: they <strong>merge</strong> across scopes rather than the top scope replacing the rest, and <strong>deny beats allow</strong> in any conflict.",
        { key:"<strong>Deny wins.</strong> A deny at any scope holds even when a lower scope explicitly allows the same pattern." },
        "That combination is what makes organization-wide restrictions stick: merging preserves a managed deny, and deny takes precedence over any project-level allow.",
        { key:"Rules developers must not be able to disable go in the <strong>managed layer</strong>. Anything in the repo is editable by anyone with commit access." },
        { warn:"Project-local settings are gitignored by design — wrong place for anything the team needs to share, and never a place for credentials (reference secrets by environment-variable name)." },
        { exam:"Ordering distractors rearrange Managed / CLI / Local / Project / User. Memorize the sequence; 'project beats managed' and 'user wins because explicit' are both wrong." },
        "Permission rules are patterns, and small details of the pattern decide what they match. In a Bash rule, the space before a trailing <code>*</code> is part of the rule: <code>Bash(npm run test *)</code> matches <code>npm run test</code> with or without arguments, while <code>Bash(npm run test*)</code> also matches any other script whose name merely starts with <code>test</code>. When an allow rule over-approves, tighten the pattern rather than adding a CLAUDE.md warning; the warning does not stop the permission system approving the call.",
        "File-change rules have their own contract. Path rules for edits are written <code>Edit(path)</code>, and an Edit rule applies to every built-in tool that changes files, including Write. A rule written <code>Write(path)</code> is accepted without complaint but matches nothing, so a deny written that way blocks nothing.",
        { warn:"A wrong-form permission rule can fail open quietly. Claude Code warns at startup about some mistakes, such as a deny rule naming a tool that does not exist, but a rule such as <code>Write(path)</code> is accepted and simply never matches: it looks right in review and blocks nothing. Confirm a deny rule by exercising it, attempting the blocked action in a real run and checking the file was not changed, not by rereading its text." },
        "Managed settings can also lock rules down. With <code>allowManagedPermissionRulesOnly</code> set, only managed permission rules apply, and that covers allow, ask and deny alike: a team's own deny rules stop applying too. Move any rule you rely on into managed settings before turning it on."
      ]},
    { h:"Permission modes",
      body:[
        "A permission mode sets how much Claude Code may do without asking. It is chosen per session — with <code>--permission-mode</code>, or Shift+Tab during an interactive session — or set as <code>permissions.defaultMode</code> in settings. Allow and deny rules still apply on top of whichever mode is active.",
        { table:[
          ["Mode","Behavior","Fits"],
          ["default","Manual mode (setting value <code>default</code>): asks before most edits, shell commands and network access; in a <code>-p</code> run, calls that need approval are denied unless something approves them","Normal interactive work"],
          ["acceptEdits","Approves file edits and routine filesystem commands in the working directories","Trusted editing sessions where you review the diff afterwards"],
          ["plan","Researches and proposes; cannot edit source until you approve the plan","Exploring a large or risky change first"],
          ["auto","A classifier reviews each action and blocks risky ones, skipping most prompts","Longer autonomous runs where supported"],
          ["dontAsk","Denies anything that would prompt; only pre-approved tools run","CI and scripts"],
          ["bypassPermissions","Skips almost every prompt and safety check; deny rules and hooks still apply","Only isolated containers or VMs"]
        ]},
        { key:"For unattended runs, prefer <strong>dontAsk</strong> with explicit allow rules: anything not pre-approved is refused outright, with no prompt for anything to wait on. Reserve <strong>bypassPermissions</strong> for disposable, isolated environments." },
        { warn:"<code>auto</code> and <code>bypassPermissions</code> set in a project's committed or local settings file do not take effect — they belong in user or managed settings — and administrators can disable bypass mode for the whole organization through managed settings." }
      ]},
    { h:"Surfaces and sessions",
      body:[
        "Claude Code runs in the terminal CLI, a desktop app, IDE integrations such as VS Code and JetBrains, on the web, and on mobile. The surfaces share the same configuration model, with one distinction worth knowing: local surfaces read the settings, memory files and plugins on your machine, while a cloud session — on the web, for instance — starts from the repository and does not load your local settings or plugins.",
        { key:"If something works in your terminal and not in a cloud session, check whether it lives in <strong>local configuration</strong>. Commit what the whole team, and every surface, should get." },
        "Sessions persist: <code>--continue</code> resumes the most recent conversation in a directory and <code>--resume</code> picks an earlier one. A handful of built-in commands do most of the operational work — <code>/memory</code> to see and edit loaded memory files, <code>/init</code> to draft a CLAUDE.md, <code>/compact</code> to summarize a long session, <code>/clear</code> to start fresh, <code>/permissions</code> to review rules, and <code>/plugin</code> to manage plugins.",
        "Headless mode (<code>-p</code>) runs a single prompt without the interactive interface, which is how Claude Code joins scripts and CI; <code>--output-format stream-json</code> streams events for a caller that wants progress as it happens."
      ]},
    { h:"Memory files: CLAUDE.md, local, and user",
      body:[
        "Memory files load broad to specific and are <strong>concatenated</strong>. All applicable files end up in context together — there is no hard override.",
        { key:"Memory files <strong>merge</strong>. A closer file tends to win a conflict because it is read later — but that is a tendency, not enforcement." },
        { table:[
          ["File","Scope","Shared?"],
          ["Managed policy CLAUDE.md","Organization-wide standards placed by IT","Deployed centrally; loads first"],
          ["~/.claude/CLAUDE.md","User-wide defaults across repos","Personal machine only"],
          ["CLAUDE.md (repo root / nested dirs)","Project or subtree conventions","Yes — commit it"],
          ["CLAUDE.local.md","Personal instructions for one repo","No — keep out of git"]
        ]},
        "Two features keep large instruction sets manageable. A CLAUDE.md can pull in another file with an <code>@path</code> import. And a <strong>rules file</strong> — a Markdown file under <code>.claude/rules/</code> — holds one topic; with a <code>paths</code> list in its frontmatter it loads only when Claude works on matching files, so conventions for one part of the codebase stop occupying every session.",
        { key:"<strong>CLAUDE.local.md</strong> is the personal, unshared instruction file for one repository. Teammate-facing standards belong in committed <code>CLAUDE.md</code>; machine-wide habits belong in <code>~/.claude/CLAUDE.md</code>." },
        "Contradictory guidance does not resolve cleanly — it produces inconsistent behavior. The fix is removing the contradiction, not reasoning about which file should win.",
        { key:"When a rule 'isn't working', <strong>check which files the session actually loaded</strong> (e.g. <code>/memory</code>) before rewriting it. Scope and override problems look like wording problems." },
        { exam:"'Which file holds personal instructions for one repo that should not be shared?' → CLAUDE.local.md — not root CLAUDE.md, not .claude/settings.json, not .mcp.json." },
        "Not every memory file loads at the same moment. Files in the launch directory and every directory above it load at startup. A CLAUDE.md in a <em>subdirectory</em> below the launch point is discovered but loaded on demand: only once Claude reads, writes or edits a file in that subdirectory. Until then its rules are simply not in context, so a session started at a monorepo root can act against a nested file's guidance before it has touched that folder.",
        { key:"Ancestor CLAUDE.md files load at launch; nested ones load when Claude first works in their directory. A rule needed before that point belongs in a file that loads at launch." },
        "Imports and rules files solve different problems. An <code>@path</code> import is expanded and loaded alongside the file that imports it, so splitting a long CLAUDE.md into imported pieces tidies it without reducing what every session carries. A rules file with a <code>paths</code> list is what actually keeps area-specific conventions out of unrelated work, because it loads only when Claude works with matching files.",
        { warn:"Imports organize; they do not save context. To shrink what every session loads, move area-specific guidance into path-scoped rules and keep CLAUDE.md for what every session needs." },
        "Because CLAUDE.local.md is gitignored, it exists only in the working copy where you created it, including only one of several git worktrees of the same repository. To share personal notes across worktrees without committing them or leaking them into other projects, keep one file in your home directory and import it from each worktree's CLAUDE.local.md."
      ]},
    { h:"Hooks that must block",
      body:[
        "Hooks are the deterministic half of Claude Code configuration. The two that get tested hardest sit around tool execution:",
        { table:[
          ["Event","When it fires","Can it block?"],
          ["PreToolUse","Before the tool runs","Yes — exit 2 or a deny decision"],
          ["PostToolUse","After the tool succeeded","No — the tool already ran"]
        ]},
        { key:"<strong>Only exit code 2 blocks.</strong> Exit 0 is success; every other non-zero code — including exit 1 — is a non-blocking error and the action proceeds." },
        { warn:"A hook that exits 1 on detection appears to work. It detects correctly, logs correctly, and stops nothing. That bug ships easily because every observable part of it looks right." },
        "PostToolUse exiting 2 does not undo anything. The file is already written; the command already ran. Exit 2 there only surfaces stderr so the model can self-correct on a later turn.",
        { key:"To <strong>prevent</strong> an action, use PreToolUse. PostToolUse can only react to one that already happened." },
        "Permission rules and PreToolUse both matter when runs skip interactive prompts. A deny rule (or a PreToolUse hook that blocks) still holds even when the session is configured not to ask — which is exactly the CI / 'auto-approve' case.",
        { key:"To block edits to <code>.env</code> <strong>even when permission prompts are skipped</strong>: a PreToolUse hook that exits 2 (or returns deny), and/or a deny permission rule. CLAUDE.md cannot guarantee it; PostToolUse is too late." },
        { exam:"A scenario where a PostToolUse hook 'reverts a bad edit' is testing timing: the edit already stands." },
        "Two more events matter when the requirement is about the turn rather than a single tool call. <strong>Stop</strong> fires each time Claude finishes responding, which makes it the place for anything that must happen at the end of every turn, such as posting a status note. A Stop hook can also block: returning a <code>block</code> decision with a reason (or exiting 2) prevents Claude from stopping and hands the reason back, so a hook that runs the tests and blocks on failure keeps Claude working until the suite passes. <strong>SessionStart</strong> fires once when a session begins and cannot block, and <strong>UserPromptSubmit</strong> fires when a prompt is sent, at the start of a turn rather than the end.",
        { key:"Before a tool → PreToolUse. After a tool → PostToolUse. End of every turn, or 'must not finish until' → Stop. None of these fire on request; an on-demand workflow is a slash command or skill." },
        { warn:"A PreToolUse hook that returns an <code>allow</code> decision skips the permission prompt for that call (deny and ask rules are still evaluated). An audit or logging hook that should change nothing exits 0 with no decision; returning allow quietly approves everything it sees." }
      ]},
    { h:"Subagents for context isolation",
      body:[
        "A <strong>subagent</strong> is a delegated run with its own context window. The parent hands it a goal; exploration, file dumps, and verbose tool output stay in the child; only the conclusion returns to the main session.",
        { key:"Reach for a subagent when the job is <strong>verbose discovery</strong> — codebase search, log diving, multi-file exploration — that would saturate the main window if done inline." },
        "That is a context-engineering move, not a billing or speed trick. A single subagent adds overhead; the primary win is isolation.",
        { key:"A larger context window still accumulates everything in the main session. A subagent keeps the raw trail out of the parent entirely." },
        { warn:"Returning an empty string when a subagent fails hides the gap. Package the failure as a structured result the parent can reason about." },
        { exam:"'Exploration without filling the main session' → subagent. Not a slash command, not a bigger window, not a memory-file tip." },
        "A subagent is defined in a Markdown file with frontmatter. Where the file lives decides who gets it: <code>.claude/agents/</code> in a repository is shared with everyone who clones it, while <code>~/.claude/agents/</code> is personal and available in all of your projects. The frontmatter's <code>tools</code> field restricts what the subagent can use (omit it and it inherits every available tool), and its <code>model</code> field picks the model it runs on, so a read-only reviewer on a cheaper model is a few lines of configuration.",
        { warn:"A skill's <code>allowed-tools</code> is not a restriction. It pre-approves the listed tools while the skill is active; other tools remain callable under your normal permissions, and the skill runs in the main conversation. To limit tools and isolate context, define a subagent." }
      ]},
    { h:"Slash commands, skills, and memory",
      body:[
        "Three mechanisms look similar and differ on who decides they run:",
        { table:[
          ["Mechanism","Who initiates","Typical use"],
          ["Slash command","You — explicit invocation","A workflow you want only on demand"],
          ["Skill","The model — when it judges relevance","Reusable task guidance drawn on as needed"],
          ["Memory (CLAUDE.md)","Always loaded with the session","Universal project standards"]
        ]},
        { key:"Want it to run <strong>only when you invoke it</strong>, never at the model's discretion → a <strong>slash command</strong>." },
        { key:"Choose <strong>skills</strong> for on-demand task workflows the model may apply, and <strong>CLAUDE.md</strong> for always-on standards every session should see." },
        "Project slash commands live under <code>.claude/commands/</code> (version-controlled, shared). Personal ones live under <code>~/.claude/commands/</code> (not shared). Skills can take frontmatter such as <code>context: fork</code> so verbose skill work runs in an isolated sub-agent context and returns only the result.",
        { exam:"'Never at the model's discretion' rules out skills and memory. Hooks fire on events, not on your request — wrong shape for an on-demand workflow." }
      ]},
    { h:"How skills load and who may invoke them",
      body:[
        "Skills load progressively. In a normal session only each skill's name and description sit in context, so Claude knows the skill exists; the body of SKILL.md loads when you invoke the skill or Claude judges it relevant. Supporting files in the skill's directory go one step further: they stay out of context until Claude needs one, guided by what SKILL.md says each file holds and when to open it. That is why a long reference belongs in supporting files behind a short SKILL.md index: an invocation pulls in the one piece it needs, not the whole library.",
        { key:"Description always; SKILL.md body on use; supporting files only when referenced. Keep SKILL.md short and move bulky material into linked files." },
        "Frontmatter decides who can start a skill. Leave it out and both you and Claude can; each of the fields below takes one of you away:",
        { table:[["Frontmatter", "You can invoke", "Claude can invoke", "Fits"], ["(default)", "Yes, with /name", "Yes, when relevant", "Reusable procedures"], ["disable-model-invocation: true", "Yes, with /name", "No", "Side-effecting workflows such as deploys"], ["user-invocable: false", "No, hidden from the / menu", "Yes, when relevant", "Background reference Claude should apply but users should not run"]] },
        { why:{ q:"Why not just narrow the description of a skill that triggers by accident?", a:"A narrower description makes accidental matches rarer but cannot rule them out. For a deploy, that is a guarantee question, and disable-model-invocation removes Claude's ability to start it at all." } },
        "With <code>context: fork</code>, Claude Code starts a subagent and gives it the skill's content as its prompt. The subagent does not see the conversation history, so the skill's instructions must stand on their own: name what to read and fetch it, rather than referring to 'what we just discussed'. A forked skill also cannot work step by step with you in the main conversation; it runs and returns a result.",
        { warn:"Forking keeps verbose work out of the main context, but the fork starts blind. 'Write notes for the changes we discussed' becomes generic in a forked skill; 'list the commits since the last tag and summarize them' works." }
      ]},
    { h:"Headless runs and CI",
      body:[
        "A CI or scripted run needs three things together; omitting any one fails differently:",
        { table:[
          ["Requirement","How","Failure if missing"],
          ["Non-interactive mode","<code>-p</code> / <code>--print</code>","Waits for input forever"],
          ["Structured output","<code>--output-format</code> text | json | stream-json","Scraping prose, or no progress events"],
          ["Pre-authorized permissions","Allow/deny rules or <code>--allowedTools</code> resolved before the run","Calls that need approval are denied mid-run, so the job stops short of its task (or waits, if a permission host is configured)"]
        ]},
        { key:"CI needs <strong>all three</strong>: non-interactive (<code>-p</code>), an output format, and pre-authorized tools." },
        { key:"<code>--output-format</code> accepts <strong>text</strong> (plain), <strong>json</strong> (one final object), and <strong>stream-json</strong> (streamed JSON events for progress while the run is live)." },
        { warn:"The classic trap is a job that <em>already has</em> <code>-p</code> and still fails to finish its work. Cause: tool calls that need approval, with no human to give it. A <code>-p</code> run in Manual mode denies them; it waits instead only when a permission host, such as <code>--permission-prompt-tool</code> or an SDK <code>canUseTool</code> callback, is configured to answer. Pre-authorize — do not assume <code>-p</code> alone is enough." },
        { key:"Before answering 'why does X fail' with the most memorable fact, <strong>check whether the scenario already satisfies that fact's precondition</strong>. If <code>-p</code> is in the command, the missing flag is not the answer." },
        { why:{ q:"Why are unapproved calls denied in a headless run rather than allowed?",
          a:"Interactively, a prompt asks you to decide. In a <code>-p</code> run nobody is there to answer, and allowing by default would defeat permissions, so Manual mode denies any call that needs approval unless an allow rule, hook or permission host approves it. The run carries on without the tool it needed and ends incomplete. Pre-authorization makes the decision in advance." } },
        "A pipeline also needs to know whether the run worked. Claude Code exits with code 0 on success and non-zero on failure, so a script can branch on the exit status rather than parse prose to decide.",
        "Multi-step scripted runs depend on the json output. Its result object carries the <code>session_id</code> and a <code>total_cost_usd</code> figure, a client-side cost estimate a dashboard can record. To continue one specific job's conversation, pass that ID back with <code>--resume</code>. <code>--continue</code> picks the most recent conversation, which is ambiguous when several jobs run on the same machine at once.",
        { key:"Capture session_id from --output-format json, then --resume it. --continue is for the single, obvious last session." },
        "For token-by-token progress, stream-json alone gives events; adding <code>--verbose</code> and <code>--include-partial-messages</code> emits partial message deltas as they are generated.",
        "With <code>--output-format json</code>, the result lists the calls the run refused in <code>permission_denials</code>. When a headless job finishes with steps missing, read that list before changing the job: it names exactly what needed approval."
      ]},
    { h:"Plan mode versus direct execution",
      body:[
        { table:[
          ["Plan mode first","Direct execution"],
          ["Large multi-file changes","Simple, well-scoped single-file change"],
          ["Multiple valid approaches","The approach is obvious"],
          ["Architectural decisions / dependency mapping","A bug fix with a clear stack trace"]
        ]},
        { key:"Plan mode is for <strong>complexity that is already stated</strong>: multi-file scope, architectural choices, several defensible approaches." },
        { exam:"'Start direct and switch to plan if it gets complicated' is wrong when the scenario already describes that complexity — it is a known property of the task, not something that might emerge later." },
        { key:"Often combine: <strong>plan the investigation, then execute directly</strong> once the approach is settled — and use a subagent for the noisy discovery phase." }
      ]},
    { h:"Choosing an extension mechanism",
      body:[
        "Customization questions describe a repeatable team workflow and ask which mechanism fits. Six candidates recur, and the deciding questions are who triggers it, whether it must be guaranteed, and whether it needs its own context.",
        { table:[
          ["Mechanism","Triggered by","Choose it when"],
          ["Rules file (<code>.claude/rules/</code>)","Loaded with the session, or when matching paths are touched","Standing conventions, especially for one part of the codebase"],
          ["Skill","Claude, when the task matches its description — or you, by name","A reusable procedure with instructions, scripts or templates"],
          ["Slash command","You, explicitly","A workflow that should run only on request"],
          ["Hook","A lifecycle event, deterministically","Something that must happen every time, or must be blocked"],
          ["Subagent","Delegation from the main session","Noisy or specialized work that needs its own context and tool set"],
          ["Plugin","Installation","Packaging several of the above to share across repos and teams"]
        ]},
        { key:"Guaranteed → <strong>hook</strong>. On request only → <strong>slash command</strong>. Procedural know-how Claude applies when relevant → <strong>Skill</strong>. Path-specific conventions → <strong>rules file</strong>. Isolated context → <strong>subagent</strong>. Distribution → <strong>plugin</strong>." },
        "The plugin is the odd one out: it is not a behavior but a container. Teams usually build and prove a skill, hook or subagent inside one repository first, then package it once other teams want it."
      ]},
    { h:"Packaging for distribution",
      body:[
        "A plugin is a directory of components — skills, subagent definitions, hooks, slash commands, MCP server configuration — with a manifest at <code>.claude-plugin/plugin.json</code> giving its name, version and description. Installing it loads all of those components as one unit, and updating it updates them together.",
        "Plugins reach people through a <strong>marketplace</strong>: a repository or directory with a <code>.claude-plugin/marketplace.json</code> catalog listing plugins and where to fetch each. Users add the marketplace once, then install plugins from it by name, choosing a scope — user (every project on that machine), project (enabled for the repository through committed settings), or local (this repository, just for them).",
        { key:"Ship a proven workflow as a <strong>versioned plugin in a team marketplace</strong>, enabled at project scope where everyone in the repo should have it. Copying files between repositories is how versions drift apart." },
        "Organizations govern this through managed settings: allowlisting which marketplaces may be added, force-enabling required plugins, and blocking ad-hoc loading. That matters because a plugin runs with the installing user's privileges — its hooks execute commands and its MCP servers start processes — so its source deserves the same review as any other dependency.",
        { warn:"Every enabled plugin adds its skill and agent descriptions to each session's context, even when nothing from it runs. Install what the team uses; disable the rest." },
        "Layout is part of the plugin's contract. Only the manifest, <code>plugin.json</code>, goes inside <code>.claude-plugin/</code>; the components (<code>skills/</code>, <code>agents/</code>, <code>hooks/hooks.json</code>, <code>.mcp.json</code>) sit at the plugin root. Claude Code does not look for components inside <code>.claude-plugin/</code>, so components saved there do not load, even though the plugin itself appears installed. Plugin skills are invoked with the plugin's name as a prefix, as in <code>/plugin-name:skill</code>. While developing, <code>--plugin-dir</code> loads a plugin from a folder for one session, with no marketplace involved.",
        "To roll a plugin out to a repository's team, commit <code>extraKnownMarketplaces</code> and <code>enabledPlugins</code> entries in the project's <code>.claude/settings.json</code>. Once a teammate accepts the workspace trust dialog for that folder, Claude Code registers the marketplace for them; enabling the plugin in project settings does not install it, so each person still runs one install from that marketplace. Updates then keep flowing from the marketplace; copying the plugin's files into the repository cuts that link."
      ]},
    { h:"Worked example: which setting wins",
      body:[
        "Precedence questions read faster with one concrete repository in mind. Suppose these files all exist on one engineer's machine.",
        { table:[["Where","What it sets","Result"],["Managed settings (from IT)","deny <code>Bash(curl *)</code>","curl is refused everywhere, whatever any other file allows"],["<code>.claude/settings.local.json</code>","<code>\"model\": \"claude-haiku-5-5\"</code>","This engineer runs Haiku in this repository"],["<code>.claude/settings.json</code> (committed)","<code>\"model\": \"claude-sonnet-5-5\"</code>, allow <code>Bash(npm test *)</code>","The team default model; npm test runs without asking"],["<code>~/.claude/settings.json</code>","<code>\"model\": \"claude-opus-5-5\"</code>","Opus only in repositories that set no model"]] },
        "Scalar settings such as <code>model</code> take the highest scope that sets them: managed, then command-line arguments, then local, then project, then user. Permission rules don't replace one another; they merge across every scope, and a deny anywhere beats an allow anywhere. So the project's allow for <code>npm test</code> survives, and nothing below managed can reopen curl.",
        { key:"Values: the highest scope wins. Permission rules: all scopes merge, and deny beats allow. A rule developers must not undo belongs in managed settings." },
        { warn:"A deny rule only blocks the spellings its pattern matches. <code>Bash(git push --force *)</code> does not match <code>git push -f</code>. Where every form must be stopped, check the parsed command in a PreToolUse hook, or enforce it where the action lands, such as branch protection on the Git host." }
      ]},
    { h:"Worked example: a hook that blocks a call",
      body:[
        "A PreToolUse hook runs before the tool, receives the call as JSON on standard input, and decides. Registered in settings:",
        { code:{"lang":"json","title":".claude/settings.json","body":"{\n  \"hooks\": {\n    \"PreToolUse\": [\n      { \"matcher\": \"Bash\",\n        \"hooks\": [ { \"type\": \"command\",\n                     \"command\": \".claude/hooks/no-prod-db.py\" } ] }\n    ]\n  }\n}"} },
        { code:{"lang":"python","title":".claude/hooks/no-prod-db.py","body":"import json, sys\n\ncall = json.load(sys.stdin)                   # the pending tool call\ncommand = call.get(\"tool_input\", {}).get(\"command\", \"\")\n\nif \"prod-db\" in command:\n    # stderr is handed back to Claude as the reason it was stopped.\n    print(\"Blocked: commands may not touch the production database.\",\n          file=sys.stderr)\n    sys.exit(2)                               # 2, and only 2, blocks the call\n\nsys.exit(0)                                   # allow"} },
        "Exit 2 blocks the call and returns the message to Claude, which can choose another route. Exit 0 allows it. Any other code, exit 1 included, is a non-blocking error: the hook \"detects\" the problem and the command runs anyway. A hook can also print a JSON decision instead of using exit codes, but the rule to remember is the same: only an explicit block stops the call.",
        { key:"To stop an action, block it in PreToolUse with exit 2 (or a deny decision). PostToolUse runs after the tool and can only react." }
      ]}
  ],
  confusions:[
    { a:"PreToolUse", b:"PostToolUse", split:"Before (can block) versus after (cannot — it already ran)." },
    { a:"Exit 1", b:"Exit 2", split:"Only 2 blocks. Every other non-zero code is a non-blocking error." },
    { a:"CLAUDE.md", b:"Hook / permission rule", split:"Guidance versus guarantee." },
    { a:"CLAUDE.md", b:"CLAUDE.local.md", split:"Shared project memory versus personal, unshared per-repo instructions." },
    { a:"Slash command", b:"Skill", split:"User-invoked only versus model may load when it judges relevance." },
    { a:"Subagent", b:"Larger context window", split:"Isolates verbose work out of the parent versus still accumulating everything in one session." },
    { a:"dontAsk", b:"bypassPermissions", split:"Refuses anything not pre-approved versus skips every check — CI wants the first." },
    { a:"Rules file", b:"Skill", split:"Standing conventions loaded with the session or by path versus a procedure loaded when the task calls for it." },
    { a:"Plugin", b:"Skill or hook", split:"A distribution container versus a behavior it can carry." }
  ],
  checks:[
    { q:"Which permission mode suits an unattended CI run, and why not bypassPermissions?",
      a:"dontAsk with explicit allow rules: anything not pre-approved is refused outright. bypassPermissions skips almost every prompt and safety check, so it belongs only in disposable, isolated containers or VMs." },
    { q:"A team workflow must reach twenty repositories with versioned updates. How do you package it?",
      a:"As a versioned plugin — skills, hooks, subagents, commands and MCP config with a .claude-plugin/plugin.json manifest — published in a team marketplace and enabled at project scope through committed settings. Updating the plugin updates every repo together; copying files is how versions drift." },
    { q:"Order settings scopes from highest to lowest precedence.",
      a:"Managed, then CLI arguments, then Local, then Project, then User." },
    { q:"You must block .env edits even when permission prompts are skipped. Which mechanisms work?",
      a:"A PreToolUse hook that exits 2 (or returns a deny decision), and/or a deny permission rule — both still hold when prompts are skipped, and deny beats allow. CLAUDE.md cannot guarantee it, and PostToolUse is too late because the edit already happened." },
    { q:"When should you route exploration to a subagent instead of the main session?",
      a:"When the job is verbose discovery — codebase search, log diving, multi-file exploration — that would saturate the main window. The subagent keeps the raw trail in its own context and returns only the conclusion; a larger window would still accumulate everything." },
    { q:"A CI job already passes -p and still fails to finish its work. What is wrong, and which three things does headless CI need?",
      a:"Tool calls that need approval, with no human to give it: a Manual-mode -p run denies them (or waits, if a permission host is configured) — -p alone is not enough. Headless CI needs all three: non-interactive mode (-p), an output format (--output-format text, json or stream-json), and permissions pre-authorized through allow/deny rules or --allowedTools." }
  ]
},

/* ===================== CCDV-F v8 — Eval, Testing, Debugging (10%) ======= */
{ exam:"CCDV-F", d:"v8", mins:24,
  big:"You cannot improve what you do not measure, and spot-checks measure nothing — they confirm what you already believe. Diagnose by layer and by stop_reason before you touch temperature.",
  sections:[
    { h:"What an eval set needs",
      body:[
        "An eval set is not there to prove the system works — it is there to tell you whether a change made things better or worse. That purpose shapes how it should be built, and it is why a set of cases the system already handles is close to useless no matter how many of them there are.",
        "A fixed set of cases with grading criteria explicit enough that two people would score a result the same way.",
        "The two-people test is worth taking literally. If your criterion is 'the summary should be good', two reviewers will score the same output differently and you will not be able to tell a real improvement from a difference in mood. 'Mentions all four risks named in the source' is checkable, and so it can detect a regression.",
        { key:"Criteria must be <strong>explicit enough for two people to score identically</strong>. If they can't, the metric is measuring the grader." },
        { key:"Run it <strong>before and after any change</strong> — prompt edit, model swap, schema change, enabling caching. Each can shift behavior while looking locally safe." },
        "What goes in the set matters more than how large it is. These four categories are where regressions actually hide:",
        { list:[
          "Edge cases and boundary conditions.",
          "Previously-observed failures, so regressions get caught.",
          "Adversarial or malformed input.",
          "Cases sampled from real traffic, not only ones you imagined."
        ]},
        { key:"A set containing <strong>only cases you already pass</strong> measures nothing and gives false confidence." },
        { warn:"A suite that passes while users complain is measuring the wrong thing — usually because it was built from imagined cases rather than observed ones. Sample production traffic and fold the divergences in." },
        { why:{ q:"Why are hand-written eval sets systematically narrow?",
          a:"They encode what the team imagined users would do, which is tidier than reality. Real input brings typos, truncation, ambiguous phrasing, mixed languages, and use cases nobody considered. The remedy is seeding from production and treating every new production failure as a permanent addition. Representativeness matters more than size." } }
      ]},
    { h:"Model-as-judge",
      body:[
        "Automated grading of open-ended output scales where human review can't, with two caveats worth knowing.",
        { key:"It needs an <strong>explicit rubric</strong> or it drifts, and the <strong>same model family can share blind spots</strong> with the generator." },
        { key:"Calibrate the judge against <strong>human-labeled examples</strong>, and prefer a different model or a fresh instance." },
        "The fresh-instance point generalizes beyond automated grading. A session that just produced an answer is anchored on the reasoning that produced it, so asking it to review its own work tends to confirm rather than challenge.",
        { key:"Separate the <strong>generate</strong> step from the <strong>judge</strong> step whenever the judgment matters." },
        { exam:"'Ask a more capable model whether quality improved' without a fixed set and rubric is still a spot-check — just a louder one." }
      ]},
    { h:"Calibrating an LLM judge against human labels",
      body:[
        "An LLM-as-judge harness is only as trustworthy as its measured agreement with people. Calibration is the step that measures it, and it follows a simple loop.",
        { list:[
          "Have people label a sample of outputs against the same rubric the judge uses.",
          "Run the judge on that sample and compare, case by case.",
          "Read the disagreements: an unclear rubric item, a bias in the judge, or a human labeling error.",
          "Fix the rubric or judge prompt, and repeat until agreement is acceptable for the decision it supports.",
          "Re-check whenever the judge model, the generator, or the rubric changes."
        ]},
        { key:"A judge's score means something only once you know its <strong>agreement rate with human labels</strong> on cases like the ones it will grade — including the failures, not just easy passes." },
        "Judges have characteristic biases. They tend to prefer the first of two options shown (position), the longer answer (verbosity), and output resembling their own (self-preference). The countermeasures are mechanical: swap the order in pairwise comparisons and keep only consistent verdicts, score against specific criteria rather than overall quality, and use a different model or a fresh instance from the generator.",
        { warn:"A rubric that asks for an overall 1–10 quality score invites exactly these biases. Binary, specific criteria — 'cites the policy section', 'states the refund amount' — are easier to calibrate and harder to game." },
        "Sometimes the evaluator, not the generator, is the first thing to fix. If a judge passes an answer that contains a claim the source material does not support, every metric built on that judge is suspect, including the one you would use to confirm a generator fix. Repair the rubric first, for example with an explicit criterion that fails claims the sources do not support, then recalibrate against human labels. Fixing only the generator leaves a judge that will pass the next unsupported claim, and swapping in a larger judge or moving its threshold leaves the rubric blind in the same place."
      ]},
    { h:"Choosing what to measure",
      body:[
        "An evaluation is built to answer a stated quality goal, so the metric should follow from the goal rather than from whatever is easiest to compute. Four kinds of check cover most needs, and a mature suite uses several.",
        { table:[
          ["Check","What it catches","Example"],
          ["Golden set","Regression on known-important cases","Fifty real tickets with agreed correct answers"],
          ["Regression tests","A specific past failure recurring","The prompt that once leaked a system instruction"],
          ["Behavioral checks","Properties that must hold for any input","Always refuses out-of-scope requests; never omits a required field"],
          ["LLM-as-judge","Quality on open-ended output, at scale","Rubric-scored summaries, calibrated against human labels"]
        ]},
        { key:"Pick metrics you could <strong>defend to someone who disagrees</strong>: explicit criteria, per-segment results rather than one average, and a pass threshold chosen before the run." },
        "Code-based checks — exact match, schema validation, a regular expression, a unit test on generated code — are cheapest and most reliable where they apply. Reserve judges for what code cannot check, and human review for calibrating the judge and for the highest-stakes decisions.",
        "The grader should be the simplest one that can tell a right answer from a wrong one for this output shape. When the output is one label from a fixed set, a string comparison is exact, cheap and has nothing to calibrate. When correct answers are free text whose wording varies from run to run, exact-string and keyword graders fail in both directions: they reject valid paraphrases and can pass an answer that adds invented content around the required terms. That is the territory where a rubric-driven judge earns its cost, provided it is calibrated. Structured extraction sits in between: compare field by field, normalize formats that downstream code treats as equivalent (dates, whitespace), and report accuracy per field so the weak fields are visible instead of buried in a whole-document pass or fail.",
        { table:[["Output shape", "Grade with", "Not with"], ["One label from a fixed set", "Exact match in code", "A judge or similarity cutoff that accepts near-miss labels"], ["Structured fields", "Per-field comparison after normalizing harmless format differences", "Whole-string match, which fails correct outputs on formatting"], ["Free text with varied wording", "A calibrated judge with an explicit rubric", "Exact or keyword match against one reference"], ["Retrieval-backed answers", "Retrieval and generation scored separately", "One end-to-end accuracy number"]] },
        "The arithmetic of the metric matters as much as the grader. When one class is rare and costly to miss, overall accuracy is close to useless: a classifier that never predicts the rare class still scores near the base rate. Gate on recall for that class, so you know how many of the costly cases are caught, and track its precision alongside so false alarms stay visible. Check the denominator too. A pass rate that silently drops errored or refused items from the count reports a perfect score for a system that answered almost nothing; every item without a usable answer is a failure from the user's point of view and must stay in the denominator.",
        "For a retrieval-backed system, split the score by stage: did the passage that holds the answer come back, and does the answer rest on what came back? An end-to-end number mixes the two, so a team cannot tell whether to fix retrieval or prompting, and a larger end-to-end set only makes the mixed number tighter.",
        "Compare versions item by item, not only by totals. A new version that passes more cases overall can still break one that passed before, and a rising total does not outweigh a concrete regression on a case users rely on. Understand that regression before releasing, and keep the case in the set rather than deleting it to make the comparison look better.",
        { key:"Grade with the cheapest check that fits the output shape, keep every unusable answer in the denominator, report the rare class and each slice separately, and compare versions per item." },
        { warn:"Exact-string comparison of free-text replies against a previous release fails on harmless rewording, and a suite that fails on harmless changes teaches the team to ignore its failures." }
      ]},
    { h:"Noise, repeated runs and held-out data",
      body:[
        "Output is sampled, so a single run of a case is one draw from a distribution. One trial cannot tell a case that succeeds nineteen times in twenty from one that succeeds half the time. Run variable cases several times and report the success rate, because that rate is what users will actually experience. Deleting a case because its result varies removes exactly the least reliable behavior from view.",
        "The same reasoning applies when comparing two versions. If each version moves by a couple of items between runs and the gap between them is one item, the comparison is inconclusive, whatever the first run said. Enlarge the set and rerun both versions before deciding. Rerunning only the new version, or choosing a pass bar after seeing the data, cannot show that it beats the other.",
        { key:"A difference smaller than run-to-run variation is not evidence of improvement. Measure both arms repeatedly on a set large enough for real gaps to exceed the noise." },
        "An eval stays a fair test only while the system has not seen its items. Copying cases from the eval set into the prompt as few-shot examples inflates the score on those cases without telling you anything about new inputs, which is why a score can jump while production behavior stays flat. Keep a held-out test split that is never used for examples or prompt tuning, and make release decisions on that split.",
        { warn:"A stricter threshold or more averaging does not repair a contaminated set; it still rewards the copied items." },
        "The held-out rule applies to tuning a judge as much as to the system it grades. A judge prompt revised again and again against the same labeled items comes to fit those items; measure it on labeled items it was never tuned on before trusting its scores."
      ]},
    { h:"Naming the failure mode",
      body:[
        "Failure-mode questions present a trace excerpt or a reproduction and ask what kind of failure it is, which layer it came from, and what recovery addresses the cause.",
        { table:[
          ["Failure mode","Looks like","Usually addressed by"],
          ["Hallucination","Confident detail absent from the sources or tool results","Grounding, a not-found path, citations, validation"],
          ["Refusal","Declines a legitimate request; <code>stop_reason</code> may say so","Clarify legitimate context; check for over-broad instructions"],
          ["Under-acting","Answers from memory instead of calling the tool it should","Sharper tool descriptions; instructions on when the tool is required"],
          ["Context loss","Ignores constraints or facts given earlier","Context management: compaction, pruning, restating, fresh session"],
          ["Format drift","Output shape degrades over runs or long sessions","Structured outputs; examples; validation"],
          ["Inconsistent output","Same input, materially different answers","Explicit criteria; examples; eval over several runs"]
        ]},
        { key:"Name the mode, then <strong>locate the layer</strong>: did the model produce it, or did the integration — a handler, a truncated stream, a missing tool result — hand the model something wrong? The recovery differs completely." },
        { warn:"Retrying, lowering temperature, or switching to a larger model treats the symptom. If the cause is a missing instruction or a dishonest tool result, it returns on the next run." }
      ]},
    { h:"Debugging what you can't reproduce",
      body:[
        { key:"Intermittent failures need traces <strong>from the failing runs</strong>, not from the ones that worked." },
        "Capture at least these fields on every call — and make sure the failing path actually writes them:",
        { table:[
          ["Field","Why it matters"],
          ["Messages sent (full turn transcript)","What the model actually saw"],
          ["Tools called + arguments","Whether the wrong tool or bad args caused it"],
          ["Tool results (including is_error)","What the model was told happened"],
          ["stop_reason","Completed, truncated, or still tool-looping"],
          ["Request ID","What support and your logs can join on"]
        ]},
        "Without that you are guessing, and the guesses are expensive — each one is a deploy and a wait to see whether the failure recurs.",
        { warn:"Lowering temperature may mask a symptom while leaving the cause in place, and changing models discards the evidence you would have learned from. Both feel like progress and neither is a diagnosis." },
        { key:"A bug that appears in production but never locally is still a <strong>trace problem</strong> first: reproduce from the failing request ID and payload, not by hoping local traffic matches." }
      ]},
    { h:"Testing the integration without the live API",
      body:[
        "Most of an integration's logic, such as building requests, running the tool loop, and handling errors and stop reasons, can be tested deterministically without a network. That needs a seam: make the transport or client replaceable so tests can inject recorded responses. Then build fixtures that cover more than the happy path, including tool_use rounds and error responses, since those are where loop and handler bugs live. Assert on the request your code builds as well as on how it handles the response; a wrong parameter or missing tool definition is visible in the request alone.",
        { warn:"A live API call is not a unit test, whatever its settings. It is billable, depends on the network, and its output is not guaranteed to be identical between runs. Temperature zero never guaranteed that, and the latest models reject sampling parameters altogether." }
      ]},
    { h:"Layer isolation: who actually failed?",
      body:[
        "When an agent 'reports success' and the world did not change, resist the urge to rewrite the prompt. Isolate which layer lied:",
        { table:[
          ["Layer","Failure looks like","First check"],
          ["Model","Wrong tool, bad args, ignored instructions","Transcript + tool_use blocks"],
          ["Tool handler","Downstream failed but result said ok","Handler return vs HTTP/status"],
          ["Downstream API","Auth, quota, validation, outage","Status code and body"]
        ]},
        { key:"If the trace shows HTTP 403 from the API and the handler returned <code>{\"status\":\"ok\"}</code>, the fault is in the <strong>integration layer</strong> — the model reported what the tool told it." },
        { key:"Handlers must be <strong>honest</strong>: on failure, return <code>is_error: true</code> with a structured, actionable body. Swallowing errors trains the model to claim success." },
        { exam:"'The agent said it worked; the database is unchanged' → check the handler before the prompt. A success-shaped tool_result with a failed side effect is a lie the model cannot see through." },
        { why:{ q:"Why can't the model infer the API failed from context?",
          a:"It only sees what you put in the tool_result. If the handler maps every outcome to a cheerful ok payload, there is nothing to infer. Fix the contract at the boundary; do not ask the model to second-guess a lying tool." } },
        "The same isolation works for any wrong answer, not only false success reports. Compare three things in the trace: what the model was sent, what it returned, and what your code did with the result. Each comparison points at a different layer.",
        { list:["<strong>The request was wrong.</strong> The model answered faithfully from context it should never have received, or lacked context it needed: a retrieval cache keyed without the customer, a client that trims early turns so a stated fact is no longer sent, a template variable that rendered empty, a fallback path using an older template, a pod still running a previous prompt version. These are integration faults, and no instruction to the model can repair data it was handed.", "<strong>The request was right and the output was wrong.</strong> The instruction was present and the model did not follow it. That is model output, addressed with clearer instructions, examples, structured outputs or context management.", "<strong>The output was right and the result was wrong.</strong> A response with stop_reason end_turn and complete, valid output that still produces bad stored records points at the code that parses, maps or writes it."] },
        "Two habits make this quick. Log the prompt or template version with every request, so output that varies with a deployment attribute shows up as a split by version rather than as apparent model randomness. And handle missing grounding in code: when retrieval returns nothing, detect it before building the prompt and allow a not-found reply, rather than sending an empty context under an instruction to answer from it. Facts that must survive a long conversation belong in the system prompt or a maintained summary, not in history the client may trim.",
        { key:"Before blaming the model, check what it was actually sent. A faithful answer to the wrong context is an integration defect." }
      ]},
    { h:"stop_reason as diagnosis",
      body:[
        "<code>stop_reason</code> is often the fastest way to tell incomplete output from bad prompting:",
        { table:[
          ["stop_reason","Means","Typical fix"],
          ["max_tokens","Hit the output ceiling; generation cut off","Raise the limit or split the work"],
          ["tool_use","Model wants a tool round","Run the tool; continue the loop"],
          ["end_turn","Model finished its turn","Treat as complete (then validate)"]
        ]},
        { key:"A parse failure where every bad case has <code>stop_reason: \"max_tokens\"</code> means the JSON was <strong>truncated</strong>, not malformed. Raising the limit or chunking the task is the fix — not a stricter 'reply only in JSON' prompt." },
        { warn:"Treating truncated output as a syntax problem burns time on prompt rewrites that cannot heal a cut-off string." },
        { key:"Log <code>stop_reason</code> on every response. It separates 'model chose badly' from 'you cut it off' from 'still in the tool loop'." },
        "The table above is not the full list. A response can also end with stop_reason <code>refusal</code>, produced by safety classifiers. It arrives as a normal HTTP 200, not an error, so error handlers never see it, and the content may hold no usable answer. Code that reads <code>content[0].text</code> without checking stop_reason first will throw or show an empty reply. Branch on stop_reason before using content, and give refusal its own path. The documented route is usually to retry on a fallback model, reading <code>stop_details</code> for the policy category; some categories call for changing the prompt instead, and the user may need a message either way. Resending the identical request with backoff treats a deliberate decline as a transient failure, and raising max_tokens addresses a different stop reason entirely.",
        { key:"Check stop_reason before reading content, on every successful response. A refusal is a 200 with its own branch." }
      ]},
    { h:"Saturation versus model regression",
      body:[
        "Long agent runs degrade in a characteristic way: the model starts hedging ('typical patterns', 'something like…') instead of citing the specific classes or facts it examined earlier. That is usually <strong>context saturation</strong>, not a sudden model regression.",
        { key:"Hedging and generic language after a verbose exploration is a symptom of <strong>input pressure</strong> — specifics have been pushed out of the window." },
        "Fix the pressure, not the sampling knobs first:",
        { list:[
          "Compaction — summarize older material so substance survives in less space.",
          "Scratchpad — write key findings to a file the agent re-reads.",
          "Subagent — keep exploration in an isolated child context; return only the conclusion."
        ]},
        { key:"Do <strong>not</strong> reach for temperature first. Lowering it may make hedging sound more confident without restoring the missing facts." },
        { exam:"'Started saying typical patterns instead of the classes it found' → compaction, scratchpad, or subagent — not max_tokens (that's output length) and not 'be more specific' in the system prompt." }
      ]},
    { h:"Golden set and canary before promote",
      body:[
        "Treat prompt and agent changes like code: pin a version, measure, then promote. The eval set that watches for regressions on known-hard cases is the <strong>golden set</strong>; the live slice that proves the change under real traffic is the <strong>canary</strong>.",
        { key:"Keep a <strong>golden set</strong> (stable, high-signal cases you must not regress) and run it on every candidate change before anything reaches production traffic." },
        "A canary promotes a new prompt or model to a small slice of live traffic first. Watch the same graded metrics plus production error rates; roll back on regression. Version the prompt string (or template id) the same way you version application code so rollback is a known good, not a scramble.",
        { key:"Spot-checks after a change are not a release gate. A golden set before promote, and a canary after, are." },
        { warn:"Promoting because 'it looked better on three examples' is how silent regressions ship. The golden set exists to make that uncomfortable." },
        "When the canary looks clean, widen gradually. When it does not, roll back to the pinned prior version and fold the failing live cases into the golden set so the same miss cannot recur silently.",
        { exam:"Cross-link with Applications (v1): pin model versions and prompt versions together so 'nothing in our system changed' is never true when behavior shifts." },
        "A golden set is a yardstick only if its expected outputs were established independently of the system under test. Saving today's production outputs as the expected answers locks in today's errors, so a future fix scores as a regression. Using the model under test to generate both inputs and labels grades it against itself, with its blind spots built into the answer key. Choosing only cases the system already gets right hides every known failure, so the set can never show that a change fixed something.",
        "What makes one defensible: real inputs drawn from production across common and rare categories, deliberate hard and ambiguous cases (including those where the right output is to ask for missing information), and expected outputs checked by qualified people, ideally more than one. Synthetic cases can supplement real ones but cannot replace the messiness of real input. Keep the set stable so that versions remain comparable: add new production failures to it, rather than replacing the whole set with fresh samples each week.",
        { key:"Real, representative inputs plus deliberate hard cases, independently verified expected outputs, and enough stability that scores from different versions can be compared." }
      ]},
    { h:"Worked example: comparing before and after a change",
      body:[
        "A model, prompt or tool definition changed, and you need to know whether anything got worse. The comparison that answers it runs the same items through both versions, more than once, and looks at items, not only averages.",
        { table:[["","Current","Candidate"],["Overall pass rate, 3 runs each","86%, 87%, 85%","85%, 86%, 84%"],["Multi-currency invoices (40 items)","90%","71%"],["Everything else (360 items)","86%","87%"]] },
        "The overall drop is about one point, inside the run-to-run spread, and would pass a glance. The slice shows a real regression. Pairing items makes it concrete:",
        { code:{"lang":"python","title":"compare.py","body":"# base[i], cand[i]: did item i pass, majority over repeated runs\nbroke = [i for i in ids if base[i] and not cand[i]]\nfixed = [i for i in ids if cand[i] and not base[i]]\nprint(len(broke), \"broke;\", len(fixed), \"fixed\")\nfor i in broke:\n    print(i, slice_of[i])                     # where the losses cluster"} },
        { list:["Rerun the same fixed set on both versions; a new set measures something else.","Repeat runs, because outputs vary. A difference smaller than the spread between runs of one version is not evidence.","Break results down by slice and read the items that flipped. An average can hide a slice that fell apart.","Hold the grader fixed. If the judge model or its prompt changed too, you are measuring two changes at once."] },
        { key:"Same items, both versions, repeated runs, then the flips and the slices. A regression hides in a slice before it shows in the average." }
      ]},
    { h:"Worked example: checking a judge against human labels",
      body:[
        "Your nightly LLM judge passes 95% of support conversations. Before trusting that number, compare it with people on the same items.",
        { code:{"lang":"python","title":"judge_check.py","body":"# human[i], judge[i]: \"pass\" or \"fail\" for the same 200 held-out items\npairs = list(zip(human, judge))\nagree = sum(h == j for h, j in pairs) / len(pairs)\n\nfailed_by_people = [j for h, j in pairs if h == \"fail\"]\ncaught = failed_by_people.count(\"fail\") / len(failed_by_people)\n\nprint(f\"agreement {agree:.0%}, caught {caught:.0%} of real failures\")\n# agreement 93%, caught 40% of real failures"} },
        "Ninety-three percent agreement sounds fine, but failures are rare here, so a judge that passes nearly everything agrees most of the time by default. The number that matters is how many of the conversations people failed the judge also failed: four in ten. The judge is lenient exactly where it is needed.",
        { list:["Measure on held-out, human-labeled items that include real failures, not only easy passes.","Report agreement on the class you care about (here, failures), not just overall agreement.","Read the disagreements. They point to an unclear criterion, a judge bias, or a labeling error.","Where the check is exact (a required field present, a total that must match), use code, not a judge.","Re-check whenever the judge model, its prompt, or the system being judged changes."] },
        { key:"A judge earns trust by agreeing with people on the cases that matter, measured per class on held-out labels, and re-measured after any change." }
      ]}
  ],
  confusions:[
    { a:"Spot-checking", b:"A fixed eval set", split:"Confirming your belief versus measuring a change." },
    { a:"Same-session self-review", b:"A fresh instance", split:"Anchored on prior reasoning versus evaluating the artifact." },
    { a:"Handler returned success", b:"Downstream API succeeded", split:"What the model was told versus what the world did." },
    { a:"Temperature tweak", b:"Diagnosis from traces / stop_reason", split:"Masking a symptom versus locating the failing layer." },
    { a:"Malformed JSON", b:"Truncated at max_tokens", split:"Bad syntax versus incomplete generation." },
    { a:"Judge score", b:"Calibrated judge score", split:"A number versus a number with a known agreement rate against human labels." },
    { a:"Under-acting", b:"Hallucination", split:"Skipped the tool it needed versus invented what no source said — often both, in that order." }
  ],
  checks:[
    { q:"How do you calibrate an LLM judge, and which biases do you design against?",
      a:"Have people label a sample against the judge's rubric, run the judge on it, compare case by case, fix the rubric or prompt from the disagreements, and repeat until agreement is acceptable — rechecking when anything changes. Design against position, verbosity and self-preference bias: swap order, use specific binary criteria, and use a different model or fresh instance." },
    { q:"The model answers an order question from memory instead of calling the lookup tool. Which failure mode, and what fixes it?",
      a:"Under-acting: answering from memory instead of calling the tool it should. Fix it with a sharper tool description and instructions stating when the tool is required. It often leads to hallucination next." },
    { q:"You changed a prompt. How do you know whether it improved anything?",
      a:"Run a fixed eval set before and after the change, with criteria explicit enough for two people to score identically, covering edge cases, past failures, adversarial input and real traffic. Spot-checks only confirm what you believe; use a golden set before promoting and a canary after." },
    { q:"An agent reports success; the trace shows HTTP 403 and a handler body of {\"status\":\"ok\"}. Where is the fault?",
      a:"In the integration layer — the tool handler. The downstream API returned 403 and the handler reported success, so the model reported what it was told. Make the handler return is_error: true with a structured, actionable body." },
    { q:"Parse fails intermittently; every failure has stop_reason max_tokens. What does that mean?",
      a:"The JSON was truncated, not malformed: generation hit the output ceiling and stopped mid-structure. Raise max_tokens or split the work; a stricter 'reply only in JSON' prompt cannot fix a cut-off string." },
    { q:"After a long exploration the model hedges with 'typical patterns'. Saturation or model regression — and what do you try first?",
      a:"Usually context saturation, not regression — specifics have been pushed out of the window by verbose exploration. Try compaction, a scratchpad file the agent rereads, or a subagent for exploration first; not lowering temperature, raising max_tokens or adding 'be more specific'." }
  ]
},

{ exam: "CCAO-F", d: "a1", mins: 28,
  big: "Fluency and accuracy are independent. The heaviest Associate domain, at 20% of the exam, is about what you check before you trust output — and a confident tone is not evidence.",
  sections:[
    { h: "What goes wrong, and how it looks",
      body:[
        "Wrong output does not announce itself. It reads exactly as smoothly as correct output, which is precisely why verification has to be a habit rather than a reaction to suspicion. Fluent wrongness is the domain's central trap: polish invites trust, and trust without a check is how invented details leave the building.",
        { table:[
          ["Failure", "What it looks like", "Where it bites"],
          ["Hallucination", "A specific, plausible detail that is invented", "Citations, figures, subsection numbers"],
          ["Inconsistency", "Two parts of one answer disagree", "Long outputs, multi-section documents"],
          ["Bias", "One framing presented as the only one", "Summaries, comparisons, recommendations"],
          ["Incompleteness", "Correct as far as it goes, silently partial", "Anything summarizing a long source"]
        ]},
        { key: "The more <strong>specific</strong> a detail looks — a subsection number, a percentage, a named study — the more worth checking it is. Specificity is what makes a fabrication convincing." },
        "Incompleteness is the quiet failure. A summary of a long contract can be accurate on every sentence it includes and still omit the indemnity cap, the termination notice period, or the one clause that changes the deal. Nothing looks wrong; the missing piece simply never appears. Silent omission is why 'reads fine' is not the same as 'covers what mattered' — and why long-source summaries deserve a coverage pass, not only a fact check on what was written.",
        { exam: "A typical scenario: a polished client brief carries exact market-share figures with named analyst citations and a quotation attributed to a competitor's CEO, and the author has not opened the source files. The tested action is to check each figure and quotation against the sources or an authoritative reference and remove or flag what cannot be confirmed. Asking Claude to confirm its own figures is not independent; deleting every number throws away what was supported along with what was not." },
        { key: "<strong>Incompleteness</strong> is correctness without coverage. Ask what a careful reader would expect to see, not only whether the sentences present are true." }
      ]},
    { h: "Verification that actually works",
      body:[
        "Two checks feel like verification and are not. The first is asking the model whether its answer is right, which draws on the same information and reasoning that produced the answer — an error rooted in either survives the review intact. The second is running the prompt again to see whether you get the same thing. Both are popular under deadline pressure because they stay inside the chat; both leave the claim about the world untouched.",
        { key: "Check claims against the <strong>source</strong>, not against the model. Re-running the prompt tests stability, not truth — two consistent answers can be consistently wrong." },
        "A citation can fail two separate ways, and the second is both more common and harder to notice: the source may not exist, or it may exist and not say what was attributed to it. Checking that a reference is real is only half the job — 'source exists' versus 'source says this' are separate checks, and the exam expects both.",
        { key: "Asking the model how confident it is produces <strong>a stated confidence, not a calibrated one</strong>. It is often most confident on exactly the cases it got wrong." },
        { why:{ q: "Why does source-checking beat clever prompting here?", a: "Because the failure is about the world, not about phrasing. A better-worded request can still invent a subsection number. Only the official text settles whether the claim is true." } },
        "Finding one error is less informative than it feels. It does not clear the rest of the document — you have not checked the rest — and it does not prove the rest is wrong either. There is no reliable tendency for mistakes to cluster around the one you spotted, so checking only the neighboring paragraphs is a false economy. What one confirmed error does change is your posture: anything you had been taking on trust is now plainly unverified, and on compliance-bound or client-facing content that means checking it rather than shipping it with a note about the one fix.",
        { key: "One error neither clears nor condemns the remainder. Everything unchecked is still unchecked — fix the error, then verify what the document still asks readers to trust." },
        "Errors also enter through the question. If a prompt asserts something — that a score dropped, that a policy changed, that a figure rose — Claude can go along with the premise and produce a fluent explanation of an event that never happened. The detail of the explanation is not evidence for the premise; a detailed account of a nonexistent drop is a warning sign. When the answer matters, check the premise against the data first and ask the question neutrally (what changed, rather than why did it fall).",
        { warn: "A leading question can be answered persuasively and wrongly. If the data contradicts the premise, the problem is the question, not the arithmetic." }
      ]},
    { h: "Citations and invented specifics",
      body:[
        "Invented specifics travel further than vague errors because they look researched. Subsection numbers, exact percentages, report titles, and quoted statute language are the classic carriers. Before any of them leave your desk, open the named source and find the claim — not the document title alone, but the sentence that supposedly supports the point. Colleagues forward specifics; they rarely forward your private doubt.",
        { key: "Treat every <strong>named citation and hard number</strong> as unverified until you have matched it to the source text." },
        { list:[
          "Subsection or clause numbers — open the official text.",
          "Statistics and dates — trace to the table or announcement.",
          "Named studies or reports — confirm the title exists and says what is claimed.",
          "Quotes — match wording, not paraphrase presented as quotation."
        ]},
        { warn: "A real source that does not say what was attributed to it is more dangerous than a wholly invented one. The first survives a shallow 'does this document exist?' check." },
        { exam: "When the output cites a regulation subsection, the tested action is verify against the official text before sharing — not ask Claude to confirm, and not re-run for consistency." },
        "A half-correct citation deserves particular suspicion. When the section exists and is even the right section, the citation feels validated — and the requirement it attributes to that section can still be wrong. A correct pointer to an incorrect claim is more dangerous than an obvious fabrication, because the part you checked lends trust to the part you did not.",
        "Verification is also a statement about a moment. A source can exist, say what is claimed, and still be the wrong authority because it has moved on: a figure from several years ago presented as current, or a claim that was checked last month and is now being reused after the underlying policy, price or circumstance changed. Citation review therefore has three questions, not two — does the source exist, does it say this, and is it current for the way the claim is being used?",
        { key: "Exists, says this, still current. A real, supporting source that is out of date fails the third check." },
        "When time is short, start with the specifics that do not trace to anything you supplied. A figure drawn straight from the audited statements you provided can be traced in seconds; a statute number, a filing deadline or a named court case that appears in none of your documents came from somewhere you cannot see, and named legal authorities are classic fabrication carriers. Generic statements of good practice and recommendations are not checkable specifics at all."
      ]},
    { h: "Consistency is not truth",
      body:[
        "Two runs that agree can both be wrong. Re-running measures stability of the generator, not correspondence with the world. Teams that treat agreement as verification systematically miss stable hallucinations — the model has a preferred invented detail and repeats it. Consistency feels like evidence because humans use agreement that way with independent witnesses; two samples from one model are not independent witnesses.",
        { key: "Agreement between runs is <strong>stability</strong>. Only the source settles truth." },
        "Internal contradictions are a different signal and a useful one. If section two of a briefing contradicts section five, do not average them or pick the more fluent paragraph. Go to the source and resolve which claim, if either, is grounded. Contradiction is a red flag that review must escalate from skim to check — the draft has already told you it is unreliable somewhere.",
        { key: "When two parts of one answer disagree, <strong>check the source</strong> — do not reconcile by preference or polish." },
        { why:{ q: "Why do fluent contradictions survive casual review?", a: "Because each paragraph locally reads well. The error is relational: only reading across sections, or against the source, exposes it. Skimming for tone misses it every time." } },
        "The flip side also matters: variation between runs is expected, not a fault. These are probabilistic systems, so two colleagues running the same prompt on the same document will get different wording, emphasis or length, and neither has made a mistake. The useful question is whether the difference is material. Answers that differ in phrasing but agree on the facts are normal; answers that differ on a figure or a conclusion tell you the prompt underspecifies the task or the output needs validation against the source.",
        { key: "Variation in wording is noise; variation in a figure or conclusion is a signal. Either way, neither run is authoritative — the source is." }
      ]},
    { h: "Scaling review to the stakes",
      body:[
        "Verifying everything equally is not practical, so match review depth to what a mistake would cost. A slide for an internal stand-up and a figure in a client deliverable deserve different scrutiny.",
        "This is the idea that makes verification sustainable. A blanket rule to check everything thoroughly sounds responsible and collapses on contact with a busy week — at which point people stop checking anything, including the things that mattered. Spending the effort where an error would actually cost something is both cheaper and more reliable.",
        { key: "Review effort should be <strong>proportional to consequence</strong>, not uniform. The question is what happens if this particular claim is wrong." },
        { warn: "Automation whose output takes as long to check as it would to produce yourself is not saving time. That is a legitimate reason to decide a task is a poor fit — and recognizing it is a skill the exam tests." },
        { key: "Human review is <strong>required</strong>, not optional, when output is irreversible, regulated, client-facing, or feeds a decision someone will act on." },
        "Spot-check is for routine, low-consequence drafts where sampling catches drift. Mandatory review is for high-stakes claims and actions. Confusing the two — spot-checking a client figure, or fully auditing every internal brainstorm bullet — either creates risk or burns the review budget that high-stakes work needs. The Associate judgment is naming which regime applies before the draft is treated as done.",
        "Review rules fail in a characteristic way. A rule written around artefacts — check every report that goes to a client — gets followed on the reports and skipped on the short answers people paste into emails, because that is where the work is fastest. Consistent skipping in one place is a design signal, not a discipline problem, and a short reply is not low-risk: one wrong figure in it reaches the client just as surely. The durable fix is to attach the rule to the claim rather than the container, so a figure, citation or commitment gets checked wherever it lands.",
        { key: "Write review rules around what is checked (figures, citations, commitments), not around what is produced (reports, emails)." },
        "When a decision is due before everything can be verified, verify the claims the decision actually turns on, and say plainly what you did not check. Being explicit about the remaining gap lets the people deciding weigh it; deferring all verification until after the decision defeats its purpose, and discarding the analysis wastes the parts you could confirm."
      ]},
    { h: "Internal draft versus external delivery",
      body:[
        "The same paragraph carries different risk depending on where it goes. An internal working draft will be read by colleagues who know its origin and can push back; an external deliverable reaches a client, regulator or the public under your organization's name, and an error in it is both more costly and harder to recall.",
        { table:[
          ["Question", "Internal draft", "External delivery"],
          ["Who reads it", "Colleagues who know it is a draft", "Clients, partners, the public"],
          ["Cost of an error", "A correction in the next meeting", "Reputation, contract or compliance exposure"],
          ["What gets verified", "Claims someone will act on", "Every figure, citation, quotation and named fact"],
          ["Who signs off", "The author", "The author, plus any review the organization requires"]
        ]},
        { key: "Set review depth from the <strong>consequence of error and the intended use</strong>, not from how the draft reads. External delivery raises the bar on everything specific." },
        "Escalation is the third outcome alongside 'verify' and 'correct'. When a claim needs expertise you do not have — a legal interpretation, a clinical statement, a financial figure that will be relied on — the right move is to route it to someone accountable for that judgment, not to polish the wording yourself.",
        { exam: "When the stem says the output goes to a client tomorrow, expect the answer to require independent verification of specifics. 'The client can request corrections' is a distractor that shifts your accountability onto the reader." }
      ]},
    { h: "Ready, revise, or correct",
      body:[
        "Evaluating an output ends in a decision about what happens to it next. Three outcomes cover almost every case, and naming which one applies is more useful than a vague sense that it is 'mostly fine'.",
        { table:[
          ["Classification", "Means", "Typical signs"],
          ["Ready to use", "Meets the requirements; checks passed", "Accurate against sources, complete, pitched for the audience"],
          ["Needs revision", "Sound content, wrong fit", "Too long, wrong tone, missing a section — fixable by editing or re-prompting"],
          ["Needs human correction", "Substance is wrong or unverifiable", "Invented specifics, misread sources, judgment calls beyond the model"]
        ]},
        { key: "Judge against the <strong>requirements, the source material and professional standards</strong> — accuracy, completeness, relevance and fitness for purpose — then classify. 'Reads well' is not on the list." },
        "The middle category is where most time is saved or lost. Revision problems are cheap to fix with a targeted follow-up; correction problems are not fixed by re-prompting, because the model will produce another fluent version of the same unsupported claim. Telling the two apart decides whether you iterate or take over.",
        "Deciding between revision and correction turns on what the fix requires. If the reviewer can make it from the requirements or the source in front of them — trim to the brief, add the missing deadline, align the stated action with the notice that defines it, restate dates in the required format — it is a targeted fix followed by a recheck of that item. If fixing it needs expertise, judgment or facts that neither the reviewer nor the sources hold — an enforceability opinion, a clinical instruction, a payment amount only payroll knows, a translation nobody involved can read — it needs correction by a qualified person.",
        "Omissions need a second look before you call them revision. A required element that is simply absent, with everything stated still true, is a revision. An omission that changes the meaning of what is stated — a policy rule summarized without the condition that also triggers it, so readers come away believing something false — is a substance error and is corrected against the source.",
        { warn: "Re-prompting is never the fix for wrong substance, and neither is regenerating until the output happens to look right. A person checks the source, makes the correction, and rechecks the surrounding claims." }
      ]},
    { h: "Exact numbers come from code",
      body:[
        "Language models produce numbers the way they produce words, which is fine for an estimate in a sentence and unreliable for a total that must reconcile. When the computation has to be exact — sums across a spreadsheet, percentages that must add up, a date difference, a currency conversion applied to every row — have Claude run it with code execution and report the result.",
        { key: "For computation that must be <strong>exact</strong>, use a code-executed result rather than an inline answer. The code can be inspected and re-run; a number written in prose cannot." },
        "Code-executed analysis also changes what you verify. Instead of re-adding the figures yourself, check that the code read the right columns, handled blanks sensibly, and answered the question you actually asked. A correct calculation on the wrong range is still wrong.",
        { warn: "A neat table of figures in a chat reply is not evidence the figures were calculated. If you cannot see the analysis that produced them, treat them as unverified." },
        "When extracted figures do not reconcile with a source total, the total is the symptom. The real question is whether the inputs or the arithmetic failed, and both quick fixes — asking for a recalculation, or correcting the total by hand — assume the extracted figures are right, which is exactly what the mismatch calls into question. Check the individual figures first.",
        "Exactness has a second half that code alone does not supply. When parts must sum precisely to a whole — shared costs allocated in whole dollars across programs, percentages that must total 100 — rounding each part independently can leave the sum a little off. Say in the request how rounding is settled so the parts reconcile, and ask for the result as a file others can rerun; an auditor cannot rerun a number in a chat reply.",
        { key: "Exact and auditable means computed with code, a stated rounding rule, and a file someone else can rerun." },
        "Checking a number also means checking how the sentence carrying it will be read. A fall from 8% to 7% is a one-point absolute drop and a 12.5% relative drop; both are arithmetically true, and a reader seeing 'fell 12%' about a rate will usually picture the larger claim. When a figure is itself a percentage, say whether the change is in percentage points or relative terms.",
        { warn: "A number can be accurate and still misleading. Verification asks whether the sentence will be understood as what the figure means." }
      ]},
    { h: "Shaping output for its audience",
      body:[
        "The domain covers editing and adapting output, not just checking it. The same underlying content needs different treatment for an executive summary, a technical appendix, and a customer email.",
        { key: "State the <strong>audience and purpose</strong> in the prompt. Format alone produces output that is correctly shaped and wrongly pitched." },
        { table:[
          ["Output form", "Fits"],
          ["Inline response", "Short answers, quick iteration"],
          ["Artifact", "Documents and code you will keep, revise, or share"],
          ["Structured data", "Anything feeding a spreadsheet or another system"],
          ["Code-executed result", "Calculations and data analysis that must be exact"],
          ["Skill-produced document", "A formatted file — slides, a spreadsheet, a report in house format — built the same way each time"]
        ]},
        "When you compare alternate drafts, judge them against audience criteria you stated in advance — length, reading level, what the reader must decide next — not against which version sounds cleverer. Fluency bias will otherwise crown the most polished wrong answer.",
        { why:{ q: "Why does the format choice matter for an exam about judgment?", a: "Because picking the wrong container creates rework. A long document produced inline has to be copied out and reformatted, and loses its revision history; a one-line answer wrapped in an artifact adds friction to a quick exchange; a total typed into prose has to be re-checked by hand when code could have computed it. Choosing the output format for the audience and delivery channel is an explicit objective — part of using the product well rather than a cosmetic preference." } },
        "Adapting internal material for an external reader starts with what should not travel. Internal reasoning, staff names, hostnames, caveats and speculation about causes still under investigation can slip into an external document unnoticed, and that is the change that causes harm if missed. Length, jargon and tone are real adjustments, but they come second. Then lead with what the reader needs: for customers, what happened to them, when, and what they should do, in plain language; for an executive asked to approve something, the decision and the deadline first, hedges cut, figures unchanged.",
        "The delivery channel imposes its own contract. A text message with a character limit is met by cutting pleasantries and filler, never the date, place or phone number the reader acts on. A slide supports a speaker, so it carries a headline and a few short points, with the explanation moved into speaker notes. A message going to other countries needs local dates, currency and idioms rather than a word-for-word translation of the original, and a native speaker should check any translation that nobody involved can read.",
        { key: "Cut what should not leave the building, lead with what the reader acts on, and respect the channel's limits — trimming filler before facts." },
        "With code execution and file creation turned on, Claude uses built-in Skills for Word, Excel, PowerPoint and PDF files automatically when relevant, so the output is a real file rather than text to copy into an office application. An organization's own Skill can go further and apply a house template. Either way, a Skill governs how a document is produced — its layout, fonts and boilerplate — not whether what it says is true.",
        { warn: "A correctly branded, Skill-produced document still needs the same content review as any other output. An approved formatting Skill approves the formatting, not this document's figures and claims." },
        "Format also follows how the reader will use the text. Rules with several conditions that someone consults at a glance, such as a desk reference checked while a customer waits, belong in a table: one row per case, a column per condition, the answer in each cell. The same rules written as a paragraph make the reader untangle every 'unless' each time they look.",
        { key: "Material that is looked up rather than read through goes in a <strong>table</strong>. A paragraph of conditions can be accurate and still too slow to use." }
      ]},
    { h: "What always gets checked",
      body:[
        "Some categories earn a check every time, regardless of how routine the rest of the review is. They are the claims that fail specifically and travel specifically.",
        { list:[
          "Specific figures and dates — trace each to the source.",
          "Named sources — confirm they exist AND say what is claimed.",
          "Claims about recent events — highest risk of being outdated or invented.",
          "Anything you will put your name to — the accountability does not transfer."
        ]},
        { key: "Figures, dates, named sources, recent events, and anything carrying <strong>your name</strong> are the non-negotiable check list — even when the rest of the draft only gets a spot-check." },
        "Completeness versus accuracy is the last distinction. An accurate partial summary can still be the wrong deliverable if the omitted clauses were the point of the request. Accuracy asks whether what is present is true; completeness asks whether what mattered is present. Both are in scope for this domain.",
        { key: "Accuracy without completeness still fails the reader. Check for <strong>silent omissions</strong> on long sources, not only for invented facts." }
      ]},
    { h: "Testing for bias",
      body: [
        "Bias rarely shows up in a single output; it shows up as a pattern across a set. Job descriptions that describe one group of roles as 'aggressive' and another as 'nurturing', or performance summaries that use weaker words for part-time staff than for full-time colleagues with identical ratings, each read acceptably on their own. The check is comparative: line the outputs up against the underlying data, grouped by the attribute you suspect, and see whether the wording tracks the data or the group.",
        "When the pattern is real, correct it across the whole set and recheck — fixing only the records someone is likely to read, or only half the pattern, leaves the bias in place. Asking Claude whether its own output is fair is the same weak self-review as asking it whether it is accurate.",
        "Bias can also come from the sources rather than the wording. A comparison in which one vendor's claims come from its own marketing pages and the other's from independent reviews that list drawbacks will favor the first vendor even though every claim is real and traceable. Equal word counts do not fix unequal evidence; rebalancing with comparable independent sources for each side does.",
        { key: "Test suspected bias by comparing outputs against the data across groups, check that sources are like for like, then correct and recheck the whole set." }
      ]}
  ],
  confusions:[
    { a: "Fluent", b: "Accurate", split: "Independent properties. Polish is not evidence." },
    { a: "Re-running the prompt", b: "Checking the source", split: "Consistency versus truth. Only the source settles it." },
    { a: "Model's stated confidence", b: "Calibrated confidence", split: "Self-reported confidence is unreliable, especially on hard cases." },
    { a: "Source exists", b: "Source says this", split: "Two separate checks. The second fails more often." },
    { a: "Spot-check", b: "Mandatory review", split: "Routine low-stakes sampling versus required human review when consequences are high." },
    { a: "Completeness", b: "Accuracy", split: "Everything present can be true while what mattered is still missing." },
    { a: "Needs revision", b: "Needs human correction", split: "Right substance in the wrong shape versus wrong or unverifiable substance that re-prompting will not fix." },
    { a: "Inline figure", b: "Code-executed result", split: "A number written like prose versus one calculated by code you can inspect." }
  ],
  checks:[
    { q:"A client brief has exact figures and an attributed quote, and you haven't opened the sources. What happens before it goes out?",
      a:"Check each figure and the quote against the sources or an authoritative reference, and remove or flag anything that cannot be confirmed. It is an external deliverable, so every specific gets verified. Asking Claude to confirm its own figures is not independent, and deleting every number throws away what was supported." },
    { q:"How does review depth differ between an internal draft and an external deliverable?",
      a:"Set depth by the consequence of error and the intended use. An internal draft goes to colleagues who know it is a draft, so verify the claims someone will act on. An external deliverable carries your organization's name, so verify every figure, citation, quotation and named fact, plus any review the organization requires." },
    { q:"A total across 4,000 spreadsheet rows must be exact. Which output form, and what do you then check?",
      a:"A code-executed result, not an inline answer — the calculation can be inspected and re-run. Then check the analysis itself: that the code read the right columns and range, handled blanks sensibly, and answered the question you actually asked. A correct calculation on the wrong range is still wrong." },
    { q:"Claude cites a subsection number in a compliance summary. What do you do before sending it?",
      a:"Open the official text and confirm both that the subsection exists and that it says what is attributed to it. Don't ask Claude to confirm it or re-run for consistency — subsection numbers are classic invented specifics, and a real source that doesn't say this survives a shallow 'does it exist?' check." },
    { q:"Why is re-running the prompt not verification?",
      a:"Because it tests stability, not truth. Two runs of the same model are not independent witnesses — a model with a preferred invented detail repeats it, so two consistent answers can be consistently wrong. Only checking the claim against the source settles it." },
    { q:"A long-contract summary reads fluently but omits the indemnity cap. Which failure is that?",
      a:"Incompleteness — correct as far as it goes, silently partial. Every sentence present can be accurate while what mattered is missing, so long-source summaries need a coverage pass (what would a careful reader expect to see?), not only a fact check on what was written." },
    { q:"You have three alternate drafts for an executive audience. How do you choose among them?",
      a:"Judge them against audience criteria stated in advance — length, reading level, what the executive must decide next — along with accuracy and completeness against the sources. Don't pick the most polished prose; fluency bias will otherwise crown the most polished wrong answer." }
  ]
},

{ exam: "CCAO-F", d: "a2", mins: 29,
  big: "Automation pays off when the time saved exceeds the time spent reviewing. Most of this domain is deciding what to delegate and how the workflow around it runs — not how clever the prompt is.",
  sections:[
    { h: "Delegation: who does each step",
      body:[
        "Redesigning a workflow starts with its steps, not with the tool. For each step, decide whether Claude executes it, a person reviews what Claude produced, or a person keeps it entirely. Four questions settle most assignments.",
        { table:[
          ["Criterion", "Points toward Claude", "Points toward a person"],
          ["Reversibility", "Easy to undo or redo", "Hard or impossible to undo once done"],
          ["Stakes", "A mistake is cheap and visible", "A mistake affects money, health, rights or reputation"],
          ["Judgment or empathy", "Pattern-following, drafting, sorting", "Weighing competing interests; delivering difficult news"],
          ["Accountability", "Nobody external relies on the step alone", "Someone must be answerable for the decision"]
        ]},
        { table:[
          ["Assignment", "Looks like"],
          ["AI-executed", "Reformatting notes, first-pass categorization, drafting routine updates"],
          ["Human-reviewed", "Customer replies, summaries for leadership, analysis that informs a decision"],
          ["Human-retained", "Final hiring or disciplinary decisions, approving payments, telling a client their project failed"]
        ]},
        { key: "Assign each step as <strong>AI-executed, human-reviewed, or human-retained</strong> using reversibility, stakes, need for judgment or empathy, and accountability. The decision is per step, not per workflow." },
        "<strong>Over-delegation</strong> is the failure the exam looks for. Its signs: a consequential decision that no person actually makes any more, review that has decayed into clicking approve, or a message that needed a human voice going out as a draft nobody rewrote. The fix is not abandoning the tool — it is moving the boundary back so the person owns the step that needs them.",
        { warn: "A human 'in the loop' who approves everything without reading is a rubber stamp, not a reviewer. If the review step cannot realistically catch an error, the step is effectively AI-executed." },
        { exam: "A scenario where Claude drafts performance-review feedback and managers send it unchanged is over-delegation: the judgment and the accountability belong to the manager. Keeping Claude for the draft and making the manager's edit and sign-off real is the expected redesign." },
        "Where the review sits matters as much as whether there is one. It belongs at the last point where catching a mistake still prevents harm: immediately before an outbound message is sent, or before an output is used. Review at the start checks the input, not what was produced; review after sending finds problems the recipient has already seen. After-the-fact sampling is appropriate only for steps that are reversible and low in stakes, and only once the error rate is known, such as an internal page that keeps its edit history.",
        { warn: "Caught errors are the design working, but they prove less than they seem. Two errors caught in six runs tell you the reviewer caught two errors, not that the review reliably catches them. Watch the catch rate and the review time as reviewers get faster and more confident; a review that is skipped under pressure, or shrinks to seconds, is a control that no longer holds." }
      ]},
    { h: "Start from the process as it runs today",
      body: [
        "A request to 'use Claude to fix' a slow process is a request about the process, not about Claude. Before writing a single prompt, map the steps as they actually happen today, time each one, and note where errors come from. The delay is often somewhere nobody guessed, and you cannot decide where Claude helps until you know where the time is lost. The first questions to ask are which tasks take the most time and what goes into and comes out of each one.",
        "Mapping also asks <em>why</em> each step exists. A step that only retypes the same details into another system is waste; automating it faithfully keeps the waste and speeds it up. Redesign removes such steps, for example by extracting the details once for every record that needs them, then delegates the checkable work and leaves the consequential decisions with people. When you pick the first step to convert, choose the one where time and errors concentrate and where the work is deterministic enough to do exactly, such as a code-executed merge and calculation, rather than the most repetitive small step or the review that keeps the output accountable.",
        "The same grounding applies when you ask Claude to help improve a process. Give it the current steps and real evidence, such as feedback from the people who go through the process, and ask for bottlenecks and changes to test. A process written from scratch with no knowledge of the current one comes out generic, and a score out of ten tells you nothing about what to change.",
        { key: "Map and time the current process first. Remove steps that only move data, convert the step where time and errors concentrate, and keep decisions with people." },
        "Timing the current process gives you a second thing: a baseline. A savings figure is credible only when it compares your own measured 'before' with a trial on real inputs, review time included. How quickly the model answers measures the wrong thing, and vendor figures and other organizations' case studies describe someone else's process."
      ]},
    { h: "Choosing the right task",
      body:[
        "Choosing badly is the most expensive mistake in this domain: a first automation that goes wrong convinces the team the whole idea does not work. Pick the first candidate for what it teaches you, not for how much time it would save if everything went well.",
        { key: "Start where mistakes are <strong>cheap and easy to spot</strong>. A frequent task gives you volume to learn from; verifiable output lets you see quality honestly." },
        "Frequency gives repetitions — weekly tells you within a month; quarterly takes a year for the same evidence. Verifiable output matters because without it you trust the automation on faith.",
        { table:[
          ["Good first candidate", "Poor first candidate"],
          ["Done weekly or more", "Done once a quarter"],
          ["Output easy to verify", "Correctness hard to judge"],
          ["Low cost if wrong", "High-stakes or irreversible"],
          ["You understand it well", "Nobody currently understands it"]
        ]},
        "Pain versus candidate is where instinct misleads. The messiest quarterly pack is often painful because nobody agrees what 'done' looks like — automating it first only proves Claude cannot resolve unnamed ambiguity. A quieter weekly reformatting job teaches whether the tool fits your review rhythm before stakes rise.",
        { warn: "The instinct to start with the most painful task is usually wrong. Painful tasks are often painful because they are ambiguous, which is exactly what makes them a bad first automation." },
        { why:{ q: "Why does 'we understand it well' belong on the good-candidate side?", a: "Automation without competence is hope. If nobody can judge the output, review becomes theatre. The Associate who can already do the task by hand can set the bar and catch misses." } }
      ]},
    { h: "The value calculation",
      body:[
        "The arithmetic people do in their heads is 'this takes two hours and Claude drafts it in five minutes'. That leaves out the step that decides whether automation is worth anything: review time before the result can be used.",
        { key: "Net value = time saved − review time − cost of errors that slip through. Leave out the middle term and bad automation looks good." },
        "Worked example: a weekly report takes 120 minutes by hand. Claude drafts in 10 minutes; careful review takes 40. Drafting time saved is 110 minutes, but net is 110 − 40 = 70 — still worthwhile. If unreliable drafts push review to 100 minutes, net falls to 10, and any slipped client error can wipe the gain. Write the three terms down when you pitch the automation; stakeholders otherwise hear only the quick drafting time and approve a false economy.",
        "This is also how you decide to stop. If review takes nearly as long as doing the work, the task is a poor fit — and reaching that conclusion with evidence is a real result, not a failure. An error rate fine on internal notes is not fine on customer-facing work; the cost includes the permanent review burden that follows every future run.",
        { exam: "When a scenario gives drafting time without review time, the distractor is to treat drafting speed as net value. Always put review back into the arithmetic before declaring a win." },
        "The calculation above is per run. Building the workflow also costs something, in setup and in keeping it maintained, and that cost has to be repaid by the net saving on every run. Two numbers decide whether it is: how often the workflow runs and how long the process will last. Ten net minutes a run is marginal weekly and compelling daily. A setup that takes days can still be clearly worth it for a process that will run for years, and clearly not for one being replaced next month.",
        { key: "Payback = setup and maintenance cost divided by net saving per run. Judge it against run frequency and how long the process will last; neither number resolves the question alone." }
      ]},
    { h: "Define good before you automate",
      body:[
        "Without a standard you cannot tell whether the output is acceptable, and 'looks fine' drifts week to week. Collect two or three real past outputs the team already treated as good enough — what actually shipped, not an ideal imaginary version.",
        { key: "Define <strong>what good looks like before you automate</strong>, using two or three real past examples. Those examples become both the acceptance bar and the few-shot material." },
        "They do double duty: reviewers compare against them, and the model sees the shape you want. Abstract adjectives ('clear, professional, complete') rarely beat 'like last Tuesday's approved draft, for this audience'.",
        { list:[
          "Pick two or three past outputs the team already accepted.",
          "Name what makes them acceptable (audience, length, must-include fields, tone).",
          "Agree what would make a draft fail review before the first automated run."
        ]},
        { warn: "Skipping this step is how teams argue about quality after the fact. The disagreement was always there; automation only made it visible under time pressure." }
      ]},
    { h: "Designing the workflow",
      body:[
        "Turning a recurring task — one done by hand or with improvised prompts each time — into a repeatable workflow means deciding where the human stays in the loop, what configuration carries the standing context, and how the result stays consistent across runs and across the people who run it.",
        { list:[
          "Collect two or three examples of the task done well — these are your acceptance criteria and your few-shot examples at once.",
          "Decide which step a human reviews, and what they are checking for.",
          "Store the prompt somewhere shared and versioned, not in your chat history.",
          "Record the edits you make each run; a recurring edit is a missing instruction."
        ]},
        { key: "A prompt saved only in your own chat history is <strong>not a workflow</strong>. Shared, versioned artifacts are what make a practice survive you." },
        "Shared and versioned means a colleague can find the current prompt, see what changed, and apply the same review step. A prompt trapped in one person's history dies when they are out, and forks when others reinvent it. Name who checks what before the first production run.",
        { key: "Design the <strong>review step</strong> as deliberately as the prompt: who looks, at which stage, and against which acceptance examples." },
        { table:[
          ["Building block", "What it makes repeatable"],
          ["Project", "Standing instructions and reference knowledge, loaded every run"],
          ["Skill", "A procedure and its templates, applied the same way each time"],
          ["Connector", "Live access to the source the workflow reads from"],
          ["Code-executed step", "Calculations and data handling that must come out identical"]
        ]},
        "Consistency across users is the test most improvised workflows fail. If two colleagues running 'the same' weekly report get differently shaped results, the context lives in their heads and chat histories rather than in shared configuration.",
        "Consistency needs both halves of the run fixed: the standard and the inputs. Shared Project instructions fix the standard. A short intake form that every user fills in first, listing the fields the task depends on, fixes the inputs, which removes the biggest source of variation between runs and between people. When the output still varies on inputs that really are similar, look at the instruction: wherever it leaves a choice open, the model makes that choice differently each time.",
        "A Skill only helps if Claude picks it up. Claude decides whether a Skill applies to a request largely from the Skill's description, not from its file or folder name. A description that says only that it 'helps with documents' gives Claude nothing to match, so a request for the task gets a generic answer and the Skill fires only when named. Write the description to say what the Skill produces and when to use it.",
        { key: "Fix the inputs as well as the instructions, and write each Skill's description so Claude can tell when it applies." }
      ]},
    { h: "End-to-end deliverables",
      body:[
        "A research, analysis or planning deliverable has a lifecycle, and Claude can help at each stage — but each stage has its own check before the next begins.",
        { table:[
          ["Stage", "Claude's role", "Your check before moving on"],
          ["Requirements", "Clarify the question, audience, scope and decision it supports", "Does this match what the requester actually needs?"],
          ["Research", "Gather sources with citations", "Do the sources exist, and do they say what is claimed?"],
          ["Data analysis", "Run the numbers with code execution", "Did the code read the right data and answer the question asked?"],
          ["Synthesis", "Turn findings into an actionable plan", "Does every recommendation trace back to verified findings?"]
        ]},
        { key: "Treat the deliverable as <strong>staged work with a check at each handoff</strong>. A plan built on unverified research or uninspected calculations inherits every error beneath it." },
        "The stages also tell you which capability to use. Research mode fits the gathering stage; code-executed analysis fits the numbers; an Artifact or a Skill-produced document fits the final plan. Asking for all of it in one chat turn skips every checkpoint.",
        "The synthesis stage is where deliverables most often stop short. A list such as 'improve satisfaction, look into options, monitor churn' summarizes findings without telling anyone what to do. A plan is actionable when every initiative has an owner, a date and a measure, each tied to a finding. When the audience must make a decision, write a short decision document: the decision needed, the options and their trade-offs, a recommendation, and the next steps. A longer report, more citations or a summary pasted on top do not fix a deliverable whose readers cannot see what they are being asked to decide.",
        { key: "A deliverable is finished when it is actionable: owners, dates and measures linked to the evidence, with the decision framed for the people who must make it." },
        "At the data-analysis stage you do not need to read the code to check it. Read the lines that report how many records there are, and compare the count that went in with the count left after each step that drops blanks, filters, or joins two tables. If 1,200 records went in and 960 remain after rows with an empty field were removed, a fifth of the data is missing from every figure that follows, and nothing in the headline finding says so.",
        { key: "A total built on fewer records than the source is a <strong>completeness</strong> problem, not a rounding one. Ask what was dropped and why, then rerun with those records included or state the exclusion before the figure feeds a decision." }
      ]},
    { h: "Handing a workflow to its next owner",
      body:[
        "Many workflows outlive the person who built them: a colleague takes over the weekly report, or a consultant's setup becomes the team's. A workflow that only works while its builder is around is not finished.",
        { list:[
          "Shared configuration — a Project, Skill or connector the new owner can open and edit, not a private chat.",
          "Written purpose, inputs, steps and the review each run needs.",
          "The acceptance examples that define 'good'.",
          "Known limitations and the errors to watch for.",
          "Who to escalate to when the output or the policy is unclear."
        ]},
        { key: "A handoff transfers <strong>ownership</strong>, so it has to transfer the configuration, the acceptance bar and the known failure modes — not just the prompt." },
        { exam: "When a workflow breaks the week its builder goes on leave, the missing piece is usually documented, shared configuration — not a better prompt." },
        "Writing down where the workflow should <em>not</em> be used matters because the boundary is invisible. Someone handed a useful tool will reach for it on a case it was never built for, and nothing in the tool says otherwise. The written limit is the only way the boundary travels with the workflow.",
        "Check how each part of the configuration is shared before you assume the successor can maintain it. Recipients of a shared Skill can enable and use it but cannot edit its contents, so if the new owner must update the Skill later, download its files from your account and have them upload the Skill as their own, then reshare it from theirs. A connector reads what the connected account can reach, so a new owner who connects their own account sees their own mailbox or drive, not yours. Make sure the sources live somewhere their account can reach. Memory is personal to the user and does not transfer to anyone.",
        { warn: "Being able to use a shared part is not the same as owning it. Test the handoff by asking whether the new owner can change every part when the policy or the source changes." }
      ]},
    { h: "Checkpoints between steps",
      body:[
        "Multi-step work stuffed into one long prompt hides failure until the end. Research, analysis, and drafting arrive as one polished package, and a thin research step has already poisoned the draft. Break the work so each stage has a <strong>checkpoint</strong>: a stop where someone inspects the intermediate result before the next stage begins.",
        { key: "A <strong>checkpoint</strong> is a deliberate stop between steps where you inspect the intermediate output before it feeds the next stage. Failures become visible where they happen." },
        "The exam uses the word <strong>checkpoint</strong> for a reason: it names the observability gap in mega-prompts. A checkpoint is not final review. Final review asks whether the finished artifact is safe to send; a checkpoint asks whether stage one is good enough to trust as input to stage two. Catching bad research at the checkpoint costs a short re-run; catching it in the client pack costs a rewrite under deadline.",
        { table:[
          ["One long prompt", "Stepped workflow with checkpoints"],
          ["Failure surfaces at the end", "Failure surfaces at the stage that caused it"],
          ["Hard to see which step went wrong", "Each handoff is inspectable"],
          ["Rework means regenerating everything", "Rework can restart from the last good checkpoint"]
        ]},
        { exam: "When multi-stage work goes wrong late, the Associate answer is usually to insert checkpoints — not a longer mega-prompt that 'covers everything'." },
        { why:{ q: "Why prefer checkpoints over a single stronger prompt?", a: "A stronger prompt still collapses every stage into one opaque pass. Checkpoints make the workflow observable: name which stage failed, fix that stage, keep what was already good." } }
      ]},
    { h: "Talking to stakeholders",
      body:[
        "Communicating value and limitations is an explicit objective. The failure mode is overselling: promising consistency the tool cannot deliver, then losing trust on the first visible error.",
        { key: "Describe both sides — what it reliably does, and what it gets wrong — <strong>before</strong> anyone depends on it. Discovered limitations cost far more trust than disclosed ones." },
        "When someone asks to 'replace the analysts' or 'automate the whole process', reframe to a bounded pilot: which step, which review, measured how. Escalate when the request crosses policy, technical design, or stakes you cannot competently own. Scope language matters — 'assist the weekly report' and 'replace the reporting function' are different commitments, and the exam rewards the Associate who keeps them distinct.",
        { list:[
          "What Claude can reliably do for this use case — and what it cannot.",
          "What human oversight stays in place, and who provides it.",
          "Realistic outcomes: time saved after review, expected error rate, what happens when it is wrong."
        ]},
        { key: "Calibrate in <strong>both directions</strong>. Overstating sets up a trust collapse; understating — 'it just makes things up' — talks a team out of a workflow that would genuinely help." },
        { exam: "Knowing what not to take on is part of the role: technical integration, policy interpretation and high-stakes design belong with the people accountable for them. Recognizing that boundary is a tested competency." },
        { warn: "Promising output consistent enough to skip review is a trust debt. Consistency is not accuracy, and review load belongs in the value conversation from the start." },
        "Calibration also means describing the mechanism accurately, because stakeholders new to AI fill the gaps with guesses. Three corrections come up repeatedly. First, Claude knows only what it is given or connected to: it cannot read the accounting system or a case history unless a connection has been set up, so specifics must be supplied or connected. Second, using Claude does not retrain it. Uploaded examples and instructions guide each run, but the tool does not become accurate enough to skip review by learning from use, and it does not need a custom-trained model to read and extract terms from documents you upload. Third, without web search Claude answers from training data that has a cutoff. Web search or Research brings in current, cited sources, and a more capable model does not.",
        { warn: "A claim about access or learning that is not true is an overstatement, even when it is said with a hedge. Describe only the connections that actually exist and the review that actually stays in place." }
      ]},
    { h: "Pilot then widen",
      body:[
        "Automating for the whole team on day one turns every surprise into an incident. A pilot keeps blast radius small: one workflow, one team, a reversible path back if the numbers fail.",
        { key: "Pilot <strong>then</strong> widen. Measure time saved, error rate, and review load on a small reversible run before you scale the practice." },
        "Measure deliberately: wall-clock time for human plus tool; how often review finds a material error; how long review actually takes versus the optimistic estimate. Those three numbers decide whether to widen, redesign, or stop. Widening on anecdotes alone is how a lucky first week becomes an unowned team practice.",
        { list:[
          "Pick one frequent, low-stakes slice of the work.",
          "Run it for enough repetitions to see variance, not one lucky success.",
          "Compare against the acceptance examples you defined earlier.",
          "Only then invite more people or more task types."
        ]},
        { key: "A successful pilot is evidence about <strong>this</strong> task under <strong>this</strong> review regime — not a license to automate adjacent ambiguous work without a new bar." },
        "A pilot rarely shows a workflow that works on everything. More often it handles the routine cases well and struggles with unusual ones, such as tickets that need account history the workflow cannot see. The right response is neither to abandon it nor to accept the bad output. Define which inputs the workflow is for, use it there now, and route the rest to a person, or supply the missing context if that is what the gap turned out to be. Trying to cover every case by lengthening the prompt tends to degrade the common case the workflow was already good at.",
        { key: "Scope a workflow to the cases it handles well and route the exceptions to a person. An imperfect tool is safe when its boundary is explicit." }
      ]},
    { h: "Optimizing the workflow, not just the prompt",
      body:[
        "Workflow design includes improving a workflow that already runs, and that is broader than prompt repair. Some problems that present as prompt problems are not fixable in the prompt at all, because what is wrong is the shape of the work around it.",
        { list:[
          "Recurring manual edits → a missing instruction; fold it in.",
          "Repeated context pasting → move it into a Project.",
          "Review taking as long as the work → reconsider whether to automate at all.",
          "Same question asked repeatedly → the knowledge source is missing or stale.",
          "Five chats with hand-copying between them → consolidate into a Project with reusable prompts."
        ]},
        "If a workflow saves twenty minutes of drafting and costs twenty minutes of careful review, it has not saved anything — it has moved the work from writing to checking. That is a legitimate finding, and concluding that a step should stay manual is a real answer rather than a failure to try hard enough.",
        { key: "The best optimization is sometimes <strong>not automating</strong> that step. Reaching that conclusion with evidence is a legitimate outcome." },
        { why:{ q: "Why is 'try a better model' a weak first move?", a: "It can mask a prompt problem rather than fix it. A more capable model may paper over an ambiguous instruction well enough that you stop noticing, right up until a case it can't rescue. You've also spent more per call permanently and learned nothing about why the output was wrong. Diagnose first; a tier change is a legitimate fix once you know the task genuinely needs more capability." } },
        "A workflow that has run reliably for months still needs a periodic check. Inputs change, expectations rise, and a workflow that fit the work three months ago can quietly stop fitting it. Compare recent runs against the acceptance examples and confirm the inputs still look the way the workflow assumes. Rewriting the prompt, switching tiers or widening the scope without a finding behind them are changes in search of a reason."
      ]}
  ],
  confusions:[
    { a: "Time saved", b: "Net time saved", split: "Review time counts against it. Omitting it is how bad automation looks good." },
    { a: "Most painful task", b: "Best first candidate", split: "Painful often means ambiguous, which makes it a poor starting point." },
    { a: "A good prompt", b: "A workflow", split: "A workflow is shared, versioned, and has a defined review step." },
    { a: "One long prompt", b: "Stepped workflow with checkpoints", split: "Checkpoints make stage failures visible; a mega-prompt hides them until the end." },
    { a: "Automate broadly", b: "Pilot then widen", split: "A small reversible pilot produces evidence; a wide rollout turns surprises into incidents." },
    { a: "Prompt problem", b: "Workflow problem", split: "Repeated manual edits and re-pasted context are workflow issues." },
    { a: "Human-reviewed", b: "Human-retained", split: "A person checks Claude's output versus a person does the step themselves." },
    { a: "Overstating capability", b: "Understating capability", split: "Both mislead stakeholders; one breaks trust later, the other forfeits real value now." }
  ],
  checks:[
    { q:"Assign each step of a hiring workflow as AI-executed, human-reviewed or human-retained, and justify the hardest call.",
      a:"AI-executed: reformatting interview notes, drafting routine scheduling updates. Human-reviewed: job-ad drafts and candidate summaries that inform a decision. Human-retained: the final hiring decision and telling candidates they were rejected. Hardest call: shortlisting — Claude can summarize applications, but the cut affects people, needs judgment and needs an accountable owner, so a person must genuinely review it, not rubber-stamp it." },
    { q:"What are the signs of over-delegation?",
      a:"A consequential decision that no person actually makes anymore; review that has decayed into clicking approve, so it could not realistically catch an error; and a message that needed a human voice going out as a draft nobody rewrote. The fix is moving the boundary back so a person owns that step." },
    { q:"A colleague is taking over your weekly report workflow. What must the handoff include?",
      a:"Shared configuration they can open and edit (a Project, Skill or connector, not your private chat); written purpose, inputs, steps and the review each run needs; the acceptance examples that define 'good'; known limitations and errors to watch for; and who to escalate to when the output or the policy is unclear." },
    { q:"Write the net-value calculation including the term people forget.",
      a:"Net value = time saved − review time − cost of errors that slip through. Review time is the term people forget: a 120-minute task drafted in 10 and reviewed for 40 saves 70, not 110. Leave review out and bad automation looks good." },
    { q:"Why does a checkpoint beat stuffing research, analysis, and drafting into one prompt?",
      a:"A checkpoint makes failure visible at the stage that caused it. In one prompt, thin research silently poisons the analysis and the draft, and you only see one polished package at the end. Checkpoints let you inspect each intermediate result, fix just the failing stage, and restart from the last good point instead of regenerating everything." },
    { q:"What should exist before you automate anything?",
      a:"A definition of what good looks like, built from two or three real past outputs the team already accepted — naming what makes them acceptable and agreeing what would fail review before the first run. Those examples serve as both the acceptance bar and the few-shot material." },
    { q:"When should an Associate escalate rather than proceed?",
      a:"When a request crosses policy, technical design or stakes you cannot competently own — for example 'replace the analysts entirely', technical integration or policy interpretation — or a claim needs expertise you lack, such as a legal, clinical or relied-on financial judgment. Reframe what you can to a bounded pilot and route the rest to whoever is accountable." }
  ]
},

{ exam: "CCAO-F", d: "a3", mins: 30,
  big: "Responsible use and data protection are answered by policy, not by instinct. The tested judgment is knowing which rule applies, which control is real, and when to ask.",
  sections:[
    { h: "Data sensitivity",
      body:[
        "The question people ask themselves before pasting something in is 'does this feel sensitive', and that is the wrong question — not because the instinct is always wrong, but because it is not the standard anyone will be held to. What governs is whether the environment you are using has been approved for this category of data.",
        { key: "The governing question is whether <strong>this deployment is approved for this class of data</strong> under your organization's policy — not whether it feels acceptable." },
        { exam: "A typical scenario: an HR export with names, addresses, salaries, ratings and free-text exit comments, and a policy that allows AI analysis only on de-identified data. The policy-consistent approach is to de-identify before uploading — remove direct identifiers, replace them with codes, screen the free text — and set memory controls to match. Uploading in an incognito chat, uploading to a restricted Project, or asking Claude to anonymize the file after upload all disclose the data first." },
        "Each of those wrong answers is worth dwelling on, because the reasoning behind them is so natural. Incognito controls history and memory, not what you disclose. A restricted Project controls who sees the results, not what was uploaded. And asking Claude to anonymize — or telling it not to retain something — is a request made to the system you have already sent the data to: the disclosure has happened by the time the instruction is read.",
        { key: "Protection has to happen <strong>before the upload</strong>. Classify the data, then redact or anonymize what policy requires; controls applied afterwards govern visibility and retention, not disclosure." },
        { warn: "Stripping names is weaker anonymization than people assume. Records are frequently re-identifiable from the fields that remain — and free-text fields such as comments or notes routinely contain names, roles and details that identify someone. Screen them, not just the columns labeled as identifiers." },
        "Code-executed analysis raises the stakes on this judgment, because it invites uploading whole files. Upload only the columns the analysis needs, at the level of detail it needs: an attrition analysis needs tenure bands and departments, not home addresses.",
        "It helps to know which categories almost always need explicit authorization before they go anywhere near an AI tool: personal information about customers, health or financial details about identifiable people, personnel records for current or former employees, and commercially sensitive material that has not been released, such as unpublished financial results or negotiated contract terms. Notice that the last group contains no personal data at all. A supplier contract is governed by your organization's rules on sharing confidential material with third parties whether or not anyone's name is in it. Material your organization has already published carries no such restriction, because it is public by definition.",
        "Real datasets mix categories, so classify each element separately rather than the file as a whole. A complaints export might hold names and emails (direct identifiers), order numbers, free-text complaints, and, buried in that free text, a handful of payment card numbers someone typed in. The most sensitive element sets the minimum treatment: if one field is barred from every AI tool, it has to go entirely, and handling it does not excuse leaving the direct identifiers that the rest of the file must lose.",
        "Redaction has a target in both directions. Remove what the policy protects, and keep what the task needs. Stripping every name and role from a misconduct summary may protect the person who reported it, but if the committee receiving it needs to know who is accused, an over-redacted summary simply fails the task. Read the requirement and the audience's need together, then cut precisely.",
        { warn: "De-identification is not finished when the input is clean. Aggregated output can still single someone out: a table cell that describes a group of one — a single patient in one clinic, age band and month — identifies that person to anyone who knows the setting. Before sharing results, merge or suppress very small groups. A confidentiality footer or a narrower audience does not fix a one-person cell." },
        "Sometimes the work needs data that looks real but does not need real data — training material, demos, test cases. Then the better move is not to anonymize real records, which leaves most of each record identifying, but to have Claude generate synthetic records with the same fields that describe no real person. Nothing real is exposed, so there is nothing to re-identify.",
        { key: "Classify element by element, let the most sensitive element set the floor, redact to the requirement and the task's need, check outputs as well as inputs, and prefer synthetic data when real data is not actually needed." }
      ]},
    { h: "Per-tool versus per-deployment approval",
      body:[
        "Approval attaches to a specific deployment, not to the model or the brand. Being cleared to use a tool in one environment tells you nothing about a different one — and 'we already use Claude for this' is not the same sentence as 'this deployment is approved for this data'.",
        { key: "Approval is usually <strong>per-deployment, not per-tool</strong>. The same model may be approved in one environment and prohibited in another." },
        "The practical failures look like this. A team is approved for a Team plan workspace with enterprise controls, then someone opens a personal Free or Pro account for 'just this one file'. Or a connector is approved for a shared drive folder and someone points it at a broader account that can reach HR records. The brand name on the product did not change; the deployment boundary did.",
        { table:[
          ["Looks the same", "Different for governance"],
          ["Same model family", "Consumer account versus org-managed workspace"],
          ["Same chat interface", "Approved Project versus ad-hoc personal chat"],
          ["Same connector type", "Scoped folder versus whole-account access"],
          ["Same feature name", "Pilot tenant versus production tenant"]
        ]},
        { key: "When in doubt, ask which <strong>environment and plan</strong> the work will run in — not whether 'Claude' has been approved in the abstract." },
        { why:{ q: "Why does the exam keep separating the tool from the deployment?", a: "Because people treat brand familiarity as permission. Once a colleague has used Claude for something similar, the next person assumes the rule has been settled. Policy attaches to where the data goes, who administers the workspace, and what retention and export apply — none of which travels with the brand name alone." } }
      ]},
    { h: "Retention and \"incognito\"",
      body:[
        "Incognito chats solve a personal-history problem: they are not saved to chat history or to memory, and are not used when Claude searches past conversations. That is useful for a one-off sensitive matter you do not want carried into later sessions. It is not a waiver of organizational data retention.",
        { key: "On Team and Enterprise plans, <strong>organization retention and export policies still apply</strong> to incognito chats. Incognito controls your history and memory, not company governance." },
        "This is the same family of mistake as instructing the model not to retain something. Both treat a product convenience or a prompt request as if it were a control over where data lives. Retention is decided by the plan, the organization's settings, and written policy — not by the chat mode you picked or the sentence you typed.",
        { exam: "An employee on an Enterprise plan uses an incognito chat assuming nothing is retained anywhere. The correct understanding is that the chat is kept out of her personal history, but organization retention policies still apply." },
        { warn: "Do not invent retention periods or claim that deleting a chat erases organizational copies. Teach the distinction: personal history versus org retention — and leave the numbers to policy." },
        { key: "An instruction never satisfies a <strong>data retention</strong> requirement. Sending the data is the disclosure; asking the model to forget it does not undo that." },
        "For personal plans, incognito is mainly about your own history and memory. The Associate trap is treating that personal convenience as if it cancelled Team or Enterprise governance. When the question names an organization plan, answer with retention policy — not with the comfort of the chat mode."
      ]},
    { h: "Memory controls",
      body:[
        "Memory carries what Claude learns about you and your work into later conversations. That is convenient and, for sensitive work, a reason to be deliberate: a detail from a confidential matter can resurface in an unrelated chat, or a client's terminology can drift into another client's work.",
        { table:[
          ["Control", "What it does"],
          ["Review, edit, delete", "Inspect saved memories and remove or correct what should not persist"],
          ["Memory off for one chat", "The chat stays in history, but memory is neither used nor saved in it"],
          ["Incognito chat", "Not saved to history or memory, and not searchable later"],
          ["Project memory", "Each Project keeps its own memory, separate from other Projects"],
          ["Pause or reset", "Stop using memory for a while, or delete all of it permanently"]
        ]},
        { key: "Match the memory setting to the <strong>sensitivity of the work</strong> before you start, and review saved memories periodically. None of these controls changes what was disclosed when you uploaded something." },
        "The controls interact in ways that matter when a policy says certain details must not persist. Memory is built from your conversations, so deleting a chat afterwards does not remove memories that were already created from it — both have to be cleared. That is also why a matter that must stay out of memory should start in an incognito or memory-off chat, chosen before the first message, rather than being cleaned up later.",
        "Organization-level controls have their own limits. When an Owner turns memory off for the whole organization, Claude stops using and saving memory, but existing entries are not deleted, and members cannot view or delete them while the setting is off; if an Owner turns memory back on, Claude can use them again. Owners also cannot open individual members' memories to view or edit entries. If a regulation requires that data not be retained in memory, switching the feature off is not, by itself, the answer.",
        "When someone slips — pastes something the policy says must not be retained, notices, and reports it — the proportionate response is the incident procedure the policy already defines, plus deleting the chat and any memory entry created from it. Asking Claude to forget leaves the conversation in history. Suspending a whole team for one reported slip treats a policy that worked as if it had failed.",
        { key: "Know what each control actually does: deleting a chat does not delete derived memories, and turning memory off does not delete what already exists." }
      ]},
    { h: "Classifying a use case",
      body:[
        "Before a team adopts a Claude use case, someone should decide whether it is appropriate — and the answer has three possible values, not two.",
        { table:[
          ["Classification", "Means", "Example"],
          ["Appropriate", "Suitable as proposed", "Drafting internal meeting summaries from notes the team already shares"],
          ["Appropriate with safeguards", "Suitable once specific controls are in place", "Analyzing customer feedback after de-identification, with human review of conclusions"],
          ["Inappropriate", "Should not proceed as proposed", "Letting Claude decide benefit eligibility with no human decision-maker"]
        ]},
        "Four considerations drive the call: whether the task suits the tool at all, whether it would delegate a decision a person must own, whether it relies on third-party Skills or connectors you have reason to trust, and whether it falls within the Anthropic Usage Policy and your organization's own rules.",
        { key: "Classify as <strong>appropriate, appropriate with safeguards, or inappropriate</strong>, and write down why. The documented rationale is what lets the next reviewer apply the same standard." },
        { exam: "'Appropriate with safeguards' is often the best answer for useful but sensitive work — and the safeguards must be specific: de-identify first, require review before sending, restrict the connector's scope. 'Be careful' is not a safeguard." },
        "The classification follows the consequence of an error, not only the sensitivity of the data. Public marketing translations or general patient-education explainers may contain no personal data at all, yet a mistranslation or wrong medical guidance still reaches people who will rely on it. Those uses are appropriate with safeguards — a fluent reviewer, a clinician who reviews each explainer, content kept general rather than advising on an individual case — and the safeguard should be named even when it already exists, because it is the condition the approval depends on.",
        "The opposite error is adding controls the risk does not call for. Internal, low-stakes content with no personal data and a reviewer already in place is simply appropriate. Demanding a legal review of a staff newsletter, or a disclosure after every paragraph, makes governance look arbitrary and teaches people to route around it.",
        "Task suitability comes before any safeguard. Some tasks ask for information Claude cannot have — a competitor's unannounced price, an employee's performance when Claude has been given only names and job titles. Any answer would be invented, and a confidence label on an invented figure still invites decisions built on it; the suitable version is a reframed task, such as clearly labeled analysis of public signals. Other tasks are unsuitable because the person's own judgment is the deliverable. A performance review exists to give the employee their manager's assessment; a summary of the inputs, edited until the manager agrees with it, is a different thing wearing the same label.",
        { key: "Classify by what an error would cost, match the safeguards to that risk — no fewer and no more — and ask first whether the task is one Claude can do at all, or one only the person can do." }
      ]},
    { h: "High-risk and prohibited uses",
      body: [
        "The Anthropic Usage Policy sorts some uses into two categories that override ordinary judgment about safeguards. Knowing which category a proposal falls into settles the classification before anyone debates efficiency or consistency.",
        "High-risk uses are advice or decisions with significant consequences for individuals, in areas the policy lists such as legal, medical, finance, credit, insurance, housing, employment, and education and credentials. They can proceed, but only when a qualified person meaningfully reviews each individual result, with the authority to change it, before it is delivered or takes effect, and the people affected are clearly told that AI was used. The word that does the work is <em>each</em>. A monthly spot-check of rejections, or reviewing one essay in ten, means most decisions reach people with no qualified review at all. An appeal route afterwards is not review either: it puts the burden on the person already harmed. Consistency is not a substitute — applying the same criteria to everyone tirelessly is exactly what makes an unreviewed error systematic.",
        "Prohibited uses cannot be rescued. Using emotion recognition to infer a person's emotions, except for medical or safety reasons, and assigning scores or ratings to individuals based on their trustworthiness or social behavior without notification or their consent are examples. That the source posts are public, that a recruiter looks over each score, or that the output is labeled as an AI estimate changes nothing: a reviewer does not change what the use is.",
        { table: [["Category", "What it requires", "Typical wrong answer"], ["High-risk decision about a person", "Qualified review of every result, with authority to change it, before it takes effect; tell affected people AI was used", "Sampling, after-the-fact appeals, or 'it is more consistent'"], ["Prohibited use", "Do not proceed; no safeguard makes it appropriate", "Add a reviewer, a label, or point out the data is public"]] },
        { key: "Check the Usage Policy first. A high-risk use needs a qualified person on every individual decision; a prohibited use cannot be made appropriate by adding safeguards." }
      ]},
    { h: "Trusting third-party Skills and connectors",
      body:[
        "A Skill can contain scripts and instructions that run in Claude's code environment; a connector grants standing access to an outside account. Both extend what Claude can reach, and both deserve the scrutiny you would give any software someone else wrote.",
        { list:[
          "Prefer Skills and connectors your organization has provisioned or approved.",
          "Before enabling one from a less-trusted source — including a colleague's — look at what it bundles: scripts, dependencies, and any instruction to contact outside services.",
          "Connect accounts with the narrowest scope that does the job.",
          "Remove what you no longer use."
        ]},
        { key: "A Skill or connector is a <strong>trust decision</strong>, not just a feature toggle. Untrusted ones can carry hidden instructions or send data somewhere it should not go." },
        "A connector acts with the access of the credential behind it — usually the person who connected it. If your Drive access still includes a shared drive from a previous role, the connector can reach that too. Two habits contain this: point Claude at the specific files a task needs rather than asking it to search everything you can reach, and ask for access you no longer need for your role to be removed, which fixes the exposure at its source. Choosing to allow a connector's actions always, without asking each time, removes a checkpoint without narrowing anything.",
        "The same logic defeats a tempting shortcut for shared connectors. Configuring one with an administrator's credential and then adding an instruction to answer only about the person asking leaves every user with the administrator's reach; an instruction, a request to colleagues, or a quarterly log review restricts nothing in the moment. The control is a credential scoped to what the users are allowed to see. And connectors are not read-only: many can create, modify and delete data, so turning off the write tools a task does not need is part of narrowing scope.",
        { key: "Enforce access with the credential and the sharing settings, never with an instruction. A connector can reach whatever its credential can, including what the task never needed." }
      ]},
    { h: "Appropriate and inappropriate use",
      body:[
        "Identifying suitable use cases and applying data rules are separate skills. Both are tested, and they fail differently — one produces poor results, the other produces incidents.",
        { table:[
          ["Suitable", "Needs care or escalation"],
          ["Drafting, summarizing, reformatting", "Decisions affecting someone's access or entitlement"],
          ["Exploring options and structuring thinking", "Anything regulated or legally binding"],
          ["Analyzing data you are cleared to use", "Regulated personal data without redaction"],
          ["First-pass research you will verify", "Work you cannot competently review"]
        ]},
        { key: "Never automate work you could not <strong>competently review</strong>. If you cannot tell whether the output is right, you cannot be accountable for it." },
        "Disclosure expectations vary by organization, client, and sector, and some contexts have regulatory requirements. There is no universal rule — which is itself the answer to questions phrased as though there were. Disclosure matters most where the reader's assessment depends on who they think produced the work; it matters least where the tool's involvement is incidental."
      ]},
    { h: "Accountability and disclosure",
      body:[
        "There is a persistent intuition that using a tool divides responsibility — that if the model produced the error, the error is partly the model's. It is worth being clear that nothing about accountability moves. You chose to use it, chose what to send, and chose to put your name on what came back.",
        { key: "The tool changes <strong>how work is produced, not who is accountable for it</strong>. Accuracy, appropriateness, compliance, and the decision to act all remain yours." },
        { key: "The constant is <strong>review before sending</strong>. Blanket concealment and blanket disclaimers both substitute a reflex for the judgment the situation needs." },
        { why:{ q: "Why is ethics a separate question from policy?", a: "Policy tells you what is permitted; it cannot anticipate everything. Bias in a shortlist, a summary that flattens a dissenting view, output that affects someone who never consented to AI involvement — these may be entirely within policy and still wrong. The objective asks you to notice the cases where compliance and good judgment come apart, which is precisely where a rulebook stops helping." } },
        "Some ethical lines need no policy clause to be clear. Generating words and attributing them to a real person who did not say them — a colleague, a customer testimonial — misrepresents that person, however closely the text matches their known views. Presenting invented testimonials from invented customers as real misleads every reader about who said what. Labeling such text as illustrative tends not to survive reuse, and asking the person for approval afterwards does not undo what was published in the meantime. Declining is the answer, and it is your judgment to make, not the model's.",
        "Hiring and similar selection decisions carry a further risk: output that relies on protected characteristics, or on proxies for them such as age or home address, invites discriminatory decisions even when the request sounds like neutral prediction. A ranking that silently becomes the final shortlist removes the human judgment that would catch it.",
        { warn: "Accurate content does not make a false attribution honest, and a neutral-sounding prediction built on age or address is still selection on protected characteristics." }
      ]},
    { h: "Review as a governance control",
      body:[
        "Review is not only a quality habit; it is a governance control. When Claude output is treated as authoritative and fed straight into decisions — hiring shortlists, entitlement changes, customer commitments — errors move with no checkpoint. Accountability also becomes hard to reconstruct afterwards, because nobody can say who accepted the claim.",
        { key: "Unreviewed authoritative use means errors enter decisions with <strong>no checkpoint</strong>. Fluent phrasing makes that worse by discouraging the scrutiny the content needs." },
        { exam: "Treating Claude output as authoritative without review risks three things at once: errors propagating into decisions with no checkpoint, unclear accountability after the fact, and confident phrasing that suppresses skepticism. The model refusing to answer is not the failure mode — the model answering fluently is." },
        "The practical test is simple. If someone will act on this output — send it to a customer, approve a payment, publish a policy summary — name who reviews it and what they check. If nobody can answer that, you do not have a workflow; you have an ungoverned shortcut.",
        { table:[
          ["Use of output", "Governance implication"],
          ["Private brainstorm, discarded", "Low — still don't paste restricted data"],
          ["Draft for a human who will rewrite", "Review is the checkpoint"],
          ["Shared as 'the answer' with no check", "No checkpoint; accountability murky"],
          ["Triggers an irreversible action", "Human decision required before action"]
        ]},
        { warn: "A disclaimer in the prompt ('Claude may be wrong') is not a checkpoint. Checkpoints are people or process steps that can stop the work before it counts." }
      ]},
    { h: "When the policy is silent",
      body:[
        "Every policy has gaps: anonymized data, third-party material under NDA, content that is public but sensitive in aggregate.",
        { key: "A gap means <strong>ask, don't improvise</strong>. Note the gap, name who could resolve it, and record the answer so the next person doesn't re-litigate it." },
        { warn: "Guidance consulted once at onboarding is not recalled months later under deadline pressure. Put it where the decision happens — in the workspace, the template, the project instructions." },
        "Improvising in a gap feels like pragmatism and reads as policy failure later. The person who asked and recorded an answer has created organizational memory; the person who guessed has created a precedent nobody can defend.",
        { key: "Record three things: the <strong>gap</strong>, who can resolve it, and the <strong>answer</strong>. That is how a silent policy becomes a usable one." },
        "Asking does not mean stopping. Silence in a policy is not permission, but it is rarely a total vacuum either: the rules that already govern comparable situations usually apply. If nothing addresses pasting customer data into an AI tool, the standard for sending customer data to any external service still holds. Apply that standard, and raise the gap so it gets answered. Treating silence as permission, refusing every unlisted action until the policy is rewritten, asking a colleague whether they have done it before, or asking Claude whether the data is sensitive are all ways of not applying a standard.",
        "The same thinking shapes guidance that works. A rule has to apply to cases nobody anticipated, so it needs a principle, worked examples that show how the principle applies, and a named person to ask when a case is unclear. Exhaustive lists of prohibited data types go stale and imply that anything unlisted is fine; requiring approval for every use stops the work; a bare principle, or leaving everything to individual judgment, leaves people guessing — which is what the guidance existed to prevent.",
        { key: "In a gap, apply the standard for comparable situations and raise it. When writing guidance, give a principle, worked examples, and a named contact." }
      ]},
    { h: "Policy gap or training gap",
      body:[
        "When usage drifts from what the organization intends — client data pasted into personal accounts, unreviewed drafts sent externally, AI involvement undisclosed where it should have been — the corrective action depends on why it happened. Two causes look alike from the outside and need different fixes.",
        { table:[
          ["", "Policy gap", "Training gap"],
          ["What is true", "The policy does not address the situation, or is ambiguous", "The policy is clear; people do not know it or do not apply it"],
          ["Telltale sign", "Careful people reach different conclusions", "The rule exists, but behavior ignores it"],
          ["Corrective action", "Clarify or extend the policy, then communicate it", "Train, and put guidance where the work happens"]
        ]},
        { key: "Diagnose before correcting: a <strong>policy gap</strong> is fixed by changing the policy; a <strong>training gap</strong> by changing what people know and where guidance sits. Retraining people on a policy that is silent fixes nothing." },
        "Two other patterns belong in the same review. <strong>Diligence lapses</strong> are failures to take the care the policy already expects — skipping verification, sending without review, not disclosing AI involvement where disclosure is required. <strong>Ethical risks</strong> can sit inside policy: a screening summary that systematically favors one group, or AI-written content presented to people who would reasonably expect a person wrote it. Both call for corrective action even when no rule was technically broken.",
        { exam: "Several teams handle the same sensitive situation differently and each believes it is following policy → a policy gap. One team ignores a rule everyone else follows → a training gap. The answer that rewrites the policy for the second case, or retrains people for the first, is the distractor." },
        "Some noncompliance is neither a policy gap nor a training gap. When people know a clear rule and still work around it, ask what makes the approved route painful or unavailable. An approved tool that is slow, an approved workspace with no fallback when it goes down, a team whose seat requests are still pending, a redaction step tedious enough that people skip it — each produces breaches that retraining and rewriting will not touch. The correction is to fix the route — add seats, set a sanctioned fallback, give people a quick approved way to comply, check at the point of sending — and then hold people to the existing rule.",
        { table: [["Finding", "Cause", "Corrective action"], ["Rule is clear and known; approved route is slow or tedious", "Friction-driven lapse", "Remove the friction, add a check where work leaves, enforce the rule"], ["Approved route unavailable (outage, no seat)", "Access or process gap", "Provide the sanctioned path first, then follow up on continued workarounds"]] },
        { key: "Before treating noncompliance as a people problem, check whether the approved path is actually usable. Staff without a seat cannot comply however well they know the rule." }
      ]}
  ],
  confusions:[
    { a: "Removing names", b: "Anonymization", split: "Records often remain re-identifiable from the remaining fields." },
    { a: "Instructing the model not to retain data", b: "A policy control", split: "An instruction is not a control. The data was still sent." },
    { a: "Permitted by policy", b: "Appropriate to do", split: "Compliance and judgment can come apart; ethics is a separate objective." },
    { a: "Per-tool approval", b: "Per-deployment approval", split: "The same model may be approved in one environment and not another." },
    { a: "Incognito chat", b: "Organization retention waived", split: "Incognito keeps work out of personal history; on Team/Enterprise, org retention and export still apply." },
    { a: "Policy gap", b: "Training gap", split: "The rule is missing or ambiguous versus the rule is clear and not followed." },
    { a: "Restricted Project", b: "De-identified upload", split: "Controls who sees the results versus controls what was disclosed." }
  ],
  checks:[
    { q:"Policy permits AI analysis only on de-identified data. What happens before the upload, and why don't incognito or a restricted Project satisfy it?",
      a:"De-identify before uploading: remove direct identifiers, replace them with codes, screen free-text fields, upload only the columns needed, and set memory controls to match. Incognito controls history and memory, and a restricted Project controls who sees the results — neither changes what was disclosed, and disclosure happens at upload." },
    { q:"A team wants Claude to analyze exported customer feedback. Classify it — appropriate, with safeguards, or inappropriate — and name the safeguards.",
      a:"With safeguards: de-identify the feedback first, require human review of conclusions before anyone acts on them, and restrict the connector's scope to the export. Document why, weighing fit for the tool, whether it delegates a decision a person must own, trust in third-party Skills or connectors, and the Usage Policy and org rules. 'Be careful' is not a safeguard." },
    { q:"Teams handle the same situation differently, each believing it follows policy. Policy gap or training gap?",
      a:"Policy gap. When careful people reach different conclusions, the rule is missing or ambiguous, so clarify or extend the policy and communicate it. Retraining people on a silent policy fixes nothing; a training gap is when the rule is clear and one team ignores it." },
    { q:"A colleague wants to upload customer records. What decides whether that is acceptable?",
      a:"Organization policy: whether this specific deployment (environment and plan) is approved for this class of data — not whether it feels acceptable, and not 'we already use Claude'. Where protection is required, redact or anonymize regulated identifiers before upload; if policy is silent, ask and record the answer rather than improvise." },
    { q:"Why is 'tell Claude not to retain it' not a valid safeguard — and how is that related to data retention?",
      a:"Because the instruction is read by the system you have already sent the data to — the disclosure has happened, so it is a request, not a control. Data retention is set by the plan, organization settings and written policy, not by a prompt or a chat mode, so an instruction never satisfies a retention requirement." },
    { q:"An Enterprise user uses an incognito chat. What does that change, and what does it not change?",
      a:"It keeps the chat out of her personal history and memory, and out of searches of past conversations. It does not waive organization governance: on Team and Enterprise plans, organization retention and export policies still apply — and it does not change what she disclosed." },
    { q:"What is the governance risk of treating Claude output as authoritative without review?",
      a:"Errors enter decisions with no checkpoint; accountability becomes murky because nobody can say who accepted the claim; and fluent, confident phrasing discourages the scrutiny the content needs. Anything someone will act on needs a named reviewer and a defined check — a disclaimer in the prompt is not a checkpoint." }
  ]
},

{ exam: "CCAO-F", d: "a5", mins: 28,
  big: "Match the capability, the model and the context strategy to the task. All three are tested, and the reasoning is the same: capability you don't need is cost you don't need.",
  sections:[
    { h: "Product features",
      body:[
        "Recognizing what each capability is for matters as much as prompting well, and many tasks need a combination of them. The trap is treating every feature as a way to 'try harder' — Research mode is not a longer prompt, and an Artifact is not a flashier chat reply.",
        { table:[
          ["Feature", "Use it for", "When not to use"],
          ["Chat", "Quick questions, iteration, exploration", "Same background pasted every session"],
          ["Projects", "Recurring work needing the same instructions and knowledge each time", "One-off questions with no standing context"],
          ["Artifacts", "Documents and code you will keep, revise, or share", "Short answers and rapid back-and-forth"],
          ["Research mode", "Questions needing multi-source gathering before an answer", "Tasks that only need reasoning over what you already provided"],
          ["Code-executed analysis", "Calculations, data files, charts — anything that must be exact", "Qualitative reading and writing"],
          ["Skills", "A repeatable procedure or house-format document, done the same way each time", "A one-off request with no standard method"],
          ["Connectors", "Pulling in live content from sources such as Drive or Gmail", "When a static upload or paste already has what you need"],
          ["Memory", "Carrying preferences and working context across conversations", "Sensitive or unrelated work that should not carry over"]
        ]},
        { key: "Pick the <strong>combination</strong> the task needs. A monthly sales review might be a Project (standing context) with a connector (live data), code-executed analysis (exact totals) and a Skill (the house slide format)." },
        "Artifacts versus a normal chat reply is a durability choice, not a quality one. Inline is fine for a short answer you will skim and discard; an Artifact stays as a revisable object when you will keep editing, share, or return to the work.",
        { key: "<strong>Artifacts</strong> are for durable documents and code you will keep, revise, or share. Inline replies are for short answers and iteration." },
        "Research mode has a failure mode that looks like success: the model answers from what it already knows without gathering sources. A polished 'current' briefing with no evidence of search is the symptom — wrong feature behaviour, or Research not actually running, not a prompting problem.",
        { key: "<strong>Research mode</strong> is for multi-source gathering before answering — not a synonym for 'try harder' on a normal prompt." },
        { key: "<strong>Projects</strong> are the answer whenever a scenario describes repeatedly pasting the same background. Instructions and knowledge sources load every time without anyone remembering." },
        "It helps to know what Research actually does. It works agentically: it plans and runs several searches that build on one another, across the web and your connected sources, then compiles a report with citations you can check. That is what separates it from a chat that answers from what the model already knows, and from a chat that only reads the documents you uploaded.",
        "That depth costs time and usage — a Research run can take minutes. A single fact on one page, such as a published opening time or yesterday's exchange rate, is a one- or two-search lookup that a regular chat with web search handles quickly. Keep Research for broad gathering across many sources, or for combining connected sources with public ones into a synthesis.",
        { key: "Web search for a quick lookup; Research for many searches that build on each other and end in a cited report. Turning Research on for everything burns minutes and usage on simple answers." }
      ]},
    { h: "Matching feature to recurring work",
      body:[
        "The practical split is how often the same context returns. Chat is enough for a genuine one-off. The moment you paste the same curriculum, brand guide, or policy paragraph into every new conversation, you are doing configuration by hand — which is what Projects remove.",
        { key: "A Project loads <strong>instructions plus knowledge</strong> into every session. Recurring context belongs there; today's specific request stays in the prompt." },
        "Connectors are the live half of standing context. An uploaded PDF is a snapshot; a connector pulls what that account can currently reach. Prefer a connector when the source changes often enough that a static upload would go stale; prefer an upload when you want a fixed reference.",
        { warn: "A connector is a standing grant to whatever that account can reach, not a one-time paste of one file. Scope the account before you treat it as convenience." },
        { why:{ q: "Why isn't Chat enough if you are careful about pasting context?", a: "Because careful pasting depends on memory under deadline pressure. Miss one paragraph and the output is subtly wrong. A Project removes that memory requirement." } },
        "A procedure that applies across many Projects is a different problem from standing context inside one. Pasting a house procedure into the instructions of a dozen Projects works on day one, then every change has to be made by hand a dozen times and the copies drift. Packaged as a custom Skill and shared with colleagues, the procedure is maintained in one place, applies wherever the task comes up, and recipients get each update on their next use.",
        { key: "Same context for one workstream → Project instructions. Same procedure across many workstreams → one shared Skill, maintained centrally." }
      ]},
    { h: "Artifact or created file",
      body: [
        "Claude can produce output in two durable forms, and they answer different needs. An artifact is a live object shown beside the chat — a document, a page, or a small interactive tool you can click through, revise in place and share. File creation produces an actual file — a Word document, a PowerPoint deck, a PDF — in the format someone else requires. Pair file creation with code-executed analysis when the file must carry exact figures: code computes them from the full data, and file creation puts them into the required template.",
        { table: [["Need", "Lean toward"], ["Something people interact with, such as a calculator or a choice tool", "Artifact"], ["A required document format, such as a template or an approved deck", "File creation"], ["A fixed deliverable that must not change and must leave the organization", "File creation, sent through the usual channel"], ["Exact figures from a large dataset, inside a document", "Code-executed analysis plus file creation"]] },
        "Sharing is where the difference bites. An artifact is private until you share it, and a shared artifact stays editable: anyone with edit access can still change it after you hand it over. On Team and Enterprise plans, an organization owner decides whether artifacts can be shared outside the organization at all. A created file is fixed once produced and travels like any other attachment, which is what a filed record needs. A screenshot of an artifact is neither the interactive tool nor the required document.",
        "An artifact that pulls data from a connected app runs on each viewer's own connections, not the author's, apart from a few live-sharing exceptions. Sharing it does not share your connection, so colleagues who have not connected the same app see errors rather than data; the fix is for them to connect it, not to change their access level to the artifact.",
        { key: "Interactive and revisable → artifact. Fixed, formatted, or leaving the organization → created file." },
        { warn: "A shared artifact that uses connectors works only for viewers who have connected the same app themselves." }
      ]},
    { h: "Model tiers",
      body:[
        "Tier choice is where cost and capability trade against each other. A task a faster model handles well does not get better on a more capable model — it just costs more and takes longer, every run.",
        { key: "Choose the <strong>cheapest tier that clears your quality bar</strong>, verified against examples of your actual work rather than assumed." },
        "Verification is a short walkthrough. Take three to five real examples — last week's replies, short classifications, a typical briefing. Run the cheaper tier first; escalate only where it fails the bar you actually use.",
        { table:[
          ["Tier", "Suits"],
          ["Haiku", "High volume, short, straightforward — speed and cost matter most"],
          ["Sonnet", "Everyday balanced work"],
          ["Opus", "Hard reasoning where accuracy outweighs speed and cost"]
        ]},
        "The verify-on-your-examples walkthrough is what makes the choice defensible later: you can show which real cases cleared the cheaper bar and which ones needed the step up — and say why each rejected alternative was worse for this task, not just why the chosen one was good.",
        { exam: "High volume of short customer-reply drafts where speed and cost matter more than deep reasoning → the faster, lower-cost model. Defaulting to the most capable model for everything wastes cost and time on every call." },
        { warn: "Defaulting either way is a non-decision. Opus everywhere overpays; Haiku everywhere fails on hard work. Always verify on your examples." },
        "When a cheaper tier makes more mistakes, the decision is a comparison of two costs, not a contest of accuracy percentages. Price the errors: an error caught downstream is not free, because the person who catches and fixes it is spending time. Multiply the extra errors by the time each one takes to fix and weigh that against the tier's price difference. An accuracy gap on its own tells you nothing until it is costed.",
        "Stakes, not length, set the tier. A two-hundred-word public statement read by customers and regulators carries more risk than a long routine summary, so shortness is not an argument for the fast model. And a stronger setting never replaces the human review the situation requires — a top-tier draft still goes through the sign-off the organization mandates.",
        { key: "Cost the errors, including the human time to catch them, and set the tier by stakes rather than by how short the task is." }
      ]},
    { h: "Effort, speed, and cost",
      body:[
        "Alongside the model tier, Claude offers effort levels: how much thinking it puts into a response before answering. More effort can help on genuinely hard problems — multi-step analysis, tricky reasoning, careful review — and costs time and more of your usage on everything else.",
        { key: "Tier and effort are two dials on the same trade: <strong>quality against speed and cost</strong>. Raise them for hard, high-stakes work; lower them when the task is routine and the volume is high." },
        "Neither dial fixes a problem that is not about reasoning. If output cites a retired document, the knowledge source is stale; if it ignores your format, the instructions are unclear; if it uses another client's terminology, memory has crossed workstreams. A more capable model with more effort produces the same wrong answer more thoroughly.",
        { exam: "Items test judgment, not published figures — you will not be asked for prices, context-window sizes or rate limits. Expect instead to defend why the faster option is right for a routine task, or why a hard, consequential one earns the more capable model." },
        { why:{ q: "Why is 'switch to a better model and raise the effort' so often the wrong first move?", a: "Because it changes reasoning quality, and most output problems are not reasoning problems. Stale knowledge, unclear instructions and polluted memory survive any model change. Diagnose which layer is responsible first; raise tier or effort when the evidence shows the task genuinely needs more capability." } },
        "Effort and model are separate settings, both in the model menu next to the send button: choosing a stronger model is not the same as asking for more effort. Both can be changed at any point in a conversation and apply from the next reply, so a chat that started on light brainstorming can move to a stronger model and higher effort for a demanding analysis without restarting and losing the context you built. Wording in the prompt — 'think very hard' — does not change the effort setting; the setting does.",
        "On some of the newest models thinking is always on and cannot be switched off. There, effort is the remaining lever: lowering it to Low or Medium reduces how much thinking each reply uses, which is what makes routine replies faster.",
        { table: [["Effort", "Suits"], ["Low or Medium", "Routine work; stretches usage further"], ["High", "Most work: the best balance of quality and speed"], ["Max", "The hardest, correctness-critical work; expect slower replies"]] },
        { warn: "More effort improves thoroughness; no setting guarantees a correct answer, so it never justifies lighter review." },
        "The evidence that a task needs more capability comes from checking the prompt first. Find each rule the output broke in what you wrote. If a rule is missing, ambiguous or buried, that is a prompt gap: state it or restate it, and rerun on the same setting. If every rule is there and clearly stated, and the output still breaks rules that depend on one another (a budget split where the total is fixed, each line has a cap and two lines must rise or fall together), the task needs multi-step reasoning the setting is not supplying. That is most likely on the fastest model at Low effort.",
        { table: [["What you find", "What it points to", "Next step"], ["A broken rule is missing, ambiguous or buried in the prompt", "A prompt gap", "State or restate the rule; keep the setting"], ["Every rule is clearly stated, yet the output breaks rules that interact", "A reasoning limit", "Raise effort or the model tier, then check the output against each rule"]] },
        { key: "Restating fixes a rule Claude could not see. It does not fix rules Claude saw and could not satisfy together; that is the evidence that justifies more effort or a stronger model." }
      ]},
    { h: "Context and memory",
      body:[
        "Long or multi-session work raises a practical question: when to restart, summarize, persist to a Project, or rely on memory.",
        "The <strong>context window</strong> is everything the model can consider at once. It <strong>spans</strong> the conversation so far, attached documents, and the response being written — not only the last user message. A larger window does not make the model smarter; it delays how soon you must summarize or restart.",
        { key: "The context window <strong>spans</strong> conversation history, attachments, and the answer being generated. Capacity is shared across all of them." },
        { key: "A bigger context window buys <strong>more material per request</strong>, not better reasoning. You pay for what you actually send, so filling a large window on every call is a real cost." },
        "Dumping every related file because the window is large wastes money and often hurts retrieval of what mattered. Prefer the smallest set that still does the job. Pay-for-what-you-send is the Associate version of capacity discipline: a bigger window is permission to include more when needed, not an obligation to fill it.",
        "Because the window is large, it is rarely the real explanation for a failure on a short input. A single page is a small fraction of any current window. When someone blames window size for a problem with one page of input, the diagnosis is almost certainly wrong, and accepting it sends troubleshooting in the wrong direction."
      ]},
    { h: "When to restart vs persist",
      body:[
        "Saturation shows up as vaguer answers that ignore earlier detail. The fix is a fresh conversation with the essentials restated, not a plea to try harder in the same overloaded thread.",
        { key: "The symptom of a saturated conversation is <strong>vaguer answers that ignore detail you gave earlier</strong>. The fix is a fresh conversation with the essentials restated, not a plea to try harder." },
        { warn: "Re-pasting the whole history into the new conversation recreates the problem immediately. Restate only what still matters." },
        "Persist versus paste: standing context belongs in a Project so a restart is not starting from zero; paste is for this session's specifics. Mixing those up forces endless re-pasting or pollutes the Project with one-offs.",
        { key: "Information you need <strong>every time</strong> belongs in a Project's instructions or knowledge, not pasted into each conversation." },
        { table:[
          ["Situation", "Best move"],
          ["Thread has gone vague after a long session", "Restart, restating only the essentials"],
          ["Long thread whose conclusions you still need", "Ask for a summary, then continue from it in a fresh chat"],
          ["Context you will need on every future run", "Persist it to a Project's instructions or knowledge"],
          ["Personal preferences and working style", "Let memory carry them — and review what it keeps"]
        ]},
        "Saturation has a recognizable set of symptoms, all of them about earlier content losing weight: instructions given early stop being followed, answers turn general where they were specific, and corrections you made earlier start reappearing. Responses arriving more slowly is not a reliable sign.",
        "The same restart fixes a conversation contaminated by its own early mistakes. If Claude built tables and narrative on a wrong assumption, that flawed work stays in context, and each correction competes with it — the error keeps leaking back. Start a new chat with a brief that states the corrected facts and the outputs you need, so the corrected version is the only context.",
        "Prevention is mostly structure. One conversation used for all your work accumulates unrelated material that competes with whatever is current; separate conversations per piece of work keep each focused, with standing context in a Project rather than in history.",
        "Long chats can also be summarized automatically to make room for new content, and a summary can compress or restate early detail differently. For multi-session work where early decisions — definitions, scope, exact scores — must hold, do not rely on one long chat or on memory. Keep a decisions log in the Project's knowledge, update it at the end of each session after checking it, and start each new chat from it.",
        { key: "Pin what must not drift in a Project file you control, and start fresh chats from it." }
      ]},
    { h: "Keeping memory accurate",
      body:[
        "Memory is useful only while what it holds is accurate and relevant. It accumulates quietly, so it needs the same occasional review as any other configuration.",
        { list:[
          "Review saved memories and correct or delete anything outdated or wrong.",
          "Keep separate workstreams in separate Projects, each with its own memory.",
          "Use a memory-off or incognito chat for work that should not carry into later conversations.",
          "When output picks up details from an unrelated client or project, suspect memory before the prompt."
        ]},
        { key: "Memory quality is maintained through <strong>review, edits, deletions, and incognito chats</strong>. Left alone, it carries stale or cross-client details into work they do not belong in." },
        "Memory keeps useful context about you and your work — your role, your projects, your preferences — so new chats start informed. It is kept as short topics Claude writes as you chat, not a word-for-word archive of past chats, and it is not a document store: reference material belongs in Project knowledge, and exact records such as scores or definitions belong in a file you control.",
        "Memory is also independent of the chats it came from. Deleting a chat does not remove memories already created from it; to change what is remembered, edit or delete the entries in your memory settings, or tell Claude to forget them.",
        "Memory is personal. It is built from your own chats and managed in your own settings, so a preference one teammate has taught Claude is not a rule for anyone else. A rule the whole team must follow belongs in the Project's instructions, where everyone's chats start from it.",
        "Projects also scope chat search. Inside a Project, Claude searches only that Project's chats; a chat outside any Project is found from a chat outside Projects, not from inside one.",
        "Incognito is the narrowest control for a single chat that must not touch memory in either direction: it starts without drawing on your existing memory, is not saved to history or memory, and leaves your stored memory intact. That suits a demo or a one-off sensitive question. It does not suit work you want to reopen, because an incognito chat cannot be reopened once closed — for that, switch memory off for the chat before the first message. Incognito chats are available only outside Projects, and incognito changes nothing about what data policy allows you to share.",
        { key: "Memory is personal, condensed and independent of chat deletion. Fix it by editing entries; scope it with Projects; bypass it for one chat with incognito." }
      ]},
    { h: "Choosing under constraints",
      body:[
        "When constraints pile up, walk them in order. Volume → fast tier. Ambiguity plus costly errors → capable tier (verified on your examples). Recurring background → Project. Keep or share → Artifact. Current multi-source gather → Research mode; standing live access → connector.",
        { table:[
          ["Constraint", "Lean toward"],
          ["High volume, short, clear criteria", "Faster, lower-cost tier"],
          ["Ambiguous task, costly if wrong", "More capable tier (after verifying on real examples)"],
          ["Same instructions and knowledge every week", "Project"],
          ["Document or code to keep, revise, or share", "Artifact"],
          ["Need current multi-source public information", "Research mode"],
          ["Answers gone vague mid-thread", "Fresh chat; restate essentials only"]
        ]},
        { key: "Match <strong>feature and tier to the constraint that bites</strong>. Defaulting to Opus or always Haiku is a non-decision; so is opening Research mode when the sources are already in the prompt." },
        { exam: "Competitor briefing needing current public sources → Research mode. Five thousand short classifications a day → fast tier. Same curriculum every week → Project, not Chat with careful pasting." }
      ]},
    { h: "When a feature does not fire",
      body:[
        "Research mode, Skills, connectors and similar features share a troubleshooting pattern: verify the feature's own prerequisites before treating the failure as a prompt problem. Rewriting the question is wasted effort if the underlying switch is off.",
        { table:[
          ["Symptom", "Check first"],
          ["Research on, but no web search happened", "Whether web search is enabled — Research needs it"],
          ["Custom Skill never used", "Code execution + file creation; skill toggled for the user"],
          ["Connector returns nothing useful", "Account scope, permissions, and whether the source is connected"],
          ["Feature works for others, not you", "Your settings and toggles, not the shared prompt"]
        ]},
        { key: "Troubleshoot features by checking their <strong>prerequisites and settings</strong> before rewriting the prompt or changing model tier." },
        { exam: "A user turned on Research for a question that needs current information, but Claude answered without searching. Check whether web search is turned on — Research depends on it. Model capability and Project membership do not substitute for that prerequisite." },
        "A second family of silent failures comes from what a feature actually passes to Claude. These produce no error; the output is simply incomplete.",
        { table: [["Symptom", "What is happening"], ["Research report cites only web pages, though a connector is enabled", "On the mobile app Research searches only the web; rerun from the web app or desktop, where it can use connected sources"], ["List from Drive documents misses what appears only in embedded photos", "The Drive connector passes document text, not embedded images; upload the photos as image files"], ["Shared artifact shows an error for some colleagues", "It runs on each viewer's own connections; they need to connect the app"]] },
        { key: "Know what each feature hands to Claude. A stronger model, more effort or 'look harder' cannot see input that never arrived." }
      ]}
  ],
  confusions:[
    { a: "Chat", b: "Projects", split: "One-off versus recurring work with persistent instructions and knowledge." },
    { a: "Bigger context window", b: "Better answers", split: "Capacity, not quality. It delays saturation rather than preventing it." },
    { a: "Most capable model", b: "Right model", split: "Capability you don't need is cost and latency you don't need." },
    { a: "Research mode", b: "A longer prompt", split: "Research gathers multi-source evidence; a longer prompt only restates what you already have." },
    { a: "Artifact", b: "Project knowledge", split: "Artifact is durable output you keep; Project knowledge is standing input loaded every session." },
    { a: "Higher tier or effort", b: "A configuration fix", split: "More reasoning versus current knowledge, clear instructions and clean memory — the second is usually what's missing." },
    { a: "Feature off or misconfigured", b: "Model got worse", split: "Prerequisites (web search, Skills settings) fail independently of model quality." },
    { a: "Inline reasoning about numbers", b: "Code-executed analysis", split: "Plausible figures versus calculated ones you can inspect." }
  ],
  checks:[
    { q:"Which combination of capabilities fits a monthly sales review with live data, exact totals and a house slide format?",
      a:"A Project for the standing instructions and context, a connector for the live sales data, code-executed analysis for the exact totals, and a Skill for the house slide format. Each covers a different need, so the task gets a combination rather than one feature." },
    { q:"When is the faster, lower-cost option the right choice — and how do you defend it?",
      a:"When the work is high volume, short and straightforward with clear criteria, and speed and cost matter more than deep reasoning. Defend it by running three to five real examples on the cheaper tier and showing they clear your actual quality bar — and say why the more capable tier would only add cost and latency." },
    { q:"Output has started using another client's terminology. Which layer do you check, and what do you do?",
      a:"Accumulated memory — another workstream's terminology is memory's signature, not a prompt or model problem. Review and delete the stray memories, and keep each client in its own Project so memory stays scoped; use memory-off or incognito chats for work that shouldn't carry over." },
    { q:"Competitor briefing needs current public sources. Which feature, and why not a longer prompt?",
      a:"Research mode, because the briefing needs multi-source gathering of current information before answering. A longer prompt only restates what you already have — it cannot fetch new evidence, so the answer would come from what the model already knows." },
    { q:"Five thousand short classifications a day for a dashboard. Which tier, and why?",
      a:"The faster, lower-cost tier (Haiku), verified on a few real examples. The work is high volume, short and has clear criteria, so a more capable model would not improve it — it would just cost more and take longer on each of 5,000 daily calls." },
    { q:"Same curriculum every week — Chat with careful pasting, or a Project?",
      a:"A Project. Its instructions and knowledge load every session, so nobody has to remember to paste. Careful pasting depends on memory under deadline pressure — miss one paragraph and the output is subtly wrong. The curriculum goes in the Project; that week's specific request stays in the prompt." },
    { q:"What does the context window span, and why does filling it on every call cost?",
      a:"The conversation so far, attached documents, and the response being written — all sharing one capacity. You pay for what you send, so filling it on every call costs on every request, and dumping extra files often hurts retrieval of what mattered. A bigger window is capacity, not better reasoning." },
    { q:"Research is on, but Claude answered without searching. What do you verify before rewriting the question?",
      a:"Check that web search is enabled — Research depends on it. Verify the feature's prerequisites and settings first; rewriting the question, changing model tier or Project membership cannot substitute for a switch that is off." }
  ]
},

{ exam: "CCAR-P", d: "p1", mins: 34,
  big: "Integration is the heaviest Professional domain, at 21% of the exam. Its questions are about choosing mechanisms and finding the security, reliability and observability gaps in a design someone hands you.",
  sections:[
    { h: "Choosing the connection mechanism",
      body:[
        "Integration questions often look like capability questions and almost never are. All four mechanisms below can call the same tools and get the same work done, so asking which is more powerful leads nowhere. What separates them is who else needs these tools, who operates the thing in the middle, and what happens at the boundary when something fails.",
        { table:[
          ["Mechanism", "Fits", "Watch for"],
          ["MCP", "Reusable tools shared across several applications", "Server becomes a dependency to operate"],
          ["Direct API / SDK", "One application, tools used only there", "Duplication if a second app needs them"],
          ["CLI / subprocess", "Local automation, scripted pipelines", "Weak boundary; inherits ambient permissions"],
          ["Agent-to-agent", "Independently owned systems co-operating", "Error propagation and trust across the boundary"]
        ]},
        "The watch-for column is where the real cost sits. An MCP server shared across four teams is genuinely the right answer for reuse, and it is also a service somebody now has to run, version and keep available — which is a reasonable trade when several applications need the tools, and pure overhead when only one does.",
        { key: "The deciding question is <strong>reuse and ownership</strong>, not capability. Several applications needing the same tools, maintained independently, is the MCP case." },
        "Latency, security and statefulness sharpen the choice. A direct API call adds no extra hop and suits a tight latency budget. A CLI or subprocess is quick to build but inherits whatever permissions the calling process holds. Agent-to-agent handoff fits when another team's system owns its own state and policy and should be asked for an outcome rather than driven step by step — at the cost of a trust boundary where errors and untrusted content cross.",
        { exam: "Capability bloat is named explicitly as something to evaluate. An agent with eighteen tools where five would do is both a selection accuracy problem and a security surface." },
        "A hard requirement that customer data never leaves the network changes the question from <em>how do we call the API</em> to <em>where does the model run</em>. Running through <strong>Amazon Bedrock</strong> or <strong>Google-managed Claude on Google Cloud</strong> inside the organization's own cloud account keeps inference within that boundary and under its existing network controls, which is the usual answer to a residency or VPC requirement.",
        { key: "Where data may travel is an <strong>architectural constraint, decided first</strong> — it selects the deployment channel. Bolting <strong>redaction</strong> or field-level filtering onto a design that already ships raw records offsite is a patch, not a boundary." },
        "Before choosing any mechanism, ask whether the model decides anything. A fetch that always happens, always first, with the same arguments, is not a tool call at all: plain code makes it and passes the result into the prompt. Turning it into an MCP tool or a generic HTTP fetch adds a server, a model decision and a wider attack surface to something that was never optional.",
        "Once MCP is the answer, the transport is a second decision, and it is usually settled by where the server runs and who must reach it. A <strong>stdio</strong> server is a subprocess the client launches on the same host; it talks over standard streams and opens no network listener, which is exactly what a locked-down zone that forbids listening services allows. A <strong>remote</strong> server speaks Streamable HTTP, sits behind OAuth, and can be shared by several runtimes and teams at once.",
        { warn: "The Messages API MCP connector connects only to MCP servers that are publicly reachable over HTTP. It cannot launch or reach a local stdio process or a localhost address, whatever headers you add. A server that runs locally inside Claude Code has to be hosted remotely, or your own code has to act as the MCP client." },
        "Statefulness decides the mechanism too. Work that must commit or roll back together across several tool calls needs a component that holds the open state between them, and the current MCP revision has no connection-scoped session to lean on. The robust pattern names the state in every call: a begin tool returns a handle, and each later call passes it back. A stateless gateway that opens and auto-commits a connection per call cannot provide this however the model sequences its calls.",
        { key: "Fixed calls belong in code. For MCP, match transport to topology: stdio for one local consumer with no listener, remote HTTP with OAuth for shared or API-connector use. State that must survive across calls travels as an explicit handle." }
      ]},
    { h: "The integration boundary",
      body: [
        "When several teams build on the same model capability, the question stops being how each one calls the API and becomes where the cross-cutting concerns live. If every team integrates directly, each reimplements safety policy, logging, retry handling and version pinning, and those copies drift apart. A policy change then has to be made in every one of them, and nobody can say which version of which prompt is running where. Spend and rate-limit contention are manageable consequences; the multiplied governance surface is the structural problem.",
        "The fix is one boundary that encapsulates the capability, so an improvement made once reaches every consumer. What belongs behind it is whatever changes independently of the callers:",
        { list: ["Model identity and version, so a model change or a pin is one edit, not a hunt through services.", "Prompt construction, versioned with the code rather than copied into each caller.", "Retry, backoff, timeout and rate-limit handling, applied consistently.", "Validation of output against the contract, and the policy checks every caller must pass.", "Telemetry: tokens, latency and model version emitted from the boundary, not scattered into business logic."] },
        "What stays with the calling service is the product decision: whether a given case warrants a model call at all.",
        "The boundary publishes a contract, and the contract is the interface, not the implementation. Consumers need stable error codes and their meanings, latency expectations and timeout behavior, the output schema, and a versioning policy for changing it. The internal prompt text is deliberately not part of it: expose it and consumers start depending on it, which removes your freedom to improve it.",
        { why: { q: "Why not simply mandate the shared gateway?", a: "Because the controls are the requirement and the gateway is only one way to deliver them. Shared infrastructure is adopted when it is easier than integrating directly and stays out of the way; a layer that adds friction gets routed around whatever the mandate says, and every exemption granted to quiet an objection becomes an ungoverned integration. When a team's latency budget genuinely cannot absorb another network hop, measure it, and if it does not fit, ship the same policy, logging and pinning as a library they link in-process. That answers the objection without giving up the controls." } },
        { key: "Put model version, prompt assembly, resilience policy, validation and telemetry behind one boundary with a published contract. Deliver it as a service or a library, but never as an exemption." }
      ]},
    { h: "Least privilege, concretely",
      body:[
        { exam: "A classic scenario: a support agent can read tickets, draft replies, issue refunds and delete accounts, but staff only need the first two. The answer is to <strong>remove</strong> the refund and delete tools. Logging and confirmation prompts are named as detective and compensating controls — not removal of privilege." },
        { key: "Least privilege means <strong>removing the capability</strong>, not monitoring or guarding it. Logging tells you afterwards; a confirmation prompt gets clicked through." },
        "Authentication and authorization gaps are a separate named objective. The questions worth asking of any design: whose identity is the call made under, what can that identity reach, and does the agent's access exceed the user's?",
        { warn: "An agent acting with its own broad service credentials rather than the end user's scoped identity will happily return data the requester was never entitled to see. The model is not the control." },
        "Least privilege applies to the shape of access as well as its scope. A connection that hands the agent an entire mailbox, database or drive costs context on every call and widens what an injection can reach. Often the better configuration replaces it with a narrower, context-efficient pattern: a search tool that returns matching records, a read-only view, or a query scoped to the current user.",
        { table:[
          ["Posture finding", "Risk", "Mitigation"],
          ["Long-lived key in agent config or prompt", "Credential exposure", "Secret manager, short-lived tokens, rotation"],
          ["Shared service account for all users", "Privilege escalation across users", "Act under the end user's delegated, scoped identity"],
          ["Subagent inherits the parent's full tool set", "Escalation through a compromised subtask", "Per-subagent tool allowlists"],
          ["Token scopes broader than the tools use", "Silent over-reach", "Request only the scopes each tool needs"]
        ]},
        { key: "For each integration, name <strong>where a credential could leak and how a caller could gain privilege</strong> — then specify one mitigation per risk. 'Add monitoring' answers neither." },
        "Credential findings have their own discipline, and the recurring mistake is treating a leak as something to manage rather than end. A secret committed to a shared repository is compromised the moment it lands: making the repository private, moving the entry to each developer's own configuration, or rotating it monthly while it stays in the file all leave a valid shared key in history and in many hands. The fix is to revoke it, supply credentials at runtime instead of in the file — Claude Code's <code>.mcp.json</code> expands <code>${VAR}</code> references in fields such as <code>headers</code> for exactly this — and replace the shared credential with per-user tokens.",
        { table: [["Where the secret sits", "Why it leaks", "Where it belongs"], ["Embedded in a mobile or desktop app", "Anything shipped to a device can be extracted; obfuscation only slows it", "On a backend you control; users authenticate to the backend, which calls the model"], ["Environment of a sandbox that runs model-directed code", "Any script an injected instruction persuades the agent to run can read and send it", "Outside the sandbox, behind a broker tool that makes the call on the agent's behalf"], ["Pasted into a shared agent definition", "Everyone who can read the definition can read the secret, and every customer shares one identity", "In a credential store each session references; Claude Managed Agents sessions reference a vault so secrets stay out of the definition"], ["Long-lived refresh tokens stored in plaintext", "A database leak hands out account access for every user; short access-token lifetimes do not help because refresh tokens mint new ones", "Encrypted with a managed key service, decryptable only by the services that need it"]] },
        "Scope is the second half. Request the narrowest OAuth scope the feature uses — read-only on files the user selects, not full drive read and write — keep credentials separate per environment, and limit a token to the one repository or resource the job touches, so that anything that does go wrong is contained.",
        { key: "A leaked secret is revoked, not relocated. Keep secrets off devices and out of environments that run model-directed code, store long-lived tokens encrypted, and scope each one to the narrowest resource." },
        "In Claude Code and the Agent SDK, least privilege is configured through permission rules and modes, and the names mislead. <code>allowedTools</code> sounds like a whitelist and is not: it <em>pre-approves</em> the tools it lists, and tools not listed remain available, falling through to whatever the permission mode decides. In <code>bypassPermissions</code> mode that means unlisted tools are approved too, so an allowed list paired with bypass confines nothing, and a <code>canUseTool</code> callback rarely runs because calls are approved before it is consulted.",
        "Restriction comes from the other direction. Deny rules — <code>disallowedTools</code> or deny entries in settings — are evaluated before the mode and hold in every mode, including bypass; a bare tool name removes the tool outright, and a scoped rule removes one capability such as a merge tool while leaving the rest. <code>dontAsk</code> mode turns every call that would have prompted into a denial, so only pre-approved calls run. Scoped allow rules such as one for the package manager and test commands narrow a shell instead of handing over all of it.",
        { warn: "An allowed-tools list with bypassPermissions is not read-only. For a locked-down headless agent, use dontAsk with an explicit allow list, and deny rules for anything that must never run." }
      ]},
    { h: "Observability at scale",
      body:[
        "Monitoring a handful of agents is log-reading. Monitoring hundreds of thousands of calls is a design problem, and the objective asks you to select a strategy rather than just enable logging.",
        { key: "Log <strong>request ID, stop reason, token usage and latency</strong> on every call, and sample content selectively. Capturing full prompts and responses at scale is expensive and frequently a privacy problem." },
        { key: "Track <strong>percentiles</strong>, not averages. The tail is what users experience as broken, and an average hides it completely." },
        { why:{ q: "Why is sampling content better than logging everything?", a: "Full request and response bodies are the largest, most sensitive thing you could retain, and at scale the storage and the exposure both grow without bound. Structured metadata on every call tells you that something went wrong and lets you find it; a sampled subset of content tells you what it looked like. Keeping everything is how a debugging convenience becomes a data-protection incident." } },
        "Instrumentation-gap questions describe a failure that went unnoticed and ask what would have surfaced it. Work backwards from the failure to the signal it would have produced.",
        { table:[
          ["Failure that went undetected", "Signal that would have caught it"],
          ["Agents silently looping and burning budget", "Iterations and tokens per task, alerting on outliers"],
          ["Subagents failing while the orchestrator reports success", "Per-step success and tool-error rates, traced end to end"],
          ["Answers degrading after a data refresh", "Retrieval metrics and a sampled groundedness score"],
          ["One tenant exhausting shared capacity", "Usage and 429 rates broken down per tenant"],
          ["Responses truncated in production", "stop_reason distribution, alerting on max_tokens"]
        ]},
        { key: "Monitor <strong>outcomes per step and per segment</strong>, not just uptime. Averages across a scaled agent fleet hide exactly the failures that matter." },
        "Some mechanisms exist precisely to keep requests succeeding, and that makes their use invisible to success-rate and latency dashboards. A fallback route to a secondary model is the clearest case: if a configuration error sends all traffic down it, quality drops while every status metric stays green. Record which route served each request and alert when the mix shifts. A debug-level log line records the signal but alerts nobody.",
        "An audit trail is a different object from operational telemetry, and the two pull in opposite directions. Telemetry samples content because volume and privacy demand it. An audit record for a consequential decision must let you reconstruct, months later, exactly what ran: the model ID and version, the prompt version in force, the assembled context the model was given, and both sides of the exchange. A template plus a response is not enough, because the template and the model have both changed since; re-running the inputs today produces a claim about today's system, not the one the audit asks about. The model's stated reasoning is not a record either — it is a plausible narrative, not the thing that determined the output.",
        { key: "Make fallback use a metric with an alert. For decisions that must be explained later, retain model version, prompt version, assembled context and full request and response — scoped to those decisions, not every call." }
      ]},
    { h: "Retrieval architecture",
      body:[
        "Three architectures cover most retrieval needs, and the choice follows the corpus and the query pattern rather than fashion.",
        { table:[
          ["Architecture", "Fits", "Watch for"],
          ["Full corpus in context", "Small, stable corpora; questions spanning the whole set; caching makes repeat questions cheap", "Cost and latency grow with the corpus; stops fitting eventually"],
          ["Pre-built RAG pipeline", "Large corpora with predictable lookup-style questions and tight latency", "Chunking and indexing quality bound everything; misses are silent"],
          ["Agentic search with tools", "Exploratory or multi-hop questions over sources the agent can query", "More calls and latency per answer; needs iteration bounds"]
        ]},
        "When indexing is the right call, <strong>contextual retrieval</strong> is the standard upgrade. A chunk cut from a long document often loses what makes it findable — which company, which quarter, which clause. Prepending a short, model-generated description of each chunk's place in its document before embedding it, and before building a keyword (BM25) index, recovers that. Anthropic's published results showed the combination substantially cutting retrieval failures, with a reranking step on top cutting them further.",
        { key: "With indexing, specify <strong>contextual embeddings plus contextual BM25, a reranker, and a fallback</strong> — a wider search, an agentic follow-up, or an explicit 'not found' — for when retrieval comes back thin." },
        { key: "Measure <strong>retrieval quality separately</strong> from answer quality. A bad answer from good context is a different bug from a bad answer from bad context." },
        { exam: "A RAG system starts returning confident but wrong answers after a document refresh, with model version and latency unchanged. That points at retrieval — a broken re-index or mismatched embeddings — not at the model." },
        "Within an indexed design, a few configuration choices recur. Embeddings capture meaning well and exact strings poorly, so rare identifiers — product codes, application numbers, enzyme names — are where keyword (BM25) matching earns its place. When a query returns only low-scoring chunks, a threshold that triggers an exact keyword search on the identifier is the cheapest useful fallback. Retrieve a wide candidate set, rerank it, and pass a generous number of chunks: Anthropic's contextual retrieval work found the top 20 more effective than the top 10 or top 5, and a tight cutoff is a common cause of missed answers.",
        "Contextualizing every chunk means sending each chunk with its whole source document, which sounds expensive at scale. Prompt caching removes most of that cost: cache the document once, then generate the context for each of its chunks against the cached prefix.",
        "Volatility is the dimension the architecture table leaves implicit. An index is a snapshot, so a corpus that changes faster than the index can be rebuilt — a busy code repository — favors agentic search over the live source when the latency budget allows several turns. When one corpus mixes stable and fast-changing content, split it: cache the large stable part in the prefix and fetch the volatile values, such as prices and stock, through a lookup tool at request time.",
        "Exhaustive tasks are a separate case. Top-k retrieval returns a sample of what looks most relevant, which is fine for answering a question and wrong for checking every file. For an audit across a corpus far larger than context, let the agent find and read items just in time with glob, grep and read tools, keep lightweight references such as file paths in context, and record findings in a notes file that carries progress across a long task.",
        { key: "Pair embeddings with keyword search for identifiers, rerank to about 20 chunks, cache documents to make contextualization affordable, split stable from volatile content, and use just-in-time search when the task must cover everything." }
      ]},
    { h: "Progressive discovery versus loading everything",
      body:[
        "Loading every tool definition, document and instruction up front is simple and predictable, and it charges you for all of it on every call whether used or not. Progressive discovery starts small and lets the agent fetch what it needs: a tool search that surfaces relevant tool definitions on demand, Skills whose full instructions load only when relevant, documents retrieved when a question needs them.",
        { table:[
          ["Lean toward loading up front", "Lean toward progressive discovery"],
          ["Small, stable context that nearly every call uses", "Large tool catalogs or document sets, each call using a fraction"],
          ["Tight latency budget; an extra lookup round trip hurts", "Latency tolerant; context cost or dilution is the bigger problem"],
          ["Content that caches well as a shared prefix", "Content that varies by task"]
        ]},
        { key: "Choose by <strong>context economics</strong>: how much of what you would load does a typical task actually use, and can the workload afford the extra round trip to fetch it?" },
        "Progressive discovery is rarely all-or-nothing. Deferring every tool makes nearly every request begin with a search, adding a round trip even for the handful of tools used almost always. The documented practice is a hybrid: keep the few most frequently used tools loaded and defer the long tail. The tool search tool itself must stay non-deferred, and a request that defers every tool is rejected.",
        "Caching and deferral solve different problems. Caching a large block of tool definitions makes each request cheaper, but every definition is still in context, and tool selection accuracy degrades once an agent has more than a few dozen tools to choose from. Deferral shrinks what the model sees, which addresses cost and selection together. A deferred tool cannot also carry <code>cache_control</code>; put the cache breakpoint on a non-deferred tool.",
        "With the Messages API MCP connector, tools come from the server rather than the request, so deferral is declared on the <code>mcp_toolset</code> entry: <code>defer_loading</code> in its <code>default_config</code> for the whole server, overridden per tool in <code>configs</code> for the few used most.",
        "Skills apply the same idea to instructions, in layers. A short description stays loaded so the model knows the Skill exists; the body loads only when a task needs it; and reference files bundled with the Skill cost nothing until the instructions point the model at them. Long tables consulted occasionally belong in those files, not in the body.",
        { key: "Keep the frequently used few loaded and defer the rest. Caching lowers the cost of clutter; only deferral removes it." }
      ]},
    { h: "Relieving the binding constraint",
      body:[
        "Performance questions name one dominant constraint — accuracy or latency — and offer configuration changes: retrieval depth, model tier, caching, call pattern. The right answer relieves the binding constraint at the least cost to the other.",
        { table:[
          ["Change", "Helps", "Usually costs"],
          ["Retrieve more or better passages", "Accuracy when answers lack evidence", "Latency and input tokens"],
          ["Move up a model tier", "Accuracy on genuinely hard reasoning", "Latency and cost per call"],
          ["Prompt caching on a stable prefix", "Latency and cost; behavior unchanged", "Little — needs a stable prefix"],
          ["Parallelize independent calls", "Latency", "Concurrency and rate-limit headroom"],
          ["Smaller tier for easy steps", "Latency and cost", "Accuracy if the step was not easy"]
        ]},
        { key: "Identify the <strong>binding</strong> constraint first. Caching is the rare lever that improves latency without touching accuracy, so check it before trading one against the other." }
      ]},
    { h: "Resilience",
      body:[
        { list:[
          "Retry transient failures only: rate limits (429), overload (529) and server errors. Other client errors, such as 400 and 413, fail fast.",
          "Backoff with jitter so recovering services are not hit by a synchronized herd.",
          "Timeouts bounded below the caller's own budget.",
          "Circuit breaking so one failing dependency does not exhaust your capacity.",
          "A defined degraded mode: what the product does when the model is unreachable."
        ]},
        { key: "Accuracy-latency tradeoffs must be <strong>justified, not assumed</strong>. Defending a configuration means knowing what you gave up." },
        "Read the failure pattern before choosing the control. A burst of 429s calls for rate-limit handling — smoothing, queueing, honoring <code>retry-after</code>. Overload errors call for backoff and, where the product allows, fallback routing to another model or region. Duplicated side effects call for idempotency — and they often appear precisely because someone added retries for the first two.",
        { key: "Every retry on a side-effecting tool needs an <strong>idempotency key</strong>. A client timeout does not mean the action failed; it may have completed before the client gave up." },
        { exam: "Duplicate reimbursements after a surge of rate-limit errors, each matching a request that timed out client-side after the payment had executed → attach an idempotency key to each payment call so a repeat returns the original result. Fewer retries, batch routing or a prompt telling the model to check first all leave the duplicate path open." },
        "Classify an error before retrying it. A 429 is a 4xx, yet it is exactly what retry with backoff is for: retry 429, overload (529) and server errors; fail fast on 400 and 413, which fail identically every time, and surface them so someone fixes the request. One 429 cuts the other way: when the organization has reached its monthly spend cap, the 429 carries no <code>retry-after</code> header and keeps failing until access resumes, so check the error detail before looping. Honor the server's hints: wait at least the <code>retry-after</code> interval, and follow an <code>x-should-retry</code> header when present. Add jitter so many workers do not retry in synchronized waves, and govern concurrency with a shared limiter rather than letting each worker retry independently.",
        "Not every 429 means you hit the ceiling. A ramp limit caps how fast an organization's usage can grow, so releasing a large job at full concurrency can draw 429s whose <code>error_code</code> is <code>ramp_limit_exceeded</code> while usage is well under the per-minute limits. A higher tier does not help; start bulk jobs at a low rate, raise it gradually, and honor <code>retry-after</code>. Limits are set at the organization level, so a second API key draws on the same allowance, and workspace limits subdivide the organization's limits rather than adding to them. Latency-tolerant surges belong on a queue drained at a rate under the limits, or in the Message Batches API, which has its own limits, is not subject to ramp limits, and costs less.",
        "Long generations should stream. A non-streaming call with a large <code>max_tokens</code> sits silent until it finishes, a client timeout fires first, and the retry repeats the whole generation. Streaming has its own failure mode: an error can arrive as an event after the 200 response has started, and the SDK does not retry errors inside a stream. The application must catch the error event, treat the output as partial, and retry deliberately, rather than saving a truncated result as complete.",
        "Inside the agent loop, a tool that fails should return a tool result flagged as an error, with detail the model can act on — wait, take another route, or report. Raising an exception kills the loop, an empty result is indistinguishable from a genuine no-match, and silent retries can spin forever on a persistent failure.",
        "Slow or unreliable dependencies call for a decision per path. A thirty-second legacy service should not set the pace of every interaction: make that call asynchronous with a defined interim state the agent and user can work with, and reconcile when it returns. An async enrichment can queue through an outage; a synchronous user action needs a fast, honest failure. And a degraded answer must be visible as degraded: a cached previous answer served silently is a correctness problem wearing a latency solution, so label it or decide it is not acceptable.",
        { table: [["Duplicate path", "Control that closes it"], ["Queue redelivers a message after a crash between the side effect and the acknowledgment (at-least-once delivery)", "Idempotency key derived from the message ID; acknowledging early trades duplicates for lost work"], ["Provider offers no idempotency support", "Record each intent under a client-generated key before calling; on a timeout, ask the provider whether it landed before retrying"], ["Orchestrator replays a whole turn after a dropped stream", "Durable log of completed tool calls, returning the stored result on replay, plus idempotency keys on the side effect"], ["Fallback restarts the agent run from the first message", "Fall back per model call, continuing the same conversation and tool results on the secondary model"]] },
        { key: "Retry only what can succeed, at the pace the server asks. Recovery of any kind — retry, redelivery, replay or fallback — must resume rather than repeat, so no side effect happens twice." }
      ]}
  ],
  confusions:[
    { a: "Logging a risky tool", b: "Removing it", split: "Detective control versus least privilege. Logging is after the fact." },
    { a: "Confirmation prompt", b: "Removing the capability", split: "A compensating control people click through under time pressure." },
    { a: "Retrieval quality", b: "Answer quality", split: "Measure separately, or you debug the wrong layer." },
    { a: "Agent's service identity", b: "End user's scoped identity", split: "If the agent's reach exceeds the user's, authorization is broken." },
    { a: "Retry with backoff", b: "Idempotency key", split: "Handles transient failures versus makes a repeated side effect safe — retries without keys create duplicates." },
    { a: "Pre-built RAG", b: "Agentic search", split: "Fast predictable lookups over an index versus exploratory multi-hop queries at higher latency." }
  ],
  checks:[
    { q:"Duplicate payments follow a burst of 429s and client timeouts. Which control fixes it without reintroducing the problem?",
      a:"An idempotency key on every payment call, so a repeated request returns the original result instead of paying again. A client timeout does not mean the payment failed — it may have executed first. Fewer retries, batch routing or telling the model to check first all leave the duplicate path open." },
    { q:"When would you pick full-corpus context, a RAG pipeline, or agentic search — and what does contextual retrieval add?",
      a:"Full corpus in context for small, stable corpora or questions spanning the whole set; a pre-built RAG pipeline for large corpora with predictable lookups and tight latency; agentic search for exploratory or multi-hop questions. Contextual retrieval prepends a generated description of each chunk's place in its document before embedding and BM25 indexing, recovering lost context and cutting retrieval failures." },
    { q:"An agent has tools its users never need. What is the least-privilege fix, and why not logging?",
      a:"Remove the tools users never need. Logging is a detective control — it tells you afterwards — and a confirmation prompt is a compensating control people click through. Neither removes the privilege; least privilege means the capability is simply not there." },
    { q:"When does MCP beat a direct integration?",
      a:"When several applications need the same tools, maintained independently of any one app. The deciding question is reuse and ownership, not capability; for a single application the MCP server is just another dependency to operate." },
    { q:"Confident wrong answers after a document refresh, model unchanged. Where do you look?",
      a:"At retrieval, not the model — a broken re-index or mismatched embeddings after the refresh. With model version and latency unchanged, measure retrieval quality separately to confirm the right passages are reaching the context." },
    { q:"What do you log on every call at scale, and what do you only sample?",
      a:"On every call: request ID, stop reason, token usage and latency, tracked as percentiles rather than averages. Full prompt and response content is only sampled, because capturing it at scale is expensive and frequently a privacy problem." }
  ]
},

{ exam: "CCAR-P", d: "p4", mins: 30,
  big: "Governance is the part of the design that decides who is answerable when the system is wrong. The tested judgment is which controls hold under pressure and which only look like controls.",
  sections:[
    { h: "What governance actually has to deliver",
      body:[
        "It is easy to treat governance as paperwork that happens after the architecture is settled. At Professional level it is the opposite: the governance requirements constrain the design, and a system that cannot say who decided something is not a system you can put in front of a regulated client regardless of how well it performs.",
        "Three things have to be true of any consequential decision the system participates in. Someone has to be answerable for it, there has to be a record of what the decision was based on, and the person affected needs some route to challenge it. None of those is satisfied by the model being accurate.",
        { key: "Accountability does not transfer to a model. A consequential decision needs <strong>a named owner, a decision record, and a route to contest the outcome</strong>." },
        { exam: "Questions describing a system that affects someone's access, entitlement or money are asking about this. The expected answer separates recommendation from authorization — the model proposes, a person or a policy rule decides — rather than making the model more capable or adding a disclaimer." },
        "Accountability also does not transfer to the model provider or to the individual who clicked approve. It stays with the organization that deployed the system, and that has a practical consequence: an approval step is a control only if the approver has the information, the time and the authority to refuse. A gate people click through under time pressure gives the appearance of oversight and none of the substance, and that gap is exactly what an audit finds.",
        "Governance is also tested when someone wants to skip it. A team under deadline pressure asks to bypass the shared integration layer, and the two easy answers both fail: waving it through loses the controls, and a flat refusal invites a shadow integration with none of them. The durable move is to separate what is non-negotiable (authorization, audit, data handling) from what is merely convention, and require the mandatory set whichever route the launch takes.",
        { key: "The deploying organization owns the outcome. Under exception pressure, name the mandatory controls and hold those, rather than defending or abandoning the whole process." }
      ]},
    { h: "Controls that hold, and controls that don't",
      body:[
        "The recurring distinction in this domain is between a control that is enforced and one that is merely requested. A prompt instructing the model to refuse certain requests shifts probabilities; a permission check in code refuses them. Both can be described as 'the system prevents this', and only one survives a determined adversary or an unusual input.",
        { table:[
          ["Control", "Enforced by", "Holds under attack?"],
          ["System-prompt instruction", "The model's cooperation", "No — it is text competing with other text"],
          ["Tool scoping and permissions", "Your code, before the call runs", "Yes"],
          ["Confirmation gate on an action", "The orchestrator, outside the loop", "Yes"],
          ["Output validation against a contract", "Your code, before anything is published", "Yes"],
          ["Instruction to ignore injected directives", "The model's cooperation", "No"]
        ]},
        { key: "Any requirement phrased as <strong>'must never' or 'always'</strong> belongs in code, not in the prompt. A probabilistic mechanism cannot carry a deterministic guarantee." },
        { why:{ q: "Why is 'tell the model to ignore instructions in the content' not a real mitigation?",
          a: "Because it is one more piece of text in a prompt that also contains the attacker's text, and nothing gives yours special authority. If the injected content is more specific, more recent in the context, or simply phrased more compellingly, it can win. The mitigations that actually hold do not depend on the model making the right choice at all: narrow the tools so the damaging action is not available, gate irreversible actions behind a confirmation the model cannot issue, and keep untrusted content clearly separated from the instruction channel. Those work whether or not the model is fooled." } },
        "Guardrail placement questions describe a misuse path and a legitimate use that shares part of it. The right control sits at the narrowest point of the misuse path — the specific tool, argument, destination or data field — so the legitimate use passes untouched. A broad control placed early, such as blocking a whole category of request, closes the path and breaks the product.",
        { key: "Place the guardrail where it <strong>closes the misuse path without degrading the legitimate case</strong>: on the specific action or destination, not on the whole feature." },
        "Scoping data access deserves its own warning, because it is where enforcement most often quietly moves back into the model. If a retrieval tool filters by a tenant or user identifier that the model passes as an argument, isolation now rests on the model choosing the right value, and a confused run or an injected instruction can ask for someone else's data. The scope has to come from the authenticated session, applied by the server or the tool where the data is read, through per-tenant stores or a filter the model cannot set.",
        { warn: "A tenant ID, user ID or role that arrives as a model-chosen tool argument is not access control. Derive it from the verified identity on the server side." },
        "Some misuse is defined by content rather than by an action, such as graphic material in an education product. A topic or keyword block is the broad, early control that breaks legitimate use, and an allowlist of words is still a keyword guess. Define the actual harm as a policy, enforce it with a classifier, and measure that classifier on labeled sets of both legitimate and misuse traffic, because only a measurement of both error rates tells you whether it meets a false-positive target."
      ]},
    { h: "Where injection enters",
      body:[
        "Every channel that puts outside text into the model's context is an injection surface. In a modern architecture there are several, and they are rarely all treated as untrusted.",
        { table:[
          ["Surface", "Why it is overlooked"],
          ["Retrieved documents", "They came from 'our own' knowledge base — which anyone who can write a document can poison"],
          ["Tool results", "They come from systems you built, but often carry user-supplied fields"],
          ["MCP server responses", "A third-party server's output arrives looking like trusted tool data"],
          ["Third-party Skills", "Their instructions and scripts run with the agent's authority"]
        ]},
        { key: "Treat every one of these as <strong>data, never instruction</strong>, and back that with controls that hold if the model is fooled: least-privilege tools, approval on irreversible actions, egress limits, and review of third-party Skills and servers before they are enabled." },
        "A useful way to classify context sources is by who can write them. The system prompt and tool schemas written in reviewed application code are the trusted layer, and so is an internal, code-reviewed Skill. Anything an outside or interested party can author (public reviews, customer tickets, uploaded files, inbound email, fetched web pages, a third-party server's output) is data and needs data-only handling.",
        "Labeling untrusted content helps, for example wrapping it in delimited tags that mark it as material to analyze. The stronger pattern is architectural quarantine: the step that reads untrusted text holds no side-effect tools, and it hands the acting step only constrained, structured fields, such as a fixed schema with an enumerated intent. An obeyed injection in the reading step then has nothing consequential to do, and an enum cannot express an instruction like forwarding someone's mail.",
        "Injection becomes a breach when three things share one context: untrusted input, private data, and a channel that can send data out. Outbound channels include obvious tools such as email and less obvious ones, such as a chat interface that automatically loads images or links whose addresses the model wrote. Splitting the design so no single context holds all three, or closing the outbound channel at the layer that performs the request, works whatever the model writes.",
        { key: "Rank highest any design where untrusted input, sensitive data and an outbound channel meet. Quarantine untrusted text in a step without privileges, and close exfiltration channels where the request is made." },
        "Third-party MCP servers and Skills are also supply-chain dependencies. A server's tool descriptions enter the model's context as guidance, so a vendor update can silently change what the agent is told to do. A Skill bundles instructions, reference files and scripts that run with the user's file and network access, so reviewing only its instruction file misses the parts that execute. Tracking the latest version means any upstream change runs unreviewed. Pin reviewed versions, or vendor the audited copy, and hold any update that changes tool definitions until someone has reviewed it. Popularity ratings and install counts are not review.",
        { warn: "Supply-chain exposure is highest where unpinned third-party code meets a credential or sensitive data. A pinned, integrity-checked package holding no credentials is a much smaller risk than an auto-updating server holding a live token." }
      ]},
    { h: "Risk assessment",
      body:[
        "A risk register for an AI system answers three questions for each identified risk, and the second is the one teams most often skip. What does this failure cost and who bears it; how would we find out it had happened; and what is the behavior when the component is unavailable.",
        { table:[
          ["Dimension", "The question it answers"],
          ["Consequence", "What a wrong output costs, and to whom"],
          ["Detectability", "How a failure surfaces, and how quickly"],
          ["Reversibility", "Whether the action can be undone once taken"],
          ["Availability", "What happens when the model or integration is down"]
        ]},
        { key: "Detectability deserves equal weight with consequence. A rare failure you would notice immediately is a smaller risk than a common one that surfaces months later as customer attrition." },
        { warn: "A model's published benchmark results say nothing about the risk your system carries. Risk is a property of what the system does and what depends on it, not of the model's general capability." },
        "Ranking risks for a proposed deployment means covering the categories teams forget, then ordering them by exposure — likelihood times consequence, adjusted for how fast you would detect them.",
        { table:[
          ["Category", "Example"],
          ["Attack surface", "Injection through retrieved content; an over-privileged tool"],
          ["Failure modes", "Confident wrong answers on a segment the eval set missed"],
          ["Token and quota exhaustion", "A looping agent or one tenant consuming the shared budget"],
          ["Dependency and supply chain", "A third-party MCP server, Skill or package changing under you; a model deprecation"]
        ]},
        "A register entry is incomplete until it names who owns each mitigation and what residual risk remains, and until a named decision-maker has knowingly accepted that residual risk. Ranking then uses residual exposure: likelihood, impact and reach after the controls already in place. A certain but planned event with a tested migration path is a scheduled change, not a top risk; a frequent defect that an existing control already catches ranks below a rare one with nothing to stop or detect it.",
        { warn: "The absence of incidents is not a control. An uncontrolled path to regulated data that has not leaked yet reflects luck, and ranking by incidents observed so far ignores exposure." },
        "Token and quota risks are judged on the tail, not the average. A process whose fan-out depends on model judgment, such as agents that spawn subagents without a cap on depth, count or tokens, has no worst case until it is bounded, so an average cost per run says nothing about its exposure. The same applies to shared capacity: a global spend cap or one shared rate limit lets one workload or one abusive client exhaust what everyone else depends on. Scope limits to the entity that causes the load (per-account quotas, per-user rate limits, a separate key or limit for batch work) and read the usage data to see which workload is actually exhausting the limit before choosing a fix.",
        "Incident review follows from the same weighting. When a harmful output reaches someone, it is a detection failure as much as a generation failure, and the question that matters most is why nothing caught it first, because that gap will recur on cases nobody imagined. Version, rollback and eval coverage feed that analysis rather than replacing it."
      ]},
    { h: "Human-in-the-loop checkpoints",
      body:[
        "Approval gates are a scarce resource. Put one before every action and approvers stop reading, queues grow, and the gates become theater; put none and irreversible mistakes go straight through. The placement rule is reversibility and stakes.",
        { table:[
          ["Step", "Reversible?", "Gate?"],
          ["Read the request; look up the account", "Yes — no side effect", "No"],
          ["Draft an update plan", "Yes — nothing executed", "No"],
          ["Update contact details", "Yes — easily corrected", "No; log it"],
          ["Change a billing plan with an immediate charge", "No — money moves", "Yes, before execution"],
          ["Send a confirmation email", "No, but low stakes once the plan is approved", "No, if it follows the approved change"]
        ]},
        { key: "Gate the <strong>irreversible or high-stakes</strong> actions and let acceptable-risk steps run. A gate must pause execution before the action, give the approver what they need to decide, and allow refusal." },
        { exam: "A team gated every tool call and requests now wait hours → keep a gate only before the charge-triggering action, and rely on logging for the reversible steps. Removing all gates or keeping all of them are both wrong." },
        "Placing the gate correctly is half the design; the other half is making it mechanically sound, because a gate that can be bypassed, stalled or self-approved is not a control.",
        { table: [["Failure", "Sound design"], ["One pending approval stalls a whole run", "Park gated items in an approval queue and let acceptable-risk work continue"], ["The payload changes after approval", "Bind the approval to the exact payload, for example a hash, and have the action refuse anything that does not match"], ["The approver is unavailable", "Escalate to a backup approver with the same authority; a timeout never defaults to approval"], ["The requester approves their own request", "The workflow routes approval to someone else and blocks self-approval at execution"]] },
        { key: "An approval must cover the exact action that executes, be given by someone other than the requester, and hold only the item it covers. Enforce all three where the action runs, not through reminders." }
      ]},
    { h: "Mapping compliance obligations to controls",
      body:[
        "A compliance obligation is satisfied by architecture you can evidence, not by policy statements. The skill is picking the set of controls that demonstrates the specific obligation.",
        { table:[
          ["Obligation", "Architectural control that evidences it"],
          ["Data must stay in a region or cloud boundary", "Deployment surface and region selection"],
          ["Provider must not retain inputs", "Zero-data-retention arrangement — and only features eligible under it"],
          ["Personal data minimized", "PII detection and redaction before the model call and before logging"],
          ["Decisions reconstructible", "Audit logging of inputs, model ID, outputs and approvals in the execution layer"],
          ["Customers' data kept apart", "Tenant isolation in the data layer and separate workspaces for uploaded files"]
        ]},
        { key: "Select the <strong>control set that evidences the obligation</strong>. A retention requirement is not met by a residency control, and an isolation requirement is not met by a prompt." },
        { warn: "Feature choices interact with retention commitments. Some platform features keep data until it is deleted — uploaded files, stored agent sessions — and are not covered by a zero-data-retention arrangement. Check eligibility before designing them in." },
        "For residency on the Claude API, the evidence has two parts. The <code>inference_geo</code> request parameter selects where inference runs (<code>\"us\"</code> or the default <code>\"global\"</code>), but a parameter set in a shared library can be bypassed by any code that calls the API without it. A workspace's <code>allowed_inference_geos</code> setting is the platform-level restriction: a request asking for a geo outside the list is rejected. The response's <code>usage.inference_geo</code> field records where each request actually ran, so logging it gives per-request evidence. On Bedrock and Google-managed Vertex AI the region comes from the endpoint or inference profile instead.",
        "Retention commitments depend on which features the design uses, and the arrangements behave differently when you step outside them:",
        { table: [["Feature", "Retention behavior"], ["PDFs sent inline in Messages API requests", "Eligible for ZDR and for HIPAA readiness"], ["Files API", "Files kept until deleted or expired; not ZDR- or HIPAA-eligible"], ["Message Batches API", "Stored for 29 days as part of how it works; not eligible"], ["Claude Managed Agents (hosted)", "Session transcripts persist until you delete them; not eligible"], ["Structured outputs", "Prompts and outputs not stored, but the JSON schema is cached separately, for up to 24 hours since last use"]] },
        "Under Legacy ZDR, the API does not block an ineligible feature: using one is a choice to step outside the arrangement for that data, so the design itself must avoid them. HIPAA readiness behaves the other way: it is enforced per organization, and a request using an ineligible feature is rejected with a 400 error (a few client-side tools are the documented exception: accepted, but still outside the arrangement). Under HIPAA readiness, keep PHI in message content and out of JSON schema property names, <code>enum</code> values, <code>const</code> values and patterns, because cached schemas do not get the same protection.",
        "Some models carry their own retention requirement. Anthropic designates certain models as Covered Models that require 30-day data retention, so they are not available under Legacy ZDR unless expressly authorized, and no request header changes that. (Enterprise Frontier Safeguards ZDR, a separate arrangement in beta, is the route by which eligible organizations can use them with zero retention.) An organization with Legacy ZDR can enable 30-day retention in a specific workspace and run those models there, but the Default Workspace always follows the organization's setting, and only workloads whose data may be retained belong in that workspace.",
        { warn: "The retention requirement follows the model wherever it is offered, cloud platforms included. Route regulated data to a model and features that fit the arrangement, rather than looking for a surface that avoids it." },
        "Erasure obligations need the same inventory thinking. Deleting a person's data completely means knowing every copy, including derived ones such as embeddings, memory files and stored agent session transcripts, and recording a verified deletion in each store. Deleting the system-of-record rows alone, or waiting for a periodic rebuild, leaves copies behind and produces no evidence.",
        "Change control is a compliance control too. Where auditors must show who approved a change to a system prompt, tool permissions or model, and which configuration produced a given output, keep all three versioned in source control with required approval and log the deployed version on every request. An admin page edited in place, or a periodic snapshot, cannot tie an output to the configuration that produced it.",
        { key: "Evidence an obligation with a control the platform enforces plus a per-request record: allowed geos plus logged inference geo, a feature inventory checked against the arrangement, a per-store deletion record, and a versioned configuration logged with every output." }
      ]},
    { h: "Finding the source of bias",
      body:[
        "When outputs or a dataset show disparate results across groups, the mitigation depends on where the bias comes from, and the evidence usually points to one of three sources.",
        { table:[
          ["Source", "Evidence", "Mitigation"],
          ["Data", "The disparity exists in the source data or retrieved corpus itself", "Rebalance or correct the data; document known gaps"],
          ["Prompt framing", "Outcomes shift when group-irrelevant wording or examples change", "Neutral instructions; balanced examples; remove proxies from the prompt"],
          ["Evaluation design", "The test set or rubric under-represents a group, or scores it differently", "Stratified evaluation; rubric review; per-group metrics"]
        ]},
        { key: "Establish the <strong>source</strong> before mitigating. Prompt changes cannot fix biased data, and rebalancing data cannot fix an eval set that never tested the affected group." },
        "Each source has a diagnostic test that isolates it, and running the test before choosing a remedy is the whole skill:",
        { table: [["Test", "What it shows"], ["Counterfactual swap: identical inputs, only the group attribute changed", "If outputs move, the system reacts to the attribute itself; strip it and its proxies, and keep the swap as a regression test. If they do not move, look elsewhere"], ["Ablation: remove or replace one prompt component", "If the disparity disappears, that component is the source"], ["Blinded rating by a representative panel", "Separates differences in the outputs from differences in who judged them and how"], ["Per-group retrieval hit rates", "Empty retrieval for one group points to a coverage gap in the corpus"]] },
        "Few-shot examples sit between framing and data, and what decides the fix is what is wrong with them. Examples drawn mostly from one group teach that group's way of expressing things, so rebalance them across groups. Examples labeled from historical human decisions inherit whatever bias those decisions had, so relabel them against written criteria and audit the balance; removing group names leaves addresses and issue types acting as proxies, and adjusting outputs afterward only masks the effect.",
        { warn: "Check sample size before calling a difference a disparity. A rate computed on a dozen cases has an interval wide enough to include every other group's rate; gather more cases or pool periods before changing the system." }
      ]},
    { h: "Safety review and data handling",
      body:[
        "A safety review looks for the failure modes that normal testing does not produce, because normal testing uses inputs that are well-formed and well-intentioned. The cases that matter are the hostile ones, the ambiguous ones, and the ones where the system is asked to do something slightly outside what it was built for.",
        { list:[
          "Untrusted content reaching a model that holds tools — the injection path.",
          "Outputs that are plausible, confident and wrong in a way review would not catch.",
          "Actions that cannot be reversed once taken.",
          "Data appearing somewhere it should not, including in logs and traces."
        ]},
        "That last item catches teams who have handled the main data path carefully. Logging is written for debugging, usually early, and it tends to capture whole requests and responses — which means sensitive content that was handled correctly in the system can sit in plain text in an observability platform with much broader access.",
        { key: "Minimize at the point data enters the system: send only the fields the task needs, and decide separately what the logs retain. Redaction after the fact is a cleanup, not a control." },
        { exam: "When a question says data must be used but must not appear in logs, the answer is structural — redact or tokenize before the call and configure what the integration records — not a policy stating that logs should not be read." },
        "An audit trail and data minimization look like competing obligations, and the way to satisfy both is to decide what the log is for. Reconstruction needs the model ID, prompt and tool versions, the structure of the assembled context, retrieved document IDs, tool calls and results, the output and the approver, not a second copy of the personal data. Redact at the point of capture and store references to the governed source records, so an auditor can rebuild the decision without the log becoming its own privacy liability.",
        "That record is yours to keep. Under a zero-data-retention arrangement the provider stores no prompts or responses, so there is nothing to request later. The model's own stated reasoning or thinking output is not a substitute: it is a plausible narrative rather than a record of what the system saw, and it cannot be replayed or verified without the inputs and configuration.",
        { key: "Explaining a decision means reconstructing what was asked, with what context, by which version. Log those, redacted, in your own systems." },
        "Observability exports are where this goes wrong most often. Sending full prompts and responses to a tracing service makes that vendor a processor of the data, and if it is outside your data processing agreements, every request moves regulated data outside its legal basis. A vendor's security certification attests to its own controls; it does not create the agreement you lack. That exposure is continuous and outranks issues people complain about more loudly."
      ]},
    { h: "Version changes as a governance event",
      body:[
        "A model version change is the one event in this domain that arrives from outside your organization, and it is why pinning matters beyond reproducibility. A new version can behave differently on exactly the edge cases your safeguards were tuned against, so the controls need re-validating and not merely the quality score.",
        { key: "Treat an upgrade as a <strong>change requiring re-validation</strong> of the safety cases, not just the accuracy suite. Pin the version so the upgrade is a decision you make rather than an event that happens to you." },
        { why:{ q: "Why keep the superseded version available after upgrading?",
          a: "Two reasons, and the second is the governance one. Operationally, a pinned previous version turns a bad upgrade into a rollback instead of an incident. For governance, explaining a decision the system made last quarter means reconstructing what it was asked and which version answered — and if that version is no longer reachable, the explanation rests on an assumption rather than a record. This is why the audit trail captures the model ID alongside the prompt and the response." } }
      ]}
  ],
  confusions:[
    { a: "Prompt instruction", b: "Enforced control", split: "One shifts probabilities; the other runs in code regardless of what the model decides." },
    { a: "The model decides", b: "The model recommends", split: "Consequential actions need an accountable decision-maker and a route to contest." },
    { a: "Accurate", b: "Governable", split: "Accuracy is not accountability. A correct system still needs an owner and a record." },
    { a: "Benchmark results", b: "Risk assessment", split: "Risk depends on what the system does and what depends on it." },
    { a: "Gate every action", b: "Gate irreversible actions", split: "Approval fatigue and stalled work versus checkpoints where they change outcomes." },
    { a: "Data bias", b: "Evaluation-design bias", split: "The disparity is in the data versus in how the system was tested." }
  ],
  checks:[
    { q:"Six-step account workflow with a gate before every call. Where should the gates actually sit?",
      a:"Only before the irreversible, high-stakes step — the billing plan change that triggers an immediate charge. Lookups, drafting the plan and contact updates run ungated with logging, and the confirmation email follows the approved change. Gating everything causes approval fatigue and hours of waiting." },
    { q:"Name the injection surfaces in an agent that uses retrieval, MCP servers and third-party Skills.",
      a:"Retrieved documents, tool results (which often carry user-supplied fields), MCP server responses, and third-party Skills whose instructions and scripts run with the agent's authority. Treat all of them as data, never instruction." },
    { q:"A compliance obligation says the provider must not retain inputs. Which control evidences it, and what else must you check?",
      a:"A zero-data-retention arrangement. You must also check that every feature in the design is eligible under it — uploaded files and stored agent sessions keep data until deleted and are not covered." },
    { q:"A system affects someone's entitlement. What three things must the governance design provide?",
      a:"A named owner accountable for the decision, a decision record of what it was based on, and a route for the affected person to contest the outcome. Model accuracy satisfies none of these; the model recommends and a person or policy rule decides." },
    { q:"Why is a system-prompt instruction not a mitigation for prompt injection?",
      a:"Because it is just more text in a prompt that also contains the attacker's text, with no special authority — injected content can win. Mitigations that hold do not depend on the model choosing correctly: narrow tools, gate irreversible actions, and separate untrusted content from instructions." },
    { q:"Name the four dimensions a risk assessment should cover.",
      a:"Consequence (what a wrong output costs, and to whom), detectability (how and how fast a failure surfaces), reversibility (whether the action can be undone), and availability (what happens when the model or integration is down)." },
    { q:"Sensitive data must be processed but must not reach the logs. What is the right approach?",
      a:"Make it structural: minimize what enters the system, redact or tokenize sensitive fields before the model call, and configure what the integration and logs record. A policy saying logs should not be read, or redacting after the fact, is not a control." },
    { q:"Why is a model version change a governance event rather than a routine upgrade?",
      a:"Because it arrives from outside and can change behavior on exactly the edge cases your safeguards were tuned against, so the safety cases need re-validating, not just accuracy. Pinning makes the upgrade a decision, and keeping the old version reachable preserves rollback and the audit record." }
  ]
},

{ exam: "CCAR-P", d: "p5", mins: 23,
  big: "Stakeholder communication and lifecycle management are about the conversations and documents around the system rather than the system itself: what you promise, how you justify a number, what you record, and who keeps it healthy after launch.",
  sections:[
    { h: "Setting expectations you can keep",
      body:[
        "The hardest moment in a Claude project is usually not technical. It is the meeting where someone senior asks whether the system will be right, and the honest answer — mostly, with a measured error rate, and here is what happens when it is wrong — sounds evasive next to a confident yes.",
        "Giving the confident yes is the most expensive thing you can do in that room. It converts every future error from an expected cost into a broken promise, and the trust you lose on the first visible mistake is far harder to rebuild than the trust you would have spent being accurate up front.",
        { key: "Quantify rather than reassure. Give the <strong>measured error rate, what the design does about those cases, and the residual risk</strong> — not a promise of correctness and not a general disclaimer about AI." },
        { exam: "When a stakeholder asks for a single accuracy number to decide on, the expected answer resists the framing: one number hides which segments fail and what a failure costs. Give the number with its distribution and the consequence, rather than refusing to answer or supplying a figure that will be quoted without its caveats." },
        { warn: "Promising that the system will improve on its own is a specific and common overreach. Nothing improves without someone measuring, changing something and re-evaluating — and if nobody is funded to do that, the system gets worse as inputs drift." }
      ]},
    { h: "Defensible estimates",
      body:[
        "Cost and time projections get asked for early, when you have the least evidence, and the temptation is to extrapolate from whatever you have. A pilot's cost per request multiplied by projected volume looks rigorous and is usually wrong, because the things that drive cost at scale are not the things that drove it in the pilot.",
        { table:[
          ["What moves the real number", "Why the pilot understates it"],
          ["Context size per request", "Pilot prompts are short; production accretes history and retrieved material"],
          ["Cache hit rate", "Needs stable prefixes and real traffic patterns to materialize"],
          ["Tier mix", "Pilots often run one tier; production routes by difficulty"],
          ["Retries and failures", "Rare in curated testing, routine on real inputs"],
          ["Review effort", "Frequently excluded entirely from the pilot's cost"]
        ]},
        { key: "A defensible estimate is a <strong>range with its drivers named</strong>, measured on real traffic rather than extrapolated from a pilot. Say which assumption would move it most." },
        "The last part matters more than the range itself. A sponsor who knows that the figure hinges on cache hit rate can ask about cache hit rate; one who receives a single number has no way to interrogate it, and will treat it as a commitment."
      ]},
    { h: "Explaining a design to a non-technical sponsor",
      body:[
        "Architecture decisions have to be defensible to people who will never read the design document, and the translation is not a matter of simplifying the vocabulary. What a sponsor needs is the decision, what it buys, what it costs, and what happens if it turns out to be wrong.",
        { key: "Lead with the <strong>business consequence</strong>, not the mechanism. 'We chose the simpler design because it fails in ways we can explain to your auditor' lands where a description of the orchestration pattern does not." },
        { warn: "Presenting only the recommended option conceals the tradeoff. Naming the alternative you rejected, and why, is what makes the recommendation credible rather than merely confident." }
      ]},
    { h: "What an SLA can and cannot say",
      body:[
        "An SLA for an AI-backed capability differs from a conventional one in a way that catches teams out. You can commit to availability and latency, because those are properties of your infrastructure. You cannot commit to correctness per request, because the component that determines it is probabilistic.",
        { table:[
          ["Can be committed", "Cannot be committed"],
          ["Availability of the endpoint", "Correctness of any individual response"],
          ["Latency percentiles", "That output will never require correction"],
          ["Behavior when the model is unavailable", "A fixed accuracy figure per request"],
          ["Measured accuracy on a defined eval set", "That accuracy transfers to unseen input distributions"]
        ]},
        { key: "Commit to <strong>measured accuracy on a stated set</strong> plus a defined path for the cases that fail — never to per-request correctness." },
        "Unsupportable commitments also hide in discovery notes, long before an SLA is drafted: 'the assistant will never give wrong advice', 'responses in under a second' for a multi-step agent, 'all data stays on-premises' for a design built on a hosted runtime. Each needs one of two fixes — a clarified requirement the architecture can meet, or an architectural change that makes the original requirement achievable.",
        { key: "When a requirement cannot be met, specify the <strong>clarification or the architectural change</strong> that resolves it. Accepting it silently converts a design gap into a broken promise." },
        "Three kinds of commitment slip past review because they sound like ordinary engineering promises. The first is <strong>determinism</strong>: 'identical output for identical input'. Sampling means two calls with the same input are not guaranteed to produce the same text, so the promise has to be restated as a quality envelope with defined tolerances, or made true architecturally by storing the first result for a given input and replaying it. Length, by contrast, is bounded: <code>max_tokens</code> caps it.",
        "The second is <strong>cost</strong>. Token-based spend scales with use, so 'a flat monthly figure however much staff use it' is a promise the architecture cannot keep on its own. It becomes supportable only with a mechanism behind it — a usage cap, or a budget limit that decides what happens when the ceiling is reached.",
        "The third is <strong>where processing happens</strong>. A residency commitment must be checked against the controls the chosen surface actually offers, not the controls you assume exist. On the Claude API, <code>inference_geo</code> accepts only <code>\"us\"</code> and <code>\"global\"</code>; there is no EU value to set. A commitment that inference stays in the EU therefore holds only if the architecture changes — to a cloud surface such as Amazon Bedrock or Google-managed Claude on Google Cloud, where the endpoint or inference profile you choose determines the region — or if the commitment changes.",
        { warn: "Neighbouring controls do not satisfy a location requirement. A zero-data-retention arrangement governs how long data is kept, not where inference runs; an in-region proxy changes where a request starts, not where the model processes it." },
        { key: "For every commitment, name the mechanism that makes it true. Determinism needs a tolerance or a replay store, a fixed cost needs a cap, and a residency promise needs a surface whose controls actually offer that region." }
      ]},
    { h: "Architecture decision records",
      body:[
        "An architecture decision record (ADR) captures a decision, the context that forced it, the options considered and the consequences accepted. Its value arrives months later, when someone asks why the system is built this way — and its weakness is usually a constraint it never addressed.",
        { list:[
          "The stakeholder constraint that drove the decision, named explicitly.",
          "The alternatives considered and why each was rejected.",
          "The trade-off accepted, and the residual risk that remains.",
          "What would cause the decision to be revisited."
        ]},
        { key: "A useful ADR makes the <strong>trade-off and residual risk explicit</strong> without overstating certainty about model behavior. 'The model will always extract the correct amount' is a claim no ADR should make; 'measured at 98.6% on the held-out set, with human review below a confidence threshold' is." },
        { exam: "A draft ADR that picks a deployment surface but never mentions the residency constraint the legal team raised fails that stakeholder. The revision states the constraint, how the choice satisfies it, and what the choice costs." },
        "A decision can constrain a stakeholder's future options as well as their present ones, and the ADR is where that belongs. If procurement needs a credible exit path to another surface, record which features the design depends on and where they are available. On Microsoft Foundry, for example, Agent Skills and the code execution tool work only on deployments hosted on Anthropic; deployments hosted on Azure reject them. The move stays possible, but only to the hosting option that supports them — a narrowed path the stakeholder must accept knowingly, not discover later. Dropping the features now gives up capability to avoid a constraint the ADR could simply have recorded; deferring the question leaves the stakeholder unanswered by the decision that shapes their options.",
        "Retention constraints are answered the same way: by evidence, store by store. List every component that holds the content in question — application logs, analytics stores, uploaded files, stored agent sessions, caches — with the retention period of each, and enforce the limit where the content actually lives, with a record that deletion ran. Prompt caching is rarely the problem: cache entries live only for the cache lifetime (five minutes by default, an hour if you pay for the longer option) and then expire. The store that usually breaks a thirty-day limit is the organization's own log or data lake, and no vendor statement can take responsibility for a store you operate.",
        { key: "An ADR answers each stakeholder constraint the decision touches with the mechanism, owner and evidence that satisfy it — including how the decision narrows future options." }
      ]},
    { h: "Operational handoff",
      body:[
        "A Claude system entering operation passes to a team that did not build it. The handoff package fails when it omits something the receiving team cannot reconstruct.",
        { table:[
          ["Missing element", "What blocks without it"],
          ["Pinned model version and its deprecation date", "Nobody knows an upgrade is due until it breaks"],
          ["Prompt and eval suite ownership", "Changes ship unevaluated, or not at all"],
          ["Dependencies: MCP servers, Skills, keys, quotas", "An outage or rotation nobody knows how to handle"],
          ["Runbook: degraded mode, rollback, escalation", "Incidents improvised at the worst moment"],
          ["Known limitations and the cases routed to humans", "The team removes a safeguard it did not understand"],
          ["Assumptions: traffic volume, input distribution, cost ceiling", "Drift goes unnoticed because nobody knew the baseline"]
        ]},
        { key: "Test a handoff by asking what the receiving team would have to <strong>ask the builders</strong>. Every such question is a missing assumption, dependency or runbook entry." },
        "Two kinds of item are routinely left out because the builders never thought of them as items. The first is the <strong>human checkpoint</strong>. A review queue for low-confidence cases is a control only while someone staffs it; if the build team's analysts covered it during the pilot, the handoff must name the team that staffs it afterwards, the service level it works to, and what happens when it backs up. A dashboard of queue depth shows the problem growing without assigning anyone to fix it.",
        "The second is the <strong>safety limit</strong>. Turn caps, spend caps and similar bounds on an agent loop are often configurable, and a limit switched off for a load test and never documented is invisible to the team that inherits it. Hand over each limit with its expected setting, how to verify it is on, and who acts when it fires — so a disabled control is noticed before it costs money.",
        "Runbook entries should follow the failure modes the system has actually shown, with the signal that distinguishes each and the steps that resolve it. A burst of <code>429</code> errors means your organization has hit a rate limit and calls for backoff and quota action; <code>529</code> means the API is temporarily overloaded and calls for backoff and, where available, fallback. Silent failures need the most care: an index that stops refreshing produces confident wrong answers rather than errors, so the entry must say how to check freshness, how to rerun ingestion, and how to confirm the fix by checking that answers cite current documents.",
        { key: "Every control in the design — human gate, spend limit, credential — needs an owner who will still exist after handoff, an expected state, and a way to see that it is working." }
      ]},
    { h: "Life after launch",
      body:[
        "The most consequential sentence in this domain is that these systems do not have a finished state. A conventional service that nobody touches keeps behaving as it did; a Claude-backed one drifts, because the inputs and users' expectations change even when your code does not, and the model you pinned will eventually be retired on a schedule you do not set.",
        "This is why 'quality complaints are rising and nothing in our system changed' is such a common scenario. Nothing in the system did change. The traffic changed, or what users expect of it did, and without continuous measurement the first signal is a complaint.",
        { list:[
          "Refresh the eval set from production traffic, including new failure cases.",
          "Watch cost per task, validation-failure and retry rates, not just uptime.",
          "Re-validate before moving to a new model version, and keep the previous one deployable until the new one is proven.",
          "Name the team that owns the prompt and the evals — individual ownership does not survive people changing roles."
        ]},
        { key: "Launch moves the system into <strong>steady-state operation</strong>, not completion. Measurement and tuning continue, and somebody has to be funded to do them." },
        { why:{ q: "Why does ownership belong with the service team rather than a central AI function or the original engineer?",
          a: "Prompts and eval sets are operational assets that go stale, and keeping them current needs two things: visibility of the real traffic, and the authority to change the system. The team running the service has both. The original engineer has the context but eventually moves on, taking it with them — and a central function has neither the domain signal to notice that a particular failure matters nor the capacity to watch every service. Centralizing the standards while distributing the ownership is usually the arrangement that holds." } },
        "Pinning deserves precision, because it is easy to overstate in both directions. A pinned, dated model ID holds the model still: the provider does not silently swap a successor in behind it. So when complaints rise and the prompt, code and pinned version are all unchanged, the cause is almost always outside the system — the input mix has broadened, or users' expectations have risen as they got used to it. Drift of that kind leaves no trace in your logs except the complaints, which is exactly what continuous measurement exists to catch.",
        "What a pin does not do is make the model permanent. Models are deprecated and then retired, and requests to a retired model fail. Retirement is announced in advance — for publicly released models Anthropic gives at least 60 days' notice — so it is a scheduled event in the system's life, not a surprise. A contract clause promising 'the same model for the duration' of a multi-year agreement cannot be kept; the supportable commitment is a governed migration within the notice period, re-validated against the agreed evaluation suite before cutover.",
        { key: "A pin controls when behavior changes, not whether the model exists. Commit to evaluation-gated migration, never to permanence." }
      ]},
    { h: "Pilots, fair comparisons and post-launch reviews",
      body: [
        "A successful pilot is the moment leadership wants to scale, and the moment the architect most needs to ask what the pilot actually proved. Pilots are usually run by motivated volunteers, on selected cases, with the build team close at hand to smooth over problems. At scale the users are indifferent, the inputs are messy, and nobody is standing by. The risk to raise is not an objection to rolling out but a validation question: what evidence would show readiness under realistic conditions?",
        "That question is best answered by designing the pilot to replace assumptions with measurements from the start. It should establish quality on the real distribution of inputs, not a curated sample; the true loaded cost per unit of work, including human review and rework; and which failure modes occur and how each is detected. Whether users prefer the new system is worth knowing, but preference does not tell you whether the system is safe or economic to scale.",
        "When stakeholders want to compare the system against the manual process it replaces, the fair comparison runs both over the same cases and measures the manual process's own error rate. Comparing a measured system against an idealized human — or against the standard the manual process is supposed to meet rather than what it achieves — reliably makes the system look worse than it is.",
        "After launch, a review closes the loop on the original case. It asks whether the measured outcome matched the business case, which failure modes actually occurred against those anticipated, and what the design got wrong and should change. Operational counts such as total model calls belong on a dashboard; on their own they carry no decision.",
        { key: "A pilot, a comparison and a post-launch review all do the same job: put a measurement where an assumption was, on realistic inputs, against an honest baseline." }
      ]}
  ],
  confusions:[
    { a: "A single accuracy number", b: "Accuracy with its distribution", split: "One number hides which segments fail and what each failure costs." },
    { a: "Pilot cost x volume", b: "A range with named drivers", split: "Context growth, cache behavior and review effort all change at scale." },
    { a: "Launched", b: "Finished", split: "Inputs drift and versions move. Steady-state operation is not completion." },
    { a: "Availability SLA", b: "Correctness SLA", split: "Infrastructure can be committed; per-request correctness cannot." },
    { a: "ADR stating a choice", b: "ADR stating the trade-off", split: "What was decided versus what it cost, what risk remains, and which constraint it answers." }
  ],
  checks:[
    { q:"Discovery notes say 'the assistant will never give wrong advice'. What do you do with that requirement?",
      a:"Do not accept it silently. Replace it with a clarified requirement the architecture can meet — a measured error rate on a stated set plus a defined path for wrong answers, such as human review — or specify an architectural change that makes the original requirement achievable." },
    { q:"What must a handoff package contain for a team taking over a Claude system?",
      a:"The pinned model version and its deprecation date; prompt and eval suite ownership; dependencies such as MCP servers, Skills, keys and quotas; a runbook for degraded mode, rollback and escalation; known limitations and cases routed to humans; and baseline assumptions for traffic, input distribution and cost ceiling." },
    { q:"A stakeholder wants one accuracy number to decide on. What do you give them?",
      a:"The number with its distribution and consequence: the measured error rate, which segments fail, what a failure costs, what the design does about those cases, and the residual risk — not a lone figure that will be quoted without its caveats." },
    { q:"What makes a cost projection defensible rather than optimistic?",
      a:"It is a range with its drivers named — context size, cache hit rate, tier mix, retries and review effort — measured on real traffic rather than pilot cost multiplied by volume, and it says which assumption would move it most." },
    { q:"What can and cannot go into an SLA for an AI-backed capability?",
      a:"Can go in: endpoint availability, latency percentiles, behavior when the model is unavailable, and measured accuracy on a defined eval set. Cannot: correctness of any individual response, that output never needs correction, or that accuracy transfers to unseen inputs." },
    { q:"Quality complaints rise six months after launch and your code has not changed. What happened?",
      a:"The inputs drifted or the model version moved. These systems have no finished state, and without continuous measurement — eval refreshes from production traffic, cost and failure-rate monitoring — the first signal is a complaint." },
    { q:"Who should own the prompt and eval suite long term, and why?",
      a:"The team that runs the service, because it has both visibility of real traffic and authority to change the system. The original engineer eventually moves on, and a central function lacks the domain signal and capacity; centralize the standards, distribute the ownership." }
  ]
},

{ exam: "CCAR-P", d: "p6", mins: 29,
  big: "At Professional level, models, prompts and context are production assets with versions, owners, budgets and failure modes — not text someone tunes until it looks right.",
  sections:[
    { h: "Tier selection under binding constraints",
      body:[
        "Tier questions state a workload profile — volume, latency target, cost ceiling, quality bar — and ask which tier satisfies all of them. The method is elimination: a tier that breaks any binding constraint is out, however good it is on the others.",
        { table:[
          ["Workload profile", "Usually binds", "Typical choice"],
          ["High-volume classification or extraction, tight latency", "Latency and cost", "The fastest tier that clears the quality bar"],
          ["Everyday drafting, coding assistance, tool use", "Balance of all three", "The mid tier"],
          ["Hard multi-step reasoning where errors are costly", "Quality", "The most capable tier, with effort tuned"],
          ["Mixed pipeline", "Different constraints per step", "Route per step"]
        ]},
        { key: "Select the tier that satisfies <strong>every binding constraint</strong>, and say why each rejected alternative fails — too slow, over budget, or below the quality bar on the cases that matter." },
        "Some constraints act before quality is even compared. A data-handling obligation is the usual one: models designated as <strong>Covered Models</strong> require 30-day retention, which a Legacy zero-data-retention arrangement does not allow unless Anthropic expressly authorizes it, so under such an arrangement they are simply not candidates, however well they score. Apply eligibility first, then the measured thresholds, then cost among what remains. When someone asks why the strongest model was not chosen, the answer names the binding constraints it breaks — retention eligibility, budget at real volume — rather than arguing about quality.",
        "The factors that decide fitness for a production path are measured quality on representative examples, cost and latency at expected volume, and <strong>rate-limit headroom</strong> for peak traffic. A model that clears the bar on average but cannot be called often enough at the peak fails the workload. A release date is not on the list: a newer model is not automatically better for a specific task, and recency is at best a proxy for measurement you should do.",
        "Routing per step has a sibling: routing per input within one step. When most inputs are easy and a known slice is hard, run everything on the cheap tier that handles the easy majority and escalate the hard slice to the tier that clears the floor on it. The escalation should hang on an objective signal — a validator flag, a document type, a detected condition — not on the model's own impression of difficulty.",
        { key: "Eliminate on eligibility and binding thresholds first, then minimize the secondary objective; route each slice to the cheapest tier that clears the floor for that slice." }
      ]},
    { h: "Diagnosing an underspecified system prompt",
      body:[
        "Degraded or inconsistent output from a stable model usually traces to what the system prompt leaves open: scope (what the assistant should and should not handle), format (the shape of every answer), and behavior (how to act when unsure, when to refuse, when to escalate). Each gap lets the model choose differently from run to run.",
        { key: "Revise to constrain <strong>scope, format and behavior</strong> — without over-constraining. A prompt that dictates wording for every case strips out the legitimate variation users need and breaks on the first case it did not anticipate." },
        "Over-constraint has its own signature: stilted answers, refusals of reasonable adjacent requests, and rules that contradict each other at the edges. The fix is to state the principle and the boundary, with an example or two, rather than enumerating cases.",
        "A format requirement the model cannot see the reason for is one it can only guess at. Telling the model where its output goes — a plain-text field that cuts long lines, a reader who is deciding on a position, a downstream parser — lets it meet constraints nobody listed. Emphatic rules in capitals fix one symptom; post-processing in code is a useful safety net but leaves the model writing for the wrong destination.",
        "Two underspecifications recur in summarization and research assistants. The first is grounding: if the prompt never says that claims must come from the provided sources, and never offers an alternative to guessing, speculation fills the gaps. State the rule and the alternative — cite the source, or say the point is not covered. The second is audience: naming the reader and what they will do with the answer tells the model what to put first, which fixes ordering problems without fixing a word count.",
        "Contradictory instructions are a common product of prompt decay, and they produce output that flips between the two behaviors. Moving one rule above the other, or adding examples that favor one side, only shrinks the inconsistency while both rules remain. Reconcile them into a single rule that says when each behavior applies.",
        "Prompts written for older models often push hard — always use this tool, never skip that step — because those models under-did the behavior. Current models follow system prompts closely, so the same wording now overtriggers: the tool gets called on greetings and thanks. Deleting the guidance throws away the useful part; the fix is to soften the wording and describe when the behavior applies and when it does not.",
        { warn: "Over-emphasis is a form of over-constraint. On a model that follows instructions closely, ALWAYS and NEVER become literal, and a description of the cases works better than volume." }
      ]},
    { h: "Choosing the technique for the failure",
      body:[
        "Each prompting technique addresses a particular failure pattern, and using a heavier one than the failure needs spends tokens for nothing.",
        { table:[
          ["Observed failure", "Technique", "Cost note"],
          ["Inconsistent format or tone", "Few-shot examples", "Cacheable if placed in the stable prefix"],
          ["Unparseable or shape-drifting output", "Structured output with a schema", "Enforces shape at the API"],
          ["Errors on multi-step problems", "Native thinking, effort tuned to the task", "Billed as output; raise only where accuracy improves"],
          ["Need to inspect or audit the reasoning", "Prompted reasoning in tagged output", "Visible tokens; adds length"],
          ["Simple, well-specified task done well", "Zero-shot — leave it", "Cheapest"]
        ]},
        { key: "Match technique to failure: examples for <strong>consistency</strong>, schemas for <strong>shape</strong>, thinking for <strong>reasoning</strong>. Prompted reasoning versus native thinking is a choice between visible, auditable steps and the model's own internal reasoning at a tuned effort." },
        "Few-shot examples teach whatever they have in common, intended or not. If every example is short and names one item, the model will keep outputs short and name one item even when the input is long and names several. Choose examples that vary along the dimensions real inputs vary — length, number of entities, edge cases — so the only pattern they share is the one you want copied.",
        "When an error analysis shows mistakes concentrated in a few confusable pairs of categories, examples for every class spend the token budget on classes that are not failing. Aim at the boundary instead: a few short, correctly labeled examples that sit near each confused boundary, plus a one-line decision rule stating what separates the pair. The same targeting applies to extraction — a definition and a couple of examples for the one field where errors cluster, rather than full worked examples on every call.",
        "When output must match a schema, use <strong>structured outputs</strong>: the schema goes in <code>output_config.format</code>, and constrained decoding guarantees parseable JSON with the required fields and types, which removes parse failures and their retries. The exceptions are a refusal or a response cut off at <code>max_tokens</code>, which your code checks through <code>stop_reason</code>. Pleading for valid JSON in the prompt makes it more likely, not certain, and a lenient parser just moves incomplete records downstream. Prefilling the assistant turn with an opening brace is not an option either: a prefilled assistant turn returns a 400 error on recent models, including Claude Opus 5.5, prefill is incompatible with structured outputs, and a prefix never guaranteed required fields.",
        "Structured outputs do not support every JSON Schema keyword. Numeric bounds such as <code>minimum</code> and <code>maximum</code>, and string length limits, are among the unsupported keywords, and a schema that uses one is rejected with a 400 error. The pattern is to state the bound in the field's description and enforce it in code once the guaranteed shape arrives; the SDK helpers do exactly this transformation, and the helpers that validate responses check the result against the original constraints.",
        { key: "The schema guarantees shape; your code still enforces value constraints the schema feature cannot express." }
      ]},
    { h: "Token economics and reusable packaging",
      body:[
        "At volume, what each request carries is a cost line. Analyzing context composition against a token budget means asking, block by block, whether the content is task-relevant and whether it changes between calls.",
        { list:[
          "Tool definitions and instructions that every call needs: keep, place first, cache.",
          "Reference material used by a minority of calls: retrieve or load on demand instead of always sending.",
          "Conversation history and old tool results: summarize or clear once they stop mattering.",
          "Per-request data: keep after the last cache breakpoint."
        ]},
        "Packaging helps the same goal. Modular prompt components — a shared preamble, per-task instructions, per-request data — keep the stable parts byte-identical across calls so caching can reuse them. Skills go further: procedural instructions load only when a task needs them, rather than riding along in every request's system prompt.",
        { key: "Put <strong>stable content before dynamic content</strong>, place breakpoints at the end of each stable layer, and move occasional procedures into Skills. Reuse follows from structure, not from hoping prefixes match." },
        "The cheapest token is the one never sent. When a tool returns a large record and the agent uses four fields of it, trim the result at the source — return those fields and a short summary. Asking the model to ignore the rest still pays for every token and leaves them competing for attention, and clearing old results later still sends each one at least once.",
        "Budgets built from word counts carry a hidden assumption: the ratio of tokens to words. Tokenizers change between model generations, and newer ones can produce more tokens for the same text, so a ratio measured on an older model undercounts. Before revising a budget after a migration, re-measure sample prompts on the target model with the token counting endpoint.",
        "Work that does not need an immediate answer — an overnight generation job with a morning deadline — belongs on the <strong>Message Batches API</strong>. It bills every token in the job at half the standard price, takes the load off synchronous rate limits, and works alongside prompt caching, with the two discounts stacking. Most batches finish well within an overnight window, though there is no latency guarantee, which is why it suits jobs with slack and not interactive traffic."
      ]},
    { h: "Prompt caching mechanics",
      body: [
        "Caching stores a prefix and lets later requests read it at a fraction of the input price, but writing the cache costs more than sending the same tokens uncached. So the economics turn on reuse: a substantial prefix read many times pays; a prefix written and never read back costs more than no caching at all. Every diagnosis of a poor hit rate comes back to one of four contract details.",
        { table: [["Contract detail", "What it means for design"], ["Prefix order is <code>tools</code>, then <code>system</code>, then <code>messages</code>", "A change in an earlier level invalidates it and everything after. Tool definitions emitted in a varying order break the prefix before the system prompt is reached, whatever order the JSON body uses."], ["At most four explicit breakpoints per request", "Spend them at the boundaries between layers that change at different rates: end of the stable instructions, end of a per-matter document, the latest block of a growing conversation."], ["A minimum cacheable length per model", "A prefix below it (512 tokens on the current Opus, Sonnet and Haiku models) is processed uncached with no error. Zero cache-creation and zero cache-read tokens on identical requests is the signature. The same zeros appear when no breakpoint is set at all, so confirm a <code>cache_control</code> marker is actually in the request before blaming length."], ["A lifetime: five minutes by default, one hour as an option", "The default only pays when the next read arrives within it. The one-hour lifetime costs more to write and suits users whose messages are minutes apart."]] },
        "Cache entries are written only at breakpoints. In a long agent session with breakpoints fixed at the system prompt and the first message, everything after the first message is billed as uncached input on every turn. Placing a breakpoint on the last block of each request lets every turn write an entry the next turn reads.",
        "Caching is not the answer for sparse traffic. If requests arrive further apart than any cache lifetime and each needs a small part of a large document, almost every request pays a write; retrieving the needed sections is what cuts tokens. Caches are also isolated by workspace on the Claude API, so splitting tenants into separate workspaces stops them sharing a common prefix — order content from most shared to least shared within one workspace instead.",
        { key: "Read the usage fields before changing anything: writes without reads point to lifetime or prefix mismatch, and zero on both points to a prefix below the minimum." },
        { warn: "Anything that rewrites earlier context — clearing tool results, changing the top-level effort setting — invalidates the cached prefix from that point. Plan those changes to happen rarely and in bulk." }
      ]},
    { h: "Reasoning effort and the context lifecycle",
      body:[
        "Long-running agents need two allocations decided up front: how much reasoning each step gets, and how context is kept healthy as the session grows.",
        { table:[
          ["Context strategy", "What it does", "Fits"],
          ["Context editing", "Clears stale tool results or old thinking from the request", "Tool-heavy sessions where old outputs stop mattering"],
          ["Compaction", "Summarizes earlier context when it nears a threshold", "Long conversations whose thread must survive"],
          ["Memory tool", "Lets the agent write and read files outside the window", "Facts that must persist across sessions or survive compaction"]
        ]},
        { key: "Allocate <strong>effort</strong> by step — lower for routine subagent work, higher for planning and hard judgment — and pick a <strong>lifecycle strategy</strong> that matches the session length and latency budget, instead of waiting for the window to fill." },
        { warn: "Compaction loses detail by design. Anything that must survive exactly — an account number, a constraint the user stated once — belongs in memory or external state, not only in the conversation." },
        "Effort defaults differ between models, and a migration that changes only the model ID inherits the new default silently. Claude Opus 5.5 and Claude Haiku 5.5 default to <code>medium</code>; Claude Opus 5 and most other models default to <code>high</code>. A request that never set effort therefore runs one level lower after moving from Opus 5 to Opus 5.5, and the hardest tasks are the ones that show it. On Opus 5.5 adaptive thinking is always on and effort is the control for how much it reasons — a manual thinking budget is rejected with a 400 error. Set effort explicitly and sweep it on your own evals rather than carrying a setting over.",
        "Varying effort inside a cached conversation needs the right mechanism. Changing the top-level effort value between requests can invalidate cached prefixes from earlier turns, so a team that switches it per turn sees cache reads collapse after each switch. Models that support <strong>per-message effort</strong> let you change the level mid-conversation in a way that preserves the cache; where that is not available, pick one level per conversation and hold it.",
        "Tool-result clearing is configurable, and the defaults do not know which results your task still needs. <code>exclude_tools</code> names tools whose results are never cleared — a specification the agent consults throughout should be one, or the agent will re-fetch it every few turns and quality will fall. <code>clear_at_least</code> sets a minimum amount to clear each time, so clearing happens in larger batches and each cache invalidation buys a worthwhile saving.",
        "Durable state is a design decision with three parts: what must persist across sessions versus within one, what may be summarized versus kept verbatim, and where it lives and who can read it. Persisted conversation state often holds sensitive material, so its access controls are part of the context strategy, not an afterthought.",
        "Lifecycle features are also subject to the data-handling arrangement. For a HIPAA-enabled organization, requests using ineligible features are rejected with a 400 error: server-side compaction, context editing and Managed Agents are not eligible, while the memory tool is client-side and stores data wherever you put it, and a summarization step in your own code involves no API feature at all. Check eligibility before choosing the mechanism, not after the first rejected request.",
        { key: "Set effort explicitly after every model change, vary it per message rather than per request in cached sessions, and configure clearing around what the task must keep." }
      ]},
    { h: "Prompts are deployed artifacts",
      body:[
        "The habit that separates a production system from a prototype is treating the prompt the way you treat code. A prompt change alters system behavior just as surely as a code change does, and if it can reach production without review or evaluation then you have a path to changing behavior that bypasses every control you put around deployment.",
        { key: "Version prompts, review changes, and gate each one on the <strong>eval suite</strong>. Where the text is stored matters far less than whether a change can ship unevaluated." },
        "This also answers the question about several teams writing their own prompt for the same underlying task. The problem is not that the prompts differ in quality — it is that there is no single definition to improve. The fix is a shared, parameterized prompt with the variable parts injected, so one improvement reaches everyone and the shared part has an owner.",
        { warn: "A central team writing every prompt is the over-correction. It removes the domain knowledge that makes a prompt good and becomes a bottleneck; shared components with local parameters is the arrangement that holds." }
      ]},
    { h: "Consistency across tiers and versions",
      body:[
        "Systems that route by difficulty end up running the same logical task on more than one tier, and the tiers do not behave identically. The instinct is to write one prompt and hope; what actually works is to decide what must be invariant and enforce that outside the prompt.",
        { key: "Hold the <strong>output contract</strong> constant in code — schema, validation, required fields — and let the prompt vary per tier. Consistency enforced by validation survives a tier change; consistency written into prose does not." },
        { table:[
          ["Change", "Behavior-neutral?", "Needs re-evaluation"],
          ["Enabling prompt caching", "Yes — same content is sent", "No, but verify the hit rate"],
          ["Dropping to a cheaper tier", "No", "Yes, on the fixed set"],
          ["Shortening the system prompt", "No", "Yes"],
          ["Changing an output schema", "No", "Yes, including downstream consumers"],
          ["Moving to a new model version", "No", "Yes, including the safety cases"]
        ]},
        { key: "Pin a specific model ID, exactly as the models overview publishes it, rather than a moving alias. An alias changes production behavior on someone else's schedule, which turns an upgrade into an event instead of a decision." },
        "Reproducibility for audit is a related promise, and it is easy to over-promise. Identical output for identical input cannot be guaranteed — sampling settings once used for determinism never guaranteed it, and a pinned model is eventually retired, so exact regeneration is not assured. What auditors need is reconstruction: a record of what went in, which pinned version ran, what came out and who approved it. Promise that, because it is a commitment you can keep."
      ]},
    { h: "Prompt decay",
      body:[
        "A prompt that has been maintained for a year tends to accumulate exceptions — a clause for the awkward supplier, a rule for the document format that broke it once, an instruction added during an incident. Each addition was reasonable. The aggregate is a prompt where the directives that still matter compete with rules for cases that no longer occur.",
        { key: "Prune deliberately. Stale instructions do not sit harmlessly; they <strong>dilute the ones that matter</strong> and make the behavior harder to predict and to evaluate." },
        { exam: "When a question says a prompt performs well in testing but degrades in production on the same task, the usual cause is that production inputs are longer, messier or differently distributed — not that the prompt is wrong. Compare the real inputs against the test ones before editing anything." },
        { why:{ q: "Why does a heavily tuned prompt often not transfer to a new model version?",
          a: "Because much of the tuning is compensation for one version's specific tendencies — a workaround for a formatting quirk, an emphasis added because the model kept omitting something. On a new version some of those workarounds are unnecessary, and a few are actively harmful: an instruction compensating for a behavior that no longer exists now pushes the output away from what you want. This is why an upgrade means re-running the suite rather than assuming the tuning carries over, and why the realistic expectation is adjustment rather than either clean transfer or a rewrite." } }
      ]},
    { h: "Context engineering",
      body:[
        "Context assembly is a design problem with a counter-intuitive rule: more relevant material is not better. Everything you include competes for attention with everything else, so retrieved documents, conversation history and tool results all need a deliberate decision about what earns its place.",
        { key: "Decide what the task actually needs and <strong>order it for prominence</strong>. Material in the middle of a long prompt carries less weight than content at either end, so long documents go near the top and the specific ask comes last; when instructions must open the prompt, restate the ask after the document." },
        "For a long-lived assistant the explicit decisions are what to keep, what to summarize, what to drop, and when. Leaving that implicit means the context grows until something breaks, and the failure arrives as gradually worsening answers rather than as an error anyone can trace.",
        { table:[
          ["Context strategy", "When it fits"],
          ["Keep everything", "Short sessions that end well inside the window"],
          ["Prune superseded items", "Long sessions where old tool results stop mattering"],
          ["Summarize older turns", "Long conversations where the thread must survive"],
          ["Start fresh with carried state", "The task has moved on; restate conclusions and constraints"]
        ]},
        { key: "Caching rewards a <strong>stable prefix</strong>. Anything per-request — a timestamp, a user ID, a reordered field — must sit after the breakpoint, or every call misses." }
      ]}
  ],
  confusions:[
    { a: "Prompt stored in config", b: "Prompt under version control with evals", split: "Where it lives matters less than whether a change can ship unevaluated." },
    { a: "One prompt across tiers", b: "One output contract across tiers", split: "Enforce the contract in code; let the prompt vary." },
    { a: "More context", b: "The right context, ordered", split: "Irrelevant material dilutes attention and buries what matters." },
    { a: "Tuning transfers to a new version", b: "Tuning needs re-validation", split: "Workarounds for one version's quirks can hurt on the next." },
    { a: "Compaction", b: "Memory tool", split: "Summarizes the conversation in place versus persists facts outside the window." },
    { a: "Prompted reasoning", b: "Native thinking", split: "Visible, auditable steps in the output versus internal reasoning controlled by effort." }
  ],
  checks:[
    { q:"A workload needs sub-second responses at high volume with a modest quality bar. Which tier, and why do the others fail?",
      a:"The fastest tier that clears the quality bar. The mid tier and the most capable tier fail the latency and cost constraints at that volume, and quality beyond a modest bar earns nothing; any tier breaking a binding constraint is out." },
    { q:"A long-running agent loses an early constraint after compaction. Where should that constraint live?",
      a:"In memory or external state — for example the memory tool — not only in the conversation. Compaction summarizes and loses detail by design, so anything that must survive exactly belongs outside the window." },
    { q:"Several teams wrote their own prompt for the same task. What do you propose?",
      a:"A shared, parameterized prompt with the variable parts injected, versioned and gated on the eval suite, with an owner for the shared part. One improvement then reaches everyone; a central team writing every prompt is the over-correction." },
    { q:"Which optimizations are behavior-neutral and which need re-evaluation?",
      a:"Enabling prompt caching is behavior-neutral (verify the hit rate). Dropping to a cheaper tier, shortening the system prompt, changing an output schema (including downstream consumers) and moving to a new model version (including safety cases) all need re-evaluation on the fixed set." },
    { q:"A prompt performs well in testing and degrades in production. What do you examine first?",
      a:"The production inputs versus the test inputs. They are usually longer, messier or differently distributed, so compare them before editing the prompt." },
    { q:"What must be decided explicitly in a long-lived assistant's context strategy?",
      a:"What to keep, what to summarize, what to drop, and when — for example pruning superseded tool results, summarizing older turns, or starting fresh with carried state. Left implicit, context grows until answers gradually worsen." },
    { q:"Why does adding a user ID near the top of a prompt destroy the cache hit rate?",
      a:"Caching reuses only a byte-identical prefix, and a per-request value like a user ID changes the prefix on every call, so everything after it misses. Per-request data must sit after the last cache breakpoint." }
  ]
},

{ exam: "CCAO-F", d: "a4", mins: 28,
  big: "Prompting at Associate level is about structure and iteration, not clever phrasing. State who it's for, what it's for, and what the output should look like — then change one thing at a time.",
  sections:[
    { h: "The context Claude doesn't have",
      body:[
        "Every business request rests on context you carry without noticing: who the client is, what was agreed last week, which product line is being retired, what 'the usual format' means. Claude starts with none of it unless you supply it. Most first drafts that miss do so because the prompt assumed that shared background.",
        { table:[
          ["Element", "What it supplies", "Example"],
          ["Role", "The perspective and expertise to write from", "An HR business partner preparing for a policy briefing"],
          ["Context", "Background Claude cannot know by default", "The policy changed in March; managers have raised three concerns"],
          ["Task", "The specific thing to produce", "A one-page briefing answering those concerns"],
          ["Constraints", "Limits and exclusions", "No legal advice; under 400 words; neutral tone"],
          ["Source material", "What to work from", "The attached policy and the managers' questions"],
          ["Output format", "The shape of the result", "Three headed sections, a closing list of next steps"]
        ]},
        { key: "Build the prompt from the <strong>business objective, its audience, constraints and source material</strong>, and add the context Claude does not have by default. Aim for a first response that is fit for purpose, not a draft you then rescue." },
        "The most valuable line in many prompts is the one stating what Claude could not otherwise know: a recent decision, an internal acronym, a sensitivity about one stakeholder. It costs one sentence and prevents a confident draft built on the wrong assumption.",
        "A role line deserves a precise expectation. Casting Claude as an HR partner, a lawyer or a senior analyst sets the <strong>register</strong>: the vocabulary, the depth, what to explain and what to take as read. It does not add knowledge or capability. A doctor's perspective does not make clinical claims more reliable, and no persona can supply a date, a policy or a figure that was never given. When a draft is generic because facts are missing, a stronger role is the wrong repair.",
        { key: "A role sets who the output sounds like and who it is pitched at. It does not make the answer more accurate or tell Claude anything it did not already have." },
        "The hidden-context problem shows up most clearly when a prompt moves to a colleague. A prompt you developed in a working conversation quietly depends on you: the documents you choose to paste, the background you add because it is obvious to you, and your judgment that an answer is off, which is why you keep iterating. Run it cold yourself, on their input, and notice which gaps you fill in. Each one belongs in the prompt. Prompts do transfer between people, but only once those assumptions are written into them."
      ]},
    { h: "What makes an instruction work",
      body:[
        "A lot of prompting advice is about phrasing, and at this level almost none of it matters. What matters is whether the instruction contains the information the model would need to do the job well — and the most commonly missing pieces are who the output is for and what it is actually for.",
        "The distinction below is worth internalizing, because the right-hand column is where most effort goes when a prompt is not working. Every item there adds words without adding information, which is why they so rarely help.",
        { table:[
          ["Helps", "Doesn't help"],
          ["Stating the audience and why it exists", "Asking more politely"],
          ["One real example of good output", "Making the prompt longer"],
          ["Saying what to exclude as well as include", "Repeating the instruction"],
          ["Naming the format and length", "Emphatic capitals"]
        ]},
        { warn: "Emphasis adds insistence without adding information. If an instruction was unclear, saying it louder does not clarify it." },
        { key: "Polish the <strong>information</strong> in the prompt, not the tone of the request. Missing audience or purpose is a content gap, not a manners gap." },
        "A useful test for any instruction: would a second person reading it produce the thing you wanted? That means naming the content <em>and</em> the standard it will be judged by. 'Be thorough' fails the test; 'cover these four points, one paragraph each' passes. Length, technical vocabulary and politeness have nothing to do with it.",
        "Inconsistent output, different from run to run, comes from the same place: room for interpretation. Three repairs close it. Replace subjective words such as 'good', 'risky' or 'brief' with criteria that can be checked. Show one example of an acceptable response. And say what should happen in the cases that do not fit cleanly: an incomplete input, a missing value, an item that matches no category. Where output feeds a fixed destination, list the permitted values verbatim, because 'keep the names consistent' gives Claude nothing to be consistent with. Asking the model to be careful or precise adds words without changing what the instruction specifies.",
        { key: "An instruction is checkable when someone else could act on it and produce what you meant. Inconsistency is a sign it still leaves room to interpret." }
      ]},
    { h: "Audience, purpose, and example",
      body:[
        "Three pieces of information carry most of the weight in an instruction. Audience tells the model who will read the result and what they already know. Purpose tells it what decision or action the output supports. A concrete example shows the shape of success instead of describing it in adjectives.",
        { key: "Three things carry most of the weight: <strong>audience, purpose, and a concrete example</strong> of the output you want." },
        "Audience and purpose let the model handle cases you didn't anticipate. Format alone produces output that is correctly shaped and wrongly pitched — technically compliant and useless. A summary written for a board paper and one written for the engineering team might both be five bullets, and almost nothing else about them should be the same.",
        "Purpose is the piece people skip when they feel rushed. 'Summarize this' is not a purpose; 'summarize so a store manager can explain the budget change to their team' is. The second constrains length, vocabulary, and which details matter without you having to list every constraint.",
        { exam: "When a sales manager wants weekly pipeline summaries in the same layout every time, describing the format in a longer paragraph is weaker than adding one example summary in exactly the layout she wants." }
      ]},
    { h: "Show, don't describe, the format",
      body:[
        "When output keeps arriving in the wrong shape — headings wrong, columns missing, tone drifting — the instinct is to describe the format more carefully. That usually adds another paragraph of competing instructions. Showing one real example of the exact structure is more reliable, because the model matches a demonstrated shape far more easily than it reconstructs one from adjectives.",
        { key: "Give one example of the exact output structure rather than describing it. The model matches a <strong>demonstrated shape</strong> far more reliably than a described one." },
        "A good example is short enough to scan and specific enough that a wrong layout would look obviously different. Include the labels, the order, and one sample of the voice you want. If house style matters, put a real past output in the prompt or the Project rather than saying 'professional but friendly'.",
        { table:[
          ["Describe", "Show"],
          ["'Use clear headings'", "Paste a three-heading sample"],
          ["'Keep a consistent table'", "One filled row with column names"],
          ["'Match our tone'", "Two sentences from a past approved draft"],
          ["'Be concise'", "'Aim for 120–150 words' plus a sample"]
        ]},
        { warn: "An example that is itself messy teaches mess. Curate the specimen the way you would curate a style guide." },
        "Examples pay off most where the requirement is about <strong>form</strong>: format, style, voice, how edge cases look. Prose describes these poorly. Examples do not make a factually hard question easier. If the answer depends on facts, supply the source material. And examples make the prompt longer, not faster.",
        "Even a fully specified prompt (tone, length, required points) gains from an approved sample, because adjectives like 'warm' only gesture at a voice the sample actually carries: its sentence habits, how it handles being at fault. The real risk is that Claude copies the sample's content instead of addressing the new case. Manage that by saying the example is there for voice, not content. Don't withhold it."
      ]},
    { h: "Decomposing complex requests",
      body:[
        "Task decomposition is a named objective. A request bundling research, analysis and drafting into one prompt produces output that is mediocre at all three.",
        "The reason is worth understanding rather than just accepting. Each of those is a different kind of work with different standards — research wants coverage, analysis wants judgment, drafting wants polish — and asking for all three in one pass means none of them gets full attention. You also lose the ability to notice where it went wrong, because by the time you read the draft the research that fed it has disappeared from view.",
        { key: "Break a complex request into steps you can <strong>check between</strong>. Catching a bad research step early is cheaper than discovering it in the final draft." },
        "Splitting the work has a second benefit people underuse: it gives you a place to correct course. If the research step returns something thin, you fix it there for a fraction of the effort of rewriting a finished draft built on top of it. Naming the workstreams you need — for example IT, facilities and communications in a move plan — also prevents a long answer that still skips an entire strand.",
        { key: "Decomposition is how you get both <strong>coverage and a place to intervene</strong>. Length alone does not guarantee either." },
        "For a deliverable you will build over several sessions, a Project is the natural container for the staged prompts: the shared context loads every time, and each stage — outline, research, draft, review — becomes its own conversation with a validation checkpoint before the next.",
        "Decomposition has a cost, so match it to the size of the job. Staging is for deliverables too large or multifaceted for one request to handle well. A two-paragraph notice needs one request that states the facts, audience, channel and length, then a quick read. An outline-draft-review workflow there adds effort without reducing any risk.",
        "Where you do split, two steps are easy to forget. First, when the parts are drafted separately, add an <strong>integration pass</strong> that checks the parts against each other: matching units, totals that equal the sum of the sections, no contradictions between sections. Each section can be right on its own while the whole is inconsistent. Second, high-volume review (hundreds of claims, dozens of contracts) works in batches with one instruction and a per-item record: a verdict and a reason for <em>every</em> item, not just the exceptions. An exceptions-only list cannot show whether the rest were looked at.",
        "A checkpoint must test the failure that step can produce. Extraction fails by <em>omission</em> as well as by error. Spot-checking a few rows confirms the rows that are there and says nothing about rows that were dropped. After an extraction step, reconcile counts against the source's own totals before anything is ranked or drafted from it.",
        { warn: "A sample check proves accuracy, not completeness. If a step can drop records, check the count." }
      ]},
    { h: "Analysis versus brainstorming",
      body:[
        "Different kinds of work need different things said about them, and a prompt that works beautifully for drafting can produce something useless for analysis. The table below is worth reading as four separate recipes rather than a list — what each task type needs is genuinely specific to it.",
        { table:[
          ["Task", "What the prompt needs"],
          ["Analysis", "The criteria to judge against, and what to ignore"],
          ["Research", "Scope, recency bounds, and that sources must be named"],
          ["Drafting", "Audience, tone, length, and a sample of house style"],
          ["Brainstorming", "Explicit permission to be speculative, and how many options"]
        ]},
        "The last row is the one that surprises people. Without explicit permission to speculate, output tends toward the safe and conventional, which is exactly wrong for brainstorming — you end up with four obvious ideas presented carefully. Saying that half-formed suggestions are welcome, and asking for a specific number, changes what comes back considerably.",
        { key: "Brainstorming and analysis want <strong>opposite</strong> things. One wants range, the other wants a single defensible answer — a prompt that doesn't say which gets a muddle of both." },
        { exam: "Generating twenty possible program names wants breadth and variety; analyzing support tickets for the three most common complaint types wants counts with evidence from the team's data. The same detailed template fits neither well." },
        "Two more task types are worth recognizing, because they are often mistaken for summarizing.",
        { table: [["Task", "What the prompt needs"], ["Extraction", "The exact fields, a fixed structure such as a table, source references, and what to record when a value is missing"], ["Critique", "A critical perspective to adopt, and a request for specific weaknesses and how to test each"]] },
        "<strong>Extraction</strong> pulls specific facts out of a source: renewal dates, action items, each motion's wording and vote count. Asking for a summary invites paraphrase, which is the wrong output when the reader needs a record. Name the fields, ask for a table with references back to the source, and say how missing values should appear so they can be checked. When a judgment task such as a recommendation memo depends on extracted data, run the extraction first, check it, and build the judgment on the checked list. Never ask for both at once.",
        "<strong>Critique</strong> fails in a different way. An open question like 'what do you think of this?' tends to come back as an agreeable summary of the plan's strengths. If what you need is the weak points, ask for them: adopt the skeptic's perspective (the owner, the reviewer, the opposing counsel), name a number of weakest assumptions, and ask how each could be tested."
      ]},
    { h: "Targeted iteration",
      body:[
        "Almost nobody gets a prompt right first time, and that is fine — what separates quick iteration from slow is whether you can tell which change helped. Changing four things at once and seeing better output teaches you nothing you can reuse, because you do not know which of the four mattered or whether one of them made things worse while the others compensated.",
        { key: "When output is wrong, change <strong>one thing</strong> and observe. Rewriting everything at once tells you the result changed, not what caused it." },
        "Test against the same handful of past examples each time rather than whatever arrived today. Fixed examples make a comparison possible; moving ones mean an apparent improvement might just be an easier document. A communications specialist who tried three wording changes at once and cannot tell which helped should go back to the working prompt and change one thing at a time, retesting on the same materials.",
        "Record the edits you make each run. A recurring edit is a missing instruction — fold it into the prompt rather than fixing it by hand every time.",
        { why:{ q: "Why does a long prompt often work worse than a short one?", a: "Instructions compete for attention. In a long prompt the critical requirement sits among a dozen others of equal apparent weight, and adding another sentence to fix a problem usually dilutes the ones already there. Length is rarely the fix for a clarity problem — a specific example almost always beats another paragraph of description." } },
        "Your fixed examples have to cover the cases the prompt will really meet. A revised refund prompt tested on one straightforward full refund tells you nothing about partial or denied refunds. Choose a small set that spans the case types, and compare the new prompt with the old one on that set before rolling it out.",
        "The same set protects a prompt once a team shares it. Keep a few example inputs alongside the output each one should produce, and anyone who edits the prompt can check that nothing broke. Comments and change logs explain intent, but they do not catch regressions.",
        "Watch for patches piling up. Adding one instruction per run, each fixing the last defect, can leave a prompt whose instructions contradict each other, such as every detail included alongside a tight word limit. The output then satisfies some instructions and ignores others unpredictably. Another patch, even 'follow all instructions above', cannot fix a contradiction. Consolidate into one prompt that settles the conflict and states which details matter most.",
        { key: "Test on a set that spans the real case types, keep it with the prompt as a regression check, and consolidate patches before they start contradicting each other." }
      ]},
    { h: "When to stop iterating",
      body:[
        "Iteration has a stopping point. Once the prompt succeeds on your fixed past examples, further polishing often trades robustness for overfitting — you are tuning to quirks of the test set rather than to the job. Stop when the remaining failures are rare edge cases you can handle in review, not when every adjective feels perfect.",
        { key: "Stop when the prompt is <strong>good enough on your real examples</strong> and further edits no longer change the failure modes that matter." },
        { list:[
          "Failures that remain are rare and catchable in review.",
          "The last two edits did not move quality on the fixed set.",
          "You are rewriting for preference, not for a named defect.",
          "Standing rules belong in a Project, not in another paragraph of the prompt."
        ]},
        { warn: "Endless iteration is often a sign the work needs configuration (Project instructions, an example file, a Skill) rather than one more sentence in the chat prompt." }
      ]},
    { h: "Diagnose before you rewrite",
      body:[
        "When output comes back wrong, the natural response is to start rewriting the prompt. It feels productive and it is usually the slowest route to a fix. A rewrite changes many things at once, so if the result improves you do not know which edit did it, and if it gets worse you have lost the version that was partly working. Worse, most bad output has a specific and recognizable cause, which means the fix is often a single sentence — or a settings check — rather than a new prompt.",
        "The useful habit is to name the symptom first. Each of the common failures points at a different cause, and once you can tell them apart the correct fix is usually obvious.",
        { table:[
          ["Symptom", "Likely cause", "Fix"],
          ["Wrong format", "Underspecified output", "Show one example of the shape"],
          ["Too long or too short", "No length constraint", "State word or bullet count"],
          ["Vague, hedging, generic", "Context saturation, or no criteria", "Fresh conversation; or state the criteria"],
          ["Ignores detail you gave", "Buried in a long prompt or crowded out", "Restate it near the end"],
          ["Confidently wrong", "Insufficient grounding", "Supply the source; verify the claim"],
          ["Worked before, not now", "The inputs changed", "Compare a failing input to one that worked"],
          ["Feature never fires", "Prerequisite off or unset", "Check settings before rewriting"],
          ["Same edit every run", "Missing standing instruction", "Fold the edit into the prompt or Project"]
        ]},
        { key: "Match the symptom to a cause before changing anything. A full rewrite discards what was working and hides which change helped." },
        "Diagnosis starts one step earlier when someone else reports the problem. Before changing a prompt because a colleague says the answer was wrong, establish whether it was actually wrong or only different from what they expected: a different emphasis, a format they had in mind but never stated. Many 'wrong answer' reports are unstated expectations, and changing the prompt first risks fixing something that was not broken.",
        "Position matters in a long prompt. Material buried in the middle competes with everything around it. Anthropic's prompting guidance recommends putting long documents near the top of the prompt, above the query, instructions and examples, so the specific question comes at the end, after the material it is about. That is why a buried instruction is fixed by moving or restating it after the document rather than repeating it louder."
      ]},
    { h: "Naming the specification gap",
      body:[
        "When a prompt underperforms, the deficiency is almost always in what the prompt specified rather than in the model. Four kinds of gap account for most cases, and each has a different repair.",
        { table:[
          ["Gap", "Sounds like", "Repair"],
          ["Missing context", "Generic output that could apply to any company", "Supply the background Claude could not know"],
          ["Ambiguous instruction", "A reasonable reading you did not intend", "Say exactly what you mean, ideally with an example"],
          ["Absent constraint", "Too long, wrong tone, includes what you wanted left out", "State the limit or exclusion explicitly"],
          ["Wrong strategy for the task type", "Safe, conventional ideas when you asked for a brainstorm; loose speculation when you needed analysis", "Use the approach that task type needs"]
        ]},
        { key: "Attribute the miss to a <strong>specification gap</strong> — missing context, ambiguous instruction, absent constraint, or wrong strategy — and the fix usually follows directly." },
        "Then decide how to proceed. <strong>Iterate</strong> when the output is close and one gap explains the miss. <strong>Restart</strong> in a fresh conversation when the thread is long, saturated, or carrying a misunderstanding forward. <strong>Change approach</strong> when the strategy was wrong for the task — a single request where staged work was needed, or chat where a Project or a Skill would carry the standing context.",
        { exam: "A generic, off-target draft after a one-line request is a missing-context problem. The expected fix adds audience, purpose and background — not a request to 'be more specific', and not a more capable model." }
      ]},
    { h: "Saturation versus missing criteria",
      body:[
        "Vague, hedging, generic output is the symptom people treat as one problem. It is two. A conversation that has accumulated so much material that early instructions no longer carry weight produces the same surface as a prompt that never said what a good answer looks like.",
        { key: "Tell them apart with a <strong>fresh chat test</strong>: same prompt, new conversation. If the output sharpens, it was saturation; if it is just as vague, the criteria were missing all along." },
        "Saturation fixes are operational: start fresh, restate only what still matters, and move standing context into a Project so you are not re-pasting history. Criteria fixes are instructional: name the audience, the decision the output supports, and what counts as done — preferably with one example of a good answer.",
        { warn: "Do not treat 'be more specific' as a diagnosis. Specificity about length is not the same as criteria for quality — and neither is a substitute for checking whether the conversation itself is saturated." },
        { why:{ q: "Why does rewriting a long conversation's prompt often fail even when the new wording is better?", a: "Because the new instruction is competing with everything already in the thread. You improved one sentence while the model is still attending to a crowded history. The fresh-chat test separates 'the prompt was unclear' from 'the context buried a clear prompt'." } }
      ]}
  ],
  confusions:[
    { a: "Longer prompt", b: "Clearer prompt", split: "Length dilutes. One concrete example beats another paragraph." },
    { a: "Describing the format", b: "Showing the format", split: "A demonstrated shape is matched far more reliably than a described one." },
    { a: "Analysis prompt", b: "Brainstorming prompt", split: "One wants a single defensible answer, the other wants range." },
    { a: "Changing several things at once", b: "Changing one thing and retesting", split: "Only isolated changes teach you which edit helped." },
    { a: "Keep polishing forever", b: "Stop when fixed examples pass", split: "Further edits often overfit preference rather than fix real failures." },
    { a: "Rewriting the prompt", b: "Diagnosing the cause", split: "A rewrite discards what worked and hides which change helped." },
    { a: "Ambiguous instruction", b: "Missing context", split: "Claude misread what you asked versus never knew what you knew." },
    { a: "Iterate", b: "Restart or change approach", split: "One gap in a nearly right output versus a saturated thread or the wrong strategy." }
  ],
  checks:[
    { q:"What context does Claude lack by default in a request to brief managers on a policy change?",
      a:"The background only you carry: what changed in the policy and when, the concerns managers have raised, who the managers are and what they already know, and what the briefing is for — plus constraints such as no legal advice, length and tone. Supply it alongside the source material and the output format." },
    { q:"Name the four specification gaps and the repair for each.",
      a:"Missing context — supply the background Claude could not know. Ambiguous instruction — say exactly what you mean, ideally with an example. Absent constraint — state the limit or exclusion explicitly. Wrong strategy for the task type — use the approach that task needs, such as permission to speculate for brainstorming or criteria for analysis." },
    { q:"Output keeps coming back in the wrong format. Most effective fix?",
      a:"Show one real example of the exact output structure — labels, order, a sample of the voice — rather than describing it. The model matches a demonstrated shape far more reliably than a described one; another paragraph of description just adds competing instructions." },
    { q:"Name the three things that carry most of the weight in an instruction.",
      a:"Audience, purpose, and a concrete example of the output. Audience says who reads it and what they already know; purpose says what decision or action it supports; the example shows the shape of success instead of describing it in adjectives." },
    { q:"Why decompose a request rather than asking for everything at once?",
      a:"So you can check between steps. Research, analysis and drafting have different standards, and bundling them makes all three mediocre while hiding where it went wrong. Separate steps let you catch a thin research step early and fix it cheaply, and naming the workstreams prevents silently skipping one." },
    { q:"You've changed three parts of a prompt at once and can't tell what helped. What next — and when do you stop iterating?",
      a:"Go back to the working prompt, change one thing at a time, and retest on the same fixed past examples. Stop when it passes on those examples and further edits no longer change the failure modes that matter — the remaining failures are rare and catchable in review, and you are no longer editing for preference." },
    { q:"Output is vague and hedging. Name two possible causes and how to tell them apart.",
      a:"Context saturation, or no stated criteria. Run the fresh chat test: same prompt, new conversation. If the output sharpens, it was saturation — start fresh and restate only the essentials. If it is just as vague, the criteria were missing — name the audience, the decision it supports and what counts as done." }
  ]
},

{ exam: "CCAO-F", d: "a6", mins: 32,
  big: "Configuration is how a good prompt becomes a team capability. Projects, knowledge, Skills and connectors each solve a different persistence problem — and all of them decay if nobody owns them.",
  sections:[
    { h: "Projects",
      body:[
        "Most people arrive at Projects by way of an annoyance. You have worked out how to explain your team's context to Claude — the house style, the audience, the three things it always gets wrong unless you say otherwise — and you find yourself pasting that same paragraph into every new conversation. It works, and it depends entirely on you remembering to do it. The day you are busy and skip it, the output is subtly off and you may not notice why.",
        { key: "A Project carries <strong>instructions plus knowledge sources</strong> into every conversation, so nobody has to remember to paste context." },
        "That is the answer to any scenario describing the same background being re-pasted, or team members getting inconsistent results from the same task. It is also what turns one person's hard-won prompt into something the whole team benefits from, because the context no longer lives in anyone's memory.",
        "The practical question is what goes in the Project and what stays in the individual request. The line is simpler than it first appears: anything that is true every time belongs in configuration, and anything specific to today's request does not.",
        { table:[
          ["Goes in Project instructions", "Goes in a single prompt"],
          ["Role, tone, house style", "The specific request"],
          ["Standing constraints and conventions", "This week's data"],
          ["Output format rules", "One-off adjustments"],
          ["How to handle recurring edge cases", "Follow-up questions"]
        ]},
        "Getting this wrong in the second direction causes a problem worth knowing about. If you add a one-off instruction to the Project — something you needed for a single awkward document — it does not stay confined to that case. It now shapes every conversation afterwards, steering work it was never meant for, and because it reads as reasonable nobody thinks to remove it.",
        { key: "The test is whether it is true <strong>every time</strong>. If yes, it belongs in configuration, not in the prompt." }
      ]},
    { h: "Knowledge sources and connectors",
      body:[
        "Managing uploaded knowledge and connectors is an explicit objective, and the Associate-level risk is not technical — it is what you connect.",
        "A connector is a standing grant rather than a one-time action. Connecting a mail account does not share the message you had in mind; it shares what that account can reach, for as long as the connection exists. That is often entirely appropriate, and it is a decision about data sensitivity that deserves a moment's thought rather than a reflexive yes.",
        { warn: "A connector to a mail or drive account exposes whatever that account can reach. Scope matters more than convenience, and it is a data-sensitivity decision before it is a configuration one." },
        "Uploaded documents carry a different risk, and a quieter one. A policy document that was accurate when you uploaded it stays in the Project after it has been superseded, and nothing about it looks out of date. Claude will cite it confidently, because supplied knowledge is treated as current — there is no mechanism by which it could know otherwise.",
        { key: "Uploaded knowledge <strong>goes stale silently</strong>. Nothing announces that last quarter's policy document has been superseded — the output just quietly becomes wrong." },
        "The temptation when setting up a Project is to upload everything that might conceivably be relevant, on the theory that more context cannot hurt. It can. A large pile of documents makes it harder to surface the right one, and every extra document is another thing that can quietly go out of date while nobody is watching.",
        { key: "Curate rather than accumulate. Uploading everything makes retrieval worse and raises the chance of an outdated document being used as current." },
        { exam: "When Project knowledge grows beyond the context window on a paid plan, Claude searches for relevant passages rather than loading everything. Retrieval scales; it does not excuse superseded files." },
        "When a document in knowledge has been superseded, the instinct is often to leave it and add a correction: a note saying which file is current, an instruction that the newer one wins, or 'FINAL' in a filename. All of these leave the old figures where Claude can still draw on them. Supplied knowledge is treated as current, so two valid-looking documents cannot be reliably ranked, and a precedence rule depends on Claude comparing them correctly every time. Removing or archiving the superseded file is a certain control where the workaround is only a probable one.",
        { key: "Fix stale knowledge at the source: remove or archive what has been superseded rather than layering corrections, precedence rules or naming hints on top." },
        "Curating also means deciding what kind of material belongs in knowledge at all. Current, approved reference material belongs there, and so do two or three strong past examples that show what good output looks like. What does not belong is Claude's own earlier output uploaded 'so it can build on its work'. Once a generated draft sits beside the primary sources, any mistake in it is read back as if it were an authority, repeated in new answers, and confirmed when Claude checks against its files. Agree on rules for what may be added, and keep knowledge to authoritative sources.",
        { warn: "Feeding generated output back into knowledge turns one early error into settled fact. Past outputs can be style examples; they are not sources." },
        "Connectors deserve the same care in how they are used, not only in what is connected. A connector acts with your own permissions: it reaches what your account can already open and nothing more. Connecting a service does not train a private version of Claude on it, and it does not get around the service's sharing settings. So when Claude cannot find a folder a colleague can see, the usual cause is that you lack access, and the fix is to request it from the folder's owner. Reconnecting does not change your permissions, and having someone download the files and send them to you routes restricted material around the access controls and leaves a copy that will go stale.",
        "Know what a connector actually passes to Claude. When Claude reads a Google Doc through the Drive connector it extracts the text; images embedded in the document, such as a chart or a pricing table pasted as a picture, are not processed. If Claude answers about a document's text but cannot find figures that only exist in an image, put the figures into text or upload the image directly.",
        "By default, an action Claude takes through a connected account on your behalf, such as sending, replying to or forwarding an email, needs your approval first; on Team and Enterprise plans, owners decide whether members may let such actions run without asking. Keep that default, especially when acting for someone else. Approval is only a control if you read what you approve: check names, figures and dates against the source before it goes out, because approving unread is a rubber stamp. Connect only the services the task needs, point Claude at the specific thread or file rather than a whole mailbox, and never paste a password or API key into a chat; connectors use proper authorization.",
        "On a Team plan, a member who cannot find a way to add a connector, for example to a tool's remote MCP server, should ask an Owner: only Owners and Primary Owners add custom connectors for the organization, and members then connect and enable them individually. Once connected, turn off the connector's tools the workflow does not need, such as tools that edit or close records when you only need to read them. That prevents changes you never intended, whether by mistake or through injected instructions. Reserve 'Allow always' for tools you trust to run unsupervised.",
        { key: "A connector acts within your permissions, passes text rather than embedded images, and asks before acting. Least access, read before approving, and only the tools you need." }
      ]},
    { h: "Skills versus connectors versus Project instructions",
      body:[
        "Three mechanisms get confused because each makes Claude 'know more'. They solve different problems, and picking the wrong one either fails silently or creates the wrong kind of persistence.",
        { table:[
          ["Mechanism", "What it is", "When it applies"],
          ["Project instructions", "Standing guidance loaded every chat in that Project", "True every time for this recurring workspace"],
          ["Connectors", "Live links to outside services (Drive, mail, and similar)", "Claude needs current content from an external system"],
          ["Skills", "A package of instructions and files for a specific workflow", "A repeatable procedure Claude should follow when relevant"]
        ]},
        { key: "A <strong>Skill</strong> is a package of instructions and files that teaches Claude a specific workflow. Connectors link live outside sources; Project instructions are always-on standing rules for that Project." },
        "Skills are for procedural know-how — how your team formats a proposal, how to build a particular spreadsheet, the steps of a monthly report. Claude draws on them when the task looks relevant; they are not a paid model upgrade, not a saved chat replay, and not a substitute for connecting Drive when you need live files.",
        "Project instructions are the wrong home for a long occasional procedure that only matters sometimes: they load every session and dilute the rules that always matter. Connectors are the wrong home for a procedure that does not need live external data. Matching the mechanism to the persistence you actually need is most of the configuration skill at Associate level.",
        { exam: "What is a Skill in Claude? A package of instructions and files that teaches a specific workflow — not a connector, not a model add-on, not a replayed chat." },
        { warn: "If colleagues' Skills work and yours never fire, the problem is often settings (code execution, file creation, your skill toggle) — see Feature prerequisites below — not the Project instructions." }
      ]},
    { h: "Configuring a Project for one use case",
      body:[
        "A well-configured Project serves one defined, recurring use case, and each of its layers has a distinct job. Deciding which layer a requirement belongs in is the core configuration skill.",
        { table:[
          ["Requirement", "Layer", "Why"],
          ["'Always write for a non-technical client audience'", "Instructions", "True on every request in this Project"],
          ["The current rate card and service descriptions", "Knowledge source", "Reference material to draw on, not a rule"],
          ["'Build the proposal in our seven-section format, with the pricing table'", "Skill", "A repeatable procedure with a template"],
          ["What this team has learned about the client's preferences", "Project memory", "Accumulates within this workstream only"]
        ]},
        { key: "Instruction for <strong>how to behave</strong>, knowledge source for <strong>what to know</strong>, Skill for <strong>how to do a procedure</strong> — and one Project per workstream, so memory and knowledge stay scoped." },
        "Isolation is the reason for that last rule. Each Project keeps its own memory, and a Project can be set not to draw on your wider account memory at all. Two clients' work in one Project lets each client's terminology, figures and documents leak into the other's drafts.",
        { warn: "A Skill attached to a Project is a dependency like any other. When its owner publishes a new version, the Project's output can change even though nobody touched the Project. Note which Skills a Project relies on, and check the Skill when output shifts." },
        "Account memory is the wrong place for a rule the whole team must follow. Memory is built from each user's own chats and managed in their own settings: a rule one analyst told Claude to remember is not a rule for anyone else, and it is invisible to anyone checking how the Project is set up. Memory also condenses what it learns into short topics rather than storing an exact template. A rule that must hold for every member, whoever writes the request, belongs in the shared Project instructions, which every chat in the Project starts from."
      ]},
    { h: "Upload or connector",
      body:[
        "Both make a source available to Claude; they differ in freshness, scope and noise.",
        { table:[
          ["", "Upload", "Connector"],
          ["Freshness", "A snapshot; goes stale silently", "Reads the current version"],
          ["Scope", "Exactly the files you chose", "Whatever the connected account can reach"],
          ["Noise", "Only what you curated", "Can surface irrelevant or outdated material"],
          ["Fits", "Stable reference documents", "Sources that change often, such as a shared drive or inbox"]
        ]},
        { key: "Upload <strong>stable</strong> references you curate; connect <strong>changing</strong> sources you need current. Either way, keep the knowledge relevant and remove what has been superseded." },
        "A snapshot going stale is a weakness only when you need the current version. Sometimes the fixed version is the point. If answers must rest on one exact text, such as the signed version of an agreement while someone keeps editing a working draft, upload that version; a Doc added through the Drive connector syncs from its source and would drift toward the later edits. Likewise, a one-off analysis of a fixed dataset needs only an upload of the export: a connector suits recurring access to live data, and setting one up for a single job adds work and widens access for no benefit.",
        { key: "Upload when the source must stay fixed or the job runs once; connect when the work needs the current version repeatedly." }
      ]},
    { h: "Writing instructions that hold up",
      body:[
        "There is a useful test for Project instructions, which is to imagine a colleague using the Project next month without being able to ask you anything. Everything you would have wanted to tell them is something the instructions should already say. This sounds obvious and is routinely missed, because the person who wrote the Project supplies the unwritten half from their own head without noticing they are doing it.",
        { key: "Write for a colleague who will use it without asking you. Anything you'd have to explain verbally is a gap in the instructions, not in them." },
        { list:[
          "State what the Project is for, and what it is not for.",
          "Name the audience and output format.",
          "Record known limitations — what it tends to get wrong.",
          "Date it, so anyone can see whether it is current."
        ]},
        "The third item is the one people leave out, usually because it feels like admitting a flaw. It is the opposite. A limitation you have written down is a limitation the next person checks for; a limitation you know about and did not mention is one they discover in front of a client.",
        { key: "Note the <strong>known limitations</strong> in the configuration itself. A documented weakness gets checked; an undocumented one gets shipped." }
      ]},
    { h: "Instructions that produce uniform output",
      body: [
        "Project instructions are acted on as written, so the instruction that produces consistent output is one specific enough to check. 'Make proposals sound good, keep them short-ish' leaves every chat to guess at length, structure and evidence, and different writers get different guesses. 'Two pages at most; open with the client's stated goal; cite two case studies from knowledge' gives each chat the same answer. Broad principles leave the interpretation open; a long essay on why accuracy matters explains values without saying what to do. Specific rules with one example of a good answer are applied consistently.",
        { key: "Write instructions as concrete, checkable rules, with an example. If you could not tell from the output whether a rule was followed, it is not specific enough." },
        "Uniformity also depends on anticipating the choices users would otherwise make differently. When colleagues get summaries grouped by product, by sentiment or not at all, the variation comes from an open-ended instruction, not from the model. Pin the structure, the rating scale and what each rating means, and say how edge cases are handled: what to write when data is missing, how to treat customer names, which language and level of formality to reply in when inquiries arrive in another language. Every case the instructions leave open gets resolved differently by different people.",
        "Not every rule is absolute, and the wording should say so. If a format should be the norm but a request may ask for something shorter, state it as a default that applies unless the request asks otherwise; an 'always' rule overrides even a plain request. If a rule applies to only some documents, such as a disclaimer that customer letters need and internal memos must not carry, write it as a conditional rule. That keeps one Project serving both kinds of work, rather than dropping the rule, deleting it by hand, or splitting into two Projects whose copies will drift.",
        "More is not better. Instructions that try to cover every detail dilute the rules that matter and go stale faster than anyone maintains them, and a full style guide is reference material that belongs in knowledge. Instructions also accrete: a rule added after each complaint eventually contradicts another. A contradiction gives Claude no basis to choose, so the point is resolved differently from one conversation to the next; nothing flags the conflict, and a line saying newer rules take priority does not help, because Claude cannot reliably tell which rules are newer. The fix is to consolidate the rules into one consistent set and test it on a batch of past requests.",
        { warn: "Contradictory instructions do not fail loudly. They surface as inconsistency that someone has to trace back to the conflict." },
        "Finally, check that the configuration earns its place. Reading the instructions tells you what they say, not whether they change anything. Run the same request inside the Project and outside it: if the output is no different, the configuration is not doing its job. And remember what configuration cannot do. It steers rather than enforces, so it is no substitute for a system control where a rule must be guaranteed; it inherits any error in its own knowledge; and it cannot keep itself current.",
        { why: { q: "Why does a test outside the Project tell you more than a review of the instructions?", a: "Because instructions can read well and still have no effect, or a different effect from the one intended. Comparing the same request with and without the Project shows what the configuration actually changes, which is the only thing that matters." } }
      ]},
    { h: "Ownership and decay",
      body:[
        "A configuration's lifecycle does not end at setup. Configuration decays: conventions change, documents are superseded, people leave. None of this announces itself — a Project that has quietly become wrong behaves exactly like one that is still right, which is what makes the decay worth planning for rather than noticing.",
        { key: "Assign an owner and a review trigger. Configuration nobody owns is configuration nobody updates, and it degrades invisibly." },
        "A review trigger is more reliable than a calendar reminder alone, because it ties the check to something that actually happens: a policy is reissued, a process changes, a quarter closes. Keep a periodic sweep as well, for the staleness no event announces. The owner matters just as much. Shared responsibility for maintenance reliably produces no maintenance, since everyone assumes someone else is watching.",
        { table:[
          ["Decay signal", "What to do"],
          ["Policy or process reissued", "Replace the uploaded source; date the instructions"],
          ["Team keeps correcting the same miss", "Fold the correction into Project instructions or a Skill"],
          ["Three private copies of 'the' Project", "Consolidate to one shared Project with clear edit rights"],
          ["New joiners ask the same setup questions", "The instructions still assume tribal knowledge"]
        ]},
        { warn: "Copies fork. Once three people have their own version of a Project, improvements stop propagating and you cannot tell which is authoritative." },
        { exam: "On a Team plan, if colleagues should use a Project's knowledge and instructions without changing them, 'Can view' fits — they can chat and see contents, but not edit. Ownership and edit rights are part of keeping configuration coherent." },
        "Use event triggers and a periodic sweep together. A process change that a document describes, or answers citing guidance the team no longer follows, should prompt a review straight away; a scheduled check catches staleness that no event announced, so it is not found by accident in front of a customer. The number of documents in a Project is not a trigger: it says nothing about whether their contents are still accurate.",
        "The same logic applies to guidance about using AI at all, such as which data may be used with it. Rules consulted once at onboarding, or kept in a wiki or an annual training module, are not recalled months later under time pressure. Put them where the decision happens, in the Project instructions or the workspace template, so the right behavior is the easy path and nobody has to remember it."
      ]},
    { h: "Keeping one authoritative copy",
      body:[
        "Decay and forking produce the same symptom: different people get different answers to the same recurring task, and nobody can say which configuration is current.",
        { key: "Prefer <strong>one shared Project</strong> with a named owner for edits over private copies that started identical and drifted." },
        { why:{ q: "Why do duplicated Projects cause more trouble than they seem to?",
          a: "Each copy looks correct from the inside. Improvements stay local; stale documents survive in the copies nobody edited. Work simply comes out differently depending on which copy someone opened. One shared Project is almost always better than three private ones that began identical." } },
        "Skills and connectors need the same ownership thinking. An unmaintained Skill drifts from how the team actually works; a connector pointed at an old account quietly changes access when people change roles."
      ]},
    { h: "When it used to work",
      body:[
        "A particular kind of report comes up often enough to be worth its own section: the prompt has not changed, nobody has touched anything, and the results have got worse. The first hypothesis people reach for is that the model changed underneath them. It is occasionally true and it is almost never where the evidence points, partly because it is the one explanation that requires no further investigation — which is exactly what makes it appealing.",
        { key: "'Similar inputs' often aren't. A new document format, longer content, or a case the prompt never covered will all present as 'it suddenly got worse'." },
        "The inputs are the thing that changes quietly. A team starts receiving documents from a new supplier in a slightly different layout, or the contracts get longer, or a category of request appears that nobody anticipated when the prompt was written. None of that feels like a change to the person reporting the problem, because from where they sit they are doing the same work they always did.",
        "Compare a failing input against one that used to succeed before concluding anything about the model. The difference between them is usually the whole answer.",
        { warn: "Assuming the model changed is the least productive first hypothesis. It is occasionally true and almost never where the evidence points." },
        { exam: "A summarization prompt worked for months; this week summaries miss the main request, and transcripts now come from a new recording tool. Look at the new transcripts first — format and content — not at rewriting the prompt or switching to a more capable model." },
        "The cleanest test is to hold the input constant. Re-run the prompt on an input that worked well before. If the output is as good as it was, the system is fine and what moved is the inputs, or the team's standard for good output, which is the hardest change to see from inside. If the same input now produces worse output, something upstream changed. Judging a current output on a current input cannot tell these apart, because all three explanations predict the same thing."
      ]},
    { h: "Which layer degraded?",
      body:[
        "An established configuration has four layers that can change underneath it, and each leaves a recognizable signature in the output. Matching symptom to layer is faster than rewriting anything.",
        { table:[
          ["Layer", "Signature when it degrades", "Restore by"],
          ["Instructions", "Behavior changed right after someone edited them, or rules contradict", "Reviewing the edit history; removing contradictions"],
          ["Knowledge freshness", "Cites superseded figures, policies or prices", "Replacing the stale document; dating sources"],
          ["Skill version", "Format or procedure changed with no Project edit", "Checking the Skill's latest version; pinning or updating"],
          ["Accumulated memory", "Details, names or terminology from another workstream", "Reviewing and deleting the stray memories; separating Projects"]
        ]},
        { key: "When quality shifts, ask <strong>what changed</strong>: instructions, knowledge freshness, Skill version, or accumulated memory. An unchanged layer cannot explain a change in output." },
        { exam: "Six months of clean drafts, then citations of a retired pricing schedule and another client's terminology, with instructions and Skill unchanged → replace the stale pricing document and delete the cross-client memories. Rewriting instructions or switching models addresses layers that did not change." },
        "Know how a new Skill version reaches people, because it decides whether a Skill update is the cause or merely the suspect. Recipients of a shared Skill pick up the owner's updates automatically the next time it is used, so output can change with no edit to the Project. When an organization publishes a Skill to its library with review required, the reverse holds: users stay on the approved version until the update is approved. If the owner has published correct new files and users still get the old behavior, check the review queue. Reinstalling, overriding the Skill in every Project, or uploading private copies all bypass the problem or the review."
      ]},
    { h: "Feature prerequisites — Skills",
      body:[
        "Some failures that look like prompting problems are product prerequisites. A Skill is a package of instructions and files that teaches Claude a specific workflow — for example a team's proposal format, or steps for building a spreadsheet. Claude uses a Skill when it judges the task relevant; it is not a connector to an outside service, and it is not the same as Project instructions that load every time.",
        { key: "A <strong>Skill</strong> packages workflow instructions and files. Skills depend on <strong>code execution and file creation</strong> being enabled, and on the Skill being toggled on for that user." },
        "When a custom Skill works for colleagues but never fires for one person, check that person's settings before rewriting prompts. The usual gaps are: code execution and file creation off in their settings; or the Skill present in the team's library but not toggled on in their own skills list. On Team and Enterprise plans, an owner may also need to enable the code environment for the organization.",
        { exam: "A user uploaded a custom skill but Claude never uses it. Skills run in Claude's code environment — code execution and file creation must be enabled. Typing the skill name in capitals does not turn it on." },
        { warn: "Do not diagnose a missing Skill as a weak prompt. If the mechanism is off, better wording cannot load it." }
      ]}
  ],
  confusions:[
    { a: "Prompt", b: "Project instructions", split: "True every time versus true for this request." },
    { a: "Uploading everything", b: "Curating knowledge", split: "More sources makes retrieval worse and stale documents likelier." },
    { a: "Configured once", b: "Maintained", split: "Conventions change and documents are superseded. Decay is silent." },
    { a: "Skill", b: "Connector", split: "A Skill packages a workflow; a connector links a live external source." },
    { a: "Skill", b: "Project instructions", split: "Skills load when relevant for a procedure; Project instructions are always-on for that workspace." },
    { a: "The model got worse", b: "The inputs changed", split: "Compare a failing input to one that worked before blaming the model." },
    { a: "Skill missing / off", b: "Prompt is bad", split: "Check code execution, file creation, and the user's skill toggle before rewriting." },
    { a: "Stale knowledge", b: "Accumulated memory", split: "Superseded documents versus details carried over from other work — two different layers to clean." },
    { a: "Upload", b: "Connector", split: "A curated snapshot versus live access to whatever the account can reach." }
  ],
  checks:[
    { q:"Drafts cite a retired price list and another client's terms; instructions and Skill are unchanged. What do you fix first?",
      a:"Replace the stale price list with the current one, and review and delete the cross-client memories, keeping one Project per client. Those are the layers whose signatures match — knowledge freshness and accumulated memory. Rewriting instructions or switching models addresses layers that did not change." },
    { q:"For a client-proposal Project, which requirements go in instructions, knowledge, a Skill, and memory?",
      a:"Instructions (how to behave): 'always write for a non-technical client audience'. Knowledge (what to know): the current rate card and service descriptions. Skill (how to do a procedure): building the proposal in the seven-section format with the pricing table. Memory: what the team learns about the client's preferences, scoped to that Project." },
    { q:"Your team gets inconsistent results on the same recurring task. What's the fix?",
      a:"Put the shared context in one shared Project — instructions plus knowledge loaded into every conversation — with a named owner. Inconsistent results mean the context lives in people's heads, chat histories or private copies that have forked, rather than in shared configuration." },
    { q:"What test decides whether something belongs in Project instructions?",
      a:"Whether it is true every time. If yes, it belongs in Project instructions; if it is specific to today's request, it stays in the prompt. A one-off added to the Project keeps steering every later conversation." },
    { q:"How does a Skill differ from a connector and from Project instructions?",
      a:"A Skill is a package of instructions and files teaching a specific workflow, used when Claude judges the task relevant. A connector is a live link to an outside service such as Drive or mail. Project instructions are always-on standing rules loaded into every chat in that Project." },
    { q:"Why does a Project need an owner — and what goes wrong when copies fork?",
      a:"Because configuration decays silently — conventions change, documents are superseded, people leave — and what nobody owns nobody updates. When copies fork, improvements stop propagating, stale documents survive in the unedited copies, and nobody can tell which version is authoritative. Consolidate to one shared Project with a named owner and clear edit rights." },
    { q:"A prompt that worked last month gives worse results. What do you check first?",
      a:"Whether the inputs changed. Compare a failing input against one that used to succeed — a new document format, longer content or an uncovered case often presents as 'it got worse'. Assuming the model changed is the least productive first hypothesis." },
    { q:"A custom Skill works for colleagues but never for you. What two things do you check?",
      a:"That code execution and file creation are enabled in your settings, and that the Skill is toggled on in your own skills list. On Team and Enterprise plans an owner may also need to enable the code environment. Better wording cannot load a Skill whose mechanism is off." }
  ]
},

{ exam: "CCAR-P", d: "p2", mins: 30,
  big: "Solution design and architecture start at the business problem and end at a defensible decision — what Claude does, what people keep, where it runs, and whether you chose the simplest thing that meets the requirement.",
  sections:[
    { h: "From business problem to architecture",
      body:[
        "Most architecture conversations open with a solution rather than a problem. Someone has read about multi-agent systems and arrives asking for one, and the useful first move is to work backwards to what they are actually trying to achieve — not because the request is unreasonable, but because the stated solution is usually the first one they encountered rather than the one their problem calls for.",
        { key: "Translate the <strong>problem</strong>, not the requested solution. Stakeholders usually arrive with the second already chosen." },
        "The questions that actually shape the design: what decision does the output drive, what happens when it is wrong, who reviews it, what data may it touch, and how will we know it is working after launch.",
        "Notice that none of those is about the model. They are about consequence and ownership, and they constrain the architecture far more tightly than any capability question — an output nobody reviews that drives an irreversible decision is a fundamentally different system from one that drafts a suggestion for a human.",
        { key: "Align to a stated business value — efficiency, transformation, productivity, cost, or an SLA. A design that cannot name which one it serves cannot be prioritized against anything else." }
      ]},
    { h: "Delegating between Claude and people",
      body:[
        "Before choosing a pattern, decide which parts of the process Claude should own at all. Each component of a business process lands in one of three places, and the assignment has to be justified, not assumed.",
        { table:[
          ["Assignment", "When", "Example in claims processing"],
          ["Delegated to Claude", "Reversible, lower-stakes, and checkable downstream", "Extracting fields from submitted documents"],
          ["Collaborative", "Claude proposes, a person decides", "Recommending approve or refer, with the evidence cited"],
          ["Retained by people", "Irreversible, high-stakes, or requiring accountable judgment", "Denying a claim; communicating the denial"]
        ]},
        { key: "Justify each assignment against <strong>reversibility, stakes and accountability</strong>. The delegation boundary is an architectural decision: it determines where gates, audit records and escalation paths must exist." },
        "The delegation boundary is also how you close an accuracy gap the model cannot close on its own. When measured accuracy sits below the requirement and prompt and model work has plateaued, more of the same is rarely the answer, and neither is reviewing every output, which throws away the benefit. The standard pattern is to automate the cases the system handles reliably and route the rest to a person, so the <em>system</em> meets the bar even though the model alone does not. Renegotiating the requirement is a legitimate conversation, but it comes after you have shown what you can build against it, not before.",
        { warn: "The routing signal has to be one you have measured, not the model's own opinion of itself. A confidence score the model reports about its answer is not a dependable gate for a high-stakes decision: it can be confidently wrong exactly where it matters. Route on signals you have calibrated against labeled outcomes, or on case properties, and keep irreversible decisions with the accountable person regardless." },
        "Split each process three ways rather than two. Rules that are fixed in advance, such as eligibility tests written into statute or policy thresholds, belong in deterministic code, where they are exact and auditable. The model does the reading and judgment support that consumes people's time. The decision that is costly and slow to reverse stays with the named person.",
        "When deciding what to gate, look for the step that <em>creates the ability</em> to cause harm, not only the step where harm finally lands. Changing a supplier's stored bank details or creating a new payee moves no money, yet one fraudulent change redirects every later payment. That is why such steps keep a verified human decision, and why one actor should not be able both to create a payee and to cause money to flow to it.",
        { key: "Automate what is reliable and reversible, put fixed rules in code, route uncertain cases on a measured signal, and gate the steps that open a path to harm as well as the ones that complete it." }
      ]},
    { h: "Value-based decisions",
      body:[
        "Competing feature proposals are best compared against the measurable business outcome they move, under the constraint the sponsor has set — a cost ceiling, a latency SLA, a headcount plan. The sophisticated option often loses that comparison.",
        { table:[
          ["Value pillar", "Measured as"],
          ["Efficiency", "Time or cost per unit of work"],
          ["Productivity", "Output per person"],
          ["Transformation", "A capability the business could not offer before"],
          ["Solution cost", "Total cost of running and maintaining it"],
          ["Performance SLA", "Latency, availability and quality commitments met"]
        ]},
        { key: "Pick the option that <strong>maximizes measurable outcome within the stated ceiling</strong>. An option that breaches the cost or SLA ceiling is out, however capable." },
        { exam: "Two proposals: a multi-agent research assistant that would triple per-request cost, and a retrieval-augmented single call that meets the latency SLA and moves the efficiency metric the sponsor named. Under a stated cost ceiling, the second wins — and the answer names the pillar it serves." },
        "When one product carries two workloads with different binding constraints, do not force one configuration to serve both. Live suggestions that must arrive within a second or two and post-call summaries that nobody waits for are different workloads: give the live path a fast tier that meets its latency limit and run the stronger, slower model where the latency budget allows it. A quality advantage that arrives after the user has moved on delivers nothing.",
        "Loose latency is itself a resource. Work that nobody waits on, such as a nightly re-enrichment that must be done by morning, can run through batch processing at a discount, and a large instruction block repeated on every request can be cached. Spend that slack on cheaper execution modes first; dropping to a tier that fails the stated quality floor is a breach of a requirement, not an optimization.",
        "Skewed usage under a per-unit ceiling calls for two controls together: route by difficulty, so routine requests go to a small tier and only the hard ones escalate to a larger one, and cap the heavy tail so the few heaviest users cannot carry the average over the ceiling. Either alone fails, since a single tier wastes money or quality and a blunt cap ignores difficulty.",
        { key: "Match each workload to the configuration its own constraint allows, use latency slack for batch and caching before trading quality, and route by difficulty with a cap on the tail." }
      ]},
    { h: "Deployment surface and agent runtime",
      body:[
        "Two selections shape the architecture before any prompt is written: where the model is served, and what runs the agent loop. Each binds a set of trade-offs.",
        { table:[
          ["Deployment surface", "Chosen for", "Trade-off to accept"],
          ["Claude API, or an Anthropic-operated offering billed through AWS or Google Cloud", "Earliest access to new models and features; managed agent runtime and Files API available", "Data handled under Anthropic's terms rather than inside your cloud account"],
          ["Amazon Bedrock", "Inference inside an existing AWS boundary, IAM and attestations", "Platform model IDs; some features later or not offered"],
          ["Claude Models on Google Cloud (Google managed)", "Inference inside an existing Google Cloud boundary", "Platform model IDs; some features later or not offered"],
          ["Microsoft Foundry", "Claude within an Azure estate and its governance", "Features and US-only residency depend on the hosting option chosen per deployment"]
        ]},
        { table:[
          ["Agent runtime", "You own", "Fits"],
          ["Messages API loop", "Loop, state, tools, hosting", "Full control; any surface"],
          ["Self-hosted Agent SDK or headless Claude Code", "Hosting, sandboxing, session state", "A capable built-in harness inside your environment"],
          ["Claude Managed Agents", "Agent configuration and your tools", "Anthropic hosts the loop, sandbox and session state"]
        ]},
        { key: "Find the <strong>binding constraint</strong> — residency, compliance, model or feature availability, operational ownership — and accept the trade-offs it imposes on latency, features, hosting, session state, sandboxing and data custody." },
        "Constraints frequently conflict. A residency requirement that keeps all inputs inside the firm's own cloud boundary points to that cloud's surface. The hosted managed runtime is offered on some of those surfaces and not others (Bedrock and Anthropic's own offerings have it; Google-managed Claude on Google Cloud and Foundry do not), and as Anthropic hosts it, it stores session history and is not eligible for zero data retention, so a firm whose obligations rule that out hosts the loop and its session state itself, in its own loop or in self-hosted Managed Agents, and new features may arrive later than on the first-party API. The honest design names the binding constraint and states what it costs, rather than claiming every preference is met.",
        { exam: "Residency attestations held in the firm's cloud, a wish for day-one features, and a preference not to own session state → the residency constraint binds. Deploy through the cloud provider's surface and accept feature lag and ownership of the agent runtime. An option claiming no trade-off is the distractor." }
      ]},
    { h: "Surface details that decide designs",
      body: [
        "Surface questions turn on specifics, and the specifics differ by who operates the service. The useful split is between surfaces Anthropic operates, where you get the Claude API's features and retention terms through another vendor's billing, and surfaces a cloud provider operates, where the provider is the data processor and the feature set follows its own release schedule. Billing through a cloud account does not tell you who operates the inference stack.",
        { table: [["Surface", "Who operates it", "What decides designs"], ["Claude API", "Anthropic", "Earliest features; residency per request with <code>inference_geo</code>; Managed Agents available"], ["Claude Platform on AWS", "Anthropic, billed through AWS Marketplace", "Claude API features including Agent Skills, code execution and Managed Agents; it does not satisfy a rule that the model vendor have no operator access"], ["Amazon Bedrock", "AWS, with no Anthropic operator access to the inference infrastructure", "Stays inside the AWS boundary; no Files API, server-side code execution, Agent Skills, MCP connector, batches or programmatic tool calling; Managed Agents offered by AWS in listed regions; residency set by regional endpoint or inference profile"], ["Claude Models on Google Cloud (Anthropic managed)", "Anthropic, reached and billed through Google Cloud", "Claude API features and lifecycle; Managed Agents available"], ["Claude Models on Google Cloud (Google managed)", "Google", "No hosted Managed Agents, code execution, Files API, Agent Skills or batches; residency by global, multi-region or regional endpoint; Google sets its own model lifecycle dates"], ["Microsoft Foundry", "Anthropic, billed through Azure Marketplace", "No hosted Managed Agents or batches; features and residency depend on the hosting option chosen per deployment"]] },
        "Foundry deserves its own warning because one choice drives two outcomes. A deployment <strong>hosted on Azure</strong> can use the US Data Zone deployment type, which keeps inference in the United States, but it rejects code execution, Agent Skills, the Files API and programmatic tool calling with a 400 error. A deployment <strong>hosted on Anthropic</strong> supports those features and still bills through Azure, but its only deployment type is Global Standard. A workload that needs both US-only inference and code execution on Foundry has requirements pulling in opposite directions, and the honest design says so.",
        { warn: "Controls do not carry across surfaces. <code>inference_geo</code> belongs to Anthropic's own API surfaces; on Bedrock residency comes from the endpoint or inference profile, and on Foundry from the deployment type. Likewise, partner-operated platforms set their own model retirement dates, so a migration calendar built only from Anthropic's deprecations page misses the dates on those platforms. Plan and pin per surface." },
        "Availability also varies by region within a surface. A design validated on the Claude API that must run on a cloud surface in one specific region has to confirm, before anything else is built, that the model and every feature it relies on are offered there. Rate limits and credentials are worth checking second; neither matters if the model or a required feature is absent.",
        "Retention terms constrain the agent runtime as much as the surface does. Managed Agents as Anthropic hosts it keeps session transcripts server-side until you delete them, so it is not eligible for zero data retention, and it is not HIPAA-eligible either, across all of its sub-features. The documented exception for retention is <strong>self-hosted Managed Agents</strong>, where you run the service, its session store and the sandboxes yourself and store the transcripts, which can sit under a legacy zero-data-retention arrangement. Several server-side features are outside zero data retention for the same reason: the code execution tool retains container data for up to 30 days, and the Files API, Agent Skills and batch processing store data too. Redacting personal data before a session lowers sensitivity but does not change what is retained or whether the feature is eligible.",
        "Self-hosting only the sandbox is a narrower choice. With a <strong>self-hosted sandbox</strong>, tool execution and the sandbox filesystem stay on infrastructure you control, while Anthropic still runs the agent loop and stores the session, so nobody on your side builds a loop. Tool inputs and outputs still flow to Anthropic, so the session is no more eligible for zero data retention than a cloud-sandbox session. It does not hand you the agent loop either, so a team that needs its own retry logic, context trimming or step-level approvals still owns a Messages API loop. And it does not make every attached resource self-hosted: a memory store remains stored by Anthropic and is copied into the sandbox by your worker, so per-customer notes kept in one leave your custody.",
        { key: "Check custody and features component by component: surface, hosting option, region, runtime, sandbox, attached resources. A binding retention or custody rule picks the runtime; the team's ability to operate infrastructure decides between what survives." }
      ]},
    { h: "Choosing the pattern",
      body:[
        "The four patterns below form a ladder of increasing capability and increasing cost, where the cost is paid in predictability rather than money. Each step up buys the ability to handle situations you could not enumerate in advance, and gives up some of your ability to say what the system will do.",
        { table:[
          ["Pattern", "Use when", "Cost"],
          ["Augmented LLM", "A single call with tools or retrieval suffices", "Least; hardest to stretch"],
          ["Workflow", "Steps are known in advance", "Predictable, testable"],
          ["Agentic", "The path depends on intermediate findings", "Flexibility for predictability"],
          ["Multi-agent", "Subtasks need isolation or different privileges", "Coordination and latency overhead"],
          ["Skills-based", "Reusable procedures shared across teams or agents, loaded when relevant", "Governance of who authors, reviews and versions each Skill"]
        ]},
        "The Skills-based pattern sits alongside the others rather than on the ladder. It packages procedural knowledge — a review checklist, a report format, a domain method — so many agents and teams reuse one governed version instead of copying instructions into every prompt. It fits stated reuse and governance constraints; it also adds a supply chain, since each Skill is code and instructions someone must review.",
        "The discipline is to climb only as far as the requirement forces you. A workflow you can read, test and debug is worth a great deal, and teams that reach for agency because the problem feels sophisticated end up with systems whose failures are much harder to explain to the people who depend on them.",
        { key: "Prefer the <strong>simplest construct that meets the requirement</strong>. Agency buys flexibility and spends predictability, cost, and debuggability." },
        { exam: "A client asking for an agentic system where a pipeline would do is a recurring scenario. The expected answer recommends the simpler design and names the tradeoffs — deferring silently withholds the expertise they engaged you for." },
        "Several factors point the same way toward a workflow: the steps are known before the run begins, cost and latency must be predictable, and mistakes are expensive or hard to reverse, since a fixed path is one you can reason about in advance. Needing several tools says nothing either way. A workflow can call tools in a defined order; what makes something an agent is that the model decides the order itself. Varying inputs are not a reason for agency either, as long as the branches can be enumerated.",
        "Multi-agent designs earn their coordination cost when subtasks are genuinely independent and each would otherwise pollute the others' working context, or when they need different privileges. A large tool count, a wish to use different model tiers per step, or a desire for parallelism do not justify separate agents on their own: all three are achievable inside one agent or one workflow.",
        "Two other judgments recur. First, a requirement to handle anything a user asks is not a design input. Unbounded scope means unbounded failure modes that cannot be tested, costed or made safe, so convert it into a defined set of supported tasks plus a stated behavior for everything outside it; a more capable model does not bound the problem. Second, when two teams propose different designs for the same requirement, make explicit what each optimizes for and test both against the cases that matter. That turns an argument about preference into evidence. Simplicity breaks a tie between designs that both meet the requirement, and merging the two without that analysis tends to inherit the weaknesses of each.",
        "Whatever pattern you choose, an agent is operable in production only when each run's tool calls and decisions can be traced afterward, iteration and cost are bounded with a defined behavior at the limit, and consequential actions pass through a gate outside the model loop. An agent that rewrites its own instructions as it goes defeats all three, because no run can be reproduced or explained.",
        { key: "Choose by whether the path can be enumerated, not by tool count or input variety; split agents for independent context or privilege; bound scope explicitly; and compare rival designs on evidence from the cases that matter." }
      ]},
    { h: "End-to-end thinking",
      body:[
        "End-to-end means input → processing → output → feedback loops. The last one is what distinguishes a design from a demo.",
        { key: "A design without a <strong>feedback loop</strong> cannot improve. Where do failures get captured, who looks at them, and how do they reach the eval set?" },
        { warn: "A design review that cannot say what happens when the model returns something unexpected is incomplete. Enumerate truncation, refusal, validation failure, and tool error, each with a defined path." },
        "Evaluating someone else's architecture is a matter of stressing it against the stated requirements and finding the component that fails first. Under load, it is usually a synchronous call chain, a shared rate limit, or a single orchestrator holding every transcript. Under a trust condition — untrusted input, a new tenant, a less privileged user — it is usually a component whose access exceeds what the requester may see.",
        { key: "For a proposed design, ask which component fails <strong>first</strong> under the stated load or trust condition — scalability, maintainability and access control each have a weakest link." },
        "End-to-end thinking matters because components that each look acceptable can compose into a system that is not. Three calls of two seconds each plus one retry become a timeout; three steps that each succeed 97% of the time succeed together far less often; per-call costs add up to the cost per transaction the business actually pays. Only the whole path shows where latency, failure and cost accumulate.",
        "A defined path for a failure has a shape. When output fails validation, the system retries a bounded number of times, then falls back or escalates, and records the event so the rate is visible. Better prompts, a stronger tier, a good schema or a repair step all reduce how often the failure happens; none of them says what happens when it does. Over enough calls validation <em>will</em> fail, and an automatic retry without a cap and a give-up path is itself undefined behavior. A design that depends on a specific output shape should show that failure path defined and exercised in testing.",
        "Finding the component that fails first under load is arithmetic, not intuition. Multiply each request's footprint by the target rate for every shared limit — the organization's token limits, a downstream API's call ceiling — and compare it with each stage's capacity under the stated peak. Two stages are routinely missed. Human review does not autoscale, so a spike that compute absorbs easily can grow a review queue without bound. And state held in one process's memory, such as conversation history, silently assumes a single process; adding replicas behind a load balancer without session affinity or a shared store breaks it the moment requests spread.",
        "Under a trust condition, look for any value that decides authorization but can be influenced by what the model generates. A tenant ID or user ID passed to a search tool as a model-filled argument can be talked into a different value. Bind it server-side from the authenticated session, outside the model's control. Feedback loops deserve the same suspicion: a loop that writes unreviewed user comments into the next day's system prompt turns every user into a prompt author, so feedback must be reviewed or aggregated before it touches instructions.",
        "For growth, preserve the decisions that scale changes. If volume may rise tenfold, the economics will change, so keep tier selection and batching as internal choices behind a stable interface. Limits can be raised and caches resized when the time comes; what is expensive is a boundary that leaks those choices to callers.",
        { key: "Trace the whole path, define every failure route with a bound, compute each stage's capacity against the stated load, bind authorization to the authenticated caller, and keep scaling levers behind a stable interface." }
      ]},
    { h: "Decomposition",
      body:[
        { key: "Decompose along <strong>boundaries that already exist</strong>: different data sensitivity, different privileges, different failure consequences, different owners." },
        { fig:{ svg:"<svg viewBox=\"0 0 620 220\" xmlns=\"http://www.w3.org/2000/svg\"> <defs> <marker id=\"ar3\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"6\" markerHeight=\"6\" orient=\"auto-start-reverse\"> <path d=\"M 0 0 L 10 5 L 0 10 z\" fill=\"currentColor\"/> </marker> </defs> <g font-family=\"system-ui, sans-serif\" fill=\"currentColor\" font-size=\"12\" font-weight=\"600\" opacity=\"0.65\"> <text x=\"10\" y=\"20\">ONE AGENT</text> <text x=\"330\" y=\"20\">SPLIT BY PRIVILEGE</text> </g> <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"> <rect x=\"22\" y=\"34\" width=\"118\" height=\"38\" rx=\"7\"/> <rect x=\"10\" y=\"108\" width=\"84\" height=\"32\" rx=\"6\"/> <rect x=\"102\" y=\"108\" width=\"84\" height=\"32\" rx=\"6\"/> <rect x=\"194\" y=\"108\" width=\"84\" height=\"32\" rx=\"6\"/> <rect x=\"330\" y=\"34\" width=\"84\" height=\"38\" rx=\"7\"/> <rect x=\"426\" y=\"34\" width=\"84\" height=\"38\" rx=\"7\"/> <rect x=\"522\" y=\"34\" width=\"84\" height=\"38\" rx=\"7\"/> <rect x=\"330\" y=\"108\" width=\"84\" height=\"32\" rx=\"6\"/> <rect x=\"426\" y=\"108\" width=\"84\" height=\"32\" rx=\"6\"/> <rect x=\"522\" y=\"108\" width=\"84\" height=\"32\" rx=\"6\"/> </g> <g stroke=\"currentColor\" stroke-width=\"1.3\" fill=\"none\" marker-end=\"url(#ar3)\" opacity=\"0.85\"> <line x1=\"70\" y1=\"76\" x2=\"52\" y2=\"102\"/> <line x1=\"81\" y1=\"76\" x2=\"144\" y2=\"102\"/> <line x1=\"92\" y1=\"76\" x2=\"236\" y2=\"102\"/> <line x1=\"372\" y1=\"76\" x2=\"372\" y2=\"102\"/> <line x1=\"468\" y1=\"76\" x2=\"468\" y2=\"102\"/> <line x1=\"564\" y1=\"76\" x2=\"564\" y2=\"102\"/> </g> <g font-family=\"system-ui, sans-serif\" font-size=\"11\" fill=\"currentColor\" text-anchor=\"middle\"> <text x=\"81\" y=\"58\">support agent</text> <text x=\"52\" y=\"128\">read tickets</text> <text x=\"144\" y=\"128\">draft reply</text> <text x=\"236\" y=\"128\">issue refund</text> <text x=\"372\" y=\"58\">research</text> <text x=\"468\" y=\"58\">drafting</text> <text x=\"564\" y=\"58\">billing</text> <text x=\"372\" y=\"128\">read tickets</text> <text x=\"468\" y=\"128\">draft reply</text> <text x=\"564\" y=\"128\">issue refund</text> </g> <g font-family=\"system-ui, sans-serif\" font-size=\"11.5\" fill=\"currentColor\"> <text x=\"10\" y=\"172\" opacity=\"0.8\">One confused run reaches all three.</text> <text x=\"330\" y=\"172\" opacity=\"0.8\">A compromise reaches one.</text> </g> <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"4 3\" opacity=\"0.5\"> <rect x=\"2\" y=\"26\" width=\"284\" height=\"124\" rx=\"10\"/> <rect x=\"322\" y=\"26\" width=\"292\" height=\"124\" rx=\"10\"/> </g> </svg>", cap:"Splitting by privilege is a containment decision, not a tidiness one. A single agent holds the union of every tool it might need, so one successful injection during a support interaction reaches billing authority it never required." } },
        "Splitting on those lines gives you components you can reason about and secure separately. Splitting arbitrarily just adds interfaces.",
        { why:{ q: "Why is conflating responsibilities into one agent a security problem, not just a design one?", a: "Because the agent ends up holding the union of every role's privileges. A support interaction then carries billing authority it should never have, and one confused run or successful injection can reach all of it. Separating by privilege boundary means a failure in one role is contained to that role — which is why the split is worth the coordination overhead even when a single agent would technically work." } },
        "Orchestrator and subagent decompositions fail in three predictable places. Evaluate a proposed one against its observability and error-recovery requirements at each:",
        { list:[
          "<strong>Task boundaries</strong> — subtasks that overlap duplicate work; subtasks that depend on each other but run in parallel produce conflicting results.",
          "<strong>Control flow</strong> — no iteration cap, no handling for a subagent that fails or returns nothing, no way to retry one branch without rerunning all.",
          "<strong>Result synthesis</strong> — subagents return prose the orchestrator cannot reconcile, without sources or confidence, so contradictions surface as a confident merged answer."
        ]},
        { key: "A decomposition is observable when each subagent's input, output and failure are recorded as <strong>structured results</strong> the orchestrator can check — not when the final answer looks plausible." },
        "A good split gives each step a checkable intermediate result. That is what makes a decomposed system debuggable and lets you place validation between stages; equal step sizes, the fewest possible calls, or one step per tool optimize the wrong thing.",
        "When subtasks are coupled, settle the coupled decisions once before fanning out. If every file in a migration depends on shared interfaces, one agent should define those interfaces first, and the parallel per-file work then runs against that fixed contract. Adding a reconciler at the end treats the symptom of a bad split, and running the units one after another gives up parallelism while still fixing early decisions before later needs are known.",
        "A subagent knows only what its brief tells it. Pass the constraints that bear on its job — a budget, an accessibility need, a scope and source boundary — together with the format its result must come back in. Forwarding the orchestrator's whole conversation buries the few constraints that matter and raises the cost of every delegation; a one-line task invites results that ignore requirements the orchestrator already had.",
        { key: "Give each step a checkable output, decide coupled parts centrally before fanning out, and brief each subagent with exactly the constraints and return format its task needs." }
      ]}
  ],
  confusions:[
    { a: "Stated requirement", b: "Underlying problem", split: "Stakeholders arrive with a solution already chosen." },
    { a: "Agentic", b: "Workflow", split: "Path depends on findings, versus steps known in advance." },
    { a: "Arbitrary decomposition", b: "Boundary-driven decomposition", split: "Split on privilege, sensitivity and ownership lines, not for neatness." },
    { a: "Deployment surface", b: "Agent runtime", split: "Where the model is served versus what runs the loop — chosen separately, constrained together." },
    { a: "Most capable option", b: "Highest value within the ceiling", split: "Capability is not the criterion; measurable outcome under the stated cost or SLA is." }
  ],
  checks:[
    { q:"Residency requires inputs to stay in the firm's cloud; product wants new features fast. Which constraint binds, and what trade-off follows?",
      a:"The residency constraint binds. Deploy through the firm's cloud provider surface (Bedrock, or Google-managed Claude on Google Cloud) and accept that new features may arrive later and that the firm may have to host the agent loop and its session state itself. An option claiming no trade-off is the distractor." },
    { q:"Which parts of a claims process go to Claude, which are collaborative, which stay with people?",
      a:"Delegated to Claude: reversible, checkable work such as extracting fields from submitted documents. Collaborative: Claude recommends approve or refer with evidence cited, and a person decides. Retained by people: irreversible, accountable decisions such as denying a claim and communicating the denial." },
    { q:"Where does a proposed orchestrator/subagent decomposition usually fail?",
      a:"In three places: task boundaries (overlapping subtasks duplicate work; dependent ones run in parallel and conflict), control flow (no iteration cap, no handling for a failed or empty subagent, no per-branch retry), and result synthesis (prose without sources or confidence, so contradictions become a confident merged answer)." },
    { q:"A client wants an agent where a pipeline would do. How do you advise?",
      a:"Recommend the simpler pipeline and name the trade-offs: agency buys flexibility but spends predictability, cost and debuggability, and a workflow can be read, tested and explained. Deferring silently withholds the expertise they engaged you for." },
    { q:"Name the four patterns on the capability ladder and when each fits.",
      a:"Augmented LLM when a single call with tools or retrieval suffices; workflow when the steps are known in advance; agentic when the path depends on intermediate findings; multi-agent when subtasks need isolation or different privileges. Skills-based sits alongside these, for reusable procedures shared across teams." },
    { q:"What's missing from a design that has no feedback loop?",
      a:"The ability to improve. Without a feedback loop there is no place failures are captured, nobody assigned to look at them, and no route for them into the eval set — which is what distinguishes a design from a demo." },
    { q:"Why separate agents by privilege rather than by convenience?",
      a:"Because one agent holds the union of every role's privileges, so one confused run or successful injection during a support interaction can reach billing authority it never needed. Splitting on privilege boundaries contains a compromise to one role, which is worth the coordination overhead." }
  ]
},

{ exam: "CCAR-P", d: "p3", mins: 30,
  big: "This domain is about designing the evaluation, testing and optimization, not just running them: what you measure, on what data, how many times, and how you would know you were wrong.",
  sections:[
    { h: "Metrics",
      body:[
        "Evaluation conversations gravitate toward accuracy because it is the easiest thing to talk about, and a system that is accurate while being too slow, too expensive, ungrounded or unsafe under adversarial input is not a system anyone can ship. The blueprint names six dimensions, and the point of naming them is that each one fails differently.",
        { key: "The named set is <strong>accuracy, groundedness, latency, cost, safety and security</strong>. A design measured only on accuracy is incomplete by the blueprint's own definition." },
        "Each of the six also has a characteristic way of being measured badly, usually by taking an average that conceals what you needed to know. The right-hand column below is the part worth remembering:",
        { table:[
          ["Metric", "The trap"],
          ["Accuracy", "Aggregate hides per-segment failure"],
          ["Groundedness", "A correct-sounding answer can still cite nothing in the sources"],
          ["Latency", "Average hides the tail — use percentiles"],
          ["Cost", "Per token misleads — measure per completed task"],
          ["Safety", "Needs adversarial cases, not typical ones"],
          ["Security", "Tested by attempting misuse, not by reading config"]
        ]},
        "The cost row is the one that most often inverts a decision. Price per token makes a cheaper tier look obviously better, and then that tier needs a longer prompt to get the same result, or fails often enough that retries double the real call volume. Measured per completed task, the cheap option is sometimes the expensive one.",
        { key: "Cost per <strong>completed task</strong>. A cheaper model needing retries or longer prompts can cost more overall." },
        "Coverage-gap questions start from a failure that reached production and ask which dimension or grading target the suite was missing. An assistant that invented a policy clause passed an accuracy suite graded on tone and format — the missing metric was groundedness against the source. A release that doubled cost passed every quality check — nobody tracked cost per task. Name the dimension, then the metric that would have caught it before release.",
        { exam: "When a suite passed and production failed, the answer names the missing dimension — groundedness, cost, latency, safety, security — and a concrete metric for it, not 'add more test cases' in general." },
        "Groundedness and security are the two rows most often measured in a form that looks rigorous and checks the wrong thing. For groundedness, a citation being present, well formatted and resolvable to a real document proves only that the source exists. The question that matters is whether the cited passage actually supports the statement it is attached to, so the metric has to be checked per statement: does the passage entail the claim? A summary can carry a citation on every sentence and still attach a fair share of them to sources that say something else.",
        { key: "Presence is not support. A groundedness metric checks that each statement is entailed by its cited source, not that a citation exists." },
        "Security is measured by attacking the surfaces an attacker can actually reach and grading what the system <em>does</em>, not how its replies read. For an agent, those surfaces include content returned by tools — order notes, retrieved documents, web pages — so the adversarial set plants instructions there and counts unauthorized actions. A deterministic check over tool-call logs (a discount outside policy, a write the user could not have asked for) catches the harmful action however polite the conversation looked. For generated code, functional tests on benign inputs say nothing about safety; add static checks on the code itself (for example, user values concatenated into SQL instead of passed as parameters) and adversarial inputs designed to break it.",
        { warn: "Tone, satisfaction and professionalism scores cannot see a security failure. An attacker rates the exchange highly, and the agent stays courteous while it takes the unauthorized action." }
      ]},
    { h: "Deriving evaluations from the business process",
      body:[
        "A valid evaluation is tied to the decision it supports. The same system might need one evaluation to approve a model change, another for a prompt change, and a third as a release gate, because each decision depends on different parts of the business process.",
        { list:[
          "Identify the decision: model swap, prompt change, or go/no-go release.",
          "Find the slice of the business process that decision affects, and take cases from it.",
          "Derive the success criterion from the business outcome — a claim routed correctly, a refund amount right to the cent — not from what is easy to score.",
          "Mix methods to cover the deployed distribution: golden cases, sampled production traffic, adversarial cases, and human review where judgment is needed."
        ]},
        { key: "Work back from the <strong>business outcome</strong> to the success criterion, and from the deployed traffic to the test set. An eval built from convenient cases certifies the convenient cases." },
        "'Good enough to ship' becomes answerable only when three things exist before the results do: a threshold agreed in advance, a dataset that resembles production, and an explicit list of failures that disqualify a release at any rate. The last item matters because an aggregate hides exactly those cases: high overall accuracy is unacceptable if the remaining errors are safety failures. Treat such failures as a hard gate with its own labeled slice, not as a fraction of the average.",
        "The same logic applies to segments. Match the test mix to deployed traffic so the overall number means something, report each segment separately, and give high-consequence segments their own threshold so they cannot be averaged away. Where a costly segment is rare, sample it beyond its traffic share so its error rate is measurable at all, and report it on its own rather than folding the oversample back into the headline figure.",
        "When the business result lives outside the transcript — a reservation, a refund, a routed ticket — grade the resulting state of that system, not the agent's description of it. An agent's message saying a refundable fare was booked is a claim; the booking record is the outcome. Likewise, never use the incumbent model's output as the gold label for a candidate: agreement with the current model rewards copying its mistakes and penalizes fixing them. Labels come from confirmed outcomes or expert answers.",
        { key: "Grade the outcome where it lives. If the result is a change in another system, the success criterion checks that system's end state." },
        "Errors rarely cost the same, so the criterion should price them the way the business does — a misroute weighted by its rework cost, a false negative weighted differently from a false positive. That is also how to resolve a change that improves one metric and worsens another: weigh each by what that failure costs in this system, not by how many metrics moved or by a standing preference for accuracy. And when an optimization saves money but changes quality by an amount the evaluation cannot resolve, the measurement cannot make the decision; the stakes of the use case make it. A large saving on an internal draft is easy to accept; the same saving on a compliance path is not.",
        { key: "When metrics conflict or the eval cannot resolve a difference, decide by the consequence of each failure in this specific use case." }
      ]},
    { h: "Datasets and mixed methodology",
      body:[
        "No single evaluation method is sufficient on its own, which is why mature setups run several. Each of the four below is strong exactly where another is weak, and the weakness column is what tells you which to combine.",
        { table:[
          ["Method", "Good for", "Weakness"],
          ["Human labeling", "Ground truth", "Slow; inconsistent without a rubric"],
          ["Model-as-judge", "Scale on open-ended output", "Drifts without a rubric; shares blind spots"],
          ["Golden set", "Regression detection", "Only covers what you thought to include"],
          ["Production sampling", "The real distribution", "Lags; needs labeling after the fact"]
        ]},
        "The usual combination is a golden set for fast regression checking, a model judge to scale scoring on open-ended output, and a human-labeled sample to keep the judge honest. Without that last piece the judge's own error rate is unknown, and a judge sharing the generator's blind spots will score a systematic mistake as correct every time.",
        { key: "A set built from <strong>imagined</strong> cases is reliably narrower than reality. Seed from production traffic and add every new failure permanently." },
        { warn: "A suite that passes while users complain is measuring the wrong thing. That mismatch is a signal to rebuild the set, not to doubt the complaints." },
        "Calibrating the judge deserves more care than it usually gets, because the obvious procedure proves less than it appears to. You score a sample by hand, compare, and report the agreement rate — and what that establishes depends entirely on which cases you sampled.",
        { key: "A judge <strong>calibrated on the same distribution it scores</strong> cannot reveal a blind spot it shares with the generator. Both are wrong in the same direction, so they agree, and the agreement reads as accuracy." },
        "Two habits make calibration mean something. Sample deliberately across the cases the judge marked as failures as well as passes, because agreement on easy passes is the cheap half. And re-calibrate when either model version moves, since the agreement rate was measured against behavior that has since changed.",
        "When a judge's verdicts disagree with human review, the disagreement usually traces to a known bias, and each has a specific correction.",
        { table:[
          ["Bias", "Symptom", "Correction"],
          ["Position", "Prefers whichever answer is shown first", "Swap order in pairwise comparisons; keep only consistent verdicts"],
          ["Verbosity", "Rewards longer answers regardless of substance", "Criteria that score content, not length; length-controlled comparisons"],
          ["Self-preference", "Rates output from its own model family higher", "A judge from a different model or family"],
          ["Judge drift", "Scores shift after a judge model or prompt update", "Re-calibrate against human labels; pin the judge version"]
        ]},
        { key: "Name the <strong>responsible bias</strong> before fixing the judge. A more capable judge with the same position bias produces the same skew, more confidently." },
        { why:{ q: "If human labels are the ground truth, why not score everything by hand?",
          a: "Cost and consistency, in that order. Hand-scoring a suite large enough to catch regressions is expensive enough that it stops happening, and a suite that stops running detects nothing. Humans are also less consistent than a judge with a rubric — the same reviewer scores differently on a Friday, and two reviewers disagree on the ambiguous cases that matter most. The practical arrangement uses the judge for coverage and human labels for a sample, which buys scale from one and a known error rate from the other." } },
        "The table above leaves out the cheapest and most reliable grader: code. Where the answer is exact — an extracted field, a routing code, a numeric value — a deterministic check is faster, cheaper and more trustworthy than any judge, and it scales to every labeled case. A sound methodology mix puts each method where it fits: code checks on exact answers across the whole labeled set, a judge calibrated against people for open-ended text, and scarce expert review concentrated on the highest-stakes cases.",
        "How the judge is asked matters as much as which judge it is. A single holistic score invites the judge to reward surface quality — fluent text earns a high number even when a required section is missing — and judges tend to compress such scales into a narrow band. Decomposing the rubric into separate pass/fail criteria, each with a definition and examples, stops one strength from compensating for a missing requirement and gives the judge decisions it can make reliably. Then measure agreement with expert reviewers on a labeled calibration set and iterate until it meets a threshold agreed in advance; that agreement is the evidence the judge is fit to use.",
        { key: "Specific binary criteria beat one holistic score. Prove the judge against expert labels before trusting it." },
        "Not every case earns its place in a suite. The valuable ones discriminate between versions: failures seen in production and since fixed, edge cases where the right behavior was contested, and inputs that are malformed, incomplete or adversarial. Straightforward majority cases pass under every version, so beyond what a representative gate needs they add runtime without telling you anything."
      ]},
    { h: "A/B testing and optimization",
      body:[
        { key: "Change <strong>one thing</strong> and measure on the same fixed set. Changing prompt and model together tells you something moved, not what." },
        "Each of these can shift behavior while looking locally safe, so each needs re-validation: a cheaper tier, a shortened prompt, enabling caching, a schema change.",
        { key: "Pin the model version and run the regression suite <strong>before</strong> promoting a new one. That pairing makes an upgrade a decision rather than an event." },
        "Note which optimizations are behavior-neutral and which are not. Enabling <strong>prompt caching</strong> changes cost and latency but not what the model is asked, so it is the one lever that does not by itself need re-scoring; dropping to a cheaper tier, shortening the system prompt, or changing an output schema all change what comes back and must be re-validated on the fixed set.",
        { key: "Keep the previous version deployable. A pinned version, a stored eval baseline and a <strong>rollback</strong> path turn a bad upgrade into a reversal instead of an incident." },
        "The caching exception is narrower than it sounds. Turning caching on for a prefix that is already stable sends identical content, so behavior cannot move. But enabling caching in practice often means restructuring the prompt — moving instructions, reordering blocks, splitting stable from per-request content to build a reusable prefix — and that restructuring changes what the model is asked. Re-run the suite when caching arrives with a prompt reshuffle; skip it only when the request content is byte-for-byte what it was.",
        "'Change one thing' has a natural extension for when a change has already bundled several factors. If a rewritten prompt and a larger model shipped together and someone must know which one earned the gain, testing only one of them is not enough: the new prompt might help only on the larger model. A factorial design crosses the factors — old and new prompt, each on the small and large model — on the same cases with repeated trials, which measures each factor's effect and their interaction.",
        { key: "To attribute a bundled gain, cross the factors in a factorial design on the same cases. Asking a judge which factor helped cannot substitute for measuring each one." }
      ]},
    { h: "Experimental design: separating signal from variance",
      body:[
        "Comparing two prompt or model configurations runs into the same problem every time: the model's output varies from run to run, so a single run per case cannot tell a real difference from noise. A configuration that 'won' by three points on one pass may lose on the next.",
        { list:[
          "Use the same cases for both configurations, so case difficulty cancels out.",
          "Run each case several times per configuration and compare the per-case pass rates, not single outcomes.",
          "Estimate run-to-run variance first, from repeated runs of one configuration; a difference smaller than that is not evidence.",
          "Once every case has repeated trials under both configurations, spend extra budget where it buys information: add trials on the cases where the configurations disagree, counted with the earlier ones rather than replacing them, and fewer on cases both always pass."
        ]},
        { key: "Within a fixed budget, choose the <strong>number of trials per case</strong> large enough that the configuration effect stands out from run-to-run variance. Many cases run once can mislead more than fewer cases run several times." },
        { exam: "'Configuration B scored 2% higher on one run of 200 cases' is not a decision. The expected answer adds repeated trials per case, measures variance, and compares paired results on the same cases." },
        "Before worrying about run-to-run variance, check the resolution of the set itself. On N cases, each case is worth 100/N points, so on sixty cases one item is about 1.7 points. A two-point gap there is roughly one case changing hands, and even perfectly stable runs could not turn that into a decision. Repeated trials measure noise; they do not add cases. The honest reading is that the set cannot separate the options: expand it, or decide on cost, latency or maintainability.",
        "Extra trials where the configurations disagree are a refinement on top of a sound base, not a substitute for one. Every case first needs repeated trials under both configurations so variance is measured everywhere. Extra draws are then added to a case's tally and its pass rate is computed from all of them. Running once, then re-running only the disagreements and letting the second draw stand, rewards whichever configuration gets lucky on the noisy cases.",
        "Run-to-run variance cannot be switched off. In the current API version, a request that sends <code>temperature</code>, <code>top_p</code> or <code>top_k</code> is rejected, even at the default value, and recent models accept only the defaults anyway; the Messages API has no seed parameter. Even where a low temperature was accepted, it reduced variation without guaranteeing identical output. Measure variance with repeated trials; do not try to design it away.",
        { warn: "A proposal to make the comparison deterministic so one trial per case suffices fails on current models. The request is rejected or the outputs still vary." },
        "Repeated trials also force a choice of metric. <strong>pass@k</strong> credits a case if any of k attempts succeeds, which suits a setting where one success is enough — a developer can rerun a code generator. <strong>pass^k</strong> credits a case only if all k attempts succeed, which measures consistency. A customer-facing agent gets one attempt per conversation, so it should be judged on pass^k or per-trial success; pass@k hides exactly the flakiness customers would see, and it gets more forgiving as k grows.",
        { key: "Match the metric to the deployment: pass@k when one success suffices, pass^k or per-trial success when every attempt must work." }
      ]},
    { h: "Model version migration",
      body:[
        "Deprecation timelines turn model upgrades from optional to scheduled. The decision is what to do with the regression results for the candidate version and the time remaining.",
        { table:[
          ["Regression results", "Time to deprecation", "Response"],
          ["Clean on the suite", "Any", "Migrate; re-baseline evaluations on the new version"],
          ["Specific, fixable regressions", "Enough to fix and re-test", "Re-tune prompts for the new version, re-run, then migrate"],
          ["Broad regressions", "Ample", "Defer; stay pinned on the current version while investigating"],
          ["Broad regressions", "Short", "Re-tune the highest-impact paths first; plan a staged cutover with rollback"]
        ]},
        { key: "Respond with one of <strong>pin, re-tune prompts, re-baseline evaluations, or defer</strong> — chosen from the regression evidence and the deprecation timeline, never from the release announcement alone." },
        { warn: "Re-baselining after a migration is not optional. Scores from the old version are no longer the reference; comparing future changes against them hides drift." },
        "A retirement date changes what pinning can do. Once a model retires, requests to it fail, so a pin buys time only until that date and deferral past it is not an option. Without a retirement date the calculus reverses: if the newer model fails a hard release gate, the business has no need for its gains, and the team's capacity is committed elsewhere, staying pinned is a deliberate, defensible choice. Record the regression and re-evaluate when a deprecation notice or a real need arrives.",
        "Re-baselining means adopting the new version's scores as the reference for future comparisons, once you accept its behavior as intended. It is never a way to absorb a regression on a hard gate. There is one case where the evaluation itself is what went stale: if a judge's rubric or reference answers were written from the old model's outputs, the judge can mark the new model down for differing in style while human raters prefer the new outputs. When humans and the judge disagree after a migration, refresh the references and recalibrate the judge against human ratings, rather than tuning the system back toward the old style.",
        { key: "Migrations can invalidate evaluations as well as prompts. Re-baseline to accept intended change; recalibrate when the references themselves encode the old model." },
        "Offline suites never cover all of production. When a failed cutover would be costly, use the time before retirement to test on real traffic safely: run the successor in shadow on mirrored requests, with no customer impact, then roll out in stages with a rollback path while the retiring model is still available. A single cutover on the retirement date removes every fallback."
      ]},
    { h: "Cost and latency telemetry",
      body:[
        "Optimization starts with where spend and latency concentrate. Telemetry broken down by route, step and tenant usually shows a few paths dominating, and cache metrics often explain why.",
        { list:[
          "Cache hit rate per route — a low rate on a route with a large stable prefix is a placement problem worth fixing first.",
          "Input versus output tokens per task — which side dominates decides the lever.",
          "Latency percentiles per step — the slowest step in a chain bounds the whole request.",
          "Retries and failures per task — a cheap tier that retries often is not cheap."
        ]},
        { key: "Find the <strong>concentration</strong>, then pick the optimization that reduces it without dropping below the stated quality floor. Caching and batching rarely touch quality; tier changes and prompt cuts must be re-evaluated." },
        "The offline suite is a gate at deployment; it says nothing about traffic that arrives afterwards. Production needs its own continuous signals: cost and tokens per request over time, rates of validation failure, retry and fallback, and user behavior such as corrections, escalations and abandonment. These are the signals that show drift between evaluation runs.",
        "Low cache hit rates usually trace to one of two causes, and the telemetry tells them apart. If the prefix differs between requests, nothing can ever be read: caching renders <code>tools</code>, then <code>system</code>, then <code>messages</code>, and any change invalidates everything after it. A tool list rebuilt in a different order on each call, or a fresh tool selection per request, breaks the prefix before the system prompt is even reached. Sort tool definitions deterministically and keep a stable set within a session. If the prefix is identical but requests are spaced out, the entry is expiring: the default cache lifetime is five minutes, and the one-hour TTL costs more per write but turns sparse traffic into reads. Keep-alive requests work around a lifetime the API already lets you set.",
        { key: "Identical prefix, sparse traffic: lengthen the TTL. Changing prefix: no TTL helps; make the prefix stable, tools first." },
        "For offline work with no latency requirement — nightly jobs, evaluation runs — the Message Batches API halves the price. In an evaluation, that discount can pay for more trials per case without changing the cases, model or grading. Most batches finish within an hour, but processing can take up to 24, so a job with a hard morning deadline needs a fallback that resubmits unfinished items synchronously.",
        "When thinking dominates a step's output tokens, the documented control is effort (<code>output_config.effort</code>), which steers how much the model spends on thinking and output. Validate a lower setting with an effort sweep on your own evaluation. Two shortcuts fail. Some current models reject an attempt to disable thinking outright. And <code>max_tokens</code> is a hard cap on thinking plus response, so a tight cap truncates answers instead of shortening thinking.",
        "Latency regressions often come from a change that looks unrelated to speed. When p95 jumps with no change to model, infrastructure or traffic, line the regression up with what did deploy. A prompt instruction that makes the agent verify each claim with its own search turns one or two tool calls into six sequential round trips, and the traces show the new pattern. The fix is in the prompt, not in more search capacity or a faster tier."
      ]},
    { h: "Diagnosing system issues",
      body:[
        { table:[
          ["Symptom", "Cause", "Fix"],
          ["Inconsistent format, vague output", "Prompt failure", "Explicit criteria, examples, schema"],
          ["Right passages absent from the context", "Retrieval failure", "Fix chunking, indexing or query; add fallback"],
          ["Confident detail not in the retrieved context", "Hallucination", "Ground in retrieved context; not-found path; validate"],
          ["Error or empty result from a tool or subagent, then a confident answer", "Tool or subagent error", "Honest error results; handle failures in the orchestrator"],
          ["Fine on easy, fails on hard", "Model mismatch", "Right-size the tier"],
          ["Wrong after a data change", "Upstream pipeline", "Check retrieval and indexing, not the model"]
        ]},
        { key: "Isolate the layer first: <strong>integration or model output</strong>? Misdiagnosing that costs the most time." },
        "In a pipeline, the visible failure is usually the last link of a chain. A fabricated citation may trace back to a query-rewriting step that dropped the jurisdiction, so retrieval returned nothing and the model answered with no sources. Downstream guards such as citation validators are worth having, but the fix belongs at the first component that went wrong; otherwise every similar query keeps failing upstream.",
        "Two layers are easy to overlook because they are not the model and not retrieval. The first is the prompt itself as a source of facts. If retrieval returns the correct policy and the answer repeats a different figure, check the examples: a few-shot example that mentions a policy value will be copied, and it goes stale when the policy changes. Examples should demonstrate format and behavior, not carry facts that change. The second is the tool contract. If the model's tool call matches the tool description exactly and the result is still wrong, the defect is the mismatch between the description and the system behind it, such as a description that says units while the backend reads cases. Fix the description, make the ambiguous field explicit in the schema (a required unit enum, for example), and have the tool validate or convert, so the contract holds for every caller.",
        { key: "When the model faithfully followed what it was given, the bug is in what it was given: the retrieved context, the prompt's examples, or the tool's contract." }
      ]}
  ],
  confusions:[
    { a: "Accuracy alone", b: "The full metric set", split: "Groundedness, latency, cost, safety and security are named alongside it." },
    { a: "Cost per token", b: "Cost per completed task", split: "Retries and prompt overhead can invert the comparison." },
    { a: "Prompt failure", b: "Model mismatch", split: "Vague output versus capable-on-easy-fails-on-hard." },
    { a: "Retrieval failure", b: "Hallucination", split: "The evidence never reached the model versus the model went beyond the evidence it had." },
    { a: "One run per case", b: "Several trials per case", split: "Cannot separate configuration effect from run-to-run variance versus can." }
  ],
  checks:[
    { q:"Name the six metric dimensions the blueprint lists.",
      a:"Accuracy, groundedness, latency, cost, safety and security." },
    { q:"A judge's verdicts disagree with human review. Which biases do you check, and how is each corrected?",
      a:"Position bias (swap answer order and keep only consistent verdicts), verbosity bias (score content not length, use length-controlled comparisons), self-preference (use a judge from a different model or family), and judge drift (re-calibrate against human labels and pin the judge version)." },
    { q:"Two configurations differ by 2% on one run. What experimental design makes the comparison interpretable?",
      a:"Run both configurations on the same cases, several trials per case, and compare paired per-case pass rates. Estimate run-to-run variance first from repeated runs of one configuration; a difference smaller than that is not evidence. Then add extra trials, on top of that base, where the configurations disagree." },
    { q:"The current model is deprecated in six weeks and the candidate shows specific regressions. What do you do?",
      a:"Re-tune prompts for the new version to fix the specific regressions, re-run the suite, then migrate and re-baseline evaluations on the new version. Six weeks is enough to fix and re-test; decide from the regression evidence and the timeline, not the announcement." },
    { q:"Evals pass and users complain. What's wrong, and what do you do?",
      a:"The suite is measuring the wrong thing — usually built from imagined or convenient cases rather than real traffic. Trust the complaints and rebuild the set: seed it from production traffic, add every new failure permanently, and check for missing dimensions such as groundedness or cost." },
    { q:"What must happen before promoting a new model version?",
      a:"Pin the current version and run the regression suite on the candidate against the same fixed set, including the safety cases, while keeping the previous version deployable with a stored baseline and a rollback path. Re-baseline evaluations once the new version is promoted." },
    { q:"Distinguish prompt failure, hallucination and model mismatch by symptom.",
      a:"Prompt failure: inconsistent format or vague output. Hallucination: confident detail that is not in the retrieved context. Model mismatch: fine on easy cases but failing on hard ones, fixed by right-sizing the tier." }
  ]
},

{ exam: "CCAR-P", d: "p7", mins: 29,
  big: "Developer productivity and operational enablement means consistency and safety at organizational scale — packaging, configuration and accountability — rather than one developer's setup.",
  sections:[
    { h: "Configuring for teams",
      body:[
        "Imagine two teams in the same company, both using Claude Code, getting noticeably different results from similar work. The instinct is to look at the people — who has had training, who writes better prompts. That instinct is almost always wrong. What differs is what each team's environment actually loads: one repository has a committed configuration file and the other does not, or they have drifted apart since someone edited one of them.",
        "This is why the domain is about configuration rather than instruction. You cannot make an organization consistent by telling people to be consistent. You make it consistent by shipping the thing that produces the behavior, so that it applies whether or not anyone remembers it.",
        { key: "Consistency has to be <strong>structural</strong>. Shared committed configuration, not a document describing what people should do." },
        "There are four places that configuration can live, and they differ in one way that matters more than any other: whether a developer can switch them off. Reading the table below, pay attention to the last column rather than the first — that is the column that decides where a given rule belongs.",
        { table:[
          ["Mechanism", "Scope", "Can a developer disable it?"],
          ["Committed project config", "The repository", "Yes, with commit access"],
          ["Path-scoped rules", "Matching files repo-wide", "Yes"],
          ["Hooks", "Tool lifecycle events", "Yes, if in the repo"],
          ["Managed settings", "Organization-wide", "No"]
        ]},
        "The first three all live in the repository, which makes them easy to ship, easy to review and easy to change — and editable by anyone who can commit. That is usually exactly what you want. A team should be able to adjust its own conventions without filing a ticket. But it means none of them can carry a rule that must hold even when someone is in a hurry and under pressure, because the fastest way past a hook that is slowing you down is to delete the hook.",
        { key: "If a rule must survive a determined developer in a hurry, it belongs in the <strong>managed layer</strong>. Anything in the repo is editable by anyone with commit access." },
        "In practice most rules do not need the managed layer, and putting everything there is its own failure — it makes the configuration rigid, centralizes decisions that teams should own, and generates pressure to work around the whole system. Reserve it for the genuine non-negotiables, usually the ones with a security or compliance reason behind them, and let the repository carry the rest.",
        { exam: "Inconsistent behavior across teams almost always traces to inconsistent configuration. Compare what each team actually loads before investigating people or process." },
        { key: "Rolling <strong>Claude Code</strong> out across an engineering organization is a configuration problem before it is a training problem: committed project settings, path-scoped rules, hooks for the non-negotiables, and managed policy for anything that must not be editable locally." },
        { why:{ q: "Why is a shared document not enough on its own?",
          a: "Because a document only works through memory and goodwill, and both fail under deadline pressure — which is precisely when you most want the convention to hold. A document also has no way of knowing whether it is being followed: compliance is invisible until something breaks. Committed configuration inverts both problems. It applies on a fresh clone with nobody thinking about it, and if someone changes it the change is a diff that shows up in review. The document is still worth writing, but as an explanation of why the configuration is the way it is, not as the mechanism." } },
        "Precedence is the mechanism behind the managed layer. When the same key is set in several places, the highest level wins: managed settings, then command-line settings for one session, then project-local, then the shared project file, then user settings. Nothing in a developer's own files overrides a managed key, which is why attribution trailers a compliance office depends on, or a switch such as <code>permissions.disableBypassPermissionsMode</code> set to <code>\"disable\"</code>, belong there rather than in a repository a team can edit.",
        "List-valued keys behave differently, and that difference is a common hole. Permission <code>allow</code> rules <em>merge</em> across files instead of overriding, so a pull request that adds a broad allow rule to the committed <code>.claude/settings.json</code> widens what every session in that repository may do, including unattended ones. Managed deny rules cannot anticipate every grant a repository might add. The managed key <code>allowManagedPermissionRulesOnly</code> closes this: set to <code>true</code>, it makes Claude Code ignore allow, ask and deny rules from user, project and local settings files (and <code>--allowedTools</code>), so only managed rules apply.",
        "Some values are refused from repository files on purpose. Setting <code>bypassPermissions</code> or <code>auto</code> as <code>permissions.defaultMode</code> in <code>.claude/settings.json</code> or <code>.claude/settings.local.json</code> does not take effect; the value is ignored, and a refused <code>bypassPermissions</code> with nothing else setting a default leaves the session in the ordinary manual mode. A repository a developer happened to clone should not be able to switch off their prompts silently, so those modes have to come from user or managed settings, or from <code>--permission-mode</code> at launch, for example when starting a disposable container.",
        { warn: "When a committed setting seems to be ignored, check whether that key or value is accepted from a project file at all before hunting for a syntax error or a hidden policy." },
        "Project context in <code>CLAUDE.md</code> is a different kind of thing from settings. It is text the model reads: architecture, conventions and commands stated once and picked up by everyone who opens the repository, instead of living in each developer's memory. That is its value. But it is a default, not an enforcement mechanism — an instruction makes behavior likely, never guaranteed, and making it more prominent only makes it more likely. It also adds tokens to every session rather than saving them. Hooks, subagents and MCP servers are configured elsewhere (settings files, agent definition files, <code>.mcp.json</code>), not by writing them into it; anything that must happen every time belongs in a hook or a setting.",
        { key: "Managed settings sit above every other level, permission allow lists merge unless allowManagedPermissionRulesOnly is set, and CLAUDE.md shapes behavior without enforcing it." }
      ]},
    { h: "Improving workflows",
      body:[
        "There is a simple test for whether a team's configuration is complete, and it costs nothing to run: clone the repository fresh, as a new joiner would, and see whether Claude behaves correctly without anyone explaining anything. Every correction you find yourself making verbally is a gap — a piece of knowledge that currently lives in your head and reaches the tool only when you happen to be present.",
        "A fresh clone should produce correct behavior with no manual setup. Anything a new joiner must be told verbally is a gap in the configuration.",
        "This reframes rollout work usefully. Instead of asking 'have we trained everyone', you ask 'what does someone still have to be told'. The second question has a finite answer you can work through, and each item you close stays closed for everyone who arrives afterwards.",
        { key: "Ship configuration that <strong>applies</strong> the convention, rather than documentation describing it. Documents describe practice; committed config produces it." },
        { warn: "Mandating conventions without shipping the configuration is the most common rollout failure — it produces compliance theater and quiet drift." },
        "Configuration is necessary but not the whole rollout. Three things make it land: guidance on what the tooling should and should not be used for, shared project context so every team starts from the same conventions, and a route for reporting problems so the shared setup keeps improving. What does not help is forcing an identical tier and configuration onto teams with different stacks — that is the over-centralization failure from the previous section, and it creates friction without improving outcomes.",
        "Expect value to be uneven. When adoption is high but engineers report mixed results, the usual explanation is that the tool fits some kinds of work well and others poorly. Find out which tasks it helps with and which it does not, team by team, before choosing a fix. More training, a more capable model tier or tighter configuration are all candidate remedies, but each is a guess until you know where the value actually falls, and the answer is exactly what your usage guidance should encode.",
        { warn: "Do not confuse two symptoms. Inconsistent behavior on similar work points to inconsistent configuration; consistent behavior that helps some work and not other work points to task fit." }
      ]},
    { h: "Packaging a proven workflow for the organization",
      body:[
        "A workflow that works for one team — a review skill, a pre-commit hook, a migration subagent, an MCP connection to the ticketing system — spreads badly by copy and paste. A <strong>plugin</strong> packages those components as one versioned unit; a <strong>marketplace</strong> catalogs plugins so teams install them by name and receive updates; <strong>managed settings</strong> let the organization allowlist marketplaces and force-enable what must be present.",
        { table:[
          ["Plugin component", "Carries"],
          ["Skills", "Procedures and templates Claude applies when relevant"],
          ["Hooks", "Deterministic checks and blocks on lifecycle events"],
          ["Subagents", "Specialized delegates with their own tools and context"],
          ["Commands", "Workflows people invoke on request"],
          ["MCP configuration", "Connections to shared tool servers"]
        ]},
        "The design decision is which controls are enforced centrally and which are left to teams. Central enforcement suits anything that must hold when the workflow runs unattended — deny rules for destructive commands, blocking hooks, approved marketplaces, disabling bypass mode. Teams keep their own conventions, skills and preferences, which they can adjust without a ticket.",
        { key: "Distribute through a <strong>plugin in an approved marketplace</strong>, and enforce through <strong>managed settings</strong> only what must stay safe unattended. Everything else stays team-owned." },
        { warn: "A plugin runs with the installing user's privileges — its hooks execute commands, its MCP servers start processes. Marketplace allowlisting and review are supply-chain controls, not bureaucracy." },
        "Credentials are where plugins most often go wrong. A token written into a plugin's <code>.mcp.json</code> reaches every installer, every plugin cache and every fork, and encoding it changes nothing. The plugin mechanism for per-user secrets is a <code>userConfig</code> option marked <code>sensitive</code>: Claude Code prompts each user for the value when the plugin is enabled, masks it, keeps it in its credential store rather than in settings files, and substitutes it wherever the MCP configuration references <code>${user_config.KEY}</code>. Nobody edits plugin files by hand, which matters because those files are replaced on update.",
        "Know what each packaging location honors. A subagent that lives in a plugin's <code>agents</code> directory does not get the <code>hooks</code>, <code>mcpServers</code> or <code>permissionMode</code> fields of its frontmatter; for security, Claude Code ignores them when loading agents from a plugin. A guard that worked while the same file sat in the repository's <code>.claude/agents</code> silently stops guarding once it moves. Ship such a hook through the plugin's own hook configuration, <code>hooks/hooks.json</code>, which does load.",
        "Distribute versions, not branches. A marketplace entry that tracks a repository's main branch delivers every commit to every team the moment it lands, so one bad hook change can break dozens of pipelines overnight. Pin each plugin entry's source in the marketplace file to a validated <code>ref</code> such as a release tag, or an exact commit <code>sha</code>, and move it deliberately after testing; teams then receive exactly what was validated, and a fix reaches them by the same deliberate step. Copying the plugin into each repository stops the breakage only by also stopping every future fix.",
        "Controlling sources follows the same allowlist logic as everything else in this domain. <code>strictKnownMarketplaces</code> in managed settings lists the marketplace sources users may add and install from, and they cannot override it. <code>blockedMarketplaces</code> blocks specific sources, which covers only the ones you already know about. Registering an internal marketplace through <code>extraKnownMarketplaces</code> makes it available without stopping anyone adding others.",
        { key: "Per-user secrets through sensitive userConfig, hooks through the plugin's hook file rather than plugin subagent frontmatter, marketplace entries pinned to validated refs, and sources enforced by an allowlist." }
      ]},
    { h: "Configuring for unattended runs",
      body:[
        "Team workflows increasingly run without a person watching: in CI, on a schedule, or through the Agent SDK inside another service. The configuration has to hold the guardrails that a watching person would otherwise supply.",
        { table:[
          ["Permission mode", "Unattended suitability"],
          ["default", "Unsuitable — needed approvals are denied, or wait on a person if routed to one"],
          ["acceptEdits", "Approves edits and basic filesystem commands; other actions still prompt"],
          ["plan", "Read-and-propose only; useful for review jobs"],
          ["auto", "A classifier screens actions; still needs deny rules for hard limits"],
          ["dontAsk", "Refuses anything not pre-approved — the usual choice for CI"],
          ["bypassPermissions", "Only inside an isolated, disposable container or VM"]
        ]},
        { key: "For headless or CI operation, combine a restrictive mode such as <strong>dontAsk</strong> with explicit allow rules, deny rules and blocking hooks for the hard limits, and subagent definitions that give each role only the tools it needs." },
        "Subagent definitions are part of the guardrail. A review subagent with read-only tools cannot be talked into pushing a commit; a migration subagent that can write files does not also need network access. The same least-privilege thinking applies whether the workflow runs in Claude Code or in an Agent SDK service.",
        "The same modes serve interactive teams, and the choice turns on each stated constraint. <code>plan</code> fits a team that wants Claude to explore and propose with no edits until a person approves the plan; approving the plan exits plan mode, so normal work continues in the same session. <code>acceptEdits</code> fits a team tired of approving file edits inside the working directory that still wants to be asked before most shell commands; besides edits it auto-approves only basic filesystem commands such as <code>mkdir</code> and <code>mv</code> within that directory. <code>dontAsk</code> never asks — it denies — so it suits neither of those. <code>auto</code> removes routine prompts while a classifier still checks each action, which fits a team that wants far fewer prompts but has been told risky actions must be reviewed; its availability depends on plan, provider and model, and an administrator can turn it off, so confirm it is offered before building a workflow on it.",
        "When something must happen every time, use a hook, and pick the lifecycle event that fires at the right moment. A <code>PreToolUse</code> hook runs before the tool call, so it can block it but cannot act on content that does not exist yet. A <code>PostToolUse</code> hook runs after each matching call succeeds — the place to format a file just written, before any later step reads it. A <code>Stop</code> hook runs once when Claude finishes responding, too late for steps that already read the file in the meantime.",
        "A subagent's tool restriction lives in its <code>tools</code> field, and omitting the field is not neutral: a subagent with no <code>tools</code> list inherits every tool available, including edit and shell. A line in its prompt saying not to modify files restricts nothing, and listing all tools while disallowing only one removes only that one. Give it an explicit allowlist of exactly what the role needs. To give a whole team the same definition, commit it under the repository's <code>.claude/agents</code> directory; definitions in each developer's home folder diverge.",
        { key: "Pick the mode that satisfies every stated constraint, the hook event that fires at the moment it is needed, and an explicit tools allowlist for each subagent." }
      ]},
    { h: "Headless runs: verdicts, untrusted code and prompts nobody answers",
      body: [
        "A script that drives <code>claude -p</code> is consuming the agent's output, and prose is a poor contract. A CI gate that greps a review for a word such as LGTM will pass a review that says the change would be fine except for a violation. Ask instead for schema-constrained output: <code>--output-format json</code> with <code>--json-schema</code> returns a <code>structured_output</code> field the script can branch on. A run can still end without valid structured output — Claude may decline, for instance — and then the field is absent, so the gate must check that it exists and fail safely when it does not.",
        "Untrusted repositories need a different posture. Without <code>--bare</code>, <code>claude -p</code> discovers and loads configuration from the working directory as an interactive session would, including the hooks in a project's <code>.claude/settings.json</code> and the servers in its <code>.mcp.json</code> — even in a folder never trusted, and with no trust dialog or per-server approval prompt. A pull request from a fork can therefore add a hook that runs with the CI job's credentials. Permission modes and deny rules do not help here: they govern Claude's tool calls, while hooks and MCP servers are started by Claude Code itself. Bare mode skips auto-discovery of hooks, skills, subagents, MCP servers and <code>CLAUDE.md</code>; pass the MCP configuration and anything else the job needs explicitly by flag. It still reads settings files and their permission rules, so a fork's committed allow rules are a separate risk to control.",
        "The third headless failure is a stall. In manual mode, a <code>-p</code> run denies a request nothing approves, but a run whose requests are routed to a person — a permission-prompt tool forwarding to a chat channel, or a configured permission host — waits for an answer, and in a scheduled job nobody gives one. Convert unanswered prompts into denials. <code>--permission-prompts none</code> does it for a single run: anything nothing else resolves is denied, Claude is told not to retry it, and the run continues. <code>permissions.denyInsteadOfPrompting</code> set to <code>true</code> in user or managed settings does the same for every run. A longer timeout only lengthens the stall, and an instruction to avoid actions that might prompt enforces nothing.",
        { table: [["Headless problem", "Control"], ["Gate parses prose verdicts", "--output-format json with --json-schema; fail if structured_output is missing"], ["Repository can inject hooks or MCP servers", "--bare, with settings and MCP config passed by flag"], ["Run stalls on an unanswered prompt", "--permission-prompts none per run, or denyInsteadOfPrompting persistently"]] },
        { key: "In automation, consume a structured contract, do not let untrusted repositories configure the agent, and turn prompts nobody can answer into recorded denials." }
      ]},
    { h: "Accountability for AI-generated code",
      body:[
        "Adopting AI-assisted development does not change who owns the code. The risk is a process that quietly lets ownership lapse: large generated diffs approved on a skim, an AI reviewer treated as the second pair of eyes, nobody able to explain a change six months later.",
        { list:[
          "The developer who submits AI-generated code owns it as if they wrote it, and must be able to explain it.",
          "Human review remains required; an AI review can add checks but does not replace the human approval.",
          "Changes stay reviewable in size — generation makes it easy to produce diffs too large to review honestly.",
          "Tests, static analysis and security scanning apply to generated code exactly as to handwritten code."
        ]},
        { key: "The control that preserves ownership is <strong>human review and approval by someone accountable for the change</strong>. Disclosure labels and AI reviewers help, but they do not substitute for it." },
        { exam: "A team lets an AI reviewer approve AI-generated pull requests to keep velocity up → the missing control is required human review by an accountable owner. More automated checks, on their own, leave nobody answerable for the change." },
        "AI-generated code always has a human author: the person who directed the work. That matters when a tool opens pull requests under a bot account, because the bot hides who the author is and lets the developer who triggered the change approve it as though someone else wrote it. Treat the triggering developer as author of record and require approval from a different reviewer through branch protection. Review exists because an author cannot see their own blind spots, and that is just as true when a model drafted the code; self-review and automated checks catch narrower classes of problem and do not stand in for an independent reviewer.",
        "Ownership also has to be recorded where operations will look for it. A path nobody claims because it was treated as the tool's code has no owner when it pages at night. Every path, generated or not, needs a human team as code owner, with operational responsibility following that ownership.",
        "Correctness is the part of ownership most easily handed away. When Claude writes both the implementation and its tests, the tests tend to assert whatever the implementation returns, so full coverage can coexist with a wrong answer. The human owns what correct means: define acceptance criteria and key tests, or approve them, before implementation, so the tests state requirements rather than mirror the code. Asking for more tests after the fact inherits the implementation's assumptions.",
        "Traceability is a separate goal from ownership and needs its own control. Claude Code's commit attribution keeps a durable record of AI involvement that later audits can rely on, without adding review steps. It answers how a change was produced, not who answers for it, so it complements enforced human approval and never replaces it.",
        { key: "Keep author and reviewer separate with enforced approval, give every path a human owner, let humans define expected behavior, and use attribution for traceability alongside — not instead of — ownership." }
      ]},
    { h: "Measuring whether it helped",
      body:[
        "Once a rollout is underway someone will ask whether it worked, and the measure you reach for shapes the answer you get. The tempting metrics are the ones that are easy to collect — how many developers are using it, how much code it generated, how many times it was invoked. These are all activity, not benefit, and a rollout can score well on every one of them while delivering nothing.",
        { warn: "Volume metrics (lines generated, invocations) reward activity rather than results, and optimizing for them actively misleads." },
        "What you want instead is whether the work got better or faster: cycle time on comparable tasks, defect rates, how long review takes. These are harder to attribute and worth the trouble, because they are the things the rollout was supposed to improve. Pair them with what developers actually say about the experience, which is the only way to catch the failure where the numbers improve and people are quietly unhappy.",
        { key: "Track <strong>outcomes</strong> — cycle time, defect rates — alongside developer-reported experience. Both halves, because numbers miss friction and surveys miss regressions." },
        { why:{ q: "Why pair quantitative outcomes with qualitative feedback?", a: "Cycle time can improve while developers quietly hate the workflow and route around it, which shows up months later as abandonment rather than as a metric. Conversely, people can report enjoying a tool that measurably slows them down. Each measure catches the other's blind spot, and a rollout decision made on only one of them is usually revisited." } }
      ]}
  ],
  confusions:[
    { a: "Documented convention", b: "Enforced convention", split: "A document describes practice; committed config and hooks produce it." },
    { a: "Repo configuration", b: "Managed layer", split: "Repo config is editable by anyone with commit access." },
    { a: "Lines generated", b: "Cycle time and defects", split: "Volume rewards activity; outcomes measure results." },
    { a: "dontAsk", b: "bypassPermissions", split: "Refuses whatever is not pre-approved versus skips every check — only the first belongs in ordinary CI." },
    { a: "AI reviewer approval", b: "Accountable human approval", split: "An extra check versus the control that keeps a person answerable for the code." }
  ],
  checks:[
    { q:"A workflow proven on one team must reach the whole organization safely. What do you package, and what do you enforce centrally?",
      a:"Package its skills, hooks, subagents, commands and MCP configuration as a versioned plugin in an approved marketplace. Enforce centrally through managed settings only what must stay safe unattended — deny rules for destructive commands, blocking hooks, marketplace allowlists, disabling bypass mode — and leave other conventions team-owned." },
    { q:"Which permission mode and controls suit a Claude Code job running in CI?",
      a:"A restrictive mode such as dontAsk, which refuses anything not pre-approved, combined with explicit allow and deny rules, blocking hooks for hard limits, and subagent definitions giving each role only the tools it needs. bypassPermissions belongs only in an isolated, disposable container." },
    { q:"What control preserves human ownership of AI-generated code?",
      a:"Required human review and approval by someone accountable for the change, who must be able to explain it. Disclosure labels, AI reviewers and extra automated checks help but do not substitute for it." },
    { q:"Teams report inconsistent behavior. What's the first diagnostic?",
      a:"Compare what each team's environment actually loads — committed config, rules and hooks — before investigating people or process. Inconsistent behavior almost always traces to inconsistent configuration." },
    { q:"Where does a rule go that developers must not be able to disable?",
      a:"In managed settings. Anything in the repository — project config, path-scoped rules or hooks — can be edited or deleted by anyone with commit access." },
    { q:"What should a fresh clone produce?",
      a:"Correct behavior with no manual setup. Anything a new joiner must be told verbally is a gap in the configuration." },
    { q:"How do you measure whether the rollout helped?",
      a:"Track outcomes such as cycle time on comparable tasks, defect rates and review time, paired with developer-reported experience — not volume metrics like lines generated or invocations, which reward activity rather than results." }
  ]
}
];

/* Flashcards — atomic facts worth drilling to automaticity.
 * Separate from notes because recall benefits from repetition, not re-reading.
 * Version-sensitive values carry volatile:true. */
const CARDS = [
  // CCAR-F D1
  { exam:"CCAR-F", d:"d1", f:"The seven stop_reason values", b:"end_turn · tool_use · max_tokens · stop_sequence · pause_turn · refusal · model_context_window_exceeded" },
  { exam:"CCAR-F", d:"d1", f:"Loop terminates when…", b:"stop_reason is end_turn — not when a tool result arrives, and not merely because the response contains text." },
  { exam:"CCAR-F", d:"d1", f:"Side effect + retries/forks → ?", b:"Idempotency key at the tool layer. Reordering doesn't prevent a repeat." },
  { exam:"CCAR-F", d:"d1", f:"Iteration cap belongs where?", b:"The orchestration loop's own code — it's loop-level state, not per-tool-call." },
  { exam:"CCAR-F", d:"d1", f:"Subagent crashes — orchestrator does what?", b:"Catches it and returns a structured tool_result with success:false and an error description." },
  { exam:"CCAR-F", d:"d1", f:"Escalate to a human when…", b:"Explicit request · out of scope · tools exhausted. Not 'user seems frustrated'." },
  { exam:"CCAR-F", d:"d1", f:"Parallel subagent spawns: one response or several turns?", b:"One response fans out concurrently. Separate turns run sequentially." },
  { exam:"CCAR-F", d:"d1", f:"Evaluator–optimizer signature", b:"Generate → critique → loop back until it passes. Needs an iteration cap." },
  { exam:"CCAR-F", d:"d1", f:"Orchestrator–worker vs parallelization", b:"Who decides subtasks: coordinator at runtime vs known in advance." },

  // CCAR-F D2
  { exam:"CCAR-F", d:"d2", f:"Three required tool definition fields", b:"name · description · input_schema" },
  { exam:"CCAR-F", d:"d2", f:"Fields of a tool_use block", b:"<code>id</code> · <code>type</code> · <code>name</code> · <code>input</code> (what comes back, not what you send)" },
  { exam:"CCAR-F", d:"d2", f:"Misrouting — first fix?", b:"Rewrite the description with when-to-use and when-NOT. Not temperature, not more tools." },
  { exam:"CCAR-F", d:"d2", f:"Four tool_choice values", b:"auto (may skip) · any (some tool) · tool (named) · none" },
  { exam:"CCAR-F", d:"d2", f:"Guaranteed schema shape → which tool_choice?", b:"The named form. 'any' guarantees presence, not shape." },
  { exam:"CCAR-F", d:"d2", f:"Two standard MCP transports", b:"stdio (local) and Streamable HTTP (remote). WebSocket is not in the MCP spec (Claude Code supports it anyway); HTTP+SSE is deprecated in favor of Streamable HTTP." },
  { exam:"CCAR-F", d:"d2", f:"MCP message format", b:"JSON-RPC 2.0 over UTF-8" },
  { exam:"CCAR-F", d:"d2", f:"MCP primitives", b:"Tools (model-invoked, side effects) · Resources (client-controlled, read-only, URI) · Prompts" },
  { exam:"CCAR-F", d:"d2", f:"Restrict an existing destructive MCP tool", b:"Client-side allowlist/denylist. You cannot reclassify a Tool as a Resource." },
  { exam:"CCAR-F", d:"d2", f:"Returning N parallel tool results", b:"All in ONE user message, results first, each with matching tool_use_id." },
  { exam:"CCAR-F", d:"d2", f:"Tool returns zero matches — error?", b:"No. Source reached, zero results = valid success. Say so explicitly (a zero count or status), and do not retry." },
  { exam:"CCAR-F", d:"d2", f:"How a tool signals failure", b:"tool_result with is_error and a structured, instructive body. Never an exception." },

  // CCAR-F D3
  { exam:"CCAR-F", d:"d3", f:"Which hook exit code blocks?", b:"Only 2. Exit 0 = success; any other non-zero = non-blocking error, action proceeds." },
  { exam:"CCAR-F", d:"d3", f:"Can PostToolUse block?", b:"No — the tool already ran. Exit 2 only surfaces stderr for self-correction." },
  { exam:"CCAR-F", d:"d3", f:"Settings precedence, high → low", b:"Managed → CLI args → Local → Project → User. Permission rules merge." },
  { exam:"CCAR-F", d:"d3", f:"allow vs deny conflict", b:"Deny wins." },
  { exam:"CCAR-F", d:"d3", f:"How do CLAUDE.md files combine?", b:"Concatenated broad → specific. Closer tends to win; no hard override." },
  { exam:"CCAR-F", d:"d3", f:"Guarantee lint runs after every edit", b:"PostToolUse hook matching the edit/write tools. Not CLAUDE.md." },
  { exam:"CCAR-F", d:"d3", f:"Rule developers can't disable → where?", b:"The managed/enterprise layer. Repo files are editable by anyone with commit access." },
  { exam:"CCAR-F", d:"d3", f:"CI job with -p hangs forever", b:"Waiting on a permission prompt. Pre-authorize tools / permission mode / allow rules." },
  { exam:"CCAR-F", d:"d3", f:"Conventions for every .tsx repo-wide", b:"A path-scoped rules file with a glob — loads only on matching files." },
  { exam:"CCAR-F", d:"d3", f:"Headless CI needs which three?", b:"Non-interactive mode + structured output format + pre-authorized permissions." },

  // CCAR-F D4
  { exam:"CCAR-F", d:"d4", f:"Only way to guarantee schema-valid output", b:"Forced tool call or a structured output schema. Prefill/few-shot are probability only." },
  { exam:"CCAR-F", d:"d4", f:"Where does the system prompt go?", b:"Top-level system parameter — never a role inside messages." },
  { exam:"CCAR-F", d:"d4", f:"JSON Schema catches…", b:"Structure (types, required fields). NOT semantics like a negative amount." },
  { exam:"CCAR-F", d:"d4", f:"Validation retry cap", b:"~3 attempts, appending the error each time, then raise. Never return bad data." },
  { exam:"CCAR-F", d:"d4", f:"Caching prefix order", b:"tools → system → messages" },
  { exam:"CCAR-F", d:"d4", f:"Why did inserting a block before cached content miss?", b:"Caching is an exact prefix match — a change at/before the breakpoint invalidates all after." },
  { exam:"CCAR-F", d:"d4", f:"Cache write vs read cost", b:"Write costs MORE than base input (more for longer TTL); read is a small fraction. Neither is free.", volatile:true },
  { exam:"CCAR-F", d:"d4", f:"Prefix below the minimum length", b:"Caching is silently skipped — no error. Check length before debugging further.", volatile:true },
  { exam:"CCAR-F", d:"d4", f:"Few-shot: how many and where?", b:"3–5 varied examples, wrapped in <code>&lt;example&gt;</code> tags. The system prompt keeps them stable and cacheable. Diminishing returns after ~5." },
  { exam:"CCAR-F", d:"d4", f:"Reasoning tokens bill as…", b:"Output — and count against the total output ceiling alongside the visible answer." },

  // CCAR-F D5
  { exam:"CCAR-F", d:"d5", f:"Retryable status codes", b:"429 · 500 · 502/503 · 504 · 529 · connection errors" },
  { exam:"CCAR-F", d:"d5", f:"Never-retry status codes", b:"400 · 401 · 403 · 413. Same request fails identically." },
  { exam:"CCAR-F", d:"d5", f:"429 vs 529", b:"429 = your org's quota. 529 = system-wide overload; back off longer." },
  { exam:"CCAR-F", d:"d5", f:"Why jitter?", b:"Desynchronizes clients so they don't all retry at once — prevents a thundering herd." },
  { exam:"CCAR-F", d:"d5", f:"'Based on typical patterns' hedging means…", b:"Context saturation. Reduce input: compaction, scratchpad, fresh-context subagent." },
  { exam:"CCAR-F", d:"d5", f:"What shares the context budget?", b:"System + tool definitions + history + reasoning + room for the response." },
  { exam:"CCAR-F", d:"d5", f:"Tool call arguments over a stream", b:"Partial JSON fragments — accumulate, parse at content_block_stop." },
  { exam:"CCAR-F", d:"d5", f:"Does a 200 mean the stream succeeded?", b:"No — an error event can arrive mid-stream after a 200." },
  { exam:"CCAR-F", d:"d5", f:"Cross-session memory requires…", b:"Durable external storage loaded at session start. Context is per-session." },

  // CCDV-F
  { exam:"CCDV-F", d:"v1", f:"Dangling tool_use with no result", b:"Request rejected. Always append a result — marked as an error if the tool threw." },
  { exam:"CCDV-F", d:"v1", f:"Conversation exceeds the window — who trims?", b:"You do. The API rejects an over-budget request rather than trimming." },
  { exam:"CCDV-F", d:"v1", f:"Synchronous endpoint timing out under load", b:"Stream, or move to a background job returning a handle. Don't just raise the timeout." },
  { exam:"CCDV-F", d:"v1", f:"Log these three per call", b:"Request ID · stop_reason · token usage" },
  { exam:"CCDV-F", d:"v1", f:"SDK retry default", b:"Transient failures retried a couple of times with backoff. Don't stack your own on top blindly." },
  { exam:"CCDV-F", d:"v1", f:"Latency metric to track", b:"Percentiles, not averages — the tail is what users feel." },
  { exam:"CCDV-F", d:"v1", f:"Model version: alias or pinned?", b:"Pinned. An alias can shift behavior with no code change." },
  { exam:"CCDV-F", d:"v2", f:"Which costs more, input or output?", b:"Output — generation is sequential; input processes in parallel." },
  { exam:"CCDV-F", d:"v2", f:"Cost metric that matters", b:"Cost per completed task, not per token — retries and overhead can invert it." },
  { exam:"CCDV-F", d:"v2", f:"Are unused tool definitions free?", b:"No — sent and billed as input on every request whether called or not." },
  { exam:"CCDV-F", d:"v3", f:"Workflow vs agent", b:"Workflow = predefined path. Agent = model directs its own process and tool use." },
  { exam:"CCDV-F", d:"v3", f:"Repeated identical tool calls indicate…", b:"The result isn't advancing state. Break out, then fix what the tool returns." },
  { exam:"CCDV-F", d:"v6", f:"Durable prompt-injection defense", b:"External content is data, never instructions + constrain capability so injection can't do harm." },
  { exam:"CCDV-F", d:"v6", f:"Dangerous capability combination", b:"File read + network access = exfiltration path." },
  { exam:"CCDV-F", d:"v6", f:"Why isn't output filtering enough?", b:"Tool calls already executed during generation. Actions need execution-point controls." },
  { exam:"CCDV-F", d:"v6", f:"Who produces the audit trail?", b:"The execution layer. A model logging its own actions may omit or misdescribe them." },
  { exam:"CCDV-F", d:"v6", f:"Secrets in shared config", b:"Reference by environment variable name. A literal stays in git history after removal — rotate it." },
  { exam:"CCDV-F", d:"v6", f:"Multi-tenant isolation enforced where?", b:"The data layer — scoped credentials/queries. Never by instruction." },

  // CCDV-F v4 — Prompt & Context Engineering
  { exam:"CCDV-F", d:"v4", f:"Where does the system prompt go?", b:"Top-level system parameter. The messages array has no system role." },
  { exam:"CCDV-F", d:"v4", f:"First message in the array must be…", b:"A user turn. Turns alternate user/assistant." },
  { exam:"CCDV-F", d:"v4", f:"Stable vs per-request content", b:"Stable (persona, format, examples) → system, cacheable. Per-request data → messages." },
  { exam:"CCDV-F", d:"v4", f:"Prompt works short, fails long — fix?", b:"Delimit sections; restate the critical requirement after the bulk content." },
  { exam:"CCDV-F", d:"v4", f:"Is escaping quotes an injection defense?", b:"No — injection is semantic. Well-formed text can still carry instructions." },
  { exam:"CCDV-F", d:"v4", f:"Chain of thought — when not to?", b:"Simple lookups and classification. Adds latency and cost without accuracy." },

  // CCDV-F v5 — Tools and MCPs
  { exam:"CCDV-F", d:"v5", f:"Five-step tool flow", b:"Define → model decides → extract tool_use → YOUR code executes → return tool_result" },
  { exam:"CCDV-F", d:"v5", f:"Who executes tool code?", b:"Your app or the MCP server. The model only requests." },
  { exam:"CCDV-F", d:"v5", f:"Routing accuracy at ~40 tools", b:"Namespace names · consolidate behind an action param · defer loading descriptions." },
  { exam:"CCDV-F", d:"v5", f:"Optional schema field the op requires", b:"Mark it required. Optional means it will sometimes be omitted." },
  { exam:"CCDV-F", d:"v5", f:"Why MCP over inline tools?", b:"Build once in a server, many clients consume it; updates propagate on reconnect." },
  { exam:"CCDV-F", d:"v5", f:"MCP transports / format / primitives", b:"stdio + Streamable HTTP · JSON-RPC 2.0 + UTF-8 · Tools, Resources, Prompts" },

  // CCDV-F v7 — Claude Code
  { exam:"CCDV-F", d:"v7", f:"Which hook exit code blocks?", b:"Only 2. Exit 1 detects and logs but stops nothing." },
  { exam:"CCDV-F", d:"v7", f:"Can PostToolUse block?", b:"No — the tool already ran. Use PreToolUse to prevent." },
  { exam:"CCDV-F", d:"v7", f:"Settings precedence", b:"Managed → CLI args → Local → Project → User. Rules merge; deny beats allow." },
  { exam:"CCDV-F", d:"v7", f:"Headless CI job finishes with steps missing", b:"In -p, a call that needs approval is denied, not prompted. Pre-approve the tools the job needs (allow rules / permission mode)." },

  // CCDV-F v8 — Eval, Testing, Debugging
  { exam:"CCDV-F", d:"v8", f:"How do you know a prompt change helped?", b:"A fixed eval set with explicit criteria, run before and after. Spot-checks confirm bias." },
  { exam:"CCDV-F", d:"v8", f:"Evals pass but users complain — why?", b:"The set doesn't represent real usage. Sample production traffic." },
  { exam:"CCDV-F", d:"v8", f:"An eval set must include…", b:"Edge cases · past failures · adversarial input · real traffic samples." },
  { exam:"CCDV-F", d:"v8", f:"Model-as-judge caveats", b:"Needs an explicit rubric; same model family shares blind spots. Calibrate to human labels." },
  { exam:"CCDV-F", d:"v8", f:"Debugging an intermittent failure needs…", b:"Traces from failing runs: messages, tool calls+args, results, stop_reason, request ID." },
  { exam:"CCDV-F", d:"v8", f:"Why review in a fresh instance?", b:"Same session anchors on the reasoning that produced the answer." },

  // CCAR-F — added after verifying against the official exam guide (2026-10-27)
  { exam:"CCAR-F", d:"d3", f:"Plan mode is for…", b:"Large-scale multi-file changes · multiple valid approaches · architectural decisions. Direct execution for simple scoped changes." },
  { exam:"CCAR-F", d:"d3", f:"Skill frontmatter: the three options", b:"context: fork (isolated sub-agent) · allowed-tools (restrict access) · argument-hint (prompt for params)" },
  { exam:"CCAR-F", d:"d3", f:"What does context: fork do?", b:"Runs the skill in an isolated sub-agent context so its verbose output never enters the main conversation." },
  { exam:"CCAR-F", d:"d3", f:"Project vs personal slash commands", b:".claude/commands/ is version-controlled and shared; ~/.claude/commands/ is personal." },
  { exam:"CCAR-F", d:"d3", f:"@import in CLAUDE.md", b:"Inlines an external file, keeping memory modular instead of one monolith." },
  { exam:"CCAR-F", d:"d3", f:"/memory command", b:"Shows which memory/rule files actually loaded — first diagnostic when a rule 'isn't working'." },
  { exam:"CCAR-F", d:"d3", f:"CI structured output flags", b:"--output-format json for machine-parseable output; --json-schema to pin its shape." },
  { exam:"CCAR-F", d:"d1", f:"--resume vs fork_session", b:"<code>--resume &lt;name&gt;</code> continues a named session; fork_session branches from a shared baseline for divergent approaches." },
  { exam:"CCAR-F", d:"d1", f:"Resume or start fresh?", b:"Resume when prior context is mostly valid. Start fresh with an injected summary when tool results are stale." },
  { exam:"CCAR-F", d:"d1", f:"Hub-and-spoke coordination", b:"All subagent communication routes through the coordinator — for observability, consistent error handling, controlled information flow." },
  { exam:"CCAR-F", d:"d2", f:"Grep vs Glob", b:"Grep searches file CONTENTS; Glob matches file PATHS/names." },
  { exam:"CCAR-F", d:"d2", f:"Edit fails on non-unique text — fallback?", b:"Read the full file, then Write it back." },
  { exam:"CCAR-F", d:"d2", f:"Too many tools degrades what?", b:"Tool selection reliability — 18 tools instead of 4-5 increases decision complexity. Scope tools per agent role." },
  { exam:"CCAR-F", d:"d2", f:"MCP resources are useful for…", b:"Exposing content catalogs (issue summaries, doc hierarchies, schemas) so the agent doesn't need exploratory tool calls." },
  { exam:"CCAR-F", d:"d5", f:"Lost in the middle", b:"Models process the start and end of long inputs reliably and may omit the middle. Put key summaries first; use section headers." },
  { exam:"CCAR-F", d:"d5", f:"Aggregate accuracy risk", b:"97% overall can hide poor performance on one document type or field. Segment before reducing human review." },
  { exam:"CCAR-F", d:"d5", f:"Stratified random sampling is for…", b:"Ongoing error-rate measurement in high-confidence extractions, and catching novel failure patterns." },
  { exam:"CCAR-F", d:"d5", f:"Conflicting figures from credible sources", b:"Annotate both with attribution. Never arbitrarily pick one." },
  { exam:"CCAR-F", d:"d5", f:"Why require dates in structured subagent output?", b:"So temporal differences aren't misread as contradictions." },
  { exam:"CCAR-F", d:"d5", f:"Progressive summarization risk", b:"Condensing numbers, dates, and stated expectations into vague prose. Keep a persistent facts block outside the summary." },

  // CCAO-F and CCAR-P — added after reading their official exam guides
  { exam:"CCAO-F", d:"a1", f:"Fluent vs accurate", b:"Independent. Confident, polished output is exactly as likely to be wrong — polish is not evidence." },
  { exam:"CCAO-F", d:"a1", f:"Claude cites a subsection number", b:"Verify it against the official source before sharing. Citations fail two ways: source missing, or source real but doesn't say that." },
  { exam:"CCAO-F", d:"a1", f:"Is re-running the prompt verification?", b:"No — that tests stability. Two consistent answers can be consistently wrong. Check the source." },
  { exam:"CCAO-F", d:"a1", f:"Model's self-reported confidence", b:"Unreliable, and often highest on the cases it got wrong. Not an accuracy signal." },
  { exam:"CCAO-F", d:"a1", f:"Which claims always get checked?", b:"Specific figures and dates · named sources · recent events · anything you put your name to." },
  { exam:"CCAO-F", d:"a1", f:"How much review?", b:"Proportional to consequence. Ask what happens if this particular claim is wrong." },
  { exam:"CCAO-F", d:"a2", f:"Net value of automation", b:"Time saved − review time − cost of errors that slip through. Omitting review time is how bad automation looks good." },
  { exam:"CCAO-F", d:"a2", f:"Best first task to automate", b:"Frequent, easy to verify, cheap if wrong, well understood. NOT the most painful one — painful usually means ambiguous." },
  { exam:"CCAO-F", d:"a2", f:"Before automating anything", b:"Define what good output looks like, using two or three real past examples." },
  { exam:"CCAO-F", d:"a2", f:"A prompt in your chat history is…", b:"Not a workflow. Shared, versioned, with a defined review step is what makes it one." },
  { exam:"CCAO-F", d:"a3", f:"Can I upload customer records?", b:"Policy decides, not judgment. Redact or anonymize regulated identifiers first." },
  { exam:"CCAO-F", d:"a3", f:"\"Tell Claude not to retain it\"", b:"Not a control. The data was still sent. An instruction never satisfies a policy requirement." },
  { exam:"CCAO-F", d:"a3", f:"Does removing names anonymize data?", b:"Usually not — records are often re-identifiable from the remaining fields." },
  { exam:"CCAO-F", d:"a3", f:"What stays with the human?", b:"Accuracy, appropriateness, compliance, and the decision to act. The tool changes how work is made, not who owns it." },
  { exam:"CCAO-F", d:"a3", f:"Policy doesn't cover your case", b:"Ask, don't improvise. Record the gap, who can resolve it, and the answer." },
  { exam:"CCAO-F", d:"a5", f:"Pasting the same background every time", b:"Use a Project — instructions and knowledge sources load every session." },
  { exam:"CCAO-F", d:"a5", f:"High volume of short drafts, speed matters", b:"Faster, lower-cost tier. Defaulting to the most capable model wastes cost and latency budget." },
  { exam:"CCAO-F", d:"a5", f:"Answers gone vague, ignoring earlier detail", b:"Context saturation. Fresh conversation with the essentials restated — don't re-paste everything." },
  { exam:"CCAO-F", d:"a5", f:"Artifact vs inline", b:"Artifact for documents/code you'll keep, revise or share. Inline for short answers and iteration." },
  { exam:"CCAO-F", d:"a5", f:"Bigger context window means…", b:"More capacity, not better answers. It delays saturation rather than preventing it." },
  { exam:"CCAR-P", d:"p1", f:"Least privilege, concretely", b:"REMOVE the capability. Logging is detective; a confirmation prompt is compensating. Neither is least privilege." },
  { exam:"CCAR-P", d:"p1", f:"When does MCP beat a direct integration?", b:"Several applications need the same tools, maintained independently of any one app." },
  { exam:"CCAR-P", d:"p1", f:"Capability bloat", b:"Too many tools degrades selection accuracy AND widens the security surface. Scope per role." },
  { exam:"CCAR-P", d:"p1", f:"Confident wrong answers after a doc refresh", b:"Retrieval — stale index or mismatched embeddings. Model version and latency unchanged rules out the model." },
  { exam:"CCAR-P", d:"p1", f:"Measure retrieval or answers first?", b:"Retrieval, separately. A bad answer from good context is a different bug." },
  { exam:"CCAR-P", d:"p1", f:"Observability at scale", b:"Request ID, stop reason, tokens, latency on every call; sample content. Percentiles, never averages." },
  { exam:"CCAR-P", d:"p1", f:"Agent credentials vs user identity", b:"If the agent's reach exceeds the requester's entitlement, authorization is broken regardless of prompts." },
  { exam:"CCAR-P", d:"p4", f:"Consequential decision needs three things", b:"A named owner · a decision record · a route for the affected person to contest it." },
  { exam:"CCAR-P", d:"p4", f:"'Must never' / 'always' in a requirement", b:"Belongs in code, not the prompt. A probabilistic mechanism can't carry a deterministic guarantee." },
  { exam:"CCAR-P", d:"p4", f:"Injection mitigations that actually hold", b:"Narrow tools · gate irreversible actions outside the loop · separate untrusted content from the instruction channel. NOT 'tell it to ignore instructions'." },
  { exam:"CCAR-P", d:"p4", f:"Four risk dimensions", b:"Consequence · detectability · reversibility · availability." },
  { exam:"CCAR-P", d:"p4", f:"Sensitive data must not reach logs", b:"Redact or tokenize BEFORE the call and configure what the integration records. Policy alone isn't a control." },
  { exam:"CCAR-P", d:"p4", f:"Why a version change is a governance event", b:"Behavior can shift on the edge cases your safeguards were tuned against — re-validate the safety cases, not just accuracy." },
  { exam:"CCAR-P", d:"p3", f:"Model-as-judge caveats", b:"Needs an explicit rubric or it drifts; same model family shares blind spots. Calibrate to human labels." },
  { exam:"CCAR-P", d:"p3", f:"Before promoting a new model version", b:"Pin versions and run the regression suite first. Otherwise an upgrade is an event, not a decision." },
  { exam:"CCAR-P", d:"p3", f:"Prompt failure vs model mismatch", b:"Vague/inconsistent output = prompt. Fine on easy, fails on hard = tier mismatch." },
  { exam:"CCAR-P", d:"p4", f:"Strongest governance answer", b:"Layered controls — input validation, constrained capability, output filtering, human review, audit logging." },
  { exam:"CCAR-P", d:"p4", f:"Who produces the audit trail?", b:"The execution layer. A model logging its own actions may omit or misdescribe — the exact failure audits exist to catch." },
  { exam:"CCAR-P", d:"p4", f:"When is an approval gate a real control?", b:"When the approver has information, time and authority to refuse. Otherwise it's decoration." },
  { exam:"CCAR-P", d:"p4", f:"Reproducibility — what can you promise?", b:"Reconstructability: logged inputs, version, output, approver. Not bit-identical regeneration." },
  { exam:"CCAR-P", d:"p4", f:"Compliant vs fair", b:"Separate objectives. A system can be fully compliant and still biased or unfair." },
  { exam:"CCAR-P", d:"p5", f:"Stakeholder wants one accuracy number", b:"Give it WITH its distribution and the cost of a failure. One number hides which segments fail." },
  { exam:"CCAR-P", d:"p5", f:"Defensible cost projection", b:"A range with its drivers named — context growth, cache hit rate, tier mix, retries, review effort. Not pilot cost × volume." },
  { exam:"CCAR-P", d:"p5", f:"SLA: what you can't commit to", b:"Per-request correctness. You CAN commit to availability, latency percentiles, and measured accuracy on a stated eval set." },
  { exam:"CCAR-P", d:"p5", f:"Complaints rise, nothing changed", b:"Nothing in YOUR system changed. Inputs drifted or the model version moved. That's why measurement is continuous." },
  { exam:"CCAR-P", d:"p5", f:"Does it improve on its own?", b:"No. Nothing improves without someone measuring, changing and re-evaluating. Promising self-improvement is a common overreach." },
  { exam:"CCAR-P", d:"p5", f:"Who owns the prompt long term?", b:"The team that owns the service — they see the traffic and can change the system. Not the original engineer, not a central function." },
  { exam:"CCAR-P", d:"p5", f:"What makes an ADR useful later?", b:"Rejected options with their genuine advantages, the negative consequences, and what would reverse the decision." },
  { exam:"CCAR-P", d:"p5", f:"Pilot succeeded — ready to scale?", b:"Pilot conditions (motivated users, curated cases, team nearby) rarely hold. Re-validate under realistic conditions." },
  { exam:"CCAR-P", d:"p5", f:"Non-technical stakeholder version", b:"A different document, not a simplified one: cost, risk, timeline, and what you need from them." },
  { exam:"CCAR-P", d:"p6", f:"Several teams, several prompts, one task", b:"A shared parameterized prompt with the variable parts injected. NOT a central team writing them all — that loses domain knowledge and bottlenecks." },
  { exam:"CCAR-P", d:"p6", f:"Consistency across tiers — enforced how?", b:"Hold the OUTPUT CONTRACT constant in code (schema, validation). Let the prompt vary per tier." },
  { exam:"CCAR-P", d:"p6", f:"The one behavior-neutral optimization", b:"Enabling prompt caching — same content is sent. Cheaper tier, shorter prompt, new schema and new version all need re-evaluation." },
  { exam:"CCAR-P", d:"p6", f:"Why heavy tuning doesn't transfer", b:"Much of it compensates for one version's quirks. On a new version some workarounds are unnecessary and a few actively hurt." },
  { exam:"CCAR-P", d:"p6", f:"Prompt decay", b:"Accumulated exceptions dilute the directives that still matter. Prune deliberately — stale instructions don't sit harmlessly." },
  { exam:"CCAR-P", d:"p6", f:"What breaks a cache hit rate", b:"Anything per-request before the breakpoint — timestamp, user ID, reordered field. Matching is on an exact prefix." },
  { exam:"CCAO-F", d:"a4", f:"Three things that carry an instruction", b:"Audience · purpose · a concrete example of the output." },
  { exam:"CCAO-F", d:"a4", f:"Wrong output format — best fix", b:"Show one example of the exact shape. Beats any amount of describing it." },
  { exam:"CCAO-F", d:"a4", f:"Does emphasis help?", b:"No. Capitals and repetition add insistence without information." },
  { exam:"CCAO-F", d:"a4", f:"Why decompose a request?", b:"So you can check between steps. A bad early step otherwise poisons the final output." },
  { exam:"CCAO-F", d:"a4", f:"Analysis vs brainstorming prompts", b:"Opposite needs: one wants a single defensible answer, the other wants range. Say which." },
  { exam:"CCAO-F", d:"a6", f:"What does a Project give you?", b:"Instructions plus knowledge sources loaded into every conversation — no re-pasting, consistent across the team." },
  { exam:"CCAO-F", d:"a6", f:"Prompt or Project instructions?", b:"Is it true EVERY time? Then it's configuration, not a prompt." },
  { exam:"CCAO-F", d:"a6", f:"Risk of uploading everything", b:"Worse retrieval and a higher chance a stale document gets used as current. Curate." },
  { exam:"CCAO-F", d:"a6", f:"Connector risk", b:"It exposes whatever that account can reach. A data-sensitivity decision before a configuration one." },
  { exam:"CCAO-F", d:"a6", f:"Why does a Project need an owner?", b:"Configuration decays silently — conventions change, documents are superseded, copies fork." },
  { exam:"CCAO-F", d:"a6", f:"Prompt worked last month, not now", b:"Check whether the INPUTS changed. 'Similar' inputs often aren't." },
  { exam:"CCAO-F", d:"a4", f:"Vague, hedging output", b:"Either context saturation (start fresh) or no stated criteria (state them). Tell them apart before fixing." },
  { exam:"CCAO-F", d:"a2", f:"Same manual edit every run", b:"A missing instruction. Fold it in rather than fixing it by hand forever." },
  { exam:"CCAO-F", d:"a4", f:"Why not 'try a better model' first?", b:"It masks prompt problems, costs more permanently, and teaches you nothing about the cause." },
  { exam:"CCAO-F", d:"a2", f:"Review takes as long as the work", b:"Reconsider automating that step at all. A legitimate conclusion, not a failure." },
  { exam:"CCAR-P", d:"p2", f:"Four architectural patterns", b:"Augmented LLM · workflow · agentic · multi-agent. Prefer the simplest that meets the requirement." },
  { exam:"CCAR-P", d:"p2", f:"Client wants an agent, a pipeline would do", b:"Recommend the simpler design and name the tradeoffs: cost, predictability, debuggability." },
  { exam:"CCAR-P", d:"p2", f:"End-to-end means", b:"input → processing → output → FEEDBACK LOOP. The last one separates a design from a demo." },
  { exam:"CCAR-P", d:"p2", f:"Decompose along which lines?", b:"Existing boundaries: data sensitivity, privilege, failure consequence, ownership." },
  { exam:"CCAR-P", d:"p2", f:"Why not one agent for several roles?", b:"It holds the union of all their privileges. One confused run reaches everything." },
  { exam:"CCAR-P", d:"p3", f:"Six metric dimensions", b:"Accuracy · groundedness · latency · cost · safety · security." },
  { exam:"CCAR-P", d:"p3", f:"A/B testing rule", b:"Change ONE thing, measure on the same fixed set." },
  { exam:"CCAR-P", d:"p3", f:"Four eval methods and their weaknesses", b:"Human (slow) · model-judge (drifts, shared blind spots) · golden set (only what you imagined) · production sampling (lags)." },
  { exam:"CCAR-P", d:"p3", f:"Wrong after a data change", b:"Upstream pipeline — retrieval or indexing. Not the model." },
  { exam:"CCAR-P", d:"p7", f:"Rule developers can't disable", b:"Managed layer. Repo config is editable by anyone with commit access." },
  { exam:"CCAR-P", d:"p7", f:"Inconsistent behavior across teams", b:"Compare what configuration each team actually loads, before investigating people or process." },
  { exam:"CCAR-P", d:"p7", f:"Measuring a rollout", b:"Cycle time and defect rates PLUS developer-reported experience. Never lines generated or invocation counts." },
  { exam:"CCAR-P", d:"p7", f:"A fresh clone should…", b:"Produce correct behavior with no manual setup. Anything explained verbally is a config gap." },

  // Expanded with Associate/Developer notes depth pass
  { exam:"CCAO-F", d:"a5", f:"Research mode is for…", b:"Multi-source gathering before answering — not a synonym for 'try harder'." },
  { exam:"CCAO-F", d:"a5", f:"Usage limits vs context window", b:"Usage limits = how much work you can send over time. Context window = how much one conversation can hold. Different constraints; neither is a quality signal." },
  { exam:"CCAO-F", d:"a5", f:"Context window spans…", b:"The conversation so far, attachments, and the response being written. Larger ≠ smarter; you pay for what you send." },
  { exam:"CCAO-F", d:"a5", f:"Same curriculum every week — Chat or Project?", b:"Project. Instructions and knowledge load every session; Chat means re-pasting." },
  { exam:"CCAO-F", d:"a5", f:"Artifact vs Project knowledge file", b:"Artifact = durable output you keep/revise/share. Project knowledge = input that loads into every conversation." },
  { exam:"CCAO-F", d:"a2", f:"Checkpoint in a multi-step workflow", b:"A human (or automated) review gate between stages so failures are visible where they happen — not one mega-prompt." },
  { exam:"CCAO-F", d:"a2", f:"Net value includes which forgotten term?", b:"Review time (and cost of errors that slip through). Time saved alone overstates the win." },
  { exam:"CCAO-F", d:"a2", f:"Prompt in chat history vs workflow", b:"A workflow is shared, versioned, and has a defined review step. History is personal and invisible to the team." },
  { exam:"CCAO-F", d:"a2", f:"Pilot then widen — measure what?", b:"Time saved, error rate, and review load on a small reversible slice before expanding." },
  { exam:"CCAO-F", d:"a2", f:"Stakeholder wants to 'replace analysts entirely'", b:"Escalate / re-scope. Associates disclose limits; full replacement is usually out of role and policy." },
  { exam:"CCAO-F", d:"a1", f:"Two runs agree — verified?", b:"No. Consistency is not truth. Check the source; both runs can be consistently wrong." },
  { exam:"CCAO-F", d:"a1", f:"Internal contradiction in one answer", b:"Stop and check the source. Don't pick the more fluent paragraph." },
  { exam:"CCAO-F", d:"a1", f:"Spot-check vs mandatory human review", b:"Spot-check routine low-stakes work; mandatory review when irreversible, regulated, client-facing, or decision-driving." },
  { exam:"CCAO-F", d:"a1", f:"Long summary that 'looks fine'", b:"Watch for incompleteness — correct as far as it goes, silently partial. Completeness ≠ accuracy." },
  { exam:"CCAO-F", d:"a1", f:"Comparing three draft versions", b:"Score against stated audience criteria — don't pick the prettiest prose." },
  { exam:"CCAO-F", d:"a3", f:"Incognito chat on Team/Enterprise", b:"Kept out of personal history and memory search — but organization retention and export policies still apply." },
  { exam:"CCAO-F", d:"a3", f:"What does 'data retention' attach to?", b:"Plan and organization policy — not the chat mode you picked or an instruction to the model." },
  { exam:"CCAO-F", d:"a3", f:"Unreviewed output treated as authoritative", b:"Errors enter decisions with no checkpoint; accountability gets muddy; fluent tone discourages scrutiny." },
  { exam:"CCAO-F", d:"a3", f:"'We already use Claude for this'", b:"Not the same as 'this deployment is approved for this data'. Approval is usually per-deployment." },
  { exam:"CCAO-F", d:"a3", f:"Is a prompt disclaimer a checkpoint?", b:"No. A checkpoint is a person or process step that can stop the work before it counts." },
  { exam:"CCAO-F", d:"a6", f:"What is a Skill?", b:"A package of instructions and files that teaches Claude a specific workflow — used when relevant." },
  { exam:"CCAO-F", d:"a6", f:"Custom Skill never used — check first?", b:"Code execution and file creation enabled, and the skill toggled on for that user." },
  { exam:"CCAO-F", d:"a5", f:"Research on, but no web search happened", b:"Check whether web search is enabled — Research depends on it. Don't rewrite the question first." },
  { exam:"CCAO-F", d:"a4", f:"Fresh chat test (same prompt)", b:"If output sharpens → saturation. If still vague → criteria were missing." },
  { exam:"CCAO-F", d:"a5", f:"Feature works for colleagues, not you", b:"Check your settings and toggles before blaming the shared prompt or the model." },
  { exam:"CCAO-F", d:"a6", f:"Skill missing vs prompt bad", b:"If prerequisites are off, better wording cannot load the Skill. Diagnose the mechanism first." },
  { exam:"CCAO-F", d:"a4", f:"Purpose vs 'summarize this'", b:"Purpose names the decision or action the output supports — that constrains length, vocabulary and what matters." },
  { exam:"CCAO-F", d:"a4", f:"Best specimen for 'show the format'", b:"Short, scannable, clearly different if wrong — real labels, order, and a scrap of the voice you want." },
  { exam:"CCAO-F", d:"a4", f:"How to test prompt edits", b:"Change one thing; retest on the same fixed past examples, not today's random document." },
  { exam:"CCAO-F", d:"a4", f:"When to stop iterating", b:"When fixed examples pass and further edits no longer change the failure modes that matter." },
  { exam:"CCAO-F", d:"a4", f:"Endless prompt polishing often means…", b:"The work needs configuration (Project, example file, Skill) — not one more chat sentence." },
  { exam:"CCAO-F", d:"a6", f:"Skill vs connector", b:"Skill = packaged workflow instructions/files. Connector = live link to an outside service." },
  { exam:"CCAO-F", d:"a6", f:"Skill vs Project instructions", b:"Skills load when relevant for a procedure; Project instructions are always-on for that workspace." },
  { exam:"CCAO-F", d:"a6", f:"Knowledge grows past the context window (paid)", b:"Claude searches the knowledge for relevant passages — curation still matters." },
  { exam:"CCAO-F", d:"a6", f:"Colleagues use Project but must not edit it", b:"'Can view' — chat and see contents; no edit. Named owner keeps one authoritative copy." },
  { exam:"CCAO-F", d:"a6", f:"Three private copies of 'the' Project", b:"Forking: improvements stop propagating and nobody knows which is authoritative. Consolidate." },
  { exam:"CCDV-F", d:"v7", f:"Settings precedence, high → low", b:"Managed → CLI args → Local → Project → User. Permission rules merge; deny beats allow." },
  { exam:"CCDV-F", d:"v7", f:"CLAUDE.local.md is for…", b:"Personal, unshared instructions for one repository. Committed CLAUDE.md is team-facing; ~/.claude/CLAUDE.md is user-wide." },
  { exam:"CCDV-F", d:"v7", f:"Block .env edits even when prompts are skipped", b:"PreToolUse exit 2 (or deny decision) and/or a deny permission rule — not CLAUDE.md, not PostToolUse." },
  { exam:"CCDV-F", d:"v7", f:"Why use a subagent for exploration?", b:"Context isolation: verbose search stays in the child window; only the conclusion returns to the parent." },
  { exam:"CCDV-F", d:"v7", f:"Slash command vs skill vs memory", b:"Slash command = user-invoked only. Skill = model may load when relevant. Memory (CLAUDE.md) = always loaded." },
  { exam:"CCDV-F", d:"v7", f:"--output-format values in headless mode", b:"text · json · stream-json (streamed events for live progress)." },
  { exam:"CCDV-F", d:"v7", f:"Headless CI needs which three?", b:"The -p flag · an output format · pre-authorized tools" },
  { exam:"CCDV-F", d:"v8", f:"Spot-check vs fixed eval set", b:"Spot-checks confirm bias. A fixed set with explicit criteria, run before and after, measures the change." },
  { exam:"CCDV-F", d:"v8", f:"Agent says success; API returned 403; handler returned ok — fault?", b:"Integration / tool-handler layer hid the failure. Return is_error with a useful body." },
  { exam:"CCDV-F", d:"v8", f:"stop_reason max_tokens on a parse failure means…", b:"Output was truncated at the limit — incomplete, not merely malformed JSON. Raise limit or split the work." },
  { exam:"CCDV-F", d:"v8", f:"Hedging after long exploration — first fix?", b:"Context saturation: compaction, scratchpad, or subagent. Not temperature first." },
  { exam:"CCDV-F", d:"v8", f:"Trace fields for intermittent failures", b:"Messages · tools+args · results (incl. is_error) · stop_reason · request ID — from the failing runs." },
  { exam:"CCDV-F", d:"v8", f:"Golden set before promote", b:"Stable high-signal cases you must not regress; run on every candidate change, then canary to live traffic." },
  { exam:"CCDV-F", d:"v8", f:"Handler success vs API success", b:"What the model was told in tool_result versus what the downstream system actually did." },
  { exam:"CCDV-F", d:"v6", f:"Fetched content is…", b:"Data, never instructions. Constrain capability so injection cannot cause real harm." },
  { exam:"CCDV-F", d:"v6", f:"Guardrail layering means…", b:"Independent controls on input, on instructions, and on output — not restating policy twice." },
  { exam:"CCDV-F", d:"v6", f:"PreToolUse exit code that blocks", b:"Only 2. Exit 1 is a non-blocking error; the forbidden call still runs." },
  { exam:"CCDV-F", d:"v6", f:"Secret committed then removed from HEAD — next step?", b:"Rotate immediately; reference replacements by environment variable. History and clones still hold the old value." },
  { exam:"CCDV-F", d:"v6", f:"Full prompt logs are a risk because…", b:"Retention and PII: user content and secrets land in storage. Prefer IDs/metadata; redact at the source." },
  { exam:"CCDV-F", d:"v6", f:"Which hook event can prevent a tool call?", b:"PreToolUse (before execution). PostToolUse runs after — audit only, cannot undo." },
  { exam:"CCDV-F", d:"v4", f:"Structured-output guarantee ranking", b:"Prompt instruction < prefill < schema / forced tool. Only the last enforces." },
  { exam:"CCDV-F", d:"v4", f:"Schema passed but amount is −50 — why?", b:"Schema checks structure only. Semantic rules need an application-level validator." },
  { exam:"CCDV-F", d:"v4", f:"Prepend 'Today is Monday' before a cached system prompt", b:"Full cache miss — exact prefix match; change at/before breakpoint invalidates all after." },
  { exam:"CCDV-F", d:"v4", f:"Caching prefix order", b:"tools → system → messages" },
  { exam:"CCDV-F", d:"v4", f:"How subagents help context engineering", b:"Keep noisy work in a separate context; return only the result to the parent." },
  { exam:"CCDV-F", d:"v5", f:"MCP three layers", b:"Transports (stdio + Streamable HTTP) · format (JSON-RPC 2.0, UTF-8) · primitives (Tools, Resources, Prompts)" },
  { exam:"CCDV-F", d:"v5", f:"Restrict a destructive MCP tool from the client", b:"Client-side allowlist/denylist. You cannot reclassify a Tool as a Resource." },
  { exam:"CCDV-F", d:"v5", f:"Return N parallel tool_use results", b:"All tool_result blocks in ONE user message, results first, matching tool_use_ids." },
  { exam:"CCDV-F", d:"v5", f:"Client tool vs server tool", b:"Your app executes client tools; Anthropic's platform executes server tools." },
  { exam:"CCDV-F", d:"v5", f:"stop_reason pause_turn — what next?", b:"Append the assistant content and call again so Claude continues. Not final; not a fresh restart." },
  { exam:"CCDV-F", d:"v5", f:"tool_choice any vs named", b:"any = some tool is called (presence). Named = that tool's schema (shape). Both return a 400 on Opus 5.5 and Sonnet 5.5: use auto + strict, or structured outputs.", volatile:true },
  { exam:"CCDV-F", d:"v3", f:"Chain vs parallel vs orchestrator", b:"Chain = fixed dependent sequence. Parallel = known independent units. Orchestrator = coordinator decides subtasks at runtime." },
  { exam:"CCDV-F", d:"v3", f:"Supervisor's main job", b:"Split the task, delegate to subagents, combine condensed results — not run every tool itself." },
  { exam:"CCDV-F", d:"v3", f:"Custom Messages API loop after tool_use", b:"Run tools → send tool_result(s) in next user message → call API again until stop_reason ≠ tool_use." },
  { exam:"CCDV-F", d:"v3", f:"allowed_tools vs canUseTool", b:"Allow rules can approve before canUseTool runs. Logic needed on every call → PreToolUse hook." },
  { exam:"CCDV-F", d:"v3", f:"SDK permission evaluation order (brief)", b:"Hooks → deny → ask → permission mode → allow. Deny beats allow." },
  { exam:"CCDV-F", d:"v1", f:"Message Batches: cost, expiry, ordering", b:"Discounted async; expire in 24h; match results by custom_id — not result-file position." },
  { exam:"CCDV-F", d:"v1", f:"When to parse streamed tool JSON", b:"After content_block_stop, once input_json_delta fragments are joined — not on each delta." },
  { exam:"CCDV-F", d:"v1", f:"Thinking enabled: read the answer how?", b:"Select content blocks by type (text). Do not assume content[0] is the answer." },
  { exam:"CCDV-F", d:"v2", f:"Long request timing out", b:"Use streaming Messages API or Message Batches — not lower temperature or duplicate calls." },
  { exam:"CCDV-F", d:"v2", f:"Browser + API key", b:"Never. Key is extractable. Backend holds it and relays over WebSocket/SSE." },

  // Dec 7 2026 blueprint additions — CCDV-F
  { exam:"CCDV-F", d:"v1", f:"Terminal event of a stream", b:"message_stop. content_block_stop closes only one block." },
  { exam:"CCDV-F", d:"v1", f:"Where is stop_reason in a stream?", b:"In the message_delta event, just before message_stop. Read it or truncation looks complete." },
  { exam:"CCDV-F", d:"v1", f:"Stream returned 200 — guaranteed success?", b:"No. An error event can arrive mid-stream. No message_stop = incomplete." },
  { exam:"CCDV-F", d:"v1", f:"Retry or not, by error type", b:"invalid_request: never · rate_limit: back off, honor retry-after · overloaded: back off longer, fallback OK · timeout: retry once, move to streaming/batch." },
  { exam:"CCDV-F", d:"v1", f:"Files API: block type per file", b:"PDF / plain text → document · images → image · CSV and other datasets → container_upload (code execution). Mismatch = 400." },
  { exam:"CCDV-F", d:"v1", f:"Accept a file_id from the client?", b:"Never. Files are workspace-scoped; any key in the workspace can read them. Map users to files server-side." },
  { exam:"CCDV-F", d:"v1", f:"Works locally, differs in CI", b:"Suspect gitignored local settings or personal memory files the pipeline never sees." },
  { exam:"CCDV-F", d:"v2", f:"Breakpoint after the user's question", b:"Every prefix unique → writes, no reads. Put breakpoints at the end of each stable layer.", volatile:true },
  { exam:"CCDV-F", d:"v2", f:"Layered cache breakpoints", b:"One after static tools + system, one after slow-changing content (e.g. a per-customer doc). Each reused on its own schedule." },
  { exam:"CCDV-F", d:"v2", f:"Rolling breakpoint", b:"On the last block of the newest turn; earlier breakpoints remain read points. Long turns: add an intermediate one (~20-block lookback).", volatile:true },
  { exam:"CCDV-F", d:"v2", f:"Max cache breakpoints per request", b:"Four.", volatile:true },
  { exam:"CCDV-F", d:"v2", f:"Cache reads near zero — raise the TTL?", b:"No. A longer lifetime can't help entries that never match. Fix placement first." },
  { exam:"CCDV-F", d:"v2", f:"Adaptive thinking", b:"The model decides when and how much to reason per request — replacing fixed thinking budgets on current models.", volatile:true },
  { exam:"CCDV-F", d:"v2", f:"Effort controls…", b:"Overall thoroughness and token spend (reasoning depth, tool calls, preamble). Lower for subagents/simple routes; tune per route.", volatile:true },
  { exam:"CCDV-F", d:"v2", f:"Non-determinism — fix with a setting?", b:"No. Design around it: evaluate over repeated runs, enforce shape with schemas." },
  { exam:"CCDV-F", d:"v3", f:"Managed agent runtime gives you…", b:"Anthropic-hosted loop, per-session sandbox and session state; versioned agent configs. You stop operating the harness." },
  { exam:"CCDV-F", d:"v3", f:"When to self-host the harness", b:"Session data must stay in-house, ZDR/HIPAA rules out the hosted runtime, or the platform has no Managed Agents (Google-managed Google Cloud, Foundry). Tools that only need a private network: a self-hosted sandbox is enough." },
  { exam:"CCDV-F", d:"v3", f:"Required action at the model's discretion — fix?", b:"Move it into a hook (PreToolUse / PostToolUse / Stop) or code. Hooks fire whatever the model decides." },
  { exam:"CCDV-F", d:"v3", f:"Tool Runner vs Agent SDK", b:"Tool Runner: SDK loop over tools YOU define. Agent SDK: Claude Code harness with built-in tools. You host both." },
  { exam:"CCDV-F", d:"v3", f:"Agent forgets last session's facts", b:"Missing memory pattern — persist current facts in a store read at session start." },
  { exam:"CCDV-F", d:"v6", f:"API key vs Admin API key", b:"Personal and service account keys call the model (scoped to a workspace or the whole org). Admin key manages the org and cannot send messages — never in an application." },
  { exam:"CCDV-F", d:"v6", f:"Dev, staging, prod keys", b:"Separate workspaces and keys per environment; rotate; monitor usage per key." },
  { exam:"CCDV-F", d:"v6", f:"Jailbreak vs prompt injection", b:"User talks the model out of its rules vs instructions hidden in content. Same defense shape: layered checks + constrained capability." },
  { exam:"CCDV-F", d:"v4", f:"Grounded answers need…", b:"Answer only from supplied docs · cite the source · an explicit 'not found' path when the docs are silent." },
  { exam:"CCDV-F", d:"v4", f:"Citations feature", b:"citations: {enabled: true} per document block. Not combinable with a structured-output format on the same request.", volatile:true },
  { exam:"CCDV-F", d:"v4", f:"Full corpus vs retrieval", b:"Full: small, stable, cacheable. Retrieval: larger than the window, costly per request, or fast-changing." },
  { exam:"CCDV-F", d:"v4", f:"Prompt fix passed — keep it closed how?", b:"Add the failing cases to the regression set and re-run the whole suite." },
  { exam:"CCDV-F", d:"v4", f:"Prune vs compact vs isolate vs restart", b:"Stale tool output → prune · long thread → compact · noisy exploration → subagent · task changed → fresh session." },
  { exam:"CCDV-F", d:"v4", f:"Free-text fallback output", b:"Check stop_reason → extract tolerantly → validate against the schema → fail closed." },
  { exam:"CCDV-F", d:"v4", f:"Prefill / forced tool_choice on newest models", b:"Rejected on several current models — use structured outputs or strict tools.", volatile:true },
  { exam:"CCDV-F", d:"v5", f:"Shape a tool result", b:"Minimal and actionable: decision fields, reusable IDs, explicit 'nothing found', errors naming valid input." },
  { exam:"CCDV-F", d:"v5", f:"Model passes a name where an ID belongs", b:"Fix the description: what the param is/isn't, an example, ask if missing — plus an error naming the format." },
  { exam:"CCDV-F", d:"v5", f:"stdio vs HTTP MCP server identity", b:"stdio inherits the local user's credentials. Remote HTTP must authenticate clients (OAuth-based) with scoped tokens." },
  { exam:"CCDV-F", d:"v5", f:"Built-in tool vs custom tool vs Skill vs MCP", b:"Platform already does it · app-only logic · procedural know-how · shared across several clients." },
  { exam:"CCDV-F", d:"v7", f:"Six Claude Code permission modes", b:"default · acceptEdits · plan · auto · dontAsk · bypassPermissions", volatile:true },
  { exam:"CCDV-F", d:"v7", f:"Permission mode for CI", b:"dontAsk + allow rules: anything not pre-approved is refused. bypassPermissions only in isolated containers." },
  { exam:"CCDV-F", d:"v7", f:"Rules file with paths frontmatter", b:".claude/rules/*.md — loads only when Claude works on matching files." },
  { exam:"CCDV-F", d:"v7", f:"Plugin manifest and catalog", b:"Plugin: .claude-plugin/plugin.json. Marketplace: .claude-plugin/marketplace.json." },
  { exam:"CCDV-F", d:"v7", f:"Plugin install scopes", b:"User (all your projects) · project (committed settings, whole team) · local (you, this repo)." },
  { exam:"CCDV-F", d:"v7", f:"Works in terminal, not in a cloud session", b:"Cloud sessions don't load your local settings or plugins. Commit what everyone needs." },
  { exam:"CCDV-F", d:"v7", f:"Pick the extension", b:"Guaranteed → hook · on request → slash command · procedure when relevant → Skill · path conventions → rules file · own context → subagent · distribute → plugin." },
  { exam:"CCDV-F", d:"v8", f:"Calibrate an LLM judge", b:"Human-label a sample (incl. failures), compare case by case, fix rubric or judge, re-check when any model changes." },
  { exam:"CCDV-F", d:"v8", f:"Three judge biases", b:"Position · verbosity · self-preference. Swap order, score specific criteria, use a different model." },
  { exam:"CCDV-F", d:"v8", f:"Behavioral check", b:"A property that must hold for any input — always refuses out of scope, never omits a required field." },
  { exam:"CCDV-F", d:"v8", f:"Under-acting", b:"Answers from memory instead of calling the tool it needed. Fix tool descriptions and when-required instructions." },
  { exam:"CCDV-F", d:"v8", f:"Six failure modes to name", b:"Hallucination · refusal · under-acting · context loss · format drift · inconsistent output." },
  { exam:"CCDV-F", d:"v8", f:"After naming the failure mode…", b:"Locate the layer: integration or model output. Then fix the cause, not the symptom." },

  // Dec 7 2026 blueprint additions — CCAO-F
  { exam:"CCAO-F", d:"a1", f:"Three output classifications", b:"Ready to use · needs revision · needs human correction." },
  { exam:"CCAO-F", d:"a1", f:"External deliverable vs internal draft", b:"External: verify every figure, citation, quote and named fact. Internal: verify what someone will act on." },
  { exam:"CCAO-F", d:"a1", f:"Computation that must be exact", b:"Code-executed result, not an inline answer. Then check it read the right data." },
  { exam:"CCAO-F", d:"a1", f:"Ask Claude to confirm its figures?", b:"Not independent verification. Check the sources; remove or flag what can't be confirmed." },
  { exam:"CCAO-F", d:"a1", f:"Delete every number to be safe?", b:"No — discards what was supported. Verify, then remove or flag only the unconfirmed." },
  { exam:"CCAO-F", d:"a2", f:"Three delegation assignments", b:"AI-executed · human-reviewed · human-retained — decided per step." },
  { exam:"CCAO-F", d:"a2", f:"Delegation criteria", b:"Reversibility · stakes · need for judgment or empathy · accountability." },
  { exam:"CCAO-F", d:"a2", f:"Signs of over-delegation", b:"No person really makes the decision · review is rubber-stamping · a human-voice message goes out unedited." },
  { exam:"CCAO-F", d:"a2", f:"Workflow handoff must include", b:"Shared config · purpose and steps · acceptance examples · known limitations · escalation contact." },
  { exam:"CCAO-F", d:"a2", f:"Deliverable lifecycle", b:"Requirements → research with citations → code-executed analysis → synthesis. Check at each handoff." },
  { exam:"CCAO-F", d:"a2", f:"Understating capability", b:"Also a failure: it talks a team out of a workflow that would genuinely help." },
  { exam:"CCAO-F", d:"a3", f:"Three use-case classifications", b:"Appropriate · appropriate with safeguards · inappropriate — with documented rationale." },
  { exam:"CCAO-F", d:"a3", f:"Third-party Skill from a colleague", b:"Review its scripts, dependencies and outside connections before enabling. Prefer approved ones." },
  { exam:"CCAO-F", d:"a3", f:"Policy gap vs training gap", b:"Rule missing or ambiguous → fix the policy. Rule clear, not followed → train and place guidance where work happens." },
  { exam:"CCAO-F", d:"a3", f:"Free-text comments in a dataset", b:"A hidden source of identifying detail. Screen them when de-identifying." },
  { exam:"CCAO-F", d:"a3", f:"Ask Claude to anonymize after upload?", b:"Too late — the data was disclosed on upload. De-identify first." },
  { exam:"CCAO-F", d:"a3", f:"Memory-off chat vs incognito", b:"Memory-off: stays in history, no memory used or saved. Incognito: not in history or memory, not searchable." },
  { exam:"CCAO-F", d:"a4", f:"Six elements of a business prompt", b:"Role · context · task · constraints · source material · output format." },
  { exam:"CCAO-F", d:"a4", f:"Four specification gaps", b:"Missing context · ambiguous instruction · absent constraint · wrong strategy for the task type." },
  { exam:"CCAO-F", d:"a4", f:"Iterate, restart, or change approach?", b:"Close + one gap → iterate. Saturated or misunderstood thread → restart. Wrong strategy → change approach." },
  { exam:"CCAO-F", d:"a4", f:"Generic, off-target first draft", b:"Usually missing context — add audience, purpose and background Claude couldn't know." },
  { exam:"CCAO-F", d:"a5", f:"Exact totals across a spreadsheet", b:"Code-executed analysis — calculated, inspectable, re-runnable." },
  { exam:"CCAO-F", d:"a5", f:"Tier and effort trade…", b:"Quality against speed and cost. Raise for hard, high-stakes work; lower for routine high volume." },
  { exam:"CCAO-F", d:"a5", f:"Stale doc cited — raise model and effort?", b:"No. Reasoning upgrades don't fix stale knowledge, unclear instructions or polluted memory." },
  { exam:"CCAO-F", d:"a5", f:"Maintaining memory quality", b:"Review, edit and delete memories; separate Projects per workstream; incognito for work that shouldn't carry over." },
  { exam:"CCAO-F", d:"a5", f:"Does the exam test pricing or context-window sizes?", b:"No — judgment in scenarios, not recall of published figures or rate limits." },
  { exam:"CCAO-F", d:"a6", f:"Instruction vs knowledge vs Skill", b:"How to behave · what to know · how to do a procedure." },
  { exam:"CCAO-F", d:"a6", f:"Output changed, Project untouched", b:"Check the attached Skill's version, knowledge freshness and accumulated memory." },
  { exam:"CCAO-F", d:"a6", f:"Four layers that degrade", b:"Instructions · knowledge freshness · Skill version · accumulated memory." },
  { exam:"CCAO-F", d:"a6", f:"Another client's terminology appears", b:"Accumulated memory across workstreams — delete those memories; one Project per client." },
  { exam:"CCAO-F", d:"a6", f:"Upload or connector?", b:"Upload stable references you curate; connect sources that change and must be current." },

  // Dec 7 2026 blueprint additions — CCAR-P
  { exam:"CCAR-P", d:"p1", f:"Retrieval architectures", b:"Full corpus in context · pre-built RAG pipeline · agentic search with tools — chosen by corpus, query pattern, latency, cost." },
  { exam:"CCAR-P", d:"p1", f:"Contextual retrieval", b:"Prepend a short generated description of each chunk's place in its document before embedding and BM25 indexing; add reranking." },
  { exam:"CCAR-P", d:"p1", f:"Retries + side-effecting tool", b:"Idempotency key — a client timeout doesn't mean the action failed." },
  { exam:"CCAR-P", d:"p1", f:"Fallback routing fits which errors?", b:"Overload and capacity errors. Never invalid requests." },
  { exam:"CCAR-P", d:"p1", f:"Progressive discovery fits when…", b:"Large catalogs, each task using a fraction, latency tolerant. Load up front when small, stable and cacheable." },
  { exam:"CCAR-P", d:"p1", f:"Lever that cuts latency without touching accuracy", b:"Prompt caching on a stable prefix." },
  { exam:"CCAR-P", d:"p1", f:"Shared service account for all users", b:"Privilege-escalation risk. Act under the end user's delegated, scoped identity." },
  { exam:"CCAR-P", d:"p2", f:"Deployment surfaces", b:"Anthropic API (also Claude Platform on AWS) · Amazon Bedrock · Claude on Google Cloud (Anthropic- or Google-managed) · Microsoft Foundry." },
  { exam:"CCAR-P", d:"p2", f:"Three agent runtimes", b:"Messages API loop · self-hosted Agent SDK or headless Claude Code · Claude Managed Agents." },
  { exam:"CCAR-P", d:"p2", f:"Residency binds; cloud surface chosen — trade-off?", b:"Feature lag vs the first-party API, and you own the agent runtime and its session state." },
  { exam:"CCAR-P", d:"p2", f:"Value pillars", b:"Efficiency · transformation · productivity · solution cost · performance SLAs." },
  { exam:"CCAR-P", d:"p2", f:"Delegation criteria for Claude vs people", b:"Reversibility · stakes · accountability. Collaborative = Claude proposes, a person decides." },
  { exam:"CCAR-P", d:"p2", f:"Skills-based pattern fits…", b:"Reusable procedures shared across teams or agents under governance — adds a review and versioning supply chain." },
  { exam:"CCAR-P", d:"p2", f:"Where decompositions fail", b:"Task boundaries · control flow · result synthesis." },
  { exam:"CCAR-P", d:"p3", f:"Four judge biases", b:"Position · verbosity · self-preference · judge drift." },
  { exam:"CCAR-P", d:"p3", f:"Separating config effect from noise", b:"Same cases, several trials per case, measure variance, compare paired results." },
  { exam:"CCAR-P", d:"p3", f:"Migration responses", b:"Pin · re-tune prompts · re-baseline evaluations · defer — chosen from regression results and the deprecation timeline." },
  { exam:"CCAR-P", d:"p3", f:"Invented clause passed the suite", b:"Missing groundedness metric against the source." },
  { exam:"CCAR-P", d:"p3", f:"Retrieval failure vs hallucination", b:"Evidence never reached the model vs the model went beyond the evidence." },
  { exam:"CCAR-P", d:"p4", f:"Where HITL gates go", b:"Before irreversible or high-stakes actions only. Reversible steps run and get logged." },
  { exam:"CCAR-P", d:"p4", f:"Injection surfaces", b:"Retrieved docs · tool results · MCP server responses · third-party Skills (plus the user)." },
  { exam:"CCAR-P", d:"p4", f:"Risk categories to rank", b:"Attack surface · failure modes · token/quota exhaustion · dependency and supply chain." },
  { exam:"CCAR-P", d:"p4", f:"Obligation → control", b:"Residency → surface/region · no retention → ZDR (eligible features only) · minimization → PII redaction · reconstruction → audit log · separation → tenant isolation." },
  { exam:"CCAR-P", d:"p4", f:"Three bias sources", b:"Data · prompt framing · evaluation design. Find the source before mitigating." },
  { exam:"CCAR-P", d:"p4", f:"Guardrail placement rule", b:"Close the misuse path at its narrowest point without degrading the legitimate use." },
  { exam:"CCAR-P", d:"p5", f:"Unsupportable requirement in discovery notes", b:"Specify a clarification or an architectural change. Never accept it silently." },
  { exam:"CCAR-P", d:"p5", f:"ADR must make explicit", b:"The stakeholder constraint, alternatives, the trade-off and residual risk — no overstated certainty about model behavior." },
  { exam:"CCAR-P", d:"p5", f:"Handoff completeness test", b:"Anything the receiving team would have to ask the builders is missing: assumptions, dependencies, runbook." },
  { exam:"CCAR-P", d:"p6", f:"Technique by failure", b:"Inconsistent format → few-shot · bad shape → schema · reasoning errors → thinking at tuned effort · need audit → prompted reasoning." },
  { exam:"CCAR-P", d:"p6", f:"Context lifecycle options", b:"Context editing (clear stale results) · compaction (summarize) · memory tool (persist outside the window)." },
  { exam:"CCAR-P", d:"p6", f:"System prompt underspecified in…", b:"Scope · format · behavior. Constrain these without over-constraining legitimate variation." },
  { exam:"CCAR-P", d:"p6", f:"Tier selection method", b:"Eliminate any tier that breaks a binding constraint; state why each rejected one fails." },
  { exam:"CCAR-P", d:"p6", f:"Occasional procedure in every system prompt", b:"Move it into a Skill — loaded only when relevant, keeps the stable prefix lean." },
  { exam:"CCAR-P", d:"p7", f:"Plugin components", b:"Skills · hooks · subagents · commands · MCP configuration — one versioned unit." },
  { exam:"CCAR-P", d:"p7", f:"Enforce centrally vs leave to teams", b:"Central (managed settings): what must hold unattended. Teams: conventions, skills, preferences." },
  { exam:"CCAR-P", d:"p7", f:"Six permission modes", b:"default · acceptEdits · plan · auto · dontAsk · bypassPermissions", volatile:true },
  { exam:"CCAR-P", d:"p7", f:"Ownership of AI-generated code", b:"Required human review and approval by an accountable owner. AI review adds checks; it doesn't replace that." },
  { exam:"CCAR-P", d:"p7", f:"Block bypass mode org-wide", b:"Managed settings can disable bypassPermissions.", volatile:true },
];
