// End-to-end checks with headless Edge. Run from %TEMP%\lpp-e2e:  node e2e.js
const { chromium } = require('playwright-core');
const OUT = process.env.SHOTS;
const URL = 'file:///C:/Class12/LPP_Interactive/index.html';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  const results = [];
  const check = (name, ok, info) => { results.push((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); };
  const go = async h => { await page.goto(URL + h); await page.waitForTimeout(400); };

  /* 1. Every problem: walk all steps, final text must contain the engine's answer */
  await go('#solve/ex1');
  const ids = await page.evaluate(() => LPPData.all().map(d => d.id));
  for (const id of ids) {
    await go('#solve/' + id);
    const n = await page.locator('.step-progress button').count();
    for (let i = 0; i < n - 1; i++) await page.click('[data-a=next]');
    const res = await page.evaluate(() => {
      const d = LPPData.def(location.hash.split('/')[1]);
      const pr = LPPData.get(d.id), an = LPP.analyze(pr);
      const txt = document.querySelector('.step-html').textContent;
      const exp = d.expected;
      const want = [];
      if (exp.feasible === false) want.push('no feasible region');
      const kinds = d.objective.type === 'both' ? ['max', 'min'] : [d.objective.type];
      kinds.forEach(k => { if (exp[k]) want.push(exp[k].none ? 'no ' + (k === 'max' ? 'maximum' : 'minimum') : LPP.fmt(exp[k].value, { group: true })); });
      const title = document.querySelector('.step-title').textContent;
      const corners = document.querySelectorAll('.corner').length;
      return { ok: title === 'Final answer' && want.every(w => txt.includes(w)), want, corners, nv: an.vertices.length, feasible: an.feasible, txt: txt.slice(0, 160) };
    });
    check('solver ' + id, res.ok && (!res.feasible || res.corners === res.nv), res.ok ? '' : JSON.stringify(res));
  }

  /* 2. Controls */
  await go('#solve/ex6');
  const stepNo = () => page.textContent('.step-no');
  await page.click('[data-a=next]'); await page.click('[data-a=next]');
  check('next', (await stepNo()).startsWith('Step 3 '));
  await page.click('[data-a=prev]');
  check('prev', (await stepNo()).startsWith('Step 2 '));
  await page.selectOption('select[data-a=speed]', '1.7');
  await page.click('[data-a=play]');
  check('play label', (await page.textContent('[data-a=play]')).includes('Pause'));
  await page.waitForTimeout(6000);
  const afterPlay = await stepNo();
  check('play advances', !afterPlay.startsWith('Step 2 '), afterPlay);
  await page.click('[data-a=play]');
  const paused = await stepNo();
  check('pause freezes animations', await page.evaluate(() => document.querySelector('.solver .graph-wrap').classList.contains('paused')));
  await page.waitForTimeout(3500);
  check('pause stops stepping', (await stepNo()) === paused);
  await page.click('[data-a=reset]');
  check('reset', (await stepNo()).startsWith('Step 1 ') && (await page.textContent('[data-a=play]')).includes('Play'));
  await page.click('[data-a=replay]');
  check('replay plays from start', (await stepNo()).startsWith('Step 1 ') && (await page.textContent('[data-a=play]')).includes('Pause'));
  await page.click('[data-a=play]');
  await page.locator('.solver').press('ArrowRight');
  check('keyboard →', (await stepNo()).startsWith('Step 2 '));

  /* 3. Corner popover & unbounded half-plane step (Example 6) */
  const n6 = await page.locator('.step-progress button').count();
  await page.click('.step-progress button:nth-child(' + (n6 - 1) + ')');
  await page.waitForTimeout(1500);
  check('half-plane step', (await page.textContent('.step-title')).includes('open half-plane') && (await page.locator('.half-test').count()) === 1);
  check('no common points shown for ex6 min', (await page.locator('.half-common').count()) === 0);
  await page.screenshot({ path: OUT + '/ex6-halfplane.png' });
  await page.click('.corner >> nth=1', { force: true });
  const pop = await page.textContent('.graph-pop');
  check('corner popover', pop.includes('B (2, 4)') && pop.includes('380'), pop);
  await go('#solve/ex4');
  const n4 = await page.locator('.step-progress button').count();
  await page.click('.step-progress button:nth-child(' + (n4 - 1) + ')');
  await page.waitForTimeout(1500);
  check('ex4 half-plane shows common points', (await page.locator('.half-common').count()) === 1);
  await page.screenshot({ path: OUT + '/ex4-halfplane.png' });

  /* 4. Screens of each stage for Example 8 */
  await go('#solve/ex8');
  for (const [k, name] of [[6, 'draw'], [7, 'shade'], [10, 'feasible'], [11, 'corners'], [13, 'max']]) {
    await page.click('.step-progress button:nth-child(' + k + ')');
    await page.waitForTimeout(1600);
    await page.locator('.solver').screenshot({ path: OUT + '/ex8-' + name + '.png' });
  }

  /* 5. Practice */
  await go('#practice');
  await page.click('.qcard >> nth=0 >> .opt >> nth=0');
  await page.click('.qcard >> nth=0 >> [data-a=check]');
  check('wrong answer gives hint', (await page.textContent('.qcard >> nth=0 >> .feedback')).includes('Hint'));
  await page.click('.qcard >> nth=0 >> .opt >> nth=1');
  await page.click('.qcard >> nth=0 >> [data-a=check]');
  check('retry correct', (await page.textContent('.qcard >> nth=0 >> .feedback')).includes('Correct'));
  // numeric with fraction
  const frac = page.locator('.qcard', { hasText: '3x + 5y = 15 and 5x + 2y = 10' });
  await frac.locator('input >> nth=0').fill('20/19');
  await frac.locator('input >> nth=1').fill('45/19');
  await frac.locator('input >> nth=2').fill('12.368');
  await frac.locator('[data-a=check]').click();
  check('numeric fractions accepted', (await frac.locator('.feedback').textContent()).includes('Correct'));
  // region question: find the correct option via engine
  const reg = page.locator('.qcard', { hasText: 'x + y ≤ 4, x ≥ 0, y ≥ 0' });
  const idx = await page.evaluate(() => LPPPractice.regionOptions(LPPPractice.BANK.find(q => q.id === 'q-region1')).findIndex(o => o.correct));
  await reg.locator('.region-opt >> nth=' + idx).click();
  await reg.locator('[data-a=check]').click();
  check('region question', (await reg.locator('.feedback').textContent()).includes('Correct'));
  // corner click question
  const cq = page.locator('.qcard', { hasText: 'Example 7: click the corner' });
  await cq.locator('.corner', { hasText: '(30, 20)' }).click({ force: true });
  await cq.locator('[data-a=check]').click();
  check('corner-click question', (await cq.locator('.feedback').textContent()).includes('Correct'));
  // table question
  const tq = page.locator('.qcard', { hasText: 'Ex 12.1 Q5' });
  const zs = await page.evaluate(() => LPP.analyze(LPPData.get('e1-5')).vertices.map(v => v.z));
  for (let i = 0; i < zs.length; i++) await tq.locator('input >> nth=' + i).fill(String(zs[i]));
  const optIdx = await page.evaluate(() => { const an = LPP.analyze(LPPData.get('e1-5')); return an.vertices.indexOf(an.max.points[0]); });
  await tq.locator('select').selectOption(String(optIdx));
  await tq.locator('[data-a=check]').click();
  check('table question', (await tq.locator('.feedback').textContent()).includes('Correct'));
  await tq.locator('[data-a=sol]').click();
  check('show solution', (await tq.locator('.solution').textContent()).includes('18'));
  check('score updates', (await page.textContent('.score')).includes('5 / '));
  await page.screenshot({ path: OUT + '/practice.png', fullPage: false });

  /* 6. Playground: slider changes region */
  await go('#playground');
  const before = await page.evaluate(() => document.querySelector('.pg-result').textContent);
  await page.locator('.pg-con >> nth=0 >> input[type=range]').fill('40');
  const after = await page.evaluate(() => document.querySelector('.pg-result').textContent);
  check('playground slider updates analysis', before !== after, after.slice(0, 120));
  await page.fill('[data-i=new]', 'y <= 4x');
  await page.click('[data-a=add]');
  check('playground add constraint', (await page.locator('.pg-con').count()) === 3);
  await page.fill('[data-i=new]', 'nonsense');
  await page.click('[data-a=add]');
  check('playground parse error shown', (await page.textContent('.pg-err')).length > 0);
  await page.screenshot({ path: OUT + '/playground.png' });

  /* 7. Lessons render, widgets & progress */
  for (const l of ['intro', 'graphing', 'bounded', 'corner', 'maxmin', 'exercises']) {
    await go('#lesson/' + l);
    await page.waitForTimeout(900);
    await page.screenshot({ path: OUT + '/lesson-' + l + '.png', fullPage: true });
  }
  await go('#lesson/intro');
  await page.click('[data-a=done]');
  check('lesson completion tracked', (await page.textContent('#progress')).includes('1/10'));
  // dealer explorer
  await page.locator('[data-i=x]').fill('10');
  await page.locator('[data-i=y]').fill('50');
  check('dealer explorer', (await page.textContent('[data-o=z]')).includes('6,250') && (await page.textContent('[data-o=st]')).includes('Feasible'));
  await page.locator('[data-i=y]').fill('60');
  check('dealer explorer infeasible', (await page.textContent('[data-o=st]')).includes('Not allowed'));

  /* 8. Exam write-up & responsive */
  await go('#exam/ex11');
  await page.screenshot({ path: OUT + '/exam-ex11.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await go('#solve/ex3');
  await page.screenshot({ path: OUT + '/mobile-solver.png', fullPage: true });
  await page.click('#menu');
  await page.waitForTimeout(400);
  check('mobile menu opens', await page.evaluate(() => document.body.classList.contains('nav-open')));

  check('no console errors', errors.length === 0, errors.join(' | '));
  console.log(results.join('\n'));
  console.log('\n' + results.filter(r => r.startsWith('PASS')).length + ' passed, ' + results.filter(r => r.startsWith('FAIL')).length + ' failed');
  await browser.close();
})();


