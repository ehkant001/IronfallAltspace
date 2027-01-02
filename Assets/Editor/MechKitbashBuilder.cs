using System;
using System.IO;
using BS;
using TMPro;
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
        HeavyColossus,
        SniperPhantom,
        SupportAegisPrime,
        TriArmTyphoonX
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
    /// v10 Giant-Scale Pacific Rim Jaeger Integrator (10.5m / 11.8m / 13.0m) with Foolproof Ground-Level EMBARK!
    /// - Scales Blender Jaeger FBXs to towering VR scale (10.5m Strider, 11.8m Vanguard, 13.0m Colossus, 11.0m Dummies)
    /// - Positions BSSeat at Conn-Pod visor eye level (80% height, ~8.4–10.4m high)
    /// - Places BSSeat's clickable non-trigger BoxCollider right at GROUND LEVEL in front of the Jaeger's feet
    ///   (completely outside the solid CapsuleCollider!) paired with a glowing Holographic EMBARK Console + 3D TMP sign.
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

            lib.GravityTurntable = FindSubMesh("V94_VIS_Gravity_StaticBase_LODGroup.fbx", "LOD2") ?? FindSubMesh("V94_VIS_Gravity_StaticBase_LODGroup.fbx", "LOD1");
            lib.VaryTowerRing = FindSubMesh("V94_VIS_VaryTower_AnimatedRig_LODGroup.fbx", "LOD2");
            lib.FreeFallPod = FindSubMesh("V94_VIS_FreeFall_AnimatedRig_LODGroup.fbx", "LOD2");
            lib.TriSpinRotary = FindSubMesh("V94_VIS_TriSpin_AnimatedRig_LODGroup.fbx", "LOD2");
            lib.HighJumpPod = FindSubMesh("V94_VIS_HighJump_AnimatedRig_LODGroup.fbx", "LOD2");
            return lib;
        }

        /// <summary>Max triangles for any reused ride/Coney FBX sub-mesh (keeps total scene tris &lt; 200k).</summary>
        public const int MaxReusedRideMeshTris = 2400;

        private static Mesh FindSubMesh(string fileName, string lodToken)
        {
            return PickLowPolyRideMesh($"{EquipmentFolder}/{fileName}", lodToken, MaxReusedRideMeshTris);
        }

        public static int CountMeshTris(Mesh m)
        {
            if (m == null) return 0;
            long idx = 0;
            for (int i = 0; i < m.subMeshCount; i++) idx += m.GetIndexCount(i);
            return (int)(idx / 3);
        }

        /// <summary>
        /// Picks the LOD-token sub-mesh (largest silhouette under the tri cap). When no token match fits, falls back to the
        /// lowest-poly mesh under the cap; returns null (caller uses primitives) rather than ever returning heavy LOD0 geometry.
        /// </summary>
        public static Mesh PickLowPolyRideMesh(string assetPath, string lodToken, int maxTris)
        {
            var assets = AssetDatabase.LoadAllAssetsAtPath(assetPath);
            if (assets == null || assets.Length == 0) return null;

            Mesh tokenBest = null;
            Mesh lowest = null;
            int lowestTris = int.MaxValue;
            foreach (var obj in assets)
            {
                if (!(obj is Mesh m)) continue;
                int tris = CountMeshTris(m);
                if (tris <= 0) continue;
                if (tris < lowestTris) { lowest = m; lowestTris = tris; }
                if (tris <= maxTris && m.name.IndexOf(lodToken, StringComparison.OrdinalIgnoreCase) >= 0)
                {
                    if (tokenBest == null || m.bounds.size.sqrMagnitude > tokenBest.bounds.size.sqrMagnitude) tokenBest = m;
                }
            }
            if (tokenBest != null) return tokenBest;
            return lowestTris <= maxTris ? lowest : null;
        }

        /// <summary>
        /// Builds a monumental 18.5m-diameter illuminated Shatterdome Jaeger turntable launch pad.
        /// </summary>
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
                var ring = PlaceNormalizedMesh(pad.transform, "TurntableHardware", lib.GravityTurntable, new Vector3(0f, 0.25f, 0f), Vector3.zero, new Vector3(19.6f, 0.50f, 19.6f), steelMat, true);
                ring.isStatic = true;
            }

            var deck = MakePrim(pad.transform, PrimitiveType.Cylinder, "BayDeckPlate", new Vector3(0f, 0.16f, 0f), Vector3.zero, new Vector3(18.5f, 0.16f, 18.5f), frameMat, true);
            deck.isStatic = true;

            for (int i = 0; i < 4; i++)
            {
                float angle = i * 90f;
                Vector3 offset = Quaternion.Euler(0f, angle, 0f) * new Vector3(0f, 0.34f, 9.05f);
                var trim = MakePrim(pad.transform, PrimitiveType.Cube, $"BayGlowRim_{i}", offset, new Vector3(0f, angle, 0f), new Vector3(7.4f, 0.10f, 0.26f), glowMat, false);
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
            string callsign,
            AudioClip ordnanceClip = null,
            AudioClip dashClip = null,
            AudioClip stompClip = null,
            AudioClip coreClip = null)
        {
            float moveSpeed = 17.0f;
            float turnSpeed = 75f;
            string weaponKind = "mech_medium";
            string fbxName = "Mech_Medium_Vanguard.fbx";
            string pilotLabel = "VANGUARD";
            float targetHeight = 23.0f;
            float baseHeight = 6.0f;
            float mass = 380f;
            float capRadius = 4.30f;
            string classToken = "Medium";

            switch (mechClass)
            {
                case MechClass.LightStrider:
                    moveSpeed = 22.0f; turnSpeed = 95f; weaponKind = "mech_light";
                    fbxName = "Mech_Light_Strider.fbx"; pilotLabel = "STRIDER";
                    targetHeight = 20.0f; baseHeight = 5.4f; mass = 280f; capRadius = 3.90f; classToken = "Light";
                    break;
                case MechClass.HeavyColossus:
                    moveSpeed = 13.0f; turnSpeed = 55f; weaponKind = "mech_heavy";
                    fbxName = "Mech_Heavy_Colossus.fbx"; pilotLabel = "COLOSSUS";
                    targetHeight = 26.0f; baseHeight = 6.5f; mass = 520f; capRadius = 4.80f; classToken = "Heavy";
                    break;
                case MechClass.SniperPhantom:
                    moveSpeed = 19.0f; turnSpeed = 88f; weaponKind = "mech_sniper";
                    fbxName = "Mech_Sniper_Phantom.fbx"; pilotLabel = "PHANTOM";
                    targetHeight = 21.0f; baseHeight = 5.6f; mass = 310f; capRadius = 4.00f; classToken = "Sniper";
                    break;
                case MechClass.SupportAegisPrime:
                    moveSpeed = 15.0f; turnSpeed = 68f; weaponKind = "mech_support";
                    fbxName = "Mech_Support_AegisPrime.fbx"; pilotLabel = "AEGIS-PRIME";
                    targetHeight = 24.0f; baseHeight = 6.2f; mass = 460f; capRadius = 4.55f; classToken = "Support";
                    break;
                case MechClass.TriArmTyphoonX:
                    moveSpeed = 18.5f; turnSpeed = 90f; weaponKind = "mech_triarm";
                    fbxName = "Mech_TriArm_TyphoonX.fbx"; pilotLabel = "TYPHOON-X";
                    targetHeight = 22.0f; baseHeight = 5.8f; mass = 360f; capRadius = 4.25f; classToken = "TriArm";
                    break;
            }
            float scaleFactor = targetHeight / baseHeight;

            var root = new GameObject(mechName);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(worldPos, worldRot);
            root.transform.localScale = Vector3.one;
            root.AddComponent<BSObjectId>();

            var rb = root.AddComponent<Rigidbody>();
            rb.mass = mass;
            rb.linearDamping = 2.4f;
            rb.angularDamping = 4.0f;
            rb.interpolation = RigidbodyInterpolation.Interpolate;
            rb.constraints = RigidbodyConstraints.FreezeRotationX | RigidbodyConstraints.FreezeRotationZ;

            var cap = root.AddComponent<CapsuleCollider>();
            cap.center = new Vector3(0f, targetHeight * 0.5f, 0f);
            cap.radius = capRadius;
            cap.height = targetHeight;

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
            audioSrc.minDistance = 12f;
            audioSrc.maxDistance = 200f;
            audioSrc.volume = 0.90f;

            // v13 Weighty Bipedal Stomp Audio Emitter (looping gait volume modulated from moveY in FixedUpdate, silent at standstill!)
            var stompGo = new GameObject("StompAudio");
            stompGo.transform.SetParent(root.transform, false);
            stompGo.transform.localPosition = Vector3.zero;
            var stompSrc = stompGo.AddComponent<AudioSource>();
            stompSrc.clip = stompClip != null ? stompClip : cannonClip;
            stompSrc.loop = true;
            stompSrc.playOnAwake = true;
            stompSrc.spatialBlend = 1f;
            stompSrc.minDistance = 10f;
            stompSrc.maxDistance = 140f;
            stompSrc.volume = 0f;

            // Instantiate Blender 5.3.1 Open-Cockpit Jaeger FBX at skyscraper scale & remap all 6 material slots
            var modelGo = InstantiateBlenderMech(root.transform, fbxName, palette, scaleFactor);
            if (modelGo == null)
            {
                Debug.LogError($"[MechKitbashBuilder] Failed to load Blender FBX: {MechModelsFolder}/{fbxName}");
            }

            // =========================================================================
            // FOOLPROOF "GET INTO THE ROBOT" + 1:1 HUMAN-SCALE CONN-POD COCKPIT (16–21m HIGH!):
            // 1. CockpitSeat sits inside the open Conn-Pod cockpit bay (~81% height = 16.2m–21.1m high!)
            // 2. Its clickable non-trigger BoxCollider (Layer 5 UI) sits at GROUND LEVEL (Z=8.4m)
            //    right in front of the Jaeger's giant ankles (outside the solid CapsuleCollider!)
            // 3. First-person Pilot Console Dashboard + Twin Joysticks + 3 Interactive Clickable Buttons
            //    stay 1:1 human VR hand scale inside the 8-story open Conn-Pod!
            // =========================================================================
            float seatY = targetHeight * 0.81f;
            float seatZ = 0.70f;
            float embarkWorldZ = 8.40f;
            float embarkCenterZ = embarkWorldZ - seatZ;

            var seatGo = new GameObject("CockpitSeat");
            seatGo.transform.SetParent(root.transform, false);
            seatGo.transform.localPosition = new Vector3(0f, seatY, seatZ);
            seatGo.transform.localScale = Vector3.one;
            seatGo.layer = LayerUI;

            // NON-TRIGGER clickable BoxCollider right at ground level in front of the Jaeger's giant ankles!
            var seatClickCol = seatGo.AddComponent<BoxCollider>();
            seatClickCol.isTrigger = false;
            seatClickCol.center = new Vector3(0f, -seatY + 1.40f, embarkCenterZ);
            seatClickCol.size = new Vector3(5.4f, 2.8f, 3.2f);

            var seat = seatGo.AddComponent<BSSeat>();
            var seatSo = new SerializedObject(seat);
            seatSo.FindProperty("unseatOnMove").boolValue = false;
            seatSo.FindProperty("unseatOnJump").boolValue = true;
            seatSo.FindProperty("useExitPosition").boolValue = true;
            seatSo.FindProperty("exitPosition").vector3Value = new Vector3(0f, -seatY + 0.4f, embarkCenterZ + 2.2f);
            seatSo.FindProperty("viewMode").enumValueIndex = (int)SeatViewMode.UprightFollowYaw;
            seatSo.ApplyModifiedPropertiesWithoutUndo();

            var ptrRange = seatGo.GetComponent<BSPointerRange>();
            if (ptrRange != null)
            {
                var prSo = new SerializedObject(ptrRange);
                var rangeProp = prSo.FindProperty("range") ?? prSo.FindProperty("maxRange") ?? prSo.FindProperty("pointerRange");
                if (rangeProp != null)
                {
                    rangeProp.floatValue = 35f;
                    prSo.ApplyModifiedPropertiesWithoutUndo();
                }
            }

            // Build 1:1 Human-Scale Conn-Pod Cockpit 2.0 (5-Button Tactical Row, Telemetry Wings, Radar Scope, Targeting Reticle, Flight Yokes, Overhead Eject Handles & Neural Drift Bridge)
            BuildConnPodCockpitInterior(seatGo.transform, mechClass, classToken, pilotLabel, callsign, palette, ordnanceClip, dashClip, coreClip);

            // v28 Dual-Pilot Neural Drift Co-Pilot BSSeat right beside Pilot (+0.85m starboard) with ground-level Co-Pilot Embark collider!
            var coSeatGo = new GameObject($"CoPilotSeat_{classToken}");
            coSeatGo.transform.SetParent(root.transform, false);
            coSeatGo.transform.localPosition = new Vector3(0.85f, seatY, seatZ);
            coSeatGo.transform.localScale = Vector3.one;
            coSeatGo.layer = LayerUI;
            coSeatGo.AddComponent<BSObjectId>();

            var coClickCol = coSeatGo.AddComponent<BoxCollider>();
            coClickCol.isTrigger = false;
            coClickCol.center = new Vector3(1.65f, -seatY + 1.40f, embarkCenterZ);
            coClickCol.size = new Vector3(2.2f, 2.8f, 3.0f);

            var coSeat = coSeatGo.AddComponent<BSSeat>();
            var coSeatSo = new SerializedObject(coSeat);
            coSeatSo.FindProperty("unseatOnMove").boolValue = false;
            coSeatSo.FindProperty("unseatOnJump").boolValue = true;
            coSeatSo.FindProperty("useExitPosition").boolValue = true;
            coSeatSo.FindProperty("exitPosition").vector3Value = new Vector3(2.2f, -seatY + 0.4f, embarkCenterZ + 2.2f);
            coSeatSo.FindProperty("viewMode").enumValueIndex = (int)SeatViewMode.UprightFollowYaw;
            coSeatSo.ApplyModifiedPropertiesWithoutUndo();

            var coPtrRange = coSeatGo.GetComponent<BSPointerRange>();
            if (coPtrRange != null)
            {
                var cprSo = new SerializedObject(coPtrRange);
                var cRangeProp = cprSo.FindProperty("range") ?? cprSo.FindProperty("maxRange") ?? cprSo.FindProperty("pointerRange");
                if (cRangeProp != null)
                {
                    cRangeProp.floatValue = 35f;
                    cprSo.ApplyModifiedPropertiesWithoutUndo();
                }
            }

            // Visual Ground-Level Glowing EMBARK Pad + Co-Pilot Drift Kiosk + Human-Scale Safety Railings & Service Crates!
            BuildEmbarkConsoleVisual(root.transform, new Vector3(0f, 0f, embarkWorldZ), pilotLabel, targetHeight, palette.Frame, palette.Emissive);

            // Class-tuned Visual Scripting Variables & Machine
            var vars = root.AddComponent<Variables>();
            vars.declarations.Set("moveY", 0f);
            vars.declarations.Set("turnX", 0f);
            vars.declarations.Set("moveSpeed", moveSpeed);
            vars.declarations.Set("turnSpeed", turnSpeed);
            vars.declarations.Set("weaponKind", weaponKind);
            vars.declarations.Set("isAntiTitan", "true");
            vars.declarations.Set("stompSource", stompSrc);

            if (driveGraph != null)
            {
                var sm = root.AddComponent<ScriptMachine>();
                sm.nest.SwitchToMacro(driveGraph);
            }

            return root;
        }

        private static void BuildConnPodCockpitInterior(
            Transform seatRoot,
            MechClass mechClass,
            string classToken,
            string pilotLabel,
            string callsign,
            MechBrandPalette palette,
            AudioClip ordnanceClip,
            AudioClip dashClip,
            AudioClip coreClip)
        {
            var interior = new GameObject("ConnPodCockpitInterior");
            interior.transform.SetParent(seatRoot, false);
            interior.transform.localPosition = Vector3.zero;
            interior.transform.localRotation = Quaternion.identity;

            var fireGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechConsoleFirePath);
            var ordnanceGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechConsoleOrdnancePath);
            var coreGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechConsoleCorePath);
            var boostGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechConsoleBoostPath);
            var ejectGraph = IronfallGameplayGraphBuilder.LoadGraph(IronfallGameplayGraphBuilder.MechConsoleEjectPath);

            var matGoldGlow = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_AmberBeacon.mat") ?? palette.Emissive;
            var matOrangeGlow = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_OrangeSignal.mat") ?? palette.Emissive;
            var matTealGlow = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_TealOptic.mat") ?? palette.Emissive;
            var matCyanGlow = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_CyanRail.mat") ?? palette.Emissive;

            string weightLower = "medium";
            string ordnanceLabel = "[ ORDNANCE ]\n6x SALVO";
            string coreLabel = "[ REACTOR CORE ]\nSALVO CORE";
            int dashPips = 2;
            switch (mechClass)
            {
                case MechClass.LightStrider:
                    weightLower = "light"; ordnanceLabel = "[ ORDNANCE ]\nCHAIN-BLADE"; coreLabel = "[ REACTOR CORE ]\nSWORD CORE"; dashPips = 3;
                    break;
                case MechClass.HeavyColossus:
                    weightLower = "heavy"; ordnanceLabel = "[ ORDNANCE ]\nSEISMIC SLAM"; coreLabel = "[ REACTOR CORE ]\nSIEGE CORE"; dashPips = 1;
                    break;
                case MechClass.SniperPhantom:
                    weightLower = "sniper"; ordnanceLabel = "[ ORDNANCE ]\nOPTICAL CLOAK"; coreLabel = "[ REACTOR CORE ]\nRAIL CORE"; dashPips = 2;
                    break;
                case MechClass.SupportAegisPrime:
                    weightLower = "support"; ordnanceLabel = "[ ORDNANCE ]\nENERGY DOME"; coreLabel = "[ REACTOR CORE ]\nAEGIS CORE"; dashPips = 1;
                    break;
                case MechClass.TriArmTyphoonX:
                    weightLower = "triarm"; ordnanceLabel = "[ ORDNANCE ]\nTWIN SAW-CLASH"; coreLabel = "[ REACTOR CORE ]\nSAWSTORM CORE"; dashPips = 3;
                    break;
            }

            // 1. Angled Pilot Instrument Console Dashboard (5-Button Tactical Row, 1:1 human VR hand scale!)
            var dash = new GameObject("PilotConsoleDashboard");
            dash.transform.SetParent(interior.transform, false);
            dash.transform.localPosition = new Vector3(0f, -0.35f, 0.80f);
            dash.transform.localRotation = Quaternion.Euler(-25f, 0f, 0f);

            MakePrim(dash.transform, PrimitiveType.Cube, "DashMainDeck", Vector3.zero, Vector3.zero, new Vector3(1.94f, 0.14f, 0.46f), palette.Frame, false);
            MakePrim(dash.transform, PrimitiveType.Cube, "DashFrontGlowTrim", new Vector3(0f, 0.08f, 0.21f), Vector3.zero, new Vector3(1.96f, 0.024f, 0.035f), palette.Emissive, false);
            MakePrim(dash.transform, PrimitiveType.Cube, "DashRearTrim", new Vector3(0f, 0.08f, -0.21f), Vector3.zero, new Vector3(1.90f, 0.024f, 0.03f), palette.HydraulicChrome, false);

            // Dash Charge Pips (left front bevel)
            float pipWidth = dashPips == 1 ? 0.34f : (dashPips == 2 ? 0.15f : 0.10f);
            for (int p = 0; p < dashPips; p++)
            {
                float px = -0.78f + p * (pipWidth + 0.03f);
                MakePrim(dash.transform, PrimitiveType.Cube, $"DashChargePip_{p}", new Vector3(px, 0.095f, 0.155f), Vector3.zero, new Vector3(pipWidth, 0.022f, 0.042f), matCyanGlow, false);
            }

            // Reactor Core Status Bar (right front bevel: 5 gold core segments)
            for (int c = 0; c < 5; c++)
            {
                float cx = 0.28f + c * 0.115f;
                MakePrim(dash.transform, PrimitiveType.Cube, $"ReactorCoreSeg_{c}", new Vector3(cx, 0.095f, 0.155f), Vector3.zero, new Vector3(0.09f, 0.022f, 0.042f), matGoldGlow, false);
            }

            // 5 Interactive Clickable Cockpit Console Buttons (Layer 5 UI, BoxCollider, BSObjectId, TMP label + VS Graph)
            BuildCockpitConsoleButton(
                dash.transform,
                $"MechConsole_{classToken}_Fire",
                new Vector3(-0.74f, 0.10f, -0.02f),
                "[ PRIMARY FIRE ]",
                new Color(1.0f, 0.36f, 0.18f, 1f),
                palette.Frame,
                matOrangeGlow,
                fireGraph,
                weightLower,
                null,
                0.33f);

            BuildCockpitConsoleButton(
                dash.transform,
                $"MechConsole_{classToken}_Ordnance",
                new Vector3(-0.37f, 0.10f, -0.02f),
                ordnanceLabel,
                new Color(0.78f, 0.45f, 1.0f, 1f),
                palette.Frame,
                palette.Emissive,
                ordnanceGraph,
                weightLower,
                ordnanceClip,
                0.33f);

            BuildCockpitConsoleButton(
                dash.transform,
                $"MechConsole_{classToken}_Core",
                new Vector3(0.00f, 0.105f, -0.02f),
                coreLabel,
                new Color(1.0f, 0.86f, 0.25f, 1f),
                palette.Frame,
                matGoldGlow,
                coreGraph,
                weightLower,
                coreClip,
                0.35f);

            BuildCockpitConsoleButton(
                dash.transform,
                $"MechConsole_{classToken}_Boost",
                new Vector3(0.37f, 0.10f, -0.02f),
                $"[ THRUST DASH ]\n{dashPips}x CHARGE",
                new Color(0.16f, 0.90f, 1.0f, 1f),
                palette.Frame,
                matCyanGlow,
                boostGraph,
                weightLower,
                dashClip,
                0.33f);

            BuildCockpitConsoleButton(
                dash.transform,
                $"MechConsole_{classToken}_Eject",
                new Vector3(0.74f, 0.10f, -0.02f),
                "[ EJECT ]",
                new Color(1.0f, 0.72f, 0.24f, 1f),
                palette.Frame,
                matGoldGlow,
                ejectGraph,
                weightLower,
                null,
                0.33f);

            // 2. Angled Left & Right Diegetic Telemetry Wing Panels (Conn-Pod 2.0!)
            // Left Wing: HULL (emerald), SHIELD (cyan), HEAT (orange) live bars + crisp TMP labels
            var wingL = new GameObject("TelemetryWing_L");
            wingL.transform.SetParent(interior.transform, false);
            wingL.transform.localPosition = new Vector3(-0.88f, 0.08f, 0.76f);
            wingL.transform.localRotation = Quaternion.Euler(0f, -32f, 0f);
            MakePrim(wingL.transform, PrimitiveType.Cube, "WingPanelL", Vector3.zero, Vector3.zero, new Vector3(0.42f, 0.44f, 0.04f), palette.Frame, false);
            MakePrim(wingL.transform, PrimitiveType.Cube, "WingBorderL", new Vector3(0f, 0.225f, 0f), Vector3.zero, new Vector3(0.43f, 0.018f, 0.046f), matCyanGlow, false);
            MakePrim(wingL.transform, PrimitiveType.Cube, "HullBar", new Vector3(-0.11f, -0.01f, -0.028f), Vector3.zero, new Vector3(0.065f, 0.26f, 0.012f), matTealGlow, false);
            MakePrim(wingL.transform, PrimitiveType.Cube, "ShieldBar", new Vector3(0.00f, -0.01f, -0.028f), Vector3.zero, new Vector3(0.065f, 0.26f, 0.012f), matCyanGlow, false);
            MakePrim(wingL.transform, PrimitiveType.Cube, "HeatBar", new Vector3(0.11f, -0.07f, -0.028f), Vector3.zero, new Vector3(0.065f, 0.14f, 0.012f), matOrangeGlow, false);

            var wingLTxt = new GameObject("WingLabelsL_TMP");
            wingLTxt.transform.SetParent(wingL.transform, false);
            wingLTxt.transform.localPosition = new Vector3(0f, 0.165f, -0.030f);
            var tmpL = wingLTxt.AddComponent<TextMeshPro>();
            tmpL.text = "HULL   SHLD   HEAT";
            tmpL.fontSize = 0.24f;
            tmpL.fontStyle = FontStyles.Bold;
            tmpL.alignment = TextAlignmentOptions.Center;
            tmpL.color = Color.white;
            tmpL.rectTransform.sizeDelta = new Vector2(0.40f, 0.08f);

            // Right Wing: TACTICAL RADAR SCOPE (glowing circular ring + sweep + enemy blips) + CORE STATUS
            var wingR = new GameObject("TelemetryWing_R");
            wingR.transform.SetParent(interior.transform, false);
            wingR.transform.localPosition = new Vector3(0.88f, 0.08f, 0.76f);
            wingR.transform.localRotation = Quaternion.Euler(0f, 32f, 0f);
            MakePrim(wingR.transform, PrimitiveType.Cube, "WingPanelR", Vector3.zero, Vector3.zero, new Vector3(0.42f, 0.44f, 0.04f), palette.Frame, false);
            MakePrim(wingR.transform, PrimitiveType.Cube, "WingBorderR", new Vector3(0f, 0.225f, 0f), Vector3.zero, new Vector3(0.43f, 0.018f, 0.046f), matGoldGlow, false);
            MakePrim(wingR.transform, PrimitiveType.Cylinder, "RadarRingOuter", new Vector3(0f, -0.02f, -0.025f), new Vector3(90f, 0f, 0f), new Vector3(0.26f, 0.008f, 0.26f), matCyanGlow, false);
            MakePrim(wingR.transform, PrimitiveType.Cylinder, "RadarRingInner", new Vector3(0f, -0.02f, -0.031f), new Vector3(90f, 0f, 0f), new Vector3(0.22f, 0.008f, 0.22f), palette.Frame, false);
            MakePrim(wingR.transform, PrimitiveType.Cube, "RadarSweep", new Vector3(0.035f, 0.015f, -0.036f), new Vector3(0f, 0f, -42f), new Vector3(0.10f, 0.010f, 0.008f), matTealGlow, false);
            MakePrim(wingR.transform, PrimitiveType.Cube, "RadarBlip_1", new Vector3(-0.045f, 0.035f, -0.038f), Vector3.zero, new Vector3(0.026f, 0.026f, 0.010f), matOrangeGlow, false);
            MakePrim(wingR.transform, PrimitiveType.Cube, "RadarBlip_2", new Vector3(0.045f, 0.035f, -0.038f), Vector3.zero, new Vector3(0.026f, 0.026f, 0.010f), matOrangeGlow, false);

            var wingRTxt = new GameObject("WingLabelsR_TMP");
            wingRTxt.transform.SetParent(wingR.transform, false);
            wingRTxt.transform.localPosition = new Vector3(0f, 0.165f, -0.030f);
            var tmpR = wingRTxt.AddComponent<TextMeshPro>();
            tmpR.text = "RADAR  |  CORE 100%";
            tmpR.fontSize = 0.24f;
            tmpR.fontStyle = FontStyles.Bold;
            tmpR.alignment = TextAlignmentOptions.Center;
            tmpR.color = new Color(1.0f, 0.88f, 0.35f, 1f);
            tmpR.rectTransform.sizeDelta = new Vector2(0.40f, 0.08f);

            // 3. Subtle Open Center Visor Targeting Reticle (4 thin corner brackets, zero center obstruction!)
            var reticle = new GameObject("VisorTargetingReticle");
            reticle.transform.SetParent(interior.transform, false);
            reticle.transform.localPosition = new Vector3(0f, 0.06f, 1.18f);
            for (int sx = -1; sx <= 1; sx += 2)
            {
                for (int sy = -1; sy <= 1; sy += 2)
                {
                    MakePrim(reticle.transform, PrimitiveType.Cube, $"RetH_{sx}_{sy}", new Vector3(sx * 0.11f, sy * 0.13f, 0f), Vector3.zero, new Vector3(0.055f, 0.007f, 0.005f), matCyanGlow, false);
                    MakePrim(reticle.transform, PrimitiveType.Cube, $"RetV_{sx}_{sy}", new Vector3(sx * 0.135f, sy * 0.105f, 0f), Vector3.zero, new Vector3(0.007f, 0.055f, 0.005f), matCyanGlow, false);
                }
            }

            // 4. Twin Tactile VR Flight Yokes (dual-grip handles + chrome crossbars + glowing cyan trigger rings!)
            for (int side = -1; side <= 1; side += 2)
            {
                string tag = side < 0 ? "L" : "R";
                var stick = new GameObject($"PilotFlightYoke_{tag}");
                stick.transform.SetParent(interior.transform, false);
                stick.transform.localPosition = new Vector3(side * 0.88f, -0.37f, 0.54f);

                MakePrim(stick.transform, PrimitiveType.Cylinder, "GimbalBase", Vector3.zero, Vector3.zero, new Vector3(0.12f, 0.03f, 0.12f), palette.HydraulicChrome, false);
                MakePrim(stick.transform, PrimitiveType.Cylinder, "YokeColumn", new Vector3(0f, 0.11f, 0.02f), new Vector3(12f, 0f, side * -6f), new Vector3(0.038f, 0.12f, 0.038f), palette.Frame, false);
                MakePrim(stick.transform, PrimitiveType.Cube, "YokeCrossbar", new Vector3(0f, 0.21f, 0.045f), new Vector3(14f, 0f, 0f), new Vector3(0.22f, 0.035f, 0.040f), palette.HydraulicChrome, false);
                MakePrim(stick.transform, PrimitiveType.Cylinder, "YokeGripOuter", new Vector3(side * 0.095f, 0.24f, 0.050f), new Vector3(16f, 0f, side * -12f), new Vector3(0.038f, 0.065f, 0.038f), palette.Armor, false);
                MakePrim(stick.transform, PrimitiveType.Cylinder, "YokeGripInner", new Vector3(side * -0.095f, 0.24f, 0.050f), new Vector3(16f, 0f, side * 12f), new Vector3(0.038f, 0.065f, 0.038f), palette.Armor, false);
                MakePrim(stick.transform, PrimitiveType.Cube, "TriggerRingGlow", new Vector3(0f, 0.235f, 0.072f), Vector3.zero, new Vector3(0.15f, 0.022f, 0.018f), matCyanGlow, false);
            }

            // 4b. Overhead Yellow/Black Striped Eject Pull-Handles (MechEjectHandle_<Class>, Layer 5 UI clickable!)
            var ejectHandle = new GameObject($"MechEjectHandle_{classToken}");
            ejectHandle.transform.SetParent(interior.transform, false);
            ejectHandle.transform.localPosition = new Vector3(0f, 0.375f, 0.86f);
            ejectHandle.layer = LayerUI;
            ejectHandle.AddComponent<BSObjectId>();
            var ejCol = ejectHandle.AddComponent<BoxCollider>();
            ejCol.isTrigger = false;
            ejCol.size = new Vector3(0.64f, 0.14f, 0.14f);

            for (int side = -1; side <= 1; side += 2)
            {
                string tag = side < 0 ? "L" : "R";
                MakePrim(ejectHandle.transform, PrimitiveType.Cube, $"EjectMount_{tag}", new Vector3(side * 0.22f, 0.06f, 0f), Vector3.zero, new Vector3(0.04f, 0.08f, 0.04f), palette.Frame, false);
                MakePrim(ejectHandle.transform, PrimitiveType.Cube, $"EjectBarY_{tag}", new Vector3(side * 0.22f, 0.00f, 0f), new Vector3(0f, 0f, side * 14f), new Vector3(0.20f, 0.032f, 0.032f), matGoldGlow, false);
                MakePrim(ejectHandle.transform, PrimitiveType.Cube, $"EjectStripe_{tag}", new Vector3(side * 0.22f, 0.00f, -0.018f), new Vector3(0f, 0f, side * 14f), new Vector3(0.06f, 0.034f, 0.010f), palette.Frame, false);
            }
            var ejTxtGo = new GameObject("EjectHandleLabelTMP");
            ejTxtGo.transform.SetParent(ejectHandle.transform, false);
            ejTxtGo.transform.localPosition = new Vector3(0f, 0.01f, -0.025f);
            var ejTmp = ejTxtGo.AddComponent<TextMeshPro>();
            ejTmp.text = "[ PULL: EJECT ]";
            ejTmp.fontSize = 0.22f;
            ejTmp.fontStyle = FontStyles.Bold;
            ejTmp.alignment = TextAlignmentOptions.Center;
            ejTmp.color = new Color(1.0f, 0.85f, 0.20f, 1f);
            ejTmp.rectTransform.sizeDelta = new Vector2(0.32f, 0.06f);
            if (ejectGraph != null)
            {
                var ejSm = ejectHandle.AddComponent<ScriptMachine>();
                ejSm.nest.SwitchToMacro(ejectGraph);
            }

            // 4c. Neural Drift Sync Bridge Bar linking Pilot & Co-Pilot stations!
            MakePrim(interior.transform, PrimitiveType.Cube, "NeuralDriftBridgeBar", new Vector3(0.42f, 0.435f, 0.94f), Vector3.zero, new Vector3(0.92f, 0.028f, 0.032f), matGoldGlow, false);

            // 5. Panoramic Upper Visor HUD Frame & Side A-Pillar Canopy Struts
            MakePrim(interior.transform, PrimitiveType.Cube, "VisorTopBar", new Vector3(0f, 0.56f, 0.98f), new Vector3(8f, 0f, 0f), new Vector3(2.10f, 0.17f, 0.10f), palette.Frame, false);
            MakePrim(interior.transform, PrimitiveType.Cube, "VisorTopGlow", new Vector3(0f, 0.465f, 0.96f), Vector3.zero, new Vector3(2.02f, 0.025f, 0.04f), palette.Emissive, false);
            MakePrim(interior.transform, PrimitiveType.Cube, "VisorPillar_L", new Vector3(-1.05f, 0.08f, 0.92f), new Vector3(6f, 0f, -6f), new Vector3(0.08f, 0.98f, 0.10f), palette.Frame, false);
            MakePrim(interior.transform, PrimitiveType.Cube, "VisorPillar_R", new Vector3(1.05f, 0.08f, 0.92f), new Vector3(6f, 0f, 6f), new Vector3(0.08f, 0.98f, 0.10f), palette.Frame, false);

            var hudTxtGo = new GameObject("VisorHudLabelTMP");
            hudTxtGo.transform.SetParent(interior.transform, false);
            hudTxtGo.transform.localPosition = new Vector3(0f, 0.555f, 0.92f);
            hudTxtGo.transform.localRotation = Quaternion.Euler(8f, 0f, 0f);
            var hudTmp = hudTxtGo.AddComponent<TextMeshPro>();
            hudTmp.text = $"{callsign} {pilotLabel} CONN-POD OS  |  DRIFT SYNC: 100% (+20% DMG)\nL-STICK: STRIDE  |  R-TRIGGER: FIRE  |  OVERHEAD: PULL EJECT";
            hudTmp.fontSize = 0.31f;
            hudTmp.fontStyle = FontStyles.Bold;
            hudTmp.alignment = TextAlignmentOptions.Center;
            hudTmp.color = new Color(0.75f, 0.97f, 1.0f, 1f);
            hudTmp.rectTransform.sizeDelta = new Vector2(1.96f, 0.14f);
        }

        private static void BuildCockpitConsoleButton(
            Transform dashParent,
            string buttonName,
            Vector3 localPos,
            string labelText,
            Color textColor,
            Material frameMat,
            Material glowMat,
            ScriptGraphAsset clickGraph,
            string weightLower,
            AudioClip clickClip,
            float width = 0.35f)
        {
            var btn = new GameObject(buttonName);
            btn.transform.SetParent(dashParent, false);
            btn.transform.localPosition = localPos;
            btn.layer = LayerUI;
            btn.AddComponent<BSObjectId>();

            var col = btn.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.center = new Vector3(0f, 0.02f, 0f);
            col.size = new Vector3(width + 0.01f, 0.10f, 0.21f);

            MakePrim(btn.transform, PrimitiveType.Cube, "BtnBase", Vector3.zero, Vector3.zero, new Vector3(width, 0.05f, 0.19f), frameMat, false);
            MakePrim(btn.transform, PrimitiveType.Cube, "BtnRimGlow", new Vector3(0f, 0.026f, 0.085f), Vector3.zero, new Vector3(width, 0.015f, 0.022f), glowMat, false);

            var txtGo = new GameObject("BtnLabelTMP");
            txtGo.transform.SetParent(btn.transform, false);
            txtGo.transform.localPosition = new Vector3(0f, 0.032f, 0f);
            txtGo.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            var tmp = txtGo.AddComponent<TextMeshPro>();
            tmp.text = labelText;
            tmp.fontSize = 0.26f;
            tmp.fontStyle = FontStyles.Bold;
            tmp.alignment = TextAlignmentOptions.Center;
            tmp.color = textColor;
            tmp.rectTransform.sizeDelta = new Vector2(width - 0.01f, 0.16f);

            if (clickClip != null)
            {
                var src = btn.AddComponent<AudioSource>();
                src.clip = clickClip;
                src.playOnAwake = false;
                src.spatialBlend = 0.85f;
                src.minDistance = 8f;
                src.maxDistance = 160f;
                src.volume = 0.90f;
            }

            var vars = btn.AddComponent<Variables>();
            vars.declarations.Set("weightClass", weightLower);

            if (clickGraph != null)
            {
                var sm = btn.AddComponent<ScriptMachine>();
                sm.nest.SwitchToMacro(clickGraph);
            }
        }

        private static void BuildEmbarkConsoleVisual(Transform mechRoot, Vector3 localPos, string pilotLabel, float heightM, Material frameMat, Material glowMat)
        {
            var embark = new GameObject("EmbarkConsoleVisual");
            embark.transform.SetParent(mechRoot, false);
            embark.transform.localPosition = localPos;

            // Glowing floor landing pad chevron right where the player walks up
            MakePrim(embark.transform, PrimitiveType.Cube, "EmbarkPadBase", new Vector3(0f, 0.04f, 0f), Vector3.zero, new Vector3(3.8f, 0.08f, 2.0f), frameMat, false);
            MakePrim(embark.transform, PrimitiveType.Cube, "EmbarkPadGlowF", new Vector3(0f, 0.09f, 0.96f), Vector3.zero, new Vector3(3.8f, 0.05f, 0.14f), glowMat, false);
            MakePrim(embark.transform, PrimitiveType.Cube, "EmbarkPadGlowB", new Vector3(0f, 0.09f, -0.96f), Vector3.zero, new Vector3(3.8f, 0.05f, 0.14f), glowMat, false);

            // Waist-high angled boarding kiosk pedestal + glowing display frame
            MakePrim(embark.transform, PrimitiveType.Cube, "KioskPillarL", new Vector3(-1.35f, 0.72f, 0f), Vector3.zero, new Vector3(0.18f, 1.44f, 0.22f), frameMat, false);
            MakePrim(embark.transform, PrimitiveType.Cube, "KioskPillarR", new Vector3(1.35f, 0.72f, 0f), Vector3.zero, new Vector3(0.18f, 1.44f, 0.22f), frameMat, false);
            MakePrim(embark.transform, PrimitiveType.Cube, "KioskSignBoard", new Vector3(0f, 1.70f, 0f), new Vector3(-12f, 0f, 0f), new Vector3(3.5f, 1.04f, 0.12f), frameMat, false);
            MakePrim(embark.transform, PrimitiveType.Cube, "KioskTopGlow", new Vector3(0f, 2.24f, 0.05f), Vector3.zero, new Vector3(3.56f, 0.09f, 0.16f), glowMat, false);

            // Crisp 3D TextMeshPro EMBARK sign facing outward (+Z) toward approaching players
            var txtGo = new GameObject("EmbarkLabelTMP");
            txtGo.transform.SetParent(embark.transform, false);
            txtGo.transform.localPosition = new Vector3(0f, 1.70f, 0.10f);
            txtGo.transform.localRotation = Quaternion.Euler(12f, 180f, 0f);
            var tmp = txtGo.AddComponent<TextMeshPro>();
            tmp.text = $"[ CLICK TO EMBARK — LIFT TO CONN-POD ]\nPILOT {pilotLabel} ({heightM:0}m JAEGER)";
            tmp.fontSize = 1.75f;
            tmp.fontStyle = FontStyles.Bold;
            tmp.alignment = TextAlignmentOptions.Center;
            tmp.color = Color.white;
            tmp.rectTransform.sizeDelta = new Vector2(3.3f, 0.90f);

            // Human-scale 1.1m safety railings & service crates flanking the Embark Pad so players immediately feel the 8-story scale!
            for (int side = -1; side <= 1; side += 2)
            {
                string tag = side < 0 ? "L" : "R";
                MakePrim(embark.transform, PrimitiveType.Cube, $"EmbarkRailTop_{tag}", new Vector3(side * 2.55f, 1.05f, -0.35f), Vector3.zero, new Vector3(0.08f, 0.08f, 2.6f), glowMat, false);
                MakePrim(embark.transform, PrimitiveType.Cube, $"EmbarkRailPostF_{tag}", new Vector3(side * 2.55f, 0.55f, 0.85f), Vector3.zero, new Vector3(0.09f, 1.10f, 0.09f), frameMat, false);
                MakePrim(embark.transform, PrimitiveType.Cube, $"EmbarkRailPostB_{tag}", new Vector3(side * 2.55f, 0.55f, -1.55f), Vector3.zero, new Vector3(0.09f, 1.10f, 0.09f), frameMat, false);
                MakePrim(embark.transform, PrimitiveType.Cube, $"ServiceCrate_{tag}", new Vector3(side * 3.55f, 0.48f, -0.80f), new Vector3(0f, side * 14f, 0f), new Vector3(1.15f, 0.96f, 0.85f), frameMat, false);
            }
        }

        public static GameObject BuildArmoredMechDummy(
            Transform parent,
            string dummyName,
            Vector3 worldPos,
            Quaternion worldRot,
            RideMeshLibrary lib,
            MechBrandPalette palette,
            string fbxName,
            float targetHeight = 22.0f)
        {
            float baseHeight = fbxName.IndexOf("Strider", StringComparison.OrdinalIgnoreCase) >= 0 ? 5.4f : 6.0f;
            float scaleFactor = targetHeight / baseHeight;
            string idx = dummyName.EndsWith("_2", StringComparison.Ordinal) ? "2" : "1";

            // Anchor pedestal stationary under parent so patrolling Crimson Jaegers stride freely without sliding the dais
            if (lib.GravityTurntable != null)
            {
                var dais = PlaceNormalizedMesh(parent, $"TargetPedestal_{idx}", lib.GravityTurntable, worldPos + new Vector3(0f, 0.35f, 0f), worldRot.eulerAngles, new Vector3(14.5f, 0.70f, 14.5f), palette.Frame, false);
                dais.isStatic = true;
            }

            var root = new GameObject(dummyName);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(worldPos, worldRot);
            root.isStatic = false;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.center = new Vector3(0f, targetHeight * 0.5f, 0f);
            col.size = new Vector3(9.6f, targetHeight, 8.0f);
            col.isTrigger = false;

            var matGold = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_AmberBeacon.mat") ?? palette.Emissive;
            var matTeal = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_TealOptic.mat") ?? palette.Emissive;
            var matCrimson = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_OrangeGlow.mat") ?? palette.Emissive;

            // Articulated waist-level torso pivot for yaw tracking, breathing, stagger, and death collapse
            float torsoHeight = targetHeight * 0.44f;
            var torso = CreateArticulatedPivot(root.transform, $"{dummyName}_Torso", new Vector3(0f, torsoHeight, 0f));

            var mechGo = InstantiateBlenderMech(torso.transform, fbxName, palette, scaleFactor);
            if (mechGo != null)
            {
                mechGo.transform.localPosition = new Vector3(0f, -torsoHeight + 0.38f, 0f);
                SetSubtreeNonStatic(mechGo);
            }

            // Articulated shoulder weapon-pod pivots for attack wind-up telegraph & recoil
            var armL = CreateArticulatedPivot(torso.transform, $"{dummyName}_ArmL", new Vector3(-4.1f, targetHeight * 0.24f, 0.6f));
            var armLPod = MakePrim(armL.transform, PrimitiveType.Cube, "ArmPodL", new Vector3(0f, -0.4f, 1.3f), Vector3.zero, new Vector3(1.1f, 1.2f, 3.0f), palette.Frame, false);
            armLPod.isStatic = false;
            var armLMuzzle = MakePrim(armL.transform, PrimitiveType.Cylinder, "ArmMuzzleL", new Vector3(0f, -0.4f, 3.1f), new Vector3(90f, 0f, 0f), new Vector3(0.45f, 0.75f, 0.45f), matCrimson, false);
            armLMuzzle.isStatic = false;

            var armR = CreateArticulatedPivot(torso.transform, $"{dummyName}_ArmR", new Vector3(4.1f, targetHeight * 0.24f, 0.6f));
            var armRPod = MakePrim(armR.transform, PrimitiveType.Cube, "ArmPodR", new Vector3(0f, -0.4f, 1.3f), Vector3.zero, new Vector3(1.1f, 1.2f, 3.0f), palette.Frame, false);
            armRPod.isStatic = false;
            var armRMuzzle = MakePrim(armR.transform, PrimitiveType.Cylinder, "ArmMuzzleR", new Vector3(0f, -0.4f, 3.1f), new Vector3(90f, 0f, 0f), new Vector3(0.45f, 0.75f, 0.45f), matCrimson, false);
            armRMuzzle.isStatic = false;

            // Articulated hip stride pivots for patrolling leg motion
            var legL = CreateArticulatedPivot(root.transform, $"{dummyName}_LegL", new Vector3(-2.1f, torsoHeight * 0.92f, 0f));
            var legLStrut = MakePrim(legL.transform, PrimitiveType.Cube, "StrideGreaveL", new Vector3(0f, -torsoHeight * 0.46f, 0.25f), Vector3.zero, new Vector3(1.3f, torsoHeight * 0.76f, 1.4f), palette.Frame, false);
            legLStrut.isStatic = false;
            var legLTrim = MakePrim(legL.transform, PrimitiveType.Cube, "StrideTrimL", new Vector3(0f, -torsoHeight * 0.46f, 0.98f), Vector3.zero, new Vector3(0.32f, torsoHeight * 0.56f, 0.16f), matCrimson, false);
            legLTrim.isStatic = false;

            var legR = CreateArticulatedPivot(root.transform, $"{dummyName}_LegR", new Vector3(2.1f, torsoHeight * 0.92f, 0f));
            var legRStrut = MakePrim(legR.transform, PrimitiveType.Cube, "StrideGreaveR", new Vector3(0f, -torsoHeight * 0.46f, 0.25f), Vector3.zero, new Vector3(1.3f, torsoHeight * 0.76f, 1.4f), palette.Frame, false);
            legRStrut.isStatic = false;
            var legRTrim = MakePrim(legR.transform, PrimitiveType.Cube, "StrideTrimR", new Vector3(0f, -torsoHeight * 0.46f, 0.98f), Vector3.zero, new Vector3(0.32f, torsoHeight * 0.56f, 0.16f), matCrimson, false);
            legRTrim.isStatic = false;

            // v16 Dedicated Raycastable Critical Weakpoint Hitboxes attached to torso so they track torso rotation
            BuildWeakpointTarget(torso.transform, $"Weakpoint_Reactor_{idx}", new Vector3(0f, targetHeight * 0.67f - torsoHeight, 4.15f), new Vector3(3.4f, 3.4f, 1.8f), matGold);
            BuildWeakpointTarget(torso.transform, $"Weakpoint_Visor_{idx}", new Vector3(0f, targetHeight * 0.83f - torsoHeight, 4.15f), new Vector3(3.0f, 2.2f, 1.8f), matGold);

            // v35 Clickable Glowing Emerald Rodeo Nuclear Power Battery Pack on upper shoulder!
            BuildRodeoBatteryPack(torso.transform, $"RodeoBattery_Dummy{idx}", new Vector3(3.1f, targetHeight * 0.78f - torsoHeight, 1.6f), 1.0f, palette.Frame, matTeal);

            return root;
        }

        /// <summary>
        /// v38 Colossal 40m Category-IV Mega-Boss Siege Unit with articulated sub-pivots,
        /// Multi-Phase Weakpoints (KneeL/KneeR/Dorsal/Core) + RodeoBattery_Boss!
        /// </summary>
        public static GameObject BuildBossSiegeUnit(
            Transform parent,
            string bossName,
            Vector3 worldPos,
            Quaternion worldRot,
            RideMeshLibrary lib,
            MechBrandPalette palette,
            float targetHeight = 40.0f)
        {
            float scaleFactor = targetHeight / 6.5f; // Mech_Heavy_Colossus base height = 6.5m

            if (lib.GravityTurntable != null)
            {
                var dais = PlaceNormalizedMesh(parent, "BossBreachDais", lib.GravityTurntable, worldPos + new Vector3(0f, 0.55f, 0f), worldRot.eulerAngles, new Vector3(26.0f, 1.1f, 26.0f), palette.Frame, false);
                dais.isStatic = true;
            }

            var root = new GameObject(bossName);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(worldPos, worldRot);
            root.isStatic = false;
            root.AddComponent<BSObjectId>();

            var col = root.AddComponent<BoxCollider>();
            col.center = new Vector3(0f, targetHeight * 0.5f, 0f);
            col.size = new Vector3(18.5f, targetHeight, 14.5f);
            col.isTrigger = false;

            var matGold = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_AmberBeacon.mat") ?? palette.Emissive;
            var matTeal = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_TealOptic.mat") ?? palette.Emissive;
            var matCrimson = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Mat_OrangeGlow.mat") ?? palette.Emissive;

            float torsoHeight = targetHeight * 0.48f;
            var torso = CreateArticulatedPivot(root.transform, $"{bossName}_Torso", new Vector3(0f, torsoHeight, 0f));

            var mechGo = InstantiateBlenderMech(torso.transform, "Mech_Heavy_Colossus.fbx", palette, scaleFactor);
            if (mechGo != null)
            {
                mechGo.transform.localPosition = new Vector3(0f, -torsoHeight + 0.58f, 0f);
                SetSubtreeNonStatic(mechGo);
            }

            // Articulated dorsal artillery turret for independent target tracking during setup/combat
            var turret = CreateArticulatedPivot(torso.transform, $"{bossName}_Turret", new Vector3(0f, targetHeight * 0.44f, -1.2f));
            var turretBody = MakePrim(turret.transform, PrimitiveType.Cube, "DorsalTurretHousing", new Vector3(0f, 0.9f, 0f), Vector3.zero, new Vector3(5.2f, 2.2f, 5.4f), palette.Frame, false);
            turretBody.isStatic = false;
            var turretBarrelL = MakePrim(turret.transform, PrimitiveType.Cylinder, "DorsalBarrelL", new Vector3(-1.4f, 1.0f, 4.4f), new Vector3(90f, 0f, 0f), new Vector3(0.65f, 2.6f, 0.65f), matCrimson, false);
            turretBarrelL.isStatic = false;
            var turretBarrelR = MakePrim(turret.transform, PrimitiveType.Cylinder, "DorsalBarrelR", new Vector3(1.4f, 1.0f, 4.4f), new Vector3(90f, 0f, 0f), new Vector3(0.65f, 2.6f, 0.65f), matCrimson, false);
            turretBarrelR.isStatic = false;

            // Articulated shoulder siege arms
            var armL = CreateArticulatedPivot(torso.transform, $"{bossName}_ArmL", new Vector3(-8.4f, targetHeight * 0.22f, 1.0f));
            var armLPod = MakePrim(armL.transform, PrimitiveType.Cube, "BossArmPodL", new Vector3(0f, -0.8f, 2.2f), Vector3.zero, new Vector3(2.2f, 2.4f, 5.2f), palette.Frame, false);
            armLPod.isStatic = false;
            var armLGlow = MakePrim(armL.transform, PrimitiveType.Cylinder, "BossArmMuzzleL", new Vector3(0f, -0.8f, 5.1f), new Vector3(90f, 0f, 0f), new Vector3(0.85f, 1.2f, 0.85f), matCrimson, false);
            armLGlow.isStatic = false;

            var armR = CreateArticulatedPivot(torso.transform, $"{bossName}_ArmR", new Vector3(8.4f, targetHeight * 0.22f, 1.0f));
            var armRPod = MakePrim(armR.transform, PrimitiveType.Cube, "BossArmPodR", new Vector3(0f, -0.8f, 2.2f), Vector3.zero, new Vector3(2.2f, 2.4f, 5.2f), palette.Frame, false);
            armRPod.isStatic = false;
            var armRGlow = MakePrim(armR.transform, PrimitiveType.Cylinder, "BossArmMuzzleR", new Vector3(0f, -0.8f, 5.1f), new Vector3(90f, 0f, 0f), new Vector3(0.85f, 1.2f, 0.85f), matCrimson, false);
            armRGlow.isStatic = false;

            // Articulated leg/knee pivots for knee-buckle stagger
            var legL = CreateArticulatedPivot(root.transform, $"{bossName}_LegL", new Vector3(-5.2f, targetHeight * 0.28f, 0f));
            var legLGuard = MakePrim(legL.transform, PrimitiveType.Cube, "BossKneeGuardL", new Vector3(0f, -1.8f, 1.6f), Vector3.zero, new Vector3(2.6f, 6.4f, 2.4f), palette.Frame, false);
            legLGuard.isStatic = false;
            BuildWeakpointTarget(legL.transform, "Weakpoint_BossKneeL", new Vector3(0f, 0f, 5.6f), new Vector3(4.2f, 4.2f, 2.4f), matGold);

            var legR = CreateArticulatedPivot(root.transform, $"{bossName}_LegR", new Vector3(5.2f, targetHeight * 0.28f, 0f));
            var legRGuard = MakePrim(legR.transform, PrimitiveType.Cube, "BossKneeGuardR", new Vector3(0f, -1.8f, 1.6f), Vector3.zero, new Vector3(2.6f, 6.4f, 2.4f), palette.Frame, false);
            legRGuard.isStatic = false;
            BuildWeakpointTarget(legR.transform, "Weakpoint_BossKneeR", new Vector3(0f, 0f, 5.6f), new Vector3(4.2f, 4.2f, 2.4f), matGold);

            BuildWeakpointTarget(torso.transform, "Weakpoint_BossCore", new Vector3(0f, targetHeight * 0.67f - torsoHeight, 7.2f), new Vector3(6.4f, 6.4f, 2.8f), matGold);
            BuildWeakpointTarget(torso.transform, "Weakpoint_BossDorsal", new Vector3(0f, targetHeight * 0.87f - torsoHeight, 6.4f), new Vector3(5.0f, 3.6f, 2.4f), matGold);
            BuildRodeoBatteryPack(torso.transform, "RodeoBattery_Boss", new Vector3(6.4f, targetHeight * 0.78f - torsoHeight, 2.8f), 1.65f, palette.Frame, matTeal);

            return root;
        }

        private static GameObject CreateArticulatedPivot(Transform parent, string name, Vector3 localPos)
        {
            var pivot = new GameObject(name);
            pivot.transform.SetParent(parent, false);
            pivot.transform.localPosition = localPos;
            pivot.transform.localRotation = Quaternion.identity;
            pivot.isStatic = false;
            pivot.AddComponent<BSObjectId>();
            return pivot;
        }

        private static void SetSubtreeNonStatic(GameObject root)
        {
            if (root == null) return;
            foreach (var tr in root.GetComponentsInChildren<Transform>(true))
            {
                if (tr != null && tr.gameObject != null)
                    tr.gameObject.isStatic = false;
            }
        }

        private static void BuildRodeoBatteryPack(Transform parent, string name, Vector3 localPos, float scale, Material frameMat, Material emeraldMat)
        {
            var bat = new GameObject(name);
            bat.transform.SetParent(parent, false);
            bat.transform.localPosition = localPos;
            bat.layer = LayerUI;
            bat.AddComponent<BSObjectId>();

            var col = bat.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.size = new Vector3(2.4f, 3.4f, 2.4f) * scale;

            MakePrim(bat.transform, PrimitiveType.Cube, "BatteryCage", Vector3.zero, Vector3.zero, new Vector3(1.5f, 2.6f, 1.5f) * scale, frameMat, false);
            MakePrim(bat.transform, PrimitiveType.Cylinder, "BatteryCoreGlow", Vector3.zero, Vector3.zero, new Vector3(1.25f, 1.45f, 1.25f) * scale, emeraldMat, false);
            MakePrim(bat.transform, PrimitiveType.Cube, "BatteryTopCap", new Vector3(0f, 1.45f * scale, 0f), Vector3.zero, new Vector3(1.7f, 0.35f, 1.7f) * scale, frameMat, false);
        }

        private static void BuildWeakpointTarget(Transform parent, string wpName, Vector3 localPos, Vector3 boxSize, Material goldMat)
        {
            var wp = new GameObject(wpName);
            wp.transform.SetParent(parent, false);
            wp.transform.localPosition = localPos;
            wp.AddComponent<BSObjectId>();

            var col = wp.AddComponent<BoxCollider>();
            col.isTrigger = false;
            col.size = boxSize;

            float hx = boxSize.x * 0.52f;
            float hy = boxSize.y * 0.52f;
            float z = boxSize.z * 0.35f;
            for (int sx = -1; sx <= 1; sx += 2)
            {
                for (int sy = -1; sy <= 1; sy += 2)
                {
                    MakePrim(wp.transform, PrimitiveType.Cube, $"BracketH_{sx}_{sy}", new Vector3(sx * (hx - 0.38f), sy * hy, z), Vector3.zero, new Vector3(0.85f, 0.16f, 0.16f), goldMat, false);
                    MakePrim(wp.transform, PrimitiveType.Cube, $"BracketV_{sx}_{sy}", new Vector3(sx * hx, sy * (hy - 0.38f), z), Vector3.zero, new Vector3(0.16f, 0.85f, 0.16f), goldMat, false);
                }
            }
        }

        private static GameObject InstantiateBlenderMech(Transform parent, string fbxFileName, MechBrandPalette palette, float scaleFactor)
        {
            string fbxPath = $"{MechModelsFolder}/{fbxFileName}";
            var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(fbxPath);
            if (prefab == null) return null;

            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab, parent);
            if (inst == null) inst = Object.Instantiate(prefab, parent);
            inst.name = Path.GetFileNameWithoutExtension(fbxFileName) + "_Model";
            inst.transform.localPosition = Vector3.zero;
            inst.transform.localRotation = Quaternion.identity;
            inst.transform.localScale = Vector3.one * scaleFactor;

            foreach (var cam in inst.GetComponentsInChildren<Camera>(true)) Object.DestroyImmediate(cam);
            foreach (var al in inst.GetComponentsInChildren<AudioListener>(true)) Object.DestroyImmediate(al);
            foreach (var l in inst.GetComponentsInChildren<Light>(true)) Object.DestroyImmediate(l);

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

            // Ground feet cleanly at parent's Y = 0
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

            TryWireMechLodGroup(inst, fbxFileName);

            Debug.Log($"[MechKitbashBuilder] Instantiated Giant Jaeger '{fbxFileName}' (scale={scaleFactor:0.00}x, {totalTris} tris) on '{parent.name}'");
            return inst;
        }

        private static void TryWireMechLodGroup(GameObject inst, string fbxFileName)
        {
            if (inst == null || inst.GetComponent<LODGroup>() != null) return;

            string baseNoExt = Path.GetFileNameWithoutExtension(fbxFileName);
            string lod1Path = $"{MechModelsFolder}/{baseNoExt}_LOD1.fbx";
            string lod2Path = $"{MechModelsFolder}/{baseNoExt}_LOD2.fbx";
            var lod1Prefab = AssetDatabase.LoadAssetAtPath<GameObject>(lod1Path);
            var lod2Prefab = AssetDatabase.LoadAssetAtPath<GameObject>(lod2Path);
            if (lod1Prefab == null && lod2Prefab == null) return;

            // Drop any stale ungrouped LOD clones first, THEN snapshot the LOD0-only renderers (before new clones are attached).
            AltspaceQuestOptimizer.RemoveStaleLodClones(inst);
            var lod0Rends = inst.GetComponentsInChildren<Renderer>(true);
            if (lod0Rends.Length == 0) return;

            Material[] brandMats = lod0Rends[0].sharedMaterials;
            Renderer[] lod1Rends = null, lod2Rends = null;

            if (lod1Prefab != null)
            {
                var lod1Go = AttachMechLodChild(inst.transform, lod1Prefab, inst.name + "_LOD1", brandMats);
                if (lod1Go != null) lod1Rends = lod1Go.GetComponentsInChildren<Renderer>(true);
            }
            if (lod2Prefab != null)
            {
                var lod2Go = AttachMechLodChild(inst.transform, lod2Prefab, inst.name + "_LOD2", brandMats);
                if (lod2Go != null) lod2Rends = lod2Go.GetComponentsInChildren<Renderer>(true);
            }

            // Strict tiers: LOD0 = LOD0-only renderers; zero overlap with _LOD1/_LOD2; clones never left ungrouped.
            if (!AltspaceQuestOptimizer.ApplyStrictLodGroup(inst, lod0Rends, lod1Rends, lod2Rends))
            {
                AltspaceQuestOptimizer.RemoveStaleLodClones(inst);
            }
        }

        private static GameObject AttachMechLodChild(Transform parent, GameObject prefab, string name, Material[] brandMats)
        {
            var child = (GameObject)PrefabUtility.InstantiatePrefab(prefab, parent);
            if (child == null) child = Object.Instantiate(prefab, parent);
            if (child == null) return null;

            child.name = name;
            child.transform.localPosition = Vector3.zero;
            child.transform.localRotation = Quaternion.identity;
            child.transform.localScale = Vector3.one;

            foreach (var cam in child.GetComponentsInChildren<Camera>(true)) Object.DestroyImmediate(cam);
            foreach (var al in child.GetComponentsInChildren<AudioListener>(true)) Object.DestroyImmediate(al);
            foreach (var l in child.GetComponentsInChildren<Light>(true)) Object.DestroyImmediate(l);
            foreach (var tr in child.GetComponentsInChildren<Transform>(true)) tr.gameObject.isStatic = false;
            foreach (var mr in child.GetComponentsInChildren<Renderer>(true))
            {
                mr.sharedMaterials = brandMats;
            }
            return child;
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
