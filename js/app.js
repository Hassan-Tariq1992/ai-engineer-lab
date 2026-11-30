// App shell: hash router, sidebar, pages.
(function () {
  const view = document.getElementById('view'), sidebar = document.getElementById('sidebar');
  let cleanup = null;

  // ---------- helpers ----------
  const trackConcepts = (tid) => CONCEPTS.filter((c) => c.track === tid);
  const trackLabs = (tid) => Object.values(LABS).filter((l) => l.track === tid);
  function trackProgress(tid) {
    const s = Store.get(), cs = trackConcepts(tid), ls = trackLabs(tid);
    const total = cs.length + ls.reduce((a, l) => a + l.tasks.length, 0);
    const done = cs.filter((c) => s.concepts[c.id]).length + ls.reduce((a, l) => a + Object.keys(Store.labTasks(l.id)).length, 0);
    return total ? done / total : 0;
  }
  function updateXp() { document.getElementById('xpPill').textContent = Store.get().xp + ' XP'; }
  let cur = ['', undefined];
  Store.onChange(() => { updateXp(); renderSidebar(cur[0], cur[1]); });

  function renderSidebar(route, arg) {
    const s = Store.get();
    sidebar.innerHTML = TRACKS.map((t) => `<div class="side-group"><div class="side-title"><span>${t.icon} ${t.title}</span><span>${Math.round(trackProgress(t.id) * 100)}%</span></div>
      ${trackConcepts(t.id).map((c) => `<a class="side-link ${route === 'learn' && arg === c.id ? 'active' : ''}" href="#/learn/${c.id}"><span class="dot ${s.concepts[c.id] ? 'done' : ''}"></span>${c.title}</a>`).join('')}
      ${trackLabs(t.id).map((l) => { const n = Object.keys(Store.labTasks(l.id)).length; return `<a class="side-link ${route === 'lab' && arg === l.id ? 'active' : ''}" href="#/lab/${l.id}"><span>${l.icon}</span>${l.title} <span class="small muted" style="margin-left:auto">${n}/${l.tasks.length}</span></a>`; }).join('')}
    </div>`).join('') + `<div class="side-group"><div class="side-title">🎨 Design</div>${CHALLENGES.map((c) => `<a class="side-link ${route === 'studio' && arg === c.id ? 'active' : ''}" href="#/studio/${c.id}">${c.icon} ${c.title}</a>`).join('')}</div>`;
  }

  // ---------- pages ----------
  function home() {
    const s = Store.get(), nConcepts = CONCEPTS.length, nLabs = Object.keys(LABS).length;
    const next = CONCEPTS.find((c) => !s.concepts[c.id]);
    view.innerHTML = `<div class="container wide">
      <section class="hero">
        <span class="tag lvl">Learn · Experiment · Design</span>
        <h1>Become an <span class="grad">AI Engineer</span>,<br>one interactive lab at a time</h1>
        <p class="lead">Visual lessons on ML, deep learning and LLMs — hands-on labs you can break and fix — and a design studio to architect real AI systems and get instant feedback.</p>
        <div class="btn-row"><a class="btn primary" href="#/learn/${next ? next.id : 'what-is-ml'}">${Object.keys(s.concepts).length ? 'Continue learning →' : 'Start learning →'}</a><a class="btn" href="#/labs">Open the labs</a><a class="btn" href="#/studio/rag-chatbot">Design a RAG system</a></div>
        <div class="pipeline">${['👤 User', '🛡️ Guardrails', '🧬 Embed', '🗄️ Vector DB', '🏅 Rerank', '🤖 LLM', '📊 Evals'].map((p, i) => `<span class="pipe-step" style="animation-delay:${i * 0.35}s">${p}</span>`).join('<span class="pipe-arrow">→</span>')}</div>
        <div class="stats-row"><div class="stat"><b>${nConcepts}</b><span>concept lessons</span></div><div class="stat"><b>${nLabs}</b><span>interactive labs</span></div><div class="stat"><b>${CHALLENGES.length - 1}</b><span>design challenges</span></div><div class="stat"><b>${QUESTIONS.length}</b><span>interview questions</span></div></div>
      </section>
      <h2>Learning tracks</h2>
      <div class="grid c3">${TRACKS.map((t) => { const p = trackProgress(t.id), first = trackConcepts(t.id)[0]; return `<a class="card link" href="#/learn/${first.id}"><div class="icon-big">${t.icon}</div><h3>${t.title}</h3><span class="tag lvl">${t.level}</span><p class="small muted" style="margin:8px 0 12px">${t.desc}</p><div class="progress"><span style="width:${p * 100}%"></span></div><div class="small muted" style="margin-top:6px">${trackConcepts(t.id).length} lessons · ${trackLabs(t.id).length} labs · ${Math.round(p * 100)}%</div></a>`; }).join('')}</div>
      <h2>Interactive labs</h2>
      <div class="grid c4">${Object.values(LABS).map(labCard).join('')}</div>
      <h2>Design Studio challenges</h2>
      <div class="grid c4">${CHALLENGES.map(challengeCard).join('')}</div>
    </div>`;
  }
  function labCard(l) { const n = Object.keys(Store.labTasks(l.id)).length; return `<a class="card link" href="#/lab/${l.id}"><div class="icon-big">${l.icon}</div><h3>${l.title}</h3><p class="small muted">${l.desc}</p><div class="progress"><span style="width:${n / l.tasks.length * 100}%"></span></div><div class="small muted" style="margin-top:6px">${n}/${l.tasks.length} tasks</div></a>`; }
  function challengeCard(c) { const sc = Store.challengeScore(c.id); return `<a class="card link" href="#/studio/${c.id}"><div class="icon-big">${c.icon}</div><h3>${c.title}</h3><span class="tag lvl">${c.level}</span><p class="small muted" style="margin-top:6px">${c.brief}</p>${c.checks.length ? `<div class="small muted">Best: <b style="color:var(--accent)">${sc}/100</b></div>` : ''}</a>`; }

  function learn(id) {
    const c = conceptById(id); if (!c) return notFound();
    const t = TRACKS.find((x) => x.id === c.track), idx = CONCEPTS.indexOf(c), prev = CONCEPTS[idx - 1], next = CONCEPTS[idx + 1];
    const done = !!Store.get().concepts[c.id], lab = c.lab && LABS[c.lab];
    view.innerHTML = `<article class="container">
      <div class="breadcrumb">${t.icon} ${t.title} · Lesson ${trackConcepts(t.id).indexOf(c) + 1} of ${trackConcepts(t.id).length}</div>
      <h1>${c.title}</h1>
      <p class="lead">${c.summary}</p>
      <div>${c.tags.map(([n, k]) => `<span class="tag ${k}">${k === 'pro' ? '✓' : '✗'} ${n}</span>`).join('')}</div>
      <div class="callout analogy"><div class="callout-title">💡 Analogy</div>${c.analogy}</div>
      ${c.body}
      <h2>In code</h2><pre><code>${UI.esc(c.code)}</code></pre>
      <div class="callout real"><div class="callout-title">🌍 Real world</div>${c.real}</div>
      ${lab ? `<a class="card link" href="#/lab/${lab.id}" style="margin:24px 0;display:flex;gap:16px;align-items:center"><span style="font-size:34px">${lab.icon}</span><div><div class="callout-title">Try it in the lab</div><h3 style="margin:0">${lab.title}</h3><div class="small muted">${lab.desc}</div></div><span style="margin-left:auto;font-size:22px">→</span></a>` : ''}
      <h2>Check your understanding</h2>
      <div class="quiz">${c.quiz.map((q, qi) => `<div class="quiz-q" data-q="${qi}"><p>${qi + 1}. ${q.q}</p>${q.options.map((o, oi) => `<button class="quiz-opt" data-o="${oi}">${o}</button>`).join('')}<div class="quiz-why"></div></div>`).join('')}</div>
      <div class="concept-footer">
        ${prev ? `<a class="btn ghost" href="#/learn/${prev.id}">← ${prev.title}</a>` : '<span></span>'}
        <button class="btn ${done ? '' : 'primary'}" id="doneBtn">${done ? '✓ Completed' : 'Mark as complete +20 XP'}</button>
        ${next ? `<a class="btn ghost" href="#/learn/${next.id}">${next.title} →</a>` : '<a class="btn ghost" href="#/studio">Go design something →</a>'}
      </div>
    </article>`;
    view.querySelectorAll('.quiz-q').forEach((qEl) => {
      const qi = +qEl.dataset.q, q = c.quiz[qi], prevRes = Store.quizResult(c.id, qi);
      const reveal = (chosen) => {
        qEl.querySelectorAll('.quiz-opt').forEach((b, oi) => { b.disabled = true; if (oi === q.answer) b.classList.add('right'); else if (oi === chosen) b.classList.add('wrong'); });
        qEl.querySelector('.quiz-why').innerHTML = (chosen === q.answer || chosen === undefined ? '✅ ' : '❌ ') + q.why;
      };
      if (prevRes !== undefined) reveal(undefined);
      qEl.querySelectorAll('.quiz-opt').forEach((b) => b.onclick = () => { const o = +b.dataset.o; Store.recordQuiz(c.id, qi, o === q.answer); reveal(o); if (o === q.answer) UI.toast('Correct! +5 XP'); });
    });
    view.querySelector('#doneBtn').onclick = (e) => {
      if (Store.get().concepts[c.id]) { Store.uncompleteConcept(c.id); e.target.textContent = 'Mark as complete +20 XP'; e.target.classList.add('primary'); }
      else { Store.completeConcept(c.id); UI.toast('Lesson complete! +20 XP'); e.target.textContent = '✓ Completed'; e.target.classList.remove('primary'); }
      renderSidebar('learn', c.id);
    };
  }

  function labsIndex() {
    view.innerHTML = `<div class="container wide"><div class="breadcrumb">Practice</div><h1>Interactive Labs</h1>
      <p class="lead">Every lab has goals. Push the sliders to extremes — breaking things is how you learn what the knobs do.</p>
      ${TRACKS.filter((t) => trackLabs(t.id).length).map((t) => `<h2>${t.icon} ${t.title}</h2><div class="grid c3">${trackLabs(t.id).map(labCard).join('')}</div>`).join('')}</div>`;
  }
  function lab(id) {
    const l = LABS[id]; if (!l) return notFound();
    const related = CONCEPTS.filter((c) => c.lab === id);
    view.innerHTML = `<div class="container wide"><div class="lab-head"><div><div class="breadcrumb"><a href="#/labs">Labs</a> · ${TRACKS.find((t) => t.id === l.track).title}</div><h1>${l.icon} ${l.title}</h1><p class="lead" style="margin:0">${l.desc}</p></div>
      <div class="small">${related.length ? 'Theory: ' + related.map((c) => `<a href="#/learn/${c.id}">${c.title}</a>`).join(' · ') : ''}</div></div><div id="labRoot"></div></div>`;
    cleanup = l.mount(view.querySelector('#labRoot')) || null;
  }
  function studio(id) {
    view.classList.add('full'); sidebar.classList.add('hidden-desktop');
    cleanup = Studio.mount(view, id || 'rag-chatbot');
  }
  function path() {
    const s = Store.get();
    const totalTasks = Object.values(LABS).reduce((a, l) => a + l.tasks.length, 0), doneTasks = Object.values(LABS).reduce((a, l) => a + Object.keys(Store.labTasks(l.id)).length, 0);
    const quizzes = Object.values(s.quizzes), right = quizzes.filter(Boolean).length;
    view.innerHTML = `<div class="container"><div class="breadcrumb">Progress</div><h1>My Learning Path</h1>
      <p class="lead">Suggested order: work through each track's lessons, then complete its labs. Finish with the Design Studio challenges.</p>
      <div class="readouts" style="margin:20px 0">
        <div class="readout"><span>XP</span><b>${s.xp}</b></div>
        <div class="readout"><span>Lessons</span><b>${Object.keys(s.concepts).length}/${CONCEPTS.length}</b></div>
        <div class="readout"><span>Lab tasks</span><b>${doneTasks}/${totalTasks}</b></div>
        <div class="readout"><span>Quiz accuracy</span><b>${quizzes.length ? Math.round(right / quizzes.length * 100) + '%' : '–'}</b></div>
        <div class="readout"><span>Designs ≥ 80</span><b>${Object.values(s.challenges).filter((v) => v >= 80).length}/${CHALLENGES.length - 1}</b></div>
      </div>
      ${TRACKS.map((t, i) => { const p = trackProgress(t.id); return `<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="margin:0">${i + 1}. ${t.icon} ${t.title} <span class="tag lvl">${t.level}</span></h3><b style="color:var(--accent)">${Math.round(p * 100)}%</b></div>
        <div class="progress" style="margin:10px 0"><span style="width:${p * 100}%"></span></div>
        <div class="small">${trackConcepts(t.id).map((c) => `<a class="tag" href="#/learn/${c.id}" style="${s.concepts[c.id] ? 'color:var(--good)' : ''}">${s.concepts[c.id] ? '✓' : '○'} ${c.title}</a>`).join('')}${trackLabs(t.id).map((l) => `<a class="tag" href="#/lab/${l.id}">${l.icon} ${l.title} ${Object.keys(Store.labTasks(l.id)).length}/${l.tasks.length}</a>`).join('')}</div></div>`; }).join('')}
      <div class="card" style="margin-bottom:14px"><h3>6. 🎨 Design Studio</h3><div class="small">${CHALLENGES.filter((c) => c.checks.length).map((c) => `<a class="tag" href="#/studio/${c.id}">${c.icon} ${c.title} — ${Store.challengeScore(c.id)}/100</a>`).join('')}</div></div>
      <button class="btn danger" id="resetAll">Reset all progress</button></div>`;
    view.querySelector('#resetAll').onclick = () => { if (confirm('Reset all XP, lessons, labs and scores?')) { Store.reset(); path(); renderSidebar('path'); } };
  }
  function notFound() { view.innerHTML = '<div class="container"><h1>Not found</h1><p><a href="#/">Go home</a></p></div>'; }

  // ---------- router ----------
  function route() {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    view.classList.remove('full'); sidebar.classList.remove('hidden-desktop', 'open');
    const [, r = '', arg] = location.hash.replace(/^#/, '').split('/');
    const nav = { '': 'home', learn: 'learn', labs: 'labs', lab: 'labs', studio: 'studio', interview: 'interview', path: 'path' }[r];
    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === nav));
    if (r === '') home();
    else if (r === 'learn') learn(arg || CONCEPTS[0].id);
    else if (r === 'labs') labsIndex();
    else if (r === 'lab') lab(arg);
    else if (r === 'studio') studio(arg);
    else if (r === 'interview') Interview.mount(view);
    else if (r === 'path') path();
    else notFound();
    cur = [r, arg]; renderSidebar(r, arg);
    if (r !== 'studio') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  document.getElementById('themeBtn').onclick = () => {
    const root = document.documentElement, cur = root.dataset.theme || 'dark';
    root.dataset.theme = cur === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('ailab.theme', root.dataset.theme); } catch (e) {}
    route();
  };
  document.getElementById('menuBtn').onclick = () => sidebar.classList.toggle('open');
  updateXp(); route();
})();
