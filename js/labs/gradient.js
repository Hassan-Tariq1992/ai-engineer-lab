// Gradient Descent Lab: 2D loss surface (contour) + optimizer trajectory, plus loss curve.
registerLab({
  id: 'gradient', title: 'Gradient Descent Playground', icon: '⛰️', track: 'ml',
  desc: 'Drop a ball on a loss surface and tune learning rate & momentum to reach the minimum.',
  tasks: [
    { id: 'converge', text: 'Reach loss < 0.05 on the Bowl surface' },
    { id: 'diverge', text: 'Make training diverge with a learning rate that is too high' },
    { id: 'valley', text: 'Converge on the Narrow Valley using momentum ≥ 0.8' },
    { id: 'local', text: 'Get stuck in a local minimum on the Bumpy surface' },
  ],
  mount(root) {
    const surfaces = {
      bowl: { name: 'Bowl', f: (x, y) => 0.5 * (x * x + y * y), g: (x, y) => [x, y], range: 3 },
      valley: { name: 'Narrow Valley', f: (x, y) => 0.5 * (0.1 * x * x + 6 * y * y), g: (x, y) => [0.1 * x, 6 * y], range: 3 },
      bumpy: {
        name: 'Bumpy', range: 3,
        f: (x, y) => 0.15 * (x * x + y * y) + 0.6 * Math.sin(2 * x) * Math.sin(2 * y) + 0.6,
        g: (x, y) => [0.3 * x + 1.2 * Math.cos(2 * x) * Math.sin(2 * y), 0.3 * y + 1.2 * Math.sin(2 * x) * Math.cos(2 * y)],
      },
    };
    let surf = 'bowl', lr = 0.1, mom = 0, pos = [-2.4, 2.2], vel = [0, 0], path = [], losses = [], running = false, raf, steps = 0;

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card"><div class="ctrl"><label>Loss surface</label>
            <div class="seg" id="surf">${Object.entries(surfaces).map(([k, s]) => `<button data-s="${k}" class="${k === surf ? 'active' : ''}">${s.name}</button>`).join('')}</div></div></div>
          <div class="card lab-controls">
            ${UI.slider('lr', 'Learning rate η', 0.005, 2.2, 0.005, lr)}
            ${UI.slider('mom', 'Momentum β', 0, 0.98, 0.01, mom)}
            <div class="btn-row">
              <button class="btn primary" id="run">▶ Run</button>
              <button class="btn" id="step">Step</button>
              <button class="btn ghost" id="reset">Reset</button>
            </div>
            <p class="small muted">Tip: click anywhere on the surface to drop the ball there.</p>
          </div>
          ${UI.taskList('gradient', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="canvas-wrap"><canvas id="surfCanvas"></canvas></div>
          <div class="readouts">
            <div class="readout"><span>Step</span><b id="rStep">0</b></div>
            <div class="readout"><span>Loss</span><b id="rLoss">–</b></div>
            <div class="readout"><span>|gradient|</span><b id="rGrad">–</b></div>
            <div class="readout"><span>Status</span><b id="rStatus">ready</b></div>
          </div>
          <div class="canvas-wrap"><canvas id="lossCanvas"></canvas></div>
          <div class="insight" id="insight">Press Run to start descending.</div>
        </div>
      </div>`;

    const sc = root.querySelector('#surfCanvas'), lc = root.querySelector('#lossCanvas');
    let S, L, bg;

    function toPx(x, y) { const r = surfaces[surf].range; return [(x + r) / (2 * r) * S.w, (r - y) / (2 * r) * S.h]; }
    function fromPx(px, py) { const r = surfaces[surf].range; return [px / S.w * 2 * r - r, r - py / S.h * 2 * r]; }

    function renderBg() {
      S = UI.setupCanvas(sc, 360); L = UI.setupCanvas(lc, 140);
      const s = surfaces[surf], img = S.ctx.createImageData(Math.ceil(S.w), S.h);
      let max = 0; const vals = [];
      for (let py = 0; py < S.h; py++) for (let px = 0; px < Math.ceil(S.w); px++) { const [x, y] = fromPx(px, py); const v = s.f(x, y); vals.push(v); if (v > max) max = v; }
      const light = document.documentElement.dataset.theme === 'light';
      vals.forEach((v, i) => {
        const t = Math.pow(v / max, 0.5);
        const band = (Math.floor(t * 14) % 2) * 0.06;
        const base = light ? [240 - 120 * t, 238 - 170 * t, 255 - 60 * t] : [20 + 110 * t, 24 + 40 * t, 50 + 140 * t];
        img.data[i * 4] = base[0] + band * 255; img.data[i * 4 + 1] = base[1] + band * 255; img.data[i * 4 + 2] = base[2] + band * 255; img.data[i * 4 + 3] = 255;
      });
      bg = img;
      draw();
    }

    function draw() {
      const ctx = S.ctx, dpr = window.devicePixelRatio || 1;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const tmp = document.createElement('canvas'); tmp.width = bg.width; tmp.height = bg.height; tmp.getContext('2d').putImageData(bg, 0, 0);
      ctx.drawImage(tmp, 0, 0, sc.width, sc.height); ctx.restore();
      // path
      ctx.strokeStyle = UI.css('--accent-2'); ctx.lineWidth = 2; ctx.beginPath();
      path.forEach((p, i) => { const [a, b] = toPx(p[0], p[1]); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke();
      const [bx, by] = toPx(pos[0], pos[1]);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = UI.css('--accent'); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // loss curve
      const l = L.ctx; l.clearRect(0, 0, L.w, L.h);
      l.fillStyle = UI.css('--muted'); l.font = '12px Inter'; l.fillText('Loss over steps', 10, 16);
      if (losses.length > 1) {
        const mx = Math.max(...losses.map((v) => Math.min(v, 50))) || 1;
        l.strokeStyle = UI.css('--accent'); l.lineWidth = 2; l.beginPath();
        losses.forEach((v, i) => { const x = 10 + i / Math.max(losses.length - 1, 1) * (L.w - 20); const y = L.h - 10 - Math.min(v, 50) / mx * (L.h - 34); i ? l.lineTo(x, y) : l.moveTo(x, y); });
        l.stroke();
      }
    }

    function update() {
      const s = surfaces[surf], loss = s.f(pos[0], pos[1]), g = s.g(pos[0], pos[1]), gn = Math.hypot(g[0], g[1]);
      root.querySelector('#rStep').textContent = steps;
      root.querySelector('#rLoss').textContent = isFinite(loss) ? loss.toFixed(4) : '∞';
      root.querySelector('#rGrad').textContent = isFinite(gn) ? gn.toFixed(3) : '∞';
      const st = root.querySelector('#rStatus'), ins = root.querySelector('#insight');
      const diverged = !isFinite(loss) || Math.abs(pos[0]) > 12 || Math.abs(pos[1]) > 12 || (losses.length > 5 && loss > losses[0] * 5);
      if (diverged) {
        st.textContent = 'diverged'; st.className = 'bad'; stop();
        ins.innerHTML = '💥 <b>Diverged!</b> The learning rate is so large that each step overshoots further than the last. Lower η.';
        UI.completeTask(root, 'gradient', 'diverge');
      } else if (gn < 0.01 || steps > 400) {
        st.textContent = 'converged'; st.className = 'good'; stop();
        if (surf === 'bumpy' && loss > 0.2) {
          ins.innerHTML = `🕳️ Stuck in a <b>local minimum</b> (loss ${loss.toFixed(3)}). Try momentum, a bigger learning rate, or a different starting point.`;
          UI.completeTask(root, 'gradient', 'local');
        } else ins.innerHTML = `✅ Converged in <b>${steps}</b> steps. Try changing η and see how the number of steps changes.`;
        if (surf === 'bowl' && loss < 0.05) UI.completeTask(root, 'gradient', 'converge');
        if (surf === 'valley' && loss < 0.05 && mom >= 0.8) UI.completeTask(root, 'gradient', 'valley');
      } else {
        st.textContent = running ? 'running' : 'paused'; st.className = '';
        if (surf === 'valley' && mom < 0.5 && steps > 30) ins.innerHTML = '🐌 Notice the zig-zag: the valley is steep in y but flat in x. <b>Momentum</b> helps accelerate along the flat direction.';
      }
    }

    function stepOnce() {
      const g = surfaces[surf].g(pos[0], pos[1]);
      vel = [mom * vel[0] - lr * g[0], mom * vel[1] - lr * g[1]];
      pos = [pos[0] + vel[0], pos[1] + vel[1]];
      path.push(pos.slice()); losses.push(surfaces[surf].f(pos[0], pos[1])); steps++;
      update(); draw();
    }
    function loop() { if (!running) return; stepOnce(); raf = setTimeout(loop, 40); }
    function stop() { running = false; clearTimeout(raf); root.querySelector('#run').textContent = '▶ Run'; }
    function reset(start) {
      stop(); pos = start || [-2.4, 2.2]; vel = [0, 0]; path = [pos.slice()]; losses = [surfaces[surf].f(pos[0], pos[1])]; steps = 0;
      root.querySelector('#insight').textContent = 'Press Run to start descending.'; update(); draw();
    }

    root.querySelector('#run').onclick = () => { if (running) return stop(); running = true; root.querySelector('#run').textContent = '⏸ Pause'; loop(); };
    root.querySelector('#step').onclick = () => { stop(); stepOnce(); };
    root.querySelector('#reset').onclick = () => reset();
    root.querySelectorAll('#surf button').forEach((b) => b.onclick = () => {
      root.querySelectorAll('#surf button').forEach((x) => x.classList.remove('active')); b.classList.add('active');
      surf = b.dataset.s; renderBg(); reset();
    });
    sc.addEventListener('click', (e) => { const r = sc.getBoundingClientRect(); reset(fromPx(e.clientX - r.left, e.clientY - r.top)); });
    UI.bindSlider(root, 'lr', (v) => v.toFixed(3), (v) => lr = v);
    UI.bindSlider(root, 'mom', (v) => v.toFixed(2), (v) => mom = v);

    renderBg(); reset();
    const onResize = () => renderBg(); window.addEventListener('resize', onResize);
    return () => { stop(); window.removeEventListener('resize', onResize); };
  },
});
