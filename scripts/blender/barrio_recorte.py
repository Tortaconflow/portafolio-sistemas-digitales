"""Recorta las piezas de barrio_piezas.py, las guarda en WebP y escribe sus medidas.

Uso: python barrio_recorte.py <carpeta_de_png>  (desde la raíz del repositorio)
"""
import sys
from pathlib import Path

from PIL import Image

origen, destino = Path(sys.argv[1]), Path("public/barrio")
destino.mkdir(parents=True, exist_ok=True)
medidas = []
for lugar in ("panaderia", "taller", "escuela", "salon", "parque"):
    imagenes = {e: Image.open(origen / f"{lugar}-{e}.png").convert("RGBA") for e in ("no", "si")}
    cajas = [i.getchannel("A").getbbox() for i in imagenes.values()]
    # Caja común y par, para que apagado y mejorado caigan exactamente en el mismo sitio.
    x0, y0 = (min(c[n] for c in cajas) // 2 * 2 for n in (0, 1))
    x1, y1 = ((max(c[n] for c in cajas) + 1) // 2 * 2 for n in (2, 3))
    for estado, imagen in imagenes.items():
        imagen.crop((x0, y0, x1, y1)).save(destino / f"{lugar}-{estado}.webp", quality=86, method=6)
    medidas.append(f"  {lugar}: {{ x: {x0 // 2}, y: {y0 // 2}, width: {(x1 - x0) // 2}, height: {(y1 - y0) // 2} }},")
Path("src/juegos/barrio-piezas.ts").write_text(
    "/** Generado por scripts/blender/barrio_recorte.py. */\nexport const PIEZAS = {\n" + "\n".join(medidas) + "\n} as const;\n",
    encoding="utf-8", newline="\n")
