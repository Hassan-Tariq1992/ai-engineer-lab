// Generates crawlable static pages (lessons, labs, hubs, interview FAQ), sitemap.xml and robots.txt
// from the same data the interactive app uses. Run after changing content:
//   node scripts/build-seo.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://hassan-tariq1992.github.io/ai-engineer-lab/';
const BRAND = 'AI Engineer Lab';
const AUTHOR = 'Hassan Tariq';
const TODAY = new Date().toISOString().slice(0, 10);
const VERSION = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/\?v=(\d+)/) || [, '1'])[1];

// ---- load app data in a sandbox ----
const sandbox = { window: {}, console };
sandbox.registerLab = (d) => { sandbox.window.LABS[d.id] = d; };
sandbox.window.LABS = {};
vm.createContext(sandbox);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^window\./gm, 'window.'), sandbox, { filename: f });
load('js/content.js');
fs.readdirSync(path.join(ROOT, 'js/labs')).forEach((f) => load('js/labs/' + f));
load('js/studio.js');
load('js/interview.js');
const { TRACKS, CONCEPTS, LABS, CHALLENGES, QUESTIONS } = sandbox.window;

// ---- helpers ----
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const trackOf = (id) => TRACKS.find((t) => t.id === id);
const written = [];

function write(rel, html) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  written.push(rel);
}

function page({ rel, title, description, body, jsonld = [], type = 'article', prefix }) {
  const url = SITE + rel.replace(/index\.html$/, '');
  const up = prefix; // relative path back to the site root
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${AUTHOR}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}og-image.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}css/styles.css?v=${VERSION}">
<script>try{var t=localStorage.getItem('ailab.theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body>
<header class="topbar">
  <a href="${up}" class="brand"><span class="brand-mark">◆</span> AI Engineer <b>Lab</b></a>
  <nav class="topnav" style="display:flex">
    <a href="${up}learn/">Learn</a><a href="${up}labs/">Labs</a><a href="${up}#/studio">Design Studio</a><a href="${up}interview/">Interview</a>
  </nav>
  <div class="topbar-right"><a class="btn small primary" style="white-space:nowrap" href="${up}#/">Open the app</a></div>
</header>
<main class="main" style="padding-top:28px">
${body}
</main>
${footer(up)}
</body>
</html>
`;
}

function footer(up) {
  return `<footer class="site-footer seo-footer">
  <nav class="seo-links">
    ${TRACKS.map((t) => `<div><b>${esc(t.title)}</b>${CONCEPTS.filter((c) => c.track === t.id).map((c) => `<a href="${up}learn/${c.id}/">${esc(c.title)}</a>`).join('')}</div>`).join('\n    ')}
    <div><b>Labs</b>${Object.values(LABS).map((l) => `<a href="${up}labs/${l.id}/">${esc(l.title)}</a>`).join('')}</div>
  </nav>
  <p>⚠ ${BRAND} — © 2026 ${AUTHOR}. Source code is copyright protected.</p>
</footer>`;
}

const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, rel], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + rel })),
});
const publisher = { '@type': 'Person', name: AUTHOR, url: SITE };

// ---- lesson pages ----
CONCEPTS.forEach((c, i) => {
  const t = trackOf(c.track), lab = c.lab && LABS[c.lab];
  const prev = CONCEPTS[i - 1], next = CONCEPTS[i + 1];
  const rel = `learn/${c.id}/index.html`, up = '../../';
  const title = `${c.title} Explained Visually — Learn AI | ${BRAND}`;
  const description = clip(`${c.summary} Free interactive ${t.title} lesson with analogy, code, quiz${lab ? ' and a hands-on lab' : ''}.`, 158);
  const faq = c.quiz.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: `${q.options[q.answer]}. ${q.why}` } }));
  const body = `<article class="container">
  <div class="breadcrumb"><a href="${up}learn/">Learn AI</a> · <a href="${up}learn/#${t.id}">${esc(t.title)}</a></div>
  <h1>${esc(c.title)}</h1>
  <p class="lead">${esc(c.summary)}</p>
  <div>${c.tags.map(([n, k]) => `<span class="tag ${k}">${k === 'pro' ? '✓' : '✗'} ${esc(n)}</span>`).join('')}</div>
  <div class="callout analogy"><div class="callout-title">💡 Analogy</div>${esc(c.analogy)}</div>
  ${c.body}
  <h2>${esc(c.title)} in code</h2><pre><code>${esc(c.code)}</code></pre>
  <div class="callout real"><div class="callout-title">🌍 Real world</div>${esc(c.real)}</div>
  ${lab ? `<a class="card link" href="${up}#/lab/${lab.id}" style="margin:24px 0;display:flex;gap:16px;align-items:center"><span style="font-size:34px">${lab.icon}</span><div><div class="callout-title">Practice in the interactive lab</div><h3 style="margin:0">${esc(lab.title)}</h3><div class="small muted">${esc(lab.desc)}</div></div><span style="margin-left:auto;font-size:22px">→</span></a>` : ''}
  <h2>Check your understanding</h2>
  ${c.quiz.map((q, qi) => `<details class="qa"><summary>${qi + 1}. ${esc(q.q)}</summary><div class="qa-body"><p><b>Answer:</b> ${esc(q.options[q.answer])}</p><p>${esc(q.why)}</p></div></details>`).join('\n  ')}
  <p style="margin-top:18px"><a class="btn primary" href="${up}#/learn/${c.id}">Take the interactive quiz &amp; track progress →</a></p>
  <nav class="concept-footer">
    ${prev ? `<a class="btn ghost" href="${up}learn/${prev.id}/">← ${esc(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a class="btn ghost" href="${up}learn/${next.id}/">${esc(next.title)} →</a>` : `<a class="btn ghost" href="${up}#/studio">Design an AI system →</a>`}
  </nav>
</article>`;
  write(rel, page({
    rel, title, description, body, prefix: up,
    jsonld: [
      { '@context': 'https://schema.org', '@type': ['Article', 'LearningResource'], headline: c.title, description: c.summary, author: publisher, publisher,
        datePublished: '2026-11-30', dateModified: TODAY, inLanguage: 'en', isAccessibleForFree: true, educationalLevel: t.level, learningResourceType: 'Lesson',
        about: [t.title, 'Artificial intelligence', 'Machine learning'], mainEntityOfPage: SITE + `learn/${c.id}/`, image: SITE + 'og-image.png' },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq },
      crumbs([['Learn AI', 'learn/'], [c.title, `learn/${c.id}/`]]),
    ],
  }));
});

// ---- lab pages ----
Object.values(LABS).forEach((l) => {
  const t = trackOf(l.track), related = CONCEPTS.filter((c) => c.lab === l.id);
  const rel = `labs/${l.id}/index.html`, up = '../../';
  const title = `${l.title} — Interactive AI Lab | ${BRAND}`;
  const description = clip(`${l.desc} Free in-browser ${t.title} simulation with goals to complete.`, 158);
  const body = `<article class="container">
  <div class="breadcrumb"><a href="${up}labs/">AI Labs</a> · ${esc(t.title)}</div>
  <h1>${l.icon} ${esc(l.title)}</h1>
  <p class="lead">${esc(l.desc)}</p>
  <p><a class="btn primary" href="${up}#/lab/${l.id}">▶ Launch the ${esc(l.title)}</a></p>
  <h2>What you will do in this lab</h2>
  <ul>${l.tasks.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>
  <p>The lab runs entirely in your browser — no sign-up, no installs. Move the sliders, break things on purpose, and watch the numbers and charts react instantly. Your progress is saved locally.</p>
  ${related.length ? `<h2>Learn the theory first</h2><ul>${related.map((c) => `<li><a href="${up}learn/${c.id}/">${esc(c.title)}</a> — ${esc(c.summary)}</li>`).join('')}</ul>` : ''}
  <h2>More interactive AI labs</h2>
  <ul>${Object.values(LABS).filter((x) => x.id !== l.id).map((x) => `<li><a href="${up}labs/${x.id}/">${esc(x.title)}</a></li>`).join('')}</ul>
</article>`;
  write(rel, page({
    rel, title, description, body, prefix: up,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'LearningResource', name: l.title, description: l.desc, author: publisher, isAccessibleForFree: true,
        learningResourceType: 'Simulation', interactivityType: 'active', educationalLevel: t.level, inLanguage: 'en', url: SITE + `labs/${l.id}/`,
        teaches: l.tasks.map((x) => x.text) },
      crumbs([['AI Labs', 'labs/'], [l.title, `labs/${l.id}/`]]),
    ],
  }));
});

// ---- hubs ----
write('learn/index.html', page({
  rel: 'learn/index.html', prefix: '../',
  title: `Learn AI & Machine Learning — Free Interactive Course | ${BRAND}`,
  description: `Free interactive AI course: ${CONCEPTS.length} visual lessons on machine learning, deep learning, transformers, LLMs, RAG, agents, fine-tuning and AI in production.`,
  type: 'website',
  body: `<div class="container wide">
  <h1>Learn AI &amp; Machine Learning, Interactively</h1>
  <p class="lead">A free, visual AI course for aspiring AI engineers — from gradient descent to RAG and agents. Every lesson has an analogy, code, a quiz and a hands-on lab.</p>
  ${TRACKS.map((t) => `<h2 id="${t.id}">${t.icon} ${esc(t.title)} <span class="tag lvl">${esc(t.level)}</span></h2><p class="muted">${esc(t.desc)}</p>
  <div class="grid c3">${CONCEPTS.filter((c) => c.track === t.id).map((c) => `<a class="card link" href="${c.id}/"><h3>${esc(c.title)}</h3><p class="small muted">${esc(c.summary)}</p></a>`).join('')}</div>`).join('\n  ')}
</div>`,
  jsonld: [{
    '@context': 'https://schema.org', '@type': 'Course', name: 'Learn AI & Machine Learning Interactively',
    description: 'Free interactive course covering ML foundations, deep learning, transformers & LLMs, LLM engineering and AI in production.',
    provider: { '@type': 'Person', name: AUTHOR, sameAs: SITE }, isAccessibleForFree: true, inLanguage: 'en', url: SITE + 'learn/',
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT10H' },
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' },
    syllabusSections: TRACKS.map((t) => ({ '@type': 'Syllabus', name: t.title, description: t.desc })),
  }, {
    '@context': 'https://schema.org', '@type': 'ItemList',
    itemListElement: CONCEPTS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + `learn/${c.id}/`, name: c.title })),
  }],
}));

write('labs/index.html', page({
  rel: 'labs/index.html', prefix: '../',
  title: `Interactive AI Labs — Neural Networks, Attention, RAG & More | ${BRAND}`,
  description: `${Object.keys(LABS).length} free in-browser AI labs: train a neural network, visualize attention, tune RAG retrieval, play with temperature and estimate LLM costs.`,
  type: 'website',
  body: `<div class="container wide">
  <h1>Interactive AI Labs</h1>
  <p class="lead">Learn AI by doing. Each lab is a live simulation with goals — no installs, runs in your browser.</p>
  <div class="grid c3">${Object.values(LABS).map((l) => `<a class="card link" href="${l.id}/"><div class="icon-big">${l.icon}</div><h3>${esc(l.title)}</h3><p class="small muted">${esc(l.desc)}</p></a>`).join('')}</div>
  <h2>AI system design challenges</h2>
  <div class="grid c3">${CHALLENGES.filter((c) => c.checks.length).map((c) => `<a class="card link" href="../#/studio/${c.id}"><div class="icon-big">${c.icon}</div><h3>${esc(c.title)}</h3><p class="small muted">${esc(c.brief)}</p></a>`).join('')}</div>
</div>`,
  jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: Object.values(LABS).map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + `labs/${l.id}/`, name: l.title })) }],
}));

write('interview/index.html', page({
  rel: 'interview/index.html', prefix: '../',
  title: `AI Engineer Interview Questions & Answers (${QUESTIONS.length}) | ${BRAND}`,
  description: `Top AI engineer and ML interview questions with answers: attention, RAG, fine-tuning vs RAG, LLM evaluation, agents, prompt injection, latency and cost.`,
  type: 'website',
  body: `<div class="container">
  <h1>AI Engineer Interview Questions &amp; Answers</h1>
  <p class="lead">${QUESTIONS.length} real-world AI / ML / LLM interview questions with the key points a strong answer covers. <a href="../#/interview">Practice them interactively →</a></p>
  ${['Beginner', 'Intermediate', 'Advanced'].map((lv) => `<h2>${lv}</h2>${QUESTIONS.filter((q) => q.lvl === lv).map((q) => `<details class="qa" open><summary><span class="tag">${esc(q.topic)}</span>${esc(q.q)}</summary><div class="qa-body"><ul>${q.a.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div></details>`).join('')}`).join('\n  ')}
</div>`,
  jsonld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: QUESTIONS.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a.join(' ') } })) }],
}));

// ---- sitemap + robots ----
const urls = ['', 'learn/', 'labs/', 'interview/', ...CONCEPTS.map((c) => `learn/${c.id}/`), ...Object.keys(LABS).map((l) => `labs/${l}/`)];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>${u === '' ? '1.0' : u.split('/').length > 2 ? '0.8' : '0.9'}</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// ---- static footer links on the app homepage ----
const idx = path.join(ROOT, 'index.html');
let home = fs.readFileSync(idx, 'utf8');
home = home.replace(/<!-- SEO-FOOTER -->[\s\S]*?<!-- \/SEO-FOOTER -->/, `<!-- SEO-FOOTER -->\n  ${footer('').replace('<footer class="site-footer seo-footer">', '<footer class="site-footer seo-footer">')}\n  <!-- /SEO-FOOTER -->`);
fs.writeFileSync(idx, home);

console.log(`Wrote ${written.length} pages + sitemap.xml (${urls.length} URLs) + robots.txt`);
