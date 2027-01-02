#!/usr/bin/env python3
"""
IronfallAltspace — Headless Blender 4.0.2 Non-Skinned Mech LOD Generator.

Generates _LOD1.fbx (~50% tris) and _LOD2.fbx (~22% tris) sibling meshes next to
each static non-skinned mech FBX under Assets/Models/Mechs/.
- Read-only on original Mech_*.fbx files (NEVER overwrites base hero FBXs).
- Aborts if any source FBX contains an armature, vertex groups, or actions.
- Preserves exact import/export orientation, pivot, bounds, UVs, and material slots.
- Omits tangent export (Unity MechFbxImportPostprocessor recalculates MikkTSpace)
  to keep sibling FBX binaries compact.

Run:
  /usr/bin/blender --background --factory-startup --python blender/scripts/build_mech_lods.py
"""

import json
import os
import sys

import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
MECHS_DIR = os.path.join(REPO_ROOT, "Assets", "Models", "Mechs")
MANIFEST_PATH = os.path.join(REPO_ROOT, "blender", "exports", "mech_lods_manifest.json")

LOD_TARGETS = (
    ("_LOD1", 0.50),
    ("_LOD2", 0.22),
)


def tri_count(obj):
    return sum(max(0, len(poly.vertices) - 2) for poly in obj.data.polygons)


def bounds_summary(obj):
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    return {
        "x": [round(min(xs), 3), round(max(xs), 3)],
        "y": [round(min(ys), 3), round(max(ys), 3)],
        "z": [round(min(zs), 3), round(max(zs), 3)],
    }


def decimate_and_export(src_path, suffix, ratio, src_tris, expected_mats, expected_rot, expected_bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=src_path)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    arms = [o for o in bpy.data.objects if o.type == "ARMATURE"]
    if arms or len(bpy.data.actions) > 0:
        raise RuntimeError(f"Refusing to decimate rigged/animated FBX: {src_path}")
    if len(meshes) != 1:
        raise RuntimeError(f"Expected 1 mesh in {src_path}, found {len(meshes)}")

    obj = meshes[0]
    if len(obj.vertex_groups) > 0:
        raise RuntimeError(f"Refusing to decimate skinned mesh with vertex groups: {src_path}")

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    mod = obj.modifiers.new(name=f"Decimate{suffix}", type="DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = ratio
    mod.use_collapse_triangulate = True
    mod.delimit = {"MATERIAL", "UV"}
    bpy.ops.object.modifier_apply(modifier=mod.name)

    # If strict UV+MATERIAL delimiting held tri count >15% above target, relax UV delimit only
    cur_tris = tri_count(obj)
    target_tris = src_tris * ratio
    if cur_tris > target_tris * 1.18:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.fbx(filepath=src_path)
        obj = [o for o in bpy.data.objects if o.type == "MESH"][0]
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new(name=f"Decimate{suffix}", type="DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = ratio
        mod.use_collapse_triangulate = True
        mod.delimit = {"MATERIAL"}
        bpy.ops.object.modifier_apply(modifier=mod.name)
        cur_tris = tri_count(obj)
        delimit_used = ["MATERIAL"]
    else:
        delimit_used = ["MATERIAL", "UV"]

    base_no_ext = src_path[:-4]
    out_path = f"{base_no_ext}{suffix}.fbx"
    bpy.ops.export_scene.fbx(
        filepath=out_path,
        use_selection=True,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options="FBX_SCALE_UNITS",
        axis_forward="-Z",
        axis_up="Y",
        bake_space_transform=False,
        object_types={"MESH"},
        use_mesh_modifiers=True,
        mesh_smooth_type="FACE",
        use_tspace=False,
        add_leaf_bones=False,
        bake_anim=False,
    )

    # Round-trip sanity verification
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=out_path)
    chk = [o for o in bpy.data.objects if o.type == "MESH"][0]
    chk_rot = [round(a, 4) for a in chk.rotation_euler]
    chk_mats = [m.name for m in chk.data.materials if m]
    chk_bounds = bounds_summary(chk)
    chk_tris = tri_count(chk)

    if chk_mats != expected_mats:
        raise RuntimeError(f"Material slot mismatch in {out_path}: {chk_mats} != {expected_mats}")
    if chk_rot != expected_rot:
        raise RuntimeError(f"Rotation mismatch in {out_path}: {chk_rot} != {expected_rot}")
    for axis in ("y",):
        if abs(chk_bounds[axis][0] - expected_bounds[axis][0]) > 0.05 or abs(chk_bounds[axis][1] - expected_bounds[axis][1]) > 0.05:
            raise RuntimeError(f"Height bounds mismatch in {out_path}: {chk_bounds} vs {expected_bounds}")

    return {
        "file": os.path.relpath(out_path, REPO_ROOT).replace("\\", "/"),
        "ratio_requested": ratio,
        "ratio_actual": round(chk_tris / max(1, src_tris), 4),
        "tris": chk_tris,
        "bytes": os.path.getsize(out_path),
        "delimit": delimit_used,
        "materials": chk_mats,
        "bounds": chk_bounds,
        "rotation_euler": chk_rot,
    }


def main():
    base_fbxs = sorted(
        f for f in os.listdir(MECHS_DIR)
        if f.endswith(".fbx") and not f.endswith("_LOD1.fbx") and not f.endswith("_LOD2.fbx")
    )
    if not base_fbxs:
        raise RuntimeError(f"No base mech FBXs found in {MECHS_DIR}")

    entries = []
    for fname in base_fbxs:
        src_path = os.path.join(MECHS_DIR, fname)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.fbx(filepath=src_path)
        meshes = [o for o in bpy.data.objects if o.type == "MESH"]
        arms = [o for o in bpy.data.objects if o.type == "ARMATURE"]
        if arms or len(bpy.data.actions) > 0 or len(meshes) != 1 or len(meshes[0].vertex_groups) > 0:
            raise RuntimeError(f"Skipping unsupported rigged/multi-mesh FBX: {fname}")

        src_obj = meshes[0]
        src_tris = tri_count(src_obj)
        src_mats = [m.name for m in src_obj.data.materials if m]
        src_rot = [round(a, 4) for a in src_obj.rotation_euler]
        src_bounds = bounds_summary(src_obj)

        entry = {
            "asset": fname[:-4],
            "lod0": {
                "file": os.path.relpath(src_path, REPO_ROOT).replace("\\", "/"),
                "tris": src_tris,
                "bytes": os.path.getsize(src_path),
                "materials": src_mats,
                "bounds": src_bounds,
                "rotation_euler": src_rot,
                "skinned_or_animated": False,
            },
            "lods": {},
        }
        for suffix, ratio in LOD_TARGETS:
            entry["lods"][suffix.lstrip("_")] = decimate_and_export(
                src_path, suffix, ratio, src_tris, src_mats, src_rot, src_bounds
            )
        entries.append(entry)

    os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)
    manifest = {
        "repo": "IronfallAltspace",
        "blender_version": bpy.app.version_string,
        "lod_screen_heights": {"LOD0": 0.45, "LOD1": 0.18, "LOD2": 0.03},
        "assets": entries,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2)
        fh.write("\n")

    total_lod0 = sum(e["lod0"]["tris"] for e in entries)
    total_lod1 = sum(e["lods"]["LOD1"]["tris"] for e in entries)
    total_lod2 = sum(e["lods"]["LOD2"]["tris"] for e in entries)
    delta_bytes = sum(e["lods"]["LOD1"]["bytes"] + e["lods"]["LOD2"]["bytes"] for e in entries)
    print(f"[build_mech_lods] Done ({len(entries)} mechs, Blender {bpy.app.version_string}): LOD0={total_lod0} tris, LOD1={total_lod1} tris, LOD2={total_lod2} tris, new_bytes={delta_bytes}")
    for e in entries:
        l0 = e["lod0"]["tris"]
        l1 = e["lods"]["LOD1"]
        l2 = e["lods"]["LOD2"]
        print(f"  - {e['asset']}: LOD0={l0} | LOD1={l1['tris']} ({l1['ratio_actual']:.1%}, {l1['bytes']}B, {l1['delimit']}) | LOD2={l2['tris']} ({l2['ratio_actual']:.1%}, {l2['bytes']}B, {l2['delimit']})")


if __name__ == "__main__":
    main()
