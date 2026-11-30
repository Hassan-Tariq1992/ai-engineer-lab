# AI Engineer Lab

An interactive site for learning AI/ML: visual lessons, hands-on labs, and a design studio for AI system architecture. Plain HTML, CSS, and JavaScript. No build step and no dependencies.

## Run it

```powershell
python -m http.server 5173 --directory ai-lab
```

Then open http://localhost:5173. You can also open `index.html` directly in a browser.

## What's inside

| Section | What you can do |
|---|---|
| **Learn** | 22 lessons in 5 tracks: ML Foundations, Deep Learning, Transformers & LLMs, LLM Engineering, AI in Production. Each lesson has an analogy, an explanation, code, pros/cons tags, a real-world example, and a quiz. |
| **Labs** | 9 labs, each with goals to complete: Gradient Descent, Overfitting, Neural Net Playground (trains in the browser), Precision/Recall, BPE Tokenizer, Self-Attention, Temperature & Sampling, RAG Retrieval, LLM Cost & Latency. |
| **Design Studio** | A drag-and-drop canvas with about 28 AI components. Four scored challenges (RAG chatbot, support agent, semantic search, ML train→deploy→monitor) plus a free sandbox. You can simulate a request to see latency and cost, evaluate your design against a rubric, and export or import designs as JSON. |
| **Interview** | 20 AI-engineer interview questions. You rate yourself on each and can practise your weakest ones. |
| **My Path** | XP and progress for each track. Everything is saved in your browser's localStorage. |

## Extending

- **Add a lesson:** add an object to `CONCEPTS` in `js/content.js`.
- **Add a lab:** create `js/labs/<name>.js` that calls `registerLab({ id, title, icon, track, desc, tasks, mount(root) })`, then add a `<script>` tag to `index.html`.
- **Add a component or challenge:** edit `COMPONENTS` and `CHALLENGES` in `js/studio.js`. Each challenge check is one of `node`, `notnode`, `path`, `notpath`, `between`, or `latency`.

Prices and speeds in the cost lab and the studio are illustrative. You can edit the prices in the cost lab to match your provider.

## SEO pages

Search engines can't index the app's `#/...` routes. So `scripts/build-seo.js` generates a real, crawlable page for every lesson (`learn/<id>/`), every lab (`labs/<id>/`), the hub pages and the interview FAQ. It also generates `sitemap.xml` and `robots.txt`, and updates the static link footer on the homepage. Every generated page includes canonical URLs, Open Graph/Twitter tags, and JSON-LD for Article, LearningResource, FAQPage, Course and BreadcrumbList. Re-run it after you change any content:

```powershell
node scripts/build-seo.js
```
