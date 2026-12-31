using System.Collections.Generic;
using UnityEditor;
using UnityEngine;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Procedurally builds clean, beveled, UV-mapped, Quest 2-friendly Unity Mesh .asset files
    /// in Assets/Meshes/ for Ironfall Arena (AltspaceVR / SideQuest Creator SDK).
    /// </summary>
    public static class IronfallMeshGenerator
    {
        private const string OutputFolder = "Assets/Meshes";

        [MenuItem("Ironfall Altspace/Generate Procedural Meshes")]
        public static void GenerateAllMeshes()
        {
            EnsureFolder(OutputFolder);

            SaveMesh(BuildTitanCockpitCanopy(), "TitanCockpitCanopy");
            SaveMesh(BuildTitanChassisHull(), "TitanChassisHull");
            SaveMesh(BuildTitanLegSegment(), "TitanLegSegment");
            SaveMesh(BuildTitanPauldron(), "TitanPauldron");
            SaveMesh(BuildTitanAutocannon(), "TitanAutocannon");
            SaveMesh(BuildTitanBroadsword(), "TitanBroadsword");
            SaveMesh(BuildWeaponR201Carbine(), "Weapon_R201_Carbine");
            SaveMesh(BuildWeaponMgl4Launcher(), "Weapon_MGL4_Launcher");
            SaveMesh(BuildTargetDrone(), "TargetDrone");
            SaveMesh(BuildVfxBurstShard(), "VfxBurstShard");

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[IronfallMeshGenerator] Generated 10 procedural meshes in Assets/Meshes/.");
        }

        private static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            string[] parts = path.Split('/');
            string current = parts[0];
            for (int i = 1; i < parts.Length; i++)
            {
                string next = current + "/" + parts[i];
                if (!AssetDatabase.IsValidFolder(next))
                {
                    AssetDatabase.CreateFolder(current, parts[i]);
                }
                current = next;
            }
        }

        private static void SaveMesh(Mesh mesh, string assetName)
        {
            mesh.name = assetName;
            string assetPath = $"{OutputFolder}/{assetName}.asset";
            Mesh existing = AssetDatabase.LoadAssetAtPath<Mesh>(assetPath);
            if (existing != null)
            {
                existing.Clear();
                EditorUtility.CopySerialized(mesh, existing);
                existing.name = assetName;
                EditorUtility.SetDirty(existing);
                Object.DestroyImmediate(mesh);
            }
            else
            {
                AssetDatabase.CreateAsset(mesh, assetPath);
            }

            Mesh saved = AssetDatabase.LoadAssetAtPath<Mesh>(assetPath);
            if (saved != null)
            {
                Debug.Log($"[IronfallMeshGenerator] Saved {assetPath} ({saved.vertexCount} verts, {saved.triangles.Length / 3} tris)");
            }
        }

        // ---------------------------------------------------------------------
        // 1. TitanCockpitCanopy — Titanfall 2 VR-inspired diegetic cockpit frame
        //    Pivot at seated pilot eye origin (0,0,0), looking along +Z.
        // ---------------------------------------------------------------------
        private static Mesh BuildTitanCockpitCanopy()
        {
            var mb = new MeshBuilder();

            // Upper brow header bar (above pilot sightline for open forward view)
            mb.AddBeveledBox(new Vector3(0f, 0.56f, 0.72f), new Vector3(1.18f, 0.09f, 0.14f), 0.018f, Quaternion.Euler(14f, 0f, 0f));
            // Upper brow sensor pods (left & right)
            mb.AddBeveledBox(new Vector3(-0.36f, 0.52f, 0.75f), new Vector3(0.24f, 0.055f, 0.10f), 0.01f, Quaternion.Euler(18f, 8f, 0f));
            mb.AddBeveledBox(new Vector3(0.36f, 0.52f, 0.75f), new Vector3(0.24f, 0.055f, 0.10f), 0.01f, Quaternion.Euler(18f, -8f, 0f));

            // Left & right armored A-pillar struts framing peripheral vision (VR comfort reference)
            mb.AddStrut(new Vector3(-0.68f, -0.34f, 0.62f), new Vector3(-0.56f, 0.54f, 0.72f), 0.085f, 0.095f);
            mb.AddStrut(new Vector3(0.68f, -0.34f, 0.62f), new Vector3(0.56f, 0.54f, 0.72f), 0.085f, 0.095f);

            // Secondary outer rear B-pillar ribs for side cockpit enclosure
            mb.AddStrut(new Vector3(-0.74f, -0.44f, 0.18f), new Vector3(-0.64f, 0.52f, 0.34f), 0.075f, 0.09f);
            mb.AddStrut(new Vector3(0.74f, -0.44f, 0.18f), new Vector3(0.64f, 0.52f, 0.34f), 0.075f, 0.09f);

            // Upper side roof rails connecting A-pillar to B-pillar
            mb.AddStrut(new Vector3(-0.56f, 0.54f, 0.72f), new Vector3(-0.64f, 0.52f, 0.34f), 0.075f, 0.08f);
            mb.AddStrut(new Vector3(0.56f, 0.54f, 0.72f), new Vector3(0.64f, 0.52f, 0.34f), 0.075f, 0.08f);

            // Lower wrap-around dashboard cowl (below pilot horizon)
            mb.AddBeveledBox(new Vector3(0f, -0.38f, 0.74f), new Vector3(1.26f, 0.16f, 0.32f), 0.025f, Quaternion.Euler(-20f, 0f, 0f));
            // Center tactical HUD projector housing
            mb.AddBeveledBox(new Vector3(0f, -0.27f, 0.70f), new Vector3(0.42f, 0.07f, 0.16f), 0.014f, Quaternion.Euler(-12f, 0f, 0f));

            // Angled Left & Right Instrument Console Housings
            mb.AddBeveledBox(new Vector3(-0.58f, -0.34f, 0.44f), new Vector3(0.28f, 0.18f, 0.52f), 0.022f, Quaternion.Euler(-14f, 24f, 10f));
            mb.AddBeveledBox(new Vector3(0.58f, -0.34f, 0.44f), new Vector3(0.28f, 0.18f, 0.52f), 0.022f, Quaternion.Euler(-14f, -24f, -10f));

            // Raised instrument bezel frames on left & right consoles
            mb.AddBeveledBox(new Vector3(-0.55f, -0.22f, 0.46f), new Vector3(0.20f, 0.05f, 0.34f), 0.008f, Quaternion.Euler(-22f, 24f, 12f));
            mb.AddBeveledBox(new Vector3(0.55f, -0.22f, 0.46f), new Vector3(0.20f, 0.05f, 0.34f), 0.008f, Quaternion.Euler(-22f, -24f, -12f));

            // Lower throttle & flight-stick armrest pods
            mb.AddBeveledBox(new Vector3(-0.58f, -0.48f, 0.14f), new Vector3(0.18f, 0.12f, 0.36f), 0.018f, Quaternion.identity);
            mb.AddBeveledBox(new Vector3(0.58f, -0.48f, 0.14f), new Vector3(0.18f, 0.12f, 0.36f), 0.018f, Quaternion.identity);

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 2. TitanChassisHull — Heavy angular Vanguard-class Titan torso
        //    Pivot at bottom-center (0,0,0), facing +Z.
        // ---------------------------------------------------------------------
        private static Mesh BuildTitanChassisHull()
        {
            var mb = new MeshBuilder();

            // Lower pelvis / waist turret block
            mb.AddBeveledBox(new Vector3(0f, 0.24f, 0f), new Vector3(1.25f, 0.48f, 1.05f), 0.06f, Quaternion.identity);

            // Core armored fuselage block
            mb.AddTaperedFrustum(new Vector3(0f, 0.45f, 0f), new Vector2(1.45f, 1.20f), new Vector2(1.95f, 1.48f), 1.35f, Quaternion.identity, 0.08f, 0f);

            // Sloped front cockpit hatch armor plate
            mb.AddBeveledBox(new Vector3(0f, 1.22f, 0.72f), new Vector3(1.18f, 0.92f, 0.28f), 0.05f, Quaternion.Euler(-14f, 0f, 0f));

            // Central optical sensor eye housing on chest
            mb.AddCylinder(new Vector3(0f, 1.36f, 0.88f), 0.22f, 0.18f, 0.16f, 12, Quaternion.Euler(90f, 0f, 0f));

            // Upper armored cowling / hatch lid
            mb.AddBeveledBox(new Vector3(0f, 1.94f, 0.04f), new Vector3(1.55f, 0.32f, 1.25f), 0.06f, Quaternion.Euler(6f, 0f, 0f));

            // Shoulder yoke mounting drums (left & right)
            mb.AddCylinder(new Vector3(-1.08f, 1.56f, 0f), 0.28f, 0.28f, 0.34f, 12, Quaternion.Euler(0f, 0f, 90f));
            mb.AddCylinder(new Vector3(1.08f, 1.56f, 0f), 0.28f, 0.28f, 0.34f, 12, Quaternion.Euler(0f, 0f, 90f));

            // Side rib armor plates
            mb.AddBeveledBox(new Vector3(-0.92f, 1.05f, 0.12f), new Vector3(0.24f, 0.82f, 0.92f), 0.035f, Quaternion.Euler(0f, 0f, -8f));
            mb.AddBeveledBox(new Vector3(0.92f, 1.05f, 0.12f), new Vector3(0.24f, 0.82f, 0.92f), 0.035f, Quaternion.Euler(0f, 0f, 8f));

            // Rear reactor core spine
            mb.AddBeveledBox(new Vector3(0f, 1.15f, -0.78f), new Vector3(0.68f, 1.15f, 0.36f), 0.05f, Quaternion.identity);

            // Twin rear jump-jet thruster pods
            mb.AddCylinder(new Vector3(-0.56f, 1.38f, -0.82f), 0.24f, 0.18f, 0.72f, 10, Quaternion.Euler(-16f, 0f, 8f));
            mb.AddCylinder(new Vector3(0.56f, 1.38f, -0.82f), 0.24f, 0.18f, 0.72f, 10, Quaternion.Euler(-16f, 0f, -8f));

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 3. TitanLegSegment — Heavy mechanical Titan leg segment
        //    Pivot at bottom-center (0,0,0), height ~1.6m.
        // ---------------------------------------------------------------------
        private static Mesh BuildTitanLegSegment()
        {
            var mb = new MeshBuilder();

            // Armored foot / ankle base flange
            mb.AddBeveledBox(new Vector3(0f, 0.10f, 0.08f), new Vector3(0.62f, 0.20f, 0.78f), 0.03f, Quaternion.identity);
            // Front toe claw armor
            mb.AddBeveledBox(new Vector3(0f, 0.08f, 0.44f), new Vector3(0.46f, 0.14f, 0.24f), 0.025f, Quaternion.Euler(14f, 0f, 0f));

            // Lower ankle actuator drum
            mb.AddCylinder(new Vector3(0f, 0.28f, 0f), 0.16f, 0.16f, 0.50f, 12, Quaternion.Euler(0f, 0f, 90f));

            // Main structural shin column
            mb.AddTaperedFrustum(new Vector3(0f, 0.24f, -0.02f), new Vector2(0.36f, 0.36f), new Vector2(0.44f, 0.42f), 1.05f, Quaternion.identity, 0.06f, 0f);

            // Sloped front shin armor plate
            mb.AddBeveledBox(new Vector3(0f, 0.82f, 0.24f), new Vector3(0.48f, 0.96f, 0.14f), 0.03f, Quaternion.Euler(-6f, 0f, 0f));

            // Heavy beveled knee guard cap
            mb.AddBeveledBox(new Vector3(0f, 1.38f, 0.26f), new Vector3(0.54f, 0.34f, 0.24f), 0.04f, Quaternion.Euler(12f, 0f, 0f));

            // Upper knee joint drum
            mb.AddCylinder(new Vector3(0f, 1.44f, 0f), 0.20f, 0.20f, 0.56f, 12, Quaternion.Euler(0f, 0f, 90f));

            // Twin rear hydraulic piston rods
            mb.AddCylinder(new Vector3(-0.14f, 0.84f, -0.24f), 0.065f, 0.055f, 1.02f, 10, Quaternion.Euler(5f, 0f, 0f));
            mb.AddCylinder(new Vector3(0.14f, 0.84f, -0.24f), 0.065f, 0.055f, 1.02f, 10, Quaternion.Euler(5f, 0f, 0f));

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 4. TitanPauldron — Layered heavy shoulder armor pauldron
        //    Pivot at inner shoulder mount center (0,0,0).
        // ---------------------------------------------------------------------
        private static Mesh BuildTitanPauldron()
        {
            var mb = new MeshBuilder();

            // Inner mounting collar
            mb.AddCylinder(new Vector3(-0.22f, 0f, 0f), 0.26f, 0.26f, 0.24f, 12, Quaternion.Euler(0f, 0f, 90f));

            // Primary curved/sloped upper carapace
            mb.AddBeveledBox(new Vector3(0.08f, 0.24f, 0f), new Vector3(0.76f, 0.22f, 0.94f), 0.045f, Quaternion.Euler(0f, 0f, -20f));

            // Outer vertical layered armor shield
            mb.AddBeveledBox(new Vector3(0.36f, -0.10f, 0f), new Vector3(0.18f, 0.64f, 0.86f), 0.035f, Quaternion.Euler(0f, 0f, -10f));

            // Stepped lower reactive armor skirt
            mb.AddBeveledBox(new Vector3(0.42f, -0.34f, 0f), new Vector3(0.14f, 0.28f, 0.72f), 0.025f, Quaternion.Euler(0f, 0f, -18f));

            // Front & rear angled cheek deflectors
            mb.AddBeveledBox(new Vector3(0.14f, 0.02f, 0.46f), new Vector3(0.56f, 0.44f, 0.12f), 0.025f, Quaternion.Euler(14f, -12f, -8f));
            mb.AddBeveledBox(new Vector3(0.14f, 0.02f, -0.46f), new Vector3(0.56f, 0.44f, 0.12f), 0.025f, Quaternion.Euler(-14f, 12f, -8f));

            // Top hardpoint / ordnance bracket
            mb.AddBeveledBox(new Vector3(-0.04f, 0.42f, 0f), new Vector3(0.34f, 0.16f, 0.48f), 0.025f, Quaternion.identity);

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 5. TitanAutocannon — XO-16-inspired heavy Titan autocannon
        //    Pivot at rear-center mount (0,0,0), barrel extending along +Z.
        // ---------------------------------------------------------------------
        private static Mesh BuildTitanAutocannon()
        {
            var mb = new MeshBuilder();

            // Main heavy beveled receiver body
            mb.AddBeveledBox(new Vector3(0f, 0.06f, 0.45f), new Vector3(0.34f, 0.42f, 1.15f), 0.04f, Quaternion.identity);

            // Rear recoil buffer stock
            mb.AddBeveledBox(new Vector3(0f, 0.04f, -0.26f), new Vector3(0.28f, 0.34f, 0.36f), 0.035f, Quaternion.identity);

            // Underslung high-capacity ammunition drum / box magazine
            mb.AddBeveledBox(new Vector3(0f, -0.28f, 0.56f), new Vector3(0.26f, 0.36f, 0.44f), 0.035f, Quaternion.Euler(8f, 0f, 0f));

            // Side feed chute housing
            mb.AddBeveledBox(new Vector3(0.20f, -0.02f, 0.56f), new Vector3(0.12f, 0.24f, 0.34f), 0.02f, Quaternion.identity);

            // Forward ventilated barrel shroud
            mb.AddBeveledBox(new Vector3(0f, 0.10f, 1.38f), new Vector3(0.26f, 0.30f, 0.78f), 0.035f, Quaternion.identity);

            // Primary heavy cannon barrel
            mb.AddCylinder(new Vector3(0f, 0.12f, 1.98f), 0.085f, 0.075f, 0.95f, 12, Quaternion.Euler(90f, 0f, 0f));

            // Lower gas-return / recoil dampener cylinder
            mb.AddCylinder(new Vector3(0f, -0.03f, 1.72f), 0.055f, 0.055f, 0.65f, 10, Quaternion.Euler(90f, 0f, 0f));

            // Slotted heavy muzzle brake
            mb.AddBeveledBox(new Vector3(0f, 0.12f, 2.48f), new Vector3(0.20f, 0.22f, 0.26f), 0.025f, Quaternion.identity);

            // Top targeting sensor / optic rail
            mb.AddBeveledBox(new Vector3(0f, 0.32f, 0.62f), new Vector3(0.16f, 0.10f, 0.88f), 0.015f, Quaternion.identity);

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 6. TitanBroadsword — Ronin-inspired heavy Titan broadsword
        //    Pivot at grip center (0,0,0), blade extending along +Y, edge +Z.
        // ---------------------------------------------------------------------
        private static Mesh BuildTitanBroadsword()
        {
            var mb = new MeshBuilder();

            // Heavy octagonal pommel counterweight
            mb.AddBeveledBox(new Vector3(0f, -0.36f, 0f), new Vector3(0.16f, 0.14f, 0.20f), 0.025f, Quaternion.identity);

            // Two-handed Titan grip shaft
            mb.AddCylinder(new Vector3(0f, 0f, 0f), 0.068f, 0.068f, 0.62f, 10, Quaternion.identity);

            // Armored angular crossguard / tsuba housing
            mb.AddBeveledBox(new Vector3(0f, 0.36f, 0.02f), new Vector3(0.22f, 0.14f, 0.52f), 0.025f, Quaternion.identity);
            // Crossguard knuckle spur
            mb.AddBeveledBox(new Vector3(0f, 0.44f, 0.28f), new Vector3(0.14f, 0.16f, 0.16f), 0.02f, Quaternion.Euler(-22f, 0f, 0f));

            // Heavy spine reinforcement block (ricasso)
            mb.AddBeveledBox(new Vector3(0f, 1.48f, -0.10f), new Vector3(0.09f, 2.15f, 0.14f), 0.015f, Quaternion.identity);

            // Main beveled broadsword blade body
            mb.AddTaperedFrustum(new Vector3(0f, 0.42f, 0.04f), new Vector2(0.08f, 0.34f), new Vector2(0.055f, 0.28f), 2.18f, Quaternion.identity, -0.02f, 0f);

            // Sharp chisel / tanto tip
            mb.AddTaperedFrustum(new Vector3(0f, 2.60f, 0.02f), new Vector2(0.055f, 0.28f), new Vector2(0.012f, 0.025f), 0.55f, Quaternion.identity, -0.12f, 0f);

            // Energy conductor ribs along spine
            for (int i = 0; i < 3; i++)
            {
                float y = 0.78f + i * 0.55f;
                mb.AddBeveledBox(new Vector3(0f, y, -0.16f), new Vector3(0.11f, 0.18f, 0.07f), 0.01f, Quaternion.identity);
            }

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 7. Weapon_R201_Carbine — Ergonomic Pilot Carbine
        //    Pivot at grip center (0,0,0), barrel along +Z.
        //    70-degree pistol grip (20 deg back from vertical), 3.8cm diameter (r=0.019m).
        // ---------------------------------------------------------------------
        private static Mesh BuildWeaponR201Carbine()
        {
            var mb = new MeshBuilder();

            // Ergonomic 70-degree pistol grip: 3.8 cm diameter (radius = 0.019m), length 0.125m
            Quaternion gripRot = Quaternion.Euler(-20f, 0f, 0f);
            mb.AddCylinder(new Vector3(0f, -0.02f, -0.01f), 0.019f, 0.019f, 0.125f, 12, gripRot);
            // Grip base flare cap
            mb.AddBeveledBox(new Vector3(0f, -0.082f, -0.032f), new Vector3(0.044f, 0.018f, 0.050f), 0.004f, gripRot);

            // Trigger guard frame
            mb.AddBeveledBox(new Vector3(0f, 0.008f, 0.055f), new Vector3(0.020f, 0.009f, 0.075f), 0.002f, Quaternion.identity);
            mb.AddBeveledBox(new Vector3(0f, 0.032f, 0.090f), new Vector3(0.020f, 0.052f, 0.010f), 0.002f, Quaternion.Euler(14f, 0f, 0f));

            // Lower & upper beveled receiver
            mb.AddBeveledBox(new Vector3(0f, 0.078f, 0.095f), new Vector3(0.052f, 0.068f, 0.28f), 0.008f, Quaternion.identity);
            mb.AddBeveledBox(new Vector3(0f, 0.118f, 0.115f), new Vector3(0.056f, 0.042f, 0.30f), 0.008f, Quaternion.identity);

            // Angled curved-style box magazine
            mb.AddBeveledBox(new Vector3(0f, -0.015f, 0.175f), new Vector3(0.032f, 0.145f, 0.068f), 0.005f, Quaternion.Euler(14f, 0f, 0f));

            // Forward beveled handguard shroud
            mb.AddBeveledBox(new Vector3(0f, 0.104f, 0.34f), new Vector3(0.054f, 0.062f, 0.22f), 0.009f, Quaternion.identity);

            // Fluted rifle barrel + flash hider
            mb.AddCylinder(new Vector3(0f, 0.108f, 0.52f), 0.013f, 0.012f, 0.19f, 10, Quaternion.Euler(90f, 0f, 0f));
            mb.AddCylinder(new Vector3(0f, 0.108f, 0.625f), 0.017f, 0.016f, 0.052f, 10, Quaternion.Euler(90f, 0f, 0f));

            // Collapsible tactical stock
            mb.AddBeveledBox(new Vector3(0f, 0.092f, -0.14f), new Vector3(0.038f, 0.046f, 0.21f), 0.007f, Quaternion.identity);
            mb.AddBeveledBox(new Vector3(0f, 0.066f, -0.24f), new Vector3(0.044f, 0.115f, 0.036f), 0.007f, Quaternion.identity);

            // Top energy / Picatinny rail
            mb.AddBeveledBox(new Vector3(0f, 0.144f, 0.22f), new Vector3(0.026f, 0.012f, 0.42f), 0.002f, Quaternion.identity);

            // Open holographic sight frame (clear unobstructed window for VR aiming!)
            // Sight base
            mb.AddBeveledBox(new Vector3(0f, 0.156f, 0.10f), new Vector3(0.042f, 0.014f, 0.072f), 0.002f, Quaternion.identity);
            // Left & right sight pillars
            mb.AddStrut(new Vector3(-0.020f, 0.160f, 0.10f), new Vector3(-0.018f, 0.206f, 0.10f), 0.007f, 0.028f);
            mb.AddStrut(new Vector3(0.020f, 0.160f, 0.10f), new Vector3(0.018f, 0.206f, 0.10f), 0.007f, 0.028f);
            // Thin top bridge hood
            mb.AddStrut(new Vector3(-0.018f, 0.206f, 0.10f), new Vector3(0.018f, 0.206f, 0.10f), 0.007f, 0.028f);

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 8. Weapon_MGL4_Launcher — Heavy Anti-Titan Magnetic Launcher
        //    Pivot at grip center (0,0,0), barrel along +Z.
        //    70-degree pistol grip (3.8cm diameter), open holo sight, top energy rail.
        // ---------------------------------------------------------------------
        private static Mesh BuildWeaponMgl4Launcher()
        {
            var mb = new MeshBuilder();

            // Ergonomic 70-degree pistol grip: 3.8 cm diameter (radius = 0.019m)
            Quaternion gripRot = Quaternion.Euler(-20f, 0f, 0f);
            mb.AddCylinder(new Vector3(0f, -0.02f, -0.01f), 0.019f, 0.019f, 0.125f, 12, gripRot);
            mb.AddBeveledBox(new Vector3(0f, -0.082f, -0.032f), new Vector3(0.046f, 0.018f, 0.052f), 0.004f, gripRot);

            // Trigger guard
            mb.AddBeveledBox(new Vector3(0f, 0.008f, 0.055f), new Vector3(0.022f, 0.010f, 0.075f), 0.002f, Quaternion.identity);

            // Heavy launcher main chassis
            mb.AddBeveledBox(new Vector3(0f, 0.095f, 0.12f), new Vector3(0.092f, 0.105f, 0.34f), 0.014f, Quaternion.identity);

            // Rotary 4-cell magnetic grenade drum
            mb.AddCylinder(new Vector3(0f, 0.065f, 0.22f), 0.074f, 0.074f, 0.13f, 12, Quaternion.Euler(90f, 0f, 0f));

            // Forward foregrip bar
            mb.AddCylinder(new Vector3(0f, 0.005f, 0.38f), 0.017f, 0.017f, 0.105f, 10, Quaternion.Euler(10f, 0f, 0f));

            // Heavy twin-rail magnetic accelerator barrel
            mb.AddCylinder(new Vector3(0f, 0.112f, 0.44f), 0.036f, 0.034f, 0.36f, 12, Quaternion.Euler(90f, 0f, 0f));
            // Left & right magnetic accelerator rails
            mb.AddBeveledBox(new Vector3(-0.046f, 0.112f, 0.44f), new Vector3(0.018f, 0.042f, 0.34f), 0.004f, Quaternion.identity);
            mb.AddBeveledBox(new Vector3(0.046f, 0.112f, 0.44f), new Vector3(0.018f, 0.042f, 0.34f), 0.004f, Quaternion.identity);

            // Flared blast muzzle collar
            mb.AddCylinder(new Vector3(0f, 0.112f, 0.635f), 0.044f, 0.052f, 0.065f, 12, Quaternion.Euler(90f, 0f, 0f));

            // Rear heavy shoulder brace
            mb.AddBeveledBox(new Vector3(0f, 0.095f, -0.14f), new Vector3(0.064f, 0.088f, 0.20f), 0.012f, Quaternion.identity);
            mb.AddBeveledBox(new Vector3(0f, 0.065f, -0.24f), new Vector3(0.068f, 0.145f, 0.042f), 0.010f, Quaternion.identity);

            // Top energy rail
            mb.AddBeveledBox(new Vector3(0f, 0.158f, 0.24f), new Vector3(0.036f, 0.016f, 0.46f), 0.003f, Quaternion.identity);

            // Open holographic sight frame (wider heavy frame for ordnance targeting)
            mb.AddBeveledBox(new Vector3(0f, 0.174f, 0.12f), new Vector3(0.056f, 0.016f, 0.080f), 0.003f, Quaternion.identity);
            mb.AddStrut(new Vector3(-0.028f, 0.178f, 0.12f), new Vector3(-0.024f, 0.232f, 0.12f), 0.009f, 0.032f);
            mb.AddStrut(new Vector3(0.028f, 0.178f, 0.12f), new Vector3(0.024f, 0.232f, 0.12f), 0.009f, 0.032f);
            mb.AddStrut(new Vector3(-0.024f, 0.232f, 0.12f), new Vector3(0.024f, 0.232f, 0.12f), 0.009f, 0.032f);

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 9. TargetDrone — Faceted Frontier combat target drone
        //    Centered at (0,0,0), ~0.78m span, facing +Z.
        // ---------------------------------------------------------------------
        private static Mesh BuildTargetDrone()
        {
            var mb = new MeshBuilder();

            // Upper & lower faceted diamond carapace
            mb.AddTaperedFrustum(new Vector3(0f, 0f, 0f), new Vector2(0.46f, 0.46f), new Vector2(0.24f, 0.24f), 0.20f, Quaternion.identity, 0f, 0f);
            mb.AddTaperedFrustum(new Vector3(0f, 0f, 0f), new Vector2(0.46f, 0.46f), new Vector2(0.20f, 0.20f), 0.18f, Quaternion.Euler(180f, 0f, 0f), 0f, 0f);

            // Recessed forward glowing optic eye bezel
            mb.AddCylinder(new Vector3(0f, 0f, 0.24f), 0.12f, 0.095f, 0.10f, 10, Quaternion.Euler(90f, 0f, 0f));

            // 4 angled shrouded thruster / winglet pods
            Vector3[] offsets =
            {
                new Vector3(-0.34f, 0.10f, -0.06f),
                new Vector3(0.34f, 0.10f, -0.06f),
                new Vector3(-0.30f, -0.12f, -0.06f),
                new Vector3(0.30f, -0.12f, -0.06f)
            };
            float[] rolls = { 24f, -24f, -24f, 24f };
            for (int i = 0; i < 4; i++)
            {
                mb.AddStrut(Vector3.zero, offsets[i], 0.055f, 0.055f);
                mb.AddBeveledBox(offsets[i], new Vector3(0.16f, 0.09f, 0.22f), 0.018f, Quaternion.Euler(0f, 0f, rolls[i]));
            }

            // Top & bottom stabilizer fins
            mb.AddBeveledBox(new Vector3(0f, 0.25f, -0.06f), new Vector3(0.04f, 0.14f, 0.20f), 0.008f, Quaternion.Euler(-18f, 0f, 0f));
            mb.AddBeveledBox(new Vector3(0f, -0.22f, -0.04f), new Vector3(0.04f, 0.10f, 0.16f), 0.008f, Quaternion.Euler(15f, 0f, 0f));

            return mb.ToMesh();
        }

        // ---------------------------------------------------------------------
        // 10. VfxBurstShard — Ultra-low-poly solid burst shard for Quest VFX
        //     Centered at (0,0,0), elongated crystal/tracer shard along +Z.
        // ---------------------------------------------------------------------
        private static Mesh BuildVfxBurstShard()
        {
            var mb = new MeshBuilder();

            // Asymmetric 6-sided double pyramid (24 tris total) for cheap Quest VFX bursts & tracers
            Vector3 frontTip = new Vector3(0f, 0f, 0.22f);
            Vector3 backTip = new Vector3(0f, 0f, -0.12f);
            const int sides = 6;
            Vector3[] ring = new Vector3[sides];
            for (int i = 0; i < sides; i++)
            {
                float angle = (i / (float)sides) * Mathf.PI * 2f;
                float rx = (i % 2 == 0) ? 0.075f : 0.055f;
                float ry = (i % 2 == 0) ? 0.055f : 0.075f;
                ring[i] = new Vector3(Mathf.Cos(angle) * rx, Mathf.Sin(angle) * ry, 0.01f);
            }

            for (int i = 0; i < sides; i++)
            {
                int next = (i + 1) % sides;
                Vector3 nFront = Vector3.Cross(ring[next] - frontTip, ring[i] - frontTip).normalized;
                mb.AddTri(frontTip, ring[next], ring[i], nFront);

                Vector3 nBack = Vector3.Cross(ring[i] - backTip, ring[next] - backTip).normalized;
                mb.AddTri(backTip, ring[i], ring[next], nBack);
            }

            return mb.ToMesh();
        }

        // =====================================================================
        // Procedural MeshBuilder — Guaranteed outward winding + planar/box UVs
        // =====================================================================
        private sealed class MeshBuilder
        {
            private readonly List<Vector3> _verts = new List<Vector3>(512);
            private readonly List<Vector3> _normals = new List<Vector3>(512);
            private readonly List<Vector2> _uvs = new List<Vector2>(512);
            private readonly List<int> _tris = new List<int>(1024);

            public void AddTri(Vector3 a, Vector3 b, Vector3 c, Vector3 expectedNormal)
            {
                Vector3 faceN = Vector3.Cross(b - a, c - a);
                if (faceN.sqrMagnitude < 1e-10f) return;

                if (Vector3.Dot(faceN, expectedNormal) < 0f)
                {
                    Vector3 tmp = b;
                    b = c;
                    c = tmp;
                    faceN = -faceN;
                }

                Vector3 n = faceN.normalized;
                int baseIdx = _verts.Count;
                _verts.Add(a);
                _verts.Add(b);
                _verts.Add(c);
                _normals.Add(n);
                _normals.Add(n);
                _normals.Add(n);
                _uvs.Add(ProjectBoxUv(a, n));
                _uvs.Add(ProjectBoxUv(b, n));
                _uvs.Add(ProjectBoxUv(c, n));
                _tris.Add(baseIdx);
                _tris.Add(baseIdx + 1);
                _tris.Add(baseIdx + 2);
            }

            public void AddQuad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector3 expectedNormal)
            {
                Vector3 faceN = Vector3.Cross(b - a, c - a);
                if (faceN.sqrMagnitude < 1e-10f)
                {
                    faceN = Vector3.Cross(c - a, d - a);
                }
                if (faceN.sqrMagnitude < 1e-10f) return;

                if (Vector3.Dot(faceN, expectedNormal) < 0f)
                {
                    Vector3 tmp = b;
                    b = d;
                    d = tmp;
                    faceN = -faceN;
                }

                Vector3 n = faceN.normalized;
                int baseIdx = _verts.Count;
                _verts.Add(a);
                _verts.Add(b);
                _verts.Add(c);
                _verts.Add(d);
                _normals.Add(n);
                _normals.Add(n);
                _normals.Add(n);
                _normals.Add(n);
                _uvs.Add(ProjectBoxUv(a, n));
                _uvs.Add(ProjectBoxUv(b, n));
                _uvs.Add(ProjectBoxUv(c, n));
                _uvs.Add(ProjectBoxUv(d, n));
                _tris.Add(baseIdx);
                _tris.Add(baseIdx + 1);
                _tris.Add(baseIdx + 2);
                _tris.Add(baseIdx);
                _tris.Add(baseIdx + 2);
                _tris.Add(baseIdx + 3);
            }

            /// <summary>
            /// Builds a true chamfered/beveled box with 6 main faces, 12 edge chamfers, and 8 corner triangles.
            /// </summary>
            public void AddBeveledBox(Vector3 center, Vector3 size, float bevel, Quaternion rot)
            {
                float hx = size.x * 0.5f;
                float hy = size.y * 0.5f;
                float hz = size.z * 0.5f;
                float b = Mathf.Clamp(bevel, 0f, Mathf.Min(hx, Mathf.Min(hy, hz)) * 0.45f);

                if (b <= 1e-4f)
                {
                    AddSimpleBox(center, size, rot);
                    return;
                }

                float ix = hx - b;
                float iy = hy - b;
                float iz = hz - b;

                Vector3 P(float x, float y, float z) => center + rot * new Vector3(x, y, z);
                Vector3 N(float x, float y, float z) => (rot * new Vector3(x, y, z)).normalized;

                // 6 primary inset faces
                // +X
                AddQuad(P(hx, -iy, -iz), P(hx, iy, -iz), P(hx, iy, iz), P(hx, -iy, iz), N(1, 0, 0));
                // -X
                AddQuad(P(-hx, -iy, iz), P(-hx, iy, iz), P(-hx, iy, -iz), P(-hx, -iy, -iz), N(-1, 0, 0));
                // +Y
                AddQuad(P(-ix, hy, -iz), P(-ix, hy, iz), P(ix, hy, iz), P(ix, hy, -iz), N(0, 1, 0));
                // -Y
                AddQuad(P(-ix, -hy, iz), P(-ix, -hy, -iz), P(ix, -hy, -iz), P(ix, -hy, iz), N(0, -1, 0));
                // +Z
                AddQuad(P(-ix, -iy, hz), P(-ix, iy, hz), P(ix, iy, hz), P(ix, -iy, hz), N(0, 0, 1));
                // -Z
                AddQuad(P(ix, -iy, -hz), P(ix, iy, -hz), P(-ix, iy, -hz), P(-ix, -iy, -hz), N(0, 0, -1));

                // 12 edge chamfer quads
                // Top 4 edges (+Y with +/-X, +/-Z)
                AddQuad(P(ix, hy, -iz), P(ix, hy, iz), P(hx, iy, iz), P(hx, iy, -iz), N(1, 1, 0));
                AddQuad(P(-ix, hy, iz), P(-ix, hy, -iz), P(-hx, iy, -iz), P(-hx, iy, iz), N(-1, 1, 0));
                AddQuad(P(-ix, hy, iz), P(ix, hy, iz), P(ix, iy, hz), P(-ix, iy, hz), N(0, 1, 1));
                AddQuad(P(ix, hy, -iz), P(-ix, hy, -iz), P(-ix, iy, -hz), P(ix, iy, -hz), N(0, 1, -1));

                // Bottom 4 edges (-Y with +/-X, +/-Z)
                AddQuad(P(hx, -iy, -iz), P(hx, -iy, iz), P(ix, -hy, iz), P(ix, -hy, -iz), N(1, -1, 0));
                AddQuad(P(-hx, -iy, iz), P(-hx, -iy, -iz), P(-ix, -hy, -iz), P(-ix, -hy, iz), N(-1, -1, 0));
                AddQuad(P(-ix, -iy, hz), P(ix, -iy, hz), P(ix, -hy, iz), P(-ix, -hy, iz), N(0, -1, 1));
                AddQuad(P(ix, -iy, -hz), P(-ix, -iy, -hz), P(-ix, -hy, -iz), P(ix, -hy, -iz), N(0, -1, -1));

                // Vertical 4 edges (+/-X with +/-Z)
                AddQuad(P(hx, -iy, iz), P(hx, iy, iz), P(ix, iy, hz), P(ix, -iy, hz), N(1, 0, 1));
                AddQuad(P(ix, -iy, -hz), P(ix, iy, -hz), P(hx, iy, -iz), P(hx, -iy, -iz), N(1, 0, -1));
                AddQuad(P(-ix, -iy, hz), P(-ix, iy, hz), P(-hx, iy, iz), P(-hx, -iy, iz), N(-1, 0, 1));
                AddQuad(P(-hx, -iy, -iz), P(-hx, iy, -iz), P(-ix, iy, -hz), P(-ix, -iy, -hz), N(-1, 0, -1));

                // 8 corner bevel triangles
                for (int sx = -1; sx <= 1; sx += 2)
                {
                    for (int sy = -1; sy <= 1; sy += 2)
                    {
                        for (int sz = -1; sz <= 1; sz += 2)
                        {
                            Vector3 vx = P(sx * hx, sy * iy, sz * iz);
                            Vector3 vy = P(sx * ix, sy * hy, sz * iz);
                            Vector3 vz = P(sx * ix, sy * iy, sz * hz);
                            AddTri(vx, vy, vz, N(sx, sy, sz));
                        }
                    }
                }
            }

            private void AddSimpleBox(Vector3 center, Vector3 size, Quaternion rot)
            {
                float hx = size.x * 0.5f;
                float hy = size.y * 0.5f;
                float hz = size.z * 0.5f;
                Vector3 P(float x, float y, float z) => center + rot * new Vector3(x, y, z);
                Vector3 N(float x, float y, float z) => (rot * new Vector3(x, y, z)).normalized;

                AddQuad(P(hx, -hy, -hz), P(hx, hy, -hz), P(hx, hy, hz), P(hx, -hy, hz), N(1, 0, 0));
                AddQuad(P(-hx, -hy, hz), P(-hx, hy, hz), P(-hx, hy, -hz), P(-hx, -hy, -hz), N(-1, 0, 0));
                AddQuad(P(-hx, hy, -hz), P(-hx, hy, hz), P(hx, hy, hz), P(hx, hy, -hz), N(0, 1, 0));
                AddQuad(P(-hx, -hy, hz), P(-hx, -hy, -hz), P(hx, -hy, -hz), P(hx, -hy, hz), N(0, -1, 0));
                AddQuad(P(-hx, -hy, hz), P(-hx, hy, hz), P(hx, hy, hz), P(hx, -hy, hz), N(0, 0, 1));
                AddQuad(P(hx, -hy, -hz), P(hx, hy, -hz), P(-hx, hy, -hz), P(-hx, -hy, -hz), N(0, 0, -1));
            }

            public void AddTaperedFrustum(Vector3 baseCenter, Vector2 bottomSize, Vector2 topSize, float height, Quaternion rot, float topOffsetZ, float topOffsetX)
            {
                float bx = bottomSize.x * 0.5f;
                float bz = bottomSize.y * 0.5f;
                float tx = topSize.x * 0.5f;
                float tz = topSize.y * 0.5f;

                Vector3 P(float x, float y, float z) => baseCenter + rot * new Vector3(x, y, z);

                Vector3 b0 = P(-bx, 0f, -bz);
                Vector3 b1 = P(bx, 0f, -bz);
                Vector3 b2 = P(bx, 0f, bz);
                Vector3 b3 = P(-bx, 0f, bz);

                Vector3 t0 = P(-tx + topOffsetX, height, -tz + topOffsetZ);
                Vector3 t1 = P(tx + topOffsetX, height, -tz + topOffsetZ);
                Vector3 t2 = P(tx + topOffsetX, height, tz + topOffsetZ);
                Vector3 t3 = P(-tx + topOffsetX, height, tz + topOffsetZ);

                Vector3 mid = P(topOffsetX * 0.5f, height * 0.5f, topOffsetZ * 0.5f);

                AddQuad(b0, b3, b2, b1, (rot * Vector3.down).normalized);
                AddQuad(t0, t1, t2, t3, (rot * Vector3.up).normalized);
                AddQuad(b0, b1, t1, t0, ((b0 + b1 + t1 + t0) * 0.25f - mid).normalized);
                AddQuad(b1, b2, t2, t1, ((b1 + b2 + t2 + t1) * 0.25f - mid).normalized);
                AddQuad(b2, b3, t3, t2, ((b2 + b3 + t3 + t2) * 0.25f - mid).normalized);
                AddQuad(b3, b0, t0, t3, ((b3 + b0 + t0 + t3) * 0.25f - mid).normalized);
            }

            public void AddCylinder(Vector3 center, float radiusBottom, float radiusTop, float height, int segments, Quaternion rot, bool capBottom = true, bool capTop = true)
            {
                float halfH = height * 0.5f;
                Vector3 topCenter = center + rot * new Vector3(0f, halfH, 0f);
                Vector3 botCenter = center + rot * new Vector3(0f, -halfH, 0f);
                Vector3 upN = (rot * Vector3.up).normalized;
                Vector3 downN = -upN;

                for (int i = 0; i < segments; i++)
                {
                    float a0 = (i / (float)segments) * Mathf.PI * 2f;
                    float a1 = ((i + 1) / (float)segments) * Mathf.PI * 2f;
                    float midA = (a0 + a1) * 0.5f;

                    Vector3 b0 = center + rot * new Vector3(Mathf.Cos(a0) * radiusBottom, -halfH, Mathf.Sin(a0) * radiusBottom);
                    Vector3 b1 = center + rot * new Vector3(Mathf.Cos(a1) * radiusBottom, -halfH, Mathf.Sin(a1) * radiusBottom);
                    Vector3 t0 = center + rot * new Vector3(Mathf.Cos(a0) * radiusTop, halfH, Mathf.Sin(a0) * radiusTop);
                    Vector3 t1 = center + rot * new Vector3(Mathf.Cos(a1) * radiusTop, halfH, Mathf.Sin(a1) * radiusTop);

                    Vector3 radialN = (rot * new Vector3(Mathf.Cos(midA), 0f, Mathf.Sin(midA))).normalized;
                    AddQuad(b0, t0, t1, b1, radialN);

                    if (capTop) AddTri(topCenter, t1, t0, upN);
                    if (capBottom) AddTri(botCenter, b0, b1, downN);
                }
            }

            public void AddStrut(Vector3 a, Vector3 b, float width, float depth)
            {
                Vector3 delta = b - a;
                float len = delta.magnitude;
                if (len < 1e-4f) return;

                Vector3 mid = (a + b) * 0.5f;
                Vector3 up = Mathf.Abs(Vector3.Dot(delta.normalized, Vector3.up)) > 0.98f ? Vector3.forward : Vector3.up;
                Quaternion rot = Quaternion.LookRotation(delta.normalized, up);
                float bevel = Mathf.Min(width, depth) * 0.18f;
                AddBeveledBox(mid, new Vector3(width, depth, len), bevel, rot);
            }

            private static Vector2 ProjectBoxUv(Vector3 pos, Vector3 normal)
            {
                float ax = Mathf.Abs(normal.x);
                float ay = Mathf.Abs(normal.y);
                float az = Mathf.Abs(normal.z);
                if (ax >= ay && ax >= az) return new Vector2(pos.z, pos.y);
                if (ay >= ax && ay >= az) return new Vector2(pos.x, pos.z);
                return new Vector2(pos.x, pos.y);
            }

            public Mesh ToMesh()
            {
                var mesh = new Mesh();
                mesh.SetVertices(_verts);
                mesh.SetNormals(_normals);
                mesh.SetUVs(0, _uvs);
                mesh.SetTriangles(_tris, 0);
                mesh.RecalculateBounds();
                mesh.RecalculateTangents();
                mesh.Optimize();
                return mesh;
            }
        }
    }
}
