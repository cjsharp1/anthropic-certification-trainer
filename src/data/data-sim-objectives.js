/* CCAR-F score-report objectives.
 *
 * Hand-maintained; see the note at the top of data-sim-questions.js. The 37
 * objectives the real score report breaks results down by, so the trainer can
 * report the same way. Each objective's `questions` list points at ids in
 * that bank — tests/sim-test.js section 12 checks none of them dangle.
 *
 * No score report is bundled. This bank is shared, and one candidate's
 * percentages describe only what that person needed to study, so the drill
 * picker starts with nothing selected and presumes nothing about the user.
 *
 * Each objective names its exam, because simObjectives() serves only the
 * selected exam's list: another certification's objectives would otherwise
 * appear in this one's drill picker.
 */
const SIM_OBJECTIVES = [
{"id":"O01","exam":"CCAR-F","text":"Configure agentic loops to emit multiple tool calls within a single response turn, enabling parallel execution of independent subtasks and reducing total round-trip latency.","tasks":["1.1","1.3"],"questions":["BAL-075","REF-001","REF-008","REF-014","REF-020","REF-116","W-001","W-002"]},
{"id":"O02","exam":"CCAR-F","text":"Apply session resumption techniques, including targeted re-analysis of changed files and context injection, to restore agent state accurately without repeating prior work.","tasks":["1.7"],"questions":["BAL-007","BAL-008","BAL-009","BAL-010","BAL-011","REF-010","REF-011","REF-091"]},
{"id":"O03","exam":"CCAR-F","text":"Construct subagent prompts that include all findings, structured data, and source metadata required for task completion without returning to the coordinator for missing context.","tasks":["1.3"],"questions":["BAL-030","BAL-031","BAL-032","BAL-063","BAL-064","BAL-065","BAL-066","BAL-067"]},
{"id":"O04","exam":"CCAR-F","text":"Evaluate subagent delegation strategies (goal-oriented versus procedural instructions) and select the approach that enables adaptive behavior while maintaining coordinator visibility and control.","tasks":["1.3","1.2"],"questions":["REF-003","REF-005","REF-006","REF-012","REF-013","REF-016","REF-021","REF-083","REF-115","W-003","W-004"]},
{"id":"O05","exam":"CCAR-F","text":"Configure subagent invocations with appropriate tool restrictions, context scoping, and system prompts that constrain each agent to its designated role.","tasks":["1.3","2.3"],"questions":["REF-018","REF-025","REF-029","REF-085","REF-090","REF-095","REF-117","W-028"]},
{"id":"O06","exam":"CCAR-F","text":"Diagnose misconfigured subagent spawning by identifying missing tool permissions, incorrect AgentDefinition parameters, or absent coordinator-to-subagent wiring.","tasks":["1.3"],"questions":["BAL-033","BAL-034","BAL-035","BAL-068","BAL-069","BAL-070","BAL-071","REF-089"]},
{"id":"O07","exam":"CCAR-F","text":"Decompose complex tasks into dynamically generated subtasks that adapt as new information is discovered, rather than executing a fixed sequence regardless of intermediate findings.","tasks":["1.6"],"questions":["BAL-012","BAL-013","BAL-014","BAL-015","BAL-016","REF-004","REF-019","REF-118"]},
{"id":"O08","exam":"CCAR-F","text":"Select the appropriate agentic review architecture (plan mode, direct execution, or multi-phase workflow) based on task scope, risk level, and human approval requirements.","tasks":["3.4","1.4"],"questions":["REF-039","REF-077","REF-081","REF-092","REF-122","W-005","W-006","W-007"]},
{"id":"O09","exam":"CCAR-F","text":"Design state persistence strategies for multi-agent pipelines that enable reliable resumption after interruption without repeating completed work or losing prior findings.","tasks":["5.4","1.7"],"questions":["REF-010","REF-011","REF-070","REF-073","REF-091","REF-109","REF-127","REF-128"]},
{"id":"O10","exam":"CCAR-F","text":"Evaluate multi-agent orchestration patterns (coordinator-worker, parallel execution, and sequential pipelines) to select the structure best satisfying research coverage, latency, and reliability requirements.","tasks":["1.2","1.6"],"questions":["REF-003","REF-004","REF-005","REF-006","REF-012","REF-013","REF-016","REF-019","REF-021","REF-083","REF-115","REF-118","W-002"]},
{"id":"O11","exam":"CCAR-F","text":"Configure Claude Code CLI invocations for automated CI/CD pipelines using non-interactive flags, permission modes, and cost and turn limits that prevent runaway executions.","tasks":["3.6"],"questions":["BAL-051","BAL-052","REF-037","REF-046","REF-086","REF-100","W-008","W-009","CI-010","CI-011","CI-012"]},
{"id":"O12","exam":"CCAR-F","text":"Structure iterative refinement workflows by providing concrete input-output examples, targeted feedback on specific failures, and batched issue descriptions for consolidated evaluation.","tasks":["3.5"],"questions":["BAL-017","BAL-018","BAL-019","BAL-020","BAL-021","REF-114","W-010","W-011"]},
{"id":"O13","exam":"CCAR-F","text":"Design Claude Code review configurations that load the correct project standards, restrict unnecessary tool access, and produce structured output suitable for automated downstream processing.","tasks":["3.6","3.1"],"questions":["REF-036","REF-037","REF-038","REF-040","REF-041","REF-042","REF-044","REF-045","REF-046","REF-048","REF-049","REF-050","REF-082","REF-086","REF-096","REF-097","REF-100","REF-120","W-009","W-012","W-013","CI-003","CI-013","CI-014","CI-015"]},
{"id":"O14","exam":"CCAR-F","text":"Apply the context: fork frontmatter option to Skill and slash command configurations that should execute in an isolated subagent context, preventing cross-contamination of session state.","tasks":["3.2"],"questions":["BAL-036","BAL-037","BAL-038","BAL-072","REF-043","REF-080","REF-098","REF-121"]},
{"id":"O15","exam":"CCAR-F","text":"Improve automated test generation quality by providing existing test files as context, defining fixture conventions, and specifying criteria that distinguish meaningful behavioral tests from trivial assertions.","tasks":["3.6"],"questions":["BAL-022","BAL-023","BAL-024","BAL-025","REF-037","REF-046","REF-086","REF-100","CI-004","CI-005"]},
{"id":"O16","exam":"CCAR-F","text":"Select the correct Claude Code configuration mechanism (CLAUDE.md, .claude/rules/ with glob patterns, Skills, hooks, or settings permissions) based on guidance type and when it should apply.","tasks":["3.1","3.2","3.3"],"questions":["REF-036","REF-038","REF-040","REF-041","REF-042","REF-043","REF-044","REF-045","REF-047","REF-048","REF-049","REF-050","REF-080","REF-082","REF-096","REF-097","REF-098","REF-113","REF-120","REF-121","W-013","W-014","W-015","W-016","CI-005","CI-014"]},
{"id":"O17","exam":"CCAR-F","text":"Apply systematic codebase exploration strategies using Grep, Glob, and Read tools that build incremental understanding while managing context window constraints.","tasks":["2.5","5.4"],"questions":["BAL-059","REF-070","REF-073","REF-109","REF-112","REF-119","REF-127","REF-128"]},
{"id":"O18","exam":"CCAR-F","text":"Design subagent output schemas that render structured data, prose summaries, and citation metadata in the format best suited to downstream synthesis and reporting.","tasks":["5.6","5.1"],"questions":["BAL-060","REF-069","REF-071","REF-106","REF-107","REF-108","REF-126","S6-023"]},
{"id":"O19","exam":"CCAR-F","text":"Design synthesis agent behavior that preserves source-level uncertainty, distinguishing well-established findings from contested claims rather than collapsing conflicting data into single confident statements.","tasks":["5.6"],"questions":["BAL-026","BAL-027","BAL-028","BAL-029","REF-106","REF-107","S6-012","S6-024"]},
{"id":"O20","exam":"CCAR-F","text":"Apply context management strategies (subagent isolation, scratchpad files, and targeted file reading) to sustain coherent codebase exploration across sessions exceeding context limits.","tasks":["5.4"],"questions":["BAL-039","BAL-040","BAL-041","REF-070","REF-073","REF-099","REF-109","REF-127","REF-128"]},
{"id":"O21","exam":"CCAR-F","text":"Apply context window optimization techniques (summarization, sliding windows, structured state objects, and selective retention) to maintain response quality as conversations exceed practical token limits.","tasks":["5.1"],"questions":["BAL-042","BAL-043","BAL-044","REF-069","REF-071","REF-108","REF-126","S6-022"]},
{"id":"O22","exam":"CCAR-F","text":"Design human review routing strategies that direct extractions to reviewers based on confidence scores, document characteristics, and field-level ambiguity rather than random sampling.","tasks":["5.5"],"questions":["BAL-045","BAL-046","BAL-047","REF-104","REF-105","S6-005","S6-006","S6-012","S6-021","CI-020"]},
{"id":"O23","exam":"CCAR-F","text":"Select the appropriate API processing mode (synchronous Messages API or asynchronous Message Batches API) based on latency requirements, workflow blocking behavior, and acceptable processing windows.","tasks":["4.5"],"questions":["BAL-061","REF-065","REF-087","S6-007","S6-008","S6-018","S6-019","S6-028","CI-006","CI-007","CI-008","CI-009"]},
{"id":"O24","exam":"CCAR-F","text":"Design specialized review passes that separate concerns (security, business logic, API design) into focused prompts with dedicated few-shot examples, preventing recall trade-offs from competing concerns in a single prompt.","tasks":["4.6","4.2"],"questions":["REF-051","REF-054","REF-056","REF-059","REF-061","REF-063","REF-064","REF-066","REF-088","REF-125","W-017","W-018","CI-019"]},
{"id":"O25","exam":"CCAR-F","text":"Select and implement the most reliable structured output method (tool use with JSON schema, prompt-based formatting, or prefilled responses) based on required schema compliance strictness.","tasks":["4.3"],"questions":["REF-052","REF-055","REF-058","REF-062","REF-102","REF-123","S6-003","W-020"]},
{"id":"O26","exam":"CCAR-F","text":"Design extraction schemas with optional fields, nullable values, and appropriate enum definitions that allow the model to accurately represent missing or ambiguous information without fabricating values.","tasks":["4.3"],"questions":["REF-052","REF-055","REF-058","REF-062","REF-101","REF-102","REF-123","S6-001","S6-002","S6-013","W-021"]},
{"id":"O27","exam":"CCAR-F","text":"Implement tool use with defined JSON schemas to enforce structured output compliance, and configure tool_choice to guarantee tool invocation when conversational responses would cause downstream failures.","tasks":["4.3","2.3"],"questions":["REF-025","REF-029","REF-052","REF-055","REF-058","REF-062","REF-085","REF-095","REF-102","REF-123","S6-004","W-019","W-020"]},
{"id":"O28","exam":"CCAR-F","text":"Resolve structured output truncation failures by splitting large review tasks into smaller scoped API calls and merging resulting data structures, rather than increasing max_tokens beyond practical limits.","tasks":["4.6"],"questions":["BAL-048","BAL-049","BAL-050","REF-066","REF-088","REF-124","REF-125","S6-010","S6-030","CI-019"]},
{"id":"O29","exam":"CCAR-F","text":"Apply extraction accuracy patterns (structured schemas with optional fields, format normalization instructions, and few-shot examples) to reduce hallucination and improve consistency across varied document formats.","tasks":["4.2","4.3"],"questions":["REF-051","REF-052","REF-054","REF-055","REF-056","REF-058","REF-059","REF-061","REF-062","REF-063","REF-064","REF-101","REF-102","REF-123","S6-011","S6-014","S6-025","W-021","W-022"]},
{"id":"O30","exam":"CCAR-F","text":"Reduce automated review false positive rates by supplying project-specific conventions, accepted patterns, and exclusion criteria as persistent context applied on every review.","tasks":["4.1","3.6"],"questions":["REF-037","REF-046","REF-060","REF-086","REF-100","S6-017","W-018","W-023","W-024"]},
{"id":"O31","exam":"CCAR-F","text":"Design prompt criteria that define explicit inclusion and exclusion boundaries, preventing the model from generating findings or extractions in categories where performance is unreliable.","tasks":["4.1"],"questions":["BAL-062","BAL-073","BAL-074","REF-060","S6-026","W-024","W-025","W-026","CI-016","CI-017"]},
{"id":"O32","exam":"CCAR-F","text":"Select the appropriate Claude Code built-in tool (Grep, Glob, Read, or Bash) based on the nature of the search or file operation required for a given codebase task.","tasks":["2.5"],"questions":["BAL-001","BAL-002","BAL-003","BAL-004","BAL-005","BAL-006","REF-112","REF-119"]},
{"id":"O33","exam":"CCAR-F","text":"Configure tool distribution in multi-agent systems by assigning each subagent only the tools required for its designated role, reducing decision complexity and preventing out-of-role tool invocations.","tasks":["2.3"],"questions":["BAL-053","BAL-054","REF-025","REF-029","REF-085","REF-095","REF-117","W-027","W-028"]},
{"id":"O34","exam":"CCAR-F","text":"Distinguish between MCP resources and tools, and expose server content as resources to reduce exploratory tool calls and improve agent efficiency in cross-system queries.","tasks":["2.4"],"questions":["BAL-055","BAL-056","REF-023","REF-027","REF-031","REF-094","W-029","W-030"]},
{"id":"O35","exam":"CCAR-F","text":"Integrate MCP servers into Claude Code and agent applications by selecting the correct server scope, configuring authentication via environment variable expansion, and verifying tool discovery.","tasks":["2.4"],"questions":["BAL-057","BAL-058","REF-023","REF-027","REF-031","REF-094","W-031","W-032"]},
{"id":"O36","exam":"CCAR-F","text":"Write MCP tool descriptions that clearly distinguish each tool's purpose, input formats, use-case boundaries, and relationships to semantically similar tools, reducing misrouting and incorrect tool selection.","tasks":["2.1"],"questions":["REF-022","REF-024","REF-028","REF-032","REF-033","REF-034","REF-035","REF-078"]},
{"id":"O37","exam":"CCAR-F","text":"Configure the tool_choice parameter to guarantee tool invocation when structured output is required, and sequence multi-tool workflows so prerequisite data is obtained before dependent tools are called.","tasks":["2.3","4.3"],"questions":["REF-025","REF-029","REF-052","REF-055","REF-058","REF-062","REF-085","REF-095","REF-102","REF-123","S6-009","S6-015"]}
];

/* Names of sub-skills an exam guide revision retired, keyed by the id saved
   simulation attempts recorded them under. The CCAO-F and CCDV-F guides of
   2026-12-07 replaced their sub-skill sets and the replacements took new
   ids, so attempts sat before then still label their rows (sim.js
   simObjective). Nothing scores against these. */
const RETIRED_OBJECTIVES = {
  "AO-1.1": "Effective prompts", "AO-1.2": "Decomposing requests",
  "AO-1.3": "Iterating on prompts", "AO-1.4": "Strategy by task type",
  "AO-2.1": "Accuracy and completeness", "AO-2.2": "Hallucination, inconsistency and bias",
  "AO-2.3": "Fact-checking and human review", "AO-2.4": "Audience, comparison and format",
  "AO-3.1": "Choosing features", "AO-3.2": "Choosing models", "AO-3.3": "Context and memory limits",
  "AO-4.1": "Analyzing requirements", "AO-4.2": "Research, planning and process improvement",
  "AO-4.3": "Integrating into workflows", "AO-4.4": "Communicating value and limits",
  "AO-4.5": "Organizing information",
  "AO-5.1": "Projects: instructions and knowledge", "AO-5.2": "Uploads and connectors",
  "AO-5.3": "System-level instructions", "AO-5.4": "Keeping configurations current",
  "AO-6.1": "Appropriate use", "AO-6.2": "Data sensitivity and privacy",
  "AO-6.3": "Organizational AI policy", "AO-6.4": "Ethics",
  "AO-7.1": "Diagnosing problems", "AO-7.2": "Adjusting from feedback", "AO-7.3": "Optimizing workflows",
  "DV-1.1": "Agent Architecture", "DV-1.2": "Agent Construction with Claude", "DV-1.3": "Agent Patterns and Frameworks",
  "DV-2.1": "Understanding Requirements", "DV-2.2": "Systems Life Cycle", "DV-2.3": "Claude API Mechanics",
  "DV-2.4": "Software Engineering Foundations", "DV-2.5": "Claude Application Design", "DV-2.6": "Configuration Management",
  "DV-3.1": "Claude Code Operation", "DV-4.1": "Debugging and Error Handling", "DV-5.1": "LLM Fundamentals",
  "DV-5.2": "Technical Fundamentals", "DV-5.3": "Model Selection and Tradeoffs", "DV-5.4": "Cost and Token Management",
  "DV-6.1": "Context Engineering", "DV-6.2": "Prompt Engineering", "DV-6.3": "Output Handling",
  "DV-7.1": "AI Application Security", "DV-7.2": "Guardrails and Safe Deployment", "DV-7.3": "Claude Hooks",
  "DV-7.4": "Identity, Secrets, and Key Management", "DV-8.1": "Tool Implementation", "DV-8.2": "MCP Server Development",
  "DV-8.3": "Agentic Customization"
};

const SIM_SOURCES = [
{"id":"GUIDE","title":"CCAR-F exam guide (third-party mirror of the official guide)","url":"https://jc-aiwiki.pages.dev/claude-ai/official-exam-guide","note":""},
{"id":"ACG","title":"AI Cert Guides (claudecertificationguide.com)","url":"https://claudecertificationguide.com/ccar-f","note":""},
{"id":"CCAP","title":"CCA Practice Platforms sample questions","url":"https://www.claudecertifiedarchitects.com/","note":""},
{"id":"CSK","title":"CyberSkill free mock (DEV post)","url":"https://dev.to/zintaen/i-built-a-free-claude-certified-architect-practice-exam-here-is-what-the-exam-actually-tests-4ea5","note":""},
{"id":"PAL","title":"Szymon Paluch 60-question mock (search snippet only)","url":"https://mcpservers.org/servers/szymonpaluch-com-claude-certified-architect-practice-exam","note":""},
{"id":"NEU","title":"neurals.ca Scenario 6 page (search snippet only)","url":"https://neurals.ca/restricted/exams/ccar-f/scenarios/6-structured-data-extraction/","note":""},
{"id":"LEAN","title":"Leanpub: Architect the Agent (table of contents)","url":"https://leanpub.com/claude-certified-architect/c/LeanPublishingDaily20261001","note":""},
{"id":"DOCS","title":"Anthropic documentation (platform.claude.com)","url":"https://platform.claude.com/docs/en/build-with-claude/batch-processing","note":""}
];
