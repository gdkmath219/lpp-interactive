/*
 * StepPlayer — animated, step-by-step graphical solution of one problem.
 * Controls: Reset, Previous, Play/Pause, Next, Replay, speed, clickable progress.
 */
(function (root) {
  'use strict';
  const LPP = root.LPP, E = root.LPPExplain;

  class StepPlayer {
    constructor(host, problem, opts) {
      this.opts = Object.assign({ onComplete: null, compact: false }, opts || {});
      this.host = host;
      this.timer = null;
      this.playing = false;
      this.speed = 1;
      const el = document.createElement('div');
      el.className = 'solver' + (this.opts.compact ? ' compact' : '');
      el.tabIndex = 0;
      el.innerHTML =
        '<div class="solver-body">' +
        '  <div class="solver-graph"></div>' +
        '  <div class="solver-explain" aria-live="polite">' +
        '    <div class="step-head"><span class="step-no"></span><h3 class="step-title"></h3></div>' +
        '    <div class="step-html"></div>' +
        '  </div>' +
        '</div>' +
        '<div class="solver-controls" role="toolbar" aria-label="Animation controls">' +
        '  <button type="button" data-a="reset" title="Reset to the first step">⏮ <span>Reset</span></button>' +
        '  <button type="button" data-a="prev" title="Previous step (←)">◀ <span>Prev</span></button>' +
        '  <button type="button" data-a="play" class="primary" title="Play / pause (space)">▶ <span>Play</span></button>' +
        '  <button type="button" data-a="next" title="Next step (→)"><span>Next</span> ▶</button>' +
        '  <button type="button" data-a="replay" title="Replay from the beginning">↻ <span>Replay</span></button>' +
        '  <label class="speed">Speed <select data-a="speed"><option value="0.6">Slow</option><option value="1" selected>Normal</option><option value="1.7">Fast</option></select></label>' +
        '  <div class="step-progress" title="Jump to a step"></div>' +
        '</div>';
      host.appendChild(el);
      this.el = el;
      StepPlayer.instances.add(this);
      this.$ = s => el.querySelector(s);
      this.graph = new root.LPPGraph(this.$('.solver-graph'), { minHeight: this.opts.compact ? 300 : 380 });
      el.querySelector('.solver-controls').addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        const a = b.dataset.a;
        if (a === 'reset') this.reset();
        if (a === 'prev') { this.pause(); this.go(this.i - 1); }
        if (a === 'next') { this.pause(); this.go(this.i + 1); }
        if (a === 'play') this.playing ? this.pause() : this.play();
        if (a === 'replay') { this.go(0); this.play(); }
      });
      this.$('select[data-a=speed]').addEventListener('change', e => { this.speed = +e.target.value; if (this.playing) this.schedule(); });
      this.$('.step-progress').addEventListener('click', e => {
        const d = e.target.closest('[data-i]');
        if (d) { this.pause(); this.go(+d.dataset.i); }
      });
      el.addEventListener('keydown', e => {
        if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
        if (e.key === 'ArrowRight') { e.preventDefault(); this.pause(); this.go(this.i + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); this.pause(); this.go(this.i - 1); }
        if (e.key === ' ') { e.preventDefault(); this.playing ? this.pause() : this.play(); }
      });
      this.load(problem);
    }

    load(problem) {
      this.pause();
      this.problem = problem;
      this.an = LPP.analyze(problem);
      this.graph.setProblem(problem, this.an);
      this.steps = E.buildSteps(problem, this.an, this.graph.view);
      this.$('.step-progress').innerHTML = this.steps.map((s, k) => '<button type="button" data-i="' + k + '" title="' + (k + 1) + '. ' + s.title.replace(/"/g, '') + '"></button>').join('');
      this.i = -1;
      this.go(0);
    }

    go(i) {
      i = Math.max(0, Math.min(this.steps.length - 1, i));
      const back = i < this.i;
      const s = this.steps[i];
      if (back) this.graph.prevKeys = new Set();
      this.graph.setPaused(false);
      this.graph.setState(s.state, true);
      this.$('.step-no').textContent = 'Step ' + (i + 1) + ' / ' + this.steps.length;
      this.$('.step-title').textContent = s.title;
      const box = this.$('.step-html');
      box.innerHTML = s.html;
      box.classList.remove('step-enter'); void box.offsetWidth; box.classList.add('step-enter');
      this.$('.solver-explain').scrollTop = 0;
      this.i = i;
      this.el.querySelectorAll('.step-progress button').forEach((b, k) => {
        b.classList.toggle('done', k < i);
        b.classList.toggle('current', k === i);
      });
      this.$('[data-a=prev]').disabled = i === 0;
      this.$('[data-a=next]').disabled = i === this.steps.length - 1;
      if (s.final && this.opts.onComplete) this.opts.onComplete(this.problem);
      if (this.playing) this.schedule();
    }

    dwell() {
      const s = this.steps[this.i];
      const words = (s.html.replace(/<[^>]+>/g, ' ').match(/\S+/g) || []).length;
      return Math.min(14000, 2600 + words * 140) / this.speed;
    }
    schedule() {
      clearTimeout(this.timer);
      if (this.i >= this.steps.length - 1) { this.pause(); return; }
      this.timer = setTimeout(() => this.go(this.i + 1), this.dwell());
    }
    play() {
      if (this.i >= this.steps.length - 1) this.go(0);
      this.playing = true;
      this.graph.setPaused(false);
      this.setPlayBtn();
      this.schedule();
    }
    pause() {
      const was = this.playing;
      this.playing = false;
      clearTimeout(this.timer);
      if (was) this.graph.setPaused(true);
      this.setPlayBtn();
    }
    /** Pause button also freezes any CSS animation that is mid-way. */
    setPlayBtn() {
      const b = this.$('[data-a=play]');
      if (!b) return;
      b.innerHTML = this.playing ? '⏸ <span>Pause</span>' : '▶ <span>Play</span>';
      b.setAttribute('aria-pressed', this.playing);
    }
    reset() { this.pause(); this.graph.prevKeys = new Set(); this.graph.fit(); this.go(0); }
    destroy() { this.pause(); StepPlayer.instances.delete(this); this.graph.destroy(); this.el.remove(); }
  }

  StepPlayer.instances = new Set();
  StepPlayer.stopAll = () => { StepPlayer.instances.forEach(p => p.pause()); StepPlayer.instances.clear(); };

  root.StepPlayer = StepPlayer;
})(window);
