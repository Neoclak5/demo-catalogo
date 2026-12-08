"""Pruebas de punta a punta. Uso: python3 pruebas/probar.py [filtro]
Cada prueba lleva el criterio de aceptación de specs/001-demos-negocios que cubre."""
import json, re, subprocess, sys, threading, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
DEMOS = json.loads(subprocess.check_output(['node', '-e', "require('./demos.js');console.log(JSON.stringify(DEMOS))"], cwd=RAIZ))
import os
MOMENTO = os.environ.get('MOMENTO')  # por ejemplo 2027-01-03T23:50:00-03:00, para probar otra fecha y hora
filtro = sys.argv[1] if len(sys.argv) > 1 else ''
class Mudo(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(RAIZ), **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Mudo); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/'
ok = mal = 0
plata = lambda t: int(re.sub(r'\D', '', re.search(r'\$[\d.]+', t)[0]))

def prueba(nombre, f, b, movil=False):
    global ok, mal
    if filtro and filtro not in nombre: return
    ctx = b.new_context(viewport={'width': 390, 'height': 844} if movil else {'width': 1280, 'height': 900}, accept_downloads=True, timezone_id='America/Argentina/Buenos_Aires', locale='es-AR')
    if MOMENTO: ctx.clock.install(time=MOMENTO)
    pg = ctx.new_page(); pg.set_default_timeout(5000); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('request', lambda r: errs.append('AC6 pide afuera: ' + r.url) if not r.url.startswith((U, 'data:', 'blob:')) else None)
    try:
        f(pg); assert not errs, errs; ok += 1; print('ok  ', nombre)
    except Exception as e:
        mal += 1; import traceback; l = [x.lineno for x in traceback.extract_tb(e.__traceback__)][-1]; print('MAL ', nombre, l, '\n     ', str(e)[:420].replace('\n', '\n      '), errs or '')
    ctx.close()

def ir(pg, s, h=''): pg.goto(f'{U}{s}/index.html' + (f'#{h}' if h else ''))
def msj(pg): return pg.locator('.wa-burbuja').last.inner_text()
def cerrar(pg): pg.locator('#ventana .cerrar').click()
def ley(pg): return re.sub(r'\s+', ' ', pg.inner_text('.ley'))
def vista(pg, v): pg.locator(f'.barra-demo [data-vista="{v}"]').click(); pg.wait_for_timeout(60)
def pest(pg, t): pg.click('.pestanas ' + t); pg.wait_for_timeout(60)

with sync_playwright() as p:
    b = p.chromium.launch()

    # AC1, AC2, AC6: todas las vistas y pestañas, en los dos tamaños
    def recorrer(d):
        def f(pg):
            ir(pg, d['s'])
            assert re.search('ficticio|fictional', pg.locator('.barra-demo').inner_text()), 'AC2'
            vs = pg.eval_on_selector_all('.barra-demo [data-vista]', 'x=>x.map(a=>a.dataset.vista)') or ['']
            for v in vs:
                if v: vista(pg, v)
                hs = pg.eval_on_selector_all('.pestanas a', "x=>x.map(a=>a.getAttribute('href'))") or [None]
                for h in hs:
                    if h: pg.locator(f'.pestanas a[href="{h}"]').click()
                    pg.wait_for_timeout(60)
                    t = pg.inner_text('#app'); assert len(t) > 60, f'vacía {v} {h}'
                    assert not re.search(r'undefined|NaN|\[object|Infinity|null', t), f'AC1 {v} {h}: ' + re.search(r'.{0,60}(undefined|NaN|\[object|Infinity|null).{0,40}', t)[0]
                    o = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth'); assert o <= 0, f'AC1 desborde {o}px en {v} {h}'
                    sin = pg.evaluate("[...document.querySelectorAll('button,a[href],input,select,textarea')].filter(e=>e.offsetParent&&!(e.innerText||'').trim()&&!e.getAttribute('aria-label')&&!(e.labels&&e.labels.length)&&!e.title&&e.getAttribute('aria-hidden')!=='true').map(e=>e.outerHTML.slice(0,140))"); assert not sin, f'sin nombre accesible en {v} {h}: {sin[:2]}'
        return f
    for d in DEMOS:
        prueba(f"AC1 {d['s']} escritorio", recorrer(d), b); prueba(f"AC1 {d['s']} celular", recorrer(d), b, True)

    # ---------- Catálogos ----------
    def catalogo(s):
        def f(pg):
            ir(pg, s)
            if s == 'mayorista-textil':
                pg.locator('[data-a=curva]').first.click(); pg.locator('[data-a=curva-pareja]').click(); pg.locator('text=Guardar en el pedido').click()
            else:
                n = min(5, pg.locator('.agregar').count())
                for i in range(n): pg.locator('.agregar').nth(i).click()
            if s == 'mayorista-ferretero':
                for _ in range(2): pg.locator('[data-a=mas][data-k="tf-0850|1"]').click()
            pg.locator('[data-a=ver-pedido]').click()
            pg.fill('[name=cli]', '<img src=x onerror=alert(1)>')
            if pg.locator('[name=dir]').count(): pg.fill('[name=dir]', 'Calle "1" & 2')
            tot = plata(pg.locator('.total b').inner_text()); pg.click('text=Armar el mensaje')
            m = msj(pg); assert plata(re.search(r'Total: \$[\d.]+', m)[0]) == tot; assert '<img src=x' in m, 'AC5'
            assert pg.locator('#abrir-wa').get_attribute('href').startswith('https://wa.me/?text=')
            cerrar(pg); vista(pg, 'panel')
            li = pg.locator('.pedidos li').first; assert '<img src=x' in li.inner_text() and plata(li.locator('b.numeros').inner_text()) == tot, 'AC3'
            li.locator('[data-a=avanzar]').click(); assert 'Preparando' in pg.locator('.pedidos li').first.inner_text()
            pg.locator('[data-a=remito]').first.click(); assert 'No válido como factura' in pg.inner_text('#ventana'); cerrar(pg)
            pest(pg, '>> text=Precios'); inp = pg.locator('[data-i=precio]').first; inp.fill('123.450'); inp.press('Tab')
            vista(pg, 'cliente'); assert '$123.450' in pg.inner_text('#productos'), 'AC3 precio'
            vista(pg, 'panel'); pest(pg, '>> text=Precios'); pg.fill('[name=pct]', '10'); pg.select_option('[name=red]', '1'); pg.click('button:text("Cambiar precios")')
            assert pg.locator('[data-i=precio]').first.input_value() == '135.795'
            with pg.expect_download() as dl: pg.click('text=Descargar lista')
            txt = Path(dl.value.path()).read_text('utf-8-sig'); assert txt.startswith('Código;Producto;Unidad;Precio')
            filas = txt.split('\n'); c = filas[1].split(';'); c[3] = '777'
            pg.click('text=Pegar o subir lista'); pg.fill('#ventana textarea', filas[0] + '\n' + ';'.join(c)); pg.click('text=Actualizar precios'); assert pg.locator('[data-i=precio]').first.input_value() == '777'
            pg.reload(); assert pg.locator('[data-i=precio]').first.input_value() == '777', 'no guardó'
            pg.locator('[data-a=reiniciar]').click(); pg.wait_for_load_state(); vista(pg, 'panel'); assert '<img' not in pg.inner_text('#app'), 'reinicio'
        return f
    for d in DEMOS:
        if d['m'] == 'catalogo': prueba(f"AC3 AC5 AC8 {d['s']}", catalogo(d['s']), b)

    def sucursal(pg):
        ir(pg, 'verduleria-sucursales'); a = pg.locator('.d-carteles li').count(); pg.select_option('[data-i=sucursal]', 'pue'); assert pg.locator('.d-carteles li').count() < a
        pg.locator('.agregar').first.click(); pg.click('[data-a=ver-pedido]'); assert pg.locator('#ventana [name=suc]').input_value() == 'pue'; pg.fill('[name=cli]', 'Ana'); pg.click('text=Armar el mensaje'); assert 'para Puerto' in msj(pg)
    prueba('AC8 verduleria-sucursales manda a la sucursal', sucursal, b)
    def pintura(pg):
        ir(pg, 'ferreteria-pintureria'); pg.click('button:text("Calcular")'); t = pg.inner_text('#res-pintura')
        assert '10,0 litros' in t and '49,8 m²' in t, t  # 2*(4+3,5)*2,6 - 3,2 + 14 = 49,8 m²; dos manos a 10 m²/l = 9,96
    prueba('AC7 ferreteria-pintureria calcula litros', pintura, b)
    def rapido(pg):
        ir(pg, 'mayorista-ferretero'); pg.click('[data-a=rapido]'); pg.fill('#ventana textarea', 'TF-0640 30\nZZ-9 1\ncm-0005;4'); pg.click('text=Cargar al pedido'); assert pg.locator('#ventana textarea').input_value() == 'ZZ-9 1'; cerrar(pg); assert plata(pg.inner_text('.carro')) == 30 * 4200 + 4 * 7600
    prueba('AC8 mayorista-ferretero pega pedido', rapido, b)
    def planilla(pg):
        (RAIZ / 'pruebas' / '_p.csv').write_text('Producto,Unidad,Precio\nTomate redondo,el kilo,3333\n', 'utf-8')
        try:
            ir(pg, 'mayorista-frutas', 'panel/precios'); pg.fill('[name=url]', U + 'pruebas/_p.csv'); pg.click('button:text-is("Leer")'); pg.wait_for_selector('#aviso.ver'); vista(pg, 'cliente'); assert '$3.333' in pg.inner_text('#productos')
        finally: (RAIZ / 'pruebas' / '_p.csv').unlink()
    prueba('AC8 mayorista-frutas lee planilla por link', planilla, b)

    # ---------- Reservas ----------
    def elegir(pg, cont='#ventana'):
        for _ in range(6):
            ds = pg.locator(f'{cont} .dias button:not([disabled])'); n = ds.count()
            for i in range(n - 1, -1, -2):
                a = ds.nth(i).get_attribute('data-d'); ds.nth(i).click()
                if pg.locator(f'{cont} .dias button.ini').count() == 0: continue
                for k in range(2, 12):
                    f = pg.evaluate('([a,k])=>D.mas(a,k)', [a, k]); x = pg.locator(f'{cont} .dias button[data-d="{f}"]:not([disabled])')
                    if x.count():
                        x.click()
                        if pg.evaluate('!!D.s.b.desde') : return True
            pg.locator(f'{cont} [data-a=mes][data-n="1"]').click()
        return False
    def reservas(s):
        props = s.startswith('inmo')
        def f(pg):
            ir(pg, s)
            if props:
                for k in range(pg.locator('.fichas h3 a').count()):
                    pg.locator('.fichas h3 a').nth(k).click(); pg.wait_for_selector('#cal .dias')
                    if elegir(pg, '#cal'): break
                    ir(pg, s); pg.reload()
                else: raise AssertionError('ninguna propiedad con lugar')
            else: pg.locator('.fechas').click(); assert elegir(pg)
            pg.locator('[data-a=reservar]').first.click(); pg.fill('[name=nombre]', 'Prueba <b>x</b>'); pg.fill('[name=tel]', '223 555 0100'); pg.click('button:text("Seguir")'); pg.click('[data-a=pagar]')
            m = msj(pg); cod = re.search(r'reserva (\d+)', m)[1]; assert 'Prueba <b>x</b>' in m, 'AC5'; cerrar(pg)
            vista(pg, 'panel'); pest(pg, '>> text=Reservas'); li = pg.locator('.pends li', has_text='Prueba <b>x</b>'); li.locator('[data-a=confirmar]').click(); assert 'está confirmada' in msj(pg); cerrar(pg)
            vista(pg, 'cliente')
            if props and pg.locator('.det').count(): pg.click('text=Volver a todas')
            pg.fill('[name=c]', cod); pg.click('text=Ver mi reserva'); assert 'Confirmada' in pg.inner_text('#ventana'); cerrar(pg)
            # AC4: ninguna unidad queda con dos reservas encimadas
            ch = pg.evaluate("(()=>{const r=D.s.reservas.filter(x=>x.estado!=='cancelada');let n=0;for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++)if(r[i].tipo===r[j].tipo&&r[i].plazas.some(p=>r[j].plazas.includes(p))&&r[i].desde<r[j].hasta&&r[i].hasta>r[j].desde)n++;return n})()"); assert ch == 0, f'AC4 {ch} encimadas'
            # Llenar un tipo y comprobar que no deja cargar otra
            vista(pg, 'panel'); pest(pg, '>> text=Ocupación'); d = pg.evaluate("D.mas(D.iso(D.hoy()),300)"); h = pg.evaluate("D.mas(D.iso(D.hoy()),303)"); cant = pg.evaluate('D.s.tipos[0].cant')
            for i in range(cant + 1):
                pg.click('[data-a=cargar]'); pg.fill('#ventana [name=desde]', d); pg.fill('#ventana [name=hasta]', h); pg.fill('#ventana [name=nombre]', f'G{i}'); pg.click('#ventana button:text("Guardar")')
            assert 'no tiene lugar' in pg.inner_text('#aviso'), 'AC4 sobrevendió'; cerrar(pg)
            pest(pg, '>> text=Booking y Airbnb')
            with pg.expect_download() as dl: pg.locator('[data-a=ics]').first.click()
            ics = Path(dl.value.path()).read_text(); assert f"DTSTART;VALUE=DATE:{d.replace('-', '')}" in ics and 'END:VCALENDAR' in ics
            a, z = pg.evaluate("[D.mas(D.iso(D.hoy()),330),D.mas(D.iso(D.hoy()),333)]"); n = pg.evaluate('D.s.reservas.length')
            pg.set_input_files('[data-i=ics]', {'name': 'x.ics', 'mimeType': 'text/calendar', 'buffer': f"BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nDTSTART;VALUE=DATE:{a.replace('-', '')}\r\nDTEND;VALUE=DATE:{z.replace('-', '')}\r\nEND:VEVENT\r\nEND:VCALENDAR".encode()}); pg.wait_for_timeout(250); assert pg.evaluate('D.s.reservas.length') == n + 1
            if s == 'inmobiliaria-propietarios':
                pest(pg, '>> text=Propietarios'); pg.locator('[data-a=liq]:not([disabled])').first.click(); t = msj(pg); x = [int(re.sub(r'\D', '', v)) for v in re.findall(r'\$[\d.]+', t)]; assert x[0] - x[1] == x[2], t
        return f
    for d in DEMOS:
        if d['m'] == 'reservas': prueba(f"AC4 AC5 AC8 {d['s']}", reservas(d['s']), b)

    # ---------- Turnos ----------
    def turnos(s):
        def f(pg):
            ir(pg, s)
            if s == 'tren-delantero': pg.check('[data-i=sint][value=tira]'); assert plata(pg.inner_text('.diag .gr')) == 67000; pg.click('[data-a=de-sint]')
            else: pg.locator('[data-a=serv]').first.click()
            for i in range(pg.locator('.tira button').count()):
                pg.locator('.tira button').nth(i).click()
                if pg.locator('[data-a=hora]').count(): break
            n = pg.locator('[data-a=hora]').count(); hora = pg.locator('[data-a=hora]').first.inner_text(); pg.locator('[data-a=hora]').first.click(); pg.fill('[name=nombre]', 'Prueba <i>'); pg.fill('[name=tel]', '2235550100')
            if pg.locator('[name=pat]').count(): pg.fill('[name=auto]', 'Auto de prueba'); pg.fill('[name=pat]', 'zz 999 zz')
            pg.click('button:text("Confirmar turno")'); m = msj(pg); cod = re.search(r'Turno (\d+)', m)[1]; assert hora in m and 'Prueba <i>' in m; cerrar(pg)
            ch = pg.evaluate("(()=>{const t=D.s.turnos.filter(x=>x.estado!=='cancelado'&&x.rec);let n=0;for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++)if(t[i].dia===t[j].dia&&t[i].rec===t[j].rec&&t[i].ini<t[j].ini+t[j].min&&t[j].ini<t[i].ini+t[i].min)n++;return n})()"); assert ch == 0, f'AC4 {ch} turnos encimados'
            pg.fill('[name=c]', cod); pg.click('text=Ver o cancelar'); pg.click('[data-a=cancelar-mio]'); assert pg.evaluate(f"D.s.turnos.find(t=>t.id=={cod}).estado") == 'cancelado'
            if s == 'taller-especialista':
                pg.fill('[name=p]', 'ad 302 kp'); pg.click('text=Ver estado'); pg.uncheck('[name=i2]'); pg.click('text=Aprobar lo marcado'); m = msj(pg); assert '$210.000' in m and 'amortiguadores' in m, m; cerrar(pg); vista(pg, 'panel'); pest(pg, '>> text=En el taller'); pg.locator('.ot', has_text='AE 017 CC').locator('[data-a=avanzar]').click(); assert pg.locator('.ot', has_text='AE 017 CC').count() == 0
                pg.locator('.ot', has_text='AD 880 RS').locator('[data-a=avanzar]').click(); assert 'Este es el presupuesto' in msj(pg)
            if s == 'consultorio':
                vista(pg, 'panel'); pest(pg, '>> text=Recordatorios'); pg.locator('[data-a=recordar]').first.click(); assert 'Te recordamos tu turno' in msj(pg); cerrar(pg); vista(pg, 'cliente'); pg.locator('[data-a=serv]').first.click(); lle = pg.locator('.tira .sin'); assert lle.count(), 'ningún día lleno para probar la espera'; lle.first.click(); pg.click('[data-a=esperar]'); pg.fill('#ventana [name=nombre]', 'Espera'); pg.fill('#ventana [name=tel]', '223'); pg.click('button:text("Anotarme")'); vista(pg, 'panel'); pest(pg, '>> text=Recordatorios'); assert 'Espera' in pg.inner_text('#app')
            if s == 'taller-mecanico': vista(pg, 'panel'); pest(pg, '>> text=Próximo service'); pg.locator('[data-a=av-service]').first.click(); assert 'le está tocando el service' in msj(pg)
        return f
    for d in DEMOS:
        if d['m'] == 'agenda': prueba(f"AC4 AC8 {d['s']}", turnos(d['s']), b)

    def clases(s):
        def f(pg):
            ir(pg, s)
            for i in range(1, 7):
                pg.locator('main .tira button').nth(i).click()
                if pg.locator('[data-a=anotar]:text("Anotarme")').count(): break
            k = pg.locator('[data-a=anotar]:text("Anotarme")').first.get_attribute('data-k'); pg.locator(f'[data-k="{k}"]').click(); pg.fill('[name=n]', 'Nueva <u>'); pg.fill('[name=tel]', '2235550100'); pg.click('button:text("Seguir")'); assert 'Clase reservada' in msj(pg); cerrar(pg)
            # AC4: llenar la clase y pasar a la lista de espera
            act = k.split('|')[2]; cupo = pg.evaluate(f"NEGOCIO.actividades.find(a=>a.id==='{act}').cupo"); pg.evaluate(f"(()=>{{const k='{k}';D.s.socios.forEach(x=>{{x.cred=5;if(D.s.reservas.filter(r=>r.k===k).length<{cupo}&&!D.s.reservas.some(r=>r.k===k&&r.s===x.id))D.s.reservas.push({{k,s:x.id,vino:null}})}});const u=D.s.socios.find(x=>!D.s.reservas.some(r=>r.k===k&&r.s===x.id));D.s._u=u.id;D.s._yo=D.s.yo;D.s.yo=u.id;D.pintar()}})()")
            pg.locator(f'[data-a=anotar][data-k="{k}"]').click(); n = lambda: pg.evaluate(f"D.s.reservas.filter(r=>r.k==='{k}').length"); assert n() == cupo and pg.evaluate('D.s.espera.length') == 1, 'AC4 cupo'
            pg.evaluate("D.s.yo=D.s._yo;D.pintar()"); pg.locator(f'[data-a=bajarme][data-k="{k}"]').click(); assert n() == cupo and pg.evaluate('D.s.espera.length') == 0 and pg.evaluate(f"D.s.reservas.some(r=>r.k==='{k}'&&r.s===D.s._u)"), 'no entró el que esperaba'
            if s == 'estudio-clases': c = pg.evaluate('D.s.socios.find(x=>x.id===D.s.yo).cred'); pg.locator('[data-a=pack]').first.click(); pg.click('[data-a=pagar]'); assert pg.evaluate('D.s.socios.find(x=>x.id===D.s.yo).cred') == c + 4
            vista(pg, 'panel'); pest(pg, 'a >> nth=2'); pg.locator('[data-a=renovar]').first.click(); assert 'ven' in msj(pg)
        return f
    for d in DEMOS:
        if d['m'] == 'clases': prueba(f"AC4 AC8 {d['s']}", clases(d['s']), b)

    # ---------- Propias ----------
    def planes(pg):
        ir(pg, 'gimnasio-planes'); pg.click('[data-a=dias][data-d="4"]'); pg.check('[data-i=ext][value=clases]'); pg.check('[name=dur][value="3"]'); assert plata(pg.inner_text('.num')) == 60700  # (54000+12000)*0,92 redondeado a 100
        pg.click('[data-a=alta]'); pg.fill('#ventana [name=n]', 'Socia Nueva'); pg.fill('#ventana [name=dni]', '40123456'); pg.fill('#ventana [name=tel]', '1'); pg.click('text=Simular pago'); assert 'Socia Nueva' in msj(pg); cerrar(pg); vista(pg, 'panel'); pest(pg, '>> text=Ingreso'); pg.fill('[name=dni]', '40.123.456'); pg.click('text=Registrar entrada'); assert 'Adelante, Socia Nueva' in pg.inner_text('.pase'); pest(pg, '>> text=Cuotas'); n = pg.locator('[data-a=cobrar]').count(); pg.locator('[data-a=cobrar]').first.click(); assert pg.locator('[data-a=cobrar]').count() == n - 1
    prueba('AC7 AC8 gimnasio-planes', planes, b)
    def cerr(pg):
        ir(pg, 'cerrajeria'); pg.click('[data-a=que][data-k=cambio]'); pg.select_option('[name=pue]', 'bli'); pg.select_option('[name=cuando]', 'Mañana a la tarde'); assert plata(pg.inner_text('.ticket .gr')) == 89000; pg.fill('[name=dir]', 'Calle 1'); pg.select_option('[name=zona]', 'sur'); assert pg.input_value('[name=dir]') == 'Calle 1'; pg.fill('[name=nombre]', 'Pía'); pg.click('text=Pedir por WhatsApp'); assert '$95.000' in msj(pg); cerrar(pg); vista(pg, 'panel'); li = pg.locator('.trab li', has_text='Pía'); li.locator('[data-a=mandar]').first.click(); cerrar(pg); pg.locator('.trab li', has_text='Pía').locator('[data-a=cerrar-t]').click(); pg.click('#ventana button:text("Guardar")'); pest(pg, '>> text=Cobrado'); assert '$95.000' in pg.inner_text('#app')
    prueba('AC7 AC8 cerrajeria', cerr, b)
    def coch(pg):
        ir(pg, 'cochera')
        for m, e in [(45, 2800), (60, 2800), (75, 3500), (120, 5600), (1440, 16000)]: pg.locator('#rango').fill(str(m)); assert plata(pg.inner_text('main .gr >> nth=0')) == e, (m, pg.inner_text('main .gr >> nth=0'))
        pg.locator('form[data-f=abono] [name=n]').fill('Abonado'); pg.locator('form[data-f=abono] [name=pat]').fill('AB 111 CD'); pg.click('text=Pedir el abono'); cerrar(pg); vista(pg, 'panel'); pg.fill('.entra [name=pat]', 'zz 123 yy'); pg.click('text=Registrar entrada'); assert 'ZZ 123 YY' in pg.inner_text('.playa'); pg.fill('.entra [name=pat]', 'zz123yy'); pg.click('text=Registrar entrada'); assert 'ya está adentro' in pg.inner_text('#aviso')
        pg.locator('.lug', has_text='ZZ 123 YY').click(); assert plata(pg.inner_text('#ventana .gr')) == 2800; pg.click('[data-a=sale]'); assert 'ZZ 123 YY' not in pg.inner_text('.playa'); pest(pg, '>> text=Abonos'); pg.locator('[data-a=alta]').last.click(); assert 'Ya tenés tu cochera' in msj(pg)
    prueba('AC7 AC8 cochera', coch, b)
    def kio(pg):
        ir(pg, 'kiosco'); st = pg.evaluate("D.s.prods[0].st"); [pg.locator('[data-a=sumar][data-id=alf]').first.click() for _ in range(2)]; assert plata(pg.inner_text('.tt')) == 3800; pg.click('[data-a=efectivo]'); pg.locator('[data-a=vuelto]', has_text='$5.000').first.click(); assert 'Vuelto: $1.200' in pg.inner_text('#aviso'); assert pg.evaluate("D.s.prods[0].st") == st - 2
        pg.locator('[data-a=sumar][data-id=yer]').first.click(); pg.click('[data-a=fiar]'); d0 = pg.evaluate("D.s.cli[0].mov.reduce((a,m)=>a+m.m,0)"); pg.locator('[data-a=anota][data-id=c0]').click(); assert pg.evaluate("D.s.cli[0].mov.reduce((a,m)=>a+m.m,0)") == d0 + 4600; vista(pg, 'fiado'); pg.locator('[data-a=pago][data-id=c0]').click(); pg.click('#ventana button:text("Anotar")'); assert 'Cuenta en cero' in pg.inner_text('#aviso'); vista(pg, 'reponer'); pg.locator('[data-a=pedir]').first.click(); assert 'Pedido para Kiosco' in msj(pg); cerrar(pg); n = pg.locator('[data-a=llego]').count(); pg.locator('[data-a=llego]').first.click(); assert pg.locator('[data-a=llego]').count() == n - 1
    prueba('AC7 AC8 kiosco', kio, b)
    def stock(pg):
        ir(pg, 'stock-ventas'); assert pg.evaluate("D.s.prods.length") == 12; i = pg.locator('[data-i=stock]').first; i.fill('0'); i.press('Tab'); assert 'Se va a cortar' in pg.inner_text('tbody tr >> nth=0'); pg.locator('[data-a=pedido]').first.click(); assert '•' in msj(pg); cerrar(pg)
        # Serie con patrón semanal exacto: el método estacional tiene que acertar y el promedio no
        fil = pg.evaluate("(()=>{const o=['fecha;producto;cantidad'];for(let i=70;i>0;i--){const d=D.mas(D.iso(D.hoy()),-i);o.push(D.fecha(d,'num')+';Prueba;'+[10,20,30,40,50,60,0][D.de(d).getDay()])}return o.join('\\n')})()"); vista(pg, 'datos'); pg.fill('textarea', fil); pg.click('text=Analizar mis ventas'); vista(pg, 'producto'); t = pg.locator('.bloque', has_text='Qué tan confiable').locator('tbody tr').all_inner_texts(); assert re.search(r'\t0%', t[0]) and int(re.search(r'(\d+)%', t[-1])[1]) > 40, t
        b0 = pg.locator('.graf-m').first.bounding_box(); pg.mouse.move(b0['x'] + b0['width'] / 2, b0['y'] + 60); assert 'Vendido' in pg.inner_text('.globo')
    prueba('AC7 AC8 stock-ventas', stock, b)
    def conc(pg):
        ir(pg, 'conciliacion'); t = ley(pg); assert 'Coinciden: 10' in t and 'revisar: 4' in t and 'sobran: 4' in t, t; assert 'números cambiados de lugar' in pg.inner_text('.pares'); pg.locator('[data-a=dec][data-v=si]').first.click(); assert 'Coinciden: 11' in ley(pg)
        with pg.expect_download() as dl: pg.click('text=Descargar el informe')
        x = Path(dl.value.path()).read_text('utf-8-sig'); assert x.count('Cargado dos veces') == 1 and x.count('Falta en el sistema') == 2 and x.count('Sin comprobante') == 1, x
        vista(pg, 'planillas'); pg.fill('[name=a]', 'Fecha;Número;Proveedor;Total\n01/01/2026;1-1;Uno;100'); pg.fill('[name=b]', 'Fecha;Número;Proveedor;Total\n01/01/2026;0001-00000001;UNO SRL;100,00'); pg.click('text=Cruzar las planillas'); assert 'Coinciden: 1' in ley(pg)
    prueba('AC7 AC8 conciliacion', conc, b)
    def limp(pg):
        ir(pg, 'planillas')
        with pg.expect_download() as dl: pg.click('[data-a=bajar]')
        x = Path(dl.value.path()).read_text('utf-8-sig').split('\n'); assert len(x) == 13, len(x); z = [l.split(';') for l in x[1:]]; assert {r[4] for r in z} == {'Norte', 'Centro', 'Puerto', 'Sur'}, {r[4] for r in z}; assert z[0][3] == '223 555-0101' and z[1][2] == 'julio@elpaso.example' and z[1][6] == '12.500,50', z[:2]; assert '30/02/2024' in pg.inner_text('.dos')
        with pg.expect_download() as dl: pg.click('[data-a=py]')
        src = Path(dl.value.path()).read_text(); compile(src, 'limpiar.py', 'exec')
        pg.click('[data-a=otra]'); pg.fill('#ventana textarea', 'Nombre;Mail\n=1+1;a@b.example\n<script>x</script>;c@d.example'); pg.click('button:text-is("Limpiar")'); assert '<script>' in pg.inner_text('#app').lower()
        with pg.expect_download() as dl: pg.click('[data-a=bajar]')
        assert "'=1+1" in Path(dl.value.path()).read_text('utf-8-sig')
    prueba('AC5 AC7 AC8 planillas', limp, b)
    def clean(pg):
        ir(pg, 'spreadsheet-cleanup'); t = pg.inner_text('body'); assert not re.search(r'\b(Reiniciar|filas|vacía|Descargar)\b', t)
        with pg.expect_download() as dl: pg.click('[data-a=bajar]')
        x = Path(dl.value.path()).read_text('utf-8-sig').split('\n'); assert len(x) == 12 and x[1] == 'Olivia Hart,olivia.hart@mail.example,(555) 010-0101,California,2025-01-14,Pro,1240.00', x[:2]; assert {l.split(',')[3] for l in x[1:]} == {'California', 'Texas', 'New York', 'Nevada'}, {l.split(',')[3] for l in x[1:]}
    prueba('AC7 AC8 spreadsheet-cleanup', clean, b)
    def cob(pg):
        ir(pg, 'cobranzas'); q = pg.inner_text('.pri h2'); pg.click('[data-a=msj]'); assert q in msj(pg); cerrar(pg); pg.click('[data-a=res][data-q=noatiende]'); assert pg.inner_text('.pri h2') != q; q = pg.inner_text('.pri h2'); pg.click('[data-a=res][data-q=promesa]'); pg.click('text=Guardar promesa'); assert pg.inner_text('.pri h2') != q; m = plata(pg.inner_text('.pri .gr')); pg.click('[data-a=res][data-q=pago]'); pg.click('text=Guardar pago'); assert plata(pg.inner_text('.cifras > div:last-child')) == m
    prueba('AC8 cobranzas', cob, b)
    def hcon(pg):
        ir(pg, 'hotel-consultas', 'consultas'); pg.fill('[name=n]', 'Zoe'); pg.fill('[name=cod]', 'verano10'); pg.click('button:text("Anotar")'); pg.locator('[data-a=pres]').first.click(); pg.fill('#ventana [name=no]', '2'); pg.fill('#ventana [name=p]', '100.000'); pg.click('text=Armar el mensaje'); assert '$180.000' in msj(pg); cerrar(pg); n = pg.evaluate("D.s.l.filter(x=>x.e==='res').length"); pg.locator('[data-a=si]').first.click(); assert pg.evaluate("D.s.l.filter(x=>x.e==='res').length") == n + 1
    prueba('AC7 AC8 hotel-consultas', hcon, b)
    def pes(pg):
        ir(pg, 'pesca-planta'); pg.fill('[name=caj]', '100'); pg.fill('[name=kg]', '3.500'); pg.fill('[name=t]', '6,5'); pg.click('text=Guardar lote'); assert 'Llegó a 6,5 °C' in pg.inner_text('#ventana'); cerrar(pg); f = pg.locator('.pen').first; f.locator('[name=f]').fill('1890'); f.locator('button').click(); assert '54,0%' in pg.inner_text('body'); cerrar(pg); pg.locator('[data-a=ver]').first.click(); pg.fill('#ventana [name=c]', 'Cliente X'); pg.fill('#ventana [name=kg]', '99999'); pg.click('button:text("Despachar")'); assert 'En cámara quedan' in pg.inner_text('#aviso'); pg.fill('#ventana [name=kg]', '890'); pg.click('button:text("Despachar")'); assert 'Quedan 1.000 kg' in pg.inner_text('#ventana'); cerrar(pg); vista(pg, 'tablero'); assert pg.locator('.als li').count() == 3
    prueba('AC7 AC8 pesca-planta', pes, b)
    def bot(pg):
        ir(pg, 'bot-consultas'); d = lambda q: (pg.fill('#msj', q), pg.press('#msj', 'Enter'), pg.locator('.tel-m div').last.inner_text())[2]
        for q, e in [('cuanto sale la doble?', '78.000'), ('puedo llevar al perro', 'mascotas'), ('tienen donde dejar el auto', 'cocheras'), ('a que ora es el check in', 'desde las 13'), ('hay pileta climatizada?', 'De eso no tengo'), ('venden autos usados importados de japon?', '')]: r = d(q); assert e in r, (q, r)
        pg.select_option('[data-i=neg]', 'clinica')
        for q, e in [('nesesito turno con el medico', 'elegir profesional'), ('me duele el pecho', '107'), ('atienden los sabados?', 'sábados'), ('como renuevo una receta', 'recetas')]: r = d(q); assert e in r, (q, r)
        pg.select_option('[data-i=neg]', 'mayorista')
        for q, e in [('me pasas los precios de hoy', 'lista del día'), ('hasta q hora pido p mañana', '20'), ('me faltó un cajon', 'Lamentamos'), ('venden carbon?', 'De eso no tengo')]: r = d(q); assert e in r, (q, r)
        vista(pg, 'pendientes'); pg.locator('[data-a=ensenar]').first.click(); pg.fill('#ventana [name=t]', 'Carbón'); pg.fill('#ventana [name=r]', 'No vendemos carbón.'); pg.click('#ventana button:text("Guardar")'); vista(pg, 'chat'); assert 'No vendemos carbón' in d('venden carbon?')
    prueba('AC7 AC8 bot-consultas', bot, b)
    def kit(pg):
        ir(pg, 'kit-comercio'); pg.fill('#k-n', 'Mi Local'); pg.fill('#k-tel', '+54 9 223 555 0100'); assert 'Mi Local' in pg.inner_text('#vista'); vista(pg, 'textos'); assert 'Gracias por escribir a Mi Local' in pg.inner_text('#app'); vista(pg, 'cartel'); assert pg.locator('a:text("Probar el link")').get_attribute('href').startswith('https://wa.me/5492235550100?text='); assert len(pg.locator('.qr path').get_attribute('d')) > 2000
        pg.locator('.qr').screenshot(path='/tmp/qr.png'); vista(pg, 'pasos'); pg.locator('[data-i=paso]').first.check(); assert '1 de 8' in pg.inner_text('#app')
    prueba('AC8 kit-comercio', kit, b)

    def wa(pg):
        pg.goto(U + 'mayorista-frutas/index.html?wa=5492235550100'); pg.locator('.agregar').first.click(); pg.click('[data-a=ver-pedido]'); pg.fill('[name=cli]', 'A'); pg.fill('[name=dir]', 'B'); pg.click('text=Armar el mensaje'); assert pg.locator('#abrir-wa').get_attribute('href').startswith('https://wa.me/5492235550100?text=')
    prueba('AC8 ?wa= manda a un número propio', wa, b)
    def portada(pg):
        pg.goto(U); assert pg.locator('li a').count() == len(DEMOS); pg.fill('#q', 'hotel'); assert 0 < pg.locator('li a').count() < 5; pg.fill('#q', ''); 
        for h in pg.eval_on_selector_all('li a', 'x=>x.map(a=>a.href)'): assert pg.request.get(h).ok, h
        for h in pg.eval_on_selector_all('li img', 'x=>x.map(a=>a.src)'): assert pg.request.get(h).ok, h
        pg.set_viewport_size({'width': 360, 'height': 700}); assert pg.evaluate('document.documentElement.scrollWidth') <= 360
    prueba('AC1 portada', portada, b)
    b.close()
print(f'\n{ok} bien, {mal} mal'); sys.exit(1 if mal else 0)
