import { explorer } from '../explorer/scene.js';
import { landscape } from './scene.js';

const topics = [
  ['Gradient Descent','M2 24 14 5l12 19Z','#rate'],
  ['Neural Networks','M4 4h20v20H4Z','#/lab/neuron'],
  ['Loss Landscapes','M25 14a11 11 0 1 1-22 0 11 11 0 1 1 22 0','#surface'],
  ['Representation','M14 1 27 14 14 27 1 14Z','#latent-explorer'],
  ['Generative Models','M8 4h12l6 10-6 10H8L2 14Z','#/lab/transformer']
];

const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const algorithms = [
  ['Linear regression','Fit a line by minimizing squared prediction errors.','ŷ = wx + b','Loss: mean squared error','#/lab/ml','Foundations'],
  ['Logistic regression','Turn a weighted score into a probability for binary classification.','P(y=1|x) = σ(wᵀx + b)','Loss: binary cross-entropy','#/architecture','Classification'],
  ['Gradient descent','Update parameters in the direction that lowers the objective.','θ ← θ − η∇L(θ)','η controls the step size','#/optimizers','Optimization'],
  ['k-nearest neighbors','Classify a point from the labels of its closest examples.','ŷ = mode(y of k nearest x)','No fitted parameters','#/architecture','Classification'],
  ['Decision trees','Split the data into progressively simpler groups using feature tests.','IG = H(parent) − Σᵢ pᵢ H(childᵢ)','A readable sequence of decisions','#/architecture','Classification'],
  ['k-means','Alternate assigning points to their nearest center and moving each center.','min Σₖ Σₓ∈Cₖ ‖x − μₖ‖²','Unsupervised clustering','#/lab/ml','Clustering'],
  ['Support vector machines','Choose a separating boundary with the widest margin between classes.','min ½‖w‖²','Support vectors define the margin','#/lab/ml','Classification'],
  ['Principal component analysis','Project data onto directions that retain the most variance.','maximize Var(Xw), ‖w‖ = 1','A linear dimensionality reduction','#/numbers','Representation'],
  ['Perceptron','Combine weighted inputs and apply an activation to make a prediction.','ŷ = φ(wᵀx + b)','A small neural building block','#/lab/neuron','Neural networks'],
  ['Multilayer neural network','Stack learned transformations to model nonlinear relationships.','h = σ(Wx + b)','Weights learn through backpropagation','#/lab/neuron','Neural networks'],
  ['Softmax','Normalize scores into a probability distribution across classes.','pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)','Temperature adjusts its sharpness','#/lab/day3','Neural networks'],
  ['Self-attention','Weight each token’s information using its relation to the others.','softmax(QKᵀ / √dₖ)V','Core operation inside a transformer','#/lab/transformer','Transformers']
];
function renderJournal(section) {
  const list = section.querySelector('.home-journal__list');
  const preview = section.querySelector('.algorithm-preview');
  const description = ([name,summary,formula,note,,topic]) =>
    `<span class="eyebrow">${topic}</span><h3>${name}</h3><p>${summary}</p><code>${formula}</code><small>${note}</small>`;
  list.innerHTML = algorithms.map(([name,,,,href,topic], i) =>
    `<div class="algorithm-row">
      <a class="algorithm-item" href="${href}">
        <span class="algorithm-item__number">${String(i+1).padStart(2,'0')}</span>
        <span class="algorithm-item__title">${name}</span><span class="algorithm-item__topic">${topic}</span>${ARROW}
      </a>
      <details name="algorithm"><summary>${name}</summary>
        <div class="algorithm-preview">${description(algorithms[i])}
          <a href="${href}">Explore related material ${ARROW}</a>
        </div>
      </details>
    </div>`).join('');
  const links = list.querySelectorAll('.algorithm-item');
  let active;
  function show(index) {
    if (index === active) return;
    links[active]?.classList.remove('is-preview');
    active = index;
    links[index].classList.add('is-preview');
    preview.innerHTML = description(algorithms[index]);
  }
  links.forEach((link,i) => {
    link.onmouseenter = link.onfocus = () => show(i);
  });
  show(0);
}

export function home(view) {
  view.innerHTML = `<section id="loss-landscape" aria-labelledby="headline">
    <div class="composition">
      <div class="statement">
        <h1 id="headline">The shape of<br>machine<br>learning.</h1>
        <p>Interactive experiments in machine<br> learning, mathematics and code art.</p>
      </div>
      <a class="follow" href="https://instagram.com/laatentspace" target="_blank" rel="noopener">Follow LATENTSPACE on Instagram
        <svg class="icon" aria-hidden="true"><use href="#up-right"/></svg>
      </a>
      <div class="optimizer">
        <label for="rate">Learning rate</label>
        <div class="rate-track">
          <input type="range" id="rate" min="0.01" max="0.30" value="0.08" step="0.01">
          <output for="rate">0.08</output>
        </div>
        <button type="button" id="replay" aria-label="Play gradient descent" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            <path d="M6 3v18l16-9Z"/><path d="M5 4h5v16H5zm9 0h5v16h-5Z"/>
          </svg>
        </button>
      </div>
      <div id="surface" tabindex="0" role="group" aria-label="Illustrative loss landscape. Gradient descent moves down the left peak toward the front valley. Drag or use the arrow keys to rotate. Press Home or double-click to reset." title="Drag to rotate · Double-click or press Home to reset">
        <canvas aria-hidden="true"></canvas><canvas aria-hidden="true" hidden></canvas>
      </div>
    </div>
    <nav class="topics" aria-label="Mathematical topics">
      ${topics.map(([name,path,target]) => {
        const content = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="${path}"/></svg>${name}`;
        return target.startsWith('#/') ? `<a href="${target}">${content}</a>` :
          `<button type="button" data-focus="${target}">${content}</button>`;
      }).join('')}
    </nav>
  </section>
  <section id="latent-explorer" class="explorer" tabindex="-1" aria-labelledby="digits-title"></section>
  <section id="journal-teaser" class="home-journal" aria-labelledby="journal-title">
    <div class="wrap">
      <header class="home-journal__head">
        <div>
          <span class="eyebrow">Journal</span>
          <h2 id="journal-title" class="h-display">Algorithms, up close.</h2>
          <p class="algorithm-intro">Twelve foundational ideas in machine learning.</p>
        </div>
        <a class="home-journal__link" href="#/journal">Open the journal
          <svg class="icon" aria-hidden="true"><use href="#up-right"/></svg>
        </a>
      </header>
      <div class="algorithm-browser"><nav class="home-journal__list" aria-label="Algorithms"></nav><aside class="algorithm-preview" id="algorithm-preview" aria-live="polite"></aside></div>
    </div>
  </section>`;
  renderJournal(view.querySelector('#journal-teaser'));
  const stopExplorer = explorer(view.querySelector('#latent-explorer'));
  const stopLandscape = landscape(view.querySelector('#loss-landscape'));
  for (const button of view.querySelectorAll('[data-focus]')) {
    button.onclick = () => {
      const target = view.querySelector(button.dataset.focus);
      target.focus({preventScroll:true});
      target.scrollIntoView({behavior: LS.reduced ? 'instant' : 'smooth',
        block: target.id === 'latent-explorer' ? 'start' : 'nearest'});
    };
  }
  return () => { stopLandscape(); stopExplorer(); };
}
