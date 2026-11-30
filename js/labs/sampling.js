// Sampling Lab: temperature, top-k, top-p over a next-token distribution.
registerLab({
  id: 'sampling', title: 'Temperature & Sampling', icon: '🎲', track: 'llm',
  desc: 'Reshape a next-token distribution with temperature, top-k and top-p, then sample from it.',
  tasks: [
    { id: 'greedy', text: 'Make it deterministic: get one token to ≥ 99% probability' },
    { id: 'flat', text: 'Flatten the distribution so the top token is < 20%' },
    { id: 'nucleus', text: 'Use top-p ≤ 0.5 and see how few tokens survive' },
  ],
  mount(root) {
    const PROMPTS = {
      'The capital of France is': [['Paris', 9.5], ['the', 5.2], ['a', 4.1], ['located', 3.6], ['known', 3.2], ['Lyon', 2.4], ['not', 1.9], ['beautiful', 1.6], ['Marseille', 1.1], ['banana', -2]],
      'Once upon a time, there was a': [['little', 5.1], ['young', 4.6], ['king', 4.3], ['girl', 4.2], ['princess', 4.0], ['man', 3.8], ['dragon', 3.5], ['small', 3.4], ['wizard', 3.0], ['robot', 2.4], ['spreadsheet', -0.5]],
      'My favourite programming language is': [['Python', 5.6], ['JavaScript', 4.6], ['Rust', 4.2], ['C', 3.6], ['Go', 3.5], ['TypeScript', 3.4], ['Java', 3.2], ['Haskell', 2.2], ['English', 0.8], ['soup', -1.5]],
    };
    let prompt = Object.keys(PROMPTS)[1], T = 1, topK = 0, topP = 1, samples = [];

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            <div class="ctrl"><label>Prompt</label><select id="prompt" style="width:100%">${Object.keys(PROMPTS).map((p) => `<option>${p}</option>`).join('')}</select></div>
            ${UI.slider('T', 'Temperature', 0.05, 3, 0.05, T, (v) => v.toFixed(2))}
            ${UI.slider('k', 'Top-k (0 = off)', 0, 10, 1, topK, (v) => (v ? v : 'off'))}
            ${UI.slider('p', 'Top-p (nucleus)', 0.05, 1, 0.01, topP, (v) => v.toFixed(2))}
            <div class="btn-row"><button class="btn primary" id="gen">🎲 Sample 20×</button><button class="btn ghost" id="clr">Clear</button></div>
          </div>
          ${UI.taskList('sampling', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="card"><h3 id="ptitle"></h3><div id="bars"></div></div>
          <div class="readouts">
            <div class="readout"><span>Top token prob</span><b id="top">–</b></div>
            <div class="readout"><span>Tokens kept</span><b id="kept">–</b></div>
            <div class="readout"><span>Entropy (bits)</span><b id="ent">–</b></div>
          </div>
          <div class="card"><h3>Samples</h3><div id="samples" class="small muted">Press “Sample 20×” to draw completions.</div></div>
          <div class="insight" id="insight"></div>
        </div>
      </div>`;

    function dist() {
      const items = PROMPTS[prompt];
      const z = items.map(([, l]) => l / T), m = Math.max(...z), ex = z.map((v) => Math.exp(v - m)), s = ex.reduce((a, b) => a + b, 0);
      let probs = items.map(([t], i) => ({ t, p: ex[i] / s, keep: true })).sort((a, b) => b.p - a.p);
      if (topK > 0) probs.forEach((o, i) => { if (i >= topK) o.keep = false; });
      let cum = 0; probs.forEach((o) => { if (!o.keep) return; if (cum >= topP) o.keep = false; cum += o.p; });
      const ks = probs.filter((o) => o.keep).reduce((a, o) => a + o.p, 0);
      probs.forEach((o) => { o.final = o.keep ? o.p / ks : 0; });
      return probs;
    }
    function render() {
      const probs = dist();
      root.querySelector('#ptitle').innerHTML = `“${UI.esc(prompt)} <span style="color:var(--accent)">___</span>”`;
      root.querySelector('#bars').innerHTML = probs.map((o) => `<div class="bar-row"><span class="tok">${UI.esc(o.t)}</span><div class="bar"><span class="${o.keep ? '' : 'cut'}" style="width:${(o.keep ? o.final : o.p) * 100}%"></span></div><span class="pct">${o.keep ? (o.final * 100).toFixed(1) + '%' : 'cut'}</span></div>`).join('');
      const kept = probs.filter((o) => o.keep), top = kept[0].final, ent = -kept.reduce((a, o) => a + (o.final > 0 ? o.final * Math.log2(o.final) : 0), 0);
      root.querySelector('#top').textContent = (top * 100).toFixed(1) + '%';
      root.querySelector('#kept').textContent = kept.length + ' / ' + probs.length;
      root.querySelector('#ent').textContent = ent.toFixed(2);
      const ins = root.querySelector('#insight');
      if (T < 0.3) ins.innerHTML = '🧊 <b>Low temperature</b>: nearly greedy. Great for facts, code and extraction — but can be repetitive.';
      else if (T > 1.6) ins.innerHTML = '🔥 <b>High temperature</b>: the tail gets real probability. Expect creativity — and nonsense like “banana” or “spreadsheet”. Top-p cuts that tail.';
      else ins.innerHTML = 'Temperature divides the logits before softmax. Top-k keeps the k best tokens; top-p keeps the smallest set whose cumulative probability ≥ p. Grey bars are removed before sampling.';
      if (top >= 0.99) UI.completeTask(root, 'sampling', 'greedy');
      if (top < 0.2 && kept.length === probs.length) UI.completeTask(root, 'sampling', 'flat');
      if (topP <= 0.5) UI.completeTask(root, 'sampling', 'nucleus');
      root.querySelector('#samples').innerHTML = samples.length ? samples.map((s) => `<span class="tag">${UI.esc(s)}</span>`).join('') : 'Press “Sample 20×” to draw completions.';
    }
    function draw() {
      const probs = dist().filter((o) => o.keep);
      for (let i = 0; i < 20; i++) { let r = Math.random(), acc = 0; for (const o of probs) { acc += o.final; if (r <= acc) { samples.push(o.t); break; } } }
      samples = samples.slice(-60); render();
    }
    root.querySelector('#prompt').value = prompt;
    root.querySelector('#prompt').onchange = (e) => { prompt = e.target.value; samples = []; render(); };
    UI.bindSlider(root, 'T', (v) => v.toFixed(2), (v) => { T = v; render(); });
    UI.bindSlider(root, 'k', (v) => (v ? v : 'off'), (v) => { topK = v; render(); });
    UI.bindSlider(root, 'p', (v) => v.toFixed(2), (v) => { topP = v; render(); });
    root.querySelector('#gen').onclick = draw;
    root.querySelector('#clr').onclick = () => { samples = []; render(); };
    render();
  },
});
