/* The counts quoted in README.md and the overview page match the data.
 *
 * Both were typed by hand and drifted: the overview said CCDV-F had 300
 * simulation questions for a release after the bank reached 398, and the
 * README described the build test with numbers from several releases
 * earlier. tools/counts-doc.js now writes them; this suite fails when a
 * bank changes and nobody ran `npm run docs:counts`, and pins the two ways
 * the generator could quietly stop doing its job.
 */
const fs = require('fs');
const doc = require('../tools/counts-doc');

let fail = 0;
const ok = (c, m) => { if (!c) { console.log('  FAIL:', m); fail++; } else console.log('  ok:', m); };
const H = t => console.log('\n' + t);
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

const d = doc.load();
const v = doc.counts(d);
const out = doc.render(d);

H('1. Counts come from the data the app loads');
// A loader that missed the later banks would still produce a tidy table,
// just a wrong one. Check a total against a direct sum of the per-exam keys.
const simSum = d.EXAM_ORDER.reduce((n, e) => n + Number(v['sim.' + e].replace(/,/g, '')), 0);
ok(String(simSum) === v['sim.total'].replace(/,/g, ''), 'simulation total equals the per-exam sum (' + v['sim.total'] + ')');
ok(Number(v['recall.drill']) + Number(v['recall.held']) + Number(v['recall.hard']) === d.QUESTIONS.length,
   'drill, held-out and hard tiers partition the recall bank');

H('2. The overview has nothing left to fill by hand');
// A data-count element the regex failed to match would keep its old text
// and the check below would still pass, so confirm every one was reached.
const marked = (read(doc.OVERVIEW).match(/data-count="/g) || []).length;
const filled = (out.overview.match(/data-count="[^"]+"[^>]*>[^<]+</g) || []).length;
ok(marked > 30 && marked === filled, marked + ' data-count elements, all filled');

H('3. README.md and index.html are current');
ok(read(doc.README) === out.readme, 'README Study coverage table matches the data (else run npm run docs:counts)');
ok(read(doc.OVERVIEW) === out.overview, 'overview counts match the data (else run npm run docs:counts)');

console.log('');
if (fail) { console.log(fail + ' failure' + (fail === 1 ? '' : 's')); process.exit(1); }
console.log('all count checks passed');
