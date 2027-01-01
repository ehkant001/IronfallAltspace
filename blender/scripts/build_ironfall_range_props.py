#!/usr/bin/env python3
"""
IronfallAltspace — Headless Blender 4.0.2 PBR Range Props & LOD Generator.
Generates metric (Unit Scale 1.0), UV-mapped, chamfered Weighted-Normal Principled BSDF FBXs
with LOD0, _LOD1 (~50% tris), and _LOD2 (~20% tris) exports under Assets/Models/RangeProps/:
  - prop_armored_siege_target
  - prop_plasma_fuel_cell
  - prop_orbital_supply_pod
  - prop_command_console_pedestal

Zero low-poly mesh smoke/steam. Preserves existing Jaeger mechs & Visual Scripting graphs.

Run:
  /usr/bin/blender --background --python blender/scripts/build_ironfall_range_props.py
"""

import json
import math
import os

import bpy
import bmesh
from mathutils import Matrix, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "Assets", "Models", "RangeProps")
MANIFEST_PATH = os.path.join(REPO_ROOT, "blender", "exports", "range_props_manifest.json")

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    return scene


def make_pbr_mat(name, base_color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (base_color[0], base_color[1], base_color[2], 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def ensure_uv(obj):
    if obj.type != "MESH" or obj.data is None:
        return
    mesh = obj.data
    if len(mesh.uv_layers) == 0:
        mesh.uv_layers.new(name="UVMap")
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_layer = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                loop[uv_layer].uv = (co.x * 0.5, co.y * 0.5)
            elif ax >= ay:
                loop[uv_layer].uv = (co.y * 0.5, co.z * 0.5)
            else:
                loop[uv_layer].uv = (co.x * 0.5, co.z * 0.5)
    bm.to_mesh(mesh)
    bm.free()


def finish_mesh_object(obj, bevel_width=0.02, segments=2):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    if bevel_width > 0.0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel_width
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(30.0)
        bpy.ops.object.modifier_apply(modifier=mod.name)

    for poly in obj.data.polygons:
        poly.use_smooth = True

    if hasattr(obj.data, "use_auto_smooth"):
        obj.data.use_auto_smooth = True
        obj.data.auto_smooth_angle = math.radians(60.0)

    wn = obj.modifiers.new(name="WeightedNormal", type="WEIGHTED_NORMAL")
    wn.mode = "FACE_AREA"
    wn.keep_sharp = True
    bpy.ops.object.modifier_apply(modifier=wn.name)

    ensure_uv(obj)
    obj.select_set(False)


def add_box(name, size, loc, rot=(0.0, 0.0, 0.0), mat=None, bevel=0.02, segments=2):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((size[0], size[1], size[2], 1.0)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    finish_mesh_object(obj, bevel_width=bevel, segments=segments)
    return obj


def add_cyl(name, r1, r2, depth, loc, rot=(0.0, 0.0, 0.0), verts=28, mat=None, bevel=0.012, segments=2):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=verts,
        radius1=r1,
        radius2=r2,
        depth=depth,
    )
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    finish_mesh_object(obj, bevel_width=bevel, segments=segments)
    return obj


def add_ring(name, outer_r, inner_r, depth, loc, rot=(0.0, 0.0, 0.0), verts=32, mat=None, bevel=0.01):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    half = depth * 0.5
    rings = []
    for z in (-half, half):
        outer = [bm.verts.new((math.cos(2 * math.pi * i / verts) * outer_r, math.sin(2 * math.pi * i / verts) * outer_r, z)) for i in range(verts)]
        inner = [bm.verts.new((math.cos(2 * math.pi * i / verts) * inner_r, math.sin(2 * math.pi * i / verts) * inner_r, z)) for i in range(verts)]
        rings.append((outer, inner))
    bot_out, bot_in = rings[0]
    top_out, top_in = rings[1]
    for i in range(verts):
        j = (i + 1) % verts
        bm.faces.new((bot_out[i], bot_out[j], top_out[j], top_out[i]))
        bm.faces.new((bot_in[j], bot_in[i], top_in[i], top_in[j]))
        bm.faces.new((top_out[i], top_out[j], top_in[j], top_in[i]))
        bm.faces.new((bot_out[j], bot_out[i], bot_in[i], bot_in[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    finish_mesh_object(obj, bevel_width=bevel, segments=1)
    return obj


def tri_count(objs):
    total = 0
    for o in objs:
        if o.type == "MESH" and o.data is not None:
            o.data.calc_loop_triangles()
            total += len(o.data.loop_triangles)
    return total


def world_bbox(objs):
    xs, ys, zs = [], [], []
    for o in objs:
        if o.type != "MESH" or o.data is None:
            continue
        for corner in o.bound_box:
            wc = o.matrix_world @ Vector(corner)
            xs.append(wc.x)
            ys.append(wc.y)
            zs.append(wc.z)
    if not xs:
        return [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]
    return (
        [round(min(xs), 3), round(min(ys), 3), round(min(zs), 3)],
        [round(max(xs), 3), round(max(ys), 3), round(max(zs), 3)],
    )


def export_fbx_lods(base_name, objs):
    mats = sorted({m.name for o in objs if o.type == "MESH" for m in o.data.materials if m})
    bmin, bmax = world_bbox(objs)

    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    lod0_path = os.path.join(OUT_DIR, f"{base_name}.fbx")
    bpy.ops.export_scene.fbx(
        filepath=lod0_path,
        use_selection=True,
        apply_scale_options="FBX_SCALE_UNITS",
        axis_forward="-Z",
        axis_up="Y",
        bake_space_transform=False,
        object_types={"MESH", "EMPTY"},
        use_mesh_modifiers=True,
        mesh_smooth_type="FACE",
        add_leaf_bones=False,
    )
    lod0_tris = tri_count(objs)
    entry = {
        "asset": base_name,
        "blender_version": bpy.app.version_string,
        "fbx_lod0": f"Assets/Models/RangeProps/{base_name}.fbx",
        "fbx_lod1": f"Assets/Models/RangeProps/{base_name}_LOD1.fbx",
        "fbx_lod2": f"Assets/Models/RangeProps/{base_name}_LOD2.fbx",
        "objects": len(objs),
        "materials": mats,
        "bbox_min_blender_z_up": bmin,
        "bbox_max_blender_z_up": bmax,
        "smooth_normals": True,
        "lod0_tris": lod0_tris,
        "lod0_bytes": os.path.getsize(lod0_path),
    }

    for suffix, ratio in (("_LOD1", 0.50), ("_LOD2", 0.20)):
        dups = []
        for o in objs:
            dup = o.copy()
            if o.data is not None:
                dup.data = o.data.copy()
            bpy.context.collection.objects.link(dup)
            dups.append(dup)

        for dup in dups:
            if dup.type == "MESH" and dup.data is not None and len(dup.data.polygons) >= 6:
                bpy.ops.object.select_all(action="DESELECT")
                dup.select_set(True)
                bpy.context.view_layer.objects.active = dup
                mod = dup.modifiers.new(name="DecimateLOD", type="DECIMATE")
                mod.ratio = ratio
                mod.use_collapse_triangulate = True
                bpy.ops.object.modifier_apply(modifier=mod.name)
                if hasattr(dup.data, "use_auto_smooth"):
                    dup.data.use_auto_smooth = True
                    dup.data.auto_smooth_angle = math.radians(60.0)
                ensure_uv(dup)
                dup.select_set(False)

        bpy.ops.object.select_all(action="DESELECT")
        for dup in dups:
            dup.select_set(True)
        out_path = os.path.join(OUT_DIR, f"{base_name}{suffix}.fbx")
        bpy.ops.export_scene.fbx(
            filepath=out_path,
            use_selection=True,
            apply_scale_options="FBX_SCALE_UNITS",
            axis_forward="-Z",
            axis_up="Y",
            bake_space_transform=False,
            object_types={"MESH", "EMPTY"},
            use_mesh_modifiers=True,
            mesh_smooth_type="FACE",
            add_leaf_bones=False,
        )
        key = suffix.lstrip("_").lower()
        entry[f"{key}_tris"] = tri_count(dups)
        entry[f"{key}_bytes"] = os.path.getsize(out_path)

        for dup in dups:
            data = dup.data
            bpy.data.objects.remove(dup, do_unlink=True)
            if data is not None and data.users == 0:
                bpy.data.meshes.remove(data)

    return entry


def build_armored_siege_target():
    """~6.8m wide x 9.9m tall x 3.2m deep armored range target. Front faces -Y Blender (+Z Unity)."""
    reset_scene()
    steel = make_pbr_mat("Mat_SiegeSteel", (0.19, 0.22, 0.27), metallic=0.84, roughness=0.38)
    armor = make_pbr_mat("Mat_SiegeArmor", (0.28, 0.30, 0.33), metallic=0.72, roughness=0.46)
    hazard = make_pbr_mat("Mat_HazardYellow", (0.86, 0.56, 0.10), metallic=0.25, roughness=0.48)
    chrome = make_pbr_mat("Mat_HydraulicChrome", (0.76, 0.80, 0.86), metallic=0.95, roughness=0.18)
    core = make_pbr_mat("Mat_TargetCoreCyan", (0.08, 0.82, 1.0), metallic=0.15, roughness=0.16, emission=(0.12, 0.88, 1.0), emission_strength=2.6)

    objs = [
        # Heavy chamfered base plinth & anchor pads
        add_box("BasePlinthLower", (6.8, 3.2, 0.65), (0, 0, 0.325), mat=steel, bevel=0.08, segments=2),
        add_box("BasePlinthUpper", (6.0, 2.35, 0.85), (0, 0.12, 1.075), mat=hazard, bevel=0.06, segments=2),
        add_box("FrontBumperRail", (6.3, 0.42, 0.42), (0, -1.25, 0.85), mat=steel, bevel=0.04, segments=2),
        # Twin vertical armored masts & rear angled gusset struts
        add_box("MastLeft", (0.68, 0.82, 7.6), (-2.35, 0.42, 5.15), mat=steel, bevel=0.05, segments=2),
        add_box("MastRight", (0.68, 0.82, 7.6), (2.35, 0.42, 5.15), mat=steel, bevel=0.05, segments=2),
        add_box("RearStrutLeft", (0.48, 0.56, 4.6), (-2.15, 1.15, 3.05), rot=(math.radians(24), 0, 0), mat=steel, bevel=0.04, segments=2),
        add_box("RearStrutRight", (0.48, 0.56, 4.6), (2.15, 1.15, 3.05), rot=(math.radians(24), 0, 0), mat=steel, bevel=0.04, segments=2),
        add_cyl("HingePinLeft", 0.24, 0.24, 0.92, (-2.35, 0.0, 1.75), rot=(0, math.pi / 2, 0), verts=24, mat=chrome, bevel=0.02),
        add_cyl("HingePinRight", 0.24, 0.24, 0.92, (2.35, 0.0, 1.75), rot=(0, math.pi / 2, 0), verts=24, mat=chrome, bevel=0.02),
        # Beveled main armor target plate & recessed border ribs
        add_box("ArmorPlateMain", (5.8, 0.62, 8.2), (0, -0.05, 5.65), mat=armor, bevel=0.07, segments=2),
        add_box("ArmorFlangeTop", (6.25, 0.88, 0.48), (0, -0.06, 9.65), mat=hazard, bevel=0.05, segments=2),
        add_box("ArmorFlangeBottom", (6.05, 0.82, 0.42), (0, -0.06, 1.65), mat=steel, bevel=0.04, segments=2),
        add_box("ArmorSideWingLeft", (0.42, 0.85, 6.8), (-3.0, -0.10, 5.65), mat=steel, bevel=0.04, segments=2),
        add_box("ArmorSideWingRight", (0.42, 0.85, 6.8), (3.0, -0.10, 5.65), mat=steel, bevel=0.04, segments=2),
        # Concentric beveled bullseye target rings & glowing core facing -Y (Unity +Z)
        add_ring("BullseyeOuterRing", 2.15, 1.68, 0.24, (0, -0.44, 5.85), rot=(math.pi / 2, 0, 0), verts=32, mat=hazard, bevel=0.015),
        add_ring("BullseyeMidRing", 1.48, 1.05, 0.28, (0, -0.48, 5.85), rot=(math.pi / 2, 0, 0), verts=32, mat=steel, bevel=0.015),
        add_cyl("BullseyeCoreDisc", 0.96, 0.88, 0.30, (0, -0.52, 5.85), rot=(math.pi / 2, 0, 0), verts=32, mat=core, bevel=0.02),
        # Top sensor bar beacons
        add_box("SensorBeaconLeft", (0.55, 0.35, 0.26), (-2.1, -0.22, 10.0), mat=core, bevel=0.03, segments=1),
        add_box("SensorBeaconRight", (0.55, 0.35, 0.26), (2.1, -0.22, 10.0), mat=core, bevel=0.03, segments=1),
    ]
    return export_fbx_lods("prop_armored_siege_target", objs)


def build_plasma_fuel_cell():
    """~2.6m wide x 4.45m tall x 2.6m deep explosive plasma containment cell."""
    reset_scene()
    steel = make_pbr_mat("Mat_CellSteel", (0.18, 0.21, 0.25), metallic=0.86, roughness=0.34)
    hazard = make_pbr_mat("Mat_HazardAmber", (0.90, 0.50, 0.08), metallic=0.22, roughness=0.45)
    chrome = make_pbr_mat("Mat_CellChrome", (0.78, 0.82, 0.86), metallic=0.95, roughness=0.20)
    plasma = make_pbr_mat("Mat_PlasmaOrange", (1.0, 0.36, 0.08), metallic=0.08, roughness=0.14, emission=(1.0, 0.42, 0.10), emission_strength=3.0)

    objs = [
        # Heavy chamfered base plinth & cylindrical seat collar
        add_box("BasePlinth", (2.6, 2.6, 0.48), (0, 0, 0.24), mat=hazard, bevel=0.06, segments=2),
        add_cyl("BaseCollar", 1.08, 0.98, 0.34, (0, 0, 0.65), verts=32, mat=steel, bevel=0.025),
        # 32-seg glowing plasma containment core
        add_cyl("PlasmaCoreCylinder", 0.78, 0.78, 3.12, (0, 0, 2.30), verts=32, mat=plasma, bevel=0.02),
        # Horizontal containment rings
        add_ring("ContainmentRingLower", 0.98, 0.80, 0.28, (0, 0, 1.38), verts=32, mat=steel, bevel=0.015),
        add_ring("ContainmentRingMid", 1.02, 0.81, 0.32, (0, 0, 2.30), verts=32, mat=hazard, bevel=0.015),
        add_ring("ContainmentRingUpper", 0.98, 0.80, 0.28, (0, 0, 3.22), verts=32, mat=steel, bevel=0.015),
        # Top armored manifold cap + pressure dome + relief valves
        add_cyl("TopCapCollar", 1.04, 0.92, 0.46, (0, 0, 4.02), verts=32, mat=steel, bevel=0.03),
        add_cyl("TopPressureDome", 0.68, 0.46, 0.24, (0, 0, 4.35), verts=28, mat=chrome, bevel=0.02),
    ]
    for i in range(4):
        ang = math.radians(45 + i * 90)
        cx = math.cos(ang) * 1.05
        cy = math.sin(ang) * 1.05
        objs.append(add_box(f"CageRib_{i}", (0.18, 0.22, 3.38), (cx, cy, 2.30), rot=(0, 0, ang), mat=steel, bevel=0.025, segments=2))
        vx = math.cos(ang) * 0.62
        vy = math.sin(ang) * 0.62
        objs.append(add_cyl(f"ValvePost_{i}", 0.08, 0.08, 0.30, (vx, vy, 4.32), verts=20, mat=hazard, bevel=0.01, segments=1))
    return export_fbx_lods("prop_plasma_fuel_cell", objs)


def build_orbital_supply_pod():
    """~3.4m wide x 3.2m tall x 3.4m deep orbital drop supply pod with 4 stabilizer legs."""
    reset_scene()
    hull = make_pbr_mat("Mat_PodHull", (0.20, 0.24, 0.29), metallic=0.82, roughness=0.36)
    trim = make_pbr_mat("Mat_PodTrim", (0.52, 0.56, 0.62), metallic=0.90, roughness=0.25)
    dark = make_pbr_mat("Mat_PodChassis", (0.10, 0.12, 0.15), metallic=0.72, roughness=0.52)
    accent = make_pbr_mat("Mat_PodBeacon", (0.16, 0.90, 0.72), metallic=0.15, roughness=0.18, emission=(0.18, 0.95, 0.75), emission_strength=2.5)

    objs = [
        # Shock-absorbing flared octagonal base pad
        add_cyl("PodBasePlate", 1.70, 1.50, 0.42, (0, 0, 0.21), verts=24, mat=dark, bevel=0.04, segments=2),
        add_cyl("PodImpactCollar", 1.38, 1.24, 0.34, (0, 0, 0.56), verts=24, mat=trim, bevel=0.03, segments=2),
        # Main chamfered armored drop-pod body
        add_box("PodCoreBody", (2.15, 2.15, 1.88), (0, 0, 1.62), mat=hull, bevel=0.14, segments=2),
        # Recessed emissive status band wrapping perimeter
        add_box("PodStatusBand", (2.28, 2.28, 0.36), (0, 0, 1.68), mat=accent, bevel=0.04, segments=1),
        # Sloped armored top hatch ring & central lifting hub
        add_cyl("PodTopShroud", 1.28, 0.94, 0.44, (0, 0, 2.74), verts=24, mat=hull, bevel=0.04, segments=2),
        add_ring("PodHatchRim", 0.76, 0.52, 0.16, (0, 0, 3.00), verts=28, mat=trim, bevel=0.015),
        add_cyl("PodBeaconCap", 0.42, 0.34, 0.18, (0, 0, 3.02), verts=24, mat=accent, bevel=0.015, segments=1),
    ]
    for i in range(4):
        ang = math.radians(45 + i * 90)
        fx = math.cos(ang) * 1.48
        fy = math.sin(ang) * 1.48
        objs.append(add_box(f"CornerRib_{i}", (0.34, 0.34, 2.02), (math.cos(ang) * 1.08, math.sin(ang) * 1.08, 1.62), rot=(0, 0, ang), mat=trim, bevel=0.04, segments=2))
        objs.append(add_box(f"LegFoot_{i}", (0.58, 0.58, 0.18), (fx, fy, 0.09), rot=(0, 0, ang), mat=dark, bevel=0.03, segments=1))
        objs.append(add_box(f"LegStrut_{i}", (0.24, 0.78, 0.24), (math.cos(ang) * 1.28, math.sin(ang) * 1.28, 0.62), rot=(math.radians(32) * math.sin(ang), -math.radians(32) * math.cos(ang), ang), mat=hull, bevel=0.025, segments=1))
    return export_fbx_lods("prop_orbital_supply_pod", objs)


def build_command_console_pedestal():
    """~3.1m wide x 1.72m tall x 1.05m deep ergonomic pedestal supporting BuildGroundedConsoleBoard screens."""
    reset_scene()
    steel = make_pbr_mat("Mat_ConsoleSteel", (0.14, 0.17, 0.22), metallic=0.84, roughness=0.33)
    trim = make_pbr_mat("Mat_ConsoleTrim", (0.50, 0.55, 0.61), metallic=0.92, roughness=0.24)
    deck = make_pbr_mat("Mat_ConsoleDeck", (0.08, 0.11, 0.15), metallic=0.45, roughness=0.36)
    glow = make_pbr_mat("Mat_ConsoleCyan", (0.10, 0.85, 1.0), metallic=0.1, roughness=0.15, emission=(0.12, 0.86, 1.0), emission_strength=2.2)

    objs = [
        # Heavy grounded base plinth
        add_box("PedestalBaseLower", (3.12, 1.08, 0.16), (0, 0, 0.08), mat=steel, bevel=0.03, segments=2),
        add_box("PedestalBaseStep", (2.78, 0.82, 0.18), (0, 0, 0.25), mat=trim, bevel=0.025, segments=2),
        # Twin tapered structural pillars + rear braces
        add_box("PillarLeft", (0.34, 0.40, 1.28), (-1.08, 0.08, 0.96), mat=steel, bevel=0.03, segments=2),
        add_box("PillarRight", (0.34, 0.40, 1.28), (1.08, 0.08, 0.96), mat=steel, bevel=0.03, segments=2),
        add_box("CrossBeamMid", (2.06, 0.26, 0.22), (0, 0.10, 0.72), mat=trim, bevel=0.025, segments=2),
        add_box("CrossBeamTop", (2.56, 0.34, 0.18), (0, 0.08, 1.54), mat=steel, bevel=0.025, segments=2),
        # Waist-high ergonomic control lip facing -Y (front)
        add_box("ControlDeckHousing", (2.28, 0.46, 0.14), (0, -0.26, 1.02), rot=(math.radians(22), 0, 0), mat=deck, bevel=0.02, segments=2),
        add_box("ControlDeckGlowStrip", (2.08, 0.08, 0.04), (0, -0.45, 0.95), rot=(math.radians(22), 0, 0), mat=glow, bevel=0.01, segments=1),
        # Screen mount cradle clamps supporting the board at y=1.1..3.5m in Unity
        add_box("CradleClampLeft", (0.28, 0.36, 0.20), (-1.08, 0.02, 1.66), mat=trim, bevel=0.02, segments=1),
        add_box("CradleClampRight", (0.28, 0.36, 0.20), (1.08, 0.02, 1.66), mat=trim, bevel=0.02, segments=1),
        add_cyl("StatusDialLeft", 0.09, 0.09, 0.06, (-0.72, -0.24, 1.09), rot=(math.radians(22), 0, 0), verts=24, mat=glow, bevel=0.008, segments=1),
        add_cyl("StatusDialRight", 0.09, 0.09, 0.06, (0.72, -0.24, 1.09), rot=(math.radians(22), 0, 0), verts=24, mat=glow, bevel=0.008, segments=1),
    ]
    return export_fbx_lods("prop_command_console_pedestal", objs)


def main():
    assets = [
        build_armored_siege_target(),
        build_plasma_fuel_cell(),
        build_orbital_supply_pod(),
        build_command_console_pedestal(),
    ]
    manifest = {
        "repo": "IronfallAltspace",
        "blender_version": bpy.app.version_string,
        "unit_scale": 1.0,
        "standard": "BLENDER_ASSET_STANDARD.md (metric, use_auto_smooth, WeightedNormal, UV, Principled BSDF, LOD0/1/2, zero low-poly smoke)",
        "assets": assets,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2)
        fh.write("\n")
    print(f"[build_ironfall_range_props] Exported {len(assets)} assets (LOD0/1/2) -> {OUT_DIR}")
    for a in assets:
        print(f"  - {a['asset']}: LOD0={a['lod0_tris']} tris, LOD1={a['lod1_tris']} tris, LOD2={a['lod2_tris']} tris, mats={len(a['materials'])}")


if __name__ == "__main__":
    main()
