/* Motor de turnos: servicios con duración, agenda por box o profesional, seguimiento, recordatorios y lista de espera. */
(function () {
  'use strict';
  const { h, crudo, plata, num, pl } = D;
  const N = window.NEGOCIO, taller = N.tipo === 'taller';
  const hoy = D.iso(D.hoy());
  const ET = [['turno', 'Turno dado'], ['taller', 'En el taller'], ['presupuesto', 'Esperando tu aprobación'], ['reparacion', 'En reparación'], ['listo', 'Listo para retirar'], ['entregado', 'Entregado']];
  const etapa = (e) => ET.findIndex((x) => x[0] === e);
  const patente = (p) => String(p).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const verPat = (p) => (p.length === 7 ? `${p.slice(0, 2)} ${p.slice(2, 5)} ${p.slice(5)}` : `${p.slice(0, 3)} ${p.slice(3)}`);
  let s;
  const serv = (id) => N.servicios.find((x) => x.id === id);
  const rec = (id) => N.recursos.find((x) => x.id === id);
  const aptos = (sv) => N.recursos.filter((r) => !sv.rec || sv.rec.includes(r.id));
  const franjas = (d, r) => ((r.horario || N.horario)[D.de(d).getDay()] || []);
  const vivo = (t) => t.estado !== 'cancelado';
  const minAhora = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const huecos = (sv, d, r) => {
    const o = [], oc = s.turnos.filter((t) => vivo(t) && t.dia === d && t.rec === r.id);
    franjas(d, r).forEach(([a, b]) => { for (let m = a; m + sv.min <= b; m += N.paso) if (!(d === hoy && m < minAhora() + 60) && !oc.some((t) => t.ini < m + sv.min && t.ini + t.min > m)) o.push(m); });
    return o;
  };
  const todos = (sv, d, r) => { const m = new Map(); (r ? [rec(r)] : aptos(sv)).forEach((x) => huecos(sv, d, x).forEach((i) => { if (!m.has(i)) m.set(i, x.id); })); return [...m].sort((a, b) => a[0] - b[0]); };

  const crear = () => {
    const x = { turnos: [], espera: [], p: { serv: '', rec: '', dia: '', ini: null }, n: N.primero, dia: hoy, sint: [] };
    s = x;
    const r = D.azar(N.semilla), g = N.gente.concat(taller ? [] : 'Nelly B.,Franco S.,Mirta A.,Damián O.,Lorena T.,Ernesto V.,Sol N.,Raúl F.,Agustina K.,Pedro I.,Zulema H.,Bruno E.,Delia C.,Matías Q.,Olga Z.,Simón U.'.split(',').map((n, i) => ({ n, os: N.coberturas[i % N.coberturas.length] })));
    for (let k = -12; k < 14; k++) {
      const d = D.mas(hoy, k);
      N.recursos.forEach((re) => {
        let seg = 0;
        while (seg++ < (N.espera ? 40 : 10)) {
          const ops = N.servicios.filter((v) => aptos(v).includes(re)), sv = ops[Math.floor(r() * ops.length)];
          const oc = x.turnos.filter((t) => t.dia === d && t.rec === re.id); const hs = [];
          franjas(d, re).forEach(([a, b]) => { for (let m = a; m + sv.min <= b; m += N.paso) if (!oc.some((t) => t.ini < m + sv.min && t.ini + t.min > m)) hs.push(m); });
          if (!hs.length || r() > (N.espera && k > 0 && k < 4 ? 1 : k < 1 ? .85 : N.espera && k > 5 ? .04 : Math.max(.12, .6 - k * .06))) continue;
          const c = g[Math.floor(r() * g.length)], pas = k < 0;
          if (x.turnos.some((t) => t.dia === d && t.nombre === c.n)) continue;
          x.turnos.push({ id: x.n++, serv: sv.id, rec: re.id, dia: d, ini: hs[0], min: sv.min, nombre: c.n, auto: c.auto || '', pat: c.pat || '', km: c.km || 0, os: c.os || '', estado: pas ? (r() < .1 && !taller ? 'ausente' : 'atendido') : 'dado', etapa: pas ? 'entregado' : 'turno', items: [[sv.n, sv.precio, true]] });
        }
      });
    }
    if (N.seguimiento) N.seguimiento.forEach((c) => x.turnos.push({ id: x.n++, serv: c.serv, rec: '', dia: D.mas(hoy, -c.hace), ini: 540, min: 60, nombre: c.n, auto: c.auto, pat: c.pat, km: c.km, estado: 'dado', etapa: c.etapa, items: c.items.map((i) => i.slice()), nota: c.nota }));
    return x;
  };
  s = D.estado(crear, 3);

  /* ---------- Vista del cliente ---------- */
  const SEC = {
    turno: () => {
      const p = s.p, sv = p.serv && serv(p.serv), tira = Array.from({ length: 21 }, (_, i) => D.mas(hoy, i)).filter((d) => !sv || (p.rec ? [rec(p.rec)] : aptos(sv)).some((r) => franjas(d, r).length)).slice(0, 14);
      const hs = sv && p.dia ? todos(sv, p.dia, p.rec) : [];
      return h`<section class="caja sec" id="turno"><h2>${N.tituloTurno || 'Pedí tu turno'}</h2>
        <h3 class="pre">${taller ? '¿Qué necesita el auto?' : '¿Qué necesitás?'}</h3><ul class="servs">${N.servicios.map((v) => h`<li><button data-a="serv" data-id="${v.id}" aria-pressed="${v.id === p.serv ? 'true' : 'false'}"><b>${v.n}</b><span>${v.desc}</span><em>${v.precio ? `${N.desde ? 'Desde ' : ''}${plata(v.precio)}` : v.txt || ''}</em></button></li>`)}</ul>
        ${sv && !taller && aptos(sv).length > 1 ? h`<h3 class="pre">¿Con quién?</h3><div class="fila">${[['', 'Con quien haya lugar antes'], ...aptos(sv).map((r) => [r.id, r.n])].map(([v, n]) => h`<button class="opc" data-a="rec" data-id="${v}" aria-pressed="${v === p.rec ? 'true' : 'false'}">${n}</button>`)}</div>` : ''}
        ${sv ? h`<h3 class="pre">¿Qué día?</h3><div class="tira" data-scroll="tira">${tira.map((d) => { const n = todos(sv, d, p.rec).length; return h`<button data-a="dia" data-d="${d}" aria-pressed="${d === p.dia ? 'true' : 'false'}" class="${n ? '' : 'sin'}"><span>${d === hoy ? 'hoy' : D.DIAS[D.de(d).getDay()].slice(0, 3)}</span><b>${D.de(d).getDate()}</b><span>${n ? pl(n, 'hora') : 'lleno'}</span></button>`; })}</div>` : ''}
        ${sv && p.dia ? hs.length ? h`<h3 class="pre">¿A qué hora el ${D.fecha(p.dia, 'larga')}?</h3><div class="horas">${hs.map(([m, r]) => h`<button data-a="hora" data-m="${m}" data-r="${r}">${D.hora(m)}</button>`)}</div>` : h`<div class="vacio" style="margin-top:1rem"><b>Ese día está completo</b>${N.espera ? h`<button class="boton" data-a="esperar">Avisame si se libera un lugar</button>` : 'Probá con otro día.'}</div>` : ''}</section>`;
    },
    patente: () => h`<section class="seg"><div class="caja"><div><h2>${N.tituloSeg || '¿Cómo va mi auto?'}</h2><p>Escribí la patente y mirá en qué etapa está, sin llamar al taller.</p></div><form data-f="patente"><label class="placa"><span>República Argentina</span><input name="p" required autocomplete="off" maxlength="9" placeholder="${verPat((N.seguimiento || N.gente)[0].pat)}" aria-label="Patente"></label><button class="boton">Ver estado</button><p class="nota">Para probar: ${(N.seguimiento || []).map((x) => verPat(x.pat)).join(', ')}</p></form></div></section>`,
    sintomas: () => {
      const el = N.sintomas.filter((x) => s.sint.includes(x.id)), svs = [...new Set(el.flatMap((x) => x.serv))].map(serv), mal = new Set(el.flatMap((x) => x.mueve)), urg = el.some((x) => x.urgente);
      return h`<section class="sint" id="sintomas"><div class="caja"><div><h2>¿Qué hace el auto?</h2><p>Marcá todo lo que notes. Con eso te decimos qué conviene revisar y cuánto puede salir.</p><div class="chk">${N.sintomas.map((x) => h`<label><input type="checkbox" data-i="sint" value="${x.id}" ${crudo(s.sint.includes(x.id) ? 'checked' : '')}><span>${x.n}</span></label>`)}</div></div>
        <div class="diag"><svg viewBox="0 0 220 340" role="img" aria-label="Auto visto desde arriba"><rect x="50" y="20" width="120" height="300" rx="46" fill="var(--chapa)"/><path d="M66 104q44-22 88 0l-9 40H75zM74 236h72l10 34q-46 14-92 0z" fill="var(--vidrio)"/><rect x="72" y="150" width="76" height="80" rx="10" fill="#fff" fill-opacity=".22"/>${[[40, 62, 'di'], [180, 62, 'dd'], [40, 236, 'ti'], [180, 236, 'td']].map(([x, y, k]) => h`<g class="rueda ${mal.has(k) || mal.has('todas') ? 'mal' : ''} ${mal.has('abre') && k[0] === 'd' ? 'abre-' + k[1] : ''}" style="transform-origin:${x}px ${y + 26}px"><rect x="${x - 12}" y="${y}" width="24" height="52" rx="6"/></g>`)}</svg>
        <div role="status">${svs.length ? h`<h3>${urg ? 'Traelo cuanto antes' : 'Te conviene revisar'}</h3>${urg && h`<p>Mejor no usarlo en ruta hasta que lo veamos.</p>`}<ul class="lin-p">${svs.map((v) => h`<li><span>${v.n}</span><b>${plata(v.precio)}</b></li>`)}</ul><p class="fila entre"><span>Estimado, sin repuestos</span><b class="gr">${plata(svs.reduce((a, v) => a + v.precio, 0))}</b></p><button class="boton ancho" data-a="de-sint">Pedir turno para revisarlo</button><p class="nota">Es una orientación. El presupuesto final se hace viendo el auto.</p>` : h`<h3>Las ruedas hablan</h3><p>Si el auto tira, vibra o hace ruido, casi siempre empieza por acá.</p>`}</div></div></div></section>`;
    },
    info: () => h`<section class="caja sec info">${N.info.map(([t, x]) => h`<div><h2>${t}</h2><p>${x}</p></div>`)}</section>`,
  };
  const cliente = () => D.poner('#app', h`<header class="portada"><div class="caja"><div><p class="nombre">${N.nombre}</p><h1>${N.titular}</h1><p class="baj">${N.texto}</p><div class="fila acc"><a class="boton" href="#turno-ya" data-a="bajar" data-d="#${N.orden[0] === 'sintomas' ? 'sintomas' : 'turno'}">${N.boton || 'Pedir turno'}</a><button class="boton claro" data-a="consulta">Consultar por WhatsApp</button></div></div>${N.adorno ? h`<div class="adorno">${crudo(N.adorno)}</div>` : ''}</div></header>${N.orden.map((x) => SEC[x]())}<section class="caja sec mio"><h2>¿Ya tenés turno?</h2><form class="fila" data-f="codigo"><label class="campo"><span>Código del turno</span><input name="c" inputmode="numeric" required></label><button class="boton claro" style="align-self:end">Ver o cancelar</button></form></section><footer class="pie"><div class="caja">${N.datos.map((x) => h`<p>${x}</p>`)}<p>Negocio ficticio, hecho para mostrar cómo funciona.</p></div></footer>`);

  const MSJ = (t) => [`*Turno ${t.id}*, ${N.nombre}`, '', `${serv(t.serv).n}`, `${D.mayus(D.fecha(t.dia, 'larga'))} a las ${D.hora(t.ini)}`, t.rec && !taller ? `Con ${rec(t.rec).n}` : '', `A nombre de ${t.nombre}`, t.auto ? `${t.auto}, ${verPat(t.pat)}` : '', t.nota ? `Nota: ${t.nota}` : '', '', N.antes].filter((x, i) => x || i === 1 || i > 7).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const RECOR = (t) => `Hola, ${t.nombre}. Te recordamos tu turno en ${N.nombre}: ${D.fecha(t.dia, 'larga')} a las ${D.hora(t.ini)}${taller ? ` para ${serv(t.serv).n.toLowerCase()}` : t.rec ? ` con ${rec(t.rec).n}` : ''}.\n\nRespondé 1 para confirmar o 2 si no podés venir, así le damos el lugar a otra persona.`;
  const total = (t) => t.items.filter((i) => i[2] !== false).reduce((a, i) => a + i[1], 0);
  const verAuto = (p) => {
    const t = s.turnos.filter((x) => vivo(x) && x.pat === p && x.etapa !== 'entregado').sort((a, b) => etapa(b.etapa) - etapa(a.etapa))[0];
    if (!t) return D.aviso('No hay ningún trabajo abierto con esa patente');
    const e = etapa(t.etapa), dudas = t.items.some((i) => i[2] === null);
    D.ventana(t.auto, h`<p>${verPat(t.pat)}, a nombre de ${t.nombre}</p><ol class="etapas">${ET.slice(0, 5).map(([, n], i) => h`<li class="${i < e ? 'hecha' : i === e ? 'ahora' : ''}">${n}</li>`)}</ol>${t.nota && h`<p>${t.nota}</p>`}<form data-f="aprobar" data-id="${t.id}" class="pila"><ul class="lin-p">${t.items.map((i, k) => h`<li>${dudas && i[2] === null ? h`<label class="tilde"><input type="checkbox" name="i${k}" checked> ${i[0]}</label>` : h`<span>${i[0]}${i[2] === false ? ' (no aprobado)' : ''}</span>`}<b>${plata(i[1])}</b></li>`)}</ul>${dudas ? h`<button class="boton">Aprobar lo marcado</button><p class="nota">Destildá lo que prefieras dejar para más adelante.</p>` : h`<p class="fila entre"><span>Total</span><b class="gr">${plata(total(t))}</b></p>`}</form>`);
  };
  D.clic({
    bajar: (b) => D.$(b.dataset.d).scrollIntoView(),
    consulta: () => D.whatsapp(N.consulta, { titulo: 'Consulta por WhatsApp' }),
    serv: (b) => { s.p = { serv: b.dataset.id, rec: '', dia: s.p.dia, ini: null }; D.pintar(); },
    rec: (b) => { s.p.rec = b.dataset.id; D.pintar(); },
    dia: (b) => { s.p.dia = b.dataset.d; D.pintar(); },
    hora: (b) => {
      const sv = serv(s.p.serv); s.p.ini = +b.dataset.m; s.p.con = b.dataset.r;
      D.ventana('Confirmá tu turno', h`<p><b>${sv.n}</b><br>${D.mayus(D.fecha(s.p.dia, 'larga'))} a las ${D.hora(s.p.ini)}${taller ? '' : `, con ${rec(s.p.con).n}`}</p><form class="form" data-f="turno">${D.campo({ n: 'Nombre y apellido', k: 'nombre', extra: 'autocomplete="name" maxlength="60"' })}${D.campo({ n: 'Teléfono', k: 'tel', t: 'tel', extra: 'autocomplete="tel" pattern="[0-9 +\\(\\)\\-]{6,20}" title="Solo números, espacios y guiones"' })}${taller ? h`${D.campo({ n: 'Marca y modelo', k: 'auto', p: 'Marca, modelo y año', extra: 'maxlength="50"' })}${D.campo({ n: 'Patente', k: 'pat', p: 'AB 123 CD', extra: 'maxlength="9" pattern="[A-Za-z0-9 ]{6,9}" title="Seis o siete letras y números"' })}${D.campo({ n: 'Kilómetros', k: 'km', opcional: 1, extra: 'inputmode="numeric"' })}` : D.campo({ n: 'Cobertura', k: 'os', ops: N.coberturas })}${taller ? D.campo({ n: 'Algo más', k: 'nota', filas: 2, opcional: 1, ancho: 1, extra: 'maxlength="300"' }) : ''}<button class="boton">Confirmar turno</button></form>${taller ? '' : h`<p class="nota">Solo pedimos lo necesario para el turno. Nada de motivos ni datos de salud.</p>`}`);
    },
    'de-sint': () => { const el = N.sintomas.filter((x) => s.sint.includes(x.id)); s.p = { serv: el[0].serv[0], rec: '', dia: '', ini: null }; s.notaSint = el.map((x) => x.n.toLowerCase()).join(', '); D.pintar(); D.$('#turno').scrollIntoView(); },
    esperar: () => D.ventana('Lista de espera', h`<p>${serv(s.p.serv).n}, ${D.fecha(s.p.dia, 'larga')}. Si alguien cancela, te escribimos.</p><form class="form" data-f="espera">${D.campo({ n: 'Nombre y apellido', k: 'nombre' })}${D.campo({ n: 'Teléfono', k: 'tel', t: 'tel' })}<button class="boton">Anotarme</button></form>`),
    'cancelar-mio': (b) => { cancelar(+b.dataset.id); D.cerrar(); D.pintar(); D.aviso('Turno cancelado. El lugar quedó libre.'); },
  });
  const cancelar = (id) => { const t = s.turnos.find((x) => x.id === id); t.estado = 'cancelado'; return t; };
  D.cambio({ sint: (i) => { s.sint = i.checked ? [...s.sint, i.value] : s.sint.filter((x) => x !== i.value); D.pintar(); } });
  D.envio({
    turno: (d) => {
      const sv = serv(s.p.serv), libre = todos(sv, s.p.dia, s.p.con).some(([m]) => m === s.p.ini);
      if (!libre) { D.cerrar(); D.pintar(); return D.aviso('Esa hora se acaba de ocupar. Elegí otra.'); }
      const t = { id: s.n++, serv: sv.id, rec: s.p.con, dia: s.p.dia, ini: s.p.ini, min: sv.min, nombre: d.nombre.trim(), tel: d.tel, auto: (d.auto || '').trim(), pat: patente(d.pat || ''), km: D.aNumero(d.km || '') || 0, os: d.os || '', nota: [(d.nota || '').trim(), s.notaSint && `nota que ${s.notaSint}`].filter(Boolean).join('. '), estado: 'dado', etapa: 'turno', items: [[sv.n, sv.precio, true]] };
      s.turnos.push(t); s.p = { serv: '', rec: '', dia: '', ini: null }; s.notaSint = ''; s.sint = []; D.pintar();
      D.whatsapp(MSJ(t), { titulo: 'Turno reservado', antes: h`<p>Tu código es <b>${t.id}</b>. Ya figura en la agenda.</p>` });
    },
    espera: (d) => { s.espera.push({ id: D.id(), nombre: d.nombre, tel: d.tel, serv: s.p.serv, dia: s.p.dia }); D.cerrar(); D.pintar(); D.aviso('Listo. Te avisamos si se libera un lugar.'); },
    patente: (d) => verAuto(patente(d.p)),
    aprobar: (d, f) => { const t = s.turnos.find((x) => x.id === +f.dataset.id); t.items.forEach((i, k) => { if (i[2] === null) i[2] = !!d['i' + k]; }); t.etapa = 'reparacion'; D.cerrar(); D.pintar(); D.whatsapp(`Hola, soy ${t.nombre}. Aprobé el presupuesto de ${t.auto} (${verPat(t.pat)}) por *${plata(total(t))}*:\n\n${t.items.filter((i) => i[2]).map((i) => '• ' + i[0]).join('\n')}${t.items.some((i) => i[2] === false) ? `\n\nDejo para después: ${t.items.filter((i) => i[2] === false).map((i) => i[0].toLowerCase()).join(', ')}.` : ''}`, { titulo: 'Presupuesto aprobado', nota: 'El taller ya lo ve como "En reparación".' }); },
    codigo: (d) => { const t = s.turnos.find((x) => x.id === +d.c && vivo(x)); if (!t) return D.aviso('No encontramos ese código'); D.ventana(`Turno ${t.id}`, h`<p><b>${serv(t.serv).n}</b><br>${D.mayus(D.fecha(t.dia, 'larga'))} a las ${D.hora(t.ini)}<br>A nombre de ${t.nombre}</p>${t.dia >= hoy ? h`<button class="boton peligro" data-a="cancelar-mio" data-id="${t.id}">Cancelar el turno</button>` : h`<p>Ese turno ya pasó.</p>`}`); },
  });

  /* ---------- Panel ---------- */
  const PX = 1.1;
  const PAN = {
    agenda: () => {
      const rs = N.recursos, ds = rs.flatMap((r) => franjas(s.dia, r)), a = ds.length ? Math.min(...ds.map((x) => x[0])) : 0, b = ds.length ? Math.max(...ds.map((x) => x[1])) : 0;
      return h`<div class="fila entre" style="margin-bottom:1rem"><div class="fila"><button class="boton claro chico" data-a="ir-dia" data-n="-1">Día anterior</button><button class="boton claro chico" data-a="ir-dia" data-n="0">Hoy</button><button class="boton claro chico" data-a="ir-dia" data-n="1">Día siguiente</button></div><h2 class="dia-t">${D.mayus(D.fecha(s.dia, 'larga'))}</h2></div>
        ${ds.length ? h`<div class="tabla-marco"><div class="ag" style="--c:${rs.length};--alto:${(b - a) * PX}px"><div class="ag-h">${Array.from({ length: Math.ceil((b - a) / 60) }, (_, i) => h`<span style="top:${i * 60 * PX}px">${D.hora(a + i * 60)}</span>`)}</div>${rs.map((r) => h`<div class="ag-c"><b>${r.n}</b><div style="background-size:100% ${60 * PX}px">${(() => { const f = franjas(s.dia, r); const c = []; let p = a; f.forEach(([x, y]) => { if (x > p) c.push([p, x]); p = y; }); if (p < b) c.push([p, b]); return c.map(([x, y]) => h`<i class="cerrado" style="top:${(x - a) * PX}px;height:${(y - x) * PX}px"></i>`); })()}${s.turnos.filter((t) => vivo(t) && t.dia === s.dia && t.rec === r.id).map((t) => h`<button class="tu e-${t.estado}" style="top:${(t.ini - a) * PX + 1}px;height:${t.min * PX - 3}px" data-a="abrir" data-id="${t.id}"><b>${D.hora(t.ini)}</b> ${t.nombre}${t.min >= 45 ? h`<br><span>${t.auto || serv(t.serv).n}</span>` : ''}</button>`)}</div></div>`)}</div></div>` : h`<div class="vacio"><b>Ese día no se atiende</b>Pasá al día siguiente.</div>`}`;
    },
    taller: () => { const ab = s.turnos.filter((t) => vivo(t) && t.etapa !== 'entregado' && (t.etapa !== 'turno' || t.dia === hoy)); return h`<div class="tablero" data-scroll="tab">${ET.slice(0, 5).map(([id, n], i) => h`<section><h2>${i === 2 ? 'Esperando al cliente' : n} <span class="suave">${ab.filter((t) => t.etapa === id).length}</span></h2>${ab.filter((t) => t.etapa === id).map((t) => h`<div class="ot"><button class="enlace" data-a="abrir" data-id="${t.id}"><b>${t.auto}</b></button><p class="chico">${verPat(t.pat)}, ${t.nombre}</p><p class="chico suave">${t.items.map((x) => x[0]).join(', ')}</p><button class="boton chico ${i === 2 ? 'claro' : ''}" data-a="${i === 2 ? 'recordar-pres' : 'avanzar'}" data-id="${t.id}">${['Entró al taller', N.seguimiento ? 'Mandar presupuesto' : 'Empezar', 'Recordarle', 'Terminado', 'Entregado'][i]}</button></div>`)}</section>`)}</div>`; },
    recordatorios: () => {
      const m = [1, 2, 3, 4].map((i) => D.mas(hoy, i)).find((d) => s.turnos.some((t) => vivo(t) && t.dia === d)), ts = s.turnos.filter((t) => vivo(t) && t.dia === m).sort((a, b) => a.ini - b.ini), f = ts.filter((t) => !t.avisado).length;
      return h`<p style="margin-bottom:1rem">${m ? `${D.mayus(D.fecha(m, 'larga'))}: ${f ? `faltan ${pl(f, 'aviso')}` : 'todos avisados'}.` : 'No hay turnos próximos.'} En la versión con WhatsApp Business API salen solos el día anterior.</p><div class="tabla-marco"><table class="tabla apilada"><thead><tr><th>Hora</th><th>Quién</th><th>Para qué</th><th></th></tr></thead><tbody>${ts.map((t) => h`<tr><td><b>${D.hora(t.ini)}</b></td><td>${t.nombre}</td><td class="todo">${serv(t.serv).n}${t.auto ? `, ${t.auto}` : t.rec ? `, ${rec(t.rec).n}` : ''}</td><td class="der todo">${t.avisado ? h`<span class="estado ok">Avisado</span>` : h`<button class="boton chico" data-a="recordar" data-id="${t.id}">Mandar recordatorio</button>`}</td></tr>`)}</tbody></table></div>
      ${N.espera ? h`<h2 class="sub">Lista de espera</h2>${s.espera.length ? h`<div class="tabla-marco"><table class="tabla"><tbody>${s.espera.map((e) => { const l = todos(serv(e.serv), e.dia, ''); return h`<tr><td><b>${e.nombre}</b><br><span class="chico suave">${serv(e.serv).n}, ${D.fecha(e.dia, 'media')}</span></td><td class="der">${l.length ? h`<button class="boton chico" data-a="ofrecer" data-id="${e.id}" data-m="${l[0][0]}">Se liberó ${D.hora(l[0][0])}: avisarle</button>` : h`<span class="estado">Sin lugar todavía</span>`}</td></tr>`; })}</tbody></table></div>` : h`<div class="vacio"><b>No hay nadie esperando</b>Cuando un día se llena, el paciente se puede anotar.</div>`}` : ''}`;
    },
    service: () => { /* Próximo service: lo que ocurra antes entre 10.000 km y 12 meses, según el uso de cada auto */
      const l = N.proximos.map((c) => { const pd = c.porMes / 30, ult = D.mas(hoy, -c.hace), km = c.km + Math.round(c.hace * pd), d1 = Math.round((c.km + 10000 - km) / pd), f1 = D.mas(hoy, d1), f2 = D.mas(ult, 365); return Object.assign({}, c, { ult, act: km, prox: f1 < f2 ? f1 : f2, porq: f1 < f2 ? `llega a ${num(c.km + 10000)} km` : 'cumple un año' }); }).sort((a, b) => a.prox.localeCompare(b.prox));
      return h`<p style="margin-bottom:1rem;max-width:70ch">Cuándo le toca a cada auto, estimado por los kilómetros que hace por mes. Escribirles a tiempo llena los días flojos.</p><div class="tabla-marco"><table class="tabla apilada"><thead><tr><th>Cliente</th><th>Último service</th><th class="der">Km estimados hoy</th><th>Le toca</th><th></th></tr></thead><tbody>${l.map((c) => { const n = D.dias(hoy, c.prox), av = (s.avs || []).includes(c.pat); return h`<tr><td class="todo"><b>${c.n}</b><br><span class="chico suave">${c.auto}, ${verPat(c.pat)}</span></td><td data-t="Último">${D.fecha(c.ult, 'num')}<br><span class="chico suave">${num(c.km)} km</span></td><td class="der" data-t="Km hoy">${num(c.act)}</td><td class="todo"><span class="estado ${n < 0 ? 'mal' : n < 30 ? 'ojo' : 'ok'}">${n < 0 ? `Pasado hace ${pl(-n, 'día')}` : `En ${pl(n, 'día')}`}</span><br><span class="chico suave">${c.porq}</span></td><td class="der todo">${av ? h`<span class="estado ok">Avisado</span>` : n < 30 ? h`<button class="boton chico" data-a="av-service" data-pat="${c.pat}" data-n="${c.n}" data-auto="${c.auto}">Invitar a sacar turno</button>` : ''}</td></tr>`; })}</tbody></table></div>`; },
    numeros: () => {
      const a = D.mas(hoy, -12), ts = s.turnos.filter((t) => vivo(t) && t.dia >= a && t.dia < hoy), aus = ts.filter((t) => t.estado === 'ausente').length, m = {}; ts.forEach((t) => { const n = serv(t.serv).n; m[n] = (m[n] || 0) + 1; });
      const f = Object.entries(m).sort((x, y) => y[1] - x[1]), ocup = N.recursos.map((r) => { let cap = 0, u = 0; for (let i = 0; i < 7; i++) { const d = D.mas(hoy, i); franjas(d, r).forEach(([x, y]) => { cap += y - x; }); s.turnos.filter((t) => vivo(t) && t.dia === d && t.rec === r.id).forEach((t) => { u += t.min; }); } return [r.n, cap ? (u / cap) * 100 : 0]; });
      return h`<div class="cifras"><div><span>Turnos, últimos 12 días</span><b>${ts.length}</b></div>${taller ? h`<div><span>Mano de obra</span><b>${plata(ts.reduce((x, t) => x + total(t), 0))}</b></div>` : h`<div><span>Faltaron sin avisar</span><b>${num(ts.length ? (aus / ts.length) * 100 : 0)}%</b></div>`}<div><span>Turnos por venir</span><b>${s.turnos.filter((t) => vivo(t) && t.dia >= hoy && t.etapa === 'turno').length}</b></div></div><div class="dos"><div class="bloque"><h2>Lo más pedido</h2><div class="barras-h">${f.map(([n, v]) => h`<div><span>${n}</span><i style="width:${(v / f[0][1]) * 100}%"></i><b>${v}</b></div>`)}</div></div><div class="bloque"><h2>Agenda ocupada, próximos 7 días</h2><div class="barras-h">${ocup.map(([n, v]) => h`<div><span>${n}</span><i style="width:${v}%"></i><b>${num(v)}%</b></div>`)}</div></div></div>`;
    },
  };
  const panel = (sub) => {
    const L = [['agenda', 'Agenda'], ...(taller ? [['taller', 'En el taller', s.turnos.filter((t) => vivo(t) && ['taller', 'presupuesto', 'reparacion', 'listo'].includes(t.etapa)).length]] : []), ['recordatorios', 'Recordatorios'], ...(N.proximos ? [['service', 'Próximo service']] : []), ['numeros', 'Números']];
    const t = L.some((x) => x[0] === sub[0]) ? sub[0] : 'agenda';
    D.poner('#app', h`<main class="panel"><div class="caja"><h1>${N.nombre}</h1>${D.pestanas('panel', L, t)}${PAN[t]()}</div></main>`);
  };
  const tu = (b) => s.turnos.find((x) => x.id === +b.dataset.id);
  D.clic({
    'ir-dia': (b) => { s.dia = +b.dataset.n ? D.mas(s.dia, +b.dataset.n) : hoy; D.pintar(); },
    abrir: (b) => { const t = tu(b); D.ventana(`${t.id} ${t.nombre}`, h`<p><b>${serv(t.serv).n}</b><br>${D.mayus(D.fecha(t.dia, 'larga'))} a las ${D.hora(t.ini)}${t.rec ? `, ${rec(t.rec).n}` : ''}</p>${t.auto ? h`<p>${t.auto}, ${verPat(t.pat)}${t.km ? `, ${num(t.km)} km` : ''}</p>` : t.os ? h`<p>Cobertura: ${t.os}</p>` : ''}${t.nota && h`<p>${t.nota}</p>`}${taller ? h`<ul class="lin-p">${t.items.map((i) => h`<li><span>${i[0]}${i[2] === null ? ' (sin aprobar)' : i[2] === false ? ' (no aprobado)' : ''}</span><b>${plata(i[1])}</b></li>`)}</ul>${t.etapa !== 'entregado' ? h`<form class="fila" data-f="item" data-id="${t.id}"><label class="campo" style="flex:2 1 9rem"><span>Agregar trabajo o repuesto</span><input name="n" required></label><label class="campo" style="flex:1 1 6rem"><span>Precio</span><input name="p" required inputmode="numeric"></label><button class="boton chico" style="align-self:end;min-height:44px">Agregar</button></form>` : ''}` : ''}<div class="fila">${!taller && t.dia <= hoy ? h`<button class="boton chico" data-a="marcar" data-e="atendido" data-id="${t.id}">Vino</button><button class="boton claro chico" data-a="marcar" data-e="ausente" data-id="${t.id}">Faltó</button>` : ''}${t.etapa === 'turno' && t.dia >= hoy ? h`<button class="boton peligro chico" data-a="cancelar-mio" data-id="${t.id}">Cancelar turno</button>` : ''}</div>`); },
    marcar: (b) => { tu(b).estado = b.dataset.e; D.cerrar(); D.pintar(); D.aviso(b.dataset.e === 'ausente' ? 'Anotado como ausente' : 'Anotado como atendido'); },
    avanzar: (b) => {
      const t = tu(b), e = t.etapa;
      if (e === 'taller' && N.seguimiento) { t.items.forEach((i, k) => { if (k) i[2] = null; }); if (t.items.length === 1) t.items[0][2] = null; t.etapa = 'presupuesto'; D.pintar(); return D.whatsapp(`Hola, ${t.nombre}. Ya revisamos tu ${t.auto}. Este es el presupuesto:\n\n${t.items.map((i) => `• ${i[0]}: ${plata(i[1])}`).join('\n')}\n\n*Total: ${plata(t.items.reduce((a, i) => a + i[1], 0))}*\n\nLo podés aprobar, entero o por partes, entrando a la página con tu patente ${verPat(t.pat)}.`, { titulo: 'Presupuesto para el cliente', nota: 'Probalo: pasá a la vista del cliente y buscá esa patente.' }); }
      t.etapa = e === 'taller' ? 'reparacion' : ET[etapa(e) + 1][0]; if (t.etapa === 'entregado') t.estado = 'atendido'; D.pintar();
      if (t.etapa === 'listo') return D.whatsapp(`Hola, ${t.nombre}. Tu ${t.auto} ya está listo para retirar.\n\nTotal: *${plata(total(t))}*\n${N.retiro}`, { titulo: 'Aviso para el cliente' });
      D.aviso(`${t.auto}: ${ET[etapa(t.etapa)][1].toLowerCase()}`);
    },
    'recordar-pres': (b) => { const t = tu(b); D.whatsapp(`Hola, ${t.nombre}. Quedó pendiente tu aprobación del presupuesto de ${t.auto} por ${plata(t.items.reduce((a, i) => a + i[1], 0))}. Cuando lo apruebes seguimos con el trabajo.`, { titulo: 'Recordatorio' }); },
    recordar: (b) => { const t = tu(b); t.avisado = true; D.pintar(); D.whatsapp(RECOR(t), { titulo: 'Recordatorio' }); },
    ofrecer: (b) => { const e = s.espera.find((x) => x.id === b.dataset.id); s.espera = s.espera.filter((x) => x !== e); D.pintar(); D.whatsapp(`Hola, ${e.nombre}. Se liberó un lugar para ${serv(e.serv).n.toLowerCase()} el ${D.fecha(e.dia, 'larga')} a las ${D.hora(+b.dataset.m)}. Si lo querés, respondé SÍ y te lo reservamos.`, { titulo: 'Aviso de lugar libre' }); },
    'av-service': (b) => { s.avs = [...(s.avs || []), b.dataset.pat]; D.pintar(); D.whatsapp(`Hola, ${b.dataset.n}. Según nuestros registros, a tu ${b.dataset.auto} le está tocando el service. ¿Querés que te reservemos un turno esta semana? También podés elegir día y hora en la página.`, { titulo: 'Invitación al service' }); },
  });
  D.envio({ item: (d, f) => { const p = D.aNumero(d.p); if (!(p > 0)) return D.aviso('Poné un precio mayor que cero'); const t = s.turnos.find((x) => x.id === +f.dataset.id); t.items.push([d.n.trim(), p, t.etapa === 'presupuesto' ? null : true]); D.pintar(); D.$(`[data-a=abrir][data-id="${t.id}"]`) ? D.$(`[data-a=abrir][data-id="${t.id}"]`).click() : D.cerrar(); D.aviso('Agregado'); } });
  D.iniciar({ vistas: [{ id: 'cliente', n: taller ? 'Cliente' : 'Paciente' }, { id: 'panel', n: taller ? 'Panel del taller' : 'Recepción' }], pintar: (v, sub) => (v === 'panel' ? panel(sub) : cliente()) });
})();
