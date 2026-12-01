/* Rebuilds the `questions` list on every simulation objective from the
 * banks themselves.
 *
 *   node tools/sim-objectives.js          rewrite the objective files
 *   node tools/sim-objectives.js --check  exit 1 if any list is out of date
 *
 * Each simulation question names its objectives; each objective also lists
 * its questions, because the drill picker and results screen read that
 * list. Keeping both by hand meant every writer of new questions editing
 * the same objective files, and the two drifting apart. The question's own
 * `objectives` field is the source; this derives the rest.
 *
 * Ids already in a list keep their place and new ones are appended in bank
 * order, so a regenerated file differs only where something changed.
 */
const fs = require('fs');
const vm = require('vm');
const P = require('./paths');

const check = process.argv.includes('--check');
const files = P.dataScripts().filter(f => /^data-sim-/.test(f));
const ctx = {};
vm.createContext(ctx);
vm.runInContext(files.map(f => fs.readFileSync(P.resolve(f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__d={SIM_QUESTIONS,SIM_OBJECTIVES};', ctx);
const { SIM_QUESTIONS, SIM_OBJECTIVES } = ctx.__d;

const want = {};
SIM_OBJECTIVES.forEach(o => { want[o.id] = []; });
SIM_QUESTIONS.forEach(q => (q.objectives || []).forEach(id => {
  if (want[id] && !want[id].includes(q.id)) want[id].push(q.id);
}));

let stale = 0;
files.filter(f => /^data-sim-objectives/.test(f)).forEach(f => {
  const path = P.resolve(f);
  const src = fs.readFileSync(path, 'utf8');
  const out = src.replace(/(\{"id":"([^"]+)"[^\n]*?"questions":)\[([^\]]*)\]/g, (m, head, id, list) => {
    if (!want[id]) return m;
    const have = list ? JSON.parse('[' + list + ']') : [];
    const next = have.filter(q => want[id].includes(q))
      .concat(want[id].filter(q => !have.includes(q)));
    return head + JSON.stringify(next);
  });
  if (out !== src) {
    stale++;
    if (check) console.log(f + ': objective question lists are out of date');
    else { fs.writeFileSync(path, out); console.log('updated ' + f); }
  }
});
if (check && stale) {
  console.log('run `npm run sim:objectives` to rebuild them');
  process.exit(1);
}
if (!stale) console.log('objective question lists are current');
