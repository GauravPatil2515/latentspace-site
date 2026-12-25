export function mountDownload(container) {
  const preview = location.protocol === 'http:' && ['localhost','127.0.0.1'].includes(location.hostname)
    && ['4173','8714'].includes(location.port);
  const endpoint = preview ? 'http://' + location.hostname + ':8715/api/book' : '/api/book';
  let objectURL;
  function clear() {
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = null;
  }
  container.innerHTML = `<form id="download" method="post" action="/api/book">
<div class="book-request"><label for="email">Enter your email to read or download the free ebook</label>
<div class="fields"><input id="email" required type="email" autocomplete="email" name="email" maxlength="254" placeholder="you@example.com" aria-describedby="notice">
<input hidden tabindex="-1" autocomplete="off" name="website">
<button>Get the ebook <span>→</span></button></div>
<p id="notice">LatentSpace saves your email to record your request. This won’t sign you up for a newsletter.</p></div>
<p role="status" id="status"></p>
<div class="book-actions" hidden>
  <a target="_blank" rel="noopener" aria-label="Read the ebook in a new tab">Read online ↗</a>
  <a download="LatentSpace-ML-Roadmap-2027.pdf">Download PDF ↓</a>
</div>
</form>`;
  const form = container.querySelector('form');
  const statusLine = form.querySelector('[role=status]');
  const button = form.querySelector('button');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (objectURL || button.disabled) return;
    button.disabled = true;
    statusLine.textContent = 'Preparing your PDF…';
    try {
      if (!container.isConnected) return;
      const response = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.timeout(30000)
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) {
        if (['localhost','127.0.0.1'].includes(location.hostname) &&
            [404,405,501].includes(response.status)) {
          const local = document.createElement('a');
          local.href = 'http://127.0.0.1:8715/book/';
          local.textContent = 'Open the download page';
          statusLine.replaceChildren('This preview cannot process downloads. Start npm run dev, then ',local,'.');
          return;
        }
        const result = await response.json().catch(()=>({}));
        statusLine.textContent = result.error || 'Download unavailable. Please try again later.';
        return;
      }
      const pdf = await response.blob();
      if (!container.isConnected) return;
      objectURL = URL.createObjectURL(pdf);
      const actions = form.querySelector('.book-actions');
      for (const link of actions.querySelectorAll('a')) link.href = objectURL;
      form.reset();
      form.querySelector('.book-request').hidden = true;
      statusLine.textContent = 'Your ebook is ready. Choose how to read it.';
      actions.hidden = false;
      actions.querySelector('a').focus({preventScroll:true});
    } catch {
      statusLine.textContent = 'Couldn’t reach the download service. Check your connection and try again.';
    } finally {
      button.disabled = false;
    }
  });
  return clear;
}
