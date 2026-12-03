/*
 * Interactive widgets embedded in lessons. Each widget: (host, dataset, ctx) => void
 */
(function (root) {
  'use strict';
  const LPP = root.LPP, E = root.LPPExplain;
  const defs = root.LPP_PROBLEMS.list;

  const Data = {
    def: id => defs.find(d => d.id === id),
    get: id => { const d = defs.find(p => p.id === id); return d ? LPP.buildProblem(d) : null; },
    all: () => defs
  };
  root.LPPData = Data;

  function h(html) { const t = document.createElement('div'); t.innerHTML = html.trim(); return t.firstChild; }
  function onInput(el, fn) { el.addEventListener('input', fn); }

  const W = {};

  /* Lesson 1 — try different plans for the furniture dealer */
  W['dealer-explorer'] = host => {
    const pr = Data.get('dealer');
    const box = h('<div class="widget-card two-col">' +
      '<div class="w-graph"></div>' +
      '<div class="w-panel">' +
      '<h4>Try a plan</h4>' +
      '<label class="slider">Tables x = <b data-o="x">10</b><input type="range" min="0" max="30" value="10" data-i="x"></label>' +
      '<label class="slider">Chairs y = <b data-o="y">30</b><input type="range" min="0" max="80" value="30" data-i="y"></label>' +
      '<div class="meter"><span>Investment ₹<b data-o="inv"></b> / 50,000</span><div class="bar"><i data-b="inv"></i></div></div>' +
      '<div class="meter"><span>Storage <b data-o="sto"></b> / 60 pieces</span><div class="bar"><i data-b="sto"></i></div></div>' +
      '<div class="profit">Profit Z = 250x + 75y = <b data-o="z"></b></div>' +
      '<div class="status" data-o="st"></div>' +
      '<div class="best">Best feasible profit you found: <b data-o="best">—</b></div>' +
      '<p class="muted small">Can you beat ₹6000? Every plan is a point (x, y). Watch whether it stays inside the green region.</p>' +
      '</div></div>');
    host.appendChild(box);
    const g = new root.LPPGraph(box.querySelector('.w-graph'), { height: 360 });
    g.setProblem(pr);
    let best = -1;
    const $ = s => box.querySelector(s);
    function upd() {
      const x = +$('[data-i=x]').value, y = +$('[data-i=y]').value;
      const inv = 2500 * x + 500 * y, sto = x + y, z = 250 * x + 75 * y;
      const ok = inv <= 50000 && sto <= 60;
      $('[data-o=x]').textContent = x; $('[data-o=y]').textContent = y;
      $('[data-o=inv]').textContent = LPP.fmt(inv, { group: true });
      $('[data-o=sto]').textContent = sto;
      $('[data-o=z]').textContent = '₹' + LPP.fmt(z, { group: true });
      $('[data-b=inv]').style.width = Math.min(100, inv / 500) + '%';
      $('[data-b=inv]').classList.toggle('over', inv > 50000);
      $('[data-b=sto]').style.width = Math.min(100, sto / 0.6) + '%';
      $('[data-b=sto]').classList.toggle('over', sto > 60);
      $('[data-o=st]').innerHTML = ok ? '<span class="ok">✓ Feasible plan</span>' : '<span class="bad">✗ Not allowed: ' + (inv > 50000 ? 'over budget ' : '') + (sto > 60 ? 'no storage space' : '') + '</span>';
      if (ok && z > best) { best = z; $('[data-o=best]').textContent = '₹' + LPP.fmt(z, { group: true }) + ' at (' + x + ', ' + y + ')'; }
      g.setState({ lines: [0, 1], feasible: true, extraPoints: [{ x, y, label: '(' + x + ', ' + y + ')', color: ok ? '#16a34a' : '#dc2626' }] }, false);
    }
    box.querySelectorAll('input').forEach(i => onInput(i, upd));
    upd();
  };

  /* Lessons 3 & 5 — one inequality: line, side, test point */
  W['inequality-explorer'] = (host, ds) => {
    const init = LPP.parseConstraint(ds.c || '2x + 3y <= 12');
    const box = h('<div class="widget-card two-col">' +
      '<div class="w-graph"></div><div class="w-panel">' +
      '<h4>Inequality explorer</h4>' +
      '<div class="ineq-row"><input type="number" step="any" data-i="a" aria-label="coefficient of x"> x + <input type="number" step="any" data-i="b" aria-label="coefficient of y"> y ' +
      '<select data-i="op" aria-label="sign"><option value="<=">≤</option><option value=">=">≥</option></select> <input type="number" step="any" data-i="c" aria-label="constant"></div>' +
      '<label class="slider">Change the constant c: <input type="range" min="-20" max="40" step="1" data-i="cs"></label>' +
      '<label class="check"><input type="checkbox" data-i="nn"> also apply x ≥ 0, y ≥ 0</label>' +
      '<div class="explain-box" data-o="t"></div>' +
      '<p class="muted small">Click anywhere on the graph to test a point.</p>' +
      '</div></div>');
    host.appendChild(box);
    const $ = s => box.querySelector(s);
    $('[data-i=a]').value = init.a; $('[data-i=b]').value = init.b; $('[data-i=op]').value = init.op; $('[data-i=c]').value = init.c; $('[data-i=cs]').value = init.c;
    const g = new root.LPPGraph($('.w-graph'), { height: 360, clickTest: true });
    let fixedView = null;
    function upd(fromSlider) {
      if (fromSlider) $('[data-i=c]').value = $('[data-i=cs]').value;
      else $('[data-i=cs]').value = $('[data-i=c]').value;
      const a = +$('[data-i=a]').value || 0, b = +$('[data-i=b]').value || 0, c = +$('[data-i=c]').value || 0, op = $('[data-i=op]').value;
      if (!a && !b) { $('[data-o=t]').innerHTML = '<span class="bad">At least one of the coefficients must be non-zero.</span>'; return; }
      const con = { a, b, op, c };
      const cons = [con];
      if ($('[data-i=nn]').checked) cons.push.apply(cons, LPP.nonNegativity());
      const pr = { constraints: cons, objective: { p: 0, q: 0, type: 'max' } };
      const tp = g.state.testPoint;
      g.setProblem(pr, null, fixedView || undefined);
      if (!fixedView) {
        const span = Math.max(12, Math.abs(c / (a || 1)) * 1.3, Math.abs(c / (b || 1)) * 1.3);
        fixedView = { xmin: -span * 0.35, xmax: span, ymin: -span * 0.35, ymax: span };
        g.setProblem(pr, null, fixedView);
      }
      const nn = cons.length > 1 ? [1, 2] : [];
      g.setState({ lines: [0], shades: [0].concat(nn), intercepts: 0, testPoint: tp, feasible: nn.length > 0 }, false);
      const tt = E.testText(con);
      $('[data-o=t]').innerHTML = '<div>Boundary line: <b class="m">' + LPP.fmtEquation(con) + '</b></div>' + E.pointsTable(con, fixedView) + '<div>' + tt.html + '</div>';
    }
    box.querySelectorAll('[data-i]').forEach(i => { onInput(i, () => upd(i.dataset.i === 'cs')); i.addEventListener('change', () => upd(i.dataset.i === 'cs')); });
    upd(false);
  };

  /* Lesson 4 — test points against all constraints */
  W['feasibility-tester'] = (host, ds) => {
    const pr = Data.get(ds.p || 'dealer');
    const box = h('<div class="widget-card two-col"><div class="w-graph"></div><div class="w-panel">' +
      '<h4>Is this point feasible?</h4><p class="small">Click on the graph, or try:</p><div class="chips"></div>' +
      '<div class="explain-box" data-o="t">Pick a point.</div></div></div>');
    host.appendChild(box);
    const g = new root.LPPGraph(box.querySelector('.w-graph'), { height: 360, clickTest: true });
    g.setProblem(pr);
    const lines = E.mainIdx(pr.constraints);
    g.setState({ lines, feasible: true, wash: true }, false);
    const chips = box.querySelector('.chips');
    (ds.pts || '10,50;25,40;20,0;0,60;15,30').split(';').forEach(s => {
      const [x, y] = s.split(',').map(Number);
      const b = h('<button type="button" class="chip">(' + x + ', ' + y + ')</button>');
      b.onclick = () => test(x, y);
      chips.appendChild(b);
    });
    function test(x, y) {
      g.update({ testPoint: { x, y } }, false);
      const rows = pr.constraints.map((c, i) => {
        const ok = LPP.satisfies(c, x, y), val = LPP.clean(c.a * x + c.b * y);
        return '<tr class="' + (ok ? 'ok' : 'bad') + '"><td>' + E.tagC(pr.constraints, i) + '</td><td class="m">' + LPP.fmt(val) + ' ' + LPP.OPS[c.op] + ' ' + LPP.fmt(c.c) + '</td><td>' + (ok ? '✓' : '✗') + '</td></tr>';
      }).join('');
      const ok = LPP.isFeasible(pr.constraints, x, y);
      box.querySelector('[data-o=t]').innerHTML = '<table class="check-table">' + rows + '</table><p><b>' + LPP.fmtPoint(x, y) + '</b> is ' +
        (ok ? '<span class="ok">a feasible solution</span> — it satisfies every constraint.' : '<span class="bad">an infeasible solution</span> — it breaks at least one constraint.') + '</p>';
    }
    g.on('plotclick', p => test(p.x, p.y));
  };

  /* Lessons 2 & 7 — sweep the objective line Z = k */
  W['iso-line'] = (host, ds) => {
    const pr = Data.get(ds.p || 'ex1');
    const an = LPP.analyze(pr);
    const zs = an.vertices.map(v => v.z);
    const lo = Math.min(0, Math.min.apply(null, zs)), hi = Math.max.apply(null, zs);
    const box = h('<div class="widget-card two-col"><div class="w-graph"></div><div class="w-panel">' +
      '<h4>Move the objective line</h4><p class="m big">' + LPP.fmtObjective(pr.objective) + ' = <b data-o="k"></b></p>' +
      '<input type="range" data-i="k" aria-label="value of Z" min="' + lo + '" max="' + (hi * 1.25) + '" step="' + LPP.niceNumber((hi - lo) / 200) + '" value="' + (hi * 0.3) + '">' +
      '<div class="btn-row"><button type="button" class="btn" data-a="sweep">▶ Sweep</button><button type="button" class="btn ghost" data-a="max">Jump to maximum</button></div>' +
      '<div class="explain-box" data-o="t"></div></div></div>');
    host.appendChild(box);
    const g = new root.LPPGraph(box.querySelector('.w-graph'), { height: 360, showZ: true });
    g.setProblem(pr, an);
    const lines = E.mainIdx(pr.constraints);
    const $ = s => box.querySelector(s);
    let raf = 0;
    function upd() {
      const k = +$('[data-i=k]').value;
      $('[data-o=k]').textContent = LPP.fmt(LPP.clean(k), { group: true });
      const meets = k >= Math.min.apply(null, zs) - 1e-9 && k <= hi + 1e-9;
      const atMax = Math.abs(k - hi) <= 1e-6 * Math.max(1, hi);
      g.setState({ lines, feasible: true, corners: true, iso: { k }, highlight: atMax ? 'max' : null, cornerZ: atMax }, false);
      $('[data-o=t]').innerHTML = atMax
        ? '<span class="ok">The line just touches the region at the corner ' + an.max.points.map(p => p.label + LPP.fmtPoint(p.x, p.y)).join(', ') + '.</span> Any larger Z misses the region completely ⇒ maximum Z = ' + LPP.fmt(hi, { group: true }) + '.'
        : meets ? 'Every point of the region lying on this line gives the <b>same</b> value Z = ' + LPP.fmt(LPP.clean(k), { group: true }) + '. Increase k: the line moves parallel to itself.'
          : '<span class="bad">This line misses the feasible region</span> — no feasible plan gives this value of Z.';
    }
    onInput($('[data-i=k]'), upd);
    $('[data-a=max]').onclick = () => { $('[data-i=k]').value = hi; upd(); };
    $('[data-a=sweep]').onclick = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const run = t => {
        const s = Math.min(1, (t - t0) / 4000);
        $('[data-i=k]').value = lo + (hi - lo) * s;
        upd();
        if (s < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    };
    upd();
  };

  /* Lesson 6 — bounded vs unbounded vs empty */
  W['bounded-compare'] = host => {
    const box = h('<div class="compare-grid"></div>');
    host.appendChild(box);
    [['ex2', 'Bounded', 'Example 2: fits inside a circle → both max and min exist.', { circle: true }],
      ['ex6', 'Unbounded', 'Example 6: extends without end → an optimum may not exist.', { rays: true }],
      ['ex5', 'No feasible region', 'Example 5: the half-planes do not overlap.', { shades: [0, 1] }]].forEach(([id, t, d, extra]) => {
      const card = h('<div class="widget-card compare-card"><h4>' + t + '</h4><div class="w-graph"></div><p class="small">' + d + '</p></div>');
      box.appendChild(card);
      const pr = Data.get(id);
      const g = new root.LPPGraph(card.querySelector('.w-graph'), { height: 260, readout: false, toolbar: false });
      g.setProblem(pr);
      g.setState(Object.assign({ lines: E.mainIdx(pr.constraints), feasible: true, wash: true, corners: true }, extra), true);
    });
  };

  /* Lesson 7 — change the objective, watch the optimal corner move */
  W['corner-explorer'] = (host, ds) => {
    const base = Data.get(ds.p || 'dealer');
    const box = h('<div class="widget-card two-col"><div class="w-graph"></div><div class="w-panel">' +
      '<h4>Corner Point Method — live</h4>' +
      '<label class="slider">a (coefficient of x) = <b data-o="p"></b><input type="range" min="-10" max="300" step="5" data-i="p"></label>' +
      '<label class="slider">b (coefficient of y) = <b data-o="q"></b><input type="range" min="-10" max="300" step="5" data-i="q"></label>' +
      '<div class="seg"><label><input type="radio" name="kind' + Math.random() + '" value="max" checked> Maximise</label><label><input type="radio" name="kind' + Math.random() + '" value="min"> Minimise</label></div>' +
      '<div data-o="tab"></div><p class="small muted">Click a corner on the graph to see how Z is calculated.</p></div></div>');
    host.appendChild(box);
    const $ = s => box.querySelector(s);
    $('[data-i=p]').value = base.objective.p; $('[data-i=q]').value = base.objective.q;
    const g = new root.LPPGraph($('.w-graph'), { height: 380 });
    const radios = box.querySelectorAll('input[type=radio]');
    radios.forEach(r => { r.name = 'kind-' + base.id; });
    function upd() {
      const p = +$('[data-i=p]').value, q = +$('[data-i=q]').value;
      const kind = box.querySelector('input[type=radio]:checked').value;
      $('[data-o=p]').textContent = p; $('[data-o=q]').textContent = q;
      const pr = Object.assign({}, base, { objective: { p, q, r: 0, type: kind } });
      const an = LPP.analyze(pr);
      g.setProblem(pr, an, g.view);
      const r = an[kind];
      g.setState({ lines: E.mainIdx(pr.constraints), feasible: true, corners: true, cornerZ: true, highlight: r.exists ? kind : null, iso: r.exists ? { k: r.value } : null }, false);
      $('[data-o=tab]').innerHTML = E.zTable(pr, an) + '<p>' + E.optimumSentence(pr, an, kind) + '</p>';
    }
    box.querySelectorAll('input').forEach(i => { onInput(i, upd); i.addEventListener('change', upd); });
    upd();
  };

  /* Lesson 8 — unbounded region: the open half-plane test */
  W['halfplane-test'] = host => {
    const box = h('<div class="widget-card two-col"><div class="w-graph"></div><div class="w-panel">' +
      '<h4>Unbounded region — is the candidate really optimal?</h4>' +
      '<div class="btn-row"><button type="button" class="btn" data-p="ex6" data-k="min">Example 6: min 50x + 70y</button>' +
      '<button type="button" class="btn ghost" data-p="ex4" data-k="min">Example 4: min −50x + 20y</button>' +
      '<button type="button" class="btn ghost" data-p="ex6" data-k="max">Example 6: max?</button></div>' +
      '<div data-o="t" class="explain-box"></div></div></div>');
    host.appendChild(box);
    const g = new root.LPPGraph(box.querySelector('.w-graph'), { height: 380 });
    function show(id, kind) {
      const pr = Data.get(id), an = LPP.analyze(pr);
      const prK = Object.assign({}, pr, { objective: Object.assign({}, pr.objective, { type: kind }) });
      g.setProblem(prK, an);
      const hp = E.halfPlaneText(prK, an, kind);
      g.setState({ lines: E.mainIdx(pr.constraints), feasible: true, corners: true, cornerZ: true, rays: true, halfTest: { M: hp.M, dir: hp.dir } }, true);
      box.querySelector('[data-o=t]').innerHTML = E.zTable(prK, an) + '<p>' + hp.html + '</p>';
      box.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('ghost', !(b.dataset.p === id && b.dataset.k === kind)));
    }
    box.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => show(b.dataset.p, b.dataset.k); });
    show('ex6', 'min');
  };

  /* Animated solver */
  W.stepper = (host, ds, ctx) => {
    const pr = Data.get(ds.p);
    new root.StepPlayer(host, pr, { compact: ds.compact === '1', onComplete: p => ctx && ctx.markSolved && ctx.markSolved(p.id) });
  };

  W['stepper-select'] = (host, ds, ctx) => {
    const ids = ds.ids.split(',');
    const bar = h('<div class="pick-bar"><label>Choose a worked problem: <select>' +
      ids.map(id => { const d = Data.def(id); return '<option value="' + id + '">' + d.source + ' — ' + d.title + '</option>'; }).join('') + '</select></label></div>');
    host.appendChild(bar);
    const holder = document.createElement('div');
    host.appendChild(holder);
    const player = new root.StepPlayer(holder, Data.get(ids[0]), { onComplete: p => ctx && ctx.markSolved && ctx.markSolved(p.id) });
    bar.querySelector('select').addEventListener('change', e => player.load(Data.get(e.target.value)));
  };

  /* Lesson 10 — list of every textbook problem */
  W['problem-list'] = (host, ds) => {
    const groups = (ds.groups || 'examples,ex121,ex122,misc').split(',');
    const solved = (root.LPPApp && root.LPPApp.progress().solved) || {};
    groups.forEach(gk => {
      const items = defs.filter(d => d.group === gk);
      const sec = h('<section class="plist"><h3>' + root.LPP_PROBLEMS.GROUPS[gk] + '</h3><div class="plist-grid"></div></section>');
      items.forEach(d => {
        const img = d.image || root.LPP_PROBLEMS.IMG[d.category];
        const card = h('<article class="pcard' + (solved[d.id] ? ' solved' : '') + '">' +
          (img ? '<img src="' + img + '" alt="" loading="lazy">' : '<div class="pcard-icon">Z</div>') +
          '<div class="pcard-body"><div class="badge">' + d.source + '</div><h4>' + d.title + '</h4>' +
          '<p class="small">' + d.statement.slice(0, 140) + (d.statement.length > 140 ? '…' : '') + '</p>' +
          '<div class="btn-row"><a class="btn" href="#solve/' + d.id + '">▶ Animated solution</a><a class="btn ghost" href="#exam/' + d.id + '">Exam write-up</a></div></div></article>');
        sec.querySelector('.plist-grid').appendChild(card);
      });
      host.appendChild(sec);
    });
  };

  /* Playground — build your own LPP */
  W.playground = (host, ds, ctx) => {
    const box = h('<div class="playground">' +
      '<div class="pg-editor widget-card">' +
      '<div class="pg-row"><label>Load a problem <select data-i="preset"><option value="">— custom —</option>' +
      defs.map(d => '<option value="' + d.id + '">' + d.source + ': ' + d.title + '</option>').join('') + '</select></label></div>' +
      '<div class="pg-obj"><select data-i="type"><option value="max">Maximise</option><option value="min">Minimise</option><option value="both">Min & Max</option></select> Z = ' +
      '<input type="number" step="any" data-i="p" aria-label="coefficient of x"> x + <input type="number" step="any" data-i="q" aria-label="coefficient of y"> y</div>' +
      '<h4>Constraints <span class="muted small">(x ≥ 0, y ≥ 0 always included)</span></h4><div class="pg-cons"></div>' +
      '<div class="pg-add"><input type="text" data-i="new" placeholder="type e.g.  2x + 3y <= 12   or   y >= 4x" aria-label="new constraint"><button type="button" class="btn" data-a="add">Add</button></div>' +
      '<div class="pg-err bad small"></div>' +
      '<div class="btn-row"><button type="button" class="btn" data-a="animate">▶ Animate the full solution</button></div>' +
      '</div>' +
      '<div class="pg-graph widget-card"><div class="w-graph"></div></div>' +
      '<div class="pg-result widget-card" data-o="res"></div>' +
      '<div class="pg-anim"></div></div>');
    host.appendChild(box);
    const $ = s => box.querySelector(s);
    const g = new root.LPPGraph($('.w-graph'), { height: 440 });
    let cons = [], player = null, lockView = false;

    function load(id) {
      const d = Data.def(id) || { constraints: ['x + y <= 50', '3x + y <= 90'], objective: { expr: '4x + y', type: 'max' } };
      const pr = LPP.buildProblem(d);
      cons = pr.constraints.filter(c => !c.nonneg).map(c => ({ a: c.a, b: c.b, op: c.op, c: c.c }));
      $('[data-i=p]').value = pr.objective.p; $('[data-i=q]').value = pr.objective.q; $('[data-i=type]').value = pr.objective.type;
      lockView = false;
      renderRows(); upd();
    }
    function renderRows() {
      $('.pg-cons').innerHTML = cons.map((c, i) => {
        const range = Math.max(10, Math.abs(c.c) * 2);
        return '<div class="pg-con" data-k="' + i + '"><span class="swatch" style="background:' + root.LPPGraph.PALETTE[i % 7] + '"></span>' +
          '<input type="number" step="any" data-f="a" value="' + c.a + '" aria-label="a"> x + <input type="number" step="any" data-f="b" value="' + c.b + '" aria-label="b"> y ' +
          '<select data-f="op"><option value="<="' + (c.op === '<=' ? ' selected' : '') + '>≤</option><option value=">="' + (c.op === '>=' ? ' selected' : '') + '>≥</option></select> ' +
          '<input type="number" step="any" data-f="c" value="' + c.c + '" aria-label="c">' +
          '<button type="button" class="icon" data-a="del" title="Remove">✕</button>' +
          '<input type="range" data-f="cs" min="' + Math.min(0, -range / 2) + '" max="' + range + '" step="' + LPP.niceNumber(range / 100) + '" value="' + c.c + '" aria-label="slide constant"></div>';
      }).join('');
    }
    function problem() {
      const all = cons.filter(c => c.a || c.b).map(c => Object.assign({}, c));
      all.push.apply(all, LPP.nonNegativity());
      return { id: 'custom', title: 'Your problem', statement: 'Custom problem built in the playground.', constraints: all,
        objective: { p: +$('[data-i=p]').value || 0, q: +$('[data-i=q]').value || 0, r: 0, type: $('[data-i=type]').value } };
    }
    function upd() {
      const pr = problem();
      const an = LPP.analyze(pr);
      g.setProblem(pr, an, lockView ? g.view : undefined);
      lockView = true;
      const kinds = E.kindsOf(pr);
      g.setState({ lines: E.mainIdx(pr.constraints), feasible: true, wash: true, corners: true, cornerZ: true, rays: true, highlight: kinds.length === 2 ? 'both' : kinds[0] }, false);
      $('[data-o=res]').innerHTML = '<h4>Analysis</h4>' + (an.feasible
        ? '<p>Feasible region: <b>' + (an.bounded ? 'bounded' : 'unbounded') + '</b>, ' + an.vertices.length + ' corner point(s).</p>' + E.zTable(pr, an) +
          kinds.map(k => '<p>' + E.optimumSentence(pr, an, k) + '</p>').join('')
        : '<p class="bad">No feasible region — the constraints contradict each other.</p>');
    }
    $('.pg-cons').addEventListener('input', e => {
      const row = e.target.closest('.pg-con'); if (!row) return;
      const k = +row.dataset.k, f = e.target.dataset.f;
      if (f === 'cs') { cons[k].c = +e.target.value; row.querySelector('[data-f=c]').value = e.target.value; }
      else if (f === 'op') cons[k].op = e.target.value;
      else cons[k][f] = +e.target.value || 0;
      upd();
    });
    $('.pg-cons').addEventListener('change', e => { if (e.target.dataset.f === 'op') { cons[+e.target.closest('.pg-con').dataset.k].op = e.target.value; upd(); } });
    $('.pg-cons').addEventListener('click', e => {
      if (e.target.dataset.a === 'del') { cons.splice(+e.target.closest('.pg-con').dataset.k, 1); lockView = false; renderRows(); upd(); }
    });
    ['p', 'q', 'type'].forEach(k => { $('[data-i=' + k + ']').addEventListener('input', upd); $('[data-i=' + k + ']').addEventListener('change', upd); });
    $('[data-i=preset]').addEventListener('change', e => load(e.target.value));
    const add = () => {
      try {
        const c = LPP.parseConstraint($('[data-i=new]').value);
        cons.push({ a: c.a, b: c.b, op: c.op === '<' ? '<=' : c.op === '>' ? '>=' : c.op, c: c.c });
        $('[data-i=new]').value = ''; $('.pg-err').textContent = '';
        lockView = false; renderRows(); upd();
      } catch (err) { $('.pg-err').textContent = err.message; }
    };
    $('[data-a=add]').onclick = add;
    $('[data-i=new]').addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
    box.querySelector('.pg-graph').insertAdjacentHTML('beforeend', '<div class="btn-row"><button type="button" class="btn ghost" data-a="refit">Re-fit graph</button></div>');
    $('[data-a=refit]').onclick = () => { lockView = false; upd(); };
    $('[data-a=animate]').onclick = () => {
      if (player) player.destroy();
      player = new root.StepPlayer($('.pg-anim'), problem(), {});
      $('.pg-anim').scrollIntoView({ behavior: 'smooth' });
    };
    load(ds.p || 'ex1');
    $('[data-i=preset]').value = ds.p || 'ex1';
  };

  root.LPPWidgets = W;
})(window);

