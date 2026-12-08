/* Piezas comunes a todas las demos: plantillas, estado, fechas, WhatsApp, CSV y barra de demo. */
(function () {
  'use strict';
  const D = (window.D = {});

  /* ---------- Plantillas: h`...` escapa todo lo que no venga de otra plantilla ---------- */
  class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  D.esc = (v) => String(v).replace(/[&<>"']/g, (c) => ESC[c]);
  const val = (v) =>
    v == null || v === false || v === true ? '' : v instanceof Html ? v.s : Array.isArray(v) ? v.map(val).join('') : D.esc(v);
  D.h = (t, ...v) => new Html(t.reduce((a, s, i) => a + s + (i < v.length ? val(v[i]) : ''), ''));
  D.crudo = (s) => new Html(s);
  const h = D.h;
  D.$ = (s, r) => (r || document).querySelector(s);
  D.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* Reemplaza el contenido sin perder el foco ni la posición del cursor. */
  D.poner = (destino, html) => {
    const n = typeof destino === 'string' ? D.$(destino) : destino;
    if (!n) return;
    const a = document.activeElement;
    const clave = a && n.contains(a) && (a.id || a.dataset.k);
    const sel = clave && 'selectionStart' in a ? tryGet(() => [a.selectionStart, a.selectionEnd]) : null;
    const scroll = D.$$('[data-scroll]', n).map((e) => [e.dataset.scroll, e.scrollLeft, e.scrollTop]);
    n.innerHTML = val(html);
    scroll.forEach(([k, x, y]) => { const e = D.$(`[data-scroll="${k}"]`, n); if (e) { e.scrollLeft = x; e.scrollTop = y; } });
    if (clave) {
      const b = document.getElementById(clave) || D.$(`[data-k="${CSS.escape(clave)}"]`, n);
      if (b) { b.focus({ preventScroll: true }); if (sel && sel[0] != null) tryGet(() => b.setSelectionRange(sel[0], sel[1])); }
    }
  };
  function tryGet(f) { try { return f(); } catch (e) { return null; } }

  /* ---------- Eventos por delegación: data-a (clic), data-i (cambio), data-f (envío) ---------- */
  const A = {}, I = {}, F = {};
  D.clic = (o) => Object.assign(A, o);
  D.cambio = (o) => Object.assign(I, o);
  D.envio = (o) => Object.assign(F, o);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled && A[b.dataset.a]) { if (b.tagName === 'A') e.preventDefault(); A[b.dataset.a](b, e); }
  });
  const alCambiar = (e) => {
    const b = e.target.closest('[data-i]');
    if (!b || !I[b.dataset.i]) return;
    const demorado = b.dataset.al === 'change' || b.type === 'checkbox' || b.type === 'radio' || b.type === 'file' || b.tagName === 'SELECT';
    if (demorado === (e.type === 'change')) I[b.dataset.i](b, e);
  };
  document.addEventListener('input', alCambiar);
  document.addEventListener('change', alCambiar);
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-f]');
    if (!f) return;
    e.preventDefault();
    if (F[f.dataset.f]) F[f.dataset.f](Object.fromEntries(new FormData(f)), f, e);
  });

  /* ---------- Estado: se guarda en este navegador; si no se puede, queda en memoria ---------- */
  D.slug = document.documentElement.dataset.demo || 'demo';
  const CLAVE = 'demo:' + D.slug;
  D.estado = (crear, version) => {
    let s = tryGet(() => JSON.parse(localStorage.getItem(CLAVE)));
    const hoy = D.iso(D.hoy());
    if (!s || s._v !== (version || 1) || D.dias(s._dia, hoy) > 3) { s = crear(); s._v = version || 1; s._dia = hoy; }
    D.s = s;
    return s;
  };
  D.guardar = () => tryGet(() => localStorage.setItem(CLAVE, JSON.stringify(D.s)));
  /* Sin esta primera línea, el cambio de dirección volvería a guardar los datos viejos antes de recargar. */
  D.reiniciar = () => { D.guardar = () => {}; tryGet(() => localStorage.removeItem(CLAVE)); history.replaceState(null, '', location.pathname + location.search); location.reload(); };
  D.id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  D.azar = (semilla) => { let a = semilla >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /* ---------- Números, dinero y fechas ---------- */
  const miles = (n, d) => { const [e, f] = Math.abs(n).toFixed(d || 0).split('.'); return (n < 0 ? '-' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (f ? ',' + f : ''); };
  D.num = (n, d) => miles(+n || 0, d);
  D.cant = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');
  D.plata = (n) => (n < 0 ? '-$' : '$') + miles(Math.abs(Math.round(+n || 0)));
  /* Entiende "1.234,50", "1234.50", "$ 1.234" y "1,234.50". */
  D.aNumero = (t) => {
    if (typeof t === 'number') return t;
    let s = String(t == null ? '' : t).replace(/[^\d.,-]/g, '');
    if (!s || !/\d/.test(s)) return NaN;
    const c = s.lastIndexOf(','), p = s.lastIndexOf('.');
    if (c > -1 && p > -1) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (c > -1) s = /,\d{3}$/.test(s) && s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.');
    else if (p > -1 && /^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return parseFloat(s);
  };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  D.DIAS = DIAS; D.MESES = MESES;
  D.hoy = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const p2 = (n) => String(n).padStart(2, '0');
  D.p2 = p2;
  D.iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  D.de = (s) => { const [a, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(a, m - 1, d); };
  D.mas = (s, n) => { const d = typeof s === 'string' ? D.de(s) : new Date(s); d.setDate(d.getDate() + n); return D.iso(d); };
  D.dias = (a, b) => Math.round((D.de(b) - D.de(a)) / 864e5);
  D.fecha = (s, f) => {
    const d = D.de(s);
    if (f === 'larga') return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
    if (f === 'media') return `${DIAS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
    if (f === 'num') return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
    return `${d.getDate()}/${d.getMonth() + 1}`;
  };
  D.hora = (min) => `${p2(Math.floor(min / 60))}:${p2(min % 60)}`;
  D.ahora = () => { const d = new Date(); return `${D.iso(d)}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  D.hace = (t) => {
    const [dia, hora] = String(t).split('T'); const n = D.dias(dia, D.iso(D.hoy()));
    return n === 0 ? `hoy ${hora || ''}`.trim() : n === 1 ? `ayer ${hora || ''}`.trim() : D.fecha(dia, 'media');
  };
  D.mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  D.normal = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  D.pl = (n, uno, varios) => `${D.num(n)} ${n === 1 ? uno : varios || uno + 's'}`;

  /* ---------- Avisos y ventanas ---------- */
  D.aviso = (t) => {
    let n = D.$('#aviso');
    if (!n) { n = document.createElement('div'); n.id = 'aviso'; n.setAttribute('role', 'status'); document.body.append(n); }
    n.textContent = t; n.classList.add('ver');
    clearTimeout(D._t); D._t = setTimeout(() => n.classList.remove('ver'), 3200);
  };
  D.ventana = (titulo, cuerpo, clase) => {
    D.cerrar();
    const d = document.createElement('dialog');
    d.id = 'ventana'; d.className = clase || '';
    d.setAttribute('aria-label', titulo);
    d.innerHTML = val(h`<div class="v-cab"><h2>${titulo}</h2><button class="cerrar" data-a="cerrar" aria-label="Cerrar">×</button></div><div class="v-cuerpo">${cuerpo}</div>`);
    document.body.append(d);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.showModal();
    return d;
  };
  D.cerrar = () => { const d = D.$('#ventana'); if (d) { d.close(); d.remove(); } };

  /* ---------- WhatsApp: se ve el mensaje antes de abrirlo ----------
     Sin número, WhatsApp pregunta a quién mandarlo. Con ?wa=549223... en la dirección, va a ese número. */
  const wa = new URLSearchParams(location.search).get('wa');
  if (wa && /^\d{8,15}$/.test(wa)) tryGet(() => sessionStorage.setItem('wa', wa));
  D.numero = () => tryGet(() => sessionStorage.getItem('wa')) || (wa && /^\d{8,15}$/.test(wa) ? wa : '');
  const negrita = (t) => D.crudo(D.esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>'));
  D.burbuja = negrita;
  D.whatsapp = (texto, o) => {
    o = o || {};
    D._wa = texto;
    D.ventana(o.titulo || 'Así llega por WhatsApp', h`
      ${o.antes || ''}
      <div class="wa-fondo"><div class="wa-burbuja">${negrita(texto)}</div></div>
      <div class="fila">
        <a class="boton wa" id="abrir-wa" target="_blank" rel="noopener" href="https://wa.me/${D.numero()}?text=${encodeURIComponent(texto)}">Abrir en WhatsApp</a>
        <button class="boton claro" data-a="copiar-wa">Copiar mensaje</button>
      </div>
      <p class="nota">${o.nota || 'En la versión real se abre el chat del negocio. En la demo elegís vos a quién mandarlo.'}</p>`, 'v-wa');
  };
  D.copiar = async (t) => {
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const x = document.createElement('textarea'); x.value = t; (D.$('#ventana') || document.body).append(x); x.select(); tryGet(() => document.execCommand('copy')); x.remove(); }
    D.aviso('Copiado');
  };
  D.clic({ cerrar: () => D.cerrar(), 'copiar-wa': () => D.copiar(D._wa), reiniciar: () => D.reiniciar(), imprimir: () => window.print() });

  /* ---------- CSV y planillas pegadas desde Excel ---------- */
  D.leerTabla = (t) => {
    t = String(t).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    const l1 = t.split('\n')[0];
    const sep = ['\t', ';', ','].map((c) => [c, l1.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const filas = []; let f = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
      else if (x === '"' && c === '') q = true;
      else if (x === sep) { f.push(c); c = ''; }
      else if (x === '\n') { f.push(c); filas.push(f); f = []; c = ''; }
      else c += x;
    }
    if (c !== '' || f.length) { f.push(c); filas.push(f); }
    return filas.filter((r) => r.some((v) => v.trim() !== ''));
  };
  /* Las celdas que empiezan con =, +, - o @ se protegen para que Excel no las ejecute como fórmula. */
  const celda = (v) => {
    let s = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : String(v);
    if (typeof v !== 'number' && /^[=+\-@\t]/.test(s) && !/^[+-]?[\d.,]+$/.test(s)) s = "'" + s;
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  D.aCsv = (filas) => '﻿' + filas.map((f) => f.map(celda).join(';')).join('\r\n');
  D.bajar = (nombre, contenido, tipo) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([contenido], { type: tipo || 'text/csv;charset=utf-8' }));
    a.download = nombre; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    D.aviso('Archivo descargado: ' + nombre);
  };
  D.leerArchivo = (input) => new Promise((ok, mal) => {
    const f = input.files && input.files[0];
    if (!f) return mal(new Error('Elegí un archivo'));
    if (/\.xlsx?$/i.test(f.name)) return mal(new Error('En la demo usá CSV, o copiá las celdas de Excel y pegalas'));
    const r = new FileReader();
    r.onerror = () => mal(new Error('No se pudo leer el archivo'));
    r.onload = () => { let t = new TextDecoder('utf-8').decode(r.result); if (t.includes('�')) t = new TextDecoder('windows-1252').decode(r.result); ok(t); };
    r.readAsArrayBuffer(f);
  });

  /* ---------- Armado general: barra de demo + vistas ---------- */
  D.iniciar = (o) => {
    D.o = o;
    const vistas = o.vistas || [];
    const T = Object.assign({ demo: 'Demo con un negocio ficticio', reiniciar: 'Reiniciar' }, o.textos);
    const barra = document.createElement('div');
    barra.className = 'barra-demo';
    barra.innerHTML = val(h`
      <a class="bd-vuelta" href="../index.html" title="Ver todas las demos">${T.demo}</a>
      ${vistas.length > 1 && h`<nav class="bd-vistas" aria-label="Cambiar de vista">${vistas.map((v) => h`<a href="#${v.id}" data-vista="${v.id}">${v.n}</a>`)}</nav>`}
      <button class="bd-reinicio" data-a="reiniciar" title="Vuelve a los datos de ejemplo">${T.reiniciar}</button>`);
    document.body.prepend(barra);
    const alto = () => document.documentElement.style.setProperty('--barra', barra.offsetHeight + 'px');
    alto(); window.addEventListener('resize', alto);
    const ir = () => {
      const [v, ...r] = location.hash.slice(1).split('/');
      D.vista = vistas.some((x) => x.id === v) ? v : vistas[0] ? vistas[0].id : 'inicio';
      D.sub = r.map(decodeURIComponent);
      document.body.dataset.vista = D.vista;
      D.$$('[data-vista]', barra).forEach((a) => a.toggleAttribute('aria-current', a.dataset.vista === D.vista));
      D.pintar();
    };
    D.pintar = () => { o.pintar(D.vista, D.sub); D.guardar(); };
    let antes = location.hash.split('/')[0];
    window.addEventListener('hashchange', () => { D.cerrar(); ir(); if (!o.sinScroll || antes !== location.hash.split('/')[0]) window.scrollTo({ top: 0, behavior: 'instant' }); antes = location.hash.split('/')[0]; });
    ir();
  };
  D.ir = (h) => { if (location.hash === '#' + h) D.pintar(); else location.hash = h; };

  /* Pestañas del panel: usan la segunda parte de la dirección. */
  D.pestanas = (vista, lista, activa) => h`<nav class="pestanas" aria-label="Secciones">${lista.map(([id, n, c]) => h`<a href="#${vista}/${id}" ${D.crudo(id === activa ? 'aria-current="page"' : '')}>${n}${c ? h` <span class="cuenta">${c}</span>` : ''}</a>`)}</nav>`;
  D.campo = (o) => h`<label class="campo ${o.ancho ? 'ancho' : ''}"><span>${o.n}${o.opcional ? h` <i>opcional</i>` : ''}</span>${
    o.ops ? h`<select name="${o.k}" ${D.crudo(o.extra || '')}>${o.ops.map((x) => { const [v, t] = Array.isArray(x) ? x : [x, x]; return h`<option value="${v}" ${D.crudo(String(v) === String(o.v) ? 'selected' : '')}>${t}</option>`; })}</select>`
    : o.filas ? h`<textarea name="${o.k}" rows="${o.filas}" placeholder="${o.p || ''}" ${D.crudo(o.extra || '')}>${o.v || ''}</textarea>`
    : h`<input name="${o.k}" type="${o.t || 'text'}" value="${o.v == null ? '' : o.v}" placeholder="${o.p || ''}" ${D.crudo((o.opcional ? '' : 'required ') + (o.extra || ''))}>`}</label>`;
})();
