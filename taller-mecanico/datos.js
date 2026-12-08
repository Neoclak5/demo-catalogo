window.NEGOCIO = {
  tipo: 'taller', nombre: 'Taller El Cigüeñal', semilla: 3, primero: 1400, paso: 30, desde: true, orden: ['turno', 'info'],
  titular: 'Service al día, sin hacer la fila', texto: 'Elegí qué necesita el auto y reservá día y hora. Cuando esté listo te escribimos.',
  consulta: 'Hola, Taller El Cigüeñal. Quería hacer una consulta por mi auto: ', antes: 'Dejalo a la hora del turno. Si se te complica, avisanos por acá.', retiro: 'Podés pasar hasta las 18.',
  adorno: '<div class="calco"><p>Próximo service</p><b>84.500 km</b><p>o en 12 meses, lo que pase primero</p><hr><p>Aceite, filtros de aceite, aire y combustible</p><strong>Taller El Cigüeñal</strong></div>',
  horario: { 1: [[480, 750], [840, 1080]], 2: [[480, 750], [840, 1080]], 3: [[480, 750], [840, 1080]], 4: [[480, 750], [840, 1080]], 5: [[480, 750], [840, 1080]], 6: [[510, 750]] },
  recursos: [{ id: 'f1', n: 'Fosa' }, { id: 'e1', n: 'Elevador 1' }, { id: 'e2', n: 'Elevador 2' }],
  servicios: [
    { id: 'aceite', n: 'Cambio de aceite y filtros', desc: 'Una hora y te lo llevás.', min: 60, precio: 38000, rec: ['f1', 'e1'] }, { id: 'frenos', n: 'Frenos', desc: 'Revisión de pastillas, discos y líquido.', min: 120, precio: 45000, rec: ['e1', 'e2'] },
    { id: 'distri', n: 'Distribución', desc: 'Correa, tensor y bomba de agua.', min: 240, precio: 165000, rec: ['e2'] }, { id: 'vtv', n: 'Revisión antes de la VTV', desc: 'Luces, gases, frenos y tren delantero.', min: 60, precio: 28000 },
    { id: 'diag', n: 'Se prendió un testigo', desc: 'Escaneo y diagnóstico.', min: 60, precio: 32000 }, { id: 'viaje', n: 'Revisión para la ruta', desc: 'Todo lo que conviene mirar antes de las vacaciones.', min: 90, precio: 36000 },
  ],
  info: [['Qué traer', 'La cédula y, si lo tenés, el papel del último service. Sacá las cosas de valor del baúl.'], ['Repuestos', 'Te pasamos precio de original y alternativo. Los cambiados te los mostramos.'], ['Horario', 'Lunes a viernes de 8 a 12.30 y de 14 a 18. Sábados de 8.30 a 12.30.']],
  gente: [{ n: 'Mariano Q.', auto: 'Hatch 1.6, 2016', pat: 'AA118KD', km: 96000 }, { n: 'Teresa V.', auto: 'Sedán 1.8, 2012', pat: 'LKP402', km: 143000 }, { n: 'Reparto Don Beto', auto: 'Utilitario 1.4, 2019', pat: 'AD772MS', km: 188000 }, { n: 'Ezequiel R.', auto: 'Pick-up 2.8, 2021', pat: 'AE905TR', km: 74000 }, { n: 'Claudia N.', auto: 'Hatch 1.0, 2020', pat: 'AE210PL', km: 41000 }],
  proximos: [{ n: 'Claudia N.', auto: 'Hatch 1.0', pat: 'AE210PL', km: 41000, hace: 372, porMes: 500 }, { n: 'Reparto Don Beto', auto: 'Utilitario 1.4', pat: 'AD772MS', km: 188000, hace: 88, porMes: 3300 }, { n: 'Mariano Q.', auto: 'Hatch 1.6', pat: 'AA118KD', km: 96000, hace: 210, porMes: 1150 }, { n: 'Ezequiel R.', auto: 'Pick-up 2.8', pat: 'AE905TR', km: 74000, hace: 120, porMes: 1900 }, { n: 'Teresa V.', auto: 'Sedán 1.8', pat: 'LKP402', km: 143000, hace: 350, porMes: 420 }, { n: 'Lisandro P.', auto: 'SUV 2.0', pat: 'AF334BC', km: 22000, hace: 60, porMes: 1300 }],
  datos: ['Calle Prueba 1870', 'Estacioná sobre la vereda del taller'],
};
