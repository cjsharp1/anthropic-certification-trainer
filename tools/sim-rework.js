/* Applies reworded simulation questions from a proposals file, in place.
 *
 *   node tools/sim-rework.js proposals.json [more.json ...]
 *
 * Used by the CCDV-F rework (docs/CCDV-F-SIM-REWORK-PLAN.md, Phase 2): each
 * theme batch drafts its rewrites as JSON, a person reviews the diff this
 * produces, and the data files stay the only source of truth.
 *
 * A proposal is { id, decision, setup, stem?, options?, rationale?, exhibit?,
 * family? }. `family` marks questions that teach the same lesson, so a paper
 * serves only one of them (see sim.js).
 * "fit" and "move" set the question's `scn` to `setup` and replace the fields
 * given; "standalone" changes nothing.
 *
 * A proposal with no `decision` is a sharpening pass (Phases 3, 5 and 6):
 * it keeps `scn` and may set `tiebreaker` (null drops it), `trap` and
 * `noteRef`. It may rewrite wrong options, but a correct option's text must
 * come back character for character, or the run is refused, unless the
 * proposal carries `correctTextEdit: true` for a deliberate accuracy fix.
 *
 * `formatChange: "single"` converts a multi-select question to one answer
 * (the real CCDV-F exam is all single-select). It is the only route that may
 * set `correct`, and it must leave exactly four options keyed A to D, one
 * correct key, and that option's text taken unchanged from one of the
 * question's former correct options.
 *
 * The rewording must not change what is correct, so this refuses, for the
 * whole run, any proposal whose options change keys, order or count, or that
 * carries a `correct` or `format` field at all. Answers change only in
 * deliberate, separate edits.
 */
const fs = require('fs');
const P = require('./paths');

const props = process.argv.slice(2).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')));
if (!props.length) { console.error('usage: node tools/sim-rework.js proposals.json ...'); process.exit(1); }

const files = P.dataScripts().filter(f => /^data-sim-questions/.test(f)).map(f => P.resolve(f));
const src = new Map(files.map(f => [f, fs.readFileSync(f, 'utf8')]));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const lineOf = id => new RegExp('^\\{"id":"' + esc(id) + '",.*$', 'm');
const setups = (() => {
  const vm = require('vm'), ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(P.resolve('data-exams.js'), 'utf8') + ';globalThis.__=EXAMS', ctx);
  return new Set(Object.values(ctx.__).flatMap(e => (e.setups || []).map(s => s.id)));
})();

const errors = [];
let changed = 0, skipped = 0;
for (const p of props) {
  if (p.decision === 'standalone') { skipped++; continue; }
  const pass = p.decision === undefined;
  if (!pass && !['fit', 'move'].includes(p.decision)) { errors.push(p.id + ': unknown decision ' + p.decision); continue; }
  if (!pass && !setups.has(p.setup)) { errors.push(p.id + ': no setup "' + p.setup + '"'); continue; }
  const toSingle = p.formatChange === 'single';
  if (!toSingle && ('correct' in p || 'format' in p)) { errors.push(p.id + ': a rework may not touch correct or format'); continue; }
  const file = files.find(f => lineOf(p.id).test(src.get(f)));
  if (!file) { errors.push(p.id + ': not in the bank'); continue; }
  const line = src.get(file).match(lineOf(p.id))[0];
  const comma = /,\s*$/.test(line);
  const q = JSON.parse(line.replace(/,\s*$/, ''));
  if (toSingle) {
    const keys = (p.options || []).map(o => o.key).join('');
    const kept = typeof p.correct === 'string' && (p.options || []).find(o => o.key === p.correct);
    const was = [].concat(q.correct).map(k => q.options.find(o => o.key === k).text);
    if (keys !== 'ABCD') { errors.push(p.id + ': a single-answer question needs options A to D, got ' + keys); continue; }
    if (!kept) { errors.push(p.id + ': correct must be one key among the options'); continue; }
    if (!was.includes(kept.text)) { errors.push(p.id + ': the answer must be one of the former correct options, unchanged'); continue; }
    if (p.options.some(o => !o.text || !o.explanation)) { errors.push(p.id + ': an option lost its text or explanation'); continue; }
    q.options = p.options.map(o => ({ key: o.key, text: o.text, explanation: o.explanation }));
    q.correct = p.correct;
    q.format = 'single_select';
    q.select = 1;
  } else if (p.options) {
    const keys = o => o.map(x => x.key).join('');
    if (keys(p.options) !== keys(q.options)) { errors.push(p.id + ': option keys or order changed'); continue; }
    if (p.options.some(o => !o.text || !o.explanation)) { errors.push(p.id + ': an option lost its text or explanation'); continue; }
    const want = [].concat(q.correct);
    const moved = want.filter(k => p.options.find(o => o.key === k).text !== q.options.find(o => o.key === k).text);
    // A deliberate accuracy fix to a correct option says so explicitly.
    if (moved.length && p.correctTextEdit !== true) { errors.push(p.id + ': correct option text changed (' + moved.join(', ') + ')'); continue; }
    q.options = p.options.map(o => ({ key: o.key, text: o.text, explanation: o.explanation }));
  }
  if (p.stem) q.stem = p.stem;
  if (p.rationale) q.rationale = p.rationale;
  if (p.exhibit) q.exhibit = p.exhibit;
  if (p.family) q.family = p.family;
  if ('tiebreaker' in p) q.tiebreaker = p.tiebreaker;
  if (p.trap) q.trap = p.trap;
  if (p.noteRef) q.noteRef = { d: p.noteRef.d, h: p.noteRef.h };
  if (!pass) q.scn = p.setup;
  src.set(file, src.get(file).replace(line, JSON.stringify(q) + (comma ? ',' : '')));
  changed++;
}
if (errors.length) { console.error(errors.join('\n') + '\nNothing written.'); process.exit(1); }
for (const [f, s] of src) if (s !== fs.readFileSync(f, 'utf8')) fs.writeFileSync(f, s);
console.log('reworked ' + changed + ', left standalone ' + skipped);
