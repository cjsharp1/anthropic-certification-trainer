/* The version label a copy of the app shows in Settings.
 *
 * A file is only the release when it was built from the release tag with
 * nothing changed. Anything else is newer than that release and older than
 * the next, so it gets a prerelease of the next patch: semver sorts
 * 1.7.1-dev.8 after 1.7.0 and before 1.7.1, which is where the copy sits.
 * A label of 1.7.0-dev would sort before the release it came after.
 *
 *   v1.7.0                       built from tag v1.7.0, clean tree
 *   v1.7.1-dev.8+2dfcf97         8 commits after v1.7.0
 *   v1.7.1-dev.8+2dfcf97.dirty   ...with uncommitted edits
 *   v1.7.1-dev+source            the unbuilt source, which cannot ask git
 *
 * When git cannot answer (no repository, a shallow clone without tags), the
 * label is a prerelease: claiming a release nobody can confirm is the one
 * wrong answer worth avoiding.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const P = require('./paths');

function pkgVersion() {
  return JSON.parse(fs.readFileSync(path.join(P.ROOT, 'package.json'), 'utf8')).version;
}

function nextPatch(v) {
  const [maj, min, pat] = v.split('.').map(Number);
  return [maj, min, pat + 1].join('.');
}

/* What the unbuilt source shows. `npm version` rewrites it (see
   tools/stamp-version.js), and build-test checks it is in step with
   package.json, so a forgotten stamp fails the suite. */
function sourceLabel(v = pkgVersion()) {
  return 'v' + nextPatch(v) + '-dev+source';
}

function git(args) {
  return execFileSync('git', args, { cwd: P.ROOT, encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

/* The label for `git describe --tags --long --dirty` output (null when git
   could not answer) and the package.json version. Pure, so the suite can
   pin every case without a repository in a particular state. */
function labelFrom(describe, v, sha) {
  // v1.7.0-8-g2dfcf97[-dirty]
  const m = describe && /^v(\d+\.\d+\.\d+)-(\d+)-g([0-9a-f]+)(-dirty)?$/.exec(describe);
  if (!m) return { label: 'v' + nextPatch(v) + '-dev' + (sha ? '+' + sha : ''), release: false };
  const [, tagV, count, hash, dirty] = m;
  if (tagV === v && count === '0' && !dirty) return { label: 'v' + v, release: true };
  /* After `npm version`, package.json can be ahead of the newest tag (the
     tag is pushed last). The copy is then a prerelease of that version
     rather than of the patch after the old tag. */
  const base = tagV === v ? nextPatch(v) : v;
  return { label: 'v' + base + '-dev.' + count + '+' + hash + (dirty ? '.dirty' : ''), release: false };
}

/* The label for a build made now. */
function buildLabel() {
  const v = pkgVersion();
  try {
    return labelFrom(git(['describe', '--tags', '--long', '--dirty', '--match', 'v[0-9]*']), v);
  } catch (e) {
    let sha = '';
    try { sha = git(['rev-parse', '--short', 'HEAD']); } catch (e2) { /* no git */ }
    return labelFrom(null, v, sha);
  }
}

module.exports = { pkgVersion, nextPatch, sourceLabel, labelFrom, buildLabel };
