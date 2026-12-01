/* Exam blueprints — Anthropic Claude Certification Program.
 *
 * Source: the official Anthropic exam guides, downloaded from the Partner Academy
 * certifications page and read directly:
 *   anthropic-partners.skilljar.com/page/partner-certifications
 * Exams changed on 2026-12-07. Verified on 2026-12-01 against the guides
 * that apply from that date:
 *   CCAR-F  Exam Guide v1.0 (July 2026) — unchanged; the certifications page
 *           lists the same guide for both dates
 *   CCAO-F  Exam Guide v1.1 (effective 2026-12-07)
 *   CCDV-F  Exam Guide v1.1 (effective 2026-12-07)
 *   CCAR-P  Exam Guide v1.1 (effective 2026-12-07)
 *   CCDV-P  Exam Guide v1.0 (November 2026), a new certification
 * Checked: blueprint, weights, item counts, fees and domain numbering. The
 * earlier blueprints were replaced rather than kept alongside: the trainer
 * prepares people for the exam they will sit, and from that date it is this
 * one.
 *
 * No exam has prerequisites. The Professional guides recommend the matching
 * Foundations credential but do not require it. Eligibility is
 * organizational — you must work at a Claude Partner Network member.
 *
 * Listed in EXAM_ORDER; the app treats all five equally.
 *
 * All five: 120 minutes, scaled 100-1000, 720 to pass, 12-month validity.
 * The four revised or new guides set 70 items, of which 60 are scored and 10
 * are unscored trial items that are not identified. Practice papers here use
 * all 70 and score every one: the pacing is the real exam's, and there is no
 * way to know which ten would not count.
 */
const EXAMS = {
  "CCAR-F": {
    code: "CCAR-F",
    level: 2,
    levelName: "Practitioner",
    experience: "6+ months Claude across API, Agent SDK, Code, MCP",
    name: "Claude Certified Architect",
    tier: "Foundations",
    track: "architect",
    questions: 60,
    minutes: 120,
    pass: 720,
    fee: "$125 USD",
    blurb: "Architectural judgment for engineers designing Claude-powered agentic systems.",
    audience: "~6 months hands-on Claude experience recommended.",
    structure: "4 scenarios drawn from a bank of 6",
    /* How the Exam Simulation builds a paper. "scenario" draws `blocks`
       scenarios and asks `perBlock` questions on each, as the real CCAR-F
       sitting does. sim.js falls back to exactly these values for an exam
       with no sim block, so they are also the default. */
    sim: { mode: "scenario", blocks: 4, perBlock: 15, minutes: 120, multi: false,
           // Its hard drill tier was folded into this bank, so the dashboard
           // retires the separate hard-mode button (app.js hardModeAvailable).
           hardInSim: true },
    domains: [
      { id: "d1", num: 1, name: "Agentic Architecture & Orchestration", weight: 27 },
      { id: "d2", num: 2, name: "Tool Design & MCP Integration",        weight: 18 },
      { id: "d3", num: 3, name: "Claude Code Configuration & Workflows", weight: 20 },
      { id: "d4", num: 4, name: "Prompt Engineering & Structured Output", weight: 20 },
      { id: "d5", num: 5, name: "Context Management & Reliability",      weight: 15 }
    ],
    // The six scenarios the exam draws from, named in the official guide.
    // id is used to tag questions that genuinely belong to a scenario; the
    // guide names the scenarios but does not map questions to them, so the
    // tagging is ours and a question without one shows no heading.
    // `ctx` is the scenario briefing shown at the head of a simulation block,
    // in the second person the real exam uses. The Structured Data Extraction
    // briefing arrived with the handoff data and is carried on those
    // questions; the other five are written here from what their questions
    // actually test, so every block opens with the same framing.
    scenarios: [
      { id:"support", t: "Customer Support Resolution Agent", d: ["d1","d2","d5"],
        ctx: "You are building a customer support agent on Claude. It resolves "
           + "billing, account and order issues end to end, calling internal "
           + "tools for customer records, refunds and order status, and escalates "
           + "to a human when it should. Conversations run long, so it must hold "
           + "exact case details across many turns, recover from tool failures "
           + "without losing the thread, and never present a failure as a result." },
      { id:"codegen", t: "Code Generation with Claude Code",  d: ["d3","d5"],
        ctx: "You are rolling out Claude Code for feature work across a large "
           + "codebase. Engineers use it to explore unfamiliar services, generate "
           + "code and tests, and carry out multi-file refactors. The team needs "
           + "its conventions followed without restating them every session, "
           + "risky changes gated rather than trusted, and exploration that stays "
           + "within a context budget." },
      { id:"research", t: "Multi-Agent Research System",      d: ["d1","d2","d5"],
        ctx: "You are building a multi-agent research system on Claude. A "
           + "coordinator decomposes a question into subtasks, dispatches "
           + "subagents to gather and analyse sources in parallel, and "
           + "synthesises what they return into one report. It must delegate with "
           + "complete handoffs, keep each subagent inside its role, preserve "
           + "source-level uncertainty, and survive an interrupted run." },
      { id:"devprod", t: "Developer Productivity with Claude", d: ["d2","d3","d1"],
        ctx: "You are improving how a development team works with Claude day to "
           + "day. The work covers shared configuration everyone gets on clone, "
           + "MCP servers exposing internal systems, skills and commands for "
           + "repeatable tasks, and credentials that stay out of the repository. "
           + "Setups must not drift between developers." },
      { id:"ci", t: "Claude Code for Continuous Integration", d: ["d3","d4"],
        ctx: "You are running Claude Code inside a CI/CD pipeline. It reviews "
           + "pull requests, generates tests and produces output other jobs "
           + "parse. No human is present to answer a prompt or catch an overreach, "
           + "so runs must finish on their own, stay inside a cost and turn "
           + "budget, hold to the permissions the job was given, and emit output "
           + "a script can rely on." },
      { id:"extract", t: "Structured Data Extraction",        d: ["d4","d5"],
        ctx: "You are building a structured data extraction system using Claude. "
           + "It extracts information from unstructured business documents such "
           + "as invoices, contracts, receipts, shipping paperwork and claim "
           + "forms, validates the output against JSON schemas, and feeds "
           + "downstream systems including an ERP and accounts payable. It must "
           + "maintain high accuracy, handle edge cases gracefully and integrate "
           + "cleanly with downstream systems." }
    ]
  },
  "CCDV-F": {
    code: "CCDV-F",
    level: 2,
    levelName: "Practitioner",
    experience: "1-5 yrs software engineering · 6+ months Claude",
    name: "Claude Certified Developer",
    tier: "Foundations",
    track: "developer",
    questions: 70,
    minutes: 120,
    pass: 720,
    fee: "$125 USD",
    blurb: "Build production-grade applications and make real-world engineering decisions.",
    audience: "AI engineers / software developers, 1-5 yrs experience, 6+ months with Claude.",
    /* CCDV-F names no scenarios, so a paper is drawn by domain quota: each
       domain's weight times `items`, rounded by largest remainder. */
    sim: { mode: "domain", items: 70, minutes: 120, multi: true,
           itemsNote: "Guide v1.1 (December 2026): 70 items, 60 scored" },
    // Numbered to match the official guide's domain order, which is not by weight.
    // The id strings are internal keys and intentionally stable — v1 has always
    // meant Applications and Integration in the question bank. Guide v1.1
    // kept all eight domains and reweighted them: Applications and
    // Integration fell from 33.1% to 20%, while Claude Code and Eval roughly
    // tripled.
    domains: [
      { id: "v3", num: 1, name: "Agents and Workflows",            weight: 17 },
      { id: "v1", num: 2, name: "Applications and Integration",    weight: 20 },
      { id: "v7", num: 3, name: "Claude Code",                     weight: 8 },
      { id: "v8", num: 4, name: "Eval, Testing, and Debugging",    weight: 10 },
      { id: "v2", num: 5, name: "Model Selection and Optimization", weight: 12 },
      { id: "v4", num: 6, name: "Prompt and Context Engineering",  weight: 15 },
      { id: "v6", num: 7, name: "Security and Safety",             weight: 8 },
      { id: "v5", num: 8, name: "Tools and MCP",                   weight: 10 }
    ]
  },
  "CCAR-P": {
    code: "CCAR-P",
    level: 3,
    levelName: "Senior",
    experience: "3+ yrs systems architecture · Claude in production",
    name: "Claude Certified Architect",
    tier: "Professional",
    track: "architect",
    questions: 70,
    minutes: 120,
    pass: 720,
    fee: "$175 USD",
    blurb: "Design and govern production-grade Claude systems end-to-end.",
    audience: "Solution architects and senior engineers. 3+ yrs systems architecture, 6+ months with Claude in production. No prerequisite certification.",
    /* Like the Developer and Associate exams, CCAR-P names no scenarios, so a
       paper is drawn by domain quota. Its items are scenario-based in style
       and may ask for more than one response. No hardInSim: its hard tier
       was written separately and stays a drill mode. */
    sim: { mode: "domain", items: 70, minutes: 120, multi: true,
           itemsNote: "Guide v1.1 (December 2026): 70 items, 60 scored" },
    // Guide v1.1 kept the seven domains and halved Stakeholder Communication
    // (14% to 7%), moving the weight to Integration and Governance.
    domains: [
      { id: "p2", num: 1, name: "Solution Design and Architecture",                weight: 18 },
      { id: "p6", num: 2, name: "Claude Models, Prompting, and Context Engineering", weight: 13 },
      { id: "p1", num: 3, name: "Integration",                                      weight: 21 },
      { id: "p3", num: 4, name: "Evaluation, Testing, and Optimization",            weight: 17 },
      { id: "p4", num: 5, name: "Governance, Safety, and Risk Management",          weight: 16 },
      { id: "p5", num: 6, name: "Stakeholder Communication and Lifecycle Management", weight: 7 },
      { id: "p7", num: 7, name: "Developer Productivity and Operational Enablement", weight: 8 }
    ]
  },
  "CCDV-P": {
    code: "CCDV-P",
    level: 3,
    levelName: "Senior",
    experience: "Senior engineer operating Claude systems in production",
    name: "Claude Certified Developer",
    tier: "Professional",
    track: "developer",
    questions: 70,
    minutes: 120,
    pass: 720,
    fee: "$175 USD",
    blurb: "Operate Claude applications, agents and coding-agent fleets in production at scale.",
    audience: "Senior and staff engineers, platform and SRE engineers who own live Claude systems. CCDV-F recommended, not required; its scope is assumed knowledge.",
    /* Like the other Developer exam, CCDV-P names no scenarios, so a paper is
       drawn by domain quota. Its items are scenario-based in style, which
       the simulation bank's long stems carry. */
    sim: { mode: "domain", items: 70, minutes: 120, multi: true,
           itemsNote: "Guide v1.0 (November 2026): 70 items, 60 scored" },
    // A fresh exam, so the ids simply follow the guide's numbering.
    domains: [
      { id: "e1", num: 1, name: "Advanced Agent Architecture and Orchestration",                weight: 17 },
      { id: "e2", num: 2, name: "Production Integration, Reliability, and Knowledge Grounding", weight: 20 },
      { id: "e3", num: 3, name: "Observability and Production Monitoring",                      weight: 12 },
      { id: "e4", num: 4, name: "Advanced Debugging and Incident Response",                     weight: 10 },
      { id: "e5", num: 5, name: "Evaluation Engineering and Quality Assurance",                 weight: 12 },
      { id: "e6", num: 6, name: "Cost and Latency Optimization at Scale",                       weight: 8 },
      { id: "e7", num: 7, name: "Runtime Guardrails and Production Security",                   weight: 11 },
      { id: "e8", num: 8, name: "Agent Fleet Operations for Software Delivery",                 weight: 10 }
    ]
  },
  "CCAO-F": {
    code: "CCAO-F",
    level: 1,
    levelName: "Entry",
    experience: "No experience required",
    name: "Claude Certified Associate",
    tier: "Foundations",
    track: "associate",
    questions: 70,
    minutes: 120,
    pass: 720,
    fee: "$99 USD",
    blurb: "Operate Claude professionally; turn business problems into dependable workflows.",
    audience: "Practitioners using Claude as a daily productivity tool. No prerequisites.",
    /* CCAO-F, like CCDV-F, names no scenarios, so a paper is drawn by domain
       quota. No hardInSim: its hard drill questions are not in this bank, so
       the hard-mode button stays, as CCDV-F's did. */
    sim: { mode: "domain", items: 70, minutes: 120, multi: true,
           itemsNote: "Guide v1.1 (December 2026): 70 items, 60 scored" },
    // Guide v1.1 (effective 2026-12-07) has six domains. It removed
    // Troubleshooting and Optimization (a7) and spread its skills over a4,
    // a5 and a6; questions that carried a7 were re-homed by content. The
    // remaining ids keep their meaning, though several domains were renamed.
    domains: [
      { id: "a4", num: 1, name: "Task Definition and Prompting",                    weight: 15 },
      { id: "a1", num: 2, name: "Output Evaluation and Quality Control",            weight: 20 },
      { id: "a5", num: 3, name: "Capability, Model, and Context Selection",         weight: 15 },
      { id: "a2", num: 4, name: "Workflow Design and Integration",                  weight: 18 },
      { id: "a6", num: 5, name: "Configuration and Knowledge Management",           weight: 15 },
      { id: "a3", num: 6, name: "Responsible Use, Data Protection, and Governance", weight: 17 }
    ]
  }
};

/* Ordered by the experience each guide recommends — Associate needs none,
 * Professional asks for 3+ years of systems architecture. This is a readiness
 * progression, NOT a prerequisite chain: every guide states there are no
 * mandatory prerequisites and any exam can be taken in any order. */
const EXAM_ORDER = ["CCAO-F", "CCDV-F", "CCAR-F", "CCAR-P", "CCDV-P"];
