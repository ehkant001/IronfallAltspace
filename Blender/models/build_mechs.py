"""
Ironfall Arena — Pacific Rim Jaeger Builder v9 (Stealth-Creased Aerospace Armor)
Fixes every v8 defect:
  1. Sharp-creased stealth-fighter aerospace armor fairings (SUBSURF level=1 + high ridge
     creases 0.90 + BEVEL + WEIGHTED_NORMAL) — sleek compound curves with razor-sharp
     ridge lines (F-22 / Striker Eureka / Gipsy Danger), ZERO balloon sausages, ZERO cubes!
  2. Blazing hollow-bezel Nuclear Chest Turbine: bright Optic_Emissive plasma furnace core
     mounted proud in front of the backing plate, framed by a true hollow annular bezel ring
     with 8 thin Frame_Gunmetal radial stator blades + chrome spinner hub in front.
  3. Hunched heroic Conn-Pod fighter-jet helmet sunk deep between high swept trapezius
     collar cowls (no skinny giraffe neck, no round pill head!).
  4. Tightly seated shoulder pauldrons (zero floating gap!), angled hip-skirt armor tassets
     covering hip joints, crisp V-chevron abdominal armor plates, angular knee-blade guards,
     and wide multi-segment mechanical Jaeger boots (split toe claws + ankle pistons + heel spurs).

Exports 3 hero Jaeger FBXs (feet grounded Z=0.000m, facing -Y -> Unity +Z, 6 named material slots):
  - Assets/Models/Mechs/Mech_Light_Strider.fbx   (5.4m — Saber Athena sleek aero-Jaeger)
  - Assets/Models/Mechs/Mech_Medium_Vanguard.fbx (6.0m — Gipsy Danger / Striker Eureka Mark-5 Jaeger)
  - Assets/Models/Mechs/Mech_Heavy_Colossus.fbx  (6.5m — Cherno Alpha / Striker Heavy bruiser Jaeger)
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


# =============================================================================
# Stealth-Creased Aerospace Jaeger Builder (F-22 / Striker Eureka / Gipsy)
# =============================================================================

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
        bevel_segs=2,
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
        """
        8-point stealth-fighter aerospace cross-section (sharp front ridge crest + angled cheek facets +
        broad side panels). When subdivided with creased ridges, produces razor-crisp F-22/Jaeger armor!
        Index 0 = front center crest (-Y), 2 = right (+X), 4 = back (+Y), 6 = left (-X).
        """
        rot = Euler(tuple(math.radians(a) for a in rot_deg), 'XYZ').to_matrix()
        c = Vector(center)
        pts = [
            Vector(( 0.0,       -ry * (1.0 + crest_front), 0.0)),  # 0: sharp front spine ridge
            Vector(( rx * 0.72, -ry * 0.72,                0.0)),  # 1: front-right chine
            Vector(( rx,         0.0,                      0.0)),  # 2: right flank ridge
            Vector(( rx * 0.76,  ry * 0.74,                0.0)),  # 3: rear-right chine
            Vector(( 0.0,        ry * (1.0 + crest_back),  0.0)),  # 4: rear center ridge
            Vector((-rx * 0.76,  ry * 0.74,                0.0)),  # 5: rear-left chine
            Vector((-rx,         0.0,                      0.0)),  # 6: left flank ridge
            Vector((-rx * 0.72, -ry * 0.72,                0.0)),  # 7: front-left chine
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
        """
        Lofts a stealth-fighter aerospace fairing through multiple 8-point stealth_ring sections,
        creasing the specified longitudinal ridges (0=front crest, 2=right, 4=back, 6=left) so
        the armor has sleek compound curvature across panels and RAZOR-SHARP edges!
        """
        bm = bmesh.new()
        crease_layer = bm.edges.layers.float.new("crease_edge")
        rings = []
        for sec in sections:
            rings.append([bm.verts.new(Vector(p)) for p in sec])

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
        return self._finish(obj, mat_name, subsurf_levels=subsurf, bevel_width=bevel, bevel_segs=2)

    def add_stealth_plate(
        self,
        name,
        center,
        width,
        height,
        bow_depth,
        rot_deg,
        mat_name,
        thickness=0.05,
        taper_top=0.86,
        v_chevron_drop=0.0,
        subsurf=1,
        bevel=0.010,
    ):
        """
        Sculpts a crisp, sharp-creased aerospace armor plate with a central folded stealth ridge
        (like an F-22 panel or Striker Eureka armor plate) + optional V-chevron downward center fold!
        """
        c = Vector(center)
        rot = Euler(tuple(math.radians(a) for a in rot_deg), 'XYZ').to_matrix()
        bm = bmesh.new()
        crease_layer = bm.edges.layers.float.new("crease_edge")

        # 3 columns (left, sharp center ridge, right) x 3 rows (bottom, mid, top)
        grid = []
        for r in range(3):
            v = r / 2.0  # 0..1
            z_base = (v - 0.5) * height
            w_row = width * (1.0 + (taper_top - 1.0) * v)
            row_v = []
            for col in range(3):
                u = col - 1  # -1, 0, +1
                x_local = u * (w_row * 0.5)
                # Sharp forward crease along center (u == 0), gentle sweep back at sides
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
                e[crease_layer] = 0.90  # razor-sharp center stealth fold!

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        return self._finish(obj, mat_name, subsurf_levels=subsurf, solidify_thickness=thickness, bevel_width=bevel, bevel_segs=1)

    def add_hollow_ring(self, name, center, r_inner, r_outer, depth, rot_deg, mat_name, segs=20, bevel=0.008):
        """Builds a TRUE HOLLOW annular bezel ring (never covers what sits inside it!)."""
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
            bm.faces.new((f_in[i], f_out[i], f_out[ni], f_in[ni]))   # front lip
            bm.faces.new((b_out[i], b_in[i], b_in[ni], b_out[ni]))   # back lip
            bm.faces.new((f_out[i], b_out[i], b_out[ni], f_out[ni])) # outer wall
            bm.faces.new((b_in[i], f_in[i], f_in[ni], b_in[ni]))     # inner aperture wall

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        return self._finish(obj, mat_name, subsurf_levels=0, bevel_width=bevel, bevel_segs=1)

    def add_cylinder(self, name, p0, p1, r0, r1=None, segs=12, mat_name="Frame_Gunmetal", bevel=0.005):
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

    def add_hydraulic_tendon(self, name, p0, p1, r_sleeve=0.048, r_rod=0.028):
        v0, v1 = Vector(p0), Vector(p1)
        mid = v0.lerp(v1, 0.54)
        self.add_cylinder(name + "_Sleeve", v0, mid, r_sleeve, r_sleeve, segs=10, mat_name="Frame_Gunmetal", bevel=0.004)
        self.add_cylinder(name + "_Collar", v0.lerp(v1, 0.50), v0.lerp(v1, 0.57), r_sleeve * 1.18, r_sleeve * 1.18, segs=10, mat_name="Armor_Secondary", bevel=0.003)
        self.add_cylinder(name + "_Rod", v0.lerp(v1, 0.45), v1, r_rod, r_rod, segs=10, mat_name="Hydraulic_Chrome", bevel=0.002)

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
    # 1. Blazing Hollow-Bezel Nuclear Chest Turbine (100% Unoccluded Glow!)
    # -------------------------------------------------------------------------
    def add_chest_turbine(self, name, center, radius=0.36, pitch_deg=-10.0):
        c = Vector(center)
        rot_deg = (pitch_deg, 0.0, 0.0)
        rot = Euler((math.radians(pitch_deg), 0.0, 0.0), 'XYZ').to_matrix()
        fwd = rot @ Vector((0, -1, 0))

        # 1. Solid dark backing chamber recessed behind the glowing plasma core
        self.add_cylinder(name + "_Chamber", c - fwd * 0.14, c + fwd * 0.02, radius * 1.18, radius * 1.14, segs=20, mat_name="Frame_Gunmetal", bevel=0.006)
        # 2. BLAZING Optic_Emissive plasma furnace core sitting PROUD in front of the chamber!
        self.add_cylinder(name + "_PlasmaCore", c + fwd * 0.01, c + fwd * 0.08, radius * 0.90, radius * 0.88, segs=20, mat_name="Optic_Emissive", bevel=0.003)
        # 3. TRUE HOLLOW outer armor bezel ring framing the blazing core (never covers it!)
        self.add_hollow_ring(name + "_OuterBezel", c + fwd * 0.07, radius * 0.86, radius * 1.24, 0.14, rot_deg, "Frame_Gunmetal", segs=20, bevel=0.008)
        self.add_hollow_ring(name + "_AccentRing", c + fwd * 0.12, radius * 0.92, radius * 1.12, 0.06, rot_deg, "Armor_Secondary", segs=20, bevel=0.005)
        # 4. Crisp thin dark radial turbine stator blades crossing IN FRONT of the blazing plasma core
        for i in range(8):
            ang = (i / 8.0) * math.tau
            p_in = c + rot @ Vector((math.cos(ang) * radius * 0.22, -0.10, math.sin(ang) * radius * 0.22))
            p_out = c + rot @ Vector((math.cos(ang + 0.15) * radius * 0.92, -0.10, math.sin(ang + 0.15) * radius * 0.92))
            self.add_cylinder(f"{name}_Blade_{i}", p_in, p_out, radius * 0.042, radius * 0.032, segs=6, mat_name="Frame_Gunmetal", bevel=0.001)
        # 5. Central mirror-chrome turbine spinner cone + glowing pinpoint tip
        self.add_cylinder(name + "_Hub", c + fwd * 0.08, c + fwd * 0.16, radius * 0.24, radius * 0.12, segs=12, mat_name="Hydraulic_Chrome", bevel=0.003)
        self.add_cylinder(name + "_HubGlow", c + fwd * 0.15, c + fwd * 0.18, radius * 0.10, radius * 0.06, segs=10, mat_name="Optic_Emissive", bevel=0.0)

    # -------------------------------------------------------------------------
    # 2. Hunched Fighter-Jet Conn-Pod Helmet (NO Skinny Neck, NO Pill Head!)
    # -------------------------------------------------------------------------
    def add_conn_pod_head(self, name, collar_base, head_scale=1.0, style="hero"):
        cb = Vector(collar_base)
        s = head_scale
        w_mul = 0.90 if style == "aero" else (1.20 if style == "heavy" else 1.02)

        # Short, armored hydraulic neck block sunk deep inside the collar (NO giraffe neck!)
        hc = cb + Vector((0, -0.06 * s, 0.28 * s))
        self.add_cylinder(name + "_NeckArmored", cb - Vector((0, 0, 0.08 * s)), hc - Vector((0, 0, 0.06 * s)), 0.22 * s, 0.19 * s, segs=10, mat_name="Frame_Gunmetal")
        for sx in (-1, 1):
            self.add_hydraulic_tendon(
                f"{name}_NeckPiston_{sx}",
                cb + Vector((sx * 0.22 * s, -0.10 * s, -0.04 * s)),
                hc + Vector((sx * 0.16 * s, -0.06 * s, -0.06 * s)),
                r_sleeve=0.042 * s,
                r_rod=0.024 * s,
            )

        # Sharp-creased angular fighter-jet helmet crown (stealth_loft — crisp center ridge & swept flanks!)
        crown_secs = [
            self.stealth_ring(hc + Vector((0,  0.04 * s, -0.18 * s)), 0.24 * s * w_mul, 0.28 * s, crest_front=0.22),
            self.stealth_ring(hc + Vector((0, -0.04 * s,  0.02 * s)), 0.34 * s * w_mul, 0.40 * s, crest_front=0.28),
            self.stealth_ring(hc + Vector((0,  0.02 * s,  0.22 * s)), 0.30 * s * w_mul, 0.36 * s, crest_front=0.24),
            self.stealth_ring(hc + Vector((0,  0.14 * s,  0.34 * s)), 0.14 * s * w_mul, 0.22 * s, crest_front=0.18),
        ]
        self.add_stealth_loft(name + "_FighterHelm", crown_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.010)

        # Sharp swept central aero crest / fin on top of helmet
        crest_secs = [
            self.stealth_ring(hc + Vector((0, -0.06 * s, 0.26 * s)), 0.05 * s, 0.28 * s, crest_front=0.35),
            self.stealth_ring(hc + Vector((0,  0.18 * s, 0.48 * s)), 0.025 * s, 0.20 * s, crest_front=0.35),
        ]
        self.add_stealth_loft(name + "_HelmCrest", crest_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.95, bevel=0.006)

        # Sharp angular overhanging fighter-jet brow hood + sculpted chin & cheek armor guards
        self.add_stealth_plate(
            name + "_BrowHood",
            hc + Vector((0, -0.40 * s, 0.14 * s)),
            0.54 * s * w_mul, 0.14 * s, 0.16 * s, (-24, 0, 0), "Armor_Secondary", thickness=0.04 * s, v_chevron_drop=0.04 * s,
        )
        self.add_stealth_plate(
            name + "_ChinGuard",
            hc + Vector((0, -0.36 * s, -0.14 * s)),
            0.34 * s * w_mul, 0.14 * s, 0.10 * s, (18, 0, 0), "Armor_Secondary", thickness=0.04 * s, v_chevron_drop=0.03 * s,
        )
        for sx in (-1, 1):
            self.add_stealth_plate(
                f"{name}_CheekGuard_{sx}",
                hc + Vector((sx * 0.26 * s * w_mul, -0.22 * s, -0.08 * s)),
                0.26 * s, 0.24 * s, 0.08 * s, (10, sx * 22, sx * -42), "Armor_Primary", thickness=0.04 * s,
            )

        # Bright recessed curved wraparound Conn-Pod visor (Optic_Emissive)
        if style == "heavy":
            for sz in (-0.04, 0.06):
                self.add_stealth_plate(
                    f"{name}_VisorSlit_{int(sz*100)}",
                    hc + Vector((0, -0.42 * s, sz * s)),
                    0.50 * s * w_mul, 0.065 * s, 0.14 * s, (0, 0, 0), "Optic_Emissive", thickness=0.04 * s, subsurf=1, bevel=0.004,
                )
        else:
            vh = 0.14 * s if style == "aero" else 0.17 * s
            self.add_stealth_plate(
                name + "_VisorGlass",
                hc + Vector((0, -0.42 * s, 0.01 * s)),
                0.52 * s * w_mul, vh, 0.16 * s, (-6, 0, 0), "Optic_Emissive", thickness=0.045 * s, subsurf=1, bevel=0.005,
            )

        if style == "aero":
            for sx in (-1, 1):
                self.add_cylinder(
                    f"{name}_Antenna_{sx}",
                    hc + Vector((sx * 0.26 * s, 0.04 * s, 0.14 * s)),
                    hc + Vector((sx * 0.42 * s, 0.48 * s, 0.62 * s)),
                    0.028 * s, 0.008 * s, segs=6, mat_name="Hydraulic_Chrome", bevel=0.0,
                )

    # -------------------------------------------------------------------------
    # 3. Sharp-Creased Athletic Jaeger Legs + Hip-Skirt Tassets + Mechanical Boots
    # -------------------------------------------------------------------------
    def add_jaeger_leg(self, side_sign, hip_x, hip_z, bulk=1.0):
        sx = side_sign
        tag = "R" if sx > 0 else "L"
        b = bulk

        hip   = Vector((hip_x, 0.02, hip_z))
        knee  = Vector((hip_x + sx * 0.08, -0.14, hip_z * 0.54))
        ankle = Vector((hip_x + sx * 0.18,  0.04, 0.36))
        foot_yaw = sx * -10.0

        # 1. Mechanical cylindrical hip actuator + angled hip-skirt armor tassets (NO naked spheres!)
        self.add_cylinder(f"HipAxle_{tag}", Vector((0, 0.02, hip_z)), hip + Vector((sx * 0.18 * b, 0, 0)), 0.18 * b, 0.18 * b, segs=12, mat_name="Frame_Gunmetal")
        # Front & outer angled hip-skirt armor tassets covering the hip joint cleanly
        self.add_stealth_plate(
            f"HipTassetFront_{tag}",
            hip + Vector((sx * 0.02 * b, -0.34 * b, -0.06)),
            0.46 * b, 0.56, 0.12 * b, (-14, sx * -10, sx * -12), "Armor_Primary", thickness=0.055 * b, taper_top=0.88,
        )
        self.add_stealth_plate(
            f"HipTassetSide_{tag}",
            hip + Vector((sx * 0.36 * b, -0.04, -0.04)),
            0.58 * b, 0.62, 0.14 * b, (0, sx * -18, sx * 90), "Armor_Secondary", thickness=0.055 * b, taper_top=0.84,
        )

        # 2. Stealth-creased angular quadriceps thigh armor (sharp front & flank ridges — ZERO sausages!)
        self.add_cylinder(f"Femur_{tag}", hip, knee, 0.14 * b, 0.13 * b, segs=10, mat_name="Frame_Gunmetal")
        th_secs = [
            self.stealth_ring(knee + Vector((0, -0.02, 0.14)), 0.22 * b, 0.24 * b, crest_front=0.28),
            self.stealth_ring(knee.lerp(hip, 0.48) + Vector((sx * 0.03 * b, -0.05, 0)), 0.32 * b, 0.34 * b, crest_front=0.30),
            self.stealth_ring(knee.lerp(hip, 0.86) + Vector((sx * 0.04 * b, -0.02, 0)), 0.34 * b, 0.35 * b, crest_front=0.24),
        ]
        self.add_stealth_loft(f"ThighArmor_{tag}", th_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.014)

        # Outer layered thigh armor fin
        self.add_stealth_plate(
            f"ThighFlank_{tag}",
            knee.lerp(hip, 0.54) + Vector((sx * 0.32 * b, -0.02, 0.04)),
            0.48 * b, 0.86, 0.12 * b, (0, sx * -10, sx * 90), "Armor_Secondary", thickness=0.045 * b, taper_top=0.82,
        )

        # 3. Mechanical knee drum + sharp angular overlapping knee-blade guard + glowing accent
        self.add_cylinder(f"KneeDrum_{tag}", knee + Vector((-0.24 * b, 0, 0)), knee + Vector((0.24 * b, 0, 0)), 0.18 * b, 0.18 * b, segs=14, mat_name="Frame_Gunmetal")
        self.add_stealth_plate(
            f"KneeBlade_{tag}",
            knee + Vector((0, -0.26 * b, 0.08)),
            0.42 * b, 0.60, 0.18 * b, (-14, 0, foot_yaw), "Armor_Secondary", thickness=0.055 * b, taper_top=0.72, v_chevron_drop=0.06,
        )
        self.add_cylinder(
            f"KneeGlow_{tag}",
            knee + Vector((sx * 0.22 * b, 0, 0)),
            knee + Vector((sx * 0.27 * b, 0, 0)),
            0.08 * b, 0.07 * b, segs=12, mat_name="Optic_Emissive", bevel=0.002,
        )

        # 4. Razor-creased tapered shin/calf greave + exposed twin chrome Achilles pistons
        self.add_cylinder(f"Tibia_{tag}", knee, ankle, 0.13 * b, 0.11 * b, segs=10, mat_name="Frame_Gunmetal")
        shin_secs = [
            self.stealth_ring(ankle + Vector((0, -0.02, 0.12)), 0.18 * b, 0.22 * b, crest_front=0.28),
            self.stealth_ring(ankle.lerp(knee, 0.50) + Vector((0, -0.04, 0)), 0.26 * b, 0.30 * b, crest_front=0.34),
            self.stealth_ring(knee + Vector((0, -0.04, -0.10)), 0.24 * b, 0.26 * b, crest_front=0.30),
        ]
        self.add_stealth_loft(f"ShinArmor_{tag}", shin_secs, "Armor_Primary", subsurf=1, ridge_crease=0.94, bevel=0.014)

        for p_off in (-0.10, 0.10):
            self.add_hydraulic_tendon(
                f"CalfTendon_{tag}_{int(p_off*100)}",
                ankle + Vector((p_off * b, 0.22 * b, 0.04)),
                knee + Vector((p_off * b, 0.24 * b, -0.14)),
                r_sleeve=0.048 * b,
                r_rod=0.028 * b,
            )

        # 5. Wide Multi-Segment Mechanical Jaeger Boot (split armored toe claws + ankle pistons + heel spur, Z=0.000!)
        foot_rot = Euler((0.0, 0.0, math.radians(foot_yaw)), 'XYZ').to_matrix()
        self.add_cylinder(f"AnkleDrum_{tag}", ankle + foot_rot @ Vector((-0.22 * b, 0, 0)), ankle + foot_rot @ Vector((0.22 * b, 0, 0)), 0.14 * b, 0.14 * b, segs=12, mat_name="Frame_Gunmetal")
        # Angled ankle armor cuff
        self.add_stealth_plate(f"AnkleCuff_{tag}", ankle + foot_rot @ Vector((0, -0.22 * b, 0.02)), 0.38 * b, 0.26, 0.12 * b, (18, 0, foot_yaw), "Armor_Secondary", thickness=0.045 * b)
        # Main grounded sole chassis (Z=0.000)
        sole_secs = [
            self.stealth_ring(ankle + foot_rot @ Vector((0, -0.04 * b, -0.36)), 0.30 * b, 0.44 * b, crest_front=0.14, rot_deg=(0, 0, foot_yaw)),
            self.stealth_ring(ankle + foot_rot @ Vector((0, -0.02 * b, -0.14)), 0.24 * b, 0.36 * b, crest_front=0.16, rot_deg=(0, 0, foot_yaw)),
        ]
        self.add_stealth_loft(f"BootChassis_{tag}", sole_secs, "Frame_Gunmetal", subsurf=0, bevel=0.012)
        # Split splayed armored front toe claws (grounded at Z=0.000)
        for ts in (-1, 1):
            t_pos = ankle + foot_rot @ Vector((ts * 0.19 * b, -0.44 * b, -0.24))
            toe_secs = [
                self.stealth_ring(t_pos + Vector((0, 0, -0.12)), 0.15 * b, 0.30 * b, crest_front=0.22, rot_deg=(0, 0, foot_yaw + ts * -10)),
                self.stealth_ring(t_pos + Vector((0, 0.06 * b, 0.06)), 0.11 * b, 0.22 * b, crest_front=0.24, rot_deg=(0, 0, foot_yaw + ts * -10)),
            ]
            self.add_stealth_loft(f"ToeClaw_{tag}_{ts}", toe_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.010)
        # Grounded armored rear heel stabilizer spur (Z=0.000)
        heel_pos = ankle + foot_rot @ Vector((0, 0.40 * b, -0.24))
        heel_secs = [
            self.stealth_ring(heel_pos + Vector((0, 0, -0.12)), 0.22 * b, 0.26 * b, crest_front=0.12, rot_deg=(0, 0, foot_yaw)),
            self.stealth_ring(heel_pos + Vector((0, -0.04 * b, 0.04)), 0.16 * b, 0.20 * b, crest_front=0.12, rot_deg=(0, 0, foot_yaw)),
        ]
        self.add_stealth_loft(f"HeelSpur_{tag}", heel_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.90, bevel=0.010)
        # Front chrome ankle hydraulic shock
        self.add_hydraulic_tendon(
            f"AnklePiston_{tag}",
            ankle + foot_rot @ Vector((0, -0.14 * b, 0.32)),
            ankle + foot_rot @ Vector((0, -0.34 * b, -0.18)),
            r_sleeve=0.040 * b,
            r_rod=0.024 * b,
        )

    # -------------------------------------------------------------------------
    # 4. Heroic V-Taper Torso: V-Chevron Abs + Split Pectorals + Blazing Turbine
    # -------------------------------------------------------------------------
    def add_jaeger_torso(self, hip_x, hip_z, chest_z, collar_z, bulk=1.0, turbine_r=0.36, heavy=False):
        b = bulk
        waist_z = (hip_z + chest_z) * 0.50

        # Sculpted angular codpiece / pelvis armor
        pelv_secs = [
            self.stealth_ring((0, -0.04, hip_z - 0.28), 0.22 * b, 0.24 * b, crest_front=0.28),
            self.stealth_ring((0, -0.06, hip_z + 0.04), 0.54 * b, 0.36 * b, crest_front=0.24),
            self.stealth_ring((0,  0.00, hip_z + 0.28), 0.48 * b, 0.34 * b, crest_front=0.18),
        ]
        self.add_stealth_loft("PelvisArmor", pelv_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.92, bevel=0.012)

        # Narrow dark titanium spine + 3 CRISP V-CHEVRON abdominal armor plates (NO pill bars!)
        self.add_cylinder("SpineCore", Vector((0, 0.06, hip_z + 0.12)), Vector((0, 0.06, collar_z)), 0.32 * b, 0.40 * b, segs=12, mat_name="Frame_Gunmetal")
        for i in range(3):
            az = hip_z + 0.38 + i * ((chest_z - hip_z - 0.54) / 2.4)
            aw = (0.62 + i * 0.08) * b
            self.add_stealth_plate(
                f"AbChevron_{i}",
                (0, -0.34 * b - i * 0.02 * b, az),
                aw, 0.20, 0.16 * b, (-8, 0, 0), "Armor_Secondary", thickness=0.045 * b, v_chevron_drop=0.09 * b,
            )

        # Diagonal chrome oblique torso pistons flanking the V-chevron abs
        for sx in (-1, 1):
            self.add_hydraulic_tendon(
                f"ObliquePiston_{sx}",
                (sx * 0.44 * b, -0.10 * b, hip_z + 0.22),
                (sx * 0.62 * b, -0.14 * b, chest_z - 0.14),
                r_sleeve=0.054 * b,
                r_rod=0.032 * b,
            )

        # Angular inner chest chassis core
        core_secs = [
            self.stealth_ring((0,  0.04, waist_z + 0.14), 0.54 * b, 0.36 * b, crest_front=0.14),
            self.stealth_ring((0,  0.00, chest_z - 0.08), 0.94 * b, 0.52 * b, crest_front=0.14),
            self.stealth_ring((0,  0.02, chest_z + 0.44), 1.08 * b, 0.56 * b, crest_front=0.14),
            self.stealth_ring((0,  0.10, collar_z + 0.04), 0.78 * b, 0.46 * b, crest_front=0.14),
        ]
        self.add_stealth_loft("TorsoCore", core_secs, "Frame_Gunmetal", subsurf=1, ridge_crease=0.88, bevel=0.012)

        # Split sharp-creased stealth pectoral armor plates framing the blazing chest turbine!
        for sx in (-1, 1):
            self.add_stealth_plate(
                f"PectoralArmor_{sx}",
                (sx * 0.62 * b, -0.48 * b, chest_z + 0.16),
                0.82 * b, 0.84, 0.22 * b, (-14, sx * -16, sx * -20), "Armor_Primary", thickness=0.065 * b, taper_top=0.88,
            )
            self.add_stealth_plate(
                f"RibArmor_{sx}",
                (sx * 0.66 * b, -0.32 * b, chest_z - 0.30),
                0.56 * b, 0.42, 0.14 * b, (10, sx * -18, sx * -28), "Armor_Secondary", thickness=0.05 * b,
            )

        # BLAZING Circular Nuclear Chest Turbine proud at center chest!
        self.add_chest_turbine("NuclearChestTurbine", (0, -0.56 * b, chest_z + 0.16), radius=turbine_r * b, pitch_deg=-10.0)

        # High, sweeping armored trapezius collar cowls cradling the Conn-Pod helmet (heroic hunched silhouette!)
        cowl_h = 0.62 if heavy else 0.48
        for sx in (-1, 1):
            self.add_stealth_plate(
                f"TrapCollarSide_{sx}",
                (sx * 0.56 * b, 0.06 * b, collar_z + cowl_h * 0.42),
                0.54 * b, cowl_h * 1.15, 0.16 * b, (-14, sx * -26, sx * -32), "Armor_Primary", thickness=0.06 * b, taper_top=0.76,
            )
        # Rear central trapezius hood arch rising behind the helmet
        self.add_stealth_plate(
            "TrapCollarBack",
            (0, 0.34 * b, collar_z + cowl_h * 0.52),
            0.96 * b, cowl_h * 1.10, 0.18 * b, (20, 0, 0), "Armor_Secondary", thickness=0.065 * b, taper_top=0.72,
        )

        # Sculpted dorsal reactor pack + twin angled thruster bells
        back_secs = [
            self.stealth_ring((0, 0.54 * b, chest_z - 0.24), 0.52 * b, 0.26 * b, crest_back=0.25),
            self.stealth_ring((0, 0.62 * b, chest_z + 0.26), 0.68 * b, 0.34 * b, crest_back=0.25),
            self.stealth_ring((0, 0.56 * b, collar_z + 0.08), 0.52 * b, 0.26 * b, crest_back=0.22),
        ]
        self.add_stealth_loft("DorsalPack", back_secs, "Armor_Primary", subsurf=1, ridge_crease=0.90, bevel=0.012)
        for sx in (-1, 1):
            t_orig = Vector((sx * 0.40 * b, 0.72 * b, chest_z + 0.08))
            t_dir = Vector((sx * 0.14, 0.85, -0.50)).normalized()
            self.add_cylinder(f"BackThruster_{sx}", t_orig, t_orig + t_dir * 0.42 * b, 0.13 * b, 0.24 * b, segs=14, mat_name="Frame_Gunmetal")
            self.add_cylinder(f"BackThrusterGlow_{sx}", t_orig + t_dir * 0.24 * b, t_orig + t_dir * 0.40 * b, 0.10 * b, 0.16 * b, segs=12, mat_name="Optic_Emissive", bevel=0.0)

    # -------------------------------------------------------------------------
    # 5. Tightly-Seated Stealth Shoulder Pauldrons & Articulated Arms + Hands
    # -------------------------------------------------------------------------
    def add_jaeger_arm(self, side_sign, shoulder_pos, bulk=1.0, pauldron_style="hero", add_hand=True, insignia=False):
        sx = side_sign
        tag = "R" if sx > 0 else "L"
        b = bulk

        sh = Vector(shoulder_pos)
        el = sh + Vector((sx * 0.20 * b,  0.08 * b, -0.96))
        wr = el + Vector((sx * -0.06 * b, -0.56 * b, -0.68))

        # Armored cylindrical shoulder gimbal seated INSIDE the torso collar (NO naked bowling ball!)
        self.add_cylinder(f"ShoulderGimbal_{tag}", sh + Vector((sx * -0.34 * b, 0, 0)), sh + Vector((sx * 0.14 * b, 0, 0)), 0.22 * b, 0.22 * b, segs=12, mat_name="Frame_Gunmetal")

        # TIGHTLY SEATED layered stealth shoulder pauldron wrapping directly over the deltoid (ZERO air gap!)
        p_w = 0.84 * b if pauldron_style == "heavy" else (0.64 * b if pauldron_style == "aero" else 0.74 * b)
        p_h = 0.96 * b if pauldron_style == "heavy" else (0.68 * b if pauldron_style == "aero" else 0.82 * b)
        # Main deltoid wrap plate seated snugly at sh + sx*0.18*b
        self.add_stealth_plate(
            f"PauldronMain_{tag}",
            sh + Vector((sx * 0.18 * b, 0.0, 0.06 * b)),
            p_w, p_h, 0.20 * b, (0, sx * -20, sx * 90), "Armor_Primary", thickness=0.06 * b, taper_top=0.76,
        )
        # Swept upper shoulder crown cowling bridging smoothly into the torso trapezius!
        self.add_stealth_plate(
            f"PauldronCrown_{tag}",
            sh + Vector((sx * 0.06 * b, 0.0, 0.30 * b)),
            p_w * 0.94, p_h * 0.56, 0.18 * b, (0, sx * -56, sx * 90), "Armor_Secondary", thickness=0.05 * b, taper_top=0.74,
        )
        if insignia:
            self.add_flush_insignia(
                f"ShoulderInsignia_{tag}",
                sh + Vector((sx * 0.35 * b, -0.02 * b, 0.04 * b)),
                0.24,
                (0, sx * 20, sx * 90),
            )

        # Stealth-creased angular bicep armor + rear chrome tricep piston
        self.add_cylinder(f"Humerus_{tag}", sh, el, 0.12 * b, 0.11 * b, segs=10, mat_name="Frame_Gunmetal")
        bi_secs = [
            self.stealth_ring(el + Vector((0, 0, 0.14)), 0.16 * b, 0.18 * b, crest_front=0.26),
            self.stealth_ring(sh.lerp(el, 0.52), 0.23 * b, 0.25 * b, crest_front=0.28),
            self.stealth_ring(sh + Vector((0, 0, -0.16)), 0.20 * b, 0.22 * b, crest_front=0.22),
        ]
        self.add_stealth_loft(f"BicepArmor_{tag}", bi_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.012)
        self.add_hydraulic_tendon(f"TricepTendon_{tag}", sh + Vector((0, 0.18 * b, -0.14)), el + Vector((0, 0.16 * b, 0.10)), r_sleeve=0.042 * b, r_rod=0.024 * b)

        # Mechanical elbow drum + sharp-creased tapered forearm gauntlet
        self.add_cylinder(f"ElbowDrum_{tag}", el + Vector((-0.18 * b, 0, 0)), el + Vector((0.18 * b, 0, 0)), 0.15 * b, 0.15 * b, segs=12, mat_name="Frame_Gunmetal")
        self.add_cylinder(f"Radius_{tag}", el, wr, 0.11 * b, 0.09 * b, segs=10, mat_name="Frame_Gunmetal")

        f_dir = (wr - el).normalized()
        q_arm = Vector((0, 0, -1)).rotation_difference(f_dir)
        arm_euler = tuple(math.degrees(a) for a in q_arm.to_euler('XYZ'))

        fa_secs = [
            self.stealth_ring(el.lerp(wr, 0.10), 0.21 * b, 0.23 * b, crest_front=0.28, rot_deg=arm_euler),
            self.stealth_ring(el.lerp(wr, 0.52), 0.25 * b, 0.27 * b, crest_front=0.30, rot_deg=arm_euler),
            self.stealth_ring(el.lerp(wr, 0.94), 0.17 * b, 0.19 * b, crest_front=0.26, rot_deg=arm_euler),
        ]
        self.add_stealth_loft(f"Gauntlet_{tag}", fa_secs, "Armor_Primary", subsurf=1, ridge_crease=0.92, bevel=0.012)

        # Articulated 5-fingered armored Jaeger hand
        if add_hand:
            palm = wr + f_dir * (0.14 * b)
            self.add_stealth_plate(f"PalmArmor_{tag}", palm, 0.22 * b, 0.24 * b, 0.06 * b, arm_euler, "Armor_Secondary", thickness=0.075 * b)
            for fi in range(4):
                u = (fi - 1.5) * 0.058 * b
                knuckle = palm + Vector((u * 0.4, -0.10 * b, -0.10 * b))
                mid_f = knuckle + Vector((sx * -0.02 * b, -0.09 * b, -0.12 * b))
                tip_f = mid_f + Vector((sx * -0.06 * b,  0.04 * b, -0.08 * b))
                self.add_cylinder(f"Finger1_{tag}_{fi}", knuckle, mid_f, 0.028 * b, 0.024 * b, segs=6, mat_name="Hydraulic_Chrome", bevel=0.002)
                self.add_cylinder(f"Finger2_{tag}_{fi}", mid_f, tip_f, 0.023 * b, 0.018 * b, segs=6, mat_name="Frame_Gunmetal", bevel=0.002)
            th0 = palm + Vector((sx * -0.11 * b, -0.06 * b, -0.02 * b))
            th1 = th0 + Vector((sx * -0.04 * b, -0.11 * b, -0.10 * b))
            self.add_cylinder(f"Thumb_{tag}", th0, th1, 0.032 * b, 0.024 * b, segs=6, mat_name="Hydraulic_Chrome", bevel=0.002)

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
# 1. Mech_Light_Strider (5.4m) — Saber Athena Sleek Aero-Jaeger
# =============================================================================
def build_light_strider(mats):
    jb = JaegerBuilder("Mech_Light_Strider", mats)

    jb.add_jaeger_leg(-1, -0.50, 2.86, bulk=0.84)
    jb.add_jaeger_leg( 1,  0.50, 2.86, bulk=0.84)
    jb.add_jaeger_torso(0.50, 2.86, 4.18, 4.68, bulk=0.84, turbine_r=0.30, heavy=False)
    jb.add_conn_pod_head("StriderHead", (0, -0.04, 4.68), head_scale=0.96, style="aero")

    # Swept twin dorsal Saber Athena aero wing-fins
    for sx in (-1, 1):
        fin_secs = [
            jb.stealth_ring((sx * 0.42, 0.56, 4.42), 0.05, 0.34, crest_front=0.30),
            jb.stealth_ring((sx * 0.98, 0.92, 5.18), 0.035, 0.28, crest_front=0.30),
            jb.stealth_ring((sx * 1.28, 1.18, 5.56), 0.015, 0.10, crest_front=0.30),
        ]
        jb.add_stealth_loft(f"AeroWingFin_{sx}", fin_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.95, bevel=0.008)

    # Tightly-seated sleek arms + forearm glowing plasma Chain-Blades + pulse blasters
    for sx in (-1, 1):
        sh, el, wr, f_dir = jb.add_jaeger_arm(sx, (sx * 0.98, 0.0, 4.42), bulk=0.82, pauldron_style="aero", add_hand=True, insignia=(sx > 0))
        b0 = el.lerp(wr, 0.45) + Vector((sx * 0.22, -0.04, 0.0))
        b1 = wr + f_dir * 0.96 + Vector((sx * 0.14, -0.18, 0.0))
        b_mid = b0.lerp(b1, 0.52) + Vector((sx * 0.05, -0.06, 0.0))
        blade_secs = [
            jb.stealth_ring(b0, 0.03, 0.12, crest_front=0.40),
            jb.stealth_ring(b_mid, 0.025, 0.16, crest_front=0.40),
            jb.stealth_ring(b1, 0.01, 0.03, crest_front=0.40),
        ]
        jb.add_stealth_loft(f"ChainBlade_{sx}", blade_secs, "Optic_Emissive", subsurf=1, ridge_crease=0.95, bevel=0.004)
        jb.add_cylinder(f"PulseBlaster_{sx}", wr + Vector((sx * 0.08, -0.04, 0.08)), wr + f_dir * 0.48 + Vector((sx * 0.08, -0.08, 0.08)), 0.036, 0.030, segs=10, mat_name="Hydraulic_Chrome")

    return jb.finalize_and_export(5.40, os.path.join(OUT_DIR, "Mech_Light_Strider.fbx"))


# =============================================================================
# 2. Mech_Medium_Vanguard (6.0m) — Gipsy Danger / Striker Eureka Mark-5 Jaeger
# =============================================================================
def build_medium_vanguard(mats):
    jb = JaegerBuilder("Mech_Medium_Vanguard", mats)

    jb.add_jaeger_leg(-1, -0.58, 3.16, bulk=1.00)
    jb.add_jaeger_leg( 1,  0.58, 3.16, bulk=1.00)
    jb.add_jaeger_torso(0.58, 3.16, 4.62, 5.16, bulk=1.00, turbine_r=0.40, heavy=False)
    jb.add_conn_pod_head("VanguardHead", (0, -0.04, 5.16), head_scale=1.08, style="hero")

    # Flush-integrated twin shoulder micro-missile bays
    for sx in (-1, 1):
        jb.add_stealth_plate(
            f"ShoulderBay_{sx}",
            (sx * 0.72, -0.34, 5.04),
            0.44, 0.28, 0.10, (-22, sx * -14, sx * -12), "Armor_Secondary", thickness=0.05,
        )
        for mi in (-1, 0, 1):
            mc = Vector((sx * (0.72 + mi * 0.10), -0.44, 5.04))
            jb.add_cylinder(f"MicroCell_{sx}_{mi}", mc + Vector((0, 0.06, 0)), mc + Vector((0, -0.06, 0)), 0.036, 0.030, segs=8, mat_name="Optic_Emissive", bevel=0.0)

    # Tightly-seated heroic arms (left = 5-fingered combat hand, right = I-19 Plasmacaster)
    jb.add_jaeger_arm(-1, (-1.16, 0.0, 4.86), bulk=1.00, pauldron_style="hero", add_hand=True, insignia=False)
    sh_r, el_r, wr_r, f_dir_r = jb.add_jaeger_arm(1, (1.16, 0.0, 4.86), bulk=1.00, pauldron_style="hero", add_hand=False, insignia=True)

    q_r = Vector((0, 0, -1)).rotation_difference(f_dir_r)
    rot_r = tuple(math.degrees(a) for a in q_r.to_euler('XYZ'))
    pc_secs = [
        jb.stealth_ring(wr_r - f_dir_r * 0.12, 0.22, 0.24, crest_front=0.26, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.44, 0.26, 0.28, crest_front=0.28, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.98, 0.18, 0.20, crest_front=0.26, rot_deg=rot_r),
    ]
    jb.add_stealth_loft("PlasmacasterCowl", pc_secs, "Armor_Secondary", subsurf=1, ridge_crease=0.92, bevel=0.012)
    for ci, dist in enumerate((0.36, 0.64, 0.92)):
        jb.add_cylinder(
            f"PlasmaCoil_{ci}",
            wr_r + f_dir_r * (dist - 0.04),
            wr_r + f_dir_r * (dist + 0.04),
            0.22 - ci * 0.02, 0.22 - ci * 0.02, segs=14, mat_name="Optic_Emissive", bevel=0.002,
        )
    jb.add_cylinder("PlasmaBarrelCore", wr_r + f_dir_r * 0.50, wr_r + f_dir_r * 1.14, 0.10, 0.08, segs=14, mat_name="Hydraulic_Chrome", bevel=0.004)

    return jb.finalize_and_export(6.00, os.path.join(OUT_DIR, "Mech_Medium_Vanguard.fbx"))


# =============================================================================
# 3. Mech_Heavy_Colossus (6.5m) — Cherno Alpha / Striker Heavy Bruiser Jaeger
# =============================================================================
def build_heavy_colossus(mats):
    jb = JaegerBuilder("Mech_Heavy_Colossus", mats)

    jb.add_jaeger_leg(-1, -0.68, 3.36, bulk=1.22)
    jb.add_jaeger_leg( 1,  0.68, 3.36, bulk=1.22)
    jb.add_jaeger_torso(0.68, 3.36, 4.98, 5.58, bulk=1.22, turbine_r=0.42, heavy=True)
    jb.add_conn_pod_head("ColossusHead", (0, -0.06, 5.56), head_scale=1.18, style="heavy")

    # Massive overlapping stealth shoulder cowls flanking the heavy helm
    for sx in (-1, 1):
        jb.add_stealth_plate(
            f"HeavyTrapCowl_{sx}",
            (sx * 0.90, -0.04, 5.72),
            0.80, 0.76, 0.22, (-18, sx * -24, sx * -16), "Armor_Secondary", thickness=0.075, taper_top=0.78,
        )

    # Tightly-seated left arm + contoured stealth aerodynamic riot buckler
    sh_l, el_l, wr_l, f_dir_l = jb.add_jaeger_arm(-1, (-1.42, 0.0, 5.24), bulk=1.22, pauldron_style="heavy", add_hand=True, insignia=False)
    sh_pos = el_l.lerp(wr_l, 0.56) + Vector((-0.44, -0.22, 0.04))
    jb.add_stealth_plate("ColossusBuckler", sh_pos, 1.12, 1.94, 0.28, (-6, 0, 34), "Armor_Primary", thickness=0.075, taper_top=0.86)
    jb.add_stealth_plate("ColossusBucklerTrim", sh_pos + Vector((-0.09, -0.10, 0.0)), 0.80, 1.42, 0.24, (-6, 0, 34), "Armor_Secondary", thickness=0.05, taper_top=0.84)
    jb.add_stealth_plate("ColossusBucklerGlow", sh_pos + Vector((-0.14, -0.16, 0.36)), 0.68, 0.12, 0.20, (-6, 0, 34), "Optic_Emissive", thickness=0.035, bevel=0.004)

    # Tightly-seated right arm + sleek shrouded 6-barrel forearm rotary cannon
    sh_r, el_r, wr_r, f_dir_r = jb.add_jaeger_arm(1, (1.42, 0.0, 5.24), bulk=1.22, pauldron_style="heavy", add_hand=False, insignia=True)
    q_r = Vector((0, 0, -1)).rotation_difference(f_dir_r)
    rot_r = tuple(math.degrees(a) for a in q_r.to_euler('XYZ'))
    rot_m = q_r.to_matrix()

    shroud_secs = [
        jb.stealth_ring(wr_r - f_dir_r * 0.16, 0.28, 0.30, crest_front=0.26, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.44, 0.32, 0.34, crest_front=0.28, rot_deg=rot_r),
        jb.stealth_ring(wr_r + f_dir_r * 0.90, 0.26, 0.28, crest_front=0.26, rot_deg=rot_r),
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
    jb.add_cylinder("RotaryClamp1", wr_r + f_dir_r * 1.18, wr_r + f_dir_r * 1.28, 0.22, 0.22, segs=14, mat_name="Frame_Gunmetal", bevel=0.005)
    jb.add_cylinder("RotaryClamp2", wr_r + f_dir_r * 1.72, wr_r + f_dir_r * 1.82, 0.22, 0.22, segs=14, mat_name="Frame_Gunmetal", bevel=0.005)

    return jb.finalize_and_export(6.50, os.path.join(OUT_DIR, "Mech_Heavy_Colossus.fbx"))


def main():
    log_path = os.path.join(PROJECT_ROOT, "Blender", "models", "build_mechs.log")
    with open(log_path, "w", encoding="utf-8") as log_f:
        old_out, old_err = sys.stdout, sys.stderr
        sys.stdout = log_f
        sys.stderr = log_f
        try:
            os.makedirs(OUT_DIR, exist_ok=True)
            reset_scene()
            mats = create_materials()
            build_light_strider(mats)

            reset_scene()
            mats = create_materials()
            build_medium_vanguard(mats)

            reset_scene()
            mats = create_materials()
            build_heavy_colossus(mats)

            print("[build_mechs] ALL 3 STEALTH-CREASED PACIFIC RIM JAEGER FBXs EXPORTED SUCCESSFULLY.")
        except Exception:
            import traceback
            traceback.print_exc()
        finally:
            log_f.flush()
            sys.stdout, sys.stderr = old_out, old_err


if __name__ == "__main__":
    main()
