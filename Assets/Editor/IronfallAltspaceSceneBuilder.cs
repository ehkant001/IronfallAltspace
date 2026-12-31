using System;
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
    /// Editor-only scene generator for the AltspaceVR (SideQuest Creator SDK 4.0.50)
    /// Frontier Foundry Battlefield & Mech Proving Grounds (Ironfall Arena).
    /// Hard rules:
    /// - Zero custom runtime C# scripts
    /// - Zero scene Cameras drawing to screen and zero AudioListeners (supplied by Altspace client)
    /// - URP-only 1024x1024 PBR Arena & Brand materials (zero Default-Material, zero flat gray planes)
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
        private const string EquipmentFolder = "Assets/ThirdParty/FrontierEquipment";
        private const int LayerGrabbable = 20;

        private static Color Hex(string hex) => UnityEngine.ColorUtility.TryParseHtmlString(hex, out var c) ? c : new Color(0.2f, 0.23f, 0.27f, 1f);

        [MenuItem("Ironfall Altspace/Build Frontier Foundry World Scene")]
        public static void BuildWorldScene()
        {
            EnsureFolder("Assets/Scenes");
            EnsureFolder("Assets/Settings");
            EnsureFolder("Assets/Materials");
            EnsureFolder("Assets/Graphs");

            // 1. Generate 1024x1024 Arena PBR materials, Brand PBR materials, procedural meshes, audio, and VS graphs
            IronfallArenaMaterials.GenerateAllArenaMaterials();
            IronfallBrandMaterials.GenerateAllBrandMaterials();
            InvokeStaticIfPresent("IronfallAltspace.Editor.IronfallMeshGenerator", "GenerateAllMeshes");
            InvokeStaticIfPresent("IronfallAltspace.Editor.IronfallAudioGenerator", "GenerateAllAudio");
            IronfallGameplayGraphBuilder.BuildAllGraphs();

            // Apply SideQuest Creator SDK required Project Settings (.NET Standard 2.1, Linear, Single Scene)
            ApplyCreatorSdkProjectSettings();

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // Load 1024x1024 Studio PBR Arena Materials (zero flat gray surfaces!)
            var arenaMats = IronfallArenaMaterials.LoadArenaSet();
            var matDeck = arenaMats.FoundryDeckPlating;
            var matLane = arenaMats.TacticalConcreteLane;
            var matBlastWall = arenaMats.RibbedBlastWall;
            var matGrating = arenaMats.CatwalkGrating;
            var matHazard = arenaMats.HazardConcrete;
            var matSteel = arenaMats.WeatheredSteelTrim;

            // Fallback, Chrome & Emissive Accent Materials
            var matHull = SaveLitMat("Mat_HullSlate", Hex("#242932"), 0.62f, 0.48f);
            var matChrome = SaveLitMat("Mat_HydraulicChrome", Hex("#DCE3EC"), 0.96f, 0.90f);
            var matOlive = SaveLitMat("Mat_VanguardOlive", Hex("#4F6A56"), 0.55f, 0.56f);
            var matCobalt = SaveLitMat("Mat_StrikerCobalt", Hex("#213B63"), 0.62f, 0.58f);
            var matOchre = SaveLitMat("Mat_HeavyOchre", Hex("#1D2128"), 0.65f, 0.58f);
            var matWeapon = SaveLitMat("Mat_WeaponCarbon", Hex("#232830"), 0.72f, 0.58f);
            var matDrone = SaveLitMat("Mat_DroneCrimson", Hex("#B83227"), 0.62f, 0.55f);
            var matCyanGlow = SaveUnlitMat("Mat_CyanRail", Hex("#1CD6FF"), 2.2f);
            var matOrangeGlow = SaveUnlitMat("Mat_OrangeSignal", Hex("#FF6A2B"), 2.2f);
            var matAmberGlow = SaveUnlitMat("Mat_AmberBeacon", Hex("#FFB82E"), 2.0f);
            var matTealGlow = SaveUnlitMat("Mat_TealOptic", Hex("#28E5C0"), 2.2f);

            SetupGoldenHourAtmosphere();

            // Load real V94_VIS_* ride meshes
            var rideLib = MechKitbashBuilder.LoadRideMeshLibrary();

            // Root Arena Geometry (NO scene Camera, NO AudioListener — Altspace client provides both!)
            var arena = new GameObject("FrontierFoundryArena");
            arena.AddComponent<BSObjectId>();

            // Main Standable Deck Floor (bolted steel diamond-tread plating beneath origin & every spawn!)
            MakeBox(arena.transform, "MainDeckFloor", new Vector3(0f, -0.5f, 0f), new Vector3(104f, 1f, 104f), matDeck, true);

            // =========================================================================
            // 1. PERIMETER FORTRESS, BLAST BUTTRESSES, SILOS, PIPE BRIDGES & SKYLINE
            // =========================================================================
            BuildPerimeterFortressAndSkyline(arena.transform, matBlastWall, matSteel, matHazard, matGrating, matCyanGlow, matOrangeGlow, matAmberGlow);

            // =========================================================================
            // 2. SOUTH MECH BAY (ZERO REGRESSION — 3 Approved Mechs, Turntables, Studio Lights)
            // =========================================================================
            var mechBay = new GameObject("MechBay");
            mechBay.transform.SetParent(arena.transform, false);

            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Light", new Vector3(-9f, 0f, -27f), rideLib, matSteel, matHull, matCyanGlow);
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Medium", new Vector3(0f, 0f, -27f), rideLib, matSteel, matHull, matTealGlow);
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Heavy", new Vector3(9f, 0f, -27f), rideLib, matSteel, matHull, matOrangeGlow);

            var lightPalette = LoadBrandPalette("ValkyrieDynamics", 1, matCobalt, matHull, matChrome, matCyanGlow);
            var mediumPalette = LoadBrandPalette("AegisDefense", 2, matOlive, matHull, matChrome, matTealGlow);
            var heavyPalette = LoadBrandPalette("IronforgeHeavy", 3, matOchre, matHull, matChrome, matOrangeGlow);

            var lightGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveLightPath);
            var medGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveMediumPath);
            var heavyGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveHeavyPath);
            var titanCannonClip = LoadAudio("titan_cannon.wav");

            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Light_Strider", MechClass.LightStrider,
                new Vector3(-9f, 0.24f, -27f), Quaternion.identity,
                rideLib, lightPalette, lightGraph, titanCannonClip, "VKD-01");

            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Medium_Vanguard", MechClass.MediumVanguard,
                new Vector3(0f, 0.24f, -27f), Quaternion.identity,
                rideLib, mediumPalette, medGraph, titanCannonClip, "ADS-02");

            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Heavy_Colossus", MechClass.HeavyColossus,
                new Vector3(9f, 0.24f, -27f), Quaternion.identity,
                rideLib, heavyPalette, heavyGraph, titanCannonClip, "IFH-03");

            BuildMechBayStudioLights(mechBay.transform, matSteel, matCyanGlow, matAmberGlow);

            // =========================================================================
            // 3. ARMORED FIRING RANGE & TACTICAL COMBAT COVER (Center / North)
            // =========================================================================
            var rangeRoot = new GameObject("ArmoredFiringRange");
            rangeRoot.transform.SetParent(arena.transform, false);

            // Tactical Concrete Titan Highway & Firing Range Deck (weathered concrete with lane markings!)
            MakeBox(rangeRoot.transform, "RangePadFloor", new Vector3(0f, 0.04f, 10f), new Vector3(32f, 0.08f, 54f), matLane, true);
            MakeBox(rangeRoot.transform, "RangeCurb_W", new Vector3(-16.2f, 0.14f, 10f), new Vector3(0.55f, 0.28f, 54f), matHazard, true);
            MakeBox(rangeRoot.transform, "RangeCurb_E", new Vector3(16.2f, 0.14f, 10f), new Vector3(0.55f, 0.28f, 54f), matHazard, true);

            MakeBox(rangeRoot.transform, "RangeLine_25m", new Vector3(0f, 0.10f, -2f), new Vector3(30f, 0.05f, 0.35f), matCyanGlow, false);
            MakeBox(rangeRoot.transform, "RangeLine_50m", new Vector3(0f, 0.10f, 15f), new Vector3(30f, 0.05f, 0.35f), matAmberGlow, false);
            MakeBox(rangeRoot.transform, "RangeLine_75m", new Vector3(0f, 0.10f, 30f), new Vector3(30f, 0.05f, 0.35f), matOrangeGlow, false);

            // 3 Pop-up Armored Range Targets
            BuildRangeTarget(rangeRoot.transform, "RangeTarget_25m", new Vector3(-6f, 0f, -2f), matSteel, matHazard, matCyanGlow);
            BuildRangeTarget(rangeRoot.transform, "RangeTarget_50m", new Vector3(0f, 0f, 15f), matSteel, matHazard, matAmberGlow);
            BuildRangeTarget(rangeRoot.transform, "RangeTarget_75m", new Vector3(6f, 0f, 30f), matSteel, matHazard, matOrangeGlow);

            // 2 Full-Scale Blender Armored Mech Target Dummies in ApexSyndicate Crimson Livery
            var dummyPalette = LoadBrandPalette("ApexSyndicate", 1, matDrone, matHull, matChrome, matOrangeGlow);
            MechKitbashBuilder.BuildArmoredMechDummy(
                rangeRoot.transform, "ArmoredMechDummy_1",
                new Vector3(-10f, 0f, 10f), Quaternion.Euler(0f, 170f, 0f),
                rideLib, dummyPalette, "Mech_Medium_Vanguard.fbx");
            MechKitbashBuilder.BuildArmoredMechDummy(
                rangeRoot.transform, "ArmoredMechDummy_2",
                new Vector3(10f, 0f, 22f), Quaternion.Euler(0f, 190f, 0f),
                rideLib, dummyPalette, "Mech_Light_Strider.fbx");

            // Tactical Pilot Cover: 10 Angled Jersey Barriers & Munitions Crates (keeps 12m+ Titan center lane clear!)
            BuildTacticalCover(rangeRoot.transform, matHazard, matSteel, matAmberGlow);

            // 6 Shootable AI Target Drones
            BuildTargetDrones(arena.transform, matDrone, matOrangeGlow);

            // =========================================================================
            // 4. TWO-TIER ARMORED COMBAT BUNKERS, RAIL-GUARDED CATWALKS & PARKOUR TRACK
            // =========================================================================
            var bunkersRoot = new GameObject("ArmoredCombatBunkers");
            bunkersRoot.transform.SetParent(arena.transform, false);

            Vector3[] bunkerCoords = {
                new Vector3(-20f, 0f, -14f),
                new Vector3(20f, 0f, -14f),
                new Vector3(-20f, 0f, 18f),
                new Vector3(20f, 0f, 18f)
            };
            for (int i = 0; i < bunkerCoords.Length; i++)
            {
                BuildArmoredBunkerTower(bunkersRoot.transform, $"CombatBunker_{i}", bunkerCoords[i], matHazard, matSteel, matGrating, i < 2 ? matCyanGlow : matOrangeGlow);
            }

            // Perforated Steel Catwalk Bridges with Safety Handrails + High Cross-Bridge (6.5m clearance for Titans!)
            BuildRailedCatwalk(bunkersRoot.transform, "CatwalkWest", new Vector3(-20f, 4.6f, 2f), new Vector3(3.6f, 0.35f, 28f), true, matGrating, matSteel);
            BuildRailedCatwalk(bunkersRoot.transform, "CatwalkEast", new Vector3(20f, 4.6f, 2f), new Vector3(3.6f, 0.35f, 28f), true, matGrating, matSteel);
            BuildRailedCatwalk(bunkersRoot.transform, "CatwalkNorthCross", new Vector3(0f, 7.2f, 18f), new Vector3(36f, 0.35f, 3.2f), false, matGrating, matSteel);

            MakeRamp(bunkersRoot.transform, "RampSW", new Vector3(-20f, 2.25f, -22.5f), new Vector3(3.5f, 0.35f, 12f), 22f, matGrating);
            MakeRamp(bunkersRoot.transform, "RampNE", new Vector3(20f, 2.25f, 26.5f), new Vector3(3.5f, 0.35f, 12f), -22f, matGrating);

            // Wall-Run Parkour Corridors (East & West Flanks — Ribbed Blast Walls + Cyan/Orange Rails!)
            BuildWallRunPanel(arena.transform, "WallRun_W1", new Vector3(-35f, 4.5f, -18f), new Vector3(1.2f, 7.5f, 18f), matBlastWall, matCyanGlow);
            BuildWallRunPanel(arena.transform, "WallRun_W2", new Vector3(-29f, 5.5f, 4f), new Vector3(1.2f, 7.5f, 18f), matBlastWall, matCyanGlow);
            BuildWallRunPanel(arena.transform, "WallRun_W3", new Vector3(-35f, 6.2f, 24f), new Vector3(1.2f, 7.5f, 18f), matBlastWall, matCyanGlow);

            BuildWallRunPanel(arena.transform, "WallRun_E1", new Vector3(35f, 4.5f, -18f), new Vector3(1.2f, 7.5f, 18f), matBlastWall, matOrangeGlow);
            BuildWallRunPanel(arena.transform, "WallRun_E2", new Vector3(29f, 5.5f, 4f), new Vector3(1.2f, 7.5f, 18f), matBlastWall, matOrangeGlow);
            BuildWallRunPanel(arena.transform, "WallRun_E3", new Vector3(35f, 6.2f, 24f), new Vector3(1.2f, 7.5f, 18f), matBlastWall, matOrangeGlow);

            // Parkour BSSettingsZones
            var zonesRoot = new GameObject("ParkourZones");
            zonesRoot.transform.SetParent(arena.transform, false);
            BuildParkourZone(zonesRoot.transform, "ParkourZone_WestWallRun", new Vector3(-32f, 5f, 4f), new Vector3(12f, 10f, 62f));
            BuildParkourZone(zonesRoot.transform, "ParkourZone_EastWallRun", new Vector3(32f, 5f, 4f), new Vector3(12f, 10f, 62f));
            BuildParkourZone(zonesRoot.transform, "ParkourZone_Gauntlet", new Vector3(0f, 5f, 41f), new Vector3(82f, 10f, 12f));

            // North Gauntlet Time-Trial Wing
            var gauntlet = new GameObject("GauntletCourse");
            gauntlet.transform.SetParent(arena.transform, false);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_1", new Vector3(-22f, 4.2f, 45.5f), new Vector3(18f, 6.5f, 1.2f), matBlastWall, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_2", new Vector3(0f, 4.8f, 36.5f), new Vector3(18f, 6.5f, 1.2f), matBlastWall, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_3", new Vector3(22f, 4.2f, 45.5f), new Vector3(18f, 6.5f, 1.2f), matBlastWall, matAmberGlow);
            MakeBox(gauntlet.transform, "GauntletSlideBeam", new Vector3(-8f, 2.35f, 41f), new Vector3(1.2f, 1.5f, 7.5f), matHazard, true);
            MakeBox(gauntlet.transform, "GauntletFinishL", new Vector3(38f, 3.5f, 38f), new Vector3(0.8f, 7f, 0.8f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishR", new Vector3(38f, 3.5f, 44f), new Vector3(0.8f, 7f, 0.8f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishTop", new Vector3(38f, 7f, 41f), new Vector3(0.8f, 0.8f, 6.8f), matAmberGlow, true);

            // 2 Weapon Racks (Rack_Militia right beside spawn, Rack_Apex on North flank)
            var weaponGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.PilotWeaponFirePath);
            var carbineClip = LoadAudio("carbine.wav");
            var launcherClip = LoadAudio("launcher.wav");
            BuildWeaponRack(arena.transform, "Rack_Militia", new Vector3(-13.5f, 0f, -35.5f), Quaternion.Euler(0f, 18f, 0f), matSteel, matWeapon, matCyanGlow, matOrangeGlow, weaponGraph, carbineClip, launcherClip);
            BuildWeaponRack(arena.transform, "Rack_Apex", new Vector3(14f, 0f, 26f), Quaternion.Euler(0f, 180f, 0f), matSteel, matWeapon, matOrangeGlow, matAmberGlow, weaponGraph, carbineClip, launcherClip);

            // Pooled VFX Objects parked under MainDeckFloor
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

            // Grounded UI Panel Anchor Boards (ZERO floating black screens!)
            BuildGroundedConsoleBoard(arena.transform, "Board_CommandConsole", new Vector3(-5.5f, 0f, -35.5f), new Vector3(3.8f, 2.3f, 0.16f), matHull, matSteel, matCyanGlow);
            BuildGroundedConsoleBoard(arena.transform, "Board_Scoreboard", new Vector3(5.5f, 0f, -35.5f), new Vector3(4.4f, 2.4f, 0.16f), matHull, matSteel, matAmberGlow);

            // Spawn Anchors (all 0.2m above MainDeckFloor for SpawnFloorCheck compliance)
            var spawns = new GameObject("SpawnPoints");
            MakeAnchor(spawns.transform, "Spawn_Militia_1", new Vector3(-12f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_2", new Vector3(-4f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_3", new Vector3(4f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_4", new Vector3(12f, 0.2f, -40f), Quaternion.identity, true);

            MakeAnchor(spawns.transform, "Spawn_Apex_1", new Vector3(-24f, 0.2f, 28f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_2", new Vector3(-8f, 0.2f, 28f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_3", new Vector3(8f, 0.2f, 28f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_4", new Vector3(24f, 0.2f, 28f), Quaternion.Euler(0f, 180f, 0f), false);

            var gateGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.GauntletGateTriggerPath);
            MakeGauntletGate(spawns.transform, "GauntletStart", new Vector3(-38f, 0.2f, 41f), Quaternion.Euler(0f, 90f, 0f), "start", gateGraph);
            MakeGauntletGate(spawns.transform, "GauntletFinish", new Vector3(38f, 0.2f, 41f), Quaternion.Euler(0f, 90f, 0f), "finish", gateGraph);

            // Box-Projected Reflection Probe
            var probeGo = new GameObject("ArenaReflectionProbe");
            probeGo.transform.position = new Vector3(0f, 9f, 0f);
            var probe = probeGo.AddComponent<ReflectionProbe>();
            probe.mode = ReflectionProbeMode.Baked;
            probe.boxProjection = true;
            probe.size = new Vector3(106f, 34f, 106f);
            probe.resolution = 256;

            Selection.activeObject = null;

            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();

            BakeArenaLighting();
            EditorSceneManager.SaveScene(scene, ScenePath);
            AssetDatabase.SaveAssets();

            RunKitChecks();
            Debug.Log($"[IronfallAltspaceSceneBuilder] Built & baked Golden-Hour Frontier Foundry Battlefield at {ScenePath}");
        }

        // =========================================================================
        // PERIMETER FORTRESS, SILOS, PIPE BRIDGES & V94/SKYRIDE SKYLINE ARCHITECTURE
        // =========================================================================
        private static void BuildPerimeterFortressAndSkyline(
            Transform parent,
            Material matBlastWall,
            Material matSteel,
            Material matHazard,
            Material matGrating,
            Material matCyanGlow,
            Material matOrangeGlow,
            Material matAmberGlow)
        {
            var fort = new GameObject("PerimeterFortressAndSkyline");
            fort.transform.SetParent(parent, false);

            // Ribbed Blast Perimeter Walls (zero flat gray slabs!)
            MakeBox(fort.transform, "WallNorth", new Vector3(0f, 7f, 51f), new Vector3(104f, 14f, 2f), matBlastWall, true);
            MakeBox(fort.transform, "WallSouth", new Vector3(0f, 7f, -51f), new Vector3(104f, 14f, 2f), matBlastWall, true);
            MakeBox(fort.transform, "WallEast", new Vector3(51f, 7f, 0f), new Vector3(2f, 14f, 104f), matBlastWall, true);
            MakeBox(fort.transform, "WallWest", new Vector3(-51f, 7f, 0f), new Vector3(2f, 14f, 104f), matBlastWall, true);

            // Top parapet coping & emissive perimeter trims
            MakeBox(fort.transform, "ParapetNorth", new Vector3(0f, 14.4f, 50.6f), new Vector3(104f, 1.1f, 2.8f), matSteel, false);
            MakeBox(fort.transform, "ParapetSouth", new Vector3(0f, 14.4f, -50.6f), new Vector3(104f, 1.1f, 2.8f), matSteel, false);
            MakeBox(fort.transform, "ParapetEast", new Vector3(50.6f, 14.4f, 0f), new Vector3(2.8f, 1.1f, 104f), matSteel, false);
            MakeBox(fort.transform, "ParapetWest", new Vector3(-50.6f, 14.4f, 0f), new Vector3(2.8f, 1.1f, 104f), matSteel, false);
            MakeBox(fort.transform, "TrimNorth", new Vector3(0f, 0.35f, 49.9f), new Vector3(98f, 0.35f, 0.25f), matOrangeGlow, false);
            MakeBox(fort.transform, "TrimSouth", new Vector3(0f, 0.35f, -49.9f), new Vector3(98f, 0.35f, 0.25f), matCyanGlow, false);

            // South Hangar Bay Structural Columns & Divider Light Strips (behind the 3 Mechs!)
            float[] bayColX = { -15f, -4.5f, 4.5f, 15f };
            for (int i = 0; i < bayColX.Length; i++)
            {
                MakeBox(fort.transform, $"HangarWallColumn_{i}", new Vector3(bayColX[i], 7f, -49.4f), new Vector3(1.6f, 14f, 1.4f), matSteel, true);
                MakeBox(fort.transform, $"HangarWallLightStrip_{i}", new Vector3(bayColX[i], 7f, -48.65f), new Vector3(0.22f, 11.5f, 0.14f), i < 2 ? matCyanGlow : matAmberGlow, false);
            }
            MakeBox(fort.transform, "HangarWallHeaderFascia", new Vector3(0f, 12.8f, -49.2f), new Vector3(42f, 1.8f, 1.6f), matSteel, false);

            // 16 Massive Sloped Structural Blast Buttresses ringing North, East, West, and outer South walls
            float[] offsets = { -32f, -12f, 12f, 32f };
            for (int i = 0; i < offsets.Length; i++)
            {
                BuildBlastButtress(fort.transform, $"Buttress_N_{i}", new Vector3(offsets[i], 0f, 49.2f), Quaternion.Euler(0f, 180f, 0f), matSteel, matHazard, matAmberGlow);
                BuildBlastButtress(fort.transform, $"Buttress_E_{i}", new Vector3(49.2f, 0f, offsets[i]), Quaternion.Euler(0f, -90f, 0f), matSteel, matHazard, matOrangeGlow);
                BuildBlastButtress(fort.transform, $"Buttress_W_{i}", new Vector3(-49.2f, 0f, offsets[i]), Quaternion.Euler(0f, 90f, 0f), matSteel, matHazard, matCyanGlow);
            }
            BuildBlastButtress(fort.transform, "Buttress_S_W1", new Vector3(-34f, 0f, -49.2f), Quaternion.identity, matSteel, matHazard, matCyanGlow);
            BuildBlastButtress(fort.transform, "Buttress_S_W2", new Vector3(-24f, 0f, -49.2f), Quaternion.identity, matSteel, matHazard, matCyanGlow);
            BuildBlastButtress(fort.transform, "Buttress_S_E1", new Vector3(24f, 0f, -49.2f), Quaternion.identity, matSteel, matHazard, matAmberGlow);
            BuildBlastButtress(fort.transform, "Buttress_S_E2", new Vector3(34f, 0f, -49.2f), Quaternion.identity, matSteel, matHazard, matAmberGlow);

            // 2 High Overhead Industrial Pipe Bridges & Conveyor Trusses spanning across the arena (y = 15.5m)
            BuildOverheadPipeBridge(fort.transform, "OverheadPipeBridge_South", -8f, 15.5f, matSteel, matHazard, matAmberGlow);
            BuildOverheadPipeBridge(fort.transform, "OverheadPipeBridge_North", 22f, 16.5f, matSteel, matHazard, matOrangeGlow);

            // 4 Towering Corner Industrial Fuel/Coolant Silos (height 23m breaking the skyline!)
            BuildIndustrialSilo(fort.transform, "CornerSilo_NW", new Vector3(-44.5f, 0f, 44.5f), matSteel, matHazard, matCyanGlow);
            BuildIndustrialSilo(fort.transform, "CornerSilo_NE", new Vector3(44.5f, 0f, 44.5f), matSteel, matHazard, matOrangeGlow);
            BuildIndustrialSilo(fort.transform, "CornerSilo_SW", new Vector3(-44.5f, 0f, -44.5f), matSteel, matHazard, matCyanGlow);
            BuildIndustrialSilo(fort.transform, "CornerSilo_SE", new Vector3(44.5f, 0f, -44.5f), matSteel, matHazard, matAmberGlow);

            // Skyline Radar/Comms Towers & Flank Ride Gantries with grounded steel antenna masts (ZERO floating beacons!)
            PlaceRideStructureLod(fort.transform, "SkylineRadarDish_North", "V94_VIS_DiskSwing_AnimatedRig_LODGroup.fbx", "LOD2", new Vector3(0f, 22f, 52.5f), new Vector3(0f, 180f, 0f), new Vector3(18f, 18f, 10f), matSteel);
            MakeBox(fort.transform, "SkylineRadarPylon_L", new Vector3(-6.5f, 11f, 52.5f), new Vector3(2.4f, 22f, 2.4f), matSteel, false);
            MakeBox(fort.transform, "SkylineRadarPylon_R", new Vector3(6.5f, 11f, 52.5f), new Vector3(2.4f, 22f, 2.4f), matSteel, false);
            MakeBox(fort.transform, "SkylineRadarMast", new Vector3(0f, 26.5f, 52.5f), new Vector3(0.65f, 10.0f, 0.65f), matSteel, false);
            MakeBox(fort.transform, "SkylineRadarBeacon", new Vector3(0f, 31.6f, 52.5f), new Vector3(1.15f, 0.85f, 1.15f), matOrangeGlow, false);

            PlaceRideStructureLod(fort.transform, "SkylineOrbitalTower_NW", "V94_VIS_FreeFall_AnimatedRig_LODGroup.fbx", "LOD2", new Vector3(-26f, 16f, 52.5f), new Vector3(0f, 20f, 0f), new Vector3(9f, 28f, 9f), matSteel);
            MakeBox(fort.transform, "OrbitalTowerMast_NW", new Vector3(-26f, 25.5f, 52.5f), new Vector3(0.6f, 10.0f, 0.6f), matSteel, false);
            MakeBox(fort.transform, "OrbitalTowerBeacon_NW", new Vector3(-26f, 30.6f, 52.5f), new Vector3(1.05f, 0.75f, 1.05f), matCyanGlow, false);

            PlaceRideStructureLod(fort.transform, "SkylineTelemetrySpire_NE", "V94_VIS_VaryTower_AnimatedRig_LODGroup.fbx", "LOD2", new Vector3(26f, 15f, 52.5f), new Vector3(0f, -25f, 0f), new Vector3(10f, 26f, 10f), matSteel);
            MakeBox(fort.transform, "TelemetryMast_NE", new Vector3(26f, 23.5f, 52.5f), new Vector3(0.6f, 10.0f, 0.6f), matSteel, false);
            MakeBox(fort.transform, "TelemetryBeacon_NE", new Vector3(26f, 28.6f, 52.5f), new Vector3(1.05f, 0.75f, 1.05f), matAmberGlow, false);

            // East & West Flank Industrial Ride Gantries (SkyRide-Access, GiantSwing crane, DiscoRound & Powerrider pads)
            PlaceSkyRideAccessGantry(fort.transform, new Vector3(38f, 0f, -20f), new Vector3(0f, -28f, 0f), 15f, matSteel, matHazard);
            PlaceRideStructureLod(fort.transform, "WestFoundryCraneGantry", "V94_VIS_GiantSwing_AnimatedRig_LODGroup.fbx", "LOD2", new Vector3(-43f, 12f, 6f), new Vector3(0f, 90f, 0f), new Vector3(10f, 24f, 10f), matSteel);
            PlaceRideStructureLod(fort.transform, "WestTurbineFoundation", "V94_VIS_DiscoRound_StaticBase_LODGroup.fbx", "LOD1", new Vector3(-40f, 0.55f, -32f), Vector3.zero, new Vector3(10f, 1.1f, 10f), matSteel);
        }

        private static void BuildBlastButtress(Transform parent, string name, Vector3 pos, Quaternion rot, Material steelMat, Material hazardMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);

            MakeBox(root.transform, "Footing", new Vector3(0f, 1.2f, 1.1f), new Vector3(2.8f, 2.4f, 2.4f), hazardMat, true);
            var rib = MakeBox(root.transform, "SlopedRib", new Vector3(0f, 7.6f, 0.75f), new Vector3(2.1f, 13.5f, 2.0f), steelMat, false);
            rib.transform.localRotation = Quaternion.Euler(-8f, 0f, 0f);
            MakeBox(root.transform, "CrownCap", new Vector3(0f, 15.2f, 0.1f), new Vector3(2.5f, 1.6f, 2.2f), steelMat, false);
            MakeBox(root.transform, "BeaconBar", new Vector3(0f, 14.2f, 1.25f), new Vector3(1.6f, 0.25f, 0.2f), glowMat, false);
        }

        private static void BuildOverheadPipeBridge(Transform parent, string name, float zPos, float height, Material steelMat, Material hazardMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = new Vector3(0f, height, zPos);

            // Main box-girder trusses spanning 103m anchored solidly into East & West wall support towers!
            MakeBox(root.transform, "TrussBeam_Front", new Vector3(0f, 0f, 1.2f), new Vector3(103f, 1.1f, 0.55f), steelMat, false);
            MakeBox(root.transform, "TrussBeam_Back", new Vector3(0f, 0f, -1.2f), new Vector3(103f, 1.1f, 0.55f), steelMat, false);
            // Grounded Wall-Anchor Support Piers on East & West perimeter walls (eliminates mid-air cutoff!)
            MakeBox(root.transform, "AnchorPier_West", new Vector3(-50.2f, -height * 0.5f + 1.2f, 0f), new Vector3(3.4f, height + 2.4f, 4.0f), steelMat, true);
            MakeBox(root.transform, "AnchorPier_East", new Vector3(50.2f, -height * 0.5f + 1.2f, 0f), new Vector3(3.4f, height + 2.4f, 4.0f), steelMat, true);
            // Twin massive industrial coolant pipelines running wall-to-wall
            var pipe1 = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            pipe1.name = "CoolantPipe_1";
            pipe1.transform.SetParent(root.transform, false);
            pipe1.transform.localPosition = new Vector3(0f, 0.85f, -0.55f);
            pipe1.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            pipe1.transform.localScale = new Vector3(1.05f, 51.5f, 1.05f);
            pipe1.GetComponent<MeshRenderer>().sharedMaterial = steelMat;
            Object.DestroyImmediate(pipe1.GetComponent<Collider>());
            pipe1.isStatic = true;

            var pipe2 = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            pipe2.name = "CoolantPipe_2";
            pipe2.transform.SetParent(root.transform, false);
            pipe2.transform.localPosition = new Vector3(0f, 0.85f, 0.55f);
            pipe2.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            pipe2.transform.localScale = new Vector3(0.85f, 51.5f, 0.85f);
            pipe2.GetComponent<MeshRenderer>().sharedMaterial = hazardMat;
            Object.DestroyImmediate(pipe2.GetComponent<Collider>());
            pipe2.isStatic = true;

            // Cross-bracing ribs & warning strips every 16m
            for (float x = -32f; x <= 32f; x += 16f)
            {
                MakeBox(root.transform, $"CrossRib_{x}", new Vector3(x, 0.25f, 0f), new Vector3(0.75f, 1.8f, 3.0f), steelMat, false);
                MakeBox(root.transform, $"UndersideBeacon_{x}", new Vector3(x, -0.65f, 0f), new Vector3(2.2f, 0.16f, 0.35f), glowMat, false);
            }
        }

        private static void BuildIndustrialSilo(Transform parent, string name, Vector3 pos, Material steelMat, Material hazardMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;

            // Hazard concrete base plinth
            MakeBox(root.transform, "SiloBase", new Vector3(0f, 1.2f, 0f), new Vector3(9.2f, 2.4f, 9.2f), hazardMat, true);

            // Tall vertical steel tank cylinder (height 21m!)
            var tank = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            tank.name = "SiloTank";
            tank.transform.SetParent(root.transform, false);
            tank.transform.localPosition = new Vector3(0f, 12.2f, 0f);
            tank.transform.localScale = new Vector3(7.6f, 10.5f, 7.6f);
            tank.GetComponent<MeshRenderer>().sharedMaterial = steelMat;
            tank.isStatic = true;

            // Pressure rings
            for (int r = 0; r < 3; r++)
            {
                var ring = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                ring.name = $"PressureRing_{r}";
                ring.transform.SetParent(root.transform, false);
                ring.transform.localPosition = new Vector3(0f, 6.5f + r * 6.5f, 0f);
                ring.transform.localScale = new Vector3(8.1f, 0.35f, 8.1f);
                ring.GetComponent<MeshRenderer>().sharedMaterial = hazardMat;
                Object.DestroyImmediate(ring.GetComponent<Collider>());
                ring.isStatic = true;
            }
            // Top beacon crown
            MakeBox(root.transform, "SiloCrownGlow", new Vector3(0f, 23.0f, 0f), new Vector3(2.4f, 0.55f, 2.4f), glowMat, false);
        }

        private static void BuildArmoredBunkerTower(Transform parent, string name, Vector3 pos, Material hazardMat, Material steelMat, Material gratingMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;

            // Tier 1: Wide armored hazard-concrete bunker base
            MakeBox(root.transform, "BunkerBase", new Vector3(0f, 1.5f, 0f), new Vector3(5.2f, 3.0f, 5.2f), hazardMat, true);
            // Tier 2: Tapered steel watchtower core
            MakeBox(root.transform, "WatchtowerCore", new Vector3(0f, 5.4f, 0f), new Vector3(4.0f, 5.0f, 4.0f), steelMat, true);
            // Overhanging observation deck collar + beacon band + roof turret cap
            MakeBox(root.transform, "ObservationCollar", new Vector3(0f, 8.1f, 0f), new Vector3(5.4f, 0.55f, 5.4f), gratingMat, true);
            MakeBox(root.transform, "BeaconBand", new Vector3(0f, 8.55f, 0f), new Vector3(5.55f, 0.35f, 5.55f), glowMat, false);
            MakeBox(root.transform, "RoofCap", new Vector3(0f, 9.6f, 0f), new Vector3(3.4f, 1.8f, 3.4f), steelMat, false);
        }

        private static void BuildRailedCatwalk(Transform parent, string name, Vector3 pos, Vector3 size, bool railsAlongZ, Material gratingMat, Material steelMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;

            MakeBox(root.transform, "Deck", Vector3.zero, size, gratingMat, true);
            if (railsAlongZ)
            {
                float hx = size.x * 0.5f - 0.08f;
                MakeBox(root.transform, "RailL", new Vector3(-hx, 0.85f, 0f), new Vector3(0.10f, 0.10f, size.z), steelMat, false);
                MakeBox(root.transform, "RailR", new Vector3(hx, 0.85f, 0f), new Vector3(0.10f, 0.10f, size.z), steelMat, false);
                for (float z = -size.z * 0.45f; z <= size.z * 0.45f; z += 4.5f)
                {
                    MakeBox(root.transform, $"PostL_{z}", new Vector3(-hx, 0.45f, z), new Vector3(0.10f, 0.90f, 0.10f), steelMat, false);
                    MakeBox(root.transform, $"PostR_{z}", new Vector3(hx, 0.45f, z), new Vector3(0.10f, 0.90f, 0.10f), steelMat, false);
                }
            }
            else
            {
                float hz = size.z * 0.5f - 0.08f;
                MakeBox(root.transform, "RailF", new Vector3(0f, 0.85f, hz), new Vector3(size.x, 0.10f, 0.10f), steelMat, false);
                MakeBox(root.transform, "RailB", new Vector3(0f, 0.85f, -hz), new Vector3(size.x, 0.10f, 0.10f), steelMat, false);
                for (float x = -size.x * 0.45f; x <= size.x * 0.45f; x += 5.0f)
                {
                    MakeBox(root.transform, $"PostF_{x}", new Vector3(x, 0.45f, hz), new Vector3(0.10f, 0.90f, 0.10f), steelMat, false);
                    MakeBox(root.transform, $"PostB_{x}", new Vector3(x, 0.45f, -hz), new Vector3(0.10f, 0.90f, 0.10f), steelMat, false);
                }
            }
        }

        private static void BuildTacticalCover(Transform parent, Material hazardMat, Material steelMat, Material glowMat)
        {
            var cover = new GameObject("TacticalCoverProps");
            cover.transform.SetParent(parent, false);

            var barriers = new (Vector3 pos, float yaw)[]
            {
                (new Vector3(-12.5f, 0f, -12f), 20f),
                (new Vector3(12.5f, 0f, -12f), -20f),
                (new Vector3(-13.5f, 0f, 2f), 12f),
                (new Vector3(13.5f, 0f, 2f), -12f),
                (new Vector3(-12.0f, 0f, 18f), -18f),
                (new Vector3(12.0f, 0f, 18f), 18f),
                (new Vector3(-7.5f, 0f, 6f), 8f),
                (new Vector3(7.5f, 0f, 12f), -8f),
            };
            for (int i = 0; i < barriers.Length; i++)
            {
                var b = new GameObject($"JerseyBarrier_{i}");
                b.transform.SetParent(cover.transform, false);
                b.transform.SetPositionAndRotation(barriers[i].pos, Quaternion.Euler(0f, barriers[i].yaw, 0f));
                MakeBox(b.transform, "Base", new Vector3(0f, 0.42f, 0f), new Vector3(3.6f, 0.84f, 0.95f), hazardMat, true);
                MakeBox(b.transform, "Cap", new Vector3(0f, 1.05f, 0f), new Vector3(3.4f, 0.48f, 0.52f), steelMat, true);
            }

            // Armored Munitions Supply Crates
            Vector3[] crates = { new Vector3(-14.5f, 0f, -6f), new Vector3(14.5f, 0f, -6f) };
            for (int i = 0; i < crates.Length; i++)
            {
                var c = new GameObject($"MunitionsCrate_{i}");
                c.transform.SetParent(cover.transform, false);
                c.transform.localPosition = crates[i];
                MakeBox(c.transform, "Body", new Vector3(0f, 0.75f, 0f), new Vector3(2.2f, 1.5f, 1.4f), steelMat, true);
                MakeBox(c.transform, "LidTrim", new Vector3(0f, 1.56f, 0f), new Vector3(2.3f, 0.14f, 1.5f), hazardMat, false);
                MakeBox(c.transform, "StatusLed", new Vector3(0f, 1.15f, -0.73f), new Vector3(0.45f, 0.12f, 0.06f), glowMat, false);
            }
        }

        private static void PlaceRideStructureLod(Transform parent, string name, string fbxFileName, string lodToken, Vector3 pos, Vector3 rot, Vector3 targetSize, Material mat)
        {
            string path = $"{EquipmentFolder}/{fbxFileName}";
            var assets = AssetDatabase.LoadAllAssetsAtPath(path);
            if (assets == null || assets.Length == 0) return;

            Mesh chosen = null;
            foreach (var obj in assets)
            {
                if (!(obj is Mesh m)) continue;
                if (chosen == null) chosen = m;
                if (m.name.IndexOf(lodToken, StringComparison.OrdinalIgnoreCase) >= 0) { chosen = m; break; }
            }
            if (chosen == null) return;

            var holder = new GameObject(name);
            holder.transform.SetParent(parent, false);
            holder.transform.localPosition = pos;
            holder.transform.localRotation = Quaternion.Euler(rot);

            var child = new GameObject(name + "_Mesh");
            child.transform.SetParent(holder.transform, false);
            var mf = child.AddComponent<MeshFilter>();
            mf.sharedMesh = chosen;
            var mr = child.AddComponent<MeshRenderer>();
            int subCount = Mathf.Max(1, chosen.subMeshCount);
            var mats = new Material[subCount];
            for (int i = 0; i < subCount; i++) mats[i] = mat;
            mr.sharedMaterials = mats;

            var sz = chosen.bounds.size;
            float sx = sz.x > 0.001f ? targetSize.x / sz.x : 1f;
            float sy = sz.y > 0.001f ? targetSize.y / sz.y : 1f;
            float szScale = sz.z > 0.001f ? targetSize.z / sz.z : 1f;
            child.transform.localScale = new Vector3(sx, sy, szScale);
            child.transform.localPosition = -Vector3.Scale(chosen.bounds.center, child.transform.localScale);

            holder.isStatic = true;
            child.isStatic = true;
        }

        private static void PlaceSkyRideAccessGantry(Transform parent, Vector3 pos, Vector3 rot, float targetMaxDim, Material primaryMat, Material accentMat)
        {
            string path = $"{EquipmentFolder}/SkyRide-Access.glb";
            var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(path);
            if (prefab == null) return;

            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab, parent);
            if (inst == null) inst = Object.Instantiate(prefab, parent);
            inst.name = "FoundryStructure_SkyRideGantry";

            foreach (var cam in inst.GetComponentsInChildren<Camera>(true)) Object.DestroyImmediate(cam);
            foreach (var al in inst.GetComponentsInChildren<AudioListener>(true)) Object.DestroyImmediate(al);
            foreach (var l in inst.GetComponentsInChildren<Light>(true)) Object.DestroyImmediate(l);

            Bounds bounds = new Bounds(Vector3.zero, Vector3.zero);
            bool hasBounds = false;
            foreach (var r in inst.GetComponentsInChildren<Renderer>(true))
            {
                int cnt = Mathf.Max(1, r.sharedMaterials.Length);
                var mats = new Material[cnt];
                for (int i = 0; i < cnt; i++) mats[i] = i % 2 == 0 ? primaryMat : accentMat;
                r.sharedMaterials = mats;
                if (!hasBounds) { bounds = r.bounds; hasBounds = true; }
                else bounds.Encapsulate(r.bounds);
            }
            if (hasBounds)
            {
                float maxDim = Mathf.Max(bounds.size.x, Mathf.Max(bounds.size.y, bounds.size.z));
                if (maxDim > 0.01f) inst.transform.localScale = Vector3.one * (targetMaxDim / maxDim);
            }
            inst.transform.localRotation = Quaternion.Euler(rot);
            float minY = 0f;
            bool recalc = false;
            foreach (var r in inst.GetComponentsInChildren<Renderer>(true))
            {
                if (!recalc) { minY = r.bounds.min.y; recalc = true; }
                else minY = Mathf.Min(minY, r.bounds.min.y);
            }
            inst.transform.position = new Vector3(pos.x, pos.y - minY, pos.z);
            foreach (var tr in inst.GetComponentsInChildren<Transform>(true)) tr.gameObject.isStatic = true;
        }

        // =========================================================================
        // MECH BAY, BRAND MATERIALS, WEAPONS, ZONES, LIGHTING & VERIFICATION
        // =========================================================================
        private static MechBrandPalette LoadBrandPalette(string brandHint, int chassisNum, Material fallbackArmor, Material fallbackFrame, Material chromeMat, Material fallbackGlow)
        {
            var p = new MechBrandPalette
            {
                Armor = fallbackArmor,
                Secondary = fallbackArmor,
                Frame = fallbackFrame,
                HydraulicChrome = chromeMat,
                Emissive = fallbackGlow,
                Decal = fallbackArmor
            };

            try
            {
                var set = IronfallBrandMaterials.LoadBrandSet(brandHint);
                if (set.Armor != null && set.Armor.shader != null && set.Armor.shader.name != "Hidden/InternalErrorShader")
                {
                    set.Armor.mainTextureScale = new Vector2(1f, 1f);
                    p.Armor = set.Armor;
                }
                if (set.Secondary != null && set.Secondary.shader != null && set.Secondary.shader.name != "Hidden/InternalErrorShader")
                {
                    set.Secondary.mainTextureScale = new Vector2(1f, 1f);
                    p.Secondary = set.Secondary;
                }
                if (set.Frame != null && set.Frame.shader != null && set.Frame.shader.name != "Hidden/InternalErrorShader") p.Frame = set.Frame;
                p.Emissive = fallbackGlow;
                var decal = set.GetDecal(chassisNum);
                if (decal != null && decal.shader != null && decal.shader.name != "Hidden/InternalErrorShader") p.Decal = decal;
                return p;
            }
            catch (Exception ex)
            {
                Debug.LogWarning($"[IronfallAltspaceSceneBuilder] LoadBrandSet('{brandHint}') fallback: {ex.Message}");
                return p;
            }
        }

        private static void BuildGroundedConsoleBoard(Transform parent, string name, Vector3 basePos, Vector3 screenSize, Material screenMat, Material frameMat, Material trimMat)
        {
            var stand = new GameObject(name + "_Pedestal");
            stand.transform.SetParent(parent, false);
            stand.transform.localPosition = basePos;
            MakeBox(stand.transform, "BasePlinth", new Vector3(0f, 0.16f, 0f), new Vector3(screenSize.x * 0.72f, 0.32f, 0.95f), frameMat, true);
            MakeBox(stand.transform, "PillarL", new Vector3(-screenSize.x * 0.28f, 0.95f, 0f), new Vector3(0.24f, 1.55f, 0.28f), frameMat, true);
            MakeBox(stand.transform, "PillarR", new Vector3(screenSize.x * 0.28f, 0.95f, 0f), new Vector3(0.24f, 1.55f, 0.28f), frameMat, true);
            MakeBox(stand.transform, "TopBezel", new Vector3(0f, 2.3f + screenSize.y * 0.5f + 0.08f, 0f), new Vector3(screenSize.x + 0.16f, 0.12f, 0.22f), trimMat, false);

            var board = MakeBox(parent, name, basePos + new Vector3(0f, 2.3f, 0f), screenSize, screenMat, true);
            board.AddComponent<BSObjectId>();
        }

        private static void BuildMechBayStudioLights(Transform parent, Material gantryMat, Material coolGlow, Material warmGlow)
        {
            var lightsRoot = new GameObject("MechBayStudioLighting");
            lightsRoot.transform.SetParent(parent, false);

            MakeBox(lightsRoot.transform, "BayGantryPillar_L", new Vector3(-15f, 4.5f, -22.5f), new Vector3(0.95f, 9.0f, 0.95f), gantryMat, true);
            MakeBox(lightsRoot.transform, "BayGantryPillar_R", new Vector3(15f, 4.5f, -22.5f), new Vector3(0.95f, 9.0f, 0.95f), gantryMat, true);
            MakeBox(lightsRoot.transform, "BayLightGantryBar", new Vector3(0f, 8.8f, -22.5f), new Vector3(31f, 0.55f, 0.75f), gantryMat, false);
            MakeBox(lightsRoot.transform, "BayLightStrip_L", new Vector3(-9f, 8.48f, -22.5f), new Vector3(4.8f, 0.14f, 0.35f), coolGlow, false);
            MakeBox(lightsRoot.transform, "BayLightStrip_M", new Vector3(0f, 8.48f, -22.5f), new Vector3(4.8f, 0.14f, 0.35f), coolGlow, false);
            MakeBox(lightsRoot.transform, "BayLightStrip_H", new Vector3(9f, 8.48f, -22.5f), new Vector3(4.8f, 0.14f, 0.35f), warmGlow, false);

            AddStudioPointLight(lightsRoot.transform, "MechBayKeyFill_L", new Vector3(-9f, 6.2f, -20.5f), Hex("#E8F2FF"), 42f, 20f);
            AddStudioPointLight(lightsRoot.transform, "MechBayKeyFill_M", new Vector3(0f, 6.2f, -20.5f), Hex("#FFF3E0"), 46f, 20f);
            AddStudioPointLight(lightsRoot.transform, "MechBayKeyFill_H", new Vector3(9f, 6.2f, -20.5f), Hex("#FFE8C8"), 46f, 20f);
            AddStudioPointLight(lightsRoot.transform, "MechBayRimBack", new Vector3(0f, 7.2f, -38.0f), Hex("#9CD4FF"), 55f, 34f);
        }

        private static void AddStudioPointLight(Transform parent, string name, Vector3 pos, Color color, float intensity, float range)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            var l = go.AddComponent<Light>();
            l.type = LightType.Point;
            l.color = color;
            l.intensity = intensity;
            l.range = range;
            l.shadows = LightShadows.None;
            l.lightmapBakeType = LightmapBakeType.Realtime;
        }

        private static void BuildRangeTarget(Transform parent, string name, Vector3 pos, Material frameMat, Material armorMat, Material bullseyeMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.center = new Vector3(0f, 1.85f, 0f);
            col.size = new Vector3(2.2f, 2.8f, 0.7f);
            col.isTrigger = false;

            var baseBox = MakeBox(root.transform, "StandBase", new Vector3(0f, 0.25f, 0f), new Vector3(2.4f, 0.5f, 1.2f), frameMat, false);
            baseBox.isStatic = false;
            var plate = MakeBox(root.transform, "ArmorPlate", new Vector3(0f, 1.85f, 0f), new Vector3(2.1f, 2.6f, 0.28f), armorMat, false);
            plate.isStatic = false;
            var core = MakeBox(root.transform, "BullseyeCore", new Vector3(0f, 1.95f, -0.18f), new Vector3(0.95f, 0.95f, 0.12f), bullseyeMat, false);
            core.isStatic = false;
        }

        private static void BuildWeaponRack(
            Transform parent, string rackName, Vector3 pos, Quaternion rot,
            Material rackMat, Material weaponMat, Material accentMat, Material launcherAccentMat,
            ScriptGraphAsset weaponGraph, AudioClip carbineClip, AudioClip launcherClip)
        {
            var rack = new GameObject(rackName);
            rack.transform.SetParent(parent, false);
            rack.transform.SetPositionAndRotation(pos, rot);
            rack.AddComponent<BSObjectId>();

            MakeBox(rack.transform, "RackBase", new Vector3(0f, 0.5f, 0f), new Vector3(3.4f, 1.0f, 0.9f), rackMat, true);
            MakeBox(rack.transform, "RackBackboard", new Vector3(0f, 1.45f, -0.35f), new Vector3(3.4f, 1.1f, 0.16f), rackMat, true);
            MakeBox(rack.transform, "RackHeaderTrim", new Vector3(0f, 2.02f, -0.35f), new Vector3(3.4f, 0.1f, 0.2f), accentMat, false);

            BuildWeaponSpawner(rack.transform, $"{rackName}_Carbine", new Vector3(-0.85f, 1.32f, 0.05f),
                "Weapon_R201_Carbine.asset", new Vector3(0.08f, 0.22f, 0.68f), weaponMat, accentMat, "carbine", "false", 0.12f, weaponGraph, carbineClip);
            BuildWeaponSpawner(rack.transform, $"{rackName}_Launcher", new Vector3(0.85f, 1.32f, 0.05f),
                "Weapon_MGL4_Launcher.asset", new Vector3(0.14f, 0.26f, 0.78f), weaponMat, launcherAccentMat, "launcher", "true", 0.55f, weaponGraph, launcherClip);
        }

        private static void BuildWeaponSpawner(
            Transform parent, string spawnerName, Vector3 localPos, string meshFileName, Vector3 fallbackScale,
            Material weaponMat, Material railMat, string weaponKind, string isAntiTitan, float fireRate,
            ScriptGraphAsset weaponGraph, AudioClip fireClip)
        {
            var go = new GameObject(spawnerName);
            go.transform.SetParent(parent, false);
            go.transform.localPosition = localPos;
            go.transform.localScale = Vector3.one;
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
                new Vector3(-11f, 3.4f, -8f),
                new Vector3(0f, 4.0f, 4f),
                new Vector3(11f, 3.4f, -8f),
                new Vector3(-16f, 4.8f, 18f),
                new Vector3(16f, 4.8f, 18f),
                new Vector3(0f, 5.2f, 41f),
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
                col.isTrigger = false;

                var mf = go.AddComponent<MeshFilter>();
                var mr = go.AddComponent<MeshRenderer>();
                if (droneMesh != null) mf.sharedMesh = droneMesh;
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
            if (mesh != null) mf.sharedMesh = mesh;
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
            settings.lightmapResolution = 4f;
            settings.lightmapMaxSize = 1024;
            settings.directSampleCount = 12;
            settings.indirectSampleCount = 32;
            settings.environmentSampleCount = 32;
            settings.bounces = 2;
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

            if (AssetDatabase.AssetPathExists("Assets/Scenes/SampleScene.unity"))
                AssetDatabase.DeleteAsset("Assets/Scenes/SampleScene.unity");
        }

        private static void InvokeStaticIfPresent(string fullTypeName, string methodName)
        {
            foreach (var asm in AppDomain.CurrentDomain.GetAssemblies())
            {
                var t = asm.GetType(fullTypeName);
                if (t == null) continue;
                var m = t.GetMethod(methodName, BindingFlags.Public | BindingFlags.Static);
                if (m != null) { m.Invoke(null, null); return; }
            }
        }

        [MenuItem("Ironfall Altspace/Build, Verify & Capture Proving Grounds")]
        public static void BuildVerifyAndCaptureBatch()
        {
            BuildWorldScene();

            var sb = new System.Text.StringBuilder();
            var disallowed = BS.SDKEditor.ValidateVisualScripting.CollectDisallowedElements(
                UnityEngine.SceneManagement.SceneManager.GetActiveScene().GetRootGameObjects(), false);
            sb.AppendLine($"VS_DISALLOWED_COUNT={disallowed.Count}");
            foreach (var d in disallowed) sb.AppendLine($"  DISALLOWED: {d}");

            foreach (var asm in AppDomain.CurrentDomain.GetAssemblies())
            {
                var t = asm.GetType("AltspaceVRKit.SceneChecks.SpawnFloorCheck");
                var m = t?.GetMethod("Report", BindingFlags.Public | BindingFlags.Static);
                if (m != null) { sb.AppendLine($"SPAWN_FLOOR_CHECK={m.Invoke(null, null)}"); break; }
            }

            var checklistResult = BS.SDKEditor.BuildChecks.BuildChecklist.Run(ScenePath, null, true);
            sb.AppendLine($"CHECKLIST_SUMMARY={checklistResult.Summary}");
            int errors = 0;
            foreach (var issue in checklistResult.Issues)
            {
                string sev = issue.Severity.ToString();
                if (sev.IndexOf("Error", StringComparison.OrdinalIgnoreCase) >= 0) errors++;
                sb.AppendLine($"  [{sev}] {issue.Title}");
            }
            sb.AppendLine($"CHECKLIST_ERRORS={errors}");

            // Shot 1: 3/4 hero close-up of all 3 Pacific Rim Jaegers in the lit Mech Bay
            CaptureOffscreenShot(
                new Vector3(-14.5f, 4.4f, -13.8f),
                new Vector3(0.5f, 3.4f, -27.0f),
                48f,
                @"C:\Users\ehkadmin\.gemini\antigravity\brain\cc10e6a9-3569-41e2-aad5-f1c5e6852142\mech_bay_jaeger_v9.png");

            // Shot 2: Tight hero 3/4 portrait showing Conn-Pod helmets, glowing visors, nuclear chest turbines, and curved metallic Jaeger armor
            CaptureOffscreenShot(
                new Vector3(-4.2f, 4.6f, -17.8f),
                new Vector3(2.8f, 3.8f, -27.0f),
                44f,
                @"C:\Users\ehkadmin\.gemini\antigravity\brain\cc10e6a9-3569-41e2-aad5-f1c5e6852142\mech_detail_jaeger_v9.png");

            // Shot 3: Wide Battle Space view showing the new Pacific Rim Jaegers + Jaeger Armored Dummies downrange
            CaptureOffscreenShot(
                new Vector3(-34f, 18f, -40f),
                new Vector3(2f, 4f, 8f),
                56f,
                @"C:\Users\ehkadmin\.gemini\antigravity\brain\cc10e6a9-3569-41e2-aad5-f1c5e6852142\battlespace_jaeger_v9.png");

            EditorSceneManager.SaveOpenScenes();
            AssetDatabase.SaveAssets();

            string report = sb.ToString();
            File.WriteAllText("proving_grounds_verify.txt", report);
            Debug.Log("[IronfallAltspaceSceneBuilder] Battle Space Verification:\n" + report);
        }

        private static void CaptureOffscreenShot(Vector3 camPos, Vector3 lookAt, float fov, string outPath)
        {
            var camGo = new GameObject("__TempCaptureCam");
            try
            {
                var cam = camGo.AddComponent<Camera>();
                cam.clearFlags = CameraClearFlags.Skybox;
                cam.fieldOfView = fov;
                cam.farClipPlane = 300f;
                cam.transform.position = camPos;
                cam.transform.LookAt(lookAt);

                var rt = new RenderTexture(1280, 720, 24, RenderTextureFormat.ARGB32);
                cam.targetTexture = rt;
                cam.Render();
                cam.Render();

                RenderTexture.active = rt;
                var tex = new Texture2D(1280, 720, TextureFormat.RGB24, false);
                tex.ReadPixels(new Rect(0, 0, 1280, 720), 0, 0);
                tex.Apply();
                RenderTexture.active = null;
                cam.targetTexture = null;

                File.WriteAllBytes(outPath, tex.EncodeToPNG());
                Object.DestroyImmediate(tex);
                Object.DestroyImmediate(rt);
            }
            finally
            {
                Object.DestroyImmediate(camGo);
            }
        }

        private static void RunKitChecks()
        {
            foreach (var asm in AppDomain.CurrentDomain.GetAssemblies())
            {
                var spawnCheck = asm.GetType("AltspaceVRKit.SceneChecks.SpawnFloorCheck");
                var reportMethod = spawnCheck?.GetMethod("Report", BindingFlags.Public | BindingFlags.Static);
                if (reportMethod != null) { Debug.Log($"[IronfallAltspaceSceneBuilder] SpawnFloorCheck: {reportMethod.Invoke(null, null)}"); break; }
            }
        }

        private static void SetupGoldenHourAtmosphere()
        {
            // Dramatic Golden-Hour Frontier Dusk directional sun (28° low-angle casting long crisp shadows!)
            var lightGo = new GameObject("FrontierSunKey");
            var light = lightGo.AddComponent<Light>();
            light.type = LightType.Directional;
            light.color = Hex("#FFD29D");
            light.intensity = 1.48f;
            light.shadows = LightShadows.Soft;
            light.lightmapBakeType = LightmapBakeType.Mixed;
            lightGo.transform.rotation = Quaternion.Euler(28f, 38f, 0f);

            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = Hex("#4C6B94");
            RenderSettings.ambientEquatorColor = Hex("#5E524A");
            RenderSettings.ambientGroundColor = Hex("#2C2A2E");
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = Hex("#3B4454");
            RenderSettings.fogDensity = 0.0044f;

            Shader skyShader = Shader.Find("Skybox/Procedural");
            if (skyShader != null)
            {
                var skyMat = AssetDatabase.LoadAssetAtPath<Material>(SkyboxPath);
                if (skyMat == null)
                {
                    skyMat = new Material(skyShader) { name = "IronfallAltspaceSkybox" };
                    AssetDatabase.CreateAsset(skyMat, SkyboxPath);
                }
                skyMat.SetColor("_SkyTint", Hex("#2A456A"));
                skyMat.SetColor("_GroundColor", Hex("#382820"));
                skyMat.SetFloat("_SunSize", 0.05f);
                skyMat.SetFloat("_Exposure", 1.18f);
                skyMat.SetFloat("_AtmosphereThickness", 1.45f);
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
                bloom.threshold.value = 1.05f;
                bloom.intensity.overrideState = true;
                bloom.intensity.value = 0.36f;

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
                go.AddComponent<MeshFilter>().sharedMesh = mesh;
                go.AddComponent<MeshRenderer>().sharedMaterial = mat;
                return go;
            }
            var box = MakeBox(parent, name, localPos, fallbackCubeScale, mat, false);
            box.isStatic = false;
            return box;
        }

        private static Mesh LoadMesh(string fileName) => AssetDatabase.LoadAssetAtPath<Mesh>($"Assets/Meshes/{fileName}");
        private static AudioClip LoadAudio(string fileName) => AssetDatabase.LoadAssetAtPath<AudioClip>($"Assets/Audio/{fileName}");

        private static void BuildWallRunPanel(Transform parent, string name, Vector3 pos, Vector3 scale, Material panelMat, Material glowMat)
        {
            var panel = MakeBox(parent, name, pos, scale, panelMat, true);
            MakeBox(panel.transform, name + "_TopRail", new Vector3(0f, 0.46f, 0f), new Vector3(1.06f, 0.04f, 1.01f), glowMat, false);
            MakeBox(panel.transform, name + "_BotRail", new Vector3(0f, -0.46f, 0f), new Vector3(1.06f, 0.04f, 1.01f), glowMat, false);
            MakeBox(panel.transform, name + "_MidChevron", new Vector3(0f, 0f, 0f), new Vector3(1.05f, 0.06f, 0.65f), glowMat, false);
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
