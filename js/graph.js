/*
 * LPPGraph — reusable, resizable SVG Cartesian graph for LPP problems.
 * Rendering only: all geometry comes from LPP core.
 *
 * state keys:
 *   lines: [constraint index]     constraint boundary lines to draw
 *   shades: [constraint index]    half-planes to shade
 *   focus: index                  emphasise one constraint
 *   intercepts: index             show the two plotting points of a line
 *   feasible: bool                feasible region; wash: bool grey-out infeasible part
 *   corners: bool | 'pending'     corner points; cornerZ: bool show Z at corners
 *   highlight: 'max'|'min'|'both' optimum emphasis
 *   iso: {k}                      objective line Z = k
 *   halfTest: {M, dir:'>'|'<'}    open half-plane test for unbounded regions
 *   rays: bool, circle: bool      unbounded arrows / enclosing circle
 *   testPoint: {x,y}, extraPoints: [{x,y,label,color}]
 */
(function (root) {
  'use strict';
  const LPP = root.LPP;
  const NS = 'http://www.w3.org/2000/svg';
  const PALETTE = ['#2563eb', '#dc2626', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#57534e'];
  const AXIS_COLOR = '#64748b';
  let uid = 0;

  function colorOf(cons, i) {
    if (!cons[i] || cons[i].nonneg) return AXIS_COLOR;
    let k = 0;
    for (let j = 0; j < i; j++) if (!cons[j].nonneg) k++;
    return PALETTE[k % PALETTE.length];
  }
  function lineName(cons, i) {
    let k = 0;
    for (let j = 0; j <= i; j++) if (!cons[j].nonneg) k++;
    return 'L' + k;
  }

  function el(tag, attrs, parent, text) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  class LPPGraph {
    constructor(host, opts) {
      this.opts = Object.assign({ interactive: true, toolbar: true, readout: true, clickTest: false, minHeight: 320 }, opts || {});
      this.id = 'g' + (++uid);
      this.state = {};
      this.prevKeys = new Set();
      this.listeners = {};
      this.host = host;
      this.wrap = document.createElement('div');
      this.wrap.className = 'graph-wrap' + (this.opts.mini ? ' mini' : '');
      if (this.opts.height) this.wrap.style.height = this.opts.height + 'px';
      host.appendChild(this.wrap);

      if (this.opts.toolbar && !this.opts.mini) {
        const tb = document.createElement('div');
        tb.className = 'graph-toolbar';
        tb.innerHTML =
          '<button type="button" data-a="in" title="Zoom in" aria-label="Zoom in">+</button>' +
          '<button type="button" data-a="out" title="Zoom out" aria-label="Zoom out">−</button>' +
          '<button type="button" data-a="fit" title="Fit to region">Fit</button>' +
          '<button type="button" data-a="full" title="Expand / restore" aria-label="Expand graph">⤢</button>';
        tb.addEventListener('click', e => {
          const a = e.target.closest('button') && e.target.closest('button').dataset.a;
          if (a === 'in') this.zoom(0.8);
          if (a === 'out') this.zoom(1.25);
          if (a === 'fit') { this.fit(); this.render(false); }
          if (a === 'full') { this.wrap.classList.toggle('expanded'); document.body.classList.toggle('no-scroll', this.wrap.classList.contains('expanded')); }
        });
        this.wrap.appendChild(tb);
      }
      this.svg = el('svg', { class: 'lpp-svg', role: 'img', 'aria-label': 'Graph of the linear programming problem' });
      this.wrap.appendChild(this.svg);
      if (this.opts.readout && !this.opts.mini) {
        this.readout = document.createElement('div');
        this.readout.className = 'graph-readout';
        this.readout.textContent = 'Move over the graph to read coordinates';
        this.wrap.appendChild(this.readout);
      }
      this.pop = document.createElement('div');
      this.pop.className = 'graph-pop hidden';
      this.wrap.appendChild(this.pop);

      if (this.opts.interactive && !this.opts.mini) this.bindPointer();
      this.ro = new ResizeObserver(() => {
        const r = this.wrap.getBoundingClientRect();
        if (Math.round(r.width) === this.W && Math.round(r.height) === this.H) return;
        this.render(false);
      });
      this.ro.observe(this.wrap);
    }

    on(evt, fn) { (this.listeners[evt] = this.listeners[evt] || []).push(fn); return this; }
    emit(evt, data) { (this.listeners[evt] || []).forEach(f => f(data)); }

    setProblem(problem, analysis, view) {
      this.problem = problem;
      this.an = analysis || LPP.analyze(problem);
      if (view) this.view = Object.assign({}, view); else this.fit();
      this.prevKeys = new Set();
      return this;
    }
    fit() { if (this.problem) this.view = LPP.autoView(this.problem.constraints, this.an); }
    zoom(f) {
      const v = this.view, cx = (v.xmin + v.xmax) / 2, cy = (v.ymin + v.ymax) / 2;
      this.view = { xmin: cx - (cx - v.xmin) * f, xmax: cx + (v.xmax - cx) * f, ymin: cy - (cy - v.ymin) * f, ymax: cy + (v.ymax - cy) * f };
      this.render(false);
    }

    setState(state, animate) {
      this.state = Object.assign({}, state);
      this.render(animate !== false);
    }
    update(patch, animate) { this.setState(Object.assign({}, this.state, patch), animate); }

    /* ---------- coordinate mapping ---------- */
    layout() {
      const r = this.wrap.getBoundingClientRect();
      this.W = Math.max(200, Math.round(r.width || 600));
      this.H = Math.max(this.opts.mini ? 140 : this.opts.minHeight, Math.round(r.height || 420));
      const mini = this.opts.mini;
      this.pad = mini ? { l: 22, r: 8, t: 8, b: 18 } : { l: 52, r: 18, t: 18, b: 42 };
      const v = this.view, p = this.pad;
      const sx = (this.W - p.l - p.r) / (v.xmax - v.xmin), sy = (this.H - p.t - p.b) / (v.ymax - v.ymin);
      this.X = x => p.l + (x - v.xmin) * sx;
      this.Y = y => this.H - p.b - (y - v.ymin) * sy;
      this.iX = px => v.xmin + (px - p.l) / sx;
      this.iY = py => v.ymin + (this.H - p.b - py) / sy;
      this.sx = sx; this.sy = sy;
    }
    toMath(evt) {
      const pt = this.svg.createSVGPoint();
      pt.x = evt.clientX; pt.y = evt.clientY;
      const m = pt.matrixTransform(this.svg.getScreenCTM().inverse());
      return { x: this.iX(m.x), y: this.iY(m.y), px: m.x, py: m.y };
    }
    path(poly) { return poly.map((q, i) => (i ? 'L' : 'M') + this.X(q.x).toFixed(2) + ' ' + this.Y(q.y).toFixed(2)).join(' ') + ' Z'; }

    /* ---------- rendering ---------- */
    render(animate) {
      if (!this.problem || !this.view) return;
      this.layout();
      const svg = this.svg, S = this.state, cons = this.problem.constraints, an = this.an, v = this.view;
      const W = this.W, H = this.H, X = this.X, Y = this.Y, mini = this.opts.mini;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      const keys = new Set();
      const anim = (node, key, cls, delay) => {
        keys.add(key);
        if (animate && !this.prevKeys.has(key)) {
          node.classList.add(cls);
          if (delay) node.style.animationDelay = delay + 'ms';
        }
        return node;
      };

      /* defs */
      const defs = el('defs', null, svg);
      const clipId = this.id + '-clip';
      const cp = el('clipPath', { id: clipId }, defs);
      el('rect', { x: this.pad.l, y: this.pad.t, width: W - this.pad.l - this.pad.r, height: H - this.pad.t - this.pad.b }, cp);
      const hatch = (id, color, op) => {
        const pt = el('pattern', { id, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
        el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: color, 'stroke-width': 2, 'stroke-opacity': op }, pt);
      };
      hatch(this.id + '-wash', '#94a3b8', 0.55);
      hatch(this.id + '-half', '#ea580c', 0.6);
      const mk = el('marker', { id: this.id + '-arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'context-stroke' }, mk);
      ['#0f172a', '#16a34a', '#ea580c'].forEach((c, i) => {
        const m = el('marker', { id: this.id + '-arr' + i, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
        el('path', { d: 'M0,0 L10,5 L0,10 z', fill: c }, m);
      });

      /* grid & ticks */
      const gGrid = el('g', { class: 'grid' }, svg);
      const tx = LPP.ticks(v.xmin, v.xmax, mini ? 5 : Math.max(4, Math.round((W - 70) / 85)));
      const ty = LPP.ticks(v.ymin, v.ymax, mini ? 5 : Math.max(4, Math.round((H - 60) / 50)));
      tx.values.forEach(t => el('line', { x1: X(t), y1: Y(v.ymin), x2: X(t), y2: Y(v.ymax), class: t === 0 ? 'axis-line' : 'grid-line' }, gGrid));
      ty.values.forEach(t => el('line', { x1: X(v.xmin), y1: Y(t), x2: X(v.xmax), y2: Y(t), class: t === 0 ? 'axis-line' : 'grid-line' }, gGrid));

      const gPlot = el('g', { 'clip-path': 'url(#' + clipId + ')' }, svg);
      const rect = LPP.rectPoly(v);

      /* half-plane shading */
      (S.shades || []).forEach(i => {
        const c = cons[i];
        if (!c) return;
        const poly = LPP.clipHalf(rect, c);
        if (poly.length < 3) return;
        const node = el('path', { d: this.path(poly), fill: colorOf(cons, i), 'fill-opacity': c.nonneg ? 0.07 : (S.focus === i ? 0.2 : 0.12), class: 'shade' }, gPlot);
        anim(node, 'shade-' + i, 'anim-fade');
      });

      /* feasible region */
      const region = an.feasible ? LPP.regionPolygon(cons, v) : [];
      this.regionPoly = region;
      if (S.feasible) {
        if (S.wash) {
          let d = this.path(rect);
          if (region.length >= 3) d += ' ' + this.path(region);
          const node = el('path', { d, fill: 'url(#' + this.id + '-wash)', 'fill-rule': 'evenodd', class: 'wash' }, gPlot);
          anim(node, 'wash', 'anim-fade');
        }
        if (region.length >= 3) {
          const node = el('path', { d: this.path(region), class: 'feasible' + (an.bounded ? '' : ' unbounded') }, gPlot);
          anim(node, 'feasible', 'anim-fade');
          if (!mini && S.regionLabel !== false) {
            const c = this.labelPoint(region);
            const t = el('text', { x: c.x, y: c.y, class: 'region-label', 'text-anchor': 'middle' }, gPlot, an.bounded ? 'Feasible region' : 'Feasible region (unbounded)');
            anim(t, 'feasible-label', 'anim-fade', 400);
          }
        }
      }

      /* open half-plane test */
      if (S.halfTest && isFinite(S.halfTest.M)) {
        const o = an.objective;
        const hc = { a: o.p, b: o.q, c: S.halfTest.M - (o.r || 0) };
        const op = S.halfTest.dir === '>' ? '>=' : '<=';
        const half = LPP.clipHalf(rect, hc, op);
        if (half.length >= 3) anim(el('path', { d: this.path(half), fill: 'url(#' + this.id + '-half)', class: 'half-test' }, gPlot), 'half', 'anim-fade');
        if (region.length >= 3 && half.length >= 3) {
          const common = LPP.clipHalf(region, hc, op);
          const areaPx = LPP.polyArea(common.map(q => ({ x: X(q.x), y: Y(q.y) })));
          if (areaPx > 4) anim(el('path', { d: this.path(common), class: 'half-common' }, gPlot), 'half-common', 'anim-fade', 500);
        }
        const seg = LPP.lineInView(hc, v);
        if (seg) anim(el('line', { x1: X(seg[0].x), y1: Y(seg[0].y), x2: X(seg[1].x), y2: Y(seg[1].y), class: 'half-line' }, gPlot), 'half-line', 'anim-fade');
      }

      /* axes (drawn after shading) */
      const gAx = el('g', { class: 'axes' }, svg);
      const x0 = Math.min(Math.max(0, v.xmin), v.xmax), y0 = Math.min(Math.max(0, v.ymin), v.ymax);
      el('line', { x1: X(v.xmin), y1: Y(y0), x2: X(v.xmax) + 6, y2: Y(y0), class: 'axis', 'marker-end': 'url(#' + this.id + '-arr0)' }, gAx);
      el('line', { x1: X(x0), y1: Y(v.ymin), x2: X(x0), y2: Y(v.ymax) - 6, class: 'axis', 'marker-end': 'url(#' + this.id + '-arr0)' }, gAx);
      tx.values.forEach(t => {
        if (t === 0) return;
        el('line', { x1: X(t), y1: Y(y0) - 3, x2: X(t), y2: Y(y0) + 3, class: 'tick' }, gAx);
        el('text', { x: X(t), y: Math.min(Y(y0) + (mini ? 11 : 16), H - 2), class: 'tick-label', 'text-anchor': 'middle' }, gAx, LPP.fmt(t));
      });
      ty.values.forEach(t => {
        if (t === 0) return;
        el('line', { x1: X(x0) - 3, y1: Y(t), x2: X(x0) + 3, y2: Y(t), class: 'tick' }, gAx);
        el('text', { x: Math.max(X(x0) - 6, mini ? 18 : 30), y: Y(t) + 4, class: 'tick-label', 'text-anchor': 'end' }, gAx, LPP.fmt(t));
      });
      if (!mini) {
        el('text', { x: X(x0) - 6, y: Y(y0) + 15, class: 'tick-label', 'text-anchor': 'end' }, gAx, 'O');
        el('text', { x: W - this.pad.r, y: Y(y0) - 8, class: 'axis-name', 'text-anchor': 'end' }, gAx, 'X');
        el('text', { x: X(x0) + 10, y: this.pad.t + 10, class: 'axis-name' }, gAx, 'Y');
        if (this.problem.vars) {
          el('text', { x: W - this.pad.r, y: H - 6, class: 'axis-caption', 'text-anchor': 'end' }, gAx, 'x = ' + this.problem.vars.x);
          el('text', { x: X(x0) + 28, y: this.pad.t + 12, class: 'axis-caption' }, gAx, 'y = ' + this.problem.vars.y);
        }
      }

      /* constraint lines */
      const gLines = el('g', { class: 'lines' }, svg);
      const linesShown = S.lines || [];
      linesShown.forEach((i, order) => {
        const c = cons[i];
        if (!c || c.nonneg) return;
        const seg = LPP.lineInView(c, v);
        if (!seg) return;
        const color = colorOf(cons, i);
        const x1 = X(seg[0].x), y1 = Y(seg[0].y), x2 = X(seg[1].x), y2 = Y(seg[1].y);
        const len = Math.hypot(x2 - x1, y2 - y1);
        const ln = el('line', { x1, y1, x2, y2, stroke: color, class: 'c-line' + (S.focus === i ? ' focus' : '') + (S.focus != null && S.focus !== i ? ' dim' : '') }, gLines);
        if (animate && !this.prevKeys.has('line-' + i)) {
          ln.style.strokeDasharray = len;
          ln.style.strokeDashoffset = len;
          ln.classList.add('anim-draw');
        }
        keys.add('line-' + i);
        if (!mini) this.lineLabel(gLines, c, i, seg, order, color, animate);
        if ((S.shades || []).includes(i) && !mini) anim(this.sideArrow(gLines, c, seg, color, order), 'arrow-' + i, 'anim-fade');
      });

      /* intercept / plotting points */
      if (S.intercepts != null && cons[S.intercepts] && root.LPPExplain) {
        const pts = root.LPPExplain.linePoints(cons[S.intercepts], v);
        pts.forEach((q, k) => {
          const g = el('g', { class: 'ipoint' }, svg);
          el('circle', { cx: X(q.x), cy: Y(q.y), r: 5, fill: colorOf(cons, S.intercepts) }, g);
          el('text', { x: X(q.x) + 8, y: Y(q.y) - 8, class: 'pt-label' }, g, LPP.fmtPoint(q.x, q.y));
          anim(g, 'ip-' + S.intercepts + '-' + k, 'anim-pop', 100 + k * 250);
        });
      }

      /* iso-objective line */
      if (S.iso && isFinite(S.iso.k)) {
        const o = an.objective;
        if (o.p || o.q) {
          const ic = { a: o.p, b: o.q, c: S.iso.k - (o.r || 0) };
          const seg = LPP.lineInView(ic, v);
          if (seg) {
            const g = el('g', { class: 'iso' }, svg);
            el('line', { x1: X(seg[0].x), y1: Y(seg[0].y), x2: X(seg[1].x), y2: Y(seg[1].y), class: 'iso-line' }, g);
            if (!mini) {
              const t = 0.8, mx = seg[0].x + (seg[1].x - seg[0].x) * t, my = seg[0].y + (seg[1].y - seg[0].y) * t;
              el('text', { x: Math.min(X(mx) + 8, W - 110), y: Math.min(Math.max(Y(my) - 8, 28), H - this.pad.b - 6), class: 'iso-label' }, g, 'Z = ' + LPP.fmt(S.iso.k, { group: true }));
            }
            anim(g, 'iso', 'anim-fade');
          }
        }
      }

      /* unbounded rays & enclosing circle */
      if (S.rays && !an.bounded && an.feasible && !mini) this.drawRays(svg, animate, keys);
      if (S.circle && an.bounded && an.vertices.length) {
        const ps = an.vertices.map(q => ({ x: X(q.x), y: Y(q.y) }));
        const cx = ps.reduce((s, q) => s + q.x, 0) / ps.length, cy = ps.reduce((s, q) => s + q.y, 0) / ps.length;
        const r = Math.max.apply(null, ps.map(q => Math.hypot(q.x - cx, q.y - cy))) + 16;
        const g = el('g', null, svg);
        el('circle', { cx, cy, r, class: 'enclose' }, g);
        if (!mini) el('text', { x: cx, y: cy - r - 6, 'text-anchor': 'middle', class: 'enclose-label' }, g, 'Can be enclosed in a circle ⇒ bounded');
        anim(g, 'circle', 'anim-fade');
      }

      /* optimum segment for multiple optimal solutions */
      const optKinds = S.highlight === 'both' ? ['max', 'min'] : S.highlight ? [S.highlight] : [];
      const optimal = new Map();
      optKinds.forEach(kind => {
        const o = an[kind];
        if (!o || !o.exists) return;
        o.points.forEach(p => optimal.set(p, kind));
        if (o.points.length === 2) {
          const [p, q] = o.points;
          anim(el('line', { x1: X(p.x), y1: Y(p.y), x2: X(q.x), y2: Y(q.y), class: 'opt-seg ' + kind }, svg), 'seg-' + kind, 'anim-fade');
        }
      });

      /* corner points */
      if (S.corners && an.feasible) {
        const gC = el('g', { class: 'corners' }, svg);
        const cen = region.length ? this.labelPoint(region, true) : { x: X(0), y: Y(0) };
        an.vertices.forEach((p, k) => {
          const px = X(p.x), py = Y(p.y);
          if (px < this.pad.l - 1 || px > W - this.pad.r + 1 || py < this.pad.t - 1 || py > H - this.pad.b + 1) return;
          const kind = optimal.get(p);
          const g = el('g', { class: 'corner' + (kind ? ' opt ' + kind : ''), tabindex: mini ? null : 0, 'data-k': k, role: 'button', 'aria-label': 'Corner ' + p.label + ' ' + LPP.fmtPoint(p.x, p.y) }, gC);
          if (kind) el('circle', { cx: px, cy: py, r: 13, class: 'opt-ring' }, g);
          el('circle', { cx: px, cy: py, r: mini ? 4 : 6.5, class: 'corner-dot' }, g);
          if (!mini) {
            let dx = px - cen.x, dy = py - cen.y;
            const L = Math.hypot(dx, dy) || 1;
            dx /= L; dy /= L;
            let lx = px + dx * 16, ly = py + dy * 16 + 4;
            let anchor = dx > 0.3 ? 'start' : dx < -0.3 ? 'end' : 'middle';
            // keep labels of points on the x-axis clear of the tick labels
            if (p.y === 0 && p.x !== 0) { lx = px + 9; ly = py - 24; anchor = 'start'; }
            if (p.x === 0 && p.y === 0) { lx = px - 8; ly = py + 32; anchor = 'end'; }
            el('text', { x: lx, y: ly, 'text-anchor': anchor, class: 'corner-label' }, g, p.label + LPP.fmtPoint(p.x, p.y));
            if (S.cornerZ) el('text', { x: lx, y: ly + 15, 'text-anchor': anchor, class: 'corner-z' + (kind ? ' ' + kind : '') }, g, 'Z = ' + LPP.fmt(p.z, { group: true }));
          }
          anim(g, 'corner-' + k, 'anim-pop', 150 * k);
          if (S.cornerZ) keys.add('cz-' + k);
        });
      }

      /* test / extra points */
      (S.extraPoints || []).forEach((q, k) => {
        const g = el('g', { class: 'extra-pt' }, svg);
        el('circle', { cx: X(q.x), cy: Y(q.y), r: 6, fill: q.color || '#0f172a', stroke: '#fff', 'stroke-width': 2 }, g);
        if (q.label && !mini) el('text', { x: X(q.x) + 9, y: Y(q.y) - 9, class: 'pt-label' }, g, q.label);
        anim(g, 'xp-' + k + '-' + q.x + '-' + q.y, 'anim-pop');
      });
      if (S.testPoint) {
        const q = S.testPoint, ok = LPP.isFeasible(cons, q.x, q.y);
        const g = el('g', { class: 'test-pt ' + (ok ? 'ok' : 'bad') }, svg);
        el('circle', { cx: X(q.x), cy: Y(q.y), r: 7 }, g);
        el('text', { x: X(q.x) + 10, y: Y(q.y) - 10, class: 'pt-label' }, g, LPP.fmtPoint(q.x, q.y) + (ok ? ' ✓ feasible' : ' ✗ infeasible'));
      }

      if (S.feasible && !an.feasible && !mini) {
        el('text', { x: (this.pad.l + W - this.pad.r) / 2, y: H * 0.45, 'text-anchor': 'middle', class: 'no-region' }, svg, 'No common region ⇒ no feasible solution');
      }
      this.prevKeys = keys;
    }

    labelPoint(poly, pixels) {
      // centroid of the visible polygon, in pixels
      let A = 0, cx = 0, cy = 0;
      const P = poly.map(q => ({ x: this.X(q.x), y: this.Y(q.y) }));
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], f = p.x * q.y - q.x * p.y;
        A += f; cx += (p.x + q.x) * f; cy += (p.y + q.y) * f;
      }
      if (Math.abs(A) < 1e-6) return P[0] || { x: 0, y: 0 };
      return { x: cx / (3 * A), y: cy / (3 * A) + (pixels ? 0 : 4) };
    }

    lineLabel(g, c, i, seg, order, color, animate) {
      const fr = [0.18, 0.78, 0.38, 0.6, 0.28, 0.7][order % 6];
      const px = this.X(seg[0].x + (seg[1].x - seg[0].x) * fr), py = this.Y(seg[0].y + (seg[1].y - seg[0].y) * fr);
      let ang = Math.atan2(this.Y(seg[1].y) - this.Y(seg[0].y), this.X(seg[1].x) - this.X(seg[0].x)) * 180 / Math.PI;
      if (ang > 90) ang -= 180;
      if (ang < -90) ang += 180;
      const t = el('text', { x: px, y: py - 7, fill: color, class: 'line-label', 'text-anchor': 'middle', transform: 'rotate(' + ang.toFixed(1) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')' }, g,
        lineName(this.problem.constraints, i) + ': ' + LPP.fmtEquation(c));
      if (animate && !this.prevKeys.has('line-' + i)) { t.classList.add('anim-fade'); t.style.animationDelay = '700ms'; }
    }

    sideArrow(g, c, seg, color, order) {
      const fr = [0.5, 0.42, 0.55, 0.45, 0.62, 0.36][order % 6];
      const mx = seg[0].x + (seg[1].x - seg[0].x) * fr, my = seg[0].y + (seg[1].y - seg[0].y) * fr;
      const s = c.op === '<=' || c.op === '<' ? -1 : 1;
      let dx = s * c.a * this.sx, dy = -s * c.b * this.sy;
      const L = Math.hypot(dx, dy) || 1;
      dx = dx / L * 26; dy = dy / L * 26;
      const x1 = this.X(mx), y1 = this.Y(my);
      return el('line', { x1, y1, x2: x1 + dx, y2: y1 + dy, stroke: color, class: 'side-arrow', 'marker-end': 'url(#' + this.id + '-arr)' }, g);
    }

    drawRays(svg, animate, keys) {
      const an = this.an, cons = this.problem.constraints;
      const vs = an.vertices;
      if (!vs.length) return;
      const ends = vs.length === 1 ? [vs[0], vs[0]] : [vs[0], vs[vs.length - 1]];
      const g = el('g', { class: 'rays' }, svg);
      an.extremeRays.forEach((r, k) => {
        let from = ends.find(p => p.lines.some(li => Math.abs(cons[li].a * r.dx + cons[li].b * r.dy) < 1e-9)) || ends[k] || ends[0];
        let dx = r.dx * this.sx, dy = -r.dy * this.sy;
        const L = Math.hypot(dx, dy) || 1;
        dx = dx / L; dy = dy / L;
        // start the arrow inside the view, a little way along the ray
        const reach = Math.min(this.W, this.H) * 0.45;
        const x1 = this.X(from.x) + dx * reach * 0.55, y1 = this.Y(from.y) + dy * reach * 0.55;
        el('line', { x1, y1, x2: x1 + dx * 46, y2: y1 + dy * 46, class: 'ray', 'marker-end': 'url(#' + this.id + '-arr1)' }, g);
      });
      keys.add('rays');
      if (animate && !this.prevKeys.has('rays')) g.classList.add('anim-fade');
    }

    /* ---------- pointer interaction ---------- */
    bindPointer() {
      let raf = 0;
      this.svg.addEventListener('mousemove', e => {
        if (!this.readout || raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const m = this.toMath(e);
          if (m.px < this.pad.l || m.px > this.W - this.pad.r || m.py < this.pad.t || m.py > this.H - this.pad.b) return;
          const step = LPP.niceNumber((this.view.xmax - this.view.xmin) / 100);
          const x = LPP.clean(Math.round(m.x / step) * step), y = LPP.clean(Math.round(m.y / step) * step);
          const ok = LPP.isFeasible(this.problem.constraints, x, y);
          this.readout.innerHTML = '<span class="mono">(' + LPP.fmt(x) + ', ' + LPP.fmt(y) + ')</span> ' +
            (this.state.feasible || this.opts.clickTest ? (ok ? '<span class="ok">inside feasible region</span>' : '<span class="bad">outside feasible region</span>') : '');
        });
      });
      this.svg.addEventListener('click', e => {
        const cg = e.target.closest('.corner');
        if (cg) { this.openCorner(+cg.dataset.k, e); return; }
        this.closePop();
        const m = this.toMath(e);
        if (m.px < this.pad.l || m.px > this.W - this.pad.r || m.py < this.pad.t || m.py > this.H - this.pad.b) return;
        const step = LPP.niceNumber((this.view.xmax - this.view.xmin) / 50);
        const x = LPP.clean(Math.round(m.x / step) * step), y = LPP.clean(Math.round(m.y / step) * step);
        this.emit('plotclick', { x, y });
        if (this.opts.clickTest) this.update({ testPoint: { x, y } }, false);
      });
      this.svg.addEventListener('keydown', e => {
        const cg = e.target.closest && e.target.closest('.corner');
        if (cg && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.openCorner(+cg.dataset.k, e); }
      });
    }

    openCorner(k, e) {
      const p = this.an.vertices[k], cons = this.problem.constraints, o = this.an.objective;
      if (!p) return;
      const lines = p.lines.map(i => '<li><span class="swatch" style="background:' + colorOf(cons, i) + '"></span>' +
        (cons[i].nonneg ? (cons[i].a ? 'y-axis (x = 0)' : 'x-axis (y = 0)') : lineName(cons, i) + ': ' + LPP.fmtEquation(cons[i])) + '</li>').join('');
      const sub = (o.p ? LPP.fmt(o.p) + '(' + LPP.fmtExact(p.x) + ')' : '') + (o.q ? (o.p ? ' + ' : '') + LPP.fmt(o.q) + '(' + LPP.fmtExact(p.y) + ')' : '') + (o.r ? ' + ' + LPP.fmt(o.r) : '');
      this.pop.innerHTML = '<button class="pop-close" aria-label="Close">×</button>' +
        '<div class="pop-title">Corner ' + p.label + ' ' + LPP.fmtPoint(p.x, p.y) + '</div>' +
        '<div class="pop-sub">Intersection of:</div><ul>' + lines + '</ul>' +
        (this.state.cornerZ || this.opts.showZ ? '<div class="pop-z">Z = ' + sub + ' = <b>' + LPP.fmt(p.z, { group: true, approx: true }) + '</b></div>' : '<div class="pop-sub">Reveal the Z-table step to see Z here.</div>');
      const r = this.wrap.getBoundingClientRect();
      const cx = (e.clientX || r.left + this.X(p.x)) - r.left, cy = (e.clientY || r.top + this.Y(p.y)) - r.top;
      this.pop.style.left = Math.min(cx + 12, r.width - 250) + 'px';
      this.pop.style.top = Math.max(8, Math.min(cy - 20, r.height - 170)) + 'px';
      this.pop.classList.remove('hidden');
      this.pop.querySelector('.pop-close').onclick = () => this.closePop();
      this.emit('corner', p);
    }
    closePop() { this.pop.classList.add('hidden'); }

    setPaused(paused) { this.wrap.classList.toggle('paused', !!paused); }
    destroy() { this.ro.disconnect(); this.wrap.remove(); }
  }

  LPPGraph.colorOf = colorOf;
  LPPGraph.lineName = lineName;
  LPPGraph.PALETTE = PALETTE;
  root.LPPGraph = LPPGraph;
})(window);

