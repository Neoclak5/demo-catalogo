window.NEGOCIO = {
  nombre: 'Hotel Anémona', frente: 'edificio', semilla: 5, llenado: .78, primera: 3021, sena: 30, maxPers: 5, palabra: ['habitación', 'habitaciones'],
  titular: 'Las luces prendidas son habitaciones libres', texto: 'Elegí las fechas, mirá qué queda y reservá directo con nosotros. Sin intermediarios y con el precio final a la vista.',
  epigrafe: 'Cada ventana encendida es una habitación libre {noche}.', tituloLista: 'Habitaciones', quien: 'el hotel',
  politica: 'La seña se devuelve completa si cancelás hasta 7 días antes. La reserva queda firme cuando el hotel la confirma.', ingreso: 'Entrada desde las 13, salida hasta las 10.',
  temporadas: [{ n: 'Fiestas', desde: '12-22', hasta: '01-03', x: 1.7, min: 3 }, { n: 'Enero', desde: '01-04', hasta: '01-31', x: 1.6, min: 2 }, { n: 'Febrero', desde: '02-01', hasta: '02-28', x: 1.4, min: 2 }, { n: 'Marzo y abril', desde: '03-01', hasta: '04-30', x: 1.1, min: 1 }],
  tipos: [
    { id: 'single', n: 'Individual', desc: 'Para quien viaja solo. Escritorio y ventana al patio.', cant: 4, cap: 1, precio: 52000, tiene: ['baño privado', 'wifi', 'desayuno'], plano: { camas: ['simple'], mesa: true } },
    { id: 'doble', n: 'Doble', desc: 'Cama grande o dos camas, a elección. La más pedida.', cant: 8, cap: 2, precio: 78000, tiene: ['baño privado', 'wifi', 'desayuno'], plano: { camas: ['doble'], sillon: true } },
    { id: 'triple', n: 'Triple', desc: 'Una cama grande y una simple, con balcón a la calle.', cant: 6, cap: 3, precio: 98000, tiene: ['balcón', 'baño privado', 'desayuno'], plano: { camas: ['doble', 'simple'], balcon: true } },
    { id: 'familiar', n: 'Familiar', desc: 'Dos ambientes para cinco personas, con heladera y mesa.', cant: 4, cap: 5, precio: 139000, tiene: ['heladera', 'balcón', 'desayuno'], plano: { camas: ['doble', 'simple', 'simple'], balcon: true, cocina: true } },
  ],
  secciones: [['Desayuno hasta las 11', 'Porque es verano. Medialunas, fruta y café en el salón de la planta baja.'], ['A cuatro cuadras del mar', 'Y a dos de la peatonal. Guardamos sombrillas y reposeras sin cargo.'], ['Cochera a la vuelta', 'Tenemos doce lugares. Avisanos en la reserva y te guardamos uno.']],
  datos: ['Av. Inventada 900', 'Recepción las 24 horas'],
};
