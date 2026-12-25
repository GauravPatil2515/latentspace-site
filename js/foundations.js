(function () {
  const LS = window.LS;
  const MODEL_GRAPHS = {
    linreg: `<g fill="none">
      <line x1="28" y1="130" x2="218" y2="130" stroke="#59665A" stroke-opacity=".55" stroke-width="1"/>
      <line x1="28" y1="26" x2="28" y2="130" stroke="#59665A" stroke-opacity=".55" stroke-width="1"/>
      <line x1="48" y1="108" x2="48" y2="114" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="80" y1="84" x2="80" y2="98" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="112" y1="90" x2="112" y2="82" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="146" y1="56" x2="146" y2="66" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="176" y1="62" x2="176" y2="51" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="202" y1="32" x2="202" y2="39" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="36" y1="120" x2="212" y2="34" stroke="#7CFF9B" stroke-width="2" stroke-linecap="round"/>
      <g fill="#F1EBDD">
        <circle cx="48" cy="108" r="3.2"/><circle cx="64" cy="106" r="3.2"/><circle cx="80" cy="84" r="3.2"/>
        <circle cx="96" cy="91" r="3.2"/><circle cx="112" cy="90" r="3.2"/><circle cx="130" cy="73" r="3.2"/>
        <circle cx="146" cy="56" r="3.2"/><circle cx="162" cy="60" r="3.2"/><circle cx="176" cy="62" r="3.2"/>
        <circle cx="192" cy="44" r="3.2"/><circle cx="202" cy="32" r="3.2"/>
      </g>
    </g>`,
    logreg: `<g fill="none">
      <line x1="28" y1="130" x2="216" y2="130" stroke="#59665A" stroke-opacity=".55" stroke-width="1"/>
      <line x1="28" y1="78" x2="216" y2="78" stroke="#59665A" stroke-dasharray="3 4" stroke-opacity=".65"/>
      <path d="M30 122 C86 122, 102 118, 120 78 C138 38, 154 34, 214 34" stroke="#7CFF9B" stroke-width="2.2" stroke-linecap="round"/>
      <g fill="#E56B7A">
        <circle cx="44" cy="122" r="3.2"/><circle cx="62" cy="120" r="3.2"/><circle cx="78" cy="123" r="3.2"/><circle cx="94" cy="118" r="3.2"/>
      </g>
      <g fill="#7CFF9B">
        <circle cx="148" cy="36" r="3.2"/><circle cx="166" cy="34" r="3.2"/><circle cx="184" cy="35" r="3.2"/><circle cx="204" cy="34" r="3.2"/>
      </g>
      <circle cx="120" cy="78" r="4.2" fill="#F1EBDD" stroke="#0C0F0D" stroke-width="1.5"/>
    </g>`,
    knn: `<g fill="none">
      <circle cx="122" cy="80" r="44" fill="rgba(124,255,155,.07)" stroke="#7CFF9B" stroke-dasharray="4 3" stroke-width="1.3"/>
      <line x1="122" y1="80" x2="96" y2="62" stroke="#7CFF9B" stroke-opacity=".65" stroke-width="1.2"/>
      <line x1="122" y1="80" x2="146" y2="64" stroke="#7CFF9B" stroke-opacity=".65" stroke-width="1.2"/>
      <line x1="122" y1="80" x2="112" y2="108" stroke="#E56B7A" stroke-opacity=".65" stroke-width="1.2"/>
      <g fill="#7CFF9B">
        <circle cx="96" cy="62" r="3.8"/><circle cx="146" cy="64" r="3.8"/><circle cx="66" cy="48" r="3"/><circle cx="174" cy="44" r="3"/><circle cx="188" cy="72" r="3"/>
      </g>
      <g fill="#E56B7A">
        <circle cx="112" cy="108" r="3.8"/><circle cx="62" cy="112" r="3"/><circle cx="168" cy="118" r="3"/><circle cx="142" cy="128" r="3"/>
      </g>
      <circle cx="122" cy="80" r="4.8" fill="#F1EBDD" stroke="#7CFF9B" stroke-width="1.6"/>
    </g>`,
    tree: `<g fill="none" stroke-linecap="round">
      <path d="M120 34 L76 74 M120 34 L164 74 M76 74 L52 118 M76 74 L100 118 M164 74 L140 118 M164 74 L188 118" stroke="#59665A" stroke-width="1.4"/>
      <circle cx="120" cy="34" r="7" fill="#0C0F0D" stroke="#F1EBDD" stroke-width="1.6"/>
      <circle cx="76" cy="74" r="6" fill="#0C0F0D" stroke="#7CFF9B" stroke-width="1.6"/>
      <circle cx="164" cy="74" r="6" fill="#0C0F0D" stroke="#E8A442" stroke-width="1.6"/>
      <circle cx="52" cy="118" r="5" fill="#7CFF9B"/><circle cx="100" cy="118" r="5" fill="#E56B7A"/>
      <circle cx="140" cy="118" r="5" fill="#7CFF9B"/><circle cx="188" cy="118" r="5" fill="#E8A442"/>
    </g>`,
    kmeans: `<g fill="none">
      <circle cx="72" cy="58" r="30" stroke="#7CFF9B" stroke-opacity=".28" stroke-dasharray="3 3"/>
      <circle cx="166" cy="56" r="28" stroke="#E8A442" stroke-opacity=".28" stroke-dasharray="3 3"/>
      <circle cx="122" cy="114" r="28" stroke="#E56B7A" stroke-opacity=".28" stroke-dasharray="3 3"/>
      <g fill="#7CFF9B"><circle cx="58" cy="52" r="2.8"/><circle cx="82" cy="46" r="2.8"/><circle cx="64" cy="72" r="2.8"/><circle cx="86" cy="66" r="2.8"/></g>
      <g fill="#E8A442"><circle cx="154" cy="48" r="2.8"/><circle cx="178" cy="46" r="2.8"/><circle cx="156" cy="68" r="2.8"/><circle cx="176" cy="64" r="2.8"/></g>
      <g fill="#E56B7A"><circle cx="108" cy="108" r="2.8"/><circle cx="134" cy="106" r="2.8"/><circle cx="114" cy="126" r="2.8"/><circle cx="136" cy="124" r="2.8"/></g>
      <g stroke="#F1EBDD" stroke-width="1.8" stroke-linecap="round">
        <path d="M68 54l8 8m0-8l-8 8"/><path d="M162 52l8 8m0-8l-8 8"/><path d="M118 110l8 8m0-8l-8 8"/>
      </g>
    </g>`,
    svm: `<g fill="none">
      <line x1="42" y1="128" x2="198" y2="30" stroke="#7CFF9B" stroke-width="2"/>
      <line x1="26" y1="108" x2="182" y2="10" stroke="#59665A" stroke-dasharray="4 3" stroke-width="1.2"/>
      <line x1="58" y1="148" x2="214" y2="50" stroke="#59665A" stroke-dasharray="4 3" stroke-width="1.2"/>
      <g fill="#E8A442"><circle cx="54" cy="56" r="3.2"/><circle cx="76" cy="42" r="3.2"/><circle cx="96" cy="64" r="3.6"/><circle cx="46" cy="84" r="3.2"/></g>
      <g fill="#7CFF9B"><circle cx="144" cy="94" r="3.6"/><circle cx="174" cy="84" r="3.2"/><circle cx="158" cy="118" r="3.2"/><circle cx="192" cy="108" r="3.2"/></g>
      <circle cx="96" cy="64" r="6.5" stroke="#F1EBDD" stroke-width="1.3"/>
      <circle cx="144" cy="94" r="6.5" stroke="#F1EBDD" stroke-width="1.3"/>
    </g>`,
    mlp: `<g fill="none">
      <g stroke="#BFC4BD" stroke-opacity=".35" stroke-width=".9">
        <path d="M52 46L96 34M52 46L96 64M52 46L96 94M52 46L96 124M52 78L96 34M52 78L96 64M52 78L96 94M52 78L96 124M52 110L96 34M52 110L96 64M52 110L96 94M52 110L96 124"/>
        <path d="M96 34L144 34M96 34L144 64M96 34L144 94M96 34L144 124M96 64L144 34M96 64L144 64M96 64L144 94M96 64L144 124M96 94L144 34M96 94L144 64M96 94L144 94M96 94L144 124M96 124L144 34M96 124L144 64M96 124L144 94M96 124L144 124"/>
        <path d="M144 34L190 62M144 64L190 62M144 94L190 62M144 124L190 62M144 34L190 96M144 64L190 96M144 94L190 96M144 124L190 96"/>
      </g>
      <g fill="#F1EBDD">
        <circle cx="52" cy="46" r="4"/><circle cx="52" cy="78" r="4"/><circle cx="52" cy="110" r="4"/>
        <circle cx="96" cy="34" r="4"/><circle cx="96" cy="64" r="4"/><circle cx="96" cy="94" r="4"/><circle cx="96" cy="124" r="4"/>
        <circle cx="144" cy="34" r="4"/><circle cx="144" cy="64" r="4"/><circle cx="144" cy="94" r="4"/><circle cx="144" cy="124" r="4"/>
      </g>
      <circle cx="190" cy="62" r="4.5" fill="#7CFF9B"/><circle cx="190" cy="96" r="4.5" fill="#7CFF9B"/>
    </g>`,
    attn: `<g fill="none">
      <path d="M48 112 Q84 36 120 112" stroke="#7CFF9B" stroke-width="2" stroke-opacity=".9"/>
      <path d="M48 112 Q102 22 156 112" stroke="#7CFF9B" stroke-width="1.3" stroke-opacity=".5"/>
      <path d="M84 112 Q120 44 156 112" stroke="#E8A442" stroke-width="1.8" stroke-opacity=".8"/>
      <path d="M120 112 Q156 48 192 112" stroke="#7CFF9B" stroke-width="2.2" stroke-opacity=".95"/>
      <path d="M84 112 Q138 30 192 112" stroke="#BFC4BD" stroke-width="1" stroke-opacity=".35"/>
      <g fill="#0C0F0D" stroke="#F1EBDD" stroke-width="1.5">
        <rect x="40" y="112" width="16" height="12" rx="3"/><rect x="76" y="112" width="16" height="12" rx="3"/>
        <rect x="112" y="112" width="16" height="12" rx="3"/><rect x="148" y="112" width="16" height="12" rx="3"/>
        <rect x="184" y="112" width="16" height="12" rx="3"/>
      </g>
      <circle cx="120" cy="118" r="2.2" fill="#7CFF9B"/>
      <circle cx="192" cy="118" r="2.2" fill="#7CFF9B"/>
    </g>`,
  };

  window.initModelPreview = function (idx) {
    if (!idx || LS.reduced || LS.touch || LS.mobile) return null;
    const box = document.createElement('div');
    box.className = 'idx-preview';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<span class="idx-preview__tag"></span><svg viewBox="0 0 240 156"></svg>';
    document.body.appendChild(box);
    const tagEl = box.firstChild, svgEl = box.lastChild;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, on = false;

    function tick() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      box.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      raf = on ? requestAnimationFrame(tick) : 0;
    }
    function place(e) {
      const w = 244, h = 158, ir = idx.getBoundingClientRect();
      tx = Math.min(innerWidth - w - 20, Math.max(e.clientX + 36, ir.right - w - 20));
      ty = Math.min(innerHeight - h - 16, Math.max(16, e.clientY - h * 0.55));
      if (!on) { cx = tx; cy = ty; }
    }
    function show(row, e) {
      const g = MODEL_GRAPHS[row.dataset.graph];
      if (!g) return;
      tagEl.textContent = row.dataset.tag || '';
      svgEl.innerHTML = g;
      if (e) place(e);
      if (!on) { on = true; box.classList.add('is-on'); if (!raf) raf = requestAnimationFrame(tick); }
    }
    function hide() { on = false; box.classList.remove('is-on'); }

    const onMove = (e) => { const r = e.target.closest('.idx__row'); if (r) show(r, e); };
    const onOver = (e) => { const r = e.target.closest('.idx__row'); if (r) show(r, e); };
    idx.addEventListener('pointermove', onMove, { passive: true });
    idx.addEventListener('pointerover', onOver, { passive: true });
    idx.addEventListener('pointerleave', hide);
    addEventListener('scroll', hide, { passive: true });
    return () => {
      hide();
      if (raf) cancelAnimationFrame(raf);
      idx.removeEventListener('pointermove', onMove);
      idx.removeEventListener('pointerover', onOver);
      idx.removeEventListener('pointerleave', hide);
      removeEventListener('scroll', hide);
      box.remove();
    };
  }

})();
