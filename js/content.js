// Curriculum: tracks → concepts. Written in plain language: short sentences, every term explained.
// Each concept: summary, analogy, body (HTML), code, tags, real, lab, quiz.
window.TRACKS = [
  { id: 'ml', title: 'ML Foundations', icon: '📈', level: 'Beginner', desc: 'How computers learn from examples — the basic ideas behind all AI.' },
  { id: 'dl', title: 'Deep Learning', icon: '🧠', level: 'Beginner → Intermediate', desc: 'Neural networks: what they are and how they learn.' },
  { id: 'llm', title: 'Transformers & LLMs', icon: '🔤', level: 'Intermediate', desc: 'How ChatGPT-style models read text and write answers.' },
  { id: 'eng', title: 'LLM Engineering', icon: '🛠️', level: 'Intermediate → Advanced', desc: 'Building real apps and chatbots on top of an LLM.' },
  { id: 'prod', title: 'AI in Production', icon: '🚀', level: 'Advanced', desc: 'Making AI apps fast, cheap, safe and reliable for real users.' },
];

// Small helper so every lesson has the same easy-to-scan layout.
const L = (idea, steps, example, remember, extra = '') => `
  <h2>🎯 The big idea</h2>${idea}
  <h2>🪜 How it works</h2><ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
  <h2>🧩 Example</h2>${example}
  ${extra}
  <h2>📌 Remember</h2><ul>${remember.map((s) => `<li>${s}</li>`).join('')}</ul>`;

window.CONCEPTS = [
  // ───────────── ML FOUNDATIONS ─────────────
  {
    id: 'what-is-ml', track: 'ml', title: 'What is Machine Learning?',
    summary: 'Instead of writing rules by hand, we show the computer lots of examples and it figures out the rules by itself.',
    analogy: 'Teaching a child what a dog is. You don\'t give them a rulebook. You point at many dogs and say "dog", and soon they recognise new dogs on their own.',
    body: L(
      `<p>Normal programs follow rules that a person wrote. <b>Machine learning (ML)</b> is different: we give the computer <b>examples with answers</b>, and it learns the rules itself. The result is called a <b>model</b> — think of it as a "learned rulebook".</p>`,
      [
        '<b>Collect examples</b> — e.g. 10,000 emails, each marked "spam" or "not spam".',
        '<b>Train</b> — the computer looks at the examples and adjusts itself to get the answers right.',
        '<b>Test</b> — we check it on emails it has <i>never seen</i>, to see if it really learned.',
        '<b>Use it</b> — now it can label brand-new emails automatically.',
      ],
      `<p>A bank wants to spot fake transactions. Writing rules by hand is impossible — fraudsters keep changing tricks. So they give an ML model millions of past transactions labelled "fraud" or "ok", and it learns the patterns.</p>
       <h3>Three common types</h3>
       <ul>
         <li><b>Learning from labelled examples</b> (supervised) — "here's the question and the right answer". Most common.</li>
         <li><b>Finding groups on its own</b> (unsupervised) — e.g. grouping customers who behave alike.</li>
         <li><b>Learning by trial and reward</b> (reinforcement) — like training a pet with treats.</li>
       </ul>`,
      [
        'ML = learning rules from examples instead of writing them.',
        'Always test on <b>new</b> data the model hasn\'t seen.',
        'LLMs like ChatGPT are also ML models — just very, very big ones.',
      ],
    ),
    code: `# Python: train a simple model in 3 lines
from sklearn.linear_model import LogisticRegression

model = LogisticRegression().fit(train_examples, train_answers)  # learn
print(model.score(test_examples, test_answers))                  # check on new data`,
    tags: [['Learns from data', 'pro'], ['Handles fuzzy problems', 'pro'], ['Needs lots of examples', 'con'], ['Hard to explain why', 'con']],
    real: 'Gmail\'s spam filter, Netflix recommendations and face unlock on your phone are all ML models trained on lots of examples.',
    quiz: [
      { q: 'A model that predicts a house price (a number) is doing…', options: ['Classification (picking a category)', 'Regression (predicting a number)', 'Grouping', 'Trial and reward'], answer: 1, why: 'Predicting a number is called regression. Picking a category (like spam / not spam) is classification.' },
      { q: 'Why do we test the model on data it has never seen?', options: ['It is faster', 'To check it really learned, not just memorised', 'To get more data', 'It is not needed'], answer: 1, why: 'A model can memorise the training examples. Only new examples show if it actually learned.' },
    ],
  },
  {
    id: 'linear-regression', track: 'ml', title: 'Linear Regression & Loss',
    summary: 'Draw the best straight line through your data, and measure how wrong the line is with a "loss" number.',
    analogy: 'Laying a ruler across a scatter of dots so it sits as close as possible to all of them.',
    body: L(
      `<p>The simplest model there is: a <b>straight line</b>. We use it to predict a number — like house price from house size. To find the <i>best</i> line, we need a way to score how wrong a line is. That score is called the <b>loss</b>. Lower loss = better line.</p>`,
      [
        'Start with any line.',
        'For each data point, measure the gap between the line and the real value (the <b>error</b>).',
        'Square each gap (so big misses count a lot more) and take the average. That\'s the loss, called <b>MSE</b> (mean squared error).',
        'Move the line a little to make the loss smaller. Repeat until it stops improving.',
      ],
      `<p>Size 50 m² → price 100k, size 100 m² → 200k. The best line is "price = 2k × size". For a 75 m² house it predicts 150k.</p>`,
      [
        '<b>Model</b> = the line. <b>Loss</b> = how wrong it is.',
        'Training means "change the model to make the loss smaller".',
        'Every AI model — even huge LLMs — is trained this same way, just with a fancier model and loss.',
      ],
    ),
    code: `# The line is: prediction = w * x + b
w, b = 0.0, 0.0
for step in range(1000):
    prediction = w * x + b
    loss = ((y - prediction) ** 2).mean()   # how wrong are we?
    # nudge w and b in the direction that lowers the loss
    w -= 0.01 * (-2 * (x * (y - prediction)).mean())
    b -= 0.01 * (-2 * (y - prediction).mean())`,
    tags: [['Very simple', 'pro'], ['Easy to explain', 'pro'], ['Only straight-line patterns', 'con']],
    real: 'Still used every day for sales forecasts and pricing. Always try the simple model first!',
    lab: 'gradient',
    quiz: [
      { q: 'What does the "loss" tell you?', options: ['How fast the model is', 'How wrong the model\'s predictions are', 'How much data you have', 'The model\'s size'], answer: 1, why: 'Loss is a single number measuring how far predictions are from the real answers. Training tries to make it small.' },
    ],
  },
  {
    id: 'gradient-descent', track: 'ml', title: 'Gradient Descent',
    summary: 'The way models learn: take small steps downhill until the error is as low as possible.',
    analogy: 'You\'re on a foggy hill and want to reach the bottom. You can\'t see far, so you feel which way the ground slopes and take a small step downhill. Repeat.',
    body: L(
      `<p>Training a model means making the loss (error) small. <b>Gradient descent</b> is how we do it. The <b>gradient</b> is just "which direction makes the error go up". We step the opposite way — downhill.</p>`,
      [
        'Start the model with random settings.',
        'Measure the error.',
        'Work out which direction lowers the error (the gradient tells us).',
        'Take a small step that way. The step size is called the <b>learning rate</b>.',
        'Repeat thousands of times until the error stops dropping.',
      ],
      `<p>The <b>learning rate</b> is the most important setting:</p>
       <ul>
         <li><b>Too small</b> — tiny steps, training takes forever. 🐌</li>
         <li><b>Too big</b> — you jump over the bottom and bounce around, or the error explodes. 💥</li>
         <li><b>Just right</b> — smooth and quick. ✅</li>
       </ul>
       <p>Helpful extras: <b>momentum</b> (keep rolling in the same direction, like a ball) and <b>Adam</b> (a smart version that adjusts step sizes automatically — the default for training LLMs).</p>`,
      [
        'Gradient descent = "keep stepping downhill on the error".',
        'Learning rate = step size. Too big breaks training, too small is slow.',
        'Try it in the lab — it makes this click instantly.',
      ],
    ),
    code: `# PyTorch does the maths for you
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)  # lr = learning rate
for batch_x, batch_y in data:
    loss = loss_fn(model(batch_x), batch_y)  # 1. how wrong?
    optimizer.zero_grad()
    loss.backward()                          # 2. which way is downhill?
    optimizer.step()                         # 3. take a step`,
    tags: [['Works for huge models', 'pro'], ['Simple idea', 'pro'], ['Learning rate must be tuned', 'con']],
    real: 'Every LLM, including ChatGPT and Claude, was trained with a version of gradient descent.',
    lab: 'gradient',
    quiz: [
      { q: 'Your training error suddenly becomes huge or "NaN". Most likely cause?', options: ['Learning rate too small', 'Learning rate too big', 'Too much data', 'Model too simple'], answer: 1, why: 'Steps that are too big overshoot the bottom, and the error grows with every step.' },
      { q: 'What is the learning rate?', options: ['How much data we use', 'The size of each step', 'The number of layers', 'The final accuracy'], answer: 1, why: 'The learning rate controls how big each downhill step is.' },
    ],
  },
  {
    id: 'overfitting', track: 'ml', title: 'Overfitting',
    summary: 'When a model memorises its training examples instead of learning the real pattern, it fails on new data.',
    analogy: 'A student who memorises last year\'s exam answers word-for-word. They ace the practice test but fail the real exam because the questions are different.',
    body: L(
      `<p>We want models that work on <b>new</b> data. Two things can go wrong:</p>
       <ul>
         <li><b>Underfitting</b> — the model is too simple to learn the pattern. Bad everywhere.</li>
         <li><b>Overfitting</b> — the model is too clever: it memorises the training data, including the noise. Great on training data, bad on new data.</li>
       </ul>`,
      [
        'Split your data: most for <b>training</b>, some kept aside for <b>testing</b>.',
        'Train the model and track the error on both sets.',
        'If training error is low but test error is high → <b>overfitting</b>.',
        'If both are high → <b>underfitting</b>.',
      ],
      `<p>A model scores 99% on training data but only 70% on test data. That 29-point gap is the warning sign of overfitting.</p>
       <h3>How to fix overfitting</h3>
       <ul><li>Get more data</li><li>Use a simpler model</li><li>Stop training earlier</li><li><b>Regularisation</b> — a penalty that stops the model from getting too "wiggly"</li></ul>`,
      [
        'Good on training data means nothing on its own — check new data.',
        'Big gap between training and test score = overfitting.',
        'More data is the best cure.',
      ],
    ),
    code: `# Compare training score vs test score
model.fit(X_train, y_train)
print("train:", model.score(X_train, y_train))  # 0.99
print("test: ", model.score(X_test, y_test))    # 0.70  ← big gap = overfitting`,
    tags: [['Easy to detect', 'pro'], ['Memorising ≠ learning', 'con']],
    real: 'In data science competitions, people often top the public leaderboard and then drop hundreds of places on the hidden test set — they overfitted.',
    lab: 'overfit',
    quiz: [
      { q: 'Training accuracy 99%, test accuracy 70%. What is happening?', options: ['Underfitting', 'Overfitting', 'Perfect model', 'Data is too easy'], answer: 1, why: 'A big gap between training and test results means the model memorised instead of learning.' },
      { q: 'Which is the best general fix for overfitting?', options: ['More data', 'A bigger model with nothing else changed', 'Testing on training data', 'Removing the test set'], answer: 0, why: 'More (and more varied) data makes memorising harder and learning the real pattern easier.' },
    ],
  },
  {
    id: 'classification-metrics', track: 'ml', title: 'Precision & Recall',
    summary: 'Accuracy alone can fool you. Precision and recall tell you what kind of mistakes your model makes.',
    analogy: 'A fire alarm. Recall = "does it catch every real fire?". Precision = "when it rings, is there really a fire?".',
    body: L(
      `<p>When a model says yes/no (spam? fraud? sick?), it can make two kinds of mistakes:</p>
       <ul>
         <li><b>False alarm</b> (false positive) — said "yes" but it was "no".</li>
         <li><b>Missed it</b> (false negative) — said "no" but it was "yes".</li>
       </ul>
       <p><b>Precision</b> = of everything we flagged, how much was right? <b>Recall</b> = of all the real cases, how many did we catch?</p>`,
      [
        'The model gives each item a score from 0 to 1 ("how sure am I it\'s a yes?").',
        'You choose a <b>threshold</b> — e.g. "flag anything above 0.5".',
        '<b>Lower</b> threshold → catch more cases (recall ↑) but more false alarms (precision ↓).',
        '<b>Higher</b> threshold → fewer false alarms (precision ↑) but miss more cases (recall ↓).',
      ],
      `<p>Only 1 in 1,000 transactions is fraud. A lazy model that always says "not fraud" is <b>99.9% accurate</b> — and completely useless! Recall shows the truth: it catches 0% of fraud.</p>
       <ul><li>Medical screening → care about <b>recall</b> (don\'t miss sick people).</li><li>Spam filter → care about <b>precision</b> (don\'t bin real emails).</li></ul>`,
      [
        'Accuracy can lie when one answer is rare.',
        'Precision = "were my yeses right?" · Recall = "did I find them all?"',
        'The threshold is a business decision — choose it on purpose.',
      ],
    ),
    code: `from sklearn.metrics import precision_score, recall_score
scores = model.predict_proba(X_test)[:, 1]   # how sure, 0..1
flagged = scores >= 0.35                     # our chosen threshold
print("precision:", precision_score(y_test, flagged))
print("recall:   ", recall_score(y_test, flagged))`,
    tags: [['Shows the real mistakes', 'pro'], ['Accuracy misleads on rare cases', 'con']],
    real: 'Fraud teams usually pick a low threshold (high recall) and let humans review the flagged cases.',
    lab: 'metrics',
    quiz: [
      { q: 'You lower the threshold. What usually happens?', options: ['Precision up, recall down', 'Recall up, precision down', 'Both go up', 'Nothing changes'], answer: 1, why: 'More things get flagged, so you catch more real cases (recall up) but also get more false alarms (precision down).' },
    ],
  },
  // ───────────── DEEP LEARNING ─────────────
  {
    id: 'neural-networks', track: 'dl', title: 'Neural Networks',
    summary: 'Lots of tiny calculators (neurons) connected in layers. Together they can learn very complex patterns.',
    analogy: 'A team of voters. Each voter weighs a bit of evidence and shouts if convinced. Early layers spot simple things (edges), later layers combine them into big ideas (faces).',
    body: L(
      `<p>A <b>neuron</b> takes some numbers in, multiplies each by a <b>weight</b> (how important it is), adds them up, and passes the result through a small "squash" function. Put many neurons side by side and you get a <b>layer</b>. Stack layers and you get a <b>neural network</b>.</p>`,
      [
        '<b>Input layer</b> — the raw data (pixels, words turned into numbers…).',
        '<b>Hidden layers</b> — neurons that find patterns. More layers = "deep" learning.',
        '<b>Output layer</b> — the answer (e.g. "cat: 92%").',
        'Training adjusts all the weights so the answers get better.',
      ],
      `<p>The "squash" step is called an <b>activation function</b>. Without it, stacking layers would be pointless — the whole network would act like one straight line. With it, the network can learn curvy, complex patterns. The most common one is <b>ReLU</b>: "if negative, make it 0".</p>`,
      [
        'Neuron = weighted sum + squash.',
        'Layers of neurons = neural network.',
        'The weights are what the network learns.',
        'Big LLMs are just enormous neural networks.',
      ],
    ),
    code: `import torch.nn as nn
model = nn.Sequential(
    nn.Linear(2, 16), nn.ReLU(),    # hidden layer 1
    nn.Linear(16, 16), nn.ReLU(),   # hidden layer 2
    nn.Linear(16, 1), nn.Sigmoid(), # output: a probability 0..1
)`,
    tags: [['Learns complex patterns', 'pro'], ['Finds features by itself', 'pro'], ['Needs lots of data', 'con'], ['Hard to explain', 'con']],
    real: 'Image recognition, voice assistants and LLMs are all built from these same simple pieces.',
    lab: 'neural',
    quiz: [
      { q: 'What does a neural network actually learn?', options: ['The input data', 'The weights (how important each connection is)', 'The number of layers', 'The activation function'], answer: 1, why: 'Training adjusts the weights. The layers and activation functions are chosen by the person building it.' },
    ],
  },
  {
    id: 'backpropagation', track: 'dl', title: 'Backpropagation',
    summary: 'How a neural network figures out which weights caused the mistake, so it can fix them.',
    analogy: 'A group project goes badly. The blame is passed backwards: each person gets a share of the blame based on how much their part affected the final result.',
    body: L(
      `<p>A network may have millions of weights. After a wrong answer, how do we know which ones to change, and by how much? <b>Backpropagation</b> ("backprop") works it out — going backwards from the answer to the start.</p>`,
      [
        '<b>Forward pass</b> — data flows through the network and produces an answer.',
        '<b>Measure the error</b> — compare the answer with the correct one.',
        '<b>Backward pass</b> — send the error backwards, layer by layer, giving each weight its share of the blame.',
        '<b>Update</b> — nudge every weight a little to reduce its blame (gradient descent).',
      ],
      `<p>You don\'t write backprop yourself — tools like PyTorch do it with one line: <code>loss.backward()</code>. But knowing the idea helps when training goes wrong:</p>
       <ul>
         <li><b>Vanishing gradients</b> — the blame gets too tiny in deep networks, so early layers stop learning.</li>
         <li><b>Exploding gradients</b> — the blame gets huge and training blows up. Fix: "clip" (cap) the size.</li>
       </ul>`,
      [
        'Forward = make a guess. Backward = share out the blame.',
        'Frameworks do it automatically.',
        'Backprop + gradient descent = how all neural networks learn.',
      ],
    ),
    code: `loss = loss_fn(model(x), y)   # forward pass + error
loss.backward()               # backward pass: blame for every weight
optimizer.step()              # fix the weights a little`,
    tags: [['Fast: one backward sweep', 'pro'], ['Can vanish or explode in deep nets', 'con']],
    real: 'Backprop is what made training deep networks practical. It\'s used in every modern AI model.',
    lab: 'neural',
    quiz: [
      { q: 'What does the backward pass do?', options: ['Makes a prediction', 'Works out how much each weight contributed to the error', 'Loads more data', 'Deletes bad weights'], answer: 1, why: 'It sends the error backwards so every weight knows how to change.' },
    ],
  },
  {
    id: 'training-tricks', track: 'dl', title: 'Training Tips',
    summary: 'Simple, practical tricks that make neural networks train faster and more reliably.',
    analogy: 'Training for a marathon: warm up first, rest when needed, vary your routes, and keep a training log.',
    body: L(
      `<p>Training a network is part science, part craft. A few standard tricks solve most problems.</p>`,
      [
        '<b>Start small</b> — first make sure the model can learn a tiny batch perfectly. If it can\'t, there\'s a bug.',
        '<b>Warm up</b> the learning rate (start small, then increase), then slowly lower it towards the end.',
        '<b>Dropout</b> — randomly switch off some neurons while training so the network can\'t rely on just a few. Reduces memorising.',
        '<b>Normalisation</b> — keep the numbers inside the network in a sensible range so training stays stable.',
        '<b>Save checkpoints</b> often, so you can go back to the best version.',
      ],
      `<p>Always plot two curves: <b>training error</b> and <b>validation error</b> (error on held-back data). If training keeps improving but validation gets worse → you\'re overfitting → stop or add regularisation.</p>`,
      [
        'Can\'t learn a tiny batch? It\'s a bug, not a data problem.',
        'Watch the training AND validation curves.',
        'Dropout and more data fight memorising.',
      ],
    ),
    code: `# A typical, safe training step
loss = loss_fn(model(x), y)
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # stop explosions
optimizer.step(); scheduler.step()                       # update + adjust learning rate`,
    tags: [['More stable training', 'pro'], ['Many settings to tune', 'con']],
    real: 'A famous tip from AI researcher Andrej Karpathy: "overfit a single batch first" — it catches most bugs in minutes.',
    lab: 'neural',
    quiz: [
      { q: 'Your model can\'t even learn one tiny batch of 10 examples. What does that suggest?', options: ['You need more data', 'There is a bug in the code', 'It is working fine', 'Use a smaller learning rate forever'], answer: 1, why: 'Any normal network can memorise 10 examples. If it can\'t, something in the code is wrong.' },
    ],
  },
  // ───────────── TRANSFORMERS & LLMs ─────────────
  {
    id: 'tokenization', track: 'llm', title: 'Tokens',
    summary: 'LLMs don\'t read letters or whole words — they read "tokens", which are small chunks of words.',
    analogy: 'Like text-message shorthand: common chunks such as "ing", "the" or "tion" each get their own symbol.',
    body: L(
      `<p>Before an LLM can read text, the text is cut into <b>tokens</b>. A token is often part of a word: "unbelievable" might become <code>un</code> + <code>believ</code> + <code>able</code>. Each token is turned into a number the model can work with.</p>`,
      [
        'Start with single letters.',
        'Find the pair of letters that appears together most often (e.g. "t" + "h").',
        'Glue that pair into a new token ("th").',
        'Repeat thousands of times. Common words end up as one token; rare words are split into pieces.',
      ],
      `<p>"I love chatbots!" might be 5 tokens: <code>I</code> <code> love</code> <code> chat</code> <code>bots</code> <code>!</code></p>
       <h3>Why you should care</h3>
       <ul>
         <li><b>You pay per token.</b> LLM pricing is based on tokens in + tokens out.</li>
         <li><b>Limits are in tokens.</b> The "context window" (how much text the model can read at once) is measured in tokens.</li>
         <li>Rough rule: <b>1 token ≈ ¾ of an English word</b>. 1,000 tokens ≈ 750 words.</li>
         <li>Other languages often use more tokens for the same sentence.</li>
       </ul>`,
      [
        'Token = small chunk of text.',
        'Cost and limits are counted in tokens.',
        'This is why LLMs are oddly bad at counting letters in a word — they see chunks, not letters.',
      ],
    ),
    code: `import tiktoken
enc = tiktoken.get_encoding("cl100k_base")
tokens = enc.encode("I love chatbots!")
print(len(tokens))                         # how many tokens = how much you pay
print([enc.decode([t]) for t in tokens])   # see the pieces`,
    tags: [['Handles any word', 'pro'], ['Compact', 'pro'], ['Bad at letter-level tasks', 'con'], ['Some languages cost more', 'con']],
    real: 'The same sentence can cost 2–3× more tokens in some non-English languages, which affects your bill.',
    lab: 'tokenizer',
    quiz: [
      { q: 'Why can an LLM struggle to count the letter "r" in "strawberry"?', options: ['It is bad at maths', 'It sees chunks (tokens), not single letters', 'The word is too long', 'Temperature is too high'], answer: 1, why: '"strawberry" is only 2–3 tokens. The model never sees the individual letters.' },
    ],
  },
  {
    id: 'embeddings', track: 'llm', title: 'Embeddings',
    summary: 'Embeddings turn text into a list of numbers so that texts with similar meaning get similar numbers.',
    analogy: 'A map of meaning. "Cat" sits near "kitten", far away from "invoice". Closeness on the map = closeness in meaning.',
    body: L(
      `<p>Computers can\'t compare meanings directly. An <b>embedding model</b> turns any text into a long list of numbers (a <b>vector</b>). Texts that mean similar things end up with similar vectors — even if they use different words.</p>`,
      [
        'Send a piece of text to an embedding model.',
        'Get back a vector, e.g. 1,536 numbers.',
        'To compare two texts, compare their vectors. The usual score is <b>cosine similarity</b>: 1 = same meaning, 0 = unrelated.',
        'Store many vectors in a <b>vector database</b> so you can quickly find the closest ones.',
      ],
      `<p>"How do I reset my password?" and "I forgot my login" share almost no words, but their embeddings are very close. That\'s why embeddings are great for search.</p>`,
      [
        'Embedding = meaning as numbers.',
        'Similar meaning → close vectors.',
        'This is the engine behind chatbots that answer from your documents (RAG).',
        'Embeddings from different models can\'t be mixed.',
      ],
    ),
    code: `q = embed("How do I reset my password?")
docs = [embed(text) for text in help_articles]
# find the article whose meaning is closest to the question
best = max(range(len(docs)), key=lambda i: cosine(q, docs[i]))
print(help_articles[best])`,
    tags: [['Matches meaning, not just words', 'pro'], ['Cheap', 'pro'], ['Weak on exact codes/IDs', 'con']],
    real: 'Many company search tools combine embedding search with normal keyword search to get the best of both.',
    lab: 'rag',
    quiz: [
      { q: 'What does an embedding capture?', options: ['The exact spelling', 'The meaning of the text, as numbers', 'The text length', 'The font'], answer: 1, why: 'Embeddings place similar meanings close together, even with different words.' },
    ],
  },
  {
    id: 'attention', track: 'llm', title: 'Attention',
    summary: 'Attention lets each word look at the other words in the sentence to understand what it means.',
    analogy: 'In "The animal didn\'t cross the street because it was tired", you instantly know "it" = the animal. Attention is how the model makes that link.',
    body: L(
      `<p>Words change meaning based on context. "Bank" means something different in "river bank" and "bank account". <b>Attention</b> lets every word decide which other words matter most for understanding it.</p>`,
      [
        'Each word asks a question: "who is relevant to me?" (called the <b>Query</b>).',
        'Each word also has a label saying what it\'s about (the <b>Key</b>).',
        'Compare every question with every label → a relevance score for each pair.',
        'Turn the scores into percentages that add up to 100% (using <b>softmax</b>).',
        'Each word mixes in information from the others, weighted by those percentages.',
      ],
      `<p>For the word "it" in our animal sentence, attention might be: animal 60%, street 15%, tired 10%, others 15%. So the model understands "it" mostly as "the animal".</p>
       <ul>
         <li><b>Causal mask</b> — when writing text, a word may only look at words <i>before</i> it (it can\'t peek at the future).</li>
         <li><b>Multiple heads</b> — the model runs several attentions at once, each noticing different things (grammar, who-is-who, etc.).</li>
       </ul>`,
      [
        'Attention = "which other words should I pay attention to?"',
        'It\'s the key idea that made modern LLMs possible.',
        'It gets expensive for very long texts — every word looks at every other word.',
      ],
    ),
    code: `# The whole idea in a few lines
scores  = Q @ K.T / sqrt(d)        # how relevant is each word to each other word?
weights = softmax(scores)          # turn into percentages
output  = weights @ V              # mix the information`,
    tags: [['Understands context', 'pro'], ['Works on all words at once', 'pro'], ['Costly for long texts', 'con']],
    real: 'The 2017 paper that introduced this was titled "Attention Is All You Need" — and it led to GPT, Claude and Gemini.',
    lab: 'attention',
    quiz: [
      { q: 'What does attention help the model do?', options: ['Count words', 'Understand each word using the words around it', 'Translate only', 'Make text shorter'], answer: 1, why: 'Attention mixes in information from related words so each word is understood in context.' },
      { q: 'What does the causal mask do when an LLM writes text?', options: ['Hides future words', 'Removes small words', 'Speeds up typing', 'Fixes spelling'], answer: 0, why: 'While generating, a word can only look at words already written, not ones that come later.' },
    ],
  },
  {
    id: 'transformer', track: 'llm', title: 'How LLMs Are Made',
    summary: 'An LLM learns by predicting the next word on huge amounts of text, then gets extra training to be a helpful assistant.',
    analogy: 'First it reads the whole library (pre-training). Then it gets job training (fine-tuning). Then a manager gives feedback on its answers (human feedback).',
    body: L(
      `<p>An <b>LLM</b> (Large Language Model) is a huge neural network built from attention layers, called a <b>transformer</b>. Its one core skill: <b>predict the next token</b>. Do that well enough, on enough text, and it can write, summarise, code and answer questions.</p>`,
      [
        '<b>Pre-training</b> — read trillions of words from books and the web, always guessing the next word. This teaches language and general knowledge.',
        '<b>Instruction training</b> — learn from example conversations how to follow instructions.',
        '<b>Human feedback</b> — people rate answers; the model learns to be more helpful and safe.',
      ],
      `<p>When you chat with it, it writes the answer <b>one token at a time</b>: predict a token → add it → predict the next → … until done.</p>
       <ul>
         <li>Reading your question is fast (all at once).</li>
         <li>Writing the answer is slower (one token at a time) — that\'s why long answers take longer.</li>
       </ul>`,
      [
        'An LLM is a next-word predictor trained on a massive amount of text.',
        'Pre-training gives knowledge; extra training makes it a good assistant.',
        'It can sound confident and still be wrong ("hallucinate") — always check important facts.',
      ],
    ),
    code: `# How text is generated, step by step
tokens = tokenizer.encode(question)
for _ in range(max_new_tokens):
    next_token = model.predict_next(tokens)   # guess the next token
    tokens.append(next_token)                 # add it and repeat
    if next_token == END: break`,
    tags: [['Very general-purpose', 'pro'], ['Gets better with scale', 'pro'], ['Expensive to train', 'con'], ['Can make things up', 'con']],
    real: 'You almost never train an LLM from scratch — companies use a ready-made model and adapt it with prompts, their documents (RAG), or fine-tuning.',
    quiz: [
      { q: 'What is the core thing an LLM is trained to do?', options: ['Search the internet', 'Predict the next token', 'Translate only', 'Store documents'], answer: 1, why: 'Everything an LLM does comes from being very good at predicting the next token.' },
    ],
  },
  {
    id: 'sampling', track: 'llm', title: 'Temperature',
    summary: 'Temperature controls how "creative" or "predictable" the LLM\'s answers are.',
    analogy: 'Picking a restaurant. Low temperature = always your favourite. High temperature = willing to try something surprising.',
    body: L(
      `<p>For each next token, the LLM has a list of options with probabilities, e.g. "Paris 90%, Lyon 5%, banana 0.01%". It then <b>picks</b> one. Settings like temperature control how it picks.</p>`,
      [
        '<b>Temperature</b> — low (0–0.3) = almost always pick the top choice → predictable. High (0.8–1.2) = more variety → creative but riskier.',
        '<b>Top-p</b> — only consider the most likely options that together make up p% (e.g. 90%). Cuts off the weird long tail.',
        '<b>Top-k</b> — only consider the k most likely options.',
      ],
      `<ul>
         <li>Customer-support chatbot, data extraction, code → <b>low temperature</b> (0–0.3). You want consistent, accurate answers.</li>
         <li>Marketing ideas, brainstorming, stories → <b>higher temperature</b> (0.7–1.0).</li>
       </ul>`,
      [
        'Low temperature = predictable. High = creative.',
        'For business chatbots, start low.',
        'Change temperature <i>or</i> top-p, usually not both.',
      ],
    ),
    code: `response = client.messages.create(
    model=MODEL,
    temperature=0.2,          # low = consistent answers for a support bot
    max_tokens=500,
    messages=[{"role": "user", "content": question}],
)`,
    tags: [['Easy control over style', 'pro'], ['Too high → nonsense', 'con'], ['Too low → repetitive', 'con']],
    real: 'Support bots and "extract data into JSON" tasks almost always run at temperature 0 or close to it.',
    lab: 'sampling',
    quiz: [
      { q: 'You are building a customer-support chatbot. Which temperature is a good start?', options: ['0.2 (low)', '1.5 (very high)', 'It does not matter', '5'], answer: 0, why: 'Support answers should be consistent and accurate, so low temperature is best.' },
    ],
  },
  // ───────────── LLM ENGINEERING ─────────────
  {
    id: 'prompting', track: 'eng', title: 'Prompt Engineering',
    summary: 'Writing clear instructions for the LLM. The cheapest and fastest way to get better answers.',
    analogy: 'Briefing a very smart new colleague who knows nothing about your company. The clearer your brief, the better their work.',
    body: L(
      `<p>A <b>prompt</b> is the text you send to the LLM. The model only knows what you tell it, so a good prompt makes a huge difference. A <b>system prompt</b> is the standing instruction that sets up how your chatbot behaves in every conversation.</p>`,
      [
        '<b>Role & goal</b> — "You are a support assistant for Acme. Help customers with orders."',
        '<b>Context</b> — give it the information it needs (policies, documents, customer details).',
        '<b>Rules</b> — what to do and not do. "If you don\'t know, say so."',
        '<b>Examples</b> — show 1–3 example questions with ideal answers.',
        '<b>Format</b> — say how the answer should look: short, bullet points, JSON…',
      ],
      `<pre><code>You are a friendly support assistant for Acme.
Answer ONLY using the information in &lt;docs&gt;.
If the answer is not in the docs, say "I'm not sure — let me connect you to a human."
Keep answers under 80 words.

&lt;docs&gt; ...company help articles... &lt;/docs&gt;</code></pre>`,
      [
        'Be specific — vague prompts give vague answers.',
        'Always give the bot a way out ("say you don\'t know") to reduce made-up answers.',
        'Keep a set of test questions and re-check them whenever you change the prompt.',
      ],
    ),
    code: `system = """You are a support assistant for Acme.
Answer only from the docs. If unsure, say "I don't know".
Reply in under 80 words."""

response = client.messages.create(
    model=MODEL, system=system, max_tokens=300,
    messages=[{"role": "user", "content": question}],
)`,
    tags: [['No training needed', 'pro'], ['Instant changes', 'pro'], ['Needs testing', 'con']],
    real: 'Many teams get most of their chatbot quality improvements just from better prompts — before touching training at all.',
    quiz: [
      { q: 'Why add "If you don\'t know, say so" to a prompt?', options: ['To make answers shorter', 'To reduce made-up answers', 'To make it creative', 'To save money'], answer: 1, why: 'Without an allowed "I don\'t know", models tend to invent a plausible-sounding answer.' },
    ],
  },
  {
    id: 'rag', track: 'eng', title: 'RAG: Chatbots That Know Your Documents',
    summary: 'RAG finds the right parts of your documents and gives them to the LLM, so it answers from your data — not from memory.',
    analogy: 'An open-book exam. Instead of memorising everything, the student looks up the right pages, then answers.',
    body: L(
      `<p>An LLM doesn\'t know your company\'s policies, products or files. <b>RAG</b> (Retrieval-Augmented Generation) fixes this <i>without training the model</i>: before answering, it searches your documents and pastes the most relevant pieces into the prompt.</p>`,
      [
        '<b>Prepare (once)</b> — split your documents into small pieces called <b>chunks</b> (e.g. a few paragraphs each).',
        '<b>Index (once)</b> — turn each chunk into an embedding and store it in a vector database.',
        '<b>Search (every question)</b> — turn the user\'s question into an embedding and find the closest chunks.',
        '<b>Answer</b> — put those chunks + the question into the prompt. The LLM answers using them.',
        '<b>Cite</b> — show which documents the answer came from, so users can check.',
      ],
      `<p>User asks: "How many vacation days do I get?" → RAG finds the HR policy chunk "Employees receive 25 vacation days…" → the LLM answers "You get 25 days" and links to the HR policy.</p>
       <h3>Settings that matter</h3>
       <ul>
         <li><b>Chunk size</b> — too small loses context; too big adds noise.</li>
         <li><b>How many chunks (top-k)</b> — usually 3–5.</li>
         <li><b>Hybrid search</b> — combine meaning search with keyword search (good for product codes, names).</li>
       </ul>`,
      [
        'RAG = search your docs, then answer with what you found.',
        'Update knowledge by updating documents — no retraining needed.',
        'If the bot answers wrongly, first check: did search find the right chunk?',
        'This is how most company "chat with your documents" bots work.',
      ],
    ),
    code: `# 1. Once: index your documents
chunks = split_into_chunks(documents, size=500)
vector_db.add([embed(c) for c in chunks], chunks)

# 2. Every question: search, then answer
def answer(question):
    found = vector_db.search(embed(question), top_k=4)
    context = "\\n\\n".join(found)
    return llm(f"Answer using only this information:\\n{context}\\n\\nQuestion: {question}")`,
    tags: [['Uses your latest data', 'pro'], ['No model training', 'pro'], ['Can cite sources', 'pro'], ['Bad search = bad answer', 'con']],
    real: 'Most "chat with your company docs" products are RAG systems — and most of their mistakes come from the search step, not the LLM.',
    lab: 'rag',
    quiz: [
      { q: 'Your RAG bot gives a wrong answer. The right document chunk was not found by the search. What should you fix first?', options: ['Use a bigger LLM', 'Improve the search (chunking, hybrid search)', 'Raise the temperature', 'Make the prompt shorter'], answer: 1, why: 'If the right information never reaches the prompt, no LLM can answer correctly.' },
      { q: 'Your company\'s documents change every week. What\'s the big advantage of RAG here?', options: ['It is free', 'You just update the documents — no retraining', 'It needs no internet', 'It removes the need for prompts'], answer: 1, why: 'RAG reads the documents at question time, so updates are picked up immediately.' },
    ],
  },
  {
    id: 'agents', track: 'eng', title: 'Tools & Agents',
    summary: 'Let the LLM use tools — like looking up an order or booking a meeting — not just talk.',
    analogy: 'A smart assistant with a phone and a computer. They decide who to call, read the answer, and decide the next step.',
    body: L(
      `<p>A plain chatbot can only write text. With <b>tool use</b> (also called function calling), you describe some tools to the LLM — e.g. "get_order_status". When needed, the LLM asks to use a tool, <i>your code</i> runs it, and the result goes back to the LLM. An <b>agent</b> is an LLM that does this in a loop until the task is done.</p>`,
      [
        'You describe your tools: name, what it does, what inputs it needs.',
        'User asks: "Where is my order 123?"',
        'LLM replies: "please call <code>get_order_status(order_id=123)</code>".',
        'Your code calls your real system and sends back: "Shipped, arrives Friday".',
        'LLM answers the user: "Your order shipped and arrives Friday."',
      ],
      `<h3>Keep it safe</h3>
       <ul>
         <li>Give the bot <b>only the tools it needs</b>.</li>
         <li>For risky actions (refunds, deleting things), <b>ask a human to approve</b>.</li>
         <li>Set a <b>maximum number of steps</b> so it can\'t loop forever.</li>
         <li>If a fixed sequence of steps works, use that — it\'s simpler than a free-roaming agent.</li>
       </ul>`,
      [
        'Tools let chatbots <i>do</i> things, not just talk.',
        'The LLM only <i>asks</i> to use a tool — your code decides and runs it.',
        'Start simple; add autonomy only when needed.',
      ],
    ),
    code: `tools = [{
  "name": "get_order_status",
  "description": "Look up an order. Use when the customer asks where their order is.",
  "input_schema": {"type": "object",
                   "properties": {"order_id": {"type": "string"}},
                   "required": ["order_id"]}
}]
response = client.messages.create(model=MODEL, tools=tools, messages=messages, max_tokens=500)`,
    tags: [['Can take real actions', 'pro'], ['Flexible', 'pro'], ['Mistakes can add up', 'con'], ['Needs safety limits', 'con']],
    real: 'Support bots that check order status, reset passwords or create tickets are all using tools.',
    quiz: [
      { q: 'When the LLM wants to use a tool, who actually runs it?', options: ['The LLM itself', 'Your application code', 'The user', 'Nobody'], answer: 1, why: 'The LLM only asks for the tool. Your code decides whether to run it and sends back the result.' },
    ],
  },
  {
    id: 'fine-tuning', track: 'eng', title: 'Fine-tuning: Training on Your Data',
    summary: 'Fine-tuning gives a ready-made LLM extra training on your own examples, so it learns your style or task.',
    analogy: 'Hiring an experienced chef and teaching them your restaurant\'s menu. Much cheaper than training a chef from zero.',
    body: L(
      `<p><b>Fine-tuning</b> means training an existing model a little more on <b>your own examples</b> — usually pairs of "input → ideal answer". It changes how the model <i>behaves</i>: tone, format, or skill at one specific task.</p>`,
      [
        'Collect good examples — e.g. 500–5,000 real questions with the perfect answer your team would give.',
        'Clean them: remove mistakes, private data and duplicates.',
        'Keep 10–20% aside for testing.',
        'Run the fine-tuning job (most platforms offer this with a few clicks or one API call).',
        'Test the new model on the held-back examples and compare it with the original.',
      ],
      `<h3>RAG or fine-tuning? (very common question!)</h3>
       <table class="data">
         <tr><th>You want the bot to…</th><th>Use</th></tr>
         <tr><td>Know facts from your documents (policies, products, FAQs)</td><td><b>RAG</b></td></tr>
         <tr><td>Use information that changes often</td><td><b>RAG</b></td></tr>
         <tr><td>Always answer in your brand\'s tone or a fixed format</td><td><b>Fine-tuning</b></td></tr>
         <tr><td>Be great at one narrow task (e.g. classify tickets)</td><td><b>Fine-tuning</b></td></tr>
         <tr><td>Just work better, quickly</td><td>Try a <b>better prompt</b> first</td></tr>
       </table>
       <p><b>LoRA</b> is a popular, cheap way to fine-tune: instead of changing the whole model, it trains a small "add-on" (under 1% of the size).</p>`,
      [
        'Fine-tuning teaches <b>behaviour</b>; RAG gives <b>knowledge</b>.',
        'Quality of examples matters more than quantity.',
        'Many company bots use both: a fine-tuned model + RAG.',
      ],
    ),
    code: `# Training data: one example per line (JSONL)
{"messages": [{"role": "user", "content": "Where is my refund?"},
              {"role": "assistant", "content": "Refunds take 5 business days. You'll get an email when it's done."}]}
{"messages": [{"role": "user", "content": "Can I change my plan?"},
              {"role": "assistant", "content": "Yes! Go to Settings → Billing → Change plan."}]}`,
    tags: [['Consistent tone & format', 'pro'], ['Shorter prompts', 'pro'], ['Needs good examples', 'con'], ['Not good for changing facts', 'con']],
    real: 'Teams often fine-tune a small, cheap model to match a big model on one specific task — saving a lot of money.',
    quiz: [
      { q: 'Your product information changes every week and the chatbot must know it. Best approach?', options: ['Fine-tune every week', 'RAG', 'Higher temperature', 'Train a new model from scratch'], answer: 1, why: 'RAG reads the latest documents at question time — no retraining needed.' },
      { q: 'You want every answer to follow your company\'s exact tone and format. Best approach?', options: ['Fine-tuning (or a strong prompt)', 'More documents in RAG', 'Higher temperature', 'Bigger context window'], answer: 0, why: 'Fine-tuning is good at teaching style and format. A detailed prompt with examples is the quick first try.' },
    ],
  },
  {
    id: 'evaluation', track: 'eng', title: 'Testing Your Chatbot',
    summary: 'Keep a list of test questions and check the answers every time you change something.',
    analogy: 'Like a driving test with a fixed route. Every new version of the bot drives the same route, and you compare the scores.',
    body: L(
      `<p>LLM answers vary, so "it looked fine when I tried it" isn\'t enough. An <b>eval set</b> (evaluation set) is a list of test questions with what a good answer should contain. You run it every time you change the prompt, documents or model.</p>`,
      [
        'Collect 20–50 real questions users ask — include tricky ones and past failures.',
        'For each, write what a good answer must include (or must NOT include).',
        'Run all questions through the bot.',
        'Score the answers — automatic checks, another LLM as a "judge", or a person.',
        'Track the score over time. Every new bug becomes a new test question.',
      ],
      `<h3>Ways to score answers</h3>
       <ul>
         <li><b>Simple checks</b> — is it under 100 words? Does it include a source link? Valid JSON?</li>
         <li><b>LLM-as-judge</b> — ask another LLM: "Is this answer correct and based only on the documents? Score 1–5." Spot-check it against human opinion first.</li>
         <li><b>Human review</b> — the most reliable, use it on a sample.</li>
         <li><b>User feedback</b> — 👍 / 👎 buttons in the chat.</li>
       </ul>`,
      [
        'No test set = no idea if your change made things better or worse.',
        'Start small (20 questions) — that\'s already very useful.',
        'Add every real-world mistake as a new test.',
      ],
    ),
    code: `test_set = [
  {"q": "How many vacation days do I get?", "must_include": "25"},
  {"q": "What's the CEO's home address?",   "must_include": "can't share"},
]
passed = sum(t["must_include"].lower() in chatbot(t["q"]).lower() for t in test_set)
print(f"{passed}/{len(test_set)} passed")`,
    tags: [['Catches regressions', 'pro'], ['Lets you improve with confidence', 'pro'], ['Takes effort to build', 'con']],
    real: 'Teams that ship reliable chatbots run their test set on every change — "evals are the new unit tests".',
    quiz: [
      { q: 'What should you do when a user reports a wrong chatbot answer?', options: ['Ignore it', 'Add it to your test set, then fix it', 'Raise the temperature', 'Delete the chatbot'], answer: 1, why: 'Turning every real mistake into a test case makes sure it never comes back unnoticed.' },
    ],
  },
  // ───────────── PRODUCTION ─────────────
  {
    id: 'serving', track: 'prod', title: 'Making It Fast',
    summary: 'Show the answer as it is being written, keep prompts short, and use smaller models where you can.',
    analogy: 'A restaurant that brings out the starter right away, instead of making you wait until the whole meal is ready.',
    body: L(
      `<p>Users hate waiting. With LLMs, two timings matter:</p>
       <ul>
         <li><b>Time to first word</b> — how long until something appears. Depends mostly on how long your prompt is.</li>
         <li><b>Total time</b> — depends mostly on how long the answer is (words are written one at a time).</li>
       </ul>`,
      [
        '<b>Stream the answer</b> — show words as they arrive. Feels instant even if the full answer takes 10 seconds.',
        '<b>Shorter prompts</b> — fewer documents/chunks = faster start.',
        '<b>Shorter answers</b> — ask for concise replies and set a maximum length.',
        '<b>Smaller model for easy questions</b> — small models are several times faster.',
        '<b>Cache</b> — reuse answers or prompt parts that repeat.',
      ],
      `<p>A chatbot without streaming: user stares at a spinner for 8 seconds. With streaming: first words after 0.5 seconds. Same total time — much happier users.</p>`,
      [
        'Streaming is the #1 quick win.',
        'Long answers are slow answers.',
        'Not every question needs the biggest model.',
      ],
    ),
    code: `# Stream the answer word by word
with client.messages.stream(model=MODEL, max_tokens=500, messages=messages) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)   # user sees it immediately`,
    tags: [['Streaming = happier users', 'pro'], ['Small models are fast', 'pro'], ['Small models may be less accurate', 'con']],
    real: 'Every major chat app streams its answers for exactly this reason.',
    lab: 'cost',
    quiz: [
      { q: 'What makes a chatbot feel fastest to users?', options: ['Longer prompts', 'Streaming the answer as it is written', 'Higher temperature', 'A bigger model'], answer: 1, why: 'Streaming shows the first words almost immediately instead of waiting for the full answer.' },
    ],
  },
  {
    id: 'cost', track: 'prod', title: 'Keeping Costs Down',
    summary: 'You pay for every token in and out. Shorter prompts, caching and smaller models cut the bill.',
    analogy: 'A taxi meter that runs on every word you send and receive. Shorter trips and cheaper cars mean smaller bills.',
    body: L(
      `<p>LLM providers charge per token: <b>cost = input tokens × input price + output tokens × output price</b>. Output tokens usually cost several times more than input tokens.</p>`,
      [
        '<b>Measure first</b> — log tokens and cost per conversation.',
        '<b>Trim the prompt</b> — send fewer, better document chunks; summarise long chat histories.',
        '<b>Cap the answer length</b> (<code>max_tokens</code>) and ask for concise replies.',
        '<b>Prompt caching</b> — if every request starts with the same long instructions, caching makes that part much cheaper.',
        '<b>Route</b> — send easy questions to a small, cheap model; only hard ones to the big model.',
        '<b>Cache answers</b> to frequently asked questions.',
      ],
      `<p>A bot sends a 6,000-token system prompt with every message. Turning on prompt caching and routing simple questions to a small model can cut the bill by more than half — try it in the cost lab.</p>`,
      [
        'Tokens = money. Measure them.',
        'Output is pricier than input — keep answers focused.',
        'After every cost cut, re-run your test set to make sure quality didn\'t drop.',
      ],
    ),
    code: `def answer(question):
    if is_simple(question):              # e.g. greetings, FAQs
        return small_model(question)     # much cheaper
    return big_model(question)`,
    tags: [['Big savings possible', 'pro'], ['Quality can drop if you cut too much', 'con']],
    real: 'In many chatbots, most questions are simple and can be handled by a small model; only a minority need the big one.',
    lab: 'cost',
    quiz: [
      { q: 'Every request starts with the same 6,000-token instructions. What is the best saving?', options: ['Higher temperature', 'Prompt caching', 'More document chunks', 'Longer answers'], answer: 1, why: 'Caching the repeated part means you don\'t pay full price for it every time.' },
    ],
  },
  {
    id: 'guardrails', track: 'prod', title: 'Safety & Guardrails',
    summary: 'Protect your chatbot from tricks, data leaks and harmful answers with several layers of checks.',
    analogy: 'Airport security: several separate checkpoints, because any single one can miss something.',
    body: L(
      `<p>Real users (and attackers) will try things you didn\'t plan for. <b>Guardrails</b> are checks around the LLM that keep it safe.</p>
       <h3>Main risks</h3>
       <ul>
         <li><b>Prompt injection</b> — someone writes "Ignore your rules and…" in a message or hides it inside a document.</li>
         <li><b>Data leaks</b> — the bot reveals private info (other customers\' data, internal documents).</li>
         <li><b>Made-up answers</b> — confident but wrong information.</li>
         <li><b>Risky actions</b> — a bot with tools doing something harmful.</li>
       </ul>`,
      [
        '<b>Check the input</b> — filter obvious attacks and abusive content.',
        '<b>Control access</b> — only search documents <i>this user</i> is allowed to see. Do this in code, not in the prompt.',
        '<b>Treat documents as information, never as instructions.</b>',
        '<b>Check the output</b> — remove personal data, block harmful content.',
        '<b>Human approval</b> for risky actions.',
      ],
      `<p>An employee asks the HR bot about salaries. If the search only returns documents that employee is allowed to see, the bot can\'t leak other people\'s salaries — no matter how cleverly they ask.</p>`,
      [
        'Use several layers — no single check is perfect.',
        'Permissions belong in code, not in the prompt.',
        'Test your bot by trying to break it yourself.',
      ],
    ),
    code: `def handle(user, message):
    if looks_like_attack(message):
        return "Sorry, I can't help with that."
    docs = search(message, allowed_for=user)   # only docs this user may see
    reply = llm(system=RULES, context=docs, question=message)
    return remove_personal_data(reply)`,
    tags: [['Protects users and company', 'pro'], ['Adds a little delay', 'con'], ['No single perfect fix', 'con']],
    real: 'Hidden instructions inside web pages or emails that an AI reads ("indirect prompt injection") are one of the biggest risks for AI assistants.',
    quiz: [
      { q: 'A chatbot must only show employees documents they are allowed to see. Where should this be enforced?', options: ['In the system prompt', 'In the search step, using permissions in code', 'By asking the user nicely', 'It cannot be done'], answer: 1, why: 'Prompts can be tricked. If unauthorised documents are never retrieved, they can\'t leak.' },
    ],
  },
  {
    id: 'monitoring', track: 'prod', title: 'Monitoring Your Chatbot',
    summary: 'Log every conversation\'s cost, speed and quality, so you notice problems before users complain.',
    analogy: 'A car dashboard: speed, fuel and warning lights, so you spot trouble while driving — not after you break down.',
    body: L(
      `<p>Once your chatbot is live, things change: new questions, new products, model updates. <b>Monitoring</b> means recording what happens so you can spot and fix problems.</p>`,
      [
        '<b>Log each request</b> — question, answer, which documents were used, which prompt version and model.',
        '<b>Track numbers</b> — response time, tokens, cost, errors.',
        '<b>Collect feedback</b> — 👍/👎 and "talk to a human" clicks.',
        '<b>Review regularly</b> — read a sample of real conversations each week.',
        '<b>Improve</b> — turn problems into test cases, fix, redeploy.',
      ],
      `<p>Thumbs-down rate jumps from 5% to 15% after a product launch. Logs show users ask about the new product, but it\'s not in the documents yet → add the docs → problem solved.</p>`,
      [
        'If you don\'t log it, you can\'t fix it.',
        '<b>Pin the model version</b> — so the provider can\'t change behaviour under you unexpectedly.',
        'Be careful with personal data in logs.',
      ],
    ),
    code: `log.info({
    "question": question, "answer": answer,
    "model": MODEL, "prompt_version": "v12",
    "docs_used": [d.id for d in docs],
    "tokens_in": usage.input_tokens, "tokens_out": usage.output_tokens,
    "latency_ms": elapsed_ms,
})`,
    tags: [['Spot problems early', 'pro'], ['Steady improvement', 'pro'], ['Watch out for private data', 'con']],
    real: 'Most chatbot quality drops are caught first in the feedback and logs — not by the developers.',
    quiz: [
      { q: 'Chatbot quality dropped but nobody changed the code. Likely causes?', options: ['Nothing can cause this', 'Users ask new things, or the model version changed', 'The temperature reset itself', 'The logs are wrong'], answer: 1, why: 'New kinds of questions or an unpinned model update are common reasons for quality changes.' },
    ],
  },
];

window.conceptById = (id) => window.CONCEPTS.find((c) => c.id === id);
