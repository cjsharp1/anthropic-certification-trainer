/* Coverage audit: can each question be answered from the notes a learner
   would actually read for that question's domain?

   Three distinct defects:
     MISFILED  - the content IS taught, but under a different domain, so
                 studying the tagged domain never reaches it.
     CARD-ONLY - only a flashcard teaches the term. Cards are recall prompts,
                 not explanations, so a question resting on one has nothing
                 to read before it is asked.
     UNCOVERED - neither a note nor a card for this exam teaches the term.

   Both pools are audited: the drill bank (QUESTIONS) and the exam-simulation
   bank (SIM_QUESTIONS), which is larger and was once left out entirely —
   the file list here was hard-coded and stopped at data-questions-5.js, so
   most questions and the whole CCDV-P note file were never checked.

   Only high-confidence technical terms are probed: real identifiers
   (snake_case, --flags, dotted paths), <code> spans, and a curated list of
   domain proper nouns. Ordinary prose is deliberately ignored, because a
   question may legitimately paraphrase. The output is a review worklist. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = require('./paths');
const dir = process.argv[2] || P.ROOT;
const ctx = { console, structuredClone };
vm.createContext(ctx);
// Every data file app/index.html registers, so a new bank is audited the
// day it ships rather than when someone remembers to add it here.
const src = P.dataScripts().map(f => fs.readFileSync(P.resolve(f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__o={QUESTIONS,SIM_QUESTIONS,EXAMS,EXAM_ORDER,NOTES,CARDS};';
vm.runInContext(src, ctx, {filename:'bundle.js'});
const { QUESTIONS, SIM_QUESTIONS, EXAMS, EXAM_ORDER, NOTES, CARDS } = ctx.__o;

function noteText(n) {
  const out = [n.big || ''];
  const walk = p => {
    if (!p) return;
    if (typeof p === 'string') { out.push(p); return; }
    if (p.table) p.table.forEach(r => out.push(r.join(' ')));
    if (p.list) p.list.forEach(x => out.push(x));
    if (p.key) out.push(p.key);
    if (p.warn) out.push(p.warn);
    if (p.exam) out.push(p.exam);
    if (p.why) out.push((p.why.q||'') + ' ' + (p.why.a||p.why));
    if (p.fig) out.push(p.fig.cap || '');
  };
  (n.sections||[]).forEach(s => { out.push(s.h); if (s.scope) out.push(s.scope); (s.body||[]).forEach(walk); });
  (n.confusions||[]).forEach(c => out.push(c.a+' '+c.b+' '+c.split));
  (n.checks||[]).forEach(c => out.push(c.q+' '+c.a));
  return out.join(' ');
}
const strip = s => String(s).replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
                            .replace(/&[a-z]+;/g,' ').toLowerCase().replace(/\s+/g,' ');
// Notes and cards are indexed apart: a term found only on a card is still
// a gap in the reading, just a smaller one than a term found nowhere.
const NOTEIDX = {}, CARDIDX = {};
NOTES.forEach(n => { const k=n.exam+'/'+n.d; NOTEIDX[k]=(NOTEIDX[k]||'')+' '+strip(noteText(n)); });
CARDS.forEach(c => { const k=c.exam+'/'+c.d; CARDIDX[k]=(CARDIDX[k]||'')+' '+strip(c.f+' '+c.b); });
const EXAMTEXT = {}, EXAMCARDS = {};
Object.keys(NOTEIDX).forEach(k => { const e=k.split('/')[0]; EXAMTEXT[e]=(EXAMTEXT[e]||'')+' '+NOTEIDX[k]; });
Object.keys(CARDIDX).forEach(k => { const e=k.split('/')[0]; EXAMCARDS[e]=(EXAMCARDS[e]||'')+' '+CARDIDX[k]; });

/* Proper nouns worth checking: product, protocol and feature names. */
const NOUNS = ['plan mode','bedrock','vertex','mcp','message batches','batches api','files api',
  'citations','computer use','prompt caching','extended thinking','interleaved thinking',
  'subagent','subagents','hooks','slash command','skills','output styles','headless',
  'claude code','agent sdk','workbench','console','rate limit','token bucket','streaming',
  'sse','pdf support','vision','system prompt','stop sequence','temperature','top_p',
  'tool choice','parallel tool','fork_session','checkpoint','devcontainer','github actions',
  'pre-commit','guardrail','eval','evals','golden set','llm-as-judge','rubric','a/b test',
  'canary','rollback','observability','tracing','span','pii','redaction','rbac','sso',
  'audit log','data retention','zdr','trust center','soc 2','gdpr','hipaa','baa'];

function terms(s) {
  const raw = String(s);
  const low = strip(raw);
  const found = new Set();
  // real identifiers only: snake_case, --flags, dotted.paths, CamelCase
  (raw.match(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g)||[]).forEach(x=>found.add(x.toLowerCase()));
  (raw.match(/(?:^|[\s("'`])(--[a-z][a-z0-9-]{3,})/g)||[]).forEach(x=>found.add(x.trim().replace(/^[("'`]/,'').toLowerCase()));
  (raw.match(/\b[a-z]+\.[a-z]{2,}(?:\.[a-z]{2,})*\b/g)||[]).forEach(x=>found.add(x.toLowerCase()));
  (raw.match(/\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b/g)||[]).forEach(x=>found.add(x.toLowerCase()));
  // explicit <code> spans
  (raw.match(/<code>([\s\S]*?)<\/code>/g)||[]).forEach(x=>{
    const v=strip(x).trim(); if(v && v.length>2 && v.split(' ').length<=3) found.add(v);
  });
  NOUNS.forEach(n => { if (low.includes(n)) found.add(n); });
  return [...found].filter(t => t.length>3 && !/^(https?|www|e\.g|i\.e)/.test(t));
}

/* One probe per question per exam it counts toward. A drill question names
   its domain once and maps the others through `also`; a sim question lists
   every domain it touches, and is covered if any of their notes teaches it. */
const probes = [];
for (const q of QUESTIONS) {
  const exams = Array.isArray(q.exam)?q.exam:[q.exam];
  const a = Array.isArray(q.a)?q.a:[q.a];
  const text = [q.q, a.map(i=>q.opts[i]).join(' '), q.why].join(' ');
  for (const e of exams) {
    const dom = exams[0]===e ? q.d : (q.also && q.also[e]);
    if (dom) probes.push({ id:q.id, exam:e, doms:[dom], text });
  }
}
for (const q of (SIM_QUESTIONS || [])) {
  const keys = [].concat(q.correct);
  const right = q.options.filter(o => keys.includes(o.key)).map(o => o.text).join(' ');
  probes.push({ id:q.id, exam:q.exam, doms:q.domains || [], text:[q.stem, right, q.rationale||''].join(' ') });
}

const rows = [];
for (const p of probes) {
  const ts = terms(p.text);
  if (!ts.length || !p.doms.length) continue;
  const e = p.exam, keys = p.doms.map(d => e+'/'+d);
  const own = keys.map(k => NOTEIDX[k]||'').join(' ');
  const missing = ts.filter(t => !own.includes(t));
  if (!missing.length) continue;
  const elsewhere = {};
  for (const t of missing)
    for (const k of Object.keys(NOTEIDX))
      if (!keys.includes(k) && k.startsWith(e+'/') && NOTEIDX[k].includes(t))
        (elsewhere[k]=elsewhere[k]||[]).push(t);
  const best = Object.entries(elsewhere).sort((x,y)=>y[1].length-x[1].length)[0];
  const unread = missing.filter(t => !(EXAMTEXT[e]||'').includes(t));
  const nowhere = unread.filter(t => !(EXAMCARDS[e]||'').includes(t));
  rows.push({ id:p.id, exam:e, dom:p.doms[0], missing, unread, nowhere,
    verdict: nowhere.length ? 'UNCOVERED' : unread.length ? 'CARD-ONLY' : 'MISFILED',
    where: best ? best[0]+' ('+best[1].slice(0,4).join(', ')+')' : '' });
}
const dn = k => { const [e,i]=k.split('/'); const x=EXAMS[e].domains.find(y=>y.id===i); return x?'D'+x.num:i; };
const mis = rows.filter(r=>r.verdict==='MISFILED');
const card = rows.filter(r=>r.verdict==='CARD-ONLY');
const unc = rows.filter(r=>r.verdict==='UNCOVERED').sort((a,b)=>b.nowhere.length-a.nowhere.length);
console.log('Audited', QUESTIONS.length, 'drill and', (SIM_QUESTIONS||[]).length, 'sim questions |', rows.length, 'flagged');
console.log('\n=== MISFILED: taught, but in another domain of the same exam ===');
mis.forEach(r=>console.log(`  ${r.id.padEnd(12)} ${r.exam} ${dn(r.exam+'/'+r.dom).padEnd(3)} -> ${r.where}`));
console.log('\n=== CARD-ONLY: on a flashcard, but in no note for this exam ===');
card.forEach(r=>console.log(`  ${r.id.padEnd(12)} ${r.exam} ${dn(r.exam+'/'+r.dom).padEnd(3)} ${r.unread.join(', ')}`));
console.log('\n=== UNCOVERED: term appears in NO note or card for this exam ===');
unc.forEach(r=>console.log(`  ${r.id.padEnd(12)} ${r.exam} ${dn(r.exam+'/'+r.dom).padEnd(3)} ${r.nowhere.join(', ')}`));
console.log('\nMisfiled:', mis.length, '| Card-only:', card.length, '| Uncovered:', unc.length);
