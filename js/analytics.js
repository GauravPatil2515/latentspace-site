// Cookieless usage analytics via Vercel Web Analytics.
// Loads Vercel's insights script (served from the deployed site) and records
// every click on links and buttons plus route changes as custom events.
// No input values, form contents or personal data are sent.
(function () {
  'use strict';

  // Queue stub so calls made before the script loads are not lost.
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

  // The insights script only exists on Vercel deployments; skip it locally.
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (!local) {
    var script = document.createElement('script');
    script.defer = true;
    script.src = '/_vercel/insights/script.js';
    document.head.appendChild(script);
  }

  // Umami (open source, cookieless). Inert until UMAMI_WEBSITE_ID is set to the
  // website ID from your Umami dashboard; then the script loads and every event
  // is mirrored to it. Set UMAMI_SRC to your own host if self-hosting.
  var UMAMI_WEBSITE_ID = 'dccfbff3-993b-4ae3-b686-c1e3886e4db5';
  var UMAMI_SRC = 'https://cloud.umami.is/script.js';
  if (UMAMI_WEBSITE_ID && !local) {
    var umami = document.createElement('script');
    umami.defer = true;
    umami.src = UMAMI_SRC;
    umami.setAttribute('data-website-id', UMAMI_WEBSITE_ID);
    document.head.appendChild(umami);
  }

  function emit(name, data) {
    window.va('event', { name: name, data: data });
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(name, data);
    }
  }

  var MAX_LABEL = 60;

  function cleanLabel(el) {
    var text = el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '';
    return text.replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL);
  }

  function sectionOf(el) {
    var node = el.closest('section, header, footer, nav, main');
    return node ? (node.id || node.tagName.toLowerCase()) : 'none';
  }

  function describe(el) {
    var tag = el.tagName.toLowerCase();
    var data = {
      element: tag,
      label: cleanLabel(el),
      section: sectionOf(el),
      route: location.hash || '#/'
    };
    if (el.tagName === 'A') {
      var href = el.getAttribute('href') || '';
      data.href = href.slice(0, 120);
      data.external = /^https?:\/\//.test(href) && el.host !== location.host ? 'yes' : 'no';
    }
    if (el.dataset && el.dataset.focus) data.target = el.dataset.focus;
    return data;
  }

  var INTERACTIVE = 'a, button, summary, [role="button"], [data-focus], [data-track]';

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;
    var el = target.closest(INTERACTIVE);
    if (!el) return;
    emit('click', describe(el));
  }, true);

  var lastRoute = null;
  function trackRoute() {
    var route = location.hash || '#/';
    if (route === lastRoute) return;
    lastRoute = route;
    emit('route', { route: route });
  }
  window.addEventListener('hashchange', trackRoute);
  trackRoute();
})();
