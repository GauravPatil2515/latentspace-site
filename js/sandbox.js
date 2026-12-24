/* LATENTSPACE — reel sandboxes (ported from v1 modal; draw logic unchanged) */
(function(){ const LS = window.LS = window.LS || {};
      let activeModalExp = null, modalRaf = 0, modalT = 0, controlsEl = null;
      const sandboxState = {
        liliesAscii: false, fallsWind: 1.0, fallsAscii: true, mlAlgoIdx: 0, transformerStep: 0,
        softmaxTemp: 0.7, shuffleSeed: 1,
        digitGrid: [1,1,1,1,1, 0,0,0,1,0, 0,0,1,0,0, 0,1,0,0,0, 0,1,0,0,0],
        feed: 0.0545, kill: 0.062, brush: 2, rdW: 64, rdH: 48, rdU: new Float32Array(64 * 48), rdV: new Float32Array(64 * 48),
        rdU2: new Float32Array(64 * 48), rdV2: new Float32Array(64 * 48), rdPainting: false,
      };

      function resetTuringSandbox() {
        const { rdW, rdH, rdU, rdV } = sandboxState;
        rdU.fill(1.0); rdV.fill(0.0);
        for (let y = 0; y < rdH; y++) for (let x = 0; x < rdW; x++) {
          const d = Math.hypot(x - rdW / 2, y - rdH / 2);
          if (d < 6 || (Math.abs(d - 14) < 1.8 && (x + y) % 3 === 0)) {
            rdU[y * rdW + x] = 0.5; rdV[y * rdW + x] = 0.25 + ((x * 13 + y * 7) % 10) * 0.01;
          }
        }
      }
      resetTuringSandbox();

      function stepTuringSandbox(iters = 4) {
        const { rdW, rdH, rdU, rdV, rdU2, rdV2 } = sandboxState;
        const f = sandboxState.feed, k = sandboxState.kill;
        for (let step = 0; step < iters; step++) {
          for (let y = 0; y < rdH; y++) {
            const ym = (y - 1 + rdH) % rdH, yp = (y + 1) % rdH;
            for (let x = 0; x < rdW; x++) {
              const xm = (x - 1 + rdW) % rdW, xp = (x + 1) % rdW, idx = y * rdW + x;
              const u = rdU[idx], v = rdV[idx];
              const lapU = (rdU[y * rdW + xm] + rdU[y * rdW + xp] + rdU[ym * rdW + x] + rdU[yp * rdW + x]) * 0.2 + (rdU[ym * rdW + xm] + rdU[ym * rdW + xp] + rdU[yp * rdW + xm] + rdU[yp * rdW + xp]) * 0.05 - u;
              const lapV = (rdV[y * rdW + xm] + rdV[y * rdW + xp] + rdV[ym * rdW + x] + rdV[yp * rdW + x]) * 0.2 + (rdV[ym * rdW + xm] + rdV[ym * rdW + xp] + rdV[yp * rdW + xm] + rdV[yp * rdW + xp]) * 0.05 - v;
              const uvv = u * v * v;
              rdU2[idx] = Math.max(0, Math.min(1, u + (1.0 * lapU - uvv + f * (1 - u))));
              rdV2[idx] = Math.max(0, Math.min(1, v + (0.5 * lapV + uvv - (f + k) * v)));
            }
          }
          rdU.set(rdU2); rdV.set(rdV2);
        }
      }

      const TEMPLATES_5X5 = [
        [0,1,1,1,0, 1,0,0,0,1, 1,0,0,0,1, 1,0,0,0,1, 0,1,1,1,0],
        [0,0,1,0,0, 0,1,1,0,0, 0,0,1,0,0, 0,0,1,0,0, 0,1,1,1,0],
        [0,1,1,1,0, 0,0,0,1,0, 0,1,1,1,0, 0,1,0,0,0, 0,1,1,1,0],
        [1,1,1,1,0, 0,0,0,1,0, 0,1,1,1,0, 0,0,0,1,0, 1,1,1,1,0],
        [1,0,0,1,0, 1,0,0,1,0, 1,1,1,1,1, 0,0,0,1,0, 0,0,0,1,0],
        [1,1,1,1,0, 1,0,0,0,0, 1,1,1,0,0, 0,0,0,1,0, 1,1,1,0,0],
        [0,1,1,1,0, 1,0,0,0,0, 1,1,1,1,0, 1,0,0,1,0, 0,1,1,1,0],
        [1,1,1,1,1, 0,0,0,1,0, 0,0,1,0,0, 0,1,0,0,0, 0,1,0,0,0],
        [0,1,1,1,0, 1,0,0,0,1, 0,1,1,1,0, 1,0,0,0,1, 0,1,1,1,0],
        [0,1,1,1,0, 1,0,0,1,0, 0,1,1,1,0, 0,0,0,1,0, 0,1,1,0,0],
      ];

      let view = '', paused = false, speed = 1, turingSteps = 0;
  const argmax = (a) => a.reduce((b, v, i) => (v > a[b] ? i : b), 0);
  const TF_COORDS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [95 + (i % 4) * 150, 180 + Math.floor(i / 4) * 120]);
  const TREE_COLS = ['#A8CBA6', '#D6AE6C', '#F1EEE4'];
  // deterministic scatter: class follows the drawn splits, every 11th point is noise
  const TREE_POINTS = Array.from({ length: 36 }, (_, i) => {
    const x = 0.05 + ((i * 37) % 36) / 40, y = 0.08 + ((i * 17) % 36) / 42;
    const c = x < 0.46 ? 0 : y >= 0.5 ? 1 : 2;
    return [x, y, i % 11 === 5 ? (c + 1) % 3 : c];
  });

  function classifyDrawnDigit(vec) {
        const logits = TEMPLATES_5X5.map((tpl) => {
          let score = 0;
          for (let i = 0; i < 25; i++) score += (vec[i] ? 1 : -0.35) * (tpl[i] ? 1 : -0.35);
          return score * 0.65;
        });
        const m = Math.max(...logits), exps = logits.map((l) => Math.exp(l - m)), sum = exps.reduce((a, b) => a + b, 0);
        return exps.map((e) => e / sum);
      }

      const TRANSFORMER_NODES = [
        { name: '01 Tokenize', desc: 'Splits text into sub-word integer IDs ("thinking" -> [4812, 287]).' },
        { name: '02 Embed', desc: 'Maps each integer token ID to a high-dimensional semantic vector.' },
        { name: '03 RoPE', desc: 'Rotates vectors by token index so word order is preserved.' },
        { name: '04 Q · K · V', desc: 'Projects every token into Query, Key, and Value roles.' },
        { name: '05 Attention', desc: 'Scores token relevance via softmax((QKᵀ + M)/√dₖ)·V.' },
        { name: '06 MLP', desc: 'Processes per-token nonlinear features & stored factual associations.' },
        { name: '07 Residual', desc: 'Adds refined updates onto the residual stream across 80+ layers.' },
        { name: '08 Softmax', desc: 'Converts final logits into next-token probabilities.' },
      ];

      function renderModalSandboxFrame() {
        if (!activeModalExp || !modalCanvas) return;
        const canvas = modalCanvas, ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height, t = modalT, type = activeModalExp.sandboxType;
        ctx.fillStyle = '#0A1B15'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(77,106,92, 0.14)'; ctx.lineWidth = 1;
        for (let x = 40; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 40; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

        if (type === 'lilies') {
          const cx = w * 0.5, cy = h * 0.46;
          ctx.strokeStyle = '#A8CBA6'; ctx.lineWidth = 2.5;
          [-85, 0, 92].forEach((ox, idx) => {
            const sway = Math.sin(t * 1.4 + idx) * 14;
            ctx.beginPath(); ctx.moveTo(cx + ox * 0.35, h - 24);
            ctx.quadraticCurveTo(cx + ox * 0.7 + sway * 0.5, h * 0.72, cx + ox + sway, cy + (idx === 1 ? -40 : 12));
            ctx.stroke();
            const bx = cx + ox + sway, by = cy + (idx === 1 ? -40 : 12), ramp = '.:-=+*#%@';
            ctx.font = '700 10px "IBM Plex Mono", monospace';
            for (let p = 0; p < 6; p++) {
              const ang = (p / 6) * Math.PI * 2 + t * 0.18 + idx;
              for (let s = 0; s < 32; s++) {
                const u = s / 31, rad = u * (idx === 1 ? 82 : 64), sp = Math.sin(u * Math.PI) * 16;
                const px = bx + Math.cos(ang) * rad + Math.cos(ang + 1.57) * Math.sin(s * 1.9) * sp;
                const py = by + Math.sin(ang) * rad * 0.78 + Math.sin(ang + 1.57) * Math.sin(s * 1.9) * sp;
                ctx.fillStyle = u > 0.65 ? '#F1EEE4' : u > 0.25 ? '#D6AE6C' : '#A8CBA6';
                if (sandboxState.liliesAscii) ctx.fillText(ramp[Math.floor(u * 8)], px, py);
                else ctx.fillRect(px, py, 2.6, 2.6);
              }
            }
          });
        } else if (type === 'falls') {
          ctx.fillStyle = '#181E1A'; ctx.fillRect(0, 26, w * 0.35, h - 26);
          ctx.fillStyle = '#101514'; ctx.fillRect(w * 0.65, 18, w * 0.35, h - 18);
          const ramp = ' .:-=+*#%@'; ctx.font = '600 11px "IBM Plex Mono", monospace';
          for (let y = 26; y < h - 38; y += 12) for (let x = w * 0.36; x < w * 0.64; x += 10) {
            const v = 0.5 + 0.5 * Math.sin(x * 0.15 + Math.cos((y - t * 95) * 0.05) * 2.2);
            const mist = Math.exp(-Math.pow((y - (h - 76)) / 58, 2)), lum = Math.min(1, v * 0.72 + mist * 0.65);
            ctx.fillStyle = mist > 0.42 ? '#A8CBA6' : lum > 0.68 ? '#F1EEE4' : '#7FA888';
            if (sandboxState.fallsAscii) ctx.fillText(ramp[Math.floor(lum * 9)], x, y);
            else ctx.fillRect(x, y - 9, 9, 11);
          }
          ctx.fillStyle = '#2B2520'; ctx.fillRect(142, 265, 16, 130);
          const sway = Math.sin(t * 1.4) * 14 * sandboxState.fallsWind;
          [[150 + sway, 225, 52, '#F1EEE4'], [115 + sway * 0.8, 250, 38, '#C9CEC9'], [185 + sway * 0.85, 254, 40, '#DDE1DD']].forEach(([cx, cy, r, col]) => {
            ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          });
          ctx.fillStyle = '#B4E6CF';
          for (let i = 0; i < 45; i++) ctx.fillRect(((i * 53 + t * 38 * sandboxState.fallsWind) % w + w) % w, (i * 37 + t * 44) % h, 2.5, 2.5);
        } else if (type === 'turing') {
          if (!paused) { stepTuringSandbox(5); turingSteps += 5; }
          const { rdW, rdH, rdU, rdV } = sandboxState, cw = w / rdW, ch = h / rdH;
          for (let y = 0; y < rdH; y++) for (let x = 0; x < rdW; x++) {
            const i = y * rdW + x, u = rdU[i], v = rdV[i], front = u * v * v;
            if (view === 'field') { if (v < 0.01) continue; ctx.fillStyle = `rgba(168,203,166,${Math.min(1, v * 2.6).toFixed(2)})`; }
            else if (v > 0.22) ctx.fillStyle = '#F1EEE4';
            else if (front > 0.014) ctx.fillStyle = '#A8CBA6';
            else if (v > 0.08) ctx.fillStyle = '#243429';
            else continue;
            ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
          }
          ctx.font = '600 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#A8CBA6';
          ctx.fillText('CLICK OR DRAG TO SEED MORPHOGEN V', 18, h - 18);
        } else if (type === 'neuron') {
          const padX = 120, padY = 40, cell = 80, grid = sandboxState.digitGrid;
          const best = argmax(classifyDrawnDigit(grid)), tpl = TEMPLATES_5X5[best];
          ctx.textAlign = 'center';
          for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
            const i = r * 5 + c, active = grid[i] === 1, x = padX + c * cell, y = padY + r * cell;
            let fill = active ? '#A8CBA6' : '#142D24', label = active ? '1.0' : '0.0';
            if (view === 'contrib') {
              const k = (grid[i] ? 1 : -0.35) * (tpl[i] ? 1 : -0.35) * 0.65;
              const a = (0.18 + Math.min(1, Math.abs(k) / 0.65) * 0.72).toFixed(2);
              fill = k >= 0 ? `rgba(168,203,166,${a})` : `rgba(214,174,108,${a})`;
              label = (k >= 0 ? '+' : '') + k.toFixed(2);
            }
            ctx.fillStyle = fill; ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
            ctx.strokeStyle = active ? '#B4E6CF' : '#4D6A5C'; ctx.lineWidth = active ? 2.5 : 1.5; ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
            ctx.fillStyle = view === 'contrib' ? '#F1EEE4' : active ? '#0A1B15' : '#B5C0B4';
            ctx.font = '600 15px "Spline Sans Mono", monospace'; ctx.fillText(label, x + cell / 2, y + cell / 2 + 5);
          }
          ctx.textAlign = 'left';
        } else if (type === 'ml4') {
          const names = ['01 LINEAR REGRESSION', '02 K-MEANS CLUSTERING', '03 SVM MAX-MARGIN', '04 DECISION TREE'];
          const idx = sandboxState.mlAlgoIdx;
          ctx.font = '700 14px "IBM Plex Mono", monospace'; ctx.fillStyle = '#A8CBA6'; ctx.textAlign = 'left'; ctx.fillText(names[idx], 28, 38);
          const px = 48, py = 62, pw = w - 96, ph = h - 104; ctx.strokeStyle = 'rgba(77,106,92,0.6)'; ctx.strokeRect(px, py, pw, ph);
          if (idx === 0) {
            const prog = 0.5 + 0.5 * Math.sin(t * 0.9), yL = py + ph - 50 - (1 - prog) * 140, yR = py + 55 + (1 - prog) * 120;
            ctx.strokeStyle = '#A8CBA6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 20, yL); ctx.lineTo(px + pw - 20, yR); ctx.stroke();
            for (let i = 0; i < 18; i++) {
              const u = i / 17, x = px + 36 + u * (pw - 72), y = (py + ph - 55) - u * (ph - 115) + Math.sin(i * 4.3) * 26, lineY = yL + u * (yR - yL);
              ctx.strokeStyle = 'rgba(158,111,163,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, lineY); ctx.stroke();
              ctx.fillStyle = '#F1EEE4'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
            }
          } else if (idx === 1) {
            const centers = [[px + 130, py + 115], [px + 410, py + 120], [px + 275, py + 285]], cols = ['#A8CBA6', '#E3C694', '#8FB6C9'];
            centers.forEach(([cx, cy], k) => {
              const ox = Math.sin(t + k * 2) * 12, oy = Math.cos(t + k * 2) * 10;
              for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2 + k, r = 24 + ((i * 19) % 45), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
                ctx.strokeStyle = cols[k] + '44'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx + ox, cy + oy); ctx.stroke();
                ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
              }
              ctx.strokeStyle = '#F1EEE4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx + ox, cy + oy, 11, 0, Math.PI * 2); ctx.stroke();
            });
          } else if (idx === 2) {
            ctx.fillStyle = 'rgba(107,163,139,0.10)'; ctx.beginPath();
            ctx.moveTo(px + 30, py + ph - 90); ctx.lineTo(px + pw - 90, py + 10); ctx.lineTo(px + pw - 10, py + 85); ctx.lineTo(px + 110, py + ph - 10);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#F1EEE4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 70, py + ph - 50); ctx.lineTo(px + pw - 50, py + 45); ctx.stroke();
            for (let i = 0; i < 12; i++) {
              ctx.fillStyle = '#A8CBA6'; ctx.beginPath(); ctx.arc(px + 80 + i * 28, py + 55 + ((i * 29) % 120), 5.5, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#D6AE6C'; ctx.beginPath(); ctx.arc(px + 190 + i * 28, py + 215 + ((i * 23) % 115), 5.5, 0, Math.PI * 2); ctx.fill();
            }
          } else {
            const xCut = px + pw * 0.46, yCut = py + ph * 0.50;
            ctx.fillStyle = 'rgba(107,163,139,0.08)'; ctx.fillRect(px, py, xCut - px, ph);
            ctx.fillStyle = 'rgba(158,111,163,0.08)'; ctx.fillRect(xCut, yCut, px + pw - xCut, py + ph - yCut);
            ctx.fillStyle = 'rgba(232,164,66,0.08)'; ctx.fillRect(xCut, py, px + pw - xCut, yCut - py);
            ctx.strokeStyle = '#F1EEE4'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(xCut, py); ctx.lineTo(xCut, py + ph); ctx.moveTo(xCut, yCut); ctx.lineTo(px + pw, yCut); ctx.stroke();
            TREE_POINTS.forEach(([ux, uy, c]) => { ctx.fillStyle = TREE_COLS[c]; ctx.beginPath(); ctx.arc(px + ux * pw, py + uy * ph, 5, 0, Math.PI * 2); ctx.fill(); });
          }
        } else if (type === 'transformer') {
          const step = sandboxState.transformerStep;
          const coords = TF_COORDS;
          ctx.strokeStyle = 'rgba(107,163,139,0.45)'; ctx.lineWidth = 2;
          for (let i = 0; i < coords.length - 1; i++) { ctx.beginPath(); ctx.moveTo(coords[i][0], coords[i][1]); ctx.lineTo(coords[i + 1][0], coords[i + 1][1]); ctx.stroke(); }
          TRANSFORMER_NODES.forEach((n, idx) => {
            const [cx, cy] = coords[idx], isAct = idx === step;
            ctx.fillStyle = isAct ? '#A8CBA6' : '#142D24'; ctx.strokeStyle = isAct ? '#B4E6CF' : '#4D6A5C'; ctx.lineWidth = isAct ? 2.2 : 1.4;
            ctx.fillRect(cx - 56, cy - 26, 112, 52); ctx.strokeRect(cx - 56, cy - 26, 112, 52);
            ctx.fillStyle = isAct ? '#0A1B15' : '#F1EEE4'; ctx.font = '600 12px "Spline Sans Mono", monospace'; ctx.textAlign = 'center';
            ctx.fillText(n.name, cx, cy + 4);
          });
          ctx.textAlign = 'left';
        } else if (type === 'planet') {
          const cx = w * 0.5, cy = h * 0.5, ramp = ' .:-=+*#%@';
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          for (let i = 0; i < 240; i++) {
            const a = (i / 240) * Math.PI * 2 + t * 0.5;
            const r = 135 + (i % 3) * 14, rx = Math.cos(a) * r, rz = Math.sin(a) * r;
            const py = cy + rz * 0.28 + Math.sin(a * 2 + t * 0.3) * 6;
            ctx.fillStyle = rz > 0 ? '#A8CBA6' : '#4D6A5C';
            ctx.fillText(ramp[rz > 0 ? 7 : 3], cx + rx, py);
          }
          for (let y = -68; y <= 68; y += 10) {
            const hw = Math.sqrt(Math.max(0, 68 * 68 - y * y));
            for (let x = -hw; x <= hw; x += 10) {
              const lum = Math.max(0.15, Math.min(1, 0.55 + (x * Math.cos(t * 0.8) - y * 0.3) / 110));
              ctx.fillStyle = lum > 0.72 ? '#F1EEE4' : '#B4E6CF';
              ctx.fillText(ramp[Math.floor(lum * 8)], cx + x, cy + y);
            }
          }
          ctx.textAlign = 'left'; ctx.fillStyle = '#A8CBA6'; ctx.font = '700 12px "IBM Plex Mono", monospace';
          ctx.fillText('ORBITAL ASCII PROJECTION', 26, h - 22);
        } else if (type === 'shuffle') {
          const cols = ['#A8CBA6', '#F1EEE4', '#D6AE6C', '#E3C694', '#8FB6C9'];
          const names = ['Daft Punk', 'Fred again', 'Nujabes', 'Bonobo', 'Bicep'];
          ctx.textAlign = 'left'; ctx.font = '700 13px "IBM Plex Mono", monospace';
          ctx.fillStyle = '#D6AE6C'; ctx.fillText('01 // PURE FISHER-YATES (STREAKS FEEL BROKEN)', 36, 72);
          ctx.fillStyle = '#A8CBA6'; ctx.fillText('02 // BALANCED DITHERING (SPOTIFY ALGORITHM)', 36, 224);
          for (let i = 0; i < 15; i++) {
            const rawIdx = i >= 4 && i <= 6 ? 2 : (i * 3 + sandboxState.shuffleSeed) % 5;
            ctx.fillStyle = cols[rawIdx];
            ctx.beginPath(); ctx.arc(54 + i * 36, 126, 12, 0, Math.PI * 2); ctx.fill();
            const dithIdx = (i + sandboxState.shuffleSeed * 2) % 5;
            ctx.fillStyle = cols[dithIdx];
            ctx.beginPath(); ctx.arc(54 + i * 36, 276, 12, 0, Math.PI * 2); ctx.fill();
          }
          cols.forEach((c, idx) => {
            ctx.fillStyle = c; ctx.beginPath(); ctx.arc(44 + idx * 118, 376, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#B5C0B4'; ctx.font = '500 11px "IBM Plex Mono", monospace';
            ctx.fillText(names[idx], 58 + idx * 118, 380);
          });
        } else if (type === 'jelly') {
          const cx = w * 0.5, cy = h * 0.34, pulse = 0.8 + 0.2 * Math.sin(t * 2.2);
          ctx.font = '700 12px "IBM Plex Mono", monospace';
          for (let row = 0; row < 6; row++) {
            const r = (92 - row * 12) * pulse;
            for (let a = -Math.PI; a <= 0; a += 0.09) {
              ctx.fillStyle = row < 2 ? '#F1EEE4' : '#A8CBA6';
              ctx.fillText(row === 0 ? '@' : '#', cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.68);
            }
          }
          for (let s = 0; s < 8; s++) {
            const ax = cx + (s - 3.5) * 20;
            for (let dy = 8; dy < 200; dy += 12) {
              const sx = Math.sin(dy * 0.08 - t * 3.2 + s * 0.8) * (8 + dy * 0.1);
              ctx.fillStyle = dy < 100 ? '#B4E6CF' : '#7FA888';
              ctx.fillText(dy < 90 ? '*' : ':', ax + sx, cy + dy);
            }
          }
        } else if (type === 'softmax') {
          const temp = sandboxState.softmaxTemp;
          const words = ['dark', 'silent', 'clear', 'cold', 'loud'], raw = [4.2, 2.9, 1.4, 0.8, -0.5];
          const maxR = Math.max(...raw), exps = raw.map((z) => Math.exp((z - maxR) / temp));
          const sum = exps.reduce((a, b) => a + b, 0), probs = exps.map((e) => e / sum);
          ctx.textAlign = 'left'; ctx.font = '700 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#A8CBA6';
          ctx.fillText(`PROMPT: "THE SKY AT NIGHT IS ___"  |  T = ${temp.toFixed(1)}`, 36, 56);
          probs.forEach((p, idx) => {
            const y = 96 + idx * 62;
            ctx.fillStyle = '#F1EEE4'; ctx.font = '600 14px "IBM Plex Mono", monospace';
            ctx.fillText(`${words[idx].padEnd(7)} (z=${raw[idx].toFixed(1)})`, 36, y + 20);
            ctx.fillStyle = '#142D24'; ctx.fillRect(210, y + 4, 320, 22);
            ctx.fillStyle = idx === 0 ? '#A8CBA6' : '#4D6A5C'; ctx.fillRect(210, y + 4, Math.max(6, p * 320), 22);
            ctx.fillStyle = '#B5C0B4'; ctx.fillText(`${(p * 100).toFixed(1)}%`, 542, y + 20);
          });
        }
      }

      let modalCanvas = null, readEl = null, viewsEl = null, frame = 0, fps = 0, lastTs = 0, glyphs = 0;
  let readout = {};
  const POINTER_TYPES = ['turing', 'neuron', 'transformer'];
  const AMBIENT = ['falls', 'lilies', 'jelly', 'planet'];
  const ALGOS = { regression: 0, kmeans: 1, svm: 2, tree: 3 };
  let brushMode = 1, painting = false;

  function canvasPoint(e) {
    const r = modalCanvas.getBoundingClientRect();
    return [(e.clientX - r.left) * (640 / r.width), (e.clientY - r.top) * (480 / r.height)];
  }

  function handleModalCanvasPointer(e, isDown) {
    const type = activeModalExp.sandboxType, [x, y] = canvasPoint(e);
    if (type === 'turing') {
      const { rdW, rdH, rdU, rdV, brush } = sandboxState, gx = Math.floor(x / 640 * rdW), gy = Math.floor(y / 480 * rdH);
      for (let dy = -brush; dy <= brush; dy++) for (let dx = -brush; dx <= brush; dx++) {
        const nx = gx + dx, ny = gy + dy;
        if (nx >= 0 && nx < rdW && ny >= 0 && ny < rdH) { rdV[ny * rdW + nx] = 0.34; rdU[ny * rdW + nx] = 0.45; }
      }
    } else if (type === 'neuron') {
      const c = Math.floor((x - 120) / 80), r = Math.floor((y - 40) / 80);
      if (c >= 0 && c < 5 && r >= 0 && r < 5) { sandboxState.digitGrid[r * 5 + c] = brushMode; updateReadout(); }
    } else if (type === 'transformer' && isDown) {
      const hit = TF_COORDS.findIndex(([cx, cy]) => Math.abs(x - cx) <= 56 && Math.abs(y - cy) <= 26);
      if (hit >= 0) setStep(hit);
    }
  }
  const onPD = (e) => { painting = true; handleModalCanvasPointer(e, true); };
  const onPM = (e) => { if (painting) handleModalCanvasPointer(e, false); };
  const onPU = () => { painting = false; };
  window.addEventListener('pointerup', onPU);
  window.addEventListener('pointercancel', onPU);

  /* ---------- DOM builders ---------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function group(label) {
    const g = el('div', 'ctl-group');
    g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
    g.appendChild(el('p', 'ctl-l', label));
    const row = el('div', 'ctl-row');
    g.appendChild(row); controlsEl.appendChild(g);
    return row;
  }
  // items: [label, value]. With `current` given the chips behave as a single-choice set.
  function chips(row, items, onPick, current) {
    const btns = items.map(([label, value]) => {
      const b = el('button', 'chip', label);
      b.type = 'button';
      b.onclick = () => { mark(value); onPick(value, b); };
      row.appendChild(b);
      return [b, value];
    });
    function mark(v) {
      if (current === undefined) return;
      btns.forEach(([b, value]) => { b.classList.toggle('is-on', value === v); b.setAttribute('aria-pressed', String(value === v)); });
    }
    mark(current);
    return mark;
  }
  function slider(label, min, max, step, value, fmt, onInput) {
    const wrap = el('label', 'ctl-range'), head = el('span', 'ctl-l', label), out = el('output'), input = el('input');
    Object.assign(input, { type: 'range', min, max, step, value });
    const set = (v) => { input.value = v; out.textContent = fmt(+v); };
    input.oninput = () => { set(input.value); onInput(+input.value); updateReadout(); };
    head.appendChild(out); wrap.append(head, input); controlsEl.appendChild(wrap);
    set(value);
    return set;
  }
  function stat(key, label, live) {
    const d = el('div', 'stat'), v = el('strong', 'stat__v', '—');
    if (live) v.setAttribute('aria-live', 'polite');
    d.append(el('span', 'stat__l', label), v); readEl.appendChild(d);
    readout[key] = v;
  }
  function bars(key, labels, title) {
    const box = el('div', 'bars');
    box.appendChild(el('p', 'ctl-l', title));
    readout[key] = labels.map((l) => {
      const row = el('div', 'bar'), track = el('span', 'bar__t'), fill = el('i'), val = el('span', 'bar__v');
      track.appendChild(fill); row.append(el('span', 'bar__k', l), track, val); box.appendChild(row);
      return { row, fill, val };
    });
    readEl.appendChild(box);
  }
  const note = (text) => readEl.appendChild(el('p', 'panel__note', text));
  function set(key, text) { const n = readout[key]; if (n && n.textContent !== text) n.textContent = text; }
  function setBars(key, values) {
    const best = argmax(values);
    readout[key].forEach((b, i) => {
      b.row.classList.toggle('is-best', i === best);
      b.fill.style.width = (values[i] * 100).toFixed(1) + '%';
      b.val.textContent = (values[i] * 100).toFixed(0) + '%';
    });
  }
  const entropy = (p) => p.reduce((h, v) => (v > 0 ? h - v * Math.log2(v) : h), 0);

  /* ---------- models behind the readouts ---------- */
  const SOFT_WORDS = ['dark', 'silent', 'clear', 'cold', 'loud'], SOFT_LOGITS = [4.2, 2.9, 1.4, 0.8, -0.5];
  function softmax(logits, T) {
    const m = Math.max(...logits), e = logits.map((l) => Math.exp((l - m) / T)), sum = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / sum);
  }
  let digitTemp = 1;
  function digitProbs() {
    const p = classifyDrawnDigit(sandboxState.digitGrid);
    if (digitTemp === 1) return p;
    return softmax(p.map((v) => Math.log(Math.max(v, 1e-12))), digitTemp);
  }

  // Same geometry as the ml4 drawing (plot box 48,62 544x376), in plot-height units.
  function mlMetrics() {
    const px = 48, py = 62, pw = 544, ph = 376, t = modalT;
    if (sandboxState.mlAlgoIdx === 0) {
      const prog = 0.5 + 0.5 * Math.sin(t * 0.9), yL = py + ph - 50 - (1 - prog) * 140, yR = py + 55 + (1 - prog) * 120;
      const pts = Array.from({ length: 18 }, (_, i) => {
        const u = i / 17, y = (py + ph - 55) - u * (ph - 115) + Math.sin(i * 4.3) * 26;
        return [u, (py + ph - y) / ph, (py + ph - (yL + u * (yR - yL))) / ph];
      });
      const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
      const slope = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
      const icept = my - slope * mx;
      return [
        ['Current line MSE', (pts.reduce((a, p) => a + (p[1] - p[2]) ** 2, 0) / n).toFixed(4)],
        ['Least-squares MSE', (pts.reduce((a, p) => a + (p[1] - slope * p[0] - icept) ** 2, 0) / n).toFixed(4)],
        ['Best slope / intercept', `${slope.toFixed(2)} / ${icept.toFixed(2)}`]
      ];
    }
    if (sandboxState.mlAlgoIdx === 1) {
      let inertia = 0;
      for (let k = 0; k < 3; k++) {
        const ox = Math.sin(t + k * 2) * 12, oy = Math.cos(t + k * 2) * 10;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + k, r = 24 + ((i * 19) % 45);
          inertia += ((Math.cos(a) * r - ox) ** 2 + (Math.sin(a) * r - oy) ** 2) / (ph * ph);
        }
      }
      return [['Inertia', inertia.toFixed(3)], ['Clusters', '3'], ['Points', '36']];
    }
    if (sandboxState.mlAlgoIdx === 2) {
      const x1 = px + 70, y1 = py + ph - 50, x2 = px + pw - 50, y2 = py + 45, len = Math.hypot(x2 - x1, y2 - y1);
      const dist = (x, y) => ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) / len;
      const side = Math.sign(dist(px + 80, py + 55));
      let wrong = 0, margin = Infinity;
      for (let i = 0; i < 12; i++) {
        [dist(px + 80 + i * 28, py + 55 + ((i * 29) % 120)) * side, -dist(px + 190 + i * 28, py + 215 + ((i * 23) % 115)) * side]
          .forEach((d) => { if (d < 0) wrong++; else margin = Math.min(margin, d); });
      }
      return [['Closest correct point', `${margin.toFixed(1)} px`], ['Wrong side', `${wrong} / 24`], ['Points', '24']];
    }
    const leaves = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    TREE_POINTS.forEach(([x, y, c]) => { leaves[x < 0.46 ? 0 : y >= 0.5 ? 1 : 2][c]++; });
    const gini = leaves.map((l) => { const n = l[0] + l[1] + l[2]; return 1 - l.reduce((a, v) => a + (v / n) ** 2, 0); });
    return [['Gini, left leaf', gini[0].toFixed(3)], ['Gini, lower right', gini[1].toFixed(3)], ['Gini, upper right', gini[2].toFixed(3)]];
  }

  function streak(row) {
    let best = 1, run = 1;
    for (let i = 1; i < row.length; i++) { run = row[i] === row[i - 1] ? run + 1 : 1; best = Math.max(best, run); }
    return best;
  }

  /* ---------- readout ---------- */
  function updateReadout() {
    if (!activeModalExp || !readEl) return;
    const type = activeModalExp.sandboxType, s = sandboxState;
    if (type === 'neuron') {
      const p = digitProbs(), best = argmax(p);
      set('main', String(best));
      set('conf', (p[best] * 100).toFixed(1) + '%');
      set('ent', entropy(p).toFixed(2) + ' bits');
      set('px', `${s.digitGrid.filter(Boolean).length} / 25`);
      setBars('probs', p);
    } else if (type === 'softmax') {
      const p = softmax(SOFT_LOGITS, s.softmaxTemp), best = argmax(p);
      set('main', SOFT_WORDS[best]);
      set('conf', (p[best] * 100).toFixed(1) + '%');
      set('ent', entropy(p).toFixed(2) + ' bits');
      setBars('probs', p);
    } else if (type === 'turing') {
      let u = 0, v = 0, on = 0;
      for (let i = 0; i < s.rdV.length; i++) { u += s.rdU[i]; v += s.rdV[i]; if (s.rdV[i] > 0.22) on++; }
      set('u', (u / s.rdV.length).toFixed(3));
      set('v', (v / s.rdV.length).toFixed(3));
      set('cov', (on / s.rdV.length * 100).toFixed(1) + '%');
      set('steps', String(turingSteps));
    } else if (type === 'ml4') {
      mlMetrics().forEach(([label, value], i) => {
        const n = readout['m' + i];
        n.previousSibling.textContent = label;
        set('m' + i, value);
      });
    } else if (type === 'transformer') {
      const n = TRANSFORMER_NODES[s.transformerStep];
      set('main', n.name.replace(/^\d+\s*/, ''));
      set('step', `${s.transformerStep + 1} / ${TRANSFORMER_NODES.length}`);
      set('desc', n.desc);
    } else if (type === 'shuffle') {
      const ids = Array.from({ length: 15 }, (_, i) => i);
      set('raw', String(streak(ids.map((i) => (i >= 4 && i <= 6 ? 2 : (i * 3 + s.shuffleSeed) % 5)))));
      set('spread', String(streak(ids.map((i) => (i + s.shuffleSeed * 2) % 5))));
    } else {
      set('fps', paused ? 'paused' : String(Math.round(fps)));
      set('glyphs', glyphs.toLocaleString('en-US'));
      set('mode', type === 'lilies' ? (s.liliesAscii ? 'ASCII' : 'Pixel') : type === 'falls' ? (s.fallsAscii ? 'ASCII' : 'Pixel') : 'ASCII');
    }
  }

  function buildReadout(type) {
    readEl.replaceChildren(); readout = {};
    if (type === 'neuron') {
      stat('main', 'Predicted digit', true); stat('conf', 'Confidence'); stat('ent', 'Entropy'); stat('px', 'Active pixels');
      bars('probs', ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], 'Class probabilities');
      note('Scores are template-match logits, not a trained network.');
    } else if (type === 'softmax') {
      stat('main', 'Top token', true); stat('conf', 'Probability'); stat('ent', 'Entropy');
      bars('probs', SOFT_WORDS, 'Next-token distribution');
    } else if (type === 'turing') {
      stat('u', 'Mean U'); stat('v', 'Mean V'); stat('cov', 'Pattern coverage'); stat('steps', 'Solver steps');
    } else if (type === 'ml4') {
      stat('m0', 'Metric'); stat('m1', 'Metric'); stat('m2', 'Metric');
      note('Computed from the points on the canvas.');
    } else if (type === 'transformer') {
      stat('main', 'Active layer', true); stat('step', 'Step'); stat('desc', 'What it does');
      readout.desc.classList.add('stat__v--text');
    } else if (type === 'shuffle') {
      stat('raw', 'Longest streak, pure shuffle', true); stat('spread', 'Longest streak, spread', true);
      note('A streak is consecutive tracks by one artist. The spread row uses round-robin spacing.');
    } else {
      stat('fps', 'Frames per second'); stat('glyphs', 'Draw calls per frame'); stat('mode', 'Render mode');
    }
  }

  /* ---------- controls ---------- */
  let markStep = null;
  function setStep(i) {
    sandboxState.transformerStep = (i + TRANSFORMER_NODES.length) % TRANSFORMER_NODES.length;
    if (markStep) markStep(sandboxState.transformerStep);
    updateReadout();
  }

  function viewTabs(items) {
    view = items[0][1];
    if (viewsEl) chips(viewsEl, items, (v) => { view = v; }, view);
  }

  function playback(withSpeed) {
    chips(group('Playback'), [['Pause', 'p']], (_, b) => { paused = !paused; b.textContent = paused ? 'Play' : 'Pause'; updateReadout(); });
    if (withSpeed) slider('Speed', 0, 3, 0.1, 1, (v) => v.toFixed(1) + '×', (v) => { speed = v; });
  }

  function buildSandboxControls(exp) {
    controlsEl.replaceChildren();
    if (viewsEl) viewsEl.replaceChildren();
    const type = exp.sandboxType, s = sandboxState;

    if (type === 'neuron') {
      viewTabs([['Input', 'input'], ['Contribution', 'contrib']]);
      brushMode = 1; digitTemp = 1;
      chips(group('Brush'), [['Draw', 1], ['Erase', 0]], (v) => { brushMode = v; }, 1);
      chips(group('Preset digit'), TEMPLATES_5X5.map((_, i) => [String(i), i]), (i) => { s.digitGrid = TEMPLATES_5X5[i].slice(); updateReadout(); });
      chips(group('Grid'), [['Clear', 0]], () => { s.digitGrid = new Array(25).fill(0); updateReadout(); });
      slider('Softmax temperature', 0.1, 3, 0.1, 1, (v) => v.toFixed(1), (v) => { digitTemp = v; });
    } else if (type === 'softmax') {
      let mark = null;
      const setT = slider('Temperature', 0.1, 2, 0.05, s.softmaxTemp, (v) => v.toFixed(2), (v) => { s.softmaxTemp = v; mark(v); });
      mark = chips(group('Presets'), [['Focused 0.3', 0.3], ['Balanced 0.7', 0.7], ['Creative 1.4', 1.4]], (v) => { s.softmaxTemp = v; setT(v); updateReadout(); }, s.softmaxTemp);
    } else if (type === 'turing') {
      viewTabs([['Pattern', 'pattern'], ['V field', 'field']]);
      const setF = slider('Feed rate f', 0.02, 0.07, 0.0001, s.feed, (v) => v.toFixed(4), (v) => { s.feed = v; });
      const setK = slider('Kill rate k', 0.045, 0.07, 0.0001, s.kill, (v) => v.toFixed(4), (v) => { s.kill = v; });
      slider('Brush size', 1, 5, 1, s.brush, String, (v) => { s.brush = v; });
      chips(group('Presets'), [['Coral', [0.0545, 0.062]], ['Mitosis', [0.0367, 0.0649]]], ([f, k]) => {
        s.feed = f; s.kill = k; setF(f); setK(k); resetTuringSandbox(); turingSteps = 0; updateReadout();
      });
      chips(group('Field'), [['Re-seed', 0]], () => { resetTuringSandbox(); turingSteps = 0; updateReadout(); });
      playback(false);
    } else if (type === 'ml4') {
      chips(group('Algorithm'), [['01 LinReg', 0], ['02 K-Means', 1], ['03 SVM', 2], ['04 Tree', 3]], (i) => { s.mlAlgoIdx = i; updateReadout(); }, s.mlAlgoIdx);
      playback(true);
    } else if (type === 'transformer') {
      markStep = chips(group('Layer'), TRANSFORMER_NODES.map((n, i) => [String(i + 1).padStart(2, '0'), i]), setStep, s.transformerStep);
      chips(group('Walk'), [['← Previous', -1], ['Next →', 1]], (d) => setStep(s.transformerStep + d));
    } else if (type === 'shuffle') {
      chips(group('Playlist'), [['Re-sample', 0]], () => { s.shuffleSeed += 1; updateReadout(); });
    } else {
      if (type === 'lilies') chips(group('Render mode'), [['ASCII', true], ['Pixel', false]], (v) => { s.liliesAscii = v; }, s.liliesAscii);
      if (type === 'falls') {
        chips(group('Render mode'), [['ASCII', true], ['Pixel', false]], (v) => { s.fallsAscii = v; }, s.fallsAscii);
        slider('Wind', 0, 3, 0.1, s.fallsWind, (v) => v.toFixed(1) + '×', (v) => { s.fallsWind = v; });
      }
      playback(true);
      chips(group('Phase'), [['Reset', 0]], () => { modalT = 0; });
    }
  }

  function loop(ts) {
    if (!modalCanvas || !modalCanvas.isConnected) return;
    if (ts && lastTs && ts > lastTs) fps += ((1000 / (ts - lastTs)) - fps) * 0.1;
    lastTs = ts || 0;
    if (!document.hidden) {
      if (!paused) modalT += (LS.reduced ? 0.004 : 0.025) * speed;
      const count = AMBIENT.includes(activeModalExp.sandboxType) && frame % 10 === 0;
      const ctx = modalCanvas.getContext('2d');
      let n = 0;
      if (count) {
        ['fillText', 'fillRect'].forEach((m) => { ctx[m] = function (...a) { n++; CanvasRenderingContext2D.prototype[m].apply(this, a); }; });
      }
      renderModalSandboxFrame();
      if (count) { delete ctx.fillText; delete ctx.fillRect; glyphs = n; }
      if (frame % 10 === 0) updateReadout();
      frame++;
    }
    modalRaf = requestAnimationFrame(loop);
  }

  function unmount() {
    cancelAnimationFrame(modalRaf);
    if (modalCanvas) {
      modalCanvas.removeEventListener('pointerdown', onPD);
      modalCanvas.removeEventListener('pointermove', onPM);
    }
    modalCanvas = activeModalExp = controlsEl = readEl = viewsEl = markStep = null;
    painting = false;
  }

  LS.sandbox = {
    mount(canvas, controls, exp, opts = {}) {
      unmount();
      modalCanvas = canvas; controlsEl = controls; activeModalExp = exp;
      readEl = opts.read || null; viewsEl = opts.views || null;
      view = ''; paused = false; speed = 1; frame = 0; lastTs = 0; fps = 60; glyphs = 0; modalT = 0;
      if (exp.sandboxType === 'ml4' && opts.algo in ALGOS) sandboxState.mlAlgoIdx = ALGOS[opts.algo];
      if (POINTER_TYPES.includes(exp.sandboxType)) {
        canvas.classList.add('is-interactive');
        canvas.addEventListener('pointerdown', onPD);
        canvas.addEventListener('pointermove', onPM);
      }
      if (readEl) buildReadout(exp.sandboxType);
      buildSandboxControls(exp);
      loop();
    },
    unmount
  };
})();
