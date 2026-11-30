// Tokenizer Lab: train a tiny BPE tokenizer on a corpus and watch merges compress text.
registerLab({
  id: 'tokenizer', title: 'BPE Tokenizer Lab', icon: '✂️', track: 'llm',
  desc: 'Train a byte-pair-encoding tokenizer merge by merge and see how text turns into tokens.',
  tasks: [
    { id: 'train', text: 'Train with at least 50 merges' },
    { id: 'compress', text: 'Reach a compression of ≥ 2.5 characters per token on the test text' },
    { id: 'oov', text: 'Type a made-up word and see it split into known sub-word pieces' },
  ],
  mount(root) {
    const CORPUS = `the quick brown fox jumps over the lazy dog. the dog sleeps while the fox runs.
machine learning models learn patterns from data. learning rate controls how fast models learn.
tokenization splits text into tokens. tokens are the units that language models read and write.
transformers use attention. attention lets every token look at every other token.
the training data contains many repeated words and the tokenizer learns to merge frequent pairs.
running, jumping, learning, training, reading, writing and thinking are common words ending in ing.`;
    let merges = [], nMerges = 8;

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            <div class="ctrl"><label>Training corpus</label><textarea id="corpus" rows="8">${CORPUS}</textarea></div>
            ${UI.slider('nm', 'Number of merges', 0, 300, 1, nMerges)}
            <button class="btn primary" id="trainBtn">Train tokenizer</button>
          </div>
          ${UI.taskList('tokenizer', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="card">
            <div class="ctrl"><label>Text to tokenize</label><input id="input" style="width:100%" value="The learners are tokenizing transformers quickly" /></div>
            <div id="tokens" style="margin-top:12px;line-height:2.1"></div>
          </div>
          <div class="readouts">
            <div class="readout"><span>Characters</span><b id="nc">–</b></div>
            <div class="readout"><span>Tokens</span><b id="nt">–</b></div>
            <div class="readout"><span>Chars / token</span><b id="cpt">–</b></div>
            <div class="readout"><span>Vocab size</span><b id="vs">–</b></div>
          </div>
          <div class="card"><h3>Learned merges (in order)</h3><div id="mergeList" class="small" style="font-family:var(--mono);max-height:220px;overflow:auto;line-height:1.9"></div></div>
          <div class="insight">💡 BPE starts with single characters and repeatedly merges the <b>most frequent adjacent pair</b>. "▁" marks the start of a word (a leading space). Unknown words never fail — they just split into smaller known pieces.</div>
        </div>
      </div>`;

    const words = (text) => text.toLowerCase().match(/[a-z0-9]+|[^\sa-z0-9]/g) || [];
    function train() {
      const freq = {}; words(root.querySelector('#corpus').value).forEach((w) => { freq[w] = (freq[w] || 0) + 1; });
      let vocab = Object.entries(freq).map(([w, f]) => [['▁', ...w], f]);
      merges = [];
      for (let m = 0; m < nMerges; m++) {
        const pairs = {};
        vocab.forEach(([syms, f]) => { for (let i = 0; i < syms.length - 1; i++) { const k = syms[i] + '\u0000' + syms[i + 1]; pairs[k] = (pairs[k] || 0) + f; } });
        let best = null, bf = 1;
        for (const k in pairs) if (pairs[k] > bf) { best = k; bf = pairs[k]; }
        if (!best) break;
        const [a, b] = best.split('\u0000'); merges.push([a, b, bf]);
        vocab = vocab.map(([syms, f]) => { const out = []; for (let i = 0; i < syms.length; i++) { if (i < syms.length - 1 && syms[i] === a && syms[i + 1] === b) { out.push(a + b); i++; } else out.push(syms[i]); } return [out, f]; });
      }
      if (merges.length >= 50) UI.completeTask(root, 'tokenizer', 'train');
      const chars = new Set(); root.querySelector('#corpus').value.toLowerCase().split('').forEach((c) => chars.add(c));
      root.querySelector('#vs').textContent = chars.size + 1 + merges.length;
      root.querySelector('#mergeList').innerHTML = merges.map(([a, b, f], i) => `<span class="tag">${i + 1}. ${UI.esc(a)} + ${UI.esc(b)} → <b>${UI.esc(a + b)}</b> <span class="muted">×${f}</span></span>`).join('') || '<span class="muted">No merges yet — every character is its own token.</span>';
      encode();
    }
    function encodeWord(w) {
      let syms = ['▁', ...w];
      merges.forEach(([a, b]) => { const out = []; for (let i = 0; i < syms.length; i++) { if (i < syms.length - 1 && syms[i] === a && syms[i + 1] === b) { out.push(a + b); i++; } else out.push(syms[i]); } syms = out; });
      return syms;
    }
    function encode() {
      const text = root.querySelector('#input').value, ws = words(text);
      const toks = ws.flatMap(encodeWord);
      const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
      root.querySelector('#tokens').innerHTML = toks.map((t) => `<span class="token" style="background:hsl(${hue(t)},75%,72%)">${UI.esc(t)}</span>`).join('');
      const nc = text.replace(/\s+/g, ' ').trim().length;
      root.querySelector('#nc').textContent = nc; root.querySelector('#nt').textContent = toks.length;
      const cpt = nc / Math.max(toks.length, 1); root.querySelector('#cpt').textContent = cpt.toFixed(2);
      if (cpt >= 2.5) UI.completeTask(root, 'tokenizer', 'compress');
      const corpusWords = new Set(words(root.querySelector('#corpus').value));
      if (merges.length >= 20 && ws.some((w) => !corpusWords.has(w) && w.length >= 6 && encodeWord(w).length >= 2 && encodeWord(w).length < w.length)) UI.completeTask(root, 'tokenizer', 'oov');
    }
    UI.bindSlider(root, 'nm', null, (v) => { nMerges = v; train(); });
    root.querySelector('#trainBtn').onclick = train;
    root.querySelector('#input').addEventListener('input', encode);
    train();
  },
});
