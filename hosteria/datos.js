window.NEGOCIO = {
  nombre: 'Hostería Tres Gaviotas', frente: 'casa', semilla: 28, llenado: .6, primera: 118, sena: 40, maxPers: 4, palabra: ['habitación', 'habitaciones'],
  titular: 'Cinco habitaciones y el mar enfrente', texto: 'Somos chicos y atendemos nosotros. Fijate si tenemos lugar y pedí tu reserva en dos minutos.', epigrafe: 'Ventana iluminada: habitación libre {noche}.', tituloLista: 'Nuestras habitaciones', quien: 'la hostería',
  politica: 'Si no podés venir, te guardamos la seña para otra fecha durante un año.', ingreso: 'Entrada desde las 12, salida hasta las 10. Si llegás tarde avisanos y te esperamos.',
  temporadas: [{ n: 'Fiestas', desde: '12-22', hasta: '01-03', x: 1.7, min: 4 }, { n: 'Enero', desde: '01-04', hasta: '01-31', x: 1.6, min: 3 }, { n: 'Febrero', desde: '02-01', hasta: '02-28', x: 1.4, min: 2 }, { n: 'Marzo y abril', desde: '03-01', hasta: '04-30', x: 1.1, min: 1 }],
  tipos: [
    { id: 'mar', n: 'Frente al mar', cant: 2, cap: 2, precio: 92000, desc: 'Desde la cama se ve el agua. Tiene un balcón para el mate.', tiene: ['balcón', 'baño privado', 'desayuno casero'], plano: { camas: ['doble'], balcon: true } },
    { id: 'jardin', n: 'Al jardín', cant: 2, cap: 3, precio: 74000, desc: 'Fresca y silenciosa, con salida a la sombra del patio.', tiene: ['baño privado', 'desayuno casero', 'mascotas'], plano: { camas: ['doble', 'simple'] } },
    { id: 'altillo', n: 'El altillo', cant: 1, cap: 4, precio: 118000, desc: 'Todo el piso de arriba, con techo de madera. Ideal para familias.', tiene: ['cocinita', 'baño privado', 'desayuno casero'], plano: { camas: ['doble', 'simple', 'simple'], cocina: true } },
  ],
  secciones: [['Desayuno con pan de acá', 'Se hornea a las siete. El dulce de higos también es nuestro.'], ['Cómo llegar', 'Estamos en la Costanera Imaginaria 12. El colectivo 999 para en la esquina.'], ['Preguntas de siempre', 'Sí, hay wifi. Sí, se puede venir con perro a las habitaciones del jardín. No, no hay televisor.']],
  datos: ['Costanera Imaginaria 12', 'Abierto todo el año'],
};
