// Design Studio: drag-and-drop AI architecture canvas with challenges, live rubric checks and request simulation.
window.COMPONENTS = {
  // group, icon, label, latency (ms on the online path), cost ($ per 1k requests), description
  user: ['Clients', '👤', 'User / Client', 0, 0, 'Web or mobile client that sends requests.'],
  gateway: ['Clients', '🚪', 'API Gateway', 5, 0.01, 'Auth, rate limiting, request routing. Protects the backend.'],
  app: ['Clients', '🖥️', 'App Backend', 10, 0.02, 'Your service that orchestrates the request: builds prompts, calls retrieval and the model.'],
  llm: ['Models', '🤖', 'Large LLM', 2500, 8, 'Frontier model: best quality, highest cost and latency.'],
  smallllm: ['Models', '⚡', 'Small LLM', 600, 0.6, 'Fast, cheap model for simple tasks, classification and routing.'],
  router: ['Models', '🔀', 'Model Router', 15, 0.05, 'Classifies requests and sends easy ones to a cheap model, hard ones to a large model.'],
  prompt: ['Models', '📝', 'Prompt Templates', 1, 0, 'Versioned prompt templates (system prompt, few-shot examples).'],
  agent: ['Agents', '🧭', 'Agent Orchestrator', 20, 0.05, 'Runs the tool-calling loop: model proposes actions, orchestrator executes tools and feeds results back.'],
  tool: ['Agents', '🔧', 'Tool / Function API', 150, 0.1, 'An external capability the model can call (orders DB, search, calendar, code execution…).'],
  memory: ['Agents', '💭', 'Conversation Memory', 8, 0.01, 'Stores conversation history / long-term user facts.'],
  human: ['Agents', '🙋', 'Human Approval', 0, 0, 'Human-in-the-loop checkpoint for risky or irreversible actions.'],
  docs: ['Retrieval', '📄', 'Document Source', 0, 0, 'Raw knowledge: PDFs, wiki pages, tickets, product docs.'],
  chunker: ['Retrieval', '✂️', 'Ingestion & Chunker', 0, 0, 'Offline pipeline: parse, clean and split documents into chunks with metadata.'],
  embedding: ['Retrieval', '🧬', 'Embedding Model', 40, 0.02, 'Turns text into vectors. Used both at indexing time and query time.'],
  vectordb: ['Retrieval', '🗄️', 'Vector DB', 30, 0.05, 'Stores embeddings; approximate nearest-neighbour search (HNSW/IVF).'],
  keyword: ['Retrieval', '🔎', 'Keyword Index (BM25)', 20, 0.02, 'Exact-term search. Combined with vectors for hybrid retrieval.'],
  reranker: ['Retrieval', '🏅', 'Reranker', 120, 0.1, 'Cross-encoder that re-scores retrieved candidates for higher precision.'],
  guard: ['Safety & Ops', '🛡️', 'Guardrails', 60, 0.05, 'Input/output filtering: prompt-injection detection, PII redaction, moderation.'],
  cache: ['Safety & Ops', '💾', 'Semantic Cache', 10, 0.01, 'Returns stored answers for repeated/similar questions — saves cost and latency.'],
  monitor: ['Safety & Ops', '📊', 'Observability & Evals', 0, 0.01, 'Tracing, cost/latency dashboards, quality evals, feedback collection.'],
  queue: ['Safety & Ops', '📨', 'Queue', 5, 0.01, 'Decouples producers and consumers; smooths traffic spikes, enables async jobs.'],
  data: ['ML Ops', '🗃️', 'Data Lake', 0, 0, 'Raw historical data (events, logs, labels).'],
  etl: ['ML Ops', '⚙️', 'Data Processing', 0, 0, 'Cleaning, labeling, feature engineering jobs.'],
  features: ['ML Ops', '🧮', 'Feature Store', 10, 0.01, 'Consistent features for training (offline) and serving (online).'],
  train: ['ML Ops', '🏋️', 'Training Job', 0, 0, 'Trains or fine-tunes a model on GPUs.'],
  evalj: ['ML Ops', '🧪', 'Offline Evaluation', 0, 0, 'Validates a candidate model against a held-out test set before release.'],
  registry: ['ML Ops', '📦', 'Model Registry', 0, 0, 'Versioned model artifacts with metadata and approval status.'],
  serving: ['ML Ops', '🚀', 'Model Serving', 40, 0.2, 'Inference endpoint (autoscaling, batching, GPU/CPU).'],
};

window.CHALLENGES = [
  {
    id: 'rag-chatbot', title: 'RAG Docs Chatbot', level: 'Beginner', icon: '📚',
    brief: 'Employees ask questions about internal documentation. Answers must be grounded in the docs, with citations, and the docs change weekly.',
    reqs: ['Answer from company docs (not model memory)', 'Docs update weekly — no retraining', 'Responses under ~4 s'],
    checks: [
      { k: 'node', t: 'user', msg: 'Has a user/client', why: 'Every system starts with whoever sends the request.' },
      { k: 'node', t: 'llm', alt: ['smallllm'], msg: 'Has a language model', why: 'Something has to generate the answer.' },
      { k: 'path', from: 'docs', to: 'vectordb', msg: 'Indexing pipeline: Docs → … → Vector DB', why: 'Documents must be ingested, chunked and embedded into an index (offline).' },
      { k: 'path', from: 'chunker', to: 'embedding', msg: 'Chunks are embedded (Chunker → Embedding)', why: 'Chunking happens before embedding so each chunk gets its own vector.' },
      { k: 'path', from: 'user', to: 'vectordb', msg: 'Query path retrieves from the Vector DB', why: 'At query time, the question is embedded and used to search the index.' },
      { k: 'path', from: 'vectordb', to: 'llm', alt: ['smallllm'], msg: 'Retrieved chunks reach the LLM', why: 'The whole point of RAG: retrieved context goes into the prompt.' },
      { k: 'path', from: 'user', to: 'llm', alt: ['smallllm'], msg: 'User request reaches the LLM', why: 'The online path must connect user → backend → model.' },
      { k: 'notnode', t: 'train', msg: 'No retraining pipeline needed', why: 'Docs change weekly — RAG updates knowledge by re-indexing, not by training.' },
    ],
    bonus: [
      { k: 'node', t: 'reranker', msg: 'Reranker for precision' },
      { k: 'node', t: 'keyword', msg: 'Hybrid search (keyword index)' },
      { k: 'node', t: 'guard', msg: 'Guardrails' },
      { k: 'node', t: 'monitor', msg: 'Observability & evals' },
      { k: 'latency', max: 4000, msg: 'Online path latency ≤ 4 s' },
    ],
  },
  {
    id: 'support-agent', title: 'Customer Support Agent', level: 'Intermediate', icon: '🧭',
    brief: 'An agent that answers customers, looks up orders and can issue refunds. Refunds over a limit need a human. It must resist prompt injection.',
    reqs: ['Look up orders via tools', 'Refunds require human approval', 'Remember the conversation', 'Defend against prompt injection'],
    checks: [
      { k: 'node', t: 'user', msg: 'Has a user/client' },
      { k: 'path', from: 'user', to: 'gateway', msg: 'Requests pass through an API Gateway', why: 'Auth and rate limiting protect an expensive agent from abuse.' },
      { k: 'node', t: 'agent', msg: 'Has an Agent Orchestrator', why: 'Tool use needs a loop that executes tool calls and returns results.' },
      { k: 'path', from: 'agent', to: 'llm', alt: ['smallllm'], msg: 'Orchestrator calls an LLM' },
      { k: 'path', from: 'agent', to: 'tool', msg: 'Orchestrator calls tools', why: 'Order lookups are tools the model can request.' },
      { k: 'path', from: 'agent', to: 'memory', msg: 'Conversation memory connected' },
      { k: 'path', from: 'human', to: 'tool', alt2: { from: 'agent', to: 'human' }, msg: 'Human approval gate before risky tools', why: 'Irreversible actions (refunds) should pause for a human.' },
      { k: 'between', a: 'user', mid: 'guard', b: 'agent', msg: 'Guardrails between user and agent', why: 'Filter injection attempts and PII before the agent acts.' },
    ],
    bonus: [
      { k: 'node', t: 'monitor', msg: 'Tracing / observability' },
      { k: 'node', t: 'vectordb', msg: 'Knowledge base retrieval (FAQ)' },
      { k: 'node', t: 'router', msg: 'Model routing for cost' },
    ],
  },
  {
    id: 'semantic-search', title: 'Semantic Product Search', level: 'Intermediate', icon: '🔎',
    brief: 'E-commerce search for 5M products. Must handle natural-language queries ("comfy shoes for running in rain") AND exact SKUs. p95 latency < 300 ms, no LLM generation.',
    reqs: ['Natural language + exact SKU match', 'p95 < 300 ms', 'No generative model on the hot path'],
    checks: [
      { k: 'node', t: 'user', msg: 'Has a user/client' },
      { k: 'path', from: 'docs', to: 'vectordb', alt: ['keyword'], msg: 'Catalog is indexed', why: 'Products must be indexed offline.' },
      { k: 'path', from: 'user', to: 'embedding', msg: 'Query is embedded at request time' },
      { k: 'path', from: 'embedding', to: 'vectordb', msg: 'Embedding → Vector DB' },
      { k: 'path', from: 'user', to: 'keyword', msg: 'Keyword index on query path (exact SKUs)', why: 'Vectors are bad at exact identifiers; hybrid search fixes that.' },
      { k: 'notpath', from: 'user', to: 'llm', msg: 'No large LLM on the hot path', why: 'A generative call would blow the 300 ms budget.' },
      { k: 'latency', max: 300, msg: 'Online latency ≤ 300 ms' },
    ],
    bonus: [
      { k: 'node', t: 'reranker', msg: 'Reranker (watch the latency budget!)' },
      { k: 'node', t: 'cache', msg: 'Cache for popular queries' },
      { k: 'node', t: 'monitor', msg: 'Click-through monitoring' },
    ],
  },
  {
    id: 'ml-pipeline', title: 'Fraud Model: Train → Deploy → Monitor', level: 'Advanced', icon: '🏋️',
    brief: 'A classic ML system: train a fraud classifier on transaction history, deploy it behind an API with < 50 ms latency, and retrain automatically when data drifts.',
    reqs: ['Same features in training and serving', 'Only validated models get deployed', 'Detect drift and trigger retraining'],
    checks: [
      { k: 'path', from: 'data', to: 'train', msg: 'Data flows into training' },
      { k: 'path', from: 'features', to: 'train', msg: 'Training uses the Feature Store', why: 'Shared feature definitions avoid training/serving skew.' },
      { k: 'path', from: 'features', to: 'serving', alt2: { from: 'serving', to: 'features' }, msg: 'Serving uses the Feature Store' },
      { k: 'path', from: 'train', to: 'evalj', msg: 'Trained models are evaluated' },
      { k: 'path', from: 'evalj', to: 'registry', msg: 'Only evaluated models reach the registry' },
      { k: 'path', from: 'registry', to: 'serving', msg: 'Serving loads from the registry' },
      { k: 'path', from: 'user', to: 'serving', msg: 'Requests reach the model' },
      { k: 'path', from: 'monitor', to: 'train', msg: 'Monitoring can trigger retraining (closed loop)', why: 'Drift detection should kick off retraining automatically.' },
      { k: 'latency', max: 50, msg: 'Online latency ≤ 50 ms' },
    ],
    bonus: [
      { k: 'node', t: 'etl', msg: 'Data processing step' },
      { k: 'node', t: 'queue', msg: 'Queue for async scoring / logging' },
      { k: 'node', t: 'gateway', msg: 'API Gateway' },
    ],
  },
  { id: 'sandbox', title: 'Free Design (Sandbox)', level: 'Any', icon: '🎨', brief: 'No rules — design anything. Your design is saved automatically.', reqs: [], checks: [], bonus: [] },
];

// Reference solutions (positions on a 20px grid) for "Show example".
const REF = {
  'rag-chatbot': { nodes: [['user', 40, 240], ['gateway', 220, 240], ['app', 400, 240], ['guard', 580, 140], ['embedding', 580, 340], ['vectordb', 780, 340], ['reranker', 980, 340], ['llm', 980, 140], ['docs', 220, 480], ['chunker', 400, 480], ['monitor', 1160, 240]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 7], [2, 4], [4, 5], [5, 6], [6, 7], [8, 9], [9, 4], [7, 10]] },
};

window.Studio = {
  mount(root, challengeId) {
    const ch = CHALLENGES.find((c) => c.id === challengeId) || CHALLENGES[0];
    let state = Store.loadDesign(ch.id) || { nodes: [], edges: [] };
    let sel = null, nextId = state.nodes.reduce((m, n) => Math.max(m, n.id), 0) + 1, simTimer = [];

    const groups = {};
    Object.entries(COMPONENTS).forEach(([t, c]) => { (groups[c[0]] = groups[c[0]] || []).push(t); });

    root.innerHTML = `
      <div class="studio">
        <aside class="palette">${Object.entries(groups).map(([g, ts]) => `<div class="pal-group"><div class="side-title">${g}</div>${ts.map((t) => `<div class="pal-item" draggable="true" data-type="${t}" title="${UI.esc(COMPONENTS[t][5])}"><span class="ic">${COMPONENTS[t][1]}</span>${COMPONENTS[t][2]}</div>`).join('')}</div>`).join('')}</aside>
        <section class="board-wrap">
          <div class="board-toolbar">
            <select id="chSel">${CHALLENGES.map((c) => `<option value="${c.id}" ${c.id === ch.id ? 'selected' : ''}>${c.icon} ${c.title}</option>`).join('')}</select>
            <button class="btn small primary" id="evalBtn">✔ Evaluate</button>
            <button class="btn small" id="simBtn">▶ Simulate request</button>
            ${REF[ch.id] ? '<button class="btn small" id="exBtn">💡 Example</button>' : ''}
            <button class="btn small ghost" id="exportBtn">⬇ Export</button>
            <button class="btn small ghost" id="importBtn">⬆ Import</button>
            <button class="btn small ghost danger" id="clearBtn">🗑 Clear</button>
            <span class="small muted" style="margin-left:auto" id="counts"></span>
          </div>
          <div class="board" id="board"><div class="board-inner" id="inner">
            <svg class="edges" id="edges"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="stroke:none;fill:var(--accent)"/></marker></defs><g id="edgeG"></g></svg>
          </div><div class="board-hint" id="hint">Drag components from the left onto the canvas<br>(or click them). Drag from a node's <b style="color:var(--accent)">●</b> port to another node to connect.<br>Select + <kbd>Delete</kbd> to remove.</div></div>
        </section>
        <aside class="inspector" id="insp"></aside>
      </div>`;

    const board = root.querySelector('#board'), inner = root.querySelector('#inner'), edgeG = root.querySelector('#edgeG');
    root.querySelector('#edges').style.color = UI.css('--faint');

    const save = () => Store.saveDesign(ch.id, state);
    const byId = (id) => state.nodes.find((n) => n.id === id);
    const snap = (v) => Math.round(v / 20) * 20;

    function addNode(type, x, y) {
      const n = { id: nextId++, type, x: snap(x), y: snap(y), label: COMPONENTS[type][2] };
      state.nodes.push(n); sel = { node: n.id }; save(); render(); return n;
    }
    function render() {
      inner.querySelectorAll('.node').forEach((e) => e.remove());
      state.nodes.forEach((n) => {
        const c = COMPONENTS[n.type];
        const el = UI.h(`<div class="node ${sel && sel.node === n.id ? 'sel' : ''}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px"><span class="ic">${c[1]}</span><span>${UI.esc(n.label)}${n.label !== c[2] ? `<span class="sub">${c[2]}</span>` : ''}</span><span class="port" title="Drag to connect"></span></div>`);
        inner.appendChild(el);
      });
      drawEdges();
      root.querySelector('#hint').style.display = state.nodes.length ? 'none' : '';
      root.querySelector('#counts').textContent = `${state.nodes.length} components · ${state.edges.length} connections`;
      renderInspector();
    }
    function anchor(n, side) {
      const el = inner.querySelector(`.node[data-id="${n.id}"]`); const w = el ? el.offsetWidth : 140, h = el ? el.offsetHeight : 40;
      return side === 'out' ? [n.x + w + 6, n.y + h / 2] : [n.x - 3, n.y + h / 2];
    }
    function curve(a, b) { const dx = Math.max(40, Math.abs(b[0] - a[0]) / 2); return `M${a[0]},${a[1]} C${a[0] + dx},${a[1]} ${b[0] - dx},${b[1]} ${b[0]},${b[1]}`; }
    function drawEdges(ghost) {
      edgeG.innerHTML = state.edges.map((e, i) => {
        const a = byId(e[0]), b = byId(e[1]); if (!a || !b) return '';
        return `<path data-edge="${i}" class="${sel && sel.edge === i ? 'sel' : ''}" d="${curve(anchor(a, 'out'), anchor(b, 'in'))}" marker-end="url(#arrow)"/>`;
      }).join('') + (ghost ? `<path class="ghost" d="${curve(ghost[0], ghost[1])}"/>` : '');
      edgeG.querySelectorAll('[data-edge]').forEach((p) => p.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); sel = { edge: +p.dataset.edge }; render(); }));
    }

    // ---- graph analysis ----
    function adj() { const m = {}; state.edges.forEach(([a, b]) => { (m[a] = m[a] || []).push(b); }); return m; }
    function reach(fromIds) { const A = adj(), seen = new Set(fromIds), q = [...fromIds]; while (q.length) { const x = q.shift(); (A[x] || []).forEach((y) => { if (!seen.has(y)) { seen.add(y); q.push(y); } }); } return seen; }
    const idsOf = (types) => state.nodes.filter((n) => types.includes(n.type)).map((n) => n.id);
    function hasPath(from, to, avoid) {
      const A = adj();
      return idsOf(from).some((s) => { const seen = new Set([s]), q = [s]; while (q.length) { const x = q.shift(); for (const y of A[x] || []) { if (avoid && avoid.includes(byId(y).type)) continue; if (to.includes(byId(y).type)) return true; if (!seen.has(y)) { seen.add(y); q.push(y); } } } return false; });
    }
    function onlineLatency() {
      // longest arrival time (BFS-tree) from user nodes; ignores offline nodes not reachable from a user
      const A = adj(), arr = {}, q = [];
      idsOf(['user']).forEach((id) => { arr[id] = 0; q.push(id); });
      let guard = 0;
      while (q.length && guard++ < 2000) { const x = q.shift(); (A[x] || []).forEach((y) => { const t = arr[x] + COMPONENTS[byId(y).type][3]; if (arr[y] === undefined) { arr[y] = t; q.push(y); } }); }
      const vals = Object.values(arr); return { ms: vals.length ? Math.max(...vals) : 0, reached: Object.keys(arr).map(Number), arr };
    }
    function costPer1k(reached) { return reached.reduce((s, id) => s + COMPONENTS[byId(id).type][4], 0); }
    function runCheck(c) {
      const types = (t, alt) => [t, ...(alt || [])];
      if (c.k === 'node') return idsOf(types(c.t, c.alt)).length > 0;
      if (c.k === 'notnode') return idsOf([c.t]).length === 0;
      if (c.k === 'path') return hasPath([c.from], types(c.to, c.alt)) || (c.alt2 ? hasPath([c.alt2.from], [c.alt2.to]) : false);
      if (c.k === 'notpath') return !hasPath([c.from], [c.to]);
      if (c.k === 'between') return hasPath([c.a], [c.mid]) && hasPath([c.mid], [c.b]) && !hasPath([c.a], [c.b], [c.mid]);
      if (c.k === 'latency') return idsOf(['user']).length > 0 && onlineLatency().reached.length > 1 && onlineLatency().ms <= c.max;
      return false;
    }
    function evaluate() {
      const req = ch.checks.map((c) => ({ ...c, ok: runCheck(c) })), bon = ch.bonus.map((c) => ({ ...c, ok: runCheck(c) }));
      const score = ch.checks.length ? Math.round(req.filter((c) => c.ok).length / req.length * 80 + (bon.length ? bon.filter((c) => c.ok).length / bon.length * 20 : 20)) : null;
      return { req, bon, score };
    }

    function renderInspector() {
      const insp = root.querySelector('#insp'), ev = evaluate(), lat = onlineLatency();
      let html = `<div class="breadcrumb">${ch.level} challenge</div><h3>${ch.icon} ${ch.title}</h3><p class="small muted">${ch.brief}</p>`;
      if (ch.reqs.length) html += `<div class="small" style="margin-bottom:10px">${ch.reqs.map((r) => `<span class="tag">${r}</span>`).join('')}</div>`;
      if (sel && sel.node && byId(sel.node)) {
        const n = byId(sel.node), c = COMPONENTS[n.type];
        html += `<div class="card" style="margin:10px 0"><div style="display:flex;gap:8px;align-items:center"><span style="font-size:22px">${c[1]}</span><b>${c[2]}</b></div>
          <p class="small muted" style="margin:6px 0">${c[5]}</p>
          <div class="small">Latency: <code>${c[3]} ms</code> · Cost: <code>$${c[4]}/1k req</code></div>
          <label class="small" style="display:block;margin-top:8px">Label <input id="lbl" value="${UI.esc(n.label)}" style="width:100%"></label>
          <button class="btn small danger" id="delNode" style="margin-top:8px">Delete component</button></div>`;
      } else if (sel && sel.edge !== undefined) {
        html += `<div class="card" style="margin:10px 0"><b>Connection</b><p class="small muted">${UI.esc(byId(state.edges[sel.edge][0]).label)} → ${UI.esc(byId(state.edges[sel.edge][1]).label)}</p><button class="btn small danger" id="delEdge">Delete connection</button></div>`;
      }
      html += `<div class="readouts" style="margin:10px 0"><div class="readout"><span>Online latency</span><b>${lat.reached.length > 1 ? (lat.ms >= 1000 ? (lat.ms / 1000).toFixed(1) + ' s' : lat.ms + ' ms') : '–'}</b></div><div class="readout"><span>Cost / 1k req</span><b>${lat.reached.length > 1 ? '$' + costPer1k(lat.reached).toFixed(2) : '–'}</b></div></div>`;
      if (ch.checks.length) {
        html += `<h3 style="margin-top:14px">Requirements ${ev.score !== null ? `<span class="score-ring" style="font-size:18px;float:right">${ev.score}/100</span>` : ''}</h3>
          ${ev.req.map((c) => `<div class="check ${c.ok ? 'ok' : 'no'}" title="${UI.esc(c.why || '')}"><span class="mk">${c.ok ? '✔' : '○'}</span><span>${c.msg}${!c.ok && c.why ? `<br><span class="muted small">${c.why}</span>` : ''}</span></div>`).join('')}
          <h3 style="margin-top:14px">Bonus</h3>${ev.bon.map((c) => `<div class="check ${c.ok ? 'ok' : ''}"><span class="mk">${c.ok ? '★' : '☆'}</span><span>${c.msg}</span></div>`).join('')}
          <p class="small muted" style="margin-top:12px">Best score: ${Store.challengeScore(ch.id)}/100</p>`;
      }
      insp.innerHTML = html;
      const lbl = insp.querySelector('#lbl'); if (lbl) lbl.addEventListener('change', () => { byId(sel.node).label = lbl.value || COMPONENTS[byId(sel.node).type][2]; save(); render(); });
      const dn = insp.querySelector('#delNode'); if (dn) dn.onclick = deleteSel;
      const de = insp.querySelector('#delEdge'); if (de) de.onclick = deleteSel;
    }
    function deleteSel() {
      if (!sel) return;
      if (sel.node) { state.edges = state.edges.filter((e) => e[0] !== sel.node && e[1] !== sel.node); state.nodes = state.nodes.filter((n) => n.id !== sel.node); }
      else if (sel.edge !== undefined) state.edges.splice(sel.edge, 1);
      sel = null; save(); render();
    }

    // ---- palette: drag & drop + click to add ----
    root.querySelectorAll('.pal-item').forEach((p) => {
      p.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', p.dataset.type));
      p.addEventListener('click', () => addNode(p.dataset.type, board.scrollLeft + 80 + (state.nodes.length % 5) * 180, board.scrollTop + 60 + Math.floor(state.nodes.length / 5) * 100));
    });
    board.addEventListener('dragover', (e) => e.preventDefault());
    board.addEventListener('drop', (e) => {
      e.preventDefault(); const t = e.dataTransfer.getData('text/plain'); if (!COMPONENTS[t]) return;
      const r = inner.getBoundingClientRect(); addNode(t, e.clientX - r.left - 60, e.clientY - r.top - 18);
    });

    // ---- moving nodes & connecting ----
    inner.addEventListener('pointerdown', (e) => {
      const nodeEl = e.target.closest('.node');
      if (!nodeEl) { if (e.target === inner || e.target.closest('svg')) { sel = null; render(); } return; }
      const n = byId(+nodeEl.dataset.id), r = inner.getBoundingClientRect();
      e.preventDefault();
      if (e.target.classList.contains('port')) {
        const start = anchor(n, 'out');
        const move = (ev) => drawEdges([start, [ev.clientX - r.left, ev.clientY - r.top]]);
        const up = (ev) => {
          window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
          const tgt = document.elementFromPoint(ev.clientX, ev.clientY); const tEl = tgt && tgt.closest('.node');
          if (tEl && +tEl.dataset.id !== n.id) {
            const tid = +tEl.dataset.id;
            if (!state.edges.some((x) => x[0] === n.id && x[1] === tid)) { state.edges.push([n.id, tid]); save(); }
          }
          render();
        };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
        return;
      }
      sel = { node: n.id }; inner.querySelectorAll('.node').forEach((x) => x.classList.toggle('sel', x === nodeEl));
      const ox = e.clientX - r.left - n.x, oy = e.clientY - r.top - n.y; let moved = false;
      const move = (ev) => { moved = true; n.x = Math.max(0, snap(ev.clientX - r.left - ox)); n.y = Math.max(0, snap(ev.clientY - r.top - oy)); nodeEl.style.left = n.x + 'px'; nodeEl.style.top = n.y + 'px'; drawEdges(); };
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if (moved) save(); renderInspector(); };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    });
    const onKey = (e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && sel && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); deleteSel(); } };
    window.addEventListener('keydown', onKey);

    // ---- toolbar ----
    root.querySelector('#chSel').onchange = (e) => { location.hash = '#/studio/' + e.target.value; };
    root.querySelector('#clearBtn').onclick = () => { if (confirm('Clear the whole canvas?')) { state = { nodes: [], edges: [] }; sel = null; save(); render(); } };
    root.querySelector('#evalBtn').onclick = () => {
      const ev = evaluate(); if (ev.score === null) return UI.toast('Sandbox mode has no rubric — pick a challenge to get scored.');
      Store.recordChallenge(ch.id, ev.score); render();
      UI.toast(ev.score >= 80 ? `🏆 Score ${ev.score}/100 — great design!` : `Score ${ev.score}/100 — check the unmet requirements on the right.`);
    };
    const ex = root.querySelector('#exBtn');
    if (ex) ex.onclick = () => {
      if (state.nodes.length && !confirm('Replace your canvas with the example design?')) return;
      const ref = REF[ch.id]; state = { nodes: ref.nodes.map(([t, x, y], i) => ({ id: i + 1, type: t, x, y, label: COMPONENTS[t][2] })), edges: ref.edges.map(([a, b]) => [a + 1, b + 1]) };
      nextId = state.nodes.length + 1; sel = null; save(); render();
    };
    root.querySelector('#exportBtn').onclick = () => {
      const blob = new Blob([JSON.stringify({ challenge: ch.id, ...state }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ai-design-${ch.id}.json`; a.click(); URL.revokeObjectURL(a.href);
    };
    root.querySelector('#importBtn').onclick = () => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json';
      inp.onchange = () => { const f = inp.files[0]; if (!f) return; f.text().then((t) => { try { const d = JSON.parse(t); if (!Array.isArray(d.nodes) || !Array.isArray(d.edges)) throw 0; state = { nodes: d.nodes.filter((n) => COMPONENTS[n.type]), edges: d.edges }; nextId = state.nodes.reduce((m, n) => Math.max(m, n.id), 0) + 1; save(); render(); UI.toast('Design imported'); } catch (e) { UI.toast('Not a valid design file'); } }); };
      inp.click();
    };
    root.querySelector('#simBtn').onclick = () => {
      simTimer.forEach(clearTimeout); simTimer = [];
      const users = idsOf(['user']); if (!users.length) return UI.toast('Add a 👤 User to start a request.');
      const { arr, ms } = onlineLatency(), A = adj();
      const order = Object.keys(arr).map(Number).sort((a, b) => arr[a] - arr[b]);
      // animate packets level by level along BFS edges
      const visited = new Set(users); let wave = users.slice(), step = 0;
      const animate = () => {
        const next = [];
        wave.forEach((x) => (A[x] || []).forEach((y) => {
          if (visited.has(y)) return; visited.add(y); next.push(y);
          const a = anchor(byId(x), 'out'), b = anchor(byId(y), 'in'), pk = UI.h('<div class="packet"></div>'); inner.appendChild(pk);
          const t0 = performance.now(); const fly = (t) => { const k = Math.min(1, (t - t0) / 500), mx = a[0] + (b[0] - a[0]) * k, my = a[1] + (b[1] - a[1]) * k; pk.style.left = mx + 'px'; pk.style.top = my + 'px'; if (k < 1) requestAnimationFrame(fly); else { pk.remove(); const el = inner.querySelector(`.node[data-id="${y}"]`); if (el) { el.classList.add('hot'); simTimer.push(setTimeout(() => el.classList.remove('hot'), 700)); } } };
          requestAnimationFrame(fly);
        }));
        wave = next; step++;
        if (wave.length && step < 30) simTimer.push(setTimeout(animate, 560));
        else UI.toast(`Request reached ${order.length - 1} components · ≈ ${ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms + ' ms'} end-to-end`);
      };
      users.forEach((u) => { const el = inner.querySelector(`.node[data-id="${u}"]`); if (el) el.classList.add('hot'); });
      animate();
    };

    render();
    return () => { window.removeEventListener('keydown', onKey); simTimer.forEach(clearTimeout); };
  },
};
