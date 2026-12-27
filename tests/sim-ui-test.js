/* Exam simulation, driven through the real markup.
 *
 * sim-test.js checks the logic; this checks the wiring. It builds a DOM stub
 * holding every id the simulation views declare in index.html, boots sim.js
 * against it, and plays a whole sitting: start screen, scenario headings,
 * answering, practice feedback, flagging, review, submit, results.
 *
 * The element ids come out of index.html rather than being restated here, so
 * renaming one in the markup without updating sim.js fails this suite instead
 * of failing silently in a browser.
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const PATHS = require('../tools/paths');
const dir = PATHS.ROOT;

let fail = 0;
const ok = (c, m) => { if (!c) { console.log('  FAIL:', m); fail++; } else console.log('  ok:', m); };
const H = t => console.log(String.fromCharCode(10) + t);

const HTML = fs.readFileSync(PATHS.resolve('index.html'), 'utf8');

/* ---------- DOM stub ---------- */
const BY_ID = {};
function mk(tag) {
  const n = {
    tag: tag || 'div', _cls: new Set(), dataset: {}, style: {}, _attrs: {},
    textContent: '', title: '', value: '', type: '', href: '',
    children: [], hidden: false, disabled: false, checked: false, handlers: {},
    onclick: null, onchange: null,
    classList: {
      add: c => c && n._cls.add(c), remove: c => n._cls.delete(c),
      toggle: (c, f) => { const on = f === undefined ? !n._cls.has(c) : f;
                          if (on) n._cls.add(c); else n._cls.delete(c); return on; },
      contains: c => n._cls.has(c)
    },
    appendChild(c) { if (c) n.children.push(c); return c; },
    append(...cs) { cs.forEach(c => c && typeof c === 'object' && n.children.push(c)); },
    setAttribute(k, v) { n._attrs[k] = v; }, removeAttribute(k) { delete n._attrs[k]; },
    getAttribute(k) { return n._attrs[k]; },
    addEventListener(ev, fn) { (n.handlers[ev] = n.handlers[ev] || []).push(fn); },
    dispatch(ev) { const e = { preventDefault(){}, stopPropagation(){} }; (n.handlers[ev]||[]).forEach(f=>f(e)); return e; },
    focus() {}, scrollIntoView() {},
    querySelector: () => null, querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 0, top: 0, bottom: 0 })
  };
  Object.defineProperty(n, 'className', {
    get: () => [...n._cls].join(' '),
    set: v => { n._cls = new Set(String(v).split(/\s+/).filter(Boolean)); }
  });
  Object.defineProperty(n, 'innerHTML', {
    get: () => n._h || '', set: v => { n._h = v; if (!v) n.children = []; }
  });
  return n;
}
// Every id the markup declares, so a typo'd selector in sim.js returns
// undefined here and throws, rather than quietly doing nothing.
[...HTML.matchAll(/id="([^"]+)"/g)].forEach(m => { BY_ID[m[1]] = mk(); BY_ID[m[1]].id = m[1]; });

/* Walk a rendered subtree. The assertions below ask questions of the tree
   sim.js actually built, not of strings it was handed. */
const walk = (n, out = []) => { if (!n) return out; out.push(n); (n.children || []).forEach(c => walk(c, out)); return out; };
// Include innerHTML: a few lines are built that way, and a walker that read
// only textContent would silently miss them.
const textOf = n => walk(n).map(x => (x.textContent || '') + ' ' + (x.innerHTML || '')).join(' ');
const find = (n, pred) => walk(n).filter(pred);

let CURRENT_VIEW = null;
const ctx = {
  console, structuredClone, Date, Math, JSON, Object, Array, String, Number, Set, Boolean,
  setInterval: () => 0, clearInterval: () => {},
  alert: m => { throw new Error('unexpected alert: ' + m); },
  confirm: () => true,
  document: {
    createElement: mk, createElementNS: mk, createTextNode: t => { const n = mk('text'); n.textContent = t; return n; },
    addEventListener() {},
    querySelector: sel => BY_ID[String(sel).replace(/^#/, '')] || null,
    querySelectorAll: () => [],
    // The page root, where the theme attribute lives.
    documentElement: mk()
  },
  window: { scrollTo() {}, addEventListener() {} },
  // A working store: the clock's hide/show choice is kept in it and read back.
  localStorage: (() => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; })()
};
ctx.globalThis = ctx;
vm.createContext(ctx);

const shim = `
  var PASS_MARK = 720;
  // CCDV-F defaults to setup papers; the long-standing domain-paper checks
  // below are about the mixed paper, which stays on the switch, so pin it.
  // Setup papers are checked in their own section.
  var S = { exam:'CCAR-F', simAttempts:[], simObjSel:[], simStyle:{ 'CCDV-F':'domain' } };
  function save(){}
  function go(v){ globalThis.__view = v; }
  function el(tag, cls, txt){ var e = document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function $(sel){ return document.querySelector(sel); }
  function fmtClock(ms){ var t=Math.floor(ms/1000); return Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); }
  // Stands in for app.js's note opener, recording where a link sent the reader.
  function openNoteSection(exam, d, h){ globalThis.__opened = [exam, d, h]; }
`;
vm.runInContext([
  fs.readFileSync(PATHS.resolve('data-exams.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-sim-questions.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-sim-questions-dv.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-sim-questions-ao.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-sim-archive.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-notes.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-sim-objectives.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-sim-objectives-dv.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-sim-objectives-ao.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('data-tiebreakers.js'), 'utf8'),
  shim,
  // "Select TWO" comes from app.js's list, lifted out whole rather than
  // copied, so the hint is checked against the words the app really uses.
  fs.readFileSync(PATHS.resolve('app.js'), 'utf8').match(/const SELECT_WORD = \[[^\]]*\];/)[0],
  // The clock helpers are shared with the timed mock and lifted whole for the
  // same reason: the hide/show behaviour checked here is the app's own.
  fs.readFileSync(PATHS.resolve('app.js'), 'utf8').match(/function clockHidden\(\)[\s\S]*?\r?\nfunction paintClock[\s\S]*?\r?\n\}\r?\n/)[0],
  fs.readFileSync(PATHS.resolve('strikeout.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('report.js'), 'utf8'),
  fs.readFileSync(PATHS.resolve('sim.js'), 'utf8'),
  ';globalThis.__o={initSim,renderSim,simStart,simRender,simPick,simGo,simReview,isStruck,'
  + 'simSubmit,simReviewMissed,simToggleFlag,buildSitting,S,EXAMS,SIM_QUESTIONS,SIM_ARCHIVE,SIM_OBJECTIVES,TIEBREAKERS,REFLEX_N:TIEBREAKER_REFLEXES.firstStep.length,simFeedback,simExhibit,simResult,simIsMulti,simCorrectKeys,wilsonInterval,simRangeText,getSIM:function(){return SIM;},REPORT_EXAMS:REPORT_EXAMS,clearSIM:function(){SIM=null;}};'
].join('\n;\n'), ctx, { filename: 'sim-ui.js' });
const O = ctx.__o;
const view = () => ctx.__view;

H('1. The markup declares every element sim.js reaches for');
// sim.js is the source of truth for what it needs; index.html must supply it.
const simSrc = fs.readFileSync(PATHS.resolve('sim.js'), 'utf8');
const wanted = [...simSrc.matchAll(/\$\('#([A-Za-z0-9_-]+)'\)/g)].map(m => m[1]);
const missing = [...new Set(wanted)].filter(id => !BY_ID[id]);
ok(!missing.length, 'all ' + new Set(wanted).size + ' ids exist in index.html'
   + (missing.length ? ' — missing: ' + missing.join(', ') : ''));

H('2. Wiring up');
let threw = null;
try { O.initSim(); } catch (e) { threw = e; }
ok(!threw, 'initSim() attaches its handlers without error' + (threw ? ': ' + threw.message : ''));
['simPrev', 'simNext', 'simFlag', 'simToReview', 'simQuit', 'simReviewBack', 'simSubmitExam', 'simResultDone']
  .forEach(id => ok(typeof BY_ID[id].onclick === 'function', id + ' is wired'));

H('3. The start screen');
threw = null;
try { O.renderSim(); } catch (e) { threw = e; }
ok(!threw, 'renderSim() runs' + (threw ? ': ' + threw.message : ''));
const start = BY_ID.simStartBody;
const startText = textOf(start);
/* The bank grows as sets are imported, so assert it states the CURRENT
   size rather than a number frozen at the time this test was written. The
   pool holds two exams since CCDV-F arrived, so the size is this exam's
   share of it: counting the whole pool would overstate CCAR-F's bank. */
const arBank = O.SIM_QUESTIONS.filter(q => q.exam === 'CCAR-F').length;
ok(new RegExp('\\b' + arBank + ' questions in the bank').test(startText),
   'it states the CCAR-F bank size (' + arBank + '), not the whole pool');
ok(/4 of the 6 scenarios/.test(startText), 'it explains the 4-of-6 scenario draw');
ok(/15 questions on each/.test(startText), 'it states 15 questions per scenario');
ok(/120\s*minutes/.test(startText), 'it states the 120-minute clock');
/* The honest-shortfall promise from the handoff, which now has two correct
   states. Every scenario currently clears 15, so the start screen should say
   a full sitting is drawn as the real exam does; if the bank ever thins out
   again it must go back to warning that the paper is topped up. Asserting
   whichever matches the data keeps the promise under test either way. */
const scnCounts = {};
O.SIM_QUESTIONS.filter(q => q.exam === 'CCAR-F')
  .forEach(q => { scnCounts[q.scn] = (scnCounts[q.scn] || 0) + 1; });
const allFull = Object.values(scnCounts).every(n => n >= 15)
  && Object.keys(scnCounts).length === 6;
ok(allFull ? /drawn exactly as the real exam does/.test(startText)
           : /tops the paper up/.test(startText),
   allFull ? 'it states a full sitting is drawn as the real exam does'
           : 'it warns that short scenarios are topped up');
/* The tiebreaker guide. Each principle is a collapsed <details> whose
   summary carries the name, the rule and a live count; the count is checked
   against the bank so a tag that drifts from the questions' wording shows
   up here as a wrong number, not as a silent zero in the browser. */
const tbRows = find(start, n => n.tag === 'details' && n._cls.has('simtb'));
ok(tbRows.length === O.TIEBREAKERS.length,
   'the guide lists every principle, found ' + tbRows.length);
/* Quick reflexes are their own section, ahead of the guide. As the last row
   of the guide they looked like one more principle and were scrolled past. */
const secList = start.children.filter(n => n.tag === 'details' && n._cls.has('simsec'));
const rxAt = secList.findIndex(n => n._cls.has('reflex'));
const tbAt = secList.findIndex(n => /Tiebreakers/.test((n.children[0] && textOf(n.children[0])) || ''));
ok(rxAt >= 0 && tbAt === rxAt + 1, 'quick reflexes have their own section, directly above the tiebreakers');
const drAt = secList.findIndex(n => /Drill by test objective/.test(textOf(n.children[0])));
ok(drAt >= 0 && drAt < rxAt, 'the objective drill comes before the study aids');
const rxRows = find(secList[rxAt], n => n._cls && n._cls.has('simreflexrow'));
ok(rxRows.length === O.REFLEX_N, 'it lists every symptom and first fix, found ' + rxRows.length);
ok(!tbRows.some(r => /Quick reflexes/.test(textOf(r))), 'and the guide no longer carries them as a row');
const rc = O.TIEBREAKERS.find(t => t.id === 'root-cause');
const rcRow = tbRows.find(r => textOf(r).includes(rc.name));
// The guide counts the selected exam's questions: a CCAR-F reader is told
// how many CCAR-F questions turn on a principle, not the whole pool's.
const rcN = O.SIM_QUESTIONS.filter(q => q.exam === 'CCAR-F' && rc.tags.includes(q.tiebreaker)).length;
ok(!!rcRow && textOf(rcRow).includes(rc.rule) && textOf(rcRow).includes(rcN + ' questions'),
   'a row shows its rule and the number of bank questions (' + rcN + ')');
ok(!!rcRow && textOf(rcRow).includes(rc.example.best) && textOf(rcRow).includes(rc.example.runnerUp),
   'and opens to a worked example with the best answer and the runner-up');
/* Layout. The start buttons come first and the reference sections fold to
   a heading, because opened all at once they buried the objective drill
   a screen and a half below the buttons. The drill reopens by itself when
   objectives are already ticked, since that visitor came back to drill. */
const kids = start.children;
const firstSec = kids.findIndex(n => n.tag === 'details' && n._cls.has('simsec'));
const actsAt = kids.findIndex(n => n._cls && n._cls.has('actions'));
ok(actsAt >= 0 && actsAt < firstSec, 'the start buttons come before every folding section');
const secs = kids.filter(n => n.tag === 'details' && n._cls.has('simsec'));
ok(secs.length >= 2 && secs.every(d => !d.open), 'with nothing ticked, the sections start folded');
const bankBox = kids.find(n => n._cls && n._cls.has('simavail'));
ok(bankBox && bankBox.open === !allFull, 'the scenario counts fold away while every scenario is full');
O.S.simObjSel = [O.SIM_OBJECTIVES[0].id];
O.renderSim();
const drillSec = BY_ID.simStartBody.children.find(n => n.tag === 'details' && /Drill by test objective/.test(textOf(n)));
ok(drillSec && drillSec.open, 'the drill opens by itself when objectives are already ticked');
O.S.simObjSel = [];
O.renderSim();
// The exam options above the lede (light theme, pace) are checkboxes too.
const boxes = find(BY_ID.simStartBody, n => n.tag === 'input' && n.type === 'checkbox'
  && !(n._cls && n._cls.has('simoptbox')));
ok(boxes.length === 37, 'the objective picker lists all 37 objectives, found ' + boxes.length);
ok(boxes.every(b => b.checked === false), 'nothing is pre-selected');
/* An objective with no questions behind it must be un-tickable. Every
   objective now has at least one, so the expected count is whatever the
   data says is empty — today zero, and the rule still has to hold. */
const emptyObjs = O.SIM_OBJECTIVES.filter(o => !o.questions.length).length;
ok(boxes.filter(b => b.disabled).length === emptyObjs,
   'objectives with no questions are disabled (' + emptyObjs + ' empty, '
   + boxes.filter(b => b.disabled).length + ' disabled)');
ok(find(start, n => /Scored/.test(n.title || '')).length === 0,
   'no score-report percentages are shown on the objective rows');
ok(find(start, n => /at or below 50%/.test(n.textContent || '')).length === 0,
   'no "at or below 50%" preset button');

H('4. Starting a timed sitting');
O.simStart('exam', {});
const SIM = O.getSIM();
ok(view() === 'sim', 'it navigates to the simulation view');
ok(SIM && SIM.total === 60, 'the paper is 60 questions, got ' + (SIM && SIM.total));
ok(SIM.mode === 'exam', 'in exam mode');
ok(BY_ID.simBar.hidden === false, 'the clock bar is visible in exam mode');

H('4a. The clock can be hidden, but not through the last five minutes');
/* Some people sit better without a countdown in view, as the real exam
   allows. Hidden must survive the next tick (it is a preference, not a
   one-off repaint), and in the last five minutes the time shows regardless,
   or the paper could be auto-submitted under someone who never saw it coming. */
ok(/^\d+:\d\d/.test(BY_ID.simClock.textContent) && BY_ID.simClockToggle.textContent === 'Hide',
   'the clock starts visible, with a Hide toggle: ' + BY_ID.simClock.textContent);
BY_ID.simClockToggle.onclick();
ok(BY_ID.simClock.textContent === 'Hidden' && BY_ID.simClockToggle.textContent === 'Show'
   && BY_ID.simClockToggle.getAttribute('aria-pressed') === 'true',
   'Hide replaces the time and flips the toggle to Show');
O.simRender();
ok(BY_ID.simClock.textContent === 'Hidden', 'it stays hidden when the next question renders');
const realStarted = SIM.started;
SIM.started = Date.now() - (SIM.deadlineMs - 4 * 60 * 1000);
O.simRender();
ok(/^4:\d\d$/.test(BY_ID.simClock.textContent) && BY_ID.simClock._cls.has('crit'),
   'with four minutes left the time shows anyway, in the urgent style: ' + BY_ID.simClock.textContent);
SIM.started = realStarted;
BY_ID.simClockToggle.onclick();
ok(/^\d+:\d\d/.test(BY_ID.simClock.textContent) && BY_ID.simClockToggle.textContent === 'Hide',
   'Show brings the time back');
ok(/Question 1 of 60/.test(BY_ID.simProg.textContent), 'progress reads "Question 1 of 60"');
ok(BY_ID.simStem.textContent.length > 120,
   'the stem renders as long prose (' + BY_ID.simStem.textContent.length + ' chars)');
ok(BY_ID.simStem.textContent === SIM.list[0].q.stem, 'and is the stem verbatim, unreformatted');
const opts = find(BY_ID.simOpts, n => n.tag === 'button');
ok(opts.length === 4, 'four options are rendered, found ' + opts.length);
ok(opts.every(o => o._attrs.role === 'radio'), 'each is a radio for assistive tech');
ok(BY_ID.simScenario.hidden === false, 'the scenario heading shows on the first question of a block');

H('5. Exam mode withholds feedback');
O.simPick(SIM.list[0].q.correct);
ok(SIM.answers[SIM.list[0].q.id] === SIM.list[0].q.correct, 'the answer is stored by option key');
ok(BY_ID.simFeedback.hidden === true, 'no feedback is shown after answering in exam mode');
ok(find(BY_ID.simOpts, n => n._cls && n._cls.has('right')).length === 0,
   'the correct option is not revealed');

H('6. Flagging and navigation');
O.simToggleFlag();
ok(SIM.flags[SIM.list[0].q.id] === true, 'a question can be flagged');
ok(BY_ID.simFlag.textContent === 'Flagged', 'the button reflects it');
O.simGo(1);
ok(SIM.i === 1, 'Next advances');
ok(BY_ID.simToReview.hidden === true, 'there is no review shortcut before the review screen is reached');
ok(BY_ID.simPrev.hidden === false, 'Previous shows from the second question on');
O.simGo(-1);
ok(SIM.i === 0, 'Previous goes back');
/* A disabled Previous on question 1 still looked like a control that
   should work; there is nowhere to go back to, so it is not shown. */
ok(BY_ID.simPrev.hidden === true, 'Previous is hidden on the first question');
ok(SIM.answers[SIM.list[0].q.id] === SIM.list[0].q.correct, 'the earlier answer survives navigation');

H('7. Scenario blocks are grouped and headed');
const blockOf = {};
SIM.list.forEach(it => { (blockOf[it.block] = blockOf[it.block] || []).push(it); });
let contiguous = true, last = -1;
SIM.list.forEach(it => { if (it.block < last) contiguous = false; last = it.block; });
ok(contiguous, 'questions arrive grouped by block, never interleaved');
/* The scenario name is on every question — the briefing is the setting the
   whole block is asked against, so paging back for it would be busywork. What
   happens once per block is the briefing being OPEN; after that it collapses
   to the name. */
const heads = [], opened = [];
const findDet = n => (n.children || []).filter(c => c.tag === 'details');
for (let i = 0; i < SIM.total; i++) {
  SIM.i = i; O.simRender();
  if (!BY_ID.simScenario.hidden) heads.push({ i, text: textOf(BY_ID.simScenario) });
  const det = findDet(BY_ID.simScenario)[0];
  if (det && det.open) opened.push(i);
}
ok(heads.length === SIM.total,
   'the scenario name shows on every question (' + heads.length + ' of ' + SIM.total + ')');
ok(opened.length === SIM.blocks.length,
   'and the briefing opens once per block (' + opened.length + ' open, '
   + SIM.blocks.length + ' blocks)');
/* Every block must actually have a briefing behind that control. Before the
   blueprint carried one, five of the six scenarios rendered an empty box. */
let briefed = 0;
SIM.blocks.forEach(b => { if (b.filler || (b.context && b.context.length > 80)) briefed++; });
ok(briefed === SIM.blocks.length,
   'every block has a briefing (' + briefed + ' of ' + SIM.blocks.length + ')');
const extractHead = heads.find(h => /Structured Data Extraction/.test(h.text));
if (extractHead) ok(/invoices|unstructured business documents/.test(extractHead.text),
  'the extraction block shows its scenario context paragraph');
else ok(true, 'extraction not drawn this run — context check skipped');
/* A top-up block only exists when a drawn scenario was short. Most
   scenarios now hold 15+, so many sittings need none. When one is present
   it must be labelled as additional rather than dressed up as a scenario;
   when none is needed, no such heading should be invented. */
const filler = heads.find(h => /Additional questions/.test(h.text));
const needsFiller = SIM.blocks.some(b => b.filler);
ok(needsFiller ? !!filler : !filler,
   needsFiller ? 'the topped-up questions are headed as additional, not passed off as a scenario'
               : 'no shortfall this draw, so no additional-questions heading appears');
ok(needsFiller ? /not part of a scenario block/.test(filler.text) : true,
   needsFiller ? 'and say so plainly' : 'no filler block to label this run');

H('8. Review screen');
SIM.i = 0;
O.simReview();
ok(view() === 'simreview', 'it navigates to the review view');
const rtext = textOf(BY_ID.simReviewBody);
ok(/answered/.test(rtext) && /unanswered/.test(rtext), 'it counts answered and unanswered');
ok(/flagged for review/.test(rtext), 'and flagged');
const squares = find(BY_ID.simReviewBody, n => n._cls && n._cls.has('sq'));
ok(squares.length === 60, 'every question has a jump square, found ' + squares.length);
ok(squares.filter(s => s._cls.has('done')).length === 1, 'one is marked answered');
ok(squares.filter(s => s._cls.has('flag')).length === 1, 'one is marked flagged');
/* Jumping from the grid to a question used to strand you there: Next was
   the only way back, one question at a time to the end of the paper. */
squares[11].onclick();
ok(view() === 'sim' && SIM.i === 11, 'a square jumps to its question');
ok(BY_ID.simToReview.hidden === false, 'that question offers a way back to the review screen');
BY_ID.simToReview.onclick();
ok(view() === 'simreview', 'which returns to the review screen in one click');

H('9. Submitting scores the paper');
SIM.list.forEach((it, n) => { if (n % 3 === 0) SIM.answers[it.q.id] = it.q.correct; });
/* One deliberate wrong answer, for the missed-question review below. */
const wrongIt = SIM.list[1];
const missKey = wrongIt.order.find(k => k !== wrongIt.q.correct);
SIM.answers[wrongIt.q.id] = missKey;
const expected = SIM.list.filter(it => SIM.answers[it.q.id] === it.q.correct).length;
O.simSubmit(false);
ok(view() === 'simresult', 'it navigates to the results view');
const att = O.S.simAttempts[O.S.simAttempts.length - 1];
ok(att.correct === expected, 'it scores ' + expected + ' correct, got ' + att.correct);
const res = textOf(BY_ID.simResultBody);
/* Percent correct is the headline, with its Wilson range beside it. It used
   to be a 1000-point "rough estimate", which looked precise but rested on a
   mapping Anthropic does not publish. */
const head = find(BY_ID.simResultBody, n => n._cls && n._cls.has('simhead'))[0];
const pctNow = Math.round(expected / 60 * 100);
ok(!!head && find(head, n => n._cls && n._cls.has('bigscore'))[0].textContent === pctNow + '%',
   'the headline is percent correct: ' + pctNow + '%');
ok(!!head && find(head, n => n._cls && n._cls.has('simheadrange'))[0].textContent
   === '(' + O.simRangeText(expected, 60) + ')',
   'with its 95% range beside it: ' + O.simRangeText(expected, 60));
ok(new RegExp('\\b' + expected + '/60 · \\d+:\\d\\d').test(res), 'then the raw count and the time taken');
ok(/could move from question sampling alone, at the same skill level/.test(res),
   'one line says what the range means');
/* The sitting must end at submit, not at Done. Left live, reaching the
   Simulation page another way (sidebar, Back) reopened the paper on its last
   question, and Next on a practice paper submitted it a second time. */
ok(O.getSIM() === null, 'submitting ends the sitting, so it cannot be reopened and resubmitted');
ok(!/Rough estimate/.test(res), 'the scaled figure is no longer the headline or a banner');
const guessLine = find(BY_ID.simResultBody, n => n._cls && n._cls.has('simguess'))[0];
ok(!!guessLine && /^Scaled estimate \(unvalidated guess\): \d+ \/ 1000$/.test(guessLine.textContent)
   && guessLine._cls.has('small'),
   'it survives as one small line that calls itself a guess: "' + (guessLine && guessLine.textContent) + '"');
ok(!find(BY_ID.simResultBody, n => n._cls && n._cls.has('simpool')).length,
   'a first timed run has nothing to pool with, so no pooled line');
/* Domain rows carry their own range, so a 4/6 shows how little six items say. */
const ranged = find(BY_ID.simResultBody, n => n._cls && n._cls.has('ranged'))[0];
const dstats = ranged ? find(ranged, n => n._cls && n._cls.has('dstat')) : [];
ok(dstats.length > 0 && dstats.every(d => /^\d+\/\d+ · \d+% $/.test(d.children[0].textContent)
   && /^\(\d+–\d+%\)$/.test(d.children[1].textContent)),
   'each domain row reads "x/y · p% (lo–hi%)": ' + (dstats[0] ? dstats[0].children.map(c => c.textContent).join('') : 'none'));
ok(/Percent correct by test objective/.test(res), 'results break down by test objective');
ok(/By domain/.test(res), 'and by domain');
ok(/By scenario/.test(res), 'and by scenario');
/* Disclosed only when there was a shortfall to disclose. */
ok(needsFiller ? /added from other scenarios/.test(res) : true,
   needsFiller ? 'the topped-up count is disclosed in the results'
               : 'no top-ups this run, so nothing to disclose');

H('9a. Recent timed runs are pooled, practice never');
/* One run's range is wide; pooling the last few narrows it. Only timed runs
   count, since practice shows the answer after each question, and the pool
   stops at three so an old weak run does not hold the figure down forever. */
{
  const saved = O.S.simAttempts.slice();
  const mk = (ts, mode, correct, extra) => Object.assign({ ts, exam: 'CCAR-F', mode, total: 60, correct,
    ms: 3600000, byObj: {}, byDom: {}, byScn: {}, answers: {} }, extra || {});
  const t0 = Date.now() - 10 * 86400000;
  O.S.simAttempts.length = 0;
  O.S.simAttempts.push(
    mk(t0, 'exam', 30),                       // oldest timed: falls outside the last three
    mk(t0 + 1e6, 'exam', 40),
    mk(t0 + 2e6, 'practice', 60),             // a perfect practice run must not lift the pool
    mk(t0 + 3e6, 'practice', 58, { drill: ['1.1'] }),
    mk(t0 + 4e6, 'exam', 45),
    mk(t0 + 5e6, 'exam', 50));
  const latest = O.S.simAttempts[5];
  O.simResult(latest);
  const pl = find(BY_ID.simResultBody, n => n._cls && n._cls.has('simpool'))[0];
  const want = 'Last 3 timed runs: 75% (' + O.simRangeText(135, 180) + '), 135/180';
  ok(!!pl && pl.children.map(c => c.textContent).join('') === want,
     'the last three timed runs pool to "' + want + '", got "' + (pl && pl.children.map(c => c.textContent).join('')) + '"');
  ok(/Pooled from: .*\(40\/60\), .*\(45\/60\), .*\(50\/60\)\. Practice papers are never included\./.test(textOf(BY_ID.simResultBody)),
     'and names the runs it pooled');
  /* Reopened from history, a result pools as it stood then, not with runs
     that came after it. */
  O.simResult(O.S.simAttempts[1]);
  const early = find(BY_ID.simResultBody, n => n._cls && n._cls.has('simpool'))[0];
  ok(!!early && /^Last 2 timed runs: 58% /.test(early.children[0].textContent),
     'an older result pools only the runs up to it: ' + (early && early.children[0].textContent));

  H('9a2. The attempts table leads with percent and range, the guess last');
  O.renderSim();
  const ths = find(BY_ID.simStartBody, n => n.tag === 'th').map(n => n.textContent);
  ok(['When', 'Mode', 'Score', '% correct', '95% range', 'Scaled est. (guess)'].every((h, i) => ths[i] === h)
     && !ths.includes('Estimate'),
     'columns: ' + ths.join(' | '));
  const row1 = find(BY_ID.simStartBody, n => n.tag === 'tr').filter(r => find(r, n => n.tag === 'td').length)[0];
  const tds = find(row1, n => n.tag === 'td').map(n => n.textContent);
  ok(tds[2] === '50/60' && tds[3] === '83%' && tds[4] === O.simRangeText(50, 60) && tds[5] === '850',
     'the newest row reads ' + tds.slice(2, 6).join(' | '));
  O.S.simAttempts.length = 0;
  saved.forEach(x => O.S.simAttempts.push(x));
}

H('9b. The missed-question review shows the options themselves');
/* The feedback panel refers to options by letter only. On the results screen
   there was no option list above it, so a reader saw "B falls short" with no
   way to tell what B said. The review must print every option's text, in the
   order the reader saw them, with their pick and the best answer marked. */
const missed = SIM.list.filter(it => !att.answers[it.q.id].ok);
O.simReviewMissed(att, missed);
const card = find(BY_ID.simResultBody, n => n._cls && n._cls.has('simmiss'))
  .find(c => textOf(c).includes(wrongIt.q.stem));
ok(!!card, 'the wrongly answered question has a review card');
const rows = find(card, n => n._cls && n._cls.has('opt'));
ok(rows.length === wrongIt.q.options.length, 'every option is listed, found ' + rows.length);
ok(wrongIt.order.every((k, i) => textOf(rows[i]).includes(wrongIt.q.options.find(o => o.key === k).text)),
   'in the shuffled order the reader saw');
const wpos = wrongIt.order.indexOf(missKey), cpos = wrongIt.order.indexOf(wrongIt.q.correct);
ok(rows[wpos]._cls.has('wrong') && /Your answer/.test(textOf(rows[wpos])), 'the pick is marked as yours and wrong');
ok(rows[cpos]._cls.has('right') && /Best answer/.test(textOf(rows[cpos])), 'the best answer is marked');

H('9c. Each explanation names its question and links a prefilled report');
/* Without the id a wrong-answer report could only quote the stem, which may
   match several questions or none after an edit. The link prefills GitHub's
   issue form, whose dropdowns accept only an exact option label: a label
   that drifts from the form is dropped without any error, so the labels the
   app sends are checked against the form itself. */
const ref = find(card, n => n._cls && n._cls.has('qref'))[0];
ok(!!ref && textOf(ref).includes(wrongIt.q.id), 'the review card shows the question id');
const link = ref && find(ref, n => n.tag === 'a')[0];
const href = link ? decodeURIComponent(link.href) : '';
ok(/template=wrong-answer\.yml/.test(href), 'the report link opens the wrong-answer form');
ok(href.includes('question=' + wrongIt.q.id) && href.includes('title=Wrong answer: ' + wrongIt.q.id),
   'with the id in the title and the question field');
const form = fs.readFileSync(PATHS.resolve('.github/ISSUE_TEMPLATE/wrong-answer.yml'), 'utf8');
const optionsIn = id => { const m = form.split('id: ' + id)[1] || ''; return [...m.split(/- type:/)[0].matchAll(/^\s+- (.+)$/gm)].map(x => x[1].trim()); };
const exams = optionsIn('exam'), wheres = optionsIn('where');
ok(Object.values(O.REPORT_EXAMS).every(v => exams.includes(v)) && exams.includes('Not sure'),
   'every exam label the app sends is an option in the form');
ok(['Drill', 'Practice exam', 'Exam Simulation (CCAR-F)'].every(v => wheres.includes(v)),
   'every location label the app sends is an option in the form');
ok(href.includes('exam=' + O.REPORT_EXAMS['CCAR-F']) && href.includes('where=Exam Simulation (CCAR-F)'),
   'and this link sends the simulation ones');

H('10. Practice mode gives feedback immediately');
O.simStart('practice', {});
const P = O.getSIM();
ok(BY_ID.simBar.hidden === true, 'no clock in practice mode');
const pq = P.list[0].q;
const wrongKey = pq.options.find(o => o.key !== pq.correct).key;
O.simPick(wrongKey);
ok(BY_ID.simFeedback.hidden === false, 'feedback appears straight after answering');
const fb = textOf(BY_ID.simFeedback);
ok(new RegExp('Not the best answer . ' + pq.correct + ' is').test(fb) || /Not the best answer/.test(fb),
   'it says the answer was wrong and which was right');
ok(fb.includes(pq.options.find(o => o.key === wrongKey).explanation),
   'it explains the option the user picked');
ok(fb.includes(pq.options.find(o => o.key === pq.correct).explanation),
   'and the correct option');
ok(/Tiebreaker/.test(fb) && fb.includes(pq.tiebreaker), 'it shows the tiebreaker');
// A recurring principle's name alone ("Root cause") says little in the
// moment, so feedback adds the guide's rule when the question has one.
const pqTb = O.TIEBREAKERS.find(t => t.tags.includes(pq.tiebreaker));
ok(!pqTb || fb.includes(pqTb.rule), 'and the guide\'s rule for it, when it is a recurring one');
ok(fb.includes(pq.rationale), 'and the rationale');
const links = find(BY_ID.simFeedback, n => n.tag === 'a');
ok(links.length >= 1, 'source links are rendered, found ' + links.length);
ok(links.every(a => a.href && a.rel === 'noopener noreferrer' && a.target === '_blank'),
   'external links are safe (rel=noopener noreferrer)');
const det = find(BY_ID.simFeedback, n => n.tag === 'details');
ok(det.length === 1, 'the remaining options are folded behind an expander');
const revealed = find(BY_ID.simOpts, n => n._cls && n._cls.has('right'));
ok(revealed.length === 1, 'the correct option is marked in the list');
ok(find(BY_ID.simOpts, n => n._cls && n._cls.has('wrong')).length === 1, 'and the wrong pick too');
ok(find(BY_ID.simOpts, n => n.tag === 'button').every(b => b.disabled),
   'options lock once answered so the score cannot be changed');

H('11. current_state_note is called out when present');
const noteQ = O.SIM_QUESTIONS.find(q => q.note);
ok(!!noteQ, 'the bank has questions carrying a current-state note');
const withNote = P.list.findIndex(it => it.q.note);
if (withNote >= 0) {
  P.i = withNote;
  O.simPick(P.list[withNote].q.correct);
  const t = textOf(BY_ID.simFeedback);
  ok(/Current state/.test(t), 'it renders as its own labelled callout');
  ok(t.includes(P.list[withNote].q.note), 'carrying the note text');
} else {
  ok(true, 'no note-bearing question drawn this run — skipped');
}

H('12. Ruling an option out, in the real markup');
O.simStart('exam', {});
const E = O.getSIM();
const eq = E.list[0].q;
const ebtns = find(BY_ID.simOpts, n => n.tag === 'button');
const target = ebtns[1];
const tkey = E.list[0].order[1];
target.dispatch('contextmenu');
ok(target._cls.has('struck'), 'right-clicking an option strikes it');
ok(O.isStruck(eq.id, tkey), 'keyed by option key, not screen position');
O.simPick(E.list[0].order[0]);
const after = find(BY_ID.simOpts, n => n.tag === 'button');
ok(after[1]._cls.has('struck'), 'the mark survives answering the question');
ok(after[0]._cls.has('sel'), 'and the chosen answer is still selected');
ok(E.answers[eq.id] === E.list[0].order[0], 'striking did not change what was answered');
target.dispatch('contextmenu');
ok(!O.isStruck(eq.id, tkey), 'right-clicking again restores it');
E.i = 1; O.simRender(); E.i = 0; O.simRender();
ok(find(BY_ID.simOpts, n => n.tag === 'button')[0]._cls.has('sel'),
   'navigating away and back keeps the answer');

H('13. History builds across attempts');
ok(O.S.simAttempts.length >= 1, 'attempts accumulate in S.simAttempts');
O.renderSim();
const s2 = textOf(BY_ID.simStartBody);
ok(/Your attempts/.test(s2), 'the start screen lists past attempts once there are any');
ok(/Objectives across attempts/.test(s2), 'and shows the per-objective history table');
/* The drill and the history it is chosen from sit side by side, ahead of
   the study aids: the weak objectives should be next to where you tick them. */
const secs2 = BY_ID.simStartBody.children.filter(n => n.tag === 'details' && n._cls.has('simsec'))
  .map(n => textOf(n.children[0]));
const iDrill = secs2.findIndex(t => /Drill by test objective/.test(t));
const iHist = secs2.findIndex(t => /Objectives across attempts/.test(t));
const iRx = secs2.findIndex(t => /Quick reflexes/.test(t));
ok(iHist === iDrill + 1 && iRx === iHist + 1,
   'the objective history sits right after the drill, before the study aids');

H('14. A past attempt can be reopened and its misses reviewed');
/* The results screen used to read the missed list from the live sitting, so
   once that sitting was gone the only way back to a missed question was to
   have stayed on the page. Reopening from history has no live sitting. */
const hist = find(BY_ID.simStartBody, n => n.tag === 'button' && /Results/.test(n.textContent || ''));
ok(hist.length === O.S.simAttempts.filter(x => x.exam === O.S.simAttempts[0].exam).length,
   'each attempt row has a Results button, found ' + hist.length);
const withMiss = O.S.simAttempts.slice().reverse().findIndex(x => Object.values(x.answers).some(v => !v.ok));
O.clearSIM();
hist[withMiss].onclick();
ok(view() === 'simresult', 'it opens the results view');
const again = find(BY_ID.simResultBody, n => n.tag === 'button' && /you missed/.test(n.textContent || ''));
ok(again.length === 1, 'with the review-missed button, even with no live sitting');
again[0].onclick();
ok(find(BY_ID.simResultBody, n => n._cls && n._cls.has('simmiss')).length > 0, 'which lists the missed questions');

H('14b. An attempt can be deleted from history, only after confirming');
/* A duplicate or accidental submit otherwise counts forever toward the
   projected score. Saved progress has no backup, so declining the confirm
   must leave the attempt untouched, and accepting must remove exactly the
   row clicked — not whichever attempt happens to be last. */
const newer = Object.assign({}, O.S.simAttempts.filter(x => x.exam === 'CCAR-F').slice(-1)[0],
  { ts: Date.now() + 1000, mode: 'practice' });
O.S.simAttempts.push(newer);     // a second row, so the two can be told apart
O.renderSim();
const delBtns = () => find(BY_ID.simStartBody, n => n.tag === 'button' && n.textContent === 'Delete');
const before = O.S.simAttempts.length;
ok(delBtns().length === O.S.simAttempts.filter(x => x.exam === 'CCAR-F').length,
   'each attempt row has a Delete button, found ' + delBtns().length);
// Rows are newest first, so the last row is the oldest attempt.
const delTarget = O.S.simAttempts.filter(x => x.exam === 'CCAR-F')[0];
let delAsked = null;
const keepConfirm = ctx.confirm;
ctx.confirm = m => { delAsked = m; return false; };
delBtns().slice(-1)[0].onclick();
ok(O.S.simAttempts.length === before, 'declining the confirm deletes nothing');
ok(new RegExp(delTarget.correct + "/" + delTarget.total).test(delAsked || '') && /cannot be undone/.test(delAsked || ''),
   'the confirm names the attempt and warns it is permanent: "' + delAsked + '"');
ctx.confirm = () => true;
delBtns().slice(-1)[0].onclick();
ctx.confirm = keepConfirm;
ok(O.S.simAttempts.length === before - 1 && !O.S.simAttempts.includes(delTarget),
   'accepting removes exactly the attempt on that row');
ok(O.S.simAttempts.includes(newer), 'and leaves the newer attempt in place');
ok(delBtns().length === O.S.simAttempts.filter(x => x.exam === 'CCAR-F').length,
   'and the attempts table is redrawn without it');

H('15. A CCDV-F paper: domain start screen, multi-select, exhibits, domain results');
/* The real CCDV-F set 1 is loaded; the synthetic bank from
   tests/fixtures/sim-dv.js is added on top for what the real data cannot
   pin deterministically, such as an exhibit holding a <script> element.
   Added last, after every check that reads the CCAR-F bank. */
const DV = require('./fixtures/sim-dv');
O.SIM_QUESTIONS.push(...DV.questions());
// The real sub-skill list is loaded; add only ids it lacks.
O.SIM_OBJECTIVES.push(...DV.objectives().filter(o => !O.SIM_OBJECTIVES.some(x => x.id === o.id)));
O.clearSIM();
O.S.exam = 'CCDV-F';
O.S.simAttempts = [];
O.S.simObjSel = [];
O.renderSim();
const dvStart = textOf(BY_ID.simStartBody);
/* The lede used to be one hard-coded sentence about drawing 4 of 6
   scenarios. On CCDV-F, which names none, that would describe the wrong exam. */
ok(/70 questions in 120 minutes across eight domains/.test(dvStart),
   'the start screen describes a 70-question, 120-minute paper across eight domains');
ok(!/select more than one answer/.test(dvStart), 'and, single-select like the real exam, never mentions picking more than one');
ok(!/scenarios and asks/.test(dvStart), 'and says nothing about drawing scenarios');
ok(/every domain can fill its share/.test(dvStart), 'the bank line counts domains against their shares');
// The subtitle was static markup naming CCAR-F's scenario blocks.
ok(BY_ID.simSub.textContent === 'Weighted by domain, as the real CCDV-F paper is built',
   'the page subtitle describes the CCDV-F paper, not CCAR-F\'s scenario blocks');

O.simStart('practice', {});
const DP = O.getSIM();
ok(DP.total === 70 && DP.list.every(it => it.q.exam === 'CCDV-F'), 'a practice paper has 70 CCDV-F questions');
/* A mixed paper has no blocks to label. It used to show no heading at all;
   since every CCDV-F question was placed under a setup (December 2026), a
   question shows its own setup's briefing instead, and only a question
   without one shows nothing. Asserting "no heading" then failed whenever the
   paper opened on a placed question, about one run in two. */
const dq0 = DP.list[0].q;
ok(BY_ID.simBlockLabel.hidden === true, 'a mixed paper shows no block label, only "Question n of N"');
ok(dq0.scn ? !BY_ID.simScenario.hidden && textOf(BY_ID.simScenario).includes(
     O.EXAMS['CCDV-F'].setups.find(s => s.id === dq0.scn).ctx)
   : BY_ID.simScenario.hidden === true,
   'its heading is the question\'s own setup briefing, or nothing when it has none');
ok(/Question 1 of 70/.test(BY_ID.simProg.textContent), 'and the count reads ' + BY_ID.simProg.textContent);

/* The multi-select items here come from the synthetic fixture, not the real
   CCDV-F bank, which is single-select like the real exam. They exercise the
   shared multi-select machinery that CCAO-F, CCDV-P and CCAR-P papers use.

   Multi-select in practice. Grading waits until the reader holds as many
   picks as the question asks for; grading on the first click, as a
   single-select does, would mark every multi-select wrong. */
const goTo = it => { DP.i = DP.list.indexOf(it); O.simRender(); };
const optByKey = (it, key) => BY_ID.simOpts.children[it.order.indexOf(key)];
const multis = DP.list.filter(it => O.simIsMulti(it.q));
const m1 = multis[0];
goTo(m1);
ok(BY_ID.simSelect.hidden === false && BY_ID.simSelect.textContent === 'Select TWO', 'a multi-select says "Select TWO"');
ok(BY_ID.simOpts.getAttribute('role') === 'group'
   && BY_ID.simOpts.children.every(b => b.getAttribute('role') === 'checkbox'),
   'its options are checkboxes in a group, not radios');
const [k1, k2] = O.simCorrectKeys(m1.q);
optByKey(m1, k1).onclick();
ok(BY_ID.simFeedback.hidden === true, 'one pick of two does not grade it yet');
ok(BY_ID.simCheck.hidden === false, 'and a Check button is offered');
optByKey(m1, k2).onclick();
ok(BY_ID.simFeedback.hidden === false && /Correct/.test(textOf(BY_ID.simFeedback)),
   'the second pick grades it, and both right is correct');

const m2 = multis[1];
goTo(m2);
optByKey(m2, O.simCorrectKeys(m2.q)[0]).onclick();
BY_ID.simCheck.onclick();
const m2fb = textOf(BY_ID.simFeedback);
ok(/Not the best answers/.test(m2fb) && /no partial credit/.test(m2fb),
   'checking with one of two picked grades it wrong, and says there is no partial credit');

/* The cap. Silently swapping out an earlier pick would change an answer the
   reader did not touch, so a third option does nothing in exam mode. */
O.clearSIM();
O.simStart('exam', {});
const DE = O.getSIM();
const m3 = DE.list.find(it => O.simIsMulti(it.q));
DE.i = DE.list.indexOf(m3); O.simRender();
const wrongs = m3.order.filter(k => !O.simCorrectKeys(m3.q).includes(k));
[O.simCorrectKeys(m3.q)[0], wrongs[0], wrongs[1]].forEach(k => BY_ID.simOpts.children[m3.order.indexOf(k)].onclick());
ok(JSON.stringify(DE.answers[m3.q.id]) === JSON.stringify([O.simCorrectKeys(m3.q)[0], wrongs[0]].sort()),
   'a third pick on a select-two question does nothing until one is cleared');
BY_ID.simOpts.children[m3.order.indexOf(wrongs[0])].onclick();
BY_ID.simOpts.children[m3.order.indexOf(O.simCorrectKeys(m3.q)[0])].onclick();
ok(!(m3.q.id in DE.answers), 'clearing every pick leaves the question unanswered, not answered with nothing');

/* One pick on a "Select TWO" item is incomplete, not answered. It scores
   zero as it stands, so a review screen counting it as answered, or a
   filled square in the grid, tells the candidate the item is finished when
   it is not; the submit warning must name it for the same reason. */
BY_ID.simOpts.children[m3.order.indexOf(O.simCorrectKeys(m3.q)[0])].onclick();
O.simReview();
const revText = textOf(BY_ID.simReviewBody);
const answeredN = Object.keys(DE.answers).length - 1;
ok(/\b1\s+incomplete\b/.test(revText) && new RegExp('\\b' + answeredN + '\\s+answered\\b').test(revText),
   'the review counts one pick on a select-two item as incomplete, not answered');
const sqFor = find(BY_ID.simReviewBody, n => n.tag === 'button' && n._cls.has('sq'))[DE.list.indexOf(m3)];
ok(sqFor._cls.has('part') && !sqFor._cls.has('done'),
   'and marks it in the grid as incomplete, never with the filled "done" mark');
let asked = null;
const realConfirm = ctx.confirm;
ctx.confirm = m => { asked = m; return false; };
BY_ID.simSubmitExam.onclick();
ctx.confirm = realConfirm;
ok(/\b1 incomplete\b/.test(asked || '') && O.getSIM() === DE,
   'submitting warns about the incomplete item: "' + asked + '"');
O.simGo(0);

/* Correct letters read as a sentence lists them. Joining every letter with
   "and" gave "A and B and D" on a select-three item. */
const tri = Object.assign({}, m3.q, { id: 'FX-tri', select: 3, correct: ['A', 'B', 'D'] });
const triFb = textOf(O.simFeedback(tri, ['A'], ['A', 'B', 'C', 'D', 'E']));
ok(/A, B and D are/.test(triFb), 'three correct letters read "A, B and D"');
const duoFb = textOf(O.simFeedback(m3.q, [], m3.q.options.map(o => o.key)));
ok(/Not the best answers — [A-F] and [A-F] are/.test(duoFb), 'two read "B and D", with no comma');

/* Exhibits hold code, HTML and quotes. Set with innerHTML, a <script> in
   one would be parsed and could run; it must arrive as text. */
const scriptQ = O.SIM_QUESTIONS.find(q => q.exhibit && q.exhibit.body === DV.SCRIPT_EXHIBIT);
DE.list[DE.i] = { q: scriptQ, block: 0, order: scriptQ.options.map(o => o.key) };
O.simRender();
const exNodes = walk(BY_ID.simExhibit);
const code = exNodes.find(n => n.tag === 'code');
ok(BY_ID.simExhibit.hidden === false && code && code.textContent === DV.SCRIPT_EXHIBIT,
   'an exhibit is shown, its body set as text exactly');
ok(!exNodes.some(n => n.tag === 'script') && !exNodes.some(n => /<script/i.test(n._h || '')),
   'an exhibit containing <script> renders as text, never as markup');
ok(/page\.html/.test(textOf(BY_ID.simExhibit)), 'and carries its title');

/* Results. CCDV-F's real score report is by domain, so that comes first,
   and a paper with no scenarios has no scenario table to show. */
O.simSubmit(false);
const dvRes = find(BY_ID.simResultBody, n => n._cls && n._cls.has('labsec')).map(n => n.textContent);
ok(dvRes[0] === 'Percent correct by domain' && dvRes.includes('By sub-skill'),
   'CCDV-F results lead with the domain breakdown, then sub-skills: ' + dvRes.join(' | '));
ok(!dvRes.includes('By scenario'), 'and show no scenario table');
/* The note under the domain table explains the ranges beside each row. It
   used to say "one or two items", true of one exam only; domain sizes differ
   across the trainer's exams, so it must not state a count. */
const dvText = textOf(BY_ID.simResultBody);
ok(/Ranges are wide because each domain has only a handful of items; compare domains across several runs, not one\./.test(dvText)
   && !/one or two items/.test(dvText),
   'the domain note explains the wide ranges without naming an item count');

/* The missed-question review repeats the exhibit, or a question about code
   could not be reviewed at all. */
const dvAtt = O.S.simAttempts[O.S.simAttempts.length - 1];
O.simReviewMissed(dvAtt, [{ q: scriptQ }]);
ok(find(BY_ID.simResultBody, n => n.tag === 'code').some(n => n.textContent === DV.SCRIPT_EXHIBIT),
   'the missed-question review shows the exhibit again');

/* Attempts saved before multi-select hold a bare string answer and no saved
   option order. They are never migrated, so review must still read them. */
const legacyQ = O.SIM_QUESTIONS.find(q => q.exam === 'CCAR-F');
const legacyWrong = legacyQ.options.find(o => o.key !== legacyQ.correct).key;
const legacy = { ts: Date.now() - 86400000, exam: 'CCAR-F', mode: 'exam', total: 1, correct: 0, ms: 60000,
  byObj: {}, byDom: {}, byScn: {}, answers: { [legacyQ.id]: { picked: legacyWrong, ok: false } } };
let legacyThrew = null;
try { O.simReviewMissed(legacy, [{ q: legacyQ }]); } catch (e) { legacyThrew = e; }
const legacyText = textOf(BY_ID.simResultBody);
ok(!legacyThrew && /Your answer/.test(legacyText) && /Best answer/.test(legacyText),
   'a pre-existing CCAR-F attempt with string answers still renders in review'
   + (legacyThrew ? ': ' + legacyThrew.message : ''));
/* A question taken out of the bank must still be reviewable from an attempt
   that asked it. Before the archive, the results screen dropped it from
   "Review the N you missed", so a missed question vanished from your own
   history the day it was retired. It must also say it is gone, so nobody
   studies an answer that was retired as wrong. */
{
  const live = O.SIM_QUESTIONS.find(q => q.exam === 'CCDV-F' && q.format === 'single_select');
  const gone = Object.assign(JSON.parse(JSON.stringify(live)),
    { id: 'ZZ-ARCHIVED-1', archived: { date: '2026-12-21', reason: 'Moved to the drills' } });
  O.SIM_ARCHIVE.push(gone);
  const wrongKey = gone.options.find(o => o.key !== gone.correct).key;
  const att = { ts: Date.now(), exam: 'CCDV-F', mode: 'exam', total: 1, correct: 0, ms: 60000,
    byObj: {}, byDom: {}, byScn: {},
    answers: { [gone.id]: { picked: wrongKey, ok: false, order: ['A', 'B', 'C', 'D'] } } };
  O.S.simAttempts.push(att);
  O.simResult(att);
  const btn = find(BY_ID.simResultBody, n => n.tag === 'button' && /Review the 1 you missed/.test(n.textContent))[0];
  ok(!!btn, 'an attempt whose only question was archived still offers "Review the 1 you missed"');
  if (btn) btn.onclick();
  const txt = textOf(BY_ID.simResultBody);
  ok(txt.includes(gone.stem) && /Your answer/.test(txt), 'the review shows the archived question and your answer');
  ok(txt.includes('No longer in the bank: Moved to the drills'), 'and says the question has left the bank, with why');
  O.S.simAttempts.pop();
  O.SIM_ARCHIVE.pop();
}
/* A CCDV-F question written against a setup leaves the company and stack to
   the setup's briefing. Domain papers have no scenario blocks, so without
   this the briefing never appeared and a reworded stem read with its context
   missing. Review repeats it for the same reason, and names the setup rather
   than printing its id. */
{
  const su = O.EXAMS['CCDV-F'].setups[0];
  O.S.exam = 'CCDV-F';
  O.clearSIM();
  O.simStart('practice', {});
  const P = O.getSIM();
  const [a, b, c] = P.list.slice(0, 3).map(it => it.q);
  const was = [a.scn, b.scn, c.scn];
  a.scn = su.id; b.scn = su.id; c.scn = null;
  const box = () => find(BY_ID.simScenario, n => n._cls && n._cls.has('simscnbox'))[0];
  P.i = 0; O.simRender();
  ok(!BY_ID.simScenario.hidden && box() && box().open && textOf(BY_ID.simScenario).includes(su.t)
     && textOf(BY_ID.simScenario).includes(su.ctx),
     'a domain paper shows the setup\'s briefing, open, above its first question');
  P.i = 1; O.simRender();
  ok(box() && !box().open && textOf(BY_ID.simScenario).includes(su.t),
     'the next question on the same setup keeps it, folded to its name');
  P.i = 2; O.simRender();
  ok(BY_ID.simScenario.hidden, 'a question with no setup shows no heading');
  const wrongKey = a.options.find(o => o.key !== [].concat(a.correct)[0]).key;
  O.simReviewMissed({ exam: 'CCDV-F', answers: { [a.id]: { picked: wrongKey, ok: false } } }, [{ q: a }]);
  const rv = textOf(BY_ID.simResultBody);
  ok(rv.includes(su.t) && rv.includes(su.ctx) && !rv.includes(su.id + ' '),
     'missed-question review names the setup and repeats its briefing');
  [a.scn, b.scn, c.scn] = was;
  O.clearSIM();
}
/* The paper-style switch. CCDV-F offers setup papers beside mixed ones;
   the choice is remembered per exam, changes what the start screen says,
   and a setup paper opens each block on its briefing. CCAR-F's scenario
   paper has no such choice and must not show the switch. */
{
  const styleBtns = () => find(BY_ID.simHomeBody || BY_ID.simHome || BY_ID.simStart || BY_ID.view_sim || {},
    n => n.tag === 'button' && /^(Company setups|Mixed questions)$/.test(n.textContent));
  O.S.simStyle = {};
  O.S.exam = 'CCDV-F';
  O.clearSIM();
  O.renderSim();
  const all = Object.values(BY_ID);
  const findBtn = label => all.flatMap(r => find(r, n => n.tag === 'button' && n.textContent === label))[0];
  const setupsBtn = findBtn('Company setups'), mixedBtn = findBtn('Mixed questions');
  ok(!!setupsBtn && !!mixedBtn, 'the CCDV-F start screen offers a paper-style switch');
  ok(setupsBtn && setupsBtn._cls.has('on') && !mixedBtn._cls.has('on'), 'with no saved choice, company setups is the default');
  mixedBtn.onclick();
  ok(O.S.simStyle['CCDV-F'] === 'domain' && BY_ID.simSub.textContent === 'Weighted by domain, as the real CCDV-F paper is built',
     'choosing mixed questions is remembered and the subtitle follows');
  findBtn('Company setups').onclick();
  ok(O.S.simStyle['CCDV-F'] === 'setup', 'choosing company setups is remembered for CCDV-F');
  ok(BY_ID.simSub.textContent === 'Company setups, weighted by domain, as the real CCDV-F paper is built',
     'the subtitle names the setup paper');
  ok(all.some(r => /fictional companies of our own/.test(textOf(r))),
     'the start screen says the setups are ours, not the exam\'s');
  O.simStart('practice', {});
  const P = O.getSIM();
  const first = P.blocks[P.list[0].block];
  ok(first.scn && !first.filler, 'a setup paper opens on a setup block');
  const box = find(BY_ID.simScenario, n => n._cls && n._cls.has('simscnbox'))[0];
  ok(!BY_ID.simScenario.hidden && box && box.open && textOf(BY_ID.simScenario).includes(first.context),
     'its first question shows the briefing, open');
  ok(/ · 1 of \d+$/.test(BY_ID.simBlockLabel.textContent) && !BY_ID.simBlockLabel.hidden,
     'and the block label counts questions within the setup: ' + BY_ID.simBlockLabel.textContent);
  // Setups are our framing, not a scored category: results stay by domain.
  O.simSubmit(true);
  const res = textOf(BY_ID.simResultBody);
  ok(/Percent correct by domain/.test(res) && !/By scenario/.test(res),
     'a setup paper\'s results lead by domain and show no scenario table');
  O.S.simAttempts.pop();
  O.clearSIM();
  O.S.exam = 'CCAR-F';
  O.renderSim();
  ok(!findBtn('Company setups'), 'CCAR-F shows no paper-style switch');
  O.S.simStyle = { 'CCDV-F': 'domain' };
  O.S.exam = 'CCDV-F';
}
/* Phase 6 and 5 of the CCDV-F rework, in the feedback panel: the deciding
   mechanism comes first, a trap is called out where a familiar tiebreaker
   would mislead, and the study-note link opens the exact section. */
{
  const q = O.SIM_QUESTIONS.find(x => x.exam === 'CCDV-F' && x.trap && x.noteRef && x.format === 'single_select');
  const wrongKey = q.options.find(o => o.key !== q.correct).key;
  const fb = O.simFeedback(q, wrongKey, q.options.map(o => o.key));
  ok(fb.children[1] && fb.children[1]._cls.has('simrat') && textOf(fb.children[1]).includes(q.rationale),
     'the rationale, the deciding mechanism, comes straight after the verdict');
  const trap = find(fb, n => n._cls && n._cls.has('simtrap'))[0];
  ok(trap && textOf(trap).includes(q.trap) && /Watch for/.test(textOf(trap)), 'a trap is called out with its own label');
  const link = find(fb, n => n.tag === 'button' && n._cls && n._cls.has('linkbtn'))[0];
  ok(link && link.textContent.startsWith(q.noteRef.h), 'the study-note link names its section: ' + (link && link.textContent));
  if (link) link.onclick();
  ok(ctx.__opened && ctx.__opened.join('|') === ['CCDV-F', q.noteRef.d, q.noteRef.h].join('|'),
     'and clicking it opens that note at that section');
  const noTie = O.SIM_QUESTIONS.find(x => x.exam === 'CCDV-F' && x.tiebreaker === null);
  ok(noTie && !find(O.simFeedback(noTie, null, null), n => n._cls && n._cls.has('simtie')).length,
     'a question with no deciding tiebreaker shows none');
}

/* Phase 7: exam feel. Pace under the clock, the exam's light theme for the
   length of a sitting, and the flag-and-return habit. */
{
  const root = ctx.document.documentElement;
  root.setAttribute('data-theme', 'dark');
  O.S.exam = 'CCDV-F';
  O.S.simPace = true;
  O.S.simLight = true;
  O.clearSIM();
  O.simStart('exam', {});
  ok(root.getAttribute('data-theme') === 'light', 'a sitting switches to the light theme when asked');
  ok(!BY_ID.simPace.hidden && /a question · (on pace|\d+ min (ahead|behind))$/.test(BY_ID.simPace.textContent),
     'pace shows under the clock: ' + BY_ID.simPace.textContent);
  const E = O.getSIM();
  E.flags[E.list[3].q.id] = true;
  O.simReview();
  ok(!BY_ID.simFirstFlag.hidden, 'the review screen offers to go to the first flagged question');
  BY_ID.simFirstFlag.onclick();
  ok(O.getSIM().i === 3, 'which jumps straight to it');
  O.simSubmit(true);
  ok(root.getAttribute('data-theme') === 'dark', 'and the reader\'s own theme comes back when the sitting ends');
  O.S.simAttempts.pop();
  O.S.simPace = false;
  O.S.simLight = false;
  O.clearSIM();
  O.simStart('exam', {});
  ok(BY_ID.simPace.hidden && root.getAttribute('data-theme') === 'dark', 'with both options off, neither appears');
  O.clearSIM();
}
ok(wheres.includes('Exam Simulation (CCDV-F)'), 'the report form offers the CCDV-F simulation as a location');
O.S.exam = 'CCAR-F';
O.clearSIM();
O.renderSim();
ok(BY_ID.simSub.textContent === 'Scenario blocks, as the real CCAR-F sitting is built',
   'switching back to CCAR-F restores its subtitle');

console.log('');
if (fail) { console.log(fail + ' failure' + (fail === 1 ? '' : 's')); process.exit(1); }
console.log('all simulation UI checks passed');
