/* Rewrites the version label in app/index.html to match package.json.
 *
 * Run by npm's `version` lifecycle script, after package.json is bumped and
 * before the version commit, so the bump and the label land together. The
 * unbuilt source cannot ask git whether it has changed since a release, so
 * its label is always a prerelease of the next patch (tools/version.js).
 */
const fs = require('fs');
const P = require('./paths');
const V = require('./version');

const file = P.resolve('index.html');
const html = fs.readFileSync(file, 'utf8');
const SLOT = /(id="appVer"[^>]*>)[^<]*(<)/;
if (!SLOT.test(html)) {
  console.error('stamp-version: #appVer is missing from app/index.html');
  process.exit(1);
}
const label = V.sourceLabel();
fs.writeFileSync(file, html.replace(SLOT, '$1' + label + '$2'));
console.log('app/index.html now reads ' + label);
