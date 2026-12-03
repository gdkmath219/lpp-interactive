/*
 * Practice & assessment: question bank + interactive question cards with
 * immediate feedback, hints, retries and full solutions.
 */
(function (root) {
  'use strict';
  const LPP = root.LPP, E = root.LPPExplain, Data = root.LPPData;

  /* type: mcq | numeric | region | corner | table */
  const BANK = [
    /* ---------- easy ---------- */
    { id: 'q-def', level: 'easy', topic: 'Introduction', type: 'mcq',
      q: 'In a linear programming problem, the objective function is always',
      options: ['a quadratic function', 'a linear function', 'a constant', 'an inequality'], answer: 1,
      hint: 'Think about what the word “linear” in LPP refers to.',
      explain: 'Z = ax + by is a linear function of the decision variables.' },
    { id: 'q-nonneg', level: 'easy', topic: 'Constraints', type: 'mcq',
      q: 'The conditions x ≥ 0, y ≥ 0 in an LPP are called',
      options: ['objective conditions', 'non-negative restrictions', 'optimal conditions', 'corner conditions'], answer: 1,
      hint: 'They say the variables cannot be negative.',
      explain: 'x ≥ 0, y ≥ 0 are the non-negative restrictions (non-negativity constraints).' },
    { id: 'q-obj1', level: 'easy', topic: 'Objective function', type: 'mcq',
      q: 'A dealer earns ₹250 on each table (x) and ₹75 on each chair (y). The objective function is',
      options: ['Z = 2500x + 500y', 'Z = 250x + 75y', 'Z = x + y', 'Z = 75x + 250y'], answer: 1,
      hint: 'The objective is the total <i>profit</i>, not the cost.',
      explain: 'Profit = 250 per table × x + 75 per chair × y, so Z = 250x + 75y.' },
    { id: 'q-con1', level: 'easy', topic: 'Constraints', type: 'mcq',
      q: '“He has storage space for <b>at most</b> 60 pieces” (x tables, y chairs) becomes',
      options: ['x + y ≥ 60', 'x + y = 60', 'x + y ≤ 60', 'x − y ≤ 60'], answer: 2,
      hint: '“At most” means “not more than”.',
      explain: 'Total pieces x + y cannot exceed 60: x + y ≤ 60.' },
    { id: 'q-con2', level: 'easy', topic: 'Constraints', type: 'mcq',
      q: 'Food I has 2 units/kg and Food II has 1 unit/kg of vitamin A. The mixture must contain <b>at least</b> 8 units. With x kg of Food I and y kg of Food II:',
      options: ['2x + y ≤ 8', 'x + 2y ≥ 8', '2x + y ≥ 8', '2x + y = 8'], answer: 2,
      hint: 'Multiply the content per kg by the number of kg, then use the sign for “at least”.',
      explain: 'Vitamin A supplied = 2x + y, and it must be at least 8: 2x + y ≥ 8.' },
    { id: 'q-convex', level: 'easy', topic: 'Feasible region', type: 'mcq',
      q: 'The feasible region of a linear programming problem is always',
      options: ['a circle', 'a convex region', 'a triangle', 'unbounded'], answer: 1,
      hint: 'It is the intersection of half-planes.',
      explain: 'An intersection of half-planes is always convex (it may be bounded or unbounded).' },
    { id: 'q-thm', level: 'easy', topic: 'Corner point method', type: 'mcq',
      q: 'If an LPP has an optimal value, it occurs at',
      options: ['the origin only', 'the centre of the feasible region', 'a corner point of the feasible region', 'any point outside the region'], answer: 2,
      hint: 'Recall Theorem 1.',
      explain: 'Theorem 1: the optimal value, if it exists, occurs at a corner point (vertex) of the feasible region.' },
    { id: 'q-feas', level: 'easy', topic: 'Feasible region', type: 'mcq',
      q: 'Which point is a feasible solution of x + y ≤ 50, 3x + y ≤ 90, x, y ≥ 0?',
      options: ['(30, 25)', '(40, 5)', '(20, 30)', '(10, 45)'], answer: 2,
      hint: 'Substitute each point into BOTH inequalities.',
      explain: '(20, 30): 20 + 30 = 50 ≤ 50 ✓ and 60 + 30 = 90 ≤ 90 ✓. The others break at least one constraint.' },
    { id: 'q-region1', level: 'easy', topic: 'Shaded region', type: 'region',
      q: 'Which graph shows the feasible region of <b>x + y ≤ 4, x ≥ 0, y ≥ 0</b>?',
      cons: ['x + y <= 4'],
      hint: 'Test (0, 0): 0 ≤ 4 is true, so the region contains the origin.',
      explain: 'The triangle with vertices (0, 0), (4, 0), (0, 4).' },
    { id: 'q-n1', level: 'easy', topic: 'Max / Min', type: 'numeric', problem: 'e1-1',
      q: 'Ex 12.1 Q1: Maximise Z = 3x + 4y subject to x + y ≤ 4, x, y ≥ 0. Maximum value of Z =',
      answers: [{ label: 'Z<sub>max</sub>', value: 16 }],
      hint: 'Corner points are (0, 0), (4, 0), (0, 4).',
      explain: 'Z(0,0) = 0, Z(4,0) = 12, Z(0,4) = 16 ⇒ maximum 16 at (0, 4).' },

    /* ---------- medium ---------- */
    { id: 'q-obj2', level: 'medium', topic: 'Objective function', type: 'mcq',
      q: 'Model A needs 9 h fabricating and gives ₹8000 profit; Model B needs 12 h and gives ₹12000. To maximise profit, the objective function is',
      options: ['Z = 9x + 12y', 'Z = 8000x + 12000y', 'Z = 12000x + 8000y', 'Z = 180x + 30y'], answer: 1,
      hint: 'The hours go into the constraints; the profits go into Z.',
      explain: 'Z = 8000x + 12000y (Example 8).' },
    { id: 'q-con3', level: 'medium', topic: 'Constraints', type: 'mcq',
      q: 'Machine I: item M needs 1 h, item N needs 2 h; Machine I can run for at most 12 h a day. The constraint is',
      options: ['2x + y ≤ 12', 'x + 2y ≥ 12', 'x + 2y ≤ 12', 'x + y ≤ 12'], answer: 2,
      hint: 'Total hours on Machine I = (hours per M)·x + (hours per N)·y.',
      explain: '1·x + 2·y ≤ 12 (Example 10, constraint on Machine I).' },
    { id: 'q-con4', level: 'medium', topic: 'Constraints', type: 'mcq',
      q: '“At least 4 times as many passengers prefer economy (y) as executive (x)” becomes',
      options: ['x ≥ 4y', 'y ≥ 4x', 'y ≤ 4x', 'x + y ≥ 4'], answer: 1,
      hint: 'Economy is the bigger one: economy ≥ 4 × executive.',
      explain: 'y ≥ 4x (Misc Q5).' },
    { id: 'q-int', level: 'medium', topic: 'Corner points', type: 'numeric',
      q: 'Find the corner point where 3x + 4y = 60 and x + 3y = 30 meet (Example 8).',
      answers: [{ label: 'x', value: 12 }, { label: 'y', value: 6 }],
      hint: '(ii) × 3 gives 3x + 9y = 90. Subtract (i).',
      explain: '5y = 30 ⇒ y = 6, then x = 30 − 18 = 12. Corner B(12, 6).' },
    { id: 'q-region2', level: 'medium', topic: 'Shaded region', type: 'region',
      q: 'Which graph shows the feasible region of <b>2x + y ≥ 8, x + 2y ≥ 10, x, y ≥ 0</b> (Example 6)?',
      cons: ['2x + y >= 8', 'x + 2y >= 10'],
      hint: 'For “≥” with a positive constant, the origin is NOT in the region.',
      explain: 'Both regions lie away from the origin; their common part is unbounded with corners (0, 8), (2, 4), (10, 0).' },
    { id: 'q-click1', level: 'medium', topic: 'Max / Min', type: 'corner', problem: 'ex7', kind: 'max',
      q: 'Example 7: click the corner point where Z = 10500x + 9000y is maximum.',
      hint: 'Calculate Z at each corner (click a corner to see its coordinates).',
      explain: 'Z(30, 20) = 3,15,000 + 1,80,000 = 4,95,000 is the largest.' },
    { id: 'q-table1', level: 'medium', topic: 'Corner point method', type: 'table', problem: 'e1-5',
      q: 'Ex 12.1 Q5: Maximise Z = 3x + 2y subject to x + 2y ≤ 10, 3x + y ≤ 15, x, y ≥ 0. Complete the corner point table.',
      hint: 'Substitute each corner into 3x + 2y.',
      explain: 'Largest value 18 at (4, 3).' },
    { id: 'q-n2', level: 'medium', topic: 'Max / Min', type: 'numeric', problem: 'e2-6',
      q: 'Ex 12.2 Q6 (lamps & shades): Maximise Z = 5x + 3y subject to 2x + y ≤ 12, 3x + 2y ≤ 20. Find the maximum profit.',
      answers: [{ label: 'Z<sub>max</sub> (₹)', value: 32 }],
      hint: 'Corners: (0,0), (6,0), (4,4), (0,10).',
      explain: 'Z = 0, 30, 32, 30 ⇒ ₹32 at (4, 4).' },
    { id: 'q-n3', level: 'medium', topic: 'Max / Min', type: 'numeric', problem: 'e1-2',
      q: 'Ex 12.1 Q2: Minimise Z = −3x + 4y subject to x + 2y ≤ 8, 3x + 2y ≤ 12, x, y ≥ 0. Minimum value =',
      answers: [{ label: 'Z<sub>min</sub>', value: -12 }],
      hint: 'Negative coefficients are allowed in Z — evaluate carefully at (4, 0).',
      explain: 'Corners (0,0), (4,0), (2,3), (0,4) give 0, −12, 6, 16 ⇒ minimum −12 at (4, 0).' },
    { id: 'q-multi', level: 'medium', topic: 'Max / Min', type: 'mcq',
      q: 'In Example 3, Z = 3x + 9y equals 180 at both C(15, 15) and D(0, 20), and this is the largest corner value. Then',
      options: ['the problem has no maximum', 'only C is optimal', 'every point on segment CD gives the maximum 180', 'the maximum is 360'], answer: 2,
      hint: 'Two corners with the same optimal value…',
      explain: 'Multiple optimal solutions: every point of the segment CD gives Z = 180.' },
    { id: 'q-click2', level: 'medium', topic: 'Max / Min', type: 'corner', problem: 'ex2', kind: 'min',
      q: 'Example 2: click the corner where Z = 200x + 500y is minimum.',
      hint: 'Corners are (0, 5), (4, 3), (0, 6).',
      explain: 'Z(4, 3) = 800 + 1500 = 2300 is the smallest.' },
    { id: 'q-n4', level: 'medium', topic: 'Applications', type: 'numeric', problem: 'm-3',
      q: 'Misc Q3: Minimise Z = 16x + 20y subject to x + 2y ≥ 10, x + y ≥ 6, 3x + y ≥ 8, x, y ≥ 0. Least cost =',
      answers: [{ label: 'Z<sub>min</sub> (₹)', value: 112 }],
      hint: 'Corners: (0, 8), (1, 5), (2, 4), (10, 0). The region is unbounded — check the half-plane 16x + 20y < m.',
      explain: 'Values 160, 116, 112, 160 ⇒ ₹112 at (2, 4); 4x + 5y < 28 has no common point with the region.' },
    { id: 'q-region3', level: 'medium', topic: 'Shaded region', type: 'region',
      q: 'Which graph shows <b>x + 3y ≤ 60, x + y ≥ 10, x ≤ y, x, y ≥ 0</b> (Example 3)?',
      cons: ['x + 3y <= 60', 'x + y >= 10', 'x <= y'],
      hint: 'x ≤ y means points on or above the line y = x.',
      explain: 'The quadrilateral A(0,10) B(5,5) C(15,15) D(0,20).' },

    /* ---------- hard ---------- */
    { id: 'q-pq', level: 'hard', topic: 'Corner point method', type: 'mcq',
      q: 'Ex 12.2 Q11: Corner points of 2x + y ≤ 10, x + 3y ≤ 15, x, y ≥ 0 are (0,0), (5,0), (3,4), (0,5). For Z = px + qy (p, q > 0), the maximum occurs at both (3, 4) and (0, 5) when',
      options: ['p = q', 'p = 2q', 'p = 3q', 'q = 3p'], answer: 3,
      hint: 'Set Z(3, 4) = Z(0, 5).',
      explain: '3p + 4q = 5q ⇒ q = 3p (Z is then parallel to the edge x + 3y = 15).' },
    { id: 'q-unb1', level: 'hard', topic: 'Unbounded region', type: 'mcq',
      q: 'Example 4: Z = −50x + 20y on an unbounded region; the smallest corner value is −300 at (6, 0). The minimum of Z is',
      options: ['−300', '−50', '0', 'does not exist'], answer: 3,
      hint: 'Check whether −50x + 20y < −300 has points in common with the feasible region.',
      explain: 'The open half-plane −5x + 2y < −30 meets the region, so Z has no minimum.' },
    { id: 'q-unb2', level: 'hard', topic: 'Unbounded region', type: 'mcq',
      q: 'For an unbounded feasible region, the smallest corner value m is the minimum of Z = ax + by if',
      options: ['m is negative', 'the half-plane ax + by < m has no point in common with the region', 'the half-plane ax + by > m has no point in common with the region', 'the region contains the origin'], answer: 1,
      hint: 'If some feasible point gives a value below m, then m is not the minimum.',
      explain: 'Corner point method, step 3(ii)(b).' },
    { id: 'q-unb3', level: 'hard', topic: 'Unbounded region', type: 'mcq',
      q: 'Ex 12.1 Q9: Maximise Z = −x + 2y subject to x ≥ 3, x + y ≥ 5, x + 2y ≥ 6, y ≥ 0. The answer is',
      options: ['Z<sub>max</sub> = 1 at (3, 2)', 'Z<sub>max</sub> = −6 at (6, 0)', 'Z has no maximum value', 'Z<sub>max</sub> = 4 at (4, 1)'], answer: 2,
      hint: 'Move upward along x = 3: what happens to Z?',
      explain: 'Largest corner value is 1 at (3, 2), but −x + 2y > 1 meets the unbounded region, so no maximum.' },
    { id: 'q-inf', level: 'hard', topic: 'Feasible region', type: 'mcq',
      q: 'Ex 12.1 Q10: Maximise Z = x + y subject to x − y ≤ −1, −x + y ≤ 0, x, y ≥ 0. Then',
      options: ['Z<sub>max</sub> = 1', 'Z has no maximum because the region is unbounded', 'there is no feasible region', 'Z<sub>max</sub> = 0'], answer: 2,
      hint: 'The first says y ≥ x + 1, the second says y ≤ x.',
      explain: 'y ≥ x + 1 and y ≤ x can never hold together — no feasible region.' },
    { id: 'q-frac', level: 'hard', topic: 'Corner points', type: 'numeric', problem: 'e1-3',
      q: 'Ex 12.1 Q3: Find the corner where 3x + 5y = 15 and 5x + 2y = 10 meet, and the maximum of Z = 5x + 3y. (Fractions like 20/19 are accepted.)',
      answers: [{ label: 'x', value: 20 / 19 }, { label: 'y', value: 45 / 19 }, { label: 'Z<sub>max</sub>', value: 235 / 19 }],
      hint: '(i) × 2 − (ii) × 5 eliminates y.',
      explain: '−19x = −20 ⇒ x = 20/19, y = 45/19; Z = 100/19 + 135/19 = 235/19.' },
    { id: 'q-n5', level: 'hard', topic: 'Applications', type: 'numeric', problem: 'm-6',
      q: 'Misc Q6 (godowns): Minimise Z = 2.5x + 1.5y + 410 subject to x + y ≤ 100, x ≤ 60, y ≤ 50, x + y ≥ 60, x, y ≥ 0. Minimum cost =',
      answers: [{ label: 'Z<sub>min</sub> (₹)', value: 510 }],
      hint: 'Corners: (60, 0), (60, 40), (50, 50), (10, 50).',
      explain: 'Values 560, 620, 610, 510 ⇒ ₹510 at (10, 50).' },
    { id: 'q-table2', level: 'hard', topic: 'Applications', type: 'table', problem: 'm-5',
      q: 'Misc Q5 (airline): Maximise Z = 1000x + 600y subject to x + y ≤ 200, x ≥ 20, y ≥ 4x. Complete the table.',
      hint: 'Corners are (20, 80), (40, 160), (20, 180).',
      explain: '₹1,36,000 at (40, 160): 40 executive and 160 economy tickets.' },
    { id: 'q-n6', level: 'hard', topic: 'Applications', type: 'numeric', problem: 'e2-9',
      q: 'Ex 12.2 Q9: Minimise Z = 4x + 6y subject to 3x + 6y ≥ 80, 4x + 3y ≥ 100, x, y ≥ 0. Give the optimal point and cost.',
      answers: [{ label: 'x', value: 24 }, { label: 'y', value: 4 / 3 }, { label: 'Z<sub>min</sub> (₹)', value: 104 }],
      hint: 'Solve 3x + 6y = 80 and 4x + 3y = 100.',
      explain: 'Corner (24, 4/3) gives 96 + 8 = 104; other corners give 200 and 320/3 ≈ 106.67.' },
    { id: 'q-click3', level: 'hard', topic: 'Max / Min', type: 'corner', problem: 'e1-8', kind: 'max',
      q: 'Ex 12.1 Q8: click the corner where Z = x + 2y is maximum.',
      hint: 'Calculate Z at (0, 50), (20, 40), (50, 100) and (0, 200).',
      explain: 'Z(0, 200) = 400 is the largest.' }
  ];

  /* ---------- helpers ---------- */
  function parseAnswer(s) {
    const v = LPP.parseNumber(String(s).replace(/[₹,\s]/g, ''));
    return isFinite(v) ? v : NaN;
  }
  function closeEnough(a, b) { return Math.abs(a - b) <= Math.max(0.01, 0.002 * Math.abs(b)); }

  function seeded(str) {
    let h = 2166136261;
    for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296);
  }
  function shuffle(arr, rnd) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }

  /** Correct region + distractors built by flipping inequality signs. */
  function regionOptions(q) {
    const base = q.cons.map(s => LPP.parseConstraint(s));
    const variants = [base.map(c => c.op)];
    const n = base.length;
    for (let mask = 1; mask < (1 << n) && variants.length < 4; mask++) {
      const ops = base.map((c, i) => (mask & (1 << i) ? LPP.FLIP[c.op] : c.op));
      const cons = base.map((c, i) => Object.assign({}, c, { op: ops[i] })).concat(LPP.nonNegativity());
      if (LPP.vertices(cons).length) variants.push(ops);
    }
    if (variants.length < 4) variants.push('no-nonneg');
    const opts = variants.slice(0, 4).map((v, k) => ({ ops: v, correct: k === 0 }));
    return shuffle(opts, seeded(q.id));
  }

  /* ---------- rendering one question ---------- */
  function card(q, ctx) {
    const box = document.createElement('div');
    box.className = 'qcard';
    box.dataset.level = q.level;
    box.innerHTML = '<div class="qhead"><span class="lvl ' + q.level + '">' + q.level + '</span><span class="topic">' + q.topic + '</span><span class="qstate"></span></div>' +
      '<div class="qtext">' + q.q + '</div><div class="qbody"></div>' +
      '<div class="qactions"><button type="button" class="btn" data-a="check">Check answer</button><button type="button" class="btn ghost" data-a="hint">Hint</button><button type="button" class="btn ghost" data-a="sol">Show full solution</button></div>' +
      '<div class="feedback" aria-live="polite"></div><div class="solution hidden"></div>';
    const body = box.querySelector('.qbody'), fb = box.querySelector('.feedback');
    let selected = null, getAnswer = null, checkFn = null;
    const done = st => {
      const p = ctx.progress();
      box.querySelector('.qstate').textContent = st === 'correct' || p.quiz[q.id] === 'correct' ? '✓ solved' : '';
    };

    if (q.type === 'mcq') {
      body.innerHTML = '<div class="options">' + q.options.map((o, i) => '<button type="button" class="opt" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + o + '</button>').join('') + '</div>';
      body.addEventListener('click', e => {
        const b = e.target.closest('.opt'); if (!b) return;
        body.querySelectorAll('.opt').forEach(x => x.classList.remove('sel', 'right', 'wrong'));
        b.classList.add('sel'); selected = +b.dataset.i;
      });
      checkFn = () => {
        if (selected === null) return null;
        const ok = selected === q.answer;
        body.querySelector('.opt.sel').classList.add(ok ? 'right' : 'wrong');
        return ok;
      };
    }

    if (q.type === 'numeric') {
      body.innerHTML = '<div class="num-inputs">' + q.answers.map((a, i) => '<label>' + a.label + ' = <input type="text" inputmode="decimal" data-i="' + i + '" autocomplete="off"></label>').join('') + '</div>';
      checkFn = () => {
        const ins = [...body.querySelectorAll('input')];
        if (ins.some(i => !i.value.trim())) return null;
        let all = true;
        ins.forEach((inp, i) => {
          const ok = closeEnough(parseAnswer(inp.value), q.answers[i].value);
          inp.classList.toggle('right', ok); inp.classList.toggle('wrong', !ok);
          all = all && ok;
        });
        return all;
      };
      body.addEventListener('keydown', e => { if (e.key === 'Enter') box.querySelector('[data-a=check]').click(); });
    }

    if (q.type === 'region') {
      const base = q.cons.map(s => LPP.parseConstraint(s));
      const opts = regionOptions(q);
      const allCons = base.concat(LPP.nonNegativity());
      const pr0 = { constraints: allCons, objective: { p: 0, q: 0, type: 'max' } };
      const view = LPP.autoView(allCons, LPP.analyze(pr0));
      body.innerHTML = '<div class="region-grid">' + opts.map((o, i) => '<button type="button" class="region-opt" data-i="' + i + '"><span class="rlabel">' + String.fromCharCode(65 + i) + '</span><div class="rg"></div></button>').join('') + '</div>';
      body.querySelectorAll('.region-opt').forEach((btn, i) => {
        const o = opts[i];
        let cons;
        if (o.ops === 'no-nonneg') cons = base.slice();
        else cons = base.map((c, k) => Object.assign({}, c, { op: o.ops[k] })).concat(LPP.nonNegativity());
        const g = new root.LPPGraph(btn.querySelector('.rg'), { mini: true, height: 170 });
        g.setProblem({ constraints: cons, objective: { p: 0, q: 0, type: 'max' } }, null, view);
        g.setState({ lines: E.mainIdx(cons), feasible: true }, false);
        btn.onclick = () => { body.querySelectorAll('.region-opt').forEach(x => x.classList.remove('sel', 'right', 'wrong')); btn.classList.add('sel'); selected = i; };
      });
      checkFn = () => {
        if (selected === null) return null;
        const ok = opts[selected].correct;
        body.querySelector('.region-opt.sel').classList.add(ok ? 'right' : 'wrong');
        return ok;
      };
    }

    if (q.type === 'corner') {
      const pr = Data.get(q.problem);
      const an = LPP.analyze(pr);
      body.innerHTML = '<div class="q-graph"></div><div class="small muted">Selected: <b data-o="sel">none</b></div>';
      const g = new root.LPPGraph(body.querySelector('.q-graph'), { height: 320 });
      g.setProblem(pr, an);
      g.setState({ lines: E.mainIdx(pr.constraints), feasible: true, corners: true }, false);
      g.on('corner', p => { selected = p; body.querySelector('[data-o=sel]').textContent = p.label + LPP.fmtPoint(p.x, p.y); });
      checkFn = () => {
        if (!selected) return null;
        return an[q.kind].exists && an[q.kind].points.includes(selected);
      };
    }

    if (q.type === 'table') {
      const pr = Data.get(q.problem);
      const an = LPP.analyze(pr);
      body.innerHTML = '<table class="z-table fill"><tr><th>Corner</th><th>' + LPP.fmtObjective(pr.objective) + '</th></tr>' +
        an.vertices.map((v, i) => '<tr><td>' + LPP.fmtPoint(v.x, v.y) + '</td><td><input type="text" inputmode="decimal" data-i="' + i + '" aria-label="Z at ' + LPP.fmtPoint(v.x, v.y) + '"></td></tr>').join('') +
        '</table><label class="small">Optimal corner: <select data-o="opt"><option value="">choose…</option>' + an.vertices.map((v, i) => '<option value="' + i + '">' + LPP.fmtPoint(v.x, v.y) + '</option>').join('') + '</select></label>';
      const kind = E.kindsOf(pr)[0];
      checkFn = () => {
        const ins = [...body.querySelectorAll('input')];
        const sel = body.querySelector('[data-o=opt]').value;
        if (ins.some(i => !i.value.trim()) || sel === '') return null;
        let all = true;
        ins.forEach((inp, i) => { const ok = closeEnough(parseAnswer(inp.value), an.vertices[i].z); inp.classList.toggle('right', ok); inp.classList.toggle('wrong', !ok); all = all && ok; });
        const okSel = an[kind].points.includes(an.vertices[+sel]);
        body.querySelector('[data-o=opt]').classList.toggle('wrong', !okSel);
        return all && okSel;
      };
    }

    let tries = 0;
    box.querySelector('[data-a=check]').onclick = () => {
      const r = checkFn();
      if (r === null) { fb.className = 'feedback info'; fb.innerHTML = 'Please answer first.'; return; }
      tries++;
      if (r) {
        fb.className = 'feedback correct';
        fb.innerHTML = '<b>✓ Correct!</b> ' + q.explain;
        ctx.record(q.id, 'correct');
      } else {
        fb.className = 'feedback wrong';
        fb.innerHTML = '<b>✗ Not quite.</b> Hint: ' + q.hint + ' <i>Try again' + (tries >= 2 ? ', or open the full solution.' : '.') + '</i>';
        ctx.record(q.id, 'attempted');
      }
      done(r ? 'correct' : '');
    };
    box.querySelector('[data-a=hint]').onclick = () => { fb.className = 'feedback info'; fb.innerHTML = '💡 ' + q.hint; };
    box.querySelector('[data-a=sol]').onclick = () => {
      const s = box.querySelector('.solution');
      if (!s.classList.contains('hidden')) { s.classList.add('hidden'); return; }
      s.classList.remove('hidden');
      let html = '<p>' + q.explain + '</p>';
      if (q.type === 'mcq') html = '<p>Correct option: <b>' + String.fromCharCode(65 + q.answer) + '. ' + q.options[q.answer] + '</b></p>' + html;
      if (q.type === 'numeric') html = '<p>Answer: ' + q.answers.map(a => a.label + ' = <b>' + LPP.fmt(a.value) + '</b>').join(', ') + '</p>' + html;
      if (q.problem) {
        const pr = Data.get(q.problem), an = LPP.analyze(pr);
        html += E.zTable(pr, an) + E.kindsOf(pr).map(k => '<p>' + E.optimumSentence(pr, an, k) + '</p>').join('') + '<a class="btn ghost" href="#solve/' + q.problem + '">▶ Watch the animated solution</a>';
      }
      s.innerHTML = html;
    };
    done();
    return box;
  }

  function mount(host, ids, ctx) {
    const qs = ids ? BANK.filter(q => ids.includes(q.id)) : BANK;
    const list = document.createElement('div');
    list.className = 'qlist';
    qs.forEach(q => list.appendChild(card(q, ctx)));
    host.appendChild(list);
    return list;
  }

  function mountFull(host, ctx) {
    const bar = document.createElement('div');
    bar.className = 'filter-bar';
    bar.innerHTML = '<span>Level:</span>' + ['all', 'easy', 'medium', 'hard'].map((l, i) => '<button type="button" class="chip' + (i ? '' : ' on') + '" data-l="' + l + '">' + l + '</button>').join('') +
      '<span class="score"></span>';
    host.appendChild(bar);
    const list = mount(host, null, ctx);
    const score = () => {
      const p = ctx.progress();
      const c = BANK.filter(q => p.quiz[q.id] === 'correct').length;
      bar.querySelector('.score').innerHTML = 'Score: <b>' + c + ' / ' + BANK.length + '</b>';
    };
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-l]'); if (!b) return;
      bar.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x === b));
      list.querySelectorAll('.qcard').forEach(c => { c.style.display = b.dataset.l === 'all' || c.dataset.level === b.dataset.l ? '' : 'none'; });
    });
    host.addEventListener('click', e => { if (e.target.dataset.a === 'check') setTimeout(score, 0); });
    score();
  }

  root.LPPPractice = { BANK, mount, mountFull, regionOptions };
})(window);
