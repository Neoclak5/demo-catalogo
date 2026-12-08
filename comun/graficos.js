/* Gráficos SVG con lectura al pasar el mouse o tocar. Un solo eje, sin dependencias. */
(function () {
  const { h } = D; let n = 0; const G = {};
  const lindo = (m) => { if (m <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))), r = m / p; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p; };
  const base = (o, dib) => {
    const id = 'g' + ++n % 400, W = o.ancho || 720, H = o.alto || 250, L = o.izq || 56, B = 26, T = 12, R = o.der || 14, N = o.x.length;
    const mx = lindo(Math.max(...o.series.flatMap((s) => s.y.filter((v) => v != null)), ...(o.banda ? o.banda.flat().filter((v) => v != null) : []), 1)), f = o.f || ((v) => D.num(v));
    const X = (i) => L + (o.barras ? (i + .5) * ((W - L - R) / N) : (i / Math.max(1, N - 1)) * (W - L - R)), Y = (v) => T + (1 - v / mx) * (H - T - B), cada = Math.ceil(N / (W < 600 ? 7 : 8));
    G[id] = { o, X, W, H, f, N, L, R };
    return h`<figure class="graf" data-g="${id}">${o.series.length > 1 ? h`<figcaption>${o.series.map((s) => h`<span><i style="background:${s.c}" class="${s.dash ? 'dash' : ''}"></i>${s.n}</span>`)}</figcaption>` : ''}<div class="graf-m"><svg class="grafico ${W < 600 ? 'medio' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.titulo || ''}">${[0, .5, 1].map((k) => h`<path class="eje" d="M${L} ${Y(mx * k)}H${W - R}"/><text x="${L - 8}" y="${Y(mx * k) + 4}" text-anchor="end">${f(mx * k)}</text>`)}${o.x.map((t, i) => (i % cada === 0 ? h`<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${t}</text>` : ''))}${dib(X, Y, mx, { W, H, L, R, T, B, N })}<path class="cruz" d="M0 ${T}V${H - B}" hidden/></svg><div class="globo" hidden></div></div></figure>`;
  };
  D.linea = (o) => base(o, (X, Y, mx, g) => h`${o.corte != null ? h`<rect x="${X(o.corte)}" y="${g.T}" width="${g.W - g.R - X(o.corte)}" height="${g.H - g.T - g.B}" fill="var(--tinta)" fill-opacity=".05"/>` : ''}${o.banda ? h`<path d="${(() => { const p = o.banda.map((b, i) => (b[0] == null ? null : [i, b[0], b[1]])).filter(Boolean); return p.length ? 'M' + p.map(([i, , a]) => `${X(i).toFixed(1)} ${Y(a).toFixed(1)}`).join('L') + 'L' + p.slice().reverse().map(([i, b]) => `${X(i).toFixed(1)} ${Y(b).toFixed(1)}`).join('L') + 'Z' : ''; })()}" fill="${o.series[o.series.length - 1].c}" fill-opacity=".16"/>` : ''}${o.series.map((s) => { let d = '', pl = false; s.y.forEach((v, i) => { if (v == null) { pl = false; return; } d += `${pl ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`; pl = true; }); return h`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.2" stroke-linejoin="round" ${D.crudo(s.dash ? 'stroke-dasharray="6 4"' : '')}/>`; })}`);
  D.columnas = (o) => base(Object.assign({ barras: true }, o), (X, Y, mx, g) => { const a = (g.W - g.L - g.R) / g.N, k = o.series.length, w = Math.min(26, (a - 4) / k - 2); return o.series.map((s, j) => s.y.map((v, i) => (v > 0 ? h`<path d="M${(X(i) - (k * (w + 2)) / 2 + j * (w + 2) + 1).toFixed(1)} ${Y(0)}v${(-(Y(0) - Y(v)) + Math.min(4, Y(0) - Y(v))).toFixed(1)}q0 -4 4 -4h${(w - 8).toFixed(1)}q4 0 4 4V${Y(0)}z" fill="${(o.marca && o.marca(i)) || s.c}"/>` : ''))); });
  const mover = (e) => {
    const f = e.target.closest && e.target.closest('[data-g]'); if (!f || !G[f.dataset.g]) return;
    const g = G[f.dataset.g], m = D.$('.graf-m', f), r = m.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * g.W; let i = 0, b = 1e9;
    for (let k = 0; k < g.N; k++) { const d = Math.abs(g.X(k) - x); if (d < b) { b = d; i = k; } }
    const gl = D.$('.globo', f), c = D.$('.cruz', f); gl.hidden = false; c.removeAttribute('hidden'); c.setAttribute('transform', `translate(${g.X(i)} 0)`);
    gl.innerHTML = String(h`<b>${(g.o.largo || g.o.x)[i]}</b>${g.o.series.map((s) => (s.y[i] == null ? '' : h`<span><i style="background:${s.c}"></i>${g.o.series.length > 1 ? s.n + ' ' : ''}${g.f(s.y[i])}</span>`))}`);
    const p = (g.X(i) / g.W) * 100; gl.style.left = p + '%'; gl.style.translate = p > 70 ? '-105% 0' : '8px 0';
  };
  document.addEventListener('pointermove', mover); document.addEventListener('pointerdown', mover);
  document.addEventListener('pointerout', (e) => { const f = e.target.closest && e.target.closest('[data-g]'); if (f && !f.contains(e.relatedTarget)) { D.$('.globo', f).hidden = true; D.$('.cruz', f).setAttribute('hidden', ''); } });
})();
