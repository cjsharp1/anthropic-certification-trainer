/* Moves simulation questions out of the bank and into the review-only
 * archive (data-sim-archive.js).
 *
 *   npm run sim:archive -- DV-123 DV-456 --reason "Moved to the drills"
 *
 * Each question is one line of JSON in its data-sim-questions file. The line
 * is removed there and added to the archive with
 * `archived: { date, reason }`, then the objective question lists are
 * rebuilt, since they must not name a question the bank no longer has, and
 * the generated counts and tiebreaker docs are refreshed.
 *
 * The reason is shown to readers reviewing an old attempt, so write it for
 * them: "Moved to the drills", "Retired: a near-duplicate of another
 * question", "Retired: the answer no longer matches current docs".
 */
const fs = require('fs');
const { execFileSync } = require('child_process');
const P = require('./paths');

const args = process.argv.slice(2);
const at = args.indexOf('--reason');
const reason = at >= 0 ? args[at + 1] : null;
const ids = args.filter((a, i) => i !== at && i !== at + 1);
if (!ids.length || !reason) {
  console.error('usage: npm run sim:archive -- <id> [<id> ...] --reason "shown to readers"');
  process.exit(1);
}

const ARCHIVE = P.resolve('data-sim-archive.js');
const files = P.dataScripts().filter(f => /^data-sim-questions/.test(f)).map(f => P.resolve(f));
const date = new Date().toISOString().slice(0, 10);
const archiveSrc = fs.readFileSync(ARCHIVE, 'utf8');
const lineOf = id => new RegExp('^\\{"id":"' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '",.*$', 'm');

const moved = [];
const edits = new Map();          // file -> new source, written only if every id is found
for (const id of ids) {
  if (lineOf(id).test(archiveSrc)) { console.error(id + ' is already archived'); process.exit(1); }
  const file = files.find(f => lineOf(id).test(edits.get(f) || fs.readFileSync(f, 'utf8')));
  if (!file) { console.error(id + ' is not in any data-sim-questions file'); process.exit(1); }
  const src = edits.get(file) || fs.readFileSync(file, 'utf8');
  const line = src.match(lineOf(id))[0];
  const q = JSON.parse(line.replace(/,\s*$/, ''));
  q.archived = { date, reason };
  moved.push(JSON.stringify(q));
  // A trailing comma left before the closing `);` is valid JavaScript, so
  // removing the last line of a file needs no comma repair.
  edits.set(file, src.replace(line + '\n', ''));
}

for (const [file, src] of edits) fs.writeFileSync(file, src);
fs.writeFileSync(ARCHIVE, archiveSrc.replace(/\n\];\s*$/, '\n' + moved.map(l => l + ',').join('\n') + '\n];\n'));
console.log('archived ' + ids.join(', ') + ' (' + reason + ')');
// The objective lists, the README and overview counts, and the tiebreaker
// doc are all generated from the bank, and a suite fails while any is stale.
for (const tool of ['sim-objectives.js', 'counts-doc.js', 'tiebreakers-doc.js'])
  execFileSync(process.execPath, [P.resolve('tools/' + tool)], { stdio: 'inherit' });
