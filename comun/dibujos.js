/* Dibujos propios, simples, para no depender de fotos. D.dib('tomate') o D.dib('lata', '#c00', '#fff') */
(function () {
  const V = '#4d7c32', V2 = '#7aa653', M = '#7b5a3a';
  const tallo = `<path d="M24 13c0-4 2-7 5-8" stroke="${M}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const hojita = `<path d="M25 11c4-5 9-5 12-3-2 5-8 6-12 3z" fill="${V}"/>`;
  const brillo = '<path d="M14 25c0-5 3-8 6-9" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const X = {
    tomate: (a = '#d8392b') => `<path d="M24 13c11-3 19 4 18 14S33 43 24 43 7 37 6 27s7-17 18-14z" fill="${a}"/>${brillo}<path d="M24 14l-7-3 4 5-5 3 7-1 1 6 2-6 7 1-5-4 4-4-7 3-1-7z" fill="${V}"/>`,
    manzana: (a = '#c4252f') => `<path d="M24 15c5-4 18-3 18 11 0 9-6 18-12 18-3 0-4-1-6-1s-3 1-6 1C12 44 6 35 6 26c0-14 13-15 18-11z" fill="${a}"/>${brillo}${tallo}${hojita}`,
    pera: (a = '#b9c24a') => `<path d="M24 11c6 0 7 5 8 10s8 7 8 14c0 6-6 10-16 10S8 41 8 35c0-7 7-9 8-14s2-10 8-10z" fill="${a}"/>${tallo}`,
    citrico: (a = '#f0962b', b = '#fbd9a0') => `<circle cx="24" cy="26" r="18" fill="${a}"/><circle cx="24" cy="26" r="14.5" fill="${b}"/>${[0, 60, 120, 180, 240, 300].map((r) => `<path d="M24 24l-4.6-9.6a11 11 0 0 1 9.2 0z" transform="rotate(${r} 24 26)" fill="${a}"/>`).join('')}`,
    banana: (a = '#f2c531') => `<path d="M9 9c2 17 12 28 31 27 2 0 3 3 1 4C20 48 3 32 5 10c0-3 4-3 4-1z" fill="${a}"/><path d="M13 9c2 13 12 22 28 22 2 1 2 4 0 5C22 38 9 26 8 10c1-3 5-3 5-1z" fill="${a}" style="filter:brightness(1.1)"/><path d="M5 10l1-5h5l2 5z" fill="${M}"/>`,
    lechuga: (a = '#79b04a', b = '#a9d077') => `<path d="M24 45c-12 0-20-8-19-18 1-5 5-6 6-11s7-9 13-9 12 4 13 9 5 6 6 11c1 10-7 18-19 18z" fill="${a}"/><path d="M24 43c-7-3-11-9-10-16 1-5 6-9 10-12 4 3 9 7 10 12 1 7-3 13-10 16z" fill="${b}"/><path d="M24 42V19M24 31l-6-5M24 31l6-5" stroke="#fff" stroke-opacity=".75" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    atado: (a = '#3f7d3a', b = '#e9eee0') => `<path d="M24 28C10 30 5 20 8 10c6-2 12 1 14 6 0-6 3-10 8-12 5 3 6 9 3 15 4-2 8-1 10 2-1 7-9 10-19 7z" fill="${a}"/><path d="M19 26l-3 18h5l2-17zM26 27l0 17h5l-2-17z" fill="${b}"/><rect x="14" y="30" width="18" height="4" rx="2" fill="#c0392b"/>`,
    zanahoria: (a = '#ee7c22') => `<path d="M30 14c6 4 5 9 2 13L12 43c-3 2-6-1-4-4l14-21c2-4 5-6 8-4z" fill="${a}"/><path d="M25 22l4 3M20 29l4 3M16 35l3 2" stroke="#b9530c" stroke-width="2" stroke-linecap="round"/><path d="M30 15c-2-5 0-9 3-12 1 3 1 5 0 8 3-4 7-5 11-4-2 5-6 8-12 9z" fill="${V}"/>`,
    papa: (a = '#c99a5b') => `<path d="M14 13c8-6 22-3 27 6s1 21-9 24S9 42 6 32s2-14 8-19z" fill="${a}"/><g fill="#8b6231"><circle cx="17" cy="23" r="1.6"/><circle cx="30" cy="18" r="1.6"/><circle cx="33" cy="32" r="1.6"/><circle cx="21" cy="35" r="1.6"/></g>`,
    cebolla: (a = '#c98a3d') => `<path d="M24 8c2 6 18 10 18 22 0 8-8 13-18 13S6 38 6 30C6 18 22 14 24 8z" fill="${a}"/><path d="M24 10c-7 8-9 22-4 33M24 10c7 8 9 22 4 33" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none"/><path d="M20 43l-2 3M24 43v4M28 43l2 3" stroke="${M}" stroke-width="1.6"/>`,
    ajo: () => X.cebolla('#e9e1d6').replace(/#fff/g, '#a58fa8'),
    palta: (a = '#36512a', b = '#cfd97a') => `<path d="M24 5c7 0 8 7 10 12s7 8 7 15-7 13-17 13S7 39 7 32s5-10 7-15 3-12 10-12z" fill="${a}"/><path d="M24 9c5 0 6 6 7 10s6 7 6 13-5 9-13 9-13-3-13-9 5-9 6-13 2-10 7-10z" fill="${b}"/><circle cx="24" cy="31" r="6.5" fill="${M}"/>`,
    uva: (a = '#6b2f6e') => `${tallo}${[[16, 18], [24, 17], [32, 18], [20, 25], [28, 25], [24, 32], [16, 26], [32, 26], [20, 33], [28, 33], [24, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${a}" stroke="#fff" stroke-opacity=".35"/>`).join('')}`,
    zapallo: (a = '#e2812c') => `<ellipse cx="13" cy="29" rx="9" ry="13" fill="${a}"/><ellipse cx="35" cy="29" rx="9" ry="13" fill="${a}"/><ellipse cx="24" cy="29" rx="10" ry="15" fill="${a}" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/><path d="M22 15l1-9 6-1-2 10z" fill="${V}"/>`,
    anco: (a = '#e0b070') => X.pera(a),
    berenjena: (a = '#4b2352') => `<path d="M33 14c7 6 10 17 2 25s-21 8-26 0 2-13 9-16 8-8 15-9z" fill="${a}"/><path d="M28 17c2-6 7-8 11-11l3 4c-1 4-3 7-6 11-3 0-6-1-8-4z" fill="${V}"/><path d="M14 35c1-5 5-7 8-8" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    morron: (a = '#cf2e27') => `<path d="M24 15c5-4 17-3 17 8 0 9-5 21-10 21-3 0-4-2-7-2s-4 2-7 2C12 44 7 32 7 23c0-11 12-12 17-8z" fill="${a}"/>${brillo}<path d="M18 15c3-3 9-3 12 0l-4-1 1-9h-5l1 9z" fill="${V}"/>`,
    frutilla: (a = '#d92f3e') => `<path d="M24 15c8-4 18 0 16 9-2 9-10 20-16 20S10 33 8 24c-2-9 8-13 16-9z" fill="${a}"/><g fill="#ffe08a"><circle cx="16" cy="24" r="1.3"/><circle cx="24" cy="23" r="1.3"/><circle cx="32" cy="24" r="1.3"/><circle cx="20" cy="31" r="1.3"/><circle cx="28" cy="31" r="1.3"/><circle cx="24" cy="38" r="1.3"/></g><path d="M24 16l-11-3 7-2-1-6 5 5 5-5-1 6 7 2z" fill="${V}"/>`,
    choclo: (a = '#f3c93f') => `<path d="M24 4c7 4 9 14 8 24l-8 12-8-12C15 18 17 8 24 4z" fill="${a}"/><path d="M20 9v24M24 6v30M28 9v24" stroke="#c9942a" stroke-dasharray="2.5 2.5" stroke-width="1.6"/><path d="M24 45C12 42 8 31 9 20c7 4 13 12 15 25zM24 45c12-3 16-14 15-25-7 4-13 12-15 25z" fill="${V2}"/>`,
    brocoli: (a = '#3f7f3c') => `<path d="M20 28l-2 15h12l-2-15z" fill="#a5c77b"/>${[[14, 21, 8], [24, 14, 9], [34, 21, 8], [19, 26, 7], [29, 26, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/>`).join('')}`,
    sandia: (a = '#d9384a') => `<path d="M4 18h40c0 14-9 24-20 24S4 32 4 18z" fill="#2f7a3d"/><path d="M8 18h32c0 11-7 19-16 19S8 29 8 18z" fill="${a}"/><g fill="#2b1a17"><circle cx="17" cy="24" r="1.5"/><circle cx="24" cy="27" r="1.5"/><circle cx="31" cy="24" r="1.5"/><circle cx="24" cy="21" r="1.5"/></g>`,
    huevos: (a = '#e6c3a0') => `<rect x="4" y="29" width="40" height="12" rx="3" fill="#9a8f84"/>${[11, 24, 37].map((x) => `<ellipse cx="${x}" cy="23" rx="6" ry="9" fill="${a}"/>`).join('')}<path d="M4 29h40" stroke="#766c62" stroke-width="3"/>`,
    champi: (a = '#d9cbb8') => `<path d="M18 26h12l1 16H17z" fill="#f1e9dd"/><path d="M5 26C5 13 14 7 24 7s19 6 19 19c0 2-38 2-38 0z" fill="${a}"/>`,
    /* Ferretería */
    tornillo: (a = '#8c949c') => `<g transform="rotate(35 24 24)"><path d="M16 5h16v5l-4 4v25l-4 7-4-7V14l-4-4z" fill="${a}"/><path d="M19 20l10-3M19 26l10-3M19 32l10-3M19 38l9-3" stroke="#555d65" stroke-width="2"/></g>`,
    martillo: (a = '#b8692c', b = '#59616a') => `<g transform="rotate(-35 24 24)"><rect x="21" y="14" width="6" height="32" rx="2.5" fill="${a}"/><path d="M8 6h24c4 0 7 3 8 7h-8v3H8z" fill="${b}"/></g>`,
    lata: (a = '#2d6fb0', b = '#fff') => `<rect x="8" y="12" width="32" height="32" rx="3" fill="#c5cbd0"/><rect x="8" y="19" width="32" height="18" fill="${a}"/><path d="M24 22c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9z" fill="${b}"/><rect x="6" y="9" width="36" height="5" rx="2" fill="#9aa2a9"/>`,
    cano: (a = '#d98e2b') => `<path d="M6 12h20a14 14 0 0 1 14 14v18H28V28a4 4 0 0 0-4-4H6z" fill="${a}"/><path d="M4 9h6v18H4zM25 40h18v6H25z" fill="${a}" style="filter:brightness(.8)"/>`,
    cinta: (a = '#222', b = '#e9e9e9') => `<circle cx="22" cy="24" r="18" fill="${a}"/><circle cx="22" cy="24" r="10" fill="${b}"/><circle cx="22" cy="24" r="7" fill="var(--papel)"/><path d="M22 42h22v-6H30z" fill="${a}"/>`,
    pincel: (a = '#c0392b', b = '#3a3a3a') => `<g transform="rotate(35 24 24)"><rect x="20" y="2" width="8" height="18" rx="4" fill="${a}"/><rect x="14" y="19" width="20" height="8" fill="#b7bdc3"/><path d="M14 27h20l-2 18-4-4-4 5-4-5-4 4z" fill="${b}"/></g>`,
    rodillo: (a = '#e6b84a') => `<rect x="6" y="7" width="32" height="13" rx="4" fill="${a}"/><path d="M38 13h5v12H24v6" stroke="#767e86" stroke-width="3" fill="none"/><rect x="20" y="30" width="8" height="16" rx="3" fill="#c0392b"/>`,
    foco: (a = '#ffd95a') => `<path d="M24 4c9 0 15 6 15 14 0 7-6 10-7 16H16c-1-6-7-9-7-16C9 10 15 4 24 4z" fill="${a}"/><path d="M16 36h16v3H16zM17 41h14l-3 5h-8z" fill="#8a929a"/><path d="M19 20l5 4 5-4M24 24v9" stroke="#c98a16" stroke-width="2" fill="none"/>`,
    llave: (a = '#d2a63c') => `<path d="M15 6a11 11 0 1 1 0 22 11 11 0 0 1 0-22zm0 6a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" fill="${a}" fill-rule="evenodd"/><path d="M22 22l20 18v5h-6l-2-4-4-1-1-5-11-9z" fill="${a}"/>`,
    candado: (a = '#d2a63c') => `<path d="M14 24v-7a10 10 0 0 1 20 0v7" stroke="#8a929a" stroke-width="5" fill="none"/><rect x="8" y="22" width="32" height="22" rx="4" fill="${a}"/><path d="M24 29a3 3 0 0 1 2 5l1 5h-6l1-5a3 3 0 0 1 2-5z" fill="#3b3222"/>`,
    cable: (a = '#c0392b') => `<g fill="none" stroke="${a}" stroke-width="4"><ellipse cx="24" cy="22" rx="18" ry="13"/><ellipse cx="24" cy="26" rx="18" ry="13"/><path d="M40 32c2 6-2 10-8 12"/></g><path d="M33 42l-6 4" stroke="#c77b30" stroke-width="3"/>`,
    taladro: (a = '#1f7a8c') => `<path d="M6 10h26v14H18l-2 18H6l2-18-2-2z" fill="${a}"/><path d="M32 12h6v10h-6zM38 16h9v2h-9z" fill="#777f87"/><rect x="3" y="38" width="17" height="7" rx="2" fill="#2b3034"/>`,
    disco: (a = '#555d65') => `<circle cx="24" cy="24" r="20" fill="${a}"/><circle cx="24" cy="24" r="11" fill="#c0392b"/><circle cx="24" cy="24" r="4" fill="var(--papel)"/>`,
    canilla: (a = '#a4adb5') => `<path d="M6 20h20c8 0 14 5 14 13v5H30v-4c0-3-2-5-5-5H6z" fill="${a}"/><path d="M17 10h14v5h-5v6h-4v-6h-5z" fill="${a}"/><path d="M33 41h4l-2 5z" fill="#4a9ad0"/>`,
    destornillador: (a = '#c9362b') => `<g transform="rotate(40 24 24)"><rect x="18" y="2" width="12" height="20" rx="4" fill="${a}"/><path d="M22 22h4v18l2 5h-8l2-5z" fill="#8a929a"/></g>`,
    guante: (a = '#e6b84a') => `<path d="M12 22V10a3 3 0 0 1 6 0V7a3 3 0 0 1 6 0v2a3 3 0 0 1 6 0v3a3 3 0 0 1 5 1v13l3-4c3-2 6 1 4 4l-8 13v5H14v-6z" fill="${a}"/><rect x="13" y="38" width="22" height="7" fill="#37506b"/>`,
    cerradura: (a = '#a4adb5') => `<rect x="12" y="3" width="24" height="42" rx="5" fill="${a}"/><path d="M20 14h20a3 3 0 0 1 0 6H20z" fill="#59616a"/><circle cx="20" cy="17" r="5" fill="#59616a"/><path d="M24 28a3 3 0 0 1 2 5l1 5h-6l1-5a3 3 0 0 1 2-5z" fill="#2b3034"/>`,
    tarugo: (a = '#d0d4d8') => `<g transform="rotate(35 24 24)"><path d="M17 4h14v28l-5 13h-4l-5-13z" fill="${a}"/><path d="M17 12h14M17 18h14M17 24h14M24 20v25" stroke="#838b93" stroke-width="2"/></g>`,
    bolsa: (a = '#b9a68a') => `<path d="M10 8h28l3 34c0 3-34 3-34 0z" fill="${a}"/><path d="M10 8c4 3 24 3 28 0" stroke="#7c6b50" stroke-width="3" fill="none"/><path d="M14 20h20v12H14z" fill="#fff" fill-opacity=".75"/>`,
    manguera: (a = '#3f8a4b') => `<g fill="none" stroke="${a}" stroke-width="5"><circle cx="24" cy="23" r="17"/><circle cx="24" cy="23" r="9"/><path d="M40 28v16"/></g><path d="M37 41h7v5h-7z" fill="#d2a63c"/>`,
    /* Ropa */
    remera: (a = '#3b6ea5') => `<path d="M16 6c3 4 13 4 16 0l12 7-5 10-5-2v22H14V21l-5 2-5-10z" fill="${a}"/>`,
    buzo: (a = '#6a7d5a') => `<path d="M16 8c3 5 13 5 16 0l7 5 5 25-6 2-5-17v20H15V23l-5 17-6-2 5-25z" fill="${a}"/><path d="M16 8c3 5 13 5 16 0M15 39h18" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/><path d="M18 27h12l2 7H16z" fill="#000" fill-opacity=".15"/>`,
    campera: (a = '#25354a') => `<path d="M16 6h16l7 6 5 26-6 2-5-17v20H15V23l-5 17-6-2 5-26z" fill="${a}"/><path d="M24 8v35" stroke="#e6b84a" stroke-width="2" stroke-dasharray="3 1.5"/>`,
    sweater: (a = '#a04438') => `<path d="M16 7c3 4 13 4 16 0l7 5 5 26-6 2-5-17v20H15V23l-5 17-6-2 5-26z" fill="${a}"/><path d="M15 20l4.500 4 4.500-4 4.500 4 4.500-4M15 27l4.500 4 4.500-4 4.500 4 4.500-4" stroke="#fff" stroke-opacity=".75" stroke-width="2" fill="none"/>`,
    pantalon: (a = '#3d4f66') => `<path d="M12 4h24l4 40H28l-4-26-4 26H8z" fill="${a}"/><path d="M12 9h24" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>`,
    gorro: (a = '#c98a3d') => `<circle cx="24" cy="8" r="5" fill="#f1e9dd"/><path d="M7 33C7 18 14 11 24 11s17 7 17 22z" fill="${a}"/><rect x="4" y="32" width="40" height="10" rx="4" fill="${a}" style="filter:brightness(.82)"/>`,
    /* Almacén */
    botella: (a = '#a3221b') => `<path d="M20 3h8v9l5 7v24c0 3-18 3-18 0V19l5-7z" fill="${a}"/><rect x="15" y="24" width="18" height="11" fill="#fff" fill-opacity=".85"/>`,
    paquete: (a = '#d98e2b') => `<path d="M9 7l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3v34l-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3z" fill="${a}"/><ellipse cx="24" cy="24" rx="11" ry="8" fill="#fff" fill-opacity=".85"/>`,
    pan: (a = '#cf9246') => `<path d="M7 18c0-8 8-10 17-10s17 2 17 10c0 4-3 5-3 5v18H10V23s-3-1-3-5z" fill="${a}"/><path d="M14 22v14h20V22" fill="#f3dcb4"/>`,
    sachet: (a = '#3b7cc0') => `<path d="M11 6h26l-2 36H13z" fill="#fff" stroke="#b8c0c8" stroke-width="1.5"/><path d="M12 16h24l-1 16H13z" fill="${a}"/>`,
    caramelo: (a = '#c94f7c') => `<circle cx="24" cy="24" r="11" fill="${a}"/><path d="M14 20L4 13v22l10-7zM34 20l10-7v22l-10-7z" fill="${a}" fill-opacity=".7"/><path d="M18 18c5 2 8 6 9 14" stroke="#fff" stroke-width="3" fill="none" stroke-opacity=".7"/>`,
  };
  D.dib = (n, a, b) => D.crudo(`<svg class="dib" viewBox="0 0 48 48" aria-hidden="true">${(X[n] || X.paquete)(a || undefined, b || undefined)}</svg>`);
  D.dibujos = Object.keys(X);
})();
