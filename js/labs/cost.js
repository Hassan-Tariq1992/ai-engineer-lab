// LLM Cost & Latency Lab: tokens × price, caching, routing, streaming.
registerLab({
  id: 'cost', title: 'LLM Cost & Latency Estimator', icon: '💸', track: 'prod',
  desc: 'Model a production LLM feature: tokens, caching, routing and streaming → monthly cost and latency.',
  tasks: [
    { id: 'half', text: 'Cut monthly cost by ≥ 50% vs the naive baseline' },
    { id: 'ttft', text: 'Get time-to-first-token under 500 ms with streaming on' },
    { id: 'budget', text: 'Serve 100k requests/day for under $3,000/month' },
  ],
  mount(root) {
    const s = { rpd: 50000, inTok: 3000, outTok: 400, prefix: 70, cacheHit: 0, route: 0, respCache: 0, stream: false,
      bigIn: 3, bigOut: 15, smallIn: 0.25, smallOut: 1.25, cachedFactor: 0.1 };
    const f$ = (v) => '$' + (v >= 1000 ? Math.round(v).toLocaleString() : v.toFixed(v < 1 ? 4 : 2));

    root.innerHTML = `
      <div class="lab">
        <div class="lab-controls">
          <div class="card lab-controls">
            <h3>Traffic</h3>
            ${UI.slider('rpd', 'Requests / day', 1000, 500000, 1000, s.rpd, (v) => v.toLocaleString())}
            ${UI.slider('inTok', 'Input tokens / request', 200, 20000, 100, s.inTok, (v) => v.toLocaleString())}
            ${UI.slider('outTok', 'Output tokens / request', 50, 2000, 10, s.outTok)}
            <h3 style="margin-top:8px">Optimizations</h3>
            ${UI.slider('prefix', 'Shared prefix (system prompt/docs) %', 0, 95, 1, s.prefix, (v) => v + '%')}
            ${UI.slider('cacheHit', 'Prompt-cache hit rate', 0, 100, 1, s.cacheHit, (v) => v + '%')}
            ${UI.slider('route', 'Routed to small model', 0, 100, 1, s.route, (v) => v + '%')}
            ${UI.slider('respCache', 'Response cache hits (no LLM call)', 0, 60, 1, s.respCache, (v) => v + '%')}
            <label class="small"><input type="checkbox" id="stream"> Stream tokens to the user</label>
          </div>
          <details class="card"><summary class="small" style="cursor:pointer;font-weight:600">Prices per 1M tokens (illustrative — edit to match your provider)</summary>
            <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
              <label class="small">Large in <input id="bigIn" type="number" step="0.01" value="${s.bigIn}" style="width:100%"></label>
              <label class="small">Large out <input id="bigOut" type="number" step="0.01" value="${s.bigOut}" style="width:100%"></label>
              <label class="small">Small in <input id="smallIn" type="number" step="0.01" value="${s.smallIn}" style="width:100%"></label>
              <label class="small">Small out <input id="smallOut" type="number" step="0.01" value="${s.smallOut}" style="width:100%"></label>
            </div></details>
          ${UI.taskList('cost', this.tasks)}
        </div>
        <div class="lab-stage">
          <div class="readouts" id="ro"></div>
          <div class="card"><h3>Monthly cost: naive vs optimized</h3><div id="cmp"></div></div>
          <div class="card"><h3>Latency for one request</h3><div class="canvas-wrap"><canvas id="lat"></canvas></div></div>
          <div class="insight" id="insight"></div>
        </div>
      </div>`;

    function costPerReq(o) {
      const big = { i: s.bigIn, o: s.bigOut }, small = { i: s.smallIn, o: s.smallOut };
      const one = (p) => {
        const cached = s.inTok * (o.prefix / 100) * (o.cacheHit / 100);
        return ((s.inTok - cached) * p.i + cached * p.i * s.cachedFactor + s.outTok * p.o) / 1e6;
      };
      const r = o.route / 100;
      return (1 - o.respCache / 100) * ((1 - r) * one(big) + r * one(small));
    }
    function render() {
      const naive = costPerReq({ prefix: 0, cacheHit: 0, route: 0, respCache: 0 }) * s.rpd * 30;
      const opt = costPerReq(s) * s.rpd * 30;
      // latency model (illustrative): queue 80ms, prefill 5k tok/s (cached 10× faster), decode 60 tok/s large / 150 tok/s small
      const cachedIn = s.inTok * (s.prefix / 100) * (s.cacheHit / 100);
      const r = s.route / 100, decodeRate = 1 / ((1 - r) / 60 + r / 150);
      const prefill = ((s.inTok - cachedIn) / 5000 + cachedIn / 50000) * 1000;
      const ttftFull = 80 + prefill, decode = s.outTok / decodeRate * 1000;
      const ttft = s.stream ? ttftFull : ttftFull + decode, total = ttftFull + decode;
      const saving = 1 - opt / naive;
      root.querySelector('#ro').innerHTML = [
        ['Cost / request', f$(opt / s.rpd / 30)], ['Monthly cost', f$(opt)], ['Saving vs naive', Math.round(saving * 100) + '%'],
        ['Time to first token', (ttft / 1000).toFixed(2) + ' s'], ['Total time', (total / 1000).toFixed(2) + ' s'], ['Tokens / month', ((s.inTok + s.outTok) * s.rpd * 30 / 1e9).toFixed(2) + ' B'],
      ].map(([n, v], i) => `<div class="readout"><span>${n}</span><b class="${i === 2 ? (saving >= 0.5 ? 'good' : saving > 0.15 ? 'warn' : '') : i === 3 ? (ttft < 500 ? 'good' : ttft < 2000 ? 'warn' : 'bad') : ''}">${v}</b></div>`).join('');
      const mx = Math.max(naive, opt);
      root.querySelector('#cmp').innerHTML = [['Naive', naive, '--faint'], ['Optimized', opt, '--accent']].map(([n, v, c]) =>
        `<div class="bar-row" style="grid-template-columns:90px 1fr 110px"><span>${n}</span><div class="bar" style="height:26px"><span style="width:${v / mx * 100}%;background:var(${c})"></span></div><span class="pct">${f$(v)}</span></div>`).join('');
      const C = UI.setupCanvas(root.querySelector('#lat'), 90), ctx = C.ctx, scale = (C.w - 20) / Math.max(total, 1);
      const segs = [['queue', 80, '--faint'], ['prefill', prefill, '--accent-2'], ['decode', decode, '--accent']];
      let x = 10; segs.forEach(([n, ms, col]) => { const w = ms * scale; ctx.fillStyle = UI.css(col); ctx.fillRect(x, 30, Math.max(w, 1), 26); ctx.fillStyle = UI.css('--text'); ctx.font = '11px Inter'; if (w > 50) ctx.fillText(`${n} ${Math.round(ms)}ms`, x + 4, 47); x += w; });
      const tx = 10 + ttft * scale; ctx.strokeStyle = UI.css('--good'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, 20); ctx.lineTo(tx, 66); ctx.stroke();
      ctx.fillStyle = UI.css('--good'); ctx.fillText('user sees first token', Math.min(tx + 4, C.w - 120), 16);
      ctx.fillStyle = UI.css('--muted'); ctx.fillText('Illustrative speeds: prefill 5k tok/s, decode 60 tok/s (large) / 150 tok/s (small)', 10, 82);
      const tips = [];
      if (s.prefix > 30 && s.cacheHit < 50) tips.push('a large shared prefix + low cache hit rate → turn on <b>prompt caching</b>');
      if (s.route < 30) tips.push('try <b>routing</b> easy requests to a small model');
      if (!s.stream) tips.push('enable <b>streaming</b> — users wait for the whole answer today');
      if (s.outTok > 800) tips.push('output tokens are pricey and slow — ask for <b>concise answers</b> / cap max_tokens');
      root.querySelector('#insight').innerHTML = tips.length ? '💡 Ideas: ' + tips.join('; ') + '.' : '🏆 Nicely optimized. Remember to check quality on your eval set after every cost cut!';
      if (saving >= 0.5) UI.completeTask(root, 'cost', 'half');
      if (s.stream && ttft < 500) UI.completeTask(root, 'cost', 'ttft');
      if (s.rpd >= 100000 && opt < 3000) UI.completeTask(root, 'cost', 'budget');
    }
    ['rpd', 'inTok', 'outTok', 'prefix', 'cacheHit', 'route', 'respCache'].forEach((id) => {
      const fmts = { rpd: (v) => v.toLocaleString(), inTok: (v) => v.toLocaleString(), prefix: (v) => v + '%', cacheHit: (v) => v + '%', route: (v) => v + '%', respCache: (v) => v + '%' };
      UI.bindSlider(root, id, fmts[id], (v) => { s[id] = v; render(); });
    });
    ['bigIn', 'bigOut', 'smallIn', 'smallOut'].forEach((id) => root.querySelector('#' + id).addEventListener('input', (e) => { s[id] = +e.target.value || 0; render(); }));
    root.querySelector('#stream').onchange = (e) => { s.stream = e.target.checked; render(); };
    render();
    const onResize = () => render(); window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  },
});
