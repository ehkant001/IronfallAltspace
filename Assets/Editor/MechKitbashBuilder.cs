using System;
using System.IO;
using BS;
using Unity.VisualScripting;
using UnityEditor;
using UnityEngine;
using Object = UnityEngine.Object;

namespace IronfallAltspace.Editor
{
    public enum MechClass
    {
        LightStrider,
        MediumVanguard,
        HeavyColossus
    }

    public struct MechBrandPalette
    {
        public Material Armor;
        public Material Secondary;
        public Material Frame;
        public Material HydraulicChrome;
        public Material Emissive;
        public Material Decal;
    }

    /// <summary>
    /// Blender 5.3.1 Hard-Surface Mech Integrator for Frontier Mech Proving Grounds.
    /// Instantiates the sculpted, beveled, Weighted-Normal FBX mechs from Assets/Models/Mechs/,
    /// remaps their 6 named material slots (Armor_Primary, Armor_Secondary, Frame_Gunmetal,
    /// Hydraulic_Chrome, Optic_Emissive, Brand_Decal) to our 1024x1024 Brand PBR materials,
    /// and wires SDK BSSeat, BSObjectId, BSSyncedObject, spatial audio, and class-tuned VS graphs.
    /// </summary>
    public static class MechKitbashBuilder
    {
        private const string EquipmentFolder = "Assets/ThirdParty/FrontierEquipment";
        private const string MechModelsFolder = "Assets/Models/Mechs";
        private const int LayerUI = 5;

        public sealed class RideMeshLibrary
        {
            public Mesh GravityTurntable;
            public Mesh VaryTowerRing;
            public Mesh FreeFallPod;
            public Mesh TriSpinRotary;
            public Mesh HighJumpPod;
        }

        public static RideMeshLibrary LoadRideMeshLibrary()
        {
            var lib = new RideMeshLibrary();
            if (!AssetDatabase.IsValidFolder(EquipmentFolder)) return lib;

            lib.GravityTurntable = FindSubMesh("V94_VIS_Gravity_StaticBase_LODGroup.fbx", "LOD1") ?? FindSubMesh("V94_VIS_Gravity_StaticBase_LODGroup.fbx", "LOD2");
            lib.VaryTowerRing = FindSubMesh("V94_VIS_VaryTower_AnimatedRig_LODGroup.fbx", "LOD2");
            lib.FreeFallPod = FindSubMesh("V94_VIS_FreeFall_AnimatedRig_LODGroup.fbx", "LOD2");
            lib.TriSpinRotary = FindSubMesh("V94_VIS_TriSpin_AnimatedRig_LODGroup.fbx", "LOD2");
            lib.HighJumpPod = FindSubMesh("V94_VIS_HighJump_AnimatedRig_LODGroup.fbx", "LOD2");
            return lib;
        }

        private static Mesh FindSubMesh(string fileName, string lodToken)
        {
            string path = $"{EquipmentFolder}/{fileName}";
            var assets = AssetDatabase.LoadAllAssetsAtPath(path);
            if (assets == null || assets.Length == 0) return null;

            Mesh fallback = null;
            foreach (var obj in assets)
            {
                if (!(obj is Mesh m)) continue;
                if (fallback == null) fallback = m;
                if (m.name.IndexOf(lodToken, StringComparison.OrdinalIgnoreCase) >= 0)
                    return m;
            }
            return fallback;
        }

        public static GameObject BuildTurntablePad(
            Transform parent,
            string padName,
            Vector3 pos,
            RideMeshLibrary lib,
            Material steelMat,
            Material frameMat,
            Material glowMat)
        {
            var pad = new GameObject(padName);
            pad.transform.SetParent(parent, false);
            pad.transform.localPosition = pos;
            pad.AddComponent<BSObjectId>();

            if (lib.GravityTurntable != null)
            {
                var ring = PlaceNormalizedMesh(pad.transform, "TurntableHardware", lib.GravityTurntable, new Vector3(0f, 0.18f, 0f), Vector3.zero, new Vector3(6.6f, 0.36f, 6.6f), steelMat, true);
                ring.isStatic = true;
            }

            var deck = MakePrim(pad.transform, PrimitiveType.Cylinder, "BayDeckPlate", new Vector3(0f, 0.12f, 0f), Vector3.zero, new Vector3(5.8f, 0.12f, 5.8f), frameMat, true);
            deck.isStatic = true;

            for (int i = 0; i < 4; i++)
            {
                float angle = i * 90f;
                Vector3 offset = Quaternion.Euler(0f, angle, 0f) * new Vector3(0f, 0.25f, 2.88f);
                var trim = MakePrim(pad.transform, PrimitiveType.Cube, $"BayGlowRim_{i}", offset, new Vector3(0f, angle, 0f), new Vector3(2.4f, 0.06f, 0.14f), glowMat, false);
                trim.isStatic = true;
            }

            return pad;
        }

        public static GameObject BuildDriveableMech(
            Transform parent,
            string mechName,
            MechClass mechClass,
            Vector3 worldPos,
            Quaternion worldRot,
            RideMeshLibrary lib,
            MechBrandPalette palette,
            ScriptGraphAsset driveGraph,
            AudioClip cannonClip,
            string callsign)
        {
            float moveSpeed = mechClass == MechClass.LightStrider ? 11.0f : (mechClass == MechClass.HeavyColossus ? 6.0f : 8.5f);
            float turnSpeed = mechClass == MechClass.LightStrider ? 110f : (mechClass == MechClass.HeavyColossus ? 55f : 80f);
            string weaponKind = mechClass == MechClass.LightStrider ? "mech_light" : (mechClass == MechClass.HeavyColossus ? "mech_heavy" : "mech_medium");
            string fbxName = mechClass == MechClass.LightStrider
                ? "Mech_Light_Strider.fbx"
                : (mechClass == MechClass.HeavyColossus ? "Mech_Heavy_Colossus.fbx" : "Mech_Medium_Vanguard.fbx");
            float expectedHeight = mechClass == MechClass.LightStrider ? 5.4f : (mechClass == MechClass.HeavyColossus ? 6.5f : 6.0f);

            var root = new GameObject(mechName);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(worldPos, worldRot);
            root.AddComponent<BSObjectId>();

            var rb = root.AddComponent<Rigidbody>();
            rb.mass = mechClass == MechClass.HeavyColossus ? 360f : (mechClass == MechClass.LightStrider ? 180f : 250f);
            rb.linearDamping = 2.6f;
            rb.angularDamping = 4.2f;
            rb.interpolation = RigidbodyInterpolation.Interpolate;
            rb.constraints = RigidbodyConstraints.FreezeRotationX | RigidbodyConstraints.FreezeRotationZ;

            var cap = root.AddComponent<CapsuleCollider>();
            cap.center = new Vector3(0f, expectedHeight * 0.5f, 0f);
            cap.radius = mechClass == MechClass.HeavyColossus ? 1.85f : (mechClass == MechClass.LightStrider ? 1.35f : 1.55f);
            cap.height = expectedHeight;

            var synced = root.AddComponent<BSSyncedObject>();
            var syncedSo = new SerializedObject(synced);
            syncedSo.FindProperty("syncPosition").boolValue = true;
            syncedSo.FindProperty("syncRotation").boolValue = true;
            syncedSo.FindProperty("takeOwnershipOnCollision").boolValue = false;
            syncedSo.FindProperty("takeOwnershipOnProximity").boolValue = false;
            syncedSo.FindProperty("takeOwnershipOnGrab").boolValue = false;
            syncedSo.FindProperty("kinematicIfNotOwned").boolValue = false;
            syncedSo.FindProperty("resetAfterSeconds").floatValue = 0f;
            syncedSo.ApplyModifiedPropertiesWithoutUndo();

            var audioSrc = root.AddComponent<AudioSource>();
            audioSrc.clip = cannonClip;
            audioSrc.playOnAwake = false;
            audioSrc.spatialBlend = 1f;
            audioSrc.minDistance = 4f;
            audioSrc.maxDistance = 75f;
            audioSrc.volume = 0.85f;

            // Instantiate Blender 5.3.1 hard-surface Mech FBX & remap all 6 named material slots!
            var modelGo = InstantiateBlenderMech(root.transform, fbxName, palette);
            if (modelGo == null)
            {
                Debug.LogError($"[MechKitbashBuilder] Failed to load Blender FBX: {MechModelsFolder}/{fbxName}");
            }

            // SDK Cockpit Seat (Layer 5 UI, clickable from ground up to 9m!)
            var seatGo = new GameObject("CockpitSeat");
            seatGo.transform.SetParent(root.transform, false);
            seatGo.transform.localPosition = new Vector3(0f, expectedHeight * 0.68f, 0.35f);
            seatGo.layer = LayerUI;

            var seatClickCol = seatGo.AddComponent<BoxCollider>();
            seatClickCol.isTrigger = true;
            seatClickCol.size = new Vector3(2.8f, 3.8f, 2.8f);
            seatClickCol.center = new Vector3(0f, -0.8f, 0.25f);

            var seat = seatGo.AddComponent<BSSeat>();
            var seatSo = new SerializedObject(seat);
            seatSo.FindProperty("unseatOnMove").boolValue = false;
            seatSo.FindProperty("unseatOnJump").boolValue = true;
            seatSo.FindProperty("useExitPosition").boolValue = true;
            seatSo.FindProperty("exitPosition").vector3Value = new Vector3(0f, -expectedHeight * 0.55f, 3.8f);
            seatSo.FindProperty("viewMode").enumValueIndex = (int)SeatViewMode.UprightFollowYaw;
            seatSo.ApplyModifiedPropertiesWithoutUndo();

            var ptrRange = seatGo.GetComponent<BSPointerRange>();
            if (ptrRange != null)
            {
                var prSo = new SerializedObject(ptrRange);
                var rangeProp = prSo.FindProperty("range") ?? prSo.FindProperty("maxRange") ?? prSo.FindProperty("pointerRange");
                if (rangeProp != null)
                {
                    rangeProp.floatValue = 9f;
                    prSo.ApplyModifiedPropertiesWithoutUndo();
                }
            }

            // Class-tuned Visual Scripting Variables & Machine
            var vars = root.AddComponent<Variables>();
            vars.declarations.Set("moveY", 0f);
            vars.declarations.Set("turnX", 0f);
            vars.declarations.Set("moveSpeed", moveSpeed);
            vars.declarations.Set("turnSpeed", turnSpeed);
            vars.declarations.Set("weaponKind", weaponKind);
            vars.declarations.Set("isAntiTitan", "true");

            if (driveGraph != null)
            {
                var sm = root.AddComponent<ScriptMachine>();
                sm.nest.SwitchToMacro(driveGraph);
            }

            return root;
        }

        public static GameObject BuildArmoredMechDummy(
            Transform parent,
            string dummyName,
            Vector3 worldPos,
            Quaternion worldRot,
            RideMeshLibrary lib,
            MechBrandPalette palette,
            string fbxName)
        {
            var root = new GameObject(dummyName);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(worldPos, worldRot);
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.center = new Vector3(0f, 2.8f, 0f);
            col.size = new Vector3(3.2f, 5.6f, 2.6f);
            col.isTrigger = false;

            if (lib.GravityTurntable != null)
                PlaceNormalizedMesh(root.transform, "TargetPedestal", lib.GravityTurntable, new Vector3(0f, 0.22f, 0f), Vector3.zero, new Vector3(4.2f, 0.44f, 4.2f), palette.Frame, false);

            var mechGo = InstantiateBlenderMech(root.transform, fbxName, palette);
            if (mechGo != null)
                mechGo.transform.localPosition = new Vector3(0f, 0.24f, 0f);

            return root;
        }

        private static GameObject InstantiateBlenderMech(Transform parent, string fbxFileName, MechBrandPalette palette)
        {
            string fbxPath = $"{MechModelsFolder}/{fbxFileName}";
            var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(fbxPath);
            if (prefab == null) return null;

            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab, parent);
            if (inst == null) inst = Object.Instantiate(prefab, parent);
            inst.name = Path.GetFileNameWithoutExtension(fbxFileName) + "_Model";
            inst.transform.localPosition = Vector3.zero;
            inst.transform.localRotation = Quaternion.identity;
            inst.transform.localScale = Vector3.one;

            foreach (var cam in inst.GetComponentsInChildren<Camera>(true)) Object.DestroyImmediate(cam);
            foreach (var al in inst.GetComponentsInChildren<AudioListener>(true)) Object.DestroyImmediate(al);
            foreach (var l in inst.GetComponentsInChildren<Light>(true)) Object.DestroyImmediate(l);

            // Remap all 6 named Blender material slots to our 1024x1024 Brand PBR + Chrome + Unlit Emissive materials
            int totalTris = 0;
            foreach (var mf in inst.GetComponentsInChildren<MeshFilter>(true))
            {
                if (mf.sharedMesh != null) totalTris += mf.sharedMesh.triangles.Length / 3;
            }
            foreach (var mr in inst.GetComponentsInChildren<Renderer>(true))
            {
                var orig = mr.sharedMaterials;
                var mapped = new Material[orig.Length];
                for (int i = 0; i < orig.Length; i++)
                {
                    string slotName = orig[i] != null ? orig[i].name : "";
                    mapped[i] = MapSlotMaterial(slotName, palette);
                }
                mr.sharedMaterials = mapped;
            }

            // Ensure feet rest cleanly at local Y = 0 on the turntable pad
            float minY = float.MaxValue;
            foreach (var r in inst.GetComponentsInChildren<Renderer>(true))
            {
                if (r.bounds.min.y < minY) minY = r.bounds.min.y;
            }
            if (minY < float.MaxValue)
            {
                float worldDelta = parent.position.y - minY;
                if (Mathf.Abs(worldDelta) > 0.005f)
                    inst.transform.position += new Vector3(0f, worldDelta, 0f);
            }

            Debug.Log($"[MechKitbashBuilder] Instantiated Blender FBX '{fbxFileName}' ({totalTris} tris) on '{parent.name}'");
            return inst;
        }

        private static Material MapSlotMaterial(string slotName, MechBrandPalette p)
        {
            if (string.IsNullOrEmpty(slotName)) return p.Armor;
            if (slotName.IndexOf("Brand_Decal", StringComparison.OrdinalIgnoreCase) >= 0 || slotName.IndexOf("Decal", StringComparison.OrdinalIgnoreCase) >= 0)
                return p.Decal != null ? p.Decal : p.Armor;
            if (slotName.IndexOf("Optic_Emissive", StringComparison.OrdinalIgnoreCase) >= 0 || slotName.IndexOf("Emissive", StringComparison.OrdinalIgnoreCase) >= 0)
                return p.Emissive != null ? p.Emissive : p.Armor;
            if (slotName.IndexOf("Hydraulic_Chrome", StringComparison.OrdinalIgnoreCase) >= 0 || slotName.IndexOf("Chrome", StringComparison.OrdinalIgnoreCase) >= 0)
                return p.HydraulicChrome != null ? p.HydraulicChrome : p.Frame;
            if (slotName.IndexOf("Frame_Gunmetal", StringComparison.OrdinalIgnoreCase) >= 0 || slotName.IndexOf("Frame", StringComparison.OrdinalIgnoreCase) >= 0)
                return p.Frame != null ? p.Frame : p.Armor;
            if (slotName.IndexOf("Armor_Secondary", StringComparison.OrdinalIgnoreCase) >= 0 || slotName.IndexOf("Secondary", StringComparison.OrdinalIgnoreCase) >= 0)
                return p.Secondary != null ? p.Secondary : p.Armor;
            return p.Armor;
        }

        private static GameObject PlaceNormalizedMesh(Transform parent, string name, Mesh mesh, Vector3 localPos, Vector3 localEuler, Vector3 targetSize, Material mat, bool addBoxCollider)
        {
            var holder = new GameObject(name);
            holder.transform.SetParent(parent, false);
            holder.transform.localPosition = localPos;
            holder.transform.localRotation = Quaternion.Euler(localEuler);

            var child = new GameObject(name + "_Mesh");
            child.transform.SetParent(holder.transform, false);

            var mf = child.AddComponent<MeshFilter>();
            mf.sharedMesh = mesh;
            var mr = child.AddComponent<MeshRenderer>();
            int subCount = Mathf.Max(1, mesh.subMeshCount);
            var mats = new Material[subCount];
            for (int i = 0; i < subCount; i++) mats[i] = mat;
            mr.sharedMaterials = mats;

            var sz = mesh.bounds.size;
            float sx = sz.x > 0.001f ? targetSize.x / sz.x : 1f;
            float sy = sz.y > 0.001f ? targetSize.y / sz.y : 1f;
            float szScale = sz.z > 0.001f ? targetSize.z / sz.z : 1f;
            child.transform.localScale = new Vector3(sx, sy, szScale);
            child.transform.localPosition = -Vector3.Scale(mesh.bounds.center, child.transform.localScale);

            if (addBoxCollider)
            {
                var bc = holder.AddComponent<BoxCollider>();
                bc.size = targetSize;
            }
            return holder;
        }

        private static GameObject MakePrim(Transform parent, PrimitiveType type, string name, Vector3 localPos, Vector3 localEuler, Vector3 scale, Material mat, bool keepCollider)
        {
            var go = GameObject.CreatePrimitive(type);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.localPosition = localPos;
            go.transform.localRotation = Quaternion.Euler(localEuler);
            go.transform.localScale = scale;
            go.GetComponent<MeshRenderer>().sharedMaterial = mat;
            if (!keepCollider)
            {
                var col = go.GetComponent<Collider>();
                if (col != null) Object.DestroyImmediate(col);
            }
            return go;
        }
    }
}
