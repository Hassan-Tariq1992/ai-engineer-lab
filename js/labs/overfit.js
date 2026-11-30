// Overfitting Lab: polynomial regression with degree + L2 regularization; train vs test error.
registerLab({
  id: 'overfit', title: 'Overfitting & Regularization', icon: '〰️', track: 'ml',
  desc: 'Fit polynomials of increasing degree to noisy data and watch the train/test gap open up.',
  tasks: [
    { id: 'under', text: 'Underfit: find a degree where train AND test error are both high' },
    { id: 'over', text: 'Overfit: get test error at least 3× the train error' },
    { id: 'reg', text: 'Use L2 regularization (λ > 0) to tame a degree-12+ model so test error < 0.08' },
  ],
  mount(root) {
    let degree = 3, lambda = 0, n = 14, noise = 0.25, seed = 7;
    const truth = (x) => Math.sin(2.5 * x) * 0.8;

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            ${UI.slider('deg', 'Polynomial degree', 1, 15, 1, degree)}
            ${UI.slider('lam', 'L2 regularization λ (log)', -6, 1, 0.1, -6, (v) => v <= -6 ? '0' : Math.pow(10, v).toExponential(1))}
            ${UI.slider('n', 'Training points', 6, 60, 1, n)}
            ${UI.slider('noise', 'Noise', 0, 0.6, 0.01, noise)}
            <button class="btn" id="resample">🎲 New sample</button>
          </div>
          ${UI.taskList('overfit', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="canvas-wrap"><canvas id="c"></canvas></div>
          <div class="readouts">
            <div class="readout"><span>Train MSE</span><b id="tr">–</b></div>
            <div class="readout"><span>Test MSE</span><b id="te">–</b></div>
            <div class="readout"><span>Gap (test/train)</span><b id="gap">–</b></div>
            <div class="readout"><span>Diagnosis</span><b id="diag">–</b></div>
          </div>
          <div class="canvas-wrap"><canvas id="curve"></canvas></div>
          <div class="insight" id="insight"></div>
        </div>
      </div>`;

    let train = [], test = [];
    function sample() {
      const r = UI.rng(seed);
      train = Array.from({ length: n }, () => { const x = r() * 2 - 1; return [x, truth(x) + UI.gauss(r) * noise]; });
      test = Array.from({ length: 200 }, () => { const x = r() * 2 - 1; return [x, truth(x) + UI.gauss(r) * noise]; });
    }
    // Ridge regression via normal equations: (XᵀX + λI) w = Xᵀy
    function fit(deg, lam) {
      const d = deg + 1, A = Array.from({ length: d }, () => new Array(d).fill(0)), b = new Array(d).fill(0);
      train.forEach(([x, y]) => { const p = []; for (let i = 0; i < d; i++) p.push(Math.pow(x, i)); for (let i = 0; i < d; i++) { b[i] += p[i] * y; for (let j = 0; j < d; j++) A[i][j] += p[i] * p[j]; } });
      for (let i = 1; i < d; i++) A[i][i] += lam + 1e-10;
      A[0][0] += 1e-10;
      // Gaussian elimination
      for (let i = 0; i < d; i++) {
        let m = i; for (let k = i + 1; k < d; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k;
        [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
        for (let k = i + 1; k < d; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < d; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; }
      }
      const w = new Array(d).fill(0);
      for (let i = d - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < d; j++) s -= A[i][j] * w[j]; w[i] = s / A[i][i]; }
      return w;
    }
    const pred = (w, x) => w.reduce((s, c, i) => s + c * Math.pow(x, i), 0);
    const mse = (w, data) => data.reduce((s, [x, y]) => s + (pred(w, x) - y) ** 2, 0) / data.length;

    function render() {
      const lam = lambda;
      const w = fit(degree, lam), trE = mse(w, train), teE = mse(w, test);
      const C = UI.setupCanvas(root.querySelector('#c'), 320), ctx = C.ctx;
      const X = (x) => (x + 1) / 2 * (C.w - 40) + 20, Y = (y) => C.h / 2 - y * (C.h / 2 - 20);
      ctx.clearRect(0, 0, C.w, C.h);
      ctx.strokeStyle = UI.css('--faint'); ctx.setLineDash([4, 4]); ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const x = -1 + i / 100; i ? ctx.lineTo(X(x), Y(truth(x))) : ctx.moveTo(X(x), Y(truth(x))); } ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = UI.css('--muted'); test.slice(0, 80).forEach(([x, y]) => { ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(X(x), Y(y), 2.5, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
      ctx.fillStyle = UI.css('--accent-2'); train.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, 7); ctx.fill(); });
      ctx.strokeStyle = UI.css('--accent'); ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 300; i++) { const x = -1 + i / 150; const y = Math.max(-3, Math.min(3, pred(w, x))); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = UI.css('--muted'); ctx.font = '12px Inter';
      ctx.fillText('● train   ● test (faded)   - - true function   — model', 12, 18);

      // Error vs degree curve
      const K = UI.setupCanvas(root.querySelector('#curve'), 150), k = K.ctx;
      const errs = []; for (let d = 1; d <= 15; d++) { const ww = fit(d, lam); errs.push([Math.min(mse(ww, train), 1), Math.min(mse(ww, test), 1)]); }
      const mx = Math.max(...errs.flat(), 0.1);
      const px = (d) => 30 + (d - 1) / 14 * (K.w - 50), py = (e) => K.h - 22 - e / mx * (K.h - 44);
      k.fillStyle = UI.css('--muted'); k.font = '12px Inter'; k.fillText('Error vs degree (current λ)', 10, 16);
      [[0, '--accent-2', 'train'], [1, '--bad', 'test']].forEach(([i, col, name], j) => {
        k.strokeStyle = UI.css(col); k.lineWidth = 2; k.beginPath(); errs.forEach((e, d) => d ? k.lineTo(px(d + 1), py(e[i])) : k.moveTo(px(1), py(e[i]))); k.stroke();
        k.fillStyle = UI.css(col); k.fillText(name, K.w - 90 + j * 45, 16);
      });
      k.strokeStyle = UI.css('--accent'); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(px(degree), 22); k.lineTo(px(degree), K.h - 20); k.stroke(); k.setLineDash([]);

      const gap = teE / Math.max(trE, 1e-6);
      root.querySelector('#tr').textContent = trE.toFixed(4);
      root.querySelector('#te').textContent = teE > 99 ? '>99' : teE.toFixed(4);
      root.querySelector('#gap').textContent = gap > 999 ? '>999×' : gap.toFixed(1) + '×';
      const diag = root.querySelector('#diag'), ins = root.querySelector('#insight');
      const floor = noise * noise;
      if (trE > floor + 0.08 && teE > floor + 0.08) { diag.textContent = 'underfit'; diag.className = 'warn'; ins.innerHTML = '📏 <b>High bias</b>: the model is too simple to capture the curve. Both errors are high. Increase the degree.'; UI.completeTask(root, 'overfit', 'under'); }
      else if (gap > 3 && teE > floor + 0.03) { diag.textContent = 'overfit'; diag.className = 'bad'; ins.innerHTML = '🎢 <b>High variance</b>: the curve wiggles through the training points but misses the test points. Add data, lower the degree, or increase λ.'; UI.completeTask(root, 'overfit', 'over'); }
      else { diag.textContent = 'good fit'; diag.className = 'good'; ins.innerHTML = '🎯 Train and test errors are close and low — the model generalizes.'; }
      if (degree >= 12 && lam > 0 && teE < 0.08) UI.completeTask(root, 'overfit', 'reg');
    }

    sample(); render();
    UI.bindSlider(root, 'deg', null, (v) => { degree = v; render(); });
    UI.bindSlider(root, 'lam', (v) => v <= -6 ? '0' : Math.pow(10, v).toExponential(1), (v) => { lambda = v <= -6 ? 0 : Math.pow(10, v); render(); });
    UI.bindSlider(root, 'n', null, (v) => { n = v; sample(); render(); });
    UI.bindSlider(root, 'noise', (v) => v.toFixed(2), (v) => { noise = v; sample(); render(); });
    root.querySelector('#resample').onclick = () => { seed++; sample(); render(); };
    const onResize = () => render(); window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  },
});
