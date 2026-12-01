/* CCAR-P sub-skills, used as simulation objectives.
 *
 * Exam guide v1.1 (effective 2026-12-07) weights seven domains and lists 37
 * skills beneath them. It weights only the domains, so these carry no
 * `weight`. Each id is ARP-<guide domain>.<n>, in the guide's order; the
 * guide numbers its domains differently from the internal ids, so ARP-1.x
 * sits in p2 and ARP-3.x in p1 (see data-exams.js). `questions` lists the
 * simulation bank ids that test each one and is rebuilt from the bank by
 * `npm run sim:objectives`; tests/sim-test.js checks none dangle.
 *
 * Loaded after data-sim-objectives-ao.js.
 */
SIM_OBJECTIVES.push(
{"id":"ARP-1.1","exam":"CCAR-P","domain":"p2","name":"Delegation between Claude and people","text":"Decide which parts of a business process Claude handles, which people keep, and which are shared, justified by reversibility, stakes and accountability.","questions":[]},
{"id":"ARP-1.2","exam":"CCAR-P","domain":"p2","name":"End-to-end architecture evaluation","text":"Judge whether an end-to-end design meets its scalability, maintainability and access-control requirements, and find the component that fails first under a given load or trust condition.","questions":[]},
{"id":"ARP-1.3","exam":"CCAR-P","domain":"p2","name":"Architectural pattern selection","text":"Choose among workflow, agentic, augmented-LLM and Skills-based patterns under reuse, governance and risk constraints, and justify the delegation boundary it sets.","questions":[]},
{"id":"ARP-1.4","exam":"CCAR-P","domain":"p2","name":"Orchestrator and subagent decomposition","text":"Evaluate an orchestrator and subagent split against observability and error-recovery needs, and find where boundaries, control flow or synthesis will break.","questions":[]},
{"id":"ARP-1.5","exam":"CCAR-P","domain":"p2","name":"Value-based architectural decisions","text":"Pick the option that maximizes measurable business outcome under a cost or SLA ceiling, weighing proposals against stated value pillars.","questions":[]},
{"id":"ARP-1.6","exam":"CCAR-P","domain":"p2","name":"Deployment surface and agent runtime","text":"Choose a deployment surface and agent runtime under residency, compliance, model-availability and ownership constraints, and accept the trade-offs that follow.","questions":[]},
{"id":"ARP-2.1","exam":"CCAR-P","domain":"p6","name":"Model tier selection","text":"Select the tier that meets every binding latency, cost and quality constraint, and say why each alternative fails.","questions":[]},
{"id":"ARP-2.2","exam":"CCAR-P","domain":"p6","name":"System prompt diagnosis and revision","text":"Find the underspecification behind degraded or inconsistent output and revise the prompt without over-constraining legitimate variation.","questions":[]},
{"id":"ARP-2.3","exam":"CCAR-P","domain":"p6","name":"Prompting technique selection","text":"Apply the technique (zero-shot, few-shot, prompted reasoning or native thinking, structured output) that fixes an observed failure without needless token cost.","questions":[]},
{"id":"ARP-2.4","exam":"CCAR-P","domain":"p6","name":"Context composition and token economics","text":"Analyze context composition and caching against a token budget and call volume to cut consumption without losing what the task needs.","questions":[]},
{"id":"ARP-2.5","exam":"CCAR-P","domain":"p6","name":"Cache breakpoints and reusable packaging","text":"Place cache breakpoints and package reusable instructions so stable content precedes dynamic content and reuse is maximized.","questions":[]},
{"id":"ARP-2.6","exam":"CCAR-P","domain":"p6","name":"Reasoning effort and context lifecycle","text":"Allocate reasoning effort and choose context editing, the memory tool or compaction to sustain a long-running agent within latency and accuracy needs.","questions":[]},
{"id":"ARP-3.1","exam":"CCAR-P","domain":"p1","name":"Least-privilege tool configuration","text":"Review an agent's tool connections against least privilege and minimal footprint, and decide which to remove, narrow or replace.","questions":[]},
{"id":"ARP-3.2","exam":"CCAR-P","domain":"p1","name":"Authentication and authorization posture","text":"Find credential exposure and privilege-escalation risks in an integration design and specify a mitigation for each.","questions":[]},
{"id":"ARP-3.3","exam":"CCAR-P","domain":"p1","name":"Relieving the binding constraint","text":"Choose the configuration change (retrieval depth, tier, caching, call pattern) that relieves the dominant accuracy or latency constraint at least cost to the other.","questions":[]},
{"id":"ARP-3.4","exam":"CCAR-P","domain":"p1","name":"Instrumentation and monitoring gaps","text":"Identify the monitoring gap that let a failure go unnoticed in a scaled agentic system, and the strategy that would have caught it.","questions":[]},
{"id":"ARP-3.5","exam":"CCAR-P","domain":"p1","name":"Retrieval architecture selection","text":"Choose pre-built RAG, agentic search or full-corpus context from corpus and query characteristics, and configure contextual retrieval and fallback when indexing.","questions":[]},
{"id":"ARP-3.6","exam":"CCAR-P","domain":"p1","name":"Connection mechanism selection","text":"Choose between MCP, a direct API or CLI, and agent-to-agent handoff under latency, security and statefulness constraints.","questions":[]},
{"id":"ARP-3.7","exam":"CCAR-P","domain":"p1","name":"Progressive discovery versus up-front loading","text":"Decide between progressive discovery and loading everything into context for a task's context demands and latency tolerance.","questions":[]},
{"id":"ARP-3.8","exam":"CCAR-P","domain":"p1","name":"Production reliability controls","text":"Read error traces or throughput data and specify the control (rate-limit handling, backoff, idempotency, fallback routing) that fixes it without duplicate effects.","questions":[]},
{"id":"ARP-4.1","exam":"CCAR-P","domain":"p3","name":"Evaluation coverage gaps","text":"After a failure reached production, find the missing metric dimension or grading target and specify the metric that would have caught it.","questions":[]},
{"id":"ARP-4.2","exam":"CCAR-P","domain":"p3","name":"Evaluations from business processes","text":"Derive a valid evaluation and success criterion from the business outcome a decision must support, with a test mix that covers the deployed distribution.","questions":[]},
{"id":"ARP-4.3","exam":"CCAR-P","domain":"p3","name":"LLM-as-judge design and bias","text":"Correct a judge or rubric whose results disagree with human review by addressing the responsible bias: position, verbosity, self-preference or drift.","questions":[]},
{"id":"ARP-4.4","exam":"CCAR-P","domain":"p3","name":"Experimental design for comparisons","text":"Design a comparison of two configurations within a sample and cost budget, including the trials per case needed to separate effect from run-to-run variance.","questions":[]},
{"id":"ARP-4.5","exam":"CCAR-P","domain":"p3","name":"Root-cause isolation","text":"Isolate a failure from logs or traces among prompt, retrieval, hallucination, tool or subagent error and model mismatch, and specify the fix.","questions":[]},
{"id":"ARP-4.6","exam":"CCAR-P","domain":"p3","name":"Cost and latency optimization","text":"Use telemetry, including cache hit rates, to find where spend or latency concentrates and reduce it without breaching the quality floor.","questions":[]},
{"id":"ARP-4.7","exam":"CCAR-P","domain":"p3","name":"Model version migration","text":"Judge migration readiness from a deprecation timeline and regression results, and choose to pin, re-tune, re-baseline or defer.","questions":[]},
{"id":"ARP-5.1","exam":"CCAR-P","domain":"p4","name":"Guardrail placement","text":"Place the control that closes a described misuse path without degrading a legitimate use case.","questions":[]},
{"id":"ARP-5.2","exam":"CCAR-P","domain":"p4","name":"Prompt injection surface and controls","text":"Map where untrusted content enters through retrieval, tool results, MCP responses or third-party Skills, and specify controls that keep it from acting as instruction.","questions":[]},
{"id":"ARP-5.3","exam":"CCAR-P","domain":"p4","name":"Risk assessment and ranking","text":"Rank a deployment's risks, including attack surface, failure modes, token and quota exhaustion and supply chain, by exposure.","questions":[]},
{"id":"ARP-5.4","exam":"CCAR-P","domain":"p4","name":"Human-in-the-loop checkpoints","text":"Place human gates on irreversible or high-stakes actions without stalling acceptable-risk paths.","questions":[]},
{"id":"ARP-5.5","exam":"CCAR-P","domain":"p4","name":"Controls for compliance obligations","text":"Choose the control set (residency, retention and ZDR, PII redaction, audit logging, tenant isolation) that evidences a stated obligation.","questions":[]},
{"id":"ARP-5.6","exam":"CCAR-P","domain":"p4","name":"Bias source identification","text":"Tell data bias from prompt-framing and evaluation-design bias when results differ across groups, and mitigate at the source.","questions":[]},
{"id":"ARP-6.1","exam":"CCAR-P","domain":"p5","name":"Unsupportable commitments","text":"Spot a commitment in discovery notes or a draft SLA the architecture cannot meet, and specify the clarification or change that resolves it.","questions":[]},
{"id":"ARP-6.2","exam":"CCAR-P","domain":"p5","name":"Architecture decision records","text":"Revise an ADR so it addresses a stakeholder constraint and states the trade-off and residual risk without overstating certainty about model behavior.","questions":[]},
{"id":"ARP-6.3","exam":"CCAR-P","domain":"p5","name":"Operational handoff completeness","text":"Find the missing assumption, dependency or runbook element that would block the team taking over a system, and specify what closes it.","questions":[]},
{"id":"ARP-7.1","exam":"CCAR-P","domain":"p7","name":"Packaging and distributing workflows","text":"Package a proven Claude Code workflow for an organization (plugins, marketplace, managed settings) and decide which controls are central so unattended runs stay safe.","questions":[]},
{"id":"ARP-7.2","exam":"CCAR-P","domain":"p7","name":"Agent SDK and Claude Code configuration","text":"Configure permission modes, hooks, subagents and headless or CI operation to support a team workflow within its safety and automation guardrails.","questions":[]},
{"id":"ARP-7.3","exam":"CCAR-P","domain":"p7","name":"Accountability for AI-generated code","text":"Find the control that preserves human ownership of AI-generated code in a team's review and accountability process.","questions":[]}
);
