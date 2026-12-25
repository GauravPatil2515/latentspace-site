// Dedicated page for the Mitchell definition of machine learning (#/quote).
export function quote(view) {
  LS.pageTitle = 'A definition of learning';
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
        <p class="quote-page__back"><a href="#/">Back to the latent space</a></p>
      </div>
    </section>`;
}
