// RAG Retrieval Lab: chunking, retrieval method, top-k → recall and context cost.
registerLab({
  id: 'rag', title: 'RAG Retrieval Lab', icon: '📚', track: 'eng',
  desc: 'Tune chunk size, overlap, top-k and search type. See which chunks reach the prompt — and which answers get lost.',
  tasks: [
    { id: 'split', text: 'Break it: make chunks so small that an answer gets split and retrieval fails' },
    { id: 'all', text: 'Get 5/5 questions answered (gold fact retrieved) with top-k ≤ 3' },
    { id: 'lean', text: 'Keep 5/5 while using ≤ 250 context tokens on average' },
    { id: 'hybrid', text: 'Find a question that keyword search misses but hybrid search finds' },
  ],
  mount(root) {
    const DOC = `Acme Cloud Handbook.
Refund policy: customers can request a full refund within 30 days of purchase. After 30 days, refunds are issued as account credit only. Refunds are processed within 5 business days.
Security: all customer data is encrypted at rest using AES-256 and in transit using TLS 1.3. Access to production systems requires hardware security keys.
Support hours: our support team is available Monday to Friday, 8am to 6pm Central European Time. Enterprise customers get 24/7 phone support with a 1 hour response SLA.
Pricing: the Starter plan costs 19 dollars per month and includes 3 projects. The Pro plan costs 79 dollars per month with unlimited projects and SSO.
Data retention: deleted projects are kept in a recovery bin for 14 days before permanent deletion. Backups are taken every 6 hours and stored for 35 days.
Outages and incidents: the status page is updated within 15 minutes of any incident. Customers on the Pro plan receive service credits if monthly uptime drops below 99.9 percent.
API limits: the default rate limit is 600 requests per minute per API key. Burst traffic above the limit returns HTTP 429 and clients should retry with exponential backoff.
Account recovery: if you lose your hardware key, contact support with a government ID to verify identity; recovery takes up to 2 business days.`;
    const QS = [
      { q: 'How long do I have to get my money back?', gold: 'full refund within 30 days' },
      { q: 'When can I call support on weekends?', gold: '24/7 phone support' },
      { q: 'How much is the Pro plan?', gold: 'Pro plan costs 79 dollars' },
      { q: 'What happens if I send too many requests?', gold: 'returns HTTP 429' },
      { q: 'Can I restore a project I deleted by mistake?', gold: 'recovery bin for 14 days' },
    ];
    const SYN = { money: ['refund'], back: ['refund'], call: ['phone', 'support'], weekends: ['24/7'], weekend: ['24/7'], cost: ['costs', 'price'], much: ['costs', 'price', 'dollars'], many: ['limit', 'rate'], too: ['limit'], requests: ['rate', 'limit'], restore: ['recovery', 'recover'], deleted: ['deletion', 'recovery'], mistake: ['recovery'], encrypt: ['encrypted'] };
    const STOP = new Set('the a an of to in on is are and or for with if i my me do can you your our we how what when which who it be by at as from this that does'.split(' '));
    let size = 25, overlap = 0, k = 2, method = 'keyword', qi = 0;

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            ${UI.slider('cs', 'Chunk size (words)', 5, 120, 1, size)}
            ${UI.slider('ov', 'Overlap (words)', 0, 30, 1, overlap)}
            ${UI.slider('k', 'Top-k chunks', 1, 8, 1, k)}
            <div class="ctrl"><label>Retrieval</label><div class="seg" id="method">
              ${[['keyword', 'Keyword'], ['dense', 'Semantic'], ['hybrid', 'Hybrid']].map(([v, l]) => `<button data-v="${v}" class="${v === method ? 'active' : ''}">${l}</button>`).join('')}</div></div>
            <p class="small muted">“Semantic” is simulated with synonym-expanded TF-IDF so it runs offline; real systems use an embedding model.</p>
          </div>
          ${UI.taskList('rag', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="card"><h3>Questions</h3><div class="btn-row" id="qs"></div></div>
          <div class="readouts">
            <div class="readout"><span>Chunks in index</span><b id="nch">–</b></div>
            <div class="readout"><span>Answered (all 5)</span><b id="score">–</b></div>
            <div class="readout"><span>Avg context tokens</span><b id="tok">–</b></div>
            <div class="readout"><span>This question</span><b id="this">–</b></div>
          </div>
          <div id="results"></div>
          <details class="qa"><summary>Prompt that would be sent to the LLM</summary><div class="qa-body"><pre id="promptPrev"></pre></div></details>
        </div>
      </div>`;

    const tokenize = (s) => (s.toLowerCase().match(/[a-z0-9/]+/g) || []).filter((w) => !STOP.has(w));
    const stem = (w) => w.replace(/(ing|ed|es|s)$/, '');
    function makeChunks() {
      const words = DOC.split(/\s+/), step = Math.max(1, size - Math.min(overlap, size - 1)), out = [];
      for (let i = 0; i < words.length; i += step) { out.push(words.slice(i, i + size).join(' ')); if (i + size >= words.length) break; }
      return out;
    }
    function scoreAll(chunks, query) {
      const N = chunks.length, docs = chunks.map((c) => tokenize(c).map(stem)), df = {};
      docs.forEach((d) => new Set(d).forEach((w) => { df[w] = (df[w] || 0) + 1; }));
      const idf = (w) => Math.log(1 + N / ((df[w] || 0) + 0.5));
      const qBase = tokenize(query);
      const kw = docs.map((d) => { let s = 0; qBase.map(stem).forEach((w) => { const tf = d.filter((x) => x === w).length; if (tf) s += idf(w) * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * d.length / size)); }); return s; });
      const qExp = [...qBase, ...qBase.flatMap((w) => SYN[w] || [])].map(stem);
      const vec = (toks) => { const v = {}; toks.forEach((w) => { v[w] = (v[w] || 0) + idf(w); }); return v; };
      const cos = (a, b) => { let d = 0, na = 0, nb = 0; for (const x in a) { na += a[x] ** 2; if (b[x]) d += a[x] * b[x]; } for (const x in b) nb += b[x] ** 2; return d / (Math.sqrt(na * nb) || 1); };
      const qv = vec(qExp), dense = docs.map((d) => cos(qv, vec(d)));
      const norm = (arr) => { const m = Math.max(...arr) || 1; return arr.map((v) => v / m); };
      if (method === 'keyword') return kw;
      if (method === 'dense') return dense;
      const a = norm(kw), b = norm(dense); return a.map((v, i) => 0.5 * v + 0.5 * b[i]);
    }
    function retrieve(chunks, q) {
      const s = scoreAll(chunks, q);
      return s.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, k).filter(([v]) => v > 0);
    }
    const hit = (chunks, res, gold) => res.some(([, i]) => chunks[i].toLowerCase().includes(gold.toLowerCase()));
    const ntok = (s) => Math.ceil(s.split(/\s+/).length * 1.33);

    function render() {
      const chunks = makeChunks();
      let correct = 0, toks = 0;
      const per = QS.map((Q) => { const r = retrieve(chunks, Q.q); const ok = hit(chunks, r, Q.gold); if (ok) correct++; toks += r.reduce((a, [, i]) => a + ntok(chunks[i]), 0); return ok; });
      const avg = Math.round(toks / QS.length);
      root.querySelector('#qs').innerHTML = QS.map((Q, i) => `<button class="btn small ${i === qi ? 'active' : ''}" data-q="${i}">${per[i] ? '✅' : '❌'} ${UI.esc(Q.q)}</button>`).join('');
      root.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { qi = +b.dataset.q; render(); });
      root.querySelector('#nch').textContent = chunks.length;
      const sc = root.querySelector('#score'); sc.textContent = correct + ' / 5'; sc.className = correct === 5 ? 'good' : correct >= 3 ? 'warn' : 'bad';
      root.querySelector('#tok').textContent = avg;
      const Q = QS[qi], res = retrieve(chunks, Q.q), ok = hit(chunks, res, Q.gold);
      const th = root.querySelector('#this'); th.textContent = ok ? 'found' : 'missed'; th.className = ok ? 'good' : 'bad';
      const splitGold = !chunks.some((c) => c.toLowerCase().includes(Q.gold.toLowerCase()));
      const qTerms = new Set(tokenize(Q.q).concat(tokenize(Q.q).flatMap((w) => SYN[w] || [])).map(stem));
      const highlight = (c) => UI.esc(c).replace(new RegExp(Q.gold.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), 'i'), (m) => `<mark>${m}</mark>`)
        .replace(/\b([A-Za-z0-9/]+)\b/g, (w) => (qTerms.has(stem(w.toLowerCase())) ? `<b style="color:var(--accent)">${w}</b>` : w));
      root.querySelector('#results').innerHTML = (splitGold ? `<div class="insight" style="border-color:var(--bad)">✂️ <b>Chunking bug:</b> the answer “${UI.esc(Q.gold)}” is split across chunk boundaries, so no single chunk contains it. Increase chunk size or overlap.</div>` : '') +
        `<h3 style="margin-top:6px">Retrieved for: “${UI.esc(Q.q)}”</h3>` +
        (res.length ? res.map(([s, i], r) => `<div class="chunk ${chunks[i].toLowerCase().includes(Q.gold.toLowerCase()) ? 'hit' : ''}"><div class="chunk-head"><span>#${r + 1} · chunk ${i}</span><span>score ${s.toFixed(3)} · ~${ntok(chunks[i])} tok</span></div>${highlight(chunks[i])}</div>`).join('') : '<div class="insight">No chunk matched any query term. Keyword search can\'t find synonyms — try Semantic or Hybrid.</div>');
      root.querySelector('#promptPrev').textContent = `System: Answer using ONLY the sources. If the answer is not there, say "I don't know".\n\n${res.map(([, i], r) => `[source ${r + 1}] ${chunks[i]}`).join('\n\n')}\n\nQuestion: ${Q.q}`;
      if (splitGold && !ok) UI.completeTask(root, 'rag', 'split');
      if (correct === 5 && k <= 3) UI.completeTask(root, 'rag', 'all');
      if (correct === 5 && avg <= 250) UI.completeTask(root, 'rag', 'lean');
      if (method === 'hybrid' && ok) {
        const saved = method; method = 'keyword'; const kwOk = hit(chunks, retrieve(chunks, Q.q), Q.gold); method = saved;
        if (!kwOk) UI.completeTask(root, 'rag', 'hybrid');
      }
    }
    UI.bindSlider(root, 'cs', null, (v) => { size = v; render(); });
    UI.bindSlider(root, 'ov', null, (v) => { overlap = v; render(); });
    UI.bindSlider(root, 'k', null, (v) => { k = v; render(); });
    root.querySelectorAll('#method button').forEach((b) => b.onclick = () => { root.querySelectorAll('#method button').forEach((x) => x.classList.remove('active')); b.classList.add('active'); method = b.dataset.v; render(); });
    render();
  },
});
