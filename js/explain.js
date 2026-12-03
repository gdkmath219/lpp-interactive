/*
 * LPPExplain — turns a problem + analysis into teaching text:
 * animation steps, corner-point working, Z tables and board-exam write-ups.
 * Nothing here is hard-coded per problem; everything is derived from the data.
 */
(function (root) {
  'use strict';
  const LPP = root.LPP;
  const G = () => root.LPPGraph;
  const f = LPP.fmt, fx = LPP.fmtExact;

  function niceFloor(x) {
    if (x <= 0) return 1;
    const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    const n = m >= 5 ? 5 : m >= 2 ? 2 : 1;
    return n * Math.pow(10, e);
  }

  const mainIdx = cons => cons.map((c, i) => (c.nonneg ? -1 : i)).filter(i => i >= 0);
  const nnIdx = cons => cons.map((c, i) => (c.nonneg ? i : -1)).filter(i => i >= 0);

  function col(cons, i) { return G() ? G().colorOf(cons, i) : '#333'; }
  function name(cons, i) {
    const c = cons[i];
    if (c.nonneg) return c.a ? 'y-axis (x = 0)' : 'x-axis (y = 0)';
    return G() ? G().lineName(cons, i) : 'L' + (i + 1);
  }
  function tagC(cons, i, text) {
    return '<span class="ctag" style="--c:' + col(cons, i) + '">' + (text || LPP.fmtConstraint(cons[i])) + '</span>';
  }
  function math(s) { return '<span class="m">' + s + '</span>'; }

  /** Two convenient points for plotting the boundary line of c. */
  function linePoints(c, view) {
    const a = c.a, b = c.b, k = c.c;
    const v = view || { xmax: 10, ymax: 10 };
    if (a && b && k) return [{ x: 0, y: LPP.clean(k / b) }, { x: LPP.clean(k / a), y: 0 }];
    if (a && b) {
      let px = b, py = -a;
      if (px < 0) { px = -px; py = -py; }
      const sx = (v.xmax * 0.6) / Math.abs(px), sy = py > 0 ? (v.ymax * 0.6) / Math.abs(py) : Infinity;
      const s = niceFloor(Math.min(sx, sy));
      return [{ x: 0, y: 0 }, { x: LPP.clean(px * s), y: LPP.clean(py * s) }];
    }
    if (!b) { const x0 = LPP.clean(k / a); return [{ x: x0, y: 0 }, { x: x0, y: niceFloor(v.ymax * 0.6) }]; }
    const y0 = LPP.clean(k / b);
    return [{ x: 0, y: y0 }, { x: niceFloor(v.xmax * 0.6), y: y0 }];
  }

  function testPointFor(c) {
    if (Math.abs(c.c) > 1e-12) return { x: 0, y: 0 };
    return c.a ? { x: 1, y: 0 } : { x: 0, y: 1 };
  }

  function substitution(a, b, x, y, r) {
    const parts = [];
    const term = (k, v) => (k === 1 ? '' : k === -1 ? '−' : f(k)) + '(' + fx(v) + ')';
    if (a) parts.push(term(a, x));
    if (b) parts.push(term(b, y));
    let s = parts.join(' + ').replace(/\+ −/g, '− ');
    if (r) s += (r < 0 ? ' − ' : ' + ') + f(Math.abs(r));
    return s || '0';
  }

  function testText(c) {
    const p = testPointFor(c);
    const val = LPP.clean(c.a * p.x + c.b * p.y);
    const ok = LPP.satisfies(c, p.x, p.y);
    const P = LPP.fmtPoint(p.x, p.y);
    const why = (p.x || p.y) ? 'The line passes through the origin, so (0, 0) cannot be used as a test point. Use ' + P + ' instead.<br>' : '';
    return {
      point: p, ok,
      html: why + 'Substitute ' + P + ' in ' + math(LPP.fmtConstraint(c)) + ': ' +
        math(substitution(c.a, c.b, p.x, p.y) + ' = ' + f(val) + ' ' + LPP.OPS[c.op] + ' ' + f(c.c)) +
        ' is <b class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'TRUE' : 'FALSE') + '</b>.<br>' +
        (ok ? '⇒ Shade the half-plane <b>containing</b> ' + P + '.' : '⇒ Shade the half-plane <b>not containing</b> ' + P + ' (the opposite side).')
    };
  }

  function pointsTable(c, view) {
    const pts = linePoints(c, view);
    return '<table class="mini-table"><tr><th>x</th>' + pts.map(p => '<td>' + fx(p.x) + '</td>').join('') +
      '</tr><tr><th>y</th>' + pts.map(p => '<td>' + fx(p.y) + '</td>').join('') + '</tr></table>';
  }

  function lineKind(c) {
    if (!c.b) return 'a vertical line (parallel to the y-axis)';
    if (!c.a) return 'a horizontal line (parallel to the x-axis)';
    if (!c.c) return 'a line through the origin';
    return 'a straight line; its intercepts are easiest to plot';
  }

  /** Worked solution of two simultaneous linear equations. */
  function solveText(c1, c2, p) {
    const e = c => math(LPP.fmtEquation(c));
    const out = [];
    if (c1.nonneg || c2.nonneg) {
      const axis = c1.nonneg ? c1 : c2, other = c1.nonneg ? c2 : c1;
      if (other.nonneg) return 'Both axes meet at the origin O(0, 0).';
      if (axis.a) out.push('On the y-axis put x = 0 in ' + e(other) + ': ' + math(LPP.fmtLinear(0, other.b) + ' = ' + f(other.c)) + ' ⇒ y = ' + fx(p.y) + '.');
      else out.push('On the x-axis put y = 0 in ' + e(other) + ': ' + math(LPP.fmtLinear(other.a, 0) + ' = ' + f(other.c)) + ' ⇒ x = ' + fx(p.x) + '.');
      return out.join('<br>');
    }
    out.push(e(c1) + ' …(i)', e(c2) + ' …(ii)');
    const single = (c, other) => {
      if (!c.b) out.push('From (' + (c === c1 ? 'i' : 'ii') + '): x = ' + fx(p.x) + '. Substitute in (' + (c === c1 ? 'ii' : 'i') + '): ' + math(substitution(other.a, 0, p.x, 0) + ' + ' + (other.b === 1 ? '' : f(other.b)) + 'y = ' + f(other.c)) + ' ⇒ y = ' + fx(p.y) + '.');
      else out.push('From (' + (c === c1 ? 'i' : 'ii') + '): y = ' + fx(p.y) + '. Substitute in (' + (c === c1 ? 'ii' : 'i') + '): ' + math((other.a === 1 ? '' : f(other.a)) + 'x + ' + substitution(0, other.b, 0, p.y) + ' = ' + f(other.c)) + ' ⇒ x = ' + fx(p.x) + '.');
    };
    if (!c1.a || !c1.b) single(c1, c2);
    else if (!c2.a || !c2.b) single(c2, c1);
    else {
      const m1 = Math.abs(c2.b), m2 = Math.abs(c1.b), same = Math.sign(c1.b) === Math.sign(c2.b);
      const A = LPP.clean(c1.a * m1 + (same ? -1 : 1) * c2.a * m2), C = LPP.clean(c1.c * m1 + (same ? -1 : 1) * c2.c * m2);
      const opTxt = (m1 === 1 ? '(i)' : '(i) × ' + f(m1)) + (same ? ' − ' : ' + ') + (m2 === 1 ? '(ii)' : '(ii) × ' + f(m2));
      out.push('Eliminate y: ' + opTxt + ' ⇒ ' + math(f(A) + 'x = ' + f(C)) + ' ⇒ x = ' + fx(p.x) + '.');
      out.push('Substitute in (i): ' + math(substitution(c1.a, 0, p.x, 0) + (c1.b < 0 ? ' − ' : ' + ') + (Math.abs(c1.b) === 1 ? '' : f(Math.abs(c1.b))) + 'y = ' + f(c1.c)) + ' ⇒ y = ' + fx(p.y) + '.');
    }
    return out.join('<br>');
  }

  function cornerPair(v, cons) {
    const ls = v.lines.slice().sort((i, j) => (cons[j].nonneg ? 1 : 0) - (cons[i].nonneg ? 1 : 0));
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
      if (LPP.intersect(cons[ls[i]], cons[ls[j]])) return [ls[i], ls[j]];
    }
    return ls.slice(0, 2);
  }

  function cornerHow(v, cons) {
    const [i, j] = cornerPair(v, cons);
    const head = '<b>' + v.label + LPP.fmtPoint(v.x, v.y) + '</b> — meeting point of ' + name(cons, i) + ' and ' + name(cons, j);
    return '<div class="corner-how">' + head + '<div class="work">' + solveText(cons[i], cons[j], v) + '</div></div>';
  }

  function kindsOf(problem) {
    const t = problem.objective.type;
    return t === 'both' ? ['min', 'max'] : [t || 'max'];
  }

  function zTable(problem, an, opts) {
    opts = opts || {};
    const o = an.objective, kinds = kindsOf(problem);
    const head = '<tr><th>Corner point</th><th>' + LPP.fmtObjective(o) + '</th><th>Value</th>' + (opts.marks === false ? '' : '<th></th>') + '</tr>';
    const rows = an.vertices.map((v, k) => {
      const marks = [];
      kinds.forEach(kind => {
        const r = an[kind];
        const word = kind === 'max' ? 'Maximum' : 'Minimum';
        if (r.exists && r.points.includes(v)) marks.push('<span class="mark ' + kind + '">← ' + word + '</span>');
        if (!r.exists && r.candidatePoints && r.candidatePoints.includes(v)) marks.push('<span class="mark cand">← ' + (kind === 'max' ? 'largest (M)' : 'smallest (m)') + '</span>');
      });
      const val = v => (v < 0 ? '(' + fx(v) + ')' : fx(v));
      const sub = o.text && o.r
        ? o.text.replace(/(\d)\s*x/g, '$1(' + fx(v.x) + ')').replace(/x/g, val(v.x)).replace(/(\d)\s*y/g, '$1(' + fx(v.y) + ')').replace(/y/g, val(v.y))
        : substitution(o.p, o.q, v.x, v.y, o.r);
      const cls = marks.length && opts.highlight !== false ? ' class="hl"' : '';
      return '<tr' + cls + ' style="--d:' + (k * 120) + 'ms"><td>' + v.label + LPP.fmtPoint(v.x, v.y) + '</td><td class="m">' + sub + '</td><td><b>' + f(v.z, { group: true, approx: true }) + '</b></td>' +
        (opts.marks === false ? '' : '<td>' + marks.join(' ') + '</td>') + '</tr>';
    }).join('');
    return '<table class="z-table">' + head + rows + '</table>';
  }

  function regionName(an) { return an.vertices.map(v => v.label).join(''); }

  function optimumSentence(problem, an, kind) {
    const r = an[kind], word = kind === 'max' ? 'maximum' : 'minimum';
    const unit = problem.objective.unit === '₹' ? '₹' : '';
    const val = v => unit + f(v, { group: true, approx: true }) + (problem.objective.unit && unit === '' ? ' ' + problem.objective.unit : '');
    if (!an.feasible) return 'There is no feasible region, so Z has no ' + word + ' value.';
    if (!r.exists) return 'Z has <b>no ' + word + ' value</b>: the region is unbounded and Z can be made as ' + (kind === 'max' ? 'large' : 'small') + ' as we like inside it.';
    const pts = r.points.map(p => '<b>' + p.label + LPP.fmtPoint(p.x, p.y) + '</b>');
    if (r.points.length >= 2) {
      return 'The ' + word + ' value of Z is <b>' + val(r.value) + '</b>, attained at both ' + pts.join(' and ') +
        '. Hence <b>every point on the segment ' + r.points.map(p => p.label).join('') + '</b> gives the same ' + word + ' (multiple optimal solutions).';
    }
    let s = 'The ' + word + ' value of Z is <b>' + val(r.value) + '</b> at ' + pts[0] + '.';
    if (r.alongRay) s += ' (Z is constant along an unbounded edge through this point, so there are infinitely many optimal points.)';
    return s;
  }

  function halfPlaneText(problem, an, kind) {
    const o = an.objective, r = an[kind];
    const M = r.exists ? r.value : r.candidate;
    const dir = kind === 'max' ? '>' : '<';
    const rhs = LPP.clean(M - (o.r || 0));
    const s = LPP.simplify(o.p, o.q, rhs);
    const ineq = LPP.fmtLinear(o.p, o.q) + ' ' + dir + ' ' + f(rhs) + (s.a !== o.p ? '  i.e.  ' + LPP.fmtLinear(s.a, s.b) + ' ' + dir + ' ' + f(s.c) : '');
    const meets = LPP.halfPlaneMeetsRegion(an, M, dir);
    return {
      M, dir, meets,
      html: 'The region is <b>unbounded</b>, so the ' + (kind === 'max' ? 'largest value M' : 'smallest value m') + ' = ' + f(M, { group: true }) + ' is only a candidate.<br>' +
        'Draw the open half-plane ' + math(ineq) + ' (dashed line, orange hatching).<br>' +
        (meets
          ? '<span class="bad">It <b>has points in common</b> with the feasible region</span> ⇒ Z can go ' + (kind === 'max' ? 'higher' : 'lower') + ', so Z has <b>no ' + (kind === 'max' ? 'maximum' : 'minimum') + '</b>.'
          : '<span class="ok">It has <b>no point in common</b> with the feasible region</span> ⇒ ' + f(M, { group: true }) + ' is the ' + (kind === 'max' ? 'maximum' : 'minimum') + ' value.')
    };
  }

  function formulationHTML(problem, an) {
    const cons = an.constraints, o = problem.objective;
    const kinds = kindsOf(problem);
    const verb = kinds.length === 2 ? 'Minimise and Maximise' : kinds[0] === 'max' ? 'Maximise' : 'Minimise';
    const list = mainIdx(cons).map((i, k) => '<li>' + tagC(cons, i) + ' <span class="eqno">…(' + (k + 1) + ')</span></li>').join('');
    const nn = nnIdx(cons).map(i => cons[i].text).join(', ');
    return '<div class="formulation"><div><b>' + verb + '</b> ' + math(LPP.fmtObjective(o)) + '</div><div>subject to the constraints</div><ul>' + list + '</ul>' +
      (nn ? '<div>' + math(nn) + ' <span class="muted">(non-negativity)</span></div>' : '') + '</div>';
  }

  function dataTable(t) {
    if (!t) return '';
    return '<table class="data-table"><tr>' + t.head.map(h => '<th>' + h + '</th>').join('') + '</tr>' +
      t.rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table>';
  }

  /* ---------------- animation steps ---------------- */

  function buildSteps(problem, an, view) {
    const cons = an.constraints, o = problem.objective;
    const main = mainIdx(cons), nn = nnIdx(cons);
    const kinds = kindsOf(problem);
    const steps = [];
    const S = (title, html, state, extra) => steps.push(Object.assign({ title, html, state }, extra || {}));
    const verb = kinds.length === 2 ? 'minimised and maximised' : kinds[0] === 'max' ? 'maximised' : 'minimised';

    S('Read and understand the problem',
      (problem.image ? '<img class="prob-img" src="' + problem.image + '" alt="">' : '') +
      '<p>' + problem.statement + '</p>' + dataTable(problem.table) +
      '<div class="why"><b>Why?</b> Before any graph, decide <i>what is to be chosen</i>, <i>what is to be optimised</i> and <i>what limits the choice</i>.</div>',
      { lines: [] });

    S('Identify the decision variables',
      problem.vars
        ? '<p>Let ' + math('x') + ' = ' + problem.vars.x + ' and ' + math('y') + ' = ' + problem.vars.y + '.</p><div class="why"><b>Why?</b> These are the quantities we are free to choose — every plan is a point (x, y) on the graph.</div>'
        : '<p>The problem is already written in terms of ' + math('x') + ' and ' + math('y') + ', so these are the decision variables.</p><div class="why"><b>Why?</b> Every choice of (x, y) is one point on the graph.</div>',
      { lines: [] });

    S('Form the objective function',
      '<p class="big">' + math(LPP.fmtObjective(o)) + '</p><p>Z' + (o.meaning ? ' (the ' + o.meaning + ')' : '') + ' has to be <b>' + verb + '</b>.</p>' +
      '<div class="why"><b>Why?</b> Z is a <i>linear</i> function of x and y — this is what makes it a <i>linear</i> programming problem.</div>',
      { lines: [] });

    const formList = problem.formulation
      ? '<table class="data-table"><tr><th>Condition</th><th>Inequality</th><th>Simplified</th></tr>' + problem.formulation.map(fm =>
        '<tr><td>' + fm.why + '</td><td class="m">' + fm.raw + '</td><td>' + tagC(cons, main[fm.idx]) + '</td></tr>').join('') + '</table>'
      : '<ul>' + main.map(i => '<li>' + tagC(cons, i) + '</li>').join('') + '</ul>';
    S('Convert the conditions into constraints', formList +
      '<div class="why"><b>Why?</b> “at most / not more than / available” → ≤ ; “at least / minimum requirement” → ≥. Dividing by a common factor keeps the numbers small.</div>',
      { lines: [] });

    S('Include the non-negativity restrictions',
      '<p>' + (nn.length ? math(nn.map(i => cons[i].text).join(', ')) : 'Non-negativity is already implied by the given constraints.') + '</p>' +
      '<p>So we work only in the <b>first quadrant</b> (shaded grey).</p><div class="why"><b>Why?</b> Quantities such as tables, kilograms or hours cannot be negative.</div>' +
      formulationHTML(problem, an),
      { lines: [], shades: nn.slice() });

    main.forEach((i, k) => {
      const c = cons[i];
      const prevLines = main.slice(0, k);
      const tt = testText(c);
      S('Draw ' + name(cons, i) + ': ' + LPP.fmtEquation(c),
        '<p>Replace the inequality sign by “=” to get the boundary line ' + tagC(cons, i, LPP.fmtEquation(c)) + ' — ' + lineKind(c) + '.</p>' +
        pointsTable(c, view) + '<p>Plot the two points and join them.</p>' +
        '<div class="why"><b>Why?</b> A linear inequality is bounded by a straight line, and two points fix a line.</div>',
        { lines: prevLines.concat(i), shades: nn.concat(prevLines), intercepts: i, focus: i });
      S('Shade the correct side of ' + name(cons, i),
        '<p>' + tt.html + '</p><div class="why"><b>Why?</b> A line splits the plane into two half-planes; only one of them satisfies ' + math(LPP.fmtConstraint(c)) + '. ' +
        (c.op === '<=' ? 'Points <i>on</i> the line also satisfy it, so the line is drawn solid.' : c.op === '>=' ? 'Points on the line also satisfy “≥”, so the line is drawn solid.' : '') + '</div>',
        { lines: prevLines.concat(i), shades: nn.concat(prevLines, i), focus: i, extraPoints: [{ x: tt.point.x, y: tt.point.y, label: 'test ' + LPP.fmtPoint(tt.point.x, tt.point.y), color: tt.ok ? '#16a34a' : '#dc2626' }] });
    });

    const all = { lines: main.slice() };
    if (!an.feasible) {
      S('Look for the common region',
        '<p>The half-planes have <b>no point in common</b> in the first quadrant.</p><div class="why"><b>Why?</b> A feasible solution must satisfy <i>all</i> constraints at once — here that is impossible.</div>',
        Object.assign({ shades: nn.concat(main), feasible: true, wash: true }, all));
      S('Final answer', '<div class="answer">There is <b>no feasible region</b> and hence <b>no feasible (or optimal) solution</b>. ' + (kinds.map(k => '').join('')) + '</div>',
        Object.assign({ shades: nn.concat(main), feasible: true, wash: true }, all), { final: true });
      return steps;
    }

    S('Identify the common feasible region',
      '<p>The region common to all shaded half-planes (green) is the <b>feasible region ' + regionName(an) + '</b>. Every point in it, including its boundary, is a feasible solution.</p>' +
      (an.bounded
        ? '<p>It is <b>bounded</b> — it can be enclosed in a circle.</p>'
        : '<p>It is <b>unbounded</b> — it extends indefinitely (green arrows). Extra care is needed when deciding the optimum.</p>') +
      '<div class="why"><b>Why?</b> Only plans satisfying every constraint are allowed. Hatched grey = infeasible.</div>',
      Object.assign({ feasible: true, wash: true, rays: !an.bounded, circle: an.bounded }, all));

    S('Find the corner points',
      '<p>A corner point is where two boundary lines of the feasible region meet. Click any corner on the graph to inspect it.</p>' +
      an.vertices.map(v => cornerHow(v, cons)).join(''),
      Object.assign({ feasible: true, corners: true }, all));

    S('Evaluate Z at every corner point',
      '<p><b>Corner Point Method:</b> by Theorem 1, the optimal value (if it exists) occurs at a corner point, so we only need these values.</p>' + zTable(problem, an, { marks: false, highlight: false }),
      Object.assign({ feasible: true, corners: true, cornerZ: true }, all));

    kinds.forEach(kind => {
      const r = an[kind], word = kind === 'max' ? 'maximum' : 'minimum';
      const best = r.exists ? r.value : r.candidate;
      S('Identify the ' + word + ' value',
        zTable(problem, an) +
        '<p>' + (an.bounded ? 'Since the region is bounded, the ' + (kind === 'max' ? 'largest' : 'smallest') + ' corner value is the ' + word + ' (Theorem 2).' : 'The ' + (kind === 'max' ? 'largest' : 'smallest') + ' corner value is ' + f(best, { group: true }) + '.') + '</p>' +
        '<div class="why"><b>See it:</b> the dashed line is Z = ' + f(best, { group: true }) + '. All lines Z = k are parallel; ' +
        (kind === 'max' ? 'pushing the line outwards increases Z' : 'pulling it towards the origin side decreases Z') + ', and the last point(s) of the region it touches are corner points.</div>',
        Object.assign({ feasible: true, corners: true, cornerZ: true, highlight: an.bounded || r.exists ? kind : null, iso: { k: best } }, all));
      if (!an.bounded) {
        const hp = halfPlaneText(problem, an, kind);
        S('Check the open half-plane (unbounded region)', '<p>' + hp.html + '</p>',
          Object.assign({ feasible: true, corners: true, cornerZ: true, rays: true, halfTest: { M: hp.M, dir: hp.dir }, highlight: r.exists ? kind : null }, all));
      }
    });

    const hl = kinds.length === 2 ? 'both' : kinds[0];
    S('Final answer',
      '<div class="answer">' + kinds.map(k => '<p>' + optimumSentence(problem, an, k) + '</p>').join('') +
      (problem.answer ? '<p class="conclusion">∴ ' + problem.answer + '</p>' : '') + (problem.note ? '<p class="muted">Note: ' + problem.note + '</p>' : '') + '</div>',
      Object.assign({ feasible: true, corners: true, cornerZ: true, highlight: hl }, all), { final: true });
    return steps;
  }

  /* ---------------- board-exam write-up ---------------- */

  function examSolution(problem, an, view) {
    const cons = an.constraints, o = problem.objective, main = mainIdx(cons);
    const kinds = kindsOf(problem);
    let h = '<div class="exam-sheet">';
    h += '<p class="q"><b>Q.</b> ' + problem.statement + '</p><h4>Solution</h4>';
    if (problem.vars) h += '<p>Let x = ' + problem.vars.x + ' and y = ' + problem.vars.y + '.</p>';
    if (problem.table) h += '<p>Given data:</p>' + dataTable(problem.table);
    if (problem.formulation) {
      h += '<p>Constraints from the given conditions:</p><ul>' + problem.formulation.map(fm => '<li>' + fm.why + ': ' + math(fm.raw) + ' ⇒ ' + math(LPP.fmtConstraint(cons[main[fm.idx]])) + '</li>').join('') + '</ul>';
    }
    h += '<p><b>Mathematical formulation:</b></p>' + formulationHTML(problem, an);
    h += '<p><b>Drawing the boundary lines:</b></p><div class="line-tables">' + main.map(i =>
      '<div><div>' + tagC(cons, i, name(cons, i) + ': ' + LPP.fmtEquation(cons[i])) + '</div>' + pointsTable(cons[i], view) +
      '<div class="small">Test ' + LPP.fmtPoint(testPointFor(cons[i]).x, testPointFor(cons[i]).y) + ': ' + (testText(cons[i]).ok ? 'true → towards it' : 'false → away from it') + '</div></div>').join('') + '</div>';
    h += '<div class="exam-graph" data-graph></div>';
    if (!an.feasible) {
      h += '<p>The shaded half-planes have no common region. Hence the problem has <b>no feasible solution</b>.</p></div>';
      return h;
    }
    h += '<p>The shaded region ' + regionName(an) + ' is the feasible region. It is <b>' + (an.bounded ? 'bounded' : 'unbounded') + '</b>.</p>';
    const solved = an.vertices.filter(v => { const [i, j] = cornerPair(v, cons); return !(cons[i].nonneg && cons[j].nonneg); });
    if (solved.length) h += '<p><b>Corner points:</b></p>' + an.vertices.map(v => cornerHow(v, cons)).join('');
    h += '<p><b>Corner Point Method:</b></p>' + zTable(problem, an);
    if (!an.bounded) kinds.forEach(k => { h += '<p>' + halfPlaneText(problem, an, k).html + '</p>'; });
    h += '<div class="answer"><b>Conclusion:</b> ' + kinds.map(k => optimumSentence(problem, an, k)).join(' ') + (problem.answer ? ' ∴ ' + problem.answer : '') + '</div></div>';
    return h;
  }

  root.LPPExplain = {
    linePoints, testPointFor, testText, pointsTable, solveText, cornerHow, zTable, optimumSentence,
    halfPlaneText, formulationHTML, dataTable, buildSteps, examSolution, mainIdx, nnIdx, kindsOf, regionName, tagC, math
  };
})(window);
