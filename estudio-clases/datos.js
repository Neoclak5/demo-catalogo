(() => {
  const A = [[510, 'ref'], [570, 'mat'], [960, 'ref'], [1080, 'ref'], [1140, 'mat'], [1200, 'est']], B = [[510, 'mat'], [600, 'est'], [1020, 'ref'], [1080, 'mat'], [1140, 'ref']];
  window.NEGOCIO = {
    nombre: 'Estudio Péndulo', semilla: 8, limite: 12, vistaCliente: 'Alumna o alumno', titular: 'Grupos chicos, una hora, cero apuro', texto: 'Pilates y movilidad en grupos chicos. Comprás un pack y usás las clases cuando te queda bien.',
    adorno: '<svg viewBox="0 0 380 260" aria-hidden="true">' + Array.from({ length: 13 }, (_, i) => { const a = ((i - 6) * 9 * Math.PI) / 180, x = 190 + 215 * Math.sin(a), y = 215 * Math.cos(a); return `<path d="M190 0L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#4b1d3f" stroke-opacity="${i === 10 ? 1 : .18}" stroke-width="2.5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 10 ? 22 : 15}" fill="${i === 10 ? '#4b1d3f' : '#f5a3b5'}"/>`; }).join('') + '</svg>',
    actividades: [{ id: 'ref', n: 'Pilates con camilla', color: '#4b1d3f', cupo: 6, dur: 55, prof: 'Con Malena' }, { id: 'mat', n: 'Pilates en colchoneta', color: '#f2698a', cupo: 8, dur: 50, prof: 'Con Iris' }, { id: 'est', n: 'Movilidad y elongación', color: '#e8a33d', cupo: 8, dur: 50, prof: 'Con Iris' }],
    grilla: { 1: A, 2: B, 3: A, 4: B, 5: A, 6: [[570, 'ref'], [630, 'mat']] }, textoPacks: 'Sin matrícula ni cuota fija. Si cancelás con 12 horas, la clase vuelve a tu pack.',
    packs: [{ id: 'p4', n: '4 clases', c: 4, precio: 48000, dias: 30 }, { id: 'p8', n: '8 clases', c: 8, precio: 84000, dias: 45 }, { id: 'p12', n: '12 clases', c: 12, precio: 114000, dias: 60 }],
    info: [['Primera clase de regalo', 'Anotate en la que quieras y probá. No hace falta experiencia.'], ['Si tenés una lesión', 'Contale al profe antes de empezar, y consultá con tu médico si podés hacer actividad.'], ['Medias', 'Se entra con medias antideslizantes. Hay en recepción.']], datos: ['Calle Muestra 540, primer piso', 'Lunes a sábado'],
  };
})();
