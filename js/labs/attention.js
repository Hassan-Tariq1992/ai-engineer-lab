// Attention Lab: toy scaled dot-product attention heatmap with editable "relatedness" and causal mask.
registerLab({
  id: 'attention', title: 'Self-Attention Visualizer', icon: '🔍', track: 'llm',
  desc: 'See how Q·Kᵀ scores, scaling, softmax and causal masking produce attention weights.',
  tasks: [
    { id: 'causal', text: 'Turn on the causal mask and notice the upper triangle disappears' },
    { id: 'peaky', text: 'Disable √d scaling and see attention become nearly one-hot' },
    { id: 'coref', text: 'Click the word "it" and find which noun it attends to most' },
  ],
  mount(root) {
    // Toy embeddings: hand-made semantic features so the heatmap is interpretable.
    // dims: [animal, object, pronoun, action, tired, size, function-word, position-ish noise]
    const LEX = {
      the: [0, 0, 0, 0, 0, 0, 1, 0], a: [0, 0, 0, 0, 0, 0, 1, 0], cat: [1, 0, 0, 0, .3, -.2, 0, 0], dog: [1, 0, 0, 0, .2, .2, 0, 0],
      animal: [1, 0, 0, 0, .3, 0, 0, 0], it: [.9, .3, 1, 0, .2, 0, 0, 0], street: [0, 1, 0, 0, -.2, .5, 0, 0], ball: [0, 1, 0, 0, 0, -.4, 0, 0],
      didn: [0, 0, 0, .5, 0, 0, .3, 0], "didn't": [0, 0, 0, .5, 0, 0, .3, 0], cross: [0, .3, 0, 1, 0, 0, 0, 0], chased: [.2, 0, 0, 1, 0, 0, 0, 0],
      because: [0, 0, 0, 0, 0, 0, .8, 0], was: [0, 0, .2, .3, 0, 0, .6, 0], too: [0, 0, 0, 0, .4, .3, .5, 0], tired: [.6, 0, 0, .2, 1.2, 0, 0, 0],
      wide: [0, .6, 0, 0, -.3, 1, 0, 0], big: [0, .4, 0, 0, 0, 1, 0, 0], sat: [.3, 0, 0, 1, .2, 0, 0, 0], on: [0, .2, 0, 0, 0, 0, .9, 0], mat: [0, 1, 0, 0, 0, 0, 0, 0],
    };
    function emb(w) {
      if (LEX[w]) return LEX[w];
      let h = 0; for (const c of w) h = (h * 33 + c.charCodeAt(0)) >>> 0; const r = UI.rng(h); return Array.from({ length: 8 }, () => (r() - .5) * .6);
    }
    let causal = false, scale = true, temp = 1, focus = -1;

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            <div class="ctrl"><label>Sentence</label><input id="sent" style="width:100%" value="the animal didn't cross the street because it was too tired" /></div>
            <div class="btn-row">
              <button class="btn small" data-ex="the animal didn't cross the street because it was too wide">…too wide</button>
              <button class="btn small" data-ex="the dog chased the ball because it was big">dog / ball</button>
            </div>
            <label class="small"><input type="checkbox" id="causal"> Causal mask (GPT-style decoder)</label>
            <label class="small"><input type="checkbox" id="scale" checked> Scale by 1/√d</label>
            ${UI.slider('sharp', 'Projection strength (×Q·K)', 0.5, 6, 0.1, temp, (v) => v.toFixed(1))}
          </div>
          ${UI.taskList('attention', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="card" style="overflow-x:auto"><h3>Attention weights <span class="muted small">(row = query token, column = key token it attends to)</span></h3><div id="heat"></div></div>
          <div class="card"><h3 id="focusTitle">Click a row label to inspect one token</h3><div id="focusBars"></div></div>
          <div class="insight">⚠️ This is a <b>toy</b>: embeddings are hand-crafted 8-dim vectors (animal, object, pronoun, action, tired, size…) and Q = K = embedding × strength. Real models learn separate W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub> projections with thousands of dims and many heads — but the math below is identical: <code>softmax(Q·Kᵀ/√d)</code>.</div>
        </div>
      </div>`;

    function compute() {
      const toks = root.querySelector('#sent').value.toLowerCase().match(/[a-z']+/g) || [];
      const E = toks.map(emb), d = 8;
      const W = toks.map((_, i) => {
        let s = toks.map((_, j) => { let dot = 0; for (let k = 0; k < d; k++) dot += E[i][k] * E[j][k] * temp * temp; return scale ? dot / Math.sqrt(d) * 2.2 : dot * 2.2; });
        // small positional bias toward nearby tokens
        s = s.map((v, j) => v - Math.abs(i - j) * 0.04);
        if (causal) s = s.map((v, j) => (j > i ? -Infinity : v));
        const m = Math.max(...s), ex = s.map((v) => Math.exp(v - m)), z = ex.reduce((a, b) => a + b, 0);
        return ex.map((v) => v / z);
      });
      return { toks, W };
    }
    function render() {
      const { toks, W } = compute(), accent = UI.css('--accent');
      root.querySelector('#heat').innerHTML = `<table class="heat"><tr><th></th>${toks.map((t) => `<th>${UI.esc(t)}</th>`).join('')}</tr>${W.map((row, i) =>
        `<tr><th style="text-align:right;cursor:pointer;${i === focus ? 'color:var(--accent)' : ''}" data-row="${i}">${UI.esc(toks[i])} →</th>${row.map((v) =>
          `<td><div style="background:color-mix(in srgb, ${accent} ${Math.round(v * 100)}%, transparent);color:${v > .5 ? '#fff' : 'var(--muted)'}">${v < 0.005 ? '' : v.toFixed(2)}</div></td>`).join('')}</tr>`).join('')}</table>`;
      root.querySelectorAll('[data-row]').forEach((th) => th.onclick = () => { focus = +th.dataset.row; render(); });
      if (focus >= 0 && focus < toks.length) {
        root.querySelector('#focusTitle').innerHTML = `"<b>${UI.esc(toks[focus])}</b>" attends to:`;
        const order = W[focus].map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]);
        root.querySelector('#focusBars').innerHTML = order.slice(0, 6).map(([v, j]) => `<div class="bar-row"><span class="tok">${UI.esc(toks[j])}</span><div class="bar"><span style="width:${v * 100}%"></span></div><span class="pct">${(v * 100).toFixed(1)}%</span></div>`).join('');
        if (toks[focus] === 'it') {
          const nouns = order.filter(([, j]) => ['animal', 'street', 'dog', 'ball', 'cat', 'mat'].includes(toks[j]));
          if (nouns.length) UI.completeTask(root, 'attention', 'coref');
        }
      }
      const maxW = Math.max(...W.map((r) => Math.max(...r)));
      if (!scale && temp >= 2 && maxW > 0.9) UI.completeTask(root, 'attention', 'peaky');
      if (causal) UI.completeTask(root, 'attention', 'causal');
    }
    root.querySelector('#sent').addEventListener('input', () => { focus = -1; render(); });
    root.querySelectorAll('[data-ex]').forEach((b) => b.onclick = () => { root.querySelector('#sent').value = b.dataset.ex; focus = -1; render(); });
    root.querySelector('#causal').onchange = (e) => { causal = e.target.checked; render(); };
    root.querySelector('#scale').onchange = (e) => { scale = e.target.checked; render(); };
    UI.bindSlider(root, 'sharp', (v) => v.toFixed(1), (v) => { temp = v; render(); });
    render();
  },
});
