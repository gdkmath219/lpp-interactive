/*
 * Lesson content. Widgets are embedded with <div class="widget" data-w="name" ...>.
 * Follows NCERT Class XII Mathematics, Chapter 12 — Linear Programming.
 */
(function (root) {
  'use strict';
  const w = (name, attrs) => '<div class="widget" data-w="' + name + '"' + Object.entries(attrs || {}).map(([k, v]) => ' data-' + k + '="' + v + '"').join('') + '></div>';
  const quiz = ids => '<h3 class="qc-title">Quick check</h3>' + w('quiz', { ids: ids.join(',') });

  const L = [];

  L.push({ id: 'intro', title: 'Introduction to Linear Programming', short: 'Introduction', html: `
<p class="lead">Every day, businesses ask questions like <i>“How many of each product should we make to earn the most?”</i> or <i>“What is the cheapest diet that still meets every nutrition need?”</i> Such questions are <b>optimisation problems</b>. When everything in them is <b>linear</b>, they are called <b>Linear Programming Problems (LPP)</b>.</p>
<div class="two-col-text">
  <div>
    <h3>A story to start with</h3>
    <p>A furniture dealer sells only <b>tables</b> and <b>chairs</b>. He has <b>₹50,000</b> to invest and room for <b>at most 60</b> pieces. A table costs ₹2500 and earns ₹250 profit; a chair costs ₹500 and earns ₹75.</p>
    <ul>
      <li>Only tables: 50000 ÷ 2500 = 20 tables → profit ₹5000.</li>
      <li>Only chairs: money allows 100, but storage allows only 60 → profit ₹4500.</li>
      <li>10 tables + 50 chairs → profit ₹(2500 + 3750) = ₹6250.</li>
    </ul>
    <p>Different <b>plans</b> give different profits. Which plan is the <b>best</b>? That is what this chapter answers — using a graph.</p>
  </div>
  <figure><img src="assets/dealer.png" alt="Illustration of a furniture dealer with tables and chairs"><figcaption>Choosing how many tables and chairs to buy.</figcaption></figure>
</div>
<h3>Explore: try your own plan</h3>
<p>Use the sliders. The point (x, y) on the graph is your plan. A plan is allowed only if it stays within the budget <i>and</i> the storage limit.</p>
${w('dealer-explorer')}
<h3>What is a Linear Programming Problem?</h3>
<div class="formula"><b>Definition.</b> A Linear Programming Problem is concerned with finding the <b>optimal value</b> (maximum or minimum) of a <b>linear function</b> (the <i>objective function</i>) of several variables, subject to the conditions that the variables are <b>non-negative</b> and satisfy a set of <b>linear inequalities</b> (the <i>linear constraints</i>).</div>
<ul>
  <li><b>Linear</b> — every relation used is of the form ax + by (+ c), no squares, products or roots.</li>
  <li><b>Programming</b> — means “planning”: determining a programme or plan of action.</li>
</ul>
<h3>Mathematical model of the dealer’s problem</h3>
<div class="formula">Maximise <span class="m">Z = 250x + 75y</span><br>subject to <span class="m">5x + y ≤ 100</span> (investment), <span class="m">x + y ≤ 60</span> (storage), <span class="m">x ≥ 0, y ≥ 0</span>.</div>
<p>Here <span class="m">x</span> = number of tables and <span class="m">y</span> = number of chairs are the <b>decision variables</b>. In this chapter we solve such problems by the <b>graphical method</b> (two variables only).</p>
<h3>Important types of LPP</h3>
<div class="type-grid">
  <div class="type-card"><img src="assets/factory.png" alt=""><h4>Manufacturing</h4><p>How many units of each product to make with limited machine/labour hours to maximise profit.</p></div>
  <div class="type-card"><img src="assets/diet.png" alt=""><h4>Diet</h4><p>How much of each food to mix so that minimum nutrient needs are met at minimum cost.</p></div>
  <div class="type-card"><img src="assets/transport.png" alt=""><h4>Transportation</h4><p>How to send goods from factories to depots at the least transport cost.</p></div>
</div>
<div class="note"><b>History.</b> The first LPP (a transportation problem) was formulated in 1941 by L. Kantorovich and F. L. Hitchcock. In 1947 G. B. Dantzig gave the simplex method. Kantorovich and T. C. Koopmans received the 1975 Nobel Prize in Economics for this work.</div>
${quiz(['q-def'])}
` });

  L.push({ id: 'objective', title: 'Objective Function', short: 'Objective function', html: `
<p class="lead">The <b>objective function</b> is the quantity we want to make as large (profit, output) or as small (cost, time, waste) as possible.</p>
<div class="formula"><b>Objective function:</b> <span class="m big">Z = ax + by</span>, where a, b are constants.<br>x, y are the <b>decision variables</b>; Z is to be <b>maximised</b> or <b>minimised</b>.</div>
<h3>How to write it — worked examples</h3>
<table class="data-table">
<tr><th>Situation</th><th>Decision variables</th><th>Objective</th></tr>
<tr><td>Profit ₹250 per table, ₹75 per chair</td><td>x tables, y chairs</td><td class="m">Maximise Z = 250x + 75y</td></tr>
<tr><td>Food I ₹50/kg, Food II ₹70/kg</td><td>x kg, y kg</td><td class="m">Minimise Z = 50x + 70y</td></tr>
<tr><td>Profit ₹8000 per Model A, ₹12000 per Model B</td><td>x pieces, y pieces</td><td class="m">Maximise Z = 8000x + 12000y</td></tr>
<tr><td>Vitamin A: 6 units per packet P, 3 per packet Q</td><td>x packets, y packets</td><td class="m">Minimise Z = 6x + 3y</td></tr>
</table>
<h3>Step-by-step: forming Z</h3>
<ol class="steps">
  <li>Read what is to be optimised (profit? cost? number of items? vitamin content?).</li>
  <li>Find its value <b>per unit</b> of each decision variable.</li>
  <li>Multiply by x and y and add: <span class="m">Z = (per-unit value of x)·x + (per-unit value of y)·y</span>.</li>
  <li>State clearly whether Z is to be maximised or minimised.</li>
</ol>
<h3>See it: one value of Z is a whole line</h3>
<p>For a fixed value k, the equation <span class="m">ax + by = k</span> is a straight line. Every point on it gives the <b>same</b> Z. Changing k slides the line parallel to itself. Drag the slider:</p>
${w('iso-line', { p: 'dealer' })}
<div class="mistakes"><h4>Common mistakes</h4><ul>
  <li>Writing costs in Z when the question asks to maximise <b>profit</b> (and vice versa).</li>
  <li>Swapping coefficients — keep the coefficient of x with the item you called x.</li>
  <li>Forgetting to say “Maximise” or “Minimise”.</li>
</ul></div>
<div class="tip"><b>Exam tip.</b> Always begin with “Let x = … and y = …” in words. Examiners award marks for clearly defined variables.</div>
${quiz(['q-obj1', 'q-obj2'])}
` });

  L.push({ id: 'constraints', title: 'Constraints and Linear Inequalities', short: 'Constraints', html: `
<p class="lead"><b>Constraints</b> are the linear inequalities (or equations) that restrict the decision variables — limited money, time, space, or minimum requirements.</p>
<div class="formula"><b>Constraint:</b> <span class="m">ax + by ≤ c</span> or <span class="m">ax + by ≥ c</span> (or = c).<br><b>Non-negative restrictions:</b> <span class="m">x ≥ 0, y ≥ 0</span>.</div>
<h3>From words to symbols</h3>
<table class="data-table">
<tr><th>Words in the problem</th><th>Sign</th><th>Example</th></tr>
<tr><td>at most, not more than, maximum available, cannot exceed, up to</td><td class="m big">≤</td><td class="m">x + y ≤ 60</td></tr>
<tr><td>at least, not less than, minimum requirement</td><td class="m big">≥</td><td class="m">2x + y ≥ 8</td></tr>
<tr><td>exactly, must use all</td><td class="m big">=</td><td class="m">x + y = 50</td></tr>
<tr><td>“A is at least 4 times B”</td><td class="m big">≥</td><td class="m">A ≥ 4B</td></tr>
<tr><td>“A can exceed 3 times B by at most 600”</td><td class="m big">≤</td><td class="m">A − 3B ≤ 600</td></tr>
</table>
<h3>Worked example — Example 8</h3>
<p>Model A needs 9 h fabricating, 1 h finishing; Model B needs 12 h fabricating, 3 h finishing. At most 180 h and 30 h are available.</p>
<table class="data-table"><tr><th></th><th>A (x)</th><th>B (y)</th><th>Available</th><th>Constraint</th></tr>
<tr><td>Fabricating</td><td>9</td><td>12</td><td>180</td><td class="m">9x + 12y ≤ 180 ⇒ 3x + 4y ≤ 60</td></tr>
<tr><td>Finishing</td><td>1</td><td>3</td><td>30</td><td class="m">x + 3y ≤ 30</td></tr></table>
<p><b>Method:</b> make a table, multiply “per unit” values by x and y, add along each row, and compare with the limit.</p>
<h3>Explore a single inequality</h3>
<p>Change the coefficients, the sign or slide the constant c. Watch the line move and the shaded side change.</p>
${w('inequality-explorer', { c: '2x + 3y <= 12' })}
<div class="mistakes"><h4>Common mistakes</h4><ul>
  <li>Mixing units: hours with minutes (3 h 20 min = 200 min), lakhs with rupees (₹70 lakh = 70,00,000).</li>
  <li>Reversing the sign for “at least” / “at most”.</li>
  <li>Writing a percentage wrongly: 10% nitrogen in x kg is <span class="m">0.1x</span>.</li>
  <li>Forgetting <span class="m">x ≥ 0, y ≥ 0</span>.</li>
</ul></div>
<div class="tip"><b>Exam tip.</b> Divide a constraint by a common factor (9x + 12y ≤ 180 → 3x + 4y ≤ 60) — it doesn’t change the region and makes plotting easier. Show the original and simplified form.</div>
${quiz(['q-con1', 'q-con2', 'q-con3', 'q-con4', 'q-nonneg'])}
` });

  L.push({ id: 'feasible', title: 'Feasible Region', short: 'Feasible region', html: `
<p class="lead">Each constraint allows one half of the plane. The part allowed by <b>all</b> constraints together is where every acceptable plan lives.</p>
<div class="def-grid">
  <div class="def"><h4>Feasible region</h4><p>The common region determined by all the constraints, including x ≥ 0, y ≥ 0. Also called the <i>solution region</i>.</p></div>
  <div class="def"><h4>Feasible solution</h4><p>Any point within or on the boundary of the feasible region.</p></div>
  <div class="def"><h4>Infeasible region / solution</h4><p>Any region or point outside the feasible region.</p></div>
  <div class="def"><h4>Optimal (feasible) solution</h4><p>A point of the feasible region that gives the optimal (maximum or minimum) value of Z.</p></div>
</div>
<h3>Test points yourself</h3>
<p>The dealer’s feasible region is OABC. The textbook says (10, 50), (0, 60), (20, 0) are feasible but (25, 40) is not. Check them:</p>
${w('feasibility-tester', { p: 'dealer', pts: '10,50;25,40;20,0;0,60;15,30' })}
<div class="formula"><b>Key facts</b><ul>
  <li>A point is feasible ⇔ it satisfies <b>every</b> constraint.</li>
  <li>The feasible region is always a <b>convex</b> region: the segment joining any two of its points lies inside it.</li>
  <li>It contains infinitely many points, so we need a smart method (the corner point method) to find the best one.</li>
</ul></div>
<div class="mistakes"><h4>Common mistakes</h4><ul><li>Shading the region that satisfies only some of the constraints.</li><li>Forgetting that boundary points are feasible for ≤ and ≥.</li></ul></div>
${quiz(['q-feas', 'q-convex'])}
` });

  L.push({ id: 'graphing', title: 'Graphical Representation of Constraints', short: 'Graphing constraints', html: `
<p class="lead">To draw a constraint <span class="m">ax + by ≤ c</span> (or ≥ c) we draw its boundary line and then decide which side to shade.</p>
<div class="formula"><b>Procedure</b><ol>
<li><b>Boundary line:</b> replace the sign by “=” to get <span class="m">ax + by = c</span>.</li>
<li><b>Two points:</b> put x = 0 to get the y-intercept <span class="m">(0, c/b)</span>, and y = 0 to get the x-intercept <span class="m">(c/a, 0)</span>. Join them.</li>
<li><b>Test point:</b> substitute (0, 0). If the inequality is true, shade the side containing the origin; otherwise shade the other side.</li>
<li>Repeat for every constraint; the overlap (including x ≥ 0, y ≥ 0) is the feasible region.</li>
</ol></div>
<h3>Special lines</h3>
<table class="data-table">
<tr><th>Constraint</th><th>Boundary</th><th>How to draw</th><th>Test point</th></tr>
<tr><td class="m">x ≤ 5</td><td>vertical line x = 5</td><td>parallel to the y-axis through (5, 0)</td><td>(0, 0): 0 ≤ 5 true → left side</td></tr>
<tr><td class="m">y ≥ 4</td><td>horizontal line y = 4</td><td>parallel to the x-axis through (0, 4)</td><td>(0, 0): 0 ≥ 4 false → above</td></tr>
<tr><td class="m">x ≤ y</td><td>y = x through origin</td><td>use (0, 0) and another point like (10, 10)</td><td>(0, 0) lies on the line — use (1, 0): 1 ≤ 0 false → above the line</td></tr>
<tr><td class="m">2x − y ≥ −5</td><td>2x − y = −5</td><td>(0, 5) and (−2.5, 0)</td><td>(0, 0): 0 ≥ −5 true → towards origin</td></tr>
</table>
<h3>Try lines through the origin</h3>
${w('inequality-explorer', { c: 'x - y <= 0' })}
<h3>Watch a complete graph being built — Example 2</h3>
<p>Use <b>Next</b> or <b>Play</b>. Each line is drawn with its plotting table, then the correct half-plane is shaded after a test.</p>
${w('stepper', { p: 'ex2' })}
<div class="mistakes"><h4>Common mistakes</h4><ul>
<li>Using (0, 0) as the test point for a line that passes through the origin.</li>
<li>Plotting intercepts the wrong way round: for x + 2y = 10, the x-intercept is 10 and the y-intercept is 5.</li>
<li>Not labelling the lines and the scale on the axes.</li>
</ul></div>
<div class="tip"><b>Exam tip.</b> Choose a scale that fits all intercepts. Label every line with its equation and mark the shaded region clearly with arrows or hatching.</div>
${quiz(['q-region1', 'q-region2', 'q-region3'])}
` });

  L.push({ id: 'bounded', title: 'Bounded and Unbounded Feasible Regions', short: 'Bounded / unbounded', html: `
<div class="formula"><b>Bounded:</b> the feasible region can be <b>enclosed within a circle</b>.<br><b>Unbounded:</b> it cannot — the region extends indefinitely in some direction.</div>
${w('bounded-compare')}
<h3>Why it matters</h3>
<div class="def-grid">
  <div class="def"><h4>Bounded region (Theorem 2)</h4><p>Z has <b>both</b> a maximum and a minimum value, and each occurs at a corner point.</p></div>
  <div class="def"><h4>Unbounded region</h4><p>A maximum or minimum <b>may not exist</b>. If it exists, it occurs at a corner point. We must check with the open half-plane test (Lesson 8).</p></div>
  <div class="def"><h4>No feasible region</h4><p>If the constraints have no common point, the problem has <b>no feasible solution</b> (Example 5, Ex 12.1 Q10).</p></div>
</div>
<div class="mistakes"><h4>Common mistakes</h4><ul>
  <li>Assuming the smallest corner value is always the minimum, even for an unbounded region.</li>
  <li>Calling a region unbounded just because it touches an axis — it is unbounded only if it goes on forever.</li>
</ul></div>
<div class="tip"><b>Exam tip.</b> Always write one sentence: “The feasible region is bounded” or “… is unbounded”. It decides which rule you apply next.</div>
${quiz(['q-inf'])}
` });

  L.push({ id: 'corner', title: 'Corner Point Method', short: 'Corner point method', html: `
<p class="lead">The feasible region has infinitely many points. The <b>Corner Point Method</b> tells us that only its few corners need to be checked.</p>
<div class="formula"><b>Corner point (vertex):</b> a point of the feasible region which is the intersection of two boundary lines.<br><br>
<b>Theorem 1.</b> Let R be the feasible region (convex polygon) of an LPP and Z = ax + by. If Z has an optimal value (maximum or minimum), it must occur at a corner point of R.<br><br>
<b>Theorem 2.</b> If R is bounded, Z has both a maximum and a minimum on R, and each occurs at a corner point of R.</div>
<h3>Why the corners? See the proof idea</h3>
<p>Lines Z = k are parallel. As k increases the line slides outward. The <b>last</b> point of the region it touches must be a corner (or a whole edge, whose ends are corners). Press <b>Sweep</b>:</p>
${w('iso-line', { p: 'ex1' })}
<h3>The method</h3>
<ol class="steps">
<li>Find the feasible region and its corner points — by inspection (on the axes) or by solving the two equations that meet there.</li>
<li>Evaluate Z = ax + by at each corner. Let <b>M</b> = largest value and <b>m</b> = smallest value.</li>
<li><b>Bounded region:</b> M is the maximum and m is the minimum.</li>
<li><b>Unbounded region:</b> M is the maximum only if the open half-plane ax + by &gt; M has no point in common with the region; m is the minimum only if ax + by &lt; m has no point in common. Otherwise there is no maximum or minimum.</li>
</ol>
<h3>Finding a corner by solving equations — Example 8</h3>
<div class="worked"><p class="m">3x + 4y = 60 …(i) &nbsp;&nbsp; x + 3y = 30 …(ii)</p>
<p>(ii) × 3: 3x + 9y = 90. Subtract (i): 5y = 30 ⇒ y = 6. Then x = 30 − 18 = 12. Corner B(12, 6).</p></div>
<h3>Explore: change the objective, watch the best corner move</h3>
<p>The constraints are those of the furniture dealer. Change the profit per table (a) and per chair (b):</p>
${w('corner-explorer', { p: 'dealer' })}
<div class="mistakes"><h4>Common mistakes</h4><ul>
<li>Missing a corner on an axis, such as (0, 0) or an intercept.</li>
<li>Including intersection points that lie <b>outside</b> the feasible region — check every corner against all constraints.</li>
<li>Arithmetic slips while solving the simultaneous equations — substitute back to verify.</li>
</ul></div>
${quiz(['q-thm', 'q-int', 'q-pq'])}
` });

  L.push({ id: 'maxmin', title: 'Finding Maximum and Minimum Values', short: 'Max & min values', html: `
<h3>Case 1 — bounded region</h3>
<p>Make a table of Z at all corners; the largest is the maximum and the smallest is the minimum. Example 1:</p>
<table class="data-table"><tr><th>Corner</th><th>Z = 4x + y</th></tr><tr><td>O(0, 0)</td><td>0</td></tr><tr class="hl"><td>A(30, 0)</td><td>120 ← maximum</td></tr><tr><td>B(20, 30)</td><td>110</td></tr><tr><td>C(0, 50)</td><td>50</td></tr></table>
<h3>Case 2 — unbounded region: the open half-plane test</h3>
<div class="formula">For a <b>minimum</b>: draw <span class="m">ax + by &lt; m</span>. No common point with the region ⇒ m is the minimum; otherwise no minimum.<br>
For a <b>maximum</b>: draw <span class="m">ax + by &gt; M</span>. No common point ⇒ M is the maximum; otherwise no maximum.</div>
${w('halfplane-test')}
<h3>Case 3 — multiple optimal solutions</h3>
<p>If two corners give the same optimal value, then <b>every point on the segment joining them</b> is also optimal. This happens when the objective line is parallel to a boundary edge (Example 3: Z = 3x + 9y is parallel to x + 3y = 60).</p>
${w('stepper', { p: 'ex3', compact: '1' })}
<h3>Case 4 — no feasible region</h3>
<p>If the constraints have nothing in common (Example 5: x + y ≥ 8 and 3x + 5y ≤ 15 in the first quadrant), there is no feasible solution, so no maximum or minimum.</p>
<div class="mistakes"><h4>Common mistakes</h4><ul>
<li>Not doing the half-plane test for unbounded regions.</li>
<li>Saying “maximum is ∞” — the correct statement is “Z has no maximum value”.</li>
<li>Reporting only one point when two corners tie — mention the whole segment.</li>
</ul></div>
${quiz(['q-multi', 'q-unb1', 'q-unb2', 'q-unb3'])}
` });

  L.push({ id: 'solve', title: 'Solving LPP Problems Step by Step', short: 'Step-by-step solving', html: `
<p class="lead">Put everything together. Each animation follows the same 13-step procedure: read → variables → objective → constraints → non-negativity → draw and shade each constraint → feasible region → corner points → Z table → optimum → answer.</p>
<ol class="steps compact-steps">
<li>Read and understand the problem.</li><li>Identify the decision variables x and y.</li><li>Form the objective function Z.</li><li>Convert the conditions into constraints.</li><li>Include x ≥ 0, y ≥ 0.</li><li>Draw the first constraint line.</li><li>Shade its correct half-plane.</li><li>Repeat for all constraints.</li><li>Identify the common feasible region.</li><li>Calculate all corner points.</li><li>Evaluate Z at every corner.</li><li>Identify the maximum/minimum (with the half-plane test if unbounded).</li><li>Write the final answer with a clear conclusion.</li>
</ol>
${w('stepper-select', { ids: 'ex1,ex2,ex3,ex4,ex5,ex6,ex7,ex8,ex9,ex10,ex11,dealer' })}
<div class="tip"><b>Keyboard:</b> ← / → change step, Space plays or pauses. Click a coloured bar to jump to that step. Click a corner on the graph to see how it was obtained.</div>
` });

  L.push({ id: 'exercises', title: 'Textbook Exercises and Applications', short: 'Exercises & applications', html: `
<p class="lead">Every problem from Exercise 12.1, Exercise 12.2 and the Miscellaneous Exercise, with an animated solution and a board-exam write-up.</p>
<h3>Formulating application problems</h3>
<div class="type-grid four">
  <div class="type-card"><img src="assets/factory.png" alt=""><h4>Manufacturing</h4><p>Variables: units of each product. Constraints: machine/labour time ≤ available. Objective: maximise profit.</p></div>
  <div class="type-card"><img src="assets/diet.png" alt=""><h4>Diet / mixing</h4><p>Variables: kg or packets of each food. Constraints: nutrients ≥ requirement. Objective: minimise cost. Region is often unbounded.</p></div>
  <div class="type-card"><img src="assets/farm.png" alt=""><h4>Allocation</h4><p>Variables: hectares (or bags) given to each use. Constraints: total land, chemical limits.</p></div>
  <div class="type-card"><img src="assets/transport.png" alt=""><h4>Transportation</h4><p>Let x, y be two of the shipments; write all others in terms of x and y using supply and demand. Each shipment ≥ 0 gives a constraint.</p></div>
</div>
<div class="worked"><h4>Transportation trick (Example 11)</h4>
<p>P sends x to A, y to B ⇒ P sends 8 − x − y to C. Q must send 5 − x to A, 5 − y to B and 6 − (5 − x) − (5 − y) = x + y − 4 to C.</p>
<p>All shipments ≥ 0 ⇒ <span class="m">x + y ≤ 8, x ≤ 5, y ≤ 5, x + y ≥ 4, x, y ≥ 0</span>.</p>
<p>Cost Z = 160x + 100y + 150(8 − x − y) + 100(5 − x) + 120(5 − y) + 100(x + y − 4) = <span class="m">10(x − 7y + 190)</span>.</p></div>
${w('problem-list')}
` });

  root.LPPLessons = L;
})(window);
