/* CCDV-P sub-skills, used as simulation objectives.
 *
 * Exam guide v1.0 (November 2026) weights eight domains and lists 25 skills
 * beneath them. It weights only the domains, so these carry no `weight`.
 * Each id is DVP-<guide domain>.<n>, in the guide's order. `domain` is the
 * internal domain id (see data-exams.js: e1..e8 follow the guide's
 * numbering), `questions` the simulation bank ids that test it
 * (tests/sim-test.js checks none dangle and each has at least one). Drill
 * and held-out questions name one with `sk`.
 *
 * Loaded after data-sim-objectives-ao.js.
 */
SIM_OBJECTIVES.push(
{"id":"DVP-1.1","exam":"CCDV-P","domain":"e1","name":"Multi-agent orchestration","text":"Choose orchestration patterns for production multi-agent systems: supervisor and worker hierarchies, parallel dispatch, delegation and context-isolation boundaries, inter-agent communication and approval flows.","questions":[]},
{"id":"DVP-1.2","exam":"CCDV-P","domain":"e1","name":"Durable execution and state","text":"Keep long-running agents alive across interruption, restart and model version change with session persistence, checkpointing, resumability and memory architecture.","questions":[]},
{"id":"DVP-1.3","exam":"CCDV-P","domain":"e1","name":"Architecture selection at scale","text":"Use production cost, reliability and quality data to decide whether a running system should move between workflow and agentic patterns, and which harness and standards a team adopts.","questions":[]},
{"id":"DVP-1.4","exam":"CCDV-P","domain":"e1","name":"Context and memory architecture","text":"Pick a context policy for agents nearing context or cost limits: compaction and context editing, persistent memory, cache-safe instruction changes, and keeping large tool catalogs out of context.","questions":[]},
{"id":"DVP-2.1","exam":"CCDV-P","domain":"e2","name":"Reliability engineering","text":"Design retries, backoff, circuit breakers, graceful degradation and cross-model, cross-region and cross-platform fallbacks that treat rate limits, refusals and context-window stops differently.","questions":[]},
{"id":"DVP-2.2","exam":"CCDV-P","domain":"e2","name":"Scale and throughput","text":"Plan rate-limit strategy, queueing and backpressure, batch pipelines, multi-tenant quotas and capacity, and identify which constraint actually binds.","questions":[]},
{"id":"DVP-2.3","exam":"CCDV-P","domain":"e2","name":"Production MCP and change management","text":"Operate remote MCP servers and roll out model migrations and prompt changes safely: authentication, schema versioning, migration testing, configuration parity, gateways, prompt versioning and progressive rollout with rollback.","questions":[]},
{"id":"DVP-2.4","exam":"CCDV-P","domain":"e2","name":"Retrieval and grounding at scale","text":"Choose between agentic search and RAG, tune chunking, embeddings, hybrid search and reranking, design citation and uncertainty signals, and localize retrieval failures by stage.","questions":[]},
{"id":"DVP-3.1","exam":"CCDV-P","domain":"e3","name":"Telemetry and instrumentation","text":"Instrument agent loops and tool calls with traces, token and cost metrics, cache diagnostics and structured logs, and configure content capture under privacy constraints such as zero data retention.","questions":[]},
{"id":"DVP-3.2","exam":"CCDV-P","domain":"e3","name":"Monitoring and alerting","text":"Define SLIs and SLOs for LLM-backed services, design alerts and dashboards, and detect quality drift, regressions and anomalous usage, including after model updates.","questions":[]},
{"id":"DVP-3.3","exam":"CCDV-P","domain":"e3","name":"Trace analysis at scale","text":"Use sampling, aggregation and failure-cohort analysis over high-volume traces to find systemic issues no single trace reveals.","questions":[]},
{"id":"DVP-4.1","exam":"CCDV-P","domain":"e4","name":"Complex failure diagnosis","text":"Isolate the origin of multi-turn, multi-agent and non-deterministic failures among model output, harness, tools and data, treating refusals and grounding failures as failure classes.","questions":[]},
{"id":"DVP-4.2","exam":"CCDV-P","domain":"e4","name":"Incident response and learning","text":"Triage, mitigate, roll back and communicate during an outage or quality regression, then turn the incident into regression evals, monitoring and postmortem findings.","questions":[]},
{"id":"DVP-5.1","exam":"CCDV-P","domain":"e5","name":"Evaluation system design","text":"Build offline evaluation: golden sets, regression suites, behavioral checks, CI/CD gates, retrieval and groundedness metrics and release criteria, kept valid against contamination, saturation and coverage gaps.","questions":[]},
{"id":"DVP-5.2","exam":"CCDV-P","domain":"e5","name":"LLM-as-judge engineering","text":"Calibrate judges against human labels: rubric design, position and other biases, inter-rater reliability, and drift across model versions.","questions":[]},
{"id":"DVP-5.3","exam":"CCDV-P","domain":"e5","name":"Online quality measurement","text":"Measure quality on live traffic with sampling, A/B tests and feedback loops, choosing metrics that fit the task type.","questions":[]},
{"id":"DVP-6.1","exam":"CCDV-P","domain":"e6","name":"Cost architecture at scale","text":"Model and forecast fleet cost, route and cascade across model tiers, diagnose caching, weigh batch against realtime, and enforce per-tenant budgets.","questions":[]},
{"id":"DVP-6.2","exam":"CCDV-P","domain":"e6","name":"Latency engineering","text":"Profile latency against a target, separating time to first token from total latency, and apply streaming, parallel tool calls, cache checkpoints and effort tuning.","questions":[]},
{"id":"DVP-7.1","exam":"CCDV-P","domain":"e7","name":"Runtime guardrail systems","text":"Layer guardrails to fit an agent's risk: filtering, PII redaction, hook-based policy, destructive-action prevention, sandboxing, approval gates, refusal fallbacks, and tuning false positives against false negatives.","questions":[]},
{"id":"DVP-7.2","exam":"CCDV-P","domain":"e7","name":"Threat defense and adversarial testing","text":"Map the attack surface of agents reading untrusted content (injection, tool and memory poisoning, exfiltration, the private-data plus untrusted-input plus outbound-channel combination) and apply defense in depth and red-teaming.","questions":[]},
{"id":"DVP-7.3","exam":"CCDV-P","domain":"e7","name":"Identity, secrets and audit","text":"Give agents their own identity, replace static keys with workload identity federation, manage secrets, scope tool permissions to least privilege, and audit security-relevant actions.","questions":[]},
{"id":"DVP-8.1","exam":"CCDV-P","domain":"e8","name":"Parallel agent orchestration","text":"Fan large engineering tasks out to parallel agents on isolated worktrees, decompose and merge the work, and diagnose fleet-level failures from telemetry.","questions":[]},
{"id":"DVP-8.2","exam":"CCDV-P","domain":"e8","name":"Verification and AI code review","text":"Run verification where generation outpaces review: AI review introduced in shadow mode and calibrated against human review before it gates merges, with deliberate human oversight.","questions":[]},
{"id":"DVP-8.3","exam":"CCDV-P","domain":"e8","name":"Unattended and event-driven agents","text":"Run agents toward goals, on schedules or as event responders such as CI incident first response, with checkpointing, notification and escalation.","questions":[]},
{"id":"DVP-8.4","exam":"CCDV-P","domain":"e8","name":"Organization-wide agent configuration","text":"Configure coding agents across an organization: managed settings and policy, MCP allowlists, telemetry, gateway routing, and a quality bar for sharing prompts, Skills and MCP servers.","questions":[]}
);
