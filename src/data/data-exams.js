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
       domain's weight times `items`, rounded by largest remainder.
       `style` picks how that quota is filled. "domain" mixes single
       questions; "setup" builds the paper from runs of `blockMin` to
       `blockMax` questions under one of the `setups` below, as the real
       exam groups its questions. A reader can switch on the start screen
       (S.simStyle). Setup papers became the default on 2026-12-21, once
       every setup could fill a block; mixed questions stay on the switch. */
    // multi: false. The real exam is single-select throughout (a candidate's
    // report, December 2026), so the paper shows no "Select ONE/TWO" hint.
    sim: { mode: "domain", items: 70, minutes: 120, multi: false,
           style: "setup", blockMin: 4, blockMax: 10,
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
    ],
    /* Scenario setups for the planned CCDV-F simulation mode
       (docs/CCDV-F-SIM-REWORK-PLAN.md). The real exam opens each run of
       questions with a short setup: a company, what it builds, your role and
       its stack. The guide doesn't publish them, so these are our own
       fictional companies, written to the themes the guide's skills cover.
       They are not exam content.

       Kept apart from `scenarios` on purpose. Anything named `scenarios`
       is read straight away: practice exams frame questions inside them
       (assignScenarios) and the overview lists them as "the contexts the real
       exam frames its questions in". Nothing reads `setups` until the sim
       mode does, so they can be built up without changing what anyone sees.

       A setup lists no domains. Its domain mix is whatever its questions
       cover, derived when needed, so the two can't drift apart. `theme`
       groups setups for the triage report (tools/ccdvf-triage.js). */
    setups: [
      { id: "tool-loop", theme: "Tool use loop", t: "Banking assistant tool loop",
        ctx: "You are a backend engineer at Fernhill Credit Union. Your team is "
           + "building an internal assistant that answers member-service questions "
           + "by calling account, card and transaction tools. It runs on the Messages "
           + "API with a tool use loop you own, written in Python." },
      { id: "streaming-chat", theme: "API mechanics", t: "Streaming writing assistant",
        ctx: "You are a full-stack developer at Inkwell Studio, which makes a "
           + "writing app with an assistant panel. Replies stream token by token "
           + "into the editor through the Messages API, and users can attach images "
           + "and long drafts to a request." },
      { id: "resilience", theme: "Integration resilience", t: "Shipment tracking integration",
        ctx: "You maintain the integration between Harborline Freight's tracking "
           + "platform and the Claude API. A Python service sends thousands of "
           + "requests an hour to summarize shipment events, and errors in it page "
           + "the on-call engineer, which is you this week." },
      { id: "extraction", theme: "Structured output", t: "Insurance claim extraction",
        ctx: "You are a data engineer at Claimwell Mutual. Claude reads scanned "
           + "claim forms and adjuster notes and returns structured records that "
           + "load straight into the claims database. Downstream code expects every "
           + "record to match the schema exactly." },
      { id: "release-config", theme: "Configuration and release", t: "Versioned prompt releases",
        ctx: "You are the platform engineer at Northgate Software. Six product "
           + "teams ship Claude features from one monorepo. Prompts, model versions "
           + "and tool definitions are versioned in Git and released through the "
           + "same CI pipeline as the application code." },
      { id: "client-boundary", theme: "Application boundary", t: "Mobile coaching app",
        ctx: "You are the lead developer at Stridewise, a fitness-coaching app with "
           + "web and mobile clients. Coaching replies come from Claude through your "
           + "own backend. The product team keeps asking for features that would "
           + "move more of the work into the client." },
      { id: "runtime-choice", theme: "Architecture and runtime", t: "Operations automation runtime",
        ctx: "You are a staff engineer at Meridian Logistics, choosing how to "
           + "automate back-office operations work with Claude. The options on the "
           + "table are fixed workflows on the Messages API, agents built with the "
           + "Claude Agent SDK and run on your own infrastructure, and hosted agents "
           + "on Claude Managed Agents. Audit and error tolerance differ by task." },
      { id: "sdk-agent", theme: "Agent SDK and hooks", t: "Code migration agent",
        ctx: "You are building a code-migration agent at Brightpath DevTools with "
           + "the Claude Agent SDK. It reads a customer's repository, plans changes, "
           + "edits files and runs their tests. You control its options, hooks and "
           + "the tools it is allowed to use." },
      { id: "research-agent", theme: "Agent diagnosis", t: "Multi-agent research system",
        ctx: "You run the research product at Atlasbrook Analytics. An orchestrator "
           + "agent splits a client's question across subagents that search, read "
           + "and summarize sources, then writes a report. When a report goes wrong, "
           + "you diagnose it from the agent traces." },
      { id: "cc-governance", theme: "Claude Code settings and permissions", t: "Claude Code rollout",
        ctx: "You are on the developer-platform team at Kestrelpoint Health, rolling "
           + "Claude Code out to 400 engineers. Security requires some rules that no "
           + "engineer or repository can override, while teams still want their own "
           + "project settings and personal preferences." },
      { id: "cc-extend", theme: "Claude Code extension", t: "Team workflows in Claude Code",
        ctx: "You lead developer experience at Tidewater Games. Teams repeat the "
           + "same workflows in Claude Code every week: release notes, asset checks, "
           + "review conventions. You are deciding which of these become Skills, "
           + "slash commands, hooks, subagents or plugins, and how to share them." },
      { id: "cc-headless", theme: "Claude Code automation", t: "Claude Code in CI",
        ctx: "You are a build engineer at Orbitline Systems. Claude Code runs "
           + "headless in the CI pipeline to triage failing tests and open fix "
           + "pull requests. Its runs must be repeatable, scoped to the repository, "
           + "and readable by the pipeline that calls it." },
      { id: "model-upgrade-eval", theme: "Eval regression", t: "Model upgrade evaluation",
        ctx: "You are the ML engineer at Lumen Contracts, whose product drafts and "
           + "reviews commercial contracts with Claude. A newer model is available, "
           + "and legal reviewers want evidence that nothing they rely on got worse "
           + "before the switch." },
      { id: "judge-calibration", theme: "Judge calibration", t: "Support quality judge",
        ctx: "You own quality measurement at Copperleaf Home, whose support "
           + "assistant handles appliance questions. An LLM judge scores sampled "
           + "conversations every night, and a small team of human reviewers grades "
           + "a subset each week." },
      { id: "prod-failures", theme: "Failure diagnosis", t: "Grocery assistant incidents",
        ctx: "You are the on-call engineer for Sproutbasket, an online grocer whose "
           + "shopping assistant builds carts from chat. Customer reports come in "
           + "with conversation traces attached, and you must decide what failed and "
           + "where the fix belongs." },
      { id: "tier-selection", theme: "Model selection", t: "Real-time translation tiers",
        ctx: "You are the technical lead at Relaywise, which translates customer "
           + "chats in real time for retailers. Some flows need sub-second replies, "
           + "others need careful handling of legal text, and finance wants the cost "
           + "per conversation down." },
      { id: "cost-review", theme: "Cost and caching", t: "API cost review",
        ctx: "You are the engineer asked to explain Cedarline Analytics' Claude bill, "
           + "which doubled in a quarter. You have the usage export by feature, and "
           + "the features include a long-document analyst, a chat assistant and "
           + "nightly report generation." },
      { id: "generation-behavior", theme: "Generation mechanics", t: "Inconsistent generations",
        ctx: "You are a developer at Paperkite Learning, which generates quizzes and "
           + "explanations for course authors. Authors report outputs that vary "
           + "between runs, stop early, or reason poorly on harder material, and you "
           + "control every request parameter." },
      { id: "long-session", theme: "Context management", t: "Long-running ops agent",
        ctx: "You run an operations agent at Driftwood Cloud that works through "
           + "infrastructure tickets in sessions lasting hours. It reads logs, calls "
           + "tools and keeps notes. Late in a session it starts forgetting rules and "
           + "repeating work." },
      { id: "prompt-revision", theme: "Prompt revision", t: "HR policy assistant",
        ctx: "You maintain the HR policy assistant at Kindred Workforce. A regression "
           + "suite runs on every prompt change, and the latest run shows the "
           + "assistant missing cases it used to handle. The fix has to stay fixed "
           + "through future edits." },
      { id: "grounded-answers", theme: "Grounding and citations", t: "Engineering docs Q&A",
        ctx: "You are building a question-answering tool over Stonebridge "
           + "Engineering's internal standards documents. Engineers act on its "
           + "answers, so every claim must trace to a document, and it must say "
           + "plainly when the documents don't cover a question." },
      { id: "untrusted-content", theme: "Prompt injection", t: "Email triage agent",
        ctx: "You are building an email triage agent at Inboxwell for small "
           + "businesses. It reads incoming mail and linked web pages, drafts "
           + "replies, files messages and can send mail on the owner's behalf. "
           + "Anyone on the internet can write to it." },
      { id: "credentials", theme: "Credentials", t: "Multi-team API access",
        ctx: "You administer Claude API access at Vantage Retail Group. Twelve "
           + "teams call the API from services, notebooks and one customer-facing "
           + "web app. An audit found keys in places they shouldn't be." },
      { id: "tool-design", theme: "Tool design", t: "Logistics agent tools",
        ctx: "You are designing the tools for Parcelpoint's dispatch agent, which "
           + "reschedules deliveries and answers driver questions. The tools wrap "
           + "internal REST APIs that return large payloads and terse error codes." },
      { id: "mcp-server", theme: "MCP integration", t: "Inventory MCP server",
        ctx: "You are building an MCP server at Gridworks Manufacturing that exposes "
           + "inventory and work-order data to Claude. Engineers will use it from "
           + "Claude Code on their laptops, and an internal agent will use it from a "
           + "shared service." },
      { id: "capability-choice", theme: "Capability selection", t: "Platform capability choices",
        ctx: "You are on the AI platform team at Fieldmark Insurance. Teams keep "
           + "asking for new capabilities for their Claude agents, and you decide "
           + "whether each is a built-in tool, a custom tool, a Skill or an MCP "
           + "server, based on where it lives and who maintains it." },
      { id: "batch-docs", theme: "Batch processing", t: "Nightly records classification",
        ctx: "You are a data engineer at Archway Records. Every night, tens of "
           + "thousands of scanned documents are classified and summarized with "
           + "Claude. Results are needed by the next morning, not in real time, and "
           + "the budget is fixed." },
      { id: "guardrails", theme: "Guardrails", t: "Payments operations agent",
        ctx: "You are building an agent at Helmstone Pay that handles payment "
           + "disputes, on the Claude Agent SDK. It can look up transactions, issue refunds and freeze "
           + "accounts. Compliance requires that some actions never happen without "
           + "a person approving them, whatever the model decides." }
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
