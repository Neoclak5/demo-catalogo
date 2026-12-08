window.NEGOCIO = {
  nombre: 'Hostel Ojotas', modo: 'camas', frente: 'cuchetas', semilla: 15, llenado: .62, primera: 710, sena: 25, maxPers: 8, palabra: ['cama o habitación', 'camas y habitaciones'],
  titular: 'Elegí cama, traé la toalla', texto: 'Camas en dormis y piezas privadas a tres cuadras de la playa. Ves lo que queda de verdad, reservás y listo.', epigrafe: 'Las camas amarillas están libres {noche}.', tituloLista: 'Dormis y privadas', quien: 'el hostel',
  politica: 'Si cancelás hasta 48 horas antes te devolvemos la seña.', ingreso: 'Entrada desde las 14, salida hasta las 11. La cocina es libre y se lava lo que se usa.',
  temporadas: [{ n: 'Fiestas', desde: '12-22', hasta: '01-03', x: 1.7, min: 3 }, { n: 'Enero', desde: '01-04', hasta: '01-31', x: 1.6, min: 2 }, { n: 'Febrero', desde: '02-01', hasta: '02-28', x: 1.4, min: 1 }, { n: 'Marzo y abril', desde: '03-01', hasta: '04-30', x: 1.1, min: 1 }],
  tipos: [
    { id: 'mixto8', n: 'Dormi mixto de 8', por: 'persona', cant: 8, cap: 8, precio: 24000, desc: 'El más barato y el más charlado. Cada cama tiene enchufe, luz y cajón con llave.', tiene: ['baño compartido', 'locker', 'desayuno'], plano: { camas: ['cucheta', 'cucheta', 'cucheta', 'cucheta'], bano: false } },
    { id: 'fem6', n: 'Dormi femenino de 6', por: 'persona', cant: 6, cap: 6, precio: 27000, desc: 'Solo mujeres, con baño adentro.', tiene: ['baño propio', 'locker', 'desayuno'], plano: { camas: ['cucheta', 'cucheta', 'cucheta'] } },
    { id: 'mixto4', n: 'Dormi tranquilo de 4', por: 'persona', cant: 4, cap: 4, precio: 31000, desc: 'Lejos del patio. Después de las 23 no se habla.', tiene: ['baño propio', 'locker', 'desayuno'], plano: { camas: ['cucheta', 'cucheta'], mesa: true } },
    { id: 'priv', n: 'Privada doble', por: 'habitacion', cant: 3, cap: 2, precio: 72000, desc: 'Una pieza para dos con cama grande.', tiene: ['baño propio', 'desayuno'], plano: { camas: ['doble'], mesa: true } },
  ],
  secciones: [['Cocina abierta', 'Dos anafes, horno y heladera con estante por huésped. Los domingos hay pizza.'], ['Tablas y bicis', 'Se anotan en la pizarra. La primera hora es gratis.'], ['Silencio desde la una', 'El patio cierra a la 1. La playa no cierra nunca.']],
  datos: ['Calle Ejemplo 77', 'Recepción de 8 a 24'],
};
