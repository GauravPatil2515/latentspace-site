/* LATENTSPACE — reel sandboxes (ported from v1 modal; draw logic unchanged) */
(function(){ const LS = window.LS = window.LS || {};
      let activeModalExp = null, modalRaf = 0, modalT = 0, controlsEl = null;
      const sandboxState = {
        liliesAscii: false, fallsWind: 1.0, fallsAscii: true, mlAlgoIdx: 0, transformerStep: 0,
        softmaxTemp: 0.7, shuffleSeed: 1, neuronPreset: '7',
        digitGrid: [1,1,1,1,1, 0,0,0,1,0, 0,0,1,0,0, 0,1,0,0,0, 0,1,0,0,0],
        rdW: 64, rdH: 48, rdU: new Float32Array(64 * 48), rdV: new Float32Array(64 * 48),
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
        const f = 0.0545, k = 0.062;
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
        ctx.fillStyle = '#0A0D0C'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(78,90,85, 0.14)'; ctx.lineWidth = 1;
        for (let x = 40; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 40; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

        if (type === 'lilies') {
          const cx = w * 0.5, cy = h * 0.46;
          ctx.strokeStyle = '#7CC9A4'; ctx.lineWidth = 2.5;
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
                ctx.fillStyle = u > 0.65 ? '#EDEDEA' : u > 0.25 ? '#B57FBB' : '#7CC9A4';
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
            ctx.fillStyle = mist > 0.42 ? '#7CC9A4' : lum > 0.68 ? '#EDEDEA' : '#68AB8A';
            if (sandboxState.fallsAscii) ctx.fillText(ramp[Math.floor(lum * 9)], x, y);
            else ctx.fillRect(x, y - 9, 9, 11);
          }
          ctx.fillStyle = '#2B2520'; ctx.fillRect(142, 265, 16, 130);
          const sway = Math.sin(t * 1.4) * 14 * sandboxState.fallsWind;
          [[150 + sway, 225, 52, '#EDEDEA'], [115 + sway * 0.8, 250, 38, '#C9CEC9'], [185 + sway * 0.85, 254, 40, '#DDE1DD']].forEach(([cx, cy, r, col]) => {
            ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          });
          ctx.fillStyle = '#B4E6CF';
          for (let i = 0; i < 45; i++) ctx.fillRect(((i * 53 + t * 38 * sandboxState.fallsWind) % w + w) % w, (i * 37 + t * 44) % h, 2.5, 2.5);
        } else if (type === 'turing') {
          stepTuringSandbox(5);
          const { rdW, rdH, rdU, rdV } = sandboxState, cw = w / rdW, ch = h / rdH;
          for (let y = 0; y < rdH; y++) for (let x = 0; x < rdW; x++) {
            const i = y * rdW + x, u = rdU[i], v = rdV[i], front = u * v * v;
            if (v > 0.22) ctx.fillStyle = '#EDEDEA';
            else if (front > 0.014) ctx.fillStyle = '#7CC9A4';
            else if (v > 0.08) ctx.fillStyle = '#243429';
            else continue;
            ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
          }
          ctx.font = '600 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#7CC9A4';
          ctx.fillText('CLICK OR DRAG TO SEED MORPHOGEN V', 18, h - 18);
        } else if (type === 'neuron') {
          const padX = 36, padY = 82, cell = 56;
          ctx.font = '600 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#7CC9A4';
          ctx.fillText('CLICK CELLS TO DRAW (5×5 TENSOR)', padX, 56);
          for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
            const active = sandboxState.digitGrid[r * 5 + c] === 1, x = padX + c * cell, y = padY + r * cell;
            ctx.fillStyle = active ? '#7CC9A4' : '#1A1F1D'; ctx.strokeStyle = active ? '#B4E6CF' : '#4E5A55'; ctx.lineWidth = 1.5;
            ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4); ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
            ctx.fillStyle = active ? '#0A0D0C' : '#4E5A55'; ctx.font = '600 13px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
            ctx.fillText(active ? '1.0' : '0.0', x + cell / 2, y + cell / 2 + 4);
          }
          const probs = classifyDrawnDigit(sandboxState.digitGrid);
          let best = 0; probs.forEach((p, i) => { if (p > probs[best]) best = i; });
          ctx.textAlign = 'left'; ctx.font = '600 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#EDEDEA';
          ctx.fillText(`PREDICTED DIGIT: "${best}" (${(probs[best] * 100).toFixed(1)}%)`, 356, 56);
          probs.forEach((p, k) => {
            const by = 82 + k * 36;
            ctx.fillStyle = k === best ? '#7CC9A4' : '#B4B9B6'; ctx.font = '600 13px "IBM Plex Mono", monospace'; ctx.fillText(String(k), 356, by + 17);
            ctx.fillStyle = '#1A1F1D'; ctx.fillRect(380, by + 4, 175, 18);
            ctx.fillStyle = k === best ? '#7CC9A4' : '#4E5A55'; ctx.fillRect(380, by + 4, Math.max(4, p * 175), 18);
            ctx.fillStyle = '#B4B9B6'; ctx.font = '400 11px "IBM Plex Mono", monospace'; ctx.fillText(`${(p * 100).toFixed(0)}%`, 564, by + 17);
          });
        } else if (type === 'ml4') {
          const names = ['01 LINEAR REGRESSION', '02 K-MEANS CLUSTERING', '03 SVM MAX-MARGIN', '04 DECISION TREE'];
          const idx = sandboxState.mlAlgoIdx;
          ctx.font = '700 14px "IBM Plex Mono", monospace'; ctx.fillStyle = '#7CC9A4'; ctx.textAlign = 'left'; ctx.fillText(names[idx], 28, 38);
          const px = 48, py = 62, pw = w - 96, ph = h - 104; ctx.strokeStyle = 'rgba(78,90,85,0.6)'; ctx.strokeRect(px, py, pw, ph);
          if (idx === 0) {
            const prog = 0.5 + 0.5 * Math.sin(t * 0.9), yL = py + ph - 50 - (1 - prog) * 140, yR = py + 55 + (1 - prog) * 120;
            ctx.strokeStyle = '#7CC9A4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 20, yL); ctx.lineTo(px + pw - 20, yR); ctx.stroke();
            for (let i = 0; i < 18; i++) {
              const u = i / 17, x = px + 36 + u * (pw - 72), y = (py + ph - 55) - u * (ph - 115) + Math.sin(i * 4.3) * 26, lineY = yL + u * (yR - yL);
              ctx.strokeStyle = 'rgba(158,111,163,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, lineY); ctx.stroke();
              ctx.fillStyle = '#EDEDEA'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
            }
          } else if (idx === 1) {
            const centers = [[px + 130, py + 115], [px + 410, py + 120], [px + 275, py + 285]], cols = ['#7CC9A4', '#C3A0C7', '#8FB3A5'];
            centers.forEach(([cx, cy], k) => {
              const ox = Math.sin(t + k * 2) * 12, oy = Math.cos(t + k * 2) * 10;
              for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2 + k, r = 24 + ((i * 19) % 45), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
                ctx.strokeStyle = cols[k] + '44'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx + ox, cy + oy); ctx.stroke();
                ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
              }
              ctx.strokeStyle = '#EDEDEA'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx + ox, cy + oy, 11, 0, Math.PI * 2); ctx.stroke();
            });
          } else if (idx === 2) {
            ctx.fillStyle = 'rgba(107,163,139,0.10)'; ctx.beginPath();
            ctx.moveTo(px + 30, py + ph - 90); ctx.lineTo(px + pw - 90, py + 10); ctx.lineTo(px + pw - 10, py + 85); ctx.lineTo(px + 110, py + ph - 10);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#EDEDEA'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 70, py + ph - 50); ctx.lineTo(px + pw - 50, py + 45); ctx.stroke();
            for (let i = 0; i < 12; i++) {
              ctx.fillStyle = '#7CC9A4'; ctx.beginPath(); ctx.arc(px + 80 + i * 28, py + 55 + ((i * 29) % 120), 5.5, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#B57FBB'; ctx.beginPath(); ctx.arc(px + 190 + i * 28, py + 215 + ((i * 23) % 115), 5.5, 0, Math.PI * 2); ctx.fill();
            }
          } else {
            const xCut = px + pw * 0.46, yCut = py + ph * 0.50;
            ctx.fillStyle = 'rgba(107,163,139,0.08)'; ctx.fillRect(px, py, xCut - px, ph);
            ctx.fillStyle = 'rgba(158,111,163,0.08)'; ctx.fillRect(xCut, yCut, px + pw - xCut, py + ph - yCut);
            ctx.fillStyle = 'rgba(232,164,66,0.08)'; ctx.fillRect(xCut, py, px + pw - xCut, yCut - py);
            ctx.strokeStyle = '#EDEDEA'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(xCut, py); ctx.lineTo(xCut, py + ph); ctx.moveTo(xCut, yCut); ctx.lineTo(px + pw, yCut); ctx.stroke();
          }
        } else if (type === 'transformer') {
          const step = sandboxState.transformerStep;
          const coords = [[115, 108], [265, 108], [415, 108], [545, 108], [115, 240], [265, 240], [415, 240], [545, 240]];
          ctx.strokeStyle = 'rgba(107,163,139,0.45)'; ctx.lineWidth = 2;
          for (let i = 0; i < coords.length - 1; i++) { ctx.beginPath(); ctx.moveTo(coords[i][0], coords[i][1]); ctx.lineTo(coords[i + 1][0], coords[i + 1][1]); ctx.stroke(); }
          TRANSFORMER_NODES.forEach((n, idx) => {
            const [cx, cy] = coords[idx], isAct = idx === step;
            ctx.fillStyle = isAct ? '#7CC9A4' : '#1A1F1D'; ctx.strokeStyle = isAct ? '#B4E6CF' : '#4E5A55'; ctx.lineWidth = isAct ? 2.2 : 1.4;
            ctx.fillRect(cx - 56, cy - 26, 112, 52); ctx.strokeRect(cx - 56, cy - 26, 112, 52);
            ctx.fillStyle = isAct ? '#0A0D0C' : '#EDEDEA'; ctx.font = '600 12px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
            ctx.fillText(n.name, cx, cy + 4);
          });
          const active = TRANSFORMER_NODES[step];
          ctx.fillStyle = '#1A1F1D'; ctx.fillRect(38, 330, w - 76, 112); ctx.strokeStyle = '#7CC9A4'; ctx.strokeRect(38, 330, w - 76, 112);
          ctx.textAlign = 'left'; ctx.fillStyle = '#7CC9A4'; ctx.font = '700 14px "IBM Plex Mono", monospace';
          ctx.fillText(`ACTIVE LAYER // ${active.name.toUpperCase()}`, 58, 362);
          ctx.fillStyle = '#EDEDEA'; ctx.font = '400 15px "Inter", sans-serif'; ctx.fillText(active.desc, 58, 400);
        } else if (type === 'planet') {
          const cx = w * 0.5, cy = h * 0.5, ramp = ' .:-=+*#%@';
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          for (let i = 0; i < 240; i++) {
            const a = (i / 240) * Math.PI * 2 + t * 0.5;
            const r = 135 + (i % 3) * 14, rx = Math.cos(a) * r, rz = Math.sin(a) * r;
            const py = cy + rz * 0.28 + Math.sin(a * 2 + t * 0.3) * 6;
            ctx.fillStyle = rz > 0 ? '#7CC9A4' : '#4E5A55';
            ctx.fillText(ramp[rz > 0 ? 7 : 3], cx + rx, py);
          }
          for (let y = -68; y <= 68; y += 10) {
            const hw = Math.sqrt(Math.max(0, 68 * 68 - y * y));
            for (let x = -hw; x <= hw; x += 10) {
              const lum = Math.max(0.15, Math.min(1, 0.55 + (x * Math.cos(t * 0.8) - y * 0.3) / 110));
              ctx.fillStyle = lum > 0.72 ? '#EDEDEA' : '#B4E6CF';
              ctx.fillText(ramp[Math.floor(lum * 8)], cx + x, cy + y);
            }
          }
          ctx.textAlign = 'left'; ctx.fillStyle = '#7CC9A4'; ctx.font = '700 12px "IBM Plex Mono", monospace';
          ctx.fillText('ORBITAL ASCII PROJECTION // 5,400 GLYPHS @ 60 FPS', 26, h - 22);
        } else if (type === 'shuffle') {
          const cols = ['#7CC9A4', '#EDEDEA', '#B57FBB', '#C3A0C7', '#8FB3A5'];
          const names = ['Daft Punk', 'Fred again', 'Nujabes', 'Bonobo', 'Bicep'];
          ctx.textAlign = 'left'; ctx.font = '700 13px "IBM Plex Mono", monospace';
          ctx.fillStyle = '#B57FBB'; ctx.fillText('01 // PURE FISHER-YATES (STREAKS FEEL BROKEN)', 36, 72);
          ctx.fillStyle = '#7CC9A4'; ctx.fillText('02 // BALANCED DITHERING (SPOTIFY ALGORITHM)', 36, 224);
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
            ctx.fillStyle = '#B4B9B6'; ctx.font = '500 11px "IBM Plex Mono", monospace';
            ctx.fillText(names[idx], 58 + idx * 118, 380);
          });
        } else if (type === 'jelly') {
          const cx = w * 0.5, cy = h * 0.34, pulse = 0.8 + 0.2 * Math.sin(t * 2.2);
          ctx.font = '700 12px "IBM Plex Mono", monospace';
          for (let row = 0; row < 6; row++) {
            const r = (92 - row * 12) * pulse;
            for (let a = -Math.PI; a <= 0; a += 0.09) {
              ctx.fillStyle = row < 2 ? '#EDEDEA' : '#7CC9A4';
              ctx.fillText(row === 0 ? '@' : '#', cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.68);
            }
          }
          for (let s = 0; s < 8; s++) {
            const ax = cx + (s - 3.5) * 20;
            for (let dy = 8; dy < 200; dy += 12) {
              const sx = Math.sin(dy * 0.08 - t * 3.2 + s * 0.8) * (8 + dy * 0.1);
              ctx.fillStyle = dy < 100 ? '#B4E6CF' : '#68AB8A';
              ctx.fillText(dy < 90 ? '*' : ':', ax + sx, cy + dy);
            }
          }
        } else if (type === 'softmax') {
          const temp = sandboxState.softmaxTemp;
          const words = ['dark', 'silent', 'clear', 'cold', 'loud'], raw = [4.2, 2.9, 1.4, 0.8, -0.5];
          const maxR = Math.max(...raw), exps = raw.map((z) => Math.exp((z - maxR) / temp));
          const sum = exps.reduce((a, b) => a + b, 0), probs = exps.map((e) => e / sum);
          ctx.textAlign = 'left'; ctx.font = '700 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#7CC9A4';
          ctx.fillText(`PROMPT: "THE SKY AT NIGHT IS ___"  |  T = ${temp.toFixed(1)}`, 36, 56);
          probs.forEach((p, idx) => {
            const y = 96 + idx * 62;
            ctx.fillStyle = '#EDEDEA'; ctx.font = '600 14px "IBM Plex Mono", monospace';
            ctx.fillText(`${words[idx].padEnd(7)} (z=${raw[idx].toFixed(1)})`, 36, y + 20);
            ctx.fillStyle = '#1A1F1D'; ctx.fillRect(210, y + 4, 320, 22);
            ctx.fillStyle = idx === 0 ? '#7CC9A4' : '#4E5A55'; ctx.fillRect(210, y + 4, Math.max(6, p * 320), 22);
            ctx.fillStyle = '#B4B9B6'; ctx.fillText(`${(p * 100).toFixed(1)}%`, 542, y + 20);
          });
        }
      }

      let modalCanvas = null;
      function handleModalCanvasPointer(e, isDownClick) {
        if (!activeModalExp) return;
        const rect = modalCanvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * modalCanvas.width;
        const y = ((e.clientY - rect.top) / rect.height) * modalCanvas.height;
        if (activeModalExp.sandboxType === 'turing') {
          const gx = Math.floor((x / modalCanvas.width) * sandboxState.rdW), gy = Math.floor((y / modalCanvas.height) * sandboxState.rdH);
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const nx = (gx + dx + sandboxState.rdW) % sandboxState.rdW, ny = (gy + dy + sandboxState.rdH) % sandboxState.rdH;
            sandboxState.rdV[ny * sandboxState.rdW + nx] = 0.34; sandboxState.rdU[ny * sandboxState.rdW + nx] = 0.45;
          }
        } else if (activeModalExp.sandboxType === 'neuron' && isDownClick) {
          const padX = 36, padY = 82, cell = 56, col = Math.floor((x - padX) / cell), row = Math.floor((y - padY) / cell);
          if (col >= 0 && col < 5 && row >= 0 && row < 5) {
            const idx = row * 5 + col; sandboxState.digitGrid[idx] = sandboxState.digitGrid[idx] === 1 ? 0 : 1;
          }
        }
      }

      const redraw = () => { if (LS.reduced) renderModalSandboxFrame(); };
      const onPD = (e) => { sandboxState.rdPainting = true; handleModalCanvasPointer(e, true); redraw(); };
      const onPM = (e) => { if (sandboxState.rdPainting) { handleModalCanvasPointer(e, false); redraw(); } };
      window.addEventListener('pointerup', () => { sandboxState.rdPainting = false; });

      function buildSandboxControls(exp) {
        const wrap = controlsEl;
        wrap.innerHTML = '';
        const addBtn = (label, onClick, accent = false) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
          b.className = 'chip' + (accent ? ' is-on' : ''); b.setAttribute('data-cursor', 'RUN');
          b.onclick = e => { onClick(e); redraw(); }; wrap.appendChild(b); return b;
        };

        if (exp.sandboxType === 'lilies') {
          addBtn(`Mode: ${sandboxState.liliesAscii ? 'ASCII GLYPHS' : 'POINT CLOUD'}`, (e) => {
            sandboxState.liliesAscii = !sandboxState.liliesAscii;
            e.target.textContent = `Mode: ${sandboxState.liliesAscii ? 'ASCII GLYPHS' : 'POINT CLOUD'}`;
          }, true);
        } else if (exp.sandboxType === 'falls') {
          addBtn(`View: ${sandboxState.fallsAscii ? 'DENSE ASCII' : 'PIXEL ART'}`, (e) => {
            sandboxState.fallsAscii = !sandboxState.fallsAscii;
            e.target.textContent = `View: ${sandboxState.fallsAscii ? 'DENSE ASCII' : 'PIXEL ART'}`;
          }, true);
          addBtn('Gust Wind ×2', () => {
            sandboxState.fallsWind = sandboxState.fallsWind > 1.5 ? 0.8 : 2.1;
            LS.toast(`Canopy wind set to ${sandboxState.fallsWind}×`);
          });
        } else if (exp.sandboxType === 'turing') {
          addBtn('↻ Re-Seed Morphogens', () => { resetTuringSandbox(); LS.toast('Re-seeded Gray-Scott grid'); }, true);
        } else if (exp.sandboxType === 'neuron') {
          addBtn('Load Digit "7"', () => { sandboxState.digitGrid = [...TEMPLATES_5X5[7]]; sandboxState.neuronPreset = '7'; buildSandboxControls(exp); }, sandboxState.neuronPreset === '7');
          addBtn('Load Digit "3"', () => { sandboxState.digitGrid = [...TEMPLATES_5X5[3]]; sandboxState.neuronPreset = '3'; buildSandboxControls(exp); }, sandboxState.neuronPreset === '3');
          addBtn('Clear Grid', () => { sandboxState.digitGrid = new Array(25).fill(0); sandboxState.neuronPreset = 'clear'; buildSandboxControls(exp); }, sandboxState.neuronPreset === 'clear');
        } else if (exp.sandboxType === 'ml4') {
          ['01 LinReg', '02 K-Means', '03 SVM', '04 Tree'].forEach((lbl, i) => {
            addBtn(lbl, () => { sandboxState.mlAlgoIdx = i; buildSandboxControls(exp); }, i === sandboxState.mlAlgoIdx);
          });
        } else if (exp.sandboxType === 'shuffle') {
          addBtn('↻ Re-Sample Tracks', () => { sandboxState.shuffleSeed += 1; }, true);
        } else if (exp.sandboxType === 'softmax') {
          [0.3, 0.7, 1.4].forEach((tv) => {
            addBtn(`Temp T=${tv}`, () => { sandboxState.softmaxTemp = tv; buildSandboxControls(exp); }, sandboxState.softmaxTemp === tv);
          });
        } else if (exp.sandboxType === 'planet' || exp.sandboxType === 'jelly') {
          addBtn('↻ Reset Phase', () => { modalT = 0; }, true);
        } else {
          addBtn('← Prev Layer', () => { sandboxState.transformerStep = (sandboxState.transformerStep + 7) % 8; });
          addBtn('Next Layer →', () => { sandboxState.transformerStep = (sandboxState.transformerStep + 1) % 8; }, true);
        }
      }


      function loop() {
        if (!activeModalExp || !modalCanvas || !modalCanvas.isConnected) { activeModalExp = null; return; }
        if (LS.reduced) return;
        if (!document.hidden) { modalT += 0.025; renderModalSandboxFrame(); }
        modalRaf = requestAnimationFrame(loop);
      }
      let visible = false;
      LS.mq.reduce.addEventListener('change', () => {
        cancelAnimationFrame(modalRaf);
        if (visible && activeModalExp) loop();
      });
      const observer = new IntersectionObserver(entries => {
        cancelAnimationFrame(modalRaf);
        visible = entries.at(-1).isIntersecting;
        if (visible && activeModalExp) loop();
      });
      LS.sandbox = {
        mount(canvas, controls, exp) {
          this.unmount();
          modalCanvas = canvas; controlsEl = controls; activeModalExp = exp; modalT = 0;
          canvas.addEventListener('pointerdown', onPD);
          canvas.addEventListener('pointermove', onPM);
          buildSandboxControls(exp);
          renderModalSandboxFrame();
          observer.observe(canvas);
        },
        unmount() {
          visible = false;
          observer.disconnect();
          cancelAnimationFrame(modalRaf);
          if (modalCanvas) { modalCanvas.removeEventListener('pointerdown', onPD); modalCanvas.removeEventListener('pointermove', onPM); }
          activeModalExp = null; modalCanvas = null; controlsEl = null;
        },
      };
})();
