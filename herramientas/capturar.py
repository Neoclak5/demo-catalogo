"""Genera capturas/<demo>.webp para la portada. Uso: python3 herramientas/capturar.py"""
import io, json, re, subprocess
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
raiz = Path(__file__).resolve().parent.parent
slugs = json.loads(subprocess.check_output(['node', '-e', "require('./demos.js');console.log(JSON.stringify(DEMOS.map(d=>d.s)))"], cwd=raiz))
(raiz / 'capturas').mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for s in slugs:
        pg = b.new_page(viewport={'width': 1120, 'height': 840})
        pg.goto((raiz / s / 'index.html').as_uri()); pg.wait_for_timeout(300)
        pg.add_style_tag(content='.barra-demo{display:none!important}')
        im = Image.open(io.BytesIO(pg.screenshot())).resize((640, 480), Image.LANCZOS)
        im.save(raiz / 'capturas' / f'{s}.webp', quality=78); pg.close()
    b.close()
print(len(slugs), 'capturas')
