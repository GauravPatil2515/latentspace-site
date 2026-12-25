export function inspector(box, { labels, ids }, positions) {
  const probe = box.querySelector('.probe');
  const thumb = probe.querySelector('canvas'), leader = probe.querySelector('span');
  const ctx = thumb.getContext('2d');
  const status = box.querySelector('[role=status]');
  const sheets = new Map();
  let current = -1;
  function place(w, h) {
    if (current < 0) return;
    const x = positions[current*3], y = positions[current*3+1];
    probe.hidden = x < 0 || x > w || y < 0 || y > h;
    const offset = Math.min(w*.18, 94);
    const dx = x + offset + 38 < w ? offset : -offset;
    const dy = y > offset+38 ? -offset : offset;
    probe.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    leader.style.width = Math.hypot(dx,dy) + 'px';
    leader.style.transform = 'rotate(' + Math.atan2(dy,dx) + 'rad)';
    thumb.style.left = dx + 'px';
    thumb.style.top = dy + 'px';
  }
  function select(index) {
    if (index === current) return;
    current = index;
    probe.hidden = index < 0;
    if (index < 0) { status.textContent = 'Selection cleared'; return; }
    status.textContent = 'Digit ' + labels[index] + ', MNIST training sample ' + ids[index];
    place(box.clientWidth, box.clientHeight);
    ctx.clearRect(0,0,112,112);
    const sheet = Math.floor(index/1600);
    if (!sheets.has(sheet)) {
      const img = new Image();
      img.src = 'data/embeddings/digits-' + sheet + '.webp';
      sheets.set(sheet, img.decode().then(() => img));
    }
    sheets.get(sheet).then(img => {
      if (current !== index || !box.isConnected) return;
      ctx.drawImage(img, index%40*28, Math.floor(index/40)%40*28, 28,28, 0,0,112,112);
    }).catch(() => {
      if (index === current) {
        thumb.hidden = leader.hidden = true;
        LS.toast('Digit ' + labels[index] + ' · image unavailable');
      }
      sheets.delete(sheet);
    });
    thumb.hidden = leader.hidden = false;
  }
  return { select, place, index: () => current };
}
