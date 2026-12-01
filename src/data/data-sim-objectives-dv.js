/* CCDV-F sub-skills, used as simulation objectives.
 *
 * Exam guide v1.1 (effective 2026-12-07) names 24 skills across its eight
 * domains and weights only the domains, so these carry no `weight`. The
 * results screen shows them beneath the domain breakdown, and the drill
 * picker offers them. `domain` is the internal domain id (see
 * data-exams.js), `questions` the bank ids that test it (tests/sim-test.js
 * checks none dangle), and `text` is our own one-line summary of the
 * guide's skill description.
 *
 * The ids are DVF-, not the DV- of the July guide's 25 sub-skills. Saved
 * simulation attempts record results per objective id, and reusing the old
 * ids would credit old results to sub-skills with different meanings: DV-2.4
 * was Software Engineering Foundations and is now Integration Resilience,
 * DV-7.3 was Claude Hooks and is now API Key and Credential Handling. A
 * fresh prefix leaves old attempts pointing at ids no current objective
 * claims; RETIRED_OBJECTIVES (data-sim-objectives.js) keeps their names
 * readable. The same was done for CCAO-F (data-sim-objectives-ao.js).
 *
 * Loaded after data-sim-objectives.js, which declares SIM_OBJECTIVES.
 */
SIM_OBJECTIVES.push(
{"id":"DVF-1.1","exam":"CCDV-F","domain":"v3","name":"Architecture and Runtime Selection","text":"Decide whether a workflow or an agent fits the requirements, error tolerance and audit needs, how to split work between an orchestrator and subagents, and whether to run on a self-hosted harness or a managed, sandboxed agent runtime.","questions":["DV-001","DV-002","DV-003","DV-005","DV-008","DV-063"]},
{"id":"DVF-1.2","exam":"CCDV-F","domain":"v3","name":"Agent SDK Construction and Hooks","text":"Build and fix Claude Agent SDK agent definitions, custom loops and harnesses, using hooks so that required actions run every time instead of when the model chooses.","questions":["DV-004","DV-006","DV-064","DV-065"]},
{"id":"DVF-1.3","exam":"CCDV-F","domain":"v3","name":"Agent Pattern Diagnosis","text":"Read a trace of a misbehaving agent, name the pattern that is missing or misapplied, such as loop termination, subagent isolation, memory or context management, and apply the one that fixes it.","questions":["DV-007","DV-009","DV-066","DV-067"]},
{"id":"DVF-2.1","exam":"CCDV-F","domain":"v1","name":"Messages API Mechanics","text":"Use message structure, tool use, streaming, vision, thinking, prompt caching, structured output and stop reasons correctly in requests and code, and choose between realtime and batch processing.","questions":["DV-010","DV-014","DV-015","DV-017"]},
{"id":"DVF-2.2","exam":"CCDV-F","domain":"v1","name":"Application Boundary and Surface Behavior","text":"Judge how a design is affected by the surface Claude runs on, what content crosses the application boundary, and whether its schema and session choices meet the requirements.","questions":["DV-011","DV-016","DV-022","DV-023","DV-024","DV-025"]},
{"id":"DVF-2.3","exam":"CCDV-F","domain":"v1","name":"Configuration and SDLC Integration","text":"Work out the right configuration from CLAUDE.md, settings.json, pinned model versions, versioned prompts, plugin dependencies and CI, and predict how a change affects each environment.","questions":["DV-012","DV-013","DV-020","DV-021","DV-026","DV-027","DV-028","DV-029"]},
{"id":"DVF-2.4","exam":"CCDV-F","domain":"v1","name":"Integration Resilience","text":"Find the defect in failing integration code from its error output, including mishandled stream events, retries that ignore the API error classes, and faulty Files API ingestion, and fix it as the API documents.","questions":["DV-018","DV-019","DV-068","DV-069","DV-070"]},
{"id":"DVF-3.1","exam":"CCDV-F","domain":"v7","name":"Claude Code Operation","text":"Operate Claude Code across its surfaces: sessions, the CLAUDE.md hierarchy, settings.json, permission modes, headless and streaming runs, and built-in commands.","questions":["DV-030","DV-031","DV-071","DV-072"]},
{"id":"DVF-3.2","exam":"CCDV-F","domain":"v7","name":"Claude Code Customization and Extension","text":"Match a repeatable team workflow to the right extension, whether a Skill, plugin, rules file, hook, subagent or slash command, and author and package it for others to use.","questions":["DV-073","DV-074","DV-075","DV-076"]},
{"id":"DVF-4.1","exam":"CCDV-F","domain":"v8","name":"Evaluation Design","text":"Build an evaluation that measures a stated quality goal, using golden sets, regression and behavioral checks, and LLM judges calibrated against human labels, with metrics that hold up.","questions":["DV-077","DV-078","DV-079","DV-080"]},
{"id":"DVF-4.2","exam":"CCDV-F","domain":"v8","name":"Failure-Mode Diagnosis","text":"Identify the failure mode in a trace, such as hallucination, refusal, under-acting, context loss or format drift, decide whether it comes from the integration layer or the model output, and fix the cause.","questions":["DV-032","DV-033","DV-081","DV-082","DV-083"]},
{"id":"DVF-5.1","exam":"CCDV-F","domain":"v2","name":"Generation Mechanics and Model Options","text":"Explain and control observed behavior through tokens, context windows, sampling and non-determinism, and options such as adaptive thinking and effort levels.","questions":["DV-034","DV-035","DV-036","DV-039","DV-040","DV-084"]},
{"id":"DVF-5.2","exam":"CCDV-F","domain":"v2","name":"Model Tier Selection and Release Planning","text":"Choose and justify a model tier against quality, latency and cost requirements, and plan for behavior changes across model releases with regression evaluations.","questions":["DV-037","DV-041","DV-042"]},
{"id":"DVF-5.3","exam":"CCDV-F","domain":"v2","name":"Cost Diagnosis and Optimization","text":"Find the dominant cost driver in usage data and apply the fix that targets it, such as prompt cache breakpoints, batch processing or token budgets, with an estimate of the saving.","questions":["DV-038","DV-043","DV-044","DV-085"]},
{"id":"DVF-6.1","exam":"CCDV-F","domain":"v4","name":"Context Management for Long-Running Sessions","text":"Diagnose context bloat or drift in a long session or agent and restore intended behavior with compaction, tool-output pruning, subagent isolation or a fresh session.","questions":["DV-045","DV-046","DV-086"]},
{"id":"DVF-6.2","exam":"CCDV-F","domain":"v4","name":"Prompt Revision","text":"Close and keep closed a gap that regression evals expose, through clearer instructions, system or user placement, examples, output constraints and input sanitization.","questions":["DV-047","DV-048","DV-049"]},
{"id":"DVF-6.3","exam":"CCDV-F","domain":"v4","name":"Structured Output and Defensive Parsing","text":"Protect downstream code with strict structured outputs, validation of responses, and defensive handling of free-text, truncated or refused output.","questions":["DV-050","DV-087","DV-088"]},
{"id":"DVF-6.4","exam":"CCDV-F","domain":"v4","name":"Grounding and Source Citation","text":"Ground answers in the supplied documents with citations and an explicit not-found response, and choose between full-context and retrieval by corpus size, cost and freshness.","questions":["DV-051","DV-089","DV-090"]},
{"id":"DVF-7.1","exam":"CCDV-F","domain":"v6","name":"Prompt Injection and Jailbreak Defense","text":"Assess how an agent that reads untrusted content is exposed to injection and jailbreaks, and layer mitigations that prevent leaks and unintended actions without breaking its function.","questions":["DV-052","DV-053","DV-091"]},
{"id":"DVF-7.2","exam":"CCDV-F","domain":"v6","name":"Deterministic Guardrails and Least Privilege","text":"Layer guardrails, apply least privilege and use hooks as deterministic enforcement so destructive actions cannot run even under adversarial instruction.","questions":["DV-054","DV-055","DV-092"]},
{"id":"DVF-7.3","exam":"CCDV-F","domain":"v6","name":"API Key and Credential Handling","text":"Keep API keys and credentials within their intended scope: proxy calls server-side, prefer workspace-scoped keys to admin keys, separate environments, rotate keys and monitor their use.","questions":["DV-056","DV-093","DV-094"]},
{"id":"DVF-8.1","exam":"CCDV-F","domain":"v5","name":"Tool Design and Response Shaping","text":"Implement a tool with a clear schema and description, a minimal and actionable response, error handling, the right execution side and an approval pattern, and assemble a tool set that performs.","questions":["DV-057","DV-058","DV-059","DV-098"]},
{"id":"DVF-8.2","exam":"CCDV-F","domain":"v5","name":"MCP Server Development and Integration","text":"Build, deploy and integrate an MCP server with its resources, tools and prompts, choosing stdio or HTTP transport and the right authentication.","questions":["DV-060","DV-095","DV-096"]},
{"id":"DVF-8.3","exam":"CCDV-F","domain":"v5","name":"Capability Mechanism Selection","text":"Choose among built-in tools, custom tools, Skills and MCP servers by where the capability lives, who maintains it and how Claude discovers and invokes it.","questions":["DV-061","DV-062","DV-097"]}
);
