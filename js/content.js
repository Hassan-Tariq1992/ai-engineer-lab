// Curriculum: tracks → concepts. Each concept: summary, analogy, body (HTML), code, tags, real, lab, quiz.
window.TRACKS = [
  { id: 'ml', title: 'ML Foundations', icon: '📈', level: 'Beginner', desc: 'How machines learn from data: models, loss, optimization and generalization.' },
  { id: 'dl', title: 'Deep Learning', icon: '🧠', level: 'Beginner → Intermediate', desc: 'Neurons, backprop, and the tricks that make deep networks train.' },
  { id: 'llm', title: 'Transformers & LLMs', icon: '🔤', level: 'Intermediate', desc: 'Tokens, embeddings, attention and how LLMs generate text.' },
  { id: 'eng', title: 'LLM Engineering', icon: '🛠️', level: 'Intermediate → Advanced', desc: 'Prompting, RAG, agents, fine-tuning and evaluation — the AI engineer toolkit.' },
  { id: 'prod', title: 'AI in Production', icon: '🚀', level: 'Advanced', desc: 'Latency, cost, safety and monitoring for real AI systems.' },
];

window.CONCEPTS = [
  // ───────────── ML FOUNDATIONS ─────────────
  {
    id: 'what-is-ml', track: 'ml', title: 'What is Machine Learning?',
    summary: 'Instead of writing rules by hand, we show a program examples and let it find the rules itself.',
    analogy: 'Teaching a child to recognize dogs: you don\'t list rules ("four legs, fur, tail"); you point at many dogs and non-dogs until they get it.',
    body: `
      <p>Traditional software: <b>rules + data → answers</b>. Machine learning flips it: <b>data + answers → rules</b> (a <i>model</i>).</p>
      <h3>The three main flavours</h3>
      <ul>
        <li><b>Supervised learning</b> — learn from labelled examples (email → spam / not spam). Regression predicts numbers; classification predicts categories.</li>
        <li><b>Unsupervised learning</b> — find structure without labels (clustering customers, compressing data).</li>
        <li><b>Reinforcement learning</b> — learn by trial and reward (game agents, RLHF for LLMs).</li>
      </ul>
      <h3>The universal recipe</h3>
      <ol>
        <li><b>Model</b>: a function with adjustable parameters, <code>ŷ = f(x; θ)</code>.</li>
        <li><b>Loss</b>: a number that says how wrong the predictions are.</li>
        <li><b>Optimizer</b>: a procedure that nudges θ to reduce the loss (usually gradient descent).</li>
        <li><b>Evaluate</b> on data the model has never seen — that's what actually matters.</li>
      </ol>
      <p>LLMs follow the exact same recipe: the model is a transformer, the loss is "how surprised were you by the next token", and the optimizer is a gradient descent variant.</p>`,
    code: `from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
model = LogisticRegression().fit(X_train, y_train)   # learn the rules
print("accuracy on unseen data:", model.score(X_test, y_test))`,
    tags: [['Learns from data', 'pro'], ['Handles fuzzy problems', 'pro'], ['Needs lots of data', 'con'], ['Hard to debug', 'con']],
    real: 'Gmail\'s spam filter, Netflix recommendations and your phone\'s face unlock are all supervised models trained on millions of labelled examples.',
    quiz: [
      { q: 'A model that predicts house prices (a number) is doing…', options: ['Classification', 'Regression', 'Clustering', 'Reinforcement learning'], answer: 1, why: 'Predicting a continuous number is regression.' },
      { q: 'Why do we evaluate on a held-out test set?', options: ['It is faster', 'To measure how the model performs on unseen data', 'To get more training data', 'Because the loss is undefined on training data'], answer: 1, why: 'Training accuracy can be inflated by memorization; only unseen data tells you about generalization.' },
    ],
  },
  {
    id: 'linear-regression', track: 'ml', title: 'Linear Regression & Loss',
    summary: 'Fit a straight line through data by minimizing the mean squared error.',
    analogy: 'Stretching a rubber band through a scatter of pins so the total "pull" (error) from all pins is as small as possible.',
    body: `
      <p>The simplest model: <code>ŷ = w·x + b</code>. Two parameters — slope <b>w</b> and intercept <b>b</b>.</p>
      <h3>Measuring wrongness: the loss function</h3>
      <p><b>Mean Squared Error</b>: <code>MSE = (1/n) Σ (yᵢ − ŷᵢ)²</code>. Squaring punishes big misses much more than small ones and makes the loss smooth, which is great for optimization.</p>
      <ul>
        <li><b>MSE</b> — regression default; sensitive to outliers.</li>
        <li><b>MAE</b> — absolute error; robust to outliers.</li>
        <li><b>Cross-entropy</b> — for classification (and next-token prediction in LLMs).</li>
      </ul>
      <p>Every model you will ever train is "pick parameters that minimize a loss". Linear regression is just the version you can visualize.</p>`,
    code: `import numpy as np
w, b = 0.0, 0.0
for step in range(1000):
    y_hat = w * x + b
    loss = np.mean((y - y_hat) ** 2)
    dw = -2 * np.mean(x * (y - y_hat))   # ∂loss/∂w
    db = -2 * np.mean(y - y_hat)         # ∂loss/∂b
    w -= 0.01 * dw
    b -= 0.01 * db`,
    tags: [['Interpretable', 'pro'], ['Fast', 'pro'], ['Only linear patterns', 'con'], ['Outlier-sensitive (MSE)', 'con']],
    real: 'Still the workhorse baseline for forecasting, pricing and A/B test analysis — always try the simple model first.',
    lab: 'gradient',
    quiz: [
      { q: 'Why is MSE more sensitive to outliers than MAE?', options: ['It is averaged', 'Errors are squared, so large errors dominate', 'It ignores small errors', 'It uses absolute values'], answer: 1, why: 'An error of 10 contributes 100 to MSE but only 10 to MAE.' },
    ],
  },
  {
    id: 'gradient-descent', track: 'ml', title: 'Gradient Descent',
    summary: 'Walk downhill on the loss surface, one small step at a time, using the gradient as a compass.',
    analogy: 'You\'re on a foggy mountain and want to reach the valley. You feel the slope under your feet and step downhill. The learning rate is your stride length.',
    body: `
      <p>The <b>gradient</b> ∇L tells you the direction of steepest <i>increase</i> of the loss. So we step the opposite way:</p>
      <pre><code>θ ← θ − η · ∇L(θ)</code></pre>
      <h3>The learning rate η</h3>
      <ul>
        <li><b>Too small</b> → painfully slow, may stall.</li>
        <li><b>Too large</b> → overshoots, oscillates, or diverges (loss explodes to NaN).</li>
        <li><b>Just right</b> → fast, smooth convergence. Schedules (warmup + decay) help.</li>
      </ul>
      <h3>Variants</h3>
      <ul>
        <li><b>Batch GD</b> — use all data per step. Accurate but slow.</li>
        <li><b>Stochastic / mini-batch GD</b> — use a small random batch. Noisy but fast; the noise even helps escape bad spots.</li>
        <li><b>Momentum</b> — keep a running velocity, like a ball rolling downhill; smooths out zig-zags.</li>
        <li><b>Adam</b> — momentum + per-parameter adaptive step sizes. The default for deep learning and LLMs.</li>
      </ul>`,
    code: `import torch
opt = torch.optim.AdamW(model.parameters(), lr=3e-4)
for x, y in loader:                  # mini-batches
    loss = loss_fn(model(x), y)
    opt.zero_grad()
    loss.backward()                  # compute gradients
    opt.step()                       # θ ← θ − η·update`,
    tags: [['Scales to billions of params', 'pro'], ['Simple', 'pro'], ['Sensitive to learning rate', 'con'], ['Can get stuck (local minima, saddles)', 'con']],
    real: 'GPT-class models are trained with AdamW plus a warmup-then-cosine-decay learning rate schedule over trillions of tokens.',
    lab: 'gradient',
    quiz: [
      { q: 'Your training loss suddenly becomes NaN. Most likely cause?', options: ['Learning rate too small', 'Learning rate too large', 'Too much data', 'Model too simple'], answer: 1, why: 'A large learning rate overshoots, the loss grows each step and eventually overflows.' },
      { q: 'What does momentum do?', options: ['Randomizes the data', 'Accumulates past gradients to smooth and accelerate updates', 'Increases model size', 'Stops training early'], answer: 1, why: 'Momentum keeps a velocity term, damping oscillation in steep directions and speeding up along consistent ones.' },
    ],
  },
  {
    id: 'overfitting', track: 'ml', title: 'Overfitting & Bias-Variance',
    summary: 'A model that memorizes training data fails on new data. Balance complexity against generalization.',
    analogy: 'A student who memorizes past exam answers word for word aces the practice test but fails the real exam with new questions.',
    body: `
      <ul>
        <li><b>Underfitting (high bias)</b> — model too simple; bad on train <i>and</i> test.</li>
        <li><b>Overfitting (high variance)</b> — model too flexible; great on train, bad on test.</li>
        <li><b>Sweet spot</b> — test error is minimized.</li>
      </ul>
      <p>The tell-tale sign of overfitting: <b>training loss keeps falling while validation loss starts rising</b>.</p>
      <h3>How to fight overfitting</h3>
      <ul>
        <li>More (or augmented) data</li>
        <li><b>Regularization</b>: L2 (weight decay) penalizes large weights, L1 encourages sparsity</li>
        <li><b>Dropout</b>, early stopping, simpler architecture</li>
        <li>Cross-validation to pick hyperparameters honestly</li>
      </ul>
      <p>Interesting twist: very large neural nets can show "double descent" — test error goes down, up, and down again as size grows. LLMs live on the far side of that curve.</p>`,
    code: `from sklearn.linear_model import Ridge
from sklearn.preprocessing import PolynomialFeatures
from sklearn.pipeline import make_pipeline

model = make_pipeline(PolynomialFeatures(degree=12), Ridge(alpha=1.0))  # L2 tames the wiggles
model.fit(X_train, y_train)
print(model.score(X_train, y_train), model.score(X_val, y_val))`,
    tags: [['Regularization', 'pro'], ['Early stopping', 'pro'], ['Memorization', 'con'], ['Data leakage', 'con']],
    real: 'Kaggle competitors routinely top the public leaderboard and then drop hundreds of places on the private one — classic overfitting to the public test set.',
    lab: 'overfit',
    quiz: [
      { q: 'Train accuracy 99%, validation accuracy 70%. What is happening?', options: ['Underfitting', 'Overfitting', 'Perfect fit', 'Data is too easy'], answer: 1, why: 'The large gap between train and validation performance is the signature of overfitting (high variance).' },
      { q: 'Which does NOT reduce overfitting?', options: ['More data', 'L2 regularization', 'Making the model much bigger with no other change', 'Dropout'], answer: 2, why: 'Adding capacity without more data or regularization usually increases variance.' },
    ],
  },
  {
    id: 'classification-metrics', track: 'ml', title: 'Classification Metrics',
    summary: 'Accuracy lies on imbalanced data. Use precision, recall, F1 and ROC-AUC and pick a threshold deliberately.',
    analogy: 'A fire alarm: recall = "does it catch every fire?", precision = "when it rings, is there actually a fire?".',
    body: `
      <p>A confusion matrix counts <b>TP, FP, TN, FN</b>. From it:</p>
      <ul>
        <li><b>Precision</b> = TP / (TP + FP) — of what we flagged, how much was right?</li>
        <li><b>Recall</b> = TP / (TP + FN) — of all real positives, how many did we catch?</li>
        <li><b>F1</b> = harmonic mean of precision and recall.</li>
        <li><b>ROC-AUC</b> — threshold-free measure of how well scores separate classes.</li>
      </ul>
      <p>Most classifiers output a <i>score</i>. The <b>threshold</b> converts it into a decision, and moving it trades precision for recall.</p>
      <ul>
        <li>Cancer screening → favour <b>recall</b> (missing a case is terrible).</li>
        <li>Spam filter → favour <b>precision</b> (losing a real email is terrible).</li>
      </ul>`,
    code: `from sklearn.metrics import precision_recall_fscore_support, roc_auc_score
scores = model.predict_proba(X_test)[:, 1]
y_pred = scores >= 0.35          # threshold chosen for high recall
p, r, f1, _ = precision_recall_fscore_support(y_test, y_pred, average="binary")
print(p, r, f1, roc_auc_score(y_test, scores))`,
    tags: [['Threshold = business decision', 'pro'], ['Accuracy misleads on imbalance', 'con']],
    real: 'In fraud detection only ~0.1% of transactions are fraud. A model predicting "never fraud" is 99.9% accurate and completely useless.',
    lab: 'metrics',
    quiz: [
      { q: 'You lower the classification threshold. What usually happens?', options: ['Precision ↑, recall ↓', 'Recall ↑, precision ↓', 'Both increase', 'Nothing'], answer: 1, why: 'More items get flagged positive, so you catch more real positives (recall ↑) but also more false alarms (precision ↓).' },
    ],
  },
  // ───────────── DEEP LEARNING ─────────────
  {
    id: 'neural-networks', track: 'dl', title: 'Neurons, Layers & Activations',
    summary: 'Stack simple units — weighted sum + nonlinearity — into layers to learn complex functions.',
    analogy: 'Each neuron is a tiny voter that weighs evidence and shouts if it\'s convinced. Layers of voters build up from edges → shapes → objects.',
    body: `
      <p>A neuron computes <code>a = σ(w·x + b)</code>. A layer is many neurons in parallel; a network is layers in sequence.</p>
      <h3>Why nonlinearity?</h3>
      <p>Without an activation function, stacking linear layers is still just one linear function. The nonlinearity lets networks bend decision boundaries.</p>
      <ul>
        <li><b>ReLU</b> <code>max(0, x)</code> — simple, fast, the default for hidden layers.</li>
        <li><b>GELU / SiLU</b> — smooth variants used in transformers.</li>
        <li><b>Sigmoid</b> — squashes to (0, 1); used for binary probabilities.</li>
        <li><b>Tanh</b> — squashes to (−1, 1).</li>
        <li><b>Softmax</b> — turns a vector of scores into a probability distribution (output of classifiers and LLMs).</li>
      </ul>
      <p>The <b>Universal Approximation Theorem</b> says a wide enough network can approximate any continuous function — but depth makes it far more efficient.</p>`,
    code: `import torch.nn as nn
model = nn.Sequential(
    nn.Linear(2, 16), nn.ReLU(),
    nn.Linear(16, 16), nn.ReLU(),
    nn.Linear(16, 1), nn.Sigmoid(),   # probability of class 1
)`,
    tags: [['Learns features automatically', 'pro'], ['Universal approximator', 'pro'], ['Data hungry', 'con'], ['Black box', 'con']],
    real: 'The same building blocks (linear layers + nonlinearities) make up 2/3 of the parameters of every large language model — the "MLP" blocks.',
    lab: 'neural',
    quiz: [
      { q: 'What happens if you remove all activation functions from a deep network?', options: ['It trains faster and better', 'It collapses into a single linear model', 'It becomes a transformer', 'It cannot be trained'], answer: 1, why: 'A composition of linear functions is linear, so depth adds no expressive power.' },
    ],
  },
  {
    id: 'backpropagation', track: 'dl', title: 'Backpropagation',
    summary: 'Use the chain rule to efficiently compute how every weight affects the loss.',
    analogy: 'After a failed group project, blame flows backwards: the final presenter passes a share of the blame to each person who contributed, in proportion to their impact.',
    body: `
      <p>Training needs ∂Loss/∂w for every weight. Backprop computes them all in one backward sweep:</p>
      <ol>
        <li><b>Forward pass</b> — compute predictions, cache intermediate values.</li>
        <li><b>Loss</b> — compare predictions with targets.</li>
        <li><b>Backward pass</b> — apply the chain rule layer by layer from output to input.</li>
        <li><b>Update</b> — optimizer uses the gradients.</li>
      </ol>
      <h3>Classic problems</h3>
      <ul>
        <li><b>Vanishing gradients</b> — gradients shrink as they flow back through many layers (sigmoid/tanh). Fixed by ReLU, residual connections, normalization.</li>
        <li><b>Exploding gradients</b> — gradients blow up. Fixed by gradient clipping and careful init.</li>
      </ul>
      <p>Frameworks like PyTorch do this automatically (<i>autograd</i>) — but understanding it lets you debug training.</p>`,
    code: `x = torch.tensor(2.0, requires_grad=True)
y = (3 * x + 1) ** 2      # forward
y.backward()              # backward: dy/dx = 2(3x+1)·3
print(x.grad)             # tensor(42.)`,
    tags: [['Efficient: one backward pass', 'pro'], ['Vanishing gradients', 'con'], ['Exploding gradients', 'con']],
    real: 'Residual (skip) connections — introduced in ResNet — let gradients flow through 100+ layers and are used in every transformer block.',
    lab: 'neural',
    quiz: [
      { q: 'Which technique directly combats exploding gradients?', options: ['Gradient clipping', 'Bigger batch size', 'Sigmoid activations', 'Removing the bias'], answer: 0, why: 'Clipping caps the gradient norm so a single bad step cannot blow up the weights.' },
    ],
  },
  {
    id: 'training-tricks', track: 'dl', title: 'Training Deep Networks',
    summary: 'Normalization, dropout, schedules, and mixed precision — the practical toolkit.',
    analogy: 'Like training for a marathon: warm up gradually, rest when needed, don\'t overtrain on one route.',
    body: `
      <ul>
        <li><b>Normalization</b> (BatchNorm, LayerNorm, RMSNorm) keeps activations in a stable range. Transformers use LayerNorm/RMSNorm.</li>
        <li><b>Dropout</b> randomly zeroes activations during training → the network can't rely on any single neuron.</li>
        <li><b>Weight decay</b> (L2) keeps weights small.</li>
        <li><b>LR warmup + cosine decay</b> — start small, ramp up, then decay.</li>
        <li><b>Mixed precision</b> (bf16/fp16) — ~2× speed and half the memory.</li>
        <li><b>Gradient accumulation</b> — simulate big batches on small GPUs.</li>
        <li><b>Checkpointing</b> — save often; resume after failures.</li>
      </ul>
      <h3>Debugging checklist</h3>
      <ol>
        <li>Can you overfit a single batch? If not, there's a bug.</li>
        <li>Is the loss at init sensible? (e.g. ln(num_classes) for cross-entropy)</li>
        <li>Plot train <i>and</i> validation curves.</li>
      </ol>`,
    code: `scaler = torch.cuda.amp.GradScaler()
with torch.autocast("cuda", dtype=torch.bfloat16):
    loss = loss_fn(model(x), y)
scaler.scale(loss).backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
scaler.step(opt); scaler.update(); sched.step()`,
    tags: [['Stable training', 'pro'], ['Faster with bf16', 'pro'], ['Many hyperparameters', 'con']],
    real: 'Andrej Karpathy\'s famous advice: "overfit a single batch first" catches most training-loop bugs within minutes.',
    lab: 'neural',
    quiz: [
      { q: 'Your model can\'t overfit even a single tiny batch. What does that suggest?', options: ['Need more data', 'A bug in the model/training loop', 'Too much regularization is ideal', 'It is working perfectly'], answer: 1, why: 'Any reasonable network should memorize a handful of examples; failing to do so points to a bug.' },
    ],
  },
  // ───────────── TRANSFORMERS & LLMs ─────────────
  {
    id: 'tokenization', track: 'llm', title: 'Tokenization',
    summary: 'LLMs don\'t see characters or words — they see tokens, sub-word pieces learned by algorithms like BPE.',
    analogy: 'Like a shorthand stenographer who invents symbols for frequent letter combos: "ing", "the", "tion" each get their own symbol.',
    body: `
      <p><b>Byte-Pair Encoding (BPE)</b>: start from characters (or bytes), repeatedly merge the most frequent adjacent pair into a new token, until the vocabulary reaches a target size (e.g. 50k–200k).</p>
      <h3>Why it matters to an AI engineer</h3>
      <ul>
        <li><b>Cost & limits</b> are measured in tokens. In English, 1 token ≈ ¾ of a word; other languages and code can be much less efficient.</li>
        <li><b>Weird failures</b>: counting letters in "strawberry", reversing strings and arithmetic are hard because the model sees chunks, not characters.</li>
        <li><b>Context window</b> = max tokens of input + output.</li>
        <li>Always count tokens with the model's own tokenizer.</li>
      </ul>`,
    code: `import tiktoken
enc = tiktoken.get_encoding("cl100k_base")
ids = enc.encode("Tokenization is fun!")
print(ids, len(ids))
print([enc.decode([i]) for i in ids])   # ['Token', 'ization', ' is', ' fun', '!']`,
    tags: [['Compact vocabulary', 'pro'], ['Handles unknown words', 'pro'], ['Char-level tasks are hard', 'con'], ['Uneven across languages', 'con']],
    real: 'The same sentence can cost 2–3× more tokens in some non-English languages, which directly affects API cost and latency.',
    lab: 'tokenizer',
    quiz: [
      { q: 'Why do LLMs struggle to count letters in a word?', options: ['They are bad at math', 'They see sub-word tokens, not individual characters', 'The context window is too short', 'Temperature is too high'], answer: 1, why: '"strawberry" may be 2-3 tokens; the individual letters are not directly visible to the model.' },
    ],
  },
  {
    id: 'embeddings', track: 'llm', title: 'Embeddings & Vector Similarity',
    summary: 'Turn text into vectors so that similar meanings end up close together in space.',
    analogy: 'A giant map of meaning: "cat" lives near "kitten", far from "spreadsheet". Distance on the map = difference in meaning.',
    body: `
      <p>An embedding model maps text → a vector (e.g. 768 or 1536 numbers). We compare vectors with <b>cosine similarity</b>:</p>
      <pre><code>cos(a, b) = (a · b) / (‖a‖ ‖b‖)    # 1 = same direction, 0 = unrelated</code></pre>
      <h3>Uses</h3>
      <ul>
        <li>Semantic search & RAG retrieval</li>
        <li>Clustering, deduplication, recommendations</li>
        <li>Classification with tiny amounts of labelled data</li>
      </ul>
      <h3>Vector databases</h3>
      <p>Comparing a query to millions of vectors exactly is slow, so vector DBs use <b>Approximate Nearest Neighbour (ANN)</b> indexes like HNSW or IVF — trading a little recall for huge speed.</p>`,
    code: `import numpy as np
def cosine(a, b): return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

q = embed("How do I reset my password?")
docs = [embed(d) for d in corpus]
best = sorted(range(len(docs)), key=lambda i: -cosine(q, docs[i]))[:3]`,
    tags: [['Semantic, not keyword', 'pro'], ['Cheap to compute', 'pro'], ['Misses exact terms (IDs, codes)', 'con'], ['Model-specific — can\'t mix', 'con']],
    real: 'Production search often uses hybrid retrieval: BM25 keyword search + vector search, merged and then reranked.',
    lab: 'rag',
    quiz: [
      { q: 'Why can\'t you compare embeddings from two different embedding models?', options: ['They have different vector spaces', 'Cosine similarity is undefined', 'Vectors are always normalized', 'You can, it works fine'], answer: 0, why: 'Each model learns its own coordinate system; the dimensions don\'t mean the same things.' },
    ],
  },
  {
    id: 'attention', track: 'llm', title: 'Self-Attention',
    summary: 'Each token looks at every other token and decides how much to borrow from it.',
    analogy: 'In a meeting, each person (token) asks a question (Query), everyone holds up a name tag (Key), and you listen most to those whose tag matches your question — then take notes from their content (Value).',
    body: `
      <p>For each token we compute three vectors: <b>Query</b>, <b>Key</b>, <b>Value</b>.</p>
      <pre><code>Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V</code></pre>
      <ul>
        <li><b>Q·Kᵀ</b> — similarity score of every token pair.</li>
        <li><b>/ √d</b> — scaling keeps scores from getting huge and making softmax too peaky.</li>
        <li><b>softmax</b> — each row becomes weights summing to 1.</li>
        <li><b>· V</b> — weighted mix of values.</li>
      </ul>
      <h3>Key ideas</h3>
      <ul>
        <li><b>Causal mask</b> — in decoders (GPT), a token can only attend to earlier tokens.</li>
        <li><b>Multi-head</b> — several attention heads in parallel, each learning a different relation (syntax, coreference…).</li>
        <li><b>Cost</b> is O(n²) in sequence length — why long contexts are expensive.</li>
      </ul>`,
    code: `def attention(Q, K, V, causal=True):
    scores = Q @ K.T / np.sqrt(K.shape[-1])
    if causal:
        scores += np.triu(np.full(scores.shape, -np.inf), k=1)
    weights = softmax(scores, axis=-1)
    return weights @ V`,
    tags: [['Captures long-range context', 'pro'], ['Parallelizable', 'pro'], ['O(n²) memory/compute', 'con']],
    real: 'FlashAttention reorganizes this computation to be memory-efficient, and is a big reason modern models handle 100k+ token contexts.',
    lab: 'attention',
    quiz: [
      { q: 'What does the causal mask do in a GPT-style model?', options: ['Hides future tokens from each position', 'Removes stop words', 'Drops random heads', 'Normalizes the values'], answer: 0, why: 'During generation the model must not peek at tokens it hasn\'t produced yet.' },
      { q: 'Why divide by √d?', options: ['To save memory', 'To keep dot products from growing with dimension and saturating softmax', 'To make it causal', 'It is optional decoration'], answer: 1, why: 'Large scores push softmax to near one-hot, giving tiny gradients.' },
    ],
  },
  {
    id: 'transformer', track: 'llm', title: 'The Transformer & LLM Training',
    summary: 'Stack attention + MLP blocks, train on next-token prediction at huge scale, then align with human feedback.',
    analogy: 'Pretraining is reading the whole library; fine-tuning is job training; RLHF is a manager giving feedback on your manners.',
    body: `
      <p>A decoder block: <code>x = x + Attention(Norm(x))</code>, then <code>x = x + MLP(Norm(x))</code>. Repeat N times (e.g. 32–100+ layers).</p>
      <h3>Lifecycle of an LLM</h3>
      <ol>
        <li><b>Pretraining</b> — predict the next token over trillions of tokens. Learns language & world knowledge.</li>
        <li><b>Supervised fine-tuning (SFT)</b> — learn to follow instructions from curated examples.</li>
        <li><b>Preference tuning</b> — RLHF / DPO / constitutional methods to be helpful, honest and harmless.</li>
      </ol>
      <h3>Inference</h3>
      <p>Generation is <b>autoregressive</b>: predict one token, append it, repeat. A <b>KV cache</b> stores previous keys/values so each step doesn't recompute the whole prefix.</p>
      <ul>
        <li><b>Prefill</b> (processing your prompt) is parallel and fast per token.</li>
        <li><b>Decode</b> (generating) is sequential — output tokens dominate latency.</li>
      </ul>`,
    code: `ids = tokenizer.encode(prompt)
for _ in range(max_new_tokens):
    logits = model(ids)[-1]                 # scores for next token
    next_id = sample(logits, temperature=0.7)
    ids.append(next_id)
    if next_id == tokenizer.eos_id: break`,
    tags: [['Scales predictably', 'pro'], ['General-purpose', 'pro'], ['Expensive to train', 'con'], ['Can hallucinate', 'con']],
    real: 'Scaling laws showed loss improves smoothly as a power law in parameters, data and compute — which justified building ever-bigger models.',
    quiz: [
      { q: 'Why is generating 1,000 output tokens slower than reading a 1,000-token prompt?', options: ['Output tokens are bigger', 'Decoding is sequential, one token per forward pass', 'Prompts are cached forever', 'It isn\'t slower'], answer: 1, why: 'The prompt (prefill) is processed in parallel, but each output token depends on the previous one.' },
    ],
  },
  {
    id: 'sampling', track: 'llm', title: 'Decoding: Temperature, Top-k, Top-p',
    summary: 'The model outputs probabilities; the sampling strategy decides how creative or deterministic the text is.',
    analogy: 'Choosing a restaurant: temperature 0 = always your favourite; high temperature = willing to try weird places; top-p = only consider places that make up 90% of your usual choices.',
    body: `
      <ul>
        <li><b>Greedy</b> (temperature 0) — always pick the most likely token. Deterministic-ish, can be repetitive.</li>
        <li><b>Temperature T</b> — divide logits by T before softmax. T&lt;1 sharpens, T&gt;1 flattens.</li>
        <li><b>Top-k</b> — only keep the k most likely tokens.</li>
        <li><b>Top-p (nucleus)</b> — keep the smallest set of tokens whose cumulative probability ≥ p.</li>
      </ul>
      <h3>Rules of thumb</h3>
      <ul>
        <li>Extraction, classification, code → low temperature (0–0.3).</li>
        <li>Brainstorming, creative writing → higher (0.7–1.0).</li>
        <li>Tune temperature <i>or</i> top-p, usually not both.</li>
      </ul>`,
    code: `def sample(logits, T=0.8, top_p=0.9):
    probs = softmax(logits / T)
    order = np.argsort(-probs)
    cum = np.cumsum(probs[order])
    keep = order[: np.searchsorted(cum, top_p) + 1]
    p = probs[keep] / probs[keep].sum()
    return np.random.choice(keep, p=p)`,
    tags: [['Control creativity', 'pro'], ['High T → incoherence', 'con'], ['T=0 → repetition', 'con']],
    real: 'Structured-output tasks (JSON extraction) typically run at temperature 0 with schema-constrained decoding.',
    lab: 'sampling',
    quiz: [
      { q: 'Raising temperature from 0.2 to 1.5 makes the distribution…', options: ['Sharper', 'Flatter (more random)', 'Unchanged', 'Always pick the top token'], answer: 1, why: 'Dividing logits by a larger T shrinks differences between them, flattening the softmax.' },
    ],
  },
  // ───────────── LLM ENGINEERING ─────────────
  {
    id: 'prompting', track: 'eng', title: 'Prompt Engineering',
    summary: 'Clear instructions, context, examples and output format — the cheapest way to improve an LLM app.',
    analogy: 'Briefing a brilliant new contractor who knows nothing about your company: be explicit about goal, context, constraints and what "done" looks like.',
    body: `
      <h3>Anatomy of a good prompt</h3>
      <ol>
        <li><b>Role & goal</b> — who the model is and what success means.</li>
        <li><b>Context</b> — the data it needs (delimit with tags like <code>&lt;document&gt;</code>).</li>
        <li><b>Instructions & constraints</b> — step by step, what to do when unsure.</li>
        <li><b>Examples</b> (few-shot) — show the pattern, include edge cases.</li>
        <li><b>Output format</b> — JSON schema, headings, length.</li>
      </ol>
      <h3>Techniques</h3>
      <ul>
        <li><b>Chain-of-thought / extended thinking</b> — let the model reason before answering on hard problems.</li>
        <li><b>Prompt chaining</b> — split complex tasks into steps.</li>
        <li><b>Structured outputs</b> — enforce a schema for machine-readable results.</li>
        <li><b>Give an escape hatch</b> — "If the answer isn't in the document, say so."</li>
      </ul>
      <p>Treat prompts like code: version them and test them against an eval set.</p>`,
    code: `system = """You are a support assistant for Acme.
Answer ONLY from the <docs>. If the answer is not there, say "I don't know".
Respond in JSON: {"answer": str, "sources": [doc_id]}"""

user = f"<docs>{retrieved}</docs>\\n\\nQuestion: {question}"`,
    tags: [['No training needed', 'pro'], ['Fast iteration', 'pro'], ['Brittle without evals', 'con']],
    real: 'Many production gains come not from a bigger model but from a better prompt plus a few well-chosen examples.',
    quiz: [
      { q: 'What is the main purpose of "If the answer isn\'t in the context, say I don\'t know"?', options: ['Shorten answers', 'Reduce hallucination by giving the model a valid alternative', 'Increase creativity', 'Lower cost'], answer: 1, why: 'Without an escape hatch, models tend to produce a plausible-sounding answer anyway.' },
    ],
  },
  {
    id: 'rag', track: 'eng', title: 'Retrieval-Augmented Generation (RAG)',
    summary: 'Retrieve relevant documents at query time and put them in the prompt so the LLM answers from your data.',
    analogy: 'An open-book exam: rather than memorizing everything, the student looks up the right pages before answering.',
    body: `
      <h3>Two pipelines</h3>
      <p><b>Indexing (offline)</b>: load docs → clean → <b>chunk</b> → embed → store in a vector DB (+ metadata).</p>
      <p><b>Query (online)</b>: embed question → retrieve top-k chunks → (rerank) → build prompt → LLM → answer with citations.</p>
      <h3>Knobs that matter</h3>
      <ul>
        <li><b>Chunk size & overlap</b> — too small loses context, too big dilutes relevance and wastes tokens.</li>
        <li><b>top-k</b> — more chunks = better recall but more noise and cost.</li>
        <li><b>Hybrid search</b> — combine keyword (BM25) and vector search.</li>
        <li><b>Reranking</b> — a cross-encoder re-scores the candidates for precision.</li>
        <li><b>Query rewriting</b> — turn conversational follow-ups into standalone queries.</li>
      </ul>
      <h3>Evaluate the two halves separately</h3>
      <p>Retrieval: recall@k, MRR. Generation: faithfulness (grounded in context?) and answer relevance.</p>`,
    code: `chunks = splitter.split(docs, chunk_size=500, overlap=50)
index.add([embed(c.text) for c in chunks], metadata=chunks)

def answer(q):
    hits = index.search(embed(q), k=20)
    hits = reranker.rerank(q, hits)[:5]
    ctx = "\\n".join(f"[{h.id}] {h.text}" for h in hits)
    return llm(f"Use only these sources:\\n{ctx}\\n\\nQ: {q}")`,
    tags: [['Fresh, private knowledge', 'pro'], ['Citations', 'pro'], ['Retrieval misses = wrong answers', 'con'], ['More moving parts', 'con']],
    real: 'Most enterprise "chat with your docs" products are RAG systems; the majority of failures trace back to retrieval, not the LLM.',
    lab: 'rag',
    quiz: [
      { q: 'Your RAG bot gives wrong answers. The right chunk is not in the top-k results. What should you fix first?', options: ['Use a bigger LLM', 'Improve retrieval (chunking, hybrid search, reranking)', 'Raise temperature', 'Shorten the system prompt'], answer: 1, why: 'If the evidence never reaches the prompt, no LLM can answer correctly.' },
      { q: 'What does a reranker do?', options: ['Re-embeds all documents', 'Re-scores retrieved candidates more precisely', 'Rewrites the answer', 'Caches responses'], answer: 1, why: 'A cross-encoder reads query and chunk together for a more accurate relevance score than vector similarity alone.' },
    ],
  },
  {
    id: 'agents', track: 'eng', title: 'Tool Use & Agents',
    summary: 'Let the LLM call functions, observe results and loop until the task is done.',
    analogy: 'A capable assistant with a phone and a laptop: they decide whom to call, read the answer, and decide the next step.',
    body: `
      <h3>Tool calling</h3>
      <p>You describe tools (name, description, JSON schema). The model returns a structured <i>tool call</i>; your code executes it and sends back the result.</p>
      <h3>The agent loop</h3>
      <pre><code>while not done:
    response = llm(messages, tools)
    if response.tool_calls:
        results = run(response.tool_calls)
        messages += [response, results]
    else:
        done = True</code></pre>
      <h3>Design advice</h3>
      <ul>
        <li>Start with a <b>workflow</b> (fixed steps) — use an autonomous agent only when the path can't be predicted.</li>
        <li>Write tool descriptions like docs for a new teammate.</li>
        <li>Guardrails: max iterations, budget limits, human approval for risky actions.</li>
        <li>Memory: short-term (conversation) vs long-term (vector store / files).</li>
        <li><b>MCP</b> (Model Context Protocol) standardizes how tools and data sources connect to models.</li>
      </ul>`,
    code: `tools = [{
  "name": "get_order_status",
  "description": "Look up an order by ID. Use when the user asks where their order is.",
  "input_schema": {"type": "object", "properties": {"order_id": {"type": "string"}}, "required": ["order_id"]}
}]
resp = client.messages.create(model=MODEL, tools=tools, messages=messages, max_tokens=1024)`,
    tags: [['Acts in the world', 'pro'], ['Flexible', 'pro'], ['Compounding errors', 'con'], ['Cost & latency of loops', 'con'], ['Security (prompt injection)', 'con']],
    real: 'Coding agents read files, run tests and fix failures in a loop — the test results are the "observation" that keeps them on track.',
    quiz: [
      { q: 'When should you prefer a fixed workflow over an autonomous agent?', options: ['Never', 'When the steps are known and predictable', 'Only for creative tasks', 'When you have many tools'], answer: 1, why: 'Workflows are cheaper, faster and easier to debug; agents are for open-ended paths.' },
    ],
  },
  {
    id: 'fine-tuning', track: 'eng', title: 'Fine-tuning & LoRA',
    summary: 'Adapt a pretrained model to your style or task by training it further on your examples.',
    analogy: 'Hiring an experienced chef and teaching them your restaurant\'s menu — far cheaper than training a chef from scratch.',
    body: `
      <h3>Prompting vs RAG vs fine-tuning</h3>
      <table class="data">
        <tr><th>Need</th><th>Best tool</th></tr>
        <tr><td>New or changing knowledge</td><td>RAG</td></tr>
        <tr><td>Behaviour, format, tone, a narrow task</td><td>Fine-tuning</td></tr>
        <tr><td>Quick iteration, general tasks</td><td>Prompting</td></tr>
      </table>
      <h3>Parameter-efficient fine-tuning</h3>
      <p><b>LoRA</b> freezes the base weights and learns small low-rank matrices: <code>W' = W + B·A</code> where A, B have rank r (e.g. 8–64). Trains &lt;1% of parameters. <b>QLoRA</b> does this on a 4-bit quantized base model, fitting big models on one GPU.</p>
      <h3>Data is everything</h3>
      <ul><li>Hundreds to thousands of high-quality, diverse examples beat huge noisy sets.</li><li>Hold out an eval set; watch for <b>catastrophic forgetting</b> of general skills.</li></ul>`,
    code: `from peft import LoraConfig, get_peft_model
cfg = LoraConfig(r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"], lora_dropout=0.05)
model = get_peft_model(base_model, cfg)
model.print_trainable_parameters()   # ~0.1% trainable`,
    tags: [['Consistent format/style', 'pro'], ['Shorter prompts', 'pro'], ['Needs data & evals', 'con'], ['Not good for adding facts', 'con']],
    real: 'Teams often fine-tune a small model to match a big model\'s quality on one narrow task, cutting cost and latency by 10×.',
    quiz: [
      { q: 'Your company\'s product docs change weekly and the bot must know them. Best approach?', options: ['Fine-tune every week', 'RAG', 'Higher temperature', 'Train from scratch'], answer: 1, why: 'RAG lets you update knowledge by updating the index — no retraining.' },
    ],
  },
  {
    id: 'evaluation', track: 'eng', title: 'Evaluating LLM Apps',
    summary: 'You can\'t improve what you can\'t measure: build eval sets, use code checks and LLM-as-judge, and track regressions.',
    analogy: 'Unit tests for a probabilistic program — you check many examples and track the pass rate, not one golden output.',
    body: `
      <h3>Layers of evaluation</h3>
      <ol>
        <li><b>Code-based checks</b> — valid JSON? contains citation? under length? Cheap and deterministic.</li>
        <li><b>Reference-based</b> — compare with gold answers (exact match, F1, semantic similarity).</li>
        <li><b>LLM-as-judge</b> — a model grades outputs against a rubric. Calibrate it against human labels!</li>
        <li><b>Human review</b> — the gold standard; use it to build and audit the others.</li>
        <li><b>Online metrics</b> — thumbs up/down, task completion, A/B tests.</li>
      </ol>
      <h3>Building an eval set</h3>
      <ul>
        <li>Start with 20–50 real examples, including edge cases and past failures.</li>
        <li>Every production bug becomes a new test case.</li>
        <li>Run evals on every prompt/model change — like CI.</li>
      </ul>`,
    code: `def judge(question, answer, context):
    rubric = "Score 1-5 for faithfulness: is every claim supported by the context?"
    return llm(f"{rubric}\\n<context>{context}</context>\\nQ: {question}\\nA: {answer}\\nScore:")

results = [judge(**ex) for ex in eval_set]
print("avg faithfulness:", sum(results) / len(results))`,
    tags: [['Catch regressions', 'pro'], ['Enables iteration', 'pro'], ['Judge bias', 'con'], ['Effort to build', 'con']],
    real: 'Teams that ship reliable AI features typically have an eval suite that runs on every change — "evals are the new unit tests".',
    quiz: [
      { q: 'Before trusting an LLM-as-judge, you should…', options: ['Use the largest model', 'Check its agreement with human labels on a sample', 'Set temperature to 2', 'Nothing, judges are always right'], answer: 1, why: 'Judges have biases (length, position, self-preference). Validate against humans first.' },
    ],
  },
  // ───────────── PRODUCTION ─────────────
  {
    id: 'serving', track: 'prod', title: 'Serving: Latency & Throughput',
    summary: 'Streaming, batching, KV caching and quantization make LLMs fast and affordable to serve.',
    analogy: 'A restaurant kitchen: batching = cooking many orders together, KV cache = prepped ingredients, quantization = a smaller but faster oven.',
    body: `
      <h3>Latency metrics</h3>
      <ul>
        <li><b>TTFT</b> — time to first token (driven by prefill / prompt length and queueing).</li>
        <li><b>TPOT / ITL</b> — time per output token (driven by model size & decode speed).</li>
        <li>Total ≈ TTFT + output_tokens × TPOT.</li>
      </ul>
      <h3>Techniques</h3>
      <ul>
        <li><b>Streaming</b> — show tokens as they arrive; perceived latency drops dramatically.</li>
        <li><b>Continuous batching</b> — serve many requests at once on a GPU (vLLM, TGI).</li>
        <li><b>Quantization</b> — 8-bit / 4-bit weights; less memory, faster, small quality loss.</li>
        <li><b>Speculative decoding</b> — a small draft model proposes tokens, the large one verifies.</li>
        <li><b>Model routing</b> — send easy requests to a small, cheap model.</li>
        <li><b>Prompt caching</b> — reuse processed long prefixes (system prompts, docs).</li>
      </ul>`,
    code: `with client.messages.stream(model=MODEL, max_tokens=1024, messages=msgs) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)   # user sees output immediately`,
    tags: [['Streaming = better UX', 'pro'], ['Routing saves $$', 'pro'], ['Quantization can hurt quality', 'con']],
    real: 'Chat products stream responses because users perceive a 300 ms TTFT as "instant" even if the full answer takes 10 s.',
    lab: 'cost',
    quiz: [
      { q: 'Which change most reduces perceived latency in a chat UI?', options: ['Longer prompts', 'Streaming tokens', 'Higher temperature', 'Bigger model'], answer: 1, why: 'Streaming shows the first token quickly instead of waiting for the full response.' },
    ],
  },
  {
    id: 'cost', track: 'prod', title: 'Cost Optimization',
    summary: 'LLM costs scale with tokens × price. Cache, route, trim prompts and cap outputs.',
    analogy: 'A taxi meter running on every word in and out — shorter trips, shared rides and cheaper cars all cut the bill.',
    body: `
      <p><b>Cost per request ≈ input_tokens × input_price + output_tokens × output_price</b>. Output tokens are usually several times pricier than input tokens.</p>
      <h3>Levers</h3>
      <ul>
        <li><b>Model routing / cascades</b> — cheap model first, escalate only when needed.</li>
        <li><b>Prompt caching</b> — big discounts on repeated prefixes.</li>
        <li><b>Semantic / exact response caching</b> — reuse answers for repeated questions.</li>
        <li><b>Trim context</b> — fewer, better RAG chunks; summarize long histories.</li>
        <li><b>Cap max_tokens</b> & ask for concise formats.</li>
        <li><b>Batch APIs</b> for offline jobs — often ~50% cheaper.</li>
      </ul>`,
    code: `def route(query):
    if classifier(query) == "simple":
        return small_model(query)        # ~10-20x cheaper
    return large_model(query)`,
    tags: [['Routing', 'pro'], ['Caching', 'pro'], ['Quality risk if over-optimized', 'con']],
    real: 'A common pattern: 70–80% of traffic can be served by a small model, with only hard cases escalated to the frontier model.',
    lab: 'cost',
    quiz: [
      { q: 'Your system prompt is 6,000 tokens and identical for every request. Best optimization?', options: ['Raise temperature', 'Prompt caching', 'Use more RAG chunks', 'Increase max_tokens'], answer: 1, why: 'Caching the shared prefix avoids re-paying full price (and latency) for it on every call.' },
    ],
  },
  {
    id: 'guardrails', track: 'prod', title: 'Safety & Guardrails',
    summary: 'Defend against prompt injection, data leaks, and harmful outputs with layered controls.',
    analogy: 'Airport security: multiple independent checkpoints, because any single one can fail.',
    body: `
      <h3>Threats</h3>
      <ul>
        <li><b>Prompt injection</b> — instructions hidden in user input or retrieved documents ("ignore previous instructions…").</li>
        <li><b>Data leakage</b> — PII or secrets exposed in outputs or logs.</li>
        <li><b>Excessive agency</b> — agents taking harmful actions with tools.</li>
        <li><b>Hallucination</b> — confident but false answers.</li>
      </ul>
      <h3>Defenses (layer them)</h3>
      <ul>
        <li>Input filters/classifiers; output moderation.</li>
        <li>Treat retrieved/tool content as <i>data, never instructions</i>; clearly delimit it.</li>
        <li>Least-privilege tools; human approval for irreversible actions.</li>
        <li>PII redaction before logging; access control on retrieval (users only see docs they may see).</li>
        <li>Grounding + citations; "I don't know" escape hatch.</li>
        <li>Red-teaming and adversarial evals.</li>
      </ul>`,
    code: `def handle(user_input):
    if injection_classifier(user_input) > 0.9:
        return "Sorry, I can't help with that."
    docs = retrieve(user_input, acl=current_user.permissions)   # enforce access
    out = llm(system=SYSTEM, context=wrap_as_data(docs), user=user_input)
    return redact_pii(moderate(out))`,
    tags: [['Defense in depth', 'pro'], ['Adds latency', 'con'], ['No single fix for injection', 'con']],
    real: 'Indirect prompt injection — malicious text inside a web page or email that an agent reads — is one of the top risks for tool-using agents.',
    quiz: [
      { q: 'A RAG system must only show employees documents they have access to. Where should that be enforced?', options: ['In the system prompt', 'At retrieval time with access control filters', 'By asking the user', 'In the output moderation'], answer: 1, why: 'Prompts can be bypassed; the reliable control is to never retrieve unauthorized docs in the first place.' },
    ],
  },
  {
    id: 'monitoring', track: 'prod', title: 'Observability & Drift',
    summary: 'Trace every LLM call, track quality and cost over time, and detect when inputs or behaviour drift.',
    analogy: 'A flight data recorder plus dashboards — when something goes wrong you can replay exactly what happened.',
    body: `
      <h3>What to log per request</h3>
      <ul><li>Prompt version, model, parameters</li><li>Input/output tokens, latency (TTFT, total), cost</li><li>Retrieved chunk IDs, tool calls</li><li>User feedback, eval scores</li></ul>
      <h3>Drift</h3>
      <ul>
        <li><b>Data drift</b> — inputs change (new product, new language, new user segment).</li>
        <li><b>Concept drift</b> — the right answer changes (policies, prices).</li>
        <li><b>Model drift</b> — provider updates the model behind an alias. Pin versions!</li>
      </ul>
      <p>Close the loop: sample production traffic → label → add to eval set → improve → redeploy.</p>`,
    code: `with tracer.start_span("llm.call") as span:
    span.set_attribute("prompt.version", "v12")
    span.set_attribute("model", MODEL)
    resp = client.messages.create(...)
    span.set_attribute("tokens.in", resp.usage.input_tokens)
    span.set_attribute("tokens.out", resp.usage.output_tokens)`,
    tags: [['Debuggability', 'pro'], ['Continuous improvement', 'pro'], ['PII in logs risk', 'con']],
    real: 'Pinning a dated model version and running evals before upgrading avoids "it worked yesterday" surprises.',
    quiz: [
      { q: 'Your bot\'s quality dropped but no code changed. Likely culprits?', options: ['Only cosmic rays', 'Data drift or an unpinned model version changed', 'Temperature reset itself', 'Nothing can cause this'], answer: 1, why: 'Inputs changing or a silently updated model are common reasons for regressions without code changes.' },
    ],
  },
];

window.conceptById = (id) => window.CONCEPTS.find((c) => c.id === id);
