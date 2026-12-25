/* LATENTSPACE — animated card thumbnails (ported verbatim from v1) */
(function(){ const LS = window.LS = window.LS || {};

      function drawCardThumbnail(canvas, type, t) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const w = canvas.width, h = canvas.height;
        ctx.fillStyle = getComputedStyle(canvas).backgroundColor;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(78,90,85, 0.16)';
        ctx.lineWidth = 1;
        for (let x = 32; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 32; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

        if (type === 'lilies') {
          const cx = w * 0.5, cy = h * 0.45;
          ctx.strokeStyle = '#7CC9A4'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx, h - 10); ctx.quadraticCurveTo(cx - 18, h * 0.72, cx, cy); ctx.stroke();
          for (let p = 0; p < 6; p++) {
            const ang = (p / 6) * Math.PI * 2 + Math.sin(t) * 0.15;
            for (let s = 0; s < 26; s++) {
              const u = s / 25, r = u * 54, spread = Math.sin(u * Math.PI) * 13;
              const px = cx + Math.cos(ang) * r + Math.cos(ang + 1.57) * Math.sin(s * 1.7) * spread;
              const py = cy + Math.sin(ang) * r * 0.78 + Math.sin(ang + 1.57) * Math.sin(s * 1.7) * spread;
              ctx.fillStyle = u > 0.62 ? '#EDEDEA' : u > 0.25 ? '#B57FBB' : '#7CC9A4';
              ctx.fillRect(px, py, 2.2, 2.2);
            }
          }
        } else if (type === 'falls') {
          ctx.fillStyle = '#181E1A'; ctx.fillRect(0, 12, w * 0.36, h - 12); ctx.fillRect(w * 0.64, 8, w * 0.36, h - 8);
          ctx.font = '600 9px "IBM Plex Mono", monospace';
          const ramp = '.:-=+*#%@';
          for (let y = 16; y < h - 12; y += 10) {
            for (let x = w * 0.37; x < w * 0.63; x += 8) {
              const v = 0.5 + 0.5 * Math.sin(x * 0.25 + Math.cos((y - t * 48) * 0.08) * 2);
              ctx.fillStyle = y > h * 0.72 ? '#7CC9A4' : v > 0.6 ? '#EDEDEA' : '#68AB8A';
              ctx.fillText(ramp[Math.floor(v * 8)], x, y);
            }
          }
          const sway = Math.sin(t * 1.6) * 4;
          ctx.fillStyle = '#EDEDEA';
          ctx.beginPath(); ctx.arc(w * 0.22 + sway, h * 0.54, 24, 0, Math.PI * 2); ctx.arc(w * 0.16 + sway * 0.8, h * 0.60, 16, 0, Math.PI * 2); ctx.fill();
        } else if (type === 'turing') {
          for (let y = 16; y < h - 16; y += 6) {
            for (let x = 16; x < w - 16; x += 6) {
              const nx = (x - w / 2) * 0.045, ny = (y - h / 2) * 0.045;
              const v = Math.sin(nx * 2.1 + Math.cos(ny * 2.4 + t * 0.7)) + Math.cos(ny * 2.2 - Math.sin(nx * 2.0 - t * 0.6));
              if (v > 0.75) { ctx.fillStyle = '#EDEDEA'; ctx.fillRect(x, y, 4.5, 4.5); }
              else if (v > 0.38) { ctx.fillStyle = '#7CC9A4'; ctx.fillRect(x, y, 3.5, 3.5); }
            }
          }
        } else if (type === 'neuron') {
          const lx = [w * 0.2, w * 0.5, w * 0.8], ly = [[45, 90, 135], [32, 68, 104, 140], [60, 115]];
          for (let l = 0; l < 2; l++) {
            ly[l].forEach((y1, i) => ly[l + 1].forEach((y2, j) => {
              ctx.strokeStyle = (i + j) % 2 === 0 ? 'rgba(107,163,139,0.45)' : 'rgba(158,111,163,0.35)';
              ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(lx[l], y1); ctx.lineTo(lx[l + 1], y2); ctx.stroke();
              const p = (t * 0.5 + (i * 0.2 + j * 0.17)) % 1;
              ctx.fillStyle = '#EDEDEA'; ctx.beginPath(); ctx.arc(lx[l] + (lx[l + 1] - lx[l]) * p, y1 + (y2 - y1) * p, 2.2, 0, Math.PI * 2); ctx.fill();
            }));
          }
          ly.forEach((arr, l) => arr.forEach((y) => {
            ctx.fillStyle = '#1A1F1D'; ctx.strokeStyle = l === 2 ? '#7CC9A4' : '#EDEDEA'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(lx[l], y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }));
        } else if (type === 'ml4') {
          const slope = 0.45 + Math.sin(t * 0.9) * 0.12;
          ctx.strokeStyle = 'rgba(107,163,139,0.18)'; ctx.lineWidth = 28;
          ctx.beginPath(); ctx.moveTo(24, h - 36); ctx.lineTo(w - 24, 36 + Math.sin(t) * 12); ctx.stroke();
          ctx.strokeStyle = '#7CC9A4'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(24, h - 36); ctx.lineTo(w - 24, 36 + Math.sin(t) * 12); ctx.stroke();
          for (let i = 0; i < 14; i++) {
            const px = 34 + (i / 13) * (w - 68), py = h - 40 - (i / 13) * (h - 80) + Math.sin(i * 2.7) * 20 * slope;
            ctx.fillStyle = i % 2 === 0 ? '#EDEDEA' : '#B57FBB';
            ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill();
          }
        } else if (type === 'transformer') {
          const pts = [[70, 44], [180, 44], [270, 44], [70, 96], [180, 96], [270, 96], [125, 144], [225, 144]];
          ctx.strokeStyle = 'rgba(107,163,139,0.45)'; ctx.lineWidth = 1.6;
          for (let i = 0; i < pts.length - 1; i++) { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke(); }
          const active = Math.floor(t * 1.4) % pts.length;
          pts.forEach(([x, y], i) => {
            ctx.fillStyle = i === active ? '#7CC9A4' : '#1A1F1D'; ctx.strokeStyle = i === active ? '#7CC9A4' : '#4E5A55';
            ctx.fillRect(x - 28, y - 13, 56, 26); ctx.strokeRect(x - 28, y - 13, 56, 26);
            ctx.fillStyle = i === active ? '#0A0D0C' : '#EDEDEA'; ctx.font = '600 10px "IBM Plex Mono", monospace';
            ctx.textAlign = 'center'; ctx.fillText(`0${i + 1}`, x, y + 3.5);
          });
        } else if (type === 'planet') {
          const cx = w * 0.5, cy = h * 0.5, ramp = ' .:-=+*#%@';
          ctx.font = '600 9px "IBM Plex Mono", monospace';
          for (let i = 0; i < 120; i++) {
            const a = (i / 120) * Math.PI * 2 + t * 0.6;
            const rx = Math.cos(a) * 66, rz = Math.sin(a) * 66;
            const py = cy + rz * 0.28 + Math.sin(a * 2) * 4;
            ctx.fillStyle = rz > 0 ? '#7CC9A4' : '#4E5A55';
            ctx.fillText(ramp[rz > 0 ? 7 : 3], cx + rx, py);
          }
          for (let y = -28; y <= 28; y += 7) {
            const hw = Math.sqrt(Math.max(0, 28 * 28 - y * y));
            for (let x = -hw; x <= hw; x += 7) {
              const lum = Math.max(0.15, Math.min(1, 0.55 + (x * Math.cos(t) - y * 0.3) / 60));
              ctx.fillStyle = lum > 0.7 ? '#EDEDEA' : '#B4E6CF';
              ctx.fillText(ramp[Math.floor(lum * 8)], cx + x, cy + y);
            }
          }
        } else if (type === 'shuffle') {
          const cols = ['#7CC9A4', '#EDEDEA', '#B57FBB', '#C3A0C7', '#8FB3A5'];
          for (let row = 0; row < 2; row++) {
            const y = row === 0 ? 64 : 124;
            ctx.fillStyle = '#B4B9B6'; ctx.font = '600 10px "IBM Plex Mono", monospace'; ctx.textAlign = 'left';
            ctx.fillText(row === 0 ? 'PURE RANDOM (CLUMPED)' : 'DITHERED SHUFFLE (BALANCED)', 24, y - 16);
            for (let i = 0; i < 16; i++) {
              const ci = row === 0 ? (i < 4 ? 2 : (i * 3) % 5) : (i + Math.floor(t * 0.5)) % 5;
              ctx.fillStyle = cols[ci];
              ctx.beginPath(); ctx.arc(28 + i * 19, y, 5.5, 0, Math.PI * 2); ctx.fill();
            }
          }
        } else if (type === 'jelly') {
          const cx = w * 0.5, cy = h * 0.36, pulse = 0.82 + 0.18 * Math.sin(t * 2.2);
          ctx.font = '600 9px "IBM Plex Mono", monospace';
          for (let a = -Math.PI; a <= 0; a += 0.14) {
            const px = cx + Math.cos(a) * 44 * pulse, py = cy + Math.sin(a) * 30 * pulse;
            ctx.fillStyle = '#7CC9A4'; ctx.fillText('#', px, py);
          }
          for (let s = 0; s < 6; s++) {
            const ax = cx + (s - 2.5) * 12;
            for (let dy = 6; dy < 90; dy += 9) {
              const sx = Math.sin(dy * 0.12 - t * 3.2 + s) * (4 + dy * 0.08);
              ctx.fillStyle = dy < 45 ? '#B4E6CF' : '#68AB8A';
              ctx.fillText(dy < 45 ? '*' : ':', ax + sx, cy + dy);
            }
          }
        } else if (type === 'softmax') {
          const labels = ['dark', 'quiet', 'clear', 'loud'], logits = [4.2, 2.7, 1.9, 1.1];
          const temp = 0.85 + 0.25 * Math.sin(t * 1.4);
          const exps = logits.map((z) => Math.exp((z - logits[0]) / temp));
          const sum = exps.reduce((a, b) => a + b, 0);
          const probs = exps.map((e) => e / sum);
          const pcts = probs.map((p) => Math.round(p * 100));
          pcts[0] += 100 - pcts.reduce((a, b) => a + b, 0);
          probs.forEach((p, i) => {
            const by = 38 + i * 32;
            ctx.fillStyle = '#EDEDEA'; ctx.font = '600 10px "IBM Plex Mono", monospace'; ctx.textAlign = 'left';
            ctx.fillText(labels[i], 24, by + 12);
            ctx.fillStyle = '#1A1F1D'; ctx.fillRect(78, by, 210, 16);
            ctx.fillStyle = i === 0 ? '#7CC9A4' : '#4E5A55'; ctx.fillRect(78, by, Math.max(6, p * 210), 16);
            ctx.fillStyle = '#B4B9B6'; ctx.fillText(`${pcts[i]}%`, 296, by + 12);
          });
        }
      }
      let frame, time = 0, last = 0;
      const visible = new Set();
      function tick(now) {
        if (now - last >= 60) {
          last = now;
          time += .05;
          visible.forEach(c => drawCardThumbnail(c, c.dataset.type, time));
        }
        frame = requestAnimationFrame(tick);
      }
      function schedule() {
        cancelAnimationFrame(frame);
        if (visible.size && !LS.reduced && !document.hidden) frame = requestAnimationFrame(tick);
      }
      const observer = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting && e.target.isConnected) visible.add(e.target);
          else visible.delete(e.target);
        }
        schedule();
      });
      document.addEventListener('visibilitychange', schedule);
      LS.mq.reduce.addEventListener('change',schedule);
      LS.thumbs = {
        add(canvas,type) { drawCardThumbnail(canvas,type,time); observer.observe(canvas); },
        clear() { observer.disconnect(); visible.clear(); schedule(); }
      };
})();
