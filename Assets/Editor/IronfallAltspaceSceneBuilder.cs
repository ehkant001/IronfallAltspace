using System;
using System.IO;
using System.Reflection;
using BS;
using TMPro;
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
    /// v10 VR Playtest Overhaul — Coherent Frontier Foundry Proving Grounds with Giant 10.5–13.0m Jaegers:
    /// - Spawn Arrival Deck (Z=-40, X=0, facing +Z): 100% unobstructed sightline into the 44m-wide open Proving Grounds!
    /// - Spawn Left/Right Flanks (angled inward): Armory + Brand Console (left), Telemetry Scoreboard (right)
    /// - West Jaeger Hangar Wing (X=-26, Z=-20/-4/+12, facing +X East): 3 towering 10.5m–13.0m Jaegers on 9.5m turntables
    ///   with glowing ground-level CLICK TO EMBARK pads and overhead bay signs
    /// - Open Central Driving Floor (X=-14..+14): 28m-wide unobstructed driving highway with 18.5m overhead clearance
    /// - East & North Live Firing Range (X=+16..+32): 25m/50m/75m lanes, 2 towering 11m Crimson Jaeger Dummies,
    ///   3 armored pop-up targets, 6 Attack Drones
    /// - North Parkour & Pilot Gauntlet Wing (Z=+41): clearly separated with overhead TMP signage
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
        public static void BuildWorldScene() => BuildWorldSceneCore(bakeLighting: true);

        private static void BuildWorldSceneCore(bool bakeLighting)
        {
            EnsureFolder("Assets/Scenes");
            EnsureFolder("Assets/Settings");
            EnsureFolder("Assets/Materials");
            EnsureFolder("Assets/Graphs");

            // Ensure static Shatterdome/structural FBXs stay readable for stage-time AltspaceStaticMeshCombiner
            EnsureStaticStructuralFbxsReadable();

            // 1. Generate 1024x1024 Arena & Brand PBR materials, meshes, audio, and VS graphs
            IronfallArenaMaterials.GenerateAllArenaMaterials();
            IronfallBrandMaterials.GenerateAllBrandMaterials();
            InvokeStaticIfPresent("IronfallAltspace.Editor.IronfallMeshGenerator", "GenerateAllMeshes");
            InvokeStaticIfPresent("IronfallAltspace.Editor.IronfallAudioGenerator", "GenerateAllAudio");
            IronfallGameplayGraphBuilder.BuildAllGraphs();

            ApplyCreatorSdkProjectSettings();

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // Load 1024x1024 Studio PBR Arena Materials & scale UV tiling for the 220m × 220m Shatterdome
            var arenaMats = IronfallArenaMaterials.LoadArenaSet();
            var matDeck = arenaMats.FoundryDeckPlating;
            var matLane = arenaMats.TacticalConcreteLane;
            var matBlastWall = arenaMats.RibbedBlastWall;
            var matGrating = arenaMats.CatwalkGrating;
            var matHazard = arenaMats.HazardConcrete;
            var matSteel = arenaMats.WeatheredSteelTrim;
            if (matDeck != null) matDeck.mainTextureScale = new Vector2(44f, 44f);
            if (matLane != null) matLane.mainTextureScale = new Vector2(28f, 28f);
            if (matBlastWall != null) matBlastWall.mainTextureScale = new Vector2(28f, 7f);

            // Chrome, Fallback & Emissive Materials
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

            var rideLib = MechKitbashBuilder.LoadRideMeshLibrary();

            // Root Arena Geometry (NO scene Camera, NO AudioListener)
            var arena = new GameObject("FrontierFoundryArena");
            arena.AddComponent<BSObjectId>();

            // Monumental 220m × 220m Standable Shatterdome Deck Floor (solid BoxCollider beneath origin & every spawn!)
            MakeBox(arena.transform, "MainDeckFloor", new Vector3(0f, -0.5f, 0f), new Vector3(220f, 1f, 220f), matDeck, true);

            // =========================================================================
            // 1. 36m PERIMETER SHATTERDOME FORTRESS, 44m SILOS, 34m CRANE GANTRIES & SKYLINE
            // =========================================================================
            BuildPerimeterFortressAndSkyline(arena.transform, matBlastWall, matSteel, matHazard, matCyanGlow, matOrangeGlow, matAmberGlow);

            // =========================================================================
            // 2. GRAND SPAWN PILOT ARRIVAL PLAZA (Z=-84, X=0, ZERO BLOCKED CENTER VIEW!)
            // =========================================================================
            var arrival = new GameObject("SpawnArrivalDeck");
            arrival.transform.SetParent(arena.transform, false);

            // Painted arrival plaza leading straight into the 110m-wide open Jaeger War Floor
            MakeBox(arrival.transform, "ArrivalPadApron", new Vector3(0f, 0.04f, -80f), new Vector3(36f, 0.08f, 18f), matSteel, true);
            MakeBox(arrival.transform, "ArrivalLeadLine_L", new Vector3(-9.5f, 0.09f, -72f), new Vector3(0.35f, 0.04f, 34f), matCyanGlow, false);
            MakeBox(arrival.transform, "ArrivalLeadLine_R", new Vector3(9.5f, 0.09f, -72f), new Vector3(0.35f, 0.04f, 34f), matCyanGlow, false);

            // Left Flank (X=-14, Z=-76, angled +32° inward): Human-scale Command Console + Pilot Weapon Rack + Overhead Sign
            var weaponGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.PilotWeaponFirePath);
            var carbineClip = LoadAudio("carbine.wav");
            var launcherClip = LoadAudio("launcher.wav");

            BuildGroundedConsoleBoard(arrival.transform, "Board_CommandConsole", new Vector3(-17f, 0f, -83f), Quaternion.Euler(0f, 32f, 0f), new Vector3(4.0f, 2.4f, 0.16f), matHull, matSteel, matCyanGlow);
            BuildWeaponRack(arrival.transform, "Rack_Militia", new Vector3(-19.5f, 0f, -73f), Quaternion.Euler(0f, 42f, 0f), matSteel, matWeapon, matCyanGlow, matOrangeGlow, weaponGraph, carbineClip, launcherClip);
            BuildOverheadSign(arrival.transform, "Sign_PilotArmory", new Vector3(-18.5f, 4.8f, -82f), Quaternion.Euler(0f, 35f, 0f), "PILOT ARMORY & BRAND CONSOLE", 7.8f, matHull, matCyanGlow);

            // Right Flank (X=+14, Z=-76, angled -32° inward): Proving Grounds Telemetry Scoreboard + Overhead Sign
            BuildGroundedConsoleBoard(arrival.transform, "Board_Scoreboard", new Vector3(20f, 0f, -77f), Quaternion.Euler(0f, -42f, 0f), new Vector3(4.6f, 2.5f, 0.16f), matHull, matSteel, matAmberGlow);
            BuildOverheadSign(arrival.transform, "Sign_Telemetry", new Vector3(20f, 4.8f, -77f), Quaternion.Euler(0f, -42f, 0f), "SHATTERDOME WAR TELEMETRY", 7.8f, matHull, matAmberGlow);

            // Setup Sanctuary safe-zone trigger volume (|x| <= 18 && z <= -34) and perimeter threshold line
            var sanctuaryZone = new GameObject("SetupSanctuary_Zone");
            sanctuaryZone.transform.SetParent(arrival.transform, false);
            sanctuaryZone.transform.localPosition = new Vector3(0f, 5f, -62f);
            sanctuaryZone.isStatic = false;
            sanctuaryZone.AddComponent<BSObjectId>();
            var sanctuaryCol = sanctuaryZone.AddComponent<BoxCollider>();
            sanctuaryCol.isTrigger = true;
            sanctuaryCol.size = new Vector3(36f, 12f, 56f);
            MakeBox(arrival.transform, "SanctuaryThresholdLine", new Vector3(0f, 0.10f, -34f), new Vector3(36f, 0.05f, 0.45f), matCyanGlow, false);
            BuildOverheadSign(arrival.transform, "Sign_SetupSanctuary", new Vector3(0f, 7.4f, -34f), Quaternion.Euler(0f, 180f, 0f), "SETUP SANCTUARY ACTIVE -- CONFIGURE LOADOUT & CLICK START ROUND", 16.0f, matHull, matCyanGlow, 1.35f, 3.8f);

            // Secondary Weapon Rack on North-East Range Flank
            BuildWeaponRack(arrival.transform, "Rack_Apex", new Vector3(24f, 0f, 74f), Quaternion.Euler(0f, 180f, 0f), matSteel, matWeapon, matOrangeGlow, matAmberGlow, weaponGraph, carbineClip, launcherClip);

            // =========================================================================
            // 3. WEST SHATTERDOME JAEGER HANGAR (X=-66, Z=-38/0/+38, 20m/23m/26m SKYSCRAPER JAEGERS!)
            // =========================================================================
            var mechBay = new GameObject("WestJaegerHangar");
            mechBay.transform.SetParent(arena.transform, false);

            var lightPalette = LoadBrandPalette("ValkyrieDynamics", 1, matCobalt, matHull, matChrome, matCyanGlow);
            var mediumPalette = LoadBrandPalette("AegisDefense", 2, matOlive, matHull, matChrome, matTealGlow);
            var heavyPalette = LoadBrandPalette("IronforgeHeavy", 3, matOchre, matHull, matChrome, matOrangeGlow);

            var lightGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveLightPath);
            var medGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveMediumPath);
            var heavyGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveHeavyPath);
            var sniperGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveSniperPath);
            var supportGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveSupportPath);
            var triArmGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechDriveTriArmPath);

            var pulseClip = LoadAudio("weapon_pulse.wav") ?? LoadAudio("titan_cannon.wav");
            var plasmaClip = LoadAudio("weapon_plasmacaster.wav") ?? LoadAudio("titan_cannon.wav");
            var rotaryClip = LoadAudio("weapon_rotary.wav") ?? LoadAudio("titan_cannon.wav");
            var railgunClip = LoadAudio("railgun_crack.wav") ?? LoadAudio("titan_cannon.wav");
            var shieldDomeClip = LoadAudio("shield_dome.wav") ?? LoadAudio("repair_bay.wav");
            var sawbladeClip = LoadAudio("sawblade_clash.wav") ?? LoadAudio("titan_cannon.wav");
            var salvoClip = LoadAudio("weapon_missile_salvo.wav") ?? LoadAudio("launcher.wav");
            var dashClip = LoadAudio("jaeger_dash.wav") ?? LoadAudio("embark.wav");
            var stompClip = LoadAudio("jaeger_stomp.wav");
            var coreClip = LoadAudio("core_ultimate.wav") ?? LoadAudio("titanfall_boom.wav");

            Quaternion faceEast = Quaternion.Euler(0f, 90f, 0f);
            Quaternion faceSouth = Quaternion.Euler(0f, 180f, 0f);

            // WEST HANGAR (Bays 01–03 at X=-72, Z=-42/0/+42, facing +X East!)
            // Bay 01: STRIDER [20m]
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Light", new Vector3(-72f, 0f, -42f), rideLib, matSteel, matHull, matCyanGlow);
            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Light_Strider", MechClass.LightStrider,
                new Vector3(-72f, 0.34f, -42f), faceEast,
                rideLib, lightPalette, lightGraph, pulseClip, "VKD-01", salvoClip, dashClip, stompClip, coreClip);
            BuildOverheadSign(mechBay.transform, "Sign_Bay01", new Vector3(-72f, 26.5f, -42f), faceEast, "BAY 01: STRIKER [20m]", 18.0f, matHull, matCyanGlow, 3.0f, 9.5f);

            // Bay 02: VANGUARD [23m]
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Medium", new Vector3(-72f, 0f, 0f), rideLib, matSteel, matHull, matTealGlow);
            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Medium_Vanguard", MechClass.MediumVanguard,
                new Vector3(-72f, 0.34f, 0f), faceEast,
                rideLib, mediumPalette, medGraph, plasmaClip, "ADS-02", salvoClip, dashClip, stompClip, coreClip);
            BuildOverheadSign(mechBay.transform, "Sign_Bay02", new Vector3(-72f, 29.0f, 0f), faceEast, "BAY 02: VANGUARD [23m]", 19.0f, matHull, matTealGlow, 3.0f, 9.5f);

            // Bay 03: COLOSSUS [26m]
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Heavy", new Vector3(-72f, 0f, 42f), rideLib, matSteel, matHull, matOrangeGlow);
            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Heavy_Colossus", MechClass.HeavyColossus,
                new Vector3(-72f, 0.34f, 42f), faceEast,
                rideLib, heavyPalette, heavyGraph, rotaryClip, "IFH-03", salvoClip, dashClip, stompClip, coreClip);
            BuildOverheadSign(mechBay.transform, "Sign_Bay03", new Vector3(-72f, 31.5f, 42f), faceEast, "BAY 03: COLOSSUS [26m]", 19.5f, matHull, matOrangeGlow, 3.0f, 9.5f);

            // 3 physical Mech Boarding Bay consoles with crisp baked header + button plates (Striker / Vanguard / Colossus)
            BuildMechBayControls(mechBay.transform, "Striker", -42f, matSteel, matHull, matCyanGlow);
            BuildMechBayControls(mechBay.transform, "Vanguard", 0f, matSteel, matHull, matTealGlow);
            BuildMechBayControls(mechBay.transform, "Colossus", 42f, matSteel, matHull, matOrangeGlow);

            // NORTH SPECIALIST HANGAR WING (Bays 04–06 at Z=+54, X=-34/0/+34, facing -Z South into Grand War Floor!)
            var sniperPalette = LoadBrandPalette("HyperionLabs", 1, matCobalt, matHull, matChrome, matCyanGlow);
            var supportPalette = LoadBrandPalette("AegisDefense", 3, matOlive, matHull, matChrome, matTealGlow);
            var triArmPalette = LoadBrandPalette("ApexSyndicate", 2, matDrone, matOchre, matChrome, matAmberGlow);

            // Bay 04: PHANTOM [21m] — Stealth Railgun Sniper Jaeger
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Sniper", new Vector3(-34f, 0f, 54f), rideLib, matSteel, matHull, matCyanGlow);
            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Sniper_Phantom", MechClass.SniperPhantom,
                new Vector3(-34f, 0.34f, 54f), faceSouth,
                rideLib, sniperPalette, sniperGraph, railgunClip, "HPL-04", salvoClip, dashClip, stompClip, coreClip);
            BuildOverheadSign(mechBay.transform, "Sign_Bay04", new Vector3(-34f, 27.5f, 54f), faceSouth, "BAY 04: PHANTOM [21m]", 18.5f, matHull, matCyanGlow, 3.0f, 9.0f);

            // Bay 05: AEGIS-PRIME [24m] — Guardian Shield & Repair Support Jaeger
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_Support", new Vector3(0f, 0f, 54f), rideLib, matSteel, matHull, matTealGlow);
            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_Support_AegisPrime", MechClass.SupportAegisPrime,
                new Vector3(0f, 0.34f, 54f), faceSouth,
                rideLib, supportPalette, supportGraph, plasmaClip, "ADS-05", shieldDomeClip, dashClip, stompClip, coreClip);
            BuildOverheadSign(mechBay.transform, "Sign_Bay05", new Vector3(0f, 30.0f, 54f), faceSouth, "BAY 05: AEGIS-PRIME [24m]", 20.5f, matHull, matTealGlow, 3.0f, 9.0f);

            // Bay 06: TYPHOON-X [22m] — Iconic Triple-Arm Rotary Saw-Blade Jaeger
            MechKitbashBuilder.BuildTurntablePad(mechBay.transform, "MechPad_TriArm", new Vector3(34f, 0f, 54f), rideLib, matSteel, matHull, matAmberGlow);
            MechKitbashBuilder.BuildDriveableMech(
                mechBay.transform, "Mech_TriArm_TyphoonX", MechClass.TriArmTyphoonX,
                new Vector3(34f, 0.34f, 54f), faceSouth,
                rideLib, triArmPalette, triArmGraph, sawbladeClip, "APX-06", sawbladeClip, dashClip, stompClip, coreClip);
            BuildOverheadSign(mechBay.transform, "Sign_Bay06", new Vector3(34f, 28.5f, 54f), faceSouth, "BAY 06: TYPHOON-X [22m]", 19.5f, matHull, matAmberGlow, 3.0f, 9.0f);

            // Dedicated Studio Lighting for North Specialist Hangar Bays 04–06 (Bay 05 primary realtime; Bays 04/06 baked to stay <= 4 non-baked lights!)
            AddStudioPointLight(mechBay.transform, "SpecialistFill_04", new Vector3(-34f, 18f, 32f), Hex("#E2F5FF"), 190f, 55f, LightmapBakeType.Baked);
            AddStudioPointLight(mechBay.transform, "SpecialistFill_05", new Vector3(0f, 20f, 32f), Hex("#E6FFF6"), 210f, 58f, LightmapBakeType.Realtime);
            AddStudioPointLight(mechBay.transform, "SpecialistFill_06", new Vector3(34f, 19f, 32f), Hex("#FFE7C8"), 205f, 56f, LightmapBakeType.Baked);

            // Monumental 32m Shatterdome Hangar Gantry & Studio Lighting
            BuildWestHangarStudioLights(mechBay.transform, matSteel, matCyanGlow, matAmberGlow);

            // High-Altitude Shatterdome Conn-Pod Observation Catwalk (Y = 17.5m) behind West Bays with walkable ramp!
            BuildRailedCatwalk(mechBay.transform, "CatwalkWestBoarding", new Vector3(-88f, 17.5f, 0f), new Vector3(4.2f, 0.45f, 108f), true, matGrating, matSteel);
            MakeRamp(mechBay.transform, "RampWestBoarding", new Vector3(-88f, 8.75f, -74f), new Vector3(4.2f, 0.45f, 44f), 23.5f, matGrating);
            MakeBox(mechBay.transform, "BoardingSpur_01", new Vector3(-81.5f, 17.5f, -38f), new Vector3(9.0f, 0.45f, 3.6f), matGrating, true);
            MakeBox(mechBay.transform, "BoardingSpur_02", new Vector3(-81.5f, 17.5f, 0f), new Vector3(9.0f, 0.45f, 3.6f), matGrating, true);
            MakeBox(mechBay.transform, "BoardingSpur_03", new Vector3(-81.5f, 17.5f, 38f), new Vector3(9.0f, 0.45f, 3.6f), matGrating, true);
            BuildOverheadSign(mechBay.transform, "Sign_BoardingCatwalk", new Vector3(-88f, 22.5f, -54f), Quaternion.Euler(0f, 0f, 0f), "CONN-POD OBSERVATION DECK [17.5m]", 14.0f, matHull, matCyanGlow, 2.2f, 6.2f);

            // =========================================================================
            // 4. 110m-WIDE OPEN CENTRAL JAEGER WAR FLOOR & EAST GRAND FIRING RANGE (50m/100m/150m!)
            // =========================================================================
            var rangeRoot = new GameObject("LiveFiringRange");
            rangeRoot.transform.SetParent(arena.transform, false);

            // Grand Open Central War Floor & Range Slab
            MakeBox(rangeRoot.transform, "RangePadFloor", new Vector3(14f, 0.04f, 0f), new Vector3(136f, 0.08f, 128f), matLane, true);
            MakeBox(rangeRoot.transform, "RangeCurb_S", new Vector3(14f, 0.18f, -64.5f), new Vector3(136f, 0.36f, 0.9f), matHazard, true);
            MakeBox(rangeRoot.transform, "RangeCurb_N", new Vector3(14f, 0.18f, 64.5f), new Vector3(136f, 0.36f, 0.9f), matHazard, true);

            // Glowing Firing Range Distance Lines (50m / 100m / 150m East from the West Jaeger Hangar!)
            MakeBox(rangeRoot.transform, "RangeLine_50m", new Vector3(-16f, 0.10f, 0f), new Vector3(0.65f, 0.06f, 122f), matCyanGlow, false);
            MakeBox(rangeRoot.transform, "RangeLine_100m", new Vector3(34f, 0.10f, 0f), new Vector3(0.65f, 0.06f, 122f), matAmberGlow, false);
            MakeBox(rangeRoot.transform, "RangeLine_150m", new Vector3(84f, 0.10f, 0f), new Vector3(0.65f, 0.06f, 122f), matOrangeGlow, false);

            BuildOverheadSign(rangeRoot.transform, "Sign_LiveFiringRange", new Vector3(76f, 30.5f, 0f), Quaternion.Euler(0f, -90f, 0f), "GRAND FIRING RANGE  [ 50m / 100m / 150m ]", 30.0f, matHull, matOrangeGlow, 3.2f, 9.5f);

            // 3 Scaled-Up 10m Armored Siege Targets along East Range
            BuildRangeTarget(rangeRoot.transform, "RangeTarget_25m", new Vector3(38f, 0f, -34f), Quaternion.Euler(0f, -90f, 0f), matSteel, matHazard, matCyanGlow);
            BuildRangeTarget(rangeRoot.transform, "RangeTarget_50m", new Vector3(52f, 0f, 0f), Quaternion.Euler(0f, -90f, 0f), matSteel, matHazard, matAmberGlow);
            BuildRangeTarget(rangeRoot.transform, "RangeTarget_75m", new Vector3(64f, 0f, 34f), Quaternion.Euler(0f, -90f, 0f), matSteel, matHazard, matOrangeGlow);

            // 2 Towering 22.0m Crimson Enemy Jaeger Dummies flanking the Colossal 32m Apex Titan Breach Boss!
            var dummyPalette = LoadBrandPalette("ApexSyndicate", 1, matDrone, matHull, matChrome, matOrangeGlow);
            Quaternion faceWest = Quaternion.Euler(0f, -90f, 0f);
            MechKitbashBuilder.BuildArmoredMechDummy(
                rangeRoot.transform, "ArmoredMechDummy_1",
                new Vector3(74f, 0f, -28f), faceWest,
                rideLib, dummyPalette, "Mech_Medium_Vanguard.fbx", 22.0f);
            MechKitbashBuilder.BuildArmoredMechDummy(
                rangeRoot.transform, "ArmoredMechDummy_2",
                new Vector3(74f, 0f, 28f), faceWest,
                rideLib, dummyPalette, "Mech_Light_Strider.fbx", 22.0f);

            // v38 Colossal 40.0m Category-IV Mega-Boss Siege Unit dead-center on East Breach Gate!
            var bossPalette = LoadBrandPalette("ApexSyndicate", 3, matDrone, matOchre, matChrome, matAmberGlow);
            MechKitbashBuilder.BuildBossSiegeUnit(
                rangeRoot.transform, "Boss_SiegeUnit",
                new Vector3(78f, 0f, 0f), faceWest,
                rideLib, bossPalette, 40.0f);
            BuildOverheadSign(rangeRoot.transform, "Sign_BreachBoss", new Vector3(78f, 43.4f, 0f), faceWest, "[ CATEGORY-IV MEGA-BOSS: APEX COLOSSUS 40m ]", 34.0f, matHull, matOrangeGlow, 3.6f, 9.5f);

            // Tactical Pilot Cover along Range edges, leaving the 110m central Jaeger War Floor completely clear!
            BuildTacticalCover(rangeRoot.transform, matHazard, matSteel, matAmberGlow);

            // 6 Giant Attack Gunship Drones hovering 14m–24m high right in Conn-Pod cannon sights!
            BuildTargetDrones(arena.transform, matDrone, matOrangeGlow);

            // =========================================================================
            // 4b. v17 + v18 HARDPOINT CAPTURE ZONES (A/B/C), SKY-DROP BEACON & PILOT JUMP-PADS
            // =========================================================================
            var tacticsRoot = new GameObject("ShatterdomeTacticalObjectives");
            tacticsRoot.transform.SetParent(arena.transform, false);

            // 3 Flush Illuminated Hardpoint Capture Zones (clear for 26m Jaegers to stride right over!)
            BuildHardpointZone(tacticsRoot.transform, "Hardpoint_Alpha", new Vector3(-18f, 0f, -26f), "HARDPOINT A", matSteel, matCyanGlow);
            BuildHardpointZone(tacticsRoot.transform, "Hardpoint_Bravo", new Vector3(12f, 0f, 0f), "HARDPOINT B", matSteel, matAmberGlow);
            BuildHardpointZone(tacticsRoot.transform, "Hardpoint_Charlie", new Vector3(-18f, 0f, 26f), "HARDPOINT C", matSteel, matOrangeGlow);

            // Orbital Jaeger Sky-Drop Beacon Pad on the East Apron (off the spawn centerline: x=[-2,2] stays clear of vertical beams/poles)
            BuildJaegerDropBeacon(tacticsRoot.transform, new Vector3(34f, 0f, -52f), matSteel, matCyanGlow, matAmberGlow);

            // 4 Glowing Cyan Pilot Vertical Jump-Pads (launches Pilots up to Y=17.5m Conn-Pod Catwalk & flanks!)
            var jumpPadGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.PilotJumpPadPath);
            var jumpPadClip = LoadAudio("jump_pad.wav") ?? LoadAudio("embark.wav");
            BuildPilotJumpPad(tacticsRoot.transform, "PilotJumpPad_1", new Vector3(-42f, 0.08f, -56f), matSteel, matCyanGlow, jumpPadGraph, jumpPadClip);
            BuildPilotJumpPad(tacticsRoot.transform, "PilotJumpPad_2", new Vector3(-42f, 0.08f, 56f), matSteel, matCyanGlow, jumpPadGraph, jumpPadClip);
            BuildPilotJumpPad(tacticsRoot.transform, "PilotJumpPad_3", new Vector3(84f, 0.08f, -46f), matSteel, matCyanGlow, jumpPadGraph, jumpPadClip);
            BuildPilotJumpPad(tacticsRoot.transform, "PilotJumpPad_4", new Vector3(0f, 0.08f, 72f), matSteel, matCyanGlow, jumpPadGraph, jumpPadClip);

            // v20 4 Destructible Explosive Fuel Cells around central war floor & range cover!
            BuildFuelCell(tacticsRoot.transform, "FuelCell_1", new Vector3(28f, 0f, -26f), matSteel, matHazard, matOrangeGlow);
            BuildFuelCell(tacticsRoot.transform, "FuelCell_2", new Vector3(28f, 0f, 26f), matSteel, matHazard, matOrangeGlow);
            BuildFuelCell(tacticsRoot.transform, "FuelCell_3", new Vector3(52f, 0f, -18f), matSteel, matHazard, matOrangeGlow);
            BuildFuelCell(tacticsRoot.transform, "FuelCell_4", new Vector3(52f, 0f, 18f), matSteel, matHazard, matOrangeGlow);

            // v20 2 Supply Drop Pods (Core +50% gold pod & Repair emerald pod) + West Hangar Repair Bay!
            BuildSupplyPod(tacticsRoot.transform, "SupplyPod_Core", new Vector3(9f, 0f, -34f), "[ +50% REACTOR CORE ]", matSteel, matAmberGlow);
            BuildSupplyPod(tacticsRoot.transform, "SupplyPod_Repair", new Vector3(2f, 0f, 34f), "[ REPAIR BATTERY ]", matSteel, matTealGlow);
            BuildRepairBay(tacticsRoot.transform, "RepairBay_West", new Vector3(-34f, 0f, -56f), matSteel, matTealGlow);

            // v50 3 Glowing Reactor Pickup Nodes (outside Setup Sanctuary) for Overdrive charging
            BuildReactorPickupNode(tacticsRoot.transform, "ReactorNode_1", new Vector3(-12f, 0f, -14f), matSteel, matCyanGlow);
            BuildReactorPickupNode(tacticsRoot.transform, "ReactorNode_2", new Vector3(18f, 0f, 0f), matSteel, matAmberGlow);
            BuildReactorPickupNode(tacticsRoot.transform, "ReactorNode_3", new Vector3(-12f, 0f, 18f), matSteel, matCyanGlow);

            // v22 Elevated Shatterdome Glass Spectator Balcony (Y=22.0m, South Wall) + Ground Teleport Kiosk!
            BuildSpectatorBalcony(arena.transform, matSteel, matHull, matGrating, matCyanGlow, matAmberGlow);

            // v31 3D Holographic Battlefield Command Table at Spawn Arrival Plaza (waist height Y=1.05m, angled off-center at x=-10.5 -> open panoramic bay sightlines!)
            BuildHoloMapTable(arrival.transform, new Vector3(-10.5f, 0f, -74f), Quaternion.Euler(0f, -46f, 0f), matSteel, matHull, matCyanGlow, matAmberGlow, matOrangeGlow);

            // v34–v37 Chapter 3 Pilot Grapple Nodes, Tactical Gadget Station & Dynamic Weather Searchlight Rig!
            BuildGrappleNode(tacticsRoot.transform, "GrappleNode_1", new Vector3(-48f, 22.0f, -30f), matSteel, matCyanGlow);
            BuildGrappleNode(tacticsRoot.transform, "GrappleNode_2", new Vector3(-48f, 22.0f, 30f), matSteel, matCyanGlow);
            BuildGrappleNode(tacticsRoot.transform, "GrappleNode_3", new Vector3(24f, 31.5f, -24f), matSteel, matCyanGlow);
            BuildGrappleNode(tacticsRoot.transform, "GrappleNode_4", new Vector3(54f, 24.0f, 16f), matSteel, matCyanGlow);
            BuildPilotGadgetStation(arrival.transform, new Vector3(-25.5f, 0f, -69f), Quaternion.Euler(0f, 44f, 0f), matSteel, matHull, matCyanGlow, matAmberGlow);
            BuildWeatherMonsoonRig(arena.transform, matSteel, matCyanGlow, matAmberGlow);

            // v39–v42 Chapter 4: 16m Armored Nuclear Convoy Crawler, Underground Pilot Tunnels, Crane Supply Drop & Duel Coliseum Console!
            BuildConvoyCrawler(tacticsRoot.transform, new Vector3(6f, 0f, -16f), matSteel, matHull, matHazard, matCyanGlow);
            BuildTunnelHatch(tacticsRoot.transform, "TunnelEntry_West", new Vector3(-44f, 0f, -14f), matSteel, matHazard, matAmberGlow);
            BuildTunnelHatch(tacticsRoot.transform, "TunnelEntry_Center", new Vector3(2f, 0f, -8f), matSteel, matHazard, matAmberGlow);
            BuildTunnelHatch(tacticsRoot.transform, "TunnelEntry_East", new Vector3(58f, 0f, -34f), matSteel, matHazard, matAmberGlow);
            BuildCraneDropCrate(tacticsRoot.transform, new Vector3(16f, 22f, -24f), matSteel, matHazard, matAmberGlow);
            BuildDuelConsole(arrival.transform, new Vector3(-22f, 0f, -80f), Quaternion.Euler(0f, 34f, 0f), matSteel, matHull, matAmberGlow);

            // v43–v47 Chapter 5 IRONFALL ARENA 1.0 FRANCHISE LAUNCH: 30m Stadium Jumbotron, 5-Brand Paint Booth & Hall of Legends!
            BuildStadiumJumbotron(arena.transform, new Vector3(0f, 27.5f, 107.0f), matSteel, matHull, matCyanGlow, matAmberGlow);
            BuildBrandShowroomBooth(arrival.transform, new Vector3(-35f, 0f, -72f), Quaternion.Euler(0f, 48f, 0f), matSteel, matHull, matCobalt, matOlive, matOchre, matDrone, matCyanGlow, matAmberGlow);
            BuildHallOfLegendsWall(arrival.transform, new Vector3(35f, 0f, -72f), Quaternion.Euler(0f, -48f, 0f), matSteel, matHull, matAmberGlow);

            // =========================================================================
            // 5. PERIMETER ARMORED BUNKERS, EAST OBSERVATION CATWALK & NORTH PILOT GAUNTLET (Z=+88)
            // =========================================================================
            var bunkersRoot = new GameObject("ArmoredCombatBunkers");
            bunkersRoot.transform.SetParent(arena.transform, false);

            BuildArmoredBunkerTower(bunkersRoot.transform, "CombatBunker_NE", new Vector3(92f, 0f, 48f), matHazard, matSteel, matGrating, matOrangeGlow);
            BuildArmoredBunkerTower(bunkersRoot.transform, "CombatBunker_SE", new Vector3(92f, 0f, -48f), matHazard, matSteel, matGrating, matCyanGlow);
            BuildArmoredBunkerTower(bunkersRoot.transform, "CombatBunker_NW", new Vector3(-92f, 0f, 58f), matHazard, matSteel, matGrating, matCyanGlow);

            BuildRailedCatwalk(bunkersRoot.transform, "CatwalkEast", new Vector3(92f, 8.5f, 0f), new Vector3(4.5f, 0.45f, 84f), true, matGrating, matSteel);
            MakeRamp(bunkersRoot.transform, "RampSE", new Vector3(92f, 4.2f, -58f), new Vector3(4.2f, 0.45f, 22f), 22f, matGrating);

            // North Pilot Gauntlet Time-Trial Wing (clearly separated along North Wall at Z=+88!)
            var gauntlet = new GameObject("GauntletCourse");
            gauntlet.transform.SetParent(arena.transform, false);
            BuildOverheadSign(gauntlet.transform, "Sign_PilotGauntlet", new Vector3(0f, 18.0f, 76f), Quaternion.Euler(0f, 180f, 0f), "PILOT GAUNTLET  [ WALL-RUN TIME TRIAL ]", 24.0f, matHull, matCyanGlow, 2.8f, 8.2f);

            BuildWallRunPanel(gauntlet.transform, "GauntletWall_1", new Vector3(-42f, 4.5f, 95f), new Vector3(28f, 7.5f, 1.4f), matBlastWall, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_2", new Vector3(0f, 5.0f, 81f), new Vector3(28f, 7.5f, 1.4f), matBlastWall, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_3", new Vector3(42f, 4.5f, 95f), new Vector3(28f, 7.5f, 1.4f), matBlastWall, matAmberGlow);
            MakeBox(gauntlet.transform, "GauntletSlideBeam", new Vector3(-16f, 2.35f, 88f), new Vector3(1.4f, 1.5f, 10f), matHazard, true);
            MakeBox(gauntlet.transform, "GauntletFinishL", new Vector3(76f, 4.0f, 84f), new Vector3(1.0f, 8f, 1.0f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishR", new Vector3(76f, 4.0f, 92f), new Vector3(1.0f, 8f, 1.0f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishTop", new Vector3(76f, 8.0f, 88f), new Vector3(1.0f, 1.0f, 9.0f), matAmberGlow, true);

            // Parkour BSSettingsZones (East flank & North Gauntlet corridor)
            var zonesRoot = new GameObject("ParkourZones");
            zonesRoot.transform.SetParent(arena.transform, false);
            BuildParkourZone(zonesRoot.transform, "ParkourZone_EastCatwalk", new Vector3(92f, 8f, 0f), new Vector3(12f, 14f, 112f));
            BuildParkourZone(zonesRoot.transform, "ParkourZone_Gauntlet", new Vector3(0f, 6f, 88f), new Vector3(168f, 12f, 18f));

            // Pooled VFX Objects parked under MainDeckFloor
            BuildEffectPools(arena.transform, matCyanGlow, matOrangeGlow);

            // Spatial Ambient Foundry Audio Emitter
            var ambientClip = LoadAudio("ambient_foundry.wav");
            var ambientGo = new GameObject("FoundryAmbientAudio");
            ambientGo.transform.SetParent(arena.transform, false);
            ambientGo.transform.position = new Vector3(0f, 18f, 0f);
            var ambSrc = ambientGo.AddComponent<AudioSource>();
            ambSrc.clip = ambientClip;
            ambSrc.loop = true;
            ambSrc.playOnAwake = true;
            ambSrc.spatialBlend = 0.65f;
            ambSrc.volume = 0.25f;
            ambSrc.minDistance = 16f;
            ambSrc.maxDistance = 200f;

            // Grand Spawn Pilot Arrival Plaza Anchors (Z=-84 facing +Z North into the 220m Shatterdome!)
            var spawns = new GameObject("SpawnPoints");
            MakeAnchor(spawns.transform, "Spawn_Militia_1", new Vector3(-6f, 0.2f, -84f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_2", new Vector3(-2f, 0.2f, -84f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_3", new Vector3(2f, 0.2f, -84f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_4", new Vector3(6f, 0.2f, -84f), Quaternion.identity, true);

            MakeAnchor(spawns.transform, "Spawn_Apex_1", new Vector3(-18f, 0.2f, 68f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_2", new Vector3(-6f, 0.2f, 68f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_3", new Vector3(6f, 0.2f, 68f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_4", new Vector3(18f, 0.2f, 68f), Quaternion.Euler(0f, 180f, 0f), false);

            var gateGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.GauntletGateTriggerPath);
            MakeGauntletGate(spawns.transform, "GauntletStart", new Vector3(-76f, 0.2f, 88f), Quaternion.Euler(0f, 90f, 0f), "start", gateGraph);
            MakeGauntletGate(spawns.transform, "GauntletFinish", new Vector3(76f, 0.2f, 88f), Quaternion.Euler(0f, 90f, 0f), "finish", gateGraph);

            // Box-Projected Reflection Probe covering the full 220m × 220m Shatterdome!
            var probeGo = new GameObject("ArenaReflectionProbe");
            probeGo.transform.position = new Vector3(0f, 22f, 0f);
            var probe = probeGo.AddComponent<ReflectionProbe>();
            probe.mode = ReflectionProbeMode.Baked;
            probe.boxProjection = true;
            probe.size = new Vector3(226f, 60f, 226f);
            probe.resolution = 256;

            Selection.activeObject = null;

            AltspaceLowPolyPurge.PurgeActiveScene(out _);
            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();

            if (bakeLighting)
            {
                BakeArenaLighting();
                StaticOcclusionCulling.Compute();
                EditorSceneManager.SaveScene(scene, ScenePath);
                AssetDatabase.SaveAssets();

                RunKitChecks();
                Debug.Log($"[IronfallAltspaceSceneBuilder] Built & baked v22 Gold Master Shatterdome War Arena at {ScenePath}");
            }
        }

        [MenuItem("Ironfall Altspace/Build and Save Scene")]
        public static void BuildAndSave()
        {
            BuildWorldSceneCore(bakeLighting: false);
            AltspaceCreatorSdkBinder.BindActiveScene(exitOnBatchMode: false, saveScene: false);
            AltspaceQuestOptimizer.Run(saveAndExit: false);
            var active = UnityEngine.SceneManagement.SceneManager.GetActiveScene();
            if (active.IsValid())
            {
                // Hard Quest budget: combine static hangar/floor/truss sub-meshes per material, cap realtime lights at 4
                IronfallStaticCombiner.EnforceBudget(active);
            }
            if (active.IsValid())
            {
                EditorSceneManager.MarkSceneDirty(active);
                EditorSceneManager.SaveScene(active, ScenePath);
                EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
                AssetDatabase.SaveAssets();
            }
            BakeArenaLighting();
            StaticOcclusionCulling.Compute();
            active = UnityEngine.SceneManagement.SceneManager.GetActiveScene();
            if (active.IsValid())
            {
                EditorSceneManager.MarkSceneDirty(active);
                EditorSceneManager.SaveScene(active, ScenePath);
                AssetDatabase.SaveAssets();
            }
            RunKitChecks();
            Debug.Log($"[IronfallAltspaceSceneBuilder] Built, optimized & baked v22 Gold Master Shatterdome War Arena at {ScenePath}");
            if (Application.isBatchMode)
            {
                EditorApplication.Exit(0);
            }
        }

        private static GameObject TryInstantiateRangePropFbx(
            Transform parent,
            string instanceName,
            string assetBaseName,
            Vector3 localPos,
            Quaternion localRot,
            Vector3 localScale,
            bool forceNonStatic)
        {
            string fbxPath = $"Assets/Models/RangeProps/{assetBaseName}.fbx";
            var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(fbxPath);
            if (prefab == null) return null;

            GameObject inst = PrefabUtility.InstantiatePrefab(prefab, parent) as GameObject;
            if (inst == null) inst = Object.Instantiate(prefab, parent);
            inst.name = instanceName;
            inst.transform.localPosition = localPos;
            inst.transform.localRotation = localRot;
            inst.transform.localScale = localScale;
            if (forceNonStatic)
            {
                foreach (var tr in inst.GetComponentsInChildren<Transform>(true))
                {
                    tr.gameObject.isStatic = false;
                }
            }
            return inst;
        }

        // =========================================================================
        // OVERHEAD SIGNBOARDS (3D TextMeshPro)
        // =========================================================================
        private static void BuildOverheadSign(Transform parent, string name, Vector3 pos, Quaternion rot, string text, float width, Material backMat, Material trimMat, float height = 1.45f, float fontSize = 4.6f)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);

            MakeBox(root.transform, "SignBacking", Vector3.zero, new Vector3(width, height, 0.30f), backMat, false);
            MakeBox(root.transform, "TopGlowBar", new Vector3(0f, height * 0.5f + 0.08f, 0f), new Vector3(width + 0.24f, 0.18f, 0.36f), trimMat, false);
            MakeBox(root.transform, "BotGlowBar", new Vector3(0f, -height * 0.5f - 0.08f, 0f), new Vector3(width + 0.24f, 0.18f, 0.36f), trimMat, false);

            var txtGo = new GameObject("SignTextTMP");
            txtGo.transform.SetParent(root.transform, false);
            txtGo.transform.localPosition = new Vector3(0f, 0f, 0.19f);
            txtGo.transform.localRotation = Quaternion.Euler(0f, 180f, 0f);
            var tmp = txtGo.AddComponent<TextMeshPro>();
            tmp.text = text;
            tmp.fontSize = fontSize;
            tmp.fontStyle = FontStyles.Bold;
            tmp.alignment = TextAlignmentOptions.Center;
            tmp.color = Color.white;
            tmp.rectTransform.sizeDelta = new Vector2(width - 0.6f, height - 0.15f);
        }

        // =========================================================================
        // 36m PERIMETER SHATTERDOME FORTRESS, 44m SILOS, 34m CRANE GANTRIES & SKYLINE
        // =========================================================================
        private static void BuildPerimeterFortressAndSkyline(
            Transform parent,
            Material matBlastWall,
            Material matSteel,
            Material matHazard,
            Material matCyanGlow,
            Material matOrangeGlow,
            Material matAmberGlow)
        {
            var fort = new GameObject("PerimeterFortressAndSkyline");
            fort.transform.SetParent(parent, false);

            // Monumental 36m Tall Shatterdome Blast Perimeter Walls (enclosing 220m × 220m!)
            MakeBox(fort.transform, "WallNorth", new Vector3(0f, 18f, 110f), new Vector3(222f, 36f, 3.5f), matBlastWall, true);
            MakeBox(fort.transform, "WallSouth", new Vector3(0f, 18f, -110f), new Vector3(222f, 36f, 3.5f), matBlastWall, true);
            MakeBox(fort.transform, "WallEast", new Vector3(110f, 18f, 0f), new Vector3(3.5f, 36f, 222f), matBlastWall, true);
            MakeBox(fort.transform, "WallWest", new Vector3(-110f, 18f, 0f), new Vector3(3.5f, 36f, 222f), matBlastWall, true);

            MakeBox(fort.transform, "ParapetNorth", new Vector3(0f, 36.8f, 109.2f), new Vector3(222f, 1.8f, 4.8f), matSteel, false);
            MakeBox(fort.transform, "ParapetSouth", new Vector3(0f, 36.8f, -109.2f), new Vector3(222f, 1.8f, 4.8f), matSteel, false);
            MakeBox(fort.transform, "ParapetEast", new Vector3(109.2f, 36.8f, 0f), new Vector3(4.8f, 1.8f, 222f), matSteel, false);
            MakeBox(fort.transform, "ParapetWest", new Vector3(-109.2f, 36.8f, 0f), new Vector3(4.8f, 1.8f, 222f), matSteel, false);
            MakeBox(fort.transform, "TrimNorth", new Vector3(0f, 0.55f, 108.0f), new Vector3(212f, 0.55f, 0.40f), matOrangeGlow, false);
            MakeBox(fort.transform, "TrimSouth", new Vector3(0f, 0.55f, -108.0f), new Vector3(212f, 0.55f, 0.40f), matCyanGlow, false);

            // West Shatterdome Launch Bay Architectural Dividers behind the 3 Skyscraper Jaegers!
            float[] bayDivZ = { -57f, -19f, 19f, 57f };
            for (int i = 0; i < bayDivZ.Length; i++)
            {
                MakeBox(fort.transform, $"WestHangarColumn_{i}", new Vector3(-107.2f, 18f, bayDivZ[i]), new Vector3(3.4f, 36f, 3.4f), matSteel, true);
                MakeBox(fort.transform, $"WestHangarStrip_{i}", new Vector3(-105.3f, 18f, bayDivZ[i]), new Vector3(0.32f, 30f, 0.55f), i < 2 ? matCyanGlow : matAmberGlow, false);
            }

            // Monumental 38m Sloped Blast Buttresses around North, East, and South perimeter walls
            float[] offsets = { -68f, -24f, 24f, 68f };
            for (int i = 0; i < offsets.Length; i++)
            {
                BuildBlastButtress(fort.transform, $"Buttress_N_{i}", new Vector3(offsets[i], 0f, 107.2f), Quaternion.Euler(0f, 180f, 0f), matSteel, matHazard, matAmberGlow);
                BuildBlastButtress(fort.transform, $"Buttress_E_{i}", new Vector3(107.2f, 0f, offsets[i]), Quaternion.Euler(0f, -90f, 0f), matSteel, matHazard, matOrangeGlow);
            }
            BuildBlastButtress(fort.transform, "Buttress_S_W", new Vector3(-56f, 0f, -107.2f), Quaternion.identity, matSteel, matHazard, matCyanGlow);
            BuildBlastButtress(fort.transform, "Buttress_S_E", new Vector3(56f, 0f, -107.2f), Quaternion.identity, matSteel, matHazard, matAmberGlow);

            // 2 Monumental 34m-High Overhead Shatterdome Crane Gantries (8m+ clearance above 26m Colossus!)
            BuildOverheadPipeBridge(fort.transform, "OverheadPipeBridge_South", -24f, 34.0f, matSteel, matHazard, matAmberGlow);
            BuildOverheadPipeBridge(fort.transform, "OverheadPipeBridge_North", 36f, 35.0f, matSteel, matHazard, matOrangeGlow);

            // 4 Colossal 44m Corner Industrial Reactor Silos breaking the Shatterdome skyline!
            BuildIndustrialSilo(fort.transform, "CornerSilo_NW", new Vector3(-96f, 0f, 96f), matSteel, matHazard, matCyanGlow);
            BuildIndustrialSilo(fort.transform, "CornerSilo_NE", new Vector3(96f, 0f, 96f), matSteel, matHazard, matOrangeGlow);
            BuildIndustrialSilo(fort.transform, "CornerSilo_SW", new Vector3(-96f, 0f, -96f), matSteel, matHazard, matCyanGlow);
            BuildIndustrialSilo(fort.transform, "CornerSilo_SE", new Vector3(96f, 0f, -96f), matSteel, matHazard, matAmberGlow);

            // Colossal V94 Shatterdome Skyline Mega-Structures ringing the North ridge
            PlaceRideStructureLod(fort.transform, "SkylineRadarDish_North", "V94_VIS_DiskSwing_AnimatedRig_LODGroup.fbx", "LOD2", new Vector3(0f, 44f, 113f), new Vector3(0f, 180f, 0f), new Vector3(44f, 42f, 22f), matSteel);
            MakeBox(fort.transform, "SkylineRadarPylon_L", new Vector3(-14f, 22f, 113f), new Vector3(4.5f, 44f, 4.5f), matSteel, false);
            MakeBox(fort.transform, "SkylineRadarPylon_R", new Vector3(14f, 22f, 113f), new Vector3(4.5f, 44f, 4.5f), matSteel, false);
            MakeBox(fort.transform, "SkylineRadarMast", new Vector3(0f, 56f, 113f), new Vector3(1.2f, 18f, 1.2f), matSteel, false);
            MakeBox(fort.transform, "SkylineRadarBeacon", new Vector3(0f, 65.5f, 113f), new Vector3(2.4f, 1.6f, 2.4f), matOrangeGlow, false);

            PlaceRideStructureLod(fort.transform, "SkylineOrbitalTower_NW", "V94_VIS_FreeFall_AnimatedRig_LODGroup.fbx", "LOD2", new Vector3(-54f, 32f, 113f), new Vector3(0f, 20f, 0f), new Vector3(22f, 58f, 22f), matSteel);
            MakeBox(fort.transform, "OrbitalTowerMast_NW", new Vector3(-54f, 54f, 113f), new Vector3(1.1f, 16f, 1.1f), matSteel, false);
            MakeBox(fort.transform, "OrbitalTowerBeacon_NW", new Vector3(-54f, 62.5f, 113f), new Vector3(2.0f, 1.4f, 2.0f), matCyanGlow, false);

            PlaceRideStructureLod(fort.transform, "SkylineTelemetrySpire_NE", "V94_VIS_VaryTower_AnimatedRig_LODGroup.fbx", "LOD2", new Vector3(54f, 30f, 113f), new Vector3(0f, -25f, 0f), new Vector3(24f, 54f, 24f), matSteel);
            MakeBox(fort.transform, "TelemetryMast_NE", new Vector3(54f, 50f, 113f), new Vector3(1.1f, 16f, 1.1f), matSteel, false);
            MakeBox(fort.transform, "TelemetryBeacon_NE", new Vector3(54f, 58.5f, 113f), new Vector3(2.0f, 1.4f, 2.0f), matAmberGlow, false);

            // East Industrial Ride Gantry
            PlaceSkyRideAccessGantry(fort.transform, new Vector3(92f, 0f, -72f), new Vector3(0f, -28f, 0f), 28f, matSteel, matHazard);
        }

        private static void BuildBlastButtress(Transform parent, string name, Vector3 pos, Quaternion rot, Material steelMat, Material hazardMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);

            MakeBox(root.transform, "Footing", new Vector3(0f, 2.5f, 2.0f), new Vector3(5.2f, 5.0f, 4.4f), hazardMat, true);
            var rib = MakeBox(root.transform, "SlopedRib", new Vector3(0f, 19.0f, 1.4f), new Vector3(3.8f, 35.0f, 3.6f), steelMat, false);
            rib.transform.localRotation = Quaternion.Euler(-6f, 0f, 0f);
            MakeBox(root.transform, "CrownCap", new Vector3(0f, 37.5f, 0.2f), new Vector3(4.6f, 2.8f, 4.0f), steelMat, false);
            MakeBox(root.transform, "BeaconBar", new Vector3(0f, 35.5f, 2.4f), new Vector3(3.0f, 0.50f, 0.35f), glowMat, false);
        }

        private static void BuildOverheadPipeBridge(Transform parent, string name, float zPos, float height, Material steelMat, Material hazardMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = new Vector3(0f, height, zPos);

            MakeBox(root.transform, "TrussBeam_Front", new Vector3(0f, 0f, 2.2f), new Vector3(218f, 2.0f, 1.0f), steelMat, false);
            MakeBox(root.transform, "TrussBeam_Back", new Vector3(0f, 0f, -2.2f), new Vector3(218f, 2.0f, 1.0f), steelMat, false);
            MakeBox(root.transform, "AnchorPier_West", new Vector3(-108.5f, -height * 0.5f + 2.0f, 0f), new Vector3(5.5f, height + 4.0f, 7.0f), steelMat, true);
            MakeBox(root.transform, "AnchorPier_East", new Vector3(108.5f, -height * 0.5f + 2.0f, 0f), new Vector3(5.5f, height + 4.0f, 7.0f), steelMat, true);

            var pipe1 = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            pipe1.name = "CoolantPipe_1";
            pipe1.transform.SetParent(root.transform, false);
            pipe1.transform.localPosition = new Vector3(0f, 1.5f, -1.0f);
            pipe1.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            pipe1.transform.localScale = new Vector3(1.8f, 109f, 1.8f);
            pipe1.GetComponent<MeshRenderer>().sharedMaterial = steelMat;
            Object.DestroyImmediate(pipe1.GetComponent<Collider>());
            pipe1.isStatic = true;

            var pipe2 = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            pipe2.name = "CoolantPipe_2";
            pipe2.transform.SetParent(root.transform, false);
            pipe2.transform.localPosition = new Vector3(0f, 1.5f, 1.0f);
            pipe2.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            pipe2.transform.localScale = new Vector3(1.45f, 109f, 1.45f);
            pipe2.GetComponent<MeshRenderer>().sharedMaterial = hazardMat;
            Object.DestroyImmediate(pipe2.GetComponent<Collider>());
            pipe2.isStatic = true;

            for (float x = -72f; x <= 72f; x += 24f)
            {
                MakeBox(root.transform, $"CrossRib_{x}", new Vector3(x, 0.45f, 0f), new Vector3(1.3f, 3.2f, 5.4f), steelMat, false);
                MakeBox(root.transform, $"UndersideBeacon_{x}", new Vector3(x, -1.15f, 0f), new Vector3(4.2f, 0.28f, 0.65f), glowMat, false);
            }
        }

        private static void BuildIndustrialSilo(Transform parent, string name, Vector3 pos, Material steelMat, Material hazardMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;

            MakeBox(root.transform, "SiloBase", new Vector3(0f, 2.2f, 0f), new Vector3(16.5f, 4.4f, 16.5f), hazardMat, true);

            var tank = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            tank.name = "SiloTank";
            tank.transform.SetParent(root.transform, false);
            tank.transform.localPosition = new Vector3(0f, 23.0f, 0f);
            tank.transform.localScale = new Vector3(13.5f, 21.0f, 13.5f);
            tank.GetComponent<MeshRenderer>().sharedMaterial = steelMat;
            tank.isStatic = true;

            for (int r = 0; r < 4; r++)
            {
                var ring = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                ring.name = $"PressureRing_{r}";
                ring.transform.SetParent(root.transform, false);
                ring.transform.localPosition = new Vector3(0f, 10.0f + r * 9.5f, 0f);
                ring.transform.localScale = new Vector3(14.4f, 0.60f, 14.4f);
                ring.GetComponent<MeshRenderer>().sharedMaterial = hazardMat;
                Object.DestroyImmediate(ring.GetComponent<Collider>());
                ring.isStatic = true;
            }
            MakeBox(root.transform, "SiloCrownGlow", new Vector3(0f, 44.5f, 0f), new Vector3(4.2f, 0.90f, 4.2f), glowMat, false);
        }

        private static void BuildWestHangarStudioLights(Transform parent, Material gantryMat, Material coolGlow, Material warmGlow)
        {
            var lightsRoot = new GameObject("WestHangarStudioLighting");
            lightsRoot.transform.SetParent(parent, false);

            // Monumental 32m Shatterdome Launch Bay Arch Gantry framing the 3 20m–26m Jaegers!
            MakeBox(lightsRoot.transform, "HangarGantryPillar_S", new Vector3(-48f, 16.0f, -57f), new Vector3(2.4f, 32.0f, 2.4f), gantryMat, true);
            MakeBox(lightsRoot.transform, "HangarGantryPillar_N", new Vector3(-48f, 16.0f, 57f), new Vector3(2.4f, 32.0f, 2.4f), gantryMat, true);
            MakeBox(lightsRoot.transform, "HangarGantryBeam", new Vector3(-48f, 31.8f, 0f), new Vector3(2.0f, 1.5f, 116f), gantryMat, false);

            MakeBox(lightsRoot.transform, "BayStrip_01", new Vector3(-48f, 30.8f, -38f), new Vector3(0.85f, 0.30f, 16f), coolGlow, false);
            MakeBox(lightsRoot.transform, "BayStrip_02", new Vector3(-48f, 30.8f, 0f), new Vector3(0.85f, 0.30f, 16f), coolGlow, false);
            MakeBox(lightsRoot.transform, "BayStrip_03", new Vector3(-48f, 30.8f, 38f), new Vector3(0.85f, 0.30f, 16f), warmGlow, false);

            // High-output studio key & rim lights illuminating the towering 20m–26m Jaegers!
            // Keep top 3 accent lights realtime (JaegerFill_03=220, JaegerFill_02=210, SpecialistFill_05=210) + FrontierSunKey (Mixed) = 4 non-baked total.
            AddStudioPointLight(lightsRoot.transform, "JaegerFill_01", new Vector3(-44f, 17f, -38f), Hex("#E8F4FF"), 180f, 56f, LightmapBakeType.Baked);
            AddStudioPointLight(lightsRoot.transform, "JaegerFill_02", new Vector3(-44f, 19f, 0f), Hex("#FFF3E0"), 210f, 60f, LightmapBakeType.Realtime);
            AddStudioPointLight(lightsRoot.transform, "JaegerFill_03", new Vector3(-44f, 21f, 38f), Hex("#FFE6C2"), 220f, 62f, LightmapBakeType.Realtime);
            AddStudioPointLight(lightsRoot.transform, "JaegerRim_W", new Vector3(-86f, 22f, 0f), Hex("#9CD4FF"), 160f, 75f, LightmapBakeType.Baked);
        }

        private static void AddStudioPointLight(Transform parent, string name, Vector3 pos, Color color, float intensity, float range, LightmapBakeType bakeType = LightmapBakeType.Baked)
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
            l.lightmapBakeType = bakeType;
        }

        private static void EnsureStaticStructuralFbxsReadable()
        {
            string[] roots = { "Assets/Models/RangeProps", "Assets/ThirdParty/FrontierEquipment" };
            int updated = 0;
            foreach (string folder in roots)
            {
                if (!AssetDatabase.IsValidFolder(folder)) continue;
                string[] guids = AssetDatabase.FindAssets("t:Model", new[] { folder });
                foreach (string guid in guids)
                {
                    string path = AssetDatabase.GUIDToAssetPath(guid);
                    if (!StaticStructuralFbxImportPostprocessor.IsStaticStructuralModel(path)) continue;
                    var importer = AssetImporter.GetAtPath(path) as ModelImporter;
                    if (importer == null || importer.isReadable) continue;
                    importer.isReadable = true;
                    importer.SaveAndReimport();
                    updated++;
                }
            }
            if (updated > 0)
            {
                Debug.Log($"[IronfallAltspaceSceneBuilder] Enabled isReadable on {updated} static structural FBX importer(s).");
            }
        }

        private static void BuildArmoredBunkerTower(Transform parent, string name, Vector3 pos, Material hazardMat, Material steelMat, Material gratingMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;

            MakeBox(root.transform, "BunkerBase", new Vector3(0f, 1.5f, 0f), new Vector3(5.2f, 3.0f, 5.2f), hazardMat, true);
            MakeBox(root.transform, "WatchtowerCore", new Vector3(0f, 5.4f, 0f), new Vector3(4.0f, 5.0f, 4.0f), steelMat, true);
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
                for (float z = -size.z * 0.45f; z <= size.z * 0.45f; z += 5.0f)
                {
                    MakeBox(root.transform, $"PostL_{z}", new Vector3(-hx, 0.45f, z), new Vector3(0.10f, 0.90f, 0.10f), steelMat, false);
                    MakeBox(root.transform, $"PostR_{z}", new Vector3(hx, 0.45f, z), new Vector3(0.10f, 0.90f, 0.10f), steelMat, false);
                }
            }
        }

        private static void BuildTacticalCover(Transform parent, Material hazardMat, Material steelMat, Material glowMat)
        {
            var cover = new GameObject("TacticalCoverProps");
            cover.transform.SetParent(parent, false);

            var barriers = new (Vector3 pos, float yaw)[]
            {
                (new Vector3(24f, 0f, -48f), 78f),
                (new Vector3(24f, 0f, -18f), 96f),
                (new Vector3(24f, 0f, 18f), 84f),
                (new Vector3(24f, 0f, 48f), 102f),
                (new Vector3(48f, 0f, -42f), 82f),
                (new Vector3(48f, 0f, 42f), 95f),
            };
            for (int i = 0; i < barriers.Length; i++)
            {
                var b = new GameObject($"JerseyBarrier_{i}");
                b.transform.SetParent(cover.transform, false);
                b.transform.SetPositionAndRotation(barriers[i].pos, Quaternion.Euler(0f, barriers[i].yaw, 0f));
                MakeBox(b.transform, "Base", new Vector3(0f, 0.55f, 0f), new Vector3(5.2f, 1.1f, 1.3f), hazardMat, true);
                MakeBox(b.transform, "Cap", new Vector3(0f, 1.35f, 0f), new Vector3(4.8f, 0.65f, 0.72f), steelMat, true);
            }

            Vector3[] crates = { new Vector3(28f, 0f, -56f), new Vector3(28f, 0f, 56f) };
            for (int i = 0; i < crates.Length; i++)
            {
                var c = new GameObject($"MunitionsCrate_{i}");
                c.transform.SetParent(cover.transform, false);
                c.transform.localPosition = crates[i];
                MakeBox(c.transform, "Body", new Vector3(0f, 0.90f, 0f), new Vector3(2.8f, 1.8f, 1.8f), steelMat, true);
                MakeBox(c.transform, "LidTrim", new Vector3(0f, 1.88f, 0f), new Vector3(2.9f, 0.18f, 1.9f), hazardMat, false);
                MakeBox(c.transform, "StatusLed", new Vector3(0f, 1.35f, -0.94f), new Vector3(0.55f, 0.15f, 0.08f), glowMat, false);
            }
        }

        private static void BuildGroundedConsoleBoard(Transform parent, string name, Vector3 basePos, Quaternion rot, Vector3 screenSize, Material screenMat, Material frameMat, Material trimMat)
        {
            var stand = new GameObject(name + "_Pedestal");
            stand.transform.SetParent(parent, false);
            stand.transform.SetPositionAndRotation(basePos, rot);
            var pedestalModel = TryInstantiateRangePropFbx(
                stand.transform,
                name + "_PedestalModel",
                "prop_command_console_pedestal",
                Vector3.zero,
                Quaternion.identity,
                new Vector3(Mathf.Max(0.75f, screenSize.x / 4.0f), 1f, 1f),
                forceNonStatic: false);
            if (pedestalModel == null)
            {
                MakeBox(stand.transform, "BasePlinth", new Vector3(0f, 0.16f, 0f), new Vector3(screenSize.x * 0.72f, 0.32f, 0.95f), frameMat, true);
                MakeBox(stand.transform, "PillarL", new Vector3(-screenSize.x * 0.28f, 0.95f, 0f), new Vector3(0.24f, 1.55f, 0.28f), frameMat, true);
                MakeBox(stand.transform, "PillarR", new Vector3(screenSize.x * 0.28f, 0.95f, 0f), new Vector3(0.24f, 1.55f, 0.28f), frameMat, true);
                MakeBox(stand.transform, "TopBezel", new Vector3(0f, 2.3f + screenSize.y * 0.5f + 0.08f, 0f), new Vector3(screenSize.x + 0.16f, 0.12f, 0.22f), trimMat, false);
            }

            var board = MakeBox(parent, name, basePos + new Vector3(0f, 2.3f, 0f), screenSize, screenMat, true);
            board.transform.rotation = rot;
            board.AddComponent<BSObjectId>();
        }

        private static void BuildRangeTarget(Transform parent, string name, Vector3 pos, Quaternion rot, Material frameMat, Material armorMat, Material bullseyeMat)
        {
            // Scaled-up 10m Armored Siege Target for 20–26m Jaeger cannon practice!
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.center = new Vector3(0f, 5.2f, 0f);
            col.size = new Vector3(6.2f, 9.6f, 2.0f);
            col.isTrigger = false;

            var model = TryInstantiateRangePropFbx(
                root.transform,
                "RangeTargetModel",
                "prop_armored_siege_target",
                Vector3.zero,
                Quaternion.identity,
                Vector3.one,
                forceNonStatic: true);
            if (model == null)
            {
                var baseBox = MakeBox(root.transform, "StandBase", new Vector3(0f, 0.75f, 0f), new Vector3(6.8f, 1.5f, 3.2f), frameMat, false);
                baseBox.isStatic = false;
                var plate = MakeBox(root.transform, "ArmorPlate", new Vector3(0f, 5.5f, 0f), new Vector3(5.8f, 8.8f, 0.75f), armorMat, false);
                plate.isStatic = false;
                var core = MakeBox(root.transform, "BullseyeCore", new Vector3(0f, 5.8f, 0.45f), new Vector3(2.8f, 2.8f, 0.25f), bullseyeMat, false);
                core.isStatic = false;
            }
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

            MakeBox(rack.transform, "RackBase", new Vector3(0f, 0.42f, 0f), new Vector3(4.8f, 0.84f, 0.9f), rackMat, true);
            MakeBox(rack.transform, "RackBackboard", new Vector3(0f, 1.35f, -0.35f), new Vector3(4.8f, 1.1f, 0.16f), rackMat, true);
            MakeBox(rack.transform, "RackHeaderTrim", new Vector3(0f, 1.92f, -0.35f), new Vector3(4.8f, 0.1f, 0.2f), accentMat, false);

            // Waist-height (Y=0.95m) ergonomic VR grab placement: R-201 Carbine + Charge Rifle + Archer Anti-Titan Rocket!
            BuildWeaponSpawner(rack.transform, $"{rackName}_Carbine", new Vector3(-1.55f, 0.95f, 0.05f),
                "Weapon_R201_Carbine.asset", new Vector3(0.08f, 0.22f, 0.68f), weaponMat, accentMat, "carbine", "false", 0.12f, weaponGraph, carbineClip);
            BuildWeaponSpawner(rack.transform, $"{rackName}_ChargeRifle", new Vector3(0.00f, 0.95f, 0.05f),
                "Weapon_R201_Carbine.asset", new Vector3(0.11f, 0.24f, 0.76f), weaponMat, accentMat, "charge_rifle", "true", 0.65f, weaponGraph, launcherClip);
            BuildWeaponSpawner(rack.transform, $"{rackName}_Launcher", new Vector3(1.55f, 0.95f, 0.05f),
                "Weapon_MGL4_Launcher.asset", new Vector3(0.14f, 0.26f, 0.78f), weaponMat, launcherAccentMat, "archer_rocket", "true", 0.55f, weaponGraph, launcherClip);
        }

        private static void BuildHardpointZone(Transform parent, string name, Vector3 pos, string label, Material frameMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = true;
            col.center = new Vector3(0f, 4f, 0f);
            col.size = new Vector3(12f, 8f, 12f);

            // Flush octagonal capture ring on deck (zero snagging for 26m Jaegers!)
            var pad = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            pad.name = "CaptureDeckRing";
            pad.transform.SetParent(root.transform, false);
            pad.transform.localPosition = new Vector3(0f, 0.07f, 0f);
            pad.transform.localScale = new Vector3(11.5f, 0.05f, 11.5f);
            pad.GetComponent<MeshRenderer>().sharedMaterial = frameMat;
            Object.DestroyImmediate(pad.GetComponent<Collider>());
            pad.isStatic = true;

            for (int i = 0; i < 4; i++)
            {
                float angle = i * 90f;
                Vector3 off = Quaternion.Euler(0f, angle, 0f) * new Vector3(0f, 0.12f, 5.7f);
                var bar = MakeBox(root.transform, $"ZoneTrim_{i}", off, new Vector3(4.8f, 0.08f, 0.28f), glowMat, false);
                bar.transform.localRotation = Quaternion.Euler(0f, angle, 0f);
            }

            // Thin glowing vertical holo-beam + overhead floating A/B/C label
            MakeBox(root.transform, "BeaconBeam", new Vector3(0f, 8.5f, 0f), new Vector3(0.22f, 17f, 0.22f), glowMat, false);
            BuildOverheadSign(root.transform, $"{name}_Label", new Vector3(0f, 17.8f, 0f), Quaternion.identity, label, 7.2f, frameMat, glowMat, 1.8f, 6.2f);
        }

        private static void BuildJaegerDropBeacon(Transform parent, Vector3 pos, Material frameMat, Material cyanGlow, Material amberGlow)
        {
            var root = new GameObject("JaegerDropBeacon");
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 1.2f, 0f);
            col.size = new Vector3(6.5f, 2.4f, 6.5f);

            var pad = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            pad.name = "OrbitalDropPad";
            pad.transform.SetParent(root.transform, false);
            pad.transform.localPosition = new Vector3(0f, 0.08f, 0f);
            pad.transform.localScale = new Vector3(13.5f, 0.06f, 13.5f);
            pad.GetComponent<MeshRenderer>().sharedMaterial = frameMat;
            Object.DestroyImmediate(pad.GetComponent<Collider>());
            pad.isStatic = true;

            MakeBox(root.transform, "DropRingN", new Vector3(0f, 0.14f, 6.6f), new Vector3(6.2f, 0.10f, 0.35f), amberGlow, false);
            MakeBox(root.transform, "DropRingS", new Vector3(0f, 0.14f, -6.6f), new Vector3(6.2f, 0.10f, 0.35f), amberGlow, false);
            MakeBox(root.transform, "DropRingE", new Vector3(6.6f, 0.14f, 0f), new Vector3(0.35f, 0.10f, 6.2f), cyanGlow, false);
            MakeBox(root.transform, "DropRingW", new Vector3(-6.6f, 0.14f, 0f), new Vector3(0.35f, 0.10f, 6.2f), cyanGlow, false);

            // Tall glowing vertical orbital sky-beam
            MakeBox(root.transform, "OrbitalSkyBeam", new Vector3(0f, 24f, 0f), new Vector3(0.38f, 48f, 0.38f), cyanGlow, false);
            BuildOverheadSign(root.transform, "DropZoneSign", new Vector3(0f, 4.2f, -6.6f), Quaternion.identity, "[ ORBITAL JAEGER DROP ZONE ]", 9.6f, frameMat, amberGlow, 1.5f, 4.8f);
        }

        private static void BuildPilotJumpPad(Transform parent, string name, Vector3 pos, Material frameMat, Material glowMat, ScriptGraphAsset padGraph, AudioClip padClip)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = true;
            col.center = new Vector3(0f, 1.0f, 0f);
            col.size = new Vector3(3.4f, 2.0f, 3.4f);

            MakeBox(root.transform, "PadBase", new Vector3(0f, 0.10f, 0f), new Vector3(3.2f, 0.20f, 3.2f), frameMat, true);
            MakeBox(root.transform, "PadCoreGlow", new Vector3(0f, 0.22f, 0f), new Vector3(2.4f, 0.08f, 2.4f), glowMat, false);
            MakeBox(root.transform, "ChevronL", new Vector3(-1.35f, 1.2f, 0f), new Vector3(0.14f, 2.2f, 0.14f), glowMat, false);
            MakeBox(root.transform, "ChevronR", new Vector3(1.35f, 1.2f, 0f), new Vector3(0.14f, 2.2f, 0.14f), glowMat, false);

            var src = root.AddComponent<AudioSource>();
            src.clip = padClip;
            src.playOnAwake = false;
            src.spatialBlend = 1f;
            src.minDistance = 4f;
            src.maxDistance = 60f;
            src.volume = 0.85f;

            var vars = root.AddComponent<Variables>();
            vars.declarations.Set("padName", name);

            if (padGraph != null)
            {
                var sm = root.AddComponent<ScriptMachine>();
                sm.nest.SwitchToMacro(padGraph);
            }
        }

        private static void BuildFuelCell(Transform parent, string name, Vector3 pos, Material steelMat, Material hazardMat, Material orangeGlow)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 2.2f, 0f);
            col.size = new Vector3(2.4f, 4.4f, 2.4f);

            var model = TryInstantiateRangePropFbx(
                root.transform,
                "FuelCellModel",
                "prop_plasma_fuel_cell",
                Vector3.zero,
                Quaternion.identity,
                Vector3.one,
                forceNonStatic: true);
            if (model == null)
            {
                MakeBox(root.transform, "Plinth", new Vector3(0f, 0.25f, 0f), new Vector3(2.6f, 0.50f, 2.6f), hazardMat, false);
                var cyl = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                cyl.name = "PlasmaCoreCylinder";
                cyl.transform.SetParent(root.transform, false);
                cyl.transform.localPosition = new Vector3(0f, 2.25f, 0f);
                cyl.transform.localScale = new Vector3(1.55f, 1.85f, 1.55f);
                cyl.GetComponent<MeshRenderer>().sharedMaterial = orangeGlow;
                Object.DestroyImmediate(cyl.GetComponent<Collider>());

                MakeBox(root.transform, "TopCap", new Vector3(0f, 4.25f, 0f), new Vector3(2.0f, 0.40f, 2.0f), steelMat, false);
                MakeBox(root.transform, "CageBand", new Vector3(0f, 2.25f, 0f), new Vector3(1.95f, 0.32f, 1.95f), steelMat, false);
            }
        }

        private static void BuildSupplyPod(Transform parent, string name, Vector3 pos, string label, Material steelMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 1.6f, 0f);
            col.size = new Vector3(3.2f, 3.2f, 3.2f);

            var model = TryInstantiateRangePropFbx(
                root.transform,
                "SupplyPodModel",
                "prop_orbital_supply_pod",
                Vector3.zero,
                Quaternion.identity,
                Vector3.one,
                forceNonStatic: true);
            if (model == null)
            {
                MakeBox(root.transform, "PodBase", new Vector3(0f, 0.25f, 0f), new Vector3(3.4f, 0.50f, 3.4f), steelMat, false);
                MakeBox(root.transform, "PodBody", new Vector3(0f, 1.55f, 0f), new Vector3(2.2f, 2.2f, 2.2f), steelMat, false);
                MakeBox(root.transform, "PodCoreBand", new Vector3(0f, 1.55f, 0f), new Vector3(2.35f, 0.45f, 2.35f), glowMat, false);
            }
            MakeBox(root.transform, "PodSkyPin", new Vector3(0f, 8.5f, 0f), new Vector3(0.20f, 14f, 0.20f), glowMat, false);
            BuildOverheadSign(root.transform, $"{name}_Sign", new Vector3(0f, 4.2f, 0f), Quaternion.identity, label, 6.8f, steelMat, glowMat, 1.2f, 3.6f);
        }

        private static void BuildReactorPickupNode(Transform parent, string name, Vector3 pos, Material steelMat, Material glowMat)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = true;
            col.center = new Vector3(0f, 1.4f, 0f);
            col.size = new Vector3(2.2f, 2.8f, 2.2f);

            MakeBox(root.transform, "NodePedestal", new Vector3(0f, 0.22f, 0f), new Vector3(1.4f, 0.44f, 1.4f), steelMat, true);
            var orb = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            orb.name = "NodeCoreOrb";
            orb.transform.SetParent(root.transform, false);
            orb.transform.localPosition = new Vector3(0f, 1.4f, 0f);
            orb.transform.localScale = Vector3.one * 0.95f;
            orb.GetComponent<MeshRenderer>().sharedMaterial = glowMat;
            Object.DestroyImmediate(orb.GetComponent<Collider>());
        }

        private static void BuildRepairBay(Transform parent, string name, Vector3 pos, Material steelMat, Material emeraldGlow)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 3.5f, 0f);
            col.size = new Vector3(12f, 7f, 12f);

            MakeBox(root.transform, "RepairGridFloor", new Vector3(0f, 0.09f, 0f), new Vector3(12.5f, 0.14f, 12.5f), steelMat, true);
            MakeBox(root.transform, "RepairGlowL", new Vector3(-6.0f, 0.16f, 0f), new Vector3(0.35f, 0.08f, 12.5f), emeraldGlow, false);
            MakeBox(root.transform, "RepairGlowR", new Vector3(6.0f, 0.16f, 0f), new Vector3(0.35f, 0.08f, 12.5f), emeraldGlow, false);
            MakeBox(root.transform, "ArchPillarL", new Vector3(-6.0f, 5.5f, 0f), new Vector3(0.9f, 11f, 1.2f), steelMat, true);
            MakeBox(root.transform, "ArchPillarR", new Vector3(6.0f, 5.5f, 0f), new Vector3(0.9f, 11f, 1.2f), steelMat, true);
            MakeBox(root.transform, "ArchTop", new Vector3(0f, 11.2f, 0f), new Vector3(13.2f, 1.0f, 1.4f), steelMat, false);
            MakeBox(root.transform, "ArchGlow", new Vector3(0f, 10.6f, 0f), new Vector3(11.8f, 0.25f, 0.5f), emeraldGlow, false);
            BuildOverheadSign(root.transform, "RepairBaySign", new Vector3(0f, 12.8f, 0f), Quaternion.identity, "[ HANGAR REPAIR & REARM BAY ]", 12.8f, steelMat, emeraldGlow, 1.6f, 4.8f);
        }

        private static void BuildSpectatorBalcony(Transform parent, Material steelMat, Material hullMat, Material gratingMat, Material cyanGlow, Material amberGlow)
        {
            var root = new GameObject("ShatterdomeSpectatorBalcony");
            root.transform.SetParent(parent, false);

            // Translucent cyan-tinted architectural glass balustrade material
            string glassPath = "Assets/Materials/Mat_SpectatorGlass.mat";
            var glassMat = AssetDatabase.LoadAssetAtPath<Material>(glassPath);
            if (glassMat == null)
            {
                glassMat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Mat_SpectatorGlass" };
                glassMat.SetFloat("_Surface", 1f);
                glassMat.SetFloat("_Blend", 0f);
                glassMat.SetFloat("_SrcBlend", (float)UnityEngine.Rendering.BlendMode.SrcAlpha);
                glassMat.SetFloat("_DstBlend", (float)UnityEngine.Rendering.BlendMode.OneMinusSrcAlpha);
                glassMat.SetFloat("_ZWrite", 0f);
                glassMat.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
                glassMat.renderQueue = 3000;
                glassMat.SetColor("_BaseColor", new Color(0.28f, 0.85f, 1.0f, 0.22f));
                glassMat.SetFloat("_Metallic", 0.1f);
                glassMat.SetFloat("_Smoothness", 0.92f);
                AssetDatabase.CreateAsset(glassMat, glassPath);
            }

            // Sweeping cantilevered steel & grating Observation Deck at Y=22.0m, Z=-96 (44m wide × 10m deep)
            MakeBox(root.transform, "BalconyDeck", new Vector3(0f, 22.0f, -96f), new Vector3(44f, 0.70f, 10f), gratingMat, true);
            MakeBox(root.transform, "BalconyFrontBeam", new Vector3(0f, 21.85f, -90.8f), new Vector3(44.4f, 1.1f, 0.8f), steelMat, false);
            MakeBox(root.transform, "BalconyFrontGlow", new Vector3(0f, 22.45f, -90.4f), new Vector3(44.2f, 0.16f, 0.22f), cyanGlow, false);

            // Structural cantilevered support piers anchored into South Perimeter Wall
            MakeBox(root.transform, "BalconyPier_L", new Vector3(-16f, 11.0f, -102f), new Vector3(2.4f, 22.0f, 3.2f), steelMat, true);
            MakeBox(root.transform, "BalconyPier_R", new Vector3(16f, 11.0f, -102f), new Vector3(2.4f, 22.0f, 3.2f), steelMat, true);

            // Translucent Safety Glass Balustrade + Waist-Height Handrail (1.02m above deck for 100% unobstructed panoramic vista!)
            MakeBox(root.transform, "GlassBalustrade_Front", new Vector3(0f, 22.85f, -91.1f), new Vector3(43.2f, 0.98f, 0.10f), glassMat, true);
            MakeBox(root.transform, "BalustradeHandrail", new Vector3(0f, 23.36f, -91.1f), new Vector3(43.8f, 0.08f, 0.14f), steelMat, false);
            MakeBox(root.transform, "GlassBalustrade_L", new Vector3(-21.9f, 22.85f, -96f), new Vector3(0.10f, 0.98f, 9.8f), glassMat, true);
            MakeBox(root.transform, "GlassBalustrade_R", new Vector3(21.9f, 22.85f, -96f), new Vector3(0.10f, 0.98f, 9.8f), glassMat, true);

            // Overhead Balcony Sign + Panoramic Live Telemetry Board on East Wing of Balcony
            BuildOverheadSign(root.transform, "Sign_SpectatorDeck", new Vector3(0f, 27.6f, -91.2f), Quaternion.identity, "[ SHATTERDOME SPECTATOR OBSERVATION DECK ]", 24.0f, hullMat, cyanGlow, 1.9f, 6.2f);
            BuildGroundedConsoleBoard(root.transform, "SpectatorBoard_Live", new Vector3(14.5f, 22.35f, -95.5f), Quaternion.Euler(0f, -34f, 0f), new Vector3(5.6f, 3.0f, 0.18f), hullMat, steelMat, amberGlow);

            // Ground-Level Glowing SpectatorDeck_Teleport Kiosk beside Spawn Plaza (Right Flank, unobstructed center sightline!)
            var tp = new GameObject("SpectatorDeck_Teleport");
            tp.transform.SetParent(root.transform, false);
            tp.transform.SetPositionAndRotation(new Vector3(23f, 0f, -76f), Quaternion.Euler(0f, -38f, 0f));
            tp.layer = 5;
            tp.AddComponent<BSObjectId>();

            var col = tp.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 1.4f, 0f);
            col.size = new Vector3(4.2f, 2.8f, 2.0f);

            MakeBox(tp.transform, "TpPad", new Vector3(0f, 0.08f, 0f), new Vector3(4.0f, 0.16f, 2.2f), steelMat, false);
            MakeBox(tp.transform, "TpPillarL", new Vector3(-1.6f, 0.9f, 0f), new Vector3(0.22f, 1.8f, 0.24f), steelMat, false);
            MakeBox(tp.transform, "TpPillarR", new Vector3(1.6f, 0.9f, 0f), new Vector3(0.22f, 1.8f, 0.24f), steelMat, false);
            MakeBox(tp.transform, "TpBoard", new Vector3(0f, 2.0f, 0f), new Vector3(3.9f, 1.0f, 0.16f), hullMat, false);
            MakeBox(tp.transform, "TpGlow", new Vector3(0f, 2.55f, 0f), new Vector3(4.0f, 0.10f, 0.20f), cyanGlow, false);

            var txtGo = new GameObject("TpLabelTMP");
            txtGo.transform.SetParent(tp.transform, false);
            txtGo.transform.localPosition = new Vector3(0f, 2.0f, 0.12f);
            txtGo.transform.localRotation = Quaternion.Euler(0f, 180f, 0f);
            var tmp = txtGo.AddComponent<TextMeshPro>();
            tmp.text = "[ CLICK: SPECTATOR BALCONY (22m) ]\nWATCH JAEGER BATTLES FROM ABOVE";
            tmp.fontSize = 1.75f;
            tmp.fontStyle = FontStyles.Bold;
            tmp.alignment = TextAlignmentOptions.Center;
            tmp.color = Color.white;
            tmp.rectTransform.sizeDelta = new Vector2(3.7f, 0.88f);
        }

        // =========================================================================
        // 3-BAY PHYSICAL CONTROLS (crisp 1024x256 baked plates; persistent URP Lit .mat assets)
        // =========================================================================
        private const string PlateTexDir = "Assets/Ironfall/Textures/plates";

        private static Material SavePlateMat(string plateName)
        {
            string matPath = $"Assets/Materials/Mat_{plateName}.mat";
            var existing = AssetDatabase.LoadAssetAtPath<Material>(matPath);
            string texPath = $"{PlateTexDir}/{plateName}.png";
            if (File.Exists(texPath)) AssetDatabase.ImportAsset(texPath, ImportAssetOptions.ForceSynchronousImport);
            var imp = AssetImporter.GetAtPath(texPath) as TextureImporter;
            if (imp != null && (imp.wrapMode != TextureWrapMode.Clamp || imp.maxTextureSize < 1024 || imp.mipmapEnabled))
            {
                imp.wrapMode = TextureWrapMode.Clamp;
                imp.maxTextureSize = 1024;
                imp.mipmapEnabled = false; // baked signage stays razor crisp at 1.2 m
                imp.filterMode = FilterMode.Bilinear;
                imp.anisoLevel = 4;
                imp.SaveAndReimport();
            }
            var tex = AssetDatabase.LoadAssetAtPath<Texture2D>(texPath);

            bool isNew = existing == null;
            var mat = isNew ? new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = $"Mat_{plateName}" } : existing;
            mat.SetColor("_BaseColor", Color.white);
            if (tex != null) mat.SetTexture("_BaseMap", tex);
            mat.SetFloat("_Metallic", 0f);
            mat.SetFloat("_Smoothness", 0.18f);
            if (isNew) AssetDatabase.CreateAsset(mat, matPath);
            else EditorUtility.SetDirty(mat);
            return mat;
        }

        private static GameObject MakePlateQuad(Transform parent, string name, Vector3 localPos, Vector3 localEuler, Vector2 size, Material plateMat)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Quad);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.localPosition = localPos;
            go.transform.localRotation = Quaternion.Euler(localEuler);
            go.transform.localScale = new Vector3(size.x, size.y, 1f);
            go.GetComponent<MeshRenderer>().sharedMaterial = plateMat;
            Object.DestroyImmediate(go.GetComponent<Collider>());
            go.isStatic = true;
            return go;
        }

        /// <summary>
        /// One Mech Boarding Bay control cluster east of the mech (player side): a lit hanging header plate plus a waist-high
        /// (0.95 m) angled console with 3 big click plates: 1. BOARD MECH / 2. TEST WEAPONS / 3. LAUNCH 3-WAVE KAIJU BREACH.
        /// Click targets carry BSObjectId (Bay_&lt;Name&gt;_BoardMech / _TestWeapons / _LaunchKaiju) and are bound in page/src/main.ts.
        /// </summary>
        private static void BuildMechBayControls(Transform parent, string bayName, float bayZ, Material steelMat, Material hullMat, Material glowMat)
        {
            string lower = bayName.ToLowerInvariant();
            var root = new GameObject($"BayControls_{bayName}");
            root.transform.SetParent(parent, false);
            root.transform.localPosition = new Vector3(-46f, 0f, bayZ); // 26 m east of the mech (x=-72), clear of the 18.5 m turntable
            root.transform.localRotation = Quaternion.Euler(0f, 90f, 0f); // local +Z faces East; player approaches from +X looking West

            // Header plate on two slim posts (centre y = 5.4 m, 9.6 x 2.4 m plate: readable from the bay approach and the console)
            var headerMat = SavePlateMat($"plate_bay_{lower}");
            MakeBox(root.transform, "HeaderPostL", new Vector3(-4.9f, 3.2f, 0f), new Vector3(0.24f, 6.4f, 0.24f), steelMat, false);
            MakeBox(root.transform, "HeaderPostR", new Vector3(4.9f, 3.2f, 0f), new Vector3(0.24f, 6.4f, 0.24f), steelMat, false);
            MakeBox(root.transform, "HeaderBacking", new Vector3(0f, 5.4f, -0.10f), new Vector3(10.0f, 2.7f, 0.16f), hullMat, false);
            MakeBox(root.transform, "HeaderTrim", new Vector3(0f, 3.98f, -0.05f), new Vector3(10.0f, 0.08f, 0.24f), glowMat, false);
            // Quad front faces local -Z; rotate 180° so the crisp plate faces the approaching pilot (local +Z = East)
            MakePlateQuad(root.transform, $"Bay_{bayName}_Header", new Vector3(0f, 5.4f, 0.0f), new Vector3(0f, 180f, 0f), new Vector2(9.6f, 2.4f), headerMat);

            // Waist-high console desk (0.95 m) 3 m in front of the header (pilot side), plates tilted 25° up toward the pilot
            var desk = new GameObject($"BayConsole_{bayName}");
            desk.transform.SetParent(root.transform, false);
            desk.transform.localPosition = new Vector3(0f, 0f, 3.0f);
            MakeBox(desk.transform, "ConsolePlinth", new Vector3(0f, 0.42f, 0f), new Vector3(5.4f, 0.84f, 0.9f), hullMat, true);
            MakeBox(desk.transform, "ConsoleDeckTrim", new Vector3(0f, 0.86f, 0.0f), new Vector3(5.5f, 0.05f, 1.0f), glowMat, false);

            string[] plates = { "plate_btn_board", "plate_btn_weapons", "plate_btn_launch" };
            string[] idSuffix = { "BoardMech", "TestWeapons", "LaunchKaiju" };
            float[] xs = { -1.75f, 0.0f, 1.75f };
            for (int i = 0; i < 3; i++)
            {
                var btnRoot = new GameObject($"Bay_{bayName}_{idSuffix[i]}");
                btnRoot.transform.SetParent(desk.transform, false);
                btnRoot.transform.localPosition = new Vector3(xs[i], 1.02f, 0.0f);
                btnRoot.transform.localRotation = Quaternion.Euler(25f, 180f, 0f); // face the pilot (+Z), tilted up like a console desk
                btnRoot.layer = 5;
                btnRoot.AddComponent<BSObjectId>();
                var col = btnRoot.AddComponent<BoxCollider>();
                col.size = new Vector3(1.60f, 0.40f, 0.06f);

                var btnBack = MakeBox(btnRoot.transform, "BtnBacking", new Vector3(0f, 0f, 0.035f), new Vector3(1.68f, 0.46f, 0.05f), hullMat, false);
                btnBack.isStatic = false;
                var face = MakePlateQuad(btnRoot.transform, "BtnPlate", new Vector3(0f, 0f, -0.0f), Vector3.zero, new Vector2(1.60f, 0.40f), SavePlateMat(plates[i]));
                face.isStatic = false;
            }
        }

        private static void BuildHoloMapTable(Transform parent, Vector3 pos, Quaternion rot, Material steelMat, Material hullMat, Material cyanGlow, Material amberGlow, Material orangeGlow)
        {
            var root = new GameObject("HoloMap_Table");
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.transform.localRotation = rot; // angled toward spawn, off the x=[-2,2] centerline
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 0.95f, 0f);
            col.size = new Vector3(4.0f, 1.5f, 3.0f);

            // Waist-high dark-steel command plinth (Y=0..0.95m, never blocks standing sightlines!)
            MakeBox(root.transform, "TableBase", new Vector3(0f, 0.45f, 0f), new Vector3(3.4f, 0.90f, 2.4f), hullMat, true);
            MakeBox(root.transform, "TableRim", new Vector3(0f, 0.94f, 0f), new Vector3(3.8f, 0.10f, 2.8f), steelMat, false);
            MakeBox(root.transform, "TableGlowRing", new Vector3(0f, 1.00f, 0f), new Vector3(3.6f, 0.03f, 2.6f), cyanGlow, false);

            // Miniature 3D Holographic Terrain Grid of the 220m Shatterdome!
            var glassMat = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_SpectatorGlass.mat") ?? cyanGlow;
            MakeBox(root.transform, "HoloGridPlate", new Vector3(0f, 1.06f, 0f), new Vector3(3.2f, 0.04f, 2.2f), glassMat, false);
            for (int gx = -2; gx <= 2; gx++)
                MakeBox(root.transform, $"HoloGridX_{gx}", new Vector3(gx * 0.62f, 1.09f, 0f), new Vector3(0.02f, 0.015f, 2.15f), cyanGlow, false);
            for (int gz = -1; gz <= 1; gz++)
                MakeBox(root.transform, $"HoloGridZ_{gz}", new Vector3(0f, 1.09f, gz * 0.68f), new Vector3(3.15f, 0.015f, 0.02f), cyanGlow, false);

            // 6 Miniature Glowing Jaeger Markers (3 West Wing, 3 North Specialist Wing)
            Vector3[] miniJaegers =
            {
                new Vector3(-1.15f, 1.24f, -0.50f), new Vector3(-1.15f, 1.26f, 0.00f), new Vector3(-1.15f, 1.28f, 0.50f),
                new Vector3(-0.55f, 1.25f, 0.72f),  new Vector3(0.00f, 1.27f, 0.72f),  new Vector3(0.55f, 1.25f, 0.72f)
            };
            for (int i = 0; i < miniJaegers.Length; i++)
                MakeBox(root.transform, $"HoloJaegerPin_{i + 1}", miniJaegers[i], new Vector3(0.11f, 0.28f, 0.11f), i < 3 ? cyanGlow : amberGlow, false);

            // 3 Mini Hardpoint A/B/C Pins
            MakeBox(root.transform, "HoloHP_A", new Vector3(-0.30f, 1.15f, -0.32f), new Vector3(0.12f, 0.10f, 0.12f), cyanGlow, false);
            MakeBox(root.transform, "HoloHP_B", new Vector3(0.20f, 1.15f, 0.00f), new Vector3(0.12f, 0.10f, 0.12f), amberGlow, false);
            MakeBox(root.transform, "HoloHP_C", new Vector3(-0.30f, 1.15f, 0.32f), new Vector3(0.12f, 0.10f, 0.12f), orangeGlow, false);

            // Pulsing 32m East Breach Boss Marker (HoloMap_Marker_Boss)
            var bossPin = MakeBox(root.transform, "HoloMap_Marker_Boss", new Vector3(1.18f, 1.34f, 0.00f), new Vector3(0.20f, 0.44f, 0.20f), orangeGlow, false);
            bossPin.AddComponent<BSObjectId>();

            // Crisp angled waist-level sign facing Spawn (-Z)
            var txtGo = new GameObject("HoloMapTitleTMP");
            txtGo.transform.SetParent(root.transform, false);
            txtGo.transform.localPosition = new Vector3(0f, 0.88f, -1.44f);
            txtGo.transform.localRotation = Quaternion.Euler(22f, 0f, 0f);
            var tmp = txtGo.AddComponent<TextMeshPro>();
            tmp.text = "[ TACTICAL HOLO-MAP  |  CLICK FOR LIVE STATUS ]";
            tmp.fontSize = 1.65f;
            tmp.fontStyle = FontStyles.Bold;
            tmp.alignment = TextAlignmentOptions.Center;
            tmp.color = new Color(0.75f, 0.98f, 1.0f, 1f);
            tmp.rectTransform.sizeDelta = new Vector2(3.6f, 0.36f);
        }

        private static void BuildGrappleNode(Transform parent, string name, Vector3 pos, Material steelMat, Material cyanGlow)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.size = new Vector3(3.6f, 3.6f, 3.6f);

            MakeBox(root.transform, "AnchorCore", Vector3.zero, new Vector3(1.6f, 1.6f, 1.6f), steelMat, false);
            MakeBox(root.transform, "AnchorGlowH", Vector3.zero, new Vector3(2.8f, 0.35f, 2.8f), cyanGlow, false);
            MakeBox(root.transform, "AnchorGlowV", Vector3.zero, new Vector3(0.35f, 2.8f, 0.35f), cyanGlow, false);
        }

        private static void BuildPilotGadgetStation(Transform parent, Vector3 pos, Quaternion rot, Material steelMat, Material hullMat, Material cyanGlow, Material amberGlow)
        {
            var root = new GameObject("PilotGadget_Station");
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 1.4f, 0f);
            col.size = new Vector3(4.2f, 2.8f, 2.0f);

            var glassMat = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_SpectatorGlass.mat") ?? cyanGlow;
            MakeBox(root.transform, "GadgetPedestal", new Vector3(0f, 0.45f, 0f), new Vector3(4.0f, 0.90f, 1.3f), hullMat, true);
            // Glowing A-Wall Hardlight Shield emitter on left
            MakeBox(root.transform, "AWallEmitter", new Vector3(-1.1f, 1.05f, 0f), new Vector3(1.4f, 0.25f, 0.45f), steelMat, false);
            MakeBox(root.transform, "AWallShield", new Vector3(-1.1f, 2.05f, 0.12f), new Vector3(1.55f, 1.75f, 0.08f), glassMat, false);
            MakeBox(root.transform, "AWallTopGlow", new Vector3(-1.1f, 2.95f, 0.12f), new Vector3(1.60f, 0.10f, 0.12f), cyanGlow, false);
            // Compact Anti-Titan Sentry Turret prop on right
            MakeBox(root.transform, "TurretTripod", new Vector3(1.1f, 1.25f, 0f), new Vector3(0.55f, 0.70f, 0.55f), steelMat, false);
            MakeBox(root.transform, "TurretHead", new Vector3(1.1f, 1.75f, 0.15f), new Vector3(0.65f, 0.42f, 1.05f), hullMat, false);
            MakeBox(root.transform, "TurretOptic", new Vector3(1.1f, 1.80f, 0.70f), new Vector3(0.24f, 0.18f, 0.12f), amberGlow, false);
            BuildOverheadSign(root.transform, "Sign_PilotGadgets", new Vector3(0f, 3.85f, 0f), Quaternion.identity, "[ PILOT TACTICAL GADGETS ]", 5.8f, hullMat, cyanGlow, 1.1f, 3.4f);
        }

        private static void BuildWeatherMonsoonRig(Transform parent, Material steelMat, Material cyanGlow, Material amberGlow)
        {
            var root = new GameObject("Weather_MonsoonRig");
            root.transform.SetParent(parent, false);
            root.AddComponent<BSObjectId>();

            var glassMat = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_SpectatorGlass.mat") ?? cyanGlow;
            // 4 Dramatic Shatterdome Overhead Searchlight Beams anchored to the 34m crane gantries!
            var beams = new (Vector3 pos, Vector3 euler)[]
            {
                (new Vector3(-36f, 20f, -24f), new Vector3(14f, 0f, -18f)),
                (new Vector3(36f, 20f, -24f),  new Vector3(14f, 0f, 18f)),
                (new Vector3(-36f, 20f, 36f),  new Vector3(-14f, 0f, -18f)),
                (new Vector3(36f, 20f, 36f),   new Vector3(-14f, 0f, 18f))
            };
            for (int i = 0; i < beams.Length; i++)
            {
                var housing = MakeBox(root.transform, $"SearchlightHousing_{i}", new Vector3(beams[i].pos.x, 32.8f, beams[i].pos.z), new Vector3(2.2f, 1.4f, 2.2f), steelMat, false);
                MakeBox(housing.transform, "LensGlow", new Vector3(0f, -0.75f, 0f), new Vector3(1.6f, 0.25f, 1.6f), i % 2 == 0 ? cyanGlow : amberGlow, false);

                var cone = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                cone.name = $"SearchlightBeam_{i}";
                cone.transform.SetParent(root.transform, false);
                cone.transform.localPosition = beams[i].pos;
                cone.transform.localRotation = Quaternion.Euler(beams[i].euler);
                cone.transform.localScale = new Vector3(2.4f, 16.5f, 2.4f);
                cone.GetComponent<MeshRenderer>().sharedMaterial = glassMat;
                Object.DestroyImmediate(cone.GetComponent<Collider>());
                cone.isStatic = true;
            }
        }

        private static void BuildConvoyCrawler(Transform parent, Vector3 pos, Material steelMat, Material hullMat, Material hazardMat, Material cyanGlow)
        {
            var root = new GameObject("Convoy_Crawler");
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.AddComponent<BSObjectId>();

            // 16m-long Armored Nuclear Convoy Crawler facing +X East toward the Breach Gate!
            MakeBox(root.transform, "TreadL", new Vector3(0f, 0.9f, -2.9f), new Vector3(15.6f, 1.8f, 1.5f), hullMat, true);
            MakeBox(root.transform, "TreadR", new Vector3(0f, 0.9f, 2.9f), new Vector3(15.6f, 1.8f, 1.5f), hullMat, true);
            MakeBox(root.transform, "ChassisDeck", new Vector3(0f, 2.2f, 0f), new Vector3(16.0f, 1.4f, 6.4f), steelMat, true);
            MakeBox(root.transform, "FrontArmoredCab", new Vector3(5.8f, 3.8f, 0f), new Vector3(4.2f, 2.2f, 5.4f), hullMat, true);
            MakeBox(root.transform, "CabVisorGlow", new Vector3(7.95f, 4.1f, 0f), new Vector3(0.18f, 0.65f, 3.8f), cyanGlow, false);
            MakeBox(root.transform, "BumperHazard", new Vector3(8.1f, 1.8f, 0f), new Vector3(0.6f, 1.2f, 6.2f), hazardMat, false);

            // Twin Glowing Cyan Nuclear Reactor Coils on crawler bed
            for (int c = 0; c < 2; c++)
            {
                var coil = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                coil.name = $"ReactorCoil_{c}";
                coil.transform.SetParent(root.transform, false);
                coil.transform.localPosition = new Vector3(-3.8f + c * 4.4f, 4.2f, 0f);
                coil.transform.localScale = new Vector3(3.0f, 1.5f, 3.0f);
                coil.GetComponent<MeshRenderer>().sharedMaterial = cyanGlow;
                Object.DestroyImmediate(coil.GetComponent<Collider>());
                MakeBox(root.transform, $"CoilCage_{c}", new Vector3(-3.8f + c * 4.4f, 4.2f, 0f), new Vector3(3.4f, 0.35f, 3.4f), steelMat, false);
            }
            BuildOverheadSign(root.transform, "Sign_Convoy", new Vector3(0f, 7.6f, 0f), Quaternion.identity, "[ REACTOR CONVOY PAYLOAD ]", 11.0f, hullMat, cyanGlow, 1.4f, 4.2f);
        }

        private static void BuildTunnelHatch(Transform parent, string name, Vector3 pos, Material steelMat, Material hazardMat, Material amberGlow)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 0.8f, 0f);
            col.size = new Vector3(4.0f, 1.6f, 4.0f);

            MakeBox(root.transform, "HatchFrame", new Vector3(0f, 0.22f, 0f), new Vector3(4.2f, 0.44f, 4.2f), hazardMat, true);
            MakeBox(root.transform, "HatchDoor", new Vector3(0f, 0.48f, 0f), new Vector3(3.2f, 0.14f, 3.2f), steelMat, false);
            MakeBox(root.transform, "HatchRimGlow", new Vector3(0f, 0.56f, 0f), new Vector3(3.4f, 0.08f, 3.4f), amberGlow, false);
            BuildOverheadSign(root.transform, $"{name}_Sign", new Vector3(0f, 2.4f, 0f), Quaternion.identity, "[ PILOT TUNNEL ACCESS ]", 5.2f, steelMat, amberGlow, 0.95f, 3.0f);
        }

        private static void BuildCraneDropCrate(Transform parent, Vector3 pos, Material steelMat, Material hazardMat, Material amberGlow)
        {
            var root = new GameObject("CraneDrop_Crate");
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.size = new Vector3(4.6f, 4.2f, 4.6f);

            MakeBox(root.transform, "CrateHull", Vector3.zero, new Vector3(4.2f, 3.6f, 4.2f), hazardMat, false);
            MakeBox(root.transform, "CrateGlowBand", Vector3.zero, new Vector3(4.4f, 0.65f, 4.4f), amberGlow, false);
            // Twin steel cables up to 34m South Crane Gantry
            MakeBox(root.transform, "CableL", new Vector3(-1.4f, 6.2f, 0f), new Vector3(0.18f, 12.0f, 0.18f), steelMat, false);
            MakeBox(root.transform, "CableR", new Vector3(1.4f, 6.2f, 0f), new Vector3(0.18f, 12.0f, 0.18f), steelMat, false);
        }

        private static void BuildDuelConsole(Transform parent, Vector3 pos, Quaternion rot, Material steelMat, Material hullMat, Material amberGlow)
        {
            var root = new GameObject("Duel_Console");
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 1.4f, 0f);
            col.size = new Vector3(4.2f, 2.8f, 2.0f);

            MakeBox(root.transform, "DuelPlinth", new Vector3(0f, 0.5f, 0f), new Vector3(3.8f, 1.0f, 1.4f), hullMat, true);
            MakeBox(root.transform, "DuelScreen", new Vector3(0f, 1.85f, 0f), new Vector3(3.8f, 1.3f, 0.2f), steelMat, false);
            MakeBox(root.transform, "DuelTrim", new Vector3(0f, 2.55f, 0f), new Vector3(3.9f, 0.12f, 0.26f), amberGlow, false);
            BuildOverheadSign(root.transform, "Sign_Duel", new Vector3(0f, 3.6f, 0f), Quaternion.identity, "[ 1v1 / 2v2 JAEGER DUEL COLISEUM ]", 7.4f, hullMat, amberGlow, 1.15f, 3.4f);
        }

        private static void BuildStadiumJumbotron(Transform parent, Vector3 pos, Material steelMat, Material hullMat, Material cyanGlow, Material amberGlow)
        {
            // Colossal 30m x 11m Curved-Frame Shatterdome Stadium Jumbotron on North Wall facing -Z South!
            var frame = new GameObject("StadiumJumbotron_Frame");
            frame.transform.SetParent(parent, false);
            frame.transform.SetPositionAndRotation(pos, Quaternion.Euler(0f, 180f, 0f));

            MakeBox(frame.transform, "JumbotronBacking", new Vector3(0f, 0f, -0.45f), new Vector3(31.4f, 12.2f, 0.8f), steelMat, false);
            MakeBox(frame.transform, "JumbotronPylonL", new Vector3(-15.9f, 0f, 0f), new Vector3(1.2f, 13.4f, 1.4f), steelMat, false);
            MakeBox(frame.transform, "JumbotronPylonR", new Vector3(15.9f, 0f, 0f), new Vector3(1.2f, 13.4f, 1.4f), steelMat, false);
            MakeBox(frame.transform, "JumbotronGlowL", new Vector3(-15.2f, 0f, 0.65f), new Vector3(0.30f, 11.8f, 0.25f), cyanGlow, false);
            MakeBox(frame.transform, "JumbotronGlowR", new Vector3(15.2f, 0f, 0.65f), new Vector3(0.30f, 11.8f, 0.25f), cyanGlow, false);
            MakeBox(frame.transform, "JumbotronTopTrim", new Vector3(0f, 6.25f, 0.55f), new Vector3(32.0f, 0.45f, 0.55f), amberGlow, false);
            MakeBox(frame.transform, "JumbotronBotTrim", new Vector3(0f, -6.25f, 0.55f), new Vector3(32.0f, 0.45f, 0.55f), cyanGlow, false);

            var screen = MakeBox(parent, "Stadium_Jumbotron", pos + new Vector3(0f, 0f, -0.15f), new Vector3(30.0f, 11.0f, 0.22f), hullMat, false);
            screen.transform.rotation = Quaternion.Euler(0f, 180f, 0f);
            screen.AddComponent<BSObjectId>();

            BuildOverheadSign(parent, "Sign_JumbotronHeader", pos + new Vector3(0f, 7.8f, -0.35f), Quaternion.Euler(0f, 180f, 0f), "IRONFALL ARENA 1.0  —  LIVE SHATTERDOME BROADCAST", 32.0f, hullMat, amberGlow, 2.4f, 8.0f);
        }

        private static void BuildBrandShowroomBooth(
            Transform parent, Vector3 pos, Quaternion rot,
            Material steelMat, Material hullMat,
            Material matCobalt, Material matOlive, Material matOchre, Material matCrimson, Material cyanGlow, Material amberGlow)
        {
            var root = new GameObject("BrandShowroom_Booth");
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);
            root.layer = 5;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 1.8f, 0f);
            col.size = new Vector3(7.2f, 3.6f, 2.4f);

            MakeBox(root.transform, "BoothDeck", new Vector3(0f, 0.16f, 0f), new Vector3(7.4f, 0.32f, 2.8f), hullMat, true);
            MakeBox(root.transform, "BoothArchL", new Vector3(-3.4f, 2.0f, 0f), new Vector3(0.42f, 4.0f, 0.55f), steelMat, false);
            MakeBox(root.transform, "BoothArchR", new Vector3(3.4f, 2.0f, 0f), new Vector3(0.42f, 4.0f, 0.55f), steelMat, false);
            MakeBox(root.transform, "BoothArchTop", new Vector3(0f, 4.05f, 0f), new Vector3(7.4f, 0.40f, 0.65f), steelMat, false);
            MakeBox(root.transform, "BoothGlow", new Vector3(0f, 3.80f, 0.25f), new Vector3(6.6f, 0.14f, 0.22f), cyanGlow, false);

            // 5 Color-Coded Brand Swatch Monoliths (Valkyrie, Aegis, Ironforge, Apex, Hyperion)
            Material[] swatches = { matCobalt, matOlive, matOchre, matCrimson, amberGlow };
            for (int i = 0; i < swatches.Length; i++)
            {
                float sx = -2.2f + i * 1.1f;
                MakeBox(root.transform, $"BrandSwatch_{i + 1}", new Vector3(sx, 1.45f, -0.35f), new Vector3(0.78f, 2.2f, 0.24f), swatches[i], false);
            }
            BuildOverheadSign(root.transform, "Sign_BrandShowroom", new Vector3(0f, 5.15f, 0f), Quaternion.identity, "[ 5-BRAND PAINT BOOTH & MASTERY CAMOS ]", 9.6f, hullMat, cyanGlow, 1.25f, 3.5f);
        }

        private static void BuildHallOfLegendsWall(Transform parent, Vector3 pos, Quaternion rot, Material steelMat, Material hullMat, Material amberGlow)
        {
            var root = new GameObject("HallOfLegends_Wall");
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(pos, rot);
            root.AddComponent<BSObjectId>();

            MakeBox(root.transform, "TrophyPlinth", new Vector3(0f, 0.35f, 0f), new Vector3(7.6f, 0.70f, 2.0f), hullMat, true);
            MakeBox(root.transform, "MonumentWall", new Vector3(0f, 2.55f, -0.25f), new Vector3(7.2f, 3.8f, 0.35f), hullMat, true);
            MakeBox(root.transform, "GoldPillarL", new Vector3(-3.65f, 2.45f, -0.15f), new Vector3(0.45f, 4.3f, 0.65f), steelMat, false);
            MakeBox(root.transform, "GoldPillarR", new Vector3(3.65f, 2.45f, -0.15f), new Vector3(0.45f, 4.3f, 0.65f), steelMat, false);
            MakeBox(root.transform, "GoldCrownBar", new Vector3(0f, 4.55f, -0.10f), new Vector3(7.8f, 0.24f, 0.55f), amberGlow, false);
            BuildOverheadSign(root.transform, "Sign_HallOfLegends", new Vector3(0f, 5.55f, 0f), Quaternion.identity, "[ HALL OF LEGENDS — SHATTERDOME CHAMPIONS ]", 10.2f, hullMat, amberGlow, 1.25f, 3.5f);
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
            // 6 Giant Attack Gunship Drones hovering 14m–24m high right in Conn-Pod cannon sights!
            var dronesRoot = new GameObject("TargetDrones");
            dronesRoot.transform.SetParent(parent, false);

            Vector3[] positions =
            {
                new Vector3(34f, 15.0f, -44f),
                new Vector3(48f, 18.5f, -14f),
                new Vector3(40f, 16.5f, 22f),
                new Vector3(58f, 21.0f, 44f),
                new Vector3(68f, 23.5f, 0f),
                new Vector3(0f, 14.5f, 84f),
            };

            var droneMesh = LoadMesh("TargetDrone.asset");
            for (int i = 0; i < positions.Length; i++)
            {
                var go = new GameObject($"TargetDrone_{i + 1}");
                go.transform.SetParent(dronesRoot.transform, false);
                go.transform.localPosition = positions[i];
                go.transform.localScale = Vector3.one * 2.5f;
                go.isStatic = false;
                go.AddComponent<BSObjectId>();

                var col = go.AddComponent<SphereCollider>();
                col.radius = 1.0f;
                col.isTrigger = false;

                var torso = CreateDronePivot(go.transform, $"TargetDrone_{i + 1}_Torso", Vector3.zero);
                var mf = torso.AddComponent<MeshFilter>();
                var mr = torso.AddComponent<MeshRenderer>();
                if (droneMesh != null) mf.sharedMesh = droneMesh;
                else
                {
                    var tmp = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                    mf.sharedMesh = tmp.GetComponent<MeshFilter>().sharedMesh;
                    Object.DestroyImmediate(tmp);
                }
                mr.sharedMaterial = droneMat;

                var turret = CreateDronePivot(torso.transform, $"TargetDrone_{i + 1}_Turret", new Vector3(0f, -0.06f, 0.22f));
                var ring = MakeBox(turret.transform, "CoreBeacon", Vector3.zero, new Vector3(0.42f, 0.42f, 0.42f), glowMat, false);
                ring.isStatic = false;
                var barrelL = MakeBox(turret.transform, "TurretBarrelL", new Vector3(-0.18f, -0.04f, 0.22f), new Vector3(0.06f, 0.06f, 0.34f), droneMat, false);
                barrelL.isStatic = false;
                var barrelR = MakeBox(turret.transform, "TurretBarrelR", new Vector3(0.18f, -0.04f, 0.22f), new Vector3(0.06f, 0.06f, 0.34f), droneMat, false);
                barrelR.isStatic = false;

                var armL = CreateDronePivot(torso.transform, $"TargetDrone_{i + 1}_ArmL", new Vector3(-0.38f, 0.04f, -0.04f));
                var podL = MakeBox(armL.transform, "ThrusterNacelleL", new Vector3(-0.10f, 0f, -0.04f), new Vector3(0.16f, 0.12f, 0.38f), droneMat, false);
                podL.isStatic = false;
                var finL = MakeBox(armL.transform, "WingTrimL", new Vector3(-0.18f, 0f, -0.10f), new Vector3(0.06f, 0.04f, 0.28f), glowMat, false);
                finL.isStatic = false;

                var armR = CreateDronePivot(torso.transform, $"TargetDrone_{i + 1}_ArmR", new Vector3(0.38f, 0.04f, -0.04f));
                var podR = MakeBox(armR.transform, "ThrusterNacelleR", new Vector3(0.10f, 0f, -0.04f), new Vector3(0.16f, 0.12f, 0.38f), droneMat, false);
                podR.isStatic = false;
                var finR = MakeBox(armR.transform, "WingTrimR", new Vector3(0.18f, 0f, -0.10f), new Vector3(0.06f, 0.04f, 0.28f), glowMat, false);
                finR.isStatic = false;
            }
        }

        private static GameObject CreateDronePivot(Transform parent, string name, Vector3 localPos)
        {
            var pivot = new GameObject(name);
            pivot.transform.SetParent(parent, false);
            pivot.transform.localPosition = localPos;
            pivot.transform.localRotation = Quaternion.identity;
            pivot.isStatic = false;
            pivot.AddComponent<BSObjectId>();
            return pivot;
        }

        private static void BuildEffectPools(Transform parent, Material tracerMat, Material blastMat)
        {
            var poolRoot = new GameObject("EffectPools");
            poolRoot.transform.SetParent(parent, false);
            var shardMesh = LoadMesh("VfxBurstShard.asset");

            for (int i = 0; i < 8; i++)
            {
                var go = CreatePooledVfx(poolRoot.transform, $"TracerPool_{i}", new Vector3(-20f + i * 2f, -12f, 0f), new Vector3(0.32f, 0.32f, 4.8f), shardMesh, tracerMat);
                go.AddComponent<BSObjectId>();
            }
            for (int i = 0; i < 6; i++)
            {
                var go = CreatePooledVfx(poolRoot.transform, $"BlastPool_{i}", new Vector3(-20f + i * 2f, -14f, 0f), new Vector3(2.8f, 2.8f, 2.8f), shardMesh, blastMat);
                go.AddComponent<BSObjectId>();
                var ring = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                ring.name = "ShockwaveRing";
                ring.transform.SetParent(go.transform, false);
                ring.transform.localScale = new Vector3(3.2f, 0.08f, 3.2f);
                ring.GetComponent<MeshRenderer>().sharedMaterial = blastMat;
                Object.DestroyImmediate(ring.GetComponent<Collider>());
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

        private static void PlaceRideStructureLod(Transform parent, string name, string fbxFileName, string lodToken, Vector3 pos, Vector3 rot, Vector3 targetSize, Material mat)
        {
            // Low-poly LOD2 silhouette only (tri-capped; never falls back to heavy LOD0 Coney ride geometry)
            Mesh chosen = MechKitbashBuilder.PickLowPolyRideMesh($"{EquipmentFolder}/{fbxFileName}", lodToken, MechKitbashBuilder.MaxReusedRideMeshTris);
            if (chosen == null) return;

            var holder = new GameObject(name);
            holder.transform.SetParent(parent, false);
            holder.transform.localPosition = pos;
            holder.transform.localRotation = Quaternion.Euler(rot);

            var child = new GameObject(name + "_Mesh");
            child.transform.SetParent(holder.transform, false);
            child.AddComponent<MeshFilter>().sharedMesh = chosen;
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

        private static void BakeArenaLighting()
        {
            var settings = AssetDatabase.LoadAssetAtPath<LightingSettings>(LightingSettingsPath);
            if (settings == null)
            {
                settings = new LightingSettings { name = "IronfallAltspaceLighting" };
                AssetDatabase.CreateAsset(settings, LightingSettingsPath);
            }
            settings.lightmapper = LightingSettings.Lightmapper.ProgressiveCPU;
            settings.lightmapResolution = 2.0f;
            settings.lightmapMaxSize = 1024;
            settings.directSampleCount = 12;
            settings.indirectSampleCount = 24;
            settings.environmentSampleCount = 24;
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

            // Shot 1 (v47 1.0 FRANCHISE LAUNCH): Panoramic shot from the 22.5m Glass Spectator Balcony capturing ALL of Ironfall Arena 1.0:
            // All 6 towering Jaegers (20m-26m), 30m North-Wall Stadium Jumbotron, 40m Category-IV Mega-Boss, 16m Convoy Crawler, Searchlights & Sky-Drop Beam!
            CaptureOffscreenShot(
                new Vector3(0f, 24.15f, -93.6f),
                new Vector3(0f, 14.0f, 14f),
                70f,
                @"C:\Users\ehkadmin\.gemini\antigravity\brain\cc10e6a9-3569-41e2-aad5-f1c5e6852142\v47_launch_stadium_vista.png");

            // Shot 2 (v47 1.0 FRANCHISE LAUNCH): Spawn Arrival Plaza showing 3D Holo-Map Table, 5-Brand Paint Booth,
            // Hall of Legends Wall, Duel Coliseum Console, Spectator Teleport Kiosk & sweeping view into the Shatterdome!
            CaptureOffscreenShot(
                new Vector3(0f, 4.2f, -90f),
                new Vector3(0f, 4.5f, -66f),
                78f,
                @"C:\Users\ehkadmin\.gemini\antigravity\brain\cc10e6a9-3569-41e2-aad5-f1c5e6852142\v47_launch_spawn_plaza.png");

            EditorSceneManager.SaveOpenScenes();
            AssetDatabase.SaveAssets();

            string report = sb.ToString();
            File.WriteAllText("proving_grounds_verify.txt", report);
            Debug.Log("[IronfallAltspaceSceneBuilder] v47 IRONFALL ARENA 1.0 FRANCHISE LAUNCH Verification:\n" + report);
        }

        private static void CaptureOffscreenShot(Vector3 camPos, Vector3 lookAt, float fov, string outPath)
        {
            var camGo = new GameObject("__TempCaptureCam");
            try
            {
                var cam = camGo.AddComponent<Camera>();
                cam.clearFlags = CameraClearFlags.Skybox;
                cam.fieldOfView = fov;
                cam.farClipPlane = 500f;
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
            RenderSettings.fogDensity = 0.0022f;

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
