using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using BS;
using Unity.VisualScripting;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Editor-only scene generator for the AltspaceVR (SideQuest Creator SDK 4.0.50) version of Ironfall Arena.
    /// Hard rules:
    /// - Zero custom runtime C# scripts
    /// - Zero scene Cameras drawing to screen and zero AudioListeners (supplied by Altspace client)
    /// - URP-only palette materials (zero Default-Material)
    /// - Solid standable floor colliders beneath every Spawn anchor (passes SpawnFloorCheck)
    /// - Named objects matching page/src/sceneIds.ts for BS Object Id binding
    /// - Allow-listed Visual Scripting graphs in Assets/Graphs/ (passes ValidateVisualScripting)
    /// </summary>
    public static class IronfallAltspaceSceneBuilder
    {
        private const string ScenePath = "Assets/Scenes/IronfallAltspace.unity";
        private const string ProfilePath = "Assets/Settings/IronfallAltspaceVolume.asset";
        private const string SkyboxPath = "Assets/Settings/IronfallAltspaceSkybox.mat";
        private const string LightingSettingsPath = "Assets/Settings/IronfallAltspaceLighting.lighting";
        private const int LayerUI = 5;
        private const int LayerGrabbable = 20;

        private static Color Hex(string hex) => UnityEngine.ColorUtility.TryParseHtmlString(hex, out var c) ? c : new Color(0.2f, 0.23f, 0.27f, 1f);

        [MenuItem("Ironfall Altspace/Build Frontier Foundry World Scene")]
        public static void BuildWorldScene()
        {
            EnsureFolder("Assets/Scenes");
            EnsureFolder("Assets/Settings");
            EnsureFolder("Assets/Materials");
            EnsureFolder("Assets/Graphs");

            // 1. Generate procedural meshes, audio clips, and allow-listed Visual Scripting graphs
            InvokeStaticIfPresent("IronfallAltspace.Editor.IronfallMeshGenerator", "GenerateAllMeshes");
            InvokeStaticIfPresent("IronfallAltspace.Editor.IronfallAudioGenerator", "GenerateAllAudio");
            IronfallGameplayGraphBuilder.BuildAllGraphs();

            // Apply SideQuest Creator SDK required Project Settings (.NET Standard 2.1, Linear, Single Scene)
            ApplyCreatorSdkProjectSettings();

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // Palette URP Materials (saved as assets so Quest + Windows bundles serialize cleanly)
            var matFloor = SaveLitMat("Mat_DeckGunmetal", Hex("#353B44"), 0.3f, 0.4f);
            var matHull = SaveLitMat("Mat_HullSlate", Hex("#262B33"), 0.55f, 0.38f);
            var matWallRun = SaveLitMat("Mat_WallRunSteel", Hex("#3E4A59"), 0.65f, 0.52f);
            var matConcrete = SaveLitMat("Mat_TrimConcrete", Hex("#535C68"), 0.15f, 0.3f);
            var matOlive = SaveLitMat("Mat_VanguardOlive", Hex("#4F6A56"), 0.45f, 0.48f);
            var matCobalt = SaveLitMat("Mat_StrikerCobalt", Hex("#2F5A8A"), 0.55f, 0.52f);
            var matOchre = SaveLitMat("Mat_HeavyOchre", Hex("#8C6A3A"), 0.55f, 0.45f);
            var matWeapon = SaveLitMat("Mat_WeaponCarbon", Hex("#232830"), 0.72f, 0.58f);
            var matDrone = SaveLitMat("Mat_DroneCrimson", Hex("#B83227"), 0.6f, 0.55f);
            var matCyanGlow = SaveUnlitMat("Mat_CyanRail", Hex("#1CD6FF"), 2.2f);
            var matOrangeGlow = SaveUnlitMat("Mat_OrangeSignal", Hex("#FF5A26"), 2.2f);
            var matAmberGlow = SaveUnlitMat("Mat_AmberBeacon", Hex("#FFB82E"), 2.0f);

            SetupLightingAndAtmosphere();

            // Root Arena Geometry (NO scene Camera, NO AudioListener — Altspace client provides both!)
            var arena = new GameObject("FrontierFoundryArena");
            arena.AddComponent<BSObjectId>();

            // Main Standable Deck Floor (solid BoxCollider beneath origin & every spawn!)
            MakeBox(arena.transform, "MainDeckFloor", new Vector3(0f, -0.5f, 0f), new Vector3(104f, 1f, 104f), matFloor, true);

            // Perimeter Walls
            MakeBox(arena.transform, "WallNorth", new Vector3(0f, 7f, 51f), new Vector3(104f, 14f, 2f), matHull, true);
            MakeBox(arena.transform, "WallSouth", new Vector3(0f, 7f, -51f), new Vector3(104f, 14f, 2f), matHull, true);
            MakeBox(arena.transform, "WallEast", new Vector3(51f, 7f, 0f), new Vector3(2f, 14f, 104f), matHull, true);
            MakeBox(arena.transform, "WallWest", new Vector3(-51f, 7f, 0f), new Vector3(2f, 14f, 104f), matHull, true);

            // Perimeter Trim Strips
            MakeBox(arena.transform, "TrimNorth", new Vector3(0f, 0.35f, 49.9f), new Vector3(98f, 0.35f, 0.25f), matOrangeGlow, false);
            MakeBox(arena.transform, "TrimSouth", new Vector3(0f, 0.35f, -49.9f), new Vector3(98f, 0.35f, 0.25f), matCyanGlow, false);

            // Central Orbital Drop Courtyard
            MakeBox(arena.transform, "CentralDropPad", new Vector3(0f, 0.06f, 0f), new Vector3(18f, 0.12f, 18f), matConcrete, true);
            MakeBox(arena.transform, "CentralRingN", new Vector3(0f, 0.14f, 9f), new Vector3(18f, 0.08f, 0.45f), matAmberGlow, false);
            MakeBox(arena.transform, "CentralRingS", new Vector3(0f, 0.14f, -9f), new Vector3(18f, 0.08f, 0.45f), matAmberGlow, false);

            // 4 Structural Titan Pylons + Catwalks + Ramps
            Vector3[] pylons = {
                new Vector3(-16f, 4.5f, -14f),
                new Vector3(16f, 4.5f, -14f),
                new Vector3(-16f, 4.5f, 14f),
                new Vector3(16f, 4.5f, 14f)
            };
            for (int i = 0; i < pylons.Length; i++)
            {
                MakeBox(arena.transform, $"TitanPylon_{i}", pylons[i], new Vector3(4.5f, 9f, 4.5f), matHull, true);
                MakeBox(arena.transform, $"PylonBand_{i}", pylons[i] + Vector3.up * 3.4f, new Vector3(4.7f, 0.45f, 4.7f), i < 2 ? matCyanGlow : matOrangeGlow, false);
            }

            MakeBox(arena.transform, "CatwalkWest", new Vector3(-16f, 4.5f, 0f), new Vector3(3.6f, 0.5f, 24f), matConcrete, true);
            MakeBox(arena.transform, "CatwalkEast", new Vector3(16f, 4.5f, 0f), new Vector3(3.6f, 0.5f, 24f), matConcrete, true);
            MakeBox(arena.transform, "CatwalkBridge", new Vector3(0f, 5.2f, 0f), new Vector3(28f, 0.5f, 3.2f), matWallRun, true);
            MakeRamp(arena.transform, "RampSW", new Vector3(-16f, 2.2f, -23f), new Vector3(3.5f, 0.4f, 12f), 22f, matConcrete);
            MakeRamp(arena.transform, "RampNE", new Vector3(16f, 2.2f, 23f), new Vector3(3.5f, 0.4f, 12f), -22f, matConcrete);

            // Wall-Run Parkour Corridors (East & West Flanks)
            BuildWallRunPanel(arena.transform, "WallRun_W1", new Vector3(-34f, 4.5f, -18f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matCyanGlow);
            BuildWallRunPanel(arena.transform, "WallRun_W2", new Vector3(-28f, 5.5f, 4f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matCyanGlow);
            BuildWallRunPanel(arena.transform, "WallRun_W3", new Vector3(-34f, 6.2f, 24f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matCyanGlow);

            BuildWallRunPanel(arena.transform, "WallRun_E1", new Vector3(34f, 4.5f, -18f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matOrangeGlow);
            BuildWallRunPanel(arena.transform, "WallRun_E2", new Vector3(28f, 5.5f, 4f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matOrangeGlow);
            BuildWallRunPanel(arena.transform, "WallRun_E3", new Vector3(34f, 6.2f, 24f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matOrangeGlow);

            // Parkour BSSettingsZones (speed, air control, jump boost, reduced gravity along wall-run lanes & Gauntlet)
            var zonesRoot = new GameObject("ParkourZones");
            zonesRoot.transform.SetParent(arena.transform, false);
            BuildParkourZone(zonesRoot.transform, "ParkourZone_WestWallRun", new Vector3(-31f, 5f, 4f), new Vector3(12f, 10f, 62f));
            BuildParkourZone(zonesRoot.transform, "ParkourZone_EastWallRun", new Vector3(31f, 5f, 4f), new Vector3(12f, 10f, 62f));
            BuildParkourZone(zonesRoot.transform, "ParkourZone_Gauntlet", new Vector3(0f, 5f, 39f), new Vector3(82f, 10f, 14f));

            // North Gauntlet Time-Trial Wing
            var gauntlet = new GameObject("GauntletCourse");
            gauntlet.transform.SetParent(arena.transform, false);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_1", new Vector3(-22f, 4.2f, 43.5f), new Vector3(18f, 6.5f, 1.2f), matWallRun, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_2", new Vector3(0f, 4.8f, 34.5f), new Vector3(18f, 6.5f, 1.2f), matWallRun, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_3", new Vector3(22f, 4.2f, 43.5f), new Vector3(18f, 6.5f, 1.2f), matWallRun, matAmberGlow);
            MakeBox(gauntlet.transform, "GauntletSlideBeam", new Vector3(-8f, 2.35f, 39f), new Vector3(1.2f, 1.5f, 7.5f), matOrangeGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishL", new Vector3(38f, 3.5f, 36f), new Vector3(0.8f, 7f, 0.8f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishR", new Vector3(38f, 3.5f, 42f), new Vector3(0.8f, 7f, 0.8f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishTop", new Vector3(38f, 7f, 39f), new Vector3(0.8f, 0.8f, 6.8f), matAmberGlow, true);

            // Imported Frontier Equipment industrial ride structures (re-shaded in Frontier Foundry URP Lit steel)
            PlaceFrontierEquipment(arena.transform, matHull, matWallRun, matConcrete, matAmberGlow);

            // 3 Driveable Titans (cockpit canopy, SDK BSSeat, BSObjectId, BSSyncedObject, TitanDriveAndFire.asset)
            var titanGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.TitanDriveAndFirePath);
            var titanCannonClip = LoadAudio("titan_cannon.wav");
            BuildDriveableTitan(arena.transform, "Titan_Vanguard", new Vector3(-8f, 0f, -26f), matOlive, matHull, matCyanGlow, 9.5f, titanGraph, titanCannonClip);
            BuildDriveableTitan(arena.transform, "Titan_Striker", new Vector3(0f, 0f, -26f), matCobalt, matHull, matCyanGlow, 12.5f, titanGraph, titanCannonClip);
            BuildDriveableTitan(arena.transform, "Titan_Heavy", new Vector3(8f, 0f, -26f), matOchre, matHull, matAmberGlow, 7.0f, titanGraph, titanCannonClip);

            // 2 Weapon Racks (Rack_Militia, Rack_Apex) with Layer 20 Grabbable BSSpawnerObjects
            var weaponGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.PilotWeaponFirePath);
            var carbineClip = LoadAudio("carbine.wav");
            var launcherClip = LoadAudio("launcher.wav");
            BuildWeaponRack(arena.transform, "Rack_Militia", new Vector3(-14f, 0f, -35f), Quaternion.identity, matHull, matWeapon, matCyanGlow, matOrangeGlow, weaponGraph, carbineClip, launcherClip);
            BuildWeaponRack(arena.transform, "Rack_Apex", new Vector3(14f, 0f, 22f), Quaternion.Euler(0f, 180f, 0f), matHull, matWeapon, matOrangeGlow, matAmberGlow, weaponGraph, carbineClip, launcherClip);

            // 6 Shootable AI Target Drones (TargetDrone_1..6)
            BuildTargetDrones(arena.transform, matDrone, matOrangeGlow);

            // Pooled VFX Objects parked under MainDeckFloor (TracerPool_0..7, BlastPool_0..5)
            BuildEffectPools(arena.transform, matCyanGlow, matOrangeGlow);

            // Spatial Ambient Foundry Audio Emitter
            var ambientClip = LoadAudio("ambient_foundry.wav");
            var ambientGo = new GameObject("FoundryAmbientAudio");
            ambientGo.transform.SetParent(arena.transform, false);
            ambientGo.transform.position = new Vector3(0f, 6f, 0f);
            var ambSrc = ambientGo.AddComponent<AudioSource>();
            ambSrc.clip = ambientClip;
            ambSrc.loop = true;
            ambSrc.playOnAwake = true;
            ambSrc.spatialBlend = 0.65f;
            ambSrc.volume = 0.25f;
            ambSrc.minDistance = 8f;
            ambSrc.maxDistance = 85f;

            // UI Panel Anchor Boards (for BS.UI / altspacevr-kit/ui)
            var cmdBoard = MakeBox(arena.transform, "Board_CommandConsole", new Vector3(-5f, 2.2f, -36f), new Vector3(3.6f, 2.2f, 0.15f), matHull, true);
            cmdBoard.AddComponent<BSObjectId>();
            var scoreBoard = MakeBox(arena.transform, "Board_Scoreboard", new Vector3(5f, 2.4f, -36f), new Vector3(4.2f, 2.4f, 0.15f), matHull, true);
            scoreBoard.AddComponent<BSObjectId>();

            // Spawn Anchors (all 0.2m above MainDeckFloor for SpawnFloorCheck compliance, with native BSSpawn + BSObjectId)
            var spawns = new GameObject("SpawnPoints");
            MakeAnchor(spawns.transform, "Spawn_Militia_1", new Vector3(-24f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_2", new Vector3(-8f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_3", new Vector3(8f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_4", new Vector3(24f, 0.2f, -40f), Quaternion.identity, true);

            MakeAnchor(spawns.transform, "Spawn_Apex_1", new Vector3(-24f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_2", new Vector3(-8f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_3", new Vector3(8f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_4", new Vector3(24f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);

            var gateGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.GauntletGateTriggerPath);
            MakeGauntletGate(spawns.transform, "GauntletStart", new Vector3(-38f, 0.2f, 39f), Quaternion.Euler(0f, 90f, 0f), "start", gateGraph);
            MakeGauntletGate(spawns.transform, "GauntletFinish", new Vector3(38f, 0.2f, 39f), Quaternion.Euler(0f, 90f, 0f), "finish", gateGraph);

            // Reflection Probe (AltspaceVR-Kit lighting floor: box-projected reflection probe)
            var probeGo = new GameObject("ArenaReflectionProbe");
            probeGo.transform.position = new Vector3(0f, 8f, 0f);
            var probe = probeGo.AddComponent<ReflectionProbe>();
            probe.mode = ReflectionProbeMode.Baked;
            probe.boxProjection = true;
            probe.size = new Vector3(106f, 28f, 106f);
            probe.resolution = 256;

            // Clear selection so SDK grab-pose / seat preview helpers are never saved into the scene!
            Selection.activeObject = null;

            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();

            // Bake URP Lightmaps + Reflection Probe
            BakeArenaLighting();
            EditorSceneManager.SaveScene(scene, ScenePath);
            AssetDatabase.SaveAssets();

            RunKitChecks();
            Debug.Log($"[IronfallAltspaceSceneBuilder] Built & baked Altspace-compliant Frontier Foundry scene at {ScenePath}");
        }

        private static void PlaceFrontierEquipment(Transform parent, Material matHull, Material matSteel, Material matConcrete, Material matAccent)
        {
            const string folder = "Assets/ThirdParty/FrontierEquipment";
            if (!AssetDatabase.IsValidFolder(folder)) return;

            var equipRoot = new GameObject("FrontierIndustrialStructures");
            equipRoot.transform.SetParent(parent, false);

            var placements = new (string fileHint, Vector3 pos, Vector3 rot, float targetMaxDim, Material primaryMat)[]
            {
                ("Powerrider", new Vector3(-39f, 0f, -34f), new Vector3(0f, 35f, 0f), 11f, matSteel),
                ("SkyRide-Access", new Vector3(39f, 0f, -34f), new Vector3(0f, -35f, 0f), 12f, matHull),
                ("SkyRide-Boardwalk-Arcade", new Vector3(0f, 0f, 46.5f), new Vector3(0f, 180f, 0f), 14f, matConcrete),
            };

            string[] guids = AssetDatabase.FindAssets("t:GameObject", new[] { folder });
            int placedCount = 0;

            foreach (string guid in guids)
            {
                string path = AssetDatabase.GUIDToAssetPath(guid);
                var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(path);
                if (prefab == null) continue;

                // Match against our curated placement slots
                int slotIdx = -1;
                for (int i = 0; i < placements.Length; i++)
                {
                    if (path.IndexOf(placements[i].fileHint, StringComparison.OrdinalIgnoreCase) >= 0)
                    {
                        slotIdx = i;
                        break;
                    }
                }
                if (slotIdx < 0) slotIdx = placedCount % placements.Length;
                var slot = placements[slotIdx];

                var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab, equipRoot.transform);
                if (inst == null) inst = Object.Instantiate(prefab, equipRoot.transform);
                inst.name = "FoundryStructure_" + Path.GetFileNameWithoutExtension(path);

                // Strip any embedded cameras, audio listeners, or lights from imported third-party files
                foreach (var cam in inst.GetComponentsInChildren<Camera>(true)) Object.DestroyImmediate(cam);
                foreach (var al in inst.GetComponentsInChildren<AudioListener>(true)) Object.DestroyImmediate(al);
                foreach (var l in inst.GetComponentsInChildren<Light>(true)) Object.DestroyImmediate(l);
                foreach (var anim in inst.GetComponentsInChildren<Animator>(true)) Object.DestroyImmediate(anim);

                // Re-shade all MeshRenderers in Frontier Foundry URP Lit steel/emissive materials
                var renderers = inst.GetComponentsInChildren<MeshRenderer>(true);
                Bounds bounds = new Bounds(Vector3.zero, Vector3.zero);
                bool hasBounds = false;
                int rIdx = 0;
                foreach (var mr in renderers)
                {
                    int matCount = Mathf.Max(1, mr.sharedMaterials.Length);
                    var mats = new Material[matCount];
                    for (int m = 0; m < matCount; m++)
                    {
                        mats[m] = (rIdx % 5 == 4 && m == matCount - 1) ? matAccent : (m % 2 == 0 ? slot.primaryMat : matHull);
                    }
                    mr.sharedMaterials = mats;
                    if (!hasBounds) { bounds = mr.bounds; hasBounds = true; }
                    else bounds.Encapsulate(mr.bounds);
                    rIdx++;
                }

                // Normalize scale so imported meshes sit cleanly on the deck at targetMaxDim
                float scaleFactor = 1f;
                if (hasBounds)
                {
                    float maxDim = Mathf.Max(bounds.size.x, Mathf.Max(bounds.size.y, bounds.size.z));
                    if (maxDim > 0.01f) scaleFactor = slot.targetMaxDim / maxDim;
                }
                inst.transform.localScale = Vector3.one * scaleFactor;
                inst.transform.localRotation = Quaternion.Euler(slot.rot);

                // Ground bottom of bounds onto y = 0
                float minY = 0f;
                bool recalc = false;
                foreach (var mr in inst.GetComponentsInChildren<MeshRenderer>(true))
                {
                    if (!recalc) { minY = mr.bounds.min.y; recalc = true; }
                    else minY = Mathf.Min(minY, mr.bounds.min.y);
                }
                inst.transform.position = new Vector3(slot.pos.x, slot.pos.y - minY, slot.pos.z);

                // Mark static for lightmapping
                foreach (var tr in inst.GetComponentsInChildren<Transform>(true))
                {
                    tr.gameObject.isStatic = true;
                }

                placedCount++;
                Debug.Log($"[IronfallAltspaceSceneBuilder] Placed FrontierEquipment '{inst.name}' from {path}");
            }
        }

        private static void BuildDriveableTitan(
            Transform parent,
            string name,
            Vector3 pos,
            Material hullMat,
            Material frameMat,
            Material eyeMat,
            float moveSpeed,
            ScriptGraphAsset driveGraph,
            AudioClip cannonClip)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.AddComponent<BSObjectId>();

            var rb = root.AddComponent<Rigidbody>();
            rb.mass = 250f;
            rb.linearDamping = 2.5f;
            rb.angularDamping = 4f;
            rb.interpolation = RigidbodyInterpolation.Interpolate;
            rb.constraints = RigidbodyConstraints.FreezeRotationX | RigidbodyConstraints.FreezeRotationZ;

            // Smooth capsule collider so the Titan glides across deck seams
            var cap = root.AddComponent<CapsuleCollider>();
            cap.center = new Vector3(0f, 2.5f, 0f);
            cap.radius = 1.45f;
            cap.height = 5.0f;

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
            audioSrc.maxDistance = 65f;
            audioSrc.volume = 0.85f;

            // Visual sub-parts using generated procedural meshes from Assets/Meshes/ (graceful primitive fallback)
            AddMeshPart(root.transform, "LegL", "TitanLegSegment.asset", new Vector3(-0.95f, 1.35f, 0f), Vector3.one, new Vector3(0.65f, 2.7f, 0.75f), hullMat);
            AddMeshPart(root.transform, "LegR", "TitanLegSegment.asset", new Vector3(0.95f, 1.35f, 0f), Vector3.one, new Vector3(0.65f, 2.7f, 0.75f), hullMat);
            var pelvis = MakeBox(root.transform, "PelvisHub", new Vector3(0f, 2.65f, 0.05f), new Vector3(2.35f, 0.75f, 1.35f), frameMat, false);
            pelvis.isStatic = false;
            var hipL = MakeBox(root.transform, "HipJointL", new Vector3(-0.95f, 2.35f, 0f), new Vector3(0.55f, 0.65f, 0.65f), frameMat, false);
            hipL.isStatic = false;
            var hipR = MakeBox(root.transform, "HipJointR", new Vector3(0.95f, 2.35f, 0f), new Vector3(0.55f, 0.65f, 0.65f), frameMat, false);
            hipR.isStatic = false;
            AddMeshPart(root.transform, "Chassis", "TitanChassisHull.asset", new Vector3(0f, 3.65f, 0.1f), Vector3.one, new Vector3(2.6f, 2.2f, 2.0f), hullMat);
            AddMeshPart(root.transform, "ShoulderL", "TitanPauldron.asset", new Vector3(-1.65f, 4.55f, 0f), Vector3.one, new Vector3(0.85f, 0.9f, 1.1f), frameMat);
            AddMeshPart(root.transform, "ShoulderR", "TitanPauldron.asset", new Vector3(1.65f, 4.55f, 0f), Vector3.one, new Vector3(0.85f, 0.9f, 1.1f), frameMat);
            AddMeshPart(root.transform, "Autocannon", "TitanAutocannon.asset", new Vector3(1.85f, 3.4f, 1.75f), Vector3.one, new Vector3(0.45f, 0.5f, 2.5f), frameMat);
            AddMeshPart(root.transform, "Broadsword", "TitanBroadsword.asset", new Vector3(-1.85f, 3.25f, 0.9f), Vector3.one, new Vector3(0.22f, 0.35f, 2.4f), frameMat);

            // Glowing sensor eye
            var eye = MakeBox(root.transform, "EyeSensor", new Vector3(0f, 4.05f, 1.2f), new Vector3(0.65f, 0.4f, 0.15f), eyeMat, false);
            eye.isStatic = false;

            // Diegetic VR Cockpit Canopy framing seated player view
            var canopy = AddMeshPart(root.transform, "TitanCockpitCanopy", "TitanCockpitCanopy.asset", new Vector3(0f, 3.7f, 0.35f), Vector3.one, new Vector3(1.6f, 1.4f, 1.6f), frameMat);
            canopy.isStatic = false;

            // SDK Seat inside cockpit (clickable on Layer 5 UI so players can click to embark, jump to eject)
            var seatGo = new GameObject("CockpitSeat");
            seatGo.transform.SetParent(root.transform, false);
            seatGo.transform.localPosition = new Vector3(0f, 3.65f, 0.25f);
            seatGo.layer = LayerUI;

            var seatClickCol = seatGo.AddComponent<BoxCollider>();
            seatClickCol.isTrigger = true;
            seatClickCol.size = new Vector3(2.2f, 2.4f, 2.2f);
            seatClickCol.center = new Vector3(0f, -0.4f, 0.2f);

            var seat = seatGo.AddComponent<BSSeat>();
            var seatSo = new SerializedObject(seat);
            seatSo.FindProperty("unseatOnMove").boolValue = false;
            seatSo.FindProperty("unseatOnJump").boolValue = true;
            seatSo.FindProperty("useExitPosition").boolValue = true;
            seatSo.FindProperty("exitPosition").vector3Value = new Vector3(0f, -2.5f, 3.4f);
            seatSo.FindProperty("viewMode").enumValueIndex = (int)SeatViewMode.UprightFollowYaw;
            seatSo.ApplyModifiedPropertiesWithoutUndo();

            // Increase pointer range so players standing on the ground can click the Titan cockpit to embark!
            var ptrRange = seatGo.GetComponent<BSPointerRange>();
            if (ptrRange != null)
            {
                var prSo = new SerializedObject(ptrRange);
                var rangeProp = prSo.FindProperty("range") ?? prSo.FindProperty("maxRange") ?? prSo.FindProperty("pointerRange");
                if (rangeProp != null)
                {
                    rangeProp.floatValue = 8f;
                    prSo.ApplyModifiedPropertiesWithoutUndo();
                }
            }

            // Declare Object variables & attach TitanDriveAndFire.asset ScriptMachine
            var vars = root.AddComponent<Variables>();
            vars.declarations.Set("moveY", 0f);
            vars.declarations.Set("turnX", 0f);
            vars.declarations.Set("moveSpeed", moveSpeed);
            vars.declarations.Set("turnSpeed", 75f);
            vars.declarations.Set("weaponKind", "titan_cannon");
            vars.declarations.Set("isAntiTitan", "true");

            if (driveGraph != null)
            {
                var sm = root.AddComponent<ScriptMachine>();
                sm.nest.SwitchToMacro(driveGraph);
            }
        }

        private static void BuildWeaponRack(
            Transform parent,
            string rackName,
            Vector3 pos,
            Quaternion rot,
            Material rackMat,
            Material weaponMat,
            Material accentMat,
            Material launcherAccentMat,
            ScriptGraphAsset weaponGraph,
            AudioClip carbineClip,
            AudioClip launcherClip)
        {
            var rack = new GameObject(rackName);
            rack.transform.SetParent(parent, false);
            rack.transform.SetPositionAndRotation(pos, rot);
            rack.AddComponent<BSObjectId>();

            MakeBox(rack.transform, "RackBase", new Vector3(0f, 0.5f, 0f), new Vector3(3.4f, 1.0f, 0.9f), rackMat, true);
            MakeBox(rack.transform, "RackBackboard", new Vector3(0f, 1.45f, -0.35f), new Vector3(3.4f, 1.1f, 0.16f), rackMat, true);
            MakeBox(rack.transform, "RackHeaderTrim", new Vector3(0f, 2.02f, -0.35f), new Vector3(3.4f, 0.1f, 0.2f), accentMat, false);

            // R-201 Carbine Spawner (Layer 20 Grabbable)
            BuildWeaponSpawner(
                rack.transform,
                $"{rackName}_Carbine",
                new Vector3(-0.85f, 1.32f, 0.05f),
                "Weapon_R201_Carbine.asset",
                new Vector3(0.08f, 0.22f, 0.68f),
                weaponMat,
                accentMat,
                "carbine",
                "false",
                0.12f,
                weaponGraph,
                carbineClip
            );

            // MGL-4 Anti-Titan Launcher Spawner (Layer 20 Grabbable)
            BuildWeaponSpawner(
                rack.transform,
                $"{rackName}_Launcher",
                new Vector3(0.85f, 1.32f, 0.05f),
                "Weapon_MGL4_Launcher.asset",
                new Vector3(0.14f, 0.26f, 0.78f),
                weaponMat,
                launcherAccentMat,
                "launcher",
                "true",
                0.55f,
                weaponGraph,
                launcherClip
            );
        }

        private static void BuildWeaponSpawner(
            Transform parent,
            string spawnerName,
            Vector3 localPos,
            string meshFileName,
            Vector3 fallbackScale,
            Material weaponMat,
            Material railMat,
            string weaponKind,
            string isAntiTitan,
            float fireRate,
            ScriptGraphAsset weaponGraph,
            AudioClip fireClip)
        {
            var go = new GameObject(spawnerName);
            go.transform.SetParent(parent, false);
            go.transform.localPosition = localPos;
            go.transform.localScale = Vector3.one; // NEVER squash spawner root scale!
            go.layer = LayerGrabbable;

            go.AddComponent<BSObjectId>();

            var rb = go.AddComponent<Rigidbody>();
            rb.isKinematic = true;
            rb.mass = 1.5f;

            var col = go.AddComponent<BoxCollider>();
            col.size = new Vector3(0.16f, 0.26f, 0.72f);

            var spawner = go.AddComponent<BSSpawnerObject>();
            var spSo = new SerializedObject(spawner);
            spSo.FindProperty("maxSpawned").intValue = 8;
            spSo.FindProperty("forceKinematic").boolValue = true;
            spSo.ApplyModifiedPropertiesWithoutUndo();

            var synced = go.AddComponent<BSSyncedObject>();
            var sySo = new SerializedObject(synced);
            sySo.FindProperty("syncPosition").boolValue = true;
            sySo.FindProperty("syncRotation").boolValue = true;
            sySo.FindProperty("takeOwnershipOnGrab").boolValue = true;
            sySo.FindProperty("resetAfterSeconds").floatValue = 20f;
            sySo.ApplyModifiedPropertiesWithoutUndo();

            var grab = go.AddComponent<BSGrabHandle>();
            var grSo = new SerializedObject(grab);
            grSo.FindProperty("grabType").enumValueIndex = (int)BSGrabType.Point;
            grSo.FindProperty("grabRadius").floatValue = 0.025f;
            grSo.ApplyModifiedPropertiesWithoutUndo();

            var held = go.AddComponent<BSHeldEvents>();
            var heSo = new SerializedObject(held);
            heSo.FindProperty("sensitivity").floatValue = 0.45f;
            heSo.FindProperty("fireRate").floatValue = fireRate;
            heSo.FindProperty("auto").boolValue = weaponKind == "carbine";
            heSo.ApplyModifiedPropertiesWithoutUndo();

            var audioSrc = go.AddComponent<AudioSource>();
            audioSrc.clip = fireClip;
            audioSrc.playOnAwake = false;
            audioSrc.spatialBlend = 1f;
            audioSrc.minDistance = 2f;
            audioSrc.maxDistance = 45f;
            audioSrc.volume = 0.8f;

            // Visual child mesh
            var meshGo = AddMeshPart(go.transform, "Model", meshFileName, Vector3.zero, Vector3.one, fallbackScale, weaponMat);
            meshGo.layer = LayerGrabbable;
            meshGo.isStatic = false;
            var rail = MakeBox(go.transform, "SightRail", new Vector3(0f, 0.12f, 0.1f), new Vector3(0.03f, 0.025f, 0.32f), railMat, false);
            rail.layer = LayerGrabbable;
            rail.isStatic = false;

            var vars = go.AddComponent<Variables>();
            vars.declarations.Set("weaponKind", weaponKind);
            vars.declarations.Set("isAntiTitan", isAntiTitan);

            if (weaponGraph != null)
            {
                var sm = go.AddComponent<ScriptMachine>();
                sm.nest.SwitchToMacro(weaponGraph);
            }
        }

        private static void BuildParkourZone(Transform parent, string name, Vector3 pos, Vector3 size)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;

            var zone = go.AddComponent<BSSettingsZone>();
            var so = new SerializedObject(zone);
            so.FindProperty("shape").enumValueIndex = (int)BSSettingsZone.ZoneShape.Box;
            so.FindProperty("center").vector3Value = Vector3.zero;
            so.FindProperty("size").vector3Value = size;
            so.FindProperty("applies").enumValueIndex = (int)BSZoneTracker.Applies.WhileInside;

            var changes = so.FindProperty("changes");
            var entries = new (string key, float val)[]
            {
                ("physics_move_speed", 6.2f),
                ("physics_move_acceleration", 9.0f),
                ("physics_air_control_speed", 5.5f),
                ("physics_jump_strength", 1.75f),
                ("physics_gravity", 7.2f),
            };
            changes.arraySize = entries.Length;
            for (int i = 0; i < entries.Length; i++)
            {
                var elem = changes.GetArrayElementAtIndex(i);
                elem.FindPropertyRelative("key").stringValue = entries[i].key;
                elem.FindPropertyRelative("value").floatValue = entries[i].val;
            }
            so.ApplyModifiedPropertiesWithoutUndo();
        }

        private static void BuildTargetDrones(Transform parent, Material droneMat, Material glowMat)
        {
            var dronesRoot = new GameObject("TargetDrones");
            dronesRoot.transform.SetParent(parent, false);

            Vector3[] positions =
            {
                new Vector3(-10f, 3.2f, -12f),
                new Vector3(0f, 3.8f, -6f),
                new Vector3(10f, 3.2f, -12f),
                new Vector3(-22f, 4.5f, 4f),
                new Vector3(22f, 4.5f, 4f),
                new Vector3(0f, 5.2f, 39f),
            };

            var droneMesh = LoadMesh("TargetDrone.asset");
            for (int i = 0; i < positions.Length; i++)
            {
                var go = new GameObject($"TargetDrone_{i + 1}");
                go.transform.SetParent(dronesRoot.transform, false);
                go.transform.localPosition = positions[i];
                go.AddComponent<BSObjectId>();

                var col = go.AddComponent<SphereCollider>();
                col.radius = 0.85f;
                col.isTrigger = false; // Raycastable!

                var mf = go.AddComponent<MeshFilter>();
                var mr = go.AddComponent<MeshRenderer>();
                if (droneMesh != null)
                {
                    mf.sharedMesh = droneMesh;
                }
                else
                {
                    var tmp = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                    mf.sharedMesh = tmp.GetComponent<MeshFilter>().sharedMesh;
                    Object.DestroyImmediate(tmp);
                }
                mr.sharedMaterial = droneMat;

                var ring = MakeBox(go.transform, "CoreBeacon", Vector3.zero, new Vector3(0.45f, 0.45f, 0.45f), glowMat, false);
                ring.isStatic = false;
            }
        }

        private static void BuildEffectPools(Transform parent, Material tracerMat, Material blastMat)
        {
            var poolRoot = new GameObject("EffectPools");
            poolRoot.transform.SetParent(parent, false);

            var shardMesh = LoadMesh("VfxBurstShard.asset");

            for (int i = 0; i < 8; i++)
            {
                var go = CreatePooledVfx(poolRoot.transform, $"TracerPool_{i}", new Vector3(-20f + i * 2f, -12f, 0f), new Vector3(0.12f, 0.12f, 1.4f), shardMesh, tracerMat);
                go.AddComponent<BSObjectId>();
            }
            for (int i = 0; i < 6; i++)
            {
                var go = CreatePooledVfx(poolRoot.transform, $"BlastPool_{i}", new Vector3(-20f + i * 2f, -14f, 0f), new Vector3(0.9f, 0.9f, 0.9f), shardMesh, blastMat);
                go.AddComponent<BSObjectId>();
            }
        }

        private static GameObject CreatePooledVfx(Transform parent, string name, Vector3 pos, Vector3 scale, Mesh mesh, Material mat)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.transform.localScale = scale;
            var mf = go.AddComponent<MeshFilter>();
            var mr = go.AddComponent<MeshRenderer>();
            if (mesh != null)
            {
                mf.sharedMesh = mesh;
            }
            else
            {
                var tmp = GameObject.CreatePrimitive(PrimitiveType.Cube);
                mf.sharedMesh = tmp.GetComponent<MeshFilter>().sharedMesh;
                Object.DestroyImmediate(tmp);
            }
            mr.sharedMaterial = mat;
            return go;
        }

        private static void MakeGauntletGate(Transform parent, string name, Vector3 pos, Quaternion rot, string gateName, ScriptGraphAsset gateGraph)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            go.transform.SetPositionAndRotation(pos, rot);
            go.AddComponent<BSObjectId>();

            var col = go.AddComponent<BoxCollider>();
            col.isTrigger = true;
            col.center = new Vector3(0f, 3f, 0f);
            col.size = new Vector3(6f, 6f, 2.5f);

            var vars = go.AddComponent<Variables>();
            vars.declarations.Set("gateName", gateName);

            if (gateGraph != null)
            {
                var sm = go.AddComponent<ScriptMachine>();
                sm.nest.SwitchToMacro(gateGraph);
            }
        }

        private static void BakeArenaLighting()
        {
            var settings = AssetDatabase.LoadAssetAtPath<LightingSettings>(LightingSettingsPath);
            if (settings == null)
            {
                settings = new LightingSettings { name = "IronfallAltspaceLighting" };
                AssetDatabase.CreateAsset(settings, LightingSettingsPath);
            }
            settings.lightmapper = LightingSettings.Lightmapper.ProgressiveCPU;
            settings.lightmapResolution = 8f;
            settings.lightmapMaxSize = 1024;
            settings.directSampleCount = 16;
            settings.indirectSampleCount = 64;
            settings.environmentSampleCount = 64;
            settings.maxBounces = 2;
            settings.compressLightmaps = true;
            EditorUtility.SetDirty(settings);

            Lightmapping.lightingSettings = settings;
            Lightmapping.giWorkflowMode = Lightmapping.GIWorkflowMode.OnDemand;
            Lightmapping.Bake();
        }

        private static void ApplyCreatorSdkProjectSettings()
        {
            PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.SetApiCompatibilityLevel(UnityEditor.Build.NamedBuildTarget.Standalone, ApiCompatibilityLevel.NET_Standard);
            PlayerSettings.SetApiCompatibilityLevel(UnityEditor.Build.NamedBuildTarget.Android, ApiCompatibilityLevel.NET_Standard);

            // Enforce single-scene project rule by removing unused URP SampleScene if present
            if (AssetDatabase.AssetPathExists("Assets/Scenes/SampleScene.unity"))
            {
                AssetDatabase.DeleteAsset("Assets/Scenes/SampleScene.unity");
            }
        }

        private static void InvokeStaticIfPresent(string fullTypeName, string methodName)
        {
            foreach (var asm in AppDomain.CurrentDomain.GetAssemblies())
            {
                var t = asm.GetType(fullTypeName);
                if (t == null) continue;
                var m = t.GetMethod(methodName, BindingFlags.Public | BindingFlags.Static);
                if (m != null)
                {
                    m.Invoke(null, null);
                    return;
                }
            }
            Debug.LogWarning($"[IronfallAltspaceSceneBuilder] Optional generator {fullTypeName}.{methodName} not found yet.");
        }

        [MenuItem("Ironfall Altspace/Run Creator SDK FixAll")]
        public static void RunSdkFixAll()
        {
            foreach (var asm in AppDomain.CurrentDomain.GetAssemblies())
            {
                var setupType = asm.GetType("BS.SDKEditor.Setup.ProjectSetup");
                if (setupType == null) continue;
                var fixAll = setupType.GetMethod("FixAll", BindingFlags.Public | BindingFlags.Static);
                if (fixAll != null)
                {
                    var res = fixAll.Invoke(null, new object[] { null });
                    AssetDatabase.SaveAssets();
                    AssetDatabase.Refresh();
                    Debug.Log($"[IronfallAltspaceSceneBuilder] Creator SDK ProjectSetup.FixAll() completed: {res}");
                    return;
                }
            }
            Debug.LogWarning("[IronfallAltspaceSceneBuilder] BS.SDKEditor.Setup.ProjectSetup not found.");
        }

        [MenuItem("Ironfall Altspace/Run Builder Pre-Build Checklist")]
        public static void RunBuilderChecklist()
        {
            var sb = new System.Text.StringBuilder();
            foreach (var asm in AppDomain.CurrentDomain.GetAssemblies())
            {
                var clType = asm.GetType("BS.SDKEditor.BuildChecks.BuildChecklist");
                if (clType == null) continue;
                var runMethod = clType.GetMethod("Run", new[] { typeof(string), typeof(BuildTarget[]), typeof(bool), typeof(Action<string, float>) });
                if (runMethod != null)
                {
                    var result = runMethod.Invoke(null, new object[] { ScenePath, null, true, null });
                    var summary = result.GetType().GetProperty("Summary")?.GetValue(result)?.ToString();
                    sb.AppendLine($"Summary: {summary}");
                    var issues = result.GetType().GetProperty("Issues")?.GetValue(result) as System.Collections.IEnumerable;
                    if (issues != null)
                    {
                        foreach (var issue in issues)
                        {
                            var sev = issue.GetType().GetProperty("Severity")?.GetValue(issue);
                            var title = issue.GetType().GetProperty("Title")?.GetValue(issue);
                            var detail = issue.GetType().GetProperty("Detail")?.GetValue(issue) ?? issue.GetType().GetProperty("Message")?.GetValue(issue);
                            sb.AppendLine($"[{sev}] {title} — {detail}");
                        }
                    }
                    break;
                }
            }
            string report = sb.ToString();
            File.WriteAllText("checklist_report.txt", report);
            Debug.Log("[IronfallAltspaceSceneBuilder] BuildChecklist:\n" + report);
        }

        private static void RunKitChecks()
        {
            foreach (var asm in AppDomain.CurrentDomain.GetAssemblies())
            {
                var spawnCheck = asm.GetType("AltspaceVRKit.SceneChecks.SpawnFloorCheck");
                var reportMethod = spawnCheck?.GetMethod("Report", BindingFlags.Public | BindingFlags.Static);
                if (reportMethod != null)
                {
                    var result = reportMethod.Invoke(null, null);
                    Debug.Log($"[IronfallAltspaceSceneBuilder] SpawnFloorCheck: {result}");
                    break;
                }
            }
        }

        private static void SetupLightingAndAtmosphere()
        {
            var lightGo = new GameObject("FrontierSunKey");
            var light = lightGo.AddComponent<Light>();
            light.type = LightType.Directional;
            light.color = Hex("#FFE6C4");
            light.intensity = 1.25f;
            light.shadows = LightShadows.Soft;
            light.lightmapBakeType = LightmapBakeType.Mixed;
            lightGo.transform.rotation = Quaternion.Euler(42f, 34f, 0f);

            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = Hex("#5C7FA3");
            RenderSettings.ambientEquatorColor = Hex("#3C4A5C");
            RenderSettings.ambientGroundColor = Hex("#2A2622");
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = Hex("#2B3544");
            RenderSettings.fogDensity = 0.0042f;

            Shader skyShader = Shader.Find("Skybox/Procedural");
            if (skyShader != null)
            {
                var skyMat = AssetDatabase.LoadAssetAtPath<Material>(SkyboxPath);
                if (skyMat == null)
                {
                    skyMat = new Material(skyShader) { name = "IronfallAltspaceSkybox" };
                    AssetDatabase.CreateAsset(skyMat, SkyboxPath);
                }
                skyMat.SetColor("_SkyTint", Hex("#5C7FA3"));
                skyMat.SetColor("_GroundColor", Hex("#171B22"));
                skyMat.SetFloat("_Exposure", 1.15f);
                skyMat.SetFloat("_AtmosphereThickness", 0.9f);
                EditorUtility.SetDirty(skyMat);
                RenderSettings.skybox = skyMat;
            }

            var volGo = new GameObject("GlobalPostProcessVolume");
            var vol = volGo.AddComponent<Volume>();
            vol.isGlobal = true;
            var profile = AssetDatabase.LoadAssetAtPath<VolumeProfile>(ProfilePath);
            if (profile == null)
            {
                profile = ScriptableObject.CreateInstance<VolumeProfile>();
                var tone = profile.Add<Tonemapping>(true);
                tone.mode.overrideState = true;
                tone.mode.value = TonemappingMode.ACES;

                var bloom = profile.Add<Bloom>(true);
                bloom.threshold.overrideState = true;
                bloom.threshold.value = 1.1f;
                bloom.intensity.overrideState = true;
                bloom.intensity.value = 0.32f;

                AssetDatabase.CreateAsset(profile, ProfilePath);
            }
            vol.sharedProfile = profile;
        }

        private static GameObject AddMeshPart(Transform parent, string name, string meshFileName, Vector3 localPos, Vector3 meshScale, Vector3 fallbackCubeScale, Material mat)
        {
            var mesh = LoadMesh(meshFileName);
            if (mesh != null)
            {
                var go = new GameObject(name);
                go.transform.SetParent(parent, false);
                go.transform.localPosition = localPos;
                go.transform.localScale = meshScale;
                var mf = go.AddComponent<MeshFilter>();
                mf.sharedMesh = mesh;
                var mr = go.AddComponent<MeshRenderer>();
                mr.sharedMaterial = mat;
                return go;
            }
            var box = MakeBox(parent, name, localPos, fallbackCubeScale, mat, false);
            box.isStatic = false;
            return box;
        }

        private static Mesh LoadMesh(string fileName)
        {
            return AssetDatabase.LoadAssetAtPath<Mesh>($"Assets/Meshes/{fileName}");
        }

        private static AudioClip LoadAudio(string fileName)
        {
            return AssetDatabase.LoadAssetAtPath<AudioClip>($"Assets/Audio/{fileName}");
        }

        private static void BuildWallRunPanel(Transform parent, string name, Vector3 pos, Vector3 scale, Material panelMat, Material glowMat)
        {
            var panel = MakeBox(parent, name, pos, scale, panelMat, true);
            MakeBox(panel.transform, name + "_TopRail", new Vector3(0f, 0.46f, 0f), new Vector3(1.06f, 0.04f, 1.01f), glowMat, false);
            MakeBox(panel.transform, name + "_BotRail", new Vector3(0f, -0.46f, 0f), new Vector3(1.06f, 0.04f, 1.01f), glowMat, false);
        }

        private static GameObject MakeBox(Transform parent, string name, Vector3 pos, Vector3 scale, Material mat, bool collider)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.transform.localScale = scale;
            go.GetComponent<MeshRenderer>().sharedMaterial = mat;
            go.isStatic = true;
            if (!collider) Object.DestroyImmediate(go.GetComponent<Collider>());
            return go;
        }

        private static void MakeRamp(Transform parent, string name, Vector3 pos, Vector3 scale, float pitchDeg, Material mat)
        {
            var go = MakeBox(parent, name, pos, scale, mat, true);
            go.transform.localRotation = Quaternion.Euler(pitchDeg, 0f, 0f);
        }

        private static void MakeAnchor(Transform parent, string name, Vector3 pos, Quaternion rot, bool addSdkSpawn)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            go.transform.SetPositionAndRotation(pos, rot);
            go.AddComponent<BSObjectId>();
            if (addSdkSpawn) go.AddComponent<BSSpawn>();
        }

        private static Material SaveLitMat(string name, Color color, float metallic, float smoothness)
        {
            string path = $"Assets/Materials/{name}.mat";
            var existing = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (existing != null) return existing;
            var mat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = name };
            mat.SetColor("_BaseColor", color);
            mat.SetFloat("_Metallic", metallic);
            mat.SetFloat("_Smoothness", smoothness);
            AssetDatabase.CreateAsset(mat, path);
            return mat;
        }

        private static Material SaveUnlitMat(string name, Color color, float intensity)
        {
            string path = $"Assets/Materials/{name}.mat";
            var existing = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (existing != null) return existing;
            var mat = new Material(Shader.Find("Universal Render Pipeline/Unlit")) { name = name };
            mat.SetColor("_BaseColor", color * intensity);
            AssetDatabase.CreateAsset(mat, path);
            return mat;
        }

        private static void EnsureFolder(string path)
        {
            string[] parts = path.Split('/');
            string cur = parts[0];
            for (int i = 1; i < parts.Length; i++)
            {
                string next = cur + "/" + parts[i];
                if (!AssetDatabase.IsValidFolder(next)) AssetDatabase.CreateFolder(cur, parts[i]);
                cur = next;
            }
        }
    }
}
