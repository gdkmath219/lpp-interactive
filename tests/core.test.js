/* Validates the LPP engine against every textbook answer. Run: node tests/core.test.js */
'use strict';
const assert = require('assert');
const LPP = require('../js/lpp-core.js');
const { list } = require('../js/problems.js');

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { failed++; console.error('FAIL', name, '\n   ', e.message); }
}
const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const samePts = (got, exp) =>
  got.length === exp.length && exp.every(([x, y]) => got.some(p => near(p.x, x) && near(p.y, y)));

list.forEach(def => {
  test(def.id + ' (' + def.source + ')', () => {
    const pr = LPP.buildProblem(def);
    const an = LPP.analyze(pr);
    const exp = def.expected;
    if (exp.feasible === false) { assert.strictEqual(an.feasible, false, 'expected no feasible region'); return; }
    assert.ok(an.feasible, 'expected a feasible region');
    ['max', 'min'].forEach(kind => {
      if (!exp[kind]) return;
      const got = an[kind];
      if (exp[kind].none) {
        assert.strictEqual(got.exists, false, kind + ' should not exist');
        assert.strictEqual(got.reason, exp[kind].none);
        assert.strictEqual(LPP.halfPlaneMeetsRegion(an, got.candidate, kind === 'max' ? '>' : '<'), true);
        return;
      }
      assert.ok(got.exists, kind + ' should exist');
      assert.ok(near(got.value, exp[kind].value), kind + ' value ' + got.value + ' != ' + exp[kind].value);
      assert.ok(samePts(got.points, exp[kind].points),
        kind + ' points ' + JSON.stringify(got.points.map(p => [p.x, p.y])) + ' != ' + JSON.stringify(exp[kind].points));
      if (!an.bounded) assert.strictEqual(LPP.halfPlaneMeetsRegion(an, got.value, kind === 'max' ? '>' : '<'), false);
    });
    // every corner is feasible and lies on at least two boundary lines
    an.vertices.forEach(v => {
      assert.ok(LPP.isFeasible(pr.constraints, v.x, v.y), 'corner infeasible');
      assert.ok(v.lines.length >= 2, 'corner on fewer than two lines');
    });
    // custom textbook labels are all used
    if (def.labels) Object.values(def.labels).forEach(l => assert.ok(an.vertices.some(v => v.label === l), 'label ' + l + ' unused'));
  });
});

/* Specific textbook facts */
const get = id => { const d = list.find(p => p.id === id); const pr = LPP.buildProblem(d); return { pr, an: LPP.analyze(pr) }; };

test('Example 1 corner order O,A,B,C', () => {
  const { an } = get('ex1');
  assert.deepStrictEqual(an.vertices.map(v => [v.label, v.x, v.y]), [['O', 0, 0], ['A', 30, 0], ['B', 20, 30], ['C', 0, 50]]);
  assert.ok(an.bounded);
});
test('Example 4 unbounded, corners and Z values', () => {
  const { an } = get('ex4');
  assert.strictEqual(an.bounded, false);
  assert.deepStrictEqual(an.vertices.map(v => [v.x, v.y, v.z]), [[0, 5, 100], [0, 3, 60], [1, 0, -50], [6, 0, -300]]);
});
test('Example 6 unbounded diet, corner order A(0,8) B(2,4) C(10,0)', () => {
  const { an } = get('ex6');
  assert.strictEqual(an.bounded, false);
  assert.deepStrictEqual(an.vertices.map(v => [v.label, v.x, v.y]), [['A', 0, 8], ['B', 2, 4], ['C', 10, 0]]);
  assert.strictEqual(an.max.exists, false);
});
test('Example 11 corner Z values', () => {
  const { an } = get('ex11');
  const z = {}; an.vertices.forEach(v => { z[v.label] = v.z; });
  assert.deepStrictEqual(z, { A: 1620, B: 1550, C: 1580, D: 1740, E: 1950, F: 1940 });
});
test('Ex 12.1 Q6 minimum along a segment', () => {
  const { an } = get('e1-6');
  assert.ok(an.min.multiple);
});
test('Ex 12.2 Q11: max at (3,4) and (0,5) iff q = 3p', () => {
  const cons = ['2x + y <= 10', 'x + 3y <= 15'];
  const f = (p, q) => LPP.analyze(LPP.buildProblem({ constraints: cons, objective: { p, q, r: 0, type: 'max' } })).max;
  const m = f(1, 3);
  assert.ok(samePts(m.points, [[3, 4], [0, 5]]));
  [[1, 1], [2, 1], [3, 1]].forEach(([p, q]) => assert.ok(!samePts(f(p, q).points, [[3, 4], [0, 5]])));
});

/* Parser / formatting */
test('parseConstraint handles both sides and fractions', () => {
  const c = LPP.parseConstraint('y >= 4x');
  assert.deepStrictEqual([c.a, c.b, c.op, c.c], [-4, 1, '>=', 0]);
  const d = LPP.parseConstraint('x + 5/4y >= 5');
  assert.ok(near(d.b, 1.25));
  const e = LPP.parseConstraint('-x + y <= 0');
  assert.deepStrictEqual([e.a, e.b, e.c], [-1, 1, 0]);
});
test('formatting', () => {
  assert.strictEqual(LPP.fmtLinear(5, 1), '5x + y');
  assert.strictEqual(LPP.fmtLinear(-50, 20), '−50x + 20y');
  assert.strictEqual(LPP.fmtLinear(1, -2), 'x − 2y');
  assert.strictEqual(LPP.fmtPoint(20 / 19, 45 / 19), '(20/19, 45/19)');
  assert.strictEqual(LPP.fmt(495000, { group: true }), '4,95,000');
  assert.strictEqual(LPP.fmt(73.5), '73.5');
});
test('clipping and region polygon', () => {
  const { pr, an } = get('ex1');
  const poly = LPP.regionPolygon(pr.constraints, { xmin: -5, xmax: 100, ymin: -5, ymax: 100 });
  // area of OABC = 30*0 ... shoelace over O(0,0) A(30,0) B(20,30) C(0,50) = 950
  assert.ok(near(LPP.polyArea(poly), 950));
  assert.ok(an.bounded);
});
test('lineInView vertical/horizontal/oblique', () => {
  const v = { xmin: 0, xmax: 10, ymin: 0, ymax: 10 };
  assert.deepStrictEqual(LPP.lineInView({ a: 1, b: 0, c: 5 }, v), [{ x: 5, y: 0 }, { x: 5, y: 10 }]);
  assert.deepStrictEqual(LPP.lineInView({ a: 1, b: 1, c: 4 }, v), [{ x: 0, y: 4 }, { x: 4, y: 0 }]);
  assert.strictEqual(LPP.lineInView({ a: 1, b: 1, c: 40 }, v), null);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

