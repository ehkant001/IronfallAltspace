"""
Ironfall Arena — Pacific Rim Jaeger Builder v11 (Dense Armored Anatomy + Open Conn-Pod Cockpit Bay)
Upgrades from v10 inspection (embark_closeup_v10.png):
  1. ZERO thin cylinder shoulder pegs or floating gaps: shoulders pulled cleanly into broad
     interlocking deltoid-trapezius armor cowls + diagonal clavicle chrome hydraulic pistons.
  2. Dense armored waist & hips: wide armored titanium spine core + interlocking oblique
     hydraulic bundles (twin chrome pistons per side) + flank armor + flush wraparound hip skirts.
  3. Beefier, heavier Pacific Rim limbs (1.20x armor volume, layered shin/forearm plates,
     mechanical knee/elbow actuator collars, grounded wide multi-segment Jaeger boots).
  4. REAL RECESSED OPEN ARMORED CONN-POD COCKPIT BAY in the upper chest/collar (~78-86% H):
     armored side bulkheads, glowing cockpit sill trim, overhead roll-cage ribs, and a
     hinged OPEN armored canopy hatch propped upward on twin mirror-chrome hydraulic struts —
     visibly enterable from outside AND 100% unobstructed forward panoramic view from inside!

Exports 3 hero Jaeger FBXs (26k–34k tris each, feet grounded Z=0.000m, facing -Y -> Unity +Z):
  - Assets/Models/Mechs/Mech_Light_Strider.fbx   (5.4m base -> 10.5m in scene)
  - Assets/Models/Mechs/Mech_Medium_Vanguard.fbx (6.0m base -> 11.8m in scene)
  - Assets/Models/Mechs/Mech_Heavy_Colossus.fbx  (6.5m base -> 13.0m in scene)
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Matrix, Vector, Euler

PROJECT_ROOT = r"C:\Users\ehkadmin\.gemini\antigravity\scratch\IronfallAltspace"
OUT_DIR = os.path.join(PROJECT_ROOT, "Assets", "Models", "Mechs")

MATERIAL_NAMES = [
    "Armor_Primary",
    "Armor_Secondary",
    "Frame_Gunmetal",
    "Hydraulic_Chrome",
    "Optic_Emissive",
    "Brand_Decal",
]

MATERIAL_PREVIEW_COLORS = {
    "Armor_Primary":    (0.55, 0.65, 0.60, 1.0),
    "Armor_Secondary":  (0.18, 0.36, 0.68, 1.0),
    "Frame_Gunmetal":   (0.08, 0.10, 0.12, 1.0),
    "Hydraulic_Chrome": (0.86, 0.89, 0.93, 1.0),
    "Optic_Emissive":   (0.10, 0.88, 1.00, 1.0),
    "Brand_Decal":      (0.92, 0.92, 0.92, 1.0),
}


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    if not scene.world:
        scene.world = bpy.data.worlds.new("World")


def create_materials():
    mats = {}
    for name in MATERIAL_NAMES:
        mat = bpy.data.materials.new(name=name)
        bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
        if bsdf:
            bsdf.inputs["Base Color"].default_value = MATERIAL_PREVIEW_COLORS[name]
            if name == "Hydraulic_Chrome":
                bsdf.inputs["Metallic"].default_value = 0.96
                bsdf.inputs["Roughness"].default_value = 0.10
            elif name == "Frame_Gunmetal":
                bsdf.inputs["Metallic"].default_value = 0.88
                bsdf.inputs["Roughness"].default_value = 0.42
            elif name == "Optic_Emissive":
                bsdf.inputs["Roughness"].default_value = 0.08
                if "Emission Color" in bsdf.inputs:
                    bsdf.inputs["Emission Color"].default_value = MATERIAL_PREVIEW_COLORS[name]
                if "Emission Strength" in bsdf.inputs:
                    bsdf.inputs["Emission Strength"].default_value = 2.6
            else:
                bsdf.inputs["Metallic"].default_value = 0.82
                bsdf.inputs["Roughness"].default_value = 0.24
        mats[name] = mat
    return mats


class JaegerBuilder:
    def __init__(self, name, mats):
        self.name = name
        self.mats = mats
        self.parts = []

    def _finish(
        self,
        obj,
        mat_name,
        subsurf_levels=1,
        solidify_thickness=0.0,
        bevel_width=0.012,
        bevel_segs=1,
        box_uv_scale=0.35,
        planar_decal_uv=False,
    ):
        obj.data.materials.append(self.mats[mat_name])
        obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))

        if solidify_thickness > 0.0005:
            sol = obj.modifiers.new(name="Solidify", type='SOLIDIFY')
            sol.thickness = solidify_thickness
            sol.offset = 0.0
            sol.use_even_offset = True

        if subsurf_levels > 0:
            sub = obj.modifiers.new(name="Subsurf", type='SUBSURF')
            sub.subdivision_type = 'CATMULL_CLARK'
            sub.levels = subsurf_levels
            sub.render_levels = subsurf_levels
            sub.use_creases = True

        if bevel_width > 0.0005:
            bev = obj.modifiers.new(name="Bevel", type='BEVEL')
            bev.width = bevel_width
            bev.segments = bevel_segs
            bev.limit_method = 'ANGLE'
            bev.angle_limit = math.radians(30.0)
            bev.miter_outer = 'MITER_ARC'

        wn = obj.modifiers.new(name="WeightedNormal", type='WEIGHTED_NORMAL')
        wn.mode = 'FACE_AREA'
        wn.keep_sharp = True

        bpy.context.collection.objects.link(obj)
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)

        for mod in list(obj.modifiers):
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception:
                pass

        obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
        if not planar_decal_uv:
            self._apply_box_uv(obj.data, box_uv_scale)

        obj.select_set(False)
        self.parts.append(obj)
        return obj

    @staticmethod
    def _apply_box_uv(mesh, scale=0.35):
        bm = bmesh.new()
        bm.from_mesh(mesh)
        uv_layer = bm.loops.layers.uv.verify()
        for face in bm.faces:
            n = face.normal
            ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
            for loop in face.loops:
                co = loop.vert.co
                if ax >= ay and ax >= az:
                    loop[uv_layer].uv = (co.y * scale, co.z * scale)
                elif ay >= ax and ay >= az:
                    loop[uv_layer].uv = (co.x * scale, co.z * scale)
                else:
                    loop[uv_layer].uv = (co.x * scale, co.y * scale)
        bm.to_mesh(mesh)
        bm.free()

    @staticmethod
    def stealth_ring(center, rx, ry, crest_front=0.22, crest_back=0.10, rot_deg=(0.0, 0.0, 0.0)):
        rot = Euler(tuple(math.radians(a) for a in rot_deg), 'XYZ').to_matrix()
        c = Vector(center)
        pts = [
            Vector(( 0.0,       -ry * (1.0 + crest_front), 0.0)),
            Vector(( rx * 0.74, -ry * 0.74,                0.0)),
            Vector(( rx,         0.0,                      0.0)),
            Vector(( rx * 0.78,  ry * 0.76,                0.0)),
            Vector(( 0.0,        ry * (1.0 + crest_back),  0.0)),
            Vector((-rx * 0.78,  ry * 0.76,                0.0)),
            Vector((-rx,         0.0,                      0.0)),
            Vector((-rx * 0.74, -ry * 0.74,                0.0)),
        ]
        return [c + rot @ p for p in pts]

    def add_stealth_loft(
        self,
        name,
        sections,
        mat_name,
        subsurf=1,
        ridge_indices=(0, 2, 4, 6),
        ridge_crease=0.92,
        end_crease=0.90,
        bevel=0.012,
    ):
        bm = bmesh.new()
        crease_layer = bm.edges.layers.float.new("crease_edge")
        rings = [[bm.verts.new(Vector(p)) for p in sec] for sec in sections]

        n = len(rings[0])
        ridge_pairs = set()
        for r_idx in range(len(rings) - 1):
            r0, r1 = rings[r_idx], rings[r_idx + 1]
            for i in range(n):
                ni = (i + 1) % n
                try:
                    bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                except ValueError:
                    pass
                if i in ridge_indices:
                    ridge_pairs.add((r0[i], r1[i]))
                    ridge_pairs.add((r1[i], r0[i]))

        if len(rings) >= 2:
            try:
                bm.faces.new(list(reversed(rings[0])))
            except ValueError:
                pass
            try:
                bm.faces.new(rings[-1])
            except ValueError:
                pass

        end_verts = set(rings[0]) | set(rings[-1])
        for e in bm.edges:
            v0, v1 = e.verts[0], e.verts[1]
            if v0 in end_verts and v1 in end_verts:
                e[crease_layer] = end_crease
            elif (v0, v1) in ridge_pairs:
                e[crease_layer] = ridge_crease

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        return self._finish(obj, mat_name, subsurf_levels=subsurf, bevel_width=bevel, bevel_segs=1)

    def add_stealth_plate(
        self,
        name,
        center,
        width,
        height,
        bow_depth,
        rot_deg,
        mat_name,
        thickness=0.055,
        taper_top=0.86,
        v_chevron_drop=0.0,
        subsurf=1,
        bevel=0.010,
    ):
        c = Vector(center)
        rot = Euler(tuple(math.radians(a) for a in rot_deg), 'XYZ').to_matrix()
        bm = bmesh.new()
        crease_layer = bm.edges.layers.float.new("crease_edge")

        grid = []
        for r in range(3):
            v = r / 2.0
            z_base = (v - 0.5) * height
            w_row = width * (1.0 + (taper_top - 1.0) * v)
            row_v = []
            for col in range(3):
                u = col - 1
                x_local = u * (w_row * 0.5)
                y_bow = -bow_depth * (1.0 - 0.78 * abs(u)) * (1.0 - 0.25 * abs(v * 2.0 - 1.0))
                z_drop = -v_chevron_drop * (1.0 - abs(u))
                row_v.append(bm.verts.new(c + rot @ Vector((x_local, y_bow, z_base + z_drop))))
            grid.append(row_v)

        for r in range(2):
            for col in range(2):
                bm.faces.new((grid[r][col], grid[r][col + 1], grid[r + 1][col + 1], grid[r + 1][col]))

        center_verts = {grid[0][1], grid[1][1], grid[2][1]}
        for e in bm.edges:
            if e.is_boundary:
                e[crease_layer] = 0.95
            elif e.verts[0] in center_verts and e.verts[1] in center_verts:
                e[crease_layer] = 0.90

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        return self._finish(obj, mat_name, subsurf_levels=subsurf, solidify_thickness=thickness, bevel_width=bevel, bevel_segs=1)

    def add_hollow_ring(self, name, center, r_inner, r_outer, depth, rot_deg, mat_name, segs=18, bevel=0.006):
        c = Vector(center)
        rot = Euler(tuple(math.radians(a) for a in rot_deg), 'XYZ').to_matrix()
        hd = depth * 0.5
        bm = bmesh.new()

        f_in, f_out, b_in, b_out = [], [], [], []
        for i in range(segs):
            a = (i / segs) * math.tau
            ca, sa = math.cos(a), math.sin(a)
            f_in.append(bm.verts.new(c + rot @ Vector((ca * r_inner, -hd, sa * r_inner))))
            f_out.append(bm.verts.new(c + rot @ Vector((ca * r_outer, -hd, sa * r_outer))))
            b_in.append(bm.verts.new(c + rot @ Vector((ca * r_inner,  hd, sa * r_inner))))
            b_out.append(bm.verts.new(c + rot @ Vector((ca * r_outer,  hd, sa * r_outer))))

        for i in range(segs):
            ni = (i + 1) % segs
            bm.faces.new((f_in[i], f_out[i], f_out[ni], f_in[ni]))
            bm.faces.new((b_out[i], b_in[i], b_in[ni], b_out[ni]))
            bm.faces.new((f_out[i], b_out[i], b_out[ni], f_out[ni]))
            bm.faces.new((b_in[i], f_in[i], f_in[ni], b_in[ni]))

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        return self._finish(obj, mat_name, subsurf_levels=0, bevel_width=bevel, bevel_segs=1)

    def add_cylinder(self, name, p0, p1, r0, r1=None, segs=10, mat_name="Frame_Gunmetal", bevel=0.004):
        if r1 is None:
            r1 = r0
        v0, v1 = Vector(p0), Vector(p1)
        delta = v1 - v0
        length = delta.length
        if length < 1e-4:
            return None

        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r0, radius2=r1, depth=length)
        mid = (v0 + v1) * 0.5
        q = Vector((0, 0, 1)).rotation_difference(delta.normalized())
        bmesh.ops.transform(bm, matrix=Matrix.Translation(mid) @ q.to_matrix().to_4x4(), verts=bm.verts)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        return self._finish(obj, mat_name, subsurf_levels=0, bevel_width=bevel, bevel_segs=1)

    def add_hydraulic_tendon(self, name, p0, p1, r_sleeve=0.052, r_rod=0.032):
        v0, v1 = Vector(p0), Vector(p1)
        mid = v0.lerp(v1, 0.54)
        self.add_cylinder(name + "_Sleeve", v0, mid, r_sleeve, r_sleeve, segs=8, mat_name="Frame_Gunmetal", bevel=0.003)
        self.add_cylinder(name + "_Collar", v0.lerp(v1, 0.50), v0.lerp(v1, 0.57), r_sleeve * 1.18, r_sleeve * 1.18, segs=8, mat_name="Armor_Secondary", bevel=0.002)
        self.add_cylinder(name + "_Rod", v0.lerp(v1, 0.45), v1, r_rod, r_rod, segs=8, mat_name="Hydraulic_Chrome", bevel=0.002)

    def add_flush_insignia(self, name, center, size_m, rot_deg):
        c = Vector(center)
        rot = Euler(tuple(math.radians(a) for a in rot_deg), 'XYZ').to_matrix()
        h = size_m * 0.5
        bm = bmesh.new()
        v_bl = bm.verts.new(c + rot @ Vector((-h, -0.002, -h)))
        v_br = bm.verts.new(c + rot @ Vector(( h, -0.002, -h)))
        v_tr = bm.verts.new(c + rot @ Vector(( h, -0.002,  h)))
        v_tl = bm.verts.new(c + rot @ Vector((-h, -0.002,  h)))
        face = bm.faces.new((v_bl, v_br, v_tr, v_tl))
        uv_layer = bm.loops.layers.uv.verify()
        for loop, uv in zip(face.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
            loop[uv_layer].uv = uv
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        return self._finish(obj, "Brand_Decal", subsurf_levels=0, bevel_width=0.0, planar_decal_uv=True)

    # -------------------------------------------------------------------------
    # 1. Blazing Hollow-Bezel Nuclear Chest Turbine (Lower/Mid Chest)
    # -------------------------------------------------------------------------
    def add_chest_turbine(self, name, center, radius=0.34, pitch_deg=-8.0):
        c = Vector(center)
        rot_deg = (pitch_deg, 0.0, 0.0)
        rot = Euler((math.radians(pitch_deg), 0.0, 0.0), 'XYZ').to_matrix()
        fwd = rot @ Vector((0, -1, 0))

        self.add_cylinder(name + "_Chamber", c - fwd * 0.14, c + fwd * 0.02, radius * 1.18, radius * 1.14, segs=18, mat_name="Frame_Gunmetal", bevel=0.005)
        self.add_cylinder(name + "_PlasmaCore", c + fwd * 0.01, c + fwd * 0.08, radius * 0.90, radius * 0.88, segs=18, mat_name="Optic_Emissive", bevel=0.002)
        self.add_hollow_ring(name + "_OuterBezel", c + fwd * 0.07, radius * 0.86, radius * 1.24, 0.14, rot_deg, "Frame_Gunmetal", segs=18, bevel=0.006)
        self.add_hollow_ring(name + "_AccentRing", c + fwd * 0.12, radius * 0.92, radius * 1.12, 0.06, rot_deg, "Armor_Secondary", segs=18, bevel=0.004)
        for i in range(8):
            ang = (i / 8.0) * math.tau
            p_in = c + rot @ Vector((math.cos(ang) * radius * 0.22, -0.10, math.sin(ang) * radius * 0.22))
            p_out = c + rot @ Vector((math.cos(ang + 0.15) * radius * 0.92, -0.10, math.sin(ang + 0.15) * radius * 0.92))
            self.add_cylinder(f"{name}_Blade_{i}", p_in, p_out, radius * 0.042, radius * 0.032, segs=6, mat_name="Frame_Gunmetal", bevel=0.001)
        self.add_cylinder(name + "_Hub", c + fwd * 0.08, c + fwd * 0.16, radius * 0.24, radius * 0.12, segs=12, mat_name="Hydraulic_Chrome", bevel=0.003)
        self.add_cylinder(name + "_HubGlow", c + fwd * 0.15, c + fwd * 0.18, radius * 0.10, radius * 0.06, segs=8, mat_name="Optic_Emissive", bevel=0.0)

    # -------------------------------------------------------------------------
    # 2. REAL RECESSED OPEN ARMORED CONN-POD COCKPIT BAY + HINGED OPEN HATCH
    #    Positioned at ~78%-88% of mech height (CockpitSeat eye level!), with
    #    100% unobstructed forward panoramic view (-Y -> Unity +Z) from inside!
    # -------------------------------------------------------------------------
    def add_open_conn_pod_cockpit(self, name, bay_floor_z, bulk=1.0, style="hero"):
        """
        Sculpts a true recessed hollow Conn-Pod cockpit bay with:
        - Armored dark-titanium cockpit deck sill + glowing threshold strip
        - Left & right armored side bulkheads (x = +/- 0.56*b, leaving wide 1.0m+ panoramic front opening!)
        - Overhead peripheral canopy roll-cage ribs framing left/right upper corners
        - Hinged OPEN armored Conn-Pod canopy hatch + fighter-jet helmet visor propped upward at ~55 deg
          on twin mirror-chrome hydraulic lift struts!
        """
        b = bulk
        bay_h = 0.72 * b
        bay_mid_z = bay_floor_z + bay_h * 0.48
        bay_top_z = bay_floor_z + bay_h

        # 1. Recessed cockpit bay floor sill + glowing entry threshold bar (below pilot sightline)
        self.add_stealth_plate(
            name + "_BayFloor",
            (0, -0.22 * b, bay_floor_z),
            0.96 * b, 0.56 * b, 0.06 * b, (90, 0, 0), "Frame_Gunmetal", thickness=0.07 * b, subsurf=0,
        )
        self.add_cylinder(
            name + "_ThresholdGlow",
            Vector((-0.44 * b, -0.50 * b, bay_floor_z + 0.03 * b)),
            Vector(( 0.44 * b, -0.50 * b, bay_floor_z + 0.03 * b)),
            0.032 * b, 0.032 * b, segs=8, mat_name="Optic_Emissive", bevel=0.0,
        )

        # 2. Rear armored cockpit seat-back bulkhead (behind pilot at y = +0.26*b)
        self.add_stealth_plate(
            name + "_RearBulkhead",
            (0, 0.28 * b, bay_mid_z + 0.04 * b),
            0.92 * b, bay_h * 1.05, 0.08 * b, (10, 0, 0), "Frame_Gunmetal", thickness=0.09 * b, subsurf=0,
        )

        # 3. Left & right armored cockpit side bulkheads + overhead roll-cage struts (ZERO obstruction at center!)
        for sx in (-1, 1):
            # Inner dark bulkhead wall
            self.add_stealth_plate(
                f"{name}_SideBulkhead_{sx}",
                (sx * 0.54 * b, -0.06 * b, bay_mid_z),
                0.66 * b, bay_h * 0.96, 0.08 * b, (0, sx * -10, sx * 90), "Frame_Gunmetal", thickness=0.07 * b, subsurf=0,
            )
            # Outer high sweeping trapezius collar armor sheathing the cockpit bulkhead
            self.add_stealth_plate(
                f"{name}_CollarCowl_{sx}",
                (sx * 0.68 * b, -0.04 * b, bay_mid_z + 0.08 * b),
                0.76 * b, bay_h * 1.12, 0.14 * b, (0, sx * -16, sx * 90), "Armor_Primary", thickness=0.075 * b, taper_top=0.80,
            )
            # Peripheral A-pillar roll-cage canopy rib framing the open cockpit entrance
            p_bot = Vector((sx * 0.48 * b, -0.46 * b, bay_floor_z + 0.04 * b))
            p_top = Vector((sx * 0.44 * b, -0.22 * b, bay_top_z + 0.06 * b))
            self.add_cylinder(f"{name}_RollCageRib_{sx}", p_bot, p_top, 0.044 * b, 0.038 * b, segs=8, mat_name="Frame_Gunmetal", bevel=0.003)
            # Glowing cockpit interior status strip along inner bulkhead
            self.add_cylinder(
                f"{name}_InteriorStrip_{sx}",
                Vector((sx * 0.48 * b, -0.34 * b, bay_floor_z + 0.16 * b)),
                Vector((sx * 0.48 * b, -0.34 * b, bay_floor_z + 0.46 * b)),
                0.020 * b, 0.020 * b, segs=6, mat_name="Optic_Emissive", bevel=0.0,
            )
            # Twin mirror-chrome hydraulic lift struts propping the open canopy hatch upward!
            self.add_hydraulic_tendon(
                f"{name}_HatchStrut_{sx}",
                Vector((sx * 0.42 * b, -0.14 * b, bay_mid_z + 0.10 * b)),
                Vector((sx * 0.36 * b, -0.44 * b, bay_top_z + 0.34 * b)),
                r_sleeve=0.036 * b,
                r_rod=0.022 * b,
            )

        # 4. HINGED OPEN ARMORED CANOPY HATCH + SCULPTED CONN-POD HELMET CROWN
        #    Hinged upward at bay_top_z (+0.34*b above pilot sightline!) so it crowns the Jaeger
        #    heroically from outside AND forms an authentic open canopy visor hood overhead from inside!
        hatch_c = Vector((0, -0.18 * b, bay_top_z + 0.34 * b))
        w_mul = 0.92 if style == "aero" else (1.18 if style == "heavy" else 1.02)

        # Propped-open armored canopy hood slab angled upward at +38 deg
        self.add_stealth_plate(
            name + "_OpenHatchHood",
            hatch_c + Vector((0, -0.14 * b, 0.04 * b)),
            0.86 * b * w_mul, 0.64 * b, 0.16 * b, (-52, 0, 0), "Armor_Primary", thickness=0.065 * b, taper_top=0.78,
        )
        # Sculpted fighter-jet Conn-Pod helmet crown & dorsal crest integrated onto the open canopy roof
        crown_secs = [
            self.stealth_ring(hatch_c + Vector((0,  0.14 * b, -0.08 * b)), 0.38 * b * w_mul, 0.42 * b, crest_front=0.26),
            self.stealth_ring(hatch_c + Vector((0,  0.04 * b,  0.14 * b)), 0.34 * b * w_mul, 0.40 * b, crest_front=0.28),
            self.stealth_ring(hatch_c + Vector((0,  0.14 * b,  0.30 * b)), 0.18 * b * w_mul, 0.24 * b, crest_front=0.22),
        ]
        self.add_stealth_loft(name + "_ConnPodCrown", crown_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.010)
        # Dorsal aero fin crest
        crest_secs = [
            self.stealth_ring(hatch_c + Vector((0,  0.02 * b, 0.24 * b)), 0.05 * b, 0.28 * b, crest_front=0.35),
            self.stealth_ring(hatch_c + Vector((0,  0.22 * b, 0.46 * b)), 0.025 * b, 0.20 * b, crest_front=0.35),
        ]
        self.add_stealth_loft(name + "_HelmCrest", crest_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.95, bevel=0.006)
        # Glowing Conn-Pod wraparound visor strip along the propped-open canopy front rim!
        self.add_stealth_plate(
            name + "_CanopyVisor",
            hatch_c + Vector((0, -0.36 * b, 0.14 * b)),
            0.66 * b * w_mul, 0.16 * b, 0.16 * b, (-24, 0, 0), "Optic_Emissive", thickness=0.04 * b, subsurf=1, bevel=0.004,
        )
        # Armored brow lip overhanging the visor
        self.add_stealth_plate(
            name + "_CanopyBrow",
            hatch_c + Vector((0, -0.34 * b, 0.25 * b)),
            0.68 * b * w_mul, 0.12 * b, 0.15 * b, (-32, 0, 0), "Armor_Secondary", thickness=0.04 * b, v_chevron_drop=0.04 * b,
        )

        if style == "aero":
            for sx in (-1, 1):
                self.add_cylinder(
                    f"{name}_Antenna_{sx}",
                    hatch_c + Vector((sx * 0.30 * b, 0.08 * b, 0.18 * b)),
                    hatch_c + Vector((sx * 0.48 * b, 0.52 * b, 0.66 * b)),
                    0.028 * b, 0.008 * b, segs=6, mat_name="Hydraulic_Chrome", bevel=0.0,
                )

    # -------------------------------------------------------------------------
    # 3. Heavy Dense Pacific Rim Jaeger Legs + Flush Wraparound Hip Skirts
    # -------------------------------------------------------------------------
    def add_jaeger_leg(self, side_sign, hip_x, hip_z, bulk=1.0):
        sx = side_sign
        tag = "R" if sx > 0 else "L"
        b = bulk * 1.14  # Beefier, movie-grade leg armor mass at 10.5-13.0m!

        hip   = Vector((hip_x, 0.02, hip_z))
        knee  = Vector((hip_x + sx * 0.08, -0.14, hip_z * 0.54))
        ankle = Vector((hip_x + sx * 0.18,  0.04, 0.38))
        foot_yaw = sx * -10.0

        # 1. Thick mechanical hip actuator + FLUSH wraparound armored hip skirts (ZERO floating gap!)
        self.add_cylinder(f"HipAxle_{tag}", Vector((0, 0.02, hip_z)), hip + Vector((sx * 0.14 * b, 0, 0)), 0.22 * b, 0.22 * b, segs=12, mat_name="Frame_Gunmetal")
        # Flush front hip-skirt armor plate seated tightly against pelvis & thigh
        self.add_stealth_plate(
            f"HipTassetFront_{tag}",
            hip + Vector((sx * -0.04 * b, -0.30 * b, 0.02)),
            0.52 * b, 0.62, 0.12 * b, (-10, sx * -8, sx * -10), "Armor_Primary", thickness=0.065 * b, taper_top=0.90,
        )
        # Flush outer hip-skirt armor wrapping snugly over outer thigh top (NO air gap!)
        self.add_stealth_plate(
            f"HipTassetSide_{tag}",
            hip + Vector((sx * 0.26 * b, -0.02, 0.04)),
            0.66 * b, 0.68, 0.14 * b, (0, sx * -12, sx * 90), "Armor_Secondary", thickness=0.065 * b, taper_top=0.86,
        )

        # 2. Heavy stealth-creased quadriceps thigh armor + layered outer flank shield
        self.add_cylinder(f"Femur_{tag}", hip, knee, 0.17 * b, 0.15 * b, segs=10, mat_name="Frame_Gunmetal")
        th_secs = [
            self.stealth_ring(knee + Vector((0, -0.02, 0.14)), 0.25 * b, 0.27 * b, crest_front=0.28),
            self.stealth_ring(knee.lerp(hip, 0.48) + Vector((sx * 0.02 * b, -0.05, 0)), 0.36 * b, 0.38 * b, crest_front=0.30),
            self.stealth_ring(knee.lerp(hip, 0.88) + Vector((sx * 0.02 * b, -0.02, 0)), 0.38 * b, 0.39 * b, crest_front=0.24),
        ]
        self.add_stealth_loft(f"ThighArmor_{tag}", th_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.014)

        self.add_stealth_plate(
            f"ThighFlank_{tag}",
            knee.lerp(hip, 0.52) + Vector((sx * 0.32 * b, -0.02, 0.02)),
            0.52 * b, 0.88, 0.12 * b, (0, sx * -8, sx * 90), "Armor_Secondary", thickness=0.055 * b, taper_top=0.84,
        )

        # 3. Heavy mechanical knee actuator drum + overlapping angular knee-blade + twin side pistons
        self.add_cylinder(f"KneeDrum_{tag}", knee + Vector((-0.28 * b, 0, 0)), knee + Vector((0.28 * b, 0, 0)), 0.21 * b, 0.21 * b, segs=12, mat_name="Frame_Gunmetal")
        self.add_stealth_plate(
            f"KneeBlade_{tag}",
            knee + Vector((0, -0.28 * b, 0.08)),
            0.46 * b, 0.66, 0.18 * b, (-14, 0, foot_yaw), "Armor_Secondary", thickness=0.065 * b, taper_top=0.74, v_chevron_drop=0.06,
        )
        self.add_cylinder(
            f"KneeGlow_{tag}",
            knee + Vector((sx * 0.26 * b, 0, 0)),
            knee + Vector((sx * 0.31 * b, 0, 0)),
            0.09 * b, 0.08 * b, segs=10, mat_name="Optic_Emissive", bevel=0.002,
        )

        # 4. Heavy tapered calf/shin greave + front bolted shin plate + twin rear chrome Achilles tendons
        self.add_cylinder(f"Tibia_{tag}", knee, ankle, 0.15 * b, 0.13 * b, segs=10, mat_name="Frame_Gunmetal")
        shin_secs = [
            self.stealth_ring(ankle + Vector((0, -0.02, 0.12)), 0.21 * b, 0.25 * b, crest_front=0.28),
            self.stealth_ring(ankle.lerp(knee, 0.50) + Vector((0, -0.04, 0)), 0.30 * b, 0.34 * b, crest_front=0.34),
            self.stealth_ring(knee + Vector((0, -0.04, -0.10)), 0.27 * b, 0.30 * b, crest_front=0.30),
        ]
        self.add_stealth_loft(f"ShinArmor_{tag}", shin_secs, "Armor_Primary", subsurf=1, ridge_crease=0.94, bevel=0.014)

        for p_off in (-0.11, 0.11):
            self.add_hydraulic_tendon(
                f"CalfTendon_{tag}_{int(p_off*100)}",
                ankle + Vector((p_off * b, 0.24 * b, 0.04)),
                knee + Vector((p_off * b, 0.26 * b, -0.14)),
                r_sleeve=0.054 * b,
                r_rod=0.032 * b,
            )

        # 5. Wide Multi-Segment Mechanical Jaeger Boot (grounded flat at Z=0.000)
        foot_rot = Euler((0.0, 0.0, math.radians(foot_yaw)), 'XYZ').to_matrix()
        self.add_cylinder(f"AnkleDrum_{tag}", ankle + foot_rot @ Vector((-0.24 * b, 0, 0)), ankle + foot_rot @ Vector((0.24 * b, 0, 0)), 0.16 * b, 0.16 * b, segs=12, mat_name="Frame_Gunmetal")
        self.add_stealth_plate(f"AnkleCuff_{tag}", ankle + foot_rot @ Vector((0, -0.24 * b, 0.02)), 0.42 * b, 0.30, 0.12 * b, (18, 0, foot_yaw), "Armor_Secondary", thickness=0.055 * b)
        sole_secs = [
            self.stealth_ring(ankle + foot_rot @ Vector((0, -0.04 * b, -0.38)), 0.34 * b, 0.48 * b, crest_front=0.14, rot_deg=(0, 0, foot_yaw)),
            self.stealth_ring(ankle + foot_rot @ Vector((0, -0.02 * b, -0.14)), 0.26 * b, 0.38 * b, crest_front=0.16, rot_deg=(0, 0, foot_yaw)),
        ]
        self.add_stealth_loft(f"BootChassis_{tag}", sole_secs, "Frame_Gunmetal", subsurf=0, bevel=0.012)
        for ts in (-1, 1):
            t_pos = ankle + foot_rot @ Vector((ts * 0.20 * b, -0.46 * b, -0.26))
            toe_secs = [
                self.stealth_ring(t_pos + Vector((0, 0, -0.12)), 0.16 * b, 0.32 * b, crest_front=0.22, rot_deg=(0, 0, foot_yaw + ts * -10)),
                self.stealth_ring(t_pos + Vector((0, 0.06 * b, 0.06)), 0.12 * b, 0.24 * b, crest_front=0.24, rot_deg=(0, 0, foot_yaw + ts * -10)),
            ]
            self.add_stealth_loft(f"ToeClaw_{tag}_{ts}", toe_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.010)
        heel_pos = ankle + foot_rot @ Vector((0, 0.42 * b, -0.26))
        heel_secs = [
            self.stealth_ring(heel_pos + Vector((0, 0, -0.12)), 0.24 * b, 0.28 * b, crest_front=0.12, rot_deg=(0, 0, foot_yaw)),
            self.stealth_ring(heel_pos + Vector((0, -0.04 * b, 0.04)), 0.18 * b, 0.22 * b, crest_front=0.12, rot_deg=(0, 0, foot_yaw)),
        ]
        self.add_stealth_loft(f"HeelSpur_{tag}", heel_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.90, bevel=0.010)
        self.add_hydraulic_tendon(
            f"AnklePiston_{tag}",
            ankle + foot_rot @ Vector((0, -0.16 * b, 0.34)),
            ankle + foot_rot @ Vector((0, -0.36 * b, -0.18)),
            r_sleeve=0.044 * b,
            r_rod=0.026 * b,
        )

    # -------------------------------------------------------------------------
    # 4. Dense Armored Torso + Bundled Waist Hydraulics + Split Pectorals
    # -------------------------------------------------------------------------
    def add_jaeger_torso(self, hip_x, hip_z, chest_z, bay_floor_z, bulk=1.0, turbine_r=0.34):
        b = bulk
        waist_z = (hip_z + chest_z) * 0.50

        # Broad sculpted pelvis & armored codpiece (zero gap to hips!)
        pelv_secs = [
            self.stealth_ring((0, -0.04, hip_z - 0.30), 0.28 * b, 0.28 * b, crest_front=0.28),
            self.stealth_ring((0, -0.06, hip_z + 0.04), 0.68 * b, 0.42 * b, crest_front=0.24),
            self.stealth_ring((0,  0.00, hip_z + 0.32), 0.62 * b, 0.40 * b, crest_front=0.18),
        ]
        self.add_stealth_loft("PelvisArmor", pelv_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.92, bevel=0.012)

        # Thick armored titanium waist/abdomen block + 3 wide interlocking V-chevron plates + flank armor!
        waist_secs = [
            self.stealth_ring((0, 0.04, hip_z + 0.24), 0.58 * b, 0.40 * b, crest_front=0.14),
            self.stealth_ring((0, 0.02, waist_z + 0.06), 0.68 * b, 0.46 * b, crest_front=0.14),
            self.stealth_ring((0, 0.00, chest_z - 0.14), 0.96 * b, 0.56 * b, crest_front=0.14),
            self.stealth_ring((0, 0.06, bay_floor_z + 0.06), 1.06 * b, 0.58 * b, crest_front=0.12),
        ]
        self.add_stealth_loft("DenseTorsoCore", waist_secs, "Frame_Gunmetal", subsurf=1, ridge_crease=0.88, bevel=0.012)

        # 3 wide overlapping V-chevron abdominal armor plates
        for i in range(3):
            az = hip_z + 0.36 + i * ((chest_z - hip_z - 0.52) / 2.3)
            aw = (0.76 + i * 0.09) * b
            self.add_stealth_plate(
                f"AbChevron_{i}",
                (0, -0.40 * b - i * 0.02 * b, az),
                aw, 0.24, 0.18 * b, (-8, 0, 0), "Armor_Secondary", thickness=0.055 * b, v_chevron_drop=0.10 * b,
            )

        # Bundled twin oblique chrome hydraulic pistons + armored waist flank shields on both sides
        for sx in (-1, 1):
            for dy in (-0.16, 0.08):
                self.add_hydraulic_tendon(
                    f"ObliqueBundle_{sx}_{int(dy*100)}",
                    (sx * 0.56 * b, dy * b, hip_z + 0.22),
                    (sx * 0.72 * b, dy * b, chest_z - 0.08),
                    r_sleeve=0.058 * b,
                    r_rod=0.036 * b,
                )
            self.add_stealth_plate(
                f"WaistFlankArmor_{sx}",
                (sx * 0.68 * b, -0.02 * b, waist_z + 0.06),
                0.56 * b, 0.64, 0.12 * b, (0, sx * -14, sx * 90), "Armor_Primary", thickness=0.055 * b,
            )

        # Broad split sculpted pectoral armor plates framing the mid-chest turbine
        for sx in (-1, 1):
            self.add_stealth_plate(
                f"PectoralArmor_{sx}",
                (sx * 0.66 * b, -0.52 * b, chest_z + 0.06),
                0.88 * b, 0.88, 0.22 * b, (-14, sx * -16, sx * -18), "Armor_Primary", thickness=0.075 * b, taper_top=0.88,
            )
            self.add_stealth_plate(
                f"RibArmor_{sx}",
                (sx * 0.72 * b, -0.34 * b, chest_z - 0.34),
                0.62 * b, 0.46, 0.14 * b, (10, sx * -18, sx * -26), "Armor_Secondary", thickness=0.06 * b,
            )

        # Blazing Circular Nuclear Chest Turbine centered cleanly BELOW the open Conn-Pod cockpit bay!
        self.add_chest_turbine("NuclearChestTurbine", (0, -0.60 * b, chest_z + 0.02), radius=turbine_r * b, pitch_deg=-8.0)

        # Heavy dorsal reactor pack + twin angled exhaust thruster bells (sits cleanly behind cockpit)
        back_secs = [
            self.stealth_ring((0, 0.58 * b, chest_z - 0.26), 0.60 * b, 0.30 * b, crest_back=0.25),
            self.stealth_ring((0, 0.68 * b, chest_z + 0.26), 0.78 * b, 0.38 * b, crest_back=0.25),
            self.stealth_ring((0, 0.62 * b, bay_floor_z + 0.52), 0.64 * b, 0.32 * b, crest_back=0.22),
        ]
        self.add_stealth_loft("DorsalPack", back_secs, "Armor_Primary", subsurf=1, ridge_crease=0.90, bevel=0.012)
        for sx in (-1, 1):
            t_orig = Vector((sx * 0.46 * b, 0.78 * b, chest_z + 0.16))
            t_dir = Vector((sx * 0.14, 0.85, -0.50)).normalized()
            self.add_cylinder(f"BackThruster_{sx}", t_orig, t_orig + t_dir * 0.48 * b, 0.16 * b, 0.28 * b, segs=12, mat_name="Frame_Gunmetal")
            self.add_cylinder(f"BackThrusterGlow_{sx}", t_orig + t_dir * 0.26 * b, t_orig + t_dir * 0.46 * b, 0.12 * b, 0.19 * b, segs=10, mat_name="Optic_Emissive", bevel=0.0)

    # -------------------------------------------------------------------------
    # 5. Interlocking Shoulder Cowls + Clavicle Pistons + Heavy Arms & Hands
    # -------------------------------------------------------------------------
    def add_jaeger_arm(self, side_sign, shoulder_pos, bulk=1.0, pauldron_style="hero", add_hand=True, insignia=False):
        sx = side_sign
        tag = "R" if sx > 0 else "L"
        b = bulk * 1.08

        sh = Vector(shoulder_pos)
        el = sh + Vector((sx * 0.18 * b,  0.08 * b, -0.96))
        wr = el + Vector((sx * -0.05 * b, -0.56 * b, -0.68))

        # Thick armored shoulder housing + diagonal clavicle chrome hydraulic pistons bridging torso -> shoulder (ZERO thin stick peg!)
        sh_box_secs = [
            self.stealth_ring(sh + Vector((sx * -0.22 * b, 0, -0.22 * b)), 0.34 * b, 0.34 * b, crest_front=0.18),
            self.stealth_ring(sh + Vector((sx * -0.18 * b, 0,  0.22 * b)), 0.36 * b, 0.36 * b, crest_front=0.18),
        ]
        self.add_stealth_loft(f"ShoulderHousing_{tag}", sh_box_secs, "Frame_Gunmetal", subsurf=0, bevel=0.012)
        self.add_hydraulic_tendon(
            f"ClaviclePiston_{tag}",
            sh + Vector((sx * -0.46 * b, -0.26 * b, 0.18 * b)),
            sh + Vector((sx *  0.06 * b, -0.24 * b, 0.28 * b)),
            r_sleeve=0.055 * b,
            r_rod=0.034 * b,
        )

        # Interlocking 2-tier deltoid-trapezius shoulder cowl seated TIGHTLY over the joint (ZERO air gap!)
        p_w = 0.92 * b if pauldron_style == "heavy" else (0.72 * b if pauldron_style == "aero" else 0.82 * b)
        p_h = 1.04 * b if pauldron_style == "heavy" else (0.76 * b if pauldron_style == "aero" else 0.88 * b)
        self.add_stealth_plate(
            f"PauldronOuter_{tag}",
            sh + Vector((sx * 0.16 * b, 0.0, 0.04 * b)),
            p_w, p_h, 0.20 * b, (0, sx * -18, sx * 90), "Armor_Primary", thickness=0.07 * b, taper_top=0.78,
        )
        self.add_stealth_plate(
            f"PauldronCrown_{tag}",
            sh + Vector((sx * -0.04 * b, 0.0, 0.34 * b)),
            p_w * 1.02, p_h * 0.62, 0.18 * b, (0, sx * -58, sx * 90), "Armor_Secondary", thickness=0.06 * b, taper_top=0.76,
        )
        if insignia:
            self.add_flush_insignia(
                f"ShoulderInsignia_{tag}",
                sh + Vector((sx * 0.34 * b, -0.02 * b, 0.02 * b)),
                0.24,
                (0, sx * 18, sx * 90),
            )

        # Beefy stealth-creased bicep armor + chrome tricep piston + mechanical elbow collar
        self.add_cylinder(f"Humerus_{tag}", sh, el, 0.15 * b, 0.14 * b, segs=10, mat_name="Frame_Gunmetal")
        bi_secs = [
            self.stealth_ring(el + Vector((0, 0, 0.14)), 0.19 * b, 0.21 * b, crest_front=0.26),
            self.stealth_ring(sh.lerp(el, 0.52), 0.27 * b, 0.29 * b, crest_front=0.28),
            self.stealth_ring(sh + Vector((0, 0, -0.14)), 0.24 * b, 0.26 * b, crest_front=0.22),
        ]
        self.add_stealth_loft(f"BicepArmor_{tag}", bi_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.012)
        self.add_hydraulic_tendon(f"TricepTendon_{tag}", sh + Vector((0, 0.20 * b, -0.14)), el + Vector((0, 0.18 * b, 0.10)), r_sleeve=0.048 * b, r_rod=0.028 * b)

        self.add_cylinder(f"ElbowDrum_{tag}", el + Vector((-0.22 * b, 0, 0)), el + Vector((0.22 * b, 0, 0)), 0.18 * b, 0.18 * b, segs=12, mat_name="Frame_Gunmetal")
        self.add_cylinder(f"Radius_{tag}", el, wr, 0.13 * b, 0.11 * b, segs=10, mat_name="Frame_Gunmetal")

        f_dir = (wr - el).normalized()
        q_arm = Vector((0, 0, -1)).rotation_difference(f_dir)
        arm_euler = tuple(math.degrees(a) for a in q_arm.to_euler('XYZ'))

        fa_secs = [
            self.stealth_ring(el.lerp(wr, 0.10), 0.24 * b, 0.26 * b, crest_front=0.28, rot_deg=arm_euler),
            self.stealth_ring(el.lerp(wr, 0.52), 0.28 * b, 0.30 * b, crest_front=0.30, rot_deg=arm_euler),
            self.stealth_ring(el.lerp(wr, 0.94), 0.20 * b, 0.22 * b, crest_front=0.26, rot_deg=arm_euler),
        ]
        self.add_stealth_loft(f"Gauntlet_{tag}", fa_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.012)

        if add_hand:
            palm = wr + f_dir * (0.14 * b)
            self.add_stealth_plate(f"PalmArmor_{tag}", palm, 0.24 * b, 0.26 * b, 0.06 * b, arm_euler, "Armor_Secondary", thickness=0.08 * b)
            for fi in range(4):
                u = (fi - 1.5) * 0.060 * b
                knuckle = palm + Vector((u * 0.4, -0.10 * b, -0.10 * b))
                mid_f = knuckle + Vector((sx * -0.02 * b, -0.09 * b, -0.12 * b))
                tip_f = mid_f + Vector((sx * -0.06 * b,  0.04 * b, -0.08 * b))
                self.add_cylinder(f"Finger1_{tag}_{fi}", knuckle, mid_f, 0.030 * b, 0.026 * b, segs=6, mat_name="Hydraulic_Chrome", bevel=0.002)
                self.add_cylinder(f"Finger2_{tag}_{fi}", mid_f, tip_f, 0.025 * b, 0.020 * b, segs=6, mat_name="Frame_Gunmetal", bevel=0.002)
            th0 = palm + Vector((sx * -0.12 * b, -0.06 * b, -0.02 * b))
            th1 = th0 + Vector((sx * -0.04 * b, -0.11 * b, -0.10 * b))
            self.add_cylinder(f"Thumb_{tag}", th0, th1, 0.034 * b, 0.026 * b, segs=6, mat_name="Hydraulic_Chrome", bevel=0.002)

        return sh, el, wr, f_dir

    def finalize_and_export(self, target_height, out_path):
        bpy.ops.object.select_all(action='DESELECT')
        for obj in self.parts:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = self.parts[0]
        bpy.ops.object.join()

        root = bpy.context.view_layer.objects.active
        root.name = self.name
        root.data.name = self.name + "_Mesh"

        existing = [m.name for m in root.data.materials if m]
        for mname in MATERIAL_NAMES:
            if mname not in existing:
                root.data.materials.append(self.mats[mname])

        bpy.context.view_layer.update()

        coords = [root.matrix_world @ v.co for v in root.data.vertices]
        min_z = min(c.z for c in coords)
        max_z = max(c.z for c in coords)
        scale_f = target_height / max(0.001, max_z - min_z)

        bm = bmesh.new()
        bm.from_mesh(root.data)
        for v in bm.verts:
            v.co = Vector((v.co.x * scale_f, v.co.y * scale_f, (v.co.z - min_z) * scale_f))
        bm.to_mesh(root.data)
        bm.free()

        root.location = (0.0, 0.0, 0.0)
        root.rotation_euler = (0.0, 0.0, 0.0)
        root.scale = (1.0, 1.0, 1.0)
        bpy.context.view_layer.update()

        tri_mod = root.modifiers.new(name="TriangulateNgons", type='TRIANGULATE')
        tri_mod.min_vertices = 5
        tri_mod.keep_custom_normals = True
        bpy.ops.object.select_all(action='DESELECT')
        root.select_set(True)
        bpy.context.view_layer.objects.active = root
        bpy.ops.object.modifier_apply(modifier=tri_mod.name)

        root.data.calc_loop_triangles()
        tri_count = len(root.data.loop_triangles)
        f_coords = [v.co for v in root.data.vertices]
        f_min_z = min(c.z for c in f_coords)
        f_max_z = max(c.z for c in f_coords)
        f_w = max(c.x for c in f_coords) - min(c.x for c in f_coords)
        f_d = max(c.y for c in f_coords) - min(c.y for c in f_coords)
        slots = [m.name for m in root.data.materials if m]

        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        bpy.ops.export_scene.fbx(
            filepath=out_path,
            use_selection=True,
            global_scale=1.0,
            apply_unit_scale=True,
            apply_scale_options='FBX_SCALE_UNITS',
            axis_forward='-Z',
            axis_up='Y',
            bake_space_transform=True,
            object_types={'MESH'},
            use_mesh_modifiers=True,
            mesh_smooth_type='FACE',
            use_tspace=True,
            add_leaf_bones=False,
            bake_anim=False,
            path_mode='AUTO',
        )

        print(
            f"[build_mechs] EXPORTED {os.path.basename(out_path)} | "
            f"tris={tri_count} | height={f_max_z - f_min_z:.3f}m (Z={f_min_z:.3f}..{f_max_z:.3f}) | "
            f"W={f_w:.2f}m D={f_d:.2f}m | slots={slots}"
        )
        return tri_count, f_max_z - f_min_z


# =============================================================================
# 1. Mech_Light_Strider (5.4m) — Saber Athena Sleek Aero-Jaeger + Open Cockpit
# =============================================================================
def build_light_strider(mats):
    jb = JaegerBuilder("Mech_Light_Strider", mats)

    jb.add_jaeger_leg(-1, -0.52, 2.86, bulk=0.86)
    jb.add_jaeger_leg( 1,  0.52, 2.86, bulk=0.86)
    jb.add_jaeger_torso(0.52, 2.86, 4.10, 4.54, bulk=0.86, turbine_r=0.29)
    jb.add_open_conn_pod_cockpit("StriderPod", 4.54, bulk=0.86, style="aero")

    # Swept twin dorsal Saber Athena aero wing-fins
    for sx in (-1, 1):
        fin_secs = [
            jb.stealth_ring((sx * 0.44, 0.58, 4.46), 0.05, 0.34, crest_front=0.30),
            jb.stealth_ring((sx * 0.98, 0.94, 5.26), 0.035, 0.28, crest_front=0.30),
            jb.stealth_ring((sx * 1.28, 1.20, 5.66), 0.015, 0.10, crest_front=0.30),
        ]
        jb.add_stealth_loft(f"AeroWingFin_{sx}", fin_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.95, bevel=0.008)

    # Tightly-integrated arms (ZERO peg gap!) + glowing forearm Chain-Blades + pulse blasters
    for sx in (-1, 1):
        sh, el, wr, f_dir = jb.add_jaeger_arm(sx, (sx * 0.94, 0.0, 4.38), bulk=0.84, pauldron_style="aero", add_hand=True, insignia=(sx > 0))
        b0 = el.lerp(wr, 0.45) + Vector((sx * 0.24, -0.04, 0.0))
        b1 = wr + f_dir * 0.98 + Vector((sx * 0.14, -0.18, 0.0))
        b_mid = b0.lerp(b1, 0.52) + Vector((sx * 0.05, -0.06, 0.0))
        blade_secs = [
            jb.stealth_ring(b0, 0.03, 0.12, crest_front=0.40),
            jb.stealth_ring(b_mid, 0.025, 0.16, crest_front=0.40),
            jb.stealth_ring(b1, 0.01, 0.03, crest_front=0.40),
        ]
        jb.add_stealth_loft(f"ChainBlade_{sx}", blade_secs, "Optic_Emissive", subsurf=1, ridge_crease=0.95, bevel=0.004)
        jb.add_cylinder(f"PulseBlaster_{sx}", wr + Vector((sx * 0.08, -0.04, 0.08)), wr + f_dir * 0.48 + Vector((sx * 0.08, -0.08, 0.08)), 0.038, 0.032, segs=8, mat_name="Hydraulic_Chrome")

    return jb.finalize_and_export(5.40, os.path.join(OUT_DIR, "Mech_Light_Strider.fbx"))


# =============================================================================
# 2. Mech_Medium_Vanguard (6.0m) — Gipsy Danger Mark-5 Jaeger + Open Cockpit
# =============================================================================
def build_medium_vanguard(mats):
    jb = JaegerBuilder("Mech_Medium_Vanguard", mats)

    jb.add_jaeger_leg(-1, -0.60, 3.16, bulk=1.02)
    jb.add_jaeger_leg( 1,  0.60, 3.16, bulk=1.02)
    jb.add_jaeger_torso(0.60, 3.16, 4.54, 5.04, bulk=1.02, turbine_r=0.38)
    jb.add_open_conn_pod_cockpit("VanguardPod", 5.04, bulk=1.02, style="hero")

    # Flush-integrated twin shoulder micro-missile bays flanking the open cockpit collar
    for sx in (-1, 1):
        jb.add_stealth_plate(
            f"ShoulderBay_{sx}",
            (sx * 0.86, -0.28, 5.08),
            0.44, 0.28, 0.10, (-22, sx * -14, sx * -12), "Armor_Secondary", thickness=0.055,
        )
        for mi in (-1, 0, 1):
            mc = Vector((sx * (0.86 + mi * 0.10), -0.38, 5.08))
            jb.add_cylinder(f"MicroCell_{sx}_{mi}", mc + Vector((0, 0.06, 0)), mc + Vector((0, -0.06, 0)), 0.036, 0.030, segs=8, mat_name="Optic_Emissive", bevel=0.0)

    # Tightly-integrated arms (ZERO peg gap!) — left = 5-fingered hand, right = I-19 Plasmacaster
    jb.add_jaeger_arm(-1, (-1.10, 0.0, 4.82), bulk=1.02, pauldron_style="hero", add_hand=True, insignia=False)
    sh_r, el_r, wr_r, f_dir_r = jb.add_jaeger_arm(1, (1.10, 0.0, 4.82), bulk=1.02, pauldron_style="hero", add_hand=False, insignia=True)

    q_r = Vector((0, 0, -1)).rotation_difference(f_dir_r)
    rot_r = tuple(math.degrees(a) for a in q_r.to_euler('XYZ'))
    pc_secs = [
        jb.stealth_ring(wr_r - f_dir_r * 0.12, 0.24, 0.26, crest_front=0.26, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.44, 0.28, 0.30, crest_front=0.28, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.98, 0.20, 0.22, crest_front=0.26, rot_deg=rot_r),
    ]
    jb.add_stealth_loft("PlasmacasterCowl", pc_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.92, bevel=0.012)
    for ci, dist in enumerate((0.36, 0.64, 0.92)):
        jb.add_cylinder(
            f"PlasmaCoil_{ci}",
            wr_r + f_dir_r * (dist - 0.04),
            wr_r + f_dir_r * (dist + 0.04),
            0.24 - ci * 0.02, 0.24 - ci * 0.02, segs=12, mat_name="Optic_Emissive", bevel=0.002,
        )
    jb.add_cylinder("PlasmaBarrelCore", wr_r + f_dir_r * 0.50, wr_r + f_dir_r * 1.14, 0.11, 0.09, segs=12, mat_name="Hydraulic_Chrome", bevel=0.004)

    return jb.finalize_and_export(6.00, os.path.join(OUT_DIR, "Mech_Medium_Vanguard.fbx"))


# =============================================================================
# 3. Mech_Heavy_Colossus (6.5m) — Cherno Alpha / Striker Heavy + Open Cockpit
# =============================================================================
def build_heavy_colossus(mats):
    jb = JaegerBuilder("Mech_Heavy_Colossus", mats)

    jb.add_jaeger_leg(-1, -0.70, 3.36, bulk=1.22)
    jb.add_jaeger_leg( 1,  0.70, 3.36, bulk=1.22)
    jb.add_jaeger_torso(0.70, 3.36, 4.90, 5.44, bulk=1.22, turbine_r=0.40)
    jb.add_open_conn_pod_cockpit("ColossusPod", 5.44, bulk=1.22, style="heavy")

    # Massive overlapping stealth shoulder cowls flanking the open cockpit bay
    for sx in (-1, 1):
        jb.add_stealth_plate(
            f"HeavyTrapCowl_{sx}",
            (sx * 1.04, -0.02, 5.76),
            0.82, 0.78, 0.22, (-18, sx * -24, sx * -16), "Armor_Secondary", thickness=0.08, taper_top=0.78,
        )

    # Tightly-integrated heavy left arm + contoured stealth aerodynamic riot buckler
    sh_l, el_l, wr_l, f_dir_l = jb.add_jaeger_arm(-1, (-1.34, 0.0, 5.20), bulk=1.22, pauldron_style="heavy", add_hand=True, insignia=False)
    sh_pos = el_l.lerp(wr_l, 0.56) + Vector((-0.44, -0.22, 0.04))
    jb.add_stealth_plate("ColossusBuckler", sh_pos, 1.14, 1.96, 0.28, (-6, 0, 34), "Armor_Primary", thickness=0.08, taper_top=0.86)
    jb.add_stealth_plate("ColossusBucklerTrim", sh_pos + Vector((-0.09, -0.10, 0.0)), 0.82, 1.44, 0.24, (-6, 0, 34), "Armor_Secondary", thickness=0.055, taper_top=0.84)
    jb.add_stealth_plate("ColossusBucklerGlow", sh_pos + Vector((-0.14, -0.16, 0.36)), 0.68, 0.12, 0.20, (-6, 0, 34), "Optic_Emissive", thickness=0.035, bevel=0.004)

    # Tightly-integrated heavy right arm + sleek shrouded 6-barrel forearm rotary cannon
    sh_r, el_r, wr_r, f_dir_r = jb.add_jaeger_arm(1, (1.34, 0.0, 5.20), bulk=1.22, pauldron_style="heavy", add_hand=False, insignia=True)
    q_r = Vector((0, 0, -1)).rotation_difference(f_dir_r)
    rot_r = tuple(math.degrees(a) for a in q_r.to_euler('XYZ'))
    rot_m = q_r.to_matrix()

    shroud_secs = [
        jb.stealth_ring(wr_r - f_dir_r * 0.16, 0.30, 0.32, crest_front=0.26, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.44, 0.34, 0.36, crest_front=0.28, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.90, 0.28, 0.30, crest_front=0.26, rot_deg=rot_r),
    ]
    jb.add_stealth_loft("RotaryShroud", shroud_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.92, bevel=0.012)

    for bi in range(6):
        a = (bi / 6.0) * math.tau
        radial = rot_m @ Vector((math.cos(a) * 0.145, math.sin(a) * 0.145, 0.0))
        jb.add_cylinder(
            f"RotaryBarrel_{bi}",
            wr_r + f_dir_r * 0.56 + radial,
            wr_r + f_dir_r * 1.90 + radial,
            0.044, 0.040, segs=8, mat_name="Hydraulic_Chrome", bevel=0.002,
        )
    jb.add_cylinder("RotaryCoreGlow", wr_r + f_dir_r * 0.60, wr_r + f_dir_r * 1.68, 0.068, 0.068, segs=10, mat_name="Optic_Emissive", bevel=0.0)
    jb.add_cylinder("RotaryClamp1", wr_r + f_dir_r * 1.18, wr_r + f_dir_r * 1.28, 0.22, 0.22, segs=12, mat_name="Frame_Gunmetal", bevel=0.005)
    jb.add_cylinder("RotaryClamp2", wr_r + f_dir_r * 1.72, wr_r + f_dir_r * 1.82, 0.22, 0.22, segs=12, mat_name="Frame_Gunmetal", bevel=0.005)

    return jb.finalize_and_export(6.50, os.path.join(OUT_DIR, "Mech_Heavy_Colossus.fbx"))


# =============================================================================
# 4. Mech_Sniper_Phantom (5.6m) — Stealth Recon Railgun Jaeger + Open Cockpit
# =============================================================================
def build_sniper_phantom(mats):
    jb = JaegerBuilder("Mech_Sniper_Phantom", mats)

    # Tall, razor-sleek recon-sniper proportions
    jb.add_jaeger_leg(-1, -0.54, 3.00, bulk=0.88)
    jb.add_jaeger_leg( 1,  0.54, 3.00, bulk=0.88)
    jb.add_jaeger_torso(0.54, 3.00, 4.28, 4.74, bulk=0.88, turbine_r=0.30)
    jb.add_open_conn_pod_cockpit("PhantomPod", 4.74, bulk=0.88, style="aero")

    # Swept stealth aero wing-shrouds + glowing dorsal optical-cloak emitter pods
    for sx in (-1, 1):
        shroud_secs = [
            jb.stealth_ring((sx * 0.46, 0.56, 4.56), 0.06, 0.36, crest_front=0.35),
            jb.stealth_ring((sx * 1.18, 1.06, 5.10), 0.04, 0.42, crest_front=0.35),
            jb.stealth_ring((sx * 1.68, 1.48, 5.56), 0.02, 0.16, crest_front=0.35),
        ]
        jb.add_stealth_loft(f"StealthWingShroud_{sx}", shroud_secs, "Armor_Primary", subsurf=1, ridge_crease=0.95, bevel=0.008)
        # Glowing optical-cloak emitter strip along wing leading edge
        jb.add_cylinder(
            f"CloakEmitter_{sx}",
            Vector((sx * 0.56, 0.48, 4.72)),
            Vector((sx * 1.42, 1.24, 5.44)),
            0.036, 0.022, segs=8, mat_name="Optic_Emissive", bevel=0.0,
        )

    # Dorsal stealth cloak spine fin
    jb.add_stealth_plate("CloakSpineFin", (0, 0.92, 4.92), 0.18, 1.08, 0.14, (24, 0, 0), "Armor_Secondary", thickness=0.06)

    # Left arm: 5-fingered hand + forearm laser target-designator pod
    sh_l, el_l, wr_l, f_dir_l = jb.add_jaeger_arm(-1, (-0.98, 0.0, 4.56), bulk=0.86, pauldron_style="aero", add_hand=True, insignia=False)
    jb.add_cylinder("TargetDesignator", el_l.lerp(wr_l, 0.45) + Vector((-0.24, -0.06, 0.04)), wr_l + f_dir_l * 0.38 + Vector((-0.20, -0.10, 0.04)), 0.055, 0.042, segs=8, mat_name="Frame_Gunmetal")
    jb.add_cylinder("TargetLens", wr_l + f_dir_l * 0.36 + Vector((-0.20, -0.10, 0.04)), wr_l + f_dir_l * 0.44 + Vector((-0.20, -0.10, 0.04)), 0.036, 0.030, segs=8, mat_name="Optic_Emissive", bevel=0.0)

    # Right arm: Colossal Long-Barrel Electromagnetic Railgun (signature Phantom weapon!)
    sh_r, el_r, wr_r, f_dir_r = jb.add_jaeger_arm(1, (0.98, 0.0, 4.56), bulk=0.86, pauldron_style="aero", add_hand=False, insignia=True)
    q_r = Vector((0, 0, -1)).rotation_difference(f_dir_r)
    rot_r = tuple(math.degrees(a) for a in q_r.to_euler('XYZ'))
    rot_m = q_r.to_matrix()

    # Sleek armored railgun breech receiver
    rg_secs = [
        jb.stealth_ring(wr_r - f_dir_r * 0.24, 0.20, 0.24, crest_front=0.28, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.42, 0.22, 0.28, crest_front=0.30, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.88, 0.16, 0.20, crest_front=0.28, rot_deg=rot_r),
    ]
    jb.add_stealth_loft("RailgunReceiver", rg_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.94, bevel=0.010)

    # Twin long parallel electromagnetic accelerator rails (~2.4m reach!)
    for side_off in (-0.095, 0.095):
        off_v = rot_m @ Vector((side_off, 0.0, 0.0))
        rail_secs = [
            jb.stealth_ring(wr_r + f_dir_r * 0.62 + off_v, 0.048, 0.095, crest_front=0.25, rot_deg=rot_r),
            jb.stealth_ring(wr_r + f_dir_r * 2.38 + off_v, 0.032, 0.068, crest_front=0.25, rot_deg=rot_r),
        ]
        jb.add_stealth_loft(f"RailBlade_{int(side_off*100)}", rail_secs, "Hydraulic_Chrome", subsurf=0, bevel=0.004)

    # Glowing central plasma accelerator core channel running full barrel length
    jb.add_cylinder("RailgunPlasmaCore", wr_r + f_dir_r * 0.56, wr_r + f_dir_r * 2.32, 0.042, 0.032, segs=8, mat_name="Optic_Emissive", bevel=0.0)
    # Top sniper targeting scope + 2 rail stabilizer collars
    scope_off = rot_m @ Vector((0.0, -0.22, 0.0))
    jb.add_cylinder("RailgunScope", wr_r + f_dir_r * 0.18 + scope_off, wr_r + f_dir_r * 0.92 + scope_off, 0.056, 0.066, segs=10, mat_name="Frame_Gunmetal")
    jb.add_cylinder("RailgunScopeLens", wr_r + f_dir_r * 0.90 + scope_off, wr_r + f_dir_r * 0.96 + scope_off, 0.050, 0.048, segs=10, mat_name="Optic_Emissive", bevel=0.0)
    for ci, dist in enumerate((1.22, 1.92)):
        jb.add_cylinder(f"RailCollar_{ci}", wr_r + f_dir_r * (dist - 0.04), wr_r + f_dir_r * (dist + 0.04), 0.14, 0.14, segs=10, mat_name="Frame_Gunmetal", bevel=0.004)

    return jb.finalize_and_export(5.60, os.path.join(OUT_DIR, "Mech_Sniper_Phantom.fbx"))


# =============================================================================
# 5. Mech_Support_AegisPrime (6.2m) — Guardian Shield-Dome & Repair Beam Jaeger
# =============================================================================
def build_support_aegis_prime(mats):
    jb = JaegerBuilder("Mech_Support_AegisPrime", mats)

    # Broad, noble guardian proportions
    jb.add_jaeger_leg(-1, -0.64, 3.24, bulk=1.12)
    jb.add_jaeger_leg( 1,  0.64, 3.24, bulk=1.12)
    jb.add_jaeger_torso(0.64, 3.24, 4.70, 5.22, bulk=1.12, turbine_r=0.40)
    jb.add_open_conn_pod_cockpit("AegisPod", 5.22, bulk=1.12, style="hero")

    # Signature Twin Towering Shoulder Energy Dome Shield Emitters!
    for sx in (-1, 1):
        pylon_base = Vector((sx * 0.98, 0.08, 5.34))
        pylon_top  = Vector((sx * 1.24, 0.02, 6.26))
        # Armored shield-emitter pylon rising cleanly above each shoulder
        p_secs = [
            jb.stealth_ring(pylon_base, 0.24, 0.30, crest_front=0.22),
            jb.stealth_ring(pylon_base.lerp(pylon_top, 0.55), 0.20, 0.26, crest_front=0.24),
            jb.stealth_ring(pylon_top, 0.26, 0.26, crest_front=0.20),
        ]
        jb.add_stealth_loft(f"ShieldPylon_{sx}", p_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.92, bevel=0.010)
        # Hollow concentric emitter projector rings + blazing plasma shield orb!
        jb.add_hollow_ring(f"DomeEmitterRing_{sx}", pylon_top + Vector((0, -0.14, 0.08)), 0.16, 0.28, 0.12, (-18, sx * -16, 0), "Frame_Gunmetal", segs=16, bevel=0.005)
        jb.add_cylinder(
            f"DomeEmitterCore_{sx}",
            pylon_top + Vector((0, -0.06, 0.08)),
            pylon_top + Vector((0, -0.24, 0.14)),
            0.15, 0.11, segs=12, mat_name="Optic_Emissive", bevel=0.002,
        )

    # Left arm: Articulated 5-fingered hand + sleek curved Aegis Forearm Barrier Emitter
    sh_l, el_l, wr_l, f_dir_l = jb.add_jaeger_arm(-1, (-1.22, 0.0, 5.02), bulk=1.10, pauldron_style="heavy", add_hand=True, insignia=False)
    sh_pos = el_l.lerp(wr_l, 0.55) + Vector((-0.38, -0.18, 0.04))
    jb.add_stealth_plate("AegisBarrierFrame", sh_pos, 0.96, 1.56, 0.26, (-6, 0, 32), "Armor_Secondary", thickness=0.065, taper_top=0.86)
    jb.add_stealth_plate("AegisBarrierGlow", sh_pos + Vector((-0.10, -0.12, 0.0)), 0.68, 1.18, 0.22, (-6, 0, 32), "Optic_Emissive", thickness=0.03, bevel=0.004)

    # Right arm: Forearm Ally Repair Beam Caster (twin chrome emitter prongs + glowing projector core!)
    sh_r, el_r, wr_r, f_dir_r = jb.add_jaeger_arm(1, (1.22, 0.0, 5.02), bulk=1.10, pauldron_style="heavy", add_hand=False, insignia=True)
    q_r = Vector((0, 0, -1)).rotation_difference(f_dir_r)
    rot_r = tuple(math.degrees(a) for a in q_r.to_euler('XYZ'))
    rot_m = q_r.to_matrix()

    rc_secs = [
        jb.stealth_ring(wr_r - f_dir_r * 0.14, 0.26, 0.28, crest_front=0.26, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.42, 0.30, 0.32, crest_front=0.28, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.78, 0.24, 0.26, crest_front=0.26, rot_deg=rot_r),
    ]
    jb.add_stealth_loft("RepairCasterHousing", rc_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.012)
    # 3 radial chrome focusing prongs surrounding a glowing central repair-beam projector core
    for pi in range(3):
        a = (pi / 3.0) * math.tau + 0.52
        rad = rot_m @ Vector((math.cos(a) * 0.18, math.sin(a) * 0.18, 0.0))
        rad_tip = rot_m @ Vector((math.cos(a) * 0.12, math.sin(a) * 0.12, 0.0))
        jb.add_cylinder(f"RepairProng_{pi}", wr_r + f_dir_r * 0.64 + rad, wr_r + f_dir_r * 1.28 + rad_tip, 0.048, 0.028, segs=8, mat_name="Hydraulic_Chrome", bevel=0.003)
    jb.add_cylinder("RepairCoreBeam", wr_r + f_dir_r * 0.58, wr_r + f_dir_r * 1.16, 0.11, 0.085, segs=12, mat_name="Optic_Emissive", bevel=0.002)

    return jb.finalize_and_export(6.20, os.path.join(OUT_DIR, "Mech_Support_AegisPrime.fbx"))


# =============================================================================
# 6. Mech_TriArm_TyphoonX (5.8m) — Crimson Typhoon TRIPLE-ARM Plasma Saw Jaeger
# =============================================================================
def build_triarm_typhoon_x(mats):
    jb = JaegerBuilder("Mech_TriArm_TyphoonX", mats)

    # Agile predatory Crimson Typhoon proportions
    jb.add_jaeger_leg(-1, -0.58, 3.06, bulk=0.96)
    jb.add_jaeger_leg( 1,  0.58, 3.06, bulk=0.96)
    jb.add_jaeger_torso(0.58, 3.06, 4.40, 4.90, bulk=0.96, turbine_r=0.38)
    jb.add_open_conn_pod_cockpit("TyphoonPod", 4.90, bulk=0.96, style="aero")

    # Triple-ring nuclear chest turbine accent rings!
    jb.add_hollow_ring("TriRingOuter", (0, -0.70, 4.42), 0.41, 0.46, 0.05, (-8, 0, 0), "Optic_Emissive", segs=18, bevel=0.002)

    def add_rotary_plasma_saw(prefix, wr_pos, arm_dir):
        """Builds an unmistakable glowing rotary Plasma Saw-Blade mounted on a right forearm."""
        q_a = Vector((0, 0, -1)).rotation_difference(arm_dir)
        rot_m = q_a.to_matrix()
        saw_c = wr_pos + arm_dir * 0.46
        # Armored saw-guard cuff
        jb.add_cylinder(prefix + "_SawCuff", wr_pos, wr_pos + arm_dir * 0.28, 0.19, 0.22, segs=10, mat_name="Armor_Secondary", bevel=0.006)
        # Spinning chrome central saw rotor hub
        jb.add_cylinder(prefix + "_SawHub", saw_c - rot_m @ Vector((0.08, 0, 0)), saw_c + rot_m @ Vector((0.08, 0, 0)), 0.22, 0.22, segs=14, mat_name="Hydraulic_Chrome", bevel=0.004)
        # Glowing outer plasma saw-ring
        jb.add_cylinder(prefix + "_SawDisc", saw_c - rot_m @ Vector((0.035, 0, 0)), saw_c + rot_m @ Vector((0.035, 0, 0)), 0.46, 0.46, segs=16, mat_name="Optic_Emissive", bevel=0.002)
        # 8 serrated glowing plasma saw-teeth around perimeter
        for ti in range(8):
            a = (ti / 8.0) * math.tau
            p0 = saw_c + rot_m @ Vector((0.0, math.cos(a) * 0.40, math.sin(a) * 0.40))
            p1 = saw_c + rot_m @ Vector((0.0, math.cos(a + 0.14) * 0.58, math.sin(a + 0.14) * 0.58))
            jb.add_cylinder(f"{prefix}_Tooth_{ti}", p0, p1, 0.055, 0.015, segs=6, mat_name="Optic_Emissive", bevel=0.0)

    # UPPER RIGHT ARM (Arm #1) + Rotary Plasma Saw-Blade!
    sh_r1, el_r1, wr_r1, dir_r1 = jb.add_jaeger_arm(1, (1.12, -0.04, 4.92), bulk=0.92, pauldron_style="hero", add_hand=False, insignia=True)
    add_rotary_plasma_saw("UpperSaw", wr_r1, dir_r1)

    # LOWER RIGHT ARM (Arm #2 — iconic Crimson Typhoon dual right-arm rig!) + Second Rotary Plasma Saw-Blade!
    sh_r2 = Vector((1.06, -0.14, 4.02))
    el_r2 = sh_r2 + Vector((0.28, -0.06, -0.78))
    wr_r2 = el_r2 + Vector((-0.04, -0.62, -0.44))
    dir_r2 = (wr_r2 - el_r2).normalized()
    q_r2 = Vector((0, 0, -1)).rotation_difference(dir_r2)
    euler_r2 = tuple(math.degrees(a) for a in q_r2.to_euler('XYZ'))

    # Secondary sub-shoulder housing & armored upper/lower arm segments
    jb.add_cylinder("SubShoulderSocket", Vector((0.72, -0.12, 4.02)), sh_r2, 0.22, 0.20, segs=10, mat_name="Frame_Gunmetal")
    jb.add_stealth_plate("SubShoulderGuard", sh_r2 + Vector((0.18, -0.04, 0.06)), 0.52, 0.54, 0.14, (0, -20, 90), "Armor_Secondary", thickness=0.05)
    jb.add_cylinder("LowerRightHumerus", sh_r2, el_r2, 0.13, 0.12, segs=10, mat_name="Frame_Gunmetal")
    jb.add_hydraulic_tendon("LowerRightPiston", sh_r2 + Vector((0, 0.16, -0.08)), el_r2 + Vector((0, 0.14, 0.08)), r_sleeve=0.042, r_rod=0.026)
    jb.add_cylinder("LowerRightElbow", el_r2 + Vector((-0.18, 0, 0)), el_r2 + Vector((0.18, 0, 0)), 0.15, 0.15, segs=10, mat_name="Frame_Gunmetal")
    fa2_secs = [
        jb.stealth_ring(el_r2.lerp(wr_r2, 0.12), 0.18, 0.20, crest_front=0.28, rot_deg=euler_r2),
        jb.stealth_ring(el_r2.lerp(wr_r2, 0.55), 0.22, 0.24, crest_front=0.30, rot_deg=euler_r2),
        jb.stealth_ring(el_r2.lerp(wr_r2, 0.94), 0.16, 0.18, crest_front=0.26, rot_deg=euler_r2),
    ]
    jb.add_stealth_loft("LowerRightGauntlet", fa2_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.010)
    add_rotary_plasma_saw("LowerSaw", wr_r2, dir_r2)

    # HEAVY LEFT ARM (Arm #3): Oversized Integrated Plasma Cannon Arm!
    sh_l, el_l, wr_l, dir_l = jb.add_jaeger_arm(-1, (-1.12, 0.0, 4.78), bulk=1.08, pauldron_style="heavy", add_hand=False, insignia=False)
    q_l = Vector((0, 0, -1)).rotation_difference(dir_l)
    rot_l = tuple(math.degrees(a) for a in q_l.to_euler('XYZ'))

    pc_secs = [
        jb.stealth_ring(wr_l - dir_l * 0.18, 0.28, 0.30, crest_front=0.26, rot_deg=rot_l),
        jb.stealth_ring(wr_l + dir_l * 0.48, 0.34, 0.36, crest_front=0.28, rot_deg=rot_l),
        jb.stealth_ring(wr_l + dir_l * 1.12, 0.24, 0.26, crest_front=0.26, rot_deg=rot_l),
    ]
    jb.add_stealth_loft("TyphoonPlasmaCannon", pc_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.92, bevel=0.012)
    for ci, dist in enumerate((0.40, 0.72, 1.04)):
        jb.add_cylinder(
            f"TyphoonCoil_{ci}",
            wr_l + dir_l * (dist - 0.05),
            wr_l + dir_l * (dist + 0.05),
            0.29 - ci * 0.025, 0.29 - ci * 0.025, segs=12, mat_name="Optic_Emissive", bevel=0.002,
        )
    jb.add_cylinder("TyphoonMuzzleCore", wr_l + dir_l * 0.56, wr_l + dir_l * 1.32, 0.13, 0.10, segs=12, mat_name="Hydraulic_Chrome", bevel=0.004)

    return jb.finalize_and_export(5.80, os.path.join(OUT_DIR, "Mech_TriArm_TyphoonX.fbx"))


def main():
    specialists_only = "--specialists-only" in sys.argv
    log_path = os.path.join(PROJECT_ROOT, "Blender", "models", "build_mechs.log")
    with open(log_path, "w", encoding="utf-8") as log_f:
        old_out, old_err = sys.stdout, sys.stderr
        sys.stdout = log_f
        sys.stderr = log_f
        try:
            os.makedirs(OUT_DIR, exist_ok=True)
            if not specialists_only:
                reset_scene()
                build_light_strider(create_materials())

                reset_scene()
                build_medium_vanguard(create_materials())

                reset_scene()
                build_heavy_colossus(create_materials())

            reset_scene()
            build_sniper_phantom(create_materials())

            reset_scene()
            build_support_aegis_prime(create_materials())

            reset_scene()
            build_triarm_typhoon_x(create_materials())

            print("[build_mechs] EXPORT COMPLETED SUCCESSFULLY.")
        except Exception:
            import traceback
            traceback.print_exc()
        finally:
            log_f.flush()
            sys.stdout, sys.stderr = old_out, old_err


if __name__ == "__main__":
    main()
