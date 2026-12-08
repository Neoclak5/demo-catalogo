/* Cruza dos planillas que deberían decir lo mismo. Puntúa cada par por número, importe, fecha y parecido del nombre. */
(() => {
  const { h, crudo, plata, num, pl } = D, hoy = D.iso(D.hoy()), f = (n) => D.fecha(D.mas(hoy, -n), 'num');
  const A0 = `Fecha;Número;Proveedor;Total
${f(38)};0003-00012841;Papelera Cisne SRL;184.250,00
${f(36)};0001-00004410;Química Lima SA;96.800,50
${f(35)};0012-00088123;Transporte Ruta Dos;45.000,00
${f(33)};0003-00012877;Papelera Cisne SRL;212.400,00
${f(31)};0005-00001902;Imprenta Tres Tintas;58.300,00
${f(29)};0002-00033071;Electricidad Voltán;327.915,00
${f(27)};0001-00004459;Química Lima SA;101.250,00
${f(26)};0007-00000518;Estudio Olmos;150.000,00
${f(24)};0012-00088301;Transporte Ruta Dos;45.000,00
${f(21)};0009-00007714;Limpieza Reluz;88.600,00
${f(19)};0003-00012950;Papelera Cisne SRL;176.980,00
${f(16)};0004-00020066;Insumos Delta;64.720,00
${f(14)};0002-00033198;Electricidad Voltán;298.440,00
${f(11)};0012-00088477;Transporte Ruta Dos;52.000,00
${f(8)};0001-00004502;Química Lima SA;99.375,25
${f(5)};0005-00001944;Imprenta Tres Tintas;73.100,00`;
  const B0 = `Fecha;Comprobante;Nombre;Importe
${f(38)};3-12841;PAPELERA CISNE;184250
${f(36)};1-4410;Quimica Lima;96800,5
${f(34)};12-88123;Transp. Ruta 2;45000
${f(33)};3-12877;Papelera Cisne;221400
${f(31)};5-1920;Imprenta 3 Tintas;58300
${f(29)};2-33071;Electricidad Voltan;327915
${f(29)};2-33071;Electricidad Voltan;327915
${f(27)};1-4459;Quimica Lima;101250
${f(25)};;Olmos estudio;150000
${f(24)};12-88301;Transp. Ruta 2;45000
${f(19)};3-12950;Papelera Cisne;176980
${f(16)};4-20066;Insumos Delta;64270
${f(12)};2-33198;Electricidad Voltan;298440
${f(11)};12-88477;Transp. Ruta 2;52000
${f(9)};8-311;Ferretería Nudo;31500
${f(8)};1-4502;Quimica Lima;99375,25`;
  const s = D.estado(() => ({ a: A0, b: B0, tol: 1, dias: 5, dec: {}, v: 'todo' }), 2);
  const fec = (t) => { const m = String(t).trim().match(/^(\d\d?)[/.-](\d\d?)[/.-](\d{2,4})/), n = String(t).trim().match(/^(\d{4})-(\d\d)-(\d\d)/); return n ? n[0] : m ? `${m[3].length === 2 ? '20' + m[3] : m[3]}-${D.p2(m[2])}-${D.p2(m[1])}` : ''; };
  const nume = (t) => String(t || '').split(/[-\s]+/).map((x) => x.replace(/\D/g, '').replace(/^0+/, '')).filter(Boolean).join('-');
  const leer = (t) => { const r = D.leerTabla(t), c = (r[0] || []).map(D.normal), ix = (re, k) => { const i = c.findIndex((x) => re.test(x)); return i > -1 ? i : k; }, iF = ix(/fecha/, 0), iN = ix(/numero|comprob|factura|nro/, 1), iP = ix(/proveedor|nombre|razon|cliente|detalle/, 2), iT = ix(/total|importe|monto/, 3); return r.slice(1).map((x, i) => ({ i, fila: i + 2, f: fec(x[iF]), fo: x[iF] || '', n: nume(x[iN]), no: x[iN] || '', p: (x[iP] || '').trim(), t: D.aNumero(x[iT]) })).filter((x) => x.p || x.n || x.t); };
  const bi = (x) => { const t = ' ' + D.normal(x).replace(/[^a-z0-9 ]/g, '').replace(/\b(srl|sa|sas)\b/g, '').trim() + ' ', o = []; for (let i = 0; i < t.length - 1; i++) o.push(t.slice(i, i + 2)); return o; };
  const par = (a, b) => { const x = bi(a), y = bi(b).slice(); let k = 0; const l = x.length + y.length; x.forEach((g) => { const i = y.indexOf(g); if (i > -1) { k++; y.splice(i, 1); } }); return l ? (2 * k) / l : 0; };
  const digs = (n) => String(Math.round(n * 100)).split('').sort().join('');
  const cruzar = () => {
    const A = leer(s.a), B = leer(s.b), dup = new Set(), ps = [];
    B.forEach((x, i) => { if (B.slice(0, i).some((y) => !dup.has(y.i) && y.t === x.t && y.n === x.n && x.n && y.f === x.f)) dup.add(x.i); });
    A.forEach((a) => B.forEach((b) => { if (dup.has(b.i)) return; const dt = Math.abs(a.t - b.t), dd = a.f && b.f ? Math.abs(D.dias(a.f, b.f)) : 99, sp = par(a.p, b.p), num1 = a.n && a.n === b.n, im = dt <= s.tol, inv = !im && digs(a.t) === digs(b.t), p = (num1 ? 50 : 0) + (im ? 30 : inv ? 18 : dt / Math.max(a.t, 1) < .05 ? 8 : 0) + (dd === 0 ? 10 : dd <= s.dias ? 6 : 0) + sp * 15; if ((num1 && (im || inv || sp > .4)) || (im && sp > .35 && dd <= s.dias)) ps.push({ a, b, p, dt, dd, sp, num1, im, inv }); }));
    ps.sort((x, y) => y.p - x.p); const ua = new Set(), ub = new Set(), ok = [], dif = [];
    ps.forEach((x) => { const k = `${x.a.i}-${x.b.i}`; if (ua.has(x.a.i) || ub.has(x.b.i) || s.dec[k] === 'no') return; ua.add(x.a.i); ub.add(x.b.i); x.k = k; x.por = []; if (!x.im) x.por.push(x.inv ? `Importe con números cambiados de lugar: ${plata(x.a.t)} contra ${plata(x.b.t)}` : `Importe distinto por ${plata(x.dt)}`); if (!x.num1) x.por.push(x.b.n ? `Número distinto: ${x.a.no} contra ${x.b.no}` : 'Se cargó sin número'); if (x.dd > 0) x.por.push(`Fecha corrida ${pl(x.dd, 'día')}`); (x.im && x.num1 && x.dd <= s.dias) || s.dec[k] === 'si' ? ok.push(x) : dif.push(x); });
    return { A, B, ok, dif, fa: A.filter((a) => !ua.has(a.i)), fb: B.filter((b) => !ub.has(b.i) && !dup.has(b.i)), du: B.filter((b) => dup.has(b.i)) };
  };
  let R;
  const tb = (l, t) => h`<div class="tabla-marco"><table class="tabla apilada"><thead><tr><th>Fila</th><th>Fecha</th><th>Número</th><th>Nombre</th><th class="der">Importe</th></tr></thead><tbody>${l.map((x) => h`<tr><td data-t="Fila">${x.fila}</td><td data-t="Fecha">${x.fo}</td><td data-t="Número">${x.no || 'sin número'}</td><td class="todo"><b>${x.p}</b></td><td class="der" data-t="Importe">${plata(x.t)}</td></tr>`)}</tbody></table></div>`;
  const V = {
    resultado: () => { const ta = R.A.reduce((a, x) => a + (x.t || 0), 0), tb0 = R.B.reduce((a, x) => a + (x.t || 0), 0), seg = [['Coinciden', R.ok.length, 'var(--ok)'], ['Para revisar', R.dif.length, '#d99a00'], ['Faltan o sobran', R.fa.length + R.fb.length + R.du.length, 'var(--mal)']], tt = seg.reduce((a, x) => a + x[1], 0) || 1;
      return h`<div class="cifras"><div><span>Comprobantes recibidos</span><b>${plata(ta)}</b></div><div><span>Cargado en el sistema</span><b>${plata(tb0)}</b></div><div><span>Diferencia</span><b>${plata(ta - tb0)}</b></div></div><div class="apil" role="img" aria-label="${seg.map((x) => `${x[0]}: ${x[1]}`).join(', ')}">${seg.map((x) => (x[1] ? h`<i style="flex:${x[1]};background:${x[2]}"></i>` : ''))}</div><p class="ley">${seg.map((x) => h`<span><i style="background:${x[2]}"></i>${x[0]}: <b>${x[1]}</b></span>`)}</p>
      <h2 class="sub">Parecen el mismo, pero algo no cierra</h2>${R.dif.length ? h`<ul class="pares">${R.dif.map((x) => h`<li class="bloque"><div class="pp"><div><small>Comprobante, fila ${x.a.fila}</small><b>${x.a.p}</b><span>${x.a.fo}, ${x.a.no}</span><span class="im">${plata(x.a.t)}</span></div><div><small>Sistema, fila ${x.b.fila}</small><b>${x.b.p}</b><span>${x.b.fo}, ${x.b.no || 'sin número'}</span><span class="im">${plata(x.b.t)}</span></div></div><p class="pq">${x.por.join('. ')}.</p><div class="fila"><button class="boton chico" data-a="dec" data-k="${x.k}" data-v="si">Es el mismo</button><button class="boton claro chico" data-a="dec" data-k="${x.k}" data-v="no">Son distintos</button></div></li>`)}</ul>` : h`<div class="vacio"><b>No queda nada dudoso</b></div>`}
      ${R.fa.length ? h`<h2 class="sub">Faltan cargar en el sistema</h2>${tb(R.fa)}` : ''}${R.du.length ? h`<h2 class="sub">Cargados dos veces</h2>${tb(R.du)}` : ''}${R.fb.length ? h`<h2 class="sub">Están en el sistema, pero no hay comprobante</h2>${tb(R.fb)}` : ''}<div class="fila" style="margin-top:2rem"><button class="boton" data-a="bajar">Descargar el informe</button>${Object.keys(s.dec).length ? h`<button class="boton claro" data-a="deshacer">Deshacer mis decisiones</button>` : ''}</div>`; },
    coinciden: () => h`<div class="tabla-marco"><table class="tabla apilada"><thead><tr><th>Comprobante</th><th>En el sistema</th><th class="der">Importe</th><th>Cómo</th></tr></thead><tbody>${R.ok.map((x) => h`<tr><td><b>${x.a.p}</b><br><span class="chico suave">${x.a.no}</span></td><td>${x.b.p}<br><span class="chico suave">${x.b.no || 'sin número'}</span></td><td class="der" data-t="Importe">${plata(x.a.t)}</td><td class="chico">${s.dec[x.k] === 'si' ? 'Lo confirmaste vos' : x.dd ? `Fecha corrida ${pl(x.dd, 'día')}` : 'Todo igual'}</td></tr>`)}</tbody></table></div>`,
    planillas: () => h`<p style="margin-bottom:1rem;max-width:66ch">Pegá las dos planillas desde Excel, con títulos. Se procesan en tu navegador y no se suben a ningún lado.</p><form data-f="cargar"><div class="dos"><label class="campo"><span>Comprobantes recibidos</span><textarea name="a" rows="14" class="mono">${s.a}</textarea></label><label class="campo"><span>Lo cargado en el sistema</span><textarea name="b" rows="14" class="mono">${s.b}</textarea></label></div><div class="form" style="max-width:620px;margin-block:1rem">${D.campo({ n: 'Aceptar diferencias de hasta ($)', k: 'tol', v: s.tol, extra: 'inputmode="numeric"' })}${D.campo({ n: 'Aceptar fechas corridas hasta (días)', k: 'dias', v: s.dias, extra: 'inputmode="numeric"' })}</div><button class="boton">Cruzar las planillas</button></form>`,
  };
  D.clic({ dec: (b) => { s.dec[b.dataset.k] = b.dataset.v; D.pintar(); D.aviso(b.dataset.v === 'si' ? 'Anotado como el mismo' : 'Separados'); }, deshacer: () => { s.dec = {}; D.pintar(); }, bajar: () => { const l = (x, e, d) => [e, x.fo, x.no, x.p, x.t, d || '']; D.bajar('conciliacion.csv', D.aCsv([['Estado', 'Fecha', 'Número', 'Nombre', 'Importe', 'Detalle'], ...R.ok.map((x) => l(x.a, 'Coincide')), ...R.dif.map((x) => l(x.a, 'Revisar', x.por.join('. '))), ...R.fa.map((x) => l(x, 'Falta en el sistema')), ...R.du.map((x) => l(x, 'Cargado dos veces')), ...R.fb.map((x) => l(x, 'Sin comprobante'))])); } });
  D.envio({ cargar: (d) => { const a = leer(d.a), b = leer(d.b); if (!a.length || !b.length) return D.aviso('Las dos planillas necesitan títulos y al menos una fila'); if (a.length > 2000 || b.length > 2000) return D.aviso('La demo acepta hasta 2.000 filas por planilla'); s.a = d.a; s.b = d.b; s.tol = Math.max(0, D.aNumero(d.tol) || 0); s.dias = Math.max(0, D.aNumero(d.dias) || 0); s.dec = {}; D.ir('resultado'); } });
  D.iniciar({ vistas: [{ id: 'resultado', n: 'Resultado' }, { id: 'coinciden', n: 'Coinciden' }, { id: 'planillas', n: 'Planillas' }], pintar: (v) => { R = cruzar(); D.poner('#app', h`<header class="cab-d"><div class="caja"><p class="nombre">Administración Nogales</p><h1>${{ resultado: `De ${R.A.length} comprobantes, ${R.ok.length} ya cierran solos`, coinciden: 'Lo que cerró sin ayuda', planillas: 'Las dos planillas' }[v]}</h1></div></header><main class="caja cuerpo-d">${V[v]()}</main>`); } });
})();
