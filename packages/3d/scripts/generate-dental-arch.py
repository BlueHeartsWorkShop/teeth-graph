"""
Clean-room anatomical procedural 3D dental arch generator for @blueheartsworkshop/teeth-graph-3d.

Generates a lightweight, MIT-licensed GLB model grounded in Wheeler's Dental Anatomy proportions:
  - 32 permanent teeth named `tooth_11` .. `tooth_48`
  - 20 primary teeth named `tooth_51` .. `tooth_85`
  - Sculpted anatomical crowns (incisors with labial curve & lingual fossa, pointed canines with labial ridge,
    bicuspid premolars, 4/5-cusp molars with central fossa & developmental grooves) + cervical root necks
  - Vertex-colored enamel gradients (warm cervical dentin -> bright incisal enamel + subtle occlusal groove AO)
  - Arc-length parameterized parabolic arch with natural overjet, overbite, Curve of Spee, and tooth angulation
  - Scalloped gingiva (`gingiva_upper`, `gingiva_lower`) with interdental papillae, root eminences & mucosal gradient
  - Articulated under `upper_jaw` and `lower_jaw` empties for realistic TMJ jaw opening.

Usage:
  blender --background --python packages/3d/scripts/generate-dental-arch.py -- packages/3d/assets/dental-arch.glb
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Euler

argv = sys.argv
output_path = argv[argv.index("--") + 1] if "--" in argv else "dental-arch.glb"
os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(name, base_color, roughness=0.18, coat=0.75, coat_roughness=0.12):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        # Connect the linear vertex colors so glTF exports COLOR_0.
        vcol = nt.nodes.new("ShaderNodeVertexColor")
        vcol.layer_name = "Col"
        bsdf.inputs["Base Color"].default_value = base_color
        nt.links.new(vcol.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = 0.0
        if "IOR" in bsdf.inputs:
            bsdf.inputs["IOR"].default_value = 1.54
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    return mat


enamel_perm_mat = make_material("EnamelPermanent", (1.0, 1.0, 1.0, 1.0), roughness=0.24, coat=0.38, coat_roughness=0.18)
enamel_prim_mat = make_material("EnamelPrimary", (1.0, 1.0, 1.0, 1.0), roughness=0.23, coat=0.35, coat_roughness=0.18)
gingiva_mat = make_material("Gingiva", (1.0, 1.0, 1.0, 1.0), roughness=0.40, coat=0.26, coat_roughness=0.30)

# Parent empties for jaw articulation
root_empty = bpy.data.objects.new("dental_arch_root", None)
bpy.context.collection.objects.link(root_empty)

upper_jaw = bpy.data.objects.new("upper_jaw", None)
upper_jaw.parent = root_empty
bpy.context.collection.objects.link(upper_jaw)

# TMJ pivot sits posterior and slightly superior to the occlusal plane
lower_jaw = bpy.data.objects.new("lower_jaw", None)
lower_jaw.location = (0.0, 1.15, 0.32)
lower_jaw.parent = root_empty
bpy.context.collection.objects.link(lower_jaw)


# Realistic tooth specs (mesiodistal width, labiolingual depth, crown height) in scene units (1 unit ~ 4.5cm -> 1mm ~ 0.022)
# Proportions derived from Wheeler's Dental Anatomy
MM = 0.0225

UPPER_PERM_SPECS = {
    1: ("central_incisor", 8.6 * MM, 7.1 * MM, 10.6 * MM),
    2: ("lateral_incisor", 6.7 * MM, 6.2 * MM, 9.2 * MM),
    3: ("canine", 7.6 * MM, 8.1 * MM, 10.4 * MM),
    4: ("premolar", 7.0 * MM, 9.0 * MM, 8.4 * MM),
    5: ("premolar", 6.8 * MM, 8.9 * MM, 8.1 * MM),
    6: ("molar", 10.2 * MM, 11.0 * MM, 7.7 * MM),
    7: ("molar", 9.3 * MM, 10.4 * MM, 7.3 * MM),
    8: ("molar", 8.3 * MM, 9.5 * MM, 6.6 * MM),
}

LOWER_PERM_SPECS = {
    1: ("lower_incisor", 5.4 * MM, 5.9 * MM, 8.8 * MM),
    2: ("lower_incisor", 5.9 * MM, 6.3 * MM, 9.2 * MM),
    3: ("canine", 6.8 * MM, 7.5 * MM, 10.2 * MM),
    4: ("premolar", 7.0 * MM, 7.6 * MM, 8.3 * MM),
    5: ("premolar", 7.2 * MM, 8.1 * MM, 8.0 * MM),
    6: ("lower_molar5", 10.8 * MM, 10.2 * MM, 7.5 * MM),
    7: ("molar", 10.0 * MM, 9.7 * MM, 7.1 * MM),
    8: ("molar", 8.8 * MM, 8.9 * MM, 6.5 * MM),
}

UPPER_PRIM_SPECS = {
    1: ("central_incisor", 6.5 * MM, 5.0 * MM, 6.8 * MM),
    2: ("lateral_incisor", 5.2 * MM, 4.8 * MM, 6.0 * MM),
    3: ("canine", 6.8 * MM, 6.8 * MM, 7.0 * MM),
    4: ("molar", 7.2 * MM, 8.4 * MM, 5.6 * MM),
    5: ("molar", 8.4 * MM, 9.4 * MM, 5.8 * MM),
}

LOWER_PRIM_SPECS = {
    1: ("lower_incisor", 4.2 * MM, 4.0 * MM, 5.4 * MM),
    2: ("lower_incisor", 4.7 * MM, 4.4 * MM, 5.8 * MM),
    3: ("canine", 5.8 * MM, 5.6 * MM, 6.4 * MM),
    4: ("molar", 7.7 * MM, 7.0 * MM, 5.6 * MM),
    5: ("lower_molar5", 9.6 * MM, 8.6 * MM, 5.8 * MM),
}


def get_tooth_spec(fdi: int, is_upper: bool, is_primary: bool):
    pos = fdi % 10
    if is_primary:
        return (UPPER_PRIM_SPECS if is_upper else LOWER_PRIM_SPECS)[pos]
    return (UPPER_PERM_SPECS if is_upper else LOWER_PERM_SPECS)[pos]


def clamp(v: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, v))


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def smoothstep(t: float) -> float:
    t = clamp(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def bell(t: float) -> float:
    return math.exp(-t * t)


def mix_rgb(a, b, t: float):
    return tuple(lerp(start, end, t) for start, end in zip(a, b))


def finish_mesh(bm, mesh):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bm.calc_volume(signed=True) < 0.0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    for poly in mesh.polygons:
        poly.use_smooth = True


def sculpt_anterior(x, y, z, side, kind):
    distal = x * side
    toward_tip = smoothstep((z + 0.28) / 0.78)
    labial = smoothstep(-y / 0.35)
    lingual = smoothstep(y / 0.35)
    cervical = bell((z + 0.24) / 0.28)

    if kind == "canine":
        from_tip = distal + 0.07
        slope = max(-from_tip / 0.43, from_tip / 0.57)
        ridge = smoothstep((z + 0.15) / 0.32)
        z += toward_tip ** 2 * (0.065 - 0.29 * slope - 0.17 * abs(y + 0.16))
        y *= 1.0 - 0.53 * toward_tip
        y -= labial * (0.032 * cervical + 0.104 * bell(from_tip / 0.19) * ridge)
        y += lingual * (0.11 * cervical * bell(from_tip / 0.32) +
                        0.062 * bell(from_tip / 0.13) * bell((z - 0.13) / 0.37))
        return x, y, z

    # Keep a broad, nearly level incisal edge, with a rounder distal corner.
    corner = 0.15 if kind == "lateral_incisor" else 0.10
    z -= toward_tip ** 2 * (corner * smoothstep((distal - 0.22) / 0.28) +
                            0.026 * smoothstep((-distal - 0.31) / 0.19))
    lobe_height = sum(bell((x - center) / 0.13) for center in (-0.28, 0.0, 0.28))
    depressions = bell((x - 0.16) / 0.070) + bell((x + 0.16) / 0.070)
    y *= 1.0 - 0.79 * toward_tip ** 1.30
    y -= labial * (0.055 * cervical + bell((z - 0.14) / 0.28) *
                   (0.023 * lobe_height - 0.012 * depressions))
    fossa = bell(x / 0.27) * bell((z - 0.12) / 0.24)
    ridges = bell((abs(x) - 0.34) / 0.11) * bell((z - 0.09) / 0.30)
    y += lingual * (0.15 * cervical * bell(x / 0.28) + 0.061 * ridges - 0.092 * fossa)
    x *= 1.0 + 0.048 * bell((z - 0.25) / 0.26)
    return x, y, z


def sculpt_posterior(x, y, z, side, kind, is_upper):
    distal = x * side
    occlusal = smoothstep((z + 0.06) / 0.56)
    premolar = kind == "premolar"
    pit_x, pit_y = (-0.025, 0.015)
    if premolar:
        cusps = ((-0.06, -0.27, 0.19), (0.02, 0.24, 0.14 if is_upper else 0.105))
    elif kind == "lower_molar5":
        cusps = ((-0.28, -0.26, 0.185), (0.06, -0.29, 0.17), (0.33, -0.18, 0.13),
                 (-0.23, 0.25, 0.17), (0.21, 0.25, 0.15))
    else:
        cusps = ((-0.25, -0.26, 0.19), (0.23, -0.25, 0.16),
                 (-0.26, 0.25, 0.19 if is_upper else 0.17), (0.21, 0.23, 0.145))

    cusp_height = 0.0
    for cx, cy, height in cusps:
        peak = bell(math.hypot(distal - cx, y - cy) / (0.22 if premolar else 0.175))
        # Narrow inner incline runs from the cusp tip into the central basin.
        dx, dy = cx - pit_x, cy - pit_y
        t = clamp(((distal - pit_x) * dx + (y - pit_y) * dy) / (dx * dx + dy * dy), 0.0, 1.0)
        ridge = bell(math.hypot(distal - pit_x - t * dx, y - pit_y - t * dy) / 0.09)
        cusp_height = max(cusp_height, height * max(peak, 0.82 * t * ridge))

    fossa = bell(math.hypot(distal - pit_x, y - pit_y) / 0.12)
    md_fissure = bell((y - pit_y - 0.035 * math.sin(11 * distal)) / 0.068) * bell((distal - pit_x) / 0.37)
    cross_x = (-0.12 if kind == "lower_molar5" else 0.0) + 0.13 * y
    bl_fissure = bell((distal - cross_x) / 0.075) * bell(y / 0.43)
    distal_buccal = bell((distal - 0.21) / 0.063) * bell((y + 0.34) / 0.18)
    fissure = max(fossa, 0.90 * md_fissure, (0.41 if premolar else 0.79) * bl_fissure,
                  0.68 * distal_buccal if kind == "lower_molar5" else 0.0)
    rim = bell((abs(distal) - 0.40) / 0.085) * bell(y / 0.29)
    z += occlusal * (cusp_height + 0.087 * rim - 0.125 - 0.126 * fissure)
    # A developmental groove continues a short distance down the buccal wall.
    wall_groove = smoothstep((-y - 0.27) / 0.23) * bell((z - 0.32) / 0.24)
    y += (0.021 if premolar else 0.042) * wall_groove * bell((distal - cross_x) / 0.092)
    # Distal convergence and an oblique outline on the upper molars.
    x = x * (1.0 - 0.10 * occlusal) + side * y * (0.11 if is_upper else 0.055) * occlusal
    y *= (1.0 - 0.075 * occlusal - 0.13 * distal * occlusal)
    return x, y, z, occlusal ** 1.5 * fissure


def enamel_color(x, y, z, fissure, fdi, kind, is_primary):
    cervical = (0.72, 0.56, 0.39) if not is_primary else (0.85, 0.76, 0.62)
    middle = (0.97, 0.925, 0.83) if not is_primary else (0.98, 0.966, 0.91)
    color = mix_rgb(cervical, middle, smoothstep((z + 0.51) / 0.55))
    warmth = 1.0 if kind == "canine" else (0.42 if fdi % 10 > 3 else 0.0)
    variation = 0.012 * math.sin(fdi * 1.91)
    color = (color[0] + variation, color[1] + variation - 0.036 * warmth,
             color[2] + variation - 0.068 * warmth)
    if fdi % 10 < 4:
        incisal = smoothstep((z - 0.34) / 0.14)
        color = mix_rgb(color, (0.80, 0.83, 0.84), 0.55 * incisal)
    interproximal = smoothstep((abs(x) - 0.34) / 0.12)
    sulcus = bell((z + 0.405) / 0.072)
    perikymata = 0.006 * math.sin(111 * z + 0.85 * x * x) * bell((z + 0.23) / 0.44)
    shade = 1.0 - 0.18 * interproximal - 0.085 * sulcus + perikymata
    color = mix_rgb(color, (0.60, 0.51, 0.42), 0.78 * fissure)
    return (*(clamp(c * shade, 0.0, 1.0) for c in color), 1.0)


def create_anatomical_tooth(
    name: str, kind: str, w: float, d: float, h: float, is_upper: bool, is_primary: bool, side: int
):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    cuts = 3 if is_primary else 4
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    finish_mesh(bm, mesh)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = sub.render_levels = 1
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=sub.name)

    # Sculpt on the subdivided grid so the final smoothing cannot wash out the narrow fissures.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    color_layer = bm.verts.layers.float_color.new("Col")
    uv_layer = bm.loops.layers.uv.new("UVMap")
    uv_coords = {}
    fdi = int(name[-2:])
    anterior = fdi % 10 < 4
    for vert in bm.verts:
        x, y, z = vert.co
        z = lerp(-0.62, 0.50, z + 0.50)
        rounding = 0.25 if anterior else 0.43
        radius = math.hypot(x, y)
        if radius > 0.0:
            shape = lerp(1.0, max(abs(x), abs(y)) / radius, rounding)
            x *= shape
            y *= shape
        cervical = smoothstep((0.10 - z) / 0.72)
        x *= 1.0 - (0.26 if anterior else 0.22) * cervical
        y *= 1.0 - 0.23 * cervical
        fissure = 0.0
        if anterior:
            x, y, z = sculpt_anterior(x, y, z, side, kind)
        else:
            x, y, z, fissure = sculpt_posterior(x, y, z, side, kind, is_upper)

        # Seat the short root stump under the collar even where the papilla is recessed.
        root_taper = smoothstep((-z - 0.25) / 0.37)
        x *= 1.0 - 0.30 * root_taper
        y *= 1.0 - 0.38 * root_taper
        u = math.atan2(x, -y) / (2 * math.pi) + 0.5
        v = clamp((z + 0.62) / 1.12, 0.0, 1.0)
        uv_coords[vert] = (u, v)
        vert[color_layer] = enamel_color(x, y, z, fissure, fdi, kind, is_primary)
        vert.co = (x * w, y * d, z * h * (-1 if is_upper else 1))

    for face in bm.faces:
        # Unwrap only loops on faces crossing the lingual seam.
        us = [uv_coords[loop.vert][0] for loop in face.loops]
        crosses_seam = max(us) - min(us) > 0.5
        for loop in face.loops:
            u, v = uv_coords[loop.vert]
            loop[uv_layer].uv = (u + 1.0 if crosses_seam and u < 0.5 else u, v)
    finish_mesh(bm, mesh)
    return obj


def arch_point_and_tangent(s: float, is_upper: bool, is_primary: bool):
    """
    Smooth catenary-parabolic arch curve parameterized by s in [0, 1] (0 = midline, 1 = posterior molar).
    Returns (x_abs, y, tangent_angle_for_positive_side).
    Upper arch is slightly wider & further anterior than lower arch for natural overjet.
    """
    scale = 0.80 if is_primary else 1.0
    width = (0.76 if is_upper else 0.70) * scale
    depth = (1.16 if is_upper else 1.08) * scale
    y_shift = (-0.045 if is_upper else 0.015) * scale  # natural anterior overjet

    # Parabolic-elliptical blend (slightly flatter anterior segment like real human arch)
    def spow(val: float, exp: float) -> float:
        return math.copysign(abs(val) ** exp, val)

    theta = s * math.pi * 0.56
    x = width * math.sin(theta) * (1.0 + 0.04 * math.sin(2.0 * theta))
    y = -depth * spow(math.cos(theta), 0.92) + depth * 0.48 + y_shift

    # Numerical tangent for exact outward normal
    eps = 1e-4
    t2 = (s + eps) * math.pi * 0.56
    x2 = width * math.sin(t2) * (1.0 + 0.04 * math.sin(2.0 * t2))
    y2 = -depth * spow(math.cos(t2), 0.92) + depth * 0.48 + y_shift
    dx = x2 - x
    dy = y2 - y
    ang = math.atan2(dy, dx)
    return (x, y, ang)


def build_arc_length_lut(is_upper: bool, is_primary: bool, samples=400):
    lut = [(0.0, 0.0)]
    prev_x, prev_y, _ = arch_point_and_tangent(0.0, is_upper, is_primary)
    acc = 0.0
    for i in range(1, samples + 1):
        s = i / samples
        x, y, _ = arch_point_and_tangent(s, is_upper, is_primary)
        acc += math.hypot(x - prev_x, y - prev_y)
        lut.append((acc, s))
        prev_x, prev_y = x, y
    return lut


def s_at_arc_length(lut, target_dist: float) -> float:
    for i in range(1, len(lut)):
        d0, s0 = lut[i - 1]
        d1, s1 = lut[i]
        if target_dist <= d1:
            t = (target_dist - d0) / max(d1 - d0, 1e-6)
            return lerp(s0, s1, t)
    return lut[-1][1]


def build_arch(teeth_right, teeth_left, is_upper: bool, is_primary: bool):
    parent = upper_jaw if is_upper else lower_jaw
    mat = enamel_prim_mat if is_primary else enamel_perm_mat
    pivot_offset = Vector((0.0, 0.0, 0.0)) if is_upper else lower_jaw.location
    lut = build_arc_length_lut(is_upper, is_primary)

    # Record placed tooth specs along the arch so gingiva can sculpt exact scallops & interdental papillae
    placed_teeth = []

    for side, seq in [(-1, teeth_right), (1, teeth_left)]:
        # Accumulate real mesiodistal tooth widths so teeth sit in tight anatomical contact
        dist = 0.002  # crisp midline contact
        for idx, fdi in enumerate(seq):
            kind, w, d, h = get_tooth_spec(fdi, is_upper, is_primary)
            center_dist = dist + w * 0.5
            dist += w * 0.985  # snug interproximal contact

            s = s_at_arc_length(lut, center_dist)
            x_abs, y, ang_pos = arch_point_and_tangent(s, is_upper, is_primary)
            x = side * x_abs

            # Mirror tangent angle for right side (-1) so local -Y always points labially/buccally outward
            rot_z = ang_pos if side > 0 else -ang_pos

            # Vertical positioning with natural Curve of Spee & slight overbite
            spee = -0.024 * math.sin(clamp(s, 0.0, 1.0) * math.pi)
            # Align occlusal/incisal tips closely to the occlusal plane
            if is_upper:
                # Upper anterior slightly longer than posterior; slight vertical overlap (overbite)
                incisal_z = -0.012 if idx < 2 else (-0.006 if idx == 2 else 0.018 + spee)
                z = incisal_z + h * 0.48
            else:
                incisal_z = -0.025 if idx < 3 else (-0.015 + spee)
                z = incisal_z - h * 0.48

            obj = create_anatomical_tooth(f"tooth_{fdi}", kind, w, d, h, is_upper, is_primary, side)
            obj.data.materials.append(mat)
            obj.parent = parent
            obj.location = Vector((x, y, z)) - pivot_offset

            # Realistic tooth inclination (labial torque on anteriors, gentle buccal inclination on posteriors)
            if is_upper:
                tilt_x = 0.20 if idx < 2 else (0.12 if idx == 2 else 0.04)
            else:
                tilt_x = -0.14 if idx < 2 else (-0.08 if idx == 2 else -0.03)
            # Subtle mesiodistal angulation (tip)
            tip_y = side * (0.018 if idx == 0 else 0.028 if idx < 3 else 0.015) * (1.0 if is_upper else -1.0)
            obj.rotation_euler = Euler((tilt_x, tip_y, rot_z), "XYZ")

            if not is_primary:
                # Follow the labial displacement of the neck caused by tooth torque.
                neck_z = h * (0.33 if is_upper else -0.33)
                neck_depth = 0.51 * d
                neck_shift = math.sin(tilt_x) * neck_z
                margin_z = z + neck_z * math.cos(tilt_x) - neck_depth * math.sin(tilt_x)
                placed_teeth.append((side * center_dist, w, neck_depth, margin_z, neck_shift, fdi))

    return placed_teeth


def build_scalloped_gingiva(name: str, is_upper: bool, placed_teeth):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    segments = 128
    ring_pts = 24
    half = segments // 2
    sign = 1 if is_upper else -1
    lut = build_arc_length_lut(is_upper, is_primary=False)
    teeth = sorted(placed_teeth)
    end = min(lut[-1][0], max(abs(dist) + 0.5 * w for dist, w, *_ in teeth) + 0.058)
    # Locate each interproximal contact using both adjacent mesiodistal widths.
    contacts = [-end] + [
        lerp(a[0], b[0], a[1] / (a[1] + b[1])) for a, b in zip(teeth, teeth[1:])
    ] + [end]

    # Cross-section from the oral surface down the lingual wall, around the
    # tooth neck, and over the rolled labial border to the outside of the vault.
    # Radius (fraction of neck depth), apical offset (scene units), anatomical V.
    profile = (
        (-1.08, 0.075, 0.94), (-1.11, 0.053, 0.79), (-1.10, 0.033, 0.56),
        (-1.04, 0.016, 0.30), (-0.95, 0.005, 0.14), (-0.82, -0.003, 0.0),
        (-0.51, 0.001, 0.0), (0.00, 0.004, 0.0), (0.51, 0.001, 0.0),
        (0.82, -0.004, 0.0), (0.96, -0.004, 0.08), (1.05, 0.002, 0.14),
        (1.09, 0.010, 0.18), (1.08, 0.023, 0.27), (1.06, 0.040, 0.41),
        (1.05, 0.064, 0.58), (1.03, 0.091, 0.66), (0.97, 0.118, 0.74),
        (0.84, 0.145, 0.83), (0.64, 0.169, 0.90), (0.36, 0.187, 0.92),
        (-0.02, 0.196, 0.92), (-0.48, 0.191, 0.93), (-1.05, 0.177, 1.0),
    )
    palette = (
        (0.0, (0.17, 0.029, 0.038)), (0.08, (0.40, 0.10, 0.113)),
        (0.14, (0.79, 0.35, 0.34)), (0.18, (0.73, 0.27, 0.27)),
        (0.42, (0.62, 0.203, 0.209)), (0.58, (0.57, 0.157, 0.172)),
        (0.66, (0.47, 0.105, 0.137)), (0.92, (0.39, 0.072, 0.101)),
        (0.94, (0.43, 0.123, 0.133)), (1.0, (0.32, 0.073, 0.098)),
    )

    def gingiva_color(u, v, eminence, papilla):
        for (v0, c0), (v1, c1) in zip(palette, palette[1:]):
            if v <= v1:
                base = mix_rgb(c0, c1, (v - v0) / (v1 - v0))
                break
        stipple = math.sin(137.1 * u + 28.0 * v) * math.sin(51.3 * u - 181.0 * v)
        root_blanch = 0.14 * eminence * bell((v - 0.43) / 0.21)
        color = mix_rgb(base, (0.82, 0.43, 0.40), root_blanch)
        shade = 1.0 + 0.030 * stipple - 0.11 * papilla * bell(v / 0.19)
        return (*(c * shade for c in color), 1.0)

    rings = []
    uv_coords = {}
    color_layer = bm.verts.layers.float_color.new("Col")
    uv_layer = bm.loops.layers.uv.new("UVMap")

    def add_vertex(co, u, v, color):
        vert = bm.verts.new(co)
        uv_coords[vert] = (u, v)
        vert[color_layer] = color
        return vert

    slot = 0
    blend_index = 0
    for i in range(segments + 1):
        dist = (i / half - 1.0) * end
        s = s_at_arc_length(lut, abs(dist))
        side = -1 if dist < 0 else 1
        cx, cy, angle = arch_point_and_tangent(s, is_upper, is_primary=False)
        nx, ny = math.sin(side * angle), -math.cos(angle)
        cx *= side

        while slot < len(teeth) - 1 and dist > contacts[slot + 1]:
            slot += 1
        while blend_index < len(teeth) - 2 and dist > teeth[blend_index + 1][0]:
            blend_index += 1
        center, w, _, _, _, fdi = teeth[slot]
        a, b = teeth[blend_index:blend_index + 2]
        t = smoothstep((dist - a[0]) / (b[0] - a[0]))
        neck_depth = lerp(a[2], b[2], t)
        gum_z = lerp(a[3], b[3], t)
        neck_shift = lerp(a[4], b[4], t)

        zenith = center
        if is_upper and fdi % 10 < 4:
            zenith += math.copysign(w * (0.09 if fdi % 10 == 1 else 0.05), center)
        boundary = contacts[slot] if dist < zenith else contacts[slot + 1]
        q = clamp((dist - zenith) / (boundary - zenith), 0.0, 1.0)
        papilla = q * q * (2.0 - q * q)
        root = bell((dist - center) / (w * 0.24)) * (1.0 if fdi % 10 == 3 else 0.40)
        posterior = smoothstep((abs(dist) - end + 0.13) / 0.13)
        thickness = neck_depth * (1.0 - 0.16 * papilla * (1.0 - posterior) - 0.19 * posterior)
        # Fill the cervical embrasure where the upper central incisors meet.
        papilla_height = 0.038 + (0.030 * bell(dist / 0.035) if is_upper else 0.0)
        u = 6.0 * i / segments

        ring = []
        for radius, offset, v in profile:
            collar = bell((offset - 0.008) / 0.019)
            apical = smoothstep(offset / 0.18)
            r = radius * lerp(thickness, neck_depth, apical) * (1.0 - 0.13 * posterior * apical)
            r += neck_shift * (1.0 - 0.54 * papilla) * (1.0 - apical)
            if radius > 0.0:
                r += 0.011 * root * bell((offset - 0.079) / 0.051) * radius
            rise = papilla_height * papilla * collar * (1.0 - posterior)
            crest = sign * (0.385 + 0.032 * (1.0 - s))
            z = lerp(gum_z + sign * offset, crest + sign * (offset - 0.19), apical) - sign * rise
            ring.append(add_vertex((cx + nx * r, cy + ny * r, z), u, v,
                                   gingiva_color(u, v, root, papilla)))

        rings.append(ring)

    for a, b in zip(rings, rings[1:]):
        for j in range(ring_pts - 1):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])

    def bridge_surface(rim_index, oral):
        # Stitch to the two lingual rims. The first row collapses to the single
        # midline rim vertex, and the outer row is shared by the posterior wall.
        previous = [rings[half][rim_index]]
        cols = 24
        for i in range(1, half + 1):
            left = rings[half - i][rim_index]
            right = rings[half + i][rim_index]
            row = [left]
            rear = smoothstep((i / half - 0.50) / 0.50)
            for j in range(1, cols):
                t = j / cols
                x, y, z = left.co.lerp(right.co, t)
                across = math.sin(math.pi * t) ** 0.85
                # A dome toward the palate and a shallower, recessed lower floor.
                vault = (0.115 if is_upper else 0.065) * across * smoothstep(abs(right.co.x) / 0.43)
                if not oral:
                    vault *= 0.68
                y += 0.038 * across * math.sin(math.pi * i / half)
                if oral and is_upper:
                    fold_mask = bell(x / 0.36) * smoothstep(i / 4)
                    rugae = sum(bell((y - (ridge + 0.26 * x * x)) / 0.023)
                                for ridge in (-0.52, -0.451, -0.379, -0.307))
                    incisive = bell(x / 0.038) * bell((y + 0.553) / 0.033)
                    vault -= across * (0.019 * rugae * fold_mask + 0.024 * incisive)
                z += sign * vault
                v = lerp(0.94, 1.0, across) if oral else 1.0
                u = lerp(uv_coords[left][0], uv_coords[right][0], t)
                if oral:
                    recess = across * (0.78 * rear if is_upper else 0.62 + 0.30 * rear)
                    color = mix_rgb((0.46, 0.150, 0.151), (0.081, 0.013, 0.023), recess)
                else:
                    color = (0.32, 0.073, 0.098)
                row.append(add_vertex((x, y, z), u, v, (*color, 1.0)))
            row.append(right)
            for j in range(cols):
                if i == 1:
                    bm.faces.new((previous[0], row[j], row[j + 1]))
                else:
                    bm.faces.new((previous[j], row[j], row[j + 1], previous[j + 1]))
            previous = row
        return previous

    oral = bridge_surface(0, oral=True)
    outer = bridge_surface(ring_pts - 1, oral=False)
    for a, b, c, d in zip(oral, oral[1:], outer[1:], outer):
        bm.faces.new((a, b, c, d))
    for face in bm.faces:
        for loop in face.loops:
            loop[uv_layer].uv = uv_coords[loop.vert]
    finish_mesh(bm, mesh)

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(gingiva_mat)
    bpy.context.collection.objects.link(obj)
    obj.parent = upper_jaw if is_upper else lower_jaw
    if not is_upper:
        obj.location = -lower_jaw.location
    return obj


# Build permanent arches (from midline outward: 1..8)
upper_placed = build_arch([11, 12, 13, 14, 15, 16, 17, 18], [21, 22, 23, 24, 25, 26, 27, 28], is_upper=True, is_primary=False)
lower_placed = build_arch([41, 42, 43, 44, 45, 46, 47, 48], [31, 32, 33, 34, 35, 36, 37, 38], is_upper=False, is_primary=False)

# Build primary arches (from midline outward: 1..5)
build_arch([51, 52, 53, 54, 55], [61, 62, 63, 64, 65], is_upper=True, is_primary=True)
build_arch([81, 82, 83, 84, 85], [71, 72, 73, 74, 75], is_upper=False, is_primary=True)

# Build scalloped anatomical gingiva synced to permanent tooth placements
build_scalloped_gingiva("gingiva_upper", is_upper=True, placed_teeth=upper_placed)
build_scalloped_gingiva("gingiva_lower", is_upper=False, placed_teeth=lower_placed)

# Export GLB with vertex colors (Y-up glTF standard)
bpy.ops.export_scene.gltf(
    filepath=output_path,
    export_format="GLB",
    export_yup=True,
    export_apply=True,
    export_materials="EXPORT",
    export_attributes=True,
)

print(f"Exported anatomical 3D dental arch to {output_path}")
