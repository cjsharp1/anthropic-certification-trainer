/* First-pass triage of the CCDV-F simulation bank, for review before any
 * data changes (Phase 2 of docs/CCDV-F-SIM-REWORK-PLAN.md).
 *
 *   node tools/ccdvf-triage.js              writes docs/CCDV-F-TRIAGE.md
 *   node tools/ccdvf-triage.js --json FILE  also writes the piles as JSON,
 *                                           for a theme batch to work from
 *
 * A question that already has an `scn` was placed by a theme PR, so it
 * stays in that setup and counts toward its domain before anything else
 * is filled.
 *
 * Reads the bank and the setups in data-exams.js and changes nothing. Every
 * pile it suggests is a suggestion: the rules below are blunt on purpose, so
 * the report shows its reasons beside each item and a person makes the call.
 *
 * Candidate setup. An item can only go to a setup that covers one of its
 * objectives, because the setups were written to the guide's skills and an
 * objective match is far more reliable than wording. Keywords then choose
 * among those candidates. Matching on keywords alone put tool-loop items
 * under any setup that mentioned "tool".
 *
 * Piles.
 *   keep    decision-shaped, fits a setup with room
 *   surplus recall-shaped ("which TWO statements are accurate"), or a good
 *           item no setup has room for. Archived for review, not moved to
 *           the drills: sim questions never join the drill pool (decided
 *           2026-12-21; drills stay purpose-written).
 *   retire  a near-duplicate of another sim item that is being kept, or of a
 *           CCDV-F drill question. Moving such an item to drills would fail
 *           `npm run validate` (dupcheck), so it can only be retired.
 */
const fs = require('fs'), vm = require('vm');
const P = require('./paths');
const { findPairs } = require('./dupcheck');

const ctx = {};
vm.createContext(ctx);
vm.runInContext(P.dataScripts().map(f => fs.readFileSync(P.resolve(f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__d={QUESTIONS,EXAMS,SIM_QUESTIONS,SIM_OBJECTIVES};', ctx);
const { QUESTIONS, EXAMS, SIM_QUESTIONS, SIM_OBJECTIVES } = ctx.__d;

const EXAM = 'CCDV-F';
const TARGET = 300;          // sim items wanted: matches the other exams (decided 2026-12-21)
const CAP = 15;              // most a setup holds in the bank (a paper still takes 4-10 from it)
const OUT = P.resolve('docs/CCDV-F-TRIAGE.md');

/* Which skills each setup was written for, and words that place an item
   within those. Kept here rather than on the setups: it is triage
   machinery, not something the app should ever read. */
const RULES = {
  'tool-loop':          [['DVF-2.1', 'DVF-8.1', 'DVF-2.4'], /tool_use|tool_result|stop_reason|tool use loop|agent loop|parallel tool|tool call/i],
  'streaming-chat':     [['DVF-2.1', 'DVF-5.1'], /stream|event|delta|image|vision|PDF|content_block/i],
  'resilience':         [['DVF-2.4'], /retry|retries|429|529|overload|rate limit|backoff|timeout|retry-after|5\d\d/i],
  'extraction':         [['DVF-6.3', 'DVF-2.1'], /schema|JSON|structured|parse|extract|valid/i],
  'release-config':     [['DVF-2.3', 'DVF-5.2'], /pin|version|snapshot|\bCI\b|deploy|deprecat|release|alias/i],
  'client-boundary':    [['DVF-2.2', 'DVF-7.3'], /browser|mobile|client|front-?end|surface|web app|boundary/i],
  'runtime-choice':     [['DVF-1.1'], /workflow|runtime|Managed Agents|hosted|audit|determinis|orchestrat/i],
  'sdk-agent':          [['DVF-1.2', 'DVF-7.2'], /Agent SDK|hook|PreToolUse|PostToolUse|allowed_?tools|options|harness/i],
  'research-agent':     [['DVF-1.3', 'DVF-6.1'], /trace|orchestrator|subagent|terminat|loop|research/i],
  'cc-governance':      [['DVF-3.1', 'DVF-7.2'], /managed|permission|deny|allow|settings\.json|policy|override/i],
  'cc-extend':          [['DVF-3.2', 'DVF-8.3'], /Skill|slash command|plugin|subagent|hook|marketplace|rules file/i],
  'cc-headless':        [['DVF-3.1', 'DVF-2.3'], /headless|claude -p|\bCI\b|pipeline|output-format|non-interactive|GitHub Actions|nightly job/i],
  'model-upgrade-eval': [['DVF-4.1', 'DVF-5.2'], /regression|upgrade|new model|newer model|baseline|golden|compare|migrat/i],
  'judge-calibration':  [['DVF-4.1'], /judge|grader|rubric|agree|calibrat|human (review|label|grad|rat)/i],
  'prod-failures':      [['DVF-4.2', 'DVF-6.2'], /hallucinat|refus|trace|production|drift|under-act|incident/i],
  'tier-selection':     [['DVF-5.2', 'DVF-5.1'], /Haiku|Sonnet|Opus|tier|latency|smaller model|larger model/i],
  'cost-review':        [['DVF-5.3', 'DVF-6.1'], /cost|cach|bill|usage|spend|price|budget/i],
  'generation-behavior':[['DVF-5.1', 'DVF-2.1'], /temperature|max_tokens|thinking|effort|sampling|determin|token/i],
  'long-session':       [['DVF-6.1'], /compact|context window|long session|memory|notes|bloat|hours/i],
  'prompt-revision':    [['DVF-6.2', 'DVF-4.2'], /prompt|instruction|example|system prompt|few-shot|wording/i],
  'grounded-answers':   [['DVF-6.4'], /citation|cite|ground|document|retriev|RAG|not found|source/i],
  'untrusted-content':  [['DVF-7.1', 'DVF-7.2'], /inject|untrusted|email|web page|jailbreak|external content/i],
  'credentials':        [['DVF-7.3', 'DVF-2.2'], /API key|\bkeys?\b|workspace|admin key|secret|rotat|credential/i],
  'tool-design':        [['DVF-8.1'], /description|schema|error|payload|response|tool name|parameter/i],
  'mcp-server':         [['DVF-8.2', 'DVF-8.3'], /MCP|stdio|transport|resource|server/i],
  'capability-choice':  [['DVF-8.3', 'DVF-3.2'], /built-in|custom tool|Skill|MCP|maintain|capabilit/i],
  'batch-docs':         [['DVF-5.3', 'DVF-6.3', 'DVF-2.1'], /batch|nightly|Files API|bulk|asynchron|overnight/i],
  'guardrails':         [['DVF-7.2', 'DVF-1.2'], /approv|refund|human|destructive|least privilege|irreversib|guardrail/i],
};

const setups = (EXAMS[EXAM].setups || []);
const setupById = Object.fromEntries(setups.map(s => [s.id, s]));
const missing = setups.filter(s => !RULES[s.id]).map(s => s.id)
  .concat(Object.keys(RULES).filter(id => !setupById[id]));
if (missing.length) {
  console.error('Setups and triage rules disagree: ' + missing.join(', '));
  process.exit(1);
}

const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const letters = c => (Array.isArray(c) ? c : [c]);
const keyIdx = k => 'ABCD'.indexOf(k);
const bank = SIM_QUESTIONS.filter(q => q.exam === EXAM);
const objName = Object.fromEntries(SIM_OBJECTIVES.filter(o => o.exam === EXAM).map(o => [o.id, o.name]));
const domOf = Object.fromEntries(EXAMS[EXAM].domains.map(d => [d.id, d]));

/* Recall-shaped: asks what is true rather than what to do. The stems were
   sampled before these were chosen; "Which TWO statements/claims/facts" and
   bare "What is/does" questions are the recall ones in this bank. */
const RECALL = /Which TWO (statements|claims|facts|items|pairings)|\b(is|are) (accurate|correct|true)\?$|^(What|Which) (is|are|does|do) (the )?(difference|purpose|role|meaning)/i;
// Plurals count: "Which TWO changes…" is the multi-select form of the same
// decision, and missing it ranked every multi-select item low.
const DECISION = /\b(should|fix(es)?|changes?|approach(es)?|designs?|implement|plans?|decide|choose|do)\b[^.?]*\?$/i;

/* ---------- duplicates ---------- */
/* dupcheck compares drill-shaped questions, so sim items are mapped into
   that shape (stem, options, 0-based answer) for the comparison only. */
const asDrill = q => ({ id: q.id, exam: EXAM, q: strip(q.stem),
  opts: q.options.map(o => strip(o.text)), a: letters(q.correct).map(keyIdx) });
const simPairs = findPairs(bank.map(asDrill), { [EXAM]: EXAMS[EXAM] }, 0.6);
const drills = QUESTIONS.filter(q => (Array.isArray(q.exam) ? q.exam : [q.exam]).includes(EXAM));
/* 0.7, not dupcheck's 0.5. Across pools, 0.5 to 0.7 is two questions on the
   same topic: a sim item on moving audit logging into a PreToolUse hook
   scored 0.67 against a drill asking which hook event runs before a tool.
   From 0.7 up they ask the same thing (about 9 pairs when this was written). */
const crossPairs = findPairs(bank.map(asDrill).concat(drills), { [EXAM]: EXAMS[EXAM] }, 0.7)
  .filter(p => (p.a.id in byId()) !== (p.b.id in byId()));
function byId() { return byId.m || (byId.m = Object.fromEntries(bank.map(q => [q.id, q]))); }

const drillTwin = {};
crossPairs.forEach(p => {
  const simQ = p.a.id in byId() ? p.a : p.b, other = simQ === p.a ? p.b : p.a;
  (drillTwin[simQ.id] = drillTwin[simQ.id] || []).push(other.id + ' (' + p.sim.toFixed(2) + ')');
});

/* ---------- per item ---------- */
const items = bank.map(q => {
  const stem = strip(q.stem);
  const text = [stem, q.exhibit && q.exhibit.body, ...letters(q.correct)
    .map(k => strip((q.options.find(o => o.key === k) || {}).text))].join(' ');
  const scored = setups.map(s => {
    const [objs, kw] = RULES[s.id];
    const objHits = q.objectives.filter(o => objs.includes(o)).length;
    // An objective listed first is the one the setup was written around.
    const primary = q.objectives.includes(objs[0]) ? 1 : 0;
    const kwHits = (text.match(new RegExp(kw.source, 'gi')) || []).length;
    return { id: s.id, objHits, kwHits, score: objHits * 10 + primary * 4 + Math.min(kwHits, 6) };
  }).filter(x => x.objHits).sort((a, b) => b.score - a.score);
  const recall = RECALL.test(stem);
  const decision = DECISION.test(stem);
  const python = !!(q.exhibit && /python/i.test(q.exhibit.lang || ''));
  // How strong a sim item this looks, for choosing what a full setup keeps.
  const quality = (decision ? 3 : 0) + (q.exhibit && q.exhibit.body ? 2 : 0) + (python ? 1 : 0)
    - (recall ? 4 : 0) + (stem.length > 200 && stem.length < 420 ? 1 : 0);
  return { q, stem, recall, decision, python, quality, multi: q.format === 'multi_select',
    cands: scored, setup: scored[0] ? scored[0].id : null, reasons: [] };
});
const item = Object.fromEntries(items.map(it => [it.q.id, it]));

/* A sim near-duplicate pair keeps the stronger item; the other retires. */
const dupOf = {};
simPairs.forEach(p => {
  const A = item[p.a.id], B = item[p.b.id];
  if (dupOf[A.q.id] || dupOf[B.q.id]) return;
  const [win, lose] = A.quality >= B.quality ? [A, B] : [B, A];
  dupOf[lose.q.id] = win.q.id + ' (' + p.sim.toFixed(2) + ')';
});

/* ---------- piles ---------- */
items.forEach(it => {
  const id = it.q.id;
  // Already placed by a theme PR: settled, whatever the rules would say now.
  if (it.q.scn) { it.pile = 'keep'; it.setup = it.q.scn; it.pinned = true; return; }
  if (dupOf[id]) { it.pile = 'retire'; it.reasons.push('near-duplicate of sim ' + dupOf[id]); return; }
  if (it.recall) {
    if (drillTwin[id]) { it.pile = 'retire'; it.reasons.push('recall, and drills already have ' + drillTwin[id].join(', ')); return; }
    it.pile = 'surplus'; it.reasons.push('recall-shaped stem');
    return;
  }
  if (!it.setup) { it.pile = 'surplus'; it.reasons.push('no setup covers ' + it.q.objectives.join(', ')); return; }
  it.pile = 'keep';
  if (drillTwin[id]) it.reasons.push('drill twin ' + drillTwin[id].join(', ') + ': keep one, retire the other');
});

/* What each domain should hold in a bank of TARGET items. */
const quotas = (() => {
  // Largest remainder, as the sim does for a paper, scaled to the target bank.
  const ds = EXAMS[EXAM].domains;
  const raw = ds.map(d => ({ id: d.id, x: d.weight / 100 * TARGET }));
  const out = Object.fromEntries(raw.map(r => [r.id, Math.floor(r.x)]));
  let left = TARGET - Object.values(out).reduce((a, b) => a + b, 0);
  raw.sort((a, b) => (b.x % 1) - (a.x % 1)).forEach(r => { if (left-- > 0) out[r.id]++; });
  return out;
})();

/* Fill setups strongest first. An item that finds its first choice full
   tries its other candidates, then falls to the drill pile as surplus.
   A domain stops taking items at its share of the target bank: with only a
   per-setup cap, Applications and Integration kept 71 against a share of 50,
   because four setups draw on its Messages API objective. */
const load = Object.fromEntries(setups.map(s => [s.id, 0]));
const domLoad = {};
/* Greedy, one item at a time: take the candidate whose quality, less a
   charge for how full its setup already is, is highest. Ranking by quality
   alone let the strong items of a few setups use up a domain's share, and
   the themes the plan most wants grown (judge calibration, Claude Code in
   CI) kept one to three items. The charge spreads a domain across its
   setups before any setup gets deep. */
const SPREAD = 1.5;
items.filter(it => it.pinned).forEach(it => {
  load[it.setup] = (load[it.setup] || 0) + 1;
  domLoad[it.q.domains[0]] = (domLoad[it.q.domains[0]] || 0) + 1;
  it.reasons.push('placed');
});
let open = items.filter(it => it.pile === 'keep' && !it.pinned);
for (;;) {
  let best = null;
  for (const it of open) {
    const dom = it.q.domains[0];
    if ((domLoad[dom] || 0) >= quotas[dom]) continue;
    for (const c of it.cands) {
      if (load[c.id] >= CAP) continue;
      // Sharing an objective is not enough to move an item off its first
      // choice. Without this, a thin setup was padded with whatever shared
      // its skill: "Claude Code in CI" took a 300-file rename and prompts
      // kept as string literals. A thin setup is a gap for new questions.
      if (c.id !== it.setup && c.kwHits < 2) continue;
      // An item's first-choice setup is worth a point over its others.
      const v = it.quality - SPREAD * load[c.id] + (c.id === it.setup ? 1 : 0);
      if (!best || v > best.v) best = { it, c, v };
    }
  }
  if (!best) break;
  const { it, c } = best;
  if (c.id !== it.setup) it.reasons.push('re-homed from ' + it.setup);
  it.setup = c.id;
  load[c.id]++;
  const dom = it.q.domains[0];
  domLoad[dom] = (domLoad[dom] || 0) + 1;
  it.placed = true;
  open = open.filter(x => x !== it);
}
open.forEach(it => {
  const dom = it.q.domains[0];
  it.pile = drillTwin[it.q.id] ? 'retire' : 'surplus';
  it.reasons.push((domLoad[dom] || 0) >= quotas[dom]
    ? 'surplus: ' + domOf[dom].name + ' already holds its ' + quotas[dom]
    : 'surplus: ' + it.cands.map(c => c.id).join(', ') + ' full');
});
items.forEach(it => {
  if (it.pile === 'keep' && it.multi) it.reasons.push('multi-select');
  if (it.pile === 'keep' && it.q.volatile) it.reasons.push('volatile: check docs');
});

/* ---------- report ---------- */
const by = pile => items.filter(it => it.pile === pile);
const keep = by('keep');

const count = (list, f) => list.reduce((m, it) => (m[f(it)] = (m[f(it)] || 0) + 1, m), {});
const keepDom = count(keep, it => it.q.domains[0]);
const flags = it => [it.python ? 'py' : it.q.exhibit && it.q.exhibit.body ? 'exhibit' : '',
  it.multi ? 'multi' : ''].filter(Boolean).join(' ');
const row = it => '| ' + it.q.id + ' | ' + it.q.objectives.join(' ') + ' | ' + (flags(it) || ' ')
  + ' | ' + it.stem.slice(0, 110).replace(/\|/g, '/') + (it.stem.length > 110 ? '…' : '')
  + ' | ' + (it.reasons.join('; ') || ' ') + ' |';
const head = '| id | objectives | flags | stem | notes |\n|---|---|---|---|---|';

const L = [];
L.push('# CCDV-F simulation triage', '',
  'Generated by `node tools/ccdvf-triage.js` from the current bank. Do not edit by hand.', '',
  'First-pass suggestions for Phase 2 of [the rework plan](CCDV-F-SIM-REWORK-PLAN.md). '
  + 'No data has changed. The piles come from blunt rules (see the comment at the top of the '
  + 'script), so read the notes beside each item before acting on it.', '',
  '## Summary', '',
  '| pile | items |', '|---|---|',
  '| keep (sim, under a setup) | ' + keep.length + ' |',
  '| archive (surplus) | ' + by('surplus').length + ' |',
  '| retire | ' + by('retire').length + ' |',
  '| **total** | **' + items.length + '** |', '',
  'Target: about ' + TARGET + ' sim items. Setups capped at ' + CAP + ' in this pass.', '',
  '### Kept items by domain, against the target bank', '',
  '| domain | weight | kept | target for ' + TARGET + ' |', '|---|---|---|---|');
EXAMS[EXAM].domains.forEach(d => L.push('| ' + d.num + '. ' + d.name + ' | ' + d.weight + '% | '
  + (keepDom[d.id] || 0) + ' | ' + quotas[d.id] + ' |'));
L.push('', '### Setups', '',
  'A setup needs at least 4 kept items to fill a block.', '',
  '| setup | theme | kept | multi | Python | drill twins |', '|---|---|---|---|---|---|');
setups.forEach(s => {
  const its = keep.filter(it => it.setup === s.id);
  L.push('| ' + s.id + ' | ' + s.theme + ' | ' + its.length + (its.length < 4 ? ' ⚠' : '') + ' | '
    + its.filter(it => it.multi).length + ' | ' + its.filter(it => it.python).length + ' | '
    + its.filter(it => drillTwin[it.q.id]).length + ' |');
});
L.push('', '### Objectives', '',
  '| objective | in bank | kept |', '|---|---|---|');
Object.keys(objName).forEach(o => L.push('| ' + o + ' ' + objName[o] + ' | '
  + items.filter(it => it.q.objectives.includes(o)).length + ' | '
  + keep.filter(it => it.q.objectives.includes(o)).length + ' |'));

L.push('', '## Keep, by setup', '');
setups.forEach(s => {
  const its = keep.filter(it => it.setup === s.id).sort((a, b) => b.quality - a.quality);
  L.push('### ' + s.t + ' (`' + s.id + '`)', '', '> ' + s.ctx, '');
  if (!its.length) { L.push('_No items yet. Needs new questions (Phase 4)._', ''); return; }
  L.push(head, ...its.map(row), '');
});
L.push('## Archive (surplus)', '',
  'Taken out of the simulation into the review-only archive (`npm run sim:archive`). '
  + 'Not moved to the drills: sim questions never join the drill pool.', '',
  head, ...by('surplus').map(row), '');
L.push('## Retire', '',
  'Never reuse these ids. A retired sim item drops out of past attempts\' missed-question review.', '',
  head, ...by('retire').map(row), '');

fs.writeFileSync(OUT, L.join('\n'));
const jAt = process.argv.indexOf('--json');
if (jAt > 0) fs.writeFileSync(process.argv[jAt + 1], JSON.stringify(items.map(it => ({
  id: it.q.id, pile: it.pile, setup: it.pile === 'keep' ? it.setup : null,
  cands: it.cands.map(c => c.id), domain: it.q.domains[0], objectives: it.q.objectives,
  multi: it.multi, pinned: !!it.pinned, reasons: it.reasons })), null, 1));
console.log('Wrote ' + P.resolve('docs/CCDV-F-TRIAGE.md').replace(P.ROOT, '.') + ': keep '
  + keep.length + ', surplus ' + by('surplus').length + ', retire ' + by('retire').length
  + ' of ' + items.length);
