/* Motor de catálogo con pedido por WhatsApp y panel del dueño. Cada demo aporta NEGOCIO en su datos.js */
(function () {
  'use strict';
  const { h, crudo, plata, num, cant, pl } = D;
  const N = window.NEGOCIO, P = N.pedido, X = N.extras || {};
  const mayorista = !!N.mayorista;
  const ESTADOS = { nuevo: ['Nuevo', 'ojo', 'Empezar a preparar', 'preparando'], preparando: ['Preparando', '', 'Marcar listo', 'listo'], listo: ['Listo', 'ok', 'Marcar entregado', 'entregado'], entregado: ['Entregado', '', null, null] };

  /* "el atado" x 3 se lee "3 atados"; "el kilo" x 1,5 se lee "1,5 kg" */
  const plural = (w) => /[aeiouáé]$/.test(w) ? w + 's' : /ón$/.test(w) ? w.slice(0, -2) + 'ones' : /s$/.test(w) ? w : w + 'es';
  const decir = (c, u) => {
    const b = u.replace(/^(el|la|un|una) /, '');
    if (b === 'kilo') return cant(c) + ' kg';
    if (c === 1) return '1 ' + b;
    if (/^medio/.test(b)) return cant(c) + ' de ' + b;
    const [w, ...r] = b.split(' ');
    return [cant(c), plural(w), ...r].join(' ');
  };
  const hacer = (horas) => { const d = new Date(Date.now() - horas * 36e5); return `${D.iso(d)}T${D.p2(d.getHours())}:${D.p2(d.getMinutes())}`; };
  const crear = () => {
    const prods = N.productos.map(([id, n, cat, dib, color, us, x]) => Object.assign({ id, n, cat, dib, color, us: us.map(([u, p, paso]) => ({ u, p, paso: paso || 1 })), hay: true }, x));
    const s = { prods, carro: {}, cliente: {}, filtro: { cat: '', q: '' }, lista: N.listas ? N.listas[0].id : '', sucursal: '', pedidos: [], actualizado: D.ahora(), habitual: [] };
    const r = D.azar(N.semilla || 7);
    const libres = prods.filter((p) => p.hay);
    (N.clientes || []).forEach((c, i) => {
      const items = [];
      const k = 3 + Math.floor(r() * (mayorista ? 6 : 4));
      for (let j = 0; j < k; j++) {
        const p = libres[Math.floor(r() * libres.length)];
        if (items.some((x) => x.id === p.id)) continue;
        const ui = Math.floor(r() * p.us.length), u = p.us[ui];
        const it = { id: p.id, ui, n: p.n, u: u.u, p: precioLista(u.p, c.lista), c: u.paso * (1 + Math.floor(r() * (mayorista ? 5 : 3))) };
        if (p.talles) { it.c = 0; it.v = {}; const col = p.colores[Math.floor(r() * p.colores.length)][0]; p.talles.forEach((t) => { const q = Math.floor(r() * 4); if (q) { it.v[t + '/' + col] = q; it.c += q; } }); if (!it.c) { it.v[p.talles[0] + '/' + col] = 2; it.c = 2; } }
        items.push(it);
      }
      const e = P.entregas[i % P.entregas.length];
      s.pedidos.push({ id: N.primerPedido + (N.clientes.length - i), cli: c.n, tel: '', dir: e.direccion ? c.dir : '', suc: P.sucursales ? P.sucursales[i % P.sucursales.length].id : '', entrega: e.id, franja: P.franjas ? P.franjas[i % P.franjas.length] : '', pago: P.pagos[i % P.pagos.length], nota: c.nota || '', items, envio: e.costo || 0, cuando: hacer(.4 + i * (i < 4 ? 1.3 : 7.7)), estado: i < 3 ? 'nuevo' : i < 5 ? 'preparando' : i < 6 ? 'listo' : 'entregado' });
    });
    return s;
  };
  const precioLista = (p, lista) => {
    const l = (N.listas || []).find((x) => x.id === lista);
    return l && l.desc ? Math.round(p * (1 - l.desc / 100)) : p;
  };
  const s = D.estado(crear, 3);
  const prod = (id) => s.prods.find((p) => p.id === id);
  const precio = (p, ui) => precioLista(p.us[ui].p, s.lista);
  const items = () => Object.entries(s.carro).map(([k, x]) => {
    const [id, ui] = k.split('|'), p = prod(id);
    if (!p || !p.hay) return null;
    const c = x.v ? Object.values(x.v).reduce((a, b) => a + b, 0) : x.c;
    return c > 0 ? { k, id, ui: +ui, n: p.n, u: p.us[ui].u, p: precio(p, ui), c, v: x.v } : null;
  }).filter(Boolean);
  const suma = (its) => its.reduce((a, i) => a + i.p * i.c, 0);
  const totalPedido = (p) => suma(p.items) + (p.envio || 0);
  const suc = (id) => (P.sucursales || []).find((x) => x.id === id);
  const enSucursal = (p) => !s.sucursal || !(p.no || []).includes(s.sucursal);

  /* ---------- Vista del cliente ---------- */
  const visibles = () => {
    const q = D.normal(s.filtro.q);
    return s.prods.filter((p) => enSucursal(p) && (s.filtro.cat === '' || (s.filtro.cat === '★' ? s.habitual.includes(p.id) : s.filtro.cat === '%' ? p.oferta : p.cat === s.filtro.cat)) &&
      (!q || q.split(' ').every((w) => D.normal([p.n, p.marca || '', p.sku || '', p.cat, p.nota || '', p.alias || ''].join(' ')).includes(w))));
  };
  const paso = (p, ui) => {
    const k = p.id + '|' + ui, x = s.carro[k], c = x ? x.c || 0 : 0, u = p.us[ui];
    if (!p.hay) return h`<span class="sin">Hoy no hay</span>`;
    if (p.talles) { const t = (x && x.v ? Object.values(x.v).reduce((a, b) => a + b, 0) : 0); return h`<button class="boton chico ${t ? '' : 'claro'}" data-a="curva" data-id="${p.id}">${t ? pl(t, 'prenda') : 'Elegir talles'}</button>`; }
    return c ? h`<span class="paso"><button data-a="menos" data-k="${k}" aria-label="Quitar ${cant(u.paso)} de ${p.n}">−</button><input id="c-${k}" inputmode="decimal" data-i="cantidad" data-al="change" data-k="${k}" value="${cant(c)}" aria-label="Cantidad de ${p.n}, ${u.u}"><button data-a="mas" data-k="${k}" aria-label="Sumar ${cant(u.paso)} de ${p.n}">+</button></span>`
      : h`<button class="boton chico agregar" data-a="mas" data-k="${k}" aria-label="Agregar ${p.n}, ${u.u}">Agregar</button>`;
  };
  const estrella = (p) => mayorista && h`<button class="estrella" data-a="habitual" data-id="${p.id}" aria-pressed="${s.habitual.includes(p.id) ? 'true' : 'false'}" aria-label="Guardar ${p.n} en tu lista habitual" title="Guardar en tu lista habitual">${s.habitual.includes(p.id) ? '★' : '☆'}</button>`;
  const antes = (p) => p.oferta && h`<span class="antes">antes ${plata(precioLista(p.oferta, s.lista))}</span>`;

  const DISP = {
    /* Lista de precios del día: una línea por producto, pensada para pedir rápido */
    lista: (ps) => porCategoria(ps, (g) => h`<ul class="d-lista">${g.map((p) => h`<li class="${p.hay ? '' : 'agotado'}">
        ${estrella(p)}${D.dib(p.dib, p.color)}<div class="quien"><h3>${p.n}</h3>${p.nota && h`<p>${p.nota}</p>`}</div>
        <div class="unidades">${p.us.map((u, i) => h`<div><span class="u">${u.u}</span><b>${plata(precio(p, i))}</b>${i === 0 ? antes(p) : ''}${paso(p, i)}</div>`)}</div></li>`)}</ul>`),
    /* Carteles de precio de verdulería */
    carteles: (ps) => h`<ul class="d-carteles">${ps.map((p) => h`<li class="${p.hay ? '' : 'agotado'} ${p.oferta ? 'oferta' : ''}">
        ${D.dib(p.dib, p.color)}<h3>${p.n}</h3><p class="precio"><b>${plata(precio(p, 0))}</b> <span>${p.us[0].u}</span></p>${antes(p)}
        ${p.nota && h`<p class="pn">${p.nota}</p>`}${p.us.map((u, i) => i === 0 ? paso(p, 0) : h`<div class="otra"><span>${u.u} a ${plata(precio(p, i))}</span>${paso(p, i)}</div>`)}</li>`)}</ul>`,
    /* Tabla densa con código y marca */
    tabla: (ps) => h`<div class="tabla-marco"><table class="tabla apilada d-tabla"><thead><tr><th><span class="solo-lector">Habitual</span></th><th>Código</th><th>Producto</th><th>Marca</th><th>Presentación</th><th class="der">Precio</th><th>Cantidad</th></tr></thead><tbody>
        ${ps.map((p) => p.us.map((u, i) => h`<tr class="${p.hay ? '' : 'agotado'} ${i ? 'sigue' : ''}"><td>${i ? '' : estrella(p)}</td><td class="sku">${i ? '' : p.sku}</td><td class="todo">${i ? '' : h`<b>${p.n}</b>${p.nota && h`<br><span class="chico suave">${p.nota}</span>`}`}</td><td>${i ? '' : p.marca}</td><td>${u.u}</td><td class="der"><b>${plata(precio(p, i))}</b>${i === 0 && p.oferta ? h`<br>${antes(p)}` : ''}</td><td>${paso(p, i)}</td></tr>`))}</tbody></table></div>`,
    /* Cajones de mostrador */
    mostrador: (ps) => porCategoria(ps, (g) => h`<ul class="d-mostrador">${g.map((p) => h`<li class="${p.hay ? '' : 'agotado'}">${D.dib(p.dib, p.color)}<div class="quien"><h3>${p.n}</h3><p>${[p.marca, p.nota].filter(Boolean).join('. ')}</p>${p.us.map((u, i) => h`<div class="lin"><span><b>${plata(precio(p, i))}</b> ${u.u} ${i === 0 ? antes(p) : ''}</span>${paso(p, i)}</div>`)}</div></li>`)}</ul>`),
    /* Percha: prendas grandes con colores */
    percha: (ps) => h`<ul class="d-percha">${ps.map((p) => h`<li class="${p.hay ? '' : 'agotado'}"><div class="prenda">${D.dib(p.dib, p.colores[0][1])}</div><div class="info"><h3>${p.n}</h3>${p.nota && h`<p class="chico suave">${p.nota}</p>`}<p class="cols">${p.colores.map(([n, c]) => h`<i style="background:${c}" title="${n}"></i>`)}<span class="chico">${p.talles[0]} a ${p.talles[p.talles.length - 1]}</span></p><div class="fila entre"><p><b class="pp">${plata(precio(p, 0))}</b> ${antes(p)}</p>${paso(p, 0)}</div></div></li>`)}</ul>`,
  };
  const porCategoria = (ps, f) => N.cats.filter((c) => ps.some((p) => p.cat === c)).map((c) => h`<section><h2 class="cat">${c}</h2>${f(ps.filter((p) => p.cat === c))}</section>`);

  const productos = () => {
    const ps = visibles();
    return ps.length ? DISP[N.disposicion](ps) : h`<div class="vacio"><b>${s.filtro.cat === '★' ? 'Tu lista habitual está vacía' : 'No encontramos ese producto'}</b>${s.filtro.cat === '★' ? 'Tocá la estrella de los productos que pedís siempre y quedan acá.' : 'Probá con otra palabra, o escribilo en las notas del pedido.'}</div>`;
  };
  const filtros = () => h`<div class="filtros no-imprimir"><div class="caja"><label class="buscar"><span class="solo-lector">Buscar producto</span><input id="buscar" type="search" data-i="buscar" value="${s.filtro.q}" placeholder="${N.buscar || 'Buscar producto'}"></label>
      <nav data-scroll="cats" aria-label="Categorías">${[['', 'Todo'], ...(mayorista ? [['★', 'Tu lista habitual']] : []), ...(s.prods.some((p) => p.oferta) ? [['%', 'Ofertas']] : []), ...N.cats.map((c) => [c, c])].map(([v, n]) => h`<button data-a="cat" data-c="${v}" aria-pressed="${s.filtro.cat === v ? 'true' : 'false'}">${n}</button>`)}</nav></div></div>`;

  const elegirSucursal = () => P.sucursales && h`<div class="sucursales"><div class="caja"><label class="campo"><span>${N.textoSucursal || 'Elegí tu sucursal'}</span><select data-i="sucursal"><option value="">Todas las sucursales</option>${P.sucursales.map((x) => h`<option value="${x.id}" ${crudo(x.id === s.sucursal ? 'selected' : '')}>${x.n}, ${x.dir}</option>`)}</select></label>${s.sucursal ? h`<p>${suc(s.sucursal).hor}. Tu pedido va directo al WhatsApp de ${suc(s.sucursal).n}.</p>` : h`<p>Así ves lo que hay en ese local y tu pedido llega al WhatsApp que corresponde.</p>`}</div></div>`;
  const elegirLista = () => N.listas && h`<label class="lista-precios">Precios para <select data-i="lista">${N.listas.map((l) => h`<option value="${l.id}" ${crudo(l.id === s.lista ? 'selected' : '')}>${l.n}</option>`)}</select></label>`;

  const extras = () => h`
    ${X.pintura && h`<section class="calc"><div class="caja"><div><h2>¿Cuánta pintura necesitás?</h2><p>Poné las medidas de la habitación y te decimos cuántas latas llevar. Descontamos una puerta y una ventana.</p></div><form data-f="pintura" class="form">${D.campo({ n: 'Largo (m)', k: 'l', v: '4', extra: 'inputmode="decimal"' })}${D.campo({ n: 'Ancho (m)', k: 'a', v: '3,5', extra: 'inputmode="decimal"' })}${D.campo({ n: 'Alto (m)', k: 'h', v: '2,6', extra: 'inputmode="decimal"' })}${D.campo({ n: 'Manos', k: 'm', ops: [['1', 'Una'], ['2', 'Dos'], ['3', 'Tres']], v: '2' })}<label class="tilde"><input type="checkbox" name="techo" checked> Pintar también el techo</label><button class="boton">Calcular</button></form><div id="res-pintura" role="status">${s.pintura ? resultadoPintura(s.pintura) : ''}</div></div></section>`}
    ${X.tareas && h`<section class="tareas"><div class="caja"><h2>${X.tituloTareas}</h2><p>${X.textoTareas}</p><ul>${X.tareas.map((t, i) => { const tot = t.items.reduce((a, [id, c, ui]) => a + (prod(id).hay ? precio(prod(id), ui || 0) * c : 0), 0); return h`<li><h3>${t.n}</h3><p>${t.texto}</p><p class="que">${t.items.map(([id, c, ui]) => `${prod(id).n} (${decir(c, prod(id).us[ui || 0].u)})`).join(', ')}</p><button class="boton chico" data-a="tarea" data-n="${i}">Agregar todo por ${plata(tot)}</button></li>`; })}</ul></div></section>`}`;
  const resultadoPintura = (r) => h`<p class="gr"><b>${num(r.lit, 1)} litros</b> para ${num(r.m2, 1)} m² en ${pl(+r.m, 'mano')}.</p><p>Te conviene llevar ${r.latas.map((l) => `${l.c} de ${l.u}`).join(' y ')}: ${plata(r.total)}.</p><button class="boton" data-a="sumar-pintura">Agregar ${r.latas.reduce((a, l) => a + l.c, 0) === 1 ? 'la lata' : 'las latas'} al pedido</button>`;

  const cliente = () => {
    const its = items(), ult = s.pedidos.find((p) => p.mio);
    D.poner('#app', h`
      <header class="portada"><div class="caja"><div class="marca">${N.logo || ''}<div><p class="nombre">${N.nombre}</p><p class="bajada">${N.bajada}</p></div></div>
        <div class="saludo"><h1>${N.titular}</h1><p>${N.texto}</p></div>
        ${N.vidriera && h`<div class="vidriera" aria-hidden="true">${N.vidriera.map(([d, c]) => D.dib(d, c))}</div>`}<div class="lado">${elegirLista()}<p class="act">Precios actualizados ${D.hace(s.actualizado)}</p>${X.rapido && h`<button class="boton claro" data-a="rapido">Pegar un pedido</button>`}${ult && h`<button class="boton claro" data-a="repetir" data-id="${ult.id}">Repetir mi último pedido</button>`}</div></div></header>
      ${elegirSucursal()}${N.extrasAntes ? extras() : ''}${filtros()}
      <main class="caja" id="productos">${productos()}</main>${N.extrasAntes ? '' : extras()}
      <footer class="pie"><div class="caja">${N.datos.map((x) => h`<p>${x}</p>`)}<p>Negocio ficticio, hecho para mostrar cómo funciona.</p></div></footer>
      <div id="carro">${carro(its)}</div>`);
  };
  const carro = (its) => its.length ? h`<div class="carro no-imprimir"><div class="caja"><p><b>${plata(suma(its))}</b> <span>${pl(its.length, 'producto')}${P.minimo && suma(its) < P.minimo ? `. Faltan ${plata(P.minimo - suma(its))} para el mínimo` : ''}</span></p><button class="boton" data-a="ver-pedido">Ver pedido</button></div></div>` : '';
  const refrescar = () => { D.poner('#productos', productos()); D.poner('#carro', carro(items())); D.guardar(); };

  const verPedido = () => {
    const its = items(); if (!its.length) return D.cerrar();
    const c = s.cliente, falta = P.minimo && suma(its) < P.minimo, e = P.entregas.find((x) => x.id === c.entrega) || P.entregas[0];
    const cuerpo = h`<ul class="resumen">${its.map((i) => h`<li><div><b>${i.n}</b><br><span class="suave chico">${i.v ? Object.entries(i.v).filter(([, q]) => q).map(([k, q]) => `${q} ${k.replace('/', ' ')}`).join(', ') : `${decir(i.c, i.u)} a ${plata(i.p)}`}</span></div><span class="numeros">${plata(i.p * i.c)}</span><button class="enlace chico" data-a="quitar" data-k="${i.k}" aria-label="Quitar ${i.n}">Quitar</button></li>`)}</ul>
      <p class="fila entre total"><span>Total${e.costo ? ` con ${e.n.toLowerCase()} (${plata(e.costo)})` : ''}</span><b>${plata(suma(its) + (e.costo || 0))}</b></p>
      ${P.aviso && h`<p class="nota">${P.aviso}</p>`}
      ${falta ? h`<p class="estado ojo" style="white-space:normal;border-radius:6px;padding:.6rem .8rem">El pedido mínimo es ${plata(P.minimo)}. Te faltan ${plata(P.minimo - suma(its))}.</p>` : h`<form data-f="pedido" class="form">
        ${D.campo({ n: mayorista ? 'Nombre del comercio' : 'Tu nombre', k: 'cli', v: c.cli, extra: 'autocomplete="name" maxlength="60"' })}
        ${P.sucursales && D.campo({ n: 'Sucursal', k: 'suc', v: s.sucursal, ops: P.sucursales.map((x) => [x.id, x.n]) })}
        ${D.campo({ n: 'Entrega', k: 'entrega', v: e.id, ops: P.entregas.map((x) => [x.id, x.n + (x.costo ? ` (${plata(x.costo)})` : '')]), extra: 'data-i="entrega"' })}
        ${e.direccion && D.campo({ n: 'Dirección', k: 'dir', v: c.dir, p: 'Calle, número y piso', extra: 'autocomplete="street-address" maxlength="90"' })}
        ${P.franjas && D.campo({ n: 'Cuándo', k: 'franja', v: c.franja, ops: P.franjas })}
        ${D.campo({ n: 'Pago', k: 'pago', v: c.pago, ops: P.pagos })}
        ${D.campo({ n: 'Notas', k: 'nota', filas: 2, opcional: 1, ancho: 1, p: P.ejemploNota || 'Algo que tengamos que saber', extra: 'maxlength="300"' })}
        <button class="boton ancho">Armar el mensaje</button></form>`}`;
    const v = D.$('#ventana.v-pedido .v-cuerpo');
    if (v) D.poner(v, cuerpo); else D.ventana('Tu pedido', cuerpo, 'v-pedido');
  };
  const mensaje = (p) => {
    const e = P.entregas.find((x) => x.id === p.entrega);
    return [`*Pedido ${p.id}* para ${P.sucursales ? suc(p.suc).n : N.nombre}`, `De: ${p.cli}`, '',
      ...p.items.map((i) => i.v ? `• ${i.n}: ${i.c}\n   ${Object.entries(i.v).filter(([, q]) => q).map(([k, q]) => `${q} ${k.replace('/', ' ')}`).join(', ')}` : `• ${i.n}: ${decir(i.c, i.u)}, ${plata(i.p * i.c)}`), '',
      `*Total: ${plata(totalPedido(p))}*${p.envio ? ` (incluye envío ${plata(p.envio)})` : ''}`, `Entrega: ${e.n}${p.dir ? `, ${p.dir}` : ''}${p.franja ? `. ${p.franja}` : ''}`, `Pago: ${p.pago}`, p.nota ? `Notas: ${p.nota}` : ''].join('\n').trim();
  };

  const cambiar = (k, c) => {
    const [id, ui] = k.split('|'), u = prod(id).us[ui];
    c = Math.max(0, Math.round(c / u.paso) * u.paso); c = Math.round(c * 1000) / 1000;
    if (c > 9999) c = 9999;
    if (c) s.carro[k] = { c }; else delete s.carro[k];
    refrescar();
  };

  D.clic({
    cat: (b) => { s.filtro.cat = b.dataset.c; D.pintar(); },
    mas: (b) => { const k = b.dataset.k, [id, ui] = k.split('|'), nuevo = !s.carro[k]; cambiar(k, ((s.carro[k] || {}).c || 0) + prod(id).us[ui].paso); if (nuevo) { const i = document.getElementById('c-' + k); if (i) i.focus({ preventScroll: true }); } },
    menos: (b) => { const k = b.dataset.k, [id, ui] = k.split('|'); cambiar(k, ((s.carro[k] || {}).c || 0) - prod(id).us[ui].paso); },
    habitual: (b) => { const i = s.habitual.indexOf(b.dataset.id); if (i > -1) s.habitual.splice(i, 1); else s.habitual.push(b.dataset.id); refrescar(); },
    'ver-pedido': verPedido,
    quitar: (b) => { delete s.carro[b.dataset.k]; refrescar(); verPedido(); },
    repetir: (b) => { const p = s.pedidos.find((x) => String(x.id) === b.dataset.id); let no = 0; p.items.forEach((i) => { const pr = prod(i.id); if (pr && pr.hay) s.carro[i.id + '|' + i.ui] = i.v ? { v: Object.assign({}, i.v) } : { c: i.c }; else no++; }); D.pintar(); verPedido(); if (no) D.aviso(`${pl(no, 'producto')} de ese pedido hoy no hay`); },
    tarea: (b) => { const t = X.tareas[b.dataset.n]; t.items.forEach(([id, c, ui]) => { const k = id + '|' + (ui || 0); if (prod(id).hay) s.carro[k] = { c: ((s.carro[k] || {}).c || 0) + c }; }); refrescar(); D.aviso(`Agregado: ${t.n.toLowerCase()}`); },
    'sumar-pintura': () => { s.pintura.latas.forEach((l) => { const k = X.pintura.id + '|' + l.ui; s.carro[k] = { c: ((s.carro[k] || {}).c || 0) + l.c }; }); refrescar(); D.aviso('Pintura agregada al pedido'); },
    curva: (b) => curva(b.dataset.id),
    rapido: () => D.ventana('Pegar un pedido', h`<p>Pegá una línea por producto, con el código y la cantidad. Sirve para copiar desde Excel o desde un mensaje.</p><form data-f="rapido" class="pila"><label class="campo"><span>Tu lista</span><textarea name="t" rows="7" required placeholder="${s.prods.slice(0, 3).map((p, i) => `${p.sku} ${[10, 4, 24][i]}`).join('\n')}"></textarea></label><button class="boton">Cargar al pedido</button></form>`),
  });
  const curva = (id) => {
    const p = prod(id), x = s.carro[id + '|0'] || { v: {} };
    D.ventana(p.n, h`<p>${plata(precio(p, 0))} por prenda. Poné cuántas querés de cada talle y color.</p><form data-f="curva" data-id="${id}" class="pila"><div class="tabla-marco"><table class="tabla t-curva"><thead><tr><th>Color</th>${p.talles.map((t) => h`<th class="der">${t}</th>`)}</tr></thead><tbody>${p.colores.map(([c, hex]) => h`<tr><th><i class="punto" style="background:${hex}"></i> ${c}</th>${p.talles.map((t) => h`<td><input type="number" min="0" max="999" inputmode="numeric" name="${t}/${c}" value="${(x.v || {})[t + '/' + c] || ''}" placeholder="0" aria-label="${p.n} ${c} talle ${t}"></td>`)}</tr>`)}</tbody></table></div><div class="fila"><button class="boton">Guardar en el pedido</button><button type="button" class="boton claro" data-a="curva-pareja">Una curva completa por color</button></div></form>`, 'grande');
  };
  D.clic({ 'curva-pareja': (b) => D.$$('input', b.closest('form')).forEach((i) => { i.value = (+i.value || 0) + 1; }) });
  D.cambio({
    buscar: (i) => { s.filtro.q = i.value; refrescar(); },
    cantidad: (i) => { const n = D.aNumero(i.value); cambiar(i.dataset.k, isNaN(n) ? 0 : n); },
    sucursal: (i) => { s.sucursal = i.value; D.pintar(); },
    lista: (i) => { s.lista = i.value; D.pintar(); },
    entrega: (i) => { s.cliente = Object.assign({}, s.cliente, Object.fromEntries(new FormData(i.form))); s.sucursal = s.cliente.suc || s.sucursal; verPedido(); },
  });
  D.envio({
    pedido: (d) => {
      const its = items(), e = P.entregas.find((x) => x.id === d.entrega);
      s.cliente = d;
      const p = { id: Math.max(N.primerPedido, ...s.pedidos.map((x) => x.id)) + 1, mio: true, cli: d.cli.trim(), dir: (d.dir || '').trim(), suc: d.suc || '', entrega: d.entrega, franja: d.franja || '', pago: d.pago, nota: (d.nota || '').trim(), items: its.map(({ k, ...r }) => r), envio: e.costo || 0, cuando: D.ahora(), estado: 'nuevo' };
      s.pedidos.unshift(p); s.carro = {}; D.pintar();
      D.whatsapp(mensaje(p), { nota: 'El pedido también quedó cargado en el panel del dueño. En la versión real se abre el chat del negocio; en la demo elegís a quién mandarlo.' });
    },
    curva: (d, f) => { const v = {}; let t = 0; Object.entries(d).forEach(([k, q]) => { q = Math.max(0, Math.min(999, parseInt(q, 10) || 0)); if (q) { v[k] = q; t += q; } }); const k = f.dataset.id + '|0'; if (t) s.carro[k] = { v }; else delete s.carro[k]; D.cerrar(); refrescar(); },
    rapido: (d) => {
      let ok = 0; const mal = [];
      d.t.split('\n').map((l) => l.trim()).filter(Boolean).forEach((l) => {
        const m = l.split(/[\s;,\t]+/), p = s.prods.find((x) => D.normal(x.sku || '') === D.normal(m[0])), c = parseInt(m[m.length - 1], 10);
        if (p && p.hay && c > 0 && m.length > 1) { s.carro[p.id + '|0'] = { c: ((s.carro[p.id + '|0'] || {}).c || 0) + Math.ceil(c / p.us[0].paso) * p.us[0].paso }; ok++; } else mal.push(l);
      });
      refrescar();
      if (!mal.length) { D.cerrar(); D.aviso(`${pl(ok, 'producto')} en tu pedido`); verPedido(); }
      else D.ventana('Pegar un pedido', h`<p>${ok ? `Cargamos ${pl(ok, 'producto')}. ` : ''}No pudimos leer ${mal.length === 1 ? 'esta línea' : 'estas líneas'}. Revisá el código y la cantidad:</p><form data-f="rapido" class="pila"><label class="campo"><span>Líneas para corregir</span><textarea name="t" rows="5">${mal.join('\n')}</textarea></label><button class="boton">Cargar al pedido</button></form>`);
    },
    pintura: (d) => {
      const [l, a, alto] = [d.l, d.a, d.h].map(D.aNumero), m = +d.m, r = X.pintura;
      if (![l, a, alto].every((x) => x > 0 && x < 100)) return D.poner('#res-pintura', h`<p>Revisá las medidas: van en metros, por ejemplo 3,5.</p>`);
      const m2 = Math.max(1, 2 * (l + a) * alto - 3.2) + (d.techo ? l * a : 0), lit = (m2 * m) / r.rinde, p = prod(r.id);
      /* Combinación más barata de latas que cubre los litros */
      let mejor = null; const T = r.litros;
      const buscar = (i, falta, sel, cu) => { if (mejor && cu >= mejor.total) return; if (falta <= 0) { mejor = { total: cu, sel }; return; } if (i >= T.length) return; for (let n = Math.ceil(falta / T[i]); n >= 0; n--) buscar(i + 1, falta - n * T[i], [...sel, n], cu + n * precio(p, i)); };
      buscar(0, lit, [], 0);
      s.pintura = { m2, lit, m, total: mejor.total, latas: mejor.sel.map((c, ui) => ({ c, ui, u: p.us[ui].u })).filter((x) => x.c) };
      D.poner('#res-pintura', resultadoPintura(s.pintura)); D.guardar();
    },
  });

  /* ---------- Panel del dueño ---------- */
  const fSuc = (p) => !s.verSuc || p.suc === s.verSuc;
  const PEST = {
    pedidos: () => {
      const ps = s.pedidos.filter((p) => fSuc(p) && (s.verTodos || p.estado !== 'entregado'));
      return h`<div class="fila entre" style="margin-bottom:1rem">${P.sucursales ? h`<label class="campo" style="min-width:14rem"><span>Sucursal</span><select data-i="ver-suc"><option value="">Todas</option>${P.sucursales.map((x) => h`<option value="${x.id}" ${crudo(x.id === s.verSuc ? 'selected' : '')}>${x.n}</option>`)}</select></label>` : h`<span></span>`}<label class="tilde"><input type="checkbox" data-i="ver-todos" ${crudo(s.verTodos ? 'checked' : '')}> Mostrar entregados</label></div>
      ${ps.length ? h`<ul class="pedidos">${ps.map((p) => h`<li class="bloque"><div class="fila entre"><h3>${p.id} ${p.cli}</h3><span class="estado ${ESTADOS[p.estado][1]}">${ESTADOS[p.estado][0]}</span></div><p class="chico suave">${D.mayus(D.hace(p.cuando))}. ${P.sucursales ? suc(p.suc).n + '. ' : ''}${P.entregas.find((e) => e.id === p.entrega).n}${p.dir ? ', ' + p.dir : ''}. ${p.franja}</p><p>${p.items.map((i) => `${i.n}: ${decir(i.c, i.u)}`).join(' / ')}</p>${p.nota && h`<p class="chico"><b>Nota:</b> ${p.nota}</p>`}<div class="fila entre"><b class="numeros">${plata(totalPedido(p))} <span class="suave chico">${p.pago}</span></b><span class="fila"><button class="boton claro chico" data-a="remito" data-id="${p.id}">Ver remito</button>${ESTADOS[p.estado][2] && h`<button class="boton chico" data-a="avanzar" data-id="${p.id}">${ESTADOS[p.estado][2]}</button>`}</span></div></li>`)}</ul>` : h`<div class="vacio"><b>No hay pedidos pendientes</b>Hacé uno desde la vista del cliente y aparece acá.</div>`}`;
    },
    preparar: () => {
      const m = {};
      s.pedidos.filter((p) => fSuc(p) && (p.estado === 'nuevo' || p.estado === 'preparando')).forEach((p) => p.items.forEach((i) => { const k = i.id + '|' + i.u; m[k] = m[k] || { n: i.n, u: i.u, cat: (prod(i.id) || {}).cat || '', c: 0, quien: [] }; m[k].c += i.c; m[k].quien.push(`${p.cli} (${cant(i.c)})`); }));
      const f = Object.values(m).sort((a, b) => a.cat.localeCompare(b.cat) || a.n.localeCompare(b.n));
      return f.length ? h`<div class="fila entre" style="margin-bottom:1rem"><p>${N.textoPreparar || 'La suma de todos los pedidos sin entregar, lista para armar.'}</p><span class="fila no-imprimir"><button class="boton claro chico" data-a="imprimir">Imprimir</button><button class="boton claro chico" data-a="bajar-preparar">Descargar para Excel</button></span></div><div class="tabla-marco"><table class="tabla apilada"><thead><tr><th>Producto</th><th>Categoría</th><th class="der">Cantidad</th><th>Para quién</th></tr></thead><tbody>${f.map((x) => h`<tr><td class="todo"><b>${x.n}</b></td><td data-t="Categoría">${x.cat}</td><td class="der" data-t="Cantidad"><b>${decir(x.c, x.u)}</b></td><td class="todo chico suave">${x.quien.join(', ')}</td></tr>`)}</tbody></table></div>` : h`<div class="vacio"><b>No hay nada para preparar</b>Los pedidos nuevos se suman solos en esta lista.</div>`;
    },
    precios: () => h`<div class="pila"><div class="dos">
        <form class="bloque form" data-f="aumento"><h2 style="grid-column:1/-1;margin:0">Cambiar varios precios</h2>${D.campo({ n: 'Qué productos', k: 'cat', ops: [['', 'Todos'], ...N.cats] })}${D.campo({ n: 'Porcentaje', k: 'pct', p: '10 o -5', extra: 'inputmode="text"' })}${D.campo({ n: 'Redondear a', k: 'red', ops: [['1', 'Sin redondear'], ['10', '$10'], ['50', '$50'], ['100', '$100']], v: N.redondeo || '50' })}<button class="boton">Cambiar precios</button></form>
        <div class="bloque pila"><h2 style="margin:0">Usar tu planilla</h2><p class="chico">Descargá la lista, cambiá los precios en Excel y volvé a pegarla. Solo hacen falta el ${X.rapido ? 'código' : 'nombre'} y el precio.</p><div class="fila"><button class="boton claro chico" data-a="bajar-lista">Descargar lista</button><button class="boton claro chico" data-a="pegar-lista">Pegar o subir lista</button></div><form class="fila" data-f="planilla"><label class="campo" style="flex:1;min-width:12rem"><span>Link de Google Sheets <i>publicado como CSV</i></span><input type="url" name="url" required value="${s.planilla || ''}" placeholder="https://docs.google.com/spreadsheets/d/e/..."></label><button class="boton chico" style="align-self:end;min-height:44px">Leer</button></form></div></div>
      <div class="tabla-marco"><table class="tabla t-precios"><thead><tr><th>Producto</th><th>Se vende por</th><th class="der">Precio</th><th>Hay</th></tr></thead><tbody>${s.prods.map((p) => p.us.map((u, i) => h`<tr><td>${i ? '' : h`<b>${p.n}</b>${p.sku ? h`<br><span class="suave chico">${p.sku}</span>` : ''}`}</td><td>${u.u}</td><td class="der"><input inputmode="numeric" data-i="precio" data-al="change" data-k="p-${p.id}-${i}" data-id="${p.id}" data-u="${i}" value="${num(u.p)}" aria-label="Precio de ${p.n}, ${u.u}"></td><td>${i ? '' : h`<input type="checkbox" data-i="hay" data-id="${p.id}" ${crudo(p.hay ? 'checked' : '')} aria-label="Hay ${p.n}">`}</td></tr>`))}</tbody></table></div></div>`,
    resumen: () => {
      const ps = s.pedidos.filter(fSuc), tot = ps.reduce((a, p) => a + totalPedido(p), 0), m = {}, c = {};
      ps.forEach((p) => { c[p.cli] = (c[p.cli] || 0) + totalPedido(p); p.items.forEach((i) => { m[i.n] = (m[i.n] || 0) + i.p * i.c; }); });
      const top = (o) => { const f = Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8), mx = f.length ? f[0][1] : 1; return h`<div class="barras-h">${f.map(([n, v]) => h`<div><span>${n}</span><i style="width:${(v / mx) * 100}%"></i><b>${plata(v)}</b></div>`)}</div>`; };
      return h`<div class="cifras"><div><span>Pedidos</span><b>${ps.length}</b></div><div><span>Total vendido</span><b>${plata(tot)}</b></div><div><span>Pedido promedio</span><b>${plata(ps.length ? tot / ps.length : 0)}</b></div></div><div class="dos"><div class="bloque"><h2>Lo que más se vende</h2>${top(m)}</div><div class="bloque"><h2>${mayorista ? 'Tus mejores clientes' : 'Quiénes más compran'}</h2>${top(c)}</div></div>`;
    },
  };
  const panel = (sub) => {
    const t = PEST[sub[0]] ? sub[0] : 'pedidos', nuevos = s.pedidos.filter((p) => p.estado === 'nuevo').length;
    D.poner('#app', h`<main class="panel"><div class="caja"><h1>${N.nombre}</h1>${D.pestanas('panel', [['pedidos', 'Pedidos', nuevos], ['preparar', N.tituloPreparar || 'Qué preparar'], ['precios', 'Precios'], ['resumen', 'Resumen']], t)}${PEST[t]()}</div></main>`);
  };
  const tocado = (t) => { s.actualizado = D.ahora(); D.pintar(); if (t) D.aviso(t); };
  const aplicar = (txt) => {
    const f = D.leerTabla(txt); let n = 0, igual = 0; const no = [];
    const cab = (f[0] || []).map(D.normal), iP = cab.findIndex((x) => x.startsWith('precio')), iU = cab.findIndex((x) => /unidad|presentacion|vende por/.test(x)), iN = cab.findIndex((x) => /producto|nombre|articulo/.test(x)), iS = cab.findIndex((x) => /codigo|sku/.test(x));
    const conCab = iP > -1;
    f.slice(conCab ? 1 : 0).forEach((r) => {
      const nom = r[iN > -1 ? iN : conCab && iS > -1 ? iS : 0] || '', cod = iS > -1 ? r[iS] : r[0], pr = D.aNumero(conCab ? r[iP] : r[r.length - 1]);
      const p = s.prods.find((x) => (x.sku && D.normal(x.sku) === D.normal(cod)) || D.normal(x.n) === D.normal(nom));
      const u = p && (iU > -1 ? p.us.find((x) => D.normal(x.u) === D.normal(r[iU] || '')) : p.us[0]);
      if (!p || !u || !(pr > 0)) no.push(r.filter(Boolean).join(' ')); else if (u.p !== Math.round(pr)) { u.p = Math.round(pr); n++; } else igual++;
    });
    return { n, igual, no };
  };
  const informar = (r) => { if (r.n) s.actualizado = D.ahora(); D.pintar(); if (!r.no.length) { D.cerrar(); return D.aviso(r.n ? `${pl(r.n, 'precio')} actualizado${r.n === 1 ? '' : 's'}` : 'No había precios distintos'); } D.ventana('Resultado', h`<p>${pl(r.n, 'precio')} con cambios y ${r.igual} sin cambios.</p><p>${r.no.length === 1 ? 'Esta línea no coincide' : 'Estas líneas no coinciden'} con ningún producto o no tiene${r.no.length === 1 ? '' : 'n'} precio:</p><ul>${r.no.slice(0, 12).map((x) => h`<li>${x}</li>`)}</ul><button class="boton" data-a="cerrar">Listo</button>`); };
  D.clic({
    avanzar: (b) => { const p = s.pedidos.find((x) => String(x.id) === b.dataset.id); p.estado = ESTADOS[p.estado][3]; D.pintar(); D.aviso(`Pedido ${p.id}: ${ESTADOS[p.estado][0].toLowerCase()}`); },
    remito: (b) => { const p = s.pedidos.find((x) => String(x.id) === b.dataset.id), e = P.entregas.find((x) => x.id === p.entrega); D.ventana(`Remito ${p.id}`, h`<div><p><b>${N.nombre}</b> (negocio ficticio)</p><p>${D.fecha(p.cuando, 'num')}. Cliente: ${p.cli}</p><p>${e.n}${p.dir ? `, ${p.dir}` : ''}. ${p.franja}</p></div><table class="tabla"><thead><tr><th>Producto</th><th class="der">Cantidad</th><th class="der">Importe</th></tr></thead><tbody>${p.items.map((i) => h`<tr><td>${i.n}${i.v ? h`<br><span class="chico suave">${Object.entries(i.v).map(([k, q]) => `${q} ${k.replace('/', ' ')}`).join(', ')}</span>` : ''}</td><td class="der">${decir(i.c, i.u)}</td><td class="der">${plata(i.p * i.c)}</td></tr>`)}${p.envio ? h`<tr><td colspan="2">Envío</td><td class="der">${plata(p.envio)}</td></tr>` : ''}<tr><td colspan="2"><b>Total</b></td><td class="der"><b>${plata(totalPedido(p))}</b></td></tr></tbody></table>${p.nota && h`<p>Nota: ${p.nota}</p>`}<p class="nota">No válido como factura.</p><div class="fila"><button class="boton" data-a="imprimir">Imprimir</button><button class="boton claro" data-a="avisar" data-id="${p.id}">Avisar al cliente</button></div>`); },
    avisar: (b) => { const p = s.pedidos.find((x) => String(x.id) === b.dataset.id); D.whatsapp(`Hola, ¿cómo va? Te escribimos de ${N.nombre}. Tu pedido ${p.id} por ${plata(totalPedido(p))} ${{ nuevo: 'ya nos llegó y lo estamos por preparar', preparando: 'se está preparando', listo: 'ya está listo', entregado: 'fue entregado' }[p.estado]}. ${p.estado === 'entregado' ? '¡Gracias por comprar!' : `${P.entregas.find((x) => x.id === p.entrega).n}${p.franja ? `: ${p.franja.toLowerCase()}` : ''}.`}`, { titulo: 'Aviso para el cliente', nota: 'Vos lo revisás y lo mandás con un toque.' }); },
    'bajar-lista': () => D.bajar(`precios-${D.slug}.csv`, D.aCsv([['Código', 'Producto', 'Unidad', 'Precio'], ...s.prods.flatMap((p) => p.us.map((u) => [p.sku || p.id, p.n, u.u, u.p]))])),
    'bajar-preparar': () => D.bajar(`preparar-${D.iso(D.hoy())}.csv`, D.aCsv([['Producto', 'Categoría', 'Cantidad', 'Para quién'], ...D.$$('.panel tbody tr').map((t) => D.$$('td', t).map((c) => c.textContent.trim()))])),
    'pegar-lista': () => D.ventana('Pegar o subir lista', h`<form data-f="importar" class="pila"><label class="campo"><span>Pegá las celdas de Excel</span><textarea name="t" rows="7" placeholder="${s.prods.slice(0, 3).map((p) => `${p.n}\t${num(Math.round(p.us[0].p * 1.08 / 50) * 50)}`).join('\n')}"></textarea></label><label class="campo"><span>O elegí un archivo CSV</span><input type="file" accept=".csv,.txt,.tsv" data-i="subir"></label><button class="boton">Actualizar precios</button></form>`),
  });
  D.cambio({
    precio: (i) => { const n = D.aNumero(i.value), u = prod(i.dataset.id).us[i.dataset.u]; if (n > 0) { u.p = Math.round(n); tocado('Precio actualizado. El cliente ya lo ve.'); } else { i.value = num(u.p); D.aviso('El precio tiene que ser un número mayor que cero'); } },
    hay: (i) => { prod(i.dataset.id).hay = i.checked; tocado(i.checked ? 'Vuelve a aparecer en el catálogo' : 'Figura como "Hoy no hay"'); },
    'ver-todos': (i) => { s.verTodos = i.checked; D.pintar(); },
    'ver-suc': (i) => { s.verSuc = i.value; D.pintar(); },
    subir: async (i) => { try { D.$('textarea', i.form).value = await D.leerArchivo(i); } catch (e) { D.aviso(e.message); } },
  });
  D.envio({
    aumento: (d) => { const pct = D.aNumero(d.pct), r = +d.red; if (isNaN(pct) || pct <= -90 || pct > 500) return D.aviso('Poné un porcentaje, por ejemplo 10 o -5'); let n = 0; s.prods.filter((p) => !d.cat || p.cat === d.cat).forEach((p) => p.us.forEach((u) => { u.p = Math.max(1, Math.round((u.p * (1 + pct / 100)) / r) * r); n++; })); tocado(`${pl(n, 'precio')} cambiado${n === 1 ? '' : 's'} (${pct > 0 ? '+' : ''}${cant(pct)}%)`); },
    importar: (d) => { if (!d.t.trim()) return D.aviso('Pegá la lista o elegí un archivo'); informar(aplicar(d.t)); },
    planilla: async (d) => {
      s.planilla = d.url; D.guardar();
      try { const r = await fetch(d.url); if (!r.ok) throw 0; const t = await r.text(); if (/^\s*</.test(t)) throw 0; informar(aplicar(t)); }
      catch (e) { D.aviso('No se pudo leer. En Google Sheets: Archivo, Compartir, Publicar en la web, formato CSV.'); }
    },
  });

  D.iniciar({ vistas: [{ id: 'cliente', n: 'Cliente' }, { id: 'panel', n: 'Panel del dueño' }], pintar: (v, sub) => (v === 'panel' ? panel(sub) : cliente()) });
})();
