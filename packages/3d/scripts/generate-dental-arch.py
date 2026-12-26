"""
Clean-room procedural 3D dental arch generator for @blueheartsworkshop/teeth-graph-3d.

Generates a lightweight, MIT-licensed GLB model containing:
  - 32 permanent teeth named `tooth_11` .. `tooth_48`
  - 20 primary teeth named `tooth_51` .. `tooth_85`
  - Upper and lower gingiva (gum) arches named `gingiva_upper`, `gingiva_lower`
  - Grouped under `upper_jaw` and `lower_jaw` empties so consumers can animate jaw opening.

Usage:
  blender --background --python packages/3d/scripts/generate-dental-arch.py -- packages/3d/assets/dental-arch.glb
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Euler

# Parse CLI args after "--"
argv = sys.argv
output_path = argv[argv.index("--") + 1] if "--" in argv else "dental-arch.glb"
os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

# Clean default scene
bpy.ops.wm.read_factory_settings(use_empty=True)

# Materials
def make_material(name, base_color, roughness=0.28, metallic=0.0, coat=0.35):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = base_color
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
    return mat

enamel_perm_mat = make_material("EnamelPermanent", (0.95, 0.93, 0.88, 1.0), roughness=0.22, coat=0.55)
enamel_prim_mat = make_material("EnamelPrimary", (0.96, 0.96, 0.94, 1.0), roughness=0.20, coat=0.50)
gingiva_mat = make_material("Gingiva", (0.82, 0.44, 0.47, 1.0), roughness=0.42, coat=0.25)

# Parent empties for jaw articulation
root_empty = bpy.data.objects.new("dental_arch_root", None)
bpy.context.collection.objects.link(root_empty)

upper_jaw = bpy.data.objects.new("upper_jaw", None)
upper_jaw.parent = root_empty
bpy.context.collection.objects.link(upper_jaw)

# Lower jaw pivot sits near the temporomandibular joint (posterior, slightly above occlusal plane)
lower_jaw = bpy.data.objects.new("lower_jaw", None)
lower_jaw.location = (0.0, 0.85, 0.25)
lower_jaw.parent = root_empty
bpy.context.collection.objects.link(lower_jaw)


def tooth_kind(fdi: int) -> str:
    pos = fdi % 10
    is_primary = fdi >= 50
    if is_primary:
        if pos <= 2:
            return "incisor"
        if pos == 3:
            return "canine"
        return "molar"
    if pos <= 2:
        return "incisor"
    if pos == 3:
        return "canine"
    if pos <= 5:
        return "premolar"
    return "molar"


def tooth_dimensions(kind: str, is_primary: bool, is_upper: bool):
    """Returns (width_x, depth_y, height_z) in scene units (1 unit ~ 10mm)."""
    scale = 0.78 if is_primary else 1.0
    if kind == "incisor":
        w, d, h = (0.16, 0.10, 0.23) if is_upper else (0.125, 0.095, 0.20)
    elif kind == "canine":
        w, d, h = (0.155, 0.13, 0.255)
    elif kind == "premolar":
        w, d, h = (0.155, 0.16, 0.21)
    else:  # molar
        w, d, h = (0.215, 0.195, 0.195)
    return (w * scale, d * scale, h * scale)


def create_tooth_mesh(name: str, kind: str, w: float, d: float, h: float, is_upper: bool):
    """Builds a sculpted anatomical crown mesh with occlusal detail."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()

    # Start with a subdivided cube so we can sculpt anatomical cusps & cervical taper
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True)

    # Shape vertices in normalized [-0.5, 0.5] space, where z=+0.5 is occlusal/incisal tip
    # and z=-0.5 is cervical root-neck (attached to gingiva)
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z

        # Round horizontal cross-section
        r_xy = math.hypot(x, y)
        if r_xy > 1e-5:
            roundness = 0.78 if kind == "molar" else 0.90
            scale_r = (1.0 - roundness) + roundness * (max(abs(x), abs(y)) / r_xy)
            x *= scale_r
            y *= scale_r

        # Cervical taper near gumline (z < 0)
        if z < 0.0:
            t = abs(z) * 2.0  # 0..1
            taper = 1.0 - 0.24 * (t ** 1.4)
            x *= taper
            y *= taper

        # Anatomical crown sculpting near occlusal/incisal surface (z > 0)
        if z > 0.0:
            t = z * 2.0  # 0..1
            if kind == "incisor":
                # Thin labial-lingual incisal edge
                y *= 1.0 - 0.58 * (t ** 1.3)
                # Slight labial curve
                y -= 0.06 * (t ** 2)
            elif kind == "canine":
                # Pointed central cusp
                cusp = max(0.0, 1.0 - 1.6 * math.hypot(x, y))
                z += 0.16 * t * cusp
                y *= 1.0 - 0.30 * (t ** 1.2)
            elif kind == "premolar":
                # Two cusps (buccal y<0, lingual y>0) + central groove
                groove = math.exp(-((y * 4.5) ** 2))
                z -= 0.11 * t * groove
                z += 0.07 * t * (1.0 - groove)
            else:  # molar
                # 4 cusps + central fossa depression
                fossa = math.exp(-((x * 3.8) ** 2 + (y * 3.8) ** 2))
                cross_groove = 0.5 * math.exp(-((x * 5.0) ** 2)) + 0.5 * math.exp(-((y * 5.0) ** 2))
                z -= 0.13 * t * max(fossa, 0.55 * cross_groove)
                # Slightly raised corner cusps
                cusp_ring = math.sin(min(1.0, math.hypot(x, y) * 2.2) * math.pi)
                z += 0.05 * t * cusp_ring

        # Scale to real dimensions; flip Z for upper teeth so occlusal faces downward (-Z)
        v.co.x = x * w
        v.co.y = y * d
        v.co.z = (-z * h) if is_upper else (z * h)

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    # Smooth shading
    for poly in mesh.polygons:
        poly.use_smooth = True

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)

    # Add 1 level of Catmull-Clark subdivision and apply for clean organic look + low poly count
    sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=sub.name)

    return obj


def arch_pose(index_from_midline: float, side: int, is_upper: bool, is_primary: bool):
    """
    Computes (x, y, z, rot_z) along a realistic parabolic-elliptical dental arch.
    side: -1 = patient's right (viewer's left, Q1/Q4), +1 = patient's left (viewer's right, Q2/Q3)
    index_from_midline: 0.5 (central incisor) .. 7.5 (third molar)
    """
    max_slots = 5.0 if is_primary else 8.0
    t = index_from_midline / max_slots  # ~0.06 .. 0.94

    # Upper arch slightly wider than lower arch for natural overjet
    arch_width = (0.76 if is_upper else 0.71) * (0.82 if is_primary else 1.0)
    arch_depth = (1.12 if is_upper else 1.06) * (0.78 if is_primary else 1.0)

    # Angle from front (0) to posterior (~0.88 * pi/2 + curve)
    theta = t * math.pi * 0.54
    x = side * arch_width * math.sin(theta)
    y = -arch_depth * math.cos(theta) + arch_depth * 0.45

    # Tangent angle so tooth labial/buccal face points outward
    dx_dt = side * arch_width * math.cos(theta)
    dy_dt = arch_depth * math.sin(theta)
    # Outward normal direction
    rot_z = math.atan2(dy_dt, dx_dt) - (math.pi if side < 0 else 0.0)

    # Vertical offset from occlusal plane (z=0)
    z = 0.135 if is_upper else -0.135
    return (x, y, z, rot_z)


def build_arch(teeth_right, teeth_left, is_upper: bool, is_primary: bool):
    parent = upper_jaw if is_upper else lower_jaw
    mat = enamel_prim_mat if is_primary else enamel_perm_mat
    # Adjust for lower_jaw pivot offset so world coordinates stay centered
    pivot_offset = Vector((0.0, 0.0, 0.0)) if is_upper else lower_jaw.location

    for side, seq in [(-1, teeth_right), (1, teeth_left)]:
        for idx, fdi in enumerate(seq):
            kind = tooth_kind(fdi)
            w, d, h = tooth_dimensions(kind, is_primary, is_upper)
            x, y, z, rot_z = arch_pose(idx + 0.5, side, is_upper, is_primary)

            obj = create_tooth_mesh(f"tooth_{fdi}", kind, w, d, h, is_upper)
            obj.data.materials.append(mat)
            obj.parent = parent
            obj.location = Vector((x, y, z)) - pivot_offset
            # Slight anterior labial inclination
            tilt_x = (0.10 if is_upper else -0.08) * max(0.0, 1.0 - idx * 0.25)
            obj.rotation_euler = Euler((tilt_x, 0.0, rot_z), "XYZ")


def build_gingiva(name: str, is_upper: bool):
    """Creates a smooth horseshoe gum arch behind/around the tooth necks."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()

    segments = 32
    ring_pts = 10
    arch_width = 0.77 if is_upper else 0.72
    arch_depth = 1.12 if is_upper else 1.06
    z_center = 0.24 if is_upper else -0.24
    tube_rx = 0.135
    tube_rz = 0.125

    rings = []
    for i in range(segments + 1):
        u = (i / segments) * 2.0 - 1.0  # -1 .. +1
        theta = u * math.pi * 0.56
        cx = arch_width * math.sin(theta)
        cy = -arch_depth * math.cos(theta) + arch_depth * 0.45

        # Outward radial direction in XY
        nx = math.sin(theta)
        ny = -math.cos(theta)
        n_len = math.hypot(nx, ny) or 1.0
        nx /= n_len
        ny /= n_len

        ring = []
        for j in range(ring_pts):
            phi = (j / ring_pts) * 2.0 * math.pi
            r_out = math.cos(phi) * tube_rx
            r_z = math.sin(phi) * tube_rz
            vx = cx + nx * r_out
            vy = cy + ny * r_out
            vz = z_center + r_z
            ring.append(bm.verts.new((vx, vy, vz)))
        rings.append(ring)

    for i in range(segments):
        r0 = rings[i]
        r1 = rings[i + 1]
        for j in range(ring_pts):
            jn = (j + 1) % ring_pts
            bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))

    # Cap ends
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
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


# Permanent arches (from midline outward: 1..8)
build_arch([11, 12, 13, 14, 15, 16, 17, 18], [21, 22, 23, 24, 25, 26, 27, 28], is_upper=True, is_primary=False)
build_arch([41, 42, 43, 44, 45, 46, 47, 48], [31, 32, 33, 34, 35, 36, 37, 38], is_upper=False, is_primary=False)

# Primary arches (from midline outward: 1..5)
build_arch([51, 52, 53, 54, 55], [61, 62, 63, 64, 65], is_upper=True, is_primary=True)
build_arch([81, 82, 83, 84, 85], [71, 72, 73, 74, 75], is_upper=False, is_primary=True)

# Gingiva
build_gingiva("gingiva_upper", is_upper=True)
build_gingiva("gingiva_lower", is_upper=False)

# Export GLB (Y-up is glTF default)
bpy.ops.export_scene.gltf(
    filepath=output_path,
    export_format="GLB",
    export_yup=True,
    export_apply=True,
    export_materials="EXPORT",
)

print(f"Exported clean-room 3D dental arch to {output_path}")
