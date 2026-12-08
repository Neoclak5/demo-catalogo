/* Genera el index.html de cada demo a partir de demos.js. Uso: node herramientas/armar.js */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
require(path.join(raiz, 'demos.js'));
const M = {
  catalogo: ['dibujos', 'catalogo'], reservas: ['reservas'], agenda: ['agenda'], clases: ['clases'], limpieza: ['limpieza'], propia: [],
};
for (const d of globalThis.DEMOS) {
  const dir = path.join(raiz, d.s), js = M[d.m], lang = d.lang || 'es-AR';
  const css = ['base', ...js.filter((x) => fs.existsSync(path.join(raiz, 'comun', x + '.css'))), ...(d.css || [])];
  const extra = d.js || [];
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="${lang}" data-demo="${d.s}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${d.e} (demo)</title>
<meta name="description" content="${lang === 'en' ? 'Demo with a fictional business.' : 'Demo con un negocio ficticio.'} ${d.t}">
<meta name="robots" content="noindex">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='7' fill='%2326282c'/%3E%3C/svg%3E">
${css.map((c) => `<link rel="stylesheet" href="../comun/${c}.css">`).join('\n')}
<link rel="stylesheet" href="estilo.css">
</head>
<body>
<div id="app"></div>
<noscript>${lang === 'en' ? 'This demo needs JavaScript.' : 'Esta demo necesita JavaScript.'}</noscript>
<script src="../comun/base.js"></script>
${extra.map((c) => `<script src="../comun/${c}.js"></script>\n`).join('')}<script src="datos.js"></script>
${js.map((c) => `<script src="../comun/${c}.js"></script>\n`).join('')}</body>
</html>
`);
}
console.log(globalThis.DEMOS.length + ' demos armadas');
