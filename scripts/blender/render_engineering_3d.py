import bpy
import math
import os
import sys

argv = sys.argv
custom_args = argv[argv.index("--") + 1:] if "--" in argv else []
MODE = custom_args[0] if len(custom_args) > 0 else "preview"
DEFAULT_OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".blender-out"))
OUT_DIR = custom_args[1] if len(custom_args) > 1 else DEFAULT_OUT
ONLY_CASE = custom_args[2] if len(custom_args) > 2 else "all"

os.makedirs(OUT_DIR, exist_ok=True)

FPS = 16
FRAMES_PER_STAGE = 24  # 1.5s seamless loop per stage -> 4.5s (72 frames) per case

# High-purity linear RGB colors so AgX preserves rich Organic Aero jewel saturation
C_CYAN = (0.01, 0.62, 1.0)
C_AQUA = (0.01, 0.85, 0.72)
C_MINT = (0.02, 0.92, 0.38)
C_AMBER = (1.0, 0.26, 0.01)
C_GOLD = (1.0, 0.46, 0.02)
C_ORCHID = (0.42, 0.06, 1.0)
C_CORAL = (1.0, 0.11, 0.08)
C_ROSE = (1.0, 0.10, 0.36)
C_DIM = (0.05, 0.16, 0.22)

SHARED_MATS = {}


def clear_scene():
    SHARED_MATS.clear()
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for block in list(coll):
            if block.users == 0:
                coll.remove(block)


def configure_render(res_x=960, res_y=540, samples=12):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.eevee.taa_render_samples = samples
    # Analytical EEVEE shading without stochastic raytracing eliminates grain & renders 6x faster
    scene.eevee.use_raytracing = False
    scene.eevee.use_shadows = True
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.exposure = -0.15


def build_shared_materials():
    # 1. Dynamic Glow Material driven by Object.color = (R, G, B, Strength)
    glow = bpy.data.materials.new("SharedGlow")
    nt = glow.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    obj_info = nt.nodes.new("ShaderNodeObjectInfo")
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = 2.6
    bsdf.inputs["Roughness"].default_value = 0.18
    bsdf.inputs["Metallic"].default_value = 0.1
    bsdf.inputs["Coat Weight"].default_value = 0.6
    nt.links.new(obj_info.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(obj_info.outputs["Color"], bsdf.inputs["Emission Color"])
    nt.links.new(obj_info.outputs["Alpha"], mul.inputs[0])
    nt.links.new(mul.outputs["Value"], bsdf.inputs["Emission Strength"])

    # 2. Dynamic Translucent Aero Glass driven by Object.color = (R, G, B, Opacity)
    glass = bpy.data.materials.new("SharedGlass")
    glass.surface_render_method = 'BLENDED'
    glass.show_transparent_back = False
    ntg = glass.node_tree
    g_bsdf = ntg.nodes.get("Principled BSDF")
    g_info = ntg.nodes.new("ShaderNodeObjectInfo")
    g_mul = ntg.nodes.new("ShaderNodeMath")
    g_mul.operation = 'MULTIPLY'
    g_mul.inputs[1].default_value = 0.75
    g_bsdf.inputs["Metallic"].default_value = 0.08
    g_bsdf.inputs["Roughness"].default_value = 0.05
    g_bsdf.inputs["Coat Weight"].default_value = 1.0
    g_bsdf.inputs["Coat Roughness"].default_value = 0.03
    g_bsdf.inputs["Specular IOR Level"].default_value = 0.85
    g_bsdf.inputs["Thin Film Thickness"].default_value = 390.0
    g_bsdf.inputs["Thin Film IOR"].default_value = 1.38
    ntg.links.new(g_info.outputs["Color"], g_bsdf.inputs["Base Color"])
    ntg.links.new(g_info.outputs["Color"], g_bsdf.inputs["Emission Color"])
    ntg.links.new(g_info.outputs["Alpha"], g_bsdf.inputs["Alpha"])
    ntg.links.new(g_info.outputs["Alpha"], g_mul.inputs[0])
    ntg.links.new(g_mul.outputs["Value"], g_bsdf.inputs["Emission Strength"])

    # 3. Anodized Brushed Dark Hardware Metal
    metal = bpy.data.materials.new("SharedChassis")
    m_bsdf = metal.node_tree.nodes.get("Principled BSDF")
    m_bsdf.inputs["Base Color"].default_value = (0.055, 0.105, 0.145, 1.0)
    m_bsdf.inputs["Metallic"].default_value = 0.90
    m_bsdf.inputs["Roughness"].default_value = 0.24
    m_bsdf.inputs["Coat Weight"].default_value = 0.35

    # 4. Glossy Obsidian OLED Display Surface
    oled = bpy.data.materials.new("SharedOled")
    o_bsdf = oled.node_tree.nodes.get("Principled BSDF")
    o_bsdf.inputs["Base Color"].default_value = (0.008, 0.020, 0.032, 1.0)
    o_bsdf.inputs["Metallic"].default_value = 0.20
    o_bsdf.inputs["Roughness"].default_value = 0.06
    o_bsdf.inputs["Coat Weight"].default_value = 1.0

    # 5. Reflective Abyssal Studio Floor
    floor = bpy.data.materials.new("SharedFloor")
    f_bsdf = floor.node_tree.nodes.get("Principled BSDF")
    f_bsdf.inputs["Base Color"].default_value = (0.010, 0.032, 0.048, 1.0)
    f_bsdf.inputs["Metallic"].default_value = 0.72
    f_bsdf.inputs["Roughness"].default_value = 0.26
    f_bsdf.inputs["Coat Weight"].default_value = 0.5

    SHARED_MATS.update({
        "glow": glow,
        "glass": glass,
        "metal": metal,
        "oled": oled,
        "floor": floor,
    })


def set_glow(obj, rgb, intensity=1.0):
    obj.color = (rgb[0], rgb[1], rgb[2], intensity)


def set_glass(obj, rgb, alpha=0.30):
    obj.color = (rgb[0], rgb[1], rgb[2], alpha)


def hide_tree(obj, hidden):
    obj.hide_render = hidden
    for ch in obj.children:
        hide_tree(ch, hidden)


def add_bevel(obj, width=0.03, segments=3):
    mod = obj.modifiers.new("Bevel", 'BEVEL')
    mod.width = width
    mod.segments = segments
    mod.limit_method = 'ANGLE'
    for poly in obj.data.polygons:
        poly.use_smooth = True


def make_box(name, size=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), mat_key="metal", color=None, bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=3)
    obj.data.materials.append(SHARED_MATS[mat_key])
    if color is not None:
        obj.color = color
    return obj


def make_cyl(name, radius=0.5, depth=1.0, loc=(0, 0, 0), rot=(0, 0, 0), vertices=40, mat_key="metal", color=None, bevel=0.012):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    else:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    obj.data.materials.append(SHARED_MATS[mat_key])
    if color is not None:
        obj.color = color
    return obj


def make_torus(name, major=1.0, minor=0.022, loc=(0, 0, 0), rot=(0, 0, 0), mat_key="glow", color=None):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=64, minor_segments=16,
        major_radius=major, minor_radius=minor,
        location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.data.materials.append(SHARED_MATS[mat_key])
    if color is not None:
        obj.color = color
    return obj


def make_sphere(name, radius=0.15, loc=(0, 0, 0), mat_key="glow", color=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.data.materials.append(SHARED_MATS[mat_key])
    if color is not None:
        obj.color = color
    return obj


def setup_studio(accent_rgb=C_CYAN, key_rgb=(0.85, 0.94, 1.0), bg_rgb=(0.008, 0.028, 0.044), lens=35):
    build_shared_materials()
    scene = bpy.context.scene
    if not scene.world:
        scene.world = bpy.data.worlds.new("StudioWorld")
    bg = scene.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (*bg_rgb, 1.0)
        bg.inputs[1].default_value = 0.9

    make_cyl("FloorDisk", radius=11.0, depth=0.1, loc=(0, 0, -1.25), vertices=64, mat_key="floor", bevel=0.0)
    r1 = make_torus("StudioRing1", major=2.45, minor=0.009, loc=(0, 0, -1.19), mat_key="glow")
    r2 = make_torus("StudioRing2", major=3.55, minor=0.007, loc=(0, 0, -1.19), mat_key="glow")
    set_glow(r1, accent_rgb, 0.45)
    set_glow(r2, accent_rgb, 0.25)

    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, -0.1))
    target = bpy.context.active_object
    target.name = "CamTarget"

    cam_data = bpy.data.cameras.new("StudioCam")
    cam_data.lens = lens
    cam_obj = bpy.data.objects.new("StudioCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    track = cam_obj.constraints.new(type='TRACK_TO')
    track.target = target
    track.track_axis = 'TRACK_NEGATIVE_Z'
    track.up_axis = 'UP_Y'

    def add_area(name, loc, target_pt, energy, color, size=4.2):
        ldata = bpy.data.lights.new(name, type='AREA')
        ldata.energy = energy
        ldata.color = color
        ldata.size = size
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = loc
        t_empty = bpy.data.objects.new(name + "_T", None)
        bpy.context.collection.objects.link(t_empty)
        t_empty.location = target_pt
        c = lobj.constraints.new(type='TRACK_TO')
        c.target = t_empty
        c.track_axis = 'TRACK_NEGATIVE_Z'
        c.up_axis = 'UP_Y'

    add_area("KeyLight", (4.2, -4.2, 4.2), (0, 0, 0), 230, key_rgb, size=4.0)
    add_area("RimLight", (-4.5, 3.8, 3.2), (0, 0, 0), 280, accent_rgb, size=4.4)
    add_area("FillLight", (-1.0, -3.0, 5.2), (0, 0, 0), 120, (0.78, 0.92, 1.0), size=5.5)

    return cam_obj, target


# =========================================================================
# 1. ESCUDO TÁCTIL (MatePad + Telemetría 544 eventos + Escudo Cristal v3/v4)
# =========================================================================
def build_escudo():
    clear_scene()
    cam, target = setup_studio(accent_rgb=C_CYAN, key_rgb=(1.0, 0.78, 0.55), lens=35)

    bpy.ops.object.empty_add(location=(0, 0, -0.35))
    tablet_root = bpy.context.active_object
    body = make_box("TabletBody", size=(3.15, 1.98, 0.11), mat_key="metal", bevel=0.04)
    scr = make_box("TabletOled", size=(2.96, 1.80, 0.02), loc=(0, 0, 0.058), mat_key="oled", bevel=0.008)
    rim = make_torus("TabletRimGlow", major=0.08, minor=0.012, loc=(1.36, 0.0, 0.068), mat_key="glow")
    set_glow(rim, C_CYAN, 0.7)
    for o in (body, scr, rim):
        o.parent = tablet_root

    spots = [(-0.88, 0.34), (0.72, -0.26), (-0.14, -0.44), (0.92, 0.42), (-0.48, -0.06)]
    dots, rings, beams, nodes = [], [], [], []
    for idx, (sx, sy) in enumerate(spots):
        dot = make_sphere(f"PhantomDot_{idx}", radius=0.065, loc=(sx, sy, 0.08), mat_key="glow")
        ring = make_torus(f"PhantomRing_{idx}", major=0.19, minor=0.014, loc=(sx, sy, 0.08), mat_key="glow")
        dot.parent = tablet_root
        ring.parent = tablet_root
        dots.append(dot)
        rings.append(ring)

        beam = make_cyl(f"TelemBeam_{idx}", radius=0.018, depth=0.62, loc=(sx, sy, 0), mat_key="glow", bevel=0.0)
        node = make_sphere(f"TelemNode_{idx}", radius=0.055, loc=(sx, sy, 0), mat_key="glow")
        beams.append((beam, sx, sy))
        nodes.append((node, sx, sy))

    # Middle Telemetry Layer
    bpy.ops.object.empty_add(location=(0, 0, 0.05))
    telem_root = bpy.context.active_object
    t_plate = make_box("TelemGlass", size=(3.02, 1.84, 0.022), mat_key="glass", bevel=0.008)
    set_glass(t_plate, C_CYAN, 0.22)
    t_plate.parent = telem_root
    for gx in (-0.95, -0.32, 0.32, 0.95):
        gb = make_box(f"GX_{gx}", size=(0.015, 1.76, 0.028), loc=(gx, 0, 0.004), mat_key="glow", bevel=0.0)
        set_glow(gb, C_CYAN, 0.85)
        gb.parent = telem_root
    for gy in (-0.52, 0.0, 0.52):
        gb = make_box(f"GY_{gy}", size=(2.92, 0.015, 0.028), loc=(0, gy, 0.004), mat_key="glow", bevel=0.0)
        set_glow(gb, C_CYAN, 0.85)
        gb.parent = telem_root
    scanner = make_box("ScanBar", size=(0.04, 1.80, 0.04), loc=(0, 0, 0.02), mat_key="glow", bevel=0.006)
    set_glow(scanner, C_AMBER, 1.6)
    scanner.parent = telem_root

    # Top Crystal Accessibility Shield Layer
    bpy.ops.object.empty_add(location=(0, 0, 0.62))
    shield_root = bpy.context.active_object
    s_plate = make_box("ShieldGlass", size=(3.10, 1.90, 0.05), mat_key="glass", bevel=0.02)
    set_glass(s_plate, C_AQUA, 0.28)
    s_border_1 = make_box("ShieldEdgeN", size=(3.08, 0.024, 0.055), loc=(0, 0.94, 0), mat_key="glow", bevel=0.0)
    s_border_2 = make_box("ShieldEdgeS", size=(3.08, 0.024, 0.055), loc=(0, -0.94, 0), mat_key="glow", bevel=0.0)
    s_emblem = make_torus("ShieldHalo", major=0.38, minor=0.020, loc=(0, 0, 0.032), mat_key="glow")
    s_core = make_cyl("ShieldHex", radius=0.16, depth=0.07, loc=(0, 0, 0.032), vertices=6, mat_key="glow")
    for b_ed in (s_border_1, s_border_2):
        set_glow(b_ed, C_AQUA, 1.1)
    set_glow(s_emblem, C_GOLD, 1.4)
    set_glow(s_core, C_AQUA, 1.4)
    for o in (s_plate, s_border_1, s_border_2, s_emblem, s_core):
        o.parent = shield_root

    def update(stage, u):
        th = 2.0 * math.pi * u
        if stage == 0:
            # Stage 0: ONLY MatePad + pulsing amber phantom touches
            cam.location = (3.45 + 0.20 * math.cos(th), -3.55 + 0.18 * math.sin(th), 2.35)
            target.location = (0, 0, -0.22)
            tablet_root.location.z = -0.24 + 0.02 * math.sin(th)
            hide_tree(telem_root, True)
            hide_tree(shield_root, True)
            for idx, (dot, ring) in enumerate(zip(dots, rings)):
                ph = (u + idx * 0.2) % 1.0
                p = 0.5 + 0.5 * math.sin(2 * math.pi * ph)
                dot.scale = (0.85 + 0.5 * p,) * 3
                rs = 0.45 + 1.35 * ph
                ring.scale = (rs, rs, 1.0)
                set_glow(dot, C_AMBER, 1.2 + 1.0 * p)
                set_glow(ring, C_AMBER, 1.5 * (1.0 - ph))
            for (beam, _, _), (node, _, _) in zip(beams, nodes):
                beam.hide_render = True
                node.hide_render = True

        elif stage == 1:
            # Stage 1: MatePad + Elevated Cyan Telemetry Grid + Laser Scan & Event Pillars
            cam.location = (3.65 + 0.18 * math.cos(th), -3.55 + 0.16 * math.sin(th), 2.55)
            target.location = (0, 0, -0.10)
            tablet_root.location.z = -0.55
            hide_tree(telem_root, False)
            telem_root.location.z = 0.12 + 0.02 * math.sin(th)
            scanner.hide_render = False
            scanner.location.x = 1.32 * math.sin(th)
            hide_tree(shield_root, True)
            for idx, (dot, ring, (beam, sx, sy), (node, _, _)) in enumerate(zip(dots, rings, beams, nodes)):
                ph = (u + idx * 0.2) % 1.0
                p = 0.5 + 0.5 * math.sin(2 * math.pi * ph)
                dot.scale = (0.9, 0.9, 0.9)
                ring.scale = (0.65 + 0.3 * p, 0.65 + 0.3 * p, 1.0)
                set_glow(dot, C_AMBER, 1.2)
                set_glow(ring, C_AMBER, 0.9)
                beam.hide_render = False
                node.hide_render = False
                beam.location = (sx, sy, -0.20)
                node.location = (sx, sy, -0.46 + 0.56 * ph)
                set_glow(beam, C_CYAN, 0.9 + 0.6 * p)
                set_glow(node, C_GOLD, 1.5)

        else:
            # Stage 2: Full 3-layer Exploded Stack with Top Accessibility Crystal Shield intercepting pulses
            cam.location = (3.85 + 0.22 * math.cos(th), -3.75 + 0.18 * math.sin(th), 2.75)
            target.location = (0, 0, -0.02)
            tablet_root.location.z = -0.68
            hide_tree(telem_root, False)
            telem_root.location.z = -0.05
            scanner.hide_render = True
            hide_tree(shield_root, False)
            shield_root.location.z = 0.58 + 0.03 * math.sin(th)
            s_core.rotation_euler.z = th
            s_emblem.scale = (1.0 + 0.08 * math.sin(th), 1.0 + 0.08 * math.sin(th), 1.0)
            for idx, (dot, ring, (beam, sx, sy), (node, _, _)) in enumerate(zip(dots, rings, beams, nodes)):
                ph = (u + idx * 0.2) % 1.0
                p = 0.5 + 0.5 * math.sin(2 * math.pi * ph)
                # Bottom tablet screen stays calm protected aqua while shield absorbs amber touches on top!
                set_glow(dot, C_AQUA, 0.85)
                set_glow(ring, C_AQUA, 0.55)
                ring.scale = (0.55, 0.55, 1.0)
                beam.hide_render = False
                beam.location = (sx, sy, 0.26)
                set_glow(beam, C_AMBER, 0.75 + 0.65 * p)
                node.hide_render = False
                node.location = (sx, sy, 0.62)
                node.scale = (1.1 + 0.55 * p, 1.1 + 0.55 * p, 0.35)
                set_glow(node, C_AMBER, 1.4 * p + 0.5)

    return update


# =========================================================================
# 2. PULSO AUDIO PC (WASAPI -> DSP Bass Studio -> Limitador 48 kHz)
# =========================================================================
def build_pulso_pc():
    clear_scene()
    cam, target = setup_studio(accent_rgb=C_CYAN, key_rgb=(0.95, 0.82, 0.65), lens=34)

    make_box("AudioDeck", size=(4.75, 1.95, 0.14), loc=(0, 0, -0.68), mat_key="metal", bevel=0.05)

    # Left: WASAPI Virtual Cable Port + 7 Raw Input Spectrum Bars
    make_cyl("WasapiJack", radius=0.25, depth=0.34, loc=(-2.08, 0, -0.35), rot=(0, math.pi / 2, 0), mat_key="metal")
    cable_ring = make_torus("WasapiRing", major=0.26, minor=0.024, loc=(-1.89, 0, -0.35), rot=(0, math.pi / 2, 0), mat_key="glow")
    in_bars = []
    for i in range(7):
        bx = -1.64 + i * 0.135
        bar = make_box(f"InBar_{i}", size=(0.08, 0.18, 0.5), loc=(bx, 0, -0.35), mat_key="glow", bevel=0.012)
        in_bars.append((bar, i))

    # Center: Crystal DSP Chamber + 9 Harmonic EQ Pillars + Dual Stereo Expansion Rings
    dsp_chamber = make_box("DspGlass", size=(1.56, 1.32, 1.02), loc=(0, 0, -0.10), mat_key="glass", bevel=0.07)
    set_glass(dsp_chamber, C_CYAN, 0.18)
    eq_bars = []
    for i in range(9):
        ex = -0.56 + i * 0.14
        bar = make_cyl(f"EqBar_{i}", radius=0.044, depth=0.64, loc=(ex, 0, -0.25), mat_key="glow")
        eq_bars.append((bar, i))
    arc1 = make_torus("Stereo1", major=0.78, minor=0.015, loc=(0, 0, -0.45), mat_key="glow")
    arc2 = make_torus("Stereo2", major=1.00, minor=0.011, loc=(0, 0, -0.45), mat_key="glow")

    # Right: Golden Limiter Ceiling Plane + 10 Clean 48kHz Output Wave Bars
    ceiling = make_box("LimiterCeil", size=(1.38, 0.92, 0.03), loc=(1.56, 0, 0.24), mat_key="glass", bevel=0.01)
    ceil_rim = make_box("LimiterEdge", size=(1.40, 0.024, 0.034), loc=(1.56, -0.46, 0.24), mat_key="glow", bevel=0.0)
    out_bars = []
    for i in range(10):
        ox = 0.96 + i * 0.128
        bar = make_cyl(f"OutBar_{i}", radius=0.040, depth=0.5, loc=(ox, 0, -0.35), mat_key="glow")
        out_bars.append((bar, i))

    def update(stage, u):
        th = 2.0 * math.pi * u
        if stage == 0:
            cam.location = (-0.95 + 0.16 * math.cos(th), -3.85, 2.05)
            target.location = (-1.15, 0, -0.25)
        elif stage == 1:
            cam.location = (0.10 + 0.20 * math.cos(th), -3.95, 2.15)
            target.location = (0.0, 0, -0.15)
        else:
            cam.location = (0.85 + 0.20 * math.cos(th), -4.05, 2.15)
            target.location = (0.65, 0, -0.15)

        # Stage 0: WASAPI Input
        in_w = 1.25 if stage == 0 else 0.35
        set_glow(cable_ring, C_CYAN, 1.5 if stage == 0 else 0.5)
        cable_ring.scale = (1.0 + 0.08 * math.sin(th),) * 3
        for bar, i in in_bars:
            raw_h = 0.35 + 0.60 * abs(math.sin(th * 2 + i * 0.9))
            bar.scale.z = raw_h
            bar.location.z = -0.58 + 0.25 * raw_h
            is_clip = (raw_h > 0.80 and stage == 0)
            set_glow(bar, C_CORAL if is_clip else C_CYAN, (1.5 if is_clip else 1.05) * in_w)

        # Stage 1: DSP Filters & Stereo Width
        dsp_w = 1.35 if stage == 1 else (0.65 if stage == 2 else 0.28)
        set_glass(dsp_chamber, C_CYAN, 0.24 if stage == 1 else 0.12)
        for bar, i in eq_bars:
            curve = 1.28 if i < 3 else (0.72 if i < 6 else 1.08)
            h = (0.38 + 0.42 * (0.5 + 0.5 * math.sin(th - i * 0.55))) * curve
            bar.scale.z = h
            bar.location.z = -0.56 + 0.32 * h
            set_glow(bar, C_CYAN if i >= 3 else C_AQUA, dsp_w)
        sp = 1.0 + (0.14 if stage == 1 else 0.04) * math.sin(th)
        arc1.scale = (sp, sp, 1.0)
        arc2.scale = (1.0 + 0.1 * math.cos(th), 1.0 + 0.1 * math.cos(th), 1.0)
        set_glow(arc1, C_CYAN, 1.3 if stage == 1 else 0.35)
        set_glow(arc2, C_AQUA, 1.0 if stage == 1 else 0.25)

        # Stage 2: Dynamic Peak Limiter & 48kHz Output
        out_w = 1.35 if stage == 2 else 0.30
        ceiling.location.z = 0.22 + 0.015 * math.sin(th)
        ceil_rim.location.z = ceiling.location.z
        set_glass(ceiling, C_GOLD if stage == 2 else C_DIM, 0.32 if stage == 2 else 0.10)
        set_glow(ceil_rim, C_GOLD, 1.5 if stage == 2 else 0.3)
        for bar, i in out_bars:
            raw_wave = 0.55 + 0.52 * math.sin(th - i * 0.52)
            clamped = min(raw_wave, 0.85)
            bar.scale.z = max(0.22, clamped)
            bar.location.z = -0.58 + 0.25 * bar.scale.z
            hit_ceil = (clamped >= 0.84 and stage == 2)
            set_glow(bar, C_GOLD if hit_ceil else C_MINT, out_w)

    return update


# =========================================================================
# 3. PULSO AUDIO MATEPAD (Fuente -> 8 Perfiles DSP Kotlin -> Escucha)
# =========================================================================
def build_pulso_matepad():
    clear_scene()
    cam, target = setup_studio(accent_rgb=C_ORCHID, key_rgb=(0.75, 0.90, 1.0), lens=33)

    bpy.ops.object.empty_add(location=(0.22, 0, -0.32), rotation=(0.20, 0, 0))
    pad_root = bpy.context.active_object
    b = make_box("PadBody", size=(3.05, 1.92, 0.10), mat_key="metal", bevel=0.04)
    s = make_box("PadScreen", size=(2.88, 1.75, 0.02), loc=(0, 0, 0.055), mat_key="oled", bevel=0.01)
    b.parent = pad_root
    s.parent = pad_root

    # Streaming Source Orb (Left)
    orb = make_sphere("SourceOrb", radius=0.20, loc=(-1.92, 0, 0.12), mat_key="glow")
    orb_shell = make_sphere("SourceShell", radius=0.32, loc=(-1.92, 0, 0.12), mat_key="glass")
    set_glass(orb_shell, C_CYAN, 0.25)
    stream_rings = []
    for i in range(3):
        tr = make_torus(f"StreamTorus_{i}", major=0.24, minor=0.014, loc=(-1.5, 0, 0.04), rot=(0, math.pi / 2, 0), mat_key="glow")
        stream_rings.append((tr, i))

    # 8 Kotlin DSP Profile Sliders
    eq_a = [0.86, 0.72, 0.44, 0.36, 0.52, 0.70, 0.84, 0.76]
    eq_b = [0.50, 0.64, 0.84, 0.90, 0.74, 0.48, 0.62, 0.88]
    faders = []
    for i in range(8):
        fx = -0.98 + i * 0.28
        trk = make_box(f"Trk_{i}", size=(0.035, 1.10, 0.02), loc=(fx, 0, 0.075), mat_key="metal", bevel=0.005)
        col = make_box(f"Fill_{i}", size=(0.085, 0.5, 0.12), loc=(fx, -0.25, 0.13), mat_key="glow", bevel=0.012)
        knob = make_box(f"Knob_{i}", size=(0.15, 0.11, 0.20), loc=(fx, 0, 0.19), mat_key="glow", bevel=0.018)
        for o in (trk, col, knob):
            o.parent = pad_root
        faders.append((col, knob, fx, eq_a[i], eq_b[i]))

    # Spatial Acoustic Halos
    halos = []
    for i in range(3):
        halo = make_torus(
            f"Halo_{i}",
            major=1.78 + i * 0.30,
            minor=0.015,
            loc=(0.22, 0, -0.10),
            rot=(0.30 - i * 0.12, 0.14 * (i - 1), 0),
            mat_key="glow"
        )
        halos.append((halo, i))

    def update(stage, u):
        th = 2.0 * math.pi * u
        if stage == 0:
            cam.location = (-0.75 + 0.16 * math.cos(th), -4.05, 2.20)
            target.location = (-0.45, 0, -0.10)
        elif stage == 1:
            cam.location = (0.22 + 0.20 * math.cos(th), -3.85, 2.40)
            target.location = (0.22, 0, -0.18)
        else:
            cam.location = (0.25 + 0.24 * math.cos(th), -4.65, 2.60)
            target.location = (0.18, 0, -0.12)

        oz = 0.12 + 0.05 * math.sin(th)
        orb.location.z = oz
        orb_shell.location.z = oz
        set_glow(orb, C_ROSE if stage == 0 else C_CYAN, 1.5 if stage == 0 else 0.7)
        for tr, i in stream_rings:
            p = (u + i / 3.0) % 1.0
            tr.location.x = -1.72 + p * 0.68
            tr.scale = (0.55 + 0.7 * p, 0.55 + 0.7 * p, 1.0)
            set_glow(tr, C_CYAN, (1.45 if stage == 0 else 0.5) * (1.0 - p))

        blend = 0.5 + 0.5 * math.sin(th)
        for col, knob, fx, va, vb in faders:
            val = 0.32 if stage == 0 else (va * (1.0 - blend) + vb * blend)
            yp = -0.48 + val * 0.96
            knob.location = (fx, yp, 0.20 if stage >= 1 else 0.12)
            flen = max(0.08, val * 0.96)
            col.scale.y = flen / 0.5
            col.location = (fx, -0.48 + flen * 0.5, 0.13 if stage >= 1 else 0.09)
            fw = 1.4 if stage == 1 else (1.05 if stage == 2 else 0.4)
            set_glow(knob, C_ORCHID, fw)
            set_glow(col, C_CYAN, fw * 0.85)

        for halo, i in halos:
            halo.hide_render = (stage < 2)
            if stage == 2:
                sc = 1.0 + 0.05 * math.sin(th - i * 0.8)
                halo.scale = (sc, sc, 1.0)
                halo.rotation_euler.z = 0.16 * math.sin(th + i)
                set_glow(halo, C_ORCHID if i % 2 == 0 else C_CYAN, 1.25 + 0.35 * math.sin(th - i))

    return update


# =========================================================================
# 4. SALONNET (AP Wi-Fi + DHCP Core + 4 Windows Laptops + Android + iPhone)
# =========================================================================
def build_salonnet():
    clear_scene()
    cam, target = setup_studio(accent_rgb=C_MINT, key_rgb=(0.95, 0.88, 0.72), lens=32)

    # Central Wi-Fi Access Point & DHCP Core Tower
    make_cyl("RouterTower", radius=0.44, depth=0.60, loc=(0, 0.55, -0.58), mat_key="metal")
    ant1 = make_cyl("AntL", radius=0.024, depth=0.42, loc=(-0.24, 0.65, -0.15), rot=(0, -0.15, 0), mat_key="metal")
    ant2 = make_cyl("AntR", radius=0.024, depth=0.42, loc=(0.24, 0.65, -0.15), rot=(0, 0.15, 0), mat_key="metal")
    dhcp_ring = make_torus("DhcpRing", major=0.47, minor=0.026, loc=(0, 0.55, -0.36), mat_key="glow")
    wan_orb = make_sphere("WanOrb", radius=0.14, loc=(0, 0.55, 0.16), mat_key="glow")
    radio_ring = make_torus("WifiWave", major=0.75, minor=0.013, loc=(0, 0.55, -0.20), mat_key="glow")

    # 6 Classroom Devices arranged comfortably inside camera frame, facing toward viewer!
    angles = [-1.18, -0.71, -0.24, 0.24, 0.71, 1.18]
    radius = 1.82
    devices = []
    for idx, ang in enumerate(angles):
        dx = radius * math.sin(ang)
        dy = 0.55 - radius * math.cos(ang)
        # Face slightly inward toward camera (-Y) so screens shine directly at the viewer
        bpy.ops.object.empty_add(location=(dx, dy, -0.78), rotation=(0, 0, ang * 0.35))
        droot = bpy.context.active_object

        is_phone = idx in (4, 5)
        if not is_phone:
            kb = make_box(f"LapKb_{idx}", size=(0.48, 0.34, 0.03), loc=(0, -0.05, 0), mat_key="metal", bevel=0.008)
            lid = make_box(f"LapLid_{idx}", size=(0.48, 0.025, 0.32), loc=(0, 0.11, 0.16), rot=(0.22, 0, 0), mat_key="metal", bevel=0.008)
            scr = make_box(f"LapScr_{idx}", size=(0.43, 0.012, 0.27), loc=(0, 0.095, 0.16), rot=(0.22, 0, 0), mat_key="glow", bevel=0.004)
            for o in (kb, lid, scr):
                o.parent = droot
        else:
            ph = make_box(f"Phone_{idx}", size=(0.23, 0.03, 0.42), loc=(0, 0, 0.18), rot=(0.28, 0, 0), mat_key="metal", bevel=0.014)
            scr = make_box(f"PhoneScr_{idx}", size=(0.20, 0.012, 0.37), loc=(0, -0.015, 0.18), rot=(0.28, 0, 0), mat_key="glow", bevel=0.006)
            ph.parent = droot
            scr.parent = droot

        mx, my = dx * 0.5, 0.55 + (dy - 0.55) * 0.5
        dist = math.hypot(dx, dy - 0.55)
        line = make_cyl(
            f"Conduit_{idx}", radius=0.015, depth=dist - 0.72,
            loc=(mx, my, -0.70), rot=(math.pi / 2, 0, ang),
            mat_key="glow", bevel=0.0
        )
        pkt = make_sphere(f"Pkt_{idx}", radius=0.052, loc=(mx, my, -0.65), mat_key="glow")
        devices.append((scr, line, pkt, dx, dy, idx))

    def update(stage, u):
        th = 2.0 * math.pi * u
        cam.location = (0.18 * math.sin(th), -4.65, 2.95)
        target.location = (0, -0.35, -0.45)

        rw = 0.55 + 1.75 * u
        radio_ring.scale = (rw, rw, 1.0)
        set_glow(radio_ring, C_MINT if stage == 2 else C_CYAN, 1.35 * (1.0 - u))

        if stage == 0:
            # Stage 0: Asociación (Wi-Fi link established, WAN beacon off)
            set_glow(dhcp_ring, C_CYAN, 0.95)
            set_glow(wan_orb, C_DIM, 0.15)
            for scr, line, pkt, _, _, _ in devices:
                set_glow(scr, C_CYAN, 0.70)
                set_glow(line, C_CYAN, 0.55)
                pkt.hide_render = True

        elif stage == 1:
            # Stage 1: Dirección (Link-local APIPA 169.254.x.x / DHCP pool stall)
            p = 0.5 + 0.5 * math.sin(th * 2)
            set_glow(dhcp_ring, C_AMBER, 1.0 + 0.9 * p)
            set_glow(wan_orb, C_AMBER, 0.35)
            for scr, line, pkt, dx, dy, idx in devices:
                set_glow(scr, C_AMBER, 0.8 + 0.5 * p)
                set_glow(line, C_AMBER, 0.65)
                pkt.hide_render = False
                ts = 0.44 + 0.05 * math.sin(th * 2 + idx)
                pkt.location = (dx * ts, 0.55 + (dy - 0.55) * ts, -0.64)
                set_glow(pkt, C_AMBER, 1.6)

        else:
            # Stage 2: Recuperación (DHCP restored across all 4 laptops + Android + iPhone!)
            set_glow(dhcp_ring, C_MINT, 1.6)
            set_glow(wan_orb, C_MINT, 1.8)
            wan_orb.location.z = 0.16 + 0.04 * math.sin(th)
            for scr, line, pkt, dx, dy, idx in devices:
                set_glow(scr, C_MINT, 1.35)
                set_glow(line, C_MINT, 1.05)
                pkt.hide_render = False
                p = (u + idx / 6.0) % 1.0
                tf = 0.24 + 0.58 * p
                pkt.location = (dx * tf, 0.55 + (dy - 0.55) * tf, -0.64)
                set_glow(pkt, C_MINT, 1.8)

    return update


# =========================================================================
# 5. INFRAESTRUCTURA PC (211 ms -> 95 ms -> 90 ms Memory & BIOS A-XMP)
# =========================================================================
def build_infra():
    clear_scene()
    cam, target = setup_studio(accent_rgb=C_CYAN, key_rgb=(1.0, 0.85, 0.62), lens=32)

    make_box("PcbDeck", size=(4.55, 2.25, 0.14), loc=(0, 0, -0.84), mat_key="metal", bevel=0.04)

    # Left: Dual DDR RAM DIMM Sticks with finned heatsinks & A-XMP LED bars
    xmp_bars = []
    for i in range(2):
        ry = -0.28 + i * 0.42
        make_box(f"RamStick_{i}", size=(1.38, 0.11, 0.54), loc=(-1.32, ry, -0.48), mat_key="metal", bevel=0.015)
        led = make_box(f"RamLed_{i}", size=(1.34, 0.075, 0.085), loc=(-1.32, ry, -0.18), mat_key="glow", bevel=0.01)
        xmp_bars.append(led)

    # Background GPU / Resident Services Cubes
    srv_cubes = []
    for i in range(5):
        c = make_box(f"SrvCube_{i}", size=(0.22, 0.22, 0.34), loc=(-1.85 + i * 0.28, 0.65, -0.58), mat_key="glow", bevel=0.02)
        srv_cubes.append((c, i))

    # Right: 3 Proportional 3D Glass & Core Benchmark Monoliths (211 ms, 95 ms, 90 ms)
    heights = [1.46, 0.66, 0.62]
    colors = [C_CORAL, C_CYAN, C_GOLD]
    monoliths = []
    for i, (h, col) in enumerate(zip(heights, colors)):
        mx = 0.26 + i * 0.72
        outer = make_box(f"MonoGlass_{i}", size=(0.45, 0.45, h), loc=(mx, 0.06, -0.76 + h * 0.5), mat_key="glass", bevel=0.03)
        inner = make_box(f"MonoCore_{i}", size=(0.23, 0.23, h * 0.86), loc=(mx, 0.06, -0.76 + h * 0.45), mat_key="glow", bevel=0.02)
        ring = make_torus(f"MonoBase_{i}", major=0.33, minor=0.015, loc=(mx, 0.06, -0.75), mat_key="glow")
        monoliths.append((outer, inner, ring, col))

    # Foreground 50MB x 10 Memory Copy Bus Track + Shuttles
    make_box("BusTrack", size=(3.65, 0.12, 0.03), loc=(-0.05, -0.74, -0.75), mat_key="metal", bevel=0.006)
    shuttles = []
    for i in range(4):
        sh = make_box(f"Shuttle_{i}", size=(0.18, 0.14, 0.10), loc=(0, -0.74, -0.68), mat_key="glow", bevel=0.015)
        shuttles.append((sh, i))

    def update(stage, u):
        th = 2.0 * math.pi * u
        cam.location = (0.25 + 0.20 * math.cos(th), -4.55, 2.38)
        target.location = (0.05, -0.05, -0.10)

        for cube, i in srv_cubes:
            if stage == 0:
                hs = 1.0 + 0.32 * math.sin(th * 2 + i)
                cube.scale.z = hs
                cube.location.z = -0.76 + 0.17 * hs
                set_glow(cube, C_CORAL, 1.25)
            else:
                cube.scale.z = 0.22
                cube.location.z = -0.74
                set_glow(cube, C_DIM, 0.25)

        for led in xmp_bars:
            if stage == 2:
                set_glow(led, C_GOLD, 1.6 + 0.4 * math.sin(th * 2))
            elif stage == 1:
                set_glow(led, C_CYAN, 0.95)
            else:
                set_glow(led, C_CORAL, 0.5)

        for idx, (outer, inner, ring, col) in enumerate(monoliths):
            sel = (idx == stage)
            pulse = 1.0 + (0.04 * math.sin(th) if sel else 0.0)
            outer.scale.z = pulse
            inner.scale.z = pulse
            set_glass(outer, col, 0.28 if sel else 0.12)
            set_glow(inner, col, 1.65 if sel else (0.65 if idx < stage else 0.28))
            set_glow(ring, col, 1.5 if sel else 0.35)
            ring.scale = (1.08 if sel else 0.92, 1.08 if sel else 0.92, 1.0)

        cycles = 1 if stage == 0 else 2
        scol = C_CORAL if stage == 0 else (C_CYAN if stage == 1 else C_GOLD)
        for sh, i in shuttles:
            p = (u * cycles + i * 0.25) % 1.0
            sh.location.x = -1.78 + p * 3.35
            set_glow(sh, scol, 1.5)

    return update


# =========================================================================
# 6. NOVELAS DE MAMÁ (App UI -> Paquete .ipk -> Televisor LG 50" webOS)
# =========================================================================
def build_webos():
    clear_scene()
    cam, target = setup_studio(accent_rgb=C_CYAN, key_rgb=(1.0, 0.78, 0.62), lens=33)

    # Station 0 (Left, facing camera -Y with slight inward turn): Floating App UI Window + 3 Cards
    bpy.ops.object.empty_add(location=(-1.78, 0.15, -0.10), rotation=(0, 0, -0.32))
    app_root = bpy.context.active_object
    ui_frame = make_box("AppGlass", size=(1.25, 0.06, 0.86), mat_key="glass", bevel=0.02)
    set_glass(ui_frame, C_CYAN, 0.24)
    ui_frame.parent = app_root
    ui_header = make_box("AppHeader", size=(1.08, 0.04, 0.10), loc=(0, -0.05, 0.28), mat_key="glow", bevel=0.01)
    ui_header.parent = app_root
    ui_tiles = []
    for i in range(3):
        tx = -0.36 + i * 0.36
        tile = make_box(f"AppTile_{i}", size=(0.28, 0.05, 0.38), loc=(tx, -0.06, -0.08), mat_key="glow", bevel=0.012)
        tile.parent = app_root
        ui_tiles.append((tile, i))

    # Station 1 (Center): Crystalline .ipk Package Cube + Dual Orbital Rings
    ipk_outer = make_box("IpkGlass", size=(0.56, 0.56, 0.56), loc=(-0.15, 0.0, -0.12), mat_key="glass", bevel=0.07)
    ipk_inner = make_box("IpkCore", size=(0.26, 0.26, 0.26), loc=(-0.15, 0.0, -0.12), mat_key="glow", bevel=0.03)
    orb1 = make_torus("IpkOrbit1", major=0.52, minor=0.015, loc=(-0.15, 0.0, -0.12), rot=(0.55, 0.2, 0), mat_key="glow")
    orb2 = make_torus("IpkOrbit2", major=0.63, minor=0.011, loc=(-0.15, 0.0, -0.12), rot=(-0.45, 0.4, 0), mat_key="glow")

    # Station 2 (Right, facing camera -Y with slight inward turn!): Sleek 50" LG webOS Smart TV
    bpy.ops.object.empty_add(location=(1.52, 0.20, -0.05), rotation=(0, 0, 0.32))
    tv_root = bpy.context.active_object
    tv_body = make_box("TvBezel", size=(2.06, 0.08, 1.22), loc=(0, 0, 0.08), mat_key="metal", bevel=0.02)
    tv_scr = make_box("TvOled", size=(1.96, 0.02, 1.12), loc=(0, -0.045, 0.08), mat_key="oled", bevel=0.005)
    leg1 = make_cyl("TvLegL", radius=0.025, depth=0.36, loc=(-0.72, 0, -0.66), rot=(0, -0.35, 0), mat_key="metal")
    leg2 = make_cyl("TvLegR", radius=0.025, depth=0.36, loc=(0.72, 0, -0.66), rot=(0, 0.35, 0), mat_key="metal")
    # webOS angled bottom launcher blade!
    blade = make_box("WebOsBlade", size=(1.68, 0.03, 0.11), loc=(0, -0.065, -0.33), mat_key="glow", bevel=0.01)
    for o in (tv_body, tv_scr, leg1, leg2, blade):
        o.parent = tv_root

    poster_cols = [C_AMBER, C_ROSE, C_CYAN]
    posters = []
    for i in range(3):
        px = -0.56 + i * 0.56
        p = make_box(f"TvCard_{i}", size=(0.44, 0.035, 0.56), loc=(px, -0.075, 0.14), mat_key="glow", bevel=0.015)
        p.parent = tv_root
        posters.append((p, poster_cols[i], i))

    beam_dot = make_sphere("DeployPulse", radius=0.058, loc=(-0.9, 0, -0.12), mat_key="glow")

    def update(stage, u):
        th = 2.0 * math.pi * u
        if stage == 0:
            cam.location = (-1.15 + 0.18 * math.cos(th), -3.85, 1.75)
            target.location = (-1.25, 0.05, -0.10)
        elif stage == 1:
            cam.location = (-0.15 + 0.22 * math.cos(th), -3.85, 1.78)
            target.location = (-0.15, 0.0, -0.10)
        else:
            cam.location = (0.78 + 0.22 * math.cos(th), -3.95, 1.78)
            target.location = (1.05, 0.10, -0.02)

        # Station 0: App UI
        app_root.location.z = -0.10 + 0.04 * math.sin(th)
        app_w = 1.4 if stage == 0 else 0.45
        set_glow(ui_header, C_CYAN, app_w)
        for tile, i in ui_tiles:
            tile.location.y = -0.06 - (0.05 * math.sin(th - i) if stage == 0 else 0.0)
            set_glow(tile, [C_AMBER, C_ROSE, C_AQUA][i], app_w)

        # Station 1: .ipk Package Capsule
        ipk_outer.rotation_euler = (0.35 * math.sin(th), 0.35 * math.cos(th), th)
        ipk_inner.rotation_euler = (-th, 0.4, th)
        orb1.rotation_euler.z = th
        orb2.rotation_euler.x = -0.45 + th
        set_glass(ipk_outer, C_AMBER, 0.28 if stage == 1 else 0.14)
        set_glow(ipk_inner, C_AMBER, 1.65 if stage == 1 else 0.55)
        set_glow(orb1, C_CYAN, 1.4 if stage == 1 else 0.4)
        set_glow(orb2, C_AQUA, 1.2 if stage == 1 else 0.35)

        if stage == 1:
            beam_dot.hide_render = False
            beam_dot.location = (-1.15 + u * 0.72, 0.05, -0.12)
            set_glow(beam_dot, C_AMBER, 1.7)
        elif stage == 2:
            beam_dot.hide_render = False
            beam_dot.location = (0.18 + u * 0.85, 0.08, -0.08)
            set_glow(beam_dot, C_CYAN, 1.7)
        else:
            beam_dot.hide_render = True

        # Station 2: LG 50" webOS Smart TV
        tv_w = 1.45 if stage == 2 else 0.28
        set_glow(blade, C_AQUA, tv_w)
        for p, pcol, i in posters:
            pop = 1.0 + (0.08 * math.sin(th - i * 1.1) if stage == 2 else 0.0)
            p.scale = (pop, 1.0, pop)
            set_glow(p, pcol, tv_w)

    return update


CASES = [
    ("escudo", build_escudo),
    ("pulso-pc", build_pulso_pc),
    ("pulso-matepad", build_pulso_matepad),
    ("salonnet", build_salonnet),
    ("infra", build_infra),
    ("webos", build_webos),
]

for case_id, builder in CASES:
    if ONLY_CASE != "all" and ONLY_CASE != case_id:
        continue
    print(f"=== BUILDING {case_id} ({MODE}) ===", flush=True)
    update_fn = builder()
    scene = bpy.context.scene

    if MODE == "preview":
        configure_render(res_x=960, res_y=540, samples=12)
        scene.render.image_settings.file_format = 'PNG'
        for st in (0, 1, 2):
            update_fn(st, 0.28)
            scene.render.filepath = os.path.join(OUT_DIR, f"{case_id}_preview_s{st}.png")
            bpy.ops.render.render(write_still=True)

    elif MODE == "full":
        # 1) High-res 1280x720 WebP stage posters for all 3 stages
        configure_render(res_x=1280, res_y=720, samples=12)
        scene.render.image_settings.file_format = 'WEBP'
        scene.render.image_settings.quality = 86
        poster_dir = os.path.join(OUT_DIR, "posters")
        os.makedirs(poster_dir, exist_ok=True)
        for st in (0, 1, 2):
            p_path = os.path.join(poster_dir, f"{case_id}-stage-{st}.webp")
            if not os.path.exists(p_path):
                update_fn(st, 0.28)
                scene.render.filepath = p_path
                bpy.ops.render.render(write_still=True)

        # 2) 72 animation frames (3 stages x 24 frames @ 16fps = 4.5s, 1.5s seamless loop per stage)
        configure_render(res_x=854, res_y=480, samples=4)
        scene.render.image_settings.file_format = 'JPEG'
        scene.render.image_settings.quality = 96
        seq_dir = os.path.join(OUT_DIR, "frames_fast", case_id)
        os.makedirs(seq_dir, exist_ok=True)
        for st in (0, 1, 2):
            for lf in range(FRAMES_PER_STAGE):
                global_f = st * FRAMES_PER_STAGE + lf
                f_path = os.path.join(seq_dir, f"f_{global_f:04d}.jpg")
                update_fn(st, lf / float(FRAMES_PER_STAGE))
                scene.render.filepath = f_path
                bpy.ops.render.render(write_still=True)
        print(f"=== DONE {case_id} ===", flush=True)
