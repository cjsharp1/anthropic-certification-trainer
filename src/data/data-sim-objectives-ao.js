/* CCAO-F sub-skills, used as simulation objectives.
 *
 * Exam guide v1.1 (effective 2026-12-07) weights only its six domains, so
 * these 21 sub-skills, one per skill the guide names under each domain,
 * carry no `weight`. The results screen shows them beneath the domain
 * breakdown, and the drill picker offers them. `domain` is the internal
 * domain id (see data-exams.js), `questions` the bank ids that test it
 * (tests/sim-test.js checks none dangle).
 *
 * The ids are AOF-, not the AO- of the July guide's 27 sub-skills. Saved
 * simulation attempts record results per objective id, and several old ids
 * would otherwise land on a sub-skill with a different meaning: AO-7.x
 * belonged to the Troubleshooting domain the new guide removed. A fresh
 * prefix leaves old attempts pointing at ids no current objective claims;
 * RETIRED_OBJECTIVES (data-sim-objectives.js) keeps their names readable.
 *
 * Loaded after data-sim-objectives-dv.js.
 */
SIM_OBJECTIVES.push(
{"id":"AOF-1.1","exam":"CCAO-F","domain":"a4","name":"Prompt construction","text":"Structure a prompt around the objective, audience, constraints and source material, supplying the context Claude does not have, so the first response is fit for purpose.","questions":["AO-001","AO-005","AO-061","AO-062"]},
{"id":"AOF-1.2","exam":"CCAO-F","domain":"a4","name":"Task decomposition and sequencing","text":"Break a large deliverable into staged prompts with checkpoints between steps, and adapt the strategy to the type of task.","questions":["AO-002","AO-004","AO-006","AO-008","AO-064"]},
{"id":"AOF-1.3","exam":"CCAO-F","domain":"a4","name":"Prompt diagnosis and iteration","text":"Trace a weak output to the specification gap behind it and decide whether to iterate, restart or change approach.","questions":["AO-003","AO-007","AO-056","AO-063"]},
{"id":"AOF-2.1","exam":"CCAO-F","domain":"a1","name":"Fitness for purpose","text":"Judge an output against its requirements and sources, and classify it as ready to use, needing revision, or needing human correction.","questions":["AO-011","AO-016","AO-021"]},
{"id":"AOF-2.2","exam":"CCAO-F","domain":"a1","name":"Hallucination detection and verification","text":"Spot fabricated citations, invented specifics, contradictions and bias, and verify claims against sources before use.","questions":["AO-009","AO-010","AO-012","AO-015","AO-019"]},
{"id":"AOF-2.3","exam":"CCAO-F","domain":"a1","name":"Review depth and escalation","text":"Match review depth to the consequence of error and the audience, and decide what must be verified or escalated to a person.","questions":["AO-014","AO-018","AO-065","AO-066"]},
{"id":"AOF-2.4","exam":"CCAO-F","domain":"a1","name":"Output adaptation and format","text":"Edit and reformat raw output for its audience and channel, using code execution where figures must be exact.","questions":["AO-013","AO-017","AO-020","AO-067"]},
{"id":"AOF-3.1","exam":"CCAO-F","domain":"a5","name":"Capability selection","text":"Choose among chat, Projects, Artifacts, Research, code execution, Skills, connectors and memory for a task.","questions":["AO-024","AO-025","AO-027","AO-058","AO-071"]},
{"id":"AOF-3.2","exam":"CCAO-F","domain":"a5","name":"Model and effort selection","text":"Match model tier and effort level to a task's stakes, speed and cost, including when the faster option is the right one.","questions":["AO-022","AO-023","AO-068"]},
{"id":"AOF-3.3","exam":"CCAO-F","domain":"a5","name":"Context and memory management","text":"Decide when to restart, summarize, persist to a Project or rely on memory, and keep memory accurate.","questions":["AO-026","AO-028","AO-069","AO-070"]},
{"id":"AOF-4.1","exam":"CCAO-F","domain":"a2","name":"End-to-end deliverables","text":"Carry a research, analysis or planning deliverable from requirements through cited research and analysis to an actionable result.","questions":["AO-029","AO-032","AO-033","AO-035","AO-038"]},
{"id":"AOF-4.2","exam":"CCAO-F","domain":"a2","name":"Delegation and workflow redesign","text":"Assign each step of a workflow to Claude, a person, or Claude with review, weighing reversibility, stakes and accountability.","questions":["AO-037","AO-060","AO-072","AO-073"]},
{"id":"AOF-4.3","exam":"CCAO-F","domain":"a2","name":"Repeatable workflow design","text":"Turn a recurring manual task into a consistent workflow that others can run and own.","questions":["AO-031","AO-034","AO-057"]},
{"id":"AOF-4.4","exam":"CCAO-F","domain":"a2","name":"Capability communication","text":"Explain to non-specialists what Claude can and cannot reliably do for a use case, without over- or understating it.","questions":["AO-030","AO-036","AO-074"]},
{"id":"AOF-5.1","exam":"CCAO-F","domain":"a6","name":"Project configuration","text":"Configure a Project's instructions, knowledge, Skills and memory for a recurring use case, keeping unrelated work apart.","questions":["AO-039","AO-044","AO-075"]},
{"id":"AOF-5.2","exam":"CCAO-F","domain":"a6","name":"Connectors and knowledge","text":"Choose between uploads and connectors and keep connected knowledge current and free of noise.","questions":["AO-040","AO-043","AO-076"]},
{"id":"AOF-5.3","exam":"CCAO-F","domain":"a6","name":"Persistent-instruction design","text":"Divide work between persistent instructions and per-request prompts so repeated outputs stay consistent.","questions":["AO-042","AO-077","AO-078"]},
{"id":"AOF-5.4","exam":"CCAO-F","domain":"a6","name":"Configuration lifecycle and degradation","text":"Trace a decline in an established setup to the layer responsible (instructions, knowledge, Skill version or memory) and restore it.","questions":["AO-041","AO-045","AO-055","AO-059"]},
{"id":"AOF-6.1","exam":"CCAO-F","domain":"a3","name":"Use-case appropriateness","text":"Classify a use case as appropriate, appropriate with safeguards, or inappropriate, including trust in third-party Skills and connectors.","questions":["AO-047","AO-052","AO-079","AO-080"]},
{"id":"AOF-6.2","exam":"CCAO-F","domain":"a3","name":"Data protection in practice","text":"Classify, redact and limit sensitive data, and use memory and incognito controls in line with policy.","questions":["AO-046","AO-049","AO-051","AO-054","AO-081"]},
{"id":"AOF-6.3","exam":"CCAO-F","domain":"a3","name":"Policy, ethics, and diligence","text":"Find compliance gaps, ethical risks and lapses in diligence, and tell a policy gap from a training gap.","questions":["AO-048","AO-050","AO-053","AO-082","AO-083"]}
);
