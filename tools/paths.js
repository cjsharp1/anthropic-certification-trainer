/* Where things live.
 *
 * The app's files are split across src/, src/data/ and the project root, but
 * the tools and test suites refer to them by bare filename ('app.js',
 * 'data-notes.js', 'index.html') — that is how they read, and restating a
 * directory at every call site would be noise that goes stale.
 *
 * resolve() does that mapping in one place. A script asks for a filename and
 * gets an absolute path, so moving a file between src/ and src/data/ is a
 * change here rather than a change in twenty scripts.
 *
 * Used by tests/ as well as tools/, via a relative require.
 */
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DATA = path.join(SRC, 'data');
const APP = path.join(ROOT, 'app');

/* A bare filename -> the directory that holds it. Anything unrecognised is
   treated as project-root relative, which covers index.html, README.md and
   paths a caller has already qualified ('dist/…', 'docs/…'). */
function resolve(file) {
  if (path.isAbsolute(file)) return file;
  const base = path.basename(file);
  if (base !== file) {                                // already qualified
    // A path lifted from app/index.html's <script src> is relative to that
    // file, so '../src/app.js' must resolve against app/, not ROOT — which
    // would land outside the repo. This is what the browser does with it.
    if (file.startsWith('../')) {
      return path.resolve(APP, file);
    }
    return path.join(ROOT, file);
  }
  if (/^data-.*\.js$/.test(base)) return path.join(DATA, base);
  if (['app.js', 'sim.js', 'strikeout.js', 'report.js'].includes(base)) return path.join(SRC, base);
  // 'index.html' means the app. It lives in app/ so the repo root can hold
  // the overview page GitHub Pages serves; callers still ask by bare name.
  if (base === 'index.html') return path.join(APP, base);
  return path.join(ROOT, base);
}

/* Drop-in for fs.readFileSync(path.join(dir, f)) call sites. */
function read(file, enc) { return require('fs').readFileSync(resolve(file), enc || 'utf8'); }
function exists(file) { return require('fs').existsSync(resolve(file)); }

/* The data files app/index.html loads, by bare name and in load order. The
   markup is where a data file is registered, so a tool that reads this
   picks up a new bank without a second list to keep in step — hard-coded
   lists went stale and left files unchecked. */
function dataScripts() {
  const html = read('index.html');
  return [...html.matchAll(/<script src="([^"]+)"><\/script>/g)]
    .map(m => path.basename(m[1]))
    .filter(f => /^data-.*\.js$/.test(f));
}

module.exports = { ROOT, SRC, DATA, resolve, read, exists, dataScripts };
