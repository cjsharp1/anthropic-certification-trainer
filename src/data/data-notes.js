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
{ exam:"CCAR-F", d:"d1", mins:14,
  big:"An agent is a loop you control around a model you don't. Everything in this domain follows from deciding which half owns a given responsibility.",
  sections:[
    { h:"The loop itself",
      body:[
        "Every agentic system is the same cycle: send the conversation, read what comes back, act on it, append the result, repeat. The model never executes anything — it emits a request describing what it wants done, your code performs the work, and you hand back the outcome as a new message. That boundary is the foundation of the entire domain, and a surprising number of wrong answers come from blurring it.",
        "Concretely, one iteration looks like this: you POST the full message history, the response comes back with a <code>stop_reason</code> and some content blocks, you inspect those blocks, and if any is a tool request you execute it and append both the model's turn and your result turn before looping. Nothing persists server-side between calls — the conversation exists only in what you send.",
        { key:"The model <strong>requests</strong>; your code <strong>executes</strong>. Every architectural question in this domain resolves faster once you ask which side of that line a responsibility falls on." },
        { fig:{ svg:"<svg viewBox=\"0 0 640 250\" xmlns=\"http://www.w3.org/2000/svg\"> <defs> <marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"> <path d=\"M 0 0 L 10 5 L 0 10 z\" fill=\"currentColor\"/> </marker> </defs> <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"> <rect x=\"18\" y=\"40\" width=\"250\" height=\"170\" rx=\"10\" stroke-dasharray=\"5 4\" opacity=\"0.5\"/> <rect x=\"372\" y=\"40\" width=\"250\" height=\"170\" rx=\"10\" stroke-dasharray=\"5 4\" opacity=\"0.5\"/> <rect x=\"52\" y=\"78\" width=\"182\" height=\"44\" rx=\"7\"/> <rect x=\"406\" y=\"78\" width=\"182\" height=\"44\" rx=\"7\"/> <rect x=\"406\" y=\"148\" width=\"182\" height=\"44\" rx=\"7\"/> </g> <g fill=\"currentColor\" font-family=\"system-ui, sans-serif\"> <text x=\"143\" y=\"26\" font-size=\"12\" font-weight=\"600\" text-anchor=\"middle\" opacity=\"0.65\">THE MODEL</text> <text x=\"497\" y=\"26\" font-size=\"12\" font-weight=\"600\" text-anchor=\"middle\" opacity=\"0.65\">YOUR CODE</text> <text x=\"143\" y=\"105\" font-size=\"13\" text-anchor=\"middle\">emits a tool request</text> <text x=\"497\" y=\"105\" font-size=\"13\" text-anchor=\"middle\">executes the tool</text> <text x=\"497\" y=\"175\" font-size=\"13\" text-anchor=\"middle\">appends the result</text> </g> <g stroke=\"currentColor\" stroke-width=\"1.5\" fill=\"none\" marker-end=\"url(#ar)\"> <line x1=\"238\" y1=\"100\" x2=\"398\" y2=\"100\"/> <polyline points=\"406,170 330,170 330,232 143,232 143,126\"/> </g> <g fill=\"currentColor\" font-family=\"system-ui, sans-serif\" font-size=\"11\" opacity=\"0.8\"> <text x=\"318\" y=\"92\" text-anchor=\"middle\">stop_reason: tool_use</text> <text x=\"265\" y=\"247\" text-anchor=\"middle\">sent back as a new message</text> </g> </svg>", cap:"The loop. The model never executes anything — it emits a request, your code performs the work, and the result goes back as a message. Every design question in this domain resolves faster once you ask which side of that dashed line a responsibility falls on." } },
        "Termination is where implementations most often go wrong. The loop ends when the model produces a closing text turn — not when a tool result arrives. Break as soon as no tool call appears in a response and you cut off the synthesis step, leaving the user with a raw tool result and no answer. The bug is subtle because the work <em>was</em> done; only the explanation is missing.",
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
          a:"Because the content <em>looks</em> fine. Generation stops wherever it happened to be — mid-sentence, mid-JSON, mid-tool-argument — so you get syntactically plausible output that is semantically incomplete. Code that parses the response without checking stop_reason will either throw on malformed JSON (the lucky case, because you notice) or silently accept a truncated record (the dangerous one). Always check the reason before trusting the content." } }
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
          a:"In routing, the classification step runs once and determines the entire downstream path. Every later step may execute flawlessly and still produce a useless result, because it was the wrong specialist for the request. The other patterns degrade more gracefully — a weak parallel worker affects one result, a weak chain step affects what follows but is visible at the handoff. This is why routing designs need a fallback or general-purpose branch for low-confidence classifications rather than forcing every request into a specialist." } }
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
        { exam:"This generalizes beyond payments. Any scenario pairing an irreversible action with concurrency or retry is testing the same instinct, and the reordering answer will always be present as a plausible distractor." }
      ]},
    { h:"Failure inside the loop",
      body:[
        "A crashed subagent or a failing tool should come back as a structured result — a success flag, an error category, a human-readable description — not an exception that breaks the loop, and not an empty string that is indistinguishable from a legitimately empty answer.",
        "Two things follow. The model can reason about what happened and recover, choosing a different approach or reporting the problem coherently. And your control flow stays in one place rather than scattering across exception handlers at every call site.",
        { key:"Package failures as <strong>structured tool results</strong>, not exceptions and not empty strings. The loop continues; the model gets something it can act on." },
        "Write error messages for a reader who will act on them. 'Rate limit exceeded, retry after 60 seconds' lets the model wait appropriately. 'Error' does not. The error text is part of your interface with the model, not a log line.",
        { why:{ q:"Why is an empty string worse than an explicit error?",
          a:"Because it's ambiguous in a way that produces confident wrong behavior. A search that returns nothing because the service was down and a search that returns nothing because there were genuinely no matches look identical, and the model will usually treat the second interpretation as true — reporting 'no results found' when the real answer is 'we don't know'. An explicit error flag removes the ambiguity." } }
      ]},
    { h:"Context isolation and subagents",
      body:[
        "Subagents exist primarily for context isolation. A subagent works in its own window and returns only a summary, so verbose search output, file dumps, and log tails never reach the parent conversation. That protects the main thread from the saturation covered in Domain 5.",
        { key:"Subagents buy <strong>context isolation</strong>, not speed or cheapness. A single subagent adds overhead; several fanned out concurrently can help wall-clock time." },
        "Emitting several spawn calls in one response fans them out concurrently; issuing them across separate turns runs them one at a time. When tasks are independent, that difference is the difference between parallel and serial execution.",
        "Scope each subagent's tools to what its job requires. A read-only research agent holding write access is a blast-radius problem waiting for a confused run or a prompt injection — and it's the same least-privilege reasoning that appears in the Developer exam's security domain.",
        { exam:"If a coordinator 'can't spawn subagents at all', check whether its allowed-tools list includes the delegation tool. Spawning is itself a tool call, so omitting it removes the capability entirely." }
      ]},
    { h:"State that outlives a single run",
      body:[
        "Long-running agents need to survive restarts. Anything you cannot reconstruct must be externalized: the conversation state needed to continue, progress markers for completed work, and crucially which side-effecting operations already fired so they aren't repeated.",
        "The model's internal reasoning from earlier turns is <em>not</em> recoverable or re-injectable. That is precisely why decisions that matter should be written into durable state as they're made rather than left implicit in reasoning the next run won't have.",
        { key:"Externalize what you can't rebuild: conversation state, progress markers, and completed side effects. Reasoning is not durable — <strong>write down decisions, not just results</strong>." },
        { warn:"Conversation history is append-only, so a superseded fact stays visible alongside its correction and the model may act on either. Where a value can change mid-run, keep a single current answer in external state rather than relying on the latest mention winning." }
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
{ exam:"CCAR-F", d:"d2", mins:12,
  big:"The tool description is the routing signal, and MCP is a distribution protocol. Most wrong answers in this domain come from confusing adjacent layers.",
  sections:[
    { h:"Anatomy, and the direction trap",
      body:[
        "A tool definition is what you send; a tool_use block is what comes back. They share a field, which is precisely why they get cross-wired under exam pressure.",
        { table:[
          ["","Direction","Fields"],
          ["Tool definition","You → model","name, description, input_schema"],
          ["tool_use block","Model → you","id, type, name, input"]
        ]},
        { key:"Read the question for <strong>direction</strong>. 'What does a tool definition require' and 'what fields does a tool call have' look alike and have different answers." },
        "The <code>input_schema</code> is ordinary JSON Schema: a type, properties, and a required list. It serves double duty — it tells the model what arguments to produce, and it's the contract your executor can validate against before doing anything.",
        { warn:"If a field is genuinely required by the operation, mark it required in the schema. An optional field will sometimes be omitted, and your tool then has to handle the gap at runtime — usually by returning an error that costs a full round trip to recover from." }
      ]},
    { h:"Descriptions do the routing",
      body:[
        "The model selects a tool by reading descriptions, not names. A tool called <code>search</code> with a vague description loses to a tool called <code>q7_lookup</code> with a precise one. When routing is wrong, rewriting the description is the first fix — every time.",
        { key:"Misrouting → <strong>rewrite the description first</strong>. It is the primary routing signal and the cheapest thing to change." },
        "A strong description covers five things: what the tool does, when to use it, when <em>not</em> to (especially versus a similar tool), what it returns, and its limits. The when-NOT clause does disproportionate work when several tools overlap, because it's the only part that actively pushes the model away.",
        { warn:"Three tempting non-fixes. Raising temperature adds randomness to an already-wrong decision. Adding more tools increases overlap and makes routing harder. Switching to <code>tool_choice: any</code> forces a call without improving which one gets picked." },
        "At scale the problem changes shape. Past roughly a few dozen tools, even good descriptions compete for attention, and three structural techniques help: namespace names so similar tools from different servers are distinguishable, consolidate near-duplicate operations behind a single tool with an action parameter, and defer loading so only relevant descriptions enter the decision for a given query.",
        { key:"At scale: <strong>namespace, consolidate, defer-load</strong>. Note what's absent from that list — temperature and adding tools." },
        { why:{ q:"Why does consolidating beat adding a routing tool?",
          a:"A routing tool adds a decision rather than removing one — the model still has to choose correctly, just one level earlier, and now there's an extra call in the loop. Consolidation removes the choice entirely: two confusable tools become one tool with an explicit mode parameter, and the parameter value is documented in the schema where it can't be misread as something else. If two tools are similar enough to confuse a careful reader, they'll confuse the model." } }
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
        { warn:"In current practice this is narrowing: the newest models reject <code>any</code> and the named form with a 400, and manual extended thinking rejects them too. The documented replacements are <code>auto</code> with <strong>strict tool use</strong> for schema-valid inputs, or <strong>structured outputs</strong> for a fixed JSON response. The exam guide still tests the four values above, so learn the table — but do not write new code against forced tool use without checking the model." }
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
        { warn:"WebSocket is not a standard transport. SSE is folded into Streamable HTTP rather than existing as a separate third option — both appear as distractors." }
      ]},
    { h:"Tools versus Resources, and access control",
      body:[
        "A Tool is model-invoked and may have side effects. A Resource is client-controlled, read-only, and URI-addressed. The distinction is about control and consequence, and it's decided by whoever builds the server.",
        "This produces a favorite trap. Asked how to get read-only access to a server that also exposes a destructive tool, the wrong answer is 'reclassify it as a Resource'. A consuming client cannot retroactively change what a server's operation <em>is</em> — that classification describes the operation, it doesn't constrain it from outside.",
        { key:"Restricting an existing server means <strong>client-side allowlist or denylist</strong> on the connection — never reclassifying its primitives." },
        "The diagnostic question: am I changing what the tool fundamentally is, or choosing which existing tools I'm willing to expose? Reclassification-style answers are a red flag whenever the scenario is really about access control.",
        { warn:"Secrets referenced in shared or committed configuration go by environment-variable name, never as literal values — the same rule that appears in the Developer exam's security domain." }
      ]},
    { h:"Returning results",
      body:[
        "All tool_result blocks for parallel calls go back in ONE user message, results first, each carrying the matching <code>tool_use_id</code>.",
        { key:"Parallel results: <strong>one message, results first, ids matched</strong>. Splitting across messages, inserting a message between, or putting text before the results each produce a 400." },
        "Failures return a tool_result flagged as an error with a structured, instructive body. 'Rate limit exceeded, retry after 60 seconds' lets the model act correctly; 'error' does not.",
        { key:"Signal failure with <code>is_error: true</code> on the <code>tool_result</code> block, with the reason in its content. Do <strong>not</strong> let an exception escape the loop, and do not return an empty string — both leave the model with nothing to act on." },
        "A legitimately empty result is a <em>success</em>, not a failure. A search returning zero matches reached the source and got a real answer — retrying wastes budget and can loop indefinitely, and flagging it as an error teaches the model to distrust correct output.",
        { key:"Distinguish <strong>'the tool failed'</strong> from <strong>'the tool worked and the answer is nothing'</strong>. Only the first is retryable." },
        "Tool output is part of your context budget. A tool dumping 50,000 tokens of raw JSON on every call is a design error — return what the model needs to reason with, not everything the upstream API happened to send. Filter, paginate, or summarize on the server side.",
        { key:"Built-in tool selection is tested: <strong>Grep</strong> searches file <em>contents</em>, <strong>Glob</strong> matches file <em>paths</em>, <strong>Read/Write</strong> handle whole files, <strong>Edit</strong> makes targeted changes via unique text match." },
        { warn:"When Edit fails because the anchor text isn't unique, the fallback is Read then Write. Build codebase understanding incrementally — Grep for entry points, then Read to follow imports — rather than reading everything upfront." },
        { why:{ q:"Why not just let the model ignore the extra data?",
          a:"It can't ignore what it has to read. Every token in that payload consumes context the conversation needs for actual work, costs input charges on the call, and competes for the model's attention with the parts that matter. In a long agentic loop where the tool is called repeatedly, oversized results are usually the single largest contributor to the saturation covered in Domain 5." } }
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
      a:"All three tool_result blocks go back in ONE user message, with the results first and no text before them, each carrying the tool_use_id of the call it answers. Splitting them across messages, inserting a message between, or putting text before the results produces a 400. Any failed call is flagged is_error: true with the reason in its content." }
  ]
},

/* ===================== CCAR-F D3 — Claude Code Config (20%) ============== */
{ exam:"CCAR-F", d:"d3", mins:18,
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
        { key: "Only <strong>PreToolUse</strong> and <strong>UserPromptSubmit</strong> can prevent something from happening. The rest observe, inject context, or react after the fact." }
      ]},
    { h:"Memory files combine, they don't override",
      body:[
        "CLAUDE.md files load broad to specific and are <strong>concatenated</strong>. All applicable files end up in context together.",
        { key:"Memory files <strong>merge</strong>. A closer file tends to win a conflict because it's read later — but that's a tendency, not a hard override." },
        "The practical consequence: contradictory guidance doesn't resolve cleanly, it just produces inconsistent behavior. The fix is removing the contradiction, not reasoning about which file should win.",
        "There are also more levels than people expect — managed/enterprise, user, project, project-local, and nested directory. 'There are three levels' and 'the closest one overrides' are both common wrong answers.",
        { key:"When a rule 'isn't working', <strong>check which files actually loaded</strong> before rewriting it. It may be at a scope that never applied." },
        { why:{ q:"Why concatenate instead of override?",
          a:"Because the levels serve different purposes rather than competing versions of the same purpose. Your personal preferences, the team's standards, and a subdirectory's local conventions are all simultaneously true, and an override model would force you to restate inherited context at every level to avoid losing it. Concatenation keeps each file responsible only for what it adds — at the cost of making genuine conflicts your problem to notice." } }
      ]},
    { h:"Settings precedence and permissions",
      body:[
        "Settings files follow a strict precedence, unlike memory files:",
        { key:"Precedence, high → low: <strong>Managed → CLI args → Local → Project → User</strong>." },
        "Permission rules behave differently again: they <strong>merge</strong> across scopes rather than the top scope replacing the rest, and <strong>deny beats allow</strong> in any conflict.",
        { key:"<strong>Deny wins.</strong> A deny at any scope holds even when a lower scope explicitly allows the same pattern." },
        "That combination is what makes organization-wide restrictions enforceable: a deny rule in the managed layer cannot be overridden by a project file, because merging preserves it and deny takes precedence.",
        { key:"Rules developers must not be able to disable go in the <strong>managed layer</strong>. Anything in the repo is editable by anyone with commit access." },
        { warn:"Project-local settings are gitignored by design, so they are the wrong place for anything the team needs to share — and never a place for credentials, which belong in environment variables referenced by name." }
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
        "Pair it with the Explore subagent for the discovery phase, so verbose searching stays out of the main window — the same context-isolation idea from Domain 1."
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
        { key:"Skill frontmatter worth knowing: <strong>context: fork</strong> (run isolated, don't pollute the main conversation), <strong>allowed-tools</strong> (restrict what it can do), <strong>argument-hint</strong> (prompt for parameters)." },
        "<code>context: fork</code> is the one to recognize in scenarios — a skill producing verbose output, like a codebase analysis, runs in its own sub-agent context and returns only the result.",
        { key:"Choose <strong>skills</strong> for on-demand task workflows and <strong>CLAUDE.md</strong> for always-loaded universal standards." },
        { key:"<code>@import</code> keeps a large memory file modular; <code>/memory</code> shows which files actually loaded." },
        { exam:"A new team member not getting an instruction usually means it sits in user-level config rather than project-level. Diagnose with /memory before rewriting anything." }
      ]},
    { h:"Session state, resumption, and forking",
      body:[
        { key:"<code>--resume &lt;name&gt;</code> continues a named session; <strong>fork_session</strong> branches from a shared baseline to explore divergent approaches." },
        "Forking is the mechanism for comparing two refactoring strategies or testing approaches from the same codebase analysis — both branches inherit the analysis, neither contaminates the other.",
        { key:"Resume when prior context is <strong>mostly still valid</strong>. Start fresh with an injected summary when prior tool results are <strong>stale</strong>." },
        { warn:"After code changes, a resumed session still holds the old file contents. Tell it what changed so it re-reads those specifically, rather than letting it reason from stale results." }
      ]},
    { h:"Headless runs",
      body:[
        "A CI run needs three things together, and omitting any one produces a different failure:",
        { table:[
          ["Requirement","How","Failure if missing"],
          ["Non-interactive mode","<code>-p</code> / <code>--print</code>","Waits for input forever"],
          ["Structured output","<code>--output-format json</code>, plus <code>--json-schema</code> to pin its shape","Scraping prose, or valid JSON with the wrong fields"],
          ["Pre-authorized permissions","Allow rules resolved before the run","Hangs mid-run at a prompt"]
        ]},
        { key:"CI needs <strong>all three</strong>: non-interactive, structured output, and pre-authorized tools." },
        { warn:"The classic hang is a job that <em>already has</em> the non-interactive flag and still waits forever. The cause is a mid-run permission prompt with no human to answer it." },
        { key:"Before answering 'why does X hang' with the most memorable fact, <strong>check whether the scenario already satisfies that fact's precondition</strong>. If the flag is in the command, the missing flag isn't the answer." },
        { why:{ q:"Why does the permission prompt block rather than fail?",
          a:"Because from the harness's perspective it's a legitimate request for a decision, and there's no basis for assuming either answer. Denying by default would break runs that should proceed; allowing by default would defeat the permission system. So it waits — which is correct interactively and fatal in CI, where nothing will ever answer. Pre-authorization resolves it by making the decision in advance." } }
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
    { q:"A CI job with the non-interactive flag hangs forever. What's actually wrong?",
      a:"A mid-run permission prompt with no human to answer it. The -p flag is already present, so it isn't the missing piece; the job is waiting on a decision. Pre-authorize the tools it needs with allow rules resolved before the run." },
    { q:"Where does a rule go that developers must not be able to disable?",
      a:"In the managed layer. Settings precedence puts managed highest, permission rules merge across scopes, and deny beats allow, so a managed deny can't be overridden by a project file. Anything in the repo is editable by anyone with commit access." }
  ]
},

/* ===================== CCAR-F D4 — Prompt & Structured Output (20%) ====== */
{ exam:"CCAR-F", d:"d4", mins:12,
  big:"When you need a hard guarantee, a prompting technique is never the answer. Enforcement happens at the API level.",
  sections:[
    { h:"The ranking that gets tested",
      body:[
        "Asked how to guarantee schema-valid output, rank the options by what they actually enforce rather than by how reliable they feel:",
        { table:[
          ["Approach","Guarantee","Failure mode"],
          ["Forced tool call / output schema","Enforced at the API level","None for shape"],
          ["Prefill","Probability only","Drifts after the opening"],
          ["Few-shot examples","Probability only","Novel input breaks the pattern"],
          ["Instruction ('reply only in JSON')","Weakest","Prose preamble, code fences"]
        ]},
        { key:"Only the <strong>first row enforces</strong>. The rest raise odds — which is not the same thing when a malformed response breaks a pipeline." },
        "A forced tool call has a second benefit that's easy to miss: the arguments arrive as an already-structured object. There are no code fences to strip, no preamble to cut, no trailing commentary to discard. The brittle cleanup step disappears entirely.",
        { key:"Tool-call input arrives <strong>already parsed</strong>. Text-response JSON arrives as text that may not even be valid." },
        { why:{ q:"Why does prefill feel stronger than it is?",
          a:"Because it works almost all the time in testing. Opening the assistant turn with '{' does reliably produce JSON-shaped output for the first few tokens — the failures happen later, when the model closes the structure early, adds a trailing explanation, or produces a nested shape that differs from the one you expected. The approach constrains the start and nothing else, so it looks solid right up until a response that diverges halfway through." } }
      ]},
    { h:"Schema validates structure, not meaning",
      body:[
        "JSON Schema catches wrong types and missing required fields. It does not catch a negative invoice amount, a future birthdate, an end date before a start date, or a quantity of zero where the business requires at least one. Those are all structurally valid and semantically wrong.",
        { key:"Schema = <strong>structure</strong>. Semantic rules need an application-level validator. A negative amount passes any schema that says 'number'." },
        "Semantic errors are the most exam-relevant category here precisely because the schema gives false assurance — validation passed, so the data looks trustworthy, and the bad value flows downstream.",
        "On a validation failure, append the model's response plus the error text and re-call, capped at about three attempts, then raise.",
        { key:"Retry loop: <strong>append the error, re-call, cap at ~3, then fail loudly</strong>. Never return invalid data with a warning." },
        { warn:"Unbounded retries burn budget on what is usually systematic — a schema mismatch, or source data that genuinely lacks the field. Three failures is evidence of a problem that retrying won't solve." },
        { warn:"Model genuinely-optional fields as nullable. If absence isn't representable in the schema, a required field forces the model to invent something — the schema itself manufactures hallucination." }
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
        { key:"Entries expire on a <strong>five-minute default lifetime</strong>, measured from the start of the request that writes or reads them rather than from when the response finishes. A slow response spends its own lifetime." }
      ]},
    { h:"Technique selection",
      body:[
        { table:[
          ["Technique","Solves","Don't use when"],
          ["Clear and direct","Vague output","—"],
          ["Few-shot (2–5, in system)","Format inconsistency","Prompt is already long"],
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
          a:"Because they're contagious across the whole output. A reviewer who encounters three spurious findings stops reading carefully and starts dismissing everything, including the real finding in position four. The cost isn't proportional to the false-positive count — it's a step change in whether the tool gets trusted at all. That's why disabling the worst-offending categories is a reasonable interim move even though it reduces coverage." } }
      ]},
    { h:"Reasoning budgets",
      body:[
        "Reasoning tokens bill as output and count against the total output ceiling alongside the visible answer.",
        { key:"The output ceiling covers <strong>reasoning + response</strong>. Allocate deep reasoning without raising it and the model can exhaust the budget mid-thought." },
        "The symptom is a truncated or empty answer after an expensive call — you paid for the reasoning and got nothing readable out. Size the ceiling for both parts.",
        { exam:"Also note the economic asymmetry: reasoning tokens bill at the output rate for content the user never sees. Enabling deep reasoning on a high-volume path can multiply costs invisibly." }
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
      a:"Strongest to weakest: forced tool call / output schema, prefill, few-shot examples, then an instruction like 'reply only in JSON'. Only the forced tool call or output schema enforces, at the API level; the other three only raise the odds — prefill drifts after the opening, few-shot breaks on novel input, and instructions get prose preambles and code fences." },
    { q:"Schema validation passes but the amount is negative. What catches it?",
      a:"An application-level semantic validator. JSON Schema checks structure — types and required fields — not meaning, so a negative amount passes any schema that says 'number'. On failure, append the response plus the error and re-call, capped at about three attempts, then fail loudly." },
    { q:"You prepend a timestamp block before a cached system prompt. What happens, and why not a partial hit?",
      a:"A full cache miss. The cached prefix is matched exactly, so any change at or before a breakpoint invalidates everything after it; inserting a block before the system prompt makes the prefix differ from the start, leaving nothing to match. Volatile content like timestamps belongs after the last breakpoint." },
    { q:"Where do few-shot examples go, how many, and why there?",
      a:"In the system prompt, as two to five examples. Stable examples belong there because the system prompt is cacheable and stays separate from per-request data and untrusted input. Skip them when the prompt is already long." }
  ]
},

/* ===================== CCAR-F D5 — Context & Reliability (15%) =========== */
{ exam:"CCAR-F", d:"d5", mins:17,
  big:"Context is a shared budget you manage, and reliability is about knowing which failures are worth retrying.",
  sections:[
    { h:"What shares the budget",
      body:[
        "System prompt, tool definitions, message history, reasoning tokens, and room for the response all come out of one window.",
        { key:"<strong>Tool definitions count.</strong> At roughly a couple of hundred tokens each, thirty tools consume meaningful space before a single message is sent." },
        "That's the component people forget when auditing a context problem, and it's constant overhead on every request — unlike history, it doesn't grow, but it never shrinks either.",
        { key:"Context window and output ceiling are <strong>separate limits</strong>. A request can fit the window comfortably and still produce truncated output." },
        { exam:"If a scenario describes truncated output, check whether it's an input problem (window) or an output problem (ceiling). They have different fixes and the question usually makes one of them plausible-but-wrong." }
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
          a:"When the corpus already fits. Retrieval adds a vector store to operate, an embedding step to keep current, and a new failure mode — retrieving the wrong chunks — that simply doesn't exist when the material is all present. For a small stable document set, putting it directly in context is simpler, cacheable as a stable prefix, and strictly more reliable. Retrieval earns its complexity when the corpus can never fit or each query needs a small slice of something large." } }
      ]},
    { h:"Recognizing context failure",
      body:[
        "Hard overflow is an error you can't miss. The interesting failure is silent.",
        { key:"The symptom is <strong>hedging</strong>: 'based on typical patterns' instead of naming the specifics it read earlier. That's saturation — details pushed out of the window." },
        "It reads like a quality problem, which is why teams respond by changing models or tuning prompts. Neither helps, because the information is simply no longer present.",
        { key:"The fix targets <strong>input pressure</strong>: compaction, a scratchpad file the model can re-read, or delegating lookups to a fresh-context subagent." },
        { warn:"Raising the output ceiling does nothing — that governs the response, not the input. And 'be specific' cannot recover information that is no longer in the window." },
        { key:"Context is <strong>per-session</strong>. Nothing survives a restart however large the window — cross-session memory needs durable external storage, loaded at session start." }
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
        { key:"One rule: <strong>transient and server-side → retry; 4xx client errors → never</strong>. The same malformed request fails identically every time." },
        "Retrying a 4xx burns quota and delays the real fix, which is always a change to what you sent.",
        "The error body names a type alongside the status, and the names are more memorable than the numbers: <code>invalid_request_error</code> for 400, <code>authentication_error</code> for 401, <code>permission_error</code> for 403, <code>request_too_large</code> for 413, <code>rate_limit_error</code> for 429, and <code>overloaded_error</code> for 529. Branching on the type reads better than branching on the integer, and it survives a status being reused.",
        { key:"<strong>429 is your quota; 529 is system-wide overload.</strong> Both retry, but 529 warrants a longer backoff — the whole service is struggling, not just your share." },
        "Jitter is not optional. Without it, every client that failed at the same moment waits the same interval and retries simultaneously, re-overloading the service exactly as it recovers.",
        { key:"Jitter <strong>desynchronizes</strong> clients. Without it you build a thundering herd that prolongs the outage you're recovering from." },
        { warn:"SDKs typically retry transient failures a couple of times by default. Adding your own loop on top silently multiplies the real attempt count against the service — check what your client already does." }
      ]},
    { h:"Position effects and verbose tool output",
      body:[
        { key:"<strong>Lost in the middle</strong>: models process the beginning and end of a long input reliably, and may omit findings from the middle." },
        "Two practical consequences. Put key findings summaries at the <em>start</em> of an aggregated input, and organize the rest under explicit section headers so position matters less.",
        { key:"Tool results consume context <strong>disproportionately to their relevance</strong> — 40+ fields returned when five are useful." },
        "Trim verbose tool output to the relevant fields before it accumulates. In a long agentic loop, repeated oversized results are usually the single largest contributor to saturation.",
        { key:"When a downstream agent has a limited budget, have upstream agents return <strong>structured facts</strong> — key values, citations, relevance scores — not verbose content and reasoning chains." },
        { warn:"Progressive summarization has its own risk: condensing numbers, percentages, dates, and stated expectations into vague prose. Extract transactional facts into a persistent block that sits outside the summarized history." }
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
        "Structure reports to distinguish well-established findings from contested ones, and annotate coverage gaps where sources were unavailable — so the reader can see what the synthesis does and doesn't support."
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
        { exam:"Percentiles, not averages, for latency. The average hides the tail, and the tail is what users actually experience as 'slow'." }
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
      a:"Retry 429 (honoring retry-after), 500, 502, 503, 504, 529 (with a longer backoff) and connection errors, with jittered backoff; never retry 400, 401, 403 or 413. The rule: transient and server-side errors retry, 4xx client errors never do, because the same malformed request fails identically every time." },
    { q:"An agent starts hedging instead of naming specifics. Diagnose and fix.",
      a:"Silent context saturation: details read earlier have been pushed out of the window, so the agent falls back on 'typical patterns'. Changing models or tuning prompts won't help because the information is gone. Reduce input pressure — compaction, a scratchpad file it can re-read, trimming verbose tool output, or delegating lookups to a fresh-context subagent." },
    { q:"Why doesn't raising max_tokens help a saturated conversation?",
      a:"Because max_tokens governs the output ceiling — the response — not the input. Saturation is an input problem: details have been pushed out of the context window, and a bigger response limit can't bring them back. The fix is managing what's in the window." },
    { q:"What's in the context budget besides the conversation?",
      a:"The system prompt, tool definitions (a couple of hundred tokens each, constant on every request), reasoning tokens, and room for the response all come out of the same window as the message history." }
  ]
},

/* ===================== CCDV-F v1 — Applications & Integration (20%) ====== */
{ exam:"CCDV-F", d:"v1", mins:20,
  big:"The heaviest Developer domain, at 20% of the exam. Integration here is ordinary production discipline applied to a slow, probabilistic, stateless dependency — read the events, the error classes and the configuration as carefully as you would any other API.",
  sections:[
    { h:"The API is stateless",
      body:[
        "Every request carries the entire conversation. There is no server-side session: the model knows exactly what you send and nothing else.",
        { key:"Messages <strong>alternate user and assistant</strong>, must <strong>begin with a user turn</strong>, and every tool_use block must be followed by its matching tool_result." },
        { warn:"A dangling tool_use with no result is a malformed conversation and gets rejected. This bites hardest when a tool throws and the error path appends nothing — always append a result, marked as an error, rather than skipping it." },
        { key:"Sending only the newest message is the classic beginner bug. The model has <strong>no memory of turns you didn't include</strong>." },
        "Conversation history longer than the window is your problem to manage. The API doesn't silently trim — an over-budget request is rejected outright, and the failure arrives abruptly on a long conversation rather than degrading gradually.",
        { key:"Decide what to keep, summarize, or drop <strong>before you need to</strong>. Overflow is a hard error, not a graceful truncation." }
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
        { exam:"A long agentic run hitting a load balancer's idle timeout is the same question in different clothing — streaming keeps bytes moving so the idle timer never fires." }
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
        { exam:"'Long answers sometimes end mid-sentence with no error' plus a handler that stops on the first block-stop event → wait for <code>message_stop</code> and read the stop reason from <code>message_delta</code>. Raising <code>max_tokens</code> only makes truncation rarer; abandoning streaming hides the defect; retrying treats a deterministic stop as a transient failure." }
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
        "The size limits are per request rather than per conversation: 128 MB on the Messages API and Token Counting, 256 MB on Batches, 500 MB on Files. Splitting an oversized payload across several requests genuinely clears a 413 — which is worth knowing, and worth separating from whether four very large prompts is a good design.",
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
        { warn:"Retrying a side-effecting call after a client-side timeout can repeat an action that already happened. The tool may have finished before your client gave up; only an idempotency key makes that retry safe." }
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
        { exam:"An ingestion bug that fails only for one format is a block-type question. Uploading a spreadsheet as a document block, or an image as a document, fails for a reason no prompt change can touch." }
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
        "Surfaces differ too. The first-party API, Amazon Bedrock, Google Vertex AI and Microsoft Foundry share the Messages shape but use their own model identifiers, authentication and feature availability; a beta tool or the Files API may exist on one and not another. Check the platform's documentation rather than assuming parity."
      ]},
    { h:"Configuration and SDLC integration",
      body:[
        "A Claude system's behavior is decided by configuration as much as by code, and the configuration is spread across artifacts with different owners and lifetimes. Reading those artifacts to predict behavior is a skill this domain tests directly.",
        { table:[
          ["Artifact","Decides","Changes reach"],
          ["Pinned model id","Which model answers","Every environment that reads the config"],
          ["Versioned prompt","How it is instructed","Wherever that version is deployed"],
          ["CLAUDE.md files","Claude Code's standing guidance","Everyone who clones the repo (personal files excepted)"],
          ["settings.json","Claude Code permissions, hooks, plugins","Its scope — managed, project, local, or user"],
          ["Plugin dependencies","Which skills, hooks and servers load","Everyone with the plugin enabled"],
          ["CI workflow","Headless runs: flags, output format, allowed tools","The pipeline only"]
        ]},
        { key:"Predict a configuration change by asking <strong>which environments read that artifact</strong>. A committed project file reaches every clone and CI; a local settings file reaches one machine; a managed setting overrides both." },
        "Two habits keep this manageable. Version the model id and the prompt together and log both with each request, so a behavior change can be traced to the change that caused it. And treat a plugin or settings change like a dependency bump: review it, and run the regression suite before it reaches the pipeline that runs unattended.",
        { warn:"A change that 'works on my machine' often lives in a gitignored local settings file or a personal memory file. CI never sees it, which is why the pipeline behaves differently from the laptop." }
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
        { key:"Return <strong>stable error codes</strong> to your own callers. Forwarding an upstream provider's error shape leaks implementation detail and gives clients nothing actionable." }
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
        { exam:"'Behavior changed and nothing in our system changed' is the scenario this prevents. The answer is always a pinned version plus a regression suite, not an investigation after the fact." }
      ]},
    { h:"Async, batches, and prompt lifecycle",
      body:[
        "Message Batches trade latency for cost: discounted async work within a <strong>24-hour</strong> window. Nobody waiting → batches; a user waiting → synchronous Messages.",
        { key:"Batch results are <strong>not ordered</strong> — pair each with the <code>custom_id</code> you set, not file position." },
        "Streamed tool args arrive as <code>input_json_delta</code> fragments — join them and parse only after that block's <code>content_block_stop</code>.",
        { key:"With thinking enabled, select blocks <strong>by <code>type</code></strong>; a thinking block may precede text, so <code>content[0].text</code> is unreliable." },
        "Vertex AI / Bedrock use <strong>platform-specific model IDs</strong> and may lag the direct API on features — check that platform's docs.",
        { key:"Prompts are lifecycle artifacts: <strong>version, eval, canary, rollback</strong>. Log prompt version and model id with every request." },
        "A Claude Code <strong>plugin</strong> is a versioned bundle of commands, agents, skills, hooks, and MCP servers (detail in v7)."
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
{ exam:"CCDV-F", d:"v2", mins:18,
  big:"Pick the cheapest model that clears your accuracy bar, and prove it with evals rather than assuming.",
  sections:[
    { h:"Generation mechanics: tokens, windows, and variation",
      body:[
        "Several behaviors that look like quirks follow directly from how generation works, and predicting them is part of this domain. Text is processed as tokens, not characters or words. The context window is the total budget for one request — system prompt, tool definitions, history, documents and the room needed for the reply — so a long conversation runs out of space for the answer before it runs out of question.",
        "Output is sampled, which means the same request can produce different wording, different structure, or occasionally a different conclusion. That is a property to design around rather than a setting to switch off: evaluate a change over several runs, validate anything a program consumes, and do not build logic that depends on byte-identical replies.",
        { key:"Non-determinism is <strong>designed around, not configured away</strong>. Judge a change over repeated runs and enforce shape with schemas, rather than expecting one run to represent the system." },
        "On current models the reasoning controls are <strong>adaptive thinking</strong> and <strong>effort</strong>. With adaptive thinking the model decides when and how much to reason for each request, instead of being handed a fixed thinking budget. Effort (<code>output_config.effort</code>, from <code>low</code> up to <code>max</code>) sets how thorough the model is overall — depth of reasoning, number of tool calls, length of preamble — and therefore how many tokens a request spends.",
        { table:[
          ["Lower effort","Higher effort"],
          ["Subagents and simple, well-specified steps","Hard reasoning, coding, long agentic tasks"],
          ["High-volume or latency-sensitive routes","Work where a wrong answer is expensive"],
          ["Fewer, consolidated tool calls; terser replies","More exploration and checking before answering"]
        ]},
        { key:"Effort is the first <strong>quality-for-cost</strong> dial within one model. Tune it per route and measure on real requests before raising a default — the top of the range earns its cost only on hard problems." },
        { warn:"Model options change between generations: parameters accepted by one model can be rejected by its successor, and defaults move. Check the migration notes for the exact model you target instead of carrying settings forward." }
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
        "The token-counting endpoint accepts the same inputs as a message request — tools, images, PDFs — and returns the input token count before you send. It cannot predict output length."
      ]},
    { h:"Caching as a cost lever",
      body:[
        "A large stable prefix re-sent on every call — a long system prompt, tool definitions, a document the conversation is about — is the textbook caching case. Pay the write premium once, read at a fraction thereafter.",
        { key:"Caching pays off only with <strong>enough reuse to amortize the write</strong>. Caching a prefix you read once is a net loss." },
        { exam:"The related failure is caching that's enabled but never hits. Two conditions must both hold: the prefix must exceed the minimum length (below it, caching is silently skipped) and be byte-identical between calls." },
        "Both of those conditions repay a closer look, because a cache that never hits costs more than no cache at all and reports nothing to tell you.",
        "You mark a block with <code>cache_control</code>, and that marks a <strong>breakpoint</strong>. The entry written is a hash of everything up to and including that block — so anything that varies at or before the breakpoint produces a different hash and therefore a different entry. This is the usual cause of a hit rate of zero: a timestamp, a request id, or a user name sitting near the top of a prompt that is otherwise identical.",
        { key:"Put the breakpoint on the <strong>last block that is identical across requests</strong>, and everything per-request after it. Marking a block that contains today's date writes a fresh entry on every call and reads none of them." },
        { fig:{ svg:"<svg viewBox=\"0 0 620 230\" xmlns=\"http://www.w3.org/2000/svg\"> <g font-family=\"system-ui, sans-serif\" fill=\"currentColor\"> <text x=\"10\" y=\"20\" font-size=\"12\" font-weight=\"600\" opacity=\"0.65\">BREAKPOINT AFTER THE TIMESTAMP</text> <text x=\"10\" y=\"128\" font-size=\"12\" font-weight=\"600\" opacity=\"0.65\">BREAKPOINT BEFORE IT</text> </g> <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"> <rect x=\"10\" y=\"32\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"148\" y=\"32\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"286\" y=\"32\" width=\"104\" height=\"34\" rx=\"6\"/> <rect x=\"10\" y=\"74\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"148\" y=\"74\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"286\" y=\"74\" width=\"104\" height=\"34\" rx=\"6\"/> <rect x=\"10\" y=\"140\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"148\" y=\"140\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"286\" y=\"140\" width=\"104\" height=\"34\" rx=\"6\"/> <rect x=\"10\" y=\"182\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"148\" y=\"182\" width=\"132\" height=\"34\" rx=\"6\"/> <rect x=\"286\" y=\"182\" width=\"104\" height=\"34\" rx=\"6\"/> </g> <g font-family=\"system-ui, sans-serif\" font-size=\"11\" fill=\"currentColor\" text-anchor=\"middle\"> <text x=\"76\" y=\"54\">system prompt</text> <text x=\"214\" y=\"54\">tool definitions</text> <text x=\"338\" y=\"54\">09:14:02</text> <text x=\"76\" y=\"96\">system prompt</text> <text x=\"214\" y=\"96\">tool definitions</text> <text x=\"338\" y=\"96\">09:14:57</text> <text x=\"76\" y=\"162\">system prompt</text> <text x=\"214\" y=\"162\">tool definitions</text> <text x=\"338\" y=\"162\">09:14:02</text> <text x=\"76\" y=\"204\">system prompt</text> <text x=\"214\" y=\"204\">tool definitions</text> <text x=\"338\" y=\"204\">09:14:57</text> </g> <g stroke=\"currentColor\" stroke-width=\"2\" fill=\"none\"> <path d=\"M 396 49 L 410 49\" opacity=\"0.8\"/> <path d=\"M 396 91 L 410 91\" opacity=\"0.8\"/> <path d=\"M 282 157 L 296 157\" opacity=\"0.8\"/> <path d=\"M 282 199 L 296 199\" opacity=\"0.8\"/> </g> <g font-family=\"system-ui, sans-serif\" font-size=\"11.5\" fill=\"currentColor\"> <text x=\"418\" y=\"53\">hash A  — write</text> <text x=\"418\" y=\"95\">hash B  — write</text> <text x=\"418\" y=\"161\">hash C  — write</text> <text x=\"418\" y=\"203\">hash C  — read</text> </g> <g font-family=\"system-ui, sans-serif\" font-size=\"11\" fill=\"currentColor\" opacity=\"0.75\"> <text x=\"418\" y=\"115\">two entries, no hits</text> <text x=\"418\" y=\"223\">one entry, reused</text> </g> </svg>", cap:"The entry is a hash of everything up to the breakpoint. Put the breakpoint after a timestamp and every request writes a new entry and reads none; move it before, and the same prefix is reused." } },
        "Minimum cacheable length varies by model, which is why the same prompt can cache on one and not another. On current models it is <strong>512 tokens</strong>; several others require 1,024, 2,048 or 4,096. Below the threshold nothing is cached and no error is raised.",
        { key:"Diagnose with the usage figures. <strong>Both <code>cache_creation_input_tokens</code> and <code>cache_read_input_tokens</code> at zero</strong> means nothing was cached at all — usually too short. Creation tokens on every call with no reads means the prefix is varying." },
        "The default lifetime is five minutes, with a one-hour option at a higher write price. The detail that catches people is where the clock starts: the lifetime runs from the <strong>start of the request</strong> that writes or reads the entry, not from the end of its response. A response that takes four minutes to stream has spent four of its five minutes before the follow-up is even composed.",
        { warn:"That timing rule is why long streaming responses and the five-minute default interact badly. If your responses routinely take minutes, either the one-hour TTL or a tighter follow-up window is the fix — the entry is older than it feels." },
        "The other lever people reach for is <code>max_tokens</code>, but it is a ceiling on what the model may generate, not a budget it plans against. Hit it and generation simply stops where it was — mid-sentence, mid-JSON — so the body is truncated rather than invalid, and often parses as plausible but incomplete.",
        { key: "Lowering <code>max_tokens</code> does not make answers more concise; it <strong>cuts them off</strong>. Ask for brevity in the prompt and keep the ceiling clear of the real answer length." },
        { key:"Cached prefix order is <strong>tools → system → messages</strong> up to the breakpoint. Changing content after the breakpoint does not invalidate the cache; changing anything at or before it does." }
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
        { exam:"Same system prompt and tools on every call, a per-customer document that changes a few times a day, then the user's question, with one breakpoint after the question and almost no cache reads → add a second breakpoint, so one sits after the tools and system prompt and one after the document. Not a longer TTL, not a smaller tier, not a shorter prompt." }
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
        "Behavior-neutral levers come first. Caching and batching change what you pay, not what the model is asked, so they need no re-evaluation beyond checking they took effect. Switching tiers, trimming the prompt or lowering effort change outputs and must clear the eval set before they ship."
      ]},
    { h:"Planning for model releases",
      body:[
        "New model versions arrive on a schedule you do not control, and older ones are eventually deprecated. Planning for that is part of selection, not an afterthought.",
        { list:[
          "Pin a dated model id in configuration so an upgrade is a deliberate change.",
          "Keep a regression eval that represents real traffic, and run it against the candidate version before switching.",
          "Read the migration notes: removed parameters, changed defaults and new stop reasons can break code that never touched the prompt.",
          "Re-tune prompts and effort on the new version rather than assuming earlier tuning transfers.",
          "Leave room before the deprecation date to fix what the regression run finds."
        ]},
        { key:"A model upgrade is <strong>pin, regression-test, migrate</strong> — in that order, ahead of the deprecation date, not after a user notices a change." }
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
        { key:"<strong>Few-shot</strong> fixes <em>format and consistency</em>; <strong>chain-of-thought</strong> and <strong>thinking</strong> buy <em>accuracy on problems that need working out</em>. Reaching for reasoning when the real problem was an unclear output shape spends tokens on the wrong thing." }
      ]},
    { h:"Long requests and where the key lives",
      body:[
        "A long non-streaming request that times out is usually a connection problem, not a prompt problem. Documentation guidance for long-running work is the same pair as in Applications: stream, or move to Message Batches.",
        { key:"Long requests → <strong>streaming Messages API or Message Batches</strong>. Lowering temperature, duplicating the request, or stripping the system prompt does not fix timeouts." },
        "Streaming keeps bytes moving so idle timers do not fire; batches remove the need for an uninterrupted connection entirely and discount work nobody is waiting on.",
        { key:"A browser front end must <strong>never call the Claude API with your API key</strong>. Anything shipped to the browser can be read. Your backend holds the key and relays results — for example over WebSocket or server-sent events when the UI streams." },
        "That constraint is a cost and resilience fact as much as a security one: a leaked key is unbounded spend, and a browser-held key cannot be rotated or rate-limited per tenant the way a backend can.",
        "When many independent calls must finish while a user waits, use <strong>bounded concurrency</strong> with backoff on 429 — not an unbounded burst, not a fully serial loop, and not Message Batches (batches are for work nobody is waiting on)."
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
{ exam:"CCDV-F", d:"v3", mins:17,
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
        "Side-effecting tools need idempotency at the tool layer whenever the architecture retries, forks, or runs workers in parallel. Reordering so the dangerous call happens 'later' does not remove a branch's ability to act twice."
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
        { key:"Cross-session memory scales by keeping <strong>current facts in a store</strong> the agent reads at start and updates on change — not by replaying every prior transcript." }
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
        "Routing — classify once, then dispatch to a specialist — is adjacent and worth naming so you do not confuse it with orchestrator–worker. Routing's single classification step is a single point of failure; orchestrator–worker keeps decomposing as the problem is examined."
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
        { key:"Orchestrator responsibilities that stay out of subagents: <strong>combining results, enforcing budget, and handling failures</strong>. Executing domain tool calls is what the subagent is for." }
      ]},
    { h:"Agent SDK permissions, briefly",
      body:[
        "The Claude Agent SDK separates declaration from per-call judgment. <code>allowed_tools</code> lists which tools may be used; <code>canUseTool</code> is a callback that can approve or deny a specific call.",
        { key:"Evaluation order matters: hooks → deny rules → ask rules → permission mode → allow rules. A tool listed in <code>allowed_tools</code> that matches an allow rule is typically approved <strong>before</strong> <code>canUseTool</code> runs." },
        "So logic that must run on every call — logging, extra checks, dynamic policy — belongs in a <code>PreToolUse</code> hook, not only in <code>canUseTool</code>. Relying on the callback alone silently skips calls that allow rules already cleared.",
        "Adopting Claude inside an existing agent framework is usually a model-configuration change rather than a rewrite of the orchestration layer — the loop, state, and tool wiring stay where they are; the model behind them changes."
      ]},
    { h:"Choosing the runtime: self-hosted harness or managed runtime",
      body:[
        "Once you know you need an agent, a second decision follows: who runs the loop, and where do its tools execute? The options separate on two questions — who supplies the harness (the loop plus context management) and who supplies the infrastructure it runs on.",
        { table:[
          ["Option","Harness","Where it runs","Fits"],
          ["Messages API loop (hand-written or the SDK tool runner)","You, or a thin SDK helper","Your infrastructure","Full control over a loop around tools you define"],
          ["Claude Agent SDK","The Claude Code harness as a library, with built-in file, shell and search tools","Your infrastructure","A capable coding or file agent inside your own environment"],
          ["Claude Managed Agents","Anthropic","Anthropic runs the loop and a sandboxed container per session","Long-running sessions without hosting a harness, state store or sandbox"]
        ]},
        "Managed Agents stores agent configurations as versioned objects and starts sessions from them; each session gets its own sandboxed workspace where shell, file and code tools run, and you send messages and results through an event stream. That removes the hosting work — and also the custody: session history lives with the platform until deleted.",
        { key:"Choose a <strong>managed runtime</strong> to stop owning the harness, sandbox and session state. Choose a <strong>self-hosted harness</strong> when tools must reach a private network, data must stay in your environment, or you deploy through a cloud platform where the managed runtime is not offered." },
        { warn:"Hosting does not change the model. Context window size, reasoning quality and tool-use behavior are properties of the model; moving between runtimes changes who operates the loop, not what the model can do." },
        { exam:"A requirement that execution and data stay inside your environment, or a deployment on Bedrock, Vertex AI or Foundry, points to a self-hosted harness. A team that wants long-running agent sessions without operating containers or state points to the managed runtime." }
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
        { warn:"Only a hook that runs before the action can prevent it. A post-action hook can report or correct course on the next turn, but the edit, command or send has already happened." }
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
      a:"A self-hosted harness — a Messages API loop or the Claude Agent SDK on your own infrastructure. A managed runtime runs the loop and sandbox on Anthropic's side and keeps session history there, so it cannot reach a private network or keep execution and data in your environment." },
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
{ exam:"CCDV-F", d:"v6", mins:17,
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
        { key:"A good mitigation closes the leak or the unintended action <strong>without breaking the agent's job</strong>. Removing web access from a research agent stops injection and also stops research; scoping what fetched content can trigger — no sends, no writes, approval on side effects — keeps both." }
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
        { exam:"Guardrail layering distractors often offer dual models, ToS checkboxes, or duplicated prompt text. The answer names three independent control surfaces." }
      ]},
    { h:"Least privilege",
      body:[
        "Remove capability rather than asking for restraint. An agent that must never delete should hold credentials without delete permission — then deletion is impossible regardless of what it's convinced to attempt, what an injection tells it, or how a tool is misused.",
        { key:"Make the dangerous action <strong>impossible</strong>, not discouraged. A read-only database role beats any instruction about not deleting." },
        { key:"Reason about capability <strong>combinations</strong>. File read is reasonable; network access is reasonable; together they are a complete exfiltration path." },
        { exam:"That combination question — two individually-sensible permissions forming one dangerous capability — is a favorite, because each permission looks defensible in isolation." },
        "Apply the same idea to tool catalogs and subagents: declare the minimum tool set per task. A research subagent does not need write or send-email tools; withholding them is stronger than telling it not to use them.",
        { why:{ q:"Why is 'confirm before delete' weaker than a read-only role?",
          a:"Confirmation is still a decision the agent — or an injected instruction persuading a hurried approver — can get wrong. A credential that cannot delete makes the action unreachable. Prefer removing the capability; use human gates for irreversible actions you genuinely cannot remove." } }
      ]},
    { h:"Secrets",
      body:[
        "Reference secrets by name from the environment or a secret manager. A literal value in committed configuration is a leaked credential the moment it lands.",
        { key:"A committed secret <strong>stays in git history after you remove it</strong>. Rotation is the only real remedy." },
        { key:"After a leak: <strong>rotate immediately</strong>, then keep replacements out of files with references such as <code>${API_KEY}</code>. Making the repo private or rewriting history does not recall every clone and backup." },
        { warn:"Never put a credential in a prompt or tool description. It goes to the model on every call and lands in every log that captures request content." },
        { exam:"'Removed in a later commit — what must happen?' → rotate, then reference by environment variable. Not 'nothing further', not 'make private', not 'force-push and you're done'." }
      ]},
    { h:"API keys: scope, separation, and monitoring",
      body:[
        "Anthropic API keys come in two kinds with very different blast radii. An ordinary API key belongs to a <strong>workspace</strong>: it can call the Messages API and reach that workspace's resources, such as uploaded files and batches. An <strong>Admin API key</strong> manages the organization itself — members, workspaces, other keys, usage reports — and cannot send messages at all.",
        { table:[
          ["Key","Can do","Belongs in"],
          ["Workspace-scoped API key","Call the model; use that workspace's files and batches","Your backend, one key per service and environment"],
          ["Admin API key","Manage members, workspaces, keys and reporting","An administrative tool or script, never an application"]
        ]},
        { key:"An application needs a <strong>workspace-scoped key</strong>, held server-side. An admin key in an application is a privilege escalation waiting to happen: it can mint keys and change the organization, and it cannot even do the job the application needs." },
        "Separation does the rest of the work. Give development, staging and production their own workspaces and keys, so a leaked development key cannot spend production budget or read production files. Proxy every client call through your backend rather than embedding a key in a web or mobile app. Rotate on a schedule and immediately on suspicion, and watch usage per key so an unusual spike is noticed in hours rather than at the end of the billing cycle.",
        { warn:"Workspaces are also the isolation boundary for uploaded files. Any key in a workspace can reference any file in it, so tenants who must not see each other's documents need separate workspaces, not separate prompts." },
        { exam:"Credential questions usually want several of: server-side proxying, workspace-scoped keys, per-environment separation, rotation and access monitoring. 'Obfuscate the key in the client bundle' and 'use an admin key so it never hits a permission error' are the distractors." }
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
        { exam:"Blast-radius multi-selects typically want least privilege + approval gates + audit logging — and reject 'give broad access so it needn't ask'." }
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
        { exam:"Cross-domain with v7: same exit-code fact appears under Security when the stem is a forbidden command, and under Claude Code when the stem is configuration mechanics." }
      ]},
    { h:"Logging and PII",
      body:[
        "Full prompt and response logs are operationally useful and privacy-hostile. They often contain user content, credentials pasted by mistake, and identifiers you did not mean to retain.",
        { key:"Treat full prompt logs as a <strong>retention and PII risk</strong>. Prefer request IDs, token usage, stop_reason, and tool-call metadata by default; capture full text selectively while investigating." },
        "When personal data must be processed, minimize at the source: redact or tokenize before the content is sent to the model or written to logs. Encrypting logs, shortening retention, and restricting access all help after the fact — they do not undo storing data that should never have been kept.",
        { key:"Data minimization at the source beats downstream access control. You cannot leak what you never stored." },
        "Content-policy generators and support bots are frequent offenders: they log every user utterance 'for quality', then discover months later that the corpus is a PII archive with no deletion path. Decide retention up front, and make redaction part of the write path rather than a cleanup project.",
        { warn:"Shipping an API key to a browser or mobile client is both a secret-handling failure and a logging failure waiting to happen — every client error report may replay it." },
        { exam:"PII in logs → redact/tokenize before send or log. Not 'encrypt and keep everything', not 'only seniors can read two years of prompts'." }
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
{ exam:"CCDV-F", d:"v4", mins:18,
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
        "Restating the critical instruction after a long document works because generation attends most strongly to nearby context. The same rule buried at the top of a 20k-token paste is easy to lose; repeated at the end, it sits next to where the answer begins."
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
        { key:"Downstream code should never see unvalidated model output. <strong>Check the stop reason, parse, validate, then use</strong> — and route anything that fails to a retry or an error path, not into the database." }
      ]},
    { h:"Schema validates structure, not meaning",
      body:[
        "JSON Schema catches wrong types and missing required fields. It does not catch a negative invoice amount, a future birthdate, an end date before a start date, or a quantity of zero where the business requires at least one. Those are all structurally valid and semantically wrong.",
        { key:"Schema validates <strong>structure</strong>, not meaning. A negative amount passes any schema that says 'number' — semantic rules need an application-level validator." },
        "That gap is exam-relevant precisely because schema success gives false assurance: validation passed, so the bad value looks trustworthy and flows downstream.",
        "On a validation failure, append the model's response plus the error text and re-call, capped at about three attempts, then raise.",
        { key:"Retry loop: <strong>append the error, re-call, cap at ~3, then fail loudly</strong>. Never return invalid data with a warning." },
        { warn:"Unbounded retries burn budget on what is usually systematic — a schema mismatch, or source data that genuinely lacks the field. Three failures is evidence of a problem that retrying won't solve." },
        { warn:"Model genuinely-optional fields as nullable. If absence isn't representable in the schema, a required field forces the model to invent something — the schema itself manufactures hallucination." }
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
        { key:"Few-shot examples go in the <strong>system prompt, around 2–5</strong>: stable, cacheable, and separated from this request's data. Returns diminish after roughly five." }
      ]},
    { h:"Context strategy: caching and subagents",
      body:[
        "Prompt caching stores a <em>prefix</em> of the request. Anything cached must sit at the front and stay byte-identical between calls.",
        { key:"The cached prefix is matched <strong>exactly</strong>. Any change at or before a breakpoint invalidates everything after it — inserting a block before cached content is a full miss, not a partial hit." },
        "Prefix order is <strong>tools → system → messages</strong>. Changing tool definitions invalidates the cached system prompt that follows them, even though you did not touch the prompt text.",
        { key:"Put the <strong>most stable content earliest</strong>. No timestamps, request ids, or per-user material before the last breakpoint — and never prepend a short 'Today is…' block in front of a cached system prompt." },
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
        { warn:"Raising <code>max_tokens</code> or moving to a model with a larger window does not cure drift. A bigger window holds more noise; the model still has to attend to it." }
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
        { warn:"Fixing one failure by adding a sentence often breaks a case that used to pass. Re-run the whole suite, not just the examples that prompted the change." }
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
        { exam:"'Answers questions the policy documents don't cover with plausible invented detail' → add an explicit not-found instruction and require citations. A larger model or lower temperature leaves the missing instruction missing." }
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
{ exam:"CCDV-F", d:"v5", mins:17,
  big:"Descriptions drive routing, the model never executes anything, and MCP is how you build a tool once and consume it from many clients.",
  sections:[
    { h:"The five-step flow",
      body:[
        { table:[
          ["Step","What happens"],
          ["1. Define","Send tools with name, description, input_schema"],
          ["2. Decide","Model reads descriptions, returns a tool_use stop reason"],
          ["3. Extract","Parse tool_use blocks: id, name, input"],
          ["4. Execute","YOUR code runs the function — never the model"],
          ["5. Return","All tool_result blocks in ONE user message, matching ids"]
        ]},
        { key:"Step 4 is the anchor: the model <strong>requests</strong>, your app or the MCP server <strong>executes</strong>. Everything else in this domain follows from that split." },
        { key:"Step 5 has three constraints that each produce a 400 if broken: <strong>one message, results first, ids matched</strong>." },
        "When the model emits several parallel <code>tool_use</code> blocks, every matching <code>tool_result</code> goes back in that single user message — not one message per result, not text before the results, and not an assistant message carrying them.",
        { key:"Parallel packing: <strong>all results in one user message, results first, each with its <code>tool_use_id</code></strong>. Splitting across messages is a 400 about ids lacking results." },
        { exam:"Three parallel tool_use blocks → one user message with three tool_result blocks. 'Three separate user messages' is the classic distractor." },
        "A tool definition is what you send; a tool_use block is what comes back. They share a <code>name</code> field, which is why they get cross-wired under exam pressure.",
        { table:[
          ["","Direction","Fields"],
          ["Tool definition","You → model","name, description, input_schema"],
          ["tool_use block","Model → you","id, type, name, input"]
        ]},
        { key:"Read the question for <strong>direction</strong>. 'What does a tool definition require' and 'what fields does a tool call have' look alike and have different answers." }
      ]},
    { h:"Writing tools the model routes correctly",
      body:[
        "Selection happens on the description, not the name. A tool called <code>search</code> with a vague description loses to one with an awkward name and a precise description.",
        { key:"A good description states five things: <strong>what it does, when to use it, when NOT to, what it returns, its limits</strong>." },
        "The when-NOT clause does the most work when tools overlap, because it is the only part that actively pushes the model away from a near-match.",
        { key:"At scale: <strong>namespace</strong> names across servers, <strong>consolidate</strong> near-duplicates behind an action parameter, <strong>defer-load</strong> so only relevant descriptions surface." },
        { warn:"Note what is absent from that list. Raising temperature randomizes an already-difficult choice, and adding more tools increases the overlap causing the problem." },
        { warn:"An optional schema field will sometimes be omitted. If the operation genuinely requires it, mark it required — otherwise your tool handles the gap at runtime and burns a round trip asking for it." },
        "Two mechanics sit alongside routing. <code>tool_choice</code> controls whether a tool is called at all: <code>auto</code> lets the model decide, <code>any</code> forces some tool, a named tool forces that one, and <code>none</code> forbids tools for the turn.",
        { key:"<code>any</code> guarantees <strong>presence</strong>; the named form guarantees <strong>shape</strong>. For output pinned to one schema, only the named form will do." }
      ]},
    { h:"Error and empty-result handling",
      body:[
        "Failures return a tool_result flagged as an error with a structured, actionable body.",
        { key:"The flag is <code>is_error: true</code> on the <code>tool_result</code> block; its content carries the reason. An exception that escapes your handler kills the loop instead of informing the model." },
        { key:"Write errors for a reader who will act: '<strong>File not found at path X</strong>' lets the model correct course; '<strong>error</strong>' does not." },
        { key:"Never raise an exception into the loop, and never return an empty string — it is <strong>indistinguishable from a legitimately empty answer</strong>." },
        "A search returning zero matches is a success: the source was reached and the answer is nothing. Retrying wastes budget and can loop indefinitely; flagging it as an error teaches the model to distrust correct results.",
        { key:"Distinguish <strong>'the tool failed'</strong> from <strong>'the tool worked and found nothing'</strong>. Only the first is retryable." },
        "When the system a tool calls is unavailable, return an explicit error describing the failure — not a plausible default, not silence that times out, and not an empty success that leads the model to a confident wrong answer."
      ]},
    { h:"Shaping what the tool returns",
      body:[
        "A tool's result is input to the model's next decision, and everything in it costs tokens and attention. Returning the raw API payload — forty fields, nested metadata, internal ids — buries the two facts the model needed and inflates every subsequent request that carries the history.",
        { key:"Return a <strong>minimal, actionable result</strong>: the fields the next step needs, identifiers the model may pass to another tool, and a clear statement when there is nothing to return." },
        { list:[
          "Trim to the fields that drive a decision; drop internal metadata.",
          "Prefer human-meaningful values alongside opaque ids.",
          "Paginate or summarize large result sets, and say that more exist.",
          "On failure, name what went wrong and what valid input looks like."
        ]},
        "The description does the same work on the way in. When a model keeps passing the wrong value — a customer's name where an order id belongs — the fix is in the definition: say what the parameter is and is not, give an example of its format, and tell the model to ask the user when it is missing. Pair that with an error that names the expected format, so a bad call can recover instead of ending in 'order not found'.",
        { exam:"A tool described only as 'Looks up an order' keeps getting names instead of ids → rewrite the description with the identifier's format and an example, instruct the model to ask when it is missing, and return a structured error naming the expected format. A general system-prompt rule is weaker; forcing the tool call does not change the argument; adding a lookup-by-name tool widens the surface and can return the wrong customer's order." },
        "Side-effecting tools also need an <strong>approval pattern</strong>: which calls run freely, which pause for a person, and which are never exposed. Read-only lookups can run unattended; refunds, sends and deletes usually warrant a confirmation step the model cannot grant itself."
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
        { exam:"A question that correctly pairs format, transports, and primitives is testing whether you can keep the three layers apart under pressure — a right fact from the adjacent layer is the usual distractor." }
      ]},
    { h:"Tools versus Resources, and access control",
      body:[
        "Tools are model-invoked and may have side effects; Resources are client-controlled, read-only, and URI-addressed. That classification is a server-design decision about the nature of an operation.",
        "Asked how to get read-only access to a server that also exposes a destructive tool, the wrong answer is 'reclassify it as a Resource'. A consuming client cannot retroactively change what a server's operation <em>is</em>.",
        { key:"A client <strong>cannot reclassify</strong> an existing tool as a Resource. Restricting access means a client-side allowlist or denylist on the connection." },
        "The diagnostic question: am I changing what the tool fundamentally is, or choosing which existing tools I'm willing to expose? Reclassification-style answers are a red flag whenever the scenario is really about access control.",
        { warn:"Secrets referenced in shared configuration go by environment-variable name, never as literal values." },
        "Resources fit content catalogs — issue summaries, doc hierarchies, schemas — so the agent addresses known URIs instead of discovering everything through exploratory calls. Expose a Resource because the operation is read-only and client-driven, not because a consumer wished a Tool were safer."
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
        "Either way, secrets reach the server through environment variables or a secret manager, never as literals in a shared configuration file, and the server's own tool descriptions deserve the same care as inline tools — they are what the model routes on."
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
        { exam:"'Three applications need the same ticketing integration, maintained by one team' → MCP server. 'Claude should follow our report-building procedure whenever a report is asked for' → Skill. 'Fetch current web results' → the built-in tool, not a hand-rolled scraper." }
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
    { q:"A tool keeps receiving names instead of order ids. What do you change, and where?",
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
{ exam:"CCDV-F", d:"v7", mins:21,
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
        { exam:"Ordering distractors rearrange Managed / CLI / Local / Project / User. Memorize the sequence; 'project beats managed' and 'user wins because explicit' are both wrong." }
      ]},
    { h:"Permission modes",
      body:[
        "A permission mode sets how much Claude Code may do without asking. It is chosen per session — with <code>--permission-mode</code>, or Shift+Tab during an interactive session — or set as <code>permissions.defaultMode</code> in settings. Allow and deny rules still apply on top of whichever mode is active.",
        { table:[
          ["Mode","Behavior","Fits"],
          ["default","Asks before most edits, shell commands and network access","Normal interactive work"],
          ["acceptEdits","Approves file edits and routine filesystem commands in the working directories","Trusted editing sessions where you review the diff afterwards"],
          ["plan","Researches and proposes; cannot edit source until you approve the plan","Exploring a large or risky change first"],
          ["auto","A classifier reviews each action and blocks risky ones, skipping most prompts","Longer autonomous runs where supported"],
          ["dontAsk","Denies anything that would prompt; only pre-approved tools run","CI and scripts"],
          ["bypassPermissions","Skips prompts and safety checks entirely","Only isolated containers or VMs"]
        ]},
        { key:"For unattended runs, prefer <strong>dontAsk</strong> with explicit allow rules: anything not pre-approved is refused instead of hanging on a prompt. Reserve <strong>bypassPermissions</strong> for disposable, isolated environments." },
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
        { exam:"'Which file holds personal instructions for one repo that should not be shared?' → CLAUDE.local.md — not root CLAUDE.md, not .claude/settings.json, not .mcp.json." }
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
        { exam:"A scenario where a PostToolUse hook 'reverts a bad edit' is testing timing: the edit already stands." }
      ]},
    { h:"Subagents for context isolation",
      body:[
        "A <strong>subagent</strong> is a delegated run with its own context window. The parent hands it a goal; exploration, file dumps, and verbose tool output stay in the child; only the conclusion returns to the main session.",
        { key:"Reach for a subagent when the job is <strong>verbose discovery</strong> — codebase search, log diving, multi-file exploration — that would saturate the main window if done inline." },
        "That is a context-engineering move, not a billing or speed trick. A single subagent adds overhead; the primary win is isolation.",
        { key:"A larger context window still accumulates everything in the main session. A subagent keeps the raw trail out of the parent entirely." },
        { warn:"Returning an empty string when a subagent fails hides the gap. Package the failure as a structured result the parent can reason about." },
        { exam:"'Exploration without filling the main session' → subagent. Not a slash command, not a bigger window, not a memory-file tip." }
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
    { h:"Headless runs and CI",
      body:[
        "A CI or scripted run needs three things together; omitting any one fails differently:",
        { table:[
          ["Requirement","How","Failure if missing"],
          ["Non-interactive mode","<code>-p</code> / <code>--print</code>","Waits for input forever"],
          ["Structured output","<code>--output-format</code> text | json | stream-json","Scraping prose, or no progress events"],
          ["Pre-authorized permissions","Allow/deny rules or <code>--allowedTools</code> resolved before the run","Hangs mid-run at a permission prompt"]
        ]},
        { key:"CI needs <strong>all three</strong>: non-interactive (<code>-p</code>), an output format, and pre-authorized tools." },
        { key:"<code>--output-format</code> accepts <strong>text</strong> (plain), <strong>json</strong> (one final object), and <strong>stream-json</strong> (streamed JSON events for progress while the run is live)." },
        { warn:"The classic hang is a job that <em>already has</em> <code>-p</code> and still waits forever. Cause: a mid-run permission prompt with no human to answer. Pre-authorize — do not assume <code>-p</code> alone is enough." },
        { key:"Before answering 'why does X hang' with the most memorable fact, <strong>check whether the scenario already satisfies that fact's precondition</strong>. If <code>-p</code> is in the command, the missing flag is not the answer." },
        { why:{ q:"Why does a permission prompt block rather than fail?",
          a:"From the harness's perspective it is a legitimate request for a decision. Denying by default would break runs that should proceed; allowing by default would defeat permissions. So it waits — correct interactively, fatal in CI. Pre-authorization makes the decision in advance." } }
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
        { warn:"Every enabled plugin adds its skill and agent descriptions to each session's context, even when nothing from it runs. Install what the team uses; disable the rest." }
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
      a:"dontAsk with explicit allow rules: anything not pre-approved is refused instead of hanging on a prompt. bypassPermissions skips prompts and safety checks entirely, so it belongs only in disposable, isolated containers or VMs." },
    { q:"A team workflow must reach twenty repositories with versioned updates. How do you package it?",
      a:"As a versioned plugin — skills, hooks, subagents, commands and MCP config with a .claude-plugin/plugin.json manifest — published in a team marketplace and enabled at project scope through committed settings. Updating the plugin updates every repo together; copying files is how versions drift." },
    { q:"Order settings scopes from highest to lowest precedence.",
      a:"Managed, then CLI arguments, then Local, then Project, then User." },
    { q:"You must block .env edits even when permission prompts are skipped. Which mechanisms work?",
      a:"A PreToolUse hook that exits 2 (or returns a deny decision), and/or a deny permission rule — both still hold when prompts are skipped, and deny beats allow. CLAUDE.md cannot guarantee it, and PostToolUse is too late because the edit already happened." },
    { q:"When should you route exploration to a subagent instead of the main session?",
      a:"When the job is verbose discovery — codebase search, log diving, multi-file exploration — that would saturate the main window. The subagent keeps the raw trail in its own context and returns only the conclusion; a larger window would still accumulate everything." },
    { q:"A CI job already passes -p and still hangs. What is wrong, and which three things does headless CI need?",
      a:"A mid-run permission prompt with no human to answer — -p alone is not enough. Headless CI needs all three: non-interactive mode (-p), an output format (--output-format text, json or stream-json), and permissions pre-authorized through allow/deny rules or --allowedTools." }
  ]
},

/* ===================== CCDV-F v8 — Eval, Testing, Debugging (10%) ======= */
{ exam:"CCDV-F", d:"v8", mins:18,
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
        { warn:"A rubric that asks for an overall 1–10 quality score invites exactly these biases. Binary, specific criteria — 'cites the policy section', 'states the refund amount' — are easier to calibrate and harder to game." }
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
        "Code-based checks — exact match, schema validation, a regular expression, a unit test on generated code — are cheapest and most reliable where they apply. Reserve judges for what code cannot check, and human review for calibrating the judge and for the highest-stakes decisions."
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
          a:"It only sees what you put in the tool_result. If the handler maps every outcome to a cheerful ok payload, there is nothing to infer. Fix the contract at the boundary; do not ask the model to second-guess a lying tool." } }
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
        { key:"Log <code>stop_reason</code> on every response. It separates 'model chose badly' from 'you cut it off' from 'still in the tool loop'." }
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
        { exam:"Cross-link with Applications (v1): pin model versions and prompt versions together so 'nothing in our system changed' is never true when behavior shifts." }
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

{ exam: "CCAO-F", d: "a1", mins: 21,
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
        { why:{ q: "Why does source-checking beat clever prompting here?", a: "Because the failure is about the world, not about phrasing. A better-worded request can still invent a subsection number. Only the official text settles whether the claim is true." } }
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
        { exam: "When the output cites a regulation subsection, the tested action is verify against the official text before sharing — not ask Claude to confirm, and not re-run for consistency." }
      ]},
    { h: "Consistency is not truth",
      body:[
        "Two runs that agree can both be wrong. Re-running measures stability of the generator, not correspondence with the world. Teams that treat agreement as verification systematically miss stable hallucinations — the model has a preferred invented detail and repeats it. Consistency feels like evidence because humans use agreement that way with independent witnesses; two samples from one model are not independent witnesses.",
        { key: "Agreement between runs is <strong>stability</strong>. Only the source settles truth." },
        "Internal contradictions are a different signal and a useful one. If section two of a briefing contradicts section five, do not average them or pick the more fluent paragraph. Go to the source and resolve which claim, if either, is grounded. Contradiction is a red flag that review must escalate from skim to check — the draft has already told you it is unreliable somewhere.",
        { key: "When two parts of one answer disagree, <strong>check the source</strong> — do not reconcile by preference or polish." },
        { why:{ q: "Why do fluent contradictions survive casual review?", a: "Because each paragraph locally reads well. The error is relational: only reading across sections, or against the source, exposes it. Skimming for tone misses it every time." } }
      ]},
    { h: "Scaling review to the stakes",
      body:[
        "Verifying everything equally is not practical, so match review depth to what a mistake would cost. A slide for an internal stand-up and a figure in a client deliverable deserve different scrutiny.",
        "This is the idea that makes verification sustainable. A blanket rule to check everything thoroughly sounds responsible and collapses on contact with a busy week — at which point people stop checking anything, including the things that mattered. Spending the effort where an error would actually cost something is both cheaper and more reliable.",
        { key: "Review effort should be <strong>proportional to consequence</strong>, not uniform. The question is what happens if this particular claim is wrong." },
        { warn: "Automation whose output takes as long to check as it would to produce yourself is not saving time. That is a legitimate reason to decide a task is a poor fit — and recognizing it is a skill the exam tests." },
        { key: "Human review is <strong>required</strong>, not optional, when output is irreversible, regulated, client-facing, or feeds a decision someone will act on." },
        "Spot-check is for routine, low-consequence drafts where sampling catches drift. Mandatory review is for high-stakes claims and actions. Confusing the two — spot-checking a client figure, or fully auditing every internal brainstorm bullet — either creates risk or burns the review budget that high-stakes work needs. The Associate judgment is naming which regime applies before the draft is treated as done."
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
        "The middle category is where most time is saved or lost. Revision problems are cheap to fix with a targeted follow-up; correction problems are not fixed by re-prompting, because the model will produce another fluent version of the same unsupported claim. Telling the two apart decides whether you iterate or take over."
      ]},
    { h: "Exact numbers come from code",
      body:[
        "Language models produce numbers the way they produce words, which is fine for an estimate in a sentence and unreliable for a total that must reconcile. When the computation has to be exact — sums across a spreadsheet, percentages that must add up, a date difference, a currency conversion applied to every row — have Claude run it with code execution and report the result.",
        { key: "For computation that must be <strong>exact</strong>, use a code-executed result rather than an inline answer. The code can be inspected and re-run; a number written in prose cannot." },
        "Code-executed analysis also changes what you verify. Instead of re-adding the figures yourself, check that the code read the right columns, handled blanks sensibly, and answered the question you actually asked. A correct calculation on the wrong range is still wrong.",
        { warn: "A neat table of figures in a chat reply is not evidence the figures were calculated. If you cannot see the analysis that produced them, treat them as unverified." }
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
        { why:{ q: "Why does the format choice matter for an exam about judgment?", a: "Because picking the wrong container creates rework. A long document produced inline has to be copied out and reformatted, and loses its revision history; a one-line answer wrapped in an artifact adds friction to a quick exchange; a total typed into prose has to be re-checked by hand when code could have computed it. Choosing the output format for the audience and delivery channel is an explicit objective — part of using the product well rather than a cosmetic preference." } }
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

{ exam: "CCAO-F", d: "a2", mins: 23,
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
        { exam: "A scenario where Claude drafts performance-review feedback and managers send it unchanged is over-delegation: the judgment and the accountability belong to the manager. Keeping Claude for the draft and making the manager's edit and sign-off real is the expected redesign." }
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
        { exam: "When a scenario gives drafting time without review time, the distractor is to treat drafting speed as net value. Always put review back into the arithmetic before declaring a win." }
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
        "Consistency across users is the test most improvised workflows fail. If two colleagues running 'the same' weekly report get differently shaped results, the context lives in their heads and chat histories rather than in shared configuration."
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
        "The stages also tell you which capability to use. Research mode fits the gathering stage; code-executed analysis fits the numbers; an Artifact or a Skill-produced document fits the final plan. Asking for all of it in one chat turn skips every checkpoint."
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
        { exam: "When a workflow breaks the week its builder goes on leave, the missing piece is usually documented, shared configuration — not a better prompt." }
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
        { warn: "Promising output consistent enough to skip review is a trust debt. Consistency is not accuracy, and review load belongs in the value conversation from the start." }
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
        { key: "A successful pilot is evidence about <strong>this</strong> task under <strong>this</strong> review regime — not a license to automate adjacent ambiguous work without a new bar." }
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
        { why:{ q: "Why is 'try a better model' a weak first move?", a: "It can mask a prompt problem rather than fix it. A more capable model may paper over an ambiguous instruction well enough that you stop noticing, right up until a case it can't rescue. You've also spent more per call permanently and learned nothing about why the output was wrong. Diagnose first; a tier change is a legitimate fix once you know the task genuinely needs more capability." } }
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

{ exam: "CCAO-F", d: "a3", mins: 21,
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
        "Code-executed analysis raises the stakes on this judgment, because it invites uploading whole files. Upload only the columns the analysis needs, at the level of detail it needs: an attrition analysis needs tenure bands and departments, not home addresses."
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
        { key: "Match the memory setting to the <strong>sensitivity of the work</strong> before you start, and review saved memories periodically. None of these controls changes what was disclosed when you uploaded something." }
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
        { exam: "'Appropriate with safeguards' is often the best answer for useful but sensitive work — and the safeguards must be specific: de-identify first, require review before sending, restrict the connector's scope. 'Be careful' is not a safeguard." }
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
        { key: "A Skill or connector is a <strong>trust decision</strong>, not just a feature toggle. Untrusted ones can carry hidden instructions or send data somewhere it should not go." }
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
        { why:{ q: "Why is ethics a separate question from policy?", a: "Policy tells you what is permitted; it cannot anticipate everything. Bias in a shortlist, a summary that flattens a dissenting view, output that affects someone who never consented to AI involvement — these may be entirely within policy and still wrong. The objective asks you to notice the cases where compliance and good judgment come apart, which is precisely where a rulebook stops helping." } }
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
        { key: "Record three things: the <strong>gap</strong>, who can resolve it, and the <strong>answer</strong>. That is how a silent policy becomes a usable one." }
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
        { exam: "Several teams handle the same sensitive situation differently and each believes it is following policy → a policy gap. One team ignores a rule everyone else follows → a training gap. The answer that rewrites the policy for the second case, or retrains people for the first, is the distractor." }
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

{ exam: "CCAO-F", d: "a5", mins: 21,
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
        { key: "<strong>Projects</strong> are the answer whenever a scenario describes repeatedly pasting the same background. Instructions and knowledge sources load every time without anyone remembering." }
      ]},
    { h: "Matching feature to recurring work",
      body:[
        "The practical split is how often the same context returns. Chat is enough for a genuine one-off. The moment you paste the same curriculum, brand guide, or policy paragraph into every new conversation, you are doing configuration by hand — which is what Projects remove.",
        { key: "A Project loads <strong>instructions plus knowledge</strong> into every session. Recurring context belongs there; today's specific request stays in the prompt." },
        "Connectors are the live half of standing context. An uploaded PDF is a snapshot; a connector pulls what that account can currently reach. Prefer a connector when the source changes often enough that a static upload would go stale; prefer an upload when you want a fixed reference.",
        { warn: "A connector is a standing grant to whatever that account can reach, not a one-time paste of one file. Scope the account before you treat it as convenience." },
        { why:{ q: "Why isn't Chat enough if you are careful about pasting context?", a: "Because careful pasting depends on memory under deadline pressure. Miss one paragraph and the output is subtly wrong. A Project removes that memory requirement." } }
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
        { warn: "Defaulting either way is a non-decision. Opus everywhere overpays; Haiku everywhere fails on hard work. Always verify on your examples." }
      ]},
    { h: "Effort, speed, and cost",
      body:[
        "Alongside the model tier, Claude offers effort levels: how much thinking it puts into a response before answering. More effort can help on genuinely hard problems — multi-step analysis, tricky reasoning, careful review — and costs time and more of your usage on everything else.",
        { key: "Tier and effort are two dials on the same trade: <strong>quality against speed and cost</strong>. Raise them for hard, high-stakes work; lower them when the task is routine and the volume is high." },
        "Neither dial fixes a problem that is not about reasoning. If output cites a retired document, the knowledge source is stale; if it ignores your format, the instructions are unclear; if it uses another client's terminology, memory has crossed workstreams. A more capable model with more effort produces the same wrong answer more thoroughly.",
        { exam: "Items test judgment, not published figures — you will not be asked for prices, context-window sizes or rate limits. Expect instead to defend why the faster option is right for a routine task, or why a hard, consequential one earns the more capable model." },
        { why:{ q: "Why is 'switch to a better model and raise the effort' so often the wrong first move?", a: "Because it changes reasoning quality, and most output problems are not reasoning problems. Stale knowledge, unclear instructions and polluted memory survive any model change. Diagnose which layer is responsible first; raise tier or effort when the evidence shows the task genuinely needs more capability." } }
      ]},
    { h: "Context and memory",
      body:[
        "Long or multi-session work raises a practical question: when to restart, summarize, persist to a Project, or rely on memory.",
        "The <strong>context window</strong> is everything the model can consider at once. It <strong>spans</strong> the conversation so far, attached documents, and the response being written — not only the last user message. A larger window does not make the model smarter; it delays how soon you must summarize or restart.",
        { key: "The context window <strong>spans</strong> conversation history, attachments, and the answer being generated. Capacity is shared across all of them." },
        { key: "A bigger context window buys <strong>more material per request</strong>, not better reasoning. You pay for what you actually send, so filling a large window on every call is a real cost." },
        "Dumping every related file because the window is large wastes money and often hurts retrieval of what mattered. Prefer the smallest set that still does the job. Pay-for-what-you-send is the Associate version of capacity discipline: a bigger window is permission to include more when needed, not an obligation to fill it."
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
        ]}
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
        { key: "Memory quality is maintained through <strong>review, edits, deletions, and incognito chats</strong>. Left alone, it carries stale or cross-client details into work they do not belong in." }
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
        { exam: "A user turned on Research for a question that needs current information, but Claude answered without searching. Check whether web search is turned on — Research depends on it. Model capability and Project membership do not substitute for that prerequisite." }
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

{ exam: "CCAR-P", d: "p1", mins: 20,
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
        "A hard requirement that customer data never leaves the network changes the question from <em>how do we call the API</em> to <em>where does the model run</em>. Running through <strong>Amazon Bedrock</strong> or <strong>Google Vertex AI</strong> inside the organization's own cloud account keeps inference within that boundary and under its existing network controls, which is the usual answer to a residency or VPC requirement.",
        { key: "Where data may travel is an <strong>architectural constraint, decided first</strong> — it selects the deployment channel. Bolting <strong>redaction</strong> or field-level filtering onto a design that already ships raw records offsite is a patch, not a boundary." }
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
        { key: "For each integration, name <strong>where a credential could leak and how a caller could gain privilege</strong> — then specify one mitigation per risk. 'Add monitoring' answers neither." }
      ]},
    { h: "Observability at scale",
      body:[
        "Monitoring a handful of agents is log-reading. Monitoring hundreds of thousands of calls is a design problem, and the objective asks you to select a strategy rather than just enable logging.",
        { key: "Log <strong>request id, stop reason, token usage and latency</strong> on every call, and sample content selectively. Capturing full prompts and responses at scale is expensive and frequently a privacy problem." },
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
        { key: "Monitor <strong>outcomes per step and per segment</strong>, not just uptime. Averages across a scaled agent fleet hide exactly the failures that matter." }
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
        { exam: "A RAG system starts returning confident but wrong answers after a document refresh, with model version and latency unchanged. That points at retrieval — a broken re-index or mismatched embeddings — not at the model." }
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
        { key: "Choose by <strong>context economics</strong>: how much of what you would load does a typical task actually use, and can the workload afford the extra round trip to fetch it?" }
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
          "Retry transient failures only; 4xx fails fast.",
          "Backoff with jitter so recovering services are not hit by a synchronized herd.",
          "Timeouts bounded below the caller's own budget.",
          "Circuit breaking so one failing dependency does not exhaust your capacity.",
          "A defined degraded mode: what the product does when the model is unreachable."
        ]},
        { key: "Accuracy-latency tradeoffs must be <strong>justified, not assumed</strong>. Defending a configuration means knowing what you gave up." },
        "Read the failure pattern before choosing the control. A burst of 429s calls for rate-limit handling — smoothing, queueing, honoring <code>retry-after</code>. Overload errors call for backoff and, where the product allows, fallback routing to another model or region. Duplicated side effects call for idempotency — and they often appear precisely because someone added retries for the first two.",
        { key: "Every retry on a side-effecting tool needs an <strong>idempotency key</strong>. A client timeout does not mean the action failed; it may have completed before the client gave up." },
        { exam: "Duplicate reimbursements after a surge of rate-limit errors, each matching a request that timed out client-side after the payment had executed → attach an idempotency key to each payment call so a repeat returns the original result. Fewer retries, batch routing or a prompt telling the model to check first all leave the duplicate path open." }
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
      a:"On every call: request id, stop reason, token usage and latency, tracked as percentiles rather than averages. Full prompt and response content is only sampled, because capturing it at scale is expensive and frequently a privacy problem." }
  ]
},

{ exam: "CCAR-P", d: "p4", mins: 21,
  big: "Governance is the part of the design that decides who is answerable when the system is wrong. The tested judgment is which controls hold under pressure and which only look like controls.",
  sections:[
    { h: "What governance actually has to deliver",
      body:[
        "It is easy to treat governance as paperwork that happens after the architecture is settled. At Professional level it is the opposite: the governance requirements constrain the design, and a system that cannot say who decided something is not a system you can put in front of a regulated client regardless of how well it performs.",
        "Three things have to be true of any consequential decision the system participates in. Someone has to be answerable for it, there has to be a record of what the decision was based on, and the person affected needs some route to challenge it. None of those is satisfied by the model being accurate.",
        { key: "Accountability does not transfer to a model. A consequential decision needs <strong>a named owner, a decision record, and a route to contest the outcome</strong>." },
        { exam: "Questions describing a system that affects someone's access, entitlement or money are asking about this. The expected answer separates recommendation from authorization — the model proposes, a person or a policy rule decides — rather than making the model more capable or adding a disclaimer." }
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
        { key: "Place the guardrail where it <strong>closes the misuse path without degrading the legitimate case</strong>: on the specific action or destination, not on the whole feature." }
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
        { key: "Treat every one of these as <strong>data, never instruction</strong>, and back that with controls that hold if the model is fooled: least-privilege tools, approval on irreversible actions, egress limits, and review of third-party Skills and servers before they are enabled." }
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
        ]}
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
        { exam: "A team gated every tool call and requests now wait hours → keep a gate only before the charge-triggering action, and rely on logging for the reversible steps. Removing all gates or keeping all of them are both wrong." }
      ]},
    { h: "Mapping compliance obligations to controls",
      body:[
        "A compliance obligation is satisfied by architecture you can evidence, not by policy statements. The skill is picking the set of controls that demonstrates the specific obligation.",
        { table:[
          ["Obligation", "Architectural control that evidences it"],
          ["Data must stay in a region or cloud boundary", "Deployment surface and region selection"],
          ["Provider must not retain inputs", "Zero-data-retention arrangement — and only features eligible under it"],
          ["Personal data minimized", "PII detection and redaction before the model call and before logging"],
          ["Decisions reconstructible", "Audit logging of inputs, model id, outputs and approvals in the execution layer"],
          ["Customers' data kept apart", "Tenant isolation in the data layer and separate workspaces for uploaded files"]
        ]},
        { key: "Select the <strong>control set that evidences the obligation</strong>. A retention requirement is not met by a residency control, and an isolation requirement is not met by a prompt." },
        { warn: "Feature choices interact with retention commitments. Some platform features keep data until it is deleted — uploaded files, stored agent sessions — and are not covered by a zero-data-retention arrangement. Check eligibility before designing them in." }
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
        { key: "Establish the <strong>source</strong> before mitigating. Prompt changes cannot fix biased data, and rebalancing data cannot fix an eval set that never tested the affected group." }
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
        { exam: "When a question says data must be used but must not appear in logs, the answer is structural — redact or tokenize before the call and configure what the integration records — not a policy stating that logs should not be read." }
      ]},
    { h: "Version changes as a governance event",
      body:[
        "A model version change is the one event in this domain that arrives from outside your organization, and it is why pinning matters beyond reproducibility. A new version can behave differently on exactly the edge cases your safeguards were tuned against, so the controls need re-validating and not merely the quality score.",
        { key: "Treat an upgrade as a <strong>change requiring re-validation</strong> of the safety cases, not just the accuracy suite. Pin the version so the upgrade is a decision you make rather than an event that happens to you." },
        { why:{ q: "Why keep the superseded version available after upgrading?",
          a: "Two reasons, and the second is the governance one. Operationally, a pinned previous version turns a bad upgrade into a rollback instead of an incident. For governance, explaining a decision the system made last quarter means reconstructing what it was asked and which version answered — and if that version is no longer reachable, the explanation rests on an assumption rather than a record. This is why the audit trail captures the model id alongside the prompt and the response." } }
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

{ exam: "CCAR-P", d: "p5", mins: 17,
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
        { key: "When a requirement cannot be met, specify the <strong>clarification or the architectural change</strong> that resolves it. Accepting it silently converts a design gap into a broken promise." }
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
        { exam: "A draft ADR that picks a deployment surface but never mentions the residency constraint the legal team raised fails that stakeholder. The revision states the constraint, how the choice satisfies it, and what the choice costs." }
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
        { key: "Test a handoff by asking what the receiving team would have to <strong>ask the builders</strong>. Every such question is a missing assumption, dependency or runbook entry." }
      ]},
    { h: "Life after launch",
      body:[
        "The most consequential sentence in this domain is that these systems do not have a finished state. A conventional service that nobody touches keeps behaving as it did; a Claude-backed one drifts, because the inputs change and the model version moves even when your code does not.",
        "This is why 'quality complaints are rising and nothing in our system changed' is such a common scenario. Nothing in the system did change. The traffic changed, or the version did, and without continuous measurement the first signal is a complaint.",
        { list:[
          "Refresh the eval set from production traffic, including new failure cases.",
          "Watch cost per task, validation-failure and retry rates, not just uptime.",
          "Re-validate when the model version moves, and keep the previous one deployable.",
          "Name the team that owns the prompt and the evals — individual ownership does not survive people changing roles."
        ]},
        { key: "Launch moves the system into <strong>steady-state operation</strong>, not completion. Measurement and tuning continue, and somebody has to be funded to do them." },
        { why:{ q: "Why does ownership belong with the service team rather than a central AI function or the original engineer?",
          a: "Prompts and eval sets are operational assets that go stale, and keeping them current needs two things: visibility of the real traffic, and the authority to change the system. The team running the service has both. The original engineer has the context but eventually moves on, taking it with them — and a central function has neither the domain signal to notice that a particular failure matters nor the capacity to watch every service. Centralizing the standards while distributing the ownership is usually the arrangement that holds." } }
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

{ exam: "CCAR-P", d: "p6", mins: 20,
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
        { key: "Select the tier that satisfies <strong>every binding constraint</strong>, and say why each rejected alternative fails — too slow, over budget, or below the quality bar on the cases that matter." }
      ]},
    { h: "Diagnosing an underspecified system prompt",
      body:[
        "Degraded or inconsistent output from a stable model usually traces to what the system prompt leaves open: scope (what the assistant should and should not handle), format (the shape of every answer), and behavior (how to act when unsure, when to refuse, when to escalate). Each gap lets the model choose differently from run to run.",
        { key: "Revise to constrain <strong>scope, format and behavior</strong> — without over-constraining. A prompt that dictates wording for every case strips out the legitimate variation users need and breaks on the first case it did not anticipate." },
        "Over-constraint has its own signature: stilted answers, refusals of reasonable adjacent requests, and rules that contradict each other at the edges. The fix is to state the principle and the boundary, with an example or two, rather than enumerating cases."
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
        { key: "Match technique to failure: examples for <strong>consistency</strong>, schemas for <strong>shape</strong>, thinking for <strong>reasoning</strong>. Prompted reasoning versus native thinking is a choice between visible, auditable steps and the model's own internal reasoning at a tuned effort." }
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
        { key: "Put <strong>stable content before dynamic content</strong>, place breakpoints at the end of each stable layer, and move occasional procedures into Skills. Reuse follows from structure, not from hoping prefixes match." }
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
        { warn: "Compaction loses detail by design. Anything that must survive exactly — an account number, a constraint the user stated once — belongs in memory or external state, not only in the conversation." }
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
        { key: "Pin a dated model id rather than a moving alias. An alias changes production behavior on someone else's schedule, which turns an upgrade into an event instead of a decision." }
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
        { key: "Decide what the task actually needs and <strong>order it for prominence</strong>. Material in the middle of a long prompt carries less weight than content at either end — instructions lead, and the specific ask is worth restating after a long document." },
        "For a long-lived assistant the explicit decisions are what to keep, what to summarize, what to drop, and when. Leaving that implicit means the context grows until something breaks, and the failure arrives as gradually worsening answers rather than as an error anyone can trace.",
        { table:[
          ["Context strategy", "When it fits"],
          ["Keep everything", "Short sessions that end well inside the window"],
          ["Prune superseded items", "Long sessions where old tool results stop mattering"],
          ["Summarize older turns", "Long conversations where the thread must survive"],
          ["Start fresh with carried state", "The task has moved on; restate conclusions and constraints"]
        ]},
        { key: "Caching rewards a <strong>stable prefix</strong>. Anything per-request — a timestamp, a user id, a reordered field — must sit after the breakpoint, or every call misses." }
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
    { q:"Why does adding a user id near the top of a prompt destroy the cache hit rate?",
      a:"Caching reuses only a byte-identical prefix, and a per-request value like a user id changes the prefix on every call, so everything after it misses. Per-request data must sit after the last cache breakpoint." }
  ]
},

{ exam: "CCAO-F", d: "a4", mins: 22,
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
        "The most valuable line in many prompts is the one stating what Claude could not otherwise know: a recent decision, an internal acronym, a sensitivity about one stakeholder. It costs one sentence and prevents a confident draft built on the wrong assumption."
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
        { key: "Polish the <strong>information</strong> in the prompt, not the tone of the request. Missing audience or purpose is a content gap, not a manners gap." }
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
        { warn: "An example that is itself messy teaches mess. Curate the specimen the way you would curate a style guide." }
      ]},
    { h: "Decomposing complex requests",
      body:[
        "Task decomposition is a named objective. A request bundling research, analysis and drafting into one prompt produces output that is mediocre at all three.",
        "The reason is worth understanding rather than just accepting. Each of those is a different kind of work with different standards — research wants coverage, analysis wants judgment, drafting wants polish — and asking for all three in one pass means none of them gets full attention. You also lose the ability to notice where it went wrong, because by the time you read the draft the research that fed it has disappeared from view.",
        { key: "Break a complex request into steps you can <strong>check between</strong>. Catching a bad research step early is cheaper than discovering it in the final draft." },
        "Splitting the work has a second benefit people underuse: it gives you a place to correct course. If the research step returns something thin, you fix it there for a fraction of the effort of rewriting a finished draft built on top of it. Naming the workstreams you need — for example IT, facilities and communications in a move plan — also prevents a long answer that still skips an entire strand.",
        { key: "Decomposition is how you get both <strong>coverage and a place to intervene</strong>. Length alone does not guarantee either." },
        "For a deliverable you will build over several sessions, a Project is the natural container for the staged prompts: the shared context loads every time, and each stage — outline, research, draft, review — becomes its own conversation with a validation checkpoint before the next."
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
        { exam: "Generating twenty possible program names wants breadth and variety; analyzing support tickets for the three most common complaint types wants counts with evidence from the team's data. The same detailed template fits neither well." }
      ]},
    { h: "Targeted iteration",
      body:[
        "Almost nobody gets a prompt right first time, and that is fine — what separates quick iteration from slow is whether you can tell which change helped. Changing four things at once and seeing better output teaches you nothing you can reuse, because you do not know which of the four mattered or whether one of them made things worse while the others compensated.",
        { key: "When output is wrong, change <strong>one thing</strong> and observe. Rewriting everything at once tells you the result changed, not what caused it." },
        "Test against the same handful of past examples each time rather than whatever arrived today. Fixed examples make a comparison possible; moving ones mean an apparent improvement might just be an easier document. A communications specialist who tried three wording changes at once and cannot tell which helped should go back to the working prompt and change one thing at a time, retesting on the same materials.",
        "Record the edits you make each run. A recurring edit is a missing instruction — fold it into the prompt rather than fixing it by hand every time.",
        { why:{ q: "Why does a long prompt often work worse than a short one?", a: "Instructions compete for attention. In a long prompt the critical requirement sits among a dozen others of equal apparent weight, and adding another sentence to fix a problem usually dilutes the ones already there. Length is rarely the fix for a clarity problem — a specific example almost always beats another paragraph of description." } }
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
        { key: "Match the symptom to a cause before changing anything. A full rewrite discards what was working and hides which change helped." }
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

{ exam: "CCAO-F", d: "a6", mins: 24,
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
        { exam: "When Project knowledge grows beyond the context window on a paid plan, Claude searches for relevant passages rather than loading everything. Retrieval scales; it does not excuse superseded files." }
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
        { warn: "A Skill attached to a Project is a dependency like any other. When its owner publishes a new version, the Project's output can change even though nobody touched the Project. Note which Skills a Project relies on, and check the Skill when output shifts." }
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
        { key: "Upload <strong>stable</strong> references you curate; connect <strong>changing</strong> sources you need current. Either way, keep the knowledge relevant and remove what has been superseded." }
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
    { h: "Ownership and decay",
      body:[
        "A configuration's lifecycle does not end at setup. Configuration decays: conventions change, documents are superseded, people leave. None of this announces itself — a Project that has quietly become wrong behaves exactly like one that is still right, which is what makes the decay worth planning for rather than noticing.",
        { key: "Assign an owner and a review trigger. Configuration nobody owns is configuration nobody updates, and it degrades invisibly." },
        "A review trigger is more reliable than a calendar reminder, because it ties the check to something that actually happens: a policy is reissued, a process changes, a quarter closes. The owner matters just as much. Shared responsibility for maintenance reliably produces no maintenance, since everyone assumes someone else is watching.",
        { table:[
          ["Decay signal", "What to do"],
          ["Policy or process reissued", "Replace the uploaded source; date the instructions"],
          ["Team keeps correcting the same miss", "Fold the correction into Project instructions or a Skill"],
          ["Three private copies of 'the' Project", "Consolidate to one shared Project with clear edit rights"],
          ["New joiners ask the same setup questions", "The instructions still assume tribal knowledge"]
        ]},
        { warn: "Copies fork. Once three people have their own version of a Project, improvements stop propagating and you cannot tell which is authoritative." },
        { exam: "On a Team plan, if colleagues should use a Project's knowledge and instructions without changing them, 'Can view' fits — they can chat and see contents, but not edit. Ownership and edit rights are part of keeping configuration coherent." }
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
        { exam: "A summarization prompt worked for months; this week summaries miss the main request, and transcripts now come from a new recording tool. Look at the new transcripts first — format and content — not at rewriting the prompt or switching to a more capable model." }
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
        { exam: "Six months of clean drafts, then citations of a retired pricing schedule and another client's terminology, with instructions and Skill unchanged → replace the stale pricing document and delete the cross-client memories. Rewriting instructions or switching models addresses layers that did not change." }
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

{ exam: "CCAR-P", d: "p2", mins: 20,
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
        { key: "Justify each assignment against <strong>reversibility, stakes and accountability</strong>. The delegation boundary is an architectural decision: it determines where gates, audit records and escalation paths must exist." }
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
        { exam: "Two proposals: a multi-agent research assistant that would triple per-request cost, and a retrieval-augmented single call that meets the latency SLA and moves the efficiency metric the sponsor named. Under a stated cost ceiling, the second wins — and the answer names the pillar it serves." }
      ]},
    { h: "Deployment surface and agent runtime",
      body:[
        "Two selections shape the architecture before any prompt is written: where the model is served, and what runs the agent loop. Each binds a set of trade-offs.",
        { table:[
          ["Deployment surface", "Chosen for", "Trade-off to accept"],
          ["Anthropic API", "Earliest access to new models and features; managed agent runtime and Files API available", "Data handled under Anthropic's terms rather than inside your cloud account"],
          ["Amazon Bedrock", "Inference inside an existing AWS boundary, IAM and attestations", "Platform model ids; some features later or not offered"],
          ["Google Vertex AI", "Inference inside an existing Google Cloud boundary", "Platform model ids; some features later or not offered"],
          ["Microsoft Foundry", "Claude within an Azure estate and its governance", "Feature availability varies by deployment type"]
        ]},
        { table:[
          ["Agent runtime", "You own", "Fits"],
          ["Messages API loop", "Loop, state, tools, hosting", "Full control; any surface"],
          ["Self-hosted Agent SDK or headless Claude Code", "Hosting, sandboxing, session state", "A capable built-in harness inside your environment"],
          ["Claude Managed Agents", "Agent configuration and your tools", "Anthropic hosts the loop, sandbox and session state"]
        ]},
        { key: "Find the <strong>binding constraint</strong> — residency, compliance, model or feature availability, operational ownership — and accept the trade-offs it imposes on latency, features, hosting, session state, sandboxing and data custody." },
        "Constraints frequently conflict. A residency requirement that keeps all inputs inside the firm's own cloud boundary points to that cloud's surface. The managed runtime is offered on some of those surfaces and not others (Vertex AI and Foundry lack it), and where it runs it stores session history and is not eligible for zero data retention, so a firm whose obligations rule that out hosts the loop and its session state itself, and new features may arrive later than on the first-party API. The honest design names the binding constraint and states what it costs, rather than claiming every preference is met.",
        { exam: "Residency attestations held in the firm's cloud, a wish for day-one features, and a preference not to own session state → the residency constraint binds. Deploy through the cloud provider's surface and accept feature lag and ownership of the agent runtime. An option claiming no trade-off is the distractor." }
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
        { exam: "A client asking for an agentic system where a pipeline would do is a recurring scenario. The expected answer recommends the simpler design and names the tradeoffs — deferring silently withholds the expertise they engaged you for." }
      ]},
    { h: "End-to-end thinking",
      body:[
        "End-to-end means input → processing → output → feedback loops. The last one is what distinguishes a design from a demo.",
        { key: "A design without a <strong>feedback loop</strong> cannot improve. Where do failures get captured, who looks at them, and how do they reach the eval set?" },
        { warn: "A design review that cannot say what happens when the model returns something unexpected is incomplete. Enumerate truncation, refusal, validation failure, and tool error, each with a defined path." },
        "Evaluating someone else's architecture is a matter of stressing it against the stated requirements and finding the component that fails first. Under load, it is usually a synchronous call chain, a shared rate limit, or a single orchestrator holding every transcript. Under a trust condition — untrusted input, a new tenant, a less privileged user — it is usually a component whose access exceeds what the requester may see.",
        { key: "For a proposed design, ask which component fails <strong>first</strong> under the stated load or trust condition — scalability, maintainability and access control each have a weakest link." }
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
        { key: "A decomposition is observable when each subagent's input, output and failure are recorded as <strong>structured results</strong> the orchestrator can check — not when the final answer looks plausible." }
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
      a:"The residency constraint binds. Deploy through the firm's cloud provider surface (Bedrock or Vertex AI) and accept that new features may arrive later and that the firm may have to host the agent loop and its session state itself. An option claiming no trade-off is the distractor." },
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

{ exam: "CCAR-P", d: "p3", mins: 19,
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
        { exam: "When a suite passed and production failed, the answer names the missing dimension — groundedness, cost, latency, safety, security — and a concrete metric for it, not 'add more test cases' in general." }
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
        { key: "Work back from the <strong>business outcome</strong> to the success criterion, and from the deployed traffic to the test set. An eval built from convenient cases certifies the convenient cases." }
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
          a: "Cost and consistency, in that order. Hand-scoring a suite large enough to catch regressions is expensive enough that it stops happening, and a suite that stops running detects nothing. Humans are also less consistent than a judge with a rubric — the same reviewer scores differently on a Friday, and two reviewers disagree on the ambiguous cases that matter most. The practical arrangement uses the judge for coverage and human labels for a sample, which buys scale from one and a known error rate from the other." } }
      ]},
    { h: "A/B testing and optimization",
      body:[
        { key: "Change <strong>one thing</strong> and measure on the same fixed set. Changing prompt and model together tells you something moved, not what." },
        "Each of these can shift behavior while looking locally safe, so each needs re-validation: a cheaper tier, a shortened prompt, enabling caching, a schema change.",
        { key: "Pin the model version and run the regression suite <strong>before</strong> promoting a new one. That pairing makes an upgrade a decision rather than an event." },
        "Note which optimizations are behavior-neutral and which are not. Enabling <strong>prompt caching</strong> changes cost and latency but not what the model is asked, so it is the one lever that does not by itself need re-scoring; dropping to a cheaper tier, shortening the system prompt, or changing an output schema all change what comes back and must be re-validated on the fixed set.",
        { key: "Keep the previous version deployable. A pinned version, a stored eval baseline and a <strong>rollback</strong> path turn a bad upgrade into a reversal instead of an incident." }
      ]},
    { h: "Experimental design: separating signal from variance",
      body:[
        "Comparing two prompt or model configurations runs into the same problem every time: the model's output varies from run to run, so a single run per case cannot tell a real difference from noise. A configuration that 'won' by three points on one pass may lose on the next.",
        { list:[
          "Use the same cases for both configurations, so case difficulty cancels out.",
          "Run each case several times per configuration and compare the per-case pass rates, not single outcomes.",
          "Estimate run-to-run variance first, from repeated runs of one configuration; a difference smaller than that is not evidence.",
          "Spend the budget where it buys information — more trials on the cases where the configurations disagree, fewer on cases both always pass."
        ]},
        { key: "Within a fixed budget, choose the <strong>number of trials per case</strong> large enough that the configuration effect stands out from run-to-run variance. Many cases run once can mislead more than fewer cases run several times." },
        { exam: "'Configuration B scored 2% higher on one run of 200 cases' is not a decision. The expected answer adds repeated trials per case, measures variance, and compares paired results on the same cases." }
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
        { warn: "Re-baselining after a migration is not optional. Scores from the old version are no longer the reference; comparing future changes against them hides drift." }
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
        { key: "Find the <strong>concentration</strong>, then pick the optimization that reduces it without dropping below the stated quality floor. Caching and batching rarely touch quality; tier changes and prompt cuts must be re-evaluated." }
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
        { key: "Isolate the layer first: <strong>integration or model output</strong>? Misdiagnosing that costs the most time." }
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
      a:"Run both configurations on the same cases, several trials per case, and compare paired per-case pass rates. Estimate run-to-run variance first from repeated runs of one configuration; a difference smaller than that is not evidence. Spend extra trials where the configurations disagree." },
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

{ exam: "CCAR-P", d: "p7", mins: 19,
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
          a: "Because a document only works through memory and goodwill, and both fail under deadline pressure — which is precisely when you most want the convention to hold. A document also has no way of knowing whether it is being followed: compliance is invisible until something breaks. Committed configuration inverts both problems. It applies on a fresh clone with nobody thinking about it, and if someone changes it the change is a diff that shows up in review. The document is still worth writing, but as an explanation of why the configuration is the way it is, not as the mechanism." } }
      ]},
    { h: "Improving workflows",
      body:[
        "There is a simple test for whether a team's configuration is complete, and it costs nothing to run: clone the repository fresh, as a new joiner would, and see whether Claude behaves correctly without anyone explaining anything. Every correction you find yourself making verbally is a gap — a piece of knowledge that currently lives in your head and reaches the tool only when you happen to be present.",
        "A fresh clone should produce correct behavior with no manual setup. Anything a new joiner must be told verbally is a gap in the configuration.",
        "This reframes rollout work usefully. Instead of asking 'have we trained everyone', you ask 'what does someone still have to be told'. The second question has a finite answer you can work through, and each item you close stays closed for everyone who arrives afterwards.",
        { key: "Ship configuration that <strong>applies</strong> the convention, rather than documentation describing it. Documents describe practice; committed config produces it." },
        { warn: "Mandating conventions without shipping the configuration is the most common rollout failure — it produces compliance theater and quiet drift." }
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
        { warn: "A plugin runs with the installing user's privileges — its hooks execute commands, its MCP servers start processes. Marketplace allowlisting and review are supply-chain controls, not bureaucracy." }
      ]},
    { h: "Configuring for unattended runs",
      body:[
        "Team workflows increasingly run without a person watching: in CI, on a schedule, or through the Agent SDK inside another service. The configuration has to hold the guardrails that a watching person would otherwise supply.",
        { table:[
          ["Permission mode", "Unattended suitability"],
          ["default", "Unsuitable — waits for prompts nobody answers"],
          ["acceptEdits", "Approves edits; other actions still prompt"],
          ["plan", "Read-and-propose only; useful for review jobs"],
          ["auto", "A classifier screens actions; still needs deny rules for hard limits"],
          ["dontAsk", "Refuses anything not pre-approved — the usual choice for CI"],
          ["bypassPermissions", "Only inside an isolated, disposable container or VM"]
        ]},
        { key: "For headless or CI operation, combine a restrictive mode such as <strong>dontAsk</strong> with explicit allow rules, deny rules and blocking hooks for the hard limits, and subagent definitions that give each role only the tools it needs." },
        "Subagent definitions are part of the guardrail. A review subagent with read-only tools cannot be talked into pushing a commit; a migration subagent that can write files does not also need network access. The same least-privilege thinking applies whether the workflow runs in Claude Code or in an Agent SDK service."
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
        { exam: "A team lets an AI reviewer approve AI-generated pull requests to keep velocity up → the missing control is required human review by an accountable owner. More automated checks, on their own, leave nobody answerable for the change." }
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
  { exam:"CCAR-F", d:"d1", f:"Loop terminates when…", b:"The model produces a closing text turn — not when a tool result arrives." },
  { exam:"CCAR-F", d:"d1", f:"Side effect + retries/forks → ?", b:"Idempotency key at the tool layer. Reordering doesn't prevent a repeat." },
  { exam:"CCAR-F", d:"d1", f:"Iteration cap belongs where?", b:"The orchestration loop's own code — it's loop-level state, not per-tool-call." },
  { exam:"CCAR-F", d:"d1", f:"Subagent crashes — orchestrator does what?", b:"Catches it and returns a structured tool_result with success:false and an error description." },
  { exam:"CCAR-F", d:"d1", f:"Escalate to a human when…", b:"Explicit request · out of scope · tools exhausted. Not 'user seems frustrated'." },
  { exam:"CCAR-F", d:"d1", f:"Parallel subagent spawns: one response or several turns?", b:"One response fans out concurrently. Separate turns run sequentially." },
  { exam:"CCAR-F", d:"d1", f:"Evaluator–optimizer signature", b:"Generate → critique → loop back until it passes. Needs an iteration cap." },
  { exam:"CCAR-F", d:"d1", f:"Orchestrator–worker vs parallelization", b:"Who decides subtasks: coordinator at runtime vs known in advance." },

  // CCAR-F D2
  { exam:"CCAR-F", d:"d2", f:"Three required tool definition fields", b:"name · description · input_schema" },
  { exam:"CCAR-F", d:"d2", f:"Fields of a tool_use block", b:"id · type · name · input (what comes back, not what you send)" },
  { exam:"CCAR-F", d:"d2", f:"Misrouting — first fix?", b:"Rewrite the description with when-to-use and when-NOT. Not temperature, not more tools." },
  { exam:"CCAR-F", d:"d2", f:"Four tool_choice values", b:"auto (may skip) · any (some tool) · tool (named) · none" },
  { exam:"CCAR-F", d:"d2", f:"Guaranteed schema shape → which tool_choice?", b:"The named form. 'any' guarantees presence, not shape." },
  { exam:"CCAR-F", d:"d2", f:"Two standard MCP transports", b:"stdio (local) and Streamable HTTP (remote). Not WebSocket; SSE folded into HTTP." },
  { exam:"CCAR-F", d:"d2", f:"MCP message format", b:"JSON-RPC 2.0 over UTF-8" },
  { exam:"CCAR-F", d:"d2", f:"MCP primitives", b:"Tools (model-invoked, side effects) · Resources (client-controlled, read-only, URI) · Prompts" },
  { exam:"CCAR-F", d:"d2", f:"Restrict an existing destructive MCP tool", b:"Client-side allowlist/denylist. You cannot reclassify a Tool as a Resource." },
  { exam:"CCAR-F", d:"d2", f:"Returning N parallel tool results", b:"All in ONE user message, results first, each with matching tool_use_id." },
  { exam:"CCAR-F", d:"d2", f:"Tool returns zero matches — error?", b:"No. Source reached, zero results = valid success. Do not retry." },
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
  { exam:"CCAR-F", d:"d4", f:"Few-shot: how many and where?", b:"2–5, in the system prompt (stable and cacheable). Diminishing returns after ~5." },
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
  { exam:"CCDV-F", d:"v7", f:"Non-interactive CI job hangs", b:"Blocked on a permission prompt. Pre-authorize tools / permission mode." },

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
  { exam:"CCAR-F", d:"d1", f:"--resume vs fork_session", b:"--resume <name> continues a named session; fork_session branches from a shared baseline for divergent approaches." },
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
  { exam:"CCAR-P", d:"p1", f:"Observability at scale", b:"Request id, stop reason, tokens, latency on every call; sample content. Percentiles, never averages." },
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
  { exam:"CCAR-P", d:"p6", f:"What breaks a cache hit rate", b:"Anything per-request before the breakpoint — timestamp, user id, reordered field. Matching is on an exact prefix." },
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
  { exam:"CCDV-F", d:"v5", f:"tool_choice any vs named", b:"any = some tool is called (presence). Named = that tool's schema (shape)." },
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
  { exam:"CCDV-F", d:"v3", f:"When to self-host the harness", b:"Tools must reach a private network, data must stay in-house, or you deploy via Bedrock / Vertex AI / Foundry." },
  { exam:"CCDV-F", d:"v3", f:"Required action at the model's discretion — fix?", b:"Move it into a hook (PreToolUse / PostToolUse / Stop) or code. Hooks fire whatever the model decides." },
  { exam:"CCDV-F", d:"v3", f:"Tool Runner vs Agent SDK", b:"Tool Runner: SDK loop over tools YOU define. Agent SDK: Claude Code harness with built-in tools. You host both." },
  { exam:"CCDV-F", d:"v3", f:"Agent forgets last session's facts", b:"Missing memory pattern — persist current facts in a store read at session start." },
  { exam:"CCDV-F", d:"v6", f:"Workspace key vs Admin API key", b:"Workspace key calls the model. Admin key manages the org and cannot send messages — never in an application." },
  { exam:"CCDV-F", d:"v6", f:"Dev, staging, prod keys", b:"Separate workspaces and keys per environment; rotate; monitor usage per key." },
  { exam:"CCDV-F", d:"v6", f:"Jailbreak vs prompt injection", b:"User talks the model out of its rules vs instructions hidden in content. Same defense shape: layered checks + constrained capability." },
  { exam:"CCDV-F", d:"v4", f:"Grounded answers need…", b:"Answer only from supplied docs · cite the source · an explicit 'not found' path when the docs are silent." },
  { exam:"CCDV-F", d:"v4", f:"Citations feature", b:"citations: {enabled: true} per document block. Not combinable with a structured-output format on the same request.", volatile:true },
  { exam:"CCDV-F", d:"v4", f:"Full corpus vs retrieval", b:"Full: small, stable, cacheable. Retrieval: larger than the window, costly per request, or fast-changing." },
  { exam:"CCDV-F", d:"v4", f:"Prompt fix passed — keep it closed how?", b:"Add the failing cases to the regression set and re-run the whole suite." },
  { exam:"CCDV-F", d:"v4", f:"Prune vs compact vs isolate vs restart", b:"Stale tool output → prune · long thread → compact · noisy exploration → subagent · task changed → fresh session." },
  { exam:"CCDV-F", d:"v4", f:"Free-text fallback output", b:"Check stop_reason → extract tolerantly → validate against the schema → fail closed." },
  { exam:"CCDV-F", d:"v4", f:"Prefill / forced tool_choice on newest models", b:"Rejected on several current models — use structured outputs or strict tools.", volatile:true },
  { exam:"CCDV-F", d:"v5", f:"Shape a tool result", b:"Minimal and actionable: decision fields, reusable ids, explicit 'nothing found', errors naming valid input." },
  { exam:"CCDV-F", d:"v5", f:"Model passes a name where an id belongs", b:"Fix the description: what the param is/isn't, an example, ask if missing — plus an error naming the format." },
  { exam:"CCDV-F", d:"v5", f:"stdio vs HTTP MCP server identity", b:"stdio inherits the local user's credentials. Remote HTTP must authenticate clients (OAuth-based) with scoped tokens." },
  { exam:"CCDV-F", d:"v5", f:"Built-in tool vs custom tool vs Skill vs MCP", b:"Platform already does it · app-only logic · procedural know-how · shared across several clients." },
  { exam:"CCDV-F", d:"v7", f:"Six Claude Code permission modes", b:"default · acceptEdits · plan · auto · dontAsk · bypassPermissions", volatile:true },
  { exam:"CCDV-F", d:"v7", f:"Permission mode for CI", b:"dontAsk + allow rules: anything not pre-approved is refused instead of hanging. bypassPermissions only in isolated containers." },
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
  { exam:"CCAR-P", d:"p2", f:"Four deployment surfaces", b:"Anthropic API · Amazon Bedrock · Google Vertex AI · Microsoft Foundry." },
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
