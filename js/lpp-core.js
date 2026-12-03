/*
 * LPP core — pure mathematics for two-variable linear programming problems.
 * No DOM access: used by the browser UI and by the Node test-suite.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LPP = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TOL = 1e-7;
  const OPS = { '<=': '≤', '>=': '≥', '=': '=', '<': '<', '>': '>' };
  const FLIP = { '<=': '>=', '>=': '<=', '<': '>', '>': '<', '=': '=' };

  /* ---------- numbers ---------- */

  function clean(v) {
    if (!isFinite(v)) return v;
    if (Math.abs(v) < 1e-10) return 0;
    const r = Math.round(v);
    if (Math.abs(v - r) < 1e-9 * Math.max(1, Math.abs(v))) return r;
    return v;
  }

  function toFraction(v, maxDen) {
    maxDen = maxDen || 1000;
    if (!isFinite(v)) return null;
    const s = v < 0 ? -1 : 1;
    const a = Math.abs(v);
    for (let d = 1; d <= maxDen; d++) {
      const n = Math.round(a * d);
      if (Math.abs(n / d - a) < 1e-9 * Math.max(1, a)) return { n: s * n, d };
    }
    return null;
  }

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; }

  const MINUS = '\u2212';
  function minus(s) { return String(s).replace(/-/g, MINUS); }

  function groupIN(n) {
    try { return n.toLocaleString('en-IN', { maximumFractionDigits: 3 }); } catch (e) { return String(n); }
  }

  function isTerminating(v, places) {
    const k = Math.pow(10, places || 3);
    return Math.abs(Math.round(v * k) / k - v) < 1e-9 * Math.max(1, Math.abs(v));
  }

  /** General display: integers, short decimals, otherwise a fraction. */
  function fmt(v, opts) {
    opts = opts || {};
    v = clean(v);
    if (Number.isInteger(v)) return minus(opts.group ? groupIN(v) : String(v));
    if (isTerminating(v, 3)) return minus(opts.group ? groupIN(+v.toFixed(3)) : String(+v.toFixed(3)));
    const f = toFraction(v);
    if (f) {
      const fr = minus(f.n + '/' + f.d);
      return opts.approx ? fr + ' ≈ ' + minus((+v.toFixed(2)).toString()) : fr;
    }
    return minus(v.toFixed(3));
  }

  /** Exact display preferring fractions (used for coordinates). */
  function fmtExact(v) {
    v = clean(v);
    if (Number.isInteger(v)) return minus(String(v));
    const f = toFraction(v);
    if (f) return minus(f.n + '/' + f.d);
    return minus(v.toFixed(3));
  }

  function fmtCoef(abs) {
    abs = clean(abs);
    if (Number.isInteger(abs) || isTerminating(abs, 3)) return fmt(abs);
    return '(' + fmtExact(abs) + ')';
  }

  function fmtLinear(a, b, r, names) {
    names = names || ['x', 'y'];
    let s = '';
    [[a, names[0]], [b, names[1]]].forEach(([k, v]) => {
      k = clean(k);
      if (!k) return;
      const abs = Math.abs(k);
      const body = (abs === 1 ? '' : fmtCoef(abs)) + v;
      if (!s) s = (k < 0 ? MINUS : '') + body;
      else s += (k < 0 ? ' ' + MINUS + ' ' : ' + ') + body;
    });
    r = clean(r || 0);
    if (r) s += s ? (r < 0 ? ' ' + MINUS + ' ' : ' + ') + fmt(Math.abs(r)) : fmt(r);
    return s || '0';
  }

  function fmtConstraint(c) {
    if (c.text) return c.text;
    return fmtLinear(c.a, c.b) + ' ' + OPS[c.op] + ' ' + fmt(c.c);
  }
  function fmtEquation(c) { return fmtLinear(c.a, c.b) + ' = ' + fmt(c.c); }
  function fmtPoint(x, y) { return '(' + fmtExact(x) + ', ' + fmtExact(y) + ')'; }
  function fmtObjective(o) { return (o.name || 'Z') + ' = ' + (o.text || fmtLinear(o.p, o.q, o.r)); }

  /** Divide an all-integer relation by the gcd of its coefficients (for neat display). */
  function simplify(a, b, c) {
    const all = [a, b, c].map(clean);
    if (!all.every(Number.isInteger)) return { a, b, c };
    const g = all.reduce((m, v) => gcd(m, v), 0) || 1;
    return { a: a / g, b: b / g, c: c / g };
  }

  function prettify(str) {
    return str
      .replace(/<=/g, '≤').replace(/>=/g, '≥')
      .replace(/\s*([≤≥=<>])\s*/g, ' $1 ')
      .replace(/(\S)\s*([+])\s*/g, '$1 $2 ')
      .replace(/(\S)\s*-\s*/g, '$1 ' + MINUS + ' ')
      .replace(/^\s*-/, MINUS)
      .replace(/([≤≥=<>]) -/g, '$1 ' + MINUS)
      .replace(/\*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ---------- parsing ---------- */

  function parseNumber(s) {
    s = String(s).trim().replace(/\u2212/g, '-');
    if (!s) return NaN;
    if (s.includes('/')) {
      const [n, d] = s.split('/');
      return parseFloat(n) / parseFloat(d);
    }
    return parseFloat(s);
  }

  function parseExpr(str) {
    const out = { x: 0, y: 0, k: 0 };
    let s = str.replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\*/g, '');
    if (!s) throw new Error('Empty expression');
    s = s.replace(/-/g, '+-');
    s.split('+').filter(Boolean).forEach(tok => {
      const m = tok.match(/^(-?)(\d*\.?\d+(?:\/\d*\.?\d+)?)?([xy])?$/i);
      if (!m || (!m[2] && !m[3])) throw new Error('Cannot read term "' + tok + '"');
      const sign = m[1] ? -1 : 1;
      const num = m[2] ? parseNumber(m[2]) : 1;
      const v = m[3] ? m[3].toLowerCase() : 'k';
      out[v] += sign * num;
    });
    return out;
  }

  /** Parse "5x + y <= 100", "x <= y", "y >= 4x" into {a,b,op,c}. */
  function parseConstraint(str, meta) {
    const s = str.replace(/≤/g, '<=').replace(/≥/g, '>=');
    const m = s.match(/^(.*?)(<=|>=|=|<|>)(.*)$/);
    if (!m) throw new Error('No inequality sign in "' + str + '"');
    const L = parseExpr(m[1]);
    const R = parseExpr(m[3]);
    const a = clean(L.x - R.x), b = clean(L.y - R.y), c = clean(R.k - L.k);
    if (!a && !b) throw new Error('Constraint must contain x or y');
    return Object.assign({ a, b, op: m[2], c, text: prettify(str) }, meta || {});
  }

  function nonNegativity() {
    return [
      { a: 1, b: 0, op: '>=', c: 0, nonneg: true, text: 'x ≥ 0' },
      { a: 0, b: 1, op: '>=', c: 0, nonneg: true, text: 'y ≥ 0' }
    ];
  }

  /* ---------- geometry ---------- */

  function norm(c) { return Math.hypot(c.a, c.b) || 1; }
  function lhs(c, x, y) { return c.a * x + c.b * y; }
  function signedDistance(c, x, y) { return (lhs(c, x, y) - c.c) / norm(c); }
  function pointTol(x, y) { return TOL * Math.max(1, Math.abs(x), Math.abs(y)); }

  function satisfies(c, x, y) {
    const d = signedDistance(c, x, y), t = pointTol(x, y);
    switch (c.op) {
      case '<=': return d <= t;
      case '>=': return d >= -t;
      case '=': return Math.abs(d) <= t;
      case '<': return d < -t;
      case '>': return d > t;
    }
    return false;
  }
  function onLine(c, x, y) { return Math.abs(signedDistance(c, x, y)) <= pointTol(x, y); }
  function isFeasible(cons, x, y) { return cons.every(c => satisfies(c, x, y)); }

  function intersect(c1, c2) {
    const det = c1.a * c2.b - c2.a * c1.b;
    if (Math.abs(det) < 1e-12 * norm(c1) * norm(c2)) return null;
    return {
      x: clean((c1.c * c2.b - c2.c * c1.b) / det),
      y: clean((c1.a * c2.c - c2.a * c1.c) / det)
    };
  }

  function samePoint(p, q) {
    const t = 1e-6 * Math.max(1, Math.abs(p.x), Math.abs(p.y));
    return Math.abs(p.x - q.x) <= t && Math.abs(p.y - q.y) <= t;
  }

  /** All corner points (vertices) of the feasible region. */
  function vertices(cons) {
    const pts = [];
    for (let i = 0; i < cons.length; i++) {
      for (let j = i + 1; j < cons.length; j++) {
        const p = intersect(cons[i], cons[j]);
        if (!p || !isFeasible(cons, p.x, p.y)) continue;
        if (pts.some(q => samePoint(p, q))) continue;
        pts.push(p);
      }
    }
    pts.forEach(p => {
      p.lines = cons.map((c, k) => (onLine(c, p.x, p.y) ? k : -1)).filter(k => k >= 0);
    });
    return pts;
  }

  function inRecessionCone(cons, dx, dy) {
    return cons.every(c => {
      const s = (c.a * dx + c.b * dy) / norm(c);
      if (c.op === '<=' || c.op === '<') return s <= 1e-9;
      if (c.op === '>=' || c.op === '>') return s >= -1e-9;
      return Math.abs(s) <= 1e-9;
    });
  }

  /**
   * Directions along which the feasible region extends forever.
   * In 2-D the extreme rays of the recession cone lie along boundary-line
   * directions, so testing those (plus the axes) is exhaustive.
   */
  function recessionRays(cons) {
    const cands = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    cons.forEach(c => cands.push([c.b, -c.a], [-c.b, c.a]));
    const rays = [];
    cands.forEach(([dx, dy]) => {
      const L = Math.hypot(dx, dy);
      if (!L) return;
      dx /= L; dy /= L;
      if (!inRecessionCone(cons, dx, dy)) return;
      if (rays.some(r => Math.abs(r.dx - dx) < 1e-9 && Math.abs(r.dy - dy) < 1e-9)) return;
      rays.push({ dx: clean(dx), dy: clean(dy) });
    });
    return rays;
  }

  function extremeRays(rays) {
    if (rays.length <= 1) return rays.slice();
    const withAng = rays.map(r => ({ r, t: Math.atan2(r.dy, r.dx) })).sort((p, q) => p.t - q.t);
    let gap = -1, at = 0;
    for (let i = 0; i < withAng.length; i++) {
      const a = withAng[i].t, b = i + 1 < withAng.length ? withAng[i + 1].t : withAng[0].t + 2 * Math.PI;
      if (b - a > gap) { gap = b - a; at = i; }
    }
    const first = withAng[(at + 1) % withAng.length].r, last = withAng[at].r;
    return first === last ? [first] : [first, last];
  }

  function sharesLine(p, q) { return p.lines.some(l => q.lines.includes(l)); }

  function orderVertices(pts, unbounded) {
    const n = pts.length;
    if (n === 0) return pts;
    if (n >= 3) {
      const cx = pts.reduce((s, p) => s + p.x, 0) / n, cy = pts.reduce((s, p) => s + p.y, 0) / n;
      pts.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
    }
    let start = null;
    if (unbounded && n >= 3) {
      for (let i = 0; i < n; i++) if (!sharesLine(pts[i], pts[(i + 1) % n])) start = (i + 1) % n;
    }
    if (start === null) {
      start = 0;
      pts.forEach((p, i) => {
        const b = pts[start];
        if (p.x + p.y < b.x + b.y - 1e-9 || (Math.abs(p.x + p.y - b.x - b.y) < 1e-9 && p.y < b.y)) start = i;
      });
    }
    return pts.slice(start).concat(pts.slice(0, start));
  }

  function key(x, y) { return fmtExact(x) + ',' + fmtExact(y); }

  function labelVertices(pts, labels) {
    const letters = 'ABCDEFGHIJKLMNPQRSTUVW'.split('');
    let k = 0;
    pts.forEach(p => {
      const custom = labels && labels[key(p.x, p.y).replace(/\u2212/g, '-')];
      if (custom) p.label = custom;
      else if (p.x === 0 && p.y === 0) p.label = 'O';
      else p.label = letters[k++] || ('P' + k);
    });
    return pts;
  }

  /**
   * Full analysis of a problem {constraints, objective:{p,q,r,type}, labels}.
   */
  function analyze(problem) {
    const cons = problem.constraints;
    const o = problem.objective || { p: 0, q: 0, r: 0, type: 'max' };
    const r = o.r || 0;
    const Z = (x, y) => clean(o.p * x + o.q * y + r);
    let verts = vertices(cons);
    const feasible = verts.length > 0;
    const rays = feasible ? recessionRays(cons) : [];
    const bounded = feasible && rays.length === 0;
    verts = orderVertices(verts, !bounded);
    labelVertices(verts, problem.labels);
    if (problem.labels) {
      const order = Object.values(problem.labels);
      const rank = v => (order.indexOf(v.label) + 1 || 999);
      verts.sort((p, q) => rank(p) - rank(q));
    }
    verts.forEach(v => { v.z = Z(v.x, v.y); });

    function optimum(kind) {
      if (!feasible) return { exists: false, reason: 'infeasible' };
      const sign = kind === 'max' ? 1 : -1;
      let best = verts[0].z;
      verts.forEach(v => { if (sign * v.z > sign * best) best = v.z; });
      const tz = 1e-7 * Math.max(1, Math.abs(best));
      const points = verts.filter(v => Math.abs(v.z - best) <= tz);
      const escapes = rays.filter(d => sign * (o.p * d.dx + o.q * d.dy) > 1e-9);
      if (escapes.length) {
        return { exists: false, reason: 'unbounded', candidate: best, candidatePoints: points, escapes };
      }
      const flat = rays.filter(d => Math.abs(o.p * d.dx + o.q * d.dy) <= 1e-9);
      return {
        exists: true, value: best, points,
        multiple: points.length > 1 || flat.length > 0,
        alongRay: flat.length > 0
      };
    }

    return {
      constraints: cons, objective: o, Z, feasible, bounded,
      vertices: verts, rays, extremeRays: extremeRays(rays),
      max: optimum('max'), min: optimum('min')
    };
  }

  /** Textbook test: does the open half-plane Z > M (or Z < m) meet the feasible region? */
  function halfPlaneMeetsRegion(an, M, dir) {
    const o = an.objective, sign = dir === '>' ? 1 : -1;
    const t = 1e-7 * Math.max(1, Math.abs(M));
    if (an.vertices.some(v => sign * (v.z - M) > t)) return true;
    return an.rays.some(d => sign * (o.p * d.dx + o.q * d.dy) > 1e-9);
  }

  /* ---------- polygon clipping (for drawing) ---------- */

  function clipHalf(poly, c, opOverride) {
    const op = opOverride || c.op;
    if (op === '=') return clipHalf(clipHalf(poly, c, '<='), c, '>=');
    const le = op === '<=' || op === '<';
    const f = p => (le ? c.c - lhs(c, p.x, p.y) : lhs(c, p.x, p.y) - c.c) / norm(c);
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const P = poly[i], Q = poly[(i + 1) % poly.length];
      const fp = f(P), fq = f(Q);
      const pin = fp >= -1e-12, qin = fq >= -1e-12;
      if (pin) out.push(P);
      if (pin !== qin) {
        const t = fp / (fp - fq);
        out.push({ x: P.x + t * (Q.x - P.x), y: P.y + t * (Q.y - P.y) });
      }
    }
    return out;
  }

  function rectPoly(v) {
    return [{ x: v.xmin, y: v.ymin }, { x: v.xmax, y: v.ymin }, { x: v.xmax, y: v.ymax }, { x: v.xmin, y: v.ymax }];
  }

  function regionPolygon(cons, view) {
    let poly = rectPoly(view);
    for (const c of cons) { poly = clipHalf(poly, c); if (poly.length < 3) return []; }
    return poly;
  }

  function polyArea(poly) {
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      s += p.x * q.y - q.x * p.y;
    }
    return Math.abs(s) / 2;
  }

  /** Visible segment of the line ax + by = c inside the view rectangle. */
  function lineInView(c, v) {
    const pts = [];
    const add = (x, y) => {
      const ex = 1e-9 * (v.xmax - v.xmin), ey = 1e-9 * (v.ymax - v.ymin);
      if (x < v.xmin - ex || x > v.xmax + ex || y < v.ymin - ey || y > v.ymax + ey) return;
      if (!pts.some(p => Math.abs(p.x - x) <= ex * 1e3 && Math.abs(p.y - y) <= ey * 1e3)) pts.push({ x, y });
    };
    if (c.b !== 0) { add(v.xmin, (c.c - c.a * v.xmin) / c.b); add(v.xmax, (c.c - c.a * v.xmax) / c.b); }
    if (c.a !== 0) { add((c.c - c.b * v.ymin) / c.a, v.ymin); add((c.c - c.b * v.ymax) / c.a, v.ymax); }
    if (pts.length < 2) return null;
    pts.sort((p, q) => (p.x - q.x) || (p.y - q.y));
    return [pts[0], pts[pts.length - 1]];
  }

  /* ---------- view & ticks ---------- */

  function niceNumber(x) {
    if (x <= 0) return 1;
    const e = Math.floor(Math.log10(x)), f = x / Math.pow(10, e);
    const nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10;
    return nf * Math.pow(10, e);
  }

  function autoView(cons, an) {
    const xs = [0], ys = [0];
    (an ? an.vertices : []).forEach(v => { xs.push(v.x); ys.push(v.y); });
    cons.forEach(c => {
      if (c.nonneg) return;
      if (c.a && c.c / c.a > 0) xs.push(c.c / c.a);
      if (c.b && c.c / c.b > 0) ys.push(c.c / c.b);
    });
    let xmax = Math.max.apply(null, xs), ymax = Math.max.apply(null, ys);
    const grow = an && an.feasible && !an.bounded ? 1.3 : 1.15;
    xmax *= grow; ymax *= grow;
    if (xmax <= 0) xmax = 1;
    if (ymax <= 0) ymax = 1;
    xmax = Math.max(xmax, 0.4 * ymax);
    ymax = Math.max(ymax, 0.4 * xmax);
    let xmin = Math.min(0, Math.min.apply(null, xs)), ymin = Math.min(0, Math.min.apply(null, ys));
    xmin -= 0.06 * (xmax - xmin);
    ymin -= 0.06 * (ymax - ymin);
    return { xmin, xmax, ymin, ymax };
  }

  function ticks(min, max, target) {
    const step = niceNumber((max - min) / (target || 8));
    const out = [];
    for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) out.push(clean(t));
    return { step, values: out };
  }

  /* ---------- problem helper ---------- */

  function buildProblem(def) {
    const cons = def.constraints.map(c => (typeof c === 'string' ? parseConstraint(c) : Object.assign({}, c)));
    if (def.nonneg !== false) cons.push.apply(cons, nonNegativity());
    let objective = def.objective;
    if (typeof objective.expr === 'string') {
      const e = parseExpr(objective.expr);
      objective = Object.assign({ p: e.x, q: e.y, r: e.k }, objective);
    }
    return Object.assign({}, def, { constraints: cons, objective });
  }

  return {
    OPS, FLIP, clean, toFraction, gcd, fmt, fmtExact, fmtCoef, fmtLinear, fmtConstraint, fmtEquation,
    fmtPoint, fmtObjective, simplify, prettify, parseNumber, parseExpr, parseConstraint, nonNegativity,
    satisfies, onLine, isFeasible, intersect, vertices, recessionRays, extremeRays, analyze,
    halfPlaneMeetsRegion, clipHalf, rectPoly, regionPolygon, polyArea, lineInView, niceNumber, autoView,
    ticks, buildProblem, signedDistance, key
  };
});
