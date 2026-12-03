/*
 * Examination preparation section and board-exam style model answers.
 */
(function (root) {
  'use strict';
  const LPP = root.LPP, E = root.LPPExplain, Data = root.LPPData;

  function modelAnswer(host, id) {
    host.innerHTML = '';
    const pr = Data.get(id);
    if (!pr) { host.textContent = 'Problem not found.'; return; }
    const an = LPP.analyze(pr);
    const view = LPP.autoView(pr.constraints, an);
    const wrap = document.createElement('div');
    wrap.innerHTML = '<div class="sheet-head"><span class="badge">' + pr.source + '</span><h3>' + pr.title + '</h3>' +
      '<div class="btn-row"><a class="btn ghost" href="#solve/' + id + '">▶ Animated solution</a><button type="button" class="btn ghost" data-a="print">🖨 Print</button></div></div>' +
      E.examSolution(pr, an, view);
    host.appendChild(wrap);
    const gHost = wrap.querySelector('[data-graph]');
    if (gHost) {
      const g = new root.LPPGraph(gHost, { height: 400, toolbar: false });
      g.setProblem(pr, an, view);
      const kinds = E.kindsOf(pr);
      g.setState({ lines: E.mainIdx(pr.constraints), feasible: true, wash: true, corners: true, highlight: kinds.length === 2 ? 'both' : kinds[0], regionLabel: true }, false);
    }
    wrap.querySelector('[data-a=print]').onclick = () => window.print();
  }

  const PATTERNS = [
    ['Pure LPP, bounded region, find max (or min)', 'Ex 1, Ex 2, Ex 12.1 Q1–3, Q5', 'Straightforward corner-point table.'],
    ['Min and Max of the same Z', 'Ex 3, Ex 12.1 Q7, Q8', 'One table, mark both. Watch for ties ⇒ multiple optimal solutions.'],
    ['Unbounded region', 'Ex 4, Ex 6, Ex 12.1 Q4, Q6, Q9', 'Must do the open half-plane test; the answer may be “no maximum/minimum”.'],
    ['No feasible region', 'Ex 5, Ex 12.1 Q10', 'Show the graph and state “no feasible solution”.'],
    ['Diet / mixture (≥ constraints, minimise cost)', 'Ex 6, Ex 9, Ex 12.2 Q1, Q9, Q10, Misc 2, 3', 'Usually unbounded — check the half-plane.'],
    ['Manufacturing (≤ constraints, maximise profit)', 'Ex 8, Ex 10, Ex 12.2 Q2–7, Misc 4, 10', 'Convert all times to the same unit.'],
    ['Allocation / investment', 'Ex 7, Ex 12.2 Q8, Misc 5, 8, 9', 'Ratios like “y ≥ 4x”, “y ≤ x/2” give lines through the origin.'],
    ['Transportation', 'Ex 11, Misc 6, 7', 'Express all shipments using x, y; every shipment ≥ 0. Z may have a constant term.'],
    ['Condition on p, q for multiple optima', 'Ex 12.2 Q11', 'Equate Z at the two corners.']
  ];

  function render(host) {
    host.innerHTML = `
<h2>Examination Preparation</h2>
<p class="lead">Everything you need to write a full-mark LPP answer in the board examination.</p>

<section class="exam-sec"><h3>1. Key terms and formulas</h3>
<div class="def-grid">
 <div class="def"><h4>Objective function</h4><p class="m">Z = ax + by</p><p>to be maximised or minimised.</p></div>
 <div class="def"><h4>Constraints</h4><p class="m">a<sub>i</sub>x + b<sub>i</sub>y ≤ / ≥ c<sub>i</sub>,  x, y ≥ 0</p></div>
 <div class="def"><h4>Feasible region</h4><p>Common region of all constraints incl. x, y ≥ 0. Always convex.</p></div>
 <div class="def"><h4>Corner point</h4><p>Intersection of two boundary lines of the feasible region.</p></div>
 <div class="def"><h4>Theorem 1</h4><p>An optimal value, if it exists, occurs at a corner point.</p></div>
 <div class="def"><h4>Theorem 2</h4><p>Bounded region ⇒ both max and min exist, at corner points.</p></div>
 <div class="def"><h4>Unbounded test</h4><p>M is max iff ax + by &gt; M has no common point with R; m is min iff ax + by &lt; m has none.</p></div>
 <div class="def"><h4>Multiple optima</h4><p>Two corners with the same optimum ⇒ every point of the segment joining them is optimal.</p></div>
 <div class="def"><h4>Intercepts</h4><p class="m">ax + by = c → (c/a, 0) and (0, c/b)</p></div>
</div></section>

<section class="exam-sec"><h3>2. The board-exam method (write in this order)</h3>
<ol class="steps">
 <li><b>Let</b> x = … and y = … (in words, with units).</li>
 <li><b>Formulation:</b> Maximise/Minimise Z = … subject to the constraints (numbered (1), (2), …) and x, y ≥ 0.</li>
 <li><b>Tables for the lines:</b> for each line give two points (x | y). Mention the test point and the side shaded.</li>
 <li><b>Graph:</b> neat scale, labelled axes, every line labelled, feasible region shaded and named (e.g. OABC).</li>
 <li><b>Bounded / unbounded:</b> one sentence.</li>
 <li><b>Corner points:</b> coordinates, showing the solution of simultaneous equations for non-obvious corners.</li>
 <li><b>Corner point table:</b> Corner | Value of Z, and mark the max/min.</li>
 <li><b>Unbounded check</b> (if needed): the open half-plane statement.</li>
 <li><b>Conclusion</b> in the language of the question: “Hence the dealer should buy 10 tables and 50 chairs; maximum profit ₹6250.”</li>
</ol></section>

<section class="exam-sec"><h3>3. Important textbook question patterns</h3>
<table class="data-table"><tr><th>Pattern</th><th>Textbook problems</th><th>What to watch</th></tr>
${PATTERNS.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('')}</table></section>

<section class="exam-sec"><h3>4. Frequently made mistakes</h3>
<div class="mistakes"><ul>
 <li>Wrong inequality sign for “at least / at most”.</li>
 <li>Units not matched (hours vs minutes, lakhs vs rupees, percentages).</li>
 <li>Using (0, 0) as test point for a line through the origin (e.g. x ≤ y).</li>
 <li>Missing corner points on the axes, or including intersection points outside the region.</li>
 <li>Declaring the smallest corner value the minimum for an unbounded region without the half-plane test.</li>
 <li>Ignoring a tie — failing to mention multiple optimal solutions.</li>
 <li>Giving only “Z = 6250” without interpreting it (how many tables/chairs).</li>
 <li>Graph without scale, labels or shading.</li>
</ul></div></section>

<section class="exam-sec"><h3>5. Valid shortcuts</h3>
<div class="def-grid">
 <div class="def"><h4>Simplify first</h4><p>Divide a constraint by a common factor: 2500x + 500y ≤ 50000 → 5x + y ≤ 100. The region is unchanged.</p></div>
 <div class="def"><h4>Intercept form</h4><p>x/(c/a) + y/(c/b) = 1 gives both plotting points at once.</p></div>
 <div class="def"><h4>Origin test</h4><p>With c &gt; 0: “≤” always contains the origin and “≥” never does (for lines not through O).</p></div>
 <div class="def"><h4>Ties ⇒ parallel</h4><p>Z has multiple optima along an edge ax + by = c exactly when Z ∝ ax + by. Example: Ex 12.2 Q11 gives q = 3p because Z must be parallel to x + 3y = 15.</p></div>
 <div class="def"><h4>Iso-line check</h4><p>Slide the line Z = k mentally: for max (with positive coefficients) the last corner touched farthest from O wins. Use it to <i>predict</i>, but still show the full table.</p></div>
 <div class="def"><h4>One table for both</h4><p>When both max and min are asked, one corner table serves both.</p></div>
</div></section>

<section class="exam-sec"><h3>6. Fully worked model answers</h3>
<p>Pick any problem — the write-up is generated in the expected board-exam presentation, with the graph.</p>
<div class="pick-bar"><label>Problem: <select data-i="pick">${Data.all().map(d => '<option value="' + d.id + '">' + d.source + ' — ' + d.title + '</option>').join('')}</select></label></div>
<div class="model-answer"></div></section>`;
    const sel = host.querySelector('[data-i=pick]');
    const out = host.querySelector('.model-answer');
    sel.value = 'ex8';
    modelAnswer(out, 'ex8');
    sel.addEventListener('change', () => modelAnswer(out, sel.value));
  }

  root.LPPExam = { render, modelAnswer };
})(window);
