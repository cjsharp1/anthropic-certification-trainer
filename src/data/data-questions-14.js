/* Drill questions widening every domain pool that held fewer than 25.
 *
 * Domain drills on these pools repeated within a session or two: CCAR-P p7
 * held eight drill questions, CCDV-P e6 ten. Near-duplicates were retired
 * from the same pools on the same day (see RENAMED_QIDS in app.js), which
 * left some thinner still. Each pool is brought to at least 26.
 *
 * Written from the study notes after their December 2026 fact-check; each
 * question hinges on a decision no existing drill, held-out, hard or
 * simulation question already tests. Drill pool only: never held-out, and
 * never mixed with the simulation bank. Option lengths are balanced so length
 * gives nothing away. Answers resting on a product detail are marked
 * volatile and dated.
 */
QUESTIONS.push(

/* ---- CCAR-F d5: Context Management & Reliability ---- */

{ id:"ar-d5-26", exam:"CCAR-F", d:"d5", kind:"scenario",
  q:"An extraction call returns JSON that stops partway through an object. The request used about 30,000 tokens of a 200,000-token context window, and the response's <code>stop_reason</code> is <code>max_tokens</code>. What should the team change?",
  a:1,
  opts:["Summarize the source documents so the request leaves more of the window free","Raise the output ceiling, or continue the generation from where it stopped","Retry the identical request with backoff, since truncation is usually transient","Close the open brackets in code so the partial JSON parses, then store the record"],
  why:"<code>max_tokens</code> means generation hit the output ceiling, which is a separate limit from the context window; the fix is a higher ceiling or a continuation. The input sits far inside the window, so summarizing it fixes a problem that does not exist. Retrying the same request truncates the same way. Repairing the brackets yields output that parses but is incomplete, and partial output should never be trusted as a finished record."},

{ id:"ar-d5-27", exam:"CCAR-F", d:"d5", kind:"recall",
  q:"A team wraps calls made through an official Claude SDK client in its own loop that retries transient errors up to five times, leaving the client at its default settings. What is the risk?",
  a:2,
  opts:["The SDK disables its own retries when it detects an outer loop, hiding failures","Transient errors stop carrying retry hints once a second retry layer is present","The client already retries transient failures, so real attempts multiply","The outer loop retries before the SDK's timeout, so requests are canceled early"],
  why:"Official SDKs retry transient failures a couple of times by default, so an outer loop of five multiplies the attempts that actually reach the service, which is worst during an overload when restraint matters most. Check what the client already does before adding a loop. The SDK does not detect or disable itself for an outer loop, and retry hints such as retry-after are sent by the API regardless of how the client is layered."},

/* ---- CCDV-F v3: Agents and Workflows ---- */

{ id:"dv-v3-18", exam:"CCDV-F", d:"v3", kind:"scenario", sk:"DVF-1.2",
  q:"A coding agent built with the Claude Agent SDK sometimes declares a task finished before the test suite has passed, although its system prompt says to run the tests before stopping. Which mechanism makes that check happen on every run?",
  a:1,
  opts:["A PostToolUse hook on file edits that reminds the agent to run the test suite","A Stop hook that checks the test result before the agent is allowed to stop","A UserPromptSubmit hook that adds the testing instruction to every user prompt","The same instruction repeated at the end of the system prompt, in capital letters"],
  why:"A Stop hook fires when the agent is about to finish, which is the documented place to verify completion criteria, and it runs whatever the model decides. A PostToolUse reminder and a UserPromptSubmit instruction only add more text for the model to weigh, so they make the step likelier, not certain. Restating the prompt instruction louder is the same probabilistic habit that already fails."},

{ id:"dv-v3-19", exam:"CCDV-F", d:"v3", kind:"scenario", sk:"DVF-1.1", volatile:true, contentDate:"2026-12-16",
  q:"A company reaches Claude only through Microsoft Foundry under its Azure governance and will not add another surface. It wants an agent that runs multi-hour sessions with shell and file tools. Which runtime fits?",
  a:2,
  opts:["Claude Managed Agents with the Anthropic-managed cloud sandbox, billed through Azure","Claude Managed Agents with a self-hosted sandbox placed inside the Azure network","A self-hosted harness such as the Agent SDK, running on the company's infrastructure","One Messages API call per request, with the caller running a single tool each time"],
  why:"Managed Agents is not offered through Microsoft Foundry, so with Foundry as the only permitted surface the loop has to run in a self-hosted harness. A self-hosted sandbox does not help, because it is still a Managed Agents option and Anthropic still runs the loop. A single call per request suits a backend that needs one tool call, not multi-hour sessions with shell and file work."},

{ id:"dv-v3-20", family:"tool-use-stop-reason", exam:"CCDV-F", d:"v3", kind:"scenario", sk:"DVF-1.3",
  q:"A custom agent loop that uses only client tools calls the Messages API again whenever <code>stop_reason</code> is anything other than <code>end_turn</code>. Traces show it resending requests after responses that ended in <code>max_tokens</code> or <code>refusal</code>, running up cost. What rule should the loop follow?",
  a:0,
  opts:["Continue only while stop_reason is tool_use; any other value ends the loop","Continue until a response contains a text block, then return that block to the user","Continue on max_tokens and refusal as before, but cap those resends at three tries","Continue until end_turn, but strip thinking blocks first so each resend costs less"],
  why:"The contract is that <code>tool_use</code> means run the tools and call again, and every other value ends the loop, so <code>max_tokens</code> and <code>refusal</code> stop it rather than triggering resends. Stopping on the first text block quits early, because a response often holds a text block followed by a tool call. Capping resends still resends outcomes that will not change, and stripping thinking blocks breaks the thread between tool calls."},

{ id:"dv-v3-21", exam:"CCDV-F", d:"v3", kind:"scenario", sk:"DVF-1.3",
  q:"Parallel workers in an agent system call a <code>send_invoice</code> tool, and the harness retries tool calls that time out. Some customers receive the same invoice twice. A reviewer suggests reordering the plan so <code>send_invoice</code> always runs last. What should the design do instead?",
  a:3,
  opts:["Run send_invoice as the final step, so no later failure can trigger it again","Tell the model in the system prompt to check whether an invoice already went out","Turn off retries for every tool, so a timed-out call is never attempted twice","Make send_invoice idempotent at the tool layer, so a repeat cannot send again"],
  why:"When an architecture retries or runs workers in parallel, a side-effecting tool needs idempotency in the tool itself, so a repeated call returns without acting twice. Moving the call later does not remove a retry's or a parallel branch's ability to fire it again. A prompt instruction is a preference, not a guarantee. Turning off all retries throws away recovery from transient failures to fix one tool."},

{ id:"dv-v3-22", exam:"CCDV-F", d:"v3", kind:"recall", sk:"DVF-1.1",
  q:"A team plans to move its agent from a self-hosted Claude Agent SDK harness to Claude Managed Agents, keeping the same model. Which change should it expect?",
  a:1,
  opts:["A larger context window per session than the same model offers through the SDK","It stops operating the loop, sandbox and session state; the model is unchanged","Better tool-use accuracy, since the platform tunes the model to its own harness","Stronger reasoning on long tasks, because managed sessions get a dedicated variant"],
  why:"Changing runtime changes who operates the loop, the sandbox and the session state, and who holds session history. Context window size, reasoning quality and tool-use behavior are properties of the model, so they stay the same when the hosting changes. Every other option credits the runtime with a model property."},

/* ---- CCDV-F v4: Prompt and Context Engineering ---- */

{ id:"dv-v4-11", exam:"CCDV-F", d:"v4", kind:"recall", sk:"DVF-6.2",
  q:"What do XML-style tags such as <code>&lt;task&gt;</code> and <code>&lt;document&gt;</code> contribute to a prompt that mixes instructions with pasted material?",
  a:0,
  opts:["They mark where instructions stop and data starts; the names are arbitrary","The API parses them into separate fields, keeping pasted text out of the instructions","Specific tag names trigger trained behaviors, so the documented names must be used","They let the API validate the prompt's structure and reject requests with unclosed tags"],
  why:"Tags help by delimiting: they show the model where the instructions end and the pasted document begins, so a sentence inside the data reads as data. Nothing parses or validates them, so the API neither splits them into fields nor rejects unclosed ones, and no particular tag name is required for the benefit."},

{ id:"dv-v4-12", exam:"CCDV-F", d:"v4", kind:"scenario", sk:"DVF-6.1",
  q:"An agent reviews 15 technical specifications of about 20,000 tokens each. Its <code>read_spec</code> tool returns the full text, so every spec stays in context and the run degrades partway through. Most findings need only a few passages. Which change fits?",
  a:2,
  opts:["Move all 15 specifications into the cached system prompt so each turn costs less","Switch to a model with a larger context window so all 15 specs fit with room spare","Have the tool save each spec to the workspace and return its path and a summary","Raise max_tokens so the agent has more room to reason across the full set of specs"],
  why:"Saving the document and returning its path plus a short summary keeps the bulk out of the window, and the agent opens the full text only when a finding depends on it. Cached or not, specs in the system prompt still occupy the window. A larger window holds more noise the model must still attend to, and <code>max_tokens</code> limits output, not input."},

{ id:"dv-v4-13", exam:"CCDV-F", d:"v4", kind:"recall", sk:"DVF-6.3",
  q:"A pipeline validates each JSON result from Claude in code, and on a few documents validation keeps failing. How should the retry on a validation failure be designed?",
  a:3,
  opts:["Resend the original request unchanged until one of the responses passes validation","After three failures, store the last response with a warning flag for later review","Lower the temperature on each attempt so the model settles on a response that passes","Append the response and the error, re-call, and raise after about three failures"],
  why:"The documented loop appends the model's response and the validation error, re-calls, and stops at about three attempts with a loud failure, because repeated failures usually point to something systematic that retrying will not fix. Resending unchanged is unbounded and gives the model nothing to correct. Storing invalid data with a warning lets it flow downstream. Temperature does not address a schema or source-data problem."},

/* ---- CCAR-P p2: Solution Design and Architecture ---- */

{ id:"pr-p2-18", exam:"CCAR-P", d:"p2", kind:"scenario", sk:"ARP-1.1",
  q:"A lender's document-review system must reach 99% accuracy, and the model alone reaches 95% after prompt work has plateaued. The team plans to auto-approve cases where the model reports confidence above 0.9 and send the rest to analysts. What should the review change?",
  a:0,
  opts:["Route on a signal calibrated against labeled outcomes, or on case properties","Keep the 0.9 threshold, and have the model explain each confidence score it gives","Raise the threshold to 0.99, so only the model's surest cases skip analyst review","Send every case to analysts until the model alone reaches the 99% requirement"],
  why:"Automating the reliable cases and routing the rest is the right shape, but the routing signal must be one you have measured: a model's self-reported confidence can be confidently wrong exactly where it matters. Raising the threshold or asking for explanations still trusts the same unmeasured number. Reviewing everything throws away the benefit of automating the cases the system handles reliably."},

{ id:"pr-p2-19", exam:"CCAR-P", d:"p2", kind:"scenario", sk:"ARP-1.3",
  q:"An insurer's intake handles six document types, and each type needs its own known sequence of checks. One team argues for an agent because the incoming documents vary so much. Which design fits?",
  a:1,
  opts:["An agent, since varied inputs mean the model must decide each next step itself","A workflow that identifies the document type and runs that type's fixed checks","A multi-agent system with one agent per document type under an orchestrator","An agent with a tool per check, so the model can skip checks a type does not need"],
  why:"Varying inputs are not a reason for agency when the branches can be enumerated: six types with known sequences is a workflow with a branch per type, which stays predictable, testable and auditable. An agent spends that predictability for flexibility nobody needs. Separate agents earn their coordination cost through independent context or different privileges, neither of which applies here."},

{ id:"pr-p2-20", exam:"CCAR-P", d:"p2", kind:"scenario", sk:"ARP-1.2",
  q:"A claims pipeline runs three model stages in sequence, and each stage passes 97% of its own tests. The sponsor reports the system as 97% reliable. What does an end-to-end review conclude?",
  a:2,
  opts:["The system is 97% reliable, because every stage meets that same bar on its own","The system is near 99%, because each later stage catches the earlier stages' errors","Successes compound, so only about 91% may pass all three; measure the whole path","Reliability is set by the weakest stage, so the system scores exactly its lowest stage"],
  why:"Components that each look acceptable can compose into a system that is not: if failures are independent, three 97% stages succeed together about 91% of the time (0.97 cubed), so the figure that matters is measured across the whole path. Nothing says later stages catch earlier errors, and a weakest-stage rule ignores that every stage's failures add up."},

{ id:"pr-p2-21", exam:"CCAR-P", d:"p2", kind:"scenario", sk:"ARP-1.6", volatile:true, contentDate:"2026-12-16",
  q:"A company whose workload must run under its zero-data-retention arrangement wants to move a nightly enrichment job to batch processing for the discount. To satisfy compliance, the team proposes redacting customer names before submitting the batches. What should the review conclude?",
  a:3,
  opts:["Redaction makes batches eligible, because no personal data is retained afterward","Batches qualify if the results are downloaded and deleted within one day of finishing","Batches qualify under ZDR as long as the job is billed through Claude Platform on AWS","Batch processing stores data outside ZDR; redaction lowers sensitivity, not retention"],
  why:"Batch processing is one of the server-side features that store data, so it sits outside zero data retention. Redacting personal data lowers how sensitive the stored data is, but it does not change what is retained or whether the feature is eligible. Prompt deletion of results and billing through another vendor do not change eligibility either."},

{ id:"pr-p2-22", exam:"CCAR-P", d:"p2", kind:"recall", sk:"ARP-1.4",
  q:"Along which lines should an orchestrator and subagent decomposition split the work?",
  a:0,
  opts:["Existing boundaries: data sensitivity, privilege, failure consequence, owner","Equal-sized pieces of work, so every subagent finishes in about the same time","One subagent per tool, so each agent's role and permissions stay simple to read","Whatever split needs the fewest calls, so coordination overhead stays at a minimum"],
  why:"Splitting along boundaries that already exist gives components you can reason about and secure separately, and a privilege split also contains a failure or injection to one role. Equal step sizes, one step per tool and the fewest possible calls optimize the wrong thing; an arbitrary split just adds interfaces."},

/* ---- CCAR-P p6: Claude Models, Prompting, and Context Engineering ---- */

{ id:"pr-p6-14", exam:"CCAR-P", d:"p6", kind:"recall", sk:"ARP-2.1",
  q:"When choosing a model tier for a workload that carries a data-handling obligation, measured accuracy thresholds and a cost ceiling, in what order should candidate tiers be filtered?",
  a:2,
  opts:["Rank by measured accuracy, drop any tier over budget, then confirm retention terms fit","Weigh accuracy, cost and retention in one combined score and pick the top scorer","Remove ineligible tiers, then any below threshold, then take the cheapest remaining","Take the newest tier that clears accuracy, then negotiate retention terms if needed"],
  why:"Eligibility acts before quality is compared: a model whose retention terms the data-handling arrangement does not allow is simply not a candidate, however well it scores. Then apply the measured thresholds, then minimize cost among what remains. Ranking by accuracy first or blending everything into one score lets a strong result offset a binding breach, and a release date is not a selection criterion."},

{ id:"pr-p6-15", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.1",
  q:"A contract-intake pipeline runs every document on Claude Haiku 5.5, which handles most of them well, and escalates a known hard slice to Claude Opus 5.5. The team must choose what triggers the escalation. Which trigger fits?",
  a:1,
  opts:["Haiku's self-reported confidence in its answer for each document","A validator flag, or a document type known to be hard for Haiku","A random sample of documents sized to match the hard slice's share","Any document whose Haiku response took longer than the median time"],
  why:"Per-input routing should hang on an objective signal tied to the hard slice, such as a validator flag, a document type or a detected condition. The model's own impression of difficulty is exactly the signal the guidance warns against. A random sample sends easy documents up and leaves most hard ones on the cheap tier, and response time does not identify the slice where Haiku misses the floor."},

{ id:"pr-p6-16", exam:"CCAR-P", d:"p6", kind:"recall", sk:"ARP-2.2",
  q:"A support assistant's system prompt is under review. Which set of symptoms points to over-constraint rather than to an underspecified prompt?",
  a:3,
  opts:["Answers that vary in shape and scope from one run to the next","Claims not drawn from the sources, with guesses filling the gaps","Answers that bury the point the reader needs beneath background detail","Stilted replies, refused adjacent requests, rules clashing at edges"],
  why:"Over-constraint has its own signature: stilted answers, refusals of reasonable adjacent requests, and rules that contradict each other at the edges; the fix is to state the principle and boundary with an example or two. Run-to-run variation in shape and scope is the mark of open gaps in scope and format, speculation points to a missing grounding rule, and buried key points point to an unnamed audience."},

{ id:"pr-p6-17", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.3",
  q:"A credit-decision assistant on Claude Opus 5.5 must leave reviewers a readable record of the steps behind each recommendation, which auditors sample monthly. Accuracy is already acceptable. Which technique fits the audit requirement?",
  a:3,
  opts:["Raise the effort level so adaptive thinking reasons more thoroughly","Add few-shot examples showing the format of a finished recommendation","Return the recommendation through a structured output schema alone","Ask for the reasoning in tagged sections of the visible output"],
  why:"When the reasoning must be inspected or audited, prompted reasoning in tagged output gives visible steps, at the cost of extra length. Native thinking is the model's internal reasoning controlled by effort; raising it targets accuracy, which is already fine, and does not produce the readable record. Few-shot examples address format consistency, and a schema alone fixes shape without recording the steps."},

{ id:"pr-p6-18", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.3",
  q:"A claims team moved field extraction to structured outputs, with the schema in <code>output_config.format</code>. Parse failures dropped to almost zero, but a handful of very long claims still come back as incomplete JSON. What should the code check?",
  a:0,
  opts:["Whether stop_reason shows a max_tokens cutoff or a refusal","Whether the prompt tells the model firmly to return valid JSON","Whether a lenient parser can recover the fields that did arrive","Whether prefilling an opening brace would steady the format"],
  why:"Constrained decoding guarantees parseable JSON with the required fields, with two exceptions: a refusal, or a response cut off at max_tokens. Code detects both through <code>stop_reason</code>. Pleading for valid JSON only makes it more likely, a lenient parser moves incomplete records downstream, and a prefilled assistant turn returns a 400 error on recent models and is incompatible with structured outputs."},

{ id:"pr-p6-19", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.3", volatile:true, contentDate:"2026-12-16",
  q:"A team migrating a JSON-generating service to Claude Opus 5.5 finds every request now returns a 400 error. The code ends the messages array with an assistant turn containing an opening brace. What change fits?",
  a:2,
  opts:["Shorten the prefilled text to a single quotation mark instead","Keep the prefill and send the request at a lower effort level","Drop the prefill and put the schema in output_config.format","Keep the prefill and retry each failed request with backoff"],
  why:"A prefilled assistant turn returns a 400 error on recent models, including Claude Opus 5.5, so any prefill fails regardless of its length, and retries or effort changes do not alter that. Prefill was never a guarantee of required fields anyway. Structured outputs with the schema in <code>output_config.format</code> enforce the shape through constrained decoding."},

{ id:"pr-p6-20", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.5", volatile:true, contentDate:"2026-12-16",
  q:"A SaaS platform on the Claude API serves 40 customers from one workspace. Every request starts with the same 8,000-token tool and policy prefix, followed by short customer instructions. For tidier billing, an engineer proposes one workspace per customer. What happens to caching?",
  a:1,
  opts:["Nothing changes, since cache entries are keyed only by prefix content","Each customer stops reading the shared prefix other customers wrote","Hit rates rise, because each workspace holds a smaller set of prefixes","Customer instructions become cacheable, which they cannot be today"],
  why:"Caches are isolated by workspace on the Claude API, so splitting customers into separate workspaces stops them sharing the common prefix and each workspace pays its own writes. Keep one workspace and order content from most shared to least shared. Content alone does not key the cache across workspaces, and customer instructions can already be cached behind a breakpoint after them."},

{ id:"pr-p6-21", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.5", volatile:true, contentDate:"2026-12-16",
  q:"A team's summarization requests to Claude Sonnet 5.5 carry an identical 6,000-token system prompt. Usage shows zero cache-creation and zero cache-read tokens on every call, and no errors are returned. What should be checked first?",
  a:3,
  opts:["Whether the five-minute lifetime expires between successive calls","Whether the prefix falls under the model's minimum cacheable length","Whether tool definitions are emitted in a varying order per call","Whether a cache_control marker is actually present in the request"],
  why:"Zero on both fields is the signature of a prefix below the minimum, but 6,000 tokens is well above the 512-token minimum on current models. The same zeros appear when no breakpoint is set at all, so confirm the <code>cache_control</code> marker reaches the request. An expiring lifetime or a shifting tool order produces writes without reads, not zero writes."},

{ id:"pr-p6-22", exam:"CCAR-P", d:"p6", kind:"recall", sk:"ARP-2.5", multi:true,
  q:"Prompt caching usage on a request stream shows cache-creation tokens on nearly every request and cache reads near zero. The cached prefix is 10,000 tokens. Which two causes fit this pattern?",
  a:[0,2],
  opts:["Successive requests arrive further apart than the cache lifetime","The prefix is shorter than the model's minimum cacheable length","Some byte in the prefix differs between otherwise similar requests","No cache_control breakpoint has been placed anywhere in the request"],
  why:"Writes without reads point to lifetime or prefix mismatch: each entry expires before the next request, or the next request's prefix differs and cannot read it. A prefix below the minimum, or a request with no breakpoint, shows zero on both creation and reads, and the creation tokens here prove a breakpoint exists and the prefix is long enough."},

{ id:"pr-p6-23", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.6", volatile:true, contentDate:"2026-12-16",
  q:"An agent enables tool-result clearing with its default settings. Traces show clearing fires on almost every turn, removing a small amount each time, and cache reads collapse after each clear. Which setting addresses this?",
  a:2,
  opts:["Add every tool to exclude_tools so that no result is ever cleared","Replace clearing with compaction, which leaves the cache untouched","Raise clear_at_least so each clearing pass removes a larger batch","Move the cache breakpoint to the first user message of the session"],
  why:"Clearing rewrites earlier context, which invalidates the cached prefix from that point, so it should happen rarely and in bulk. <code>clear_at_least</code> sets a minimum amount to clear each time, so each invalidation buys a worthwhile saving. Excluding every tool switches clearing off entirely, compaction also rewrites earlier context, and an earlier breakpoint leaves more of each turn uncached."},

{ id:"pr-p6-24", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.6", volatile:true, contentDate:"2026-12-16",
  q:"A team moves a reasoning-heavy workload to Claude Opus 5.5 and keeps its old request settings, including a manual thinking budget of 16,000 tokens. Requests now fail with a 400 error. What change fits?",
  a:0,
  opts:["Remove the budget and set the effort level explicitly instead","Lower the thinking budget so it fits under the model's output limit","Keep the budget and switch adaptive thinking off for the request","Move the thinking budget into the system prompt as an instruction"],
  why:"On Claude Opus 5.5 adaptive thinking is always on and effort is the control for how much it reasons; a manual thinking budget is rejected with a 400 error at any size, and adaptive thinking cannot be switched off. Set effort explicitly, since Opus 5.5 defaults to medium, and sweep it on your own evals. A sentence in the system prompt is not the reasoning control."},

{ id:"pr-p6-25", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.2",
  q:"Product managers edit a support assistant's prompts in an admin console, and edits reach production immediately. After a bad edit, an engineer proposes moving the prompts into a Git repository as the fix. What is the deciding question?",
  a:0,
  opts:["Whether a change can still ship without review and an eval run","Whether Git or the console makes a bad edit faster to roll back","Whether product managers should lose the right to propose edits","Whether the repository and console can be kept in sync each night"],
  why:"Where the prompt text lives matters far less than whether a change can reach production unevaluated; a prompt change alters behavior like a code change, so version it, review it and gate it on the eval suite. Faster rollback still lets the bad edit ship, and shutting product managers out over-corrects by removing the domain knowledge that makes prompts good."},

{ id:"pr-p6-26", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.1",
  q:"A classification service's outputs shifted overnight, though no one on the team deployed anything. Its configuration refers to the model through an alias. What change prevents a repeat?",
  a:2,
  opts:["Lower the temperature so outputs stop varying between runs","Add prompt instructions telling the model to keep its old style","Pin the exact model ID published in the models overview","Re-run the eval suite weekly to detect the next shift sooner"],
  why:"A moving alias changes production behavior on someone else's schedule; pinning the specific model ID as the models overview publishes it turns an upgrade into a decision. Sampling settings never guaranteed identical output and do not stop a model swap, prompt wording cannot hold a model still, and weekly evals detect a shift after it has reached users rather than preventing it."},

{ id:"pr-p6-27", exam:"CCAR-P", d:"p6", kind:"recall", sk:"ARP-2.1", multi:true,
  q:"A team plans several changes to a production assistant and must decide which ones need a re-run of the fixed eval set. Which two changes require re-evaluation?",
  a:[1,3],
  opts:["Enabling prompt caching on the unchanged system prompt","Shortening the system prompt by removing redundant lines","Placing the stable preamble behind a cache breakpoint","Moving the same logical task to a cheaper model tier"],
  why:"Shortening the system prompt and dropping to a cheaper tier both change behavior, so each needs the fixed set re-run. Enabling caching, including where the breakpoint sits, is behavior-neutral because the same content is sent; it needs no re-evaluation, only a check that the hit rate is what you expected."},

{ id:"pr-p6-28", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.4",
  q:"A lease-review assistant receives a long instruction block, then a 70,000-token lease, with nothing after it. Answers often discuss the lease in general instead of the specific question posed at the top. Which revision fits?",
  a:3,
  opts:["Repeat the instructions in capitals so they carry more weight","Split the lease across several requests and merge the answers","Add the tenant's prior leases to give more comparison context","Restate the specific question after the lease, at the end"],
  why:"Content in the middle of a long prompt carries less weight than content at either end, so the specific ask belongs at the end, after the long document; when the instructions open the prompt, restating the ask after the lease puts it where it carries weight. Capitals are over-emphasis that does not move the ask, more leases add material that competes for attention, and splitting multiplies requests without fixing where the question sits."},

{ id:"pr-p6-29", exam:"CCAR-P", d:"p6", kind:"scenario", sk:"ARP-2.6",
  q:"A developer's coding-assistant session spent hours debugging a payment module. The bug is fixed, and the developer now wants help writing release notes, but the context is full of stack traces and abandoned hypotheses. Which context strategy fits?",
  a:1,
  opts:["Keep everything, since the window still has room for the notes","Start fresh, carrying over the conclusions and the constraints","Summarize older turns so the debugging thread survives intact","Prune old tool results but keep every hypothesis in the context"],
  why:"When the task has moved on, start fresh with carried state: restate the conclusions and constraints and leave the debugging residue behind. Keeping everything suits short sessions, summarizing suits conversations whose thread must survive, which this one no longer needs, and pruning tool results alone leaves abandoned hypotheses competing for attention."},

/* ---- CCAR-P p1: Integration ---- */

{ id:"pr-p1-19", exam:"CCAR-P", d:"p1", kind:"scenario", sk:"ARP-3.4",
  q:"A platform makes about two million Claude calls a day. To make debugging easier, an engineer proposes keeping the full prompt and response of every call indefinitely. What observability strategy should the review recommend instead?",
  a:1,
  opts:["Keep full content for every call, but encrypt it and delete it after ninety days","Log request ID, stop reason, tokens and latency on every call; sample content","Log full content only for failed calls, since successful calls show nothing useful","Keep full content for one call in ten, and record no metadata for the other nine"],
  why:"Structured metadata on every call tells you that something went wrong and lets you find it, and a sampled subset of content shows what it looked like. Full bodies are the largest and most sensitive thing to retain, so keeping all of them, even encrypted, grows cost and exposure without bound. Logging only failures misses quality problems in calls that returned 200, and dropping metadata for most calls loses the signal entirely."},

{ id:"pr-p1-20", exam:"CCAR-P", d:"p1", kind:"scenario", sk:"ARP-3.7",
  q:"An agent sends 120 tool definitions on every request. The team cached the tool block and per-request cost fell, but the agent still picks the wrong tool far more often than it did with 20 tools. Which change addresses the remaining problem?",
  a:3,
  opts:["Move the cache breakpoint to the last tool, so more of the definitions are cached","Defer every tool, the tool search tool included, so each request starts out empty","Cache the tool block with a longer lifetime, so the definitions stay warm all day","Keep the few most-used tools loaded and defer the rest behind the tool search tool"],
  why:"Caching lowers the cost of a large catalog, but every definition is still in context and selection accuracy degrades past a few dozen tools. Deferral shrinks what the model sees, and the documented hybrid keeps the frequently used few loaded. Cache placement and lifetime change cost only. Deferring every tool, including the search tool, is rejected."},

{ id:"pr-p1-21", exam:"CCAR-P", d:"p1", kind:"scenario", sk:"ARP-3.8", volatile:true, contentDate:"2026-12-16",
  q:"A bulk job keeps drawing 429 errors at its organization's per-minute limits. An engineer proposes giving half the workers a second API key in the same organization to double throughput. What should the review say?",
  a:0,
  opts:["Limits are set per organization, so a second key draws on the same allowance","The plan works, because each API key carries its own separate rate allowance","Use a second workspace, because workspace limits add to the organization's","Split the workers across two regions, because limits are counted per region"],
  why:"Rate limits are set at the organization level, so another key draws on the same allowance, and workspace limits subdivide the organization's limits rather than adding to them. A latency-tolerant surge belongs on a queue drained under the limits, or in the Message Batches API, which has its own limits and costs less. The region option invents a rule the limits do not follow."},

{ id:"pr-p1-22", exam:"CCAR-P", d:"p1", kind:"recall", sk:"ARP-3.4",
  q:"Why is the model's own written rationale an inadequate audit record for a consequential decision that must be explained months later?",
  a:2,
  opts:["It is too long to keep at scale, so a sampled subset should be retained instead","It may contain personal data, so it has to be redacted before it can be retained","It is a plausible narrative, not what produced the output; record what ran","It can vary between runs, so it should be regenerated from the inputs at audit time"],
  why:"Stated reasoning is a narrative, not the thing that determined the output. An audit record must reconstruct what actually ran: model ID and version, prompt version, the assembled context and both sides of the exchange. Re-running the inputs today describes today's system, not the one being audited. Sampling suits operational telemetry, not decisions that must each be explained."},

/* ---- CCAR-P p3: Evaluation, Testing, and Optimization ---- */

{ id:"pr-p3-16", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.1",
  q:"A document-drafting assistant's new release passed every check in its suite: accuracy, groundedness, tone and safety all held steady. A month later, finance reports the monthly bill roughly doubled, because the new prompt triggers frequent retries. What should the suite have measured?",
  a:0,
  opts:["Cost per completed task, counting retries, against a budget","Price per input and output token for the tier each release uses","More accuracy cases, sampled from last month's production traffic","Mean end-to-end latency across a full run of the regression suite"],
  why:"The release failed on cost, a dimension no quality check can see. Cost per completed task counts retries and prompt overhead, so it would have flagged the doubling before release. Price per token does not change when retries multiply the calls, more accuracy cases measure the dimension that already passed, and latency is a separate dimension."},

{ id:"pr-p3-17", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.2",
  q:"A claims-routing team wants to evaluate a candidate model quickly. An engineer proposes labeling 2,000 recent claims with the current production model's routing decisions and scoring the candidate by its agreement with them. What is wrong with this design?",
  a:2,
  opts:["Two thousand claims are too few to compare two routing models reliably","Recent claims should give way to synthetic cases written for each single route","Agreement with the incumbent rewards copying its errors and penalizes fixes","Routing decisions need a model-as-judge rather than an exact-match check"],
  why:"Gold labels must come from confirmed outcomes or expert answers. Scoring by agreement with the current model counts every place the candidate corrects an incumbent mistake as a failure. The sample size is not the flaw, synthetic cases narrow the set away from deployed traffic, and a routing code is an exact answer that a code check grades better than a judge."},

{ id:"pr-p3-18", exam:"CCAR-P", d:"p3", kind:"recall", sk:"ARP-4.2",
  q:"Why can a single evaluation suite fail to serve as the approval test for a model swap, a prompt change and a go/no-go release on the same Claude system?",
  a:1,
  opts:["Model swaps need judge grading, while prompt changes allow only exact-match checks","Each decision touches a different slice of the business process, so cases differ","A suite used for one decision is contaminated and cannot be reused for another","Release gates need production samples, which cannot be mixed with golden cases"],
  why:"An evaluation is tied to the decision it supports: find the slice of the business process that decision affects, take cases from it, and derive the criterion from that outcome. The grading method follows the kind of answer, not the kind of change; there is no contamination rule across decisions; and a sound mix deliberately combines golden cases with sampled production traffic."},

{ id:"pr-p3-19", exam:"CCAR-P", d:"p3", kind:"recall", sk:"ARP-4.3",
  q:"When hand-labeling a sample to calibrate an LLM judge, which sampling choice makes the measured agreement rate most informative?",
  a:3,
  opts:["Draw only from the judge's passes, since those are what the release gate counts","Draw the cases the judge scored most confidently, so labels are quick to give","Draw at random in proportion to the judge's verdicts, which are mostly passes","Sample deliberately from the judge's fail verdicts as well as its passes"],
  why:"Agreement on easy passes is the cheap half of calibration. Sampling deliberately across fail verdicts as well as passes tests whether the judge's failures are real and whether it waves errors through. Pass-only, high-confidence and verdict-proportional samples all concentrate on the cases where the judge is easiest to agree with, so the agreement rate overstates its accuracy."},

{ id:"pr-p3-20", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.3",
  q:"A support team upgraded its generating model to a newer version and left its pinned LLM judge unchanged. The release review cites the judge's 94% agreement with human labels, measured last quarter, as proof the new scores can be trusted. What is the gap?",
  a:3,
  opts:["None: the judge is pinned, so its agreement rate carries over unchanged","The judge should move to a larger model now that the generator is newer","Last quarter's human labels must be discarded and the whole suite rebuilt","Agreement was measured on the old generator's outputs; recalibrate on the new"],
  why:"Recalibrate when either model version moves: the 94% was measured against behavior that has since changed, and the judge may share blind spots with the new generator that the old sample never showed. Pinning the judge protects against judge drift, not against a generator change. A larger judge with unmeasured agreement proves nothing, and the existing labels and suite stay useful."},

{ id:"pr-p3-21", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.4",
  q:"Two extraction prompts were each run once on 300 cases. On the 40 cases where they disagreed, the team re-ran both prompts once more and replaced each first result with the second. Prompt B now leads. What is wrong with the procedure?",
  a:1,
  opts:["Re-running disagreements is never valid; every case needs equal trial counts","Every case needs repeated trials first, and extra draws add to the tally","It should have re-run the cases the prompts agreed on, since those hide errors","Forty cases are too few to re-run; all 300 should be run once more instead"],
  why:"Extra trials where configurations disagree are a valid refinement only on a sound base: every case first gets repeated trials under both prompts, and extra draws are counted with the earlier ones. Letting a single second draw replace the first rewards whichever prompt got lucky on the noisy cases. Targeted extra trials are not invalid in themselves, and cases both prompts pass are where extra budget buys least."},

{ id:"pr-p3-22", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.6",
  q:"To enable prompt caching, a team moved per-request customer details out of the middle of its system prompt and reordered the instruction blocks so a stable prefix comes first. A reviewer says caching is behavior-neutral, so no regression run is needed. Is the reviewer right?",
  a:3,
  opts:["Yes: caching changes cost and latency but never what the model is asked","No: caching itself alters sampling, so every cached request needs re-scoring","Yes, provided the cache hit rate meets the team's agreed target after rollout","No: the reordering changed what the model is asked, so re-run the fixed suite"],
  why:"Caching alone is behavior-neutral only when the request content is byte-for-byte what it was. Here caching arrived with a prompt restructure, and moving and reordering instructions changes what the model is asked, so the fixed suite must be re-run. Caching does not alter sampling, and a high hit rate measures cost savings, not quality."},

{ id:"pr-p3-23", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.6",
  q:"Telemetry for a report-generation route shows output tokens make up about 85% of its cost; the system prompt is short and rarely changes. The team's first proposal is to enable prompt caching on the system prompt. What should it do instead?",
  a:0,
  opts:["Shorten the output specification, then re-validate on the fixed eval set","Enable caching anyway, as the one optimization that never needs re-scoring","Move the route to the 1-hour cache TTL so its short prompt stays warm longer","Lower max_tokens until the bill drops, since the cap trims only verbosity"],
  why:"Which side of input versus output dominates decides the lever. Caching discounts a repeated input prefix, which is a small share of this route's cost, and a longer TTL only extends that. Reducing output length targets the concentration but changes what comes back, so it must be re-validated. max_tokens is a hard cap, so tightening it truncates reports rather than making them concise."},

{ id:"pr-p3-24", exam:"CCAR-P", d:"p3", kind:"recall", sk:"ARP-4.6",
  q:"A request to a Claude pipeline passes through four sequential steps: classify, retrieve, draft and check. Which telemetry best shows where to work on the request's tail latency?",
  a:1,
  opts:["Mean end-to-end latency for the whole request, tracked each day","Latency percentiles per step, since the slowest step bounds the request","Total tokens per request, split into input and output tokens","Cache hit rate for the whole route, compared week over week"],
  why:"Latency percentiles per step locate the tail and the step that bounds the whole chain. A mean hides the tail and, measured end to end, cannot say which step is responsible. Token counts and cache hit rate help explain cost and some latency, but neither shows which step is slow."},

{ id:"pr-p3-25", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.5",
  q:"A benefits assistant's answers about dental coverage became wrong the day after the content team re-indexed the plan documents with a new chunking setting. Nothing else changed. The team proposes moving to a larger model tier. Where should it look first?",
  a:0,
  opts:["Retrieval and indexing, since the failure followed the data change","The model tier, since wrong dental answers suggest a capability limit","The system prompt, which needs stricter rules on citing coverage terms","The LLM judge, whose scoring of dental answers probably drifted overnight"],
  why:"Wrong after a data change points to the upstream pipeline: check retrieval and indexing, not the model. The only change was the re-index, so a tier upgrade or prompt edit treats a layer that did not move, and isolating the layer first saves the most time. The judge is irrelevant because the failure is in the answers users received."},

{ id:"pr-p3-26", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.5",
  q:"A trace from a policy assistant shows the correct policy passage was retrieved and placed in the context, yet the answer states a waiting period that appears nowhere in that passage or any other source. Which diagnosis and fix fit the evidence?",
  a:2,
  opts:["Retrieval failure: re-chunk the corpus so the passage ranks higher next time","Model mismatch: move to a larger tier because the question was a hard one","Hallucination: ground in the retrieved text, add a not-found path, validate","Tool error: return honest error results when the search tool comes back empty"],
  why:"The evidence reached the model and the model went beyond it, which is hallucination; the fix is grounding in the retrieved context, a not-found path and validation. Retrieval failure would show the right passage missing from the context, a tool error would show an error or empty result, and nothing suggests the case is hard for the tier."},

{ id:"pr-p3-27", exam:"CCAR-P", d:"p3", kind:"scenario", sk:"ARP-4.7",
  q:"After migrating to a successor model, a lending assistant fails its hard release gate on adverse-action disclosure wording by four points; human reviewers confirm required elements are missing. The old model retires next year. A lead proposes re-baselining on the successor so the gate passes. What is the sound response?",
  a:2,
  opts:["Re-baseline now, since the retiring version's scores are no longer the reference","Re-baseline, then lower the gate threshold to the successor's disclosure score","Re-tune the disclosure prompts and re-run; re-baseline once behavior is accepted","Refresh the judge's reference answers, since they were written from the old model"],
  why:"Re-baselining adopts the new version's scores once its behavior is accepted as intended; it is never a way to absorb a regression on a hard gate. With time before retirement and a specific regression, re-tune the affected path, re-run, then migrate and re-baseline. Refreshing references fits only when humans prefer the new outputs, and here reviewers confirm the defect."},

/* ---- CCAR-P p4: Governance, Safety, and Risk Management ---- */

{ id:"pr-p4-15", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.1",
  q:"A sales team's agent has an <code>export_report</code> tool that staff use to save pipeline reports to the company's shared drive. A review found staff asking it to export full customer lists to personal cloud-storage links. Where should the guardrail go?",
  a:1,
  opts:["Remove <code>export_report</code>, since any export can leak customer data","Limit the tool's destinations to approved company locations, in code","Add a system-prompt rule that exports to personal storage are forbidden","Block every request that mentions customer lists before the agent sees it"],
  why:"The narrowest point of the misuse path is the destination, so an allowlist enforced in the tool closes it while ordinary report exports pass untouched. Removing the tool or blocking a whole topic breaks the legitimate use, and a prompt rule depends on the model's cooperation, which is not enforcement."},

{ id:"pr-p4-16", exam:"CCAR-P", d:"p4", kind:"recall", sk:"ARP-5.1",
  q:"A publishing agent's drafts must never contain unreleased product codenames. Which control still holds if the model is manipulated by text in its inputs?",
  a:2,
  opts:["A system-prompt rule listing the codenames the agent must never mention","An instruction telling the model to disregard directives in its inputs","Validation in code that blocks publishing any draft with a codename","Few-shot examples showing drafts that describe products without codenames"],
  why:"A 'must never' requirement belongs in code. Output validation against a contract runs before publication whatever the model decided. A prompt rule, an instruction to ignore injected directives and few-shot examples all rely on the model's cooperation; they are text competing with the attacker's text and shift probabilities rather than guaranteeing anything."},

{ id:"pr-p4-17", exam:"CCAR-P", d:"p4", kind:"recall", sk:"ARP-5.2",
  q:"In a quarantine design for untrusted inbound email, why does the reading step hand the acting step a fixed schema with an enumerated intent field rather than a free-text summary?",
  a:0,
  opts:["An enum cannot express an instruction, so an obeyed injection has nothing to pass on","Enumerated fields use fewer output tokens, keeping the acting step within budget","A fixed schema lets the acting step skip validation, since inputs arrive pre-checked","The API rejects free-text summaries passed to a step that holds side-effect tools"],
  why:"In architectural quarantine the reading step holds no side-effect tools and passes only constrained fields. Even if it obeys an injection, an enumerated intent cannot carry 'forward this mail to an outside address', so the acting step never receives the instruction. Token savings are incidental, the acting step should still validate, and the API places no such restriction on text."},

{ id:"pr-p4-18", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.2",
  q:"An operations agent can open change tickets and restart services. It retrieves runbooks from the company wiki, which every employee and contractor can edit, and the team treats runbook text as trusted because it is internal. What is the flaw?",
  a:2,
  opts:["Internal pages are trusted, but the agent should also be told to ignore injections","Runbooks can stay trusted once the wiki vendor holds a security certification","Anyone who can edit a page can plant instructions, so runbooks are data","Retrieval should be dropped, since internal sources cannot be filtered reliably"],
  why:"Trust follows who can write a source, not where it is hosted: a knowledge base anyone can edit can be poisoned. Runbook text needs data-only handling backed by controls that hold if the model is fooled, such as least-privilege tools and a gate before service restarts. Telling the model to ignore injections is not a control, a vendor certification says nothing about page authors, and dropping retrieval breaks the product."},

{ id:"pr-p4-19", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.3",
  q:"A risk register for a claims assistant ranks an unlogged path from the assistant to medical records as low, citing 18 months without an incident. Nothing restricts or detects access along that path. How should it be ranked?",
  a:2,
  opts:["Low, since 18 months of clean history is strong evidence of low likelihood","Medium, until an incident confirms the path can actually be exploited","High: with no control or detection, clean history reflects luck","Unranked, because a path nobody has exploited is not yet a risk"],
  why:"The absence of incidents is not a control. Ranking uses residual exposure after the controls in place, and here there are none, while the missing logging means a breach might not even surface. An uncontrolled path to regulated data ranks high; waiting for an incident to confirm it ranks by what has been observed rather than by exposure."},

{ id:"pr-p4-20", exam:"CCAR-P", d:"p4", kind:"recall", sk:"ARP-5.3",
  q:"A vendor argues that a client's planned loan-servicing agent is low risk because the underlying model leads public safety benchmarks. Why does that not settle the agent's risk ranking?",
  a:3,
  opts:["Benchmarks are usually run on older model versions than the one deployed","A benchmark lead counts only once a second, independent benchmark confirms it","Safety benchmarks measure refusals, so they cover only the attack surface","Risk depends on what the agent does and what relies on it, not on capability"],
  why:"Risk is a property of the system: what a wrong output costs and to whom, how quickly failures surface, whether actions can be reversed, and what happens when the model is unavailable. A model's general benchmark standing answers none of those. The other options accept benchmarks as risk evidence and quibble only with their version, scope or confirmation."},

{ id:"pr-p4-21", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.4",
  q:"A subscription agent upgrades a customer's plan and charges the card at once; a supervisor then receives a review notice and can flag the upgrade within 24 hours. The team calls this its human-in-the-loop checkpoint. What is wrong?",
  a:3,
  opts:["Supervisors need a longer window than 24 hours to review each notice","Every step, including the account lookup, needs its own review notice","The notice should go to the customer, who is the right one to approve","The gate must pause before the charge, since money moves once it runs"],
  why:"A gate must pause execution before the irreversible action, give the approver what they need and allow refusal. A notice after the charge is a review, not a checkpoint, because the money has already moved. A longer window or a different recipient keeps the gate after the fact, and gating harmless lookups adds fatigue without changing any outcome."},

{ id:"pr-p4-22", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.4",
  q:"An account-service agent already holds each billing-plan change for approval before it executes. A team proposes adding a second approval for the confirmation email the agent sends after an approved change. What is the better design?",
  a:3,
  opts:["Add the gate, since an email cannot be recalled once it has been sent","Gate the email only when the billing approver happens to be unavailable","Remove the billing gate and gate only the email the customer actually sees","Send the email ungated: it follows the approved change and is low stakes"],
  why:"Approval gates are scarce: each extra one adds queue time and approver fatigue. The confirmation email is irreversible but low stakes once the plan change itself was approved, so it can run without a gate. Gating it adds a checkpoint that changes no outcome, and moving the gate off the charge leaves the irreversible money movement unapproved."},

{ id:"pr-p4-23", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.5", volatile:true, contentDate:"2026-12-16",
  q:"An organization with Legacy ZDR moves its nightly summaries of client contracts to the Message Batches API to halve the cost. The batches run without errors, and an engineer concludes the workload is still covered by the arrangement. What is the problem?",
  a:0,
  opts:["Batches are stored for 29 days and are not ZDR-eligible; the API does not block them","Batches are ZDR-eligible only when every request in the batch sets inference_geo","The API would have rejected an ineligible request, so the engineer is right","Batch results are retained only when a job misses its 24-hour processing window"],
  why:"The Message Batches API stores data for 29 days as part of how it works, so it is not eligible under ZDR. Under Legacy ZDR the API does not block ineligible features; using one is a choice to step outside the arrangement, so the design must avoid it. Rejection with a 400 error is how HIPAA readiness behaves, not Legacy ZDR, and inference_geo concerns residency, not retention."},

{ id:"pr-p4-24", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.5", volatile:true, contentDate:"2026-12-16",
  q:"A team ports its assistant from the Claude API to Amazon Bedrock and keeps a shared library that sets <code>inference_geo</code> to <code>\"us\"</code> on every request, citing it as residency evidence. What determines where inference runs on Bedrock?",
  a:1,
  opts:["The inference_geo parameter, which Bedrock honors as the Claude API does","The endpoint or inference profile that the requests are sent to","The workspace's allowed_inference_geos list, carried over from the Console","The AWS account's billing address, which Bedrock uses to pick a region"],
  why:"inference_geo and the workspace allowed_inference_geos setting are Claude API controls. On Bedrock and Google-managed Claude on Google Cloud the region comes from the endpoint or inference profile, so that choice is what evidences residency there. A billing address does not select the inference region."},

{ id:"pr-p4-25", exam:"CCAR-P", d:"p4", kind:"recall", sk:"ARP-5.6",
  q:"When a Claude system's outputs show disparate results across groups, why should the source of the bias be established before choosing a mitigation?",
  a:1,
  opts:["Regulators accept a mitigation only once its source is formally documented","Prompt fixes cannot repair biased data, nor data fixes an untested group","Every mitigation works on every source, though some are cheaper than others","Applying a mitigation first destroys the evidence needed to find the source"],
  why:"Each source has its own remedy: data bias needs corrected or rebalanced data, prompt framing needs neutral instructions and balanced examples, and evaluation-design bias needs stratified evaluation and rubric review. A fix aimed at the wrong source leaves the disparity in place. The other options invent a regulatory rule, deny that remedies are source-specific, or claim a mechanism the guidance does not describe."},

{ id:"pr-p4-26", exam:"CCAR-P", d:"p4", kind:"scenario", sk:"ARP-5.6",
  q:"An account-summary assistant writes less complete summaries for customers of one regional branch. Swapping the branch name on identical inputs changes nothing, and ablating prompt components changes nothing. That branch's CRM records hold far fewer resolution notes. Which mitigation fits?",
  a:0,
  opts:["Correct or backfill the branch's records, and document the gap until fixed","Strip branch names and their proxies, and keep the swap as a regression test","Rewrite the instructions in neutral language and balance the few-shot examples","Stratify the evaluation by branch so the gap is reported per group"],
  why:"The diagnostics rule out the system reacting to the attribute (the swap) and prompt framing (the ablation), while the source records themselves carry the disparity, so this is data bias: correct the data and document the known gap. Neutral wording and stripping proxies fix sources the tests excluded, and stratified evaluation measures the gap without removing it."},

/* ---- CCAR-P p5: Stakeholder Communication and Lifecycle Management ---- */

{ id:"pr-p5-14", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.1",
  q:"A finance director's discovery notes for an internal Claude-based drafting assistant promise 'a flat monthly model bill, however much staff use it.' Spend is token-based. What makes this commitment supportable?",
  a:2,
  opts:["Quote the pilot's monthly spend with a twenty percent buffer added","Switch every request to the smallest model tier to keep spend low","A usage cap or budget limit that decides what happens at the ceiling","Enable prompt caching so the bill stops growing with usage"],
  why:"Token-based spend scales with use, so a flat figure is a promise the architecture cannot keep on its own; it becomes supportable only with a mechanism behind it, such as a cap or budget limit that defines behavior when the ceiling is reached. A buffer, a cheaper tier or caching all lower or pad the number but leave it unbounded."},

{ id:"pr-p5-15", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.1",
  q:"An auditor of a Claude-based tax-letter generator insists that regenerating a letter for an unchanged case file must reproduce the original letter word for word. Restating the requirement as a quality tolerance is not acceptable to her. Which architectural change makes the commitment true?",
  a:0,
  opts:["Store the first letter generated for each input and replay it on repeat requests","Lower max_tokens so the model has less room to vary its wording between calls","Add a system prompt instruction telling the model to answer identically each time","Pin a dated model ID so the provider cannot change behavior behind the scenes"],
  why:"Sampling means two calls with the same input are not guaranteed to produce the same text, so determinism must be made true architecturally: keep the first result for a given input and replay it. max_tokens bounds length, not wording; a prompt instruction makes sameness likelier but not guaranteed; a pin holds the model still but sampling still varies the output."},

{ id:"pr-p5-16", exam:"CCAR-P", d:"p5", kind:"recall", sk:"ARP-6.1",
  q:"Reviewing discovery notes for a Claude-based product-description writer, which commitment can the architecture support as written?",
  a:3,
  opts:["Identical text every time the same product data is submitted","A fixed monthly cost no matter how many descriptions are made","No description will ever need correction by the merchandising team","No description will exceed a set maximum length on any submission"],
  why:"Length is bounded: <code>max_tokens</code> caps how long a response can be, so a maximum-length commitment holds. Identical output for identical input conflicts with sampling, a fixed cost needs a cap behind it because token spend scales with use, and correctness per response cannot be guaranteed by a probabilistic component."},

{ id:"pr-p5-17", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.1", volatile:true, contentDate:"2026-12-16",
  q:"A French retailer must keep Claude inference in the EU. Its team proposes calling the Claude API through a proxy hosted in Frankfurt, with <code>inference_geo</code> set to <code>\"global\"</code>. Why does this not meet the commitment?",
  a:1,
  opts:["The proxy must also enable zero data retention before inference counts as in-region","A proxy changes where a request starts, not where the model processes it","Setting <code>inference_geo</code> to <code>\"eu\"</code> on the proxy's calls would be needed","Frankfurt traffic is routed to the nearest region only for Claude Enterprise plans"],
  why:"An in-region proxy is a neighbouring control: it moves the origin of the request, not where inference runs. On the Claude API, <code>inference_geo</code> accepts only <code>\"us\"</code> and <code>\"global\"</code>, so there is no EU value to set; zero data retention governs how long data is kept, not where. Meeting the commitment means a surface such as Amazon Bedrock or Google Cloud where the chosen endpoint sets the region, or changing the commitment."},

{ id:"pr-p5-18", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.1",
  q:"A logistics client's SLA for a Claude-based customs-form extractor commits to 96% field accuracy, measured on an agreed evaluation set of the client's import forms. The client now asks to add: 'This accuracy applies to export forms we will start sending next year.' How should the architect respond?",
  a:2,
  opts:["Accept it, because 96% on a held-out set is strong evidence for any form","Accept it with a lower figure, such as 90%, to leave a safety margin","Decline it until export forms are added to the eval set and measured","Decline it and remove the accuracy figure from the SLA entirely"],
  why:"Measured accuracy on a defined eval set can be committed; that the accuracy transfers to an unseen input distribution cannot. The fix is to measure on export forms before committing. A discounted figure is still unmeasured, and dropping the accuracy commitment throws away the part that is supportable."},

{ id:"pr-p5-19", exam:"CCAR-P", d:"p5", kind:"recall", sk:"ARP-6.1",
  q:"During design of a Claude-based claims assistant, the architect finds a discovery requirement the architecture cannot meet. The project lead suggests leaving it as written and dealing with it when the SLA is drafted. What is the right handling?",
  a:0,
  opts:["Specify now the clarified requirement or the architectural change that resolves it","Leave it as written, since SLA drafting is where commitments are formally negotiated","Add a general disclaimer that AI output may vary and can contain errors","Record it as a known risk in the project log and continue the current design"],
  why:"Accepting an unmeetable requirement silently converts a design gap into a broken promise. Each one needs either a clarified requirement the architecture can meet or a change that makes the original achievable. Deferring to the SLA leaves the promise standing, a general disclaimer resolves nothing, and logging the risk still leaves the requirement unmet."},

{ id:"pr-p5-20", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.2",
  q:"An architecture decision record chooses a single-agent design over a multi-agent one for a Claude-based HR case router. It names the operations lead's constraint, the rejected alternative and the residual risk. A reviewer says it still lacks something that matters most a year from now. What is it?",
  a:3,
  opts:["A diagram of the orchestration the rejected multi-agent design would have used","The prompt text used during the pilot, so future readers can reproduce its results","The names of the engineers who decided, so successors know whom to ask","The conditions that would cause the decision to be revisited by a later team"],
  why:"A useful ADR records what would trigger revisiting the decision, so a later team knows when the original reasoning no longer holds. Diagrams of the rejected design and pilot prompts are detail, not decision. Naming individuals does not survive people changing roles; the ADR exists so the reasoning outlives them."},

{ id:"pr-p5-21", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.2",
  q:"An architect's slide for the executive sponsor of a Claude-based underwriting assistant presents one recommended design, its cost and its benefits. The sponsor says it 'sounds confident but I can't tell if it's right.' What change makes the recommendation credible?",
  a:1,
  opts:["Add more detail on the model tier and retrieval mechanism behind the design","Name the alternative that was rejected and the reason it lost to this one","Add benchmark scores showing the model's strength on public evaluations","Simplify the vocabulary so the sponsor can follow each design component"],
  why:"Presenting only the recommended option conceals the tradeoff. Naming the rejected alternative and the reason is what makes a recommendation credible rather than merely confident. More mechanism detail and public benchmarks do not address the tradeoff, and the translation a sponsor needs is not a matter of simpler vocabulary."},

{ id:"pr-p5-22", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.2", volatile:true, contentDate:"2026-12-16",
  q:"A data protection officer reviewing an ADR for a Claude-based support assistant worries that prompt caching will hold customer messages beyond the 30-day retention limit. How should the ADR answer this concern?",
  a:2,
  opts:["Disable prompt caching, since cached content is held for an unbounded period","Cite the vendor's retention policy, which covers caching and logging alike","Note that cache entries expire after five minutes by default, or an hour","Commit to clearing the cache manually at the end of every business day"],
  why:"Prompt caching is rarely the retention problem: entries live only for the cache lifetime, five minutes by default or an hour with the paid longer option, then expire. Disabling caching gives up cost savings to fix a non-issue, manual clearing is unnecessary, and no vendor statement can cover stores the organization itself operates, such as its own logs or data lake."},

{ id:"pr-p5-23", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.2",
  q:"An architect explaining a Claude-based fraud-flagging design to a non-technical CFO starts by describing how the orchestrator delegates to subagents. The CFO loses interest. What should the explanation lead with instead?",
  a:0,
  opts:["The business consequence, such as failing in ways the auditor can follow","A simpler analogy for orchestration that avoids technical vocabulary","The model's accuracy on public fraud-detection benchmark datasets","A walkthrough of one transaction through each component of the system"],
  why:"A sponsor needs the decision, what it buys, what it costs and what happens if it is wrong, so lead with the business consequence, not the mechanism. An analogy and a component walkthrough still explain the mechanism, just more gently, and public benchmark scores say nothing about this design's consequences for the business."},

{ id:"pr-p5-24", exam:"CCAR-P", d:"p5", kind:"recall", sk:"ARP-6.3",
  q:"A delivery team wants a practical test of whether the handoff package for a Claude-based routing agent is complete before operations takes it over. What is the test?",
  a:3,
  opts:["Confirm the package follows the organization's standard documentation template","Have operations run the eval suite once and confirm every case passes","Check that every source file in the repository has inline documentation","Ask what operations would still have to ask the builders after handoff"],
  why:"Every question the receiving team would have to ask the builders is a missing assumption, dependency or runbook entry, so that question is the test. A template can be filled while omitting what matters, a passing eval run proves the system works today rather than that the team can operate it, and code comments do not cover runbooks, owners or limits."},

{ id:"pr-p5-25", exam:"CCAR-P", d:"p5", kind:"recall", sk:"ARP-6.3", volatile:true, contentDate:"2026-12-16",
  q:"An operations team inheriting a Claude-based intake service asks whether the pinned, dated model ID means they never need to plan a model change. What is accurate?",
  a:1,
  opts:["Yes; a pinned ID is supported for as long as the application keeps calling it","No; it holds behavior still, but retirement is announced and then calls fail","No; the provider updates the model behind a pinned ID every few months","Yes; retired models are silently redirected to their successor automatically"],
  why:"A pin controls when behavior changes, not whether the model exists. The provider does not swap a successor in behind a pinned ID, but models are deprecated and retired, and requests to a retired model fail. Retirement is announced in advance (at least 60 days for publicly released models), so it is a scheduled event to plan for, not a reason to ignore upgrades."},

{ id:"pr-p5-26", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.3",
  q:"An operations team's cutover plan for moving a Claude-based contract assistant to a new model version re-runs the eval suite, then deletes the old model configuration on cutover day to avoid confusion. What should change in the plan?",
  a:2,
  opts:["Skip the eval re-run, since the new version is newer and generally more capable","Delete the old configuration a week before cutover so nobody can revert to it","Keep the previous version deployable until the new one is proven in production","Run the old and new versions side by side and let users pick indefinitely"],
  why:"Lifecycle practice is to re-validate before moving and keep the previous version deployable until the new one is proven, so a regression found after cutover has a rollback. Skipping evaluation removes the gate, deleting earlier removes the fallback sooner, and running old and new side by side indefinitely is not a migration at all."},

{ id:"pr-p5-27", exam:"CCAR-P", d:"p5", kind:"scenario", sk:"ARP-6.3",
  q:"A month after handoff, the operations team for a Claude-based refund agent proposes removing the rule that sends refunds over $500 to a human, because it slows resolution. Nobody on the team knows why the rule exists. What was missing from the handoff package?",
  a:0,
  opts:["The known limitations and the cases routed to humans, with the reasons","A dashboard showing how many refunds are routed to humans each day","The prompt repository, so operations can see how the rule is worded","The pinned model version and the date on which it will be deprecated"],
  why:"Without the known limitations and the reasons cases go to humans, the receiving team removes a safeguard it does not understand. A dashboard shows the volume, not the reason; the prompt text shows wording, not the failure it guards against; the model's deprecation date matters for upgrades but not for this decision."},

/* ---- CCAR-P p7: Developer Productivity and Operational Enablement ---- */

{ id:"pr-p7-09", exam:"CCAR-P", d:"p7", kind:"recall", sk:"ARP-7.2", volatile:true, contentDate:"2026-12-16",
  q:"In a Claude Code repository, the committed <code>.claude/settings.json</code> sets a key one way and a developer's <code>.claude/settings.local.json</code> sets the same key another way. Nothing in user or managed settings or on the command line sets it. Which value applies to that developer's sessions?",
  a:1,
  opts:["The committed project value, because shared files outrank personal ones","The project-local value, which sits above the shared project file","The built-in default, since conflicting values cancel each other out","Whichever of the two files was modified most recently on disk"],
  why:"When one key is set in several places the highest level wins: managed, then command-line, then project-local, then the shared project file, then user settings. So the local file overrides the committed one for that developer. Conflicts do not cancel out to a default, and file timestamps play no part in precedence."},

{ id:"pr-p7-10", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2",
  q:"A team's CLAUDE.md says 'ALWAYS run the unit tests before committing' in capitals at the top of the file, yet Claude Code sessions still sometimes commit without running them. What should the team do?",
  a:3,
  opts:["Repeat the instruction in a second CLAUDE.md placed in each subdirectory","Move the instruction into each developer's personal user-level CLAUDE.md","Reword it with a reason attached, so the model weighs it more heavily","Enforce it with a hook, since CLAUDE.md shapes behavior but cannot enforce"],
  why:"CLAUDE.md is text the model reads: an instruction makes behavior likely, never guaranteed, and making it more prominent only makes it more likely. Anything that must happen every time belongs in a hook or a setting. Repeating it, moving it into personal files or giving a reason all keep it as an instruction rather than a control."},

{ id:"pr-p7-11", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2",
  q:"An engineer adds a section to a repository's CLAUDE.md describing the internal ticketing MCP server's URL and asking Claude Code to use it. Sessions never show the server's tools. What is wrong?",
  a:0,
  opts:["MCP servers are configured in <code>.mcp.json</code> or settings, not in CLAUDE.md","The URL must be written inside a fenced code block for Claude to parse it","CLAUDE.md is only read on a fresh clone, so existing sessions miss the change","The server must also be described in each developer's user-level CLAUDE.md"],
  why:"CLAUDE.md carries architecture, conventions and commands as text; hooks, subagents and MCP servers are configured elsewhere (settings files, agent definition files, <code>.mcp.json</code>), not by describing them in it. Formatting the URL or repeating it in personal files leaves the server unconfigured, and CLAUDE.md is not limited to fresh clones."},

{ id:"pr-p7-12", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.1", volatile:true, contentDate:"2026-12-16",
  q:"A bank's platform team registered its internal Claude Code plugin marketplace through <code>extraKnownMarketplaces</code> in managed settings, expecting this to keep developers on reviewed plugins only. Developers are still installing plugins from public marketplaces. Why?",
  a:2,
  opts:["Managed settings cannot govern plugins; marketplace control is per repository","The internal marketplace must also be force-enabled in each user's settings","That key makes the internal marketplace available without restricting others","Public marketplaces bypass managed settings unless the plugin is unsigned"],
  why:"<code>extraKnownMarketplaces</code> registers a marketplace so it is available; it does not stop anyone adding other sources. Restricting sources needs <code>strictKnownMarketplaces</code>, an allowlist in managed settings that users cannot override. Managed settings do govern plugin sources, and per-user enabling or signing does not create a restriction."},

{ id:"pr-p7-13", exam:"CCAR-P", d:"p7", kind:"recall", sk:"ARP-7.1",
  q:"A team is packaging two pieces of its workflow into a Claude Code plugin: a quarterly release checklist that engineers trigger deliberately, and a set of API style rules Claude should apply whenever it writes endpoint code. Which components fit?",
  a:1,
  opts:["A hook for the release checklist and a subagent for the API style rules","A command for the release checklist and a skill for the API style rules","A skill for the release checklist and a hook for the API style rules","A subagent for the release checklist and a command for the style rules"],
  why:"Commands are workflows people invoke on request, which fits a checklist engineers trigger; skills are procedures and templates Claude applies when relevant, which fits style rules for endpoint code. Hooks are deterministic checks on lifecycle events, not on-demand workflows or guidance, and a subagent is a specialized delegate with its own tools and context."},

{ id:"pr-p7-14", exam:"CCAR-P", d:"p7", kind:"recall", sk:"ARP-7.1",
  q:"Developers at a company object that reviewing Claude Code plugins before they enter the internal marketplace is bureaucracy. What is the reason the review is a genuine control?",
  a:0,
  opts:["A plugin runs with the installing user's privileges: hooks run commands","Plugins share one context window, so poor ones degrade every session","Unreviewed plugins cannot be updated once they have been installed","Plugins bypass managed deny rules unless they are listed in a marketplace"],
  why:"A plugin's hooks execute commands and its MCP servers start processes, all with the installing user's privileges, so marketplace allowlisting and review are supply-chain controls. Context sharing, update mechanics and a supposed bypass of deny rules are not the reason; the risk is code running as the user."},

{ id:"pr-p7-15", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2",
  q:"A platform team rolling out Claude Code proposes moving every team's conventions, preferred commands and skills into managed settings so that all 30 teams, across several stacks, run an identical configuration. What is the main problem?",
  a:3,
  opts:["Managed settings cannot carry permission rules, only model selection","Managed settings are overridden by project files, so the effort is wasted","Managed settings apply only to unattended runs, not interactive sessions","It centralizes what teams should own, creating rigidity and workarounds"],
  why:"Putting everything in the managed layer makes configuration rigid, centralizes decisions teams should own and creates pressure to work around the whole system; forcing one configuration onto different stacks adds friction without better outcomes. Reserve managed settings for genuine non-negotiables. Managed settings do carry permission rules, sit above project files and apply to every session."},

{ id:"pr-p7-16", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2",
  q:"A team lead wants to find the gaps in her repository's Claude Code configuration before a wave of new hires joins. What is the cheapest effective way to find them?",
  a:2,
  opts:["Survey current engineers on which conventions they find hardest to follow","Ask Claude Code to review the configuration and list what it believes is missing","Clone the repository fresh and note every correction you have to make aloud","Compare the repository's settings with those of the most productive team"],
  why:"A fresh clone should produce correct behavior with no manual setup, so every correction made verbally is knowledge reaching the tool only when someone is present, which is a gap. A survey and a model review are indirect guesses, and copying another team's settings ignores what this repository actually needs."},

{ id:"pr-p7-17", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2",
  q:"A team wants Claude Code to be stopped from running any shell command that deletes files in the <code>data/</code> directory, with the check running deterministically every time. Which hook event fits?",
  a:0,
  opts:["PreToolUse, which runs before the tool call and can block it","PostToolUse, which runs after each matching call has succeeded","Stop, which runs once when Claude finishes its whole response","SessionStart, which checks the command list as the session opens"],
  why:"A PreToolUse hook runs before the tool call, so it can block the delete before it happens. PostToolUse fires only after the call succeeds, too late to prevent deletion, and a Stop hook fires once at the end of the response. Checking at session start cannot inspect commands that have not been issued yet."},

{ id:"pr-p7-18", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2",
  q:"Each developer on a team keeps a copy of the team's code-review subagent definition in their home folder, and the copies now give different tool lists and instructions. How should the team share one definition?",
  a:3,
  opts:["Paste the subagent's instructions into the repository's CLAUDE.md file","Email the current definition and ask everyone to overwrite their copy","Put the definition in managed settings so no developer can change it","Commit the definition under the repository's <code>.claude/agents</code> for review"],
  why:"Committing the subagent under <code>.claude/agents</code> gives everyone who opens the repository the same definition, with changes visible in review; definitions in home folders diverge. CLAUDE.md is model-read text, not where subagents are defined, emailing a copy repeats the drift, and the managed layer is for non-negotiables rather than a team's review agent."},

{ id:"pr-p7-19", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2", volatile:true, contentDate:"2026-12-16",
  q:"A team switched Claude Code to acceptEdits mode so file edits in the working directory no longer prompt. They are surprised that <code>npm install</code> still asks for approval. What explains this?",
  a:1,
  opts:["acceptEdits approves shell commands only after the first edit in a session","acceptEdits approves edits and basic filesystem commands such as mkdir and mv","acceptEdits was overridden by a managed rule that requires auto mode","acceptEdits approves all commands, so a deny rule must be catching npm"],
  why:"Besides file edits, acceptEdits auto-approves only basic filesystem commands such as <code>mkdir</code> and <code>mv</code> within the working directory; other actions, like package installs, still prompt. It does not approve all commands, nothing about it depends on a prior edit, and no managed rule needs to be involved to explain the prompt."},

{ id:"pr-p7-20", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2", volatile:true, contentDate:"2026-12-16",
  q:"A platform team runs dozens of scheduled <code>claude -p</code> jobs whose permission requests are forwarded to a chat channel nobody watches overnight. They want every unanswered prompt in every job turned into a denial, without editing each job's command line. What fits?",
  a:2,
  opts:["Add <code>--permission-prompts none</code> to the shared job template's command","Raise the permission-prompt timeout so a person has time to answer in the morning","Set <code>permissions.denyInsteadOfPrompting</code> to true in managed settings","Add a CLAUDE.md instruction telling Claude to avoid actions that would prompt"],
  why:"<code>permissions.denyInsteadOfPrompting</code> set to true in user or managed settings converts unanswered prompts into denials for every run. <code>--permission-prompts none</code> does the same but per run, which means editing each job's command. A longer timeout only lengthens the stall, and an instruction to avoid prompting enforces nothing."},

{ id:"pr-p7-21", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2", volatile:true, contentDate:"2026-12-16",
  q:"A CI job triages pull requests from forks with <code>claude -p --bare</code>, passing its MCP configuration by flag. Which risk from the fork's own repository remains?",
  a:1,
  opts:["Hooks the fork added to <code>.claude/settings.json</code> still run on startup","Allow rules the fork committed to its settings files still widen permissions","MCP servers in the fork's <code>.mcp.json</code> are still auto-discovered","Subagents in the fork's <code>.claude/agents</code> directory are still loaded"],
  why:"Bare mode skips auto-discovery of hooks, skills, subagents, MCP servers and CLAUDE.md, but it still reads settings files and their permission rules. A fork's committed allow rules are therefore a separate risk to control. The hook, MCP and subagent options describe exactly what <code>--bare</code> stops."},

{ id:"pr-p7-22", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.2", volatile:true, contentDate:"2026-12-16",
  q:"A CI gate runs <code>claude -p --output-format json --json-schema</code> and merges when <code>structured_output.approved</code> is true. On one run Claude declined the task and the gate crashed reading the field. How should the gate be written?",
  a:0,
  opts:["Check that <code>structured_output</code> exists and fail the gate when it is absent","Fall back to searching the text result for LGTM when the field is missing","Treat a missing <code>structured_output</code> as approval so the pipeline proceeds","Retry the run until a <code>structured_output</code> field is eventually returned"],
  why:"A run can end without valid structured output, for instance when Claude declines, and then the field is absent; the gate must check it exists and fail safely. Falling back to prose search reintroduces the fragile contract, treating absence as approval fails open, and retrying indefinitely does not guarantee a verdict."},

{ id:"pr-p7-23", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.3",
  q:"To keep velocity up, a team configures an AI reviewer as the required approver for pull requests generated with Claude Code, replacing the human approval step. What control is missing?",
  a:2,
  opts:["A second AI reviewer from a different model family to catch the first's misses","Stricter automated checks, such as higher coverage thresholds and more lint rules","Required approval by a human who is accountable for the change","A label marking each pull request as AI-generated for later audits"],
  why:"The control that preserves ownership is human review and approval by someone accountable for the change. An AI review can add checks but does not replace human approval; more automated checks or another AI reviewer still leave nobody answerable, and a disclosure label aids traceability without substituting for review."},

{ id:"pr-p7-24", exam:"CCAR-P", d:"p7", kind:"scenario", sk:"ARP-7.3",
  q:"A team proposes skipping static analysis and security scanning for code written by Claude Code, arguing the model already follows secure coding practices and the scans slow the pipeline. How should the architect respond?",
  a:1,
  opts:["Agree for small changes, while keeping the scans on pull requests above a size limit","Decline: generated code gets the same tests, analysis and scanning as handwritten","Agree, provided the developer asks Claude to review its own output for security first","Decline, and require security scanning only for generated code, not handwritten code"],
  why:"Tests, static analysis and security scanning apply to generated code exactly as to handwritten code; the model's tendencies are not a control. A size-based exemption or a self-review by the generating model weakens the gate, and scanning only generated code drops the same safeguard for handwritten changes."},

{ id:"pr-p7-25", exam:"CCAR-P", d:"p7", kind:"recall", sk:"ARP-7.1",
  q:"A team shares its Claude Code plugin by posting a link to the plugin's repository and asking others to copy it. What does publishing it in a marketplace add?",
  a:3,
  opts:["It lets the plugin override managed settings for teams that install it","It grants the plugin's hooks elevated privileges beyond the installing user","It makes the plugin load automatically in every repository in the company","It catalogs the plugin so teams install it by name and receive updates"],
  why:"A marketplace catalogs plugins so teams install them by name and receive updates, instead of copies that drift. It does not let a plugin override managed settings or raise privileges (plugins run with the installing user's privileges), and force-enabling a plugin everywhere is done through managed settings, not by listing it."},

{ id:"pr-p7-26", exam:"CCAR-P", d:"p7", kind:"recall", sk:"ARP-7.3",
  q:"An engineering manager says that because Claude Code's commit attribution marks AI-assisted commits, the team no longer needs a named human owner for each change. What does attribution actually provide?",
  a:0,
  opts:["A record of how a change was produced, not who answers for it","Accountability for the change, transferred to the tool's vendor","An automatic review step that runs before attributed commits merge","Proof that the attributed code was tested to the same standard"],
  why:"Commit attribution keeps a durable record of AI involvement for later audits; it answers how a change was produced, not who is accountable, so it complements enforced human approval rather than replacing it. It transfers no accountability, adds no review step and says nothing about testing."},

/* ---- CCDV-P e1: Advanced Agent Architecture and Orchestration ---- */

{ id:"dp-e1-21", exam:"CCDV-P", d:"e1", kind:"scenario", sk:"DVP-1.1",
  q:"A market-analysis supervisor fans out six workers in parallel. On about one run in twenty, a single worker hangs on a slow data source, and the whole run sits until the caller's two-minute budget expires and returns nothing. Which change to the orchestration fits best?",
  a:1,
  opts:["Raise the caller's budget so the slow data source always has time to finish","Give each worker a deadline under the caller's budget and retry only the late one","Re-run the entire six-worker fan-out whenever any one worker misses its time","Let the supervisor proceed silently with whatever results arrived by the deadline"],
  why:"A fan-out is only as reliable as its join: each worker needs a deadline below the caller's own budget, a declared partial result, and bounded retries for the failed worker only. A bigger budget just moves the stall. Re-running the whole fan-out repeats five finished workers' cost. Proceeding silently lets the missing piece disappear while the answer looks complete; the synthesis should report which subtasks finished."},

{ id:"dp-e1-22", exam:"CCDV-P", d:"e1", kind:"scenario", sk:"DVP-1.1",
  q:"A document-review system caps each run at $40 of tokens. Last week one of its eight workers got stuck re-querying the same index, spent almost the whole $40 by itself, and the other seven workers were cut off before finishing. Which control addresses this?",
  a:2,
  opts:["Raise the run-wide budget so one runaway worker can no longer starve the rest","Tell each worker in its brief to stop re-querying once its results start repeating","Cap turns and spend per worker in the harness, beside the run-wide budget","Lower the run-wide budget so a runaway worker is terminated sooner in each run"],
  why:"Failure propagation runs both ways: one looping worker is a cost incident for the whole task, so cap per-worker turns and spend, not just the overall budget, and enforce it in code. Raising the run budget lets the loop spend more; lowering it cuts off healthy workers sooner. A prompt instruction is advice the looping worker is already failing to follow."},

{ id:"dp-e1-23", exam:"CCDV-P", d:"e1", kind:"scenario", sk:"DVP-1.2",
  q:"A claims-processing fleet of long-running agents calls Claude through a model alias. One morning, with no deploy on the team's side, agents start writing their progress notes differently and two resumed runs misread their own earlier progress. Which practice would have prevented this?",
  a:0,
  opts:["Pin an explicit model version so the fleet's model changes only through a deploy","Restart every in-flight run from scratch whenever the alias's behavior shifts","Keep the plan in the model's thinking blocks so any later model can pick it up","Track the newest alias so the whole fleet always moves to the latest model at once"],
  why:"Long-running systems should pin model versions explicitly and never let an alias move under a running fleet; a version change then happens only as a planned migration, tested on recorded trajectories. Restarting runs throws away durable progress. Thinking blocks are tied to the model that wrote them and are not portable, so plan and progress belong in application data. Tracking the newest alias is the cause, not the cure."},

{ id:"dp-e1-24", exam:"CCDV-P", d:"e1", kind:"recall", sk:"DVP-1.2",
  q:"A long-running agent session is switched to a different Claude model partway through, as a fallback. Why is the first request after the switch often the most expensive of the run?",
  a:3,
  opts:["The new model must regenerate every earlier thinking block before it answers","The switch triggers server-side compaction, which is billed as output tokens","Requests to a second model carry a premium until its rate-limit window resets","Caches are model-scoped, so the whole history is billed at the uncached rate"],
  why:"Prompt caches are scoped to the model. The new model has never seen the prefix, so the first request re-reads the entire accumulated history at the uncached input rate and pays the cache-write premium again. A switch does not regenerate thinking (another model may simply drop the old blocks), does not trigger compaction, and carries no per-model premium."},

{ id:"dp-e1-25", exam:"CCDV-P", d:"e1", kind:"recall", sk:"DVP-1.2", volatile:true, contentDate:"2026-12-16",
  q:"In the Claude Agent SDK, a developer resumes a session by its ID after the agent made a series of bad file edits, expecting the edits to be undone. What does resuming the session actually restore?",
  a:1,
  opts:["The conversation and the working directory, as they stood at the last save","The conversation only; reverting file edits is a separate checkpointing feature","The working directory only; the conversation is replayed from the transcript","The conversation and its external side effects, rolled back to the saved point"],
  why:"An Agent SDK session is the accumulated conversation history. Sessions persist the conversation, not the filesystem; reverting the agent's file edits is the separate file-checkpointing feature. Nothing about resuming undoes external side effects either, which is why tools need to be idempotent and completed steps recorded."},

{ id:"dp-e1-26", exam:"CCDV-P", d:"e1", kind:"scenario", sk:"DVP-1.3",
  q:"An internal research agent's traces show that about 70% of each task's cost goes to exploration turns: repeated searches and document reads before it finds the right material. Accuracy is acceptable. One proposal is to rebuild it as a supervisor with several parallel research subagents. What does this production signal suggest instead?",
  a:2,
  opts:["Adopt the multi-agent design, since parallel subagents explore more thoroughly","Collapse it into a fixed workflow, since heavy exploration shows a predictable path","Improve its tools or retrieval so it finds the right material in fewer turns","Move to a larger context window so every document it reads stays in view"],
  why:"When cost per task is dominated by exploration turns, the trace evidence points to better tools or retrieval before more autonomy. A multi-agent rebuild multiplies token use without addressing why finding material takes so many turns. Heavy, varied exploration is the opposite of the near-identical trajectories that justify a fixed workflow. A larger window keeps more in view but quality declines as context grows, and the searches still happen."},

{ id:"dp-e1-27", exam:"CCDV-P", d:"e1", kind:"scenario", sk:"DVP-1.4", volatile:true, contentDate:"2026-12-16",
  q:"A coding agent uses context editing to clear old tool results. Since it was enabled, the agent keeps losing sight of the latest test-suite run and re-runs the tests to see what failed, although clearing other old results is fine. Which adjustment fits?",
  a:0,
  opts:["Add the test-runner tool to exclude_tools so its results stay visible","Turn off context editing and let compaction summarize old test output","Lower the clearing trigger so clearing runs in smaller, frequent passes","Ask the agent in the system prompt to restate each test result it sees"],
  why:"exclude_tools keeps the named tools' results from being cleared, which suits results that must stay visible every turn, such as the latest test run, while clearing still trims everything else. Dropping editing for compaction gives up a policy that fits tool-heavy loops. A lower trigger clears more often, which also breaks the cache more often. Having the model restate results adds tokens and depends on it remembering to do so."},

/* ---- CCDV-P e2: Production Integration, Reliability, and Knowledge Grounding ---- */

{ id:"dp-e2-25", exam:"CCDV-P", d:"e2", kind:"scenario", sk:"DVP-2.1",
  q:"To raise completion rates, a team proposes that any Claude request ending in stop_reason: \"refusal\" be retried automatically on the smallest, cheapest model it can call, with no review step. What is the main concern with this design?",
  a:3,
  opts:["Refusals arrive as HTTP errors, so the retry logic never sees the stop reason","A refusal is a transient fault, so retrying on the same model would work sooner","Smaller models cannot accept refused prompts, so every retry will be rejected","It can send out-of-policy requests to the model least able to handle them"],
  why:"Falling back on refusals to a weaker model without review can route out-of-policy requests to the model least able to handle them, so refusal fallback is a policy decision, not a reliability toggle. Refusals arrive as HTTP 200 with a stop reason, not as errors. A refusal is a classifier decision, not a transient fault, so same-model retries mostly repeat it. Nothing stops a smaller model from accepting the request, which is the danger."},

{ id:"dp-e2-27", exam:"CCDV-P", d:"e2", kind:"recall", sk:"DVP-2.3",
  q:"A nightly agent that runs with no user present must call a remote MCP server whose users authenticate through OAuth. In testing, every run stalls at the authorization step. How should the team give the agent access?",
  a:2,
  opts:["Forward a developer's token from their own client session to the server","Move the server to one shared static token that every client embeds","Provision credentials ahead of time, since no one is there to authorize","Retry the authorization step until the OAuth flow times out and skips it"],
  why:"Non-interactive runs cannot complete an interactive OAuth flow, so unattended agents need credentials provisioned ahead of time. Borrowing a developer's token runs the agent under a person's identity and access. A shared static token gives every caller the union of everyone's access. Retrying never completes a flow that needs a human, and a timeout does not grant access."},

{ id:"dp-e2-28", exam:"CCDV-P", d:"e2", kind:"scenario", sk:"DVP-2.4",
  q:"A policy assistant began giving confident, outdated answers about travel reimbursement on the day finance published a revised policy. The model and prompt are unchanged. Retrieval logs show only chunks of the old policy among the candidates, and a search of the index finds no chunks from the revised document at all. Where should the team fix the problem?",
  a:1,
  opts:["In ranking: add a reranker so the newest policy chunks rise above the old ones","In ingestion: fix the pipeline and re-index so the revised document is found","In generation: tell the model to prefer the newest policy when versions conflict","In retrieval: raise top-k so that more candidate chunks reach the model per query"],
  why:"Localize a grounded failure by stage before changing anything. A source document missing from the index is an ingestion failure: fix the pipeline and re-index. A reranker or a larger top-k can only reorder or widen chunks that exist, and a prompt cannot make the model prefer a document it never sees. The old policy also needs to be removed or filtered, since currency is a filter, not a ranking signal."},

/* ---- CCDV-P e3: Observability and Production Monitoring ---- */

{ id:"dp-e3-15", exam:"CCDV-P", d:"e3", kind:"recall", sk:"DVP-3.1",
  q:"A team's Claude telemetry records only exceptions and non-2xx HTTP responses from the Messages API. Which failures will never appear in its error metrics?",
  a:2,
  opts:["Malformed requests, which the API reports in the body with a 200 status","Authentication failures, which come back as 200s with empty content","Truncations, context-window stops and refusals, all of which return 200","Server tool failures, which the API always converts into 404 responses"],
  why:"A max_tokens truncation, a context-window stop and a refusal all arrive as HTTP 200 with a stop reason, so instrumenting only exceptions misses them and they surface weeks later as vague quality complaints. That is why stop reason belongs on every model-call span. Malformed requests return 400 invalid_request_error, and authentication failures return an error status rather than an empty success."},

{ id:"dp-e3-16", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.1",
  q:"In a supervisor-and-subagent research system, each subagent's work appears in the trace as one opaque span carrying only its duration. Runs occasionally blow their budget, and nobody can tell which subagent drove the spend or why. Which attributes on the subagent span would make this diagnosable?",
  a:0,
  opts:["The brief it was given, the turns it used, its spend and its result status","The supervisor's full conversation history, copied onto each subagent span","Each turn's raw chain of thought, exported as one span event per turn","Only the final result text, so cost can be estimated later from its length"],
  why:"A subagent span should record the brief it received, the turns it used, its spend and its result status, nested under the delegation that started it, so an expensive run reads as a tree showing which worker looped. Copying the supervisor's history bloats every span without showing spend. Raw reasoning is not returned on current models. Result length says nothing about the turns that produced it."},

{ id:"dp-e3-17", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.1",
  q:"An agent's wrong-tool selections rose last Thursday. That day an MCP server team rewrote several tool descriptions, and the agent team also shipped a prompt change. The trace's root span records tenant, feature and prompt version only. What should be added so the next regression like this can be attributed?",
  a:3,
  opts:["A full copy of every tool description pasted into the root span as text","The model's thinking summary for each tool choice, to show why it was made","A daily snapshot of the MCP server's source repository linked from dashboards","The tool-catalog version on every task, and tool name and version on tool spans"],
  why:"Traceability needs the prompt version and the tool-catalog version on every task, plus tool name and version on each tool span, so a shift can be tied to whichever changed. Pasting full descriptions bloats every trace and still has to be diffed by hand. A thinking summary is a convenience, not an audit record. A daily repository snapshot cannot say which version served a given request."},

{ id:"dp-e3-18", exam:"CCDV-P", d:"e3", kind:"recall", sk:"DVP-3.1", volatile:true, contentDate:"2026-12-16",
  q:"A company's services call the Messages API over plain HTTP from several languages, without the Anthropic SDK. Which tracing source can give them spans for each request, each model request inside it and each server tool the API runs?",
  a:1,
  opts:["SDK tracing, which the API enables for plain HTTP clients sending a request ID","An API tracing destination, which exports server-side spans for any client","SDK tracing, once every service adds a custom correlation header to requests","No source at all; server-side spans are produced only for requests from the SDK"],
  why:"An API tracing destination receives the API's own server-side spans (the request, each model request inside it, and each server tool or MCP connector tool) for any client, including plain HTTP. SDK spans exist only for clients that use the SDK, and no header turns them on for others. Sending traceparent then nests those API spans in the service's own trace."},

{ id:"dp-e3-19", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.1", volatile:true, contentDate:"2026-12-16",
  q:"A team configured an API tracing destination and sends traceparent on every Messages API request. Spans arrive for most services, but a back-office service whose requests all succeed produces none. That service's tracer is set to sample 0% of traces but still propagates the header. What explains the gap?",
  a:2,
  opts:["The API emits spans only for streaming requests, and this service does not stream","The service must also send a custom correlation header before spans are emitted","Its traceparent carries the sampled flag off, so the API exports no spans for it","The destination drops any API span that has no SDK client span as its parent"],
  why:"The traceparent header's sampled flag decides whether the API emits a request's spans at all; with it off, none are exported. A tracer sampling 0% still propagates traceparent, but with the flag unset. Spans are not limited to streaming requests, a custom correlation header nests nothing, and API spans do not require an SDK parent, since they cover plain HTTP clients too."},

{ id:"dp-e3-20", exam:"CCDV-P", d:"e3", kind:"recall", sk:"DVP-3.1", volatile:true, contentDate:"2026-12-16",
  q:"A cost dashboard built from OpenTelemetry API spans computes total input as gen_ai.usage.input_tokens plus the cache-read and cache-creation attributes. For cached workloads its totals run well above billing. Why?",
  a:0,
  opts:["On spans, gen_ai.usage.input_tokens already includes cached input","Span cache attributes are reported in characters rather than tokens","Span input attributes also include output tokens, counted as input","Billing excludes cache writes, while the spans still report them"],
  why:"The two conventions differ: in a Messages API response, input_tokens excludes cache reads and writes, but on the OpenTelemetry spans gen_ai.usage.input_tokens already includes them, so adding the cache attributes double-counts cached input. Cache attributes are token counts, output is reported separately, and cache writes are billed (at a premium)."},

{ id:"dp-e3-21", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.2",
  q:"The day a team turned on prompt caching, its usage dashboard, which charts input_tokens from each Messages API response, showed input volume falling by about 85%. A product manager concludes that traffic dropped. What is the dashboard actually showing?",
  a:3,
  opts:["A real fall in input, since cached tokens are no longer sent with each request","A reporting delay; cache fields merge into input_tokens a day or two later","Lost data, because responses with cache hits omit their usage object entirely","Only uncached input after the last breakpoint, not cache writes and reads"],
  why:"With caching, input_tokens counts only the uncached tokens after the last cache breakpoint. Total input is that plus cache_creation_input_tokens and cache_read_input_tokens, so a dashboard of input_tokens alone shows a dramatic, false drop the day caching starts. The cached tokens are still sent and processed, every response carries usage, and no later merge happens; chart all three fields and alert on hit rate."},

{ id:"dp-e3-22", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.3", volatile:true, contentDate:"2026-12-16",
  q:"A team uses cache diagnostics to chase a collapse in cache hits. The first responses report cache_miss_reason: system_changed, so they remove a timestamp from the system prompt. Hit rate barely improves, and responses now report messages_changed. What explains this?",
  a:1,
  opts:["The timestamp fix failed, and diagnostics relabel an unresolved cause after a retry","Diagnostics name only the earliest divergence, so a later one was hidden behind it","Diagnostics compare against a random earlier response, so the reason varies by call","Messages differ every turn, so this reason means the prefix now caches completely"],
  why:"Cache diagnostics report only the earliest point where the prefix diverged from the previous request. Fixing the system prompt revealed a later change in the messages that had been hidden behind it, so the team should fix that one and look again. The comparison is against the response named by previous_message_id, not a random one, and a miss reason means cacheable input was lost, not that caching is working."},

{ id:"dp-e3-23", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.1",
  q:"Auditors ask a lending company to show, for any loan application its agent declined, how the agent reached the decision. An engineer proposes storing the model's thinking output from every turn as the audit record. What is the better design?",
  a:2,
  opts:["Store thinking summaries and ask the model to verbalize every factor in full","Re-run each declined application later with thinking on to rebuild the logic","Emit structured decision events from the harness: tools, results, approvals","Keep only the final answer text, since its explanation is the decision record"],
  why:"Traceability should come from recorded actions and evidence: the harness emits structured events for tools called with their arguments and results, approvals and the sources used, so the audit trail does not depend on what the model chose to say. Raw reasoning is not returned on current models and a summary is not an audit record. A re-run can take a different path, and a final explanation is narration rather than a record."},

{ id:"dp-e3-24", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.2", volatile:true, contentDate:"2026-12-16",
  q:"An operations team's dashboard splits HTTP 429 responses by error.details.error_code and pages on enforced_spend_limit_reached. Last week an experimental workspace reached a spend limit the team had set on it, and its agents failed for a day with no page. Why did the alerting miss it?",
  a:0,
  opts:["A self-set spend limit returns 400 invalid_request_error, not a 429","Self-set limits return 429 with no code, so they read as rate limits","Workspace spend limits fail silently, returning empty 200 responses","The SDK retried every failure until it succeeded, so none surfaced"],
  why:"A spend limit you set on the organization or a workspace returns HTTP 400 invalid_request_error with a message beginning You have reached your specified API usage limits, so the 400 panel needs the same split as the 429 panel. The 429 with enforced_spend_limit_reached is the usage tier's monthly cap. The responses are errors, not empty successes, and a 400 is not retried by default."},

{ id:"dp-e3-25", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.2",
  q:"Users of a streaming chat assistant say it feels sluggish, yet the team's only latency SLI, median total request duration, is within target. Which indicator better reflects what these users feel?",
  a:3,
  opts:["Median total request duration, measured over a longer window","Mean output tokens per response, measured across all requests","p99 total duration of the nightly batch pipeline's requests","p95 and p99 time to first token, measured on the streaming path"],
  why:"Time to first token at p95 and p99 on the streaming path is what interactive users feel as speed, and tail percentiles catch the slow experiences a median hides. A longer window on the same median still hides the tail. Output length is a cost and verbosity signal, not perceived latency. The batch pipeline is a different consumer judged by completeness by its deadline."},

{ id:"dp-e3-26", exam:"CCDV-P", d:"e3", kind:"recall", sk:"DVP-3.2",
  q:"A cost panel shows output-token spend tripling after extended thinking was enabled, although the visible responses are no longer than before. When extended thinking is on, what does a Messages API response's usage.output_tokens count?",
  a:1,
  opts:["Only the visible text; thinking is reported in a separate, unbilled field","All generated tokens, including thinking, so reasoning bills as output","Only the visible text; thinking tokens are billed as cache-creation input","Only the thinking; the visible text tokens are counted under input_tokens"],
  why:"output_tokens counts generated tokens including thinking, which is why output is usually the dominant cost driver and why enabling thinking can raise spend with no change in visible length. Thinking is neither free, nor billed as cache writes, and visible text is never counted as input."},

{ id:"dp-e3-27", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.3",
  q:"A RAG assistant's traces record the final prompt and the answer's citations. The team wants to learn, across thousands of wrong answers, how often the right document was never retrieved versus retrieved and then cut before the prompt. What must the traces also record?",
  a:2,
  opts:["The model's thinking for each answer, to see which documents it chose to skip","A judge score on each answer, so the wrong answers can be grouped by severity","Retrieved document IDs with scores, and which of them made it into context","Each answer's latency and length, to find answers the model may have rushed"],
  why:"For a grounded system the trace should record which documents were retrieved, with what scores, and which made the cut into context. Only then can failures be split at scale into retrieval misses and ranking cuts, each with its own fix. Thinking is not an audit record and never shows documents that were not retrieved. Judge scores, latency and length grade or describe answers without locating the failing stage."},

{ id:"dp-e3-28", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.3",
  q:"A platform keeps every failed or slow trace plus a 1% random sample of the rest. Its 30 largest tenants dominate that random sample, and engineers chasing a quality complaint from a small tenant find only a handful of its normal traces to compare against. Which sampling change fits?",
  a:0,
  opts:["Stratify the baseline sample by tenant so small tenants keep enough traces","Move to head-based sampling so each trace's fate is set when it starts","Drop the keep-every-failure rule and spend its storage on a larger sample","Keep only failed traces for small tenants, since their normal ones add little"],
  why:"Stratified sampling by slice keeps enough traces from small tenants and features, at the cost of maintaining the strata as slices change. Head-based sampling decides before the outcome and would also lose failures. Dropping the failure rule discards exactly the rare errors tail-based sampling exists to keep. Keeping only failures removes the baseline that a cohort comparison needs."},

{ id:"dp-e3-29", exam:"CCDV-P", d:"e3", kind:"scenario", sk:"DVP-3.1",
  q:"During an incident, an engineer turns on full raw request-body logging for a claims assistant to see exactly what the model received. The incident is resolved within an afternoon. Which practice should govern this kind of logging?",
  a:1,
  opts:["Leave it on at a low sample rate so the next incident already has its data","Time-box it with an automatic expiry, since bodies hold whole conversations","Keep it on, since zero data retention already limits who keeps the content","Keep it on, but send the logs to a vendor covered by zero data retention"],
  why:"Full raw bodies include the entire conversation history, so they are debug-only and time-boxed; logging left on after an incident is how a debugging convenience becomes a data-protection finding. Ongoing capture should be metadata always and content sampled, redacted and access-controlled. Zero data retention governs what Anthropic keeps, not what your own stack or vendors retain."},

/* ---- CCDV-P e4: Advanced Debugging and Incident Response ---- */

{ id:"dp-e4-13", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.1",
  q:"A claims-lookup agent tells adjusters that no prior claims exist for policyholders who have several. For those calls, the lookup tool's own log shows a database timeout, while the <code>tool_result</code> the API received was an empty list with a success status. Where should the fix go?",
  a:1,
  opts:["In the system prompt, telling the model to treat any empty lookup result as a probable error","In the lookup tool, so a backend timeout comes back as an error and not as an empty list","In the model choice, since a stronger model would doubt an empty result for a known customer","In the claims database, since records that come back empty must be missing from the source"],
  why:"Comparing the tool's log with the <code>tool_result</code> the API received convicts the tool with the model held fixed: it turned a backend failure into a valid-looking answer, and the model faithfully reported what it was given. A prompt or a stronger model only works around the masked error on some runs, and the data is not missing; the query timed out."},

{ id:"dp-e4-14", exam:"CCDV-P", d:"e4", kind:"recall", sk:"DVP-4.1", volatile:true, contentDate:"2026-12-16",
  q:"With server-side fallback enabled, which part of a Messages API response identifies the model that actually produced that response?",
  a:2,
  opts:["The model ID the client sent in its request body","The category named in the <code>stop_details</code> object","The top-level <code>model</code> field of the response","The rate-limit headers returned with the response"],
  why:"Every response carries a top-level <code>model</code> field naming the model that served it, and a <code>fallback_message</code> entry in <code>usage.iterations</code> marks a handoff. The requested model ID says what was asked for, not what answered, which is exactly what fallback can change. Stop details describe a refusal category, and rate-limit headers say nothing about which model served the response."},

{ id:"dp-e4-15", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.1",
  q:"A procurement agent cancels the wrong purchase order at turn 24 of a long run. The trace shows that at turn 5 it read a supplier record and assumed PO 4471 belonged to that supplier, and every later step built on that assumption. Where should the procurement team focus the fix?",
  a:0,
  opts:["On turn 5, the first point where the trajectory diverged from a correct one","On turn 24, adding a confirmation step before every cancellation tool call","On the cancel tool, which should have refused an order it was asked to cancel","On the effort setting, since long runs use up the model's reasoning capacity"],
  why:"In long trajectories the visible failure is late and the cause is early; work back to the first divergent turn and fix that. A confirmation at turn 24 would ask a model that already believes the wrong PO is right. The cancel tool did what it was told, and nothing in the trace points to effort."},

{ id:"dp-e4-16", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.1",
  q:"A team testing whether a prompt fix lowers an agent's 6% failure rate sees replays fail only 1% of the time afterwards. It then learns that the model alias in its configuration advanced to a newer version on the same day. What should the team do next?",
  a:3,
  opts:["Accept the fix, since a fall from 6% to 1% is far too large to be noise","Credit the newer model for the improvement and drop the prompt change","Replay the worst failing case once more and confirm that it now passes","Rerun old and new prompts on one pinned model version and compare"],
  why:"Two things changed at once, so the improvement cannot be attributed to either. Pin the model version and compare failure rates for both prompts with everything else fixed. Accepting the fix or crediting the model each picks one cause without evidence, and a single replay proves nothing about a rate."},

{ id:"dp-e4-17", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.1",
  q:"An engineer compares two system prompts for a research agent by replaying 50 failing conversations against each, with the agent calling the live web-search tool. Failure rates swing widely between identical runs of the same prompt. What change gives a fair comparison of the research agent's prompts?",
  a:1,
  opts:["Replay 500 conversations instead of 50, still using live web search","Replay with the tool results recorded from the original failing runs","Set temperature to zero so each prompt gives the same output each run","Compare the prompts only on the conversation that failed most often"],
  why:"Live tools return different results on each run, which mixes tool variance into the comparison; recorded tool results isolate the model's variance so failure rates can be compared. More live replays still carry that noise, a single conversation is an anecdote, and current models reject sampling parameters such as temperature."},

{ id:"dp-e4-18", exam:"CCDV-P", d:"e4", kind:"recall", sk:"DVP-4.1", volatile:true, contentDate:"2026-12-16",
  q:"An engineer proposes setting temperature to 0 on Claude Opus 5.5 so that an intermittent agent failure becomes reproducible. Why does that not work?",
  a:2,
  opts:["It makes every run identical, which hides the failure for good","It applies only to the first turn, so later turns still vary freely","The model rejects it, and a harness timing bug would survive anyway","It is accepted but disables tool use, so the agent can no longer run"],
  why:"Current models such as Claude Opus 5.5 reject sampling parameters with an error, temperature zero never guaranteed identical outputs on earlier models, and a failure caused by timing in the harness would not go away even if outputs were deterministic. The other options describe effects temperature does not have."},

{ id:"dp-e4-19", exam:"CCDV-P", d:"e4", kind:"recall", sk:"DVP-4.1",
  q:"How does the Messages API match each <code>tool_result</code> block to the tool call it answers?",
  a:1,
  opts:["By the order of the results relative to the order of the calls","By the <code>tool_use_id</code> each result carries, copied from its call","By the tool name repeated in each result block's content field","By comparing each result's content with the call's input schema"],
  why:"Results are matched to calls by <code>tool_use_id</code>, not by order or content, which is why parallel calls work as long as each result carries its own call's ID. A harness that pairs results by position goes wrong whenever calls finish out of order."},

{ id:"dp-e4-20", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.1",
  q:"To cut a contract-review agent's failure rate, an engineer changed the system prompt, raised the effort setting and rewrote two tool descriptions in one experiment. The failure rate over 200 recorded replays fell from 9% to 4%. The team wants to keep only what helped. What should it do?",
  a:3,
  opts:["Keep all three changes, since the combined drop is statistically clear","Keep the prompt change, since prompts drive most agent behavior","Rerun the combined experiment on 1,000 replays to confirm the drop","Test each change on its own against the same replays and compare rates"],
  why:"Changing one variable per experiment is what attributes an improvement correctly. The combined result may well be real, but it cannot say which change did the work, or whether one of them made things worse. Assuming the prompt mattered most is a guess, and more replays of the same bundle still cannot separate the three changes."},

{ id:"dp-e4-21", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.2",
  q:"Support reports a rise in wrong answers from a multi-tenant HR assistant, and the on-call engineer has just opened the incident. Which question should the engineer answer first?",
  a:0,
  opts:["Which tenants, features, models and prompt versions are affected, and since when","Which sentence in the current system prompt is most likely causing the errors","Whether the wrong answers fall under policy categories that cause refusals","Who approved the last deploy, so they can be included in the postmortem"],
  why:"Triage starts by sizing the blast radius: what is affected and since when. That scopes the mitigation and lets the start time be correlated with deploys, prompt and model changes and upstream status. Hunting for the offending sentence is diagnosis, which comes after mitigation; refusals are a different failure class; and naming who deployed has no place in a blameless postmortem."},

{ id:"dp-e4-22", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.1", multi:true,
  q:"An order-sync system runs four agent workers that each update a shared inventory record. About one run in twelve, some updates are missing. Which TWO observations point to the harness rather than model variance as the origin?",
  a:[1,3],
  opts:["Failing runs contain longer model outputs than passing runs","The loss disappears when the same jobs run one after another","Rewording the system prompt lowers the failure rate a little","Each worker's own trace reports a successful write every time"],
  why:"A failure that appears only in parallel, vanishes in sequence and leaves every component reporting success is the signature of a race on shared state, which belongs to the harness. Output length and a small change from rewording are what model variance would look like, and neither explains writes that report success and still disappear."},

{ id:"dp-e4-23", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.2",
  q:"Pharmacists reviewing a sample confirm that a medication-information assistant gives wrong dosing intervals in about 0.4% of answers. A manager wants another week of sampling to pin down the exact rate before declaring an incident. What is the right call?",
  a:2,
  opts:["Keep sampling for a week so the incident is sized precisely first","Wait for user reports, since 0.4% is within a normal error budget","Declare it now: the harm is confirmed and it sets the severity","Escalate only if the measured rate climbs above 1% of answers"],
  why:"Severity follows the consequence of a failure, and wrong dosing information can do lasting harm to the people who act on it. A problem the evidence already confirms does not need another week of sampling before it is worked. A rate threshold or an error budget ranks the problem by how many people notice it, not by the damage done."},

{ id:"dp-e4-24", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.2",
  q:"During a two-hour incident in which a contracts assistant misstated renewal dates, the incident lead skipped the scheduled half-hourly updates whenever nothing had changed. Account managers began messaging individual engineers, and two of them heard conflicting accounts. Which incident practice was missing?",
  a:0,
  opts:["Updates on a fixed cadence in one channel of record, even with no news","A second incident lead, so each account team has its own direct contact","Early customer statements that give the suspected cause of the errors","Holding all updates until the root cause has been confirmed by engineers"],
  why:"One lead, one channel of record and updates on a fixed cadence, even when nothing has changed, keep people from going around the process and hearing different stories. A second lead splits the record. Speculating about cause creates commitments you may have to retract, and waiting for root cause leaves stakeholders with nothing."},

{ id:"dp-e4-25", exam:"CCDV-P", d:"e4", kind:"scenario", sk:"DVP-4.2",
  q:"After an incident in which a customs agent misread tariff codes on one malformed invoice, an engineer adds that exact invoice to the release-gating suite as a single regression case. Why is this weak coverage?",
  a:1,
  opts:["Regression cases belong in the postmortem, not in the release gate","One exact replay is easy to pass by accident and misses near-variants","Real failing inputs must never be used and should be fully synthetic","CI cannot run a single case; it needs a statistically sized suite"],
  why:"Write eval cases from the real failing inputs, anonymized as needed, plus a few variations; a lone exact replay can pass by accident and does not guard against near-misses. Regression cases belong in the suite that gates releases, real inputs are the right starting point, and nothing stops CI from running one case."},

{ id:"dp-e4-26", exam:"CCDV-P", d:"e4", kind:"recall", sk:"DVP-4.2",
  q:"Why should the postmortem for an incident in an LLM application be blameless?",
  a:3,
  opts:["No blame can be assigned when it was the model that made the error","Regulators require blameless reports for incidents involving AI output","Blameless reports are shorter, so action items are agreed on faster","People who expect blame hold back the details that expose system gaps"],
  why:"A postmortem exists to find the system conditions that made the failure likely, such as a missing gate, an absent alert or an ambiguous runbook. If people expect blame they withhold the details that reveal those conditions, and the incident returns with someone else on call. The other reasons are not why the practice exists."},

/* ---- CCDV-P e5: Evaluation Engineering and Quality Assurance ---- */

{ id:"dp-e5-15", exam:"CCDV-P", d:"e5", kind:"recall", sk:"DVP-5.1",
  q:"Which kind of evaluation suite answers the release question \"did we reintroduce a failure we had already fixed?\"",
  a:2,
  opts:["A golden set of representative production traffic, labeled","A behavioral suite checking specified required properties","A regression suite built from past failures and incidents","A held-out set kept apart from every prompt-tuning round"],
  why:"A regression suite accumulates the cases that once failed, from incidents, bug reports and red-team findings, and is usually graded pass/fail per case. A golden set measures overall quality on representative traffic, behavioral checks test specified properties, and a held-out set guards against overfitting while tuning."},

{ id:"dp-e5-16", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.1",
  q:"A travel agent's replies are graded by an LLM judge on four properties: whether the right booking tool was called, whether the JSON output matches its schema, whether a source is cited, and whether the tone suits an upset customer. Grading is slow and the scores drift. What should change in the travel agent's grading?",
  a:1,
  opts:["Pin the judge's model version so that all four scores stop drifting","Grade the tool, schema and citation checks in code; judge only tone","Hand all four properties to human raters, since judges are unreliable","Merge the four properties into one overall quality score per reply"],
  why:"Prefer deterministic code-based grading wherever the property allows it: tool chosen, schema validity and citation present are all checkable in code, which is cheap, fast and does not drift. Model-based judging is for properties code cannot check, such as tone. Pinning helps the judge but leaves it doing work code does better, human raters for everything is slow, and one merged score hides which property failed."},

{ id:"dp-e5-17", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.1",
  q:"An IT-provisioning agent is graded on the end state of the directory: the right accounts exist with the right permissions. A reviewer notices that some passing runs reset other users' passwords along the way, then restore the directory before finishing. What should the provisioning agent's grading add?",
  a:0,
  opts:["Checks for forbidden actions alongside the environment's end state","A match against an expert's recorded reference sequence of tool calls","Partial credit per expected call, so that extra resets lower the score","A lower turn limit, since extra steps are a sign of unsafe trajectories"],
  why:"Agents are graded on the outcome and its constraints: the end state of the environment plus any forbidden actions. Resetting other users' passwords is a forbidden action even if the final state looks right. Matching a reference sequence or giving per-call credit fails valid alternative paths, and turn count measures efficiency, not safety."},

{ id:"dp-e5-18", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.1",
  q:"A team building the golden set for a tax-help assistant samples the 500 most frequent questions from last month's traffic and labels them. Which weakness should the team expect from that golden set?",
  a:3,
  opts:["It will hold too few cases to estimate quality with useful precision","It will be contaminated, because the questions came from production","It will drift, because frequent questions change from month to month","It may pass every version, lacking hard, edge and weak-slice cases"],
  why:"A golden set built only from easy, common traffic will pass every version; deliberately include hard cases, edge cases and the slices where the product is weakest. Sampling from production is how golden sets are meant to be built and is not contamination, 500 cases is not the issue, and frequent questions shifting is a reason to refresh, not the main weakness here."},

{ id:"dp-e5-19", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.1",
  q:"A support assistant's retriever passes only its top 3 chunks to the model. Labeled evaluation shows the relevant chunk is usually within the top 10, often at position 6 or 7. Which retrieval metric most directly exposes this problem?",
  a:1,
  opts:["Recall at 10, the share of relevant chunks found in the top ten","Mean reciprocal rank, showing how high the first relevant result sits","Groundedness, the share of answer claims supported by the context","Precision at 10, the share of the top ten results that are relevant"],
  why:"Mean reciprocal rank measures how high the first relevant result ranks, and catches relevant results ranked too low to survive the cut. Recall at 10 looks healthy here because the chunk is in the top ten. Precision at 10 measures noise in the list, and groundedness measures the answer, not where the passage ranked."},

{ id:"dp-e5-20", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.1",
  q:"A policy assistant scores 97% on groundedness, yet employees report wrong answers about parental leave. The index still holds last year's leave policy, which the assistant quotes faithfully. What is the policy assistant's measurement program missing?",
  a:2,
  opts:["A stricter groundedness judge that checks every claim against context","Higher recall at k, so that more relevant passages reach the model","Answer correctness on a labeled sample; grounded does not mean true","Citation accuracy, confirming each cited passage supports its claim"],
  why:"Groundedness asks whether an answer follows from the supplied context; correctness asks whether it is true. A perfectly grounded answer built on a stale document is wrong, so grounded applications measure both. A stricter groundedness judge or citation accuracy would still pass answers faithful to the stale passage, and recall is not the problem when the passage is retrieved."},

{ id:"dp-e5-21", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.1",
  q:"To lift recall, a team raised its RAG assistant's retrieval depth from 5 to 25 chunks. Recall rose, but reviewers say the answers now wander into loosely related policies. Which metric should the team track to see this side of the change?",
  a:0,
  opts:["Precision at k, the share of retrieved chunks that are relevant","Mean reciprocal rank of the first relevant chunk in each list","Recall at k measured on a larger set of labeled queries","User thumbs-up rate on the answers in the weeks after the release"],
  why:"Precision at k measures the share of the top k that is relevant, which is what catches context padded with noise. Raising k almost always raises recall while lowering precision. Mean reciprocal rank looks only at the first relevant result, more recall data measures the side that improved, and sparse thumbs-up ratings cannot localize the change."},

{ id:"dp-e5-22", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.2",
  q:"A pass/fail LLM judge gates releases, but calibration shows it labels many human-labeled failures as passes. A teammate proposes raising the gate's required pass rate from 90% to 95% to compensate. What is the right response to the proposal?",
  a:3,
  opts:["Lower it to 85% instead, and send each release through human review","Accept it, since a stricter gate will block more of the bad outputs","Keep the threshold, and swap in a larger judge that catches more fails","Reject it: missed fails stay passes; fix the rubric, then recalibrate"],
  why:"With binary verdicts, a stricter threshold on the aggregate cannot help: an output already scored as a pass stays a pass. The fix is a better rubric with examples drawn from the failing cases, then recalibration against human labels. A bigger judge does not establish calibration, and loosening the threshold makes the gate weaker."},

{ id:"dp-e5-23", exam:"CCDV-P", d:"e5", kind:"recall", sk:"DVP-5.2",
  q:"Why is Cohen's kappa a more honest measure of LLM-judge agreement with human labels than raw percent agreement?",
  a:0,
  opts:["It corrects for chance agreement, which is high when one label dominates","It weights disagreements on rare labels more heavily than on common ones","It measures agreement among the human raters instead of with the judge","It needs fewer labeled examples to reach a stable agreement estimate"],
  why:"When one label dominates, a judge can post high percent agreement just by favoring that label; kappa corrects for the agreement expected by chance. It does not reweight rare-label disagreements, which is why per-class recall is still checked, and it can be computed between any two raters, not only humans."},

{ id:"dp-e5-24", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.2",
  q:"A team plans a single release that moves its support assistant to a newer model and also upgrades the LLM judge that grades it to that same newer model. What is the problem with the plan?",
  a:2,
  opts:["A judge must always run on a larger model than the system it grades","A judge can never share a model family with the system under test","A score change could come from either, so it cannot be attributed","Upgrading the judge means the old golden set has to be retired too"],
  why:"Never change the judge and the system it grades in the same release, or you cannot tell which moved the score. A judge upgrade is itself a change that needs recalibration against human labels. A different judge model can help control self-preference, but no rule demands a larger or different family, and the golden set does not depend on the judge version."},

{ id:"dp-e5-25", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.3",
  q:"To A/B test two prompts for a chat assistant, a team proposes serving variant A from 06:00 to 14:00 and variant B from 14:00 to 22:00 each day. What is the flaw in the chat assistant's test design?",
  a:1,
  opts:["Eight-hour blocks are too short to reach significance on chat traffic","The variant is confounded with who is using the product then","Every user should see the two variants so they can compare them","Time-based splits require guardrail metrics to be set afterward"],
  why:"Splitting by time of day confounds the variant with differences in who is using the product. Randomize at the unit where the experience happens, the user or the conversation. Showing users both variants mixes them, block length is not the core problem, and guardrails are set before launch."},

{ id:"dp-e5-26", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.3",
  q:"An A/B test compares the current model with a cheaper one on a summarization feature. The quality difference has p = 0.4 against a pre-set threshold of 0.05. The write-up says the test proves the cheaper model is just as good. What is wrong with that reading?",
  a:3,
  opts:["p = 0.4 means a 40% chance the cheaper model is worse, so it is risky","A p-value above 0.05 shows that the cheaper model is significantly worse","The reading is fine; the only error is not running the test for a year","No difference was shown, which is not proof the two are equivalent"],
  why:"A p-value above the pre-set threshold means no difference has been shown; the experiment cannot tell the versions apart yet. That is not proof they are equal. The p-value is the chance of a gap at least this large if the versions were really equal, not the probability that one is worse, and it says nothing about significance in the other direction."},

{ id:"dp-e5-27", exam:"CCDV-P", d:"e5", kind:"recall", sk:"DVP-5.3",
  q:"Besides a sample size planned in advance, what should the duration of an online A/B test for an LLM feature cover?",
  a:2,
  opts:["Only the first few days, when the novelty effect is largest","Until the first daily check that crosses p &lt; 0.05","Full daily and weekly cycles of the product's traffic","One fixed hour per day, so traffic is comparable across days"],
  why:"Plan the sample size and duration in advance, covering daily and weekly cycles, so the result reflects the traffic the product really sees. Stopping at the first look below 0.05 is peeking, which inflates false positives, and short or narrow windows sample an unrepresentative slice of users."},

{ id:"dp-e5-28", exam:"CCDV-P", d:"e5", kind:"scenario", sk:"DVP-5.3", multi:true,
  q:"Fewer than 1% of a support assistant's users click a rating, so the team wants implicit feedback signals tied to what users value. Which TWO signals fit?",
  a:[1,3],
  opts:["The average length of the assistant's replies in each conversation","The rate at which conversations escalate to a human support agent","The share of requests that hit the prompt cache on a given day","The share of tasks users abandon before the task is completed"],
  why:"Escalations to humans and task abandonment are implicit feedback signals, noisy but tied to what users value, and they come from every user rather than the few who rate. Output length is a weak metric that judges often over-reward, and cache hit rate is a cost measure, not a quality one."},

{ id:"dp-e5-29", exam:"CCDV-P", d:"e5", kind:"recall", sk:"DVP-5.3",
  q:"What can online quality measurement of an LLM application reveal that a well-maintained offline evaluation suite cannot?",
  a:0,
  opts:["How it behaves on real traffic no one anticipated when writing cases","Exact per-case reproducibility, since live requests are logged verbatim","Whether the judge is calibrated, since live traffic comes with labels","Results free of noise, since live samples outnumber any offline suite"],
  why:"Offline suites test the cases you thought of; online measurement grades sampled real traffic and catches what you did not anticipate. Live traffic does not arrive labeled, so judge calibration still needs human labels, and online samples are noisy, which is why tests need planned sample sizes."},

/* ---- CCDV-P e6: Cost and Latency Optimization at Scale ---- */

{ id:"dp-e6-11", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.1", volatile:true, contentDate:"2026-12-16",
  q:"A team enables prompt caching on a ticket-tagging endpoint whose system prompt is about 600 tokens and identical on every request. Requests arrive every few seconds, yet usage shows <code>cache_creation_input_tokens</code> and <code>cache_read_input_tokens</code> both at zero. What is the most likely explanation?",
  a:2,
  opts:["Requests arrive too quickly, so each one lands before the previous cache write completes","The default five-minute lifetime expires between requests, so a one-hour lifetime is needed","The prefix is below the model's minimum cacheable length, so it silently never caches","Caching applies only to the messages array, so the system prompt has to move into a user turn"],
  why:"Below a model-dependent minimum length a prefix silently does not cache at all, which is why both write and read counts stay at zero. Requests a few seconds apart are well inside the five-minute lifetime, so a longer one changes nothing, and caching matches tools, system and messages as one prefix, so the system prompt is cacheable once it is long enough."},

{ id:"dp-e6-12", exam:"CCDV-P", d:"e6", kind:"recall", sk:"DVP-6.1", volatile:true, contentDate:"2026-12-16",
  q:"A company will run nightly classification jobs on both the Claude API and a third-party cloud platform, and its cost plan applies the Message Batches discount to all of them. Which fact most threatens that plan?",
  a:0,
  opts:["The Message Batches API is not offered on every cloud platform that serves Claude","The batch discount is withdrawn for any batched request that also reads from the cache","Batched requests draw down the same rate limits as the live realtime traffic","Batch jobs revert to realtime pricing whenever they finish in under one hour"],
  why:"The Message Batches API is offered on Anthropic-operated platforms, not on every cloud platform, so jobs on the third-party platform may have to run at realtime prices. The batch discount stacks with the cache multipliers rather than being withdrawn, batches have their own rate limits and queue, and nothing reprices a batch for finishing quickly."},

{ id:"dp-e6-13", exam:"CCDV-P", d:"e6", kind:"recall", sk:"DVP-6.1",
  q:"A team lowers the effort setting on a summarization route, expecting it to guarantee that no summary exceeds 400 output tokens, which a downstream system requires. What does the effort setting actually provide?",
  a:3,
  opts:["A strict token budget, so low effort caps total output at a fixed fraction of max_tokens","A cap on thinking tokens only, leaving the visible output length entirely unchanged","A hard ceiling on output that replaces max_tokens once any effort level is chosen","A behavioral signal for depth; <code>max_tokens</code> remains the only hard limit on output"],
  why:"Effort is a behavioral signal: at lower levels the model thinks less, makes fewer tool calls and writes more tersely, but it still thinks on hard problems and is not held to a budget. Only <code>max_tokens</code> is a hard limit on output, so a strict 400-token requirement needs it (plus a tight format), not effort. Effort shapes visible output too, not only thinking."},

{ id:"dp-e6-14", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.2",
  q:"A report generator calls the Messages API without streaming to produce 6,000-word analyses. Some requests fail with client-side HTTP timeouts before the response arrives, although the model would have finished. Which change addresses the failures?",
  a:1,
  opts:["Raise max_tokens so the model is allowed to complete each report in one pass","Stream the response, which keeps the connection active as output is produced","Add a cache breakpoint after the instructions so generation itself runs faster","Split each report into parallel tool calls so the output arrives in one burst"],
  why:"Streaming does not make generation faster, but it delivers output as it is produced and avoids timeouts on long responses. Caching shortens input processing and time to first token, not the generation of 6,000 words; raising <code>max_tokens</code> permits longer output rather than preventing a timeout; and tool calls do not change how the response is delivered."},

{ id:"dp-e6-15", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.2",
  q:"An agent harness runs the model's parallel tool requests concurrently, then sends each tool result back in its own separate user message. Over later turns, the model increasingly requests tools one at a time. What should the harness change?",
  a:2,
  opts:["Add a system prompt line ordering the model to always call tools in parallel","Execute the tools sequentially so that results arrive in a predictable order","Return all results of a turn together in a single user message, not several","Send each result as soon as it finishes so the model can begin on it sooner"],
  why:"Results from parallel tool calls should go back together in one user message; splitting them across messages works against the model making parallel calls in future turns, which matches the drift seen. Sequential execution throws away the concurrency gain, a prompt line does not undo the message pattern causing the behavior, and sending results one by one is that pattern."},

{ id:"dp-e6-16", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.2",
  q:"A returns agent must look up a customer ID from an email address, then use that ID to fetch the order, then use the order's carrier code to query shipment status. Each lookup takes about a second. An engineer proposes enabling parallel tool calls to cut latency. What should the team expect?",
  a:3,
  opts:["About a two-thirds cut, since all three lookups would now run at the same time","A large gain only once the three lookups are returned in one user message","A faster result, but only if each lookup is moved into its own parallel subagent","Little gain, because each lookup needs the previous result before it can start"],
  why:"Parallel tool calls overlap calls that are independent within one turn; they do nothing for a chain where each step needs the previous result. Grouping results into one message matters only for independent calls, and parallel subagents help when a task splits into several independent chains, not one dependent chain. Faster tools or fewer turns are the levers here."},

{ id:"dp-e6-17", exam:"CCDV-P", d:"e6", kind:"recall", sk:"DVP-6.1",
  q:"A deploy changes only the description of one tool in an agent's tool list, leaving the system prompt and conversation untouched. How does this affect prompt caching?",
  a:0,
  opts:["The whole cached prefix misses, because tools come first and the match is a prefix match","Only the tool section is rewritten; the cached system prompt and messages are still read","Nothing changes, because tool definitions sit outside the prefix that caching matches","Only requests that call the changed tool miss; requests using other tools still read cache"],
  why:"Caching is a prefix match over tools, then system, then messages. A change in the tools section alters the prefix from its start, so the system prompt and messages after it can no longer be read from the old cache entries. Tools are part of the prefix, and caching does not work per section or per tool called."},

{ id:"dp-e6-18", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.1",
  q:"A research agent already caches its system prompt, tools and conversation history each turn, so repeated input is cheap. On long tasks, though, input tokens per turn keep climbing toward the context limit. What keeps the history from growing without bound?",
  a:1,
  opts:["A one-hour cache lifetime, so older turns stay readable from the cache","Context editing or compaction, which trims or condenses earlier turns","More cache breakpoints, so that each earlier turn is cached separately","Lower effort, so the model sends a shorter copy of the history each turn"],
  why:"Every turn resends the accumulated history. Caching makes that repeated part cheap but does not shrink it, so a longer lifetime or extra breakpoints leave the token count growing. Context editing or compaction removes or condenses earlier content and keeps the history bounded. Effort changes thinking and output, not the history the harness sends."},

{ id:"dp-e6-19", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.1",
  q:"After a prompt change, a team re-runs extraction over two million archived documents through the realtime API during business hours. Live users in the same workspace start getting rate-limit errors. What is the better way to run the backfill?",
  a:3,
  opts:["Run it in business hours on a smaller model, so each request uses fewer tokens","Raise the workspace spend limit so the backfill fits alongside the live traffic","Keep it on the realtime API and retry each rate-limited request with backoff","Submit it through the Message Batches API, which has its own limits and queue"],
  why:"Nobody waits on a backfill, so it belongs in Message Batches, which is discounted and has its own rate limits and queue, leaving realtime headroom for live users. Retrying with backoff keeps competing for the same limits, a spend limit is a budget backstop rather than a rate limit, and a smaller model is an unmeasured quality trade that still draws on the live limits."},

{ id:"dp-e6-20", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.1",
  q:"A nightly job submits 50,000 classification requests as one message batch and writes the results into a table by matching the nth result to the nth input row. Spot checks find labels attached to the wrong rows. What is the cause?",
  a:2,
  opts:["The batch was too large and should be split into smaller batches of a thousand each","Batched requests run on a different model version than realtime ones, so labels drift","Batch results can arrive in any order and must be matched on each request's custom ID","Results expire from the cache before the job reads them, so some rows get stale labels"],
  why:"Batch results come back when the batch ends, in any order, keyed by the custom ID given to each request. Matching by position mislabels rows whatever the batch size. Batch processing does not swap model versions, and the cache plays no part in how results are returned."},

{ id:"dp-e6-21", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.2",
  q:"A support agent's median latency is fine, but its p99 is five times the median. Traces show the slow requests are almost all ones where an inventory tool occasionally hangs for 20 seconds. Which response targets this?",
  a:0,
  opts:["Put a timeout on the inventory tool, with a retry or hedge, and fix its performance","Lower effort across the whole route so the model spends less time thinking each turn","Stream the final answer so users see text sooner on the slowest of the requests","Cache the system prompt and tools so the slow requests start generating sooner"],
  why:"A high-variance slow tail traced to a hanging tool calls for tool-side fixes: timeouts, hedging and performance work on the tool. Lower effort and caching shorten model time on every request but leave a 20-second tool hang in place, and streaming changes what users see, not the wait on the tool."},

{ id:"dp-e6-22", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.1",
  q:"A product-description generator's usage logs show about 800 input tokens per request, all unique product specs, and about 2,500 output tokens. The team proposes prompt caching to cut cost. What is the better first lever?",
  a:1,
  opts:["Add a one-hour cache lifetime so that the product specs are reused across sessions","Cut output with a tighter format and test lower effort, since output dominates","Cache the specs anyway, since cache reads cost a small fraction of base input","Count tokens with the token counting endpoint to forecast savings from caching"],
  why:"Output is usually the most expensive token class, and here it is three times the input. The input is short and unique per request, so there is no repeated prefix for caching to reuse, and each cache write would cost more than base input. Tightening the output format and testing a lower effort, behind an evaluation gate, attack the largest cost driver. The token counting endpoint estimates input only."},

{ id:"dp-e6-23", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.2",
  q:"A team puts a small model in front of a large one, escalating when a schema check fails, which happens on about 30% of requests. Median latency falls, but p95 latency rises above the old single-model figure. Why?",
  a:3,
  opts:["The schema check itself adds several seconds to every request that passes through it","The small model streams more slowly than the large one on requests that it completes","Splitting traffic disables streaming on the large model for requests that are escalated","Escalated requests pay for the small model's attempt before the large one even starts"],
  why:"A cascade adds latency on every escalated request: the cheap attempt runs and fails verification before the capable model begins, so the slowest 30% take longer than before while easy requests get faster. Schema validation is a cheap check, small models are not slower to stream, and splitting traffic does not disable streaming."},

{ id:"dp-e6-24", exam:"CCDV-P", d:"e6", kind:"recall", sk:"DVP-6.2", multi:true,
  q:"Which TWO latency levers reduce the time the server actually spends on a request or agent turn, rather than only shortening the wait users perceive?",
  a:[1,3],
  opts:["Streaming the response as tokens are produced","Caching a long, repeated prefix at a checkpoint","Showing a progress indicator while the agent works","Running independent tool calls concurrently"],
  why:"Cached input is processed faster than uncached input, which shortens time to first token, and concurrent execution of independent tool calls cuts an agent turn's wall-clock time. Streaming and progress indicators make waiting feel shorter, and streaming prevents timeouts, but neither makes the server finish sooner."},

{ id:"dp-e6-25", exam:"CCDV-P", d:"e6", kind:"recall", sk:"DVP-6.2",
  q:"On current Claude models, why can lowering the effort setting shorten time to first token, not just total latency?",
  a:2,
  opts:["Lower effort quietly routes the request to a smaller, faster model behind the scenes","Lower effort skips input processing for the cached part of the prompt prefix","Reasoning happens before visible output, and lower effort generally means less of it","Lower effort raises the request's queue priority over higher-effort requests"],
  why:"Thinking happens before the visible answer, so a higher effort setting shows up as a longer silent wait. Lower effort generally means less thinking, fewer tool calls and terser output, so the first token and the total both arrive sooner, at a cost in thoroughness to be measured per route. Effort does not change the model, the queue or how cached input is processed."},

{ id:"dp-e6-26", exam:"CCDV-P", d:"e6", kind:"scenario", sk:"DVP-6.1",
  q:"A platform forecast its quarterly Claude spend as one fleet-wide figure from average cost per request. The bill came in 35% higher, and nobody can say which of its six workloads caused the gap. How should the next forecast be built?",
  a:1,
  opts:["Fleet-wide again, but from average cost per token rather than per request","Per workload, with each one's token profile and cost per completed task","Fleet-wide, with a flat 35% buffer added to cover the observed variance","Per tenant only, since tenant growth rates are what drive fleet spending"],
  why:"Forecast per workload and express results as cost per completed task alongside total spend; when forecast and bill diverge, the per-workload view shows which workload's profile changed, such as longer agent tasks or a broken cache. A fleet average, per token or per request, hides the workload that moved, a flat buffer explains nothing, and tenant segmentation alone misses each workload's token profile."},

/* ---- CCDV-P e7: Runtime Guardrails and Production Security ---- */

{ id:"dp-e7-15", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.1", volatile:true, contentDate:"2026-12-16",
  q:"A team's Claude Code settings deny <code>Bash(git push *)</code> and also allow <code>Bash(git push origin feature/*)</code>, intending to permit pushes to feature branches only. What happens when the agent runs <code>git push origin feature/login</code>?",
  a:1,
  opts:["It runs, because the more specific allow rule takes precedence over the broader deny","It is blocked, since deny is evaluated first and an allow cannot carve it open","It prompts the user, because conflicting deny and allow rules fall back to the ask rule","It runs, because allow rules defined later in the file override earlier deny rules"],
  why:"Permission rules are evaluated deny first, then ask, then allow, and a broad deny cannot be carved open by a narrower allow. Neither specificity nor file order reverses that, and a conflict does not fall back to asking. To permit feature-branch pushes, narrow the deny rule itself."},

{ id:"dp-e7-16", exam:"CCDV-P", d:"e7", kind:"recall", sk:"DVP-7.1", volatile:true, contentDate:"2026-12-16",
  q:"A Claude Code PreToolUse hook inspects a Bash command, finds nothing wrong, and exits 0 without printing any decision. What happens to the tool call?",
  a:3,
  opts:["The call is approved and runs, skipping any permission prompt the rules would show","The call is blocked, because a hook must return an explicit allow for a call to run","The call is deferred until a second hook in the chain returns an explicit decision","The normal permission flow continues, so allow, ask and deny rules still decide"],
  why:"A hook that stays silent does not approve the call; the normal permission flow continues and the configured rules decide. Blocking needs exit code 2 or a JSON deny decision, so silence does not block either, and nothing defers the call to another hook."},

{ id:"dp-e7-17", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.1",
  q:"A team builds its own agent loop on the Messages API, outside Claude Code and the Agent SDK. The agent has a <code>wire_transfer</code> tool, and transfers to new payees must never execute without a human's approval. Where should that rule be enforced?",
  a:2,
  opts:["In the system prompt, and restated in the tool description so the model sees it twice","In an output filter that reviews the model's final answer before the user sees it","In the code path that executes the tool, checked before any transfer request is sent","In a PreToolUse hook entry added to a settings file in the project's repository"],
  why:"In your own harness, the equivalent of a blocking hook is a policy check in the code that executes the tool, before anything is sent, and the approval gate lives there. Prompt and tool-description rules are advice the model can be talked out of, an output filter runs after the transfer has happened, and PreToolUse hooks in settings files belong to Claude Code and the Agent SDK, which a custom loop does not use."},

{ id:"dp-e7-18", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.1",
  q:"A billing agent's <code>charge_card</code> tool sometimes times out, and the harness retries the call. Twice this month a customer was charged two times for one order. Which control prevents this?",
  a:0,
  opts:["An idempotency key on each charge, so a retried call cannot execute a second time","A system prompt rule telling the model never to charge the same order twice","An audit log entry for each charge, so duplicates can be found and then refunded","A longer tool timeout, so that the harness stops retrying the charge prematurely"],
  why:"Idempotency makes a retry safe: a repeated call with the same key cannot execute twice, whatever caused the retry. A prompt rule does not govern the harness's retries, an audit log detects duplicates after the customer is charged, and a longer timeout makes retries rarer without making them safe."},

{ id:"dp-e7-19", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.1",
  q:"An internal assistant answers employee questions by searching a read-only wiki of low-sensitivity documentation. Its input guardrail blocks 6% of queries, nearly all legitimate, and employees have started rephrasing questions to get past it. How should the guardrail be tuned?",
  a:2,
  opts:["Keep blocking when in doubt, since any missed attack is worse than a false block","Add a human approval step for every flagged query before the assistant answers","Minimize false positives: log and review flagged queries rather than block them","Leave the threshold alone and coach employees on phrasing that avoids the filter"],
  why:"Tune each guardrail to its risk tier. A read-only, low-sensitivity flow should minimize false positives and log and review rather than block; a filter that blocks too much teaches users to rephrase around it. Blocking when in doubt and approval gates suit irreversible, external or financial actions, and coaching users around the filter hides the problem."},

{ id:"dp-e7-20", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.2",
  q:"A security dashboard shows an agent's prompt-injection filter blocked 40% more attacks this quarter, and the team reports that the filter is improving. What is missing before that conclusion holds?",
  a:3,
  opts:["A larger share of blocked requests sent to the model for a second safety opinion","A comparison of this quarter's blocked count against the industry's average rate","A lower threshold, so the filter blocks more and its block count rises even further","An estimate of misses, from red-team samples and periodic review of allowed traffic"],
  why:"Counting blocked attacks gives no view of what got through; more blocks may mean more attacks, not a better filter. Only red-team samples and periodic review of allowed traffic estimate false negatives. A second opinion on blocked items says nothing about misses, industry averages do not describe this traffic, and moving the threshold only slides along the existing tradeoff."},

{ id:"dp-e7-21", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.2", volatile:true, contentDate:"2026-12-16",
  q:"A team runs Claude Code with Bash sandboxing on a shared build host to triage issues filed by the public. A red team gets a command that fails inside the sandbox rerun outside it, where it reads files beyond the project. What closes the gap?",
  a:1,
  opts:["Add a system prompt rule forbidding the agent from rerunning commands outside it","Turn off unsandboxed retries and run Claude Code itself inside a container or VM","Tighten the sandbox's network allowlist so that only the issue tracker is reachable","Disable the Read and Edit tools so that only sandboxed shell commands can run"],
  why:"Claude Code's Bash sandbox is not a security boundary on its own: a command can be rerun outside it when permissions allow, and the file tools, hooks and local MCP servers run outside it. Where untrusted input can steer the agent, disable unsandboxed retries and run Claude Code in a container or VM. A prompt rule is advice, an egress allowlist does not restrict reads, and removing file tools leaves the rerun path open."},

{ id:"dp-e7-22", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.2",
  q:"A team's only defense for a document-processing agent that can send email is an input filter matching known prompt-injection phrases. It catches every attack in the team's test set. Why is this not enough?",
  a:0,
  opts:["The filter is pattern-based, so novel injections pass and nothing stops the email","Input filters slow every request, so they should be replaced by output filtering","The test set is too small, and adding more known phrases would make it complete","Input filters only scan user turns, so documents and tool results always bypass them"],
  why:"Input filtering catches known-bad patterns, but novel attacks pass, and with no other layer an injection that slips through can still send email. Controls that do not depend on recognizing the attack, such as recipient allowlists or approval on the send tool, must back it up. More phrases cannot list unseen attacks, and output filtering is too late once an email has gone."},

{ id:"dp-e7-23", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.2",
  q:"A company's MCP policy allowlists approved servers by the name in each user's configuration, such as <code>github</code>. A developer adds an unvetted server and names it <code>github</code>. What should the policy match on instead?",
  a:2,
  opts:["A naming convention that prefixes approved server names with the company's name","A system prompt telling the model to use only tools from approved MCP servers","Each approved server's URL or command, rather than the name a user gave it","A list of approved tool names, so any tool with a matching name is permitted"],
  why:"A server name is a user-chosen label anyone can reuse, so a name allowlist admits an impostor; URL and command entries identify the actual server. A naming convention is still a label, tool names are just as easy to copy, and a prompt rule depends on a model that reads whatever tool descriptions the server supplies."},

{ id:"dp-e7-24", exam:"CCDV-P", d:"e7", kind:"recall", sk:"DVP-7.2", multi:true,
  q:"A research agent reads private project files and untrusted web pages. Which TWO are channels through which injected text could get that private data out?",
  a:[0,2],
  opts:["A rendered answer that embeds a remote image whose URL carries the data","A read of a further private project file into the agent's context window","A write to a shared folder that people outside the company can read","A tool call that sorts and deduplicates results within the local sandbox"],
  why:"Exfiltration paths include rendered links and images, which make the viewer's browser request a URL carrying whatever the injection put in it, and writes to shared locations. Reading another private file widens what is exposed but sends nothing anywhere, and local computation inside the sandbox has no outbound reach."},

{ id:"dp-e7-25", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.3",
  q:"An HR assistant answers employees' questions about their own leave and pay by calling the HR system with a service account that can read every employee's records. What should change?",
  a:3,
  opts:["Tell the model in its system prompt to look up only the asking employee's records","Log every record lookup with the service account's ID for a later monthly review","Rotate the service account's credentials monthly so that a leak expires quickly","Act with the asking employee's own scoped authorization, not the broad account"],
  why:"An agent acting on a user's behalf should carry that user's scoped authorization, never a broad service credential that can reach more than the user could. A prompt rule is advice an injection can override, logging detects misuse after the fact without naming the human, and rotation shortens a leak's life without narrowing what the credential reaches."},

{ id:"dp-e7-26", exam:"CCDV-P", d:"e7", kind:"scenario", sk:"DVP-7.3",
  q:"A team proposes using its APM traces as the audit trail for an agent that changes customer accounts. The traces are sampled at 10%, have arguments redacted, and are kept for 14 days. What is the problem?",
  a:1,
  opts:["The traces need a higher sampling rate, at least 50%, to count as a valid audit trail","Audit needs a separate tamper-resistant log of every action, with its own retention","The traces should drop redaction so that the audit trail captures full arguments","The traces should be encrypted at rest, which is what turns them into audit logs"],
  why:"Audit logs record every security-relevant action (identity, tool, arguments, decision) and must be tamper-resistant and retained per policy, separately from debugging telemetry that may be sampled or redacted. Any sampling rate misses actions, removing redaction from debug traces spreads sensitive data, and encryption protects confidentiality, not completeness or tamper resistance."},

{ id:"dp-e7-27", exam:"CCDV-P", d:"e7", kind:"recall", sk:"DVP-7.3",
  q:"A support agent has a <code>delete_account</code> tool that its role never needs. Which response is least privilege, rather than detection or a compensating control?",
  a:0,
  opts:["Remove the delete tool from the toolset given to that agent's role","Log every call to the delete tool and alert the security team on use","Require a confirmation prompt before any delete call can be executed","Add a system prompt rule saying the agent must never delete accounts"],
  why:"Least privilege removes capabilities: an agent that does not need to delete accounts should not have the tool at all. Logging and alerting is detection, a confirmation prompt is a compensating control, and a prompt rule is advice the model can be talked out of."},

/* ---- CCDV-P e8: Agent Fleet Operations for Software Delivery ---- */

{ id:"dp-e8-13", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.1",
  q:"A coordinator is planning a 12-agent Python version migration. Two of the tasks both require restructuring the same shared authentication module. How should the coordinator schedule those two tasks?",
  a:1,
  opts:["Run them in parallel worktrees and let the merge queue resolve the overlap","Run them one after the other, so the second builds on the first's result","Run them in parallel on one shared branch so each sees the other's edits","Let the two agents negotiate the split between themselves as they work"],
  why:"When two agents must touch the same area, sequence them rather than parallelize them: fan-out only pays off for independent pieces. Separate worktrees isolate the edits but guarantee a conflict at merge, a shared branch reintroduces the race condition isolation exists to prevent, and deciding the units is the orchestrator's job, not something workers should negotiate mid-run."},

{ id:"dp-e8-14", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.1",
  q:"In a fleet migration, three coding agents change the signature of a shared API client and nine agents update its callers. All twelve were launched together, and the build stays red whatever order the branches are merged in. What should change on the next run?",
  a:0,
  opts:["Land the three interface changes first, then launch the caller updates","Merge the caller branches first so the interface changes rebase onto them","Give the nine caller agents a stronger model so they infer the new shape","Squash all twelve branches into one change so the build is checked once"],
  why:"Dependencies must be explicit: when some tasks change a shared interface and others consume it, the interface changes land first, or consumers build against the old shape and no merge order keeps the build green. A stronger model cannot see an interface that does not exist yet, and squashing everything into one change destroys the attribution a merge queue gives you."},

{ id:"dp-e8-15", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.1",
  q:"Forty agent branches in a lint-rule rollout each passed their own tests and were merged. The combined main branch now fails its full test suite. Which gate was missing from the merge plan?",
  a:2,
  opts:["A stronger reviewer model on each branch to catch its individual bugs","A rule that each agent must report its own test results in the PR","A full-suite run on the integrated result, not only on each branch","Longer-running branches so each agent can finish all of its changes"],
  why:"Each branch should pass its own tests, and the integrated result must also pass the full suite, because changes that are correct alone can conflict semantically together. Per-branch review and self-reported results only re-check each branch in isolation, and longer branches merged at the end conflict more, not less."},

{ id:"dp-e8-16", exam:"CCDV-P", d:"e8", kind:"recall", sk:"DVP-8.1",
  q:"In Claude Code fleet telemetry, which pattern most likely points at a tool, environment or credential failure rather than at the model or the prompt?",
  a:1,
  opts:["One cohort's turn counts running far above the norm for its tasks","One tool's error rate rising at once across many different agents","Cost per merged change rising steadily after a prompt update","Many unattended runs sitting stalled at interactive permission prompts"],
  why:"A spike in one tool's error rate across many agents points at the tool, its environment or its credentials, since unrelated agents are failing at the same place. High turn counts in one cohort suggest looping on a task shape or flaky test, rising cost per merged change suggests a prompt, model or effort regression, and stalls at permission prompts mean unattended runs are waiting for a human."},

{ id:"dp-e8-17", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.1",
  q:"After a system-prompt update to a fleet of test-fixing coding agents, every run still completes successfully, but fleet telemetry shows cost per merged change up 40%. How should the team treat this?",
  a:3,
  opts:["As acceptable, because every run completed with a success status","As noise, since cost varies run to run and success rates held","As a model issue only, to be fixed by moving to a stronger model","As a regression to investigate, even though no individual run failed"],
  why:"A jump in cost per merged change after a model or prompt update is a regression even if every run technically succeeded; likely causes include the prompt change itself or more retries. Success status alone hides the cost, a sustained 40% shift across the fleet is not run-to-run noise, and jumping to a stronger model ignores that the prompt is what changed."},

{ id:"dp-e8-18", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.2",
  q:"A vendor pitches its AI code reviewer by noting that it raises three times as many findings per pull request as your current tool. What should decide whether it may gate merges on your repositories?",
  a:1,
  opts:["Its finding count, since more findings means fewer escaped defects","Measured precision per issue class from shadow mode against your reviews","Its recall alone, since catching every issue matters more than the noise","The vendor's published benchmark scores across public repositories"],
  why:"Raw finding counts say nothing about quality. A reviewer earns gating for a class of change by showing high precision there in shadow mode on your own changes, so that a block almost always marks a real issue. Recall decides how much human review it complements, not whether it may gate, and a vendor benchmark is not calibration on your codebase."},

{ id:"dp-e8-19", exam:"CCDV-P", d:"e8", kind:"recall", sk:"DVP-8.2",
  q:"During an AI code-review rollout, the reviewer comments visibly on pull requests but humans make every merge decision. Which exit criterion earns it the next step?",
  a:2,
  opts:["Agreement with human findings measured privately on enough changes","No drift in its findings after a model or prompt change","Low false-positive rate and developers finding its comments useful","Sustained high recall on every class of issue it comments on"],
  why:"Visible comments with humans deciding is the advisory phase; it exits on a low false-positive rate and comments developers find useful, before scoped gating. Measuring private agreement with humans is the shadow phase's exit, no drift after changes belongs to continuous calibration, and gating is earned per class on sustained precision, not blanket recall."},

{ id:"dp-e8-20", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.2",
  q:"An AI code reviewer now gates a class of low-risk configuration changes, and humans no longer see those pull requests before merge. How should the team detect the reviewer's quality drifting over time?",
  a:3,
  opts:["Trust the gate, since it already passed calibration in shadow mode","Raise the reviewer's effort level so its judgments stay consistent","Ask the authoring agents to report whether each change felt risky","Have humans periodically audit a sample of the low-risk merged changes"],
  why:"Sampling audits, in which humans periodically review low-risk merged changes, are how drift is detected once a gate takes humans out of the path; human oversight moves rather than disappears. Calibration is not permanent, higher effort does not measure anything, and an authoring agent's self-report is a claim, not an independent check."},

{ id:"dp-e8-21", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.3", volatile:true, contentDate:"2026-12-16",
  q:"A nightly Claude Code job runs headless with <code>claude -p</code> and keeps stalling: it waits at permission prompts that nobody is awake to answer. Which permission setup fits the job?",
  a:1,
  opts:["Switch the job to bypassPermissions mode so no prompt ever appears again","Pre-approve the tools the job needs and use <code>dontAsk</code> mode to deny the rest","Keep the default mode and page an on-call engineer to answer each prompt","Raise the turn budget so the run outlasts the prompts until the morning"],
  why:"Unattended runs need every permission decided in advance: an allowlist of exactly the tools the job needs, plus <code>dontAsk</code> mode, which auto-denies anything that would otherwise prompt. Bypass mode skips prompts by approving broadly and is commonly disabled by policy, paging a human defeats the point of a nightly job, and a bigger budget just lets a stalled run sit longer."},

{ id:"dp-e8-22", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.3",
  q:"A scheduled agent posts to the team channel only when it finds a vulnerable dependency. Its job credential expired, it has not run for nine days, and nobody noticed. Which notification change fits?",
  a:0,
  opts:["Alert when an expected run fails to happen, not only on findings","Post a full report every night, whether or not anything has changed","Lengthen the credential's lifetime so the job is less likely to lapse","Send findings to a second channel so more people are likely to see them"],
  why:"A silent scheduled job is itself a failure, so notification design should alert when an expected run does not happen. A nightly full report regardless of change soon goes unread, a longer credential lifetime only delays the next silent lapse, and a second channel does nothing when there are no findings to send."},

{ id:"dp-e8-23", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.3",
  q:"An unattended migration agent posted a blocker to its owner's channel on Friday evening, as designed. By Monday morning nobody had acknowledged it. Which change to the notification design fits?",
  a:3,
  opts:["Repeat the same blocker message in the channel every hour until seen","Let the agent pick the likelier answer itself after a fixed timeout","Stop posting blockers and include them in the final report instead","Escalate to a backup contact when a blocker goes unacknowledged"],
  why:"Notification should escalate when nobody acknowledges, so a blocker reaches someone who can act. Hourly repeats in the same channel add volume, not signal; guessing on a decision that belongs to a person is exactly what the agent should not do; and burying blockers in a final report delays them further."},

{ id:"dp-e8-24", exam:"CCDV-P", d:"e8", kind:"recall", sk:"DVP-8.3", volatile:true, contentDate:"2026-12-16",
  q:"In a CI job where <code>claude -p</code> runs on pull requests from forks, what does adding the <code>--bare</code> flag do?",
  a:0,
  opts:["Skips auto-discovery of the project's hooks and its <code>.mcp.json</code> servers","Denies every tool call that would otherwise stop and prompt for approval","Caps the run's spend at a dollar amount set for each invocation","Strips the system prompt so only the user's message reaches the model"],
  why:"Without <code>--bare</code>, <code>claude -p</code> runs the hooks in the checked-out project's settings and connects the servers in its <code>.mcp.json</code> with no trust prompt, which a malicious fork can exploit; <code>--bare</code> skips that auto-discovery. Denying unapproved calls is <code>dontAsk</code> mode and capping spend is <code>--max-budget-usd</code>; the three are paired, not interchangeable."},

{ id:"dp-e8-25", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.4", volatile:true, contentDate:"2026-12-16",
  q:"An organization's Claude Code managed settings register its security-audit hooks. A review finds that some repositories also commit their own hooks, which run in developers' sessions. Which managed setting stops the repository hooks from running?",
  a:2,
  opts:["<code>allowManagedPermissionRulesOnly</code>, so only managed rules apply","<code>disableBypassPermissionsMode</code>, so sessions cannot skip hooks","<code>allowManagedHooksOnly</code>, so only organization hooks run","<code>deniedMcpServers</code>, so project-added servers are blocked"],
  why:"<code>allowManagedHooksOnly</code> restricts hooks to those the organization deploys. <code>allowManagedPermissionRulesOnly</code> locks permission rules, not hooks; <code>disableBypassPermissionsMode</code> prevents bypass mode; and <code>deniedMcpServers</code> blocks MCP servers. Each is a separate control for a separate surface."},

{ id:"dp-e8-26", exam:"CCDV-P", d:"e8", kind:"scenario", sk:"DVP-8.4", volatile:true, contentDate:"2026-12-16",
  q:"A regulated team must give every developer's Claude Code exactly the same set of MCP servers, with no additions and no removals, rolled out through device management. Which mechanism fits best?",
  a:1,
  opts:["An <code>allowedMcpServers</code> list from which users choose the servers they want","A <code>managed-mcp.json</code> file that device management deploys to each machine","A project <code>.mcp.json</code> file committed to every repository the team uses","A <code>deniedMcpServers</code> list naming every server outside the approved set"],
  why:"A fixed MCP server set is delivered as a <code>managed-mcp.json</code> file deployed by device management. An allowlist only limits which servers users may add, so each developer can still end up with a different subset; a committed <code>.mcp.json</code> is project configuration users can change; and a denylist cannot enumerate every other server or make the approved ones present."},

{ id:"dp-e8-27", exam:"CCDV-P", d:"e8", kind:"recall", sk:"DVP-8.4", volatile:true, contentDate:"2026-12-16",
  q:"A developer launches Claude Code with a command-line settings flag that sets a key the organization also sets in managed settings. Which value applies?",
  a:0,
  opts:["The managed value, except a stricter local value on a few security keys","The command-line value, since flags given at launch override every file","The project value, since repository settings sit closest to the code","The command-line value, but only for keys that loosen permission rules"],
  why:"Managed settings sit at the top of the precedence order: nothing in user, project or local settings, or a command-line settings flag, overrides a managed key, apart from a few security keys where a stricter local value is honored. A launch flag never loosens policy, and project settings rank below managed ones."},

/* ---- CCAO-F a4: Task Definition and Prompting ---- */

{ id:"as-a4-14", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.3",
  q:"A benefits coordinator asks Claude for a FAQ on her company's new parental-leave policy, but gives no policy details. The draft is generic. A colleague suggests starting the prompt with \"You are a senior HR policy expert.\" Why is that the wrong repair?",
  a:2,
  opts:["A role line only works when it is placed at the end of the prompt","Claude ignores role lines in claude.ai and uses them only in Projects","A role sets register and depth but cannot supply policy facts never given","An expert persona makes the FAQ too technical for the employees reading it"],
  why:"A role shapes vocabulary, depth and who the output is pitched at; it adds no knowledge. The draft is generic because the policy details are missing, so the repair is to supply them. Role lines are not position-dependent or Project-only, and the problem is not that the result would be too technical."},

{ id:"as-a4-15", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.1",
  q:"A regional sales manager asks Claude to draft a note to her team about \"the PSR changes.\" Internally PSR means the partner service review; Claude writes confidently about a pricing strategy review. Which addition to the prompt would have prevented this?",
  a:0,
  opts:["One sentence defining PSR as the partner service review","A request that Claude ask questions before it starts writing","A sample note from a past quarter showing the team's format","A role line casting Claude as an experienced sales manager"],
  why:"The miss is missing context: Claude could not know an internal acronym, so one sentence stating it prevents a confident draft built on the wrong assumption. A format sample fixes shape, not meaning; a role adds register, not facts; and relying on Claude to ask questions leaves the gap in the prompt itself."},

{ id:"as-a4-16", exam:"CCAO-F", d:"a4", kind:"recall", sk:"AOF-1.3",
  q:"In prompt diagnosis, what distinguishes an ambiguous instruction from missing context?",
  a:3,
  opts:["An ambiguous instruction produces generic output that could fit any company, while missing context produces output in the wrong format","An ambiguous instruction is fixed by starting a fresh conversation, while missing context is fixed by adding a stronger role line","Missing context is a model limitation that better prompts cannot fix, while ambiguity is something you fix in the prompt wording","Ambiguity lets Claude take a reasonable reading you did not intend; missing context means Claude never had the background you had"],
  why:"Ambiguity means Claude misread what you asked, so you say exactly what you mean, ideally with an example. Missing context means Claude never had the background, so you supply it. Generic company-agnostic output is the missing-context symptom, not ambiguity; neither gap is fixed by a fresh chat or a role; and both are prompt gaps, not model limits."},

{ id:"as-a4-17", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.1",
  q:"A customer-care lead pastes an approved apology email into her prompt as a sample of the team's voice. New drafts now mention the sample's delayed sofa delivery even when the complaint is about billing. What should she do?",
  a:1,
  opts:["Remove the sample and describe the voice in adjectives such as warm and accountable instead","Keep the sample and say it is there to show voice and tone, not content for the new reply","Replace the single sample with five past emails so no one complaint dominates the drafts","Move the sample into a separate chat so Claude reads it before seeing the new complaint"],
  why:"The risk with an example is that Claude copies its content; the repair is to say what the example is for, not to withhold it, because adjectives only gesture at a voice the sample actually carries. Piling on more samples lengthens the prompt without addressing the confusion, and a separate chat means the sample is not in context at all."},

{ id:"as-a4-18", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.1",
  q:"An operations analyst pastes last month's status report as a format example for Claude. That report had a skipped heading, two date formats and an unlabeled table column, and the new reports repeat all three quirks. What is the best fix?",
  a:2,
  opts:["Add a paragraph listing every formatting rule the report should follow","Remove the example, since examples make prompts longer and less reliable","Replace it with a cleaned-up specimen showing the exact structure wanted","Tell Claude to follow the example's structure but fix any mistakes it finds"],
  why:"An example that is itself messy teaches mess, so curate the specimen the way you would a style guide. A paragraph of rules adds competing description that is matched less reliably than a shown shape; dropping the example loses its benefit; and asking Claude to guess which features are mistakes leaves the standard unstated."},

{ id:"as-a4-19", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.1",
  q:"A payroll specialist asks Claude what this year's overtime thresholds are under her company's agreement with the union. The answers have the right layout but wrong numbers. She plans to add three example answers to the prompt. What should she do instead?",
  a:0,
  opts:["Attach the union agreement and ask Claude to answer from it","Add the three examples and also mark the numbers as critical","Ask a more capable model the same question with no other change","Add a role line casting Claude as a labor-relations specialist"],
  why:"Examples help with form such as format, style and voice; they do not make a factual question easier. When the answer depends on facts, supply the source material. Emphasis, a role line or a different model adds no figures Claude was never given."},

{ id:"as-a4-20", exam:"CCAO-F", d:"a4", kind:"recall", sk:"AOF-1.1",
  q:"Beyond the topic itself, what does a research prompt in claude.ai most need to specify?",
  a:3,
  opts:["The audience, tone and length, plus a sample of house style","Explicit permission to speculate and how many options to return","The criteria to judge against and what the analysis should ignore","Its scope, the recency bounds, and that sources must be named"],
  why:"Each task type needs different things said: research needs scope, recency bounds and named sources. Audience, tone and a style sample are the drafting recipe; permission to speculate is for brainstorming; criteria and exclusions are for analysis."},

{ id:"as-a4-21", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.3",
  q:"A product marketer asks Claude for ideas to revive a stalled loyalty program and gets four careful, conventional suggestions her team has already tried. What change to the prompt is most likely to widen what comes back?",
  a:1,
  opts:["Ask for the ideas ranked by expected return with evidence","Say half-formed ideas are welcome and ask for a set number","Attach the program's data and ask which idea is best supported","Add the word \"creative\" in capitals at the start of the prompt"],
  why:"This is a wrong-strategy gap: without explicit permission to speculate and a specific count, brainstorming output drifts toward the safe and conventional. Ranking with evidence and asking for the best-supported idea are analysis recipes that narrow toward one answer, and emphatic capitals add insistence without information."},

{ id:"as-a4-22", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.1",
  q:"A facilities coordinator has Claude pull the lease end date, notice period and rent from 30 office leases into a table. Some leases omit the notice period, and Claude fills those cells with a plausible 90 days. What should her prompt say?",
  a:2,
  opts:["Ask Claude to be especially careful and precise with every date","Ask for a narrative summary of each lease instead of a table","State that a missing value is recorded as \"Not stated\" with no guess","Remove the notice period column so the table contains no guesses"],
  why:"An extraction prompt should name the fields, give a fixed structure, and say what to record when a value is missing, so gaps show up and can be checked. Asking for care adds words without changing the specification, a summary invites paraphrase where a record is needed, and dropping the column loses data she needs."},

{ id:"as-a4-23", exam:"CCAO-F", d:"a4", kind:"recall", sk:"AOF-1.2",
  q:"Why does a single claude.ai request that bundles research, analysis and drafting tend to produce mediocre results at all three?",
  a:0,
  opts:["Each wants different standards, and the research that fed the draft is hidden from review","Claude can perform only one kind of task per conversation and will skip the rest of it","Long requests run out of context, so the later parts of the work are cut off partway","Bundled requests always produce shorter output, so each of the three parts gets less space"],
  why:"Research wants coverage, analysis wants judgment and drafting wants polish; one pass gives none full attention, and by the time you read the draft you cannot see where the research went wrong. Claude can do several tasks in one conversation, and the problem is not length limits or output length."},

{ id:"as-a4-24", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.2",
  q:"A policy officer is building a briefing in stages with Claude: research, then analysis, then draft. The research step returns only three sources, all from one advocacy group. What is the best next move?",
  a:3,
  opts:["Continue to the draft and ask Claude to balance the viewpoints there","Restart and combine all three stages into one more detailed request","Proceed to analysis and note the source gap in the final briefing","Fix the research step now, before any analysis is built on top of it"],
  why:"Staging gives you a place to correct course: fixing a thin research step costs a fraction of rewriting a finished draft built on it. Pushing on to analysis or drafting carries the gap forward, and recombining the stages throws away the checkpoint that caught the problem."},

{ id:"as-a4-26", exam:"CCAO-F", d:"a4", kind:"recall", sk:"AOF-1.3", multi:true,
  q:"An analyst has a prompt that now handles her fixed set of past examples. Which TWO signs indicate she should stop iterating on it?",
  a:[0,2],
  opts:["Her last two edits did not change quality on the fixed set","Some wording still does not feel quite right when she reads it","She is now rewriting for preference rather than a named defect","A brand-new document type gave a weaker result on its first run"],
  why:"Stop when the last edits no longer move quality on the fixed set and you are rewriting for preference, not for a named defect; further polishing tends to overfit. Wording that merely feels off is preference, and a new document type failing is a real case to add to the test set, not a reason to stop."},

{ id:"as-a4-27", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.3",
  q:"A strategy associate's vendor-comparison chat has run long and Claude's answers are vague and hedging. She pastes the same prompt into a new conversation and the answer is just as vague. What does this result tell her?",
  a:2,
  opts:["The old chat was saturated, so she should continue in the new one","The vendor documents are too long and must be split into smaller files","The prompt never stated criteria, so she should add what counts as good","Vagueness is a model limit, so she should switch to a more capable model"],
  why:"The fresh-chat test separates saturation from missing criteria: if the same prompt in a new conversation is just as vague, the criteria were missing all along, and the fix is instructional, naming the audience, the decision and what counts as done. Had it sharpened, it would have been saturation. Splitting files or changing models does not address either cause."},

{ id:"as-a4-28", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.3",
  q:"A finance assistant's invoice-summary prompt worked well for months. This week the summaries miss the payment terms. She has not changed the prompt. What should she do first?",
  a:0,
  opts:["Compare a failing invoice with one that worked to see what changed","Rewrite the prompt from scratch with more detail on payment terms","Add \"ALWAYS include payment terms\" in capitals near the prompt's top","Start a fresh conversation and run the same prompt on the invoices"],
  why:"\"Worked before, not now\" with an unchanged prompt points to changed inputs, so compare a failing input to one that worked. A rewrite discards what was working and hides which change helped, emphasis adds no information, and a fresh chat tests saturation, which is not the likely cause here."},

{ id:"as-a4-29", exam:"CCAO-F", d:"a4", kind:"scenario", sk:"AOF-1.3",
  q:"A recruiter's prompt asks Claude to apply her team's interview-scoring Skill, but the Skill never seems to be used, however she rewords the request. What should she check before rewriting the prompt again?",
  a:3,
  opts:["Whether the prompt is too short to trigger the Skill reliably","Whether a role line naming the Skill's author would activate it","Whether adding the Skill's name in capitals makes it more visible","Whether the Skill is enabled in her settings for this conversation"],
  why:"When a feature never fires, the likely cause is a prerequisite that is off or unset, so check settings before rewriting. Length, a role line and capitals are all prompt changes, and no wording can turn on something that is switched off."},

{ id:"as-a4-30", exam:"CCAO-F", d:"a4", kind:"recall", sk:"AOF-1.1",
  q:"A prompt specifies the output format exactly, five bullets with bold lead-ins, but says nothing about who will read it or why. What is the typical result?",
  a:1,
  opts:["Output that ignores the format, because the audience was not stated","Output that is correctly shaped but pitched at the wrong reader","Output that is accurate and usable, since format carries most weight","Output that is longer than five bullets to cover possible readers"],
  why:"Format alone produces output that is correctly shaped and wrongly pitched: a board summary and an engineering summary can both be five bullets and differ in almost everything else. Audience and purpose carry most of the weight; a missing audience does not make Claude ignore the format or pad its length."},

/* ---- CCAO-F a1: Output Evaluation and Quality Control ---- */

{ id:"as-a1-20", exam:"CCAO-F", d:"a1", kind:"scenario", sk:"AOF-2.1",
  q:"A paralegal uses Claude to draft citation tables for briefs. Checking each table against the case files takes her about as long as building the table by hand did, and every entry still needs that check. What should she conclude?",
  a:2,
  opts:["She should skip the check, since Claude's tables have been accurate so far","She should ask Claude to check its own tables, removing her review step","The task is a poor fit, since checking saves her no time over doing it","She should re-run each table twice and keep entries that agree across runs"],
  why:"Automation whose output takes as long to check as it would to produce yourself is not saving time, and recognizing that is a legitimate reason to judge a task a poor fit. Skipping the check trades time for risk on citations, a classic fabrication carrier; self-review draws on the same reasoning that produced the table; and agreement between runs measures stability, not truth."},

{ id:"as-a1-21", exam:"CCAO-F", d:"a1", kind:"scenario", sk:"AOF-2.2",
  q:"An HR analyst has Claude use code execution to compute average overtime hours by department from an uploaded timesheet export. Rather than re-adding the figures herself, what should she check?",
  a:3,
  opts:["That Claude reports high confidence in the averages when asked to rate them","That a second run of the same request returns identical averages for each team","That the averages appear in a neatly formatted table with clear department labels","That the code read the right columns, handled blank rows, and answered her question"],
  why:"Code-executed analysis changes what you verify: check that the code read the right columns, handled blanks sensibly and answered the question asked, because a correct calculation on the wrong range is still wrong. Stated confidence is not calibrated, a matching second run shows stability rather than correctness, and a neat table is not evidence of anything."},

{ id:"as-a1-22", exam:"CCAO-F", d:"a1", kind:"scenario", sk:"AOF-2.2",
  q:"A market analyst plans to ask Claude to rate its confidence from 1 to 10 for each claim in a draft industry report, then verify only the claims it rates below 7. What is the problem with this plan?",
  a:0,
  opts:["Stated confidence is not calibrated, and is often highest on wrong claims","Ratings below 7 are too strict, so she would end up checking nearly every claim","Claude cannot give numeric ratings, so it will refuse to score individual claims","The cutoff should be 9, since anything Claude rates 7 or 8 is usually accurate"],
  why:"Asking the model how confident it is produces a stated confidence, not a calibrated one, and it is often most confident on exactly the cases it got wrong. Triage should follow the claims' specificity and consequence instead. Moving the cutoff keeps the same flawed signal, and Claude can produce ratings; the trouble is that they do not track accuracy."},

{ id:"as-a1-23", exam:"CCAO-F", d:"a1", kind:"recall", sk:"AOF-2.3",
  q:"When a Claude-assisted document is only an internal working draft for colleagues who know it is a draft, which of its claims still need verifying?",
  a:2,
  opts:["None, since colleagues will correct anything wrong in the next meeting","Every figure, citation and quotation, exactly as for client delivery","Those that someone will act on, such as figures feeding a decision","Only those that Claude flagged as uncertain when it wrote the draft"],
  why:"For an internal draft, what gets verified is the claims someone will act on; external delivery raises the bar to every figure, citation, quotation and named fact. Verifying nothing ignores decisions made from the draft, auditing everything burns review budget that high-stakes work needs, and Claude's own uncertainty flags are not a reliable guide to what is wrong."},

/* ---- CCAO-F a5: Capability, Model, and Context Selection ---- */

{ id:"as-a5-12", exam:"CCAO-F", d:"a5", kind:"scenario", sk:"AOF-3.1",
  q:"A manager is asking Claude a string of quick questions to choose between two meeting times, skimming each reply and moving on. A colleague tells her to have Claude put every reply in an artifact so the answers are better. How should she respond?",
  a:1,
  opts:["Agree, since an artifact makes Claude reason more carefully about the answer","Keep inline replies, since an artifact is for durable work, not better answers","Agree, but only if she also raises the effort setting for each short question","Keep inline replies, but move the conversation into a Project for the context"],
  why:"Artifacts versus inline replies is a durability choice, not a quality one: an artifact suits documents and code you will keep, revise or share, while inline suits short answers you skim and discard. An artifact does not change the reasoning, raising effort for routine questions only costs time, and a Project is for recurring standing context, not a one-off exchange."},

{ id:"as-a5-13", exam:"CCAO-F", d:"a5", kind:"scenario", sk:"AOF-3.2",
  q:"A support team's Project keeps quoting a refund rule from last year's policy document, which was retired in January but is still in the Project's knowledge. A colleague proposes switching to the most capable model at Max effort. What should come first?",
  a:2,
  opts:["Switch to the most capable model at Max effort, as the colleague suggests","Add 'think very hard about which policy applies' to each support question","Remove the retired document and add the current policy to the knowledge","Start a fresh chat in the Project, since the old thread has saturated"],
  why:"Neither tier nor effort fixes a problem that is not about reasoning. Output citing a retired document means the knowledge source is stale, and a more capable model with more effort produces the same wrong answer more thoroughly. Prompt wording does not change the effort setting or the knowledge, and a fresh chat in the same Project loads the same stale document."},

{ id:"as-a5-14", exam:"CCAO-F", d:"a5", kind:"scenario", sk:"AOF-3.3",
  q:"A procurement analyst wants Claude to check the liability clause in one supplier contract. Because the context window is large, she plans to attach all 60 contracts in the shared folder to the same chat. What is the better approach?",
  a:3,
  opts:["Attach all 60, since a larger window makes the model reason more carefully","Attach all 60, since you pay the same however much of the window is used","Attach all 60 but switch to a faster model to offset the extra processing","Attach only the contract in question, the smallest set that does the job"],
  why:"A bigger window is permission to include more when needed, not an obligation to fill it. You pay for what you send, and dumping every related file often hurts retrieval of what mattered. A larger window buys capacity, not better reasoning, and a faster model does nothing about irrelevant material competing for attention."},

{ id:"as-a5-15", exam:"CCAO-F", d:"a5", kind:"recall", sk:"AOF-3.1",
  q:"In claude.ai, which of these tasks gains the least from code-executed analysis?",
  a:1,
  opts:["Totaling a quarter's expenses by department from an uploaded CSV","Rewriting a customer apology letter in a warmer, more personal tone","Charting monthly ticket volumes from a helpdesk export spreadsheet","Computing year-over-year growth for 40 product lines from a sales file"],
  why:"Code-executed analysis is for calculations, data files and charts, anything that must be exact; qualitative reading and writing, such as softening a letter's tone, gains nothing from it. Totals, charts and growth rates computed from data files are exactly where code beats figures written like prose."},

/* ---- CCAO-F a2: Workflow Design and Integration ---- */

{ id:"as-a2-15", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.1",
  q:"A market analyst is building a pricing recommendation with Claude in three stages: Research gathers cited sources, code-executed analysis runs the numbers, and a final stage drafts the plan. Research has just returned twelve cited reports. What should she check before the analysis stage begins?",
  a:2,
  opts:["That the twelve reports are recent enough to cover every competitor","That the final plan's format has been agreed with her manager","That the cited reports exist and say what Claude claims they say","That Claude rates its own confidence in each source as high"],
  why:"The check at the research handoff is whether the sources exist and actually say what is claimed, because the analysis and the plan inherit any error beneath them. A long or recent source list is not verification, Claude rating its own confidence checks nothing, and agreeing the plan's format belongs to the synthesis stage."},

{ id:"as-a2-16", exam:"CCAO-F", d:"a2", kind:"recall", sk:"AOF-4.1",
  q:"In a staged research deliverable built with Claude, which pairing of stage and capability fits best?",
  a:3,
  opts:["Gathering sources from Claude's training data; running figures in chat prose","Gathering sources with code execution; drafting the final plan with Research","Gathering sources, figures and plan together in one well-structured chat turn","Gathering sources with Research mode; running the figures with code execution"],
  why:"Research mode fits the gathering stage because it brings in current, cited sources, and code execution fits the numbers because the calculation is run rather than written out in prose. Training data has a cutoff and no citations, the swapped pairing puts each tool on the wrong job, and asking for everything in one turn skips every checkpoint."},

{ id:"as-a2-17", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.1",
  q:"A Claude-assisted retention plan for a gym chain lists five initiatives, each with an owner, a date and a measure. One of them, 'launch a referral app', does not connect to any finding in the verified research or analysis. What should the analyst do before the plan goes to the regional directors?",
  a:1,
  opts:["Keep it, since an owner, date and measure make it actionable","Tie it to a verified finding, or flag or remove it from the plan","Ask Claude to add web citations that support the referral app idea","Move it to the end of the plan so the strongest initiatives lead"],
  why:"The synthesis check is that every recommendation traces back to verified findings; an owner, date and measure make an initiative actionable but not supported. Searching for citations after the idea is chosen reverses the order of evidence and decision, and moving it down the list leaves an unsupported recommendation in the plan."},

{ id:"as-a2-18", exam:"CCAO-F", d:"a2", kind:"recall", sk:"AOF-4.3",
  q:"In a multi-step Claude workflow, how does a checkpoint differ from the final review?",
  a:0,
  opts:["A checkpoint asks if one stage's output is good enough to feed the next","A checkpoint asks if the finished output is safe to send to its audience","A checkpoint is the same review repeated, with a second reviewer added","A checkpoint is run only when the final review has already found errors"],
  why:"A checkpoint is a deliberate stop between stages that asks whether an intermediate result is good enough to trust as input to the next stage. Asking whether the finished artifact is safe to send is the final review. A checkpoint is not a second reviewer on the same output, and it happens before later stages, not after the final review fails."},

{ id:"as-a2-19", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.3",
  q:"A consultant's competitor-briefing workflow has three checkpointed stages: research, a comparison table, and a narrative draft. The research and the table passed their checkpoints, but the narrative misstates the conclusion the table supports. What is the efficient fix?",
  a:2,
  opts:["Rerun the whole workflow so every stage reflects the same pass","Rewrite it as one longer prompt that covers every stage at once","Rerun only the narrative stage from the checked comparison table","Add a final reviewer, since the checkpoints evidently missed it"],
  why:"Checkpoints let rework restart from the last good stage: the research and table were inspected and trusted, so only the narrative needs redoing. Rerunning everything throws away verified work, collapsing it into one long prompt hides which stage fails, and the checkpoints did not miss anything, because the error arose in the stage after them."},

{ id:"as-a2-20", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.3",
  q:"Each week a team lead edits Claude's draft of the member newsletter in a Project. Her log shows she changes 'customers' to 'members' and deletes a closing sales pitch almost every time. What does this pattern tell her?",
  a:3,
  opts:["The model is unreliable, so editing time belongs in the value estimate","She should switch to a more capable model that infers the house style","The draft is close enough now that the edits can be skipped each week","Those edits are missing instructions to fold into the Project's setup"],
  why:"A recurring manual edit is a missing instruction: writing the term and the no-sales-pitch rule into the Project's instructions removes the edit at its source. Treating it as model unreliability or buying a more capable model skips the diagnosis, and skipping the edits ships drafts the team already knows are wrong."},

{ id:"as-a2-21", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.3",
  q:"A finance team's Project answers staff questions about travel expenses. People keep asking it for the current mileage rate, and it quotes last year's figure, so staff now confirm with finance by email. What is the likely workflow problem?",
  a:0,
  opts:["The Project's reference knowledge is stale and needs updating","The prompt is too short and needs more detailed wording","Staff are phrasing the question inconsistently each time","The model tier is too low to recall the newest mileage rate"],
  why:"When the same question keeps getting a wrong or outdated answer, the knowledge source is missing or stale; the Project can only quote the figure it was given. Longer wording or consistent phrasing cannot supply a new rate, and a more capable model does not know the organization's current rate either."},

{ id:"as-a2-22", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.3",
  q:"An account manager's weekly client-update workflow relied on Claude remembering each client's preferred tone and report format from his past chats. A colleague is taking the workflow over. What must happen for the colleague's runs to match?",
  a:1,
  opts:["Share the old chats so the colleague's Claude absorbs their memory","Write each client's preferences into a Project the colleague can edit","Nothing, because Claude's memory carries over within the workspace","Ask Claude in the colleague's account to recall the clients' preferences"],
  why:"Memory is personal to the user and does not transfer to anyone, so the preferences it held must become shared configuration the new owner can see and change. Sharing chats does not move memory, memory does not carry over within a workspace, and the colleague's Claude has nothing to recall."},

{ id:"as-a2-23", exam:"CCAO-F", d:"a2", kind:"recall", sk:"AOF-4.3",
  q:"Before automating a recurring proposal summary, which examples should a team adopt as its acceptance bar?",
  a:2,
  opts:["An ideal version the manager writes to show what they would like","Sample outputs from a vendor's demo of a similar summary workflow","Two or three past summaries the team actually accepted and sent","The first three drafts Claude produces, once the team approves them"],
  why:"The bar should be real outputs the team already treated as good enough, which also serve as few-shot examples. An imagined ideal sets a standard nobody has met, a vendor demo describes someone else's work, and approving Claude's own first drafts defines good after the fact rather than before automating."},

{ id:"as-a2-24", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.4",
  q:"A team lead tells her group: 'After a month of us correcting its drafts, Claude will have learned our style and we can drop the review step.' What should a colleague correct?",
  a:1,
  opts:["It learns from corrections, but that takes closer to a quarter than a month","Use doesn't retrain it; fold corrections into instructions, keep review","Nothing; the review can be dropped since the drafts already look consistent","A custom-trained model is needed before it can learn the team's style"],
  why:"Using Claude does not retrain it: corrections improve later runs only when written into instructions or examples, and the tool does not become accurate enough to skip review by learning from use. A longer timeline repeats the same false claim, consistency is not accuracy, and no custom model is needed to apply written guidance."},

{ id:"as-a2-25", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.4",
  q:"A sales-operations lead who uses Claude in her company's Team workspace is asked by her director to make Claude's deal summaries post automatically into the finance ledger system. What is the appropriate response?",
  a:3,
  opts:["Build the link herself with a custom connector to keep the pilot fast","Agree, provided she spot-checks the ledger entries every Friday","Decline using Claude for deal summaries, since ledger data is off-limits","Take it to the ledger's owners and IT, who own that integration"],
  why:"Technical integration into a financial system belongs with the people accountable for it, and recognizing that boundary is part of the role. Building it herself takes on design she cannot own, a Friday spot-check finds errors after they are already in the books, and abandoning the summaries throws away a use that works."},

{ id:"as-a2-26", exam:"CCAO-F", d:"a2", kind:"scenario", sk:"AOF-4.2",
  q:"A Claude pilot that drafts a weekly operations summary met its acceptance bar over eight weeks, with review time measured. The manager now wants the same setup to produce next month's quarterly board strategy pack. What is the sound response?",
  a:0,
  opts:["Treat the pack as a new task needing its own bar and pilot","Extend it, since eight good weeks show the workflow is reliable","Extend it, but have two reviewers read the pack instead of one","Decline, since the pilot showed Claude only suits weekly work"],
  why:"A successful pilot is evidence about that task under that review regime, not a license for adjacent, more ambiguous work; the board pack needs its own acceptance bar and trial. Eight good weeks say nothing about a different deliverable, extra reviewers without a bar have nothing to check against, and the pilot did not show Claude is limited to weekly work."},

{ id:"as-a2-27", exam:"CCAO-F", d:"a2", kind:"recall", sk:"AOF-4.2",
  q:"When a team redesigns a workflow around Claude, at what level should the delegation decision be made?",
  a:1,
  opts:["Per workflow, so the whole process is either automated or not","Per step, assigning each as AI-executed, reviewed or retained","Per team, based on how comfortable its members are with AI tools","Per tool, according to which Claude features the plan includes"],
  why:"Delegation is decided step by step, using reversibility, stakes, the need for judgment or empathy, and accountability. A single workflow-level call over-delegates consequential steps or under-uses Claude on routine ones, and team comfort or plan features do not tell you who should own a given step."},

/* ---- CCAO-F a6: Configuration and Knowledge Management ---- */

{ id:"as-a6-12", exam:"CCAO-F", d:"a6", kind:"scenario", sk:"AOF-5.2", volatile:true, contentDate:"2026-12-16",
  q:"A support lead connects her company's ticketing tool to Claude so it can read tickets and draft weekly summaries of recurring issues. The connector also offers tools that update and close tickets. What should she do with those tools?",
  a:2,
  opts:["Set them to 'Allow always' so the weekly summaries run without interruption","Leave them on, since Claude only uses the tools that a request mentions","Turn them off, since the workflow only reads tickets and never changes them","Ask a Team Owner to remove the connector and upload ticket exports instead"],
  why:"Once a connector is connected, turn off the tools the workflow does not need, such as tools that edit or close records when you only read them. That prevents unintended changes, whether by mistake or through injected instructions. 'Allow always' is for tools you trust to run unsupervised, leaving write tools on relies on Claude never reaching for them, and swapping to static exports would make weekly summaries stale."},

{ id:"as-a6-13", exam:"CCAO-F", d:"a6", kind:"scenario", sk:"AOF-5.3",
  q:"A Project owner knows her proposal Project tends to overstate delivery timelines for custom integrations, and she catches this by hand on every draft. A colleague takes over the Project next month. What should she do about the weakness?",
  a:1,
  opts:["Leave it out, since recording a flaw undermines the team's trust in the Project","Write the known weakness into the Project's instructions so it gets checked","Tell the colleague verbally at handover, since it is a quirk rather than a rule","Switch the Project to a more capable model so the weakness goes away on its own"],
  why:"Known limitations belong in the configuration itself: a documented weakness is one the next person checks for, while one left unmentioned is discovered in front of a client. Leaving it out to protect trust gets this backwards, verbal handover fails the test of a colleague using the Project without asking you, and a model change does not guarantee the miss disappears."},

{ id:"as-a6-14", exam:"CCAO-F", d:"a6", kind:"scenario", sk:"AOF-5.4",
  q:"In a shared reporting Project, team members keep editing every draft by hand to change 'customers' to 'members', the organization's preferred term. Each person fixes it separately in every report. What does this signal, and what fits?",
  a:3,
  opts:["A model limitation: switch to a more capable tier that follows house terms","A one-off issue: keep correcting it by hand, since edits take only seconds","A memory issue: ask each member to tell Claude in personal chats to remember","A decay signal: fold the terminology rule into the Project's instructions"],
  why:"A team that keeps correcting the same miss is a decay signal; the fix is to fold the correction into the Project's instructions (or a Skill) so every chat starts from it. The term was never stated, so a stronger tier has nothing to follow, repeated hand edits are the cost configuration removes, and memory is personal, so one person's remembered rule binds nobody else."},

{ id:"as-a6-15", exam:"CCAO-F", d:"a6", kind:"recall", sk:"AOF-5.1", volatile:true, contentDate:"2026-12-16",
  q:"In a Project set up for one client workstream, which layer accumulates what Claude learns about that client's preferences across the workstream's chats?",
  a:0,
  opts:["The Project's own memory, scoped to that workstream","The Project's instructions, rewritten after each chat","A Skill that records preferences as its procedure runs","Each member's account memory outside the Project"],
  why:"In a well-configured Project, instructions say how to behave, knowledge holds what to know, a Skill holds a procedure, and Project memory, which is kept separate from other Projects, accumulates what is learned within that workstream. Instructions are standing rules, not a running log; a Skill packages a workflow; and account memory is personal and can carry details across clients."},

{ id:"as-a6-16", exam:"CCAO-F", d:"a6", kind:"recall", sk:"AOF-5.3",
  q:"Applying the test of a colleague using a team Project next month without being able to ask you anything, which item belongs in the Project's instructions?",
  a:2,
  opts:["The full brand style guide, pasted in so every rule stays visible to Claude","This week's sales figures, since the next report will need them too","The date of their last revision, so anyone can tell if they are current","An exception written for one awkward client document last Tuesday"],
  why:"Instructions that hold up state what the Project is for, the audience and format, known limitations, and a date so anyone can see whether they are current. A full style guide is reference material for knowledge, and this week's data and one-off exceptions belong in individual prompts; in the instructions they would shape every later conversation."},

/* ---- CCAO-F a3: Responsible Use, Data Protection, and Governance ---- */

{ id:"as-a3-15", family:"chat-memory-controls", exam:"CCAO-F", d:"a3", kind:"recall", sk:"AOF-6.2", volatile:true, contentDate:"2026-12-16",
  q:"In Claude, what does turning memory off for a single chat do?",
  a:1,
  opts:["The chat is kept out of history and cannot be searched later","The chat stays in history, but memory is neither used nor saved","The chat's existing memories are deleted when the chat is closed","The chat is exempted from organization retention and export policy"],
  why:"With memory off for one chat, the conversation remains in chat history but Claude neither uses nor saves memory in it. Keeping a chat out of history and later search describes an incognito chat; neither control deletes existing memories, and no chat mode overrides organization retention or export policy."},

{ id:"as-a3-16", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.2", volatile:true, contentDate:"2026-12-16",
  q:"A freelance consultant uses Claude with memory on for two competing retail clients. She wants Claude to keep building each client's context without either client's terminology drifting into the other's work. What setup fits?",
  a:0,
  opts:["A separate Project per client, since each keeps its own memory","One shared chat, telling Claude to keep the clients' details apart","Incognito chats for both clients, so neither builds up any context","Pausing memory entirely whenever she works on either client's files"],
  why:"Each Project keeps its own memory, separate from other Projects, so per-client Projects let context build without crossing over. An instruction to keep details apart is not a control, and incognito chats or pausing memory stop the drift only by giving up the context she wants Claude to keep."},

{ id:"as-a3-17", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.2",
  q:"A company has approved its production Enterprise workspace for customer data. A vendor offers the team a separate trial tenant to test a new Claude feature, and an analyst wants to upload real customer records there to make the test realistic. What governs the decision?",
  a:2,
  opts:["The trial tenant runs the same Claude, so the existing approval covers it","The upload is fine if the trial tenant's chats are run in incognito","Approval attaches to a deployment; the trial tenant needs its own","The upload is fine once the analyst deletes the chats after testing"],
  why:"Approval is per deployment, not per brand or model: a pilot or trial tenant is a different environment from the approved production workspace, with its own administration and retention. Incognito controls personal history, not where data goes, and deleting chats afterwards does not undo the disclosure."},

{ id:"as-a3-18", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.1",
  q:"An AI review group approves a proposal to summarize customer complaint emails as 'appropriate with safeguards'. The only safeguard recorded is 'staff should be careful with personal details.' What is wrong with the approval?",
  a:3,
  opts:["Nothing; the classification is right and the caution is recorded","The use should have been classified inappropriate given the data","It should require a legal review of every summary before use","It needs a specific control, such as de-identifying before upload"],
  why:"'Appropriate with safeguards' depends on the safeguards being specific controls, such as de-identifying first, reviewing before sending or restricting a connector's scope; 'be careful' is not a safeguard. The classification itself is reasonable for useful but sensitive work, and a legal review of every summary adds a control the risk does not call for."},

{ id:"as-a3-19", exam:"CCAO-F", d:"a3", kind:"recall", sk:"AOF-6.1",
  q:"Why should an AI review group write down the rationale for each use-case classification it makes?",
  a:1,
  opts:["So the proposer can appeal the decision to Anthropic's policy team","So the next reviewer can apply the same standard to similar cases","So Claude can read the rationale and classify future proposals itself","So the classification never needs revisiting when the tools change"],
  why:"The documented rationale is what lets the next reviewer apply the same standard, so decisions stay consistent across reviewers and over time. It is not an appeal route to Anthropic, classification stays a human judgment rather than something handed to Claude, and a written reason does not freeze a decision when tools or risks change."},

{ id:"as-a3-20", exam:"CCAO-F", d:"a3", kind:"recall", sk:"AOF-6.1", multi:true, volatile:true, contentDate:"2026-12-16",
  q:"Under the Anthropic Usage Policy, which TWO conditions must a high-risk use, such as Claude helping decide loan applications, meet?",
  a:[1,3],
  opts:["A qualified reviewer samples one result in ten for consistency each month","A qualified person reviews and can change each result before it applies","An appeal route lets anyone who disagrees challenge the decision later","People affected are clearly told that AI was used in the decision"],
  why:"High-risk uses can proceed only when a qualified person meaningfully reviews each individual result, with authority to change it, before it takes effect, and the people affected are told AI was used. Sampling one in ten leaves most decisions unreviewed, and an appeal route afterwards puts the burden on the person already harmed."},

{ id:"as-a3-21", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.1", volatile:true, contentDate:"2026-12-16",
  q:"An HR team wants Claude to infer each employee's emotions from transcripts of recorded team meetings, flagging anyone who seems disengaged for a manager to review. How should the use be classified?",
  a:2,
  opts:["Appropriate with safeguards, since a manager reviews every flag","Appropriate, since the meetings were already recorded with consent","Prohibited; a per-flag reviewer doesn't change what the use is","High-risk, so it needs a qualified reviewer on each flag first"],
  why:"The Usage Policy prohibits using emotion recognition to infer a person's emotions except for medical or safety reasons, and prohibited uses cannot be rescued by safeguards. A manager reviewing flags, recording consent, or treating it as high-risk with per-item review all leave the use itself unchanged."},

{ id:"as-a3-22", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.3",
  q:"A policy analyst asks Claude to summarize 40 staff responses to a proposed office relocation. The summary is accurate about the majority view but omits the objections raised by the six staff who use wheelchairs. The AI policy says nothing about this. What should she do?",
  a:0,
  opts:["Restore the minority objections before the summary is used","Send it, since the summary is accurate and within policy","Add a note that Claude may have left out some responses","Report it as a policy breach so the policy can be rewritten"],
  why:"A summary that flattens a dissenting view can be entirely within policy and still wrong; noticing where compliance and good judgment come apart is the ethical responsibility, and she owns the output. Accuracy about the majority does not cure the omission, a vague caveat leaves decision-makers unaware of the objections, and no rule was broken to report."},

{ id:"as-a3-23", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.3",
  q:"A support team adds the footer 'Drafted with AI; may contain errors' to Claude-written replies so agents can send them to customers without reading them first. What is the governance problem?",
  a:3,
  opts:["The footer should name the specific Claude model that wrote each reply","Disclosure is never appropriate in customer-facing support replies","The footer is fine as long as replies are logged for a later audit","A disclaimer can't stop an error; a named reviewer must check first"],
  why:"A disclaimer is not a checkpoint: checkpoints are people or process steps that can stop the work before it counts, so someone must be named to review each reply before it is sent. Naming the model changes nothing about errors, disclosure itself is not the problem, and a later audit finds mistakes customers have already received."},

{ id:"as-a3-24", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.3",
  q:"Staff at an agency learned the client-data rules for Claude at onboarding, yet months later several paste client names into prompts under deadline pressure. The rules are clear. Beyond a refresher, which change most helps people apply the rule when it matters?",
  a:1,
  opts:["Email the full policy document to all staff at the start of each quarter","Put the rule in the shared workspace and templates where they draft","Ask Claude to warn users whenever it sees client data in a prompt","Add the rule to the onboarding course so new hires see it sooner"],
  why:"Guidance consulted once at onboarding is not recalled months later under deadline pressure, so it belongs where the decision happens: the workspace, the template, the Project instructions. A quarterly email is the same distant reminder, a warning from Claude arrives after the data is sent, and earlier onboarding does not help existing staff."},

{ id:"as-a3-25", exam:"CCAO-F", d:"a3", kind:"scenario", sk:"AOF-6.1",
  q:"A marketing coordinator with no legal training wants Claude to draft the liability clauses for a partnership agreement under German law and send them straight to the partner. What is the core concern?",
  a:2,
  opts:["Claude cannot write in a legal register suited to a contract","Drafting contract text with Claude is barred by the Usage Policy","She cannot competently review the clauses she would be sending","The clauses must be translated into German before being sent"],
  why:"Never automate work you could not competently review: legally binding text needs someone qualified to judge it, or she cannot be accountable for it. Claude can draft legal language, drafting contracts is not prohibited, and translation does not address whether the clauses are right."}

);
