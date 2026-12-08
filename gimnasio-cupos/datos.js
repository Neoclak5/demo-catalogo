(() => {
  const D1 = [[420, 'func'], [480, 'nat'], [540, 'spin'], [600, 'aqua'], [1020, 'func'], [1080, 'spin'], [1140, 'nat'], [1200, 'func']], D2 = [[420, 'nat'], [540, 'yoga'], [600, 'aqua'], [1020, 'nat'], [1080, 'func'], [1140, 'spin'], [1200, 'yoga']];
  window.NEGOCIO = {
    nombre: 'Club Marsopa', semilla: 4, limite: 2, titular: 'Cada punto es un lugar', texto: 'Mirá qué clases tienen cupo esta semana y anotate solo. Si está llena, quedás en espera y te avisamos.',
    adorno: '<svg viewBox="0 0 380 240" aria-hidden="true"><rect width="380" height="240" rx="18" fill="#0f6fc6"/><g stroke="#fff" stroke-width="5" stroke-dasharray="12 9">' + [60, 120, 180].map((y) => `<path d="M0 ${y}H380"/>`).join('') + '</g><g fill="none" stroke="#7fc2f5" stroke-width="4">' + [30, 90, 150, 210].map((y, i) => `<path d="M${20 + i * 60} ${y}q14-10 28 0t28 0 28 0"/>`).join('') + '</g><g fill="#ffd23c"><circle cx="250" cy="32" r="13"/><circle cx="120" cy="92" r="13"/><circle cx="300" cy="152" r="13"/></g><g stroke="#ffd23c" stroke-width="9" stroke-linecap="round"><path d="M232 34h-46M102 94H56M282 154h-46"/></g></svg>',
    actividades: [{ id: 'func', n: 'Funcional', color: '#e8472b', cupo: 14, dur: 55, prof: 'Con Lucas' }, { id: 'nat', n: 'Natación', color: '#0f6fc6', cupo: 12, dur: 45, prof: 'Con Romina' }, { id: 'aqua', n: 'Aquagym', color: '#12a594', cupo: 16, dur: 45, prof: 'Con Romina' }, { id: 'spin', n: 'Ciclismo', color: '#f0a400', cupo: 10, dur: 45, prof: 'Con Teo' }, { id: 'yoga', n: 'Yoga', color: '#7a4fc0', cupo: 12, dur: 60, prof: 'Con Amparo' }],
    grilla: { 1: D1, 2: D2, 3: D1, 4: D2, 5: D1, 6: [[540, 'func'], [600, 'nat'], [660, 'yoga']] },
    info: [['Cómo funciona', 'Te anotás hasta la hora de la clase. Si no venís, liberá el lugar dos horas antes.'], ['Qué traer', 'Toalla siempre. Para la pileta, gorra y ojotas.'], ['Horario', 'Lunes a viernes de 6.30 a 22. Sábados de 8 a 13.']], datos: ['Calle Ejemplo 1490', 'Gimnasio y pileta climatizada'],
  };
})();
