import { explorer } from '../explorer/scene.js';
import { landscape } from './scene.js';

const topics = [
  ['Gradient Descent','M2 24 14 5l12 19Z','#rate'],
  ['Neural Networks','M4 4h20v20H4Z','#/lab/neuron'],
  ['Loss Landscapes','M25 14a11 11 0 1 1-22 0 11 11 0 1 1 22 0','#surface'],
  ['Representation','M14 1 27 14 14 27 1 14Z','#latent-explorer'],
  ['Generative Models','M8 4h12l6 10-6 10H8L2 14Z','#/lab/transformer']
];

export function home(view) {
  view.innerHTML = `<section id="loss-landscape" aria-labelledby="headline">
    <div class="composition">
      <div class="statement">
        <h1 id="headline">The shape of<br>machine<br>learning.</h1>
        <p>Interactive experiments in machine<br> learning, mathematics and code art.</p>
      </div>
      <a class="explore" href="#/archive">Explore experiments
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
  <section id="latent-explorer" class="explorer" tabindex="-1" aria-labelledby="digits-title"></section>`;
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
