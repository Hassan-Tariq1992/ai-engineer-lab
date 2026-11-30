// AI Engineer interview question bank with self-rating.
window.QUESTIONS = [
  { id: 'q1', lvl: 'Beginner', topic: 'ML', q: 'Explain the bias-variance trade-off.', a: ['Bias = error from overly simple assumptions (underfitting); variance = sensitivity to the particular training set (overfitting).', 'Increasing model complexity lowers bias but raises variance; total error is minimized in between.', 'Tools: more data and regularization reduce variance; richer models/features reduce bias.'] },
  { id: 'q2', lvl: 'Beginner', topic: 'ML', q: 'Why split data into train / validation / test sets?', a: ['Train fits parameters; validation picks hyperparameters and early-stopping; test gives a final unbiased estimate.', 'Reusing the test set for decisions leaks information and inflates results.', 'For time series, split by time to avoid look-ahead leakage.'] },
  { id: 'q3', lvl: 'Beginner', topic: 'ML', q: 'When would you prefer precision over recall?', a: ['When false positives are costly: spam filtering (losing real email), auto-blocking accounts.', 'Prefer recall when misses are costly: disease screening, fraud triage with human review.', 'Mention the threshold as the knob and PR curves to choose it.'] },
  { id: 'q4', lvl: 'Beginner', topic: 'DL', q: 'What does an activation function do and why is ReLU popular?', a: ['Adds nonlinearity so stacked layers can model non-linear functions.', 'ReLU is cheap and does not saturate for positive inputs, which reduces vanishing gradients.', 'Downside: "dead ReLUs"; variants like Leaky ReLU/GELU address this.'] },
  { id: 'q5', lvl: 'Intermediate', topic: 'DL', q: 'Your training loss is decreasing but validation loss starts increasing. What do you do?', a: ['That is overfitting.', 'Early stopping at the best validation checkpoint.', 'Add regularization (weight decay, dropout), data augmentation, or more data; reduce model capacity.', 'Check for leakage or distribution shift between train and validation.'] },
  { id: 'q6', lvl: 'Intermediate', topic: 'LLM', q: 'Explain self-attention in plain words, then with the formula.', a: ['Each token builds a new representation by mixing information from other tokens, weighted by relevance.', 'softmax(QKᵀ/√d)V: Q·K gives relevance scores, softmax normalizes, weights mix V.', 'Multi-head = several such mixes in parallel; causal mask for decoders; O(n²) cost.'] },
  { id: 'q7', lvl: 'Intermediate', topic: 'LLM', q: 'What are temperature and top-p, and how would you set them for a JSON extraction task?', a: ['Temperature scales logits before softmax (lower = more deterministic).', 'Top-p samples from the smallest set of tokens with cumulative probability ≥ p.', 'For extraction: temperature ~0, plus structured outputs / schema validation and retries.'] },
  { id: 'q8', lvl: 'Intermediate', topic: 'LLM', q: 'What is a KV cache and why does it matter?', a: ['During autoregressive decoding, keys and values for previous tokens are stored so they aren\'t recomputed every step.', 'Makes each new token roughly O(n) instead of recomputing the full prefix.', 'Trade-off: memory grows with context length × batch size — a key limit on serving throughput.'] },
  { id: 'q9', lvl: 'Intermediate', topic: 'RAG', q: 'Walk me through designing a RAG system for 100k internal documents.', a: ['Ingestion: parse, clean, chunk (with overlap + metadata such as source, ACLs, dates), embed, index.', 'Query: rewrite query, hybrid search (BM25 + vectors), rerank, top-k into prompt with citations.', 'Enforce access control at retrieval time.', 'Evaluate retrieval (recall@k) and generation (faithfulness) separately; monitor in production.'] },
  { id: 'q10', lvl: 'Intermediate', topic: 'RAG', q: 'Your RAG chatbot hallucinates. How do you debug it?', a: ['First check retrieval: was the right chunk in the top-k? If not, fix chunking/search/reranking.', 'If the context was right: tighten the prompt (answer only from sources, allow "I don\'t know"), require citations.', 'Build an eval set from failures and measure faithfulness after every change.'] },
  { id: 'q11', lvl: 'Intermediate', topic: 'Eng', q: 'Prompting vs RAG vs fine-tuning — how do you choose?', a: ['Prompting first: cheapest, fastest iteration.', 'RAG for knowledge that is private, large or changing.', 'Fine-tuning for behaviour/format/style or a narrow task where a smaller model must match a larger one.', 'Often combined: fine-tuned model + RAG.'] },
  { id: 'q12', lvl: 'Intermediate', topic: 'Eng', q: 'How would you evaluate an LLM feature before launch?', a: ['Define success criteria tied to the product.', 'Build an eval set of real + edge-case inputs; use code checks, reference answers, and calibrated LLM-as-judge.', 'Human review of a sample; A/B test or staged rollout after launch.', 'Run evals in CI for every prompt/model change.'] },
  { id: 'q13', lvl: 'Advanced', topic: 'Agents', q: 'Design an agent that can issue refunds. What are the risks and controls?', a: ['Risks: prompt injection, wrong refunds, runaway loops, data leaks.', 'Controls: least-privilege tools, amount limits, human approval above a threshold, idempotency keys.', 'Max-iteration and budget caps, full tracing/audit log, treat tool outputs as data not instructions.'] },
  { id: 'q14', lvl: 'Advanced', topic: 'Prod', q: 'Your LLM feature costs too much. List concrete optimizations.', a: ['Prompt caching for shared prefixes; response caching for repeated queries.', 'Model routing / cascades: small model first.', 'Trim context (fewer, better chunks), cap max_tokens, concise output formats.', 'Batch API for offline workloads; fine-tune a smaller model for a narrow task.', 'Always re-run evals to ensure quality held.'] },
  { id: 'q15', lvl: 'Advanced', topic: 'Prod', q: 'How do you reduce latency of an LLM-powered chat?', a: ['Stream tokens (TTFT matters most to perceived latency).', 'Shorter prompts / prompt caching to cut prefill; shorter outputs to cut decode.', 'Smaller or quantized models for easy requests; speculative decoding.', 'Parallelize retrieval and tool calls; cache.'] },
  { id: 'q16', lvl: 'Advanced', topic: 'Prod', q: 'What is prompt injection and how do you mitigate it?', a: ['Malicious instructions in user input or in retrieved content (indirect injection) that hijack the model.', 'No single fix: separate/delimit untrusted content, classifiers, least-privilege tools, human approval for risky actions.', 'Never let model output directly drive privileged operations without validation.'] },
  { id: 'q17', lvl: 'Advanced', topic: 'ML Sys', q: 'What is training/serving skew and how do you avoid it?', a: ['Features computed differently in training vs production leads to silent accuracy drops.', 'Use a shared feature store / same transformation code; log serving features and compare distributions.'] },
  { id: 'q18', lvl: 'Advanced', topic: 'ML Sys', q: 'How would you detect and handle model drift?', a: ['Monitor input distributions (PSI/KL), prediction distributions, and delayed ground-truth metrics.', 'Alert on thresholds; trigger retraining pipelines; validate the new model offline + shadow/canary before full rollout.'] },
  { id: 'q19', lvl: 'Advanced', topic: 'LLM', q: 'Explain LoRA. Why is it efficient?', a: ['Freezes base weights; learns low-rank update ΔW = B·A with rank r ≪ d.', 'Trains <1% of parameters → less memory, faster, small adapters you can swap per task.', 'QLoRA: same on a 4-bit quantized base model.'] },
  { id: 'q20', lvl: 'Advanced', topic: 'LLM', q: 'Why is long context expensive, and what are alternatives?', a: ['Attention is O(n²) in compute and the KV cache grows linearly with n.', 'Cost scales with input tokens; "lost in the middle" quality issues.', 'Alternatives: retrieval, summarization/compaction, prompt caching, efficient attention kernels.'] },
];

window.Interview = {
  mount(root) {
    let lvl = 'All', topic = 'All', practice = null;
    const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'], topics = ['All', ...new Set(QUESTIONS.map((q) => q.topic))];
    function render() {
      const qs = QUESTIONS.filter((q) => (lvl === 'All' || q.lvl === lvl) && (topic === 'All' || q.topic === topic));
      const rated = Store.get().interview;
      const confident = QUESTIONS.filter((q) => rated[q.id] === 3).length;
      root.innerHTML = `<div class="container">
        <div class="breadcrumb">Practice</div>
        <h1>AI Engineer Interview Bank</h1>
        <p class="lead">Answer out loud first, then reveal the key points. Rate yourself — weak questions come back in practice mode.</p>
        <div class="card" style="margin:16px 0;display:flex;gap:20px;align-items:center;flex-wrap:wrap">
          <div style="flex:1;min-width:200px"><div class="small muted">Confident on ${confident} / ${QUESTIONS.length}</div><div class="progress"><span style="width:${confident / QUESTIONS.length * 100}%"></span></div></div>
          <button class="btn primary" id="practice">🎯 Practice weakest 5</button>
          <a class="btn" href="#/studio/support-agent">🧭 System design round →</a>
        </div>
        <div class="btn-row" style="margin-bottom:8px"><div class="seg" id="lvl">${levels.map((l) => `<button class="${l === lvl ? 'active' : ''}">${l}</button>`).join('')}</div>
        <div class="seg" id="topic">${topics.map((t) => `<button class="${t === topic ? 'active' : ''}">${t}</button>`).join('')}</div></div>
        <div id="list" style="margin-top:14px">${(practice || qs).map((q) => `<details class="qa"><summary><span class="tag lvl">${q.lvl}</span><span class="tag">${q.topic}</span>${UI.esc(q.q)} <span class="rate">${rated[q.id] ? ['', '😟', '😐', '😎'][rated[q.id]] : ''}</span></summary>
          <div class="qa-body"><ul>${q.a.map((p) => `<li>${UI.esc(p)}</li>`).join('')}</ul>
          <div class="btn-row" data-id="${q.id}"><span class="small" style="align-self:center">How did you do?</span>
          <button class="btn small ${rated[q.id] === 1 ? 'active' : ''}" data-r="1">😟 Shaky</button><button class="btn small ${rated[q.id] === 2 ? 'active' : ''}" data-r="2">😐 OK</button><button class="btn small ${rated[q.id] === 3 ? 'active' : ''}" data-r="3">😎 Nailed it</button></div></div></details>`).join('')}</div>
        ${practice ? '<button class="btn" id="exitP">← Back to all questions</button>' : ''}
      </div>`;
      root.querySelectorAll('#lvl button').forEach((b) => b.onclick = () => { lvl = b.textContent; practice = null; render(); });
      root.querySelectorAll('#topic button').forEach((b) => b.onclick = () => { topic = b.textContent; practice = null; render(); });
      root.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
        const id = b.parentElement.dataset.id, open = b.closest('details');
        Store.rateInterview(id, +b.dataset.r);
        b.parentElement.querySelectorAll('[data-r]').forEach((x) => x.classList.toggle('active', x === b));
        open.querySelector('.rate').textContent = ['', '😟', '😐', '😎'][+b.dataset.r];
      });
      root.querySelector('#practice').onclick = () => {
        practice = [...QUESTIONS].sort((a, b) => (rated[a.id] || 0) - (rated[b.id] || 0) || Math.random() - 0.5).slice(0, 5); render();
      };
      const ex = root.querySelector('#exitP'); if (ex) ex.onclick = () => { practice = null; render(); };
    }
    render();
  },
};
