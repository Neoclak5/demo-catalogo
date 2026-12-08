(() => {
  const T = ['S', 'M', 'L', 'XL', 'XXL'], B = { Azul: '#22344f', Crudo: '#d9cdb6', Ladrillo: '#a24a34', Musgo: '#5d6b45', Gris: '#8b8f94', Negro: '#1d1d1f', Mostaza: '#c9952b', Petróleo: '#1f5560' };
  const c = (...n) => n.map((x) => [x, B[x]]);
  window.NEGOCIO = {
    nombre: 'Tejidos Marejada', bajada: 'Pulóveres de fábrica, venta mayorista', mayorista: true, disposicion: 'percha', semilla: 71, primerPedido: 1204,
    vidriera: [['sweater', '#a24a34'], ['sweater', '#1f5560'], ['sweater', '#c9952b'], ['gorro', '#a24a34'], ['campera', '#22344f'], ['buzo', '#5d6b45'], ['sweater', '#22344f'], ['gorro', '#1f5560']],
    titular: 'La temporada completa, curva por curva', texto: 'Elegí talles y colores en una sola grilla. El pedido llega a la fábrica sin vueltas y con las cantidades claras.',
    listas: [{ id: 'local', n: 'Locales' }, { id: 'revende', n: 'Revendedoras (5% menos)', desc: 5 }, { id: 'cadena', n: 'Cadenas (12% menos)', desc: 12 }],
    pedido: { minimo: 250000, entregas: [{ id: 'transporte', n: 'Despacho por transporte', direccion: true }, { id: 'retiro', n: 'Retiro en fábrica' }], franjas: ['Entrega inmediata', 'Programar para marzo', 'Programar para abril'], pagos: ['Transferencia', 'Seña del 40% y saldo al despachar', 'Cheque electrónico a 30 días'], aviso: 'Precios por prenda, sin IVA.', ejemploNota: 'Sin bolsa individual' },
    redondeo: '100', tituloPreparar: 'Para corte y tejido', textoPreparar: 'Prendas pedidas por artículo: sirve para decidir qué tejer primero.',
    datos: ['Compra mínima $250.000', 'Despachos a todo el país', 'Showroom con cita'], cats: ['Pulóveres', 'Abrigo', 'Accesorios'],
    productos: [
      ['trenzas', 'Pulóver Trenzas', 'Pulóveres', 'sweater', '', [['prenda', 42800]], { talles: T, colores: c('Ladrillo', 'Crudo', 'Azul', 'Musgo'), nota: 'Lana y acrílico, punto grueso' }], ['rombos', 'Pulóver Rombos', 'Pulóveres', 'sweater', '', [['prenda', 39900]], { talles: T, colores: c('Petróleo', 'Gris', 'Mostaza'), nota: 'Jacquard de dos colores' }],
      ['basico', 'Escote redondo básico', 'Pulóveres', 'sweater', '', [['prenda', 28500]], { talles: T, colores: c('Negro', 'Gris', 'Azul', 'Crudo', 'Petróleo'), nota: 'Hilo peinado, media estación', oferta: 31900 }], ['polera', 'Polera morley', 'Pulóveres', 'buzo', '', [['prenda', 26900]], { talles: T.slice(0, 4), colores: c('Mostaza', 'Negro', 'Ladrillo') }],
      ['cardigan', 'Cardigan con cierre', 'Abrigo', 'campera', '', [['prenda', 51200]], { talles: T, colores: c('Azul', 'Musgo', 'Negro'), nota: 'Con bolsillos y cuello alto' }], ['campera', 'Campera tejida forrada', 'Abrigo', 'campera', '', [['prenda', 68900]], { talles: T.slice(1), colores: c('Petróleo', 'Negro'), nota: 'Forro polar' }], ['buzo', 'Buzo frisa canguro', 'Abrigo', 'buzo', '', [['prenda', 35700]], { talles: T, colores: c('Musgo', 'Gris', 'Azul') }], ['chaleco', 'Chaleco escolar', 'Abrigo', 'sweater', '', [['prenda', 21900]], { talles: ['6', '8', '10', '12', '14', '16'], colores: c('Azul', 'Gris'), hay: false }],
      ['gorro', 'Gorro con pompón', 'Accesorios', 'gorro', '', [['prenda', 9800]], { talles: ['Niño', 'Adulto'], colores: c('Mostaza', 'Ladrillo', 'Petróleo', 'Crudo') }],
    ],
    clientes: [{ n: 'Boutique Alelí', dir: 'Calle Ejemplo 45, Tandil', lista: 'local' }, { n: 'Casa Norte', dir: 'Av. Muestra 300, Bahía Blanca', lista: 'cadena' }, { n: 'Susana, revendedora', dir: 'Calle Prueba 8, Azul', lista: 'revende', nota: 'Avisar antes de despachar' }, { n: 'Moda Sur', dir: 'Calle Ficticia 1020, Neuquén', lista: 'local' }, { n: 'Boutique Alelí', dir: 'Calle Ejemplo 45, Tandil', lista: 'local' }, { n: 'La Percha', dir: 'Calle Inventada 77, Necochea', lista: 'local' }],
  };
})();
