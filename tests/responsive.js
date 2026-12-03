// Checks horizontal overflow on a phone-sized viewport for every route.
const { chromium } = require('playwright-core');
const URL = 'file:///C:/Class12/LPP_Interactive/index.html';
(async () => {
  const b = await chromium.launch({ channel: 'msedge', headless: true });
  const out = [];
  for (const vp of [{ width: 390, height: 844 }, { width: 820, height: 1180 }]) {
    const p = await b.newPage({ viewport: vp });
    for (const r of ['#home', '#lesson/intro', '#lesson/objective', '#lesson/constraints', '#lesson/feasible', '#lesson/graphing', '#lesson/bounded', '#lesson/corner', '#lesson/maxmin', '#lesson/solve', '#lesson/exercises', '#solve/ex11', '#playground', '#practice', '#exam', '#exam/m-7']) {
      await p.goto(URL + r); await p.waitForTimeout(500);
      const o = await p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const bad = [...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > W + 1 && !e.closest('svg') && getComputedStyle(e).position !== 'fixed')
          .slice(0, 3).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right));
        return { sw: document.documentElement.scrollWidth, W, bad };
      });
      if (o.sw > o.W || o.bad.length) out.push(vp.width + ' ' + r + ' ' + JSON.stringify(o));
    }
    await p.close();
  }
  console.log(out.length ? out.join('\n') : 'no horizontal overflow');
  await b.close();
})();
