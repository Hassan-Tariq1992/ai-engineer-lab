// Neural Network Playground: tiny MLP trained in the browser with backprop.
registerLab({
  id: 'neural', title: 'Neural Network Playground', icon: '🧠', track: 'dl',
  desc: 'Build a small network, pick a dataset and watch it learn a decision boundary live.',
  tasks: [
    { id: 'linear', text: 'Show that a network with NO hidden layers cannot solve XOR (accuracy stays < 80%)' },
    { id: 'xor', text: 'Solve XOR with ≥ 95% test accuracy' },
    { id: 'circle', text: 'Solve Circle with ≥ 95% test accuracy' },
    { id: 'spiral', text: 'Solve Spiral with ≥ 90% test accuracy (hard!)' },
  ],
  mount(root) {
    const cfg = { dataset: 'xor', layers: [6, 6], act: 'tanh', lr: 0.05, noise: 0.1 };
    let net, data, testData, running = false, timer, epoch = 0, lossHist = [];

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            <div class="ctrl"><label>Dataset</label><div class="seg" id="ds">
              ${['circle', 'xor', 'gauss', 'spiral'].map((d) => `<button data-v="${d}" class="${d === cfg.dataset ? 'active' : ''}">${d}</button>`).join('')}</div></div>
            <div class="ctrl"><label>Activation</label><div class="seg" id="act">
              ${['tanh', 'relu', 'sigmoid'].map((d) => `<button data-v="${d}" class="${d === cfg.act ? 'active' : ''}">${d}</button>`).join('')}</div></div>
            <div class="ctrl"><label>Hidden layers <output id="layersOut"></output></label>
              <div class="btn-row"><button class="btn small" id="addL">+ layer</button><button class="btn small" id="remL">− layer</button>
              <button class="btn small" id="addN">+ neurons</button><button class="btn small" id="remN">− neurons</button></div></div>
            ${UI.slider('nlr', 'Learning rate', 0.001, 0.3, 0.001, cfg.lr, (v) => v.toFixed(3))}
            ${UI.slider('nnoise', 'Noise', 0, 0.5, 0.01, cfg.noise, (v) => v.toFixed(2))}
            <div class="btn-row"><button class="btn primary" id="train">▶ Train</button><button class="btn ghost" id="reinit">Reset weights</button></div>
          </div>
          ${UI.taskList('neural', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="grid c2" style="grid-template-columns: 1fr 1fr">
            <div class="canvas-wrap"><canvas id="boundary"></canvas></div>
            <div class="canvas-wrap"><canvas id="arch"></canvas></div>
          </div>
          <div class="readouts">
            <div class="readout"><span>Epoch</span><b id="ep">0</b></div>
            <div class="readout"><span>Train loss</span><b id="tl">–</b></div>
            <div class="readout"><span>Test accuracy</span><b id="ta">–</b></div>
            <div class="readout"><span>Parameters</span><b id="np">–</b></div>
          </div>
          <div class="canvas-wrap"><canvas id="lossC"></canvas></div>
          <div class="insight" id="insight">Pick a dataset and press Train. Orange vs blue regions show what the network predicts.</div>
        </div>
      </div>`;

    const acts = {
      tanh: [Math.tanh, (y) => 1 - y * y],
      relu: [(x) => Math.max(0, x), (y) => (y > 0 ? 1 : 0)],
      sigmoid: [(x) => 1 / (1 + Math.exp(-x)), (y) => y * (1 - y)],
    };
    function genData(kind, n, seed) {
      const r = UI.rng(seed), pts = [];
      for (let i = 0; i < n; i++) {
        let x, y, l;
        if (kind === 'circle') { const inner = i % 2; const rad = inner ? r() * 0.45 : 0.65 + r() * 0.3; const a = r() * 6.283; x = rad * Math.cos(a); y = rad * Math.sin(a); l = inner; }
        else if (kind === 'xor') { x = r() * 2 - 1; y = r() * 2 - 1; x += x > 0 ? 0.05 : -0.05; y += y > 0 ? 0.05 : -0.05; l = x * y > 0 ? 1 : 0; }
        else if (kind === 'gauss') { l = i % 2; x = (l ? 0.45 : -0.45) + UI.gauss(r) * 0.25; y = (l ? 0.45 : -0.45) + UI.gauss(r) * 0.25; }
        else { const k = i % 2, t = (i / n) * 1.9 + 0.12; const rad = t * 0.5; const a = t * 6.5 + k * Math.PI; x = rad * Math.cos(a); y = rad * Math.sin(a); l = k; }
        pts.push([x + UI.gauss(r) * cfg.noise * 0.5, y + UI.gauss(r) * cfg.noise * 0.5, l]);
      }
      return pts;
    }
    function initNet() {
      const sizes = [2, ...cfg.layers, 1], r = UI.rng(Date.now() % 100000);
      net = sizes.slice(1).map((out, i) => ({
        W: Array.from({ length: out }, () => Array.from({ length: sizes[i] }, () => UI.gauss(r) * Math.sqrt(1 / sizes[i]))),
        b: new Array(out).fill(0.01),
      }));
      epoch = 0; lossHist = [];
    }
    function forward(x) {
      const outs = [x]; let a = x;
      net.forEach((L, li) => {
        const last = li === net.length - 1;
        a = L.W.map((row, j) => { const z = row.reduce((s, w, k) => s + w * a[k], L.b[j]); return last ? 1 / (1 + Math.exp(-z)) : acts[cfg.act][0](z); });
        outs.push(a);
      });
      return outs;
    }
    function trainEpoch() {
      let total = 0; const order = data.map((_, i) => i).sort(() => Math.random() - 0.5);
      for (const i of order) {
        const [x, y, l] = data[i], outs = forward([x, y]), p = outs[outs.length - 1][0];
        total += -(l * Math.log(p + 1e-9) + (1 - l) * Math.log(1 - p + 1e-9));
        let delta = [p - l]; // dL/dz for sigmoid + BCE
        for (let li = net.length - 1; li >= 0; li--) {
          const L = net[li], inp = outs[li];
          const prevDelta = li > 0 ? inp.map((a, k) => L.W.reduce((s, row, j) => s + row[k] * delta[j], 0) * acts[cfg.act][1](a)) : null;
          L.W.forEach((row, j) => { row.forEach((_, k) => { row[k] -= cfg.lr * delta[j] * inp[k]; }); L.b[j] -= cfg.lr * delta[j]; });
          delta = prevDelta;
        }
      }
      epoch++; lossHist.push(total / data.length);
    }
    const accuracy = (set) => set.filter(([x, y, l]) => (forward([x, y]).pop()[0] > 0.5 ? 1 : 0) === l).length / set.length;

    function drawBoundary() {
      const C = UI.setupCanvas(root.querySelector('#boundary'), 300), ctx = C.ctx, R = 40;
      const cw = C.w / R, ch = C.h / R;
      for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) {
        const x = (i + 0.5) / R * 2.4 - 1.2, y = 1.2 - (j + 0.5) / R * 2.4, p = forward([x, y]).pop()[0];
        ctx.fillStyle = p > 0.5 ? `rgba(251,146,60,${(p - 0.5) * 1.3})` : `rgba(56,189,248,${(0.5 - p) * 1.3})`;
        ctx.fillRect(i * cw, j * ch, cw + 1, ch + 1);
      }
      const P = (x, y) => [(x + 1.2) / 2.4 * C.w, (1.2 - y) / 2.4 * C.h];
      [...data, ...testData].forEach(([x, y, l], idx) => {
        const [a, b] = P(x, y); ctx.beginPath(); ctx.arc(a, b, idx < data.length ? 3.5 : 2.5, 0, 7);
        ctx.fillStyle = l ? '#f97316' : '#0ea5e9'; ctx.strokeStyle = idx < data.length ? '#fff' : 'transparent'; ctx.lineWidth = 1; ctx.fill(); ctx.stroke();
      });
    }
    function drawArch() {
      const C = UI.setupCanvas(root.querySelector('#arch'), 300), ctx = C.ctx, sizes = [2, ...cfg.layers, 1];
      const colX = (i) => 30 + i * (C.w - 60) / (sizes.length - 1), rowY = (n, j) => C.h / 2 + (j - (n - 1) / 2) * Math.min(34, (C.h - 40) / n);
      net.forEach((L, li) => L.W.forEach((row, j) => row.forEach((w, k) => {
        ctx.strokeStyle = w > 0 ? 'rgba(251,146,60,.8)' : 'rgba(56,189,248,.8)'; ctx.lineWidth = Math.min(4, Math.abs(w) * 1.5) + 0.2;
        ctx.beginPath(); ctx.moveTo(colX(li), rowY(sizes[li], k)); ctx.lineTo(colX(li + 1), rowY(sizes[li + 1], j)); ctx.stroke();
      })));
      sizes.forEach((n, i) => { for (let j = 0; j < n; j++) { ctx.beginPath(); ctx.arc(colX(i), rowY(n, j), 9, 0, 7); ctx.fillStyle = UI.css('--panel'); ctx.fill(); ctx.strokeStyle = UI.css('--accent'); ctx.lineWidth = 2; ctx.stroke(); } });
      ctx.fillStyle = UI.css('--muted'); ctx.font = '11px Inter';
      ctx.fillText('input', colX(0) - 14, C.h - 8); ctx.fillText('output', colX(sizes.length - 1) - 18, C.h - 8);
      ctx.fillText('orange = +w, blue = −w, thickness = |w|', 8, 14);
    }
    function drawLoss() {
      const C = UI.setupCanvas(root.querySelector('#lossC'), 110), ctx = C.ctx;
      ctx.fillStyle = UI.css('--muted'); ctx.font = '12px Inter'; ctx.fillText('Training loss (binary cross-entropy)', 10, 16);
      if (lossHist.length < 2) return;
      const mx = Math.max(...lossHist); ctx.strokeStyle = UI.css('--accent'); ctx.lineWidth = 2; ctx.beginPath();
      lossHist.forEach((v, i) => { const x = 10 + i / (lossHist.length - 1) * (C.w - 20), y = C.h - 8 - v / mx * (C.h - 30); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    }
    function refresh() {
      const acc = accuracy(testData);
      root.querySelector('#ep').textContent = epoch;
      root.querySelector('#tl').textContent = lossHist.length ? lossHist[lossHist.length - 1].toFixed(3) : '–';
      const ta = root.querySelector('#ta'); ta.textContent = (acc * 100).toFixed(1) + '%'; ta.className = acc > 0.9 ? 'good' : acc > 0.7 ? 'warn' : 'bad';
      const sizes = [2, ...cfg.layers, 1]; let p = 0; for (let i = 1; i < sizes.length; i++) p += sizes[i] * sizes[i - 1] + sizes[i];
      root.querySelector('#np').textContent = p;
      root.querySelector('#layersOut').textContent = cfg.layers.length ? cfg.layers.join('-') : 'none (linear)';
      drawBoundary(); drawArch(); drawLoss();
      if (epoch >= 30) {
        const ins = root.querySelector('#insight');
        if (cfg.layers.length === 0 && cfg.dataset === 'xor' && acc < 0.8) { UI.completeTask(root, 'neural', 'linear'); ins.innerHTML = '📐 With no hidden layer the model is just logistic regression — a single straight line. XOR is <b>not linearly separable</b>, so it fails.'; }
        if (cfg.dataset === 'xor' && acc >= 0.95 && cfg.layers.length) UI.completeTask(root, 'neural', 'xor');
        if (cfg.dataset === 'circle' && acc >= 0.95) UI.completeTask(root, 'neural', 'circle');
        if (cfg.dataset === 'spiral' && acc >= 0.9) { UI.completeTask(root, 'neural', 'spiral'); ins.innerHTML = '🌀 Spiral solved! Deeper/wider networks can carve very curvy boundaries.'; }
      }
    }
    function newData() { data = genData(cfg.dataset, 200, 11); testData = genData(cfg.dataset, 100, 99); }
    function loop() { if (!running) return; for (let i = 0; i < 3; i++) trainEpoch(); refresh(); timer = setTimeout(loop, 30); }
    function stop() { running = false; clearTimeout(timer); root.querySelector('#train').textContent = '▶ Train'; }
    function rebuild() { stop(); initNet(); refresh(); }

    root.querySelector('#train').onclick = () => { if (running) return stop(); running = true; root.querySelector('#train').textContent = '⏸ Pause'; loop(); };
    root.querySelector('#reinit').onclick = rebuild;
    const seg = (id, key, after) => root.querySelectorAll(`#${id} button`).forEach((b) => b.onclick = () => {
      root.querySelectorAll(`#${id} button`).forEach((x) => x.classList.remove('active')); b.classList.add('active'); cfg[key] = b.dataset.v; after();
    });
    seg('ds', 'dataset', () => { newData(); rebuild(); });
    seg('act', 'act', rebuild);
    root.querySelector('#addL').onclick = () => { if (cfg.layers.length < 4) { cfg.layers.push(cfg.layers[0] || 4); rebuild(); } };
    root.querySelector('#remL').onclick = () => { cfg.layers.pop(); rebuild(); };
    root.querySelector('#addN').onclick = () => { if (!cfg.layers.length) cfg.layers = [2]; cfg.layers = cfg.layers.map((n) => Math.min(10, n + 1)); rebuild(); };
    root.querySelector('#remN').onclick = () => { cfg.layers = cfg.layers.map((n) => Math.max(1, n - 1)); rebuild(); };
    UI.bindSlider(root, 'nlr', (v) => v.toFixed(3), (v) => cfg.lr = v);
    UI.bindSlider(root, 'nnoise', (v) => v.toFixed(2), (v) => { cfg.noise = v; newData(); refresh(); });

    newData(); initNet(); refresh();
    return () => stop();
  },
});
