/* Motor de reservas: disponibilidad real por unidad, tarifas por temporada, seña simulada y panel. */
(function () {
  'use strict';
  const { h, crudo, plata, num, pl } = D;
  const N = window.NEGOCIO;
  const hoy = D.iso(D.hoy());
  const props = N.modo === 'propiedades', camas = N.modo === 'camas';
  const U = N.palabra || ['habitación', 'habitaciones'];

  /* ---------- Datos ---------- */
  const solapa = (r, a, b) => r.estado !== 'cancelada' && r.desde < b && r.hasta > a;
  const tipo = (id) => s.tipos.find((t) => t.id === id);
  const libres = (t, a, b, sin) => {
    const oc = new Set();
    s.reservas.forEach((r) => { if (r.id !== sin && r.tipo === t.id && solapa(r, a, b)) r.plazas.forEach((p) => oc.add(p)); });
    return Array.from({ length: t.cant }, (_, i) => i + 1).filter((i) => !oc.has(i));
  };
  const necesita = (t, pers) => (camas && t.por === 'persona' ? pers : 1);
  const entra = (t, pers) => (camas && t.por === 'persona' ? pers <= t.cant : pers <= t.cap);
  const temporada = (d) => { const md = d.slice(5); return s.temporadas.find((t) => (t.desde <= t.hasta ? md >= t.desde && md <= t.hasta : md >= t.desde || md <= t.hasta)) || { n: 'Temporada baja', x: 1 }; };
  const red = (n) => Math.round(n / 500) * 500;
  const noche = (t, d) => red(t.precio * temporada(d).x);
  const cotizar = (t, a, b, pers) => {
    const g = [];
    for (let d = a; d < b; d = D.mas(d, 1)) { const p = noche(t, d), u = g[g.length - 1]; if (u && u.p === p) u.c++; else g.push({ p, c: 1, n: temporada(d).n }); }
    const k = necesita(t, pers), total = g.reduce((x, y) => x + y.p * y.c, 0) * k;
    return { g, k, total, sena: red((total * s.sena) / 100) };
  };
  const minimo = (a) => { const t = temporada(a); return t.min || N.minNoches || 1; };

  const crear = () => {
    const x = { tipos: N.tipos.map((t) => Object.assign({ cant: 1 }, t)), temporadas: N.temporadas.map((t) => Object.assign({}, t)), sena: N.sena || 30, comision: 15, reservas: [], b: { desde: '', hasta: '', pers: 2 }, f: {}, desde: hoy, n: N.primera };
    s = x;
    const r = D.azar(N.semilla), gente = N.gente || ['Familia Ortiz', 'Camila R.', 'Grupo Escalada', 'Julián S.', 'Nora y Beto', 'Martina F.', 'Pareja Lemos', 'Ignacio V.', 'Familia Paz', 'Lucía D.', 'Ramiro C.', 'Ana y Leo', 'Familia Godoy', 'Victoria M.'];
    const origenes = N.origenes || ['Directa', 'Directa', 'Booking', 'Teléfono', 'Airbnb'];
    x.tipos.forEach((t) => {
      for (let p = 1; p <= t.cant; p++) {
        let d = D.mas(hoy, -Math.floor(r() * 5));
        while (D.dias(hoy, d) < (props ? 85 : 48)) {
          d = D.mas(d, Math.floor(r() * (props ? 12 : 1 + (1 - N.llenado) * 14)));
          const min = minimo(d), k = props ? min * (1 + Math.floor(r() * 2)) : Math.max(min, 1 + Math.floor(r() * 5)), b = D.mas(d, k);
          if (r() < N.llenado) {
            const pers = camas && t.por === 'persona' ? 1 : 1 + Math.floor(r() * t.cap), q = cotizar(t, d, b, pers), o = origenes[Math.floor(r() * origenes.length)];
            x.reservas.push({ id: x.n++, tipo: t.id, plazas: [p], desde: d, hasta: b, pers, nombre: gente[Math.floor(r() * gente.length)], estado: 'confirmada', origen: o, total: q.total, sena: q.sena, pago: 'Seña cobrada', cuando: D.mas(hoy, -3 - Math.floor(r() * 30)) + 'T10:00' });
          }
          d = b;
        }
      }
    });
    /* Dos pedidos sin responder, para que el panel tenga algo que hacer */
    let faltan = 2;
    for (const t of x.tipos) for (let i = 4; i < 60 && faltan; i += 3) {
      const a = D.mas(hoy, i), b = D.mas(a, Math.max(minimo(a), 3)), l = libres(t, a, b);
      if (l.length) { const pers = Math.min(2, camas && t.por === 'persona' ? t.cant : t.cap), k = necesita(t, pers); if (l.length < k) continue; const q = cotizar(t, a, b, pers); x.reservas.push({ id: x.n++, tipo: t.id, plazas: l.slice(0, k), desde: a, hasta: b, pers, nombre: ['Florencia A.', 'Familia Rivas'][faltan - 1], tel: '', estado: 'pendiente', origen: 'Directa', total: q.total, sena: q.sena, pago: faltan === 2 ? 'Seña pagada, sin revisar' : 'Va a transferir', nota: faltan === 2 ? 'Llegamos cerca de las 22' : '', cuando: D.ahora() }); faltan--; break; }
    }
    return x;
  };
  let s;
  s = D.estado(crear, 4);

  /* ---------- Dibujos: planos hechos con los datos de cada lugar ---------- */
  const plano = (p) => {
    const W = 200, H = 130, o = [];
    const cama = (x, y, w, l) => `<rect x="${x}" y="${y}" width="${w}" height="${l}" rx="3" fill="var(--plano-cama)"/><rect x="${x}" y="${y + 13}" width="${w}" height="${l - 13}" rx="3" fill="var(--plano-manta)"/>${w > 28 ? `<rect x="${x + 4}" y="${y + 3}" width="${w / 2 - 6}" height="8" rx="3" fill="#fff"/><rect x="${x + w / 2 + 2}" y="${y + 3}" width="${w / 2 - 6}" height="8" rx="3" fill="#fff"/>` : `<rect x="${x + 4}" y="${y + 3}" width="${w - 8}" height="8" rx="3" fill="#fff"/>`}`;
    const bano = p.bano !== false, bx = W - 52;
    let x = 14;
    (p.camas || []).forEach((c) => { const w = c === 'doble' ? 40 : 23; o.push(cama(x, 12, w, 50)); if (c === 'cucheta') o.push(`<path d="M${x} 62h${w}M${x} 12v50M${x + w} 12v50" stroke="var(--plano-muro)" stroke-width="3"/><path d="M${x + 4} 68v-6M${x + w - 4} 68v-6" stroke="var(--plano-muro)" stroke-width="2"/>`); x += w + 9; });
    if (bano) o.push(`<path d="M${bx} 6v42M${bx} 48h16M${W - 12} 48h6" stroke="var(--plano-muro)" stroke-width="4"/><rect x="${bx + 6}" y="10" width="17" height="17" rx="2" fill="none" stroke="var(--plano-muro)" stroke-width="1.6"/><circle cx="${bx + 14.5}" cy="18.500" r="2" fill="var(--plano-muro)"/><ellipse cx="${bx + 36}" cy="20" rx="6" ry="8" fill="#fff" stroke="var(--plano-muro)" stroke-width="1.6"/>`);
    if (p.cocina) o.push(`<rect x="${W - 60}" y="${H - 22}" width="46" height="13" fill="#fff" stroke="var(--plano-muro)" stroke-width="1.6"/><circle cx="${W - 51}" cy="${H - 15.500}" r="3.500" fill="none" stroke="var(--plano-muro)"/><circle cx="${W - 41}" cy="${H - 15.500}" r="3.500" fill="none" stroke="var(--plano-muro)"/>`);
    if (p.mesa) o.push(`<circle cx="${W / 2 - 18}" cy="${H - 34}" r="11" fill="#fff" stroke="var(--plano-muro)" stroke-width="1.6"/>`);
    if (p.sillon) o.push(`<rect x="14" y="${H - 40}" width="44" height="17" rx="5" fill="var(--plano-manta)"/>`);
    if (p.balcon) o.push(`<path d="M14 ${H - 4}h70" stroke="var(--plano-vista)" stroke-width="5"/><path d="M14 ${H + 12}h70M14 ${H - 4}v16M84 ${H - 4}v16" stroke="var(--plano-muro)" stroke-width="1.6" stroke-dasharray="3 3"/>`);
    return crudo(`<svg class="plano" viewBox="0 0 ${W} ${H + 16}" role="img" aria-label="Plano ilustrativo"><rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="var(--plano-piso)" stroke="var(--plano-muro)" stroke-width="5"/>${p.ventana !== false && !p.balcon ? `<path d="M30 ${H - 4}h50" stroke="var(--plano-vista)" stroke-width="5"/>` : ''}${o.join('')}<path d="M${W - 92} ${H - 4}h24" stroke="var(--plano-piso)" stroke-width="6"/><path d="M${W - 92} ${H - 4}v-24a24 24 0 0 1 24 24" fill="none" stroke="var(--plano-muro)" stroke-width="1.4"/></svg>`);
  };
  /* Frente del edificio: cada ventana es una habitación; las encendidas están libres esa noche */
  const FRENTE = {
    edificio: (a, b) => {
      const v = []; s.tipos.forEach((t) => { const l = libres(t, a, b); for (let i = 1; i <= t.cant; i++) v.push([l.includes(i), t.n]); });
      const c = 6, f = Math.ceil(v.length / c), W = c * 46 + 20, H = f * 50 + 70;
      return h`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${v.filter((x) => x[0]).length} de ${v.length} habitaciones libres"><rect width="${W}" height="${H}" fill="var(--frente)"/><rect y="0" width="${W}" height="8" fill="var(--frente-2)"/>${v.map(([l, n], i) => h`<g transform="translate(${18 + (i % c) * 46} ${22 + Math.floor(i / c) * 50})"><rect width="30" height="34" fill="${l ? 'var(--luz)' : 'var(--apagada)'}"><title>${n}: ${l ? 'libre' : 'ocupada'}</title></rect><path d="M15 0v34M-3 37h36" stroke="var(--frente-2)" stroke-width="3"/></g>`)}<rect x="${W / 2 - 24}" y="${H - 42}" width="48" height="42" fill="var(--frente-2)"/><rect x="${W / 2 - 40}" y="${H - 48}" width="80" height="7" fill="var(--luz)"/></svg>`;
    },
    cuchetas: (a, b) => {
      const ts = s.tipos.filter((t) => t.por === 'persona');
      return h`<div class="cuchetas" role="img" aria-label="${ts.map((t) => `${t.n}: ${libres(t, a, b).length} camas libres`).join('. ')}">${ts.map((t) => { const l = libres(t, a, b); return h`<div><b>${t.n}</b><svg viewBox="0 0 ${(t.cant / 2) * 62 + 4} 62">${Array.from({ length: t.cant }, (_, i) => { const x = Math.floor(i / 2) * 62 + 4, y = i % 2 ? 38 : 8, ok = l.includes(i + 1); return h`<g><rect x="${x}" y="${y}" width="54" height="14" rx="4" fill="${ok ? 'var(--luz)' : 'var(--apagada)'}"><title>Cama ${i + 1}: ${ok ? 'libre' : 'ocupada'}</title></rect><rect x="${x + 2}" y="${y - 5}" width="14" height="8" rx="3" fill="#fff"/></g>`; })}${Array.from({ length: t.cant / 2 }, (_, i) => h`<path d="M${i * 62 + 4} 2v58M${i * 62 + 58} 2v58" stroke="var(--tinta)" stroke-width="4" stroke-linecap="round"/>`)}</svg><span>${pl(l.length, 'cama libre', 'camas libres')}</span></div>`; })}</div>`;
    },
    casa: (a, b) => {
      const v = []; s.tipos.forEach((t) => { const l = libres(t, a, b); for (let i = 1; i <= t.cant; i++) v.push(l.includes(i)); });
      return h`<svg viewBox="0 0 420 300" role="img" aria-label="${v.filter(Boolean).length} de ${v.length} habitaciones libres"><rect width="420" height="300" fill="var(--cielo)"/><circle cx="350" cy="58" r="26" fill="var(--sol)"/><path d="M0 210q50-14 100 0t100 0 100 0 120 0v90H0z" fill="var(--mar)"/><path d="M0 250q210-40 420 0v50H0z" fill="var(--arena)"/><path d="M60 130L190 52l130 78z" fill="var(--techo)"/><path d="M78 130h224v130H78z" fill="var(--frente)"/><path d="M250 60h22v45h-22z" fill="var(--techo)"/>${v.map((l, i) => h`<g transform="translate(${96 + (i % 3) * 70} ${i < 3 ? 146 : 204})"><rect width="44" height="38" fill="${l ? 'var(--luz)' : 'var(--apagada)'}"/><path d="M22 0v38M0 19h44" stroke="var(--frente)" stroke-width="4"/></g>`)}${v.length < 6 ? h`<rect x="${96 + (v.length % 3) * 70 + 4}" y="204" width="34" height="56" rx="17" fill="var(--techo)"/>` : ''}</svg>`;
    },
    mapa: (a, b) => h`<div class="mapa"><svg viewBox="0 0 520 360" aria-hidden="true"><rect width="520" height="360" fill="var(--tierra)"/>${[40, 90, 140, 190, 240, 290].map((y) => crudo(`<path d="M0 ${y}L420 ${y + 22}" stroke="var(--calle)" stroke-width="5"/>`))}${[50, 110, 170, 230, 290, 350].map((x) => crudo(`<path d="M${x} 0L${x - 26} 360" stroke="var(--calle)" stroke-width="5"/>`))}<path d="M392 0c34 50-18 92 12 142s60 40 34 98-40 70-18 120h100V0z" fill="var(--arena)"/><path d="M416 0c34 50-18 92 12 142s60 40 34 98-40 70-18 120h80V0z" fill="var(--mar)"/><rect x="120" y="150" width="62" height="46" rx="6" fill="var(--plaza)"/></svg>${s.tipos.map((t) => { const ok = !a || libres(t, a, b).length; return h`<a class="pin ${ok ? '' : 'no'}" style="left:${t.xy[0] / 5.2}%;top:${t.xy[1] / 3.6}%" href="#cliente/${t.id}" aria-label="${t.n}${ok ? '' : ', ocupada en esas fechas'}">${plata(noche(t, a || D.mas(hoy, 21)) / 1000)}k</a>`; })}</div>`,
  };

  /* ---------- Calendario ---------- */
  let mes = null, sel = null;
  const calendario = (o) => {
    const base = D.de((mes || o.desde || hoy).slice(0, 8) + '01');
    const lleno = (d) => { const b = D.mas(d, 1); return o.tipo ? !libres(tipo(o.tipo), d, b).length : !s.tipos.some((t) => entra(t, s.b.pers) && libres(t, d, b).length >= necesita(t, s.b.pers)); };
    const uno = (n) => {
      const f = new Date(base.getFullYear(), base.getMonth() + n, 1), dm = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), ini = (f.getDay() + 6) % 7;
      return h`<div class="mes"><h4>${D.mayus(D.MESES[f.getMonth()])} ${f.getFullYear()}</h4><div class="dias">${['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map((x) => h`<span>${x}</span>`)}${Array.from({ length: ini }, () => h`<i></i>`)}${Array.from({ length: dm }, (_, i) => {
        const d = D.iso(new Date(f.getFullYear(), f.getMonth(), i + 1)), pas = d < hoy, ll = !pas && lleno(d), salida = o.desde && !o.hasta && d > o.desde && ll && !lleno(D.mas(d, -1));
        const cl = [d === o.desde ? 'ini' : '', d === o.hasta ? 'fin' : '', o.desde && o.hasta && d > o.desde && d < o.hasta ? 'entre' : '', ll ? 'lleno' : ''].join(' ');
        return h`<button type="button" class="${cl}" data-a="dia" data-d="${d}" data-k="d-${d}" ${crudo(pas || (ll && !salida) ? 'disabled' : '')} aria-label="${D.fecha(d, 'larga')}${ll ? ', completo' : ''}" aria-pressed="${d === o.desde || d === o.hasta ? 'true' : 'false'}">${i + 1}</button>`;
      })}</div></div>`;
    };
    return h`<div class="cal"><div class="fila entre"><button type="button" class="boton claro chico" data-a="mes" data-n="-1" ${crudo(D.iso(base) <= hoy ? 'disabled' : '')}>Mes anterior</button><button type="button" class="boton claro chico" data-a="mes" data-n="1">Mes siguiente</button></div><div class="meses">${uno(0)}${uno(1)}</div><p class="nota" role="status">${!o.desde ? 'Tocá el día de llegada.' : !o.hasta ? `Llegada el ${D.fecha(o.desde, 'larga')}. Ahora tocá el día de salida${minimo(o.desde) > 1 ? ` (mínimo ${minimo(o.desde)} noches)` : ''}.` : `Del ${D.fecha(o.desde, 'larga')} al ${D.fecha(o.hasta, 'larga')}, ${pl(D.dias(o.desde, o.hasta), 'noche')}.`}</p></div>`;
  };
  const pintarCal = () => { const v = D.$('#cal'); if (v) D.poner(v, calendario(sel)); };
  const abrirCal = () => { sel = { desde: s.b.desde, hasta: s.b.hasta }; mes = null; D.ventana('Elegí las fechas', h`<div id="cal"></div>`, 'grande'); pintarCal(); };

  /* ---------- Vista del huésped ---------- */
  const alternativa = (t, a, b, pers) => {
    const n = D.dias(a, b);
    for (let i = 1; i <= 21; i++) for (const k of [i, -i]) { const x = D.mas(a, k); if (x < hoy) continue; const y = D.mas(x, n); if (n >= minimo(x) && libres(t, x, y).length >= necesita(t, pers)) return [x, y]; }
    return null;
  };
  const buscador = () => h`<form class="busca" data-f="buscar"><button type="button" class="fechas" data-a="fechas"><span>Fechas</span><b>${s.b.desde ? `${D.fecha(s.b.desde, 'media')} al ${D.fecha(s.b.hasta, 'media')}` : 'Elegir llegada y salida'}</b></button><label class="cuantos"><span>${camas ? 'Personas' : 'Huéspedes'}</span><select data-i="pers">${Array.from({ length: N.maxPers || 6 }, (_, i) => h`<option ${crudo(i + 1 === s.b.pers ? 'selected' : '')}>${i + 1}</option>`)}</select></label><button class="boton" ${crudo(s.b.desde ? 'type="submit"' : 'type="button" data-a="fechas"')}>Ver lugar</button></form>`;

  const precioTxt = (t) => { const { desde: a, hasta: b, pers } = s.b; if (!a) return h`<p class="desde">Desde <b>${plata(red(t.precio))}</b> ${t.por === 'persona' ? 'por persona y noche' : 'la noche'}</p>`; const q = cotizar(t, a, b, pers); return h`<p class="desde"><b>${plata(q.total)}</b> ${pl(D.dias(a, b), 'noche')}${q.k > 1 ? `, ${q.k} camas` : ''}</p>`; };
  const accion = (t) => {
    const { desde: a, hasta: b, pers } = s.b;
    if (!entra(t, pers)) return h`<p class="suave">Hasta ${pl(camas && t.por === 'persona' ? t.cant : t.cap, 'persona')}</p>`;
    if (!a) return h`<button class="boton claro" data-a="fechas">Elegir fechas</button>`;
    const l = libres(t, a, b);
    if (l.length >= necesita(t, pers) && D.dias(a, b) >= minimo(a)) return h`<div class="pila" style="gap:.35rem"><button class="boton" data-a="reservar" data-id="${t.id}">Reservar</button>${l.length <= 2 && t.cant > 2 ? h`<span class="chico">${l.length === 1 ? 'Queda' : 'Quedan'} ${l.length}</span>` : ''}</div>`;
    const x = alternativa(t, a, b, pers);
    return h`<div class="pila" style="gap:.35rem"><span class="estado mal">${D.dias(a, b) < minimo(a) ? `Mínimo ${minimo(a)} noches` : 'Completo en esas fechas'}</span>${x && h`<button class="enlace" data-a="mover" data-d="${x[0]}" data-h="${x[1]}">Hay lugar del ${D.fecha(x[0])} al ${D.fecha(x[1])}</button>`}</div>`;
  };
  const filtrar = () => s.tipos.filter((t) => (!s.f.zona || t.zona === s.f.zona) && (!s.f.amb || t.amb >= +s.f.amb) && (!s.f.masc || t.masc) && (!props || entra(t, s.b.pers)) && (!s.f.solo || !s.b.desde || libres(t, s.b.desde, s.b.hasta).length));
  const ficha = (t) => h`<li><a class="dibujo" ${crudo(props ? `href="#cliente/${t.id}" tabindex="-1" aria-hidden="true"` : '')}>${plano(t.plano)}</a><div class="cuerpo"><h3>${props ? h`<a href="#cliente/${t.id}">${t.n}</a>` : t.n}</h3><p>${t.desc}</p><p class="chico suave">${[props ? `${t.zona}, ${pl(t.amb, 'ambiente')}` : '', t.por === 'persona' ? `${t.cant} camas` : `Hasta ${pl(t.cap, 'persona')}`, ...(t.tiene || [])].filter(Boolean).join(', ')}</p></div><div class="precio">${precioTxt(t)}${props ? h`<a class="boton claro" href="#cliente/${t.id}">Ver fechas</a>` : accion(t)}</div></li>`;

  const cliente = (sub) => {
    if (props && sub[0] && tipo(sub[0])) return detalle(tipo(sub[0]));
    const a = s.b.desde || hoy, b = s.b.desde ? s.b.hasta : D.mas(hoy, 1), l = filtrar();
    D.poner('#app', h`<header class="portada f-${N.frente}"><div class="caja"><div class="txt"><p class="nombre">${N.nombre}</p><h1>${N.titular}</h1><p class="baj">${N.texto}</p>${buscador()}</div><figure>${FRENTE[N.frente](props ? s.b.desde : a, b)}${N.epigrafe && h`<figcaption>${N.epigrafe.replace('{noche}', s.b.desde ? 'en las fechas que elegiste' : 'esta noche')}</figcaption>`}</figure></div></header>
      <main class="caja lugares" id="lugares"><div class="fila entre"><h2>${s.b.desde ? `${D.mayus(D.fecha(s.b.desde, 'media'))} al ${D.fecha(s.b.hasta, 'media')}, ${pl(s.b.pers, 'persona')}` : N.tituloLista}</h2>${s.b.desde && h`<button class="enlace" data-a="limpiar">Borrar fechas</button>`}</div>
      ${props && h`<div class="fila filtros-p"><label>Zona <select data-i="f" name="zona"><option value="">Todas</option>${[...new Set(s.tipos.map((t) => t.zona))].map((z) => h`<option ${crudo(s.f.zona === z ? 'selected' : '')}>${z}</option>`)}</select></label><label>Ambientes <select data-i="f" name="amb">${[['', 'Todos'], [2, '2 o más'], [3, '3 o más'], [4, '4 o más']].map(([v, n]) => h`<option value="${v}" ${crudo(String(s.f.amb || '') === String(v) ? 'selected' : '')}>${n}</option>`)}</select></label><label class="tilde"><input type="checkbox" data-i="f" name="masc" ${crudo(s.f.masc ? 'checked' : '')}> Acepta mascotas</label>${s.b.desde && h`<label class="tilde"><input type="checkbox" data-i="f" name="solo" ${crudo(s.f.solo ? 'checked' : '')}> Solo libres</label>`}</div>`}
      ${l.length ? h`<ul class="fichas">${l.map(ficha)}</ul>` : h`<div class="vacio"><b>No hay propiedades con esos filtros</b><button class="enlace" data-a="sin-filtros">Quitar filtros</button></div>`}</main>
      ${N.secciones ? h`<section class="mas"><div class="caja">${N.secciones.map(([t, x]) => h`<div><h2>${t}</h2><p>${x}</p></div>`)}</div></section>` : ''}
      <section class="caja mi"><h2>¿Ya reservaste?</h2><form class="fila" data-f="codigo"><label class="campo"><span>Código de reserva</span><input name="c" inputmode="numeric" required placeholder="${s.n - 1}"></label><button class="boton claro" style="align-self:end">Ver mi reserva</button></form></section>
      <footer class="pie"><div class="caja">${N.datos.map((x) => h`<p>${x}</p>`)}<p>Negocio ficticio, hecho para mostrar cómo funciona.</p></div></footer>`);
  };
  const detalle = (t) => {
    sel = sel && sel.tipo === t.id ? sel : { tipo: t.id, desde: s.b.desde && libres(t, s.b.desde, s.b.hasta).length ? s.b.desde : '', hasta: s.b.desde && libres(t, s.b.desde, s.b.hasta).length ? s.b.hasta : '' };
    const ok = sel.desde && sel.hasta, q = ok && cotizar(t, sel.desde, sel.hasta, s.b.pers);
    D.poner('#app', h`<main class="caja det"><a class="enlace" href="#cliente">Volver a todas las propiedades</a><div class="det-g"><div><h1>${t.n}</h1><p class="suave">${t.zona}, ${pl(t.amb, 'ambiente')}, hasta ${pl(t.cap, 'persona')}</p><div class="dibujo">${plano(t.plano)}</div><p>${t.desc}</p><ul class="tiene">${(t.tiene || []).map((x) => h`<li>${x}</li>`)}</ul></div><div class="pila"><h2>Disponibilidad</h2><div id="cal">${calendario(sel)}</div>${q ? h`<div class="bloque"><table class="tabla">${q.g.map((g) => h`<tr><td>${pl(g.c, 'noche')} a ${plata(g.p)}<br><span class="chico suave">${g.n}</span></td><td class="der">${plata(g.p * g.c)}</td></tr>`)}<tr><td><b>Total</b></td><td class="der"><b>${plata(q.total)}</b></td></tr><tr><td>Seña para reservar (${s.sena}%)</td><td class="der">${plata(q.sena)}</td></tr></table><button class="boton ancho" style="margin-top:1rem" data-a="reservar" data-id="${t.id}">Pedir la reserva</button></div>` : ''}</div></div></main><footer class="pie"><div class="caja">${N.datos.map((x) => h`<p>${x}</p>`)}<p>Negocio ficticio, hecho para mostrar cómo funciona.</p></div></footer>`);
  };
  const MSJ = (r) => { const t = tipo(r.tipo); return [`*Pedido de reserva ${r.id}*`, N.nombre, '', `${t.n}${r.plazas.length > 1 ? ` (${r.plazas.length} camas)` : ''}`, `Llegada: ${D.fecha(r.desde, 'larga')}`, `Salida: ${D.fecha(r.hasta, 'larga')} (${pl(D.dias(r.desde, r.hasta), 'noche')})`, `Personas: ${r.pers}`, `Total: ${plata(r.total)}`, `*Seña: ${plata(r.sena)}*, ${r.pago.toLowerCase()}`, '', `A nombre de ${r.nombre}${r.tel ? `, ${r.tel}` : ''}`, r.nota ? `Nota: ${r.nota}` : ''].join('\n').trim(); };
  const RESP = (r, e) => e === 'confirmada' ? `¡Hola, ${r.nombre}! Tu reserva ${r.id} en ${N.nombre} está confirmada.\n\n${tipo(r.tipo).n}, del ${D.fecha(r.desde, 'larga')} al ${D.fecha(r.hasta, 'larga')}.\nRecibimos la seña de ${plata(r.sena)}. El saldo de ${plata(r.total - r.sena)} se paga al llegar.\n\n${N.ingreso}\n¡Los esperamos!` : `Hola, ${r.nombre}. Lamentamos no poder confirmar tu reserva ${r.id} para el ${D.fecha(r.desde, 'larga')}. Si ya pagaste la seña, te la devolvemos completa. ¿Querés que busquemos otra fecha?`;

  let temp = null;
  D.clic({
    fechas: abrirCal,
    mes: (b) => { const d = D.de((mes || sel.desde || hoy).slice(0, 8) + '01'); d.setMonth(d.getMonth() + +b.dataset.n); mes = D.iso(d); pintarCal(); },
    dia: (b) => {
      const d = b.dataset.d; if (!mes) mes = (sel.desde || hoy).slice(0, 8) + '01';
      if (!sel.desde || sel.hasta || d <= sel.desde) { sel.desde = d; sel.hasta = ''; }
      else {
        const min = minimo(sel.desde), n = D.dias(sel.desde, d);
        if (n < min) return D.aviso(`Para esa fecha el mínimo es ${min} noches`);
        if (sel.tipo && !libres(tipo(sel.tipo), sel.desde, d).length) { D.aviso('Hay días ocupados en el medio. Elegí una salida anterior o cambiá la llegada.'); return; }
        sel.hasta = d; s.b.desde = sel.desde; s.b.hasta = d;
        if (D.$('#ventana')) { D.cerrar(); D.pintar(); const l = D.$('#lugares'); if (l) l.scrollIntoView(); return; }
        return D.pintar();
      }
      pintarCal();
    },
    mover: (b) => { s.b.desde = b.dataset.d; s.b.hasta = b.dataset.h; D.pintar(); },
    limpiar: () => { s.b.desde = s.b.hasta = ''; D.pintar(); },
    'sin-filtros': () => { s.f = {}; s.b.pers = 1; D.pintar(); },
    reservar: (b) => {
      const t = tipo(b.dataset.id), q = cotizar(t, s.b.desde, s.b.hasta, s.b.pers);
      D.ventana('Pedir la reserva', h`<p><b>${t.n}</b><br>${D.mayus(D.fecha(s.b.desde, 'larga'))} al ${D.fecha(s.b.hasta, 'larga')}, ${pl(s.b.pers, 'persona')}</p><p class="fila entre"><span>Total ${plata(q.total)}</span><b>Seña ${plata(q.sena)}</b></p><form data-f="reserva" data-id="${t.id}" class="form">${D.campo({ n: 'Nombre y apellido', k: 'nombre', extra: 'autocomplete="name" maxlength="60"' })}${D.campo({ n: 'Teléfono', k: 'tel', t: 'tel', extra: 'autocomplete="tel" pattern="[0-9 +\\(\\)\\-]{6,20}" title="Solo números, espacios y guiones"' })}${D.campo({ n: 'Cómo pagás la seña', k: 'pago', ops: [['link', 'Con link de pago'], ['transf', 'Por transferencia']], ancho: 1 })}${D.campo({ n: 'Algo que debamos saber', k: 'nota', filas: 2, opcional: 1, ancho: 1, extra: 'maxlength="300"' })}<button class="boton">Seguir</button></form><p class="nota">${N.politica}</p>`);
    },
    pagar: () => { temp.pago = 'Seña pagada, sin revisar'; cerrarReserva(); },
    'ver-reserva': (b) => verReserva(+b.dataset.id),
  });
  const cerrarReserva = () => {
    const t = tipo(temp.tipo), l = libres(t, temp.desde, temp.hasta), k = necesita(t, temp.pers);
    if (l.length < k) { D.cerrar(); D.pintar(); return D.aviso('Ese lugar se acaba de ocupar. Elegí otra opción.'); }
    const r = Object.assign(temp, { id: s.n++, plazas: l.slice(0, k), estado: 'pendiente', origen: 'Directa', cuando: D.ahora() });
    s.reservas.push(r); temp = null; s.b.desde = s.b.hasta = ''; sel = null; D.pintar();
    D.whatsapp(MSJ(r), { titulo: `Pedido ${r.id} recibido`, antes: h`<p>Te guardamos el lugar mientras ${N.quien || 'el hotel'} confirma. Con el código <b>${r.id}</b> podés ver el estado cuando quieras.</p>`, nota: 'El pedido ya está en el panel del dueño. Confirmalo ahí y volvé a consultar el código.' });
  };
  const EST = { pendiente: ['Esperando confirmación', 'ojo'], confirmada: ['Confirmada', 'ok'], cancelada: ['Cancelada', 'mal'], bloqueo: ['Bloqueo', ''] };
  const verReserva = (id) => {
    const r = s.reservas.find((x) => x.id === id && x.estado !== 'bloqueo');
    if (!r) return D.aviso('No encontramos ese código. Revisá el número.');
    D.ventana(`Reserva ${r.id}`, h`<p><span class="estado ${EST[r.estado][1]}">${EST[r.estado][0]}</span></p><p><b>${tipo(r.tipo).n}</b><br>${D.mayus(D.fecha(r.desde, 'larga'))} al ${D.fecha(r.hasta, 'larga')}<br>${pl(r.pers, 'persona')}, a nombre de ${r.nombre}</p><table class="tabla"><tr><td>Total</td><td class="der">${plata(r.total)}</td></tr><tr><td>Seña (${r.pago.toLowerCase()})</td><td class="der">${plata(r.sena)}</td></tr><tr><td><b>Saldo al llegar</b></td><td class="der"><b>${plata(r.total - r.sena)}</b></td></tr></table><p class="nota">${N.ingreso}</p>`);
  };
  D.cambio({
    pers: (i) => { s.b.pers = +i.value; D.pintar(); },
    f: (i) => { s.f[i.name] = i.type === 'checkbox' ? i.checked : i.value; D.pintar(); },
  });
  D.envio({
    buscar: () => D.$('#lugares').scrollIntoView(),
    codigo: (d) => verReserva(parseInt(d.c, 10)),
    reserva: (d, f) => {
      const t = tipo(f.dataset.id), q = cotizar(t, s.b.desde, s.b.hasta, s.b.pers);
      temp = { tipo: t.id, desde: s.b.desde, hasta: s.b.hasta, pers: s.b.pers, nombre: d.nombre.trim(), tel: d.tel.trim(), nota: d.nota.trim(), total: q.total, sena: q.sena, pago: 'Va a transferir' };
      if (d.pago === 'transf') return cerrarReserva();
      D.ventana('Pago de la seña', h`<div class="bloque pila" style="text-align:center;justify-items:center"><p>Seña para ${N.nombre}</p><p class="gran">${plata(q.sena)}</p><button class="boton" data-a="pagar">Simular el pago</button></div><p class="nota">Acá se abre el link de Mercado Pago del negocio. En la demo no se pide ninguna tarjeta ni se cobra nada.</p>`);
    },
  });

  /* ---------- Panel ---------- */
  const nombreU = (t, i) => (t.cant === 1 ? t.n : `${t.n} ${i}`);
  const DIASV = () => (innerWidth < 620 ? 10 : innerWidth < 1000 ? 16 : 24);
  const P = {
    ocupacion: () => {
      const n = DIASV(), ds = Array.from({ length: n }, (_, i) => D.mas(s.desde, i)), fin = D.mas(s.desde, n);
      return h`<div class="fila entre" style="margin-bottom:1rem"><div class="fila"><button class="boton claro chico" data-a="correr" data-n="-${n}">Antes</button><button class="boton claro chico" data-a="correr" data-n="0">Hoy</button><button class="boton claro chico" data-a="correr" data-n="${n}">Después</button></div><button class="boton chico" data-a="cargar">Cargar reserva o bloquear</button></div>
        <div class="tabla-marco"><div class="grilla" style="--n:${n}"><div class="g-cab"><span></span>${ds.map((d) => h`<b class="${d === hoy ? 'hoy' : ''} ${[0, 6].includes(D.de(d).getDay()) ? 'finde' : ''}">${D.DIAS[D.de(d).getDay()].slice(0, 2)}<br>${D.de(d).getDate()}</b>`)}</div>
        ${s.tipos.map((t) => Array.from({ length: t.cant }, (_, i) => h`<div class="g-fila"><span title="${nombreU(t, i + 1)}">${nombreU(t, i + 1)}</span>${s.reservas.filter((r) => r.tipo === t.id && r.plazas.includes(i + 1) && solapa(r, s.desde, fin)).map((r) => { const a = Math.max(0, D.dias(s.desde, r.desde)), b = Math.min(n, D.dias(s.desde, r.hasta)); return h`<button class="res ${r.estado} o-${D.normal(r.origen || '').slice(0, 4)}" style="grid-column:${a + 2}/${b + 2}" data-a="abrir" data-id="${r.id}" title="${r.nombre}, ${D.fecha(r.desde)} al ${D.fecha(r.hasta)}">${r.nombre}</button>`; })}</div>`))}</div></div>
        <p class="leyenda chico"><span><i class="res o-dire"></i> Directa</span><span><i class="res o-book"></i> Plataforma</span><span><i class="res o-tele"></i> Teléfono</span><span><i class="res pendiente"></i> Sin confirmar</span><span><i class="res bloqueo"></i> Bloqueado</span></p>`;
    },
    reservas: () => {
      const pe = s.reservas.filter((r) => r.estado === 'pendiente'), co = s.reservas.filter((r) => r.estado === 'confirmada' && r.hasta >= hoy).sort((a, b) => a.desde.localeCompare(b.desde));
      return h`<div class="pila"><h2>Para confirmar</h2>${pe.length ? h`<ul class="pends">${pe.map((r) => h`<li class="bloque pila"><div class="fila entre"><h3>${r.nombre}</h3><span class="chico suave">${D.hace(r.cuando)}</span></div><p>${tipo(r.tipo).n}, ${D.fecha(r.desde, 'media')} al ${D.fecha(r.hasta, 'media')}, ${pl(r.pers, 'persona')}</p><p>${plata(r.total)}, seña de ${plata(r.sena)}: <b>${r.pago.toLowerCase()}</b></p>${r.nota && h`<p class="chico">${r.nota}</p>`}<div class="fila"><button class="boton chico" data-a="confirmar" data-id="${r.id}">Confirmar</button><button class="boton peligro chico" data-a="rechazar" data-id="${r.id}">No hay lugar</button></div></li>`)}</ul>` : h`<div class="vacio"><b>Todo respondido</b>Los pedidos nuevos aparecen acá.</div>`}
        <h2 style="margin-top:1rem">Próximas llegadas</h2><div class="tabla-marco"><table class="tabla apilada"><thead><tr><th>Llega</th><th>Sale</th><th>Quién</th><th>${D.mayus(U[0])}</th><th>Origen</th><th class="der">Saldo</th><th></th></tr></thead><tbody>${co.slice(0, 25).map((r) => h`<tr><td data-t="Llega">${D.fecha(r.desde, 'media')}</td><td data-t="Sale">${D.fecha(r.hasta, 'media')}</td><td class="todo"><b>${r.nombre}</b>, ${pl(r.pers, 'persona')}</td><td data-t="${D.mayus(U[0])}">${nombreU(tipo(r.tipo), r.plazas.join(', '))}</td><td data-t="Origen">${r.origen}</td><td class="der" data-t="Saldo">${plata(r.total - r.sena)}</td><td><button class="enlace chico" data-a="abrir" data-id="${r.id}">Abrir</button></td></tr>`)}</tbody></table></div></div>`;
    },
    tarifas: () => h`<div class="pila"><div class="tabla-marco"><table class="tabla"><thead><tr><th>${D.mayus(U[0])}</th><th class="der">Precio base por noche</th>${s.temporadas.map((t) => h`<th class="der">${t.n}</th>`)}</tr></thead><tbody>${s.tipos.map((t) => h`<tr><td><b>${t.n}</b></td><td class="der"><input inputmode="numeric" data-i="tarifa" data-al="change" data-id="${t.id}" data-k="t-${t.id}" value="${num(t.precio)}" aria-label="Precio base de ${t.n}"></td>${s.temporadas.map((x) => h`<td class="der">${plata(red(t.precio * x.x))}</td>`)}</tr>`)}</tbody></table></div>
      <div class="dos"><div class="bloque"><h2>Temporadas</h2><table class="tabla"><thead><tr><th>Período</th><th class="der">Aumento</th><th class="der">Mínimo de noches</th></tr></thead><tbody>${s.temporadas.map((t, i) => h`<tr><td><b>${t.n}</b><br><span class="chico suave">${t.desde.split('-').reverse().join('/')} al ${t.hasta.split('-').reverse().join('/')}</span></td><td class="der"><input inputmode="numeric" data-i="temp" data-al="change" data-c="x" data-n="${i}" data-k="x-${i}" value="${Math.round((t.x - 1) * 100)}%" aria-label="Aumento en ${t.n}"></td><td class="der"><input inputmode="numeric" data-i="temp" data-al="change" data-c="min" data-n="${i}" data-k="m-${i}" value="${t.min || 1}" aria-label="Mínimo de noches en ${t.n}"></td></tr>`)}</tbody></table></div><div class="bloque pila"><h2 style="margin:0">Seña</h2><label class="campo"><span>Porcentaje para reservar</span><input inputmode="numeric" data-i="sena" data-al="change" data-k="sena" value="${s.sena}%"></label><p class="nota">Los cambios se ven al instante en la página del huésped.</p></div></div></div>`,
    calendarios: () => h`<div class="dos"><div class="bloque pila"><h2 style="margin:0">Llevar a Booking o Airbnb</h2><p>Descargá el calendario de cada ${U[0]} en formato iCal. Es el que usan las plataformas para no vender dos veces la misma fecha.</p>${s.tipos.map((t) => h`<div class="fila entre"><span>${t.n}</span><button class="boton claro chico" data-a="ics" data-id="${t.id}">Descargar .ics</button></div>`)}</div><div class="bloque pila"><h2 style="margin:0">Traer reservas de afuera</h2><p>Subí el calendario que te da la plataforma y esas fechas quedan ocupadas acá.</p><label class="campo"><span>Para</span><select id="ics-tipo">${s.tipos.map((t) => h`<option value="${t.id}">${t.n}</option>`)}</select></label><label class="campo"><span>Archivo .ics</span><input type="file" accept=".ics,text/calendar" data-i="ics"></label><p class="nota">En la versión instalada esto se actualiza solo con un link, sin subir archivos.</p></div></div>`,
    numeros: () => {
      const fin = D.mas(hoy, 30), tot = s.tipos.reduce((a, t) => a + t.cant, 0) * 30; let oc = 0, ing = 0; const por = {};
      s.reservas.filter((r) => r.estado === 'confirmada').forEach((r) => { const a = r.desde > hoy ? r.desde : hoy, b = r.hasta < fin ? r.hasta : fin, n = D.dias(a, b); if (n > 0) { oc += n * r.plazas.length; const v = (r.total * n) / D.dias(r.desde, r.hasta); ing += v; por[r.origen] = (por[r.origen] || 0) + v; } });
      const pla = (por.Booking || 0) + (por.Airbnb || 0), dir = ing - pla, f = Object.entries(por).sort((a, b) => b[1] - a[1]);
      return h`<div class="cifras"><div><span>Ocupación, próximos 30 días</span><b>${num((oc / tot) * 100)}%</b></div><div><span>Ingresos confirmados</span><b>${plata(ing)}</b></div><div><span>Tarifa promedio por noche</span><b>${plata(oc ? ing / oc : 0)}</b></div></div><div class="dos"><div class="bloque"><h2>De dónde vienen</h2><div class="barras-h">${f.map(([n, v]) => h`<div><span>${n}</span><i style="width:${(v / f[0][1]) * 100}%"></i><b>${plata(v)}</b></div>`)}</div></div><div class="bloque pila"><h2 style="margin:0">Comisiones</h2><label class="campo"><span>Comisión de las plataformas</span><input inputmode="numeric" data-i="comision" data-al="change" data-k="com" value="${s.comision}%"></label><p>En 30 días pagás cerca de <b>${plata((pla * s.comision) / 100)}</b> a las plataformas.</p><p>Las reservas directas te ahorran cerca de <b>${plata((dir * s.comision) / 100)}</b>.</p><p class="nota">Poné el porcentaje de tu contrato: 15% es solo un ejemplo.</p></div></div>`;
    },
    propietarios: () => {
      const sig = D.iso(new Date(D.hoy().getFullYear(), D.hoy().getMonth() + 1, 1)).slice(0, 7), ms = s.mes || (s.reservas.some((r) => r.estado === 'confirmada' && r.desde.slice(0, 7) === hoy.slice(0, 7)) ? hoy.slice(0, 7) : sig), [a, m] = ms.split('-').map(Number), ini = ms + '-01', fin = D.iso(new Date(a, m, 1));
      const opc = [-1, 0, 1, 2].map((k) => { const d = new Date(D.hoy().getFullYear(), D.hoy().getMonth() + k, 1); return [D.iso(d).slice(0, 7), `${D.MESES[d.getMonth()]} ${d.getFullYear()}`]; });
      const ds = [...new Set(s.tipos.map((t) => t.duenio))];
      return h`<label class="campo" style="max-width:16rem;margin-bottom:1.25rem"><span>Mes a liquidar</span><select data-i="mes-liq">${opc.map(([v, n]) => h`<option value="${v}" ${crudo(v === ms ? 'selected' : '')}>${D.mayus(n)}</option>`)}</select></label><div class="dos">${ds.map((d) => { const rs = s.reservas.filter((r) => r.estado === 'confirmada' && tipo(r.tipo).duenio === d && r.desde >= ini && r.desde < fin), t = rs.reduce((x, r) => x + r.total, 0), c = t * N.honorarios / 100; return h`<div class="bloque pila"><h2 style="margin:0">${d}</h2><table class="tabla"><tbody>${rs.length ? rs.map((r) => h`<tr><td>${tipo(r.tipo).n}<br><span class="chico suave">${D.fecha(r.desde)} al ${D.fecha(r.hasta)}, ${r.nombre}</span></td><td class="der">${plata(r.total)}</td></tr>`) : h`<tr><td>Sin estadías que empiecen este mes</td><td></td></tr>`}<tr><td>Honorarios (${N.honorarios}%)</td><td class="der">${plata(-c)}</td></tr><tr><td><b>A pagar al propietario</b></td><td class="der"><b>${plata(t - c)}</b></td></tr></tbody></table><div class="fila"><button class="boton claro chico" data-a="liq" data-d="${d}" data-t="${t}" data-c="${c}" data-n="${rs.length}" ${crudo(rs.length ? '' : 'disabled')}>Mandar liquidación</button></div></div>`; })}</div>`;
    },
  };
  const panel = (sub) => {
    const t = P[sub[0]] ? sub[0] : 'ocupacion';
    D.poner('#app', h`<main class="panel"><div class="caja"><h1>${N.nombre}</h1>${D.pestanas('panel', [['ocupacion', 'Ocupación'], ['reservas', 'Reservas', s.reservas.filter((r) => r.estado === 'pendiente').length], ['tarifas', 'Tarifas'], ...(N.honorarios ? [['propietarios', 'Propietarios']] : []), ['calendarios', 'Booking y Airbnb'], ['numeros', 'Números']], t)}${P[t]()}</div></main>`);
  };
  const res = (id) => s.reservas.find((r) => r.id === +id);
  D.clic({
    correr: (b) => { s.desde = +b.dataset.n ? D.mas(s.desde, +b.dataset.n) : hoy; D.pintar(); },
    confirmar: (b) => { const r = res(b.dataset.id); r.estado = 'confirmada'; r.pago = 'Seña cobrada'; D.pintar(); D.whatsapp(RESP(r, 'confirmada'), { titulo: 'Confirmación para el huésped', nota: 'Ya figura como confirmada. El mensaje queda armado para mandarlo.' }); },
    rechazar: (b) => { const r = res(b.dataset.id); r.estado = 'cancelada'; D.pintar(); D.whatsapp(RESP(r, 'cancelada'), { titulo: 'Respuesta para el huésped', nota: 'Las fechas volvieron a quedar libres.' }); },
    cancelar: (b) => { res(b.dataset.id).estado = 'cancelada'; D.cerrar(); D.pintar(); D.aviso('Las fechas quedaron libres'); },
    abrir: (b) => { const r = res(b.dataset.id), t = tipo(r.tipo); D.ventana(r.estado === 'bloqueo' ? 'Fechas bloqueadas' : `${r.id} ${r.nombre}`, h`<p><span class="estado ${EST[r.estado][1]}">${EST[r.estado][0]}</span> ${r.origen}</p><p><b>${nombreU(t, r.plazas.join(', '))}</b><br>${D.mayus(D.fecha(r.desde, 'larga'))} al ${D.fecha(r.hasta, 'larga')}, ${pl(D.dias(r.desde, r.hasta), 'noche')}</p>${r.estado !== 'bloqueo' ? h`<table class="tabla"><tr><td>Total</td><td class="der">${plata(r.total)}</td></tr><tr><td>Seña</td><td class="der">${plata(r.sena)}</td></tr><tr><td><b>Saldo</b></td><td class="der"><b>${plata(r.total - r.sena)}</b></td></tr></table>` : ''}${r.nota && h`<p>${r.nota}</p>`}<div class="fila">${r.estado === 'pendiente' ? h`<button class="boton" data-a="confirmar" data-id="${r.id}">Confirmar</button>` : ''}${r.estado === 'confirmada' ? h`<button class="boton claro" data-a="imprimir">Imprimir recibo</button>` : ''}<button class="boton peligro" data-a="cancelar" data-id="${r.id}">${r.estado === 'bloqueo' ? 'Desbloquear' : 'Cancelar reserva'}</button></div>`); },
    cargar: () => D.ventana('Cargar reserva o bloquear', h`<form class="form" data-f="cargar">${D.campo({ n: 'Qué es', k: 'que', ops: [['Teléfono', 'Reserva por teléfono'], ['Booking', 'Reserva de plataforma'], ['bloqueo', 'Bloquear fechas']] })}${D.campo({ n: D.mayus(U[0]), k: 'tipo', ops: s.tipos.map((t) => [t.id, t.n]) })}${D.campo({ n: 'Desde', k: 'desde', t: 'date', v: D.mas(hoy, 7) })}${D.campo({ n: 'Hasta', k: 'hasta', t: 'date', v: D.mas(hoy, 10) })}${D.campo({ n: 'Nombre o motivo', k: 'nombre', p: 'Familia Suárez, o arreglo del baño', ancho: 1 })}<button class="boton">Guardar</button></form>`),
    ics: (b) => {
      const t = tipo(b.dataset.id), f = (d) => d.replace(/-/g, ''), ll = [];
      /* Un día se informa ocupado cuando no queda ninguna unidad de ese tipo */
      for (let d = hoy; D.dias(hoy, d) < 365; d = D.mas(d, 1)) if (!libres(t, d, D.mas(d, 1)).length) { const u = ll[ll.length - 1]; if (u && u[1] === d) u[1] = D.mas(d, 1); else ll.push([d, D.mas(d, 1)]); }
      D.bajar(`${D.slug}-${t.id}.ics`, ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Demo//Reservas//ES', 'CALSCALE:GREGORIAN', ...ll.flatMap(([a, z], i) => ['BEGIN:VEVENT', `UID:${t.id}-${a}-${i}@demo.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${f(a)}`, `DTEND;VALUE=DATE:${f(z)}`, 'SUMMARY:Ocupado', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar');
    },
    liq: (b) => D.whatsapp(`Hola, ${b.dataset.d}. Te pasamos la liquidación de ${D.MESES[+D.$('[data-i=mes-liq]').value.slice(5, 7) - 1]}:\n\nEstadías: ${b.dataset.n}\nTotal alquilado: ${plata(+b.dataset.t)}\nHonorarios (${N.honorarios}%): ${plata(-b.dataset.c)}\n*A transferir: ${plata(b.dataset.t - b.dataset.c)}*\n\n¿Seguimos con la misma cuenta?`, { titulo: 'Liquidación para el propietario', nota: 'Se arma sola con las reservas confirmadas del mes.' }),
  });
  const pos = (i, min, max, ok) => { const n = D.aNumero(i.value); if (isNaN(n) || n < min || n > max) { D.pintar(); return D.aviso(`Poné un número entre ${num(min)} y ${num(max)}`); } ok(n); D.pintar(); D.aviso('Guardado'); };
  D.cambio({
    tarifa: (i) => pos(i, 1, 1e8, (n) => { tipo(i.dataset.id).precio = n; }),
    temp: (i) => (i.dataset.c === 'x' ? pos(i, -80, 500, (n) => { s.temporadas[i.dataset.n].x = 1 + n / 100; }) : pos(i, 1, 60, (n) => { s.temporadas[i.dataset.n].min = Math.round(n); })),
    sena: (i) => pos(i, 0, 100, (n) => { s.sena = n; }), comision: (i) => pos(i, 0, 60, (n) => { s.comision = n; }),
    'mes-liq': (i) => { s.mes = i.value; D.pintar(); },
    ics: async (i) => {
      try {
        const t = tipo(D.$('#ics-tipo').value), x = (await D.leerArchivo(i)).replace(/\r?\n[ \t]/g, ''); let n = 0, no = 0;
        x.split('BEGIN:VEVENT').slice(1).forEach((e) => { const g = (k) => { const m = e.match(new RegExp(k + '[^:\\n]*:(\\d{4})(\\d\\d)(\\d\\d)')); return m && `${m[1]}-${m[2]}-${m[3]}`; }, a = g('DTSTART'), b = g('DTEND') || (a && D.mas(a, 1)); if (!a || b <= hoy) return; const l = libres(t, a, b); if (!l.length) { no++; return; } s.reservas.push({ id: s.n++, tipo: t.id, plazas: [l[0]], desde: a, hasta: b, pers: 1, nombre: 'Plataforma', estado: 'bloqueo', origen: 'Booking', total: 0, sena: 0, pago: '', cuando: D.ahora() }); n++; });
        D.pintar(); D.aviso(n || no ? `${pl(n, 'fecha ocupada', 'fechas ocupadas')}${no ? `. ${no} ya estaban completas` : ''}` : 'El archivo no tenía reservas futuras');
      } catch (e) { D.aviso(e.message); }
    },
  });
  D.envio({
    cargar: (d) => {
      const t = tipo(d.tipo);
      if (!d.desde || !d.hasta || d.hasta <= d.desde) return D.aviso('La salida tiene que ser después de la llegada');
      const l = libres(t, d.desde, d.hasta); if (!l.length) return D.aviso(`${t.n} no tiene lugar en esas fechas`);
      const q = cotizar(t, d.desde, d.hasta, 1), bl = d.que === 'bloqueo';
      s.reservas.push({ id: s.n++, tipo: t.id, plazas: [l[0]], desde: d.desde, hasta: d.hasta, pers: 1, nombre: d.nombre.trim(), estado: bl ? 'bloqueo' : 'confirmada', origen: bl ? 'Bloqueo' : d.que, total: bl ? 0 : q.total, sena: 0, pago: 'Sin seña', cuando: D.ahora() });
      s.desde = d.desde < s.desde || D.dias(s.desde, d.desde) >= DIASV() ? d.desde : s.desde; D.cerrar(); D.pintar(); D.aviso(bl ? 'Fechas bloqueadas' : 'Reserva guardada');
    },
  });
  D.iniciar({ vistas: [{ id: 'cliente', n: N.vistaCliente || 'Huésped' }, { id: 'panel', n: N.vistaPanel || 'Panel del dueño' }], pintar: (v, sub) => (v === 'panel' ? panel(sub) : cliente(sub)) });
})();
