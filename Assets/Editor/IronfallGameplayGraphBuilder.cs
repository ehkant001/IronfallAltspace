using System;
using System.IO;
using BS;
using BS.VisualScripting;
using Unity.VisualScripting;
using UnityEditor;
using UnityEngine;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Procedurally authors allow-listed Unity Visual Scripting ScriptGraphAsset files
    /// in Assets/Graphs/ for Ironfall Arena (SideQuest Creator SDK 4.0.50).
    /// Every node and member is verified against BS.SDKEditor.VsStubsAllowed.
    /// </summary>
    public static class IronfallGameplayGraphBuilder
    {
        public const string GraphsFolder = "Assets/Graphs";
        public const string PilotWeaponFirePath = "Assets/Graphs/PilotWeaponFire.asset";
        public const string TitanDriveAndFirePath = "Assets/Graphs/TitanDriveAndFire.asset";
        public const string MechDriveLightPath = "Assets/Graphs/MechDrive_Light.asset";
        public const string MechDriveMediumPath = "Assets/Graphs/MechDrive_Medium.asset";
        public const string MechDriveHeavyPath = "Assets/Graphs/MechDrive_Heavy.asset";
        public const string MechDriveSniperPath = "Assets/Graphs/MechDrive_Sniper.asset";
        public const string MechDriveSupportPath = "Assets/Graphs/MechDrive_Support.asset";
        public const string MechDriveTriArmPath = "Assets/Graphs/MechDrive_TriArm.asset";
        public const string MechConsoleFirePath = "Assets/Graphs/MechConsoleFire.asset";
        public const string MechConsoleOrdnancePath = "Assets/Graphs/MechConsoleOrdnance.asset";
        public const string MechConsoleCorePath = "Assets/Graphs/MechConsoleCore.asset";
        public const string MechConsoleBoostPath = "Assets/Graphs/MechConsoleBoost.asset";
        public const string MechConsoleEjectPath = "Assets/Graphs/MechConsoleEject.asset";
        public const string PilotJumpPadPath = "Assets/Graphs/PilotJumpPad.asset";
        public const string GauntletGateTriggerPath = "Assets/Graphs/GauntletGateTrigger.asset";

        [MenuItem("Ironfall Altspace/Build Gameplay Visual Scripting Graphs")]
        public static void BuildAllGraphs()
        {
            EnsureFolder(GraphsFolder);

            BuildPilotWeaponFireGraph();
            BuildTitanDriveAndFireGraph(TitanDriveAndFirePath, "TitanDriveAndFire", 17.0f, 75f, "titan_cannon");
            BuildTitanDriveAndFireGraph(MechDriveLightPath, "MechDrive_Light", 22.0f, 95f, "mech_light");
            BuildTitanDriveAndFireGraph(MechDriveMediumPath, "MechDrive_Medium", 17.0f, 75f, "mech_medium");
            BuildTitanDriveAndFireGraph(MechDriveHeavyPath, "MechDrive_Heavy", 13.0f, 55f, "mech_heavy");
            BuildTitanDriveAndFireGraph(MechDriveSniperPath, "MechDrive_Sniper", 19.0f, 88f, "mech_sniper");
            BuildTitanDriveAndFireGraph(MechDriveSupportPath, "MechDrive_Support", 15.0f, 68f, "mech_support");
            BuildTitanDriveAndFireGraph(MechDriveTriArmPath, "MechDrive_TriArm", 18.5f, 90f, "mech_triarm");
            BuildMechConsoleFireGraph();
            BuildMechConsoleOrdnanceGraph();
            BuildMechConsoleCoreGraph();
            BuildMechConsoleBoostGraph();
            BuildMechConsoleEjectGraph();
            BuildPilotJumpPadGraph();
            BuildGauntletGateTriggerGraph();

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[IronfallGameplayGraphBuilder] Built all 15 allow-listed Visual Scripting graphs in Assets/Graphs/.");
        }

        public static ScriptGraphAsset LoadGraph(string assetPath)
        {
            return AssetDatabase.LoadAssetAtPath<ScriptGraphAsset>(assetPath);
        }

        // ---------------------------------------------------------------------
        // 1. PilotWeaponFire.asset
        //    OnGunTrigger -> AudioSource.Play -> Physics.Raycast -> InjectJS(window.__IRONFALL__.onShot(...))
        // ---------------------------------------------------------------------
        private static void BuildPilotWeaponFireGraph()
        {
            var asset = CreateOrResetGraph(PilotWeaponFirePath, "PilotWeaponFire");
            var g = asset.graph;

            var onGunTrigger = Add(g, new OnGunTrigger(), new Vector2(0, 0));
            var selfUnit = Add(g, new This(), new Vector2(-220, 220));

            // AudioSource.Play()
            var getAudio = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(220, 120));
            var audioTypeLit = Add(g, new Literal(typeof(Type), typeof(AudioSource)), new Vector2(0, 220));
            var playAudio = Add(g, new InvokeMember(new Member(typeof(AudioSource), "Play", Type.EmptyTypes)), new Vector2(460, 0));

            // Transform origin & forward
            var getTransform = Add(g, new GetMember(new Member(typeof(GameObject), "transform")), new Vector2(0, 360));
            var getOrigin = Add(g, new GetMember(new Member(typeof(Transform), "position")), new Vector2(220, 340));
            var getForward = Add(g, new GetMember(new Member(typeof(Transform), "forward")), new Vector2(220, 440));
            var maxDistLit = Add(g, new Literal(typeof(float), 120f), new Vector2(460, 460));

            // Physics.Raycast(Vector3 origin, Vector3 direction, out RaycastHit hitInfo, float maxDistance)
            var raycastMember = new Member(
                typeof(Physics),
                "Raycast",
                new[] { typeof(Vector3), typeof(Vector3), typeof(RaycastHit).MakeByRefType(), typeof(float) }
            );
            var raycast = Add(g, new InvokeMember(raycastMember), new Vector2(720, 0));
            var branchHit = Add(g, new If(), new Vector2(980, 0));

            // Object variables: weaponKind (string), isAntiTitan (string "true"/"false")
            var getWeaponKind = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(740, 560));
            var litWeaponKindName = Add(g, new Literal(typeof(string), "weaponKind"), new Vector2(520, 560));
            var getAntiTitan = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(740, 680));
            var litAntiTitanName = Add(g, new Literal(typeof(string), "isAntiTitan"), new Vector2(520, 680));

            // --- HIT BRANCH ---
            var getHitPoint = Add(g, new GetMember(new Member(typeof(RaycastHit), "point")), new Vector2(1020, 220));
            var getHitCollider = Add(g, new GetMember(new Member(typeof(RaycastHit), "collider")), new Vector2(1020, 360));
            var getHitName = Add(g, new GetMember(new Member(typeof(Collider), "name")), new Vector2(1240, 360));

            var hitCoords = WirePointToCmString(g, getHitPoint.value, new Vector2(1260, 140));
            var hitJs = WireOnShotJsFormat(g, getWeaponKind.value, getHitName.value, hitCoords, getAntiTitan.value, new Vector2(1760, 140));
            var injectHit = Add(g, new InjectJS(), new Vector2(2040, -60));
            var emptyReturnHit = Add(g, new Literal(typeof(string), ""), new Vector2(1840, 40));

            // --- MISS BRANCH ---
            var missDistLit = Add(g, new Literal(typeof(float), 45f), new Vector2(980, 520));
            var mulForward = Add(g, new GenericMultiply(), new Vector2(1140, 500));
            var missPoint = Add(g, new Vector3Sum(), new Vector2(1300, 480));
            var emptyHitName = Add(g, new Literal(typeof(string), ""), new Vector2(1300, 620));

            var missCoords = WirePointToCmString(g, missPoint.sum, new Vector2(1480, 480));
            var missJs = WireOnShotJsFormat(g, getWeaponKind.value, emptyHitName.output, missCoords, getAntiTitan.value, new Vector2(1760, 480));
            var injectMiss = Add(g, new InjectJS(), new Vector2(2040, 260));
            var emptyReturnMiss = Add(g, new Literal(typeof(string), ""), new Vector2(1840, 360));

            // Control wiring
            ConnectControl(g, onGunTrigger.trigger, getAudio.enter);
            ConnectControl(g, getAudio.exit, playAudio.enter);
            ConnectControl(g, playAudio.exit, raycast.enter);
            ConnectControl(g, raycast.exit, branchHit.enter);
            ConnectControl(g, branchHit.ifTrue, injectHit.inputTrigger);
            ConnectControl(g, branchHit.ifFalse, injectMiss.inputTrigger);

            // Value wiring
            ConnectValue(g, selfUnit.self, getAudio.target);
            ConnectValue(g, audioTypeLit.output, getAudio.inputParameters[0]);
            ConnectValue(g, getAudio.result, playAudio.target);

            ConnectValue(g, selfUnit.self, getTransform.target);
            ConnectValue(g, getTransform.value, getOrigin.target);
            ConnectValue(g, getTransform.value, getForward.target);

            ConnectValue(g, getOrigin.value, raycast.inputParameters[0]);
            ConnectValue(g, getForward.value, raycast.inputParameters[1]);
            ConnectValue(g, maxDistLit.output, raycast.inputParameters[3]); // maxDistance (param index 3; index 2 is out hitInfo)
            ConnectValue(g, raycast.result, branchHit.condition);

            ConnectValue(g, litWeaponKindName.output, getWeaponKind.name);
            ConnectValue(g, selfUnit.self, getWeaponKind.@object);
            ConnectValue(g, litAntiTitanName.output, getAntiTitan.name);
            ConnectValue(g, selfUnit.self, getAntiTitan.@object);

            // Hit branch value wiring (RaycastHit out parameter is outputParameters[2])
            ConnectValue(g, raycast.outputParameters[2], getHitPoint.target);
            ConnectValue(g, raycast.outputParameters[2], getHitCollider.target);
            ConnectValue(g, getHitCollider.value, getHitName.target);

            ConnectValue(g, hitJs, injectHit.jsCode);
            ConnectValue(g, emptyReturnHit.output, injectHit.returnId);

            // Miss branch value wiring
            ConnectValue(g, getForward.value, mulForward.a);
            ConnectValue(g, missDistLit.output, mulForward.b);
            ConnectValue(g, getOrigin.value, missPoint.multiInputs[0]);
            ConnectValue(g, mulForward.product, missPoint.multiInputs[1]);

            ConnectValue(g, missJs, injectMiss.jsCode);
            ConnectValue(g, emptyReturnMiss.output, injectMiss.returnId);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 2. TitanDriveAndFire.asset
        //    - OnControllerAxisUpdate: stores moveY (left stick) / turnX (right stick) while seated
        //    - FixedUpdate: drives Titan Rigidbody forward & rotates yaw while seated
        //    - OnControllerButtonPressed: fires Titan mounted autocannon (raycast + audio + InjectJS)
        // ---------------------------------------------------------------------
        private static void BuildTitanDriveAndFireGraph(string assetPath, string title, float defaultMoveSpeed, float defaultTurnSpeed, string weaponKindStr)
        {
            var asset = CreateOrResetGraph(assetPath, title);
            var g = asset.graph;

            var selfUnit = Add(g, new This(), new Vector2(-320, 0));
            var seatTypeLit = Add(g, new Literal(typeof(Type), typeof(BSSeat)), new Vector2(-320, 120));

            // ---- FLOW A: OnControllerAxisUpdate (store stick axes while local player is seated) ----
            var onAxis = Add(g, new OnControllerAxisUpdate(), new Vector2(0, -420));
            var getSeatA = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponentInChildren", new[] { typeof(Type) })), new Vector2(220, -420));
            var isSeatedA = Add(g, new GetMember(new Member(typeof(BSSeat), "IsOccupiedByLocalPlayer")), new Vector2(460, -340));
            var ifSeatedA = Add(g, new If(), new Vector2(680, -420));

            var leftHandLit = Add(g, new Literal(typeof(int), 0), new Vector2(680, -240));
            var isLeftStick = Add(g, new Equal(), new Vector2(880, -280));
            var ifLeftStick = Add(g, new If(), new Vector2(1060, -420));

            // Take BSSyncedObject ownership while local pilot is driving
            var syncedTypeLit = Add(g, new Literal(typeof(Type), typeof(BSSyncedObject)), new Vector2(680, -560));
            var getSyncedA = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(860, -540));
            var takeOwnA = Add(g, new InvokeMember(new Member(typeof(BSSyncedObject), "_TakeOwnership", Type.EmptyTypes)), new Vector2(1060, -540));

            var setMoveY = Add(g, new SetVariable { kind = VariableKind.Object }, new Vector2(1300, -480));
            var litMoveYName = Add(g, new Literal(typeof(string), "moveY"), new Vector2(1080, -520));

            var setTurnX = Add(g, new SetVariable { kind = VariableKind.Object }, new Vector2(1300, -320));
            var litTurnXName = Add(g, new Literal(typeof(string), "turnX"), new Vector2(1080, -220));

            ConnectControl(g, onAxis.trigger, getSeatA.enter);
            ConnectControl(g, getSeatA.exit, ifSeatedA.enter);
            ConnectControl(g, ifSeatedA.ifTrue, getSyncedA.enter);
            ConnectControl(g, getSyncedA.exit, takeOwnA.enter);
            ConnectControl(g, takeOwnA.exit, ifLeftStick.enter);
            ConnectControl(g, ifLeftStick.ifTrue, setMoveY.assign);
            ConnectControl(g, ifLeftStick.ifFalse, setTurnX.assign);

            ConnectValue(g, selfUnit.self, getSyncedA.target);
            ConnectValue(g, syncedTypeLit.output, getSyncedA.inputParameters[0]);
            ConnectValue(g, getSyncedA.result, takeOwnA.target);

            ConnectValue(g, selfUnit.self, getSeatA.target);
            ConnectValue(g, seatTypeLit.output, getSeatA.inputParameters[0]);
            ConnectValue(g, getSeatA.result, isSeatedA.target);
            ConnectValue(g, isSeatedA.value, ifSeatedA.condition);

            ConnectValue(g, onAxis.handSide, isLeftStick.a);
            ConnectValue(g, leftHandLit.output, isLeftStick.b);
            ConnectValue(g, isLeftStick.comparison, ifLeftStick.condition);

            ConnectValue(g, litMoveYName.output, setMoveY.name);
            ConnectValue(g, selfUnit.self, setMoveY.@object);
            ConnectValue(g, onAxis.yAxis, setMoveY.input);

            ConnectValue(g, litTurnXName.output, setTurnX.name);
            ConnectValue(g, selfUnit.self, setTurnX.@object);
            ConnectValue(g, onAxis.xAxis, setTurnX.input);

            // ---- FLOW B: FixedUpdate (apply forward thrust + yaw turn while seated) ----
            var onFixed = Add(g, new FixedUpdate(), new Vector2(0, 60));
            var getSeatB = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponentInChildren", new[] { typeof(Type) })), new Vector2(220, 60));
            var isSeatedB = Add(g, new GetMember(new Member(typeof(BSSeat), "IsOccupiedByLocalPlayer")), new Vector2(460, 140));
            var ifSeatedB = Add(g, new If(), new Vector2(680, 60));

            var getRb = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(900, 60));
            var rbTypeLit = Add(g, new Literal(typeof(Type), typeof(Rigidbody)), new Vector2(680, 200));

            var getTransformB = Add(g, new GetMember(new Member(typeof(GameObject), "transform")), new Vector2(900, 220));
            var getForwardB = Add(g, new GetMember(new Member(typeof(Transform), "forward")), new Vector2(1120, 220));

            var getMoveY = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(900, 320));
            var litMoveYRead = Add(g, new Literal(typeof(string), "moveY"), new Vector2(700, 320));
            var getMoveSpeed = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(900, 420));
            var litMoveSpeedName = Add(g, new Literal(typeof(string), "moveSpeed"), new Vector2(700, 420));

            var mulSpeed = Add(g, new GenericMultiply(), new Vector2(1140, 360));
            var forceScaleLit = Add(g, new Literal(typeof(float), 1600f), new Vector2(1140, 460));
            var mulForceMag = Add(g, new GenericMultiply(), new Vector2(1320, 380));
            var forceVec = Add(g, new GenericMultiply(), new Vector2(1500, 300));

            var addForce = Add(g, new InvokeMember(new Member(typeof(Rigidbody), "AddForce", new[] { typeof(Vector3) })), new Vector2(1700, 60));

            // Yaw rotation: transform.Rotate(0f, turnX * turnSpeed * 0.02f, 0f)
            var getTurnX = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(1140, 560));
            var litTurnXRead = Add(g, new Literal(typeof(string), "turnX"), new Vector2(940, 560));
            var getTurnSpeed = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(1140, 660));
            var litTurnSpeedName = Add(g, new Literal(typeof(string), "turnSpeed"), new Vector2(940, 660));
            var dtLit = Add(g, new Literal(typeof(float), 0.02f), new Vector2(1340, 700));
            var mulTurn1 = Add(g, new GenericMultiply(), new Vector2(1360, 580));
            var mulTurn2 = Add(g, new GenericMultiply(), new Vector2(1540, 600));
            var zeroLit = Add(g, new Literal(typeof(float), 0f), new Vector2(1720, 520));
            var rotateYaw = Add(g, new InvokeMember(new Member(typeof(Transform), "Rotate", new[] { typeof(float), typeof(float), typeof(float) })), new Vector2(1940, 60));

            // v13 Bipedal Stomp Audio Modulation: read object variable 'stompSource' (100% allow-listed!) and scale volume from |moveY| * 0.85f
            var litStompVar = Add(g, new Literal(typeof(string), "stompSource"), new Vector2(1940, 260));
            var getStompSrc = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(2160, 240));
            var absMoveY = Add(g, new InvokeMember(new Member(typeof(Mathf), "Abs", new[] { typeof(float) })), new Vector2(2160, 60));
            var stompGainLit = Add(g, new Literal(typeof(float), 0.85f), new Vector2(2360, 380));
            var mulStompVol = Add(g, new GenericMultiply(), new Vector2(2560, 320));
            var setStompVol = Add(g, new SetMember(new Member(typeof(AudioSource), "volume")), new Vector2(2800, 60));

            ConnectControl(g, onFixed.trigger, getSeatB.enter);
            ConnectControl(g, getSeatB.exit, ifSeatedB.enter);
            ConnectControl(g, ifSeatedB.ifTrue, getRb.enter);
            ConnectControl(g, getRb.exit, addForce.enter);
            ConnectControl(g, addForce.exit, rotateYaw.enter);
            ConnectControl(g, rotateYaw.exit, absMoveY.enter);
            ConnectControl(g, absMoveY.exit, setStompVol.assign);

            ConnectValue(g, litStompVar.output, getStompSrc.name);
            ConnectValue(g, selfUnit.self, getStompSrc.@object);
            ConnectValue(g, getMoveY.value, absMoveY.inputParameters[0]);
            ConnectValue(g, absMoveY.result, mulStompVol.a);
            ConnectValue(g, stompGainLit.output, mulStompVol.b);
            ConnectValue(g, getStompSrc.value, setStompVol.target);
            ConnectValue(g, mulStompVol.product, setStompVol.input);

            ConnectValue(g, selfUnit.self, getSeatB.target);
            ConnectValue(g, seatTypeLit.output, getSeatB.inputParameters[0]);
            ConnectValue(g, getSeatB.result, isSeatedB.target);
            ConnectValue(g, isSeatedB.value, ifSeatedB.condition);

            ConnectValue(g, selfUnit.self, getRb.target);
            ConnectValue(g, rbTypeLit.output, getRb.inputParameters[0]);
            ConnectValue(g, selfUnit.self, getTransformB.target);
            ConnectValue(g, getTransformB.value, getForwardB.target);

            ConnectValue(g, litMoveYRead.output, getMoveY.name);
            ConnectValue(g, selfUnit.self, getMoveY.@object);
            ConnectValue(g, litMoveSpeedName.output, getMoveSpeed.name);
            ConnectValue(g, selfUnit.self, getMoveSpeed.@object);

            ConnectValue(g, getMoveY.value, mulSpeed.a);
            ConnectValue(g, getMoveSpeed.value, mulSpeed.b);
            ConnectValue(g, mulSpeed.product, mulForceMag.a);
            ConnectValue(g, forceScaleLit.output, mulForceMag.b);
            ConnectValue(g, getForwardB.value, forceVec.a);
            ConnectValue(g, mulForceMag.product, forceVec.b);

            ConnectValue(g, getRb.result, addForce.target);
            ConnectValue(g, forceVec.product, addForce.inputParameters[0]);

            ConnectValue(g, litTurnXRead.output, getTurnX.name);
            ConnectValue(g, selfUnit.self, getTurnX.@object);
            ConnectValue(g, litTurnSpeedName.output, getTurnSpeed.name);
            ConnectValue(g, selfUnit.self, getTurnSpeed.@object);

            ConnectValue(g, getTurnX.value, mulTurn1.a);
            ConnectValue(g, getTurnSpeed.value, mulTurn1.b);
            ConnectValue(g, mulTurn1.product, mulTurn2.a);
            ConnectValue(g, dtLit.output, mulTurn2.b);

            ConnectValue(g, getTransformB.value, rotateYaw.target);
            ConnectValue(g, zeroLit.output, rotateYaw.inputParameters[0]);
            ConnectValue(g, mulTurn2.product, rotateYaw.inputParameters[1]);
            ConnectValue(g, zeroLit.output, rotateYaw.inputParameters[2]);

            // ---- FLOW C: OnControllerButtonPressed (fire Titan mounted autocannon while seated) ----
            var onBtn = Add(g, new OnControllerButtonPressed(), new Vector2(0, 920));
            var getSeatC = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponentInChildren", new[] { typeof(Type) })), new Vector2(220, 920));
            var isSeatedC = Add(g, new GetMember(new Member(typeof(BSSeat), "IsOccupiedByLocalPlayer")), new Vector2(460, 1000));
            var ifSeatedC = Add(g, new If(), new Vector2(680, 920));

            var getAudioC = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(900, 920));
            var audioTypeLitC = Add(g, new Literal(typeof(Type), typeof(AudioSource)), new Vector2(680, 1060));
            var playAudioC = Add(g, new InvokeMember(new Member(typeof(AudioSource), "Play", Type.EmptyTypes)), new Vector2(1140, 920));

            var getTransformC = Add(g, new GetMember(new Member(typeof(GameObject), "transform")), new Vector2(900, 1140));
            var getPosC = Add(g, new GetMember(new Member(typeof(Transform), "position")), new Vector2(1120, 1120));
            var getFwdC = Add(g, new GetMember(new Member(typeof(Transform), "forward")), new Vector2(1120, 1220));
            var offsetLitC = Add(g, new Literal(typeof(Vector3), new Vector3(0f, 15.0f, 0f)), new Vector2(1120, 1320));
            var cannonOrigin = Add(g, new Vector3Sum(), new Vector2(1340, 1160));
            var maxDistLitC = Add(g, new Literal(typeof(float), 260f), new Vector2(1340, 1280));

            var raycastMemberC = new Member(
                typeof(Physics),
                "Raycast",
                new[] { typeof(Vector3), typeof(Vector3), typeof(RaycastHit).MakeByRefType(), typeof(float) }
            );
            var raycastC = Add(g, new InvokeMember(raycastMemberC), new Vector2(1540, 920));
            var branchHitC = Add(g, new If(), new Vector2(1780, 920));

            var litTitanCannon = Add(g, new Literal(typeof(string), weaponKindStr), new Vector2(1560, 1380));
            var litTrueStr = Add(g, new Literal(typeof(string), "true"), new Vector2(1560, 1460));

            var getHitPtC = Add(g, new GetMember(new Member(typeof(RaycastHit), "point")), new Vector2(1820, 1100));
            var getHitColC = Add(g, new GetMember(new Member(typeof(RaycastHit), "collider")), new Vector2(1820, 1220));
            var getHitNameC = Add(g, new GetMember(new Member(typeof(Collider), "name")), new Vector2(2040, 1220));

            var hitCoordsC = WirePointToCmString(g, getHitPtC.value, new Vector2(2060, 1020));
            var hitJsC = WireOnShotJsFormat(g, litTitanCannon.output, getHitNameC.value, hitCoordsC, litTrueStr.output, new Vector2(2540, 1020));
            var injectHitC = Add(g, new InjectJS(), new Vector2(2820, 880));
            var emptyRetHitC = Add(g, new Literal(typeof(string), ""), new Vector2(2620, 960));

            var missDistLitC = Add(g, new Literal(typeof(float), 140f), new Vector2(1820, 1360));
            var mulFwdC = Add(g, new GenericMultiply(), new Vector2(2000, 1340));
            var missPtC = Add(g, new Vector3Sum(), new Vector2(2160, 1340));
            var emptyHitNameC = Add(g, new Literal(typeof(string), ""), new Vector2(2160, 1460));

            var missCoordsC = WirePointToCmString(g, missPtC.sum, new Vector2(2320, 1340));
            var missJsC = WireOnShotJsFormat(g, litTitanCannon.output, emptyHitNameC.output, missCoordsC, litTrueStr.output, new Vector2(2540, 1340));
            var injectMissC = Add(g, new InjectJS(), new Vector2(2820, 1140));
            var emptyRetMissC = Add(g, new Literal(typeof(string), ""), new Vector2(2620, 1220));

            ConnectControl(g, onBtn.trigger, getSeatC.enter);
            ConnectControl(g, getSeatC.exit, ifSeatedC.enter);
            ConnectControl(g, ifSeatedC.ifTrue, getAudioC.enter);
            ConnectControl(g, getAudioC.exit, playAudioC.enter);
            ConnectControl(g, playAudioC.exit, raycastC.enter);
            ConnectControl(g, raycastC.exit, branchHitC.enter);
            ConnectControl(g, branchHitC.ifTrue, injectHitC.inputTrigger);
            ConnectControl(g, branchHitC.ifFalse, injectMissC.inputTrigger);

            ConnectValue(g, selfUnit.self, getSeatC.target);
            ConnectValue(g, seatTypeLit.output, getSeatC.inputParameters[0]);
            ConnectValue(g, getSeatC.result, isSeatedC.target);
            ConnectValue(g, isSeatedC.value, ifSeatedC.condition);

            ConnectValue(g, selfUnit.self, getAudioC.target);
            ConnectValue(g, audioTypeLitC.output, getAudioC.inputParameters[0]);
            ConnectValue(g, getAudioC.result, playAudioC.target);

            ConnectValue(g, selfUnit.self, getTransformC.target);
            ConnectValue(g, getTransformC.value, getPosC.target);
            ConnectValue(g, getTransformC.value, getFwdC.target);
            ConnectValue(g, getPosC.value, cannonOrigin.multiInputs[0]);
            ConnectValue(g, offsetLitC.output, cannonOrigin.multiInputs[1]);

            ConnectValue(g, cannonOrigin.sum, raycastC.inputParameters[0]);
            ConnectValue(g, getFwdC.value, raycastC.inputParameters[1]);
            ConnectValue(g, maxDistLitC.output, raycastC.inputParameters[3]);
            ConnectValue(g, raycastC.result, branchHitC.condition);

            ConnectValue(g, raycastC.outputParameters[2], getHitPtC.target);
            ConnectValue(g, raycastC.outputParameters[2], getHitColC.target);
            ConnectValue(g, getHitColC.value, getHitNameC.target);

            ConnectValue(g, hitJsC, injectHitC.jsCode);
            ConnectValue(g, emptyRetHitC.output, injectHitC.returnId);

            ConnectValue(g, getFwdC.value, mulFwdC.a);
            ConnectValue(g, missDistLitC.output, mulFwdC.b);
            ConnectValue(g, cannonOrigin.sum, missPtC.multiInputs[0]);
            ConnectValue(g, mulFwdC.product, missPtC.multiInputs[1]);

            ConnectValue(g, missJsC, injectMissC.jsCode);
            ConnectValue(g, emptyRetMissC.output, injectMissC.returnId);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 3. MechConsoleFire.asset (OnClick on in-cockpit [ FIRE CANNON ] button)
        //    Finds parent Mech AudioSource & Rigidbody -> plays cannon -> raycasts -> InjectJS(onShot)
        // ---------------------------------------------------------------------
        private static void BuildMechConsoleFireGraph()
        {
            var asset = CreateOrResetGraph(MechConsoleFirePath, "MechConsoleFire");
            var g = asset.graph;

            var onClick = Add(g, new OnClick(), new Vector2(0, 0));
            var selfUnit = Add(g, new This(), new Vector2(-240, 140));

            var rbTypeLit = Add(g, new Literal(typeof(Type), typeof(Rigidbody)), new Vector2(-240, 260));
            var getParentRb = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponentInParent", new[] { typeof(Type) })), new Vector2(220, 0));
            var getMechGo = Add(g, new GetMember(new Member(typeof(Component), "gameObject")), new Vector2(460, 120));

            var audioTypeLit = Add(g, new Literal(typeof(Type), typeof(AudioSource)), new Vector2(460, 240));
            var getAudio = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(680, 0));
            var playAudio = Add(g, new InvokeMember(new Member(typeof(AudioSource), "Play", Type.EmptyTypes)), new Vector2(920, 0));

            var getTransform = Add(g, new GetMember(new Member(typeof(GameObject), "transform")), new Vector2(680, 320));
            var getPos = Add(g, new GetMember(new Member(typeof(Transform), "position")), new Vector2(900, 280));
            var getFwd = Add(g, new GetMember(new Member(typeof(Transform), "forward")), new Vector2(900, 380));
            var offsetLit = Add(g, new Literal(typeof(Vector3), new Vector3(0f, 15.0f, 0f)), new Vector2(900, 480));
            var cannonOrigin = Add(g, new Vector3Sum(), new Vector2(1140, 320));
            var maxDistLit = Add(g, new Literal(typeof(float), 260f), new Vector2(1140, 440));

            var raycastMember = new Member(
                typeof(Physics),
                "Raycast",
                new[] { typeof(Vector3), typeof(Vector3), typeof(RaycastHit).MakeByRefType(), typeof(float) }
            );
            var raycast = Add(g, new InvokeMember(raycastMember), new Vector2(1340, 0));
            var branchHit = Add(g, new If(), new Vector2(1580, 0));

            var litWeapon = Add(g, new Literal(typeof(string), "titan_cannon"), new Vector2(1360, 560));
            var litTrueStr = Add(g, new Literal(typeof(string), "true"), new Vector2(1360, 640));

            var getHitPt = Add(g, new GetMember(new Member(typeof(RaycastHit), "point")), new Vector2(1620, 200));
            var getHitCol = Add(g, new GetMember(new Member(typeof(RaycastHit), "collider")), new Vector2(1620, 320));
            var getHitName = Add(g, new GetMember(new Member(typeof(Collider), "name")), new Vector2(1840, 320));
            var hitCoords = WirePointToCmString(g, getHitPt.value, new Vector2(1860, 120));
            var hitJs = WireOnShotJsFormat(g, litWeapon.output, getHitName.value, hitCoords, litTrueStr.output, new Vector2(2340, 120));
            var injectHit = Add(g, new InjectJS(), new Vector2(2620, -40));
            var emptyRetHit = Add(g, new Literal(typeof(string), ""), new Vector2(2420, 40));

            var missDistLit = Add(g, new Literal(typeof(float), 140f), new Vector2(1620, 460));
            var mulFwd = Add(g, new GenericMultiply(), new Vector2(1800, 440));
            var missPt = Add(g, new Vector3Sum(), new Vector2(1960, 440));
            var emptyHitName = Add(g, new Literal(typeof(string), ""), new Vector2(1960, 560));
            var missCoords = WirePointToCmString(g, missPt.sum, new Vector2(2120, 440));
            var missJs = WireOnShotJsFormat(g, litWeapon.output, emptyHitName.output, missCoords, litTrueStr.output, new Vector2(2340, 440));
            var injectMiss = Add(g, new InjectJS(), new Vector2(2620, 240));
            var emptyRetMiss = Add(g, new Literal(typeof(string), ""), new Vector2(2420, 320));

            ConnectControl(g, onClick.trigger, getParentRb.enter);
            ConnectControl(g, getParentRb.exit, getAudio.enter);
            ConnectControl(g, getAudio.exit, playAudio.enter);
            ConnectControl(g, playAudio.exit, raycast.enter);
            ConnectControl(g, raycast.exit, branchHit.enter);
            ConnectControl(g, branchHit.ifTrue, injectHit.inputTrigger);
            ConnectControl(g, branchHit.ifFalse, injectMiss.inputTrigger);

            ConnectValue(g, selfUnit.self, getParentRb.target);
            ConnectValue(g, rbTypeLit.output, getParentRb.inputParameters[0]);
            ConnectValue(g, getParentRb.result, getMechGo.target);

            ConnectValue(g, getMechGo.value, getAudio.target);
            ConnectValue(g, audioTypeLit.output, getAudio.inputParameters[0]);
            ConnectValue(g, getAudio.result, playAudio.target);

            ConnectValue(g, getMechGo.value, getTransform.target);
            ConnectValue(g, getTransform.value, getPos.target);
            ConnectValue(g, getTransform.value, getFwd.target);
            ConnectValue(g, getPos.value, cannonOrigin.multiInputs[0]);
            ConnectValue(g, offsetLit.output, cannonOrigin.multiInputs[1]);

            ConnectValue(g, cannonOrigin.sum, raycast.inputParameters[0]);
            ConnectValue(g, getFwd.value, raycast.inputParameters[1]);
            ConnectValue(g, maxDistLit.output, raycast.inputParameters[3]);
            ConnectValue(g, raycast.result, branchHit.condition);

            ConnectValue(g, raycast.outputParameters[2], getHitPt.target);
            ConnectValue(g, raycast.outputParameters[2], getHitCol.target);
            ConnectValue(g, getHitCol.value, getHitName.target);

            ConnectValue(g, hitJs, injectHit.jsCode);
            ConnectValue(g, emptyRetHit.output, injectHit.returnId);

            ConnectValue(g, getFwd.value, mulFwd.a);
            ConnectValue(g, missDistLit.output, mulFwd.b);
            ConnectValue(g, cannonOrigin.sum, missPt.multiInputs[0]);
            ConnectValue(g, mulFwd.product, missPt.multiInputs[1]);

            ConnectValue(g, missJs, injectMiss.jsCode);
            ConnectValue(g, emptyRetMiss.output, injectMiss.returnId);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 3b. MechConsoleOrdnance.asset (OnClick on in-cockpit [ ORDNANCE ] button)
        //     Plays ordnance audio clip on button + InjectJS(window.__IRONFALL__.onConsoleAction(weight,'ordnance'))
        // ---------------------------------------------------------------------
        private static void BuildMechConsoleOrdnanceGraph()
        {
            var asset = CreateOrResetGraph(MechConsoleOrdnancePath, "MechConsoleOrdnance");
            var g = asset.graph;

            var onClick = Add(g, new OnClick(), new Vector2(0, 0));
            var selfUnit = Add(g, new This(), new Vector2(-240, 140));

            var audioTypeLit = Add(g, new Literal(typeof(Type), typeof(AudioSource)), new Vector2(-240, 260));
            var getAudio = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(220, 0));
            var playAudio = Add(g, new InvokeMember(new Member(typeof(AudioSource), "Play", Type.EmptyTypes)), new Vector2(460, 0));

            var litVarName = Add(g, new Literal(typeof(string), "weightClass"), new Vector2(220, 240));
            var getWeight = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(460, 240));
            var litFmt = Add(g, new Literal(typeof(string), "window.__IRONFALL__&&window.__IRONFALL__.onConsoleAction('{0}','ordnance')"), new Vector2(460, 140));
            var fmtJs = Add(g, new InvokeMember(new Member(typeof(string), "Format", new[] { typeof(string), typeof(object) })), new Vector2(720, 0));
            var inject = Add(g, new InjectJS(), new Vector2(980, 0));
            var emptyRet = Add(g, new Literal(typeof(string), ""), new Vector2(760, 140));

            ConnectControl(g, onClick.trigger, getAudio.enter);
            ConnectControl(g, getAudio.exit, playAudio.enter);
            ConnectControl(g, playAudio.exit, fmtJs.enter);
            ConnectControl(g, fmtJs.exit, inject.inputTrigger);

            ConnectValue(g, selfUnit.self, getAudio.target);
            ConnectValue(g, audioTypeLit.output, getAudio.inputParameters[0]);
            ConnectValue(g, getAudio.result, playAudio.target);

            ConnectValue(g, litVarName.output, getWeight.name);
            ConnectValue(g, selfUnit.self, getWeight.@object);
            ConnectValue(g, litFmt.output, fmtJs.inputParameters[0]);
            ConnectValue(g, getWeight.value, fmtJs.inputParameters[1]);
            ConnectValue(g, fmtJs.result, inject.jsCode);
            ConnectValue(g, emptyRet.output, inject.returnId);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 3c. MechConsoleCore.asset (OnClick on in-cockpit [ REACTOR CORE ] ultimate button)
        //     Plays core_ultimate.wav + InjectJS(window.__IRONFALL__.onConsoleAction(weight,'core'))
        // ---------------------------------------------------------------------
        private static void BuildMechConsoleCoreGraph()
        {
            var asset = CreateOrResetGraph(MechConsoleCorePath, "MechConsoleCore");
            var g = asset.graph;

            var onClick = Add(g, new OnClick(), new Vector2(0, 0));
            var selfUnit = Add(g, new This(), new Vector2(-240, 140));

            var audioTypeLit = Add(g, new Literal(typeof(Type), typeof(AudioSource)), new Vector2(-240, 260));
            var getAudio = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(220, 0));
            var playAudio = Add(g, new InvokeMember(new Member(typeof(AudioSource), "Play", Type.EmptyTypes)), new Vector2(460, 0));

            var litVarName = Add(g, new Literal(typeof(string), "weightClass"), new Vector2(220, 240));
            var getWeight = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(460, 240));
            var litFmt = Add(g, new Literal(typeof(string), "window.__IRONFALL__&&window.__IRONFALL__.onConsoleAction('{0}','core')"), new Vector2(460, 140));
            var fmtJs = Add(g, new InvokeMember(new Member(typeof(string), "Format", new[] { typeof(string), typeof(object) })), new Vector2(720, 0));
            var inject = Add(g, new InjectJS(), new Vector2(980, 0));
            var emptyRet = Add(g, new Literal(typeof(string), ""), new Vector2(760, 140));

            ConnectControl(g, onClick.trigger, getAudio.enter);
            ConnectControl(g, getAudio.exit, playAudio.enter);
            ConnectControl(g, playAudio.exit, fmtJs.enter);
            ConnectControl(g, fmtJs.exit, inject.inputTrigger);

            ConnectValue(g, selfUnit.self, getAudio.target);
            ConnectValue(g, audioTypeLit.output, getAudio.inputParameters[0]);
            ConnectValue(g, getAudio.result, playAudio.target);

            ConnectValue(g, litVarName.output, getWeight.name);
            ConnectValue(g, selfUnit.self, getWeight.@object);
            ConnectValue(g, litFmt.output, fmtJs.inputParameters[0]);
            ConnectValue(g, getWeight.value, fmtJs.inputParameters[1]);
            ConnectValue(g, fmtJs.result, inject.jsCode);
            ConnectValue(g, emptyRet.output, inject.returnId);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 4. MechConsoleBoost.asset (OnClick on in-cockpit [ THRUST DASH ] button)
        //    Plays dash thruster roar + takes BSSyncedObject ownership + applies forward surge!
        // ---------------------------------------------------------------------
        private static void BuildMechConsoleBoostGraph()
        {
            var asset = CreateOrResetGraph(MechConsoleBoostPath, "MechConsoleBoost");
            var g = asset.graph;

            var onClick = Add(g, new OnClick(), new Vector2(0, 0));
            var selfUnit = Add(g, new This(), new Vector2(-240, 140));

            var audioTypeLit = Add(g, new Literal(typeof(Type), typeof(AudioSource)), new Vector2(-240, 360));
            var getDashAudio = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(180, -140));
            var playDashAudio = Add(g, new InvokeMember(new Member(typeof(AudioSource), "Play", Type.EmptyTypes)), new Vector2(400, -140));

            var rbTypeLit = Add(g, new Literal(typeof(Type), typeof(Rigidbody)), new Vector2(-240, 260));
            var getParentRb = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponentInParent", new[] { typeof(Type) })), new Vector2(220, 0));
            var getMechGo = Add(g, new GetMember(new Member(typeof(Component), "gameObject")), new Vector2(460, 120));

            var syncedTypeLit = Add(g, new Literal(typeof(Type), typeof(BSSyncedObject)), new Vector2(460, 240));
            var getSynced = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(680, 0));
            var takeOwn = Add(g, new InvokeMember(new Member(typeof(BSSyncedObject), "_TakeOwnership", Type.EmptyTypes)), new Vector2(920, 0));

            var getTransform = Add(g, new GetMember(new Member(typeof(GameObject), "transform")), new Vector2(680, 320));
            var getFwd = Add(g, new GetMember(new Member(typeof(Transform), "forward")), new Vector2(900, 320));
            var boostForceLit = Add(g, new Literal(typeof(float), 64000f), new Vector2(900, 420));
            var forceVec = Add(g, new GenericMultiply(), new Vector2(1140, 340));
            var addForce = Add(g, new InvokeMember(new Member(typeof(Rigidbody), "AddForce", new[] { typeof(Vector3) })), new Vector2(1240, 0));

            ConnectControl(g, onClick.trigger, getDashAudio.enter);
            ConnectControl(g, getDashAudio.exit, playDashAudio.enter);
            ConnectControl(g, playDashAudio.exit, getParentRb.enter);
            ConnectControl(g, getParentRb.exit, getSynced.enter);
            ConnectControl(g, getSynced.exit, takeOwn.enter);
            ConnectControl(g, takeOwn.exit, addForce.enter);

            ConnectValue(g, selfUnit.self, getDashAudio.target);
            ConnectValue(g, audioTypeLit.output, getDashAudio.inputParameters[0]);
            ConnectValue(g, getDashAudio.result, playDashAudio.target);

            ConnectValue(g, selfUnit.self, getParentRb.target);
            ConnectValue(g, rbTypeLit.output, getParentRb.inputParameters[0]);
            ConnectValue(g, getParentRb.result, getMechGo.target);

            ConnectValue(g, getMechGo.value, getSynced.target);
            ConnectValue(g, syncedTypeLit.output, getSynced.inputParameters[0]);
            ConnectValue(g, getSynced.result, takeOwn.target);

            ConnectValue(g, getMechGo.value, getTransform.target);
            ConnectValue(g, getTransform.value, getFwd.target);
            ConnectValue(g, getFwd.value, forceVec.a);
            ConnectValue(g, boostForceLit.output, forceVec.b);

            ConnectValue(g, getParentRb.result, addForce.target);
            ConnectValue(g, forceVec.product, addForce.inputParameters[0]);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 5. MechConsoleEject.asset (OnClick on in-cockpit [ EJECT TO DECK ] button)
        //    Calls BSSeat._Stand() on parent CockpitSeat to dismount cleanly!
        // ---------------------------------------------------------------------
        private static void BuildMechConsoleEjectGraph()
        {
            var asset = CreateOrResetGraph(MechConsoleEjectPath, "MechConsoleEject");
            var g = asset.graph;

            var onClick = Add(g, new OnClick(), new Vector2(0, 0));
            var selfUnit = Add(g, new This(), new Vector2(-240, 140));

            var seatTypeLit = Add(g, new Literal(typeof(Type), typeof(BSSeat)), new Vector2(-240, 260));
            var getParentSeat = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponentInParent", new[] { typeof(Type) })), new Vector2(220, 0));
            var standSeat = Add(g, new InvokeMember(new Member(typeof(BSSeat), "_Stand", Type.EmptyTypes)), new Vector2(520, 0));

            ConnectControl(g, onClick.trigger, getParentSeat.enter);
            ConnectControl(g, getParentSeat.exit, standSeat.enter);

            ConnectValue(g, selfUnit.self, getParentSeat.target);
            ConnectValue(g, seatTypeLit.output, getParentSeat.inputParameters[0]);
            ConnectValue(g, getParentSeat.result, standSeat.target);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 5b. PilotJumpPad.asset (OnBanterTriggerEnter on PilotJumpPad_1..4)
        //     Plays jump_pad.wav + InjectJS(window.__IRONFALL__.onJumpPad(padName))
        // ---------------------------------------------------------------------
        private static void BuildPilotJumpPadGraph()
        {
            var asset = CreateOrResetGraph(PilotJumpPadPath, "PilotJumpPad");
            var g = asset.graph;

            var onTrigger = Add(g, new OnBanterTriggerEnter(), new Vector2(0, 0));
            var ifUser = Add(g, new If(), new Vector2(260, 0));
            var getIsLocal = Add(g, new GetMember(new Member(typeof(BSUser), "isLocal")), new Vector2(260, 180));
            var ifLocal = Add(g, new If(), new Vector2(500, 0));

            var selfUnit = Add(g, new This(), new Vector2(260, 320));
            var audioTypeLit = Add(g, new Literal(typeof(Type), typeof(AudioSource)), new Vector2(500, 220));
            var getAudio = Add(g, new InvokeMember(new Member(typeof(GameObject), "GetComponent", new[] { typeof(Type) })), new Vector2(720, 0));
            var playAudio = Add(g, new InvokeMember(new Member(typeof(AudioSource), "Play", Type.EmptyTypes)), new Vector2(960, 0));

            var litPadVarName = Add(g, new Literal(typeof(string), "padName"), new Vector2(720, 320));
            var getPadName = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(960, 320));
            var litFmt = Add(g, new Literal(typeof(string), "window.__IRONFALL__&&window.__IRONFALL__.onJumpPad('{0}')"), new Vector2(960, 200));
            var fmtJs = Add(g, new InvokeMember(new Member(typeof(string), "Format", new[] { typeof(string), typeof(object) })), new Vector2(1200, 0));
            var inject = Add(g, new InjectJS(), new Vector2(1460, 0));
            var emptyRet = Add(g, new Literal(typeof(string), ""), new Vector2(1240, 140));

            ConnectControl(g, onTrigger.trigger, ifUser.enter);
            ConnectControl(g, ifUser.ifTrue, ifLocal.enter);
            ConnectControl(g, ifLocal.ifTrue, getAudio.enter);
            ConnectControl(g, getAudio.exit, playAudio.enter);
            ConnectControl(g, playAudio.exit, fmtJs.enter);
            ConnectControl(g, fmtJs.exit, inject.inputTrigger);

            ConnectValue(g, onTrigger.isUser, ifUser.condition);
            ConnectValue(g, onTrigger.user, getIsLocal.target);
            ConnectValue(g, getIsLocal.value, ifLocal.condition);

            ConnectValue(g, selfUnit.self, getAudio.target);
            ConnectValue(g, audioTypeLit.output, getAudio.inputParameters[0]);
            ConnectValue(g, getAudio.result, playAudio.target);

            ConnectValue(g, litPadVarName.output, getPadName.name);
            ConnectValue(g, selfUnit.self, getPadName.@object);
            ConnectValue(g, litFmt.output, fmtJs.inputParameters[0]);
            ConnectValue(g, getPadName.value, fmtJs.inputParameters[1]);
            ConnectValue(g, fmtJs.result, inject.jsCode);
            ConnectValue(g, emptyRet.output, inject.returnId);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // 6. GauntletGateTrigger.asset
        //    OnBanterTriggerEnter -> if (isUser && user.isLocal) -> InjectJS(window.__IRONFALL__.onGauntletGate(gateName))
        // ---------------------------------------------------------------------
        private static void BuildGauntletGateTriggerGraph()
        {
            var asset = CreateOrResetGraph(GauntletGateTriggerPath, "GauntletGateTrigger");
            var g = asset.graph;

            var onTrigger = Add(g, new OnBanterTriggerEnter(), new Vector2(0, 0));
            var ifUser = Add(g, new If(), new Vector2(280, 0));
            var getIsLocal = Add(g, new GetMember(new Member(typeof(BSUser), "isLocal")), new Vector2(280, 180));
            var ifLocal = Add(g, new If(), new Vector2(540, 0));

            var selfUnit = Add(g, new This(), new Vector2(280, 320));
            var litGateVarName = Add(g, new Literal(typeof(string), "gateName"), new Vector2(280, 420));
            var getGateName = Add(g, new GetVariable { kind = VariableKind.Object }, new Vector2(540, 340));

            var litFormat = Add(g, new Literal(typeof(string), "window.__IRONFALL__&&window.__IRONFALL__.onGauntletGate('{0}')"), new Vector2(540, 220));
            var formatJs = Add(g, new InvokeMember(new Member(typeof(string), "Format", new[] { typeof(string), typeof(object) })), new Vector2(820, 200));

            var inject = Add(g, new InjectJS(), new Vector2(1100, 0));
            var emptyReturn = Add(g, new Literal(typeof(string), ""), new Vector2(860, 380));

            ConnectControl(g, onTrigger.trigger, ifUser.enter);
            ConnectControl(g, ifUser.ifTrue, ifLocal.enter);
            ConnectControl(g, ifLocal.ifTrue, inject.inputTrigger);

            ConnectValue(g, onTrigger.isUser, ifUser.condition);
            ConnectValue(g, onTrigger.user, getIsLocal.target);
            ConnectValue(g, getIsLocal.value, ifLocal.condition);

            ConnectValue(g, litGateVarName.output, getGateName.name);
            ConnectValue(g, selfUnit.self, getGateName.@object);

            ConnectValue(g, litFormat.output, formatJs.inputParameters[0]);
            ConnectValue(g, getGateName.value, formatJs.inputParameters[1]);

            ConnectValue(g, formatJs.result, inject.jsCode);
            ConnectValue(g, emptyReturn.output, inject.returnId);

            SaveGraphAsset(asset);
        }

        // ---------------------------------------------------------------------
        // Helper: converts a Vector3 ValueOutput into "xCm,yCm,zCm" integer cm string
        // (immune to locale decimal-comma formatting!)
        // ---------------------------------------------------------------------
        private static ValueOutput WirePointToCmString(FlowGraph g, ValueOutput vec3Port, Vector2 origin)
        {
            var lit100 = Add(g, new Literal(typeof(float), 100f), origin + new Vector2(0, 260));
            var getX = Add(g, new GetMember(new Member(typeof(Vector3), "x")), origin + new Vector2(0, 0));
            var getY = Add(g, new GetMember(new Member(typeof(Vector3), "y")), origin + new Vector2(0, 80));
            var getZ = Add(g, new GetMember(new Member(typeof(Vector3), "z")), origin + new Vector2(0, 160));

            var mulX = Add(g, new GenericMultiply(), origin + new Vector2(160, 0));
            var mulY = Add(g, new GenericMultiply(), origin + new Vector2(160, 80));
            var mulZ = Add(g, new GenericMultiply(), origin + new Vector2(160, 160));

            var roundMember = new Member(typeof(Mathf), "RoundToInt", new[] { typeof(float) });
            var rndX = Add(g, new InvokeMember(roundMember), origin + new Vector2(320, 0));
            var rndY = Add(g, new InvokeMember(roundMember), origin + new Vector2(320, 80));
            var rndZ = Add(g, new InvokeMember(roundMember), origin + new Vector2(320, 160));

            var fmtCoordsLit = Add(g, new Literal(typeof(string), "{0},{1},{2}"), origin + new Vector2(320, 240));
            var fmtCoords = Add(g, new InvokeMember(new Member(typeof(string), "Format", new[] { typeof(string), typeof(object), typeof(object), typeof(object) })), origin + new Vector2(520, 80));

            ConnectValue(g, vec3Port, getX.target);
            ConnectValue(g, vec3Port, getY.target);
            ConnectValue(g, vec3Port, getZ.target);

            ConnectValue(g, getX.value, mulX.a);
            ConnectValue(g, lit100.output, mulX.b);
            ConnectValue(g, getY.value, mulY.a);
            ConnectValue(g, lit100.output, mulY.b);
            ConnectValue(g, getZ.value, mulZ.a);
            ConnectValue(g, lit100.output, mulZ.b);

            ConnectValue(g, mulX.product, rndX.inputParameters[0]);
            ConnectValue(g, mulY.product, rndY.inputParameters[0]);
            ConnectValue(g, mulZ.product, rndZ.inputParameters[0]);

            ConnectValue(g, fmtCoordsLit.output, fmtCoords.inputParameters[0]);
            ConnectValue(g, rndX.result, fmtCoords.inputParameters[1]);
            ConnectValue(g, rndY.result, fmtCoords.inputParameters[2]);
            ConnectValue(g, rndZ.result, fmtCoords.inputParameters[3]);

            return fmtCoords.result;
        }

        private static ValueOutput WireOnShotJsFormat(FlowGraph g, ValueOutput weaponKind, ValueOutput hitName, ValueOutput coordsCm, ValueOutput isAntiTitan, Vector2 origin)
        {
            var fmtTailLit = Add(g, new Literal(typeof(string), "{0},{1}"), origin + new Vector2(0, 0));
            var fmtTail = Add(g, new InvokeMember(new Member(typeof(string), "Format", new[] { typeof(string), typeof(object), typeof(object) })), origin + new Vector2(180, 0));

            var fmtCallLit = Add(g, new Literal(typeof(string), "window.__IRONFALL__&&window.__IRONFALL__.onShot('{0}','{1}',{2})"), origin + new Vector2(0, 140));
            var fmtCall = Add(g, new InvokeMember(new Member(typeof(string), "Format", new[] { typeof(string), typeof(object), typeof(object), typeof(object) })), origin + new Vector2(180, 140));

            ConnectValue(g, fmtTailLit.output, fmtTail.inputParameters[0]);
            ConnectValue(g, coordsCm, fmtTail.inputParameters[1]);
            ConnectValue(g, isAntiTitan, fmtTail.inputParameters[2]);

            ConnectValue(g, fmtCallLit.output, fmtCall.inputParameters[0]);
            ConnectValue(g, weaponKind, fmtCall.inputParameters[1]);
            ConnectValue(g, hitName, fmtCall.inputParameters[2]);
            ConnectValue(g, fmtTail.result, fmtCall.inputParameters[3]);

            return fmtCall.result;
        }

        private static ScriptGraphAsset CreateOrResetGraph(string path, string title)
        {
            var existing = AssetDatabase.LoadAssetAtPath<ScriptGraphAsset>(path);
            if (existing != null)
            {
                existing.graph = new FlowGraph { title = title };
                EditorUtility.SetDirty(existing);
                return existing;
            }

            var asset = ScriptableObject.CreateInstance<ScriptGraphAsset>();
            asset.graph = new FlowGraph { title = title };
            AssetDatabase.CreateAsset(asset, path);
            return asset;
        }

        private static void SaveGraphAsset(ScriptGraphAsset asset)
        {
            EditorUtility.SetDirty(asset);
        }

        private static T Add<T>(FlowGraph g, T unit, Vector2 position) where T : IUnit
        {
            unit.position = position;
            g.units.Add(unit);
            return unit;
        }

        private static void ConnectControl(FlowGraph g, ControlOutput from, ControlInput to)
        {
            g.controlConnections.Add(new ControlConnection(from, to));
        }

        private static void ConnectValue(FlowGraph g, ValueOutput from, ValueInput to)
        {
            g.valueConnections.Add(new ValueConnection(from, to));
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
