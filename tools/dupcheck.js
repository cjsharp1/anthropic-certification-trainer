/* Near-duplicate detector for the drill, held-out and hard banks.

   Two questions can have different ids and still test the same thing in
   almost the same words. That happened when later batches were written
   from the same notes as earlier ones, and when a question shared from
   another exam already had a twin written for this one.

   Compares stem plus correct answer, within each exam, across every pool a
   question can be served from: a held-out copy of a drill question defeats
   the point of holding it out. The exam-simulation bank is a separate pool
   with its own family rules (see sim.js) and is not compared here.

   The score is the share of the SHORTER question's words that the other
   one also uses. Dividing by the longer one, as this tool first did, let a
   short stem reworded inside a longer one slip under the bar: "Which
   transports does MCP define?" and "Which are the two standard MCP
   transports?" scored 0.71 one way and were missed at 0.62 the other.

   A flagged pair passes if both questions share a `family` (same lesson,
   different angle; a session serves only one of them) or if it is listed
   in dupcheck-reviewed.json with a verdict. Anything else is a new
   near-duplicate and fails `npm run validate`. */
const fs = require('fs'), vm = require('vm');
const P = require('./paths');

const THRESH = Number(process.env.DUP_THRESH || 0.5);
const REVIEWED = P.resolve('tools/dupcheck-reviewed.json');

const words = s => new Set(String(s).replace(/<[^>]+>/g, ' ').toLowerCase()
  .replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3));
const sig = q => {
  const a = Array.isArray(q.a) ? q.a : [q.a];
  return words(q.q + ' ' + a.map(i => q.opts[i]).join(' '));
};
const exams = q => Array.isArray(q.exam) ? q.exam : [q.exam];
const pairKey = (a, b) => [a, b].sort().join('|');

/* Every above-threshold pair, once, labelled with the first exam it was
   found in. QUESTIONS and EXAMS come from the caller so validate.js can
   reuse what it already loaded. */
function findPairs(QUESTIONS, EXAMS, thresh) {
  const t = thresh == null ? THRESH : thresh;
  const sigs = new Map(QUESTIONS.map(q => [q.id, sig(q)]));
  const seen = new Set(), out = [];
  for (const e of Object.keys(EXAMS)) {
    const pool = QUESTIONS.filter(q => exams(q).includes(e));
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        const a = sigs.get(pool[i].id), b = sigs.get(pool[j].id);
        if (!a.size || !b.size) continue;
        let shared = 0;
        for (const w of b) if (a.has(w)) shared++;
        const sim = shared / Math.min(a.size, b.size);
        if (sim < t) continue;
        const key = pairKey(pool[i].id, pool[j].id);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ key, exam: e, sim, a: pool[i], b: pool[j] });
      }
    }
  }
  return out.sort((x, y) => y.sim - x.sim);
}

function loadReviewed() {
  try { return JSON.parse(fs.readFileSync(REVIEWED, 'utf8')); } catch (e) { return {}; }
}

/* Split pairs into those already accounted for and those that are new. */
function audit(QUESTIONS, EXAMS) {
  const reviewed = loadReviewed();
  const pairs = findPairs(QUESTIONS, EXAMS);
  const ids = new Set(QUESTIONS.map(q => q.id));
  const fresh = [], pending = [];
  for (const p of pairs) {
    if (p.a.family && p.a.family === p.b.family) continue;
    const r = reviewed[p.key];
    if (!r) fresh.push(p);
    else if (r.verdict === 'duplicate-pending') pending.push(p);
  }
  // An entry naming a question that no longer exists is left over from a
  // fix; flag it so the file does not fill with dead pairs.
  const stale = Object.keys(reviewed).filter(k => k.split('|').some(id => !ids.has(id)));
  return { pairs, fresh, pending, stale };
}

module.exports = { findPairs, audit, THRESH };

if (require.main === module) {
  const ctx = { console, structuredClone };
  vm.createContext(ctx);
  const src = P.dataScripts().map(f => fs.readFileSync(P.resolve(f), 'utf8')).join('\n;\n')
    + '\n;globalThis.__o={QUESTIONS,EXAMS};';
  vm.runInContext(src, ctx, { filename: 'bundle.js' });
  const { QUESTIONS, EXAMS } = ctx.__o;
  const { pairs, fresh, pending, stale } = audit(QUESTIONS, EXAMS);
  const show = p => {
    console.log('  ' + p.sim.toFixed(2) + '  ' + p.exam + '  ' + p.a.id + '  |  ' + p.b.id);
    console.log('        ' + p.a.q.replace(/<[^>]+>/g, '').slice(0, 96));
    console.log('        ' + p.b.q.replace(/<[^>]+>/g, '').slice(0, 96));
  };
  console.log(pairs.length + ' pair(s) at or above ' + THRESH + '; '
    + (pairs.length - fresh.length) + ' accounted for (shared family or reviewed).');
  if (pending.length) {
    console.log('\n' + pending.length + ' reviewed as duplicates, not yet resolved:');
    pending.forEach(show);
  }
  if (stale.length) console.log('\nReviewed entries naming a missing question: ' + stale.join(', '));
  if (fresh.length) {
    console.log('\n' + fresh.length + ' unreviewed near-duplicate pair(s):');
    fresh.forEach(show);
    console.log('\nGive the pair a shared `family`, retire one, or record a verdict in tools/dupcheck-reviewed.json.');
    process.exit(1);
  }
}
