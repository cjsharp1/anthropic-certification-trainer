/* Writes the content counts in README.md and the overview page from the data.
 *
 * Both documents quote how many questions, notes, cards and labs the app
 * holds, and both were maintained by hand. They drifted: the overview kept
 * "CCDV-F simulation questions: 300" after the bank reached 398, and the
 * README described the build test with counts from several releases back.
 * Counting from the same data the app loads removes the chance to disagree.
 *
 *   node tools/counts-doc.js           rewrite both files
 *   node tools/counts-doc.js --check   exit 1 if either is stale
 *
 * README.md: the Study coverage table between the counts:start/counts:end
 * comments is regenerated whole. Markdown has no attributes to hang a value
 * on, so a table is the unit.
 *
 * index.html (the overview, not the app): any element carrying
 * data-count="key" has its text replaced with that key's value. That reaches
 * numbers in running prose as well as tables, so a sentence can quote a
 * count without becoming the place it goes stale. An unknown key is an
 * error rather than a blank, so a typo cannot ship an empty cell.
 *
 * Not covered, deliberately: the build size and line count, which change
 * with every commit and would make the check fail on unrelated work, and
 * figures that are history ("270 at the time of the fact-based pass"),
 * which are meant to stay as they were.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const PATHS = require('./paths');

const README = PATHS.resolve('README.md');
// Not resolve('index.html'): that bare name means the app, in app/.
const OVERVIEW = path.join(PATHS.ROOT, 'index.html');

/* Run the registered data files in load order, noting which file each
   question came from. The held-out and hard tiers are told apart by the
   file that holds them, the same split the overview's tier counts use. */
function load() {
  const ctx = {};
  vm.createContext(ctx);
  const from = [];
  for (const f of PATHS.dataScripts()) {
    vm.runInContext(fs.readFileSync(PATHS.resolve(f), 'utf8')
      + '\n;globalThis.__q = typeof QUESTIONS === "undefined" ? 0 : QUESTIONS.length;', ctx, { filename: f });
    while (from.length < ctx.__q) from.push(f);
  }
  vm.runInContext('globalThis.__d = { QUESTIONS, SIM_QUESTIONS, SIM_OBJECTIVES, NOTES, CARDS, LABS, EXAMS, EXAM_ORDER };', ctx);
  const d = ctx.__d;
  d.fileOf = q => from[d.QUESTIONS.indexOf(q)];
  d.suites = fs.readdirSync(path.join(PATHS.ROOT, 'tests')).filter(f => f.endsWith('.js')).length;
  return d;
}

const fmt = n => n.toLocaleString('en-US');
const examsOf = x => [].concat(x.exam || x.exams || []);

function counts(d) {
  const { QUESTIONS: Q, SIM_QUESTIONS: S, SIM_OBJECTIVES, NOTES, CARDS, LABS, EXAMS, EXAM_ORDER } = d;
  const hard = Q.filter(q => /^data-questions-hard/.test(d.fileOf(q))).length;
  const held = Q.filter(q => /^data-questions-held/.test(d.fileOf(q))).length;
  const sections = NOTES.flatMap(n => n.sections || []);
  const paras = sections.flatMap(s => s.body || []);
  const v = {
    'recall.total': Q.length,
    'recall.shared': Q.filter(q => examsOf(q).length > 1).length,
    'recall.drill': Q.length - held - hard,
    'recall.held': held,
    'recall.hard': hard,
    'sim.total': S.length,
    'questions.total': Q.length + S.length,
    'notes': NOTES.length,
    'takeaways': paras.filter(p => p && p.key).length,
    'checks': NOTES.reduce((n, x) => n + (x.checks || []).length, 0),
    'confusions': NOTES.reduce((n, x) => n + (x.confusions || []).length, 0),
    'cards': CARDS.length,
    'labs': LABS.length,
    'objectives': SIM_OBJECTIVES.length,
    'suites': d.suites,
    'suites.passing': d.suites + '/' + d.suites,
  };
  for (const e of EXAM_ORDER) {
    const x = EXAMS[e];
    v['recall.' + e] = Q.filter(q => examsOf(q).includes(e)).length;
    v['sim.' + e] = S.filter(q => q.exam === e).length;
    v['domains.' + e] = x.domains.length;
    v['exam.' + e] = x.questions + 'q / ' + x.minutes + 'm';
    for (const s of new Set(S.filter(q => q.exam === e).map(q => q.set)))
      v['simset.' + e + '.' + s] = S.filter(q => q.exam === e && q.set === s).length;
  }
  for (const k in v) if (typeof v[k] === 'number') v[k] = fmt(v[k]);
  return v;
}

function readmeTable(d) {
  const { QUESTIONS: Q, SIM_QUESTIONS: S, NOTES, CARDS, LABS, EXAMS, EXAM_ORDER } = d;
  const row = (label, f) => '| ' + label + ' | ' + EXAM_ORDER.map(e => f(e, EXAMS[e])).join(' | ') + ' |';
  const notesFor = e => NOTES.filter(n => n.exam === e);
  return [
    '| | ' + EXAM_ORDER.join(' | ') + ' |',
    '|---|' + EXAM_ORDER.map(() => '---').join('|') + '|',
    row('Recall questions', e => fmt(Q.filter(q => examsOf(q).includes(e)).length)),
    row('Simulation questions', e => fmt(S.filter(q => q.exam === e).length)),
    row('Labs', e => LABS.filter(l => examsOf(l).includes(e)).length),
    row('Lab domain coverage', (e, x) => {
      const hit = new Set(LABS.flatMap(l => (l.domains && l.domains[e]) || []));
      return x.domains.filter(dm => hit.has(dm.id)).length + '/' + x.domains.length;
    }),
    row('Notes (domains)', (e, x) => {
      const hit = new Set(notesFor(e).map(n => n.d));
      return x.domains.filter(dm => hit.has(dm.id)).length + '/' + x.domains.length;
    }),
    row('Exam weight in notes', (e, x) => {
      const hit = new Set(notesFor(e).map(n => n.d));
      return Math.round(x.domains.filter(dm => hit.has(dm.id)).reduce((s, dm) => s + dm.weight, 0)) + '%';
    }),
    row('Reading time', e => notesFor(e).reduce((s, n) => s + (n.mins || 0), 0) + ' min'),
    row('Flashcards', e => CARDS.filter(c => examsOf(c).includes(e)).length),
  ].join('\n');
}

const START = '<!-- counts:start — generated by tools/counts-doc.js; run npm run docs:counts -->';
const END = '<!-- counts:end -->';

function renderReadme(text, d) {
  const a = text.indexOf(START), b = text.indexOf(END);
  if (a < 0 || b < a) throw new Error('README.md: counts:start/counts:end markers not found');
  return text.slice(0, a + START.length) + '\n' + readmeTable(d) + '\n' + text.slice(b);
}

function renderOverview(text, v) {
  return text.replace(/(<(\w+)\b[^>]*\sdata-count="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g, (m, open, tag, key, close) => {
    if (!(key in v)) throw new Error('index.html: unknown data-count key "' + key + '"');
    return open + v[key] + close;
  });
}

function render(d) {
  const v = counts(d);
  const norm = s => s.replace(/\r\n/g, '\n');
  return {
    readme: renderReadme(norm(fs.readFileSync(README, 'utf8')), d),
    overview: renderOverview(norm(fs.readFileSync(OVERVIEW, 'utf8')), v),
  };
}

if (require.main === module) {
  const out = render(load());
  const files = [[README, out.readme], [OVERVIEW, out.overview]];
  if (process.argv.includes('--check')) {
    const stale = files.filter(([f, s]) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== s);
    stale.forEach(([f]) => console.log(path.relative(PATHS.ROOT, f) + ' is stale: run npm run docs:counts'));
    if (stale.length) process.exit(1);
    console.log('README.md and index.html counts are current');
  } else {
    for (const [f, s] of files) fs.writeFileSync(f, s);
    console.log('wrote counts into README.md and index.html');
  }
}

module.exports = { load, counts, render, README, OVERVIEW };
