// Classification threshold lab: score distributions, confusion matrix, precision/recall/F1, ROC curve.
registerLab({
  id: 'metrics', title: 'Precision, Recall & Thresholds', icon: '🎚️', track: 'ml',
  desc: 'Slide the decision threshold and watch the confusion matrix, precision/recall and ROC curve change.',
  tasks: [
    { id: 'recall', text: 'Medical screening: get recall ≥ 95% (catch almost every case)' },
    { id: 'precision', text: 'Spam filter: get precision ≥ 95% (almost no false alarms)' },
    { id: 'imbalance', text: 'Set positive rate to ≤ 5% and see accuracy stay high while F1 drops' },
  ],
  mount(root) {
    let thr = 0.5, sep = 1.6, posRate = 0.3;
    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            ${UI.slider('thr', 'Decision threshold', 0, 1, 0.01, thr, (v) => v.toFixed(2))}
            ${UI.slider('sep', 'Model quality (class separation)', 0.2, 3.5, 0.1, sep, (v) => v.toFixed(1))}
            ${UI.slider('pr', 'Positive class rate', 0.01, 0.5, 0.01, posRate, (v) => Math.round(v * 100) + '%')}
          </div>
          ${UI.taskList('metrics', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="canvas-wrap"><canvas id="dist"></canvas></div>
          <div class="grid" style="grid-template-columns: 1fr 1fr">
            <div class="card"><h3>Confusion matrix</h3><div id="cm"></div></div>
            <div class="canvas-wrap"><canvas id="roc"></canvas></div>
          </div>
          <div class="readouts" id="ro"></div>
          <div class="insight" id="insight"></div>
        </div>
      </div>`;

    let pts = [];
    function gen() {
      const r = UI.rng(42); pts = [];
      for (let i = 0; i < 2000; i++) {
        const pos = r() < posRate, z = UI.gauss(r) + (pos ? sep / 2 : -sep / 2);
        pts.push([1 / (1 + Math.exp(-z * 1.4)), pos]);
      }
    }
    function counts(t) { let tp = 0, fp = 0, tn = 0, fn = 0; pts.forEach(([s, p]) => { const yes = s >= t; if (yes && p) tp++; else if (yes) fp++; else if (p) fn++; else tn++; }); return { tp, fp, tn, fn }; }
    function render() {
      const { tp, fp, tn, fn } = counts(thr);
      const prec = tp / Math.max(tp + fp, 1), rec = tp / Math.max(tp + fn, 1), f1 = 2 * prec * rec / Math.max(prec + rec, 1e-9), acc = (tp + tn) / pts.length;
      // histogram
      const C = UI.setupCanvas(root.querySelector('#dist'), 220), ctx = C.ctx, B = 40, hp = new Array(B).fill(0), hn = new Array(B).fill(0);
      pts.forEach(([s, p]) => (p ? hp : hn)[Math.min(B - 1, Math.floor(s * B))]++);
      const mx = Math.max(...hp, ...hn), bw = (C.w - 20) / B;
      for (let i = 0; i < B; i++) {
        const x = 10 + i * bw;
        ctx.fillStyle = 'rgba(56,189,248,.6)'; ctx.fillRect(x, C.h - 24 - hn[i] / mx * (C.h - 50), bw - 1, hn[i] / mx * (C.h - 50));
        ctx.fillStyle = 'rgba(249,115,22,.6)'; ctx.fillRect(x, C.h - 24 - hp[i] / mx * (C.h - 50), bw - 1, hp[i] / mx * (C.h - 50));
      }
      const tx = 10 + thr * (C.w - 20);
      ctx.strokeStyle = UI.css('--text'); ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(tx, 20); ctx.lineTo(tx, C.h - 20); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = UI.css('--muted'); ctx.font = '12px Inter';
      ctx.fillText('model score →   ■ negatives (blue)   ■ positives (orange)', 10, 15);
      ctx.fillText('predict NO', Math.max(10, tx - 80), C.h - 6); ctx.fillText('predict YES', Math.min(C.w - 80, tx + 8), C.h - 6);
      // CM
      const cell = (v, label, good) => `<div style="padding:12px;border-radius:8px;text-align:center;background:color-mix(in srgb, var(${good ? '--good' : '--bad'}) ${10 + v / pts.length * 120}%, transparent)"><b style="font-size:20px;font-family:var(--mono)">${v}</b><div class="small muted">${label}</div></div>`;
      root.querySelector('#cm').innerHTML = `<div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:6px;align-items:center;font-size:12px">
        <div></div><div class="muted" style="text-align:center">Pred YES</div><div class="muted" style="text-align:center">Pred NO</div>
        <div class="muted">Actual YES</div>${cell(tp, 'True Pos', 1)}${cell(fn, 'False Neg', 0)}
        <div class="muted">Actual NO</div>${cell(fp, 'False Pos', 0)}${cell(tn, 'True Neg', 1)}</div>`;
      // ROC
      const R = UI.setupCanvas(root.querySelector('#roc'), 250), r = R.ctx, pad = 30, S = Math.min(R.w, R.h) - pad - 10;
      const ox = (R.w - S) / 2 + 8, oy = R.h - pad;
      r.strokeStyle = UI.css('--border'); r.strokeRect(ox, oy - S, S, S);
      r.setLineDash([4, 4]); r.beginPath(); r.moveTo(ox, oy); r.lineTo(ox + S, oy - S); r.stroke(); r.setLineDash([]);
      let auc = 0, prev = [0, 0]; r.strokeStyle = UI.css('--accent'); r.lineWidth = 2; r.beginPath(); r.moveTo(ox, oy);
      for (let t = 1; t >= -0.001; t -= 0.02) {
        const c = counts(t), tpr = c.tp / Math.max(c.tp + c.fn, 1), fpr = c.fp / Math.max(c.fp + c.tn, 1);
        auc += (fpr - prev[0]) * (tpr + prev[1]) / 2; prev = [fpr, tpr]; r.lineTo(ox + fpr * S, oy - tpr * S);
      }
      r.stroke();
      const fprNow = fp / Math.max(fp + tn, 1);
      r.fillStyle = UI.css('--accent-2'); r.beginPath(); r.arc(ox + fprNow * S, oy - rec * S, 6, 0, 7); r.fill();
      r.fillStyle = UI.css('--muted'); r.font = '11px Inter';
      r.fillText(`ROC curve  (AUC = ${auc.toFixed(3)})`, ox, 14); r.fillText('False positive rate →', ox + S / 2 - 50, R.h - 8);
      r.save(); r.translate(ox - 10, oy - S / 2 + 40); r.rotate(-Math.PI / 2); r.fillText('True positive rate →', 0, 0); r.restore();

      const cls = (v) => v >= 0.9 ? 'good' : v >= 0.7 ? 'warn' : 'bad';
      root.querySelector('#ro').innerHTML = [['Accuracy', acc], ['Precision', prec], ['Recall', rec], ['F1 score', f1]]
        .map(([n, v]) => `<div class="readout"><span>${n}</span><b class="${cls(v)}">${(v * 100).toFixed(1)}%</b></div>`).join('');
      const ins = root.querySelector('#insight');
      if (posRate <= 0.05 && acc > 0.9 && f1 < 0.6) { ins.innerHTML = `⚠️ <b>Accuracy paradox</b>: only ${Math.round(posRate * 100)}% are positive, so accuracy is ${(acc * 100).toFixed(0)}% even though F1 is just ${(f1 * 100).toFixed(0)}%. On imbalanced data, never trust accuracy alone.`; UI.completeTask(root, 'metrics', 'imbalance'); }
      else ins.innerHTML = `At threshold <b>${thr.toFixed(2)}</b> you flag ${tp + fp} items: ${tp} real positives and ${fp} false alarms, while missing ${fn}. Lower the threshold → more recall; raise it → more precision.`;
      if (rec >= 0.95) UI.completeTask(root, 'metrics', 'recall');
      if (prec >= 0.95 && tp > 10) UI.completeTask(root, 'metrics', 'precision');
    }
    gen(); render();
    UI.bindSlider(root, 'thr', (v) => v.toFixed(2), (v) => { thr = v; render(); });
    UI.bindSlider(root, 'sep', (v) => v.toFixed(1), (v) => { sep = v; gen(); render(); });
    UI.bindSlider(root, 'pr', (v) => Math.round(v * 100) + '%', (v) => { posRate = v; gen(); render(); });
    const onResize = () => render(); window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  },
});
