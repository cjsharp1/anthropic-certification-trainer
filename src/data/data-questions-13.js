/* CCDV-F drill questions widening the three thinnest domain pools: v6
 * Security and Safety, v7 Claude Code and v8 Eval, Testing, and Debugging.
 * Drills on those domains repeated within a session or two: each pool held
 * under twenty questions, and some of those were near-duplicates of one
 * another (retired the same day; see RENAMED_QIDS in app.js).
 *
 * Written from the study notes after their December 2026 fact-check, each
 * one hinging on a decision no existing drill, held-out or simulation
 * question already tests. They sit in the drill pool only. Option lengths
 * are balanced so the correct answer is rarely the longest. Answers resting
 * on a product detail (a mode, a flag, an output field, a key type) are
 * marked volatile and dated so a stale one can be found.
 */
QUESTIONS.push(

/* ---- v6: Security and Safety ---- */

{ id:"dv-v6-16", exam:"CCDV-F", d:"v6", kind:"recall", sk:"DVF-7.1", volatile:true, contentDate:"2026-12-15",
  q:"A developer proposes setting <code>temperature</code> to 0 on an email-reading agent so that injected instructions in emails can be handled predictably. What is wrong with treating a sampling setting as a security control?",
  a:1,
  opts:["Low temperature makes the model more literal, so it obeys injected text more often than at default","Sampling changes how tokens are picked, not what the agent may do, and newer models reject it","It only works when paired with a system prompt telling the model to ignore instructions found in emails","A higher temperature is the safer choice, because unpredictable output is harder for an attacker to steer"],
  why:"Temperature and other sampling settings change how tokens are sampled, not what the agent may do; a deterministic model follows a successful injection just as reliably, and the latest models reject these settings outright. Raising temperature fails for the same reason: unpredictability does not stop an injection. Pairing it with an 'ignore instructions' prompt adds only another probabilistic layer."},

{ id:"dv-v6-17", exam:"CCDV-F", d:"v6", kind:"scenario", sk:"DVF-7.1",
  q:"Users of a public banking chatbot try role-play and 'hypothetical' framings to talk it out of its rules, and the bot can call a tool that moves money between the user's accounts. Which design reflects the right defense against these jailbreak attempts?",
  a:3,
  opts:["A longer system prompt that lists known jailbreak phrasings and tells the model to refuse each one by name","Switching to the most capable model available, since a stronger model is harder to persuade out of its rules","Blocking any message that mentions role-play, pretending or hypotheticals before it reaches the model","Input and output checks around the model, and transfer limits that hold even if it is persuaded"],
  why:"A jailbreak is the direct cousin of prompt injection, and the defense has the same shape: screening on input, checks on output, and capabilities that do no damage even if the model is persuaded. Listing phrasings in the prompt and keyword blocking both fail against trivial rephrasing, and a more capable model is still a model being asked to police itself."},

{ id:"dv-v6-18", exam:"CCDV-F", d:"v6", kind:"recall", sk:"DVF-7.1",
  q:"Why can't a model reliably tell the instructions you gave it apart from instructions embedded in a document it is reading, even when the document is wrapped in labeled delimiters?",
  a:0,
  opts:["Both are text in the same context window, and an attacker can write text that targets the delimiter framing","Delimiters are stripped by the tokenizer, so the model never sees where the untrusted block begins or ends","Models give text near the end of the context the highest priority, and documents usually come last","The model treats any text in the user turn as authoritative, so only system-prompt delimiters are respected"],
  why:"To the model, instructions and data are the same thing: text in a context window. Delimiters and framing shift the odds that a block is treated as inert, sometimes substantially, but the attacker can target that framing and only needs to succeed once, so the capability constraint must exist independently. The tokenizer does not strip delimiters, and the recency and user-turn claims are not what the note gives as the reason."},

{ id:"dv-v6-19", exam:"CCDV-F", d:"v6", kind:"scenario", sk:"DVF-7.2",
  q:"An operations agent requires a human to approve every irreversible action. An audit finds the on-call approver handles about 300 prompts a shift, each showing only the tool name, and approves nearly all within two seconds. What does this say about the approval gate?",
  a:2,
  opts:["It is a sound control, because a human still sees and signs off on every irreversible action","It should be removed, since least-privilege credentials already make approval gates unnecessary","It adds the look of oversight only, as the approver lacks the information and time to refuse","It needs a second approver for each prompt, so that two people sign off on every action"],
  why:"An approval gate is only a control if the approver has information, time and authority to refuse; one people click through under time pressure adds the appearance of oversight and nothing else. A human 'seeing' a bare tool name is not review. Doubling approvers multiplies the same rubber stamp, and removing the gate ignores that gates are the fallback for irreversible actions you cannot remove."},

{ id:"dv-v6-20", exam:"CCDV-F", d:"v6", kind:"scenario", sk:"DVF-7.2",
  q:"A team needs an audit trail of every tool call its agent makes. The current design asks the agent, in its system prompt, to append a summary of each action it takes to an audit log. What should change?",
  a:1,
  opts:["Ask the agent to log the full arguments of each call as well as the summary, so entries are complete","Record each tool call and its arguments in the execution layer, independent of the model","Have a second model review the agent's transcript after each run and write the audit entries","Keep the design, but restate the logging instruction at the end of the prompt so it is followed"],
  why:"The audit trail must come from the execution layer, never the model: a model asked to log its own actions may omit or misdescribe entries, which is exactly the failure an audit exists to catch. Asking for more detail or repeating the instruction still depends on the model complying, and a second model reconstructing entries from a transcript is still model judgment rather than a record of what executed."},

{ id:"dv-v6-21", exam:"CCDV-F", d:"v6", kind:"scenario", sk:"DVF-7.2", volatile:true, contentDate:"2026-12-15",
  q:"A team enabled Claude Code's sandbox so that nothing outside the repository can be modified, and turned off the unsandboxed retry. In a test, Claude still changed a file outside the repository. Its shell commands were all blocked as expected. What most likely happened?",
  a:0,
  opts:["It used a built-in file tool such as Edit, which runs outside the sandbox","The sandbox only restricts the first command, not the programs that command starts","Turning off the unsandboxed retry also disables the sandbox's write restrictions","The sandbox restricts reads only, so writes outside the repository are always allowed"],
  why:"The sandbox covers shell commands only; built-in file tools such as Edit and Write run outside it, so it must be paired with Edit deny rules. The sandbox does restrict the programs a sandboxed command starts, it restricts writes, and turning off the unsandboxed retry is what makes relying on it possible rather than disabling it."},

{ id:"dv-v6-22", exam:"CCDV-F", d:"v6", kind:"scenario", sk:"DVF-7.2", volatile:true, contentDate:"2026-12-15",
  q:"An Agent SDK application runs in a permission mode that bypasses approval prompts, and its settings include an allow rule covering a payments tool. A correctly shaped PreToolUse callback returns a deny decision for one payment call. What happens to that call?",
  a:3,
  opts:["It runs, because the allow rule matches the tool and allow rules are evaluated before hooks","It runs, because bypass mode skips hooks along with every other permission check","It pauses for a human prompt, since a conflict between a hook and an allow rule falls back to ask","It is blocked, because hooks run before permission rules and the mode, so the deny holds"],
  why:"Hooks are evaluated before deny, ask and allow rules and before the permission mode, so a correctly shaped PreToolUse deny holds even for a call an allow rule or bypass mode would have approved. Allow rules do not outrank hooks, bypass mode does not skip them, and there is no fallback to ask; this is why hooks and deny rules are paired for headless or auto-approve runs."},

{ id:"dv-v6-23", exam:"CCDV-F", d:"v6", kind:"scenario", sk:"DVF-7.3", volatile:true, contentDate:"2026-12-15",
  q:"A legal-review product uploads each law firm's documents through the Files API into one shared workspace, and tells Claude in each firm's system prompt to reference only that firm's files. Firms must never see each other's documents. What should change?",
  a:2,
  opts:["Prefix each file name with the firm's ID and have the system prompt check the prefix before use","Keep the workspace, but give each firm its own API key inside it so access is tracked per firm","Put each firm's files in its own workspace; any key in a workspace can reach any file in it","Encrypt each firm's uploads with a firm-specific key so a wrong reference returns unreadable content"],
  why:"Workspaces are the isolation boundary for uploaded files: any key in a workspace can reference any file in it, so tenants who must not see each other's documents need separate workspaces, not separate prompts. A name prefix checked by the prompt is still an instruction, and a separate key inside the same workspace reaches the same files. Encryption with firm keys is not a measure the platform describes for this boundary."},

{ id:"dv-v6-24", exam:"CCDV-F", d:"v6", kind:"recall", sk:"DVF-7.3", volatile:true, contentDate:"2026-12-15",
  q:"An Anthropic service account key can be scoped to a single workspace or to the whole organization. What does an organization-scoped key require that a workspace-scoped key does not?",
  a:1,
  opts:["An Admin API key must countersign each of its requests","Each request must name the workspace it runs in","It must be recreated whenever a workspace is added","Its requests can only reach organization-level batches"],
  why:"A personal or service account key is scoped to one workspace or to the whole organization, and an organization-scoped key must name the workspace on every request, since each request still runs in exactly one workspace. Admin keys manage the organization and cannot call Claude, so they countersign nothing; the note gives no recreation requirement or organization-level batches."},

{ id:"dv-v6-25", exam:"CCDV-F", d:"v6", kind:"scenario", sk:"DVF-7.3",
  q:"To let Claude call an internal inventory service, a developer pastes the service's bearer token into the <code>lookup_stock</code> tool's description and tells Claude to pass it as an argument. What is the problem, and the fix?",
  a:0,
  opts:["The model and request logs get it on every call; the handler should add it from the environment","Tool descriptions are visible to end users; the token should move into the system prompt instead","The token is fine there but should be base64-encoded so it does not appear in plain text in logs","The model may misspell the token; it should be placed in a few-shot example so it is copied exactly"],
  why:"A credential in a prompt or tool description goes to the model on every call and lands in every log that captures request content. Keep it out of context: the tool handler should read it from the environment or a secret manager and use it without the model seeing it. The system prompt has the same exposure, encoding does not change that the value is there, and a few-shot example is still context."},

/* ---- v7: Claude Code ---- */

{ id:"dv-v7-07", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.2",
  q:"A team's CLAUDE.md asks Claude Code to prefer named exports, and code review shows it does so in nearly every change. A lead proposes adding a PreToolUse hook that rejects any edit introducing a default export. What is the better call?",
  a:0,
  opts:["Keep the instruction; a style preference followed this reliably does not justify maintaining a hook","Add the hook, because every convention worth writing down should be enforced deterministically from day one","Replace the instruction with a PostToolUse hook, which is cheaper to run because it never blocks","Move the instruction into CLAUDE.local.md so that each developer's copy carries more weight"],
  why:"The escalation order is clear instruction, then acceptance criteria, then enforcement: hooks are code on a hot path that can fail or hang, so they are reserved for safety guarantees or for cases where softer guidance has already failed. Guidance followed nearly always is adequate for a stylistic preference. A PostToolUse hook is still code to maintain and cannot prevent anything, and CLAUDE.local.md is a personal, unshared file that adds no weight."},

{ id:"dv-v7-08", exam:"CCDV-F", d:"v7", kind:"recall", sk:"DVF-3.2",
  q:"Which Claude Code hook event fits a script that must append a status note to a shared log at the end of every turn, whether or not Claude used any tools during it?",
  a:1,
  opts:["PostToolUse, with a matcher that covers every tool Claude can call","Stop, which fires each time Claude finishes responding","SessionStart, which fires once as the session begins","UserPromptSubmit, which fires when a prompt is sent"],
  why:"<code>Stop</code> fires each time Claude finishes responding, so it is the place for anything that must happen at the end of every turn. PostToolUse fires only after a tool call, so a turn with no tool use would be missed. SessionStart fires once per session, and UserPromptSubmit fires at the start of a turn rather than the end."},

{ id:"dv-v7-09", exam:"CCDV-F", d:"v7", kind:"recall", sk:"DVF-3.2",
  q:"Which statement about Claude Code's SessionStart and UserPromptSubmit hook events is accurate?",
  a:2,
  opts:["SessionStart can stop a session from starting by exiting 2; UserPromptSubmit fires after each response","Both fire after every tool call, so either can stand in for PostToolUse when checking edits","SessionStart fires once when a session begins and cannot block; UserPromptSubmit fires as a turn starts","UserPromptSubmit fires at the end of each turn, which makes it the place for end-of-turn checks"],
  why:"SessionStart fires once when a session begins and cannot block, and UserPromptSubmit fires when a prompt is sent, at the start of a turn. Neither fires around tool calls (that is PreToolUse and PostToolUse), and the end-of-turn event is <code>Stop</code>, not UserPromptSubmit."},

{ id:"dv-v7-10", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.1", volatile:true, contentDate:"2026-12-15",
  q:"A developer is refactoring a module in a Claude Code session she trusts, and she will review the full diff before committing. She is tired of approving each file edit but does not want to skip every safety check. Which permission mode fits?",
  a:3,
  opts:["plan, which researches first and edits only once she approves the plan","dontAsk, which runs her edits without prompting and refuses everything else","bypassPermissions, which skips prompts but still honors her deny rules","acceptEdits, which approves file edits in the working directories"],
  why:"<code>acceptEdits</code> approves file edits and routine filesystem commands in the working directories, and fits a trusted editing session reviewed afterwards. <code>plan</code> cannot edit until a plan is approved, so it does not remove per-edit friction for execution. <code>dontAsk</code> refuses anything not pre-approved, so without allow rules her edits would be denied. <code>bypassPermissions</code> skips almost every check and belongs only in isolated containers or VMs."},

{ id:"dv-v7-11", exam:"CCDV-F", d:"v7", kind:"recall", sk:"DVF-3.1", multi:true, volatile:true, contentDate:"2026-12-15",
  q:"A disposable container runs Claude Code in bypassPermissions mode. Which TWO still apply in that mode?",
  a:[0,2],
  opts:["Deny rules in the settings files","Prompts before edits to files outside the working directory","Hooks, such as a PreToolUse hook that blocks","The auto-mode classifier's review of each action"],
  why:"bypassPermissions skips almost every prompt and safety check, but deny rules and hooks still apply, so a deny rule or a blocking PreToolUse hook holds. Prompts are exactly what the mode skips, and the classifier review belongs to <code>auto</code> mode, not bypassPermissions."},

{ id:"dv-v7-12", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.1",
  q:"A developer defined a PreToolUse hook that blocks edits to generated files in her ~/.claude/settings.json. It works every time in her terminal, but in a Claude Code session on the web for the same repository, Claude edits a generated file. What explains it?",
  a:1,
  opts:["Hooks run only in interactive terminal sessions and never on hosted surfaces","A cloud session starts from the repository and does not load her local settings","Web sessions always run in bypassPermissions mode, which turns hooks off","User settings rank lowest, so the web surface's defaults replaced her hook"],
  why:"Local surfaces read the settings, memory files and plugins on your machine; a cloud session starts from the repository and does not load them. The fix is to commit the hook in the project's <code>.claude/settings.json</code>. Hooks are not terminal-only, bypassPermissions still applies hooks, and precedence only matters among settings that are actually loaded."},

{ id:"dv-v7-13", exam:"CCDV-F", d:"v7", kind:"recall", sk:"DVF-3.1",
  q:"Two hours into a Claude Code session, the context is crowded with earlier exploration, but the developer wants to keep working on the same task without losing what was decided. Which built-in command fits?",
  a:0,
  opts:["/compact, which summarizes the long session so work can continue","/clear, which starts a fresh conversation in the same directory","/memory, which shows and edits the memory files the session loaded","/init, which drafts a CLAUDE.md the next session can start from"],
  why:"<code>/compact</code> summarizes a long session so it can continue with less context. <code>/clear</code> starts fresh and drops what was decided, <code>/memory</code> manages loaded memory files rather than conversation history, and <code>/init</code> drafts a project CLAUDE.md, not a summary of the current work."},

{ id:"dv-v7-14", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.2",
  q:"A main Claude Code session delegates a log search to a subagent. When the subagent cannot open the log archive, it returns an empty string, and the main session reports that the logs show no errors. What should change?",
  a:2,
  opts:["Drop the subagent and run the log search inline, so any failure lands in the main context","Have the subagent retry silently until the archive opens, then return its findings","Report the failure as a structured result the parent can reason about","Treat every short subagent reply as a failure and rerun the delegation"],
  why:"An empty string hides the gap, so the parent mistakes failure for a clean result; packaging the failure as a structured result lets it reason about what is missing. Running inline throws away the isolation that justified the subagent, silent retries can still end in the same empty return, and treating every short reply as failure misreads legitimate concise conclusions."},

{ id:"dv-v7-15", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.2", volatile:true, contentDate:"2026-12-15",
  q:"A team adds <code>allowed-tools: Read Grep Glob</code> to its code-audit skill's frontmatter, intending that Claude cannot edit files while the skill runs. During an audit, Claude still edits a file once the developer approves the prompt. Why, and what achieves the intent?",
  a:0,
  opts:["It pre-approves rather than restricts; use a subagent whose tools field lists only read tools","allowed-tools applies only to forked skills; add context: fork so the restriction takes effect","Edit must be named in a deny entry inside allowed-tools; add it to the same frontmatter field","Frontmatter is ignored when a skill is run with /name; let Claude invoke the skill on its own"],
  why:"A skill's <code>allowed-tools</code> pre-approves the listed tools while the skill is active; other tools stay callable under normal permissions, and the skill runs in the main conversation. A subagent's <code>tools</code> field is what restricts tool access. context: fork isolates context but does not turn allowed-tools into a restriction, allowed-tools has no deny entries, and frontmatter applies however the skill is started."},

{ id:"dv-v7-16", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.2",
  q:"A developer has enabled fourteen Claude Code plugins over the past year but regularly uses three. Her sessions start with noticeably less free context, even before anything runs. What is the most effective fix?",
  a:3,
  opts:["Nothing needs to change; plugin components load only once one of their skills or hooks runs","Move the plugins from user scope to project scope so they load only after the first tool call","Run /compact at the start of each session to summarize the plugin content away","Disable the eleven unused plugins; each enabled one adds descriptions to every session"],
  why:"Every enabled plugin adds its skill and agent descriptions to each session's context even when nothing from it runs, so the fix is to install what is used and disable the rest. Components are not entirely lazy, scope controls where a plugin is enabled rather than when it loads, and /compact summarizes conversation, not the descriptions loaded with each session."},

{ id:"dv-v7-17", exam:"CCDV-F", d:"v7", kind:"recall", sk:"DVF-3.1", volatile:true, contentDate:"2026-12-15",
  q:"A team's dashboard records the cost of each scripted Claude Code run. Which output provides a figure it can record, and what is that figure?",
  a:1,
  opts:["--output-format text, which prints an authoritative billed amount on its last line","--output-format json, whose result object carries total_cost_usd, a client-side estimate","--verbose, which adds the invoice total from the Console to the run's stderr","--output-format stream-json, whose first event carries the exact amount billed for the run"],
  why:"The json output's result object carries <code>total_cost_usd</code>, a client-side cost estimate a dashboard can record (alongside <code>session_id</code>). Text output is plain prose with no structured cost, --verbose adds detail to streamed events rather than invoice data, and nothing in the output is an exact billed amount."},

{ id:"dv-v7-18", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.1", volatile:true, contentDate:"2026-12-15",
  q:"A nightly job runs <code>claude -p \"fix the failing unit tests\" --output-format json</code> in the default permission mode, with no allow rules and no permission host configured. It exits on its own, but the result says Claude could not run the test command, and no files changed. What happened?",
  a:2,
  opts:["The run waited on an approval prompt until a timeout, then exited without a result","json output disables tool use, so only text output lets Claude run shell commands","Calls needing approval were denied with nobody to approve; pre-authorize them","Default mode blocks every tool in -p runs, so the job needs bypassPermissions to edit"],
  why:"In a -p run in Manual (default) mode, calls that need approval are denied unless an allow rule, hook or permission host approves them, so the run carries on without the tools and ends incomplete. The fix is pre-authorization, such as allow rules or <code>--allowedTools</code>, ideally with dontAsk. It waits only when a permission host is configured, output format does not affect tool use, and bypassPermissions belongs only in isolated environments."},

{ id:"dv-v7-19", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.1",
  q:"A production error log gives a clear stack trace pointing to an off-by-one loop bound in one function of one file. How should the developer have Claude Code fix it?",
  a:1,
  opts:["Plan mode first, since any production bug deserves a reviewed plan before edits","Direct execution, since the fix is well scoped and the approach is obvious","A subagent first, to map every dependency before anyone touches the function","Plan mode first, then switch to direct execution only if the plan has several steps"],
  why:"Plan mode is for complexity that is already stated: multi-file scope, architectural choices, several defensible approaches. A bug fix with a clear stack trace in one file is the textbook case for direct execution. Production status alone does not create multiple approaches, and a subagent is for noisy discovery, which a pinpointed stack trace has already done."},

{ id:"dv-v7-20", exam:"CCDV-F", d:"v7", kind:"scenario", sk:"DVF-3.2",
  q:"A team built a lint hook, a review skill and a reviewer subagent in its own repository and has relied on them for months. Four other teams now copy the files into their repositories, and the copies have drifted apart. What is the recommended next step?",
  a:3,
  opts:["Move the files into each developer's ~/.claude/ directory so every repository sees them","Put all three into the managed CLAUDE.md so that every repository loads them automatically","Keep copying, but add a version comment at the top of each file to track the drift","Package them as a versioned plugin in a team marketplace, enabled at project scope"],
  why:"A plugin is the distribution container: it packages skills, subagents and hooks as one versioned unit, and a team marketplace lets every repository install and update it together. Personal ~/.claude/ copies drift the same way and are not shared, a memory file cannot carry hooks or subagents, and version comments only label drift rather than preventing it."},

/* ---- v8: Eval, Testing, and Debugging ---- */

{ id:"dv-v8-10", exam:"CCDV-F", d:"v8", kind:"recall", sk:"DVF-4.1",
  q:"An LLM judge scoring support replies consistently rates longer replies higher, even when a shorter reply contains the same correct steps. Which countermeasure targets this verbosity bias?",
  a:2,
  opts:["Ask the judge for an overall 1–10 quality score with a short justification","Raise the pass threshold so that only the very best replies are counted as passing","Score each reply against specific binary criteria, such as stating the refund amount","Switch to pairwise comparison, always showing the shorter reply to the judge in first position"],
  why:"Verbosity bias thrives on holistic judgments; specific binary criteria ('states the refund amount') ask whether something is present, not whether the reply feels thorough, so length stops earning credit. An overall 1–10 score invites exactly this bias, a higher threshold just applies the biased score more strictly, and fixing the order in pairwise comparison trades one bias for position bias instead of swapping and keeping consistent verdicts."},

{ id:"dv-v8-11", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.1",
  q:"A developer has Claude draft a migration plan, then in the same conversation asks it to review the plan for mistakes before a production rollout. The review finds nothing wrong. What is the main weakness of this review step?",
  a:0,
  opts:["The session is anchored on the reasoning behind the plan, so its review tends to confirm it","The model cannot read its own earlier output once it falls behind the latest user turn","A review in the same conversation always costs more tokens than the original draft did","Self-review only works when the review prompt asks for a numeric score rather than written comments"],
  why:"A session that just produced an answer is anchored on its own reasoning, so asking it to critique that answer tends to confirm rather than challenge; separate the generate step from the judge step with a fresh instance or a different model. Earlier output stays in context, so it can be read; token cost is not the weakness; and a numeric score does not remove the anchoring."},

{ id:"dv-v8-12", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.1",
  q:"A team calibrated its LLM judge on 120 human-labeled answers and found 97% agreement. Every one of the 120 answers had been labeled a pass by the reviewers. What should the team conclude about the judge?",
  a:3,
  opts:["It is calibrated, because 97% agreement exceeds any reasonable acceptance bar","It needs a larger judge model, because 3% disagreement on easy cases signals weak reasoning","It should be re-run several times on the same 120 answers to average out the noise","Its agreement on failures is unknown, so the sample needs human-labeled failing answers"],
  why:"A judge's score means something only once its agreement with humans is known on cases like those it will grade, including failures, not just easy passes. A judge that passes everything would also score 97%+ on an all-pass sample. A bigger model or repeated runs on the same sample leave the missing failure cases unmeasured."},

{ id:"dv-v8-13", exam:"CCDV-F", d:"v8", kind:"recall", sk:"DVF-4.1",
  q:"When gating a prompt change on an eval run, when should the pass threshold for the eval be set?",
  a:1,
  opts:["After the first run, at the midpoint between the old prompt's score and the new prompt's","Before the run, so the bar cannot be fitted to the results it is meant to judge","After several runs, at whatever level the new prompt clears most consistently","Only once the canary has finished, using live error rates to choose the bar"],
  why:"A defensible metric has a pass threshold chosen before the run. A bar chosen after seeing the data, whether at a midpoint or at a level the new prompt happens to clear, can be fitted to any result and so cannot show the change is better. The canary comes after the eval gate, not instead of setting it."},

{ id:"dv-v8-14", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.1",
  q:"A team built its golden set by saving last quarter's production outputs as the expected answers. An engineer now fixes a known date-parsing bug, and the golden-set score drops. What explains the drop?",
  a:2,
  opts:["The fix introduced a new regression that the golden set correctly detected","The set is too small for the score change to exceed run-to-run variation","The expected answers include the old errors, so correct outputs now fail","The golden set should have been regenerated by the model under test first"],
  why:"Expected outputs must be established independently of the system under test. Saving production outputs as the answer key locks in today's errors, so a genuine fix scores as a regression. Assuming the drop is a real regression trusts a contaminated key; noise is not the explanation when the drop traces to the fixed cases; and having the model under test generate labels grades it against itself."},

{ id:"dv-v8-15", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.1",
  q:"To keep its golden set fresh, a team replaces all of its cases every Monday with a new random sample of production traffic. Prompt versions are scored in whichever week they ship. What does this practice cost the team?",
  a:0,
  opts:["Scores from different weeks are not comparable, so versions cannot be ranked","The set stops reflecting production traffic, because random samples skew toward rare inputs","The team must recalibrate its human reviewers every week, which doubles the labeling cost","The model will memorize the weekly sample, inflating scores on every later version"],
  why:"A golden set must stay stable so versions remain comparable; the right way to keep it current is to add new production failures, not replace the whole set. Random production samples do reflect traffic, so representativeness is not the cost; a stable set needs no weekly reviewer recalibration; and nothing is memorized unless cases are copied into the prompt."},

{ id:"dv-v8-16", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.1", multi:true,
  q:"A new support prompt passed the golden set and went to a 5% canary. Within a day, graded metrics on the canary slice fall and escalations rise. Which TWO actions should the team take?",
  a:[1,3],
  opts:["Widen the canary to 25% of traffic so the regression can be measured with more confidence","Roll back to the pinned prior prompt version, which is a known good","Lower the judge's pass threshold for the canary slice until it matches the golden-set score","Add the failing live cases to the golden set so the same miss cannot recur silently"],
  why:"When a canary regresses, roll back to the pinned prior version and fold the failing live cases into the golden set. Widening exposes more users to a known regression, and lowering the threshold hides the signal the canary exists to give rather than fixing the prompt."},

{ id:"dv-v8-17", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.1",
  q:"A team evaluates a feature where Claude writes small Python functions from a spec, and each spec comes with known input-output pairs. Which grader should the eval use first?",
  a:3,
  opts:["A calibrated LLM judge that rates each function's correctness and style against a rubric","Exact string comparison of each generated function against a reference solution","A similarity score between the generated code and the reference, passing above a cutoff","Unit tests that run each generated function against the known input-output pairs"],
  why:"Code-based checks such as a unit test on generated code are the cheapest and most reliable where they apply, and here they test behavior directly. A judge is reserved for what code cannot check; exact string match rejects valid alternative implementations; and a similarity cutoff can pass near-miss code that fails on real inputs."},

{ id:"dv-v8-18", exam:"CCDV-F", d:"v8", kind:"recall", sk:"DVF-4.1", volatile:true, contentDate:"2026-12-15",
  q:"A developer proposes a CI unit test for a Claude integration that calls the live Messages API and asserts the reply text matches a saved string exactly. Why is this not a sound unit test?",
  a:1,
  opts:["It is sound as long as the request also sets temperature to zero","It is billable, depends on the network, and its output is not guaranteed identical","Live calls are fine in CI, but the assertion should compare the response's request ID","It only fails because the saved string must be refreshed after each model release"],
  why:"A live API call is billable, network-dependent and not guaranteed to return identical output, so it is not a unit test whatever its settings; temperature zero never guaranteed identical output, and the latest models reject sampling parameters altogether. Asserting on a request ID tests nothing about behavior, and refreshing the saved string treats the symptom. Use a replaceable transport with recorded responses instead."},

{ id:"dv-v8-19", family:"tool-use-stop-reason", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.2",
  q:"A research assistant sometimes shows users a reply that stops mid-thought with no answer. Logs show these responses all have stop_reason: \"tool_use\", and the code displays the response's text and ends the turn. What is the fix?",
  a:2,
  opts:["Raise max_tokens so the model has room to finish its answer before stopping","Add a system instruction telling the model to answer the question fully before calling any tool","Run the requested tool, return its result, and continue the loop until the turn ends","Treat these responses as refusals and retry the request on a fallback model"],
  why:"stop_reason tool_use means the model wants a tool round: the integration must run the tool, send the result back and continue the loop. Displaying the text treats an in-progress turn as complete. Raising max_tokens addresses max_tokens, not tool_use; a prompt instruction cannot fix a loop the code never runs; and refusal is a separate stop_reason."},

{ id:"dv-v8-20", exam:"CCDV-F", d:"v8", kind:"recall", sk:"DVF-4.2", volatile:true, contentDate:"2026-12-15",
  q:"Your Claude integration now branches on stop_reason and gives refusal its own path. What is the documented handling for that path in most cases?",
  a:0,
  opts:["Retry on a fallback model, reading stop_details for the policy category","Resend the identical request with exponential backoff until it succeeds","Raise max_tokens and resend, since the reply was cut off before the answer","Treat it as an HTTP error and surface the status code to the user as-is"],
  why:"A refusal arrives as HTTP 200 with stop_reason refusal; the documented route is usually to retry on a fallback model, reading stop_details for the policy category, with some categories calling for a prompt change and a user message either way. Backoff treats a deliberate decline as a transient failure, max_tokens addresses a different stop reason, and there is no HTTP error to surface."},

{ id:"dv-v8-21", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.2",
  q:"An extraction service fails on about 1 in 200 requests. Its logging writes the request, tool calls and stop_reason only after the response parses successfully, so failures leave just an exception line. What should change first?",
  a:3,
  opts:["Lower the sampling settings so the rare failing responses stop appearing","Move the service to a larger model and compare the failure rate afterward","Add a stricter output-format instruction and redeploy to see if failures stop","Log the full trace on every call, including the failing path, before parsing"],
  why:"Intermittent failures need traces from the failing runs, not the ones that worked, so the failing path must actually write the transcript, tool calls and results, stop_reason and request ID. Without that every fix is a guess and a deploy; sampling tweaks may mask the symptom (and current models reject sampling parameters), and switching models discards the evidence."},

{ id:"dv-v8-22", exam:"CCDV-F", d:"v8", kind:"scenario", sk:"DVF-4.2",
  q:"A bug-triage assistant given the same bug report on different runs labels it \"critical\" one time and \"low\" another. The trace shows identical requests each time, and the prompt says only \"assign an appropriate priority.\" What addresses the cause?",
  a:1,
  opts:["Cache the first label for each report and return it on every later run of the same input","Define explicit criteria for each priority with examples, then eval over several runs","Switch to a larger model, whose reasoning is more stable across repeated runs","Ask the model to explain its reasoning, then keep the label it gives most often"],
  why:"Identical requests rule out an integration fault, so this is inconsistent output from the model, addressed with explicit criteria and examples and measured over several runs. Caching hides the variance without fixing it; a larger model treats the symptom while the criteria stay undefined; and majority voting over vague criteria still averages guesses."}

);
