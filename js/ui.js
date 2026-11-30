// Shared UI helpers and lab registry.
window.LABS = {};
window.registerLab = (def) => { window.LABS[def.id] = def; };

window.UI = {
  h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; },
  esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400);
  },
  css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); },
  // Hi-DPI canvas setup; returns ctx and logical size.
  setupCanvas(canvas, height) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.parentElement.clientWidth;
    canvas.style.height = height + 'px';
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h: height };
  },
  slider(id, label, min, max, step, value, fmt) {
    fmt = fmt || ((v) => v);
    return `<div class="ctrl"><label for="${id}">${label} <output id="${id}-out">${fmt(value)}</output></label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
  },
  bindSlider(root, id, fmt, onChange) {
    const el = root.querySelector('#' + id), out = root.querySelector('#' + id + '-out');
    fmt = fmt || ((v) => v);
    el.addEventListener('input', () => { out.textContent = fmt(+el.value); onChange(+el.value); });
    return el;
  },
  // Lab task checklist. tasks: [{id, text}]
  taskList(labId, tasks) {
    const done = Store.labTasks(labId);
    return `<div class="card"><h3>🎯 Lab tasks</h3><ul class="task-list" data-lab="${labId}">${tasks
      .map((t) => `<li data-task="${t.id}" class="${done[t.id] ? 'done' : ''}">${t.text}</li>`).join('')}</ul></div>`;
  },
  completeTask(root, labId, taskId) {
    if (Store.completeLabTask(labId, taskId)) {
      const li = root.querySelector(`[data-lab="${labId}"] [data-task="${taskId}"]`);
      if (li) li.classList.add('done');
      UI.toast('✅ Task complete! +15 XP');
    }
  },
  // Seeded RNG for reproducible demos
  rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; },
  gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
};
