# Demos web para negocios

Demos funcionales con **negocios ficticios**. Los nombres, precios, clientes y direcciones son inventados.

Ver online: https://neoclak5.github.io/demo-catalogo/

- Funcionan en el celular y en la compu, sin instalar nada. También se pueden abrir con doble clic en `index.html`.
- Cada demo guarda sus datos solo en el navegador de quien la usa. "Reiniciar" vuelve a los datos de ejemplo.
- Ningún pago ni mensaje es real: los pagos se simulan y WhatsApp se abre para que cada uno elija a quién mandar.

## Cómo está armado

HTML, CSS y JavaScript sin dependencias. `comun/` tiene los motores (catálogo, reservas, agenda, clases) y cada carpeta tiene los datos y el estilo de un negocio.

- `node herramientas/armar.js` regenera los `index.html` a partir de `demos.js`.
- `python3 pruebas/probar.py` recorre todas las demos con Playwright.

Para recibir los pedidos de prueba en un número propio, agregá `?wa=549XXXXXXXXXX` al final de la dirección de una demo.
