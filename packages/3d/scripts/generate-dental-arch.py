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
        # Connect vertex color attribute "Col" multiplied with base color so glTF exports COLOR_0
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


enamel_perm_mat = make_material("EnamelPermanent", (1.0, 1.0, 1.0, 1.0), roughness=0.17, coat=0.85, coat_roughness=0.10)
enamel_prim_mat = make_material("EnamelPrimary", (1.0, 1.0, 1.0, 1.0), roughness=0.16, coat=0.80, coat_roughness=0.12)
gingiva_mat = make_material("Gingiva", (1.0, 1.0, 1.0, 1.0), roughness=0.34, coat=0.55, coat_roughness=0.22)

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


def create_anatomical_tooth(
    name: str, kind: str, w: float, d: float, h: float, is_upper: bool, is_primary: bool, side: int
):
    """
    Creates a high-detail sculpted anatomical tooth crown + short cervical root neck
    with vertex-color enamel gradient and occlusal groove shading.
    Local coords before flip:
      x in [-0.5, 0.5] : mesiodistal (toward distal = side * +x)
      y in [-0.5, 0.5] : labiolingual (y < 0 is labial/buccal outward, y > 0 is lingual/palatal inward)
      z in [-0.62, 0.5] : z = -0.62..0 is root/cervical neck, z = 0..0.5 is exposed crown toward occlusal/incisal tip
    """
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()

    # Subdivided cube (cuts=3 -> 4x4 grid per face -> 386 verts, smooth and crisp after 1 subsurf)
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)

    # Track per-vertex occlusion factor for vertex coloring
    groove_ao = {}

    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        # Map z from [-0.5, 0.5] to [-0.62, 0.5] so cervical neck seats cleanly inside gingiva
        if z < -0.15:
            z = -0.15 + (z + 0.15) * (0.47 / 0.35)

        # Horizontal cross-section rounding (squircle blend)
        r_xy = math.hypot(x, y)
        if r_xy > 1e-5:
            if kind in ("molar", "lower_molar5"):
                roundness = 0.62
            elif kind == "premolar":
                roundness = 0.78
            else:
                roundness = 0.82
            scale_r = (1.0 - roundness) + roundness * (max(abs(x), abs(y)) / r_xy)
            x *= scale_r
            y *= scale_r

        # Cervical constriction (height of contour sits around z = -0.05..0.05)
        if z < 0.0:
            t_cerv = clamp(-z / 0.62, 0.0, 1.0)
            # Smooth anatomical neck narrowing
            taper_x = 1.0 - 0.30 * (t_cerv ** 1.25)
            taper_y = 1.0 - 0.24 * (t_cerv ** 1.25)
            x *= taper_x
            y *= taper_y
        else:
            # Subtle crown bulge (height of contour) at gingival third
            bulge = 1.0 + 0.055 * math.sin(clamp(z / 0.5, 0.0, 1.0) * math.pi)
            x *= bulge
            y *= bulge

        ao = 0.0  # 0 = clean enamel, 1 = shaded groove/fossa

        # --- Tooth-class anatomical crown sculpting ---
        t_crown = clamp((z + 0.15) / 0.65, 0.0, 1.0)  # 0 at gumline, 1 at incisal/occlusal tip
        t_top = clamp(z / 0.5, 0.0, 1.0)  # 0 at equator, 1 at tip

        # Distal direction in local X is `side` (+1 on left, -1 on right)
        x_dist = x * side  # >0 toward distal, <0 toward mesial

        if kind in ("central_incisor", "lateral_incisor", "lower_incisor"):
            # Shovel-like incisor: thin labiolingually toward incisal edge, convex labial, concave lingual fossa + cingulum
            edge_thin = 1.0 - 0.74 * (t_top ** 1.35)
            y *= edge_thin

            # Natural labial convexity (y < 0 bulges gently outward in middle third, curves back at edge)
            if y < 0.0:
                y -= 0.08 * math.sin(t_crown * math.pi)
            else:
                # Lingual fossa concavity in upper half + cingulum bulge near gumline
                fossa = math.exp(-((x * 2.8) ** 2)) * (t_top ** 1.1)
                y -= 0.13 * fossa
                cingulum = math.exp(-(((z + 0.12) * 4.2) ** 2)) * math.exp(-((x * 2.6) ** 2))
                y += 0.14 * cingulum

            # Mesiodistal contour: wider near incisal third, rounded distoincisal corner
            if z > 0.0:
                if kind == "lateral_incisor":
                    # Lateral incisor has noticeably rounder distal edge
                    if x_dist > 0.15:
                        z -= 0.13 * ((x_dist - 0.15) / 0.35) ** 1.6 * (t_top ** 1.2)
                    if x_dist < -0.20:
                        z -= 0.05 * ((-x_dist - 0.20) / 0.30) ** 1.6 * (t_top ** 1.2)
                else:
                    if x_dist > 0.22:
                        z -= 0.075 * ((x_dist - 0.22) / 0.28) ** 1.6 * (t_top ** 1.2)
                    if x_dist < -0.28:
                        z -= 0.03 * ((-x_dist - 0.28) / 0.22) ** 1.6 * (t_top ** 1.2)

            # Subtle labial developmental lobes (mamelon/perikymata smoothness)
            if y < 0.0 and z > 0.0:
                y -= 0.014 * math.cos(x * 3.0 * math.pi) * math.sin(t_top * math.pi)

        elif kind == "canine":
            # Pointed labial cusp with mesial slope shorter than distal slope + prominent labial ridge
            x_cusp = x_dist + 0.06  # cusp tip slightly mesial
            cusp_peak = max(0.0, 1.0 - 1.55 * abs(x_cusp)) * max(0.0, 1.0 - 1.1 * abs(y))
            if z > 0.0:
                z += 0.20 * (t_top ** 1.1) * cusp_peak
                # Taper shoulders toward mesial/distal contact areas
                z -= 0.10 * (t_top ** 1.3) * (abs(x_cusp) ** 1.5)
                y *= 1.0 - 0.42 * (t_top ** 1.4)
            # Labial ridge down the center of buccal face
            if y < 0.0:
                ridge = math.exp(-((x_cusp * 3.8) ** 2))
                y -= 0.09 * ridge * math.sin(t_crown * math.pi)
            else:
                # Lingual cingulum
                cingulum = math.exp(-(((z + 0.12) * 4.0) ** 2)) * math.exp(-((x * 2.5) ** 2))
                y += 0.13 * cingulum

        elif kind == "premolar":
            # Distinct buccal cusp (y < 0, taller) and lingual cusp (y > 0) + central developmental groove
            if z > 0.0:
                # Slight occlusal convergence
                x *= 1.0 - 0.14 * (t_top ** 1.4)
                y *= 1.0 - 0.12 * (t_top ** 1.4)

                buccal_cusp = math.exp(-(((x * 2.3) ** 2) + (((y + 0.26) * 3.6) ** 2)))
                lingual_cusp = math.exp(-(((x * 2.5) ** 2) + (((y - 0.24) * 3.8) ** 2)))
                central_groove = math.exp(-((y * 6.5) ** 2)) * math.exp(-((x * 2.0) ** 2))
                marginal_ridge = math.exp(-(((abs(x) - 0.38) * 6.5) ** 2)) * math.exp(-((y * 2.4) ** 2))

                z += 0.17 * (t_top ** 1.1) * buccal_cusp
                z += 0.13 * (t_top ** 1.1) * lingual_cusp
                z += 0.035 * (t_top ** 1.1) * marginal_ridge
                z -= 0.18 * (t_top ** 1.2) * central_groove
                ao = clamp(central_groove * (t_top ** 1.4), 0.0, 1.0)

        elif kind in ("molar", "lower_molar5"):
            # 4-cusp (upper / 2nd molar) or 5-cusp (lower 1st molar) with central fossa & cross grooves
            if z > 0.0:
                x *= 1.0 - 0.12 * (t_top ** 1.5)
                y *= 1.0 - 0.12 * (t_top ** 1.5)

                if kind == "lower_molar5":
                    # 3 buccal cusps (y < 0), 2 lingual cusps (y > 0)
                    cusp_centers = [
                        (-0.27, -0.25, 0.17),
                        (0.02, -0.27, 0.16),
                        (0.28, -0.23, 0.13),
                        (-0.23, 0.25, 0.16),
                        (0.23, 0.25, 0.15),
                    ]
                else:
                    # 4 prominent corner cusps
                    cusp_centers = [
                        (-0.25, -0.25, 0.175),
                        (0.25, -0.25, 0.16),
                        (-0.25, 0.25, 0.165),
                        (0.25, 0.25, 0.145),
                    ]

                cusp_h = 0.0
                for cx, cy, amp in cusp_centers:
                    cusp_h += amp * math.exp(-(((x - cx) * 4.4) ** 2 + ((y - cy) * 4.4) ** 2))

                central_fossa = math.exp(-((x * 3.5) ** 2 + (y * 3.5) ** 2))
                md_groove = math.exp(-((y * 7.0) ** 2)) * math.exp(-((x * 1.9) ** 2))
                bl_groove = math.exp(-((x * 7.0) ** 2)) * math.exp(-((y * 1.9) ** 2))
                groove_val = max(central_fossa, 0.85 * md_groove, 0.75 * bl_groove)

                z += (t_top ** 1.1) * cusp_h
                z -= 0.20 * (t_top ** 1.15) * groove_val
                ao = clamp(groove_val * (t_top ** 1.35), 0.0, 1.0)

        # Scale to real anatomical dimensions; flip Z for upper teeth so occlusal faces downward (-Z)
        v.co.x = x * w
        v.co.y = y * d
        v.co.z = (-z * h) if is_upper else (z * h)
        groove_ao[v] = (t_crown, ao)

    # Write vertex color layer "Col" (warm cervical dentin -> bright enamel -> subtle occlusal groove shadow)
    color_layer = bm.loops.layers.color.new("Col")
    for face in bm.faces:
        for loop in face.loops:
            t_crown, ao = groove_ao[loop.vert]
            # Base enamel gradient (linear RGB): warm ivory at gumline -> luminous enamel at tip
            if is_primary:
                r = lerp(0.93, 0.99, t_crown)
                g = lerp(0.91, 0.99, t_crown)
                b = lerp(0.86, 0.97, t_crown)
            else:
                r = lerp(0.86, 0.98, t_crown)
                g = lerp(0.80, 0.965, t_crown)
                b = lerp(0.69, 0.93, t_crown)

            # Subtle natural shadow inside occlusal fissures/grooves
            shade = 1.0 - 0.24 * ao
            loop[color_layer] = (r * shade, g * shade, b * shade, 1.0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)

    sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=sub.name)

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
                incisal_z = -0.012 if idx < 2 else (0.008 if idx == 2 else 0.018 + spee)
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
            tip_y = side * (-0.05 if idx < 3 else -0.02) * (1.0 if is_upper else -1.0)
            obj.rotation_euler = Euler((tilt_x, tip_y, rot_z), "XYZ")

            if not is_primary:
                # Gumline z sits cleanly at the cervical neck so crowns are fully exposed
                gum_z = (z + h * 0.44) if is_upper else (z - h * 0.44)
                placed_teeth.append((side * s, x, y, gum_z, w, d, h))

    return placed_teeth


def build_scalloped_gingiva(name: str, is_upper: bool, placed_teeth):
    """
    Builds an anatomical alveolar ridge + scalloped gingival margin + interdental papillae + root eminences
    with natural coral-to-mucosal vertex color gradient.
    """
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()

    # High-resolution arch sweep so gingival scallops around every tooth are crisp and organic
    segments = 96
    ring_pts = 20
    lut = build_arc_length_lut(is_upper, is_primary=False)

    # Precompute tooth centers in signed arc-parameter u in [-1, 1]
    tooth_positions = [(u_signed, w, d, gum_z) for (u_signed, _x, _y, gum_z, w, d, _h) in placed_teeth]

    rings = []
    ring_meta = []  # (phi_norm, margin_proximity, papilla_factor)

    for i in range(segments + 1):
        u_signed = (i / segments) * 2.0 - 1.0  # -1 .. +1
        side = -1 if u_signed < 0 else 1
        s = abs(u_signed) * 0.985
        x_abs, cy, ang_pos = arch_point_and_tangent(s, is_upper, is_primary=False)
        cx = side * x_abs

        # Outward labial/buccal normal in XY
        rot_z = ang_pos if side > 0 else -ang_pos
        nx = math.sin(rot_z)
        ny = -math.cos(rot_z)

        # Compute scallop height and root eminence from nearest tooth
        min_d_u = 999.0
        nearest_gum_z = 0.24 if is_upper else -0.24
        nearest_d = 0.18
        for tu, _tw, td, tgum_z in tooth_positions:
            du = abs(u_signed - tu)
            if du < min_d_u:
                min_d_u = du
                nearest_gum_z = tgum_z
                nearest_d = td

        # Scallop wave: dips gently toward root at tooth center, rises slightly into interdental papilla between teeth
        half_slot = 0.056
        t_inter = clamp(min_d_u / half_slot, 0.0, 1.0)
        papilla = t_inter ** 1.6  # 0 at tooth midline, 1 between teeth
        root_eminence = math.exp(-((min_d_u / 0.032) ** 2))  # very subtle ridge over each tooth root

        # Arch tapers cleanly without poking through tooth crowns
        half_thick_labial = nearest_d * 0.49 + 0.014
        half_thick_lingual = nearest_d * 0.48 + 0.022
        ridge_height = 0.215 + 0.025 * (1.0 - s)

        # Direction toward root apex (+1 for upper, -1 for lower)
        up_sign = 1.0 if is_upper else -1.0

        # Smooth, level apical crest z (no scalloped waviness at the gum top/bottom!)
        apical_crest_z = up_sign * (0.43 - 0.03 * s)

        # Scalloped free gingival margin ONLY around tooth necks
        margin_z = nearest_gum_z - up_sign * (0.030 * papilla - 0.010 * (1.0 - papilla))

        ring = []
        meta_row = []
        for j in range(ring_pts):
            # phi = 0 is labial/buccal margin, pi/2 is apical crest (root side), pi is lingual margin, 3pi/2 is occlusal trough (inside teeth)
            phi = (j / ring_pts) * 2.0 * math.pi
            c_phi = math.cos(phi)  # +1 labial, -1 lingual
            s_phi = math.sin(phi)  # +1 apical (away from teeth), -1 occlusal (toward crowns)

            if c_phi >= 0:
                r_horiz = c_phi * half_thick_labial
                # Very gentle root eminence on labial/buccal alveolar wall
                if s_phi > 0.05:
                    r_horiz += 0.005 * root_eminence * math.sin(s_phi * math.pi)
                # Subtle rolled free gingival margin collar right at tooth neck
                margin_lip = math.exp(-(((s_phi + 0.08) * 4.0) ** 2))
                r_horiz += 0.006 * margin_lip
            else:
                r_horiz = c_phi * half_thick_lingual

            # Vertical profile: smoothly blend from scalloped margin_z at s_phi=0 to level apical_crest_z at s_phi=1
            if s_phi >= 0:
                t_up = s_phi ** 0.75
                vz = lerp(margin_z, apical_crest_z, t_up)
            else:
                # Collar tucks slightly inward beneath tooth necks so it never pokes through labial enamel
                r_horiz *= 0.84
                vz = margin_z + up_sign * (s_phi * 0.025)

            vx = cx + nx * r_horiz
            vy = cy + ny * r_horiz
            ring.append(bm.verts.new((vx, vy, vz)))
            meta_row.append((s_phi, papilla, root_eminence))

        rings.append(ring)
        ring_meta.append(meta_row)

    for i in range(segments):
        r0 = rings[i]
        r1 = rings[i + 1]
        for j in range(ring_pts):
            jn = (j + 1) % ring_pts
            bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))

    # Smooth closed retromolar end caps
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])

    # Vertex color map for realistic healthy gingiva:
    # pale coral pink at free gingival margin -> rosy attached gingiva -> deeper vascular alveolar mucosa
    vert_to_meta = {}
    for i in range(segments + 1):
        for j in range(ring_pts):
            vert_to_meta[rings[i][j]] = ring_meta[i][j]

    color_layer = bm.loops.layers.color.new("Col")
    for face in bm.faces:
        for loop in face.loops:
            s_phi, papilla, root_em = vert_to_meta[loop.vert]
            t_apical = clamp((s_phi + 0.35) / 1.35, 0.0, 1.0)
            # Linear RGB coral -> rose -> deeper mucosa
            r = lerp(0.86, 0.62, t_apical) + 0.025 * root_em
            g = lerp(0.46, 0.21, t_apical) + 0.015 * root_em
            b = lerp(0.50, 0.27, t_apical) + 0.015 * root_em
            # Gentle shadow in interdental embrasures
            ao = 1.0 - 0.07 * papilla * (1.0 - t_apical)
            loop[color_layer] = (clamp(r * ao, 0.0, 1.0), clamp(g * ao, 0.0, 1.0), clamp(b * ao, 0.0, 1.0), 1.0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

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
