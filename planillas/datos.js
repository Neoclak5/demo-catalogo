window.PLANILLA = { lang: 'es', nombre: 'Distribuidora Agua Mansa', ejemplo: `Cliente	Contacto	Mail	Teléfono	Zona	Alta	Saldo
Almacén  Los Ceibos	marta  suárez	marta@losceibos.example	223 555-0101	Norte	03/02/2024	$ 45.300
ALMACEN LOS CEIBOS	Marta Suárez	MARTA@losceibos.example	0223 155550101	norte	3-2-24	45300
Kiosco El Paso	Julio Peña	julio@elpaso,example	2235550102	Centro	15/03/2024	12.500,50
kiosco  el paso	JULIO PEÑA		+54 9 223 555-0102	centro	2024-03-15	12500,50
Autoservicio Dos Hermanas	Rita Lagos	rita@doshermanas.example	223-555-0103	Puerto	28/04/2024	$98.700
Súper Estrella	Néstor Villar	nestor@superestrella.example	5550104	Puerto 	30/02/2024	0
Despensa La Nona	ADRIANA CORVALÁN	adriana@lanona	223 5550105	PUERTO	11/05/2024	7.900
Maxikiosco 24	Leo Frías	leo@maxi24.example	223 555 0106	Cento	02/06/2024	22.150
MAXI KIOSCO 24	leo frías	leo@maxi24.example	223 555 0106	Centro	2/6/2024	
Rotisería Don Pepe	Pepe Amaya	pepe@donpepe.example	223 555-0107	Nrote	19/06/2024	sin saldo
Bar La Esquina	Sonia Melo	 sonia@laesquina.example 	223 555-0108	Centro	07/07/2024	$ 31.000
Panadería Trigo Nuevo	Iván Robles	ivan@trigonuevo.example	223 555-0109	Norte	21/07/2024	15.600
panaderia trigo nuevo	Ivan Robles	ivan@trigonuevo.example	223 5550109	Norte	21/07/24	15600
Hostería Médanos	Clara Nieto	clara@medanos.example	223 555-0110	Sur	09/08/2024	64.200
Vinoteca Roble	Aldo Pinto	aldo@vinotecaroble.example	555	Sur	14/08/2024	$ 120.000
Café Brújula	Emma Solís	emma@cafebrujula.example	223 555-0112	centro	01/09/2024	8.400`,
  t: { titulo: 'De planilla desordenada a lista que se puede usar', bajada: 'Elegí qué arreglar. Cada celda corregida queda marcada y lo dudoso se separa para que lo mire una persona.', cArreglos: 'Arreglos hechos', cFilas: 'Filas', a: 'a', cRev: 'Para revisar a mano', cVac: 'Celdas vacías', reglas: 'Qué arreglar', r: { espacios: ['Espacios de más', 'Al principio, al final y dobles'], nombres: ['Mayúsculas en nombres', 'MARTA o marta pasan a Marta'], mails: ['Mails', 'Minúsculas y errores comunes'], tels: ['Teléfonos', 'Un solo formato'], fechas: ['Fechas', 'Todas como día/mes/año'], nums: ['Importes', 'Sin signos ni textos'], cats: ['Categorías parecidas', '"Cento" y "centro" pasan a Centro'], dups: ['Repetidos', 'Mismo cliente escrito distinto'] }, bajar: 'Descargar la planilla limpia', bajarPy: 'Descargar el script en Python', otra: 'Probar con otra planilla', antes: 'Como llegó', despues: 'Como queda', vacio: 'vacía', mas: 'Se muestran {n} de {t} filas. La descarga trae todas.', dups: 'Repetidos que se unieron', sinDups: 'No encontramos repetidos.', revisar: 'Para que lo mire una persona', sinRev: 'No quedó nada dudoso.', fila: 'Fila', filas: 'filas', mailMal: 'No parece un mail completo.', telMal: 'Le faltan o sobran números.', fechaMal: 'Esa fecha no existe.', numMal: 'No es un número.', arch: 'planilla-limpia.csv', otraTxt: 'Todo se procesa en tu navegador: la planilla no se sube a ningún lado. Hasta 3.000 filas.', pegar: 'Pegá las celdas, con los títulos', oArch: 'O elegí un archivo CSV', limpiar: 'Limpiar', malo: 'Hace falta una fila de títulos y al menos una de datos', mucho: 'La demo acepta hasta 3.000 filas', pyTitulo: 'Limpieza de planillas, con las reglas elegidas en la demo', pyUso: 'Uso' } };
