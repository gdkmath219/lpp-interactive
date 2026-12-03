/*
 * Application shell: routing, navigation, progress tracking, widget mounting.
 */
(function (root) {
  'use strict';
  const LPP = root.LPP, Data = root.LPPData, Lessons = root.LPPLessons;
  const KEY = 'lpp-progress-v1';

  /* ---------- progress ---------- */
  function progress() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY)) || {};
      return { lessons: p.lessons || {}, quiz: p.quiz || {}, solved: p.solved || {}, visited: p.visited || {} };
    } catch (e) { return { lessons: {}, quiz: {}, solved: {}, visited: {} }; }
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* storage unavailable */ } renderProgress(); }
  const ctx = {
    progress,
    record(id, st) { const p = progress(); if (p.quiz[id] !== 'correct') p.quiz[id] = st; save(p); },
    markSolved(id) { const p = progress(); if (!p.solved[id]) { p.solved[id] = true; save(p); } },
    completeLesson(id) { const p = progress(); p.lessons[id] = true; save(p); }
  };

  /* ---------- layout ---------- */
  const $ = s => document.querySelector(s);
  const main = () => $('#main');

  function nav() {
    const p = progress();
    $('#nav').innerHTML =
      '<a href="#home" data-r="home"><span class="n">⌂</span> Home</a>' +
      '<div class="nav-sec">Lessons</div>' +
      Lessons.map((l, i) => '<a href="#lesson/' + l.id + '" data-r="lesson/' + l.id + '"><span class="n' + (p.lessons[l.id] ? ' done' : '') + '">' + (p.lessons[l.id] ? '✓' : i + 1) + '</span> ' + l.short + '</a>').join('') +
      '<div class="nav-sec">Practise & revise</div>' +
      '<a href="#solve/ex1" data-r="solve"><span class="n">▶</span> Animated solver</a>' +
      '<a href="#playground" data-r="playground"><span class="n">✎</span> Graph playground</a>' +
      '<a href="#practice" data-r="practice"><span class="n">?</span> Practice & quiz</a>' +
      '<a href="#exam" data-r="exam"><span class="n">★</span> Exam preparation</a>';
    highlightNav();
  }
  function highlightNav() {
    const r = location.hash.slice(1) || 'home';
    document.querySelectorAll('#nav a').forEach(a => {
      const k = a.dataset.r;
      a.classList.toggle('active', r === k || (k === 'solve' && r.startsWith('solve/')) || (k === 'exam' && r.startsWith('exam')));
    });
  }
  function renderProgress() {
    const p = progress();
    const lessonsDone = Lessons.filter(l => p.lessons[l.id]).length;
    const bank = root.LPPPractice.BANK;
    const q = bank.filter(x => p.quiz[x.id] === 'correct').length;
    const solved = Object.keys(p.solved).length;
    const pct = Math.round(100 * (lessonsDone / Lessons.length * 0.5 + q / bank.length * 0.35 + Math.min(1, solved / 12) * 0.15));
    $('#progress').innerHTML = '<div class="pbar"><i style="width:' + pct + '%"></i></div><div class="ptext">' + pct + '% · ' + lessonsDone + '/' + Lessons.length + ' lessons · ' + q + '/' + bank.length + ' questions</div>';
    nav();
  }

  function mountWidgets(container) {
    container.querySelectorAll('.widget').forEach(w => {
      const name = w.dataset.w;
      try {
        if (name === 'quiz') root.LPPPractice.mount(w, w.dataset.ids.split(','), ctx);
        else root.LPPWidgets[name](w, w.dataset, ctx);
      } catch (err) {
        console.error(err);
        w.innerHTML = '<div class="bad">Could not load this widget: ' + err.message + '</div>';
      }
    });
  }

  function page(html) {
    root.StepPlayer && root.StepPlayer.stopAll && root.StepPlayer.stopAll();
    const m = main();
    m.innerHTML = '<div class="page">' + html + '</div>';
    m.firstChild.classList.add('page-enter');
    window.scrollTo(0, 0);
    m.scrollTop = 0;
    document.body.classList.remove('nav-open');
    return m.firstChild;
  }

  /* ---------- pages ---------- */
  function home() {
    const p = progress();
    const pg = page(`
<section class="hero">
  <div>
    <div class="badge">Class 12 Mathematics · Chapter 12</div>
    <h1>Linear Programming,<br><span class="accent">seen and understood.</span></h1>
    <p>Watch every graph being constructed, step by step. Drag, click and change constraints to see why the answer is what it is — then practise until you can do it yourself.</p>
    <div class="btn-row"><a class="btn big" href="#lesson/intro">Start learning →</a><a class="btn ghost big" href="#solve/ex1">Watch a solution</a></div>
  </div>
  <div class="hero-graph"></div>
</section>
<h2>Your learning path</h2>
<div class="path">${Lessons.map((l, i) => '<a class="path-step' + (p.lessons[l.id] ? ' done' : '') + '" href="#lesson/' + l.id + '"><span class="pn">' + (p.lessons[l.id] ? '✓' : i + 1) + '</span><span>' + l.title + '</span></a>').join('')}</div>
<div class="tiles">
  <a class="tile" href="#playground"><h3>✎ Graph playground</h3><p>Type any constraints, slide the constants and watch the region, corners and optimum update live.</p></a>
  <a class="tile" href="#practice"><h3>? Practice & quiz</h3><p>${root.LPPPractice.BANK.length} questions — easy, medium and hard — with hints, retries and full solutions.</p></a>
  <a class="tile" href="#exam"><h3>★ Exam preparation</h3><p>Formulas, method, question patterns, mistakes and board-style model answers.</p></a>
</div>
<p class="muted small source-note">Content follows NCERT Class XII Mathematics, Chapter 12 “Linear Programming” (Examples 1–11, Exercises 12.1, 12.2 and Miscellaneous Exercise).</p>`);
    const g = new root.LPPGraph(pg.querySelector('.hero-graph'), { height: 340, toolbar: false });
    const pr = Data.get('dealer');
    g.setProblem(pr);
    const seq = [
      { lines: [0], shades: [0] }, { lines: [0, 1], shades: [0, 1] },
      { lines: [0, 1], feasible: true, wash: true }, { lines: [0, 1], feasible: true, corners: true },
      { lines: [0, 1], feasible: true, corners: true, cornerZ: true, highlight: 'max', iso: { k: 6250 } }
    ];
    let k = 0;
    const tick = () => {
      if (!document.body.contains(g.wrap)) return;
      if (k === 0) g.prevKeys = new Set();
      g.setState(seq[k], true);
      k = (k + 1) % seq.length;
      setTimeout(tick, k === 0 ? 4500 : 1800);
    };
    tick();
  }

  function lesson(id) {
    const i = Lessons.findIndex(l => l.id === id);
    if (i < 0) return home();
    const l = Lessons[i], prev = Lessons[i - 1], next = Lessons[i + 1];
    const p = progress();
    p.visited[id] = true; save(p);
    const pg = page('<div class="lesson-head"><span class="badge">Lesson ' + (i + 1) + ' of ' + Lessons.length + '</span><h2>' + l.title + '</h2></div>' +
      '<article class="lesson">' + l.html + '</article>' +
      '<div class="lesson-foot">' +
      (prev ? '<a class="btn ghost" href="#lesson/' + prev.id + '">← ' + prev.short + '</a>' : '<span></span>') +
      '<button type="button" class="btn ' + (p.lessons[id] ? 'ghost' : '') + '" data-a="done">' + (p.lessons[id] ? '✓ Completed' : 'Mark lesson complete') + '</button>' +
      (next ? '<a class="btn" href="#lesson/' + next.id + '" data-a="next">' + next.short + ' →</a>' : '<a class="btn" href="#practice" data-a="next">Practice →</a>') + '</div>');
    mountWidgets(pg);
    pg.querySelector('[data-a=done]').onclick = e => { ctx.completeLesson(id); e.target.textContent = '✓ Completed'; e.target.classList.add('ghost'); };
    pg.querySelector('[data-a=next]').addEventListener('click', () => ctx.completeLesson(id));
  }

  function solve(id) {
    const d = Data.def(id) || Data.def('ex1');
    const pg = page('<div class="lesson-head"><span class="badge">Animated solver</span><h2>' + d.source + ' — ' + d.title + '</h2></div>' +
      '<div class="pick-bar"><label>Problem: <select>' + Data.all().map(x => '<option value="' + x.id + '"' + (x.id === d.id ? ' selected' : '') + '>' + x.source + ' — ' + x.title + '</option>').join('') + '</select></label>' +
      '<a class="btn ghost" href="#exam/' + d.id + '">Exam write-up</a></div><div class="solver-host"></div>');
    new root.StepPlayer(pg.querySelector('.solver-host'), Data.get(d.id), { onComplete: p => ctx.markSolved(p.id) });
    pg.querySelector('select').addEventListener('change', e => { location.hash = '#solve/' + e.target.value; });
  }

  function playground() {
    const pg = page('<div class="lesson-head"><span class="badge">Interactive</span><h2>Graph playground</h2></div>' +
      '<p class="lead">Build any two-variable LPP. Edit coefficients, slide constants, add constraints by typing them, and see the feasible region, corner points and optimum update instantly. Click corners to inspect them.</p>' +
      '<div class="widget" data-w="playground" data-p="ex1"></div>');
    mountWidgets(pg);
  }

  function practice() {
    const pg = page('<div class="lesson-head"><span class="badge">Assessment</span><h2>Practice & quiz</h2></div>' +
      '<p class="lead">Multiple choice, objective functions, constraints from words, shaded regions, corner points, max/min values and partly solved problems. Wrong answers give a hint — try again, or open the full solution.</p><div class="qhost"></div>');
    root.LPPPractice.mountFull(pg.querySelector('.qhost'), ctx);
  }

  function exam(id) {
    const pg = page('<div class="exam-host"></div>');
    if (id) {
      pg.querySelector('.exam-host').innerHTML = '<div class="lesson-head"><span class="badge">Model answer</span><h2>Board-exam write-up</h2><a class="btn ghost" href="#exam">← Exam preparation</a></div><div class="model-answer"></div>';
      root.LPPExam.modelAnswer(pg.querySelector('.model-answer'), id);
    } else root.LPPExam.render(pg.querySelector('.exam-host'));
  }

  function route() {
    const h = location.hash.slice(1) || 'home';
    const [r, arg] = h.split('/');
    if (r === 'lesson') lesson(arg);
    else if (r === 'solve') solve(arg);
    else if (r === 'playground') playground();
    else if (r === 'practice') practice();
    else if (r === 'exam') exam(arg);
    else home();
    highlightNav();
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('#menu').onclick = () => document.body.classList.toggle('nav-open');
    $('#scrim').onclick = () => document.body.classList.remove('nav-open');
    $('#reset-progress').onclick = () => { if (confirm('Clear all progress?')) { localStorage.removeItem(KEY); renderProgress(); route(); } };
    renderProgress();
    route();
  });
  window.addEventListener('hashchange', route);
  root.LPPApp = { progress, ctx };
})(window);
