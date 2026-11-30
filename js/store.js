// Progress store: everything lives in localStorage (per browser), with safe fallbacks.
window.Store = (function () {
  const KEY = 'ailab.progress.v1';
  const empty = () => ({ concepts: {}, quizzes: {}, labs: {}, challenges: {}, interview: {}, xp: 0 });
  let state = empty();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(empty(), JSON.parse(raw));
  } catch (e) { /* private mode etc. */ }

  const listeners = [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    listeners.forEach((fn) => fn(state));
  }
  function addXp(n) { state.xp += n; }

  return {
    get: () => state,
    onChange: (fn) => listeners.push(fn),
    completeConcept(id) {
      if (state.concepts[id]) return false;
      state.concepts[id] = Date.now(); addXp(20); save(); return true;
    },
    uncompleteConcept(id) { delete state.concepts[id]; state.xp = Math.max(0, state.xp - 20); save(); },
    recordQuiz(conceptId, qIndex, correct) {
      const k = conceptId + ':' + qIndex;
      if (k in state.quizzes) return;
      state.quizzes[k] = correct; if (correct) addXp(5); save();
    },
    quizResult: (conceptId, qIndex) => state.quizzes[conceptId + ':' + qIndex],
    completeLabTask(labId, taskId) {
      state.labs[labId] = state.labs[labId] || {};
      if (state.labs[labId][taskId]) return false;
      state.labs[labId][taskId] = true; addXp(15); save(); return true;
    },
    labTasks: (labId) => state.labs[labId] || {},
    recordChallenge(id, score) {
      const prev = state.challenges[id] || 0;
      if (score > prev) { state.challenges[id] = score; addXp(Math.round((score - prev) / 2)); save(); }
    },
    challengeScore: (id) => state.challenges[id] || 0,
    rateInterview(id, rating) { state.interview[id] = rating; save(); },
    reset() { state = empty(); save(); },
    // Design studio saves
    loadDesign(id) { try { return JSON.parse(localStorage.getItem('ailab.design.' + id) || 'null'); } catch (e) { return null; } },
    saveDesign(id, d) { try { localStorage.setItem('ailab.design.' + id, JSON.stringify(d)); } catch (e) {} },
  };
})();
