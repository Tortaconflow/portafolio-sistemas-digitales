"""Piezas 3D de Barrio Raíz con la misma proyección del dibujo SVG.

Uso: blender -b --factory-startup --python barrio_piezas.py -- <carpeta_salida>
Cada lugar sale dos veces (no = apagado, si = mejorado) en un lienzo de 1640x1120,
alineado con VIEW 820x560 de BarrioWorld.tsx. El recorte se hace después.
"""
import math
import sys

import bpy
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1]
ZPX = 36.742  # píxeles SVG de altura por unidad de Blender
APAGADO = [False]
MATS = {}


def lineal(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def mat(hexa):
    rgb = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    if APAGADO[0]:
        gris = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2]
        rgb = [min(1, (gris + (c - gris) * 0.3) * 1.03) for c in rgb]
    clave = tuple(round(c, 3) for c in rgb)
    if clave not in MATS:
        m = bpy.data.materials.new(f"c{len(MATS)}")
        m.use_nodes = True
        p = m.node_tree.nodes["Principled BSDF"]
        p.inputs["Base Color"].default_value = (*[lineal(c) for c in rgb], 1)
        p.inputs["Roughness"].default_value = 0.75
        MATS[clave] = m
    return MATS[clave]


def P(x, y, z=0.0):
    """Coordenadas del juego (y hacia el frente, z en píxeles) a Blender."""
    return Vector((x, -y, z / ZPX))


def nuevo(nombre, verts, caras, color):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(v) for v in verts], [], caras)
    me.update()
    o = bpy.data.objects.new(nombre, me)
    o.data.materials.append(mat(color))
    bpy.context.scene.collection.objects.link(o)
    return o


def caja(x, y, w, d, h, color, z=0.0, borde=0.04):
    v = [P(x + i * w, y + j * d, z + k * h) for k in (0, 1) for j in (0, 1) for i in (0, 1)]
    o = nuevo("caja", v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (1, 5, 7, 3), (3, 7, 6, 2), (2, 6, 4, 0)], color)
    if borde:
        b = o.modifiers.new("bisel", "BEVEL")
        b.width = borde
        b.segments = 2
    return o


def poli(puntos, color):
    return nuevo("cara", [P(*p) for p in puntos], [tuple(range(len(puntos)))], color)


def frente(x, y, w, z, h, color, d=0.06):
    return caja(x, y - 0.01, w, d, h, color, z, 0.015)


def lado(x, y, d, z, h, color):
    return caja(x - 0.04, y, 0.06, d, h, color, z, 0.015)


def techo(x, y, w, d, h, sube, color, hastial):
    o, mitad = 0.28, y + d / 2
    x0, x1, atras, adelante, bajo = x - o, x + w + o, y - o, y + d + o, h - 4
    for borde_y in (adelante, atras):
        for n in range(4):  # hileras de teja escalonadas
            a, b = n / 4, (n + 1.12) / 4
            ya, yb = borde_y + (mitad - borde_y) * a, borde_y + (mitad - borde_y) * min(b, 1)
            za, zb = bajo + (h + sube + 4 - bajo) * a, bajo + (h + sube + 4 - bajo) * min(b, 1)
            placa = poli([(x0, ya, za + 2.5), (x1, ya, za + 2.5), (x1, yb, zb), (x0, yb, zb)], color)
            g = placa.modifiers.new("grosor", "SOLIDIFY")
            g.thickness = 0.07
    for cx in (x + 0.02, x + w - 0.02):
        poli([(cx, y, h), (cx, y + d, h), (cx, mitad, h + sube)], hastial)
    caja(x0, mitad - 0.09, x1 - x0, 0.18, 5, "#8f3f2e" if color.startswith("#d") else "#2b6670", h + sube + 1)


def bola(x, y, z, r, color, aplasta=1.0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=P(x, y, z))
    o = bpy.context.object
    o.scale.z = aplasta
    o.data.materials.append(mat(color))
    return o


def cilindro(x, y, z, r, h, color, lados=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=lados, radius=r, depth=h / ZPX, location=P(x, y, z + h / 2))
    o = bpy.context.object
    o.data.materials.append(mat(color))
    return o


def aro(x, y, z, r, grosor, color):
    """Anillo vertical, mirando al frente."""
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=grosor, location=P(x, y, z), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.data.materials.append(mat(color))
    return o


def barra(a, b, r, color):
    a, b = P(*a), P(*b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=r, depth=(b - a).length, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (b - a).to_track_quat("Z", "Y")
    o.data.materials.append(mat(color))
    return o


def mata(x, y, flor=None, z=0.0):
    for dx, r, alto in ((-0.22, 0.2, 5), (0.02, 0.28, 8), (0.25, 0.19, 5)):
        bola(x + dx, y, z + alto, r, "#76b765", 0.8)
    if flor:
        for dx, dy, alto in ((-0.3, 0.14, 10), (-0.06, 0.24, 14), (0.16, 0.22, 9), (0.3, 0.1, 12), (0.04, 0.1, 19)):
            bola(x + dx, y + dy, z + alto, 0.08, flor)


def arbol(x, y, escala=1.0, color="#4f9a5b"):
    cilindro(x, y, 0, 0.13 * escala, 40 * escala, "#9b6b48", 10)
    for dx, dy, z, r in ((0, 0, 56, 0.62), (-0.42, 0.1, 44, 0.42), (0.42, -0.1, 46, 0.45), (0.1, 0.2, 76, 0.4)):
        bola(x + dx * escala, y + dy * escala, z * escala, r * escala, color)


def panaderia(mejor):
    caja(0.9, 1, 3, 2.6, 58, "#f7b48b")
    techo(0.9, 1, 3, 2.6, 58, 34, "#d8593f", "#fbd9c5")
    caja(0.86, 0.96, 3.08, 2.68, 7, "#b9704f")
    frente(1.14, 3.6, 0.92, 0, 39, "#fff6e2")
    frente(1.2, 3.63, 0.8, 0, 36, "#7d4630")
    bola(1.86, 3.7, 17, 0.05, "#ffc94d")
    frente(2.28, 3.6, 1.39, 10, 29, "#fff6e2")
    frente(2.35, 3.63, 1.25, 13, 23, "#bfeaf0")
    frente(2.95, 3.66, 0.05, 13, 23, "#fff6e2")
    lado(3.93, 1.8, 1, 16, 24, "#a5d8e0")
    for i in range(8):
        a, b = 1 + 2.8 * i / 8, 1 + 2.8 * (i + 1) / 8
        color = "#fff6e2" if i % 2 == 0 else "#e4577a"
        poli([(a, 3.6, 50), (b, 3.6, 50), (b, 4.3, 38), (a, 4.3, 38)], color)
        poli([(a, 4.3, 38), (b, 4.3, 38), (b, 4.3, 32), (a, 4.3, 32)], color)
    cilindro(2.4, 2.3, 88, 0.07, 22, "#7d4630", 10)  # letrero de pan
    bola(2.4, 2.3, 118, 0.55, "#e9a84f", 0.62)
    for dx in (-0.25, 0.02, 0.29):
        barra((2.4 + dx - 0.1, 2.5, 128), (2.4 + dx + 0.1, 2.15, 132), 0.045, "#a8652a")
    if mejor:
        caja(2.5, 4.3, 0.9, 0.5, 13, "#c98a52")
        for dx, color in ((0.2, "#f3c26b"), (0.5, "#e39a55"), (0.72, "#f3c26b")):
            bola(2.5 + dx, 4.55, 17, 0.17, color, 0.6)
        mata(1.1, 4.5, "#e4577a")


def taller(mejor):
    caja(5, 0.9, 3.4, 2.7, 64, "#5fb7bd")
    caja(5.14, 1.04, 3.12, 2.42, 2, "#d8e6df", 64, 0)
    for y in (0.9, 3.38):
        caja(5, y, 3.4, 0.22, 10, "#47959c", 64)
    for x in (5, 8.18):
        caja(x, 0.9, 0.22, 2.7, 10, "#47959c", 64)
    frente(5.3, 3.6, 1.7, 0, 42, "#2e5560")
    for z in (10, 20, 30):
        frente(5.3, 3.63, 1.7, z, 1.6, "#8fc4c9")
    frente(7.24, 3.6, 0.92, 13, 28, "#fff6e2")
    frente(7.3, 3.63, 0.8, 16, 22, "#d6f3f2")
    frente(5.2, 3.64, 3, 47, 13, "#ffc94d", 0.1)
    lado(8.43, 1.5, 1.3, 20, 24, "#a5d8e0")
    cilindro(6.7, 2.3, 64, 0.08, 18, "#3f6470", 10)  # rueda de anuncio
    cz = 103
    aro(6.7, 2.3, cz, 0.6, 0.1, "#22343f")
    aro(6.7, 2.22, cz, 0.6, 0.045, "#ffc94d")
    for ang in range(0, 180, 45):
        c, s = math.cos(math.radians(ang)) * 0.56, math.sin(math.radians(ang)) * 0.56 * ZPX
        barra((6.7 - c, 2.3, cz - s), (6.7 + c, 2.3, cz + s), 0.025, "#22343f")
    bola(6.7, 2.34, cz, 0.12, "#e4577a")
    if mejor:
        for x in (7.15, 8.05):  # bici recargada
            aro(x, 4.2, 11, 0.26, 0.04, "#22343f")
        for a, b in (((7.15, 4.2, 11), (7.55, 4.2, 26)), ((7.55, 4.2, 26), (7.9, 4.2, 11)), ((7.9, 4.2, 11), (7.5, 4.2, 9)), ((7.5, 4.2, 9), (7.15, 4.2, 11)), ((7.5, 4.2, 9), (7.45, 4.2, 30)), ((7.9, 4.2, 26), (8.05, 4.2, 11))):
            barra(a, b, 0.04, "#e4577a")
        mata(5.1, 4.4)


def escuela(mejor):
    caja(9.6, 0.7, 3.8, 2.9, 76, "#ffd98a")
    techo(9.6, 0.7, 3.8, 2.9, 76, 30, "#3f8f9b", "#fff0c9")
    caja(9.56, 0.66, 3.88, 2.98, 7, "#c99a52")
    frente(10.94, 3.6, 1.12, 0, 42, "#fff6e2")
    frente(11, 3.63, 1, 0, 38, "#8a5a3a")
    frente(11.49, 3.66, 0.03, 0, 38, "#5f3d26")
    for x in (9.9, 12.4):
        for z, h in ((14, 20), (46, 18)):
            frente(x - 0.05, 3.6, 0.8, z - 2.5, h + 5, "#fff6e2")
            frente(x, 3.63, 0.7, z, h, "#bfeaf0")
            frente(x + 0.33, 3.66, 0.04, z, h, "#fff6e2")
    frente(11.05, 3.6, 0.9, 46, 18, "#fff6e2")
    bola(11.5, 3.66, 55, 0.14, "#e4577a")
    for y in (1.1, 2.4):
        lado(13.43, y, 0.7, 42, 20, "#a5d8e0")
    caja(11.15, 1.8, 0.7, 0.7, 22, "#fff6e2", 100)  # campanario
    bola(11.5, 2.15, 112, 0.17, "#ffc94d")
    techo(11.15, 1.8, 0.7, 0.7, 122, 12, "#3f8f9b", "#fff0c9")
    if mejor:
        mata(10, 4.4, "#ffc94d")
        mata(12.9, 4.3, "#8a5cc2")
        cilindro(13.7, 1.2, 0, 0.05, 134, "#3f6470", 10)
        poli([(13.7, 1.2, 132), (14.2, 0.9, 128), (14.2, 0.9, 112), (13.7, 1.2, 116)], "#e4577a")


def salon(mejor):
    caja(0.9, 7.9, 3.9, 2.7, 46, "#c79be0")
    caja(0.75, 7.75, 4.2, 3, 7, "#8f62b3", 46)
    caja(0.95, 7.95, 3.8, 2.6, 1.5, "#e6d2f2", 53, 0)
    for x in (1.2, 2.5, 3.8):
        frente(x, 10.6, 0.7, 0, 24, "#4d3766")
        for n, ancho in enumerate((0.62, 0.46, 0.24)):
            frente(x + (0.7 - ancho) / 2, 10.6, ancho, 24 + n * 4, 4.2, "#4d3766")
    for y in (8.4, 9.5):
        lado(4.83, y, 0.6, 14, 20, "#ffe9a8")
    if mejor:
        for x in (1.6, 3.3):
            caja(x, 8.4, 0.6, 1.7, 8, "#c98a52", 53)
            for i in range(4):
                bola(x + 0.3, 8.6 + i * 0.43, 64, 0.2, "#7cc06a", 0.85)
        cilindro(7.6, 10.7, 0, 0.05, 66, "#3f6470", 10)
        colores = ("#e4577a", "#ffc94d", "#2fa7b8", "#8a5cc2")
        punto = lambda t: (4.9 + 2.7 * t, 10.7, 50 + 14 * t - math.sin(math.pi * t) * 14)
        for i in range(10):
            barra(punto(i / 10), punto((i + 1) / 10), 0.018, "#22343f")
        for i in range(8):
            x, y, z = punto((i + 0.5) / 8)
            poli([(x - 0.13, y + 0.03, z), (x + 0.13, y + 0.03, z), (x, y + 0.03, z - 15)], colores[i % 4])


def parque(mejor):
    caja(7.4, 7.7, 6, 3.2, 3, "#a8d67f", 0, 0.05)
    caja(9.4, 7.7, 1.8, 3.2, 3.6, "#f1d7a3", 0, 0)
    arbol(8.3, 8.3)
    cilindro(10.3, 9.2, 3, 0.78, 9, "#d9c6a8")
    cilindro(10.3, 9.2, 12, 0.64, 1.5, "#57c4d6")
    cilindro(10.3, 9.2, 12, 0.1, 20, "#d9c6a8", 12)
    bola(10.3, 9.2, 34, 0.17, "#bff0f7")
    for a in range(0, 360, 60):
        dx, dy = math.cos(math.radians(a)), math.sin(math.radians(a))
        for k, (r, z) in enumerate(((0.18, 36), (0.32, 31), (0.43, 22))):
            bola(10.3 + dx * r, 9.2 + dy * r, z, 0.055 - k * 0.008, "#d8fbff")
    caja(11.8, 9.9, 1.2, 0.4, 5, "#c98a52", 8)
    caja(11.8, 9.86, 1.2, 0.09, 12, "#c98a52", 14)
    for x in (11.88, 12.84):
        caja(x, 9.95, 0.08, 0.3, 8, "#7d4630")
    arbol(12.6, 8.5, 0.9, "#6bab4e")
    if mejor:
        mata(8, 10.2, "#e4577a", 3)
        mata(9, 10.4, "#ffc94d", 3)
        mata(11.7, 8.1, "#fff6e2", 3)
        cilindro(9, 9.5, 3, 0.05, 18, "#7d4630", 10)
        frente(8.6, 9.5, 0.8, 18, 17, "#fff6e2", 0.08)
        bola(9, 9.62, 27, 0.15, "#6bab4e", 0.7)


def preparar():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    esc = bpy.context.scene
    esc.render.engine = "BLENDER_EEVEE"
    esc.render.resolution_x, esc.render.resolution_y = 1640, 1120
    esc.render.film_transparent = True
    esc.render.image_settings.file_format = "PNG"
    esc.render.image_settings.color_mode = "RGBA"
    esc.view_settings.view_transform = "Standard"
    esc.eevee.taa_render_samples = 24
    cam = bpy.data.cameras.new("iso")
    cam.type = "ORTHO"
    cam.ortho_scale = 820 / 42.4264
    ob = bpy.data.objects.new("iso", cam)
    ob.rotation_euler = (math.radians(60), 0, math.radians(45))
    centro = Vector((6.4667, -5.8, 0))
    a = math.sin(math.radians(45))
    ob.location = centro + Vector((a * math.sin(math.radians(60)), -a * math.sin(math.radians(60)), 0.5)) * 40
    esc.collection.objects.link(ob)
    esc.camera = ob
    sol = bpy.data.lights.new("sol", "SUN")
    sol.energy = 2.4
    sol.color = (1, 0.95, 0.86)
    sol.angle = math.radians(8)
    so = bpy.data.objects.new("sol", sol)
    so.rotation_euler = (math.radians(42), math.radians(-8), math.radians(14))
    esc.collection.objects.link(so)
    mundo = bpy.data.worlds.new("cielo")
    mundo.use_nodes = True
    fondo = mundo.node_tree.nodes["Background"]
    fondo.inputs["Color"].default_value = (0.62, 0.77, 0.9, 1)
    fondo.inputs["Strength"].default_value = 0.72
    esc.world = mundo
    # Contorno de tinta, como el resto del dibujo.
    esc.render.use_freestyle = True
    esc.render.line_thickness = 1.9
    vl = esc.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    linea = fs.linesets[0] if fs.linesets else fs.linesets.new("tinta")
    if linea.linestyle is None:
        linea.linestyle = bpy.data.linestyles.new("tinta")
    linea.select_silhouette = True
    linea.select_border = True
    linea.select_crease = True
    linea.linestyle.color = (lineal(0x22 / 255), lineal(0x34 / 255), lineal(0x3F / 255))
    linea.linestyle.thickness = 1.9
    fs.crease_angle = math.radians(120)
    return {ob, so}


FIJOS = preparar()
for nombre, hacer in (("panaderia", panaderia), ("taller", taller), ("escuela", escuela), ("salon", salon), ("parque", parque)):
    for estado, mejor in (("no", False), ("si", True)):
        for o in list(bpy.data.objects):
            if o not in FIJOS:
                bpy.data.objects.remove(o)
        APAGADO[0] = not mejor
        hacer(mejor)
        bpy.context.scene.render.filepath = f"{OUT}/{nombre}-{estado}.png"
        bpy.ops.render.render(write_still=True)
        print("LISTO", nombre, estado, flush=True)
