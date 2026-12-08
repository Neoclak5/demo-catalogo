window.NEGOCIO = {
  nombre: 'Teruel y Luna Inmobiliaria', modo: 'propiedades', frente: 'mapa', semilla: 49, llenado: .74, primera: 8040, sena: 35, maxPers: 6, honorarios: 18, palabra: ['propiedad', 'propiedades'], vistaCliente: 'Inquilino', vistaPanel: 'Panel de la inmobiliaria',
  titular: 'Buscá por fecha y pedí tu reserva', texto: 'Cada propiedad muestra los días libres. Mandás el pedido con la seña y te confirmamos en el día.', epigrafe: 'Precio por noche en miles de pesos. Mapa ilustrativo.', tituloLista: 'Alquileres temporarios', quien: 'la inmobiliaria', origenes: ['Directa', 'Teléfono', 'Directa', 'Booking'],
  politica: 'Reserva sujeta a confirmación. Las expensas y los servicios están incluidos.', ingreso: 'Entrada desde las 12, salida hasta las 10. Las llaves se retiran en la oficina.', minNoches: 2,
  temporadas: [{ n: 'Fiestas', desde: '12-22', hasta: '01-03', x: 1.7, min: 7 }, { n: 'Enero', desde: '01-04', hasta: '01-31', x: 1.6, min: 7 }, { n: 'Febrero', desde: '02-01', hasta: '02-28', x: 1.4, min: 4 }, { n: 'Marzo y abril', desde: '03-01', hasta: '04-30', x: 1.1, min: 1 }],
  tipos: [
    { id: 'a1', n: 'Departamento Olmos', duenio: 'Estela Prado', zona: 'Centro', amb: 2, cap: 4, precio: 64000, xy: [280, 120], desc: 'Segundo piso por escalera, a tres cuadras de la playa.', tiene: ['Wifi', 'Ropa blanca', 'Lavarropas'], plano: { camas: ['doble', 'cucheta'], cocina: true, mesa: true } },
    { id: 'a2', n: 'Departamento Espigón', duenio: 'Estela Prado', zona: 'Costa', amb: 1, cap: 2, precio: 52000, xy: [372, 188], desc: 'Un ambiente con ventanal al mar.', tiene: ['Vista al mar', 'Wifi', 'Ascensor'], plano: { camas: ['doble'], cocina: true, balcon: true } },
    { id: 'b1', n: 'Casa Las Retamas', duenio: 'Osvaldo Trillo', zona: 'Bosque', amb: 4, cap: 6, precio: 119000, masc: true, xy: [90, 220], desc: 'Con quincho, entre árboles y a diez minutos del mar en auto.', tiene: ['Quincho', 'Parque', 'Cochera', 'Acepta mascotas'], plano: { camas: ['doble', 'cucheta', 'simple'], cocina: true, sillon: true, mesa: true } },
    { id: 'c1', n: 'Piso Arrecife', duenio: 'Hermanos Vega', zona: 'Costa', amb: 3, cap: 6, precio: 99000, xy: [400, 60], desc: 'Piso amplio, con cochera y baulera para las cosas de playa.', tiene: ['Cochera', 'Ascensor', 'Wifi', 'Lavarropas'], plano: { camas: ['doble', 'simple', 'simple'], cocina: true, balcon: true, sillon: true } },
    { id: 'c2', n: 'Dúplex Los Teros', duenio: 'Hermanos Vega', zona: 'Bosque', amb: 3, cap: 5, precio: 82000, masc: true, xy: [190, 285], desc: 'Dos plantas y un patio con parrilla.', tiene: ['Parrilla', 'Patio', 'Acepta mascotas'], plano: { camas: ['doble', 'cucheta'], cocina: true, mesa: true } },
  ],
  datos: ['Calle Prueba 615', 'Lunes a sábado de 9 a 18'],
};
