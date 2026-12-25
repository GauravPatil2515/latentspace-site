// Dedicated page for the Mitchell definition of machine learning (#/quote),
// plus two related definitions and the E / T / P breakdown, each linked to a lab.
export function quote(view) {
  LS.pageTitle = 'A definition of learning';
  LS.pageMeta = { description: 'Tom Mitchell\'s definition of machine learning, and how experience, tasks and performance map onto the labs.' };
  view.innerHTML = `
    <section class="section quote-page">
      <div class="wrap">
        <p class="eyebrow">Definition</p>
        <figure class="quote-page__figure">
          <blockquote class="quote-page__text">
            <p>&ldquo;A computer program is said to learn from experience E with respect to some class of tasks T and performance measure P, if its performance at tasks in T, as measured by P, improves with experience E.&rdquo;</p>
          </blockquote>
          <figcaption class="quote-page__cite">Tom M. Mitchell, <em>Machine Learning</em> (1997)</figcaption>
        </figure>

        <div class="quote-page__epT" role="list">
          <a class="quote-page__card" role="listitem" href="#/lab/neuron">
            <span class="quote-page__letter">E</span>
            <strong>Experience</strong>
            <span>The training data the program sees. Try it in the perceptron lab.</span>
          </a>
          <a class="quote-page__card" role="listitem" href="#/lab/ml">
            <span class="quote-page__letter">T</span>
            <strong>Tasks</strong>
            <span>The job being done, such as classifying or predicting. See classical ML.</span>
          </a>
          <a class="quote-page__card" role="listitem" href="#/optimizers">
            <span class="quote-page__letter">P</span>
            <strong>Performance</strong>
            <span>The measure of how well it does, such as loss. Compare optimizers on a loss surface.</span>
          </a>
        </div>

        <div class="quote-page__defs">
          <p class="eyebrow">Related definitions</p>
          <dl class="quote-page__list">
            <div>
              <dt>Machine learning <span class="quote-page__tag">Paraphrase</span></dt>
              <dd>
                <p>The field of study that gives computers the ability to learn without being explicitly programmed.</p>
                <small>After Arthur Samuel, &ldquo;Some Studies in Machine Learning Using the Game of Checkers&rdquo; (1959). Paraphrased, not a verbatim quote. <a href="#/lab/ml">Classical ML lab</a></small>
              </dd>
            </div>
            <div>
              <dt>Representation learning <span class="quote-page__tag">Paraphrase</span></dt>
              <dd>
                <p>Learning representations of the data that make it easier to extract useful information when building classifiers or other predictors.</p>
                <small>After Goodfellow, Bengio &amp; Courville, <em>Deep Learning</em> (2016), ch. 15. Paraphrased. <a href="#/autoencoder">Autoencoder lab</a></small>
              </dd>
            </div>
          </dl>
        </div>

        <p class="quote-page__back"><a href="#/">Back to the latent space</a></p>
      </div>
    </section>`;
}
