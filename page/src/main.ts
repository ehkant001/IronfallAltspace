import {
  createStore,
  type EffectPool,
  effectPool,
  keyPart,
  localPlayer,
  roomJoined,
  sharedStateAvailable,
} from "altspacevr-kit/sdk";
import {
  activateReactorCore,
  activateSupplyPod,
  activateTacticalBeltTool,
  addDropMeter,
  addWeaponHeat,
  ALL_MECH_WEIGHT_KEYS,
  applyBossDamage,
  applyBossPartDamage,
  applyCombatHit,
  applyEnemyAttack,
  applyLoadoutPreset,
  applyMeleeClash,
  applyOrdnanceStrike,
  applyWeakpointOrTargetHit,
  BRAND_SPECS,
  type BrandId,
  callTitanfall,
  canEnemyAttackPlayer,
  type CloudDeckState,
  collectReactorPickup,
  type ComfortSettings,
  completeGauntlet,
  computeEarnedMedals,
  computePilotRank,
  type ConsoleAction,
  consumeDashCharge,
  createInitialBreach,
  createInitialCloudDeck,
  createInitialComfortSettings,
  createInitialConvoy,
  createInitialDrones,
  createInitialDuel,
  createInitialEnemyRuntimes,
  createInitialFuelCells,
  createInitialHardpoints,
  createInitialMatch,
  createInitialMechDash,
  createInitialMechDrift,
  createInitialMechModules,
  createInitialMechVitals,
  createInitialRangeTelemetry,
  createInitialReactorPickups,
  cycleBrand,
  cycleComfortSettings,
  cycleHoloMapPing,
  cycleLoadoutPreset,
  cycleMasteryCamo,
  cycleWeatherPreset,
  type DefenseModuleId,
  deliverPowerBattery,
  deployPilotGadget,
  type DriftRole,
  ejectFromTitan,
  ENEMY_ANIMATION_TICK_MS,
  type EnemyPose,
  ensurePlayer,
  enterSetupLobby,
  type EulerDeg,
  type GameMode,
  type GauntletGate,
  getCockpitBeltAnchor,
  getDriftDamageMultiplier,
  getSetupSanctuaryStatus,
  handleGauntletGate,
  type HardpointId,
  isInSetupSanctuaryZone,
  isValidBrandId,
  isWeakpointHit,
  joinNeuralDrift,
  leaveNeuralDrift,
  type LoadoutPresetId,
  markEnemyHitStagger,
  type MasteryCamo,
  MECH_CONSOLE_SPECS,
  MECH_SPECS,
  type MechWeightKey,
  MODE_CONFIG,
  type MatchState,
  type ModuleSlot,
  type OrdnanceModuleId,
  parseShotPayload,
  PILOT_GADGET_ORDER,
  type PilotGadgetId,
  type PrimaryModuleId,
  pullOverheadEjectHandle,
  queueForDuel,
  recordDuelWinner,
  recordHallOfLegends,
  recordRangeShot,
  rematchRound,
  resetRangeTargets,
  resolveKaijuBreachPhase,
  runLaunchSoakCheck,
  selectMasteryCamo,
  selectNextLiveRangeTarget,
  selectVoiceCue,
  setBrand,
  setWeatherPreset,
  SETUP_SANCTUARY_GRACE_MS,
  startBreachWave,
  startKaijuBreachPhase,
  startRound,
  stealPowerBattery,
  stepEnemyAnimations,
  stepHorizontalCloudDeck,
  swapJaegerModule,
  TACTICAL_BELT_SLOTS,
  type TacticalBeltToolId,
  TITAN_SPECS,
  type Team,
  type TitanClass,
  tickDashRecharge,
  tickDroneRespawns,
  tickFuelCellRespawns,
  tickHardpoints,
  tickReactorConvoy,
  tickReactorPickups,
  tickShieldRegen,
  tickWeaponHeat,
  traversePilotTunnel,
  triggerCraneCrateDrop,
  triggerFuelCellExplosion,
  triggerJaegerDrop,
  triggerNuclearEject,
  triggerPilotGrapple,
  updateComfortSettings,
  type Vec3,
  type WeatherPreset,
} from "./rules.ts";
import { IronfallAudioEngine } from "./audio.ts";
import { ENEMY_RIG_IDS, type EnemyRigId, getEnemyPivotIds, SCENE_IDS } from "./sceneIds.ts";
import { type ArenaBoards, createArenaBoards } from "./ui.ts";

const STATE_PATH = "ironfall.match";
const MODES: GameMode[] = ["jaeger_brawl", "attrition", "king_of_shatterdome", "breach_defense"];
const TITANS: TitanClass[] = ["striker", "vanguard", "heavy"];
const TRACER_DURATION_MS = 250;
const BLAST_DURATION_MS = 600;
const DRONE_TICK_MS = 500;
const SPAWN_PLAZA_POS: Vec3 = { x: 0, y: 1.2, z: -84 };
const TRANSFORM_POS_EPSILON = 0.02;
const TRANSFORM_ROT_EPSILON_DEG = 0.6;

let match: MatchState = createInitialMatch("attrition", Date.now());
let work: Promise<void> = Promise.resolve();

function queueSceneWork(fn: () => Promise<void> | void): void {
  work = work
    .catch(() => undefined)
    .then(async () => {
      await fn();
    });
}

function getLocalUid(scene: BS.Scene): string {
  return localPlayer(scene)?.uid ?? "local-pilot";
}

function getLocalName(scene: BS.Scene): string {
  return localPlayer(scene)?.name ?? "Pilot";
}

function isQaMode(): boolean {
  if (typeof location === "undefined") return false;
  return new URLSearchParams(location.search).get("qa") === "1";
}

async function findPoolObjects(
  scene: BS.Scene,
  names: readonly string[],
): Promise<BS.GameObject[]> {
  const found = await Promise.all(names.map((name) => scene.Find(name)));
  const objects = found.filter((obj): obj is BS.GameObject => obj !== null && obj !== undefined);
  await Promise.all(objects.map((obj) => obj.SetActive(false)));
  return objects;
}

function hydrateMatch(raw: unknown): MatchState | null {
  if (!raw || typeof raw !== "object" || !("mode" in raw)) return null;
  const parsed = raw as MatchState;
  const defaults = createInitialDrones();
  if (!parsed.drones || Object.keys(parsed.drones).length === 0) {
    parsed.drones = defaults;
  } else {
    for (const [id, drone] of Object.entries(defaults)) {
      if (!parsed.drones[id]) parsed.drones[id] = drone;
    }
  }
  if (!parsed.rangeTelemetry) {
    parsed.rangeTelemetry = createInitialRangeTelemetry();
  }
  const defaultDash = createInitialMechDash();
  if (!parsed.mechDash) {
    parsed.mechDash = defaultDash;
  } else {
    for (const k of ALL_MECH_WEIGHT_KEYS) {
      if (!parsed.mechDash[k]) parsed.mechDash[k] = defaultDash[k];
    }
  }
  const defaultVitals = createInitialMechVitals();
  if (!parsed.mechVitals) {
    parsed.mechVitals = defaultVitals;
  } else {
    for (const k of ALL_MECH_WEIGHT_KEYS) {
      if (!parsed.mechVitals[k]) parsed.mechVitals[k] = defaultVitals[k];
    }
  }
  const defaultDrift = createInitialMechDrift();
  if (!parsed.mechDrift) {
    parsed.mechDrift = defaultDrift;
  } else {
    for (const k of ALL_MECH_WEIGHT_KEYS) {
      if (!parsed.mechDrift[k]) parsed.mechDrift[k] = defaultDrift[k];
    }
  }
  if (!parsed.mechModules) {
    parsed.mechModules = createInitialMechModules();
  }
  if (!parsed.weather) {
    parsed.weather = "golden_dusk";
  }
  if (!parsed.activeCamo) {
    parsed.activeCamo = "standard";
  }
  if (!Array.isArray(parsed.hallOfLegends)) {
    parsed.hallOfLegends = [];
  }
  if (!parsed.hardpoints) {
    parsed.hardpoints = createInitialHardpoints();
  }
  if (!parsed.fuelCells) {
    parsed.fuelCells = createInitialFuelCells();
  }
  if (!parsed.breach) {
    parsed.breach = createInitialBreach();
  }
  if (!parsed.convoy) {
    parsed.convoy = createInitialConvoy();
  }
  if (!parsed.duel) {
    parsed.duel = createInitialDuel();
  }
  if (!parsed.comfort) {
    parsed.comfort = createInitialComfortSettings();
  }
  if (typeof parsed.coreUltimatesUsed !== "number") {
    parsed.coreUltimatesUsed = 0;
  }
  if (!parsed.roundPhase) {
    parsed.roundPhase = parsed.phase === "playing" ? "active" : parsed.phase === "ended" ? "postmatch" : "lobby";
  }
  if (typeof parsed.deployGraceUntilMs !== "number" || !Number.isFinite(parsed.deployGraceUntilMs)) {
    parsed.deployGraceUntilMs = 0;
  }
  if (!isValidBrandId(parsed.activeBrand)) {
    parsed.activeBrand = "valkyrie";
  }
  if (!Array.isArray(parsed.killFeed)) {
    parsed.killFeed = [];
  }
  if (parsed.gauntletStartedAtMs === undefined) {
    parsed.gauntletStartedAtMs = null;
  }
  if (!parsed.reactorPickups) {
    parsed.reactorPickups = createInitialReactorPickups();
  }
  if (!parsed.activeBeltTool) {
    parsed.activeBeltTool = "plasma_caster";
  }
  if (typeof parsed.audioMuted !== "boolean") {
    parsed.audioMuted = false;
  }
  return parsed;
}

// Unity Quaternion.Euler applies yaw (Y), pitch (X), then roll (Z) in left-handed coordinates.
function eulerDegToQuaternion(rot: EulerDeg): BS.Quaternion {
  const degToRad = Math.PI / 180;
  const halfX = (rot.x * degToRad) * 0.5;
  const halfY = (rot.y * degToRad) * 0.5;
  const halfZ = (rot.z * degToRad) * 0.5;
  const cx = Math.cos(halfX);
  const sx = Math.sin(halfX);
  const cy = Math.cos(halfY);
  const sy = Math.sin(halfY);
  const cz = Math.cos(halfZ);
  const sz = Math.sin(halfZ);
  return new BS.Quaternion(
    cy * sx * cz + sy * cx * sz,
    sy * cx * cz - cy * sx * sz,
    cy * cx * sz - sy * sx * cz,
    cy * cx * cz + sy * sx * sz,
  );
}

interface PivotCacheEntry {
  obj: BS.GameObject;
  lastPos: Vec3 | null;
  lastRot: EulerDeg | null;
}

interface EnemyRigBinding {
  id: EnemyRigId;
  root: PivotCacheEntry | null;
  torso: PivotCacheEntry | null;
  turret: PivotCacheEntry | null;
  armL: PivotCacheEntry | null;
  armR: PivotCacheEntry | null;
  legL: PivotCacheEntry | null;
  legR: PivotCacheEntry | null;
  torsoBaseY: number;
  lastVisible: boolean | null;
}

function posChanged(prev: Vec3 | null, next: Vec3): boolean {
  if (!prev) return true;
  return (
    Math.abs(prev.x - next.x) >= TRANSFORM_POS_EPSILON ||
    Math.abs(prev.y - next.y) >= TRANSFORM_POS_EPSILON ||
    Math.abs(prev.z - next.z) >= TRANSFORM_POS_EPSILON
  );
}

function rotChanged(prev: EulerDeg | null, next: EulerDeg): boolean {
  if (!prev) return true;
  return (
    Math.abs(prev.x - next.x) >= TRANSFORM_ROT_EPSILON_DEG ||
    Math.abs(prev.y - next.y) >= TRANSFORM_ROT_EPSILON_DEG ||
    Math.abs(prev.z - next.z) >= TRANSFORM_ROT_EPSILON_DEG
  );
}

function pushLocalRot(entry: PivotCacheEntry | null, next: EulerDeg, out: Promise<unknown>[]): void {
  if (!entry || !rotChanged(entry.lastRot, next)) return;
  entry.lastRot = { x: next.x, y: next.y, z: next.z };
  out.push(entry.obj.SetLocalRotation(eulerDegToQuaternion(next)).catch(() => undefined));
}

function pushLocalPos(entry: PivotCacheEntry | null, next: Vec3, out: Promise<unknown>[]): void {
  if (!entry || !posChanged(entry.lastPos, next)) return;
  entry.lastPos = { x: next.x, y: next.y, z: next.z };
  out.push(entry.obj.SetLocalPosition(new BS.Vector3(next.x, next.y, next.z)).catch(() => undefined));
}

function applyEnemyPoseToRig(rig: EnemyRigBinding, pose: EnemyPose, out: Promise<unknown>[]): void {
  if (rig.root && rig.lastVisible !== pose.visible) {
    rig.lastVisible = pose.visible;
    out.push(
      rig.root.obj.SetActive(pose.visible).catch(() => {
        rig.lastVisible = null;
      }),
    );
  }
  if (!pose.visible) return;

  if (rig.root) {
    if (posChanged(rig.root.lastPos, pose.position)) {
      rig.root.lastPos = { ...pose.position };
      out.push(
        rig.root.obj
          .SetPosition(new BS.Vector3(pose.position.x, pose.position.y, pose.position.z))
          .catch(() => undefined),
      );
    }
    if (rotChanged(rig.root.lastRot, pose.rootRotationDeg)) {
      rig.root.lastRot = { ...pose.rootRotationDeg };
      out.push(
        rig.root.obj
          .SetRotation(eulerDegToQuaternion(pose.rootRotationDeg))
          .catch(() => undefined),
      );
    }
  }

  pushLocalPos(rig.torso, { x: 0, y: rig.torsoBaseY + pose.torsoOffsetY, z: 0 }, out);
  pushLocalRot(rig.torso, pose.torsoRotationDeg, out);
  pushLocalRot(rig.turret, pose.turretRotationDeg, out);
  pushLocalRot(rig.armL, pose.armLRotationDeg, out);
  pushLocalRot(rig.armR, pose.armRRotationDeg, out);
  pushLocalRot(rig.legL, pose.legLRotationDeg, out);
  pushLocalRot(rig.legR, pose.legRRotationDeg, out);
}

function readLivePlayerPosition(scene: BS.Scene, fallback: Vec3): Vec3 {
  const userObj = scene.localUser as unknown as { position?: Partial<Vec3> } | undefined;
  const pos = userObj?.position;
  if (
    pos &&
    Number.isFinite(Number(pos.x)) &&
    Number.isFinite(Number(pos.y)) &&
    Number.isFinite(Number(pos.z))
  ) {
    return { x: Number(pos.x), y: Number(pos.y), z: Number(pos.z) };
  }
  return fallback;
}

const HARDPOINT_COORDS: Record<HardpointId, Vec3> = {
  Hardpoint_Alpha: { x: -18, y: 1.2, z: -26 },
  Hardpoint_Bravo: { x: 12, y: 1.2, z: 0 },
  Hardpoint_Charlie: { x: -18, y: 1.2, z: 26 },
};

async function bootWorld(): Promise<void> {
  if (typeof BS === "undefined" || !BS?.Scene) {
    console.warn("[Ironfall] BS global unavailable; skipping runtime boot.");
    return;
  }

  const scene = BS.Scene.GetInstance();
  const store = createStore(scene);

  // Step 1: Start non-scene work from the loading screen (per AltspaceVR-Kit two-step boot)
  const joined = await roomJoined(scene);
  store.shared = joined && (await sharedStateAvailable(scene, STATE_PATH, "Ironfall match state"));

  const existing = hydrateMatch(await store.read(STATE_PATH, "MatchState"));
  if (existing) {
    match = existing;
  }

  // Step 2: Wait for Unity scene load before touching scene objects
  await scene.WaitForUnityLoaded();

  // Surface 3 in-world WIP arrival plaque (waist-high, side-offset right of center sightline)
  try {
    const sharedKit = (globalThis as unknown as {
      AltspaceSharedKit?: {
        createWipArrivalPlaque?: (opts: Record<string, unknown>) => {
          mountBs?: (bs: unknown, sc: unknown) => Promise<unknown>;
        };
      };
    }).AltspaceSharedKit;
    if (sharedKit?.createWipArrivalPlaque) {
      const plaque = sharedKit.createWipArrivalPlaque({
        title: "Ironfall Arena — WIP",
        badge: "WORK IN PROGRESS · LIVE BUILD",
        notes: "Setup Sanctuary active. Configure loadout before starting round.",
        revision: "live-8627",
        x: 3.2,
        y: 0.98,
        z: -80.5,
        yawDeg: -22,
      });
      await plaque.mountBs?.(BS, scene);
    }
  } catch {
    // Non-fatal if BS.GameObject differs in older runtimes.
  }

  const meUid = getLocalUid(scene);
  const meName = getLocalName(scene);
  ensurePlayer(match, meUid, meName);

  const allTargetIds = [...SCENE_IDS.targetDrones, ...SCENE_IDS.rangeTargets];
  const staticRangeTargetIds = new Set<string>(["RangeTarget_25m", "RangeTarget_50m", "RangeTarget_75m"]);

  async function findPivotEntry(name: string | undefined): Promise<PivotCacheEntry | null> {
    if (!name) return null;
    const obj = await scene.Find(name).catch(() => null);
    if (!obj) return null;
    return { obj, lastPos: null, lastRot: null };
  }

  // Initialize pooled VFX objects (scene keeps them active at load to register BS Object Id)
  const [tracerObjects, blastObjects, targetEntries, fuelEntries, rigList, sanctuaryObj] =
    await Promise.all([
      findPoolObjects(scene, SCENE_IDS.tracerPool),
      findPoolObjects(scene, SCENE_IDS.blastPool),
      Promise.all(allTargetIds.map(async (id) => [id, await scene.Find(id)] as const)),
      Promise.all(SCENE_IDS.fuelCells.map(async (id) => [id, await scene.Find(id)] as const)),
      Promise.all(
        ENEMY_RIG_IDS.map(async (enemyId): Promise<EnemyRigBinding> => {
          const pivots = getEnemyPivotIds(enemyId);
          const [root, torso, turret, armL, armR, legL, legR] = await Promise.all([
            findPivotEntry(pivots.root),
            findPivotEntry(pivots.torso),
            findPivotEntry(pivots.turret),
            findPivotEntry(pivots.armL),
            findPivotEntry(pivots.armR),
            findPivotEntry(pivots.legL),
            findPivotEntry(pivots.legR),
          ]);
          const torsoBaseY =
            enemyId === SCENE_IDS.bossSiegeUnit
              ? 40.0 * 0.48
              : enemyId.startsWith("ArmoredMechDummy_")
                ? 22.0 * 0.44
                : 0;
          return {
            id: enemyId,
            root,
            torso,
            turret,
            armL,
            armR,
            legL,
            legR,
            torsoBaseY,
            lastVisible: null,
          };
        }),
      ),
      scene.Find(SCENE_IDS.setupSanctuaryZone).catch(() => null),
    ]);

  const tracers: EffectPool = effectPool(tracerObjects, TRACER_DURATION_MS);
  const blasts: EffectPool = effectPool(blastObjects, BLAST_DURATION_MS);
  const targetObjects = new Map<string, BS.GameObject>();
  for (const [id, obj] of targetEntries) {
    if (obj) targetObjects.set(id, obj);
  }
  const fuelObjects = new Map<string, BS.GameObject>();
  for (const [id, obj] of fuelEntries) {
    if (obj) fuelObjects.set(id, obj);
  }
  const enemyRigs = new Map<EnemyRigId, EnemyRigBinding>();
  for (const rig of rigList) {
    enemyRigs.set(rig.id, rig);
  }
  const enemyRuntimes = createInitialEnemyRuntimes();
  let lastEnemyPoses: EnemyPose[] = [];
  let localPlayerPos: Vec3 = { ...SPAWN_PLAZA_POS };
  let lastSanctuarySignature = "";

  const targetActiveMemo = new Map<string, boolean>();
  const audioEngine = new IronfallAudioEngine();
  audioEngine.setMuted(Boolean(match.audioMuted));
  audioEngine.setAudioMix(match.comfort?.audioMix ?? "full");
  let cloudDeck: CloudDeckState[] = createInitialCloudDeck(128, 1.6, 72);
  const reactorObjects = new Map<string, BS.GameObject>();
  const beltObjects = new Map<TacticalBeltToolId, BS.GameObject>();
  let beltAnchorGo: BS.GameObject | null = null;
  let boards: ArenaBoards | null = null;

  function getCurrentPlayerPos(): Vec3 {
    const live = readLivePlayerPosition(scene, localPlayerPos);
    localPlayerPos = live;
    return live;
  }

  function updateLocalPlayerPos(pos: Partial<Vec3>): void {
    const nextX = Number(pos.x);
    const nextY = Number(pos.y);
    const nextZ = Number(pos.z);
    if (Number.isFinite(nextX) && Number.isFinite(nextY) && Number.isFinite(nextZ)) {
      localPlayerPos = { x: nextX, y: nextY, z: nextZ };
    }
  }

  scene.On("player-teleported", (ev) => {
    if (ev.detail?.position) {
      updateLocalPlayerPos(ev.detail.position);
    }
  });

  if (sanctuaryObj) {
    sanctuaryObj.On("trigger-enter", (ev) => {
      if (ev.detail?.user && !ev.detail.user.isLocal) return;
      if (!isInSetupSanctuaryZone(localPlayerPos)) {
        localPlayerPos = { x: 0, y: 1.2, z: -62 };
      }
      queueSceneWork(() => {
        boards?.update(match, match.players[meUid], Date.now(), getCurrentPlayerPos());
      });
    });
    sanctuaryObj.On("trigger-exit", (ev) => {
      if (ev.detail?.user && !ev.detail.user.isLocal) return;
      if (isInSetupSanctuaryZone(localPlayerPos)) {
        localPlayerPos = { x: 0, y: 1.2, z: -20 };
      }
      queueSceneWork(() => {
        boards?.update(match, match.players[meUid], Date.now(), getCurrentPlayerPos());
      });
    });
  }

  async function syncSceneVisuals(): Promise<void> {
    const p = match.players[meUid];
    const now = Date.now();
    const pos = getCurrentPlayerPos();
    boards?.update(match, p, now, pos);

    // Non-animated range targets update active state here; animated enemies are controlled by the 20 Hz loop
    // so death collapse animations remain visible before hiding.
    const targetUpdates: Promise<void>[] = [];
    for (const [id, obj] of targetObjects.entries()) {
      if (!staticRangeTargetIds.has(id)) continue;
      const alive = match.drones[id]?.alive ?? true;
      if (targetActiveMemo.get(id) !== alive) {
        targetActiveMemo.set(id, alive);
        targetUpdates.push(
          obj.SetActive(alive).catch(() => {
            targetActiveMemo.delete(id);
          }),
        );
      }
    }
    for (const [id, obj] of fuelObjects.entries()) {
      const alive = match.fuelCells?.[id]?.alive ?? true;
      if (targetActiveMemo.get(id) !== alive) {
        targetActiveMemo.set(id, alive);
        targetUpdates.push(
          obj.SetActive(alive).catch(() => {
            targetActiveMemo.delete(id);
          }),
        );
      }
    }
    for (const [id, obj] of reactorObjects.entries()) {
      const active = match.reactorPickups?.[id]?.active ?? true;
      if (targetActiveMemo.get(id) !== active) {
        targetActiveMemo.set(id, active);
        targetUpdates.push(
          obj.SetActive(active).catch(() => {
            targetActiveMemo.delete(id);
          }),
        );
      }
    }
    audioEngine.setMuted(Boolean(match.audioMuted));
    audioEngine.setAudioMix(match.comfort?.audioMix ?? "full");
    if (targetUpdates.length > 0) {
      await Promise.all(targetUpdates);
    }

    const chosen = p?.titanClass ?? "vanguard";
    const [strider, vanguard, colossus] = await Promise.all([
      scene.Find(SCENE_IDS.mechs.strider),
      scene.Find(SCENE_IDS.mechs.vanguard),
      scene.Find(SCENE_IDS.mechs.colossus),
    ]);
    if (strider && vanguard && colossus) {
      console.debug(
        `[Ironfall] Proving Grounds synced | Chassis: ${chosen} | Brand: ${BRAND_SPECS[match.activeBrand].label}`,
      );
    }
  }

  async function persistMatch(): Promise<void> {
    await store.write(STATE_PATH, match, "Ironfall Match");
    queueSceneWork(syncSceneVisuals);
  }

  const activeHardpoints = new Set<HardpointId>();
  let onSpectatorBalcony = false;

  // Build in-world BS.UI panels on Board_CommandConsole, Board_Scoreboard, and SpectatorBoard_Live
  boards = await createArenaBoards(scene, {
    onSelectMode: (mode) => {
      match.mode = mode;
      match.scoreLimit = MODE_CONFIG[mode].scoreLimit;
      match.durationSec = MODE_CONFIG[mode].durationSec;
      void persistMatch();
    },
    onSelectTeam: (team) => {
      const p = ensurePlayer(match, meUid, meName, team);
      p.team = team;
      void persistMatch();
    },
    onSelectTitan: (titan) => {
      const p = ensurePlayer(match, meUid, meName);
      p.titanClass = titan;
      void persistMatch();
    },
    onCycleBrand: () => {
      cycleBrand(match);
      void persistMatch();
    },
    onCyclePreset: () => {
      cycleLoadoutPreset(match, meUid);
      void persistMatch();
    },
    onCycleComfort: () => {
      const c = cycleComfortSettings(match);
      audioEngine.setAudioMix(c.audioMix);
      void persistMatch();
    },
    onCycleWeather: () => {
      cycleWeatherPreset(match);
      void persistMatch();
    },
    onCycleGadget: () => {
      const idx = match.activeGadget ? PILOT_GADGET_ORDER.indexOf(match.activeGadget) : -1;
      const next = PILOT_GADGET_ORDER[(idx + 1) % PILOT_GADGET_ORDER.length];
      deployPilotGadget(match, meUid, next);
      void persistMatch();
    },
    onLaunchKaijuBreach: () => {
      void api.startKaijuPhase(1);
    },
    onCycleKaijuPhase: () => {
      const cur = resolveKaijuBreachPhase(match).index;
      const next = (cur === 3 ? 1 : cur + 1) as 1 | 2 | 3;
      void api.startKaijuPhase(next);
    },
    onActivateBelt: () => {
      const order: readonly TacticalBeltToolId[] = TACTICAL_BELT_SLOTS.map((s) => s.id);
      const idx = order.indexOf(match.activeBeltTool ?? "plasma_caster");
      const nextTool = order[(idx + 1) % order.length];
      void api.activateTacticalBelt(nextTool);
    },
    onToggleMute: () => {
      void api.toggleMute();
    },
    onResetTargets: () => {
      resetRangeTargets(match);
      void persistMatch();
    },
    onSkyDrop: () => {
      const p = ensurePlayer(match, meUid, meName);
      const weight: MechWeightKey =
        p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
      void api.triggerJaegerDrop(weight);
    },
    onStartMatch: () => {
      const now = Date.now();
      if (match.roundPhase === "postmatch") {
        rematchRound(match, now);
      } else {
        startRound(match, match.mode, now);
      }
      void scene
        .ShowToast?.(`DEPLOY GRACE SHIELD ACTIVE (${Math.round(SETUP_SANCTUARY_GRACE_MS / 1000)}s)`)
        .catch(() => undefined);
      void persistMatch();
    },
    onTitanAction: () => {
      const p = ensurePlayer(match, meUid, meName);
      const changed = p.inTitan ? ejectFromTitan(p) : callTitanfall(p);
      if (changed) void persistMatch();
    },
  });

  // First paint: never leave the command / scoreboard panels blank at boot (3-Wave Kaiju loop visible immediately)
  boards?.update(match, match.players[meUid], Date.now(), getCurrentPlayerPos());

  // Subscribe to live space-state updates for late joiners and multiplayer sync
  store.watch(STATE_PATH, (value) => {
    const next = hydrateMatch(value);
    if (next) {
      match = next;
      queueSceneWork(syncSceneVisuals);
    }
  });

  // Periodic tick for target respawns, dash recharge, shield regen, weapon cooling, hardpoints, and scoreboard
  const ruleTickTimer = setInterval(() => {
    const now = Date.now();
    tickDashRecharge(match, now);
    tickShieldRegen(match, now, DRONE_TICK_MS);
    tickWeaponHeat(match, now, DRONE_TICK_MS);

    let hardpointChanged = false;
    if (activeHardpoints.size > 0) {
      const p = ensurePlayer(match, meUid, meName);
      const occupants: Partial<Record<HardpointId, Team>> = {};
      for (const hpId of activeHardpoints) {
        occupants[hpId] = p.team;
      }
      const captured = tickHardpoints(match, occupants, DRONE_TICK_MS);
      if (captured.length > 0) {
        addDropMeter(p, 25 * captured.length);
        hardpointChanged = true;
      }
    }

    const respawned = tickDroneRespawns(match, now);
    const fuelRespawned = tickFuelCellRespawns(match, now);
    const reactorRespawned = tickReactorPickups(match, now);
    cloudDeck = stepHorizontalCloudDeck(cloudDeck, DRONE_TICK_MS / 1000, 360);
    const pos = getCurrentPlayerPos();
    if (beltAnchorGo) {
      const anchor = getCockpitBeltAnchor(pos, 0);
      void beltAnchorGo
        .SetPosition(new BS.Vector3(anchor.pos.x, anchor.pos.y, anchor.pos.z))
        .catch(() => undefined);
    }
    if (respawned.length > 0 || fuelRespawned.length > 0 || reactorRespawned.length > 0 || hardpointChanged) {
      void persistMatch();
    } else if (match.phase === "playing") {
      queueSceneWork(() => {
        boards?.update(match, match.players[meUid], now, pos);
      });
    }
  }, DRONE_TICK_MS);

  // Quest-safe 20 Hz animation tick driving TargetDrone_1..6, ArmoredMechDummy_1..2, and Boss_SiegeUnit
  let animBusy = false;
  let lastAnimMs = Date.now();
  const enemyAnimTimer = setInterval(() => {
    if (animBusy) return;
    animBusy = true;
    const now = Date.now();
    const dtSec = Math.max(0.001, Math.min(0.25, (now - lastAnimMs) / 1000));
    lastAnimMs = now;

    const pos = getCurrentPlayerPos();
    const sanctuary = getSetupSanctuaryStatus(match, pos, now);
    const sig = `${sanctuary.protected}:${sanctuary.reason}:${Math.ceil(sanctuary.graceRemainingMs / 1000)}`;
    if (sig !== lastSanctuarySignature) {
      lastSanctuarySignature = sig;
      queueSceneWork(() => {
        boards?.update(match, match.players[meUid], now, pos);
      });
    }

    const poses = stepEnemyAnimations(match, enemyRuntimes, pos, now, dtSec);
    lastEnemyPoses = poses;
    const bridgeOps: Promise<unknown>[] = [];
    let playerDamaged = false;

    for (const pose of poses) {
      const rig = enemyRigs.get(pose.id);
      if (rig) {
        applyEnemyPoseToRig(rig, pose, bridgeOps);
      }
      // Hard gate: zero enemy attacks or damage while player is protected in setup sanctuary or grace shield
      if (pose.isAttackFrame && canEnemyAttackPlayer(match, pos, now)) {
        const atk = applyEnemyAttack(match, pose.id, meUid, pose.attackDamage, pos, now);
        if (atk.attacked && !atk.blockedBySanctuary) {
          playerDamaged = true;
          audioEngine.play("hit");
          blasts.burstAt({ x: pos.x, y: pos.y + 1.2, z: pos.z + 1.5 });
          void scene.ShowToast?.(`[UNDER FIRE] ${pose.id} (-${atk.damageApplied})`).catch(() => undefined);
        } else if (atk.blockedBySanctuary) {
          audioEngine.play("sanctuary_block");
        }
      }
    }

    if (playerDamaged) {
      void persistMatch();
    }

    if (bridgeOps.length === 0) {
      animBusy = false;
      return;
    }
    Promise.all(bridgeOps)
      .catch(() => undefined)
      .finally(() => {
        animBusy = false;
      });
  }, ENEMY_ANIMATION_TICK_MS);

  const api = {
    getState: () => match,
    getSanctuaryStatus: (pos?: Partial<Vec3>) =>
      getSetupSanctuaryStatus(match, pos ?? getCurrentPlayerPos(), Date.now()),
    getEnemyPoses: () => lastEnemyPoses,
    setPlayerPosition: (pos: Vec3) => {
      updateLocalPlayerPos(pos);
      queueSceneWork(() => {
        boards?.update(match, match.players[meUid], Date.now(), localPlayerPos);
      });
      return localPlayerPos;
    },
    enterSetup: async () => {
      enterSetupLobby(match);
      await persistMatch();
      return getSetupSanctuaryStatus(match, getCurrentPlayerPos(), Date.now());
    },
    getTacticalBeltAnchor: (yawDeg = 0) => getCockpitBeltAnchor(getCurrentPlayerPos(), yawDeg),
    activateTacticalBelt: async (toolId: TacticalBeltToolId) => {
      audioEngine.unlock();
      const p = ensurePlayer(match, meUid, meName);
      const weight: MechWeightKey =
        p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
      const res = activateTacticalBeltTool(match, toolId, meUid, weight, Date.now());
      audioEngine.play(res.sfx);
      if (res.targetId) {
        markEnemyHitStagger(enemyRuntimes, res.targetId, Date.now());
        tracers.burstAt({ x: 18, y: 4.5, z: 0 });
        if (res.sfx === "chainsword" || res.coreActivated) {
          blasts.burstAt({ x: 20, y: 4.5, z: 0 });
        }
      }
      await persistMatch();
      await scene.ShowToast?.(res.message).catch(() => undefined);
      return res;
    },
    startKaijuPhase: async (phaseIndex: 1 | 2 | 3) => {
      audioEngine.unlock();
      const res = startKaijuBreachPhase(match, phaseIndex, Date.now());
      audioEngine.play("breach_alarm");
      await persistMatch();
      await scene.ShowToast?.(res.phase.callout).catch(() => undefined);
      return res;
    },
    collectReactorPickup: async (nodeId: string) => {
      audioEngine.unlock();
      const p = ensurePlayer(match, meUid, meName);
      const weight: MechWeightKey =
        p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
      const res = collectReactorPickup(match, nodeId, meUid, weight, Date.now());
      if (res.collected) {
        audioEngine.play("pickup");
        await persistMatch();
        await scene.ShowToast?.(`REACTOR NODE: +35% Core | +200 Shield`).catch(() => undefined);
      }
      return res;
    },
    isMuted: () => audioEngine.isMuted(),
    setMuted: async (muted: boolean) => {
      const m = audioEngine.setMuted(muted);
      match.audioMuted = m;
      await persistMatch();
      return m;
    },
    toggleMute: async () => {
      const m = audioEngine.toggleMute();
      match.audioMuted = m;
      await persistMatch();
      return m;
    },
    getCloudStates: () => cloudDeck.map((c) => ({ ...c, pos: { ...c.pos }, vel: { ...c.vel }, euler: { ...c.euler } })),
    stepClouds: (dtSec = 0.5) => {
      cloudDeck = stepHorizontalCloudDeck(cloudDeck, dtSec, 360);
      return cloudDeck;
    },
    dispose: () => {
      clearInterval(ruleTickTimer);
      clearInterval(enemyAnimTimer);
    },
    setBrand: async (brandId: BrandId) => {
      if (!isValidBrandId(brandId)) return null;
      const spec = setBrand(match, brandId);
      await persistMatch();
      return spec;
    },
    cycleBrand: async () => {
      const spec = cycleBrand(match);
      await persistMatch();
      return spec;
    },
    resetRangeTargets: async () => {
      resetRangeTargets(match);
      await persistMatch();
      return match.rangeTelemetry;
    },
    cycleMode: async () => {
      const idx = (MODES.indexOf(match.mode) + 1) % MODES.length;
      match.mode = MODES[idx];
      match.scoreLimit = MODE_CONFIG[match.mode].scoreLimit;
      match.durationSec = MODE_CONFIG[match.mode].durationSec;
      await persistMatch();
      return match.mode;
    },
    cycleTitan: async () => {
      const p = ensurePlayer(match, meUid, meName);
      const idx = (TITANS.indexOf(p.titanClass) + 1) % TITANS.length;
      p.titanClass = TITANS[idx];
      await persistMatch();
      return p.titanClass;
    },
    setTeam: async (team: Team) => {
      const p = ensurePlayer(match, meUid, meName, team);
      p.team = team;
      await persistMatch();
      return p.team;
    },
    startMatch: async (mode?: GameMode) => {
      startRound(match, mode ?? match.mode, Date.now());
      await persistMatch();
      return match;
    },
    callTitanfall: async () => {
      const p = ensurePlayer(match, meUid, meName);
      const ok = callTitanfall(p);
      if (ok) await persistMatch();
      return ok;
    },
    ejectTitan: async () => {
      const p = ensurePlayer(match, meUid, meName);
      const ok = ejectFromTitan(p);
      if (ok) await persistMatch();
      return ok;
    },
    reportHit: async (victimUid: string, damage: number, isAntiTitan: boolean) => {
      const res = applyCombatHit(
        match,
        meUid,
        victimUid,
        damage,
        isAntiTitan,
        Date.now(),
        getCurrentPlayerPos(),
      );
      await persistMatch();
      return res;
    },
    applyLoadoutPreset: async (presetId: LoadoutPresetId) => {
      const preset = applyLoadoutPreset(match, meUid, presetId);
      await persistMatch();
      return preset;
    },
    setComfort: async (patch: Partial<ComfortSettings>) => {
      const c = updateComfortSettings(match, patch);
      await persistMatch();
      return c;
    },
    teleportSpectator: async () => {
      onSpectatorBalcony = !onSpectatorBalcony;
      if (onSpectatorBalcony) {
        updateLocalPlayerPos({ x: 0, y: 22.8, z: -94 });
        await scene.TeleportTo?.(new BS.Vector3(0, 22.8, -94), 0, true).catch(() => undefined);
        await scene.ShowToast?.("SHATTERDOME SPECTATOR BALCONY (22.5m)").catch(() => undefined);
      } else {
        updateLocalPlayerPos(SPAWN_PLAZA_POS);
        await scene.TeleportTo?.(new BS.Vector3(0, 1.2, -84), 0, true).catch(() => undefined);
        await scene.ShowToast?.("RETURNED TO SPAWN PLAZA").catch(() => undefined);
      }
      return { onSpectatorBalcony };
    },
    applyMeleeClash: async (weight: MechWeightKey, targetId?: string) => {
      const target = targetId ?? selectNextLiveRangeTarget(match) ?? "";
      const now = Date.now();
      const res = applyMeleeClash(match, weight, target, meUid, now);
      if (res.hit) {
        markEnemyHitStagger(enemyRuntimes, target, now);
        blasts.burstAt({ x: 16, y: 5, z: 0 });
        await persistMatch();
      }
      return res;
    },
    triggerNuclearEject: async (weight: MechWeightKey) => {
      const res = triggerNuclearEject(match, weight, meUid, Date.now());
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        blasts.burstAt({ x: Math.cos(angle) * 16, y: 4, z: Math.sin(angle) * 16 });
      }
      await persistMatch();
      updateLocalPlayerPos({ x: -16, y: 18.0, z: -10 });
      await scene.TeleportTo?.(new BS.Vector3(-16, 18.0, -10), 90, true).catch(() => undefined);
      await scene
        .ShowToast?.(`[NUCLEAR EJECT DETONATED!] ${res.callsign} (${res.totalDamage} DMG)`)
        .catch(() => undefined);
      return res;
    },
    joinNeuralDrift: async (weight: MechWeightKey, role: DriftRole = "copilot") => {
      const drift = joinNeuralDrift(match, weight, meUid, role);
      await persistMatch();
      if (drift.driftActive) {
        await scene.ShowToast?.(selectVoiceCue("drift_sync")).catch(() => undefined);
      }
      return { drift, multiplier: getDriftDamageMultiplier(match, weight) };
    },
    leaveNeuralDrift: async (weight: MechWeightKey) => {
      const drift = leaveNeuralDrift(match, weight, meUid);
      await persistMatch();
      return drift;
    },
    clickHoloMap: async () => {
      const banner = cycleHoloMapPing(match);
      await persistMatch();
      await scene.ShowToast?.(banner).catch(() => undefined);
      return banner;
    },
    pullEjectHandle: async (weight: MechWeightKey) => {
      const capWeight =
        weight === "triarm" ? "TriArm" : weight.charAt(0).toUpperCase() + weight.slice(1);
      const res = pullOverheadEjectHandle(match, weight, meUid, Date.now());
      if (res.nuclear) {
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          blasts.burstAt({ x: Math.cos(angle) * 16, y: 4, z: Math.sin(angle) * 16 });
        }
      }
      await persistMatch();
      await scene
        .SendToVisualScripting?.(`MechConsole_${capWeight}_Eject`, { weight, nuclear: res.nuclear })
        .catch(() => undefined);
      updateLocalPlayerPos({ x: -16, y: res.nuclear ? 18.0 : 1.2, z: -10 });
      await scene
        .TeleportTo?.(new BS.Vector3(-16, res.nuclear ? 18.0 : 1.2, -10), 90, true)
        .catch(() => undefined);
      await scene.ShowToast?.(`[CONN-POD OS] ${res.voiceCue}`).catch(() => undefined);
      return res;
    },
    selectVoiceCue,
    swapJaegerModule: async (
      weight: MechWeightKey,
      slot: ModuleSlot,
      moduleId: PrimaryModuleId | OrdnanceModuleId | DefenseModuleId,
    ) => {
      const mod = swapJaegerModule(match, weight, slot, moduleId);
      await persistMatch();
      return mod;
    },
    triggerPilotGrapple: async (nodeId: string) => {
      const res = triggerPilotGrapple(match, meUid, nodeId);
      updateLocalPlayerPos(res.targetPos);
      await scene
        .TeleportTo?.(
          new BS.Vector3(res.targetPos.x, res.targetPos.y, res.targetPos.z),
          90,
          true,
        )
        .catch(() => undefined);
      await persistMatch();
      await scene.ShowToast?.(`GRAPPLE ZIP -> ${nodeId}`).catch(() => undefined);
      return res;
    },
    stealPowerBattery: async (targetId: string) => {
      const now = Date.now();
      const res = stealPowerBattery(match, meUid, targetId, now);
      markEnemyHitStagger(enemyRuntimes, targetId, now);
      blasts.burstAt({ x: 40, y: 12, z: 0 });
      await persistMatch();
      await scene.ShowToast?.(`[BATTERY RIPPED!] 400 DMG — DELIVER TO FRIENDLY JAEGER`).catch(() => undefined);
      return res;
    },
    deliverPowerBattery: async (friendlyWeight: MechWeightKey) => {
      const res = deliverPowerBattery(match, meUid, friendlyWeight);
      await persistMatch();
      if (res.delivered) {
        await scene.ShowToast?.(`BATTERY DELIVERED: +350 SHIELD & +25% CORE`).catch(() => undefined);
      }
      return res;
    },
    deployPilotGadget: async (gadget: PilotGadgetId) => {
      const res = deployPilotGadget(match, meUid, gadget);
      await persistMatch();
      await scene.ShowToast?.(`GADGET DEPLOYED: ${gadget.toUpperCase()}`).catch(() => undefined);
      return res;
    },
    setWeatherPreset: async (preset: WeatherPreset) => {
      const p = setWeatherPreset(match, preset);
      await persistMatch();
      return p;
    },
    tickReactorConvoy: async (deltaPct = 10) => {
      const c = tickReactorConvoy(match, deltaPct);
      await persistMatch();
      await scene.ShowToast?.(`REACTOR CONVOY: ${Math.round(c.progressPct)}%`).catch(() => undefined);
      return c;
    },
    queueForDuel: async () => {
      const d = queueForDuel(match, meUid);
      await persistMatch();
      await scene.ShowToast?.(`DUEL COLISEUM QUEUE: ${d.queue.length}`).catch(() => undefined);
      return d;
    },
    recordDuelWinner: async (winnerId: string) => {
      const d = recordDuelWinner(match, winnerId);
      await persistMatch();
      return d;
    },
    traversePilotTunnel: async (entryId: string) => {
      const res = traversePilotTunnel(match, meUid, entryId);
      updateLocalPlayerPos(res.destPos);
      await scene
        .TeleportTo?.(new BS.Vector3(res.destPos.x, res.destPos.y, res.destPos.z), 90, true)
        .catch(() => undefined);
      await persistMatch();
      await scene.ShowToast?.(`PILOT TUNNEL -> ${res.destId}`).catch(() => undefined);
      return res;
    },
    triggerCraneCrateDrop: async () => {
      const p = ensurePlayer(match, meUid, meName);
      const weight: MechWeightKey =
        p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
      const res = triggerCraneCrateDrop(match, meUid, weight);
      blasts.burstAt({ x: 0, y: 2.5, z: -20 });
      await persistMatch();
      await scene.ShowToast?.("CRANE SUPPLY DROP: FULL REPAIR + +50% CORE").catch(() => undefined);
      return res;
    },
    selectMasteryCamo: async (camo: MasteryCamo) => {
      const c = selectMasteryCamo(match, camo);
      await persistMatch();
      return c;
    },
    recordHallOfLegends: async () => {
      const p = ensurePlayer(match, meUid, meName);
      const rank = computePilotRank(match, p);
      const medals = computeEarnedMedals(match, p);
      const score = match.militiaScore + match.apexScore + match.rangeTelemetry.totalDamage;
      const entries = recordHallOfLegends(match, meUid, score, rank, medals, Date.now());
      await persistMatch();
      return entries;
    },
    runLaunchSoakTest: () => runLaunchSoakCheck(),
    onShot: async (
      weaponKind: unknown,
      hitName: unknown,
      xCm: unknown,
      yCm: unknown,
      zCm: unknown,
      isAntiTitan?: unknown,
    ) => {
      const payload = parseShotPayload(weaponKind, hitName, xCm, yCm, zCm, isAntiTitan);
      if (!payload) return null;

      tracers.burstAt(payload.point);
      if (payload.isAntiTitan) {
        blasts.burstAt(payload.point);
      }

      const now = Date.now();
      if (payload.hitName && match.fuelCells?.[payload.hitName]) {
        const exp = triggerFuelCellExplosion(match, payload.hitName, meUid, now);
        if (exp.exploded) {
          blasts.burstAt(payload.point);
          blasts.burstAt({ x: payload.point.x + 2, y: payload.point.y + 1.5, z: payload.point.z });
          await persistMatch();
        }
        return { kind: "fuel_cell" as const, payload, result: exp };
      }

      if (payload.hitName === SCENE_IDS.craneDropCrate) {
        const p = ensurePlayer(match, meUid, meName);
        const weight: MechWeightKey =
          p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
        const drop = triggerCraneCrateDrop(match, meUid, weight);
        blasts.burstAt(payload.point);
        await persistMatch();
        return { kind: "crane_drop" as const, payload, result: drop };
      }

      if (
        payload.hitName === SCENE_IDS.bossSiegeUnit ||
        payload.hitName === SCENE_IDS.weakpointBossCore ||
        payload.hitName === SCENE_IDS.bossWeakpoints.kneeL ||
        payload.hitName === SCENE_IDS.bossWeakpoints.kneeR ||
        payload.hitName === SCENE_IDS.bossWeakpoints.dorsal
      ) {
        const bossRes =
          payload.hitName === SCENE_IDS.bossWeakpoints.kneeL
            ? applyBossPartDamage(match, "kneeL", payload.damage, meUid, now)
            : payload.hitName === SCENE_IDS.bossWeakpoints.kneeR
              ? applyBossPartDamage(match, "kneeR", payload.damage, meUid, now)
              : payload.hitName === SCENE_IDS.bossWeakpoints.dorsal
                ? applyBossPartDamage(match, "dorsal", payload.damage, meUid, now)
                : payload.hitName === SCENE_IDS.weakpointBossCore
                  ? applyBossPartDamage(match, "core", payload.damage, meUid, now)
                  : applyBossDamage(match, payload.damage, false, meUid, now);
        if (bossRes.hit) {
          markEnemyHitStagger(enemyRuntimes, SCENE_IDS.bossSiegeUnit, now);
        }
        if (bossRes.isCrit || bossRes.defeated) {
          blasts.burstAt(payload.point);
        }
        await persistMatch();
        return { kind: "boss" as const, payload, result: bossRes };
      }

      if (payload.hitName && (isWeakpointHit(payload.hitName) || match.drones[payload.hitName])) {
        const outcome = applyWeakpointOrTargetHit(
          match,
          meUid,
          payload.hitName,
          payload.damage,
          now,
          payload.weaponKind,
        );
        if (outcome.result.hit) {
          markEnemyHitStagger(enemyRuntimes, payload.hitName, now);
        }
        recordRangeShot(
          match,
          outcome.result.hit,
          outcome.result.hit ? outcome.finalDamage : 0,
          outcome.result.destroyed,
          now,
        );
        if (outcome.isCrit || outcome.result.destroyed) {
          blasts.burstAt(payload.point);
        }
        await persistMatch();
        return {
          kind: "drone" as const,
          payload,
          isCrit: outcome.isCrit,
          finalDamage: outcome.finalDamage,
          result: outcome.result,
        };
      }

      if (payload.hitName && match.players[payload.hitName]) {
        const res = applyCombatHit(
          match,
          meUid,
          payload.hitName,
          payload.damage,
          payload.isAntiTitan,
          now,
          getCurrentPlayerPos(),
        );
        recordRangeShot(match, true, payload.damage, res.killed, now);
        if (res.killed || res.doomedTriggered) {
          blasts.burstAt(payload.point);
        }
        await persistMatch();
        return { kind: "player" as const, payload, result: res };
      }

      recordRangeShot(match, false, 0, false, now);
      const shooter = ensurePlayer(match, meUid, meName);
      if (!shooter.inTitan) addDropMeter(shooter, 4);
      await persistMatch();
      return { kind: "world" as const, payload, result: null };
    },
    triggerJaegerDrop: async (weight: MechWeightKey = "medium") => {
      const res = triggerJaegerDrop(match, weight, meUid, Date.now());
      if (!res.dropped) {
        await scene
          .ShowToast?.(`JAEGER SKY-DROP CHARGING (${Math.round(res.dropMeter)}% / 100%)`)
          .catch(() => undefined);
        return res;
      }
      // Spawn orbital sky-drop shockwave VFX burst at JaegerDropBeacon
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const pt = { x: Math.cos(angle) * 9, y: 1.5 + i * 2.5, z: -48 + Math.sin(angle) * 9 };
        tracers.burstAt(pt);
        blasts.burstAt(pt);
      }
      await persistMatch();
      await scene.ShowToast?.(`[JAEGER DROP INBOUND!] ${res.callsign} READY`).catch(() => undefined);
      return res;
    },
    onJumpPad: async (padId: string) => {
      await scene
        .AddPlayerForce?.(new BS.Vector3(0, 22, 0), BS.ForceMode.VelocityChange)
        .catch(() => undefined);
      await scene.ShowToast?.(`JUMP-PAD LAUNCH (${padId})`).catch(() => undefined);
      return { padId, launched: true };
    },
    onHardpointEvent: async (hpId: HardpointId, eventKind: "enter" | "exit") => {
      if (eventKind === "enter") {
        activeHardpoints.add(hpId);
        updateLocalPlayerPos(HARDPOINT_COORDS[hpId]);
      } else {
        activeHardpoints.delete(hpId);
      }
      return { hpId, eventKind, activeCount: activeHardpoints.size };
    },
    rematch: async () => {
      rematchRound(match, Date.now());
      await persistMatch();
      return match;
    },
    startBreachWave: async (wave: number) => {
      const b = startBreachWave(match, wave);
      await persistMatch();
      return b;
    },
    triggerFuelCell: async (cellId: string) => {
      const exp = triggerFuelCellExplosion(match, cellId, meUid, Date.now());
      if (exp.exploded) {
        blasts.burstAt({ x: 0, y: 2.5, z: 0 });
        await persistMatch();
      }
      return exp;
    },
    activateSupplyPod: async (podKind: "core" | "repair") => {
      const p = ensurePlayer(match, meUid, meName);
      const weight: MechWeightKey =
        p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
      const res = activateSupplyPod(match, podKind, meUid, weight);
      await persistMatch();
      await scene
        .ShowToast?.(
          podKind === "core"
            ? `SUPPLY POD: +50% REACTOR CORE (${Math.round(res.coreMeter)}%)`
            : `REPAIR BAY: +500 HULL & FULL SHIELDS RESTORED`,
        )
        .catch(() => undefined);
      return res;
    },
    onGauntletGate: async (gate: GauntletGate) => {
      const res = handleGauntletGate(match, gate, Date.now());
      if (res.action === "finished" && res.finalSec !== null) {
        await store.write(
          `ironfall.gauntlet.${keyPart(meUid)}`,
          { uid: meUid, best: res.finalSec },
          "GauntletBest",
        );
      }
      if (res.action !== "ignored") {
        await persistMatch();
      }
      return res;
    },
    onConsoleAction: async (weight: MechWeightKey, action: ConsoleAction) => {
      const spec = MECH_CONSOLE_SPECS[weight];
      const mechSpec = MECH_SPECS[spec.mechClass];
      const capWeight =
        weight === "triarm" ? "TriArm" : weight.charAt(0).toUpperCase() + weight.slice(1);
      const now = Date.now();

      if (action === "fire") {
        const heat = addWeaponHeat(match, weight, now);
        if (!heat.allowed) {
          await scene
            .ShowToast?.(`WEAPON OVERHEATED (${Math.round(heat.weaponHeat)}%) — COOLING`)
            .catch(() => undefined);
          return { action, weight, overheated: true, weaponHeat: heat.weaponHeat };
        }
        const targetId = selectNextLiveRangeTarget(match) ?? "";
        const burstCount = mechSpec.primaryBurstCount;
        let lastRes = null;
        for (let i = 0; i < burstCount; i++) {
          const offsetZCm = (i - Math.floor(burstCount / 2)) * 45;
          lastRes = await api.onShot(spec.weaponKind, targetId, 2000, 450, offsetZCm, true);
        }
        await scene
          .SendToVisualScripting?.(`MechConsole_${capWeight}_Fire`, {
            weight,
            weapon: spec.weaponKind,
            burstCount,
            targetId,
          })
          .catch(() => undefined);
        return { action, weight, targetId, burstCount, weaponHeat: heat.weaponHeat, result: lastRes };
      }

      if (action === "core") {
        const coreRes = activateReactorCore(match, weight, meUid, now);
        if (!coreRes.activated) {
          const currentPct = Math.round(ensurePlayer(match, meUid, meName).coreMeter);
          await scene
            .ShowToast?.(`${coreRes.coreName} CHARGING (${currentPct}% / 100%)`)
            .catch(() => undefined);
          return { action, weight, core: coreRes };
        }

        for (const targetId of coreRes.hitTargetIds) {
          markEnemyHitStagger(enemyRuntimes, targetId, now);
        }

        // Spawn multi-wave pooled tracer & blast storms
        const waveCount = Math.min(coreRes.waves, 12);
        for (let i = 0; i < waveCount; i++) {
          const angle = (i / Math.max(1, waveCount)) * Math.PI * 2;
          const pt =
            weight === "heavy"
              ? { x: Math.cos(angle) * 18, y: 2.0 + (i % 2) * 3.0, z: Math.sin(angle) * 18 }
              : { x: 18 + i * 1.8, y: 4.5 + (i % 3) * 2.0, z: (i - waveCount / 2) * 1.8 };
          tracers.burstAt(pt);
          blasts.burstAt(pt);
        }

        await persistMatch();
        await scene
          .SendToVisualScripting?.(`MechConsole_${capWeight}_Core`, {
            weight,
            coreId: coreRes.coreId,
            totalDamage: coreRes.totalDamage,
          })
          .catch(() => undefined);
        await scene
          .ShowToast?.(`${coreRes.coreName} ACTIVATED — ${coreRes.totalDamage} DMG!`)
          .catch(() => undefined);
        return { action, weight, core: coreRes };
      }

      if (action === "ordnance") {
        const strike = applyOrdnanceStrike(match, meUid, weight, now);
        if (!strike.fired) {
          const waitSec = (strike.cooldownRemainingMs / 1000).toFixed(1);
          await scene
            .ShowToast?.(`${mechSpec.ordnanceSpec.label.toUpperCase()} RECHARGING (${waitSec}s)`)
            .catch(() => undefined);
          return { action, weight, strike };
        }

        for (const targetId of strike.hitTargetIds) {
          markEnemyHitStagger(enemyRuntimes, targetId, now);
        }

        // Spawn pooled multi-tracer / radial shockwave bursts
        const burstCount = mechSpec.ordnanceSpec.projectiles;
        for (let i = 0; i < burstCount; i++) {
          const angle = (i / Math.max(1, burstCount)) * Math.PI * 2;
          const pt =
            strike.ordnanceId === "seismic_slam"
              ? { x: Math.cos(angle) * 14, y: 1.2, z: Math.sin(angle) * 14 }
              : { x: 18 + i * 2.2, y: 4.5 + (i % 3) * 1.4, z: (i - burstCount / 2) * 2.0 };
          tracers.burstAt(pt);
          blasts.burstAt(pt);
        }

        await persistMatch();
        await scene
          .SendToVisualScripting?.(`MechConsole_${capWeight}_Ordnance`, {
            weight,
            ordnance: strike.ordnanceId,
            totalDamage: strike.totalDamage,
            coreMeter: strike.coreMeter,
          })
          .catch(() => undefined);
        await scene
          .ShowToast?.(
            `${mechSpec.ordnanceSpec.label.toUpperCase()} — ${strike.totalDamage} DMG | CORE ${Math.round(strike.coreMeter)}%`,
          )
          .catch(() => undefined);
        return { action, weight, strike };
      }

      if (action === "boost") {
        const dashRes = consumeDashCharge(match, weight, now);
        if (!dashRes.ok) {
          await scene
            .ShowToast?.(`THRUST DASH RECHARGING (0/${dashRes.maxCharges})`)
            .catch(() => undefined);
          return { action, weight, boosted: false, dash: dashRes };
        }

        const mechObj = await scene.Find(spec.sceneId);
        const rb = mechObj?.GetComponent(BS.CT.Rigidbody);
        if (rb) {
          rb.velocity = new BS.Vector3(spec.dashImpulse, 0, 0);
        }
        await persistMatch();
        await scene
          .SendToVisualScripting?.(`MechConsole_${capWeight}_Boost`, {
            weight,
            impulse: spec.dashImpulse,
            chargesLeft: dashRes.chargesLeft,
          })
          .catch(() => undefined);
        await scene
          .ShowToast?.(
            `THRUST DASH ENGAGED (${spec.mechClass.toUpperCase()} ${dashRes.chargesLeft}/${dashRes.maxCharges})`,
          )
          .catch(() => undefined);
        return { action, weight, boosted: true, impulse: spec.dashImpulse, dash: dashRes };
      }

      const p = ensurePlayer(match, meUid, meName);
      ejectFromTitan(p);
      await persistMatch();
      await scene
        .SendToVisualScripting?.(`MechConsole_${capWeight}_Eject`, { weight })
        .catch(() => undefined);
      updateLocalPlayerPos({ x: -16, y: 1.2, z: -10 });
      await scene.TeleportTo?.(new BS.Vector3(-16, 1.2, -10), 90, true).catch(() => undefined);
      await scene.ShowToast?.("EJECTED TO PROVING GROUNDS DECK").catch(() => undefined);
      return { action, weight, ejected: true };
    },
    finishGauntlet: async (elapsedSec: number) => {
      const score = completeGauntlet(match, elapsedSec);
      await store.write(
        `ironfall.gauntlet.${keyPart(meUid)}`,
        { uid: meUid, best: score },
        "GauntletBest",
      );
      await persistMatch();
      return score;
    },
    runQa: async () => {
      const checks: string[] = [];
      const check = (name: string, ok: boolean): void => {
        if (ok) {
          console.log(`[QA] PASS ${name}`);
          checks.push(`PASS ${name}`);
        } else {
          console.error(`[QA] FAIL ${name}`);
          checks.push(`FAIL ${name}`);
        }
      };

      check("boards-mounted", Boolean(boards?.commandReady && boards?.scoreboardReady));
      check(
        "targets-registered",
        Object.keys(match.drones).length ===
          SCENE_IDS.targetDrones.length + SCENE_IDS.rangeTargets.length,
      );

      await api.enterSetup();
      const lobbyAttack = applyEnemyAttack(match, "ArmoredMechDummy_1", meUid, 25, { x: 0, y: 1.2, z: 0 }, Date.now());
      check("setup-sanctuary-blocks-lobby", lobbyAttack.blockedBySanctuary && lobbyAttack.damageApplied === 0);

      const brand = await api.setBrand("apex");
      check("brand-switch", brand?.id === "apex" && match.activeBrand === "apex");

      await api.startMatch("attrition");
      const graceAttack = applyEnemyAttack(match, "ArmoredMechDummy_1", meUid, 25, { x: 0, y: 1.2, z: 0 }, Date.now());
      check("setup-sanctuary-grace-timer", graceAttack.blockedBySanctuary && graceAttack.reason === "deploy_grace");

      const poses = stepEnemyAnimations(match, enemyRuntimes, { x: 0, y: 1.2, z: 0 }, Date.now(), 0.05);
      check("enemy-rigs-animated", poses.length === ENEMY_RIG_IDS.length && poses.every((pose) => !pose.isAttackFrame));

      const shot1 = await api.onShot("launcher", "TargetDrone_1", 100, 200, 300, true);
      check("drone-shot-destroys", Boolean(shot1 && shot1.kind === "drone" && shot1.result?.destroyed));
      check("range-telemetry-updated", match.rangeTelemetry.shotsFired >= 1 && match.rangeTelemetry.hitsLanded >= 1);

      const gateStart = await api.onGauntletGate("start");
      check("gauntlet-start", gateStart.action === "started");
      const gateFinish = await api.onGauntletGate("finish");
      check("gauntlet-finish", gateFinish.action === "finished" && gateFinish.finalSec !== null);

      const soak = api.runLaunchSoakTest();
      check("launch-1.0-soak", soak.passed && soak.modesChecked === 7 && soak.jaegersChecked === 6);

      console.log("[QA] DONE");
      return checks;
    },
  };

  // Bind optional clickable in-cockpit console buttons for all 6 Jaeger classes (30 buttons total)
  const consoleWeights: readonly MechWeightKey[] = ALL_MECH_WEIGHT_KEYS;
  const consoleActions: readonly ConsoleAction[] = ["fire", "ordnance", "core", "boost", "eject"];
  await Promise.all(
    consoleWeights.flatMap((weight) =>
      consoleActions.map(async (action) => {
        const objId = SCENE_IDS.mechConsoles[weight][action];
        const btnObj = await scene.Find(objId);
        if (!btnObj) return;
        btnObj.On("click", () => {
          void api.onConsoleAction(weight, action);
        });
      }),
    ),
  );

  // Bind optional Wave 1 objects: JaegerDropBeacon, PilotJumpPad_1..4, Hardpoint_Alpha/Bravo/Charlie
  const dropBeacon = await scene.Find(SCENE_IDS.jaegerDropBeacon);
  if (dropBeacon) {
    dropBeacon.On("click", () => {
      const p = ensurePlayer(match, meUid, meName);
      const weight: MechWeightKey =
        p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
      void api.triggerJaegerDrop(weight);
    });
  }

  await Promise.all([
    ...SCENE_IDS.pilotJumpPads.map(async (padId) => {
      const pad = await scene.Find(padId);
      if (!pad) return;
      pad.On("trigger-enter", (ev) => {
        if (ev.detail?.user && !ev.detail.user.isLocal) return;
        void api.onJumpPad(padId);
      });
      pad.On("click", () => {
        void api.onJumpPad(padId);
      });
    }),
    ...SCENE_IDS.hardpoints.map(async (hpId) => {
      const hpObj = await scene.Find(hpId);
      if (!hpObj) return;
      hpObj.On("trigger-enter", (ev) => {
        if (ev.detail?.user && !ev.detail.user.isLocal) return;
        void api.onHardpointEvent(hpId, "enter");
      });
      hpObj.On("trigger-exit", (ev) => {
        if (ev.detail?.user && !ev.detail.user.isLocal) return;
        void api.onHardpointEvent(hpId, "exit");
      });
    }),
    ...SCENE_IDS.fuelCells.map(async (cellId) => {
      const cellObj = fuelObjects.get(cellId);
      if (!cellObj) return;
      cellObj.On("click", () => {
        void api.triggerFuelCell(cellId);
      });
    }),
    (async () => {
      const corePod = await scene.Find(SCENE_IDS.supplyPods.core);
      if (corePod) {
        corePod.On("click", () => void api.activateSupplyPod("core"));
        corePod.On("trigger-enter", (ev) => {
          if (ev.detail?.user && !ev.detail.user.isLocal) return;
          void api.activateSupplyPod("core");
        });
      }
      const repairPod = await scene.Find(SCENE_IDS.supplyPods.repair);
      if (repairPod) {
        repairPod.On("click", () => void api.activateSupplyPod("repair"));
        repairPod.On("trigger-enter", (ev) => {
          if (ev.detail?.user && !ev.detail.user.isLocal) return;
          void api.activateSupplyPod("repair");
        });
      }
      const repairBay = await scene.Find(SCENE_IDS.repairBayWest);
      if (repairBay) {
        repairBay.On("click", () => void api.activateSupplyPod("repair"));
        repairBay.On("trigger-enter", (ev) => {
          if (ev.detail?.user && !ev.detail.user.isLocal) return;
          void api.activateSupplyPod("repair");
        });
      }
      const spectatorTp = await scene.Find(SCENE_IDS.spectatorDeckTeleport);
      if (spectatorTp) {
        spectatorTp.On("click", () => void api.teleportSpectator());
      }
      const holoMap = await scene.Find(SCENE_IDS.holoMapTable);
      if (holoMap) {
        holoMap.On("click", () => void api.clickHoloMap());
      }
      const bayDefs = [
        { ids: SCENE_IDS.bayControls.striker, titan: "striker", weight: "light" },
        { ids: SCENE_IDS.bayControls.vanguard, titan: "vanguard", weight: "medium" },
        { ids: SCENE_IDS.bayControls.colossus, titan: "heavy", weight: "heavy" },
      ] as const;
      for (const bay of bayDefs) {
        const boardBtn = await scene.Find(bay.ids.board);
        boardBtn?.On("click", () => {
          const p = ensurePlayer(match, meUid, meName);
          p.titanClass = bay.titan;
          if (!p.inTitan) callTitanfall(p);
          void persistMatch();
        });
        const weaponsBtn = await scene.Find(bay.ids.weapons);
        weaponsBtn?.On("click", () => void api.onConsoleAction(bay.weight, "fire"));
        const launchBtn = await scene.Find(bay.ids.launch);
        launchBtn?.On("click", () => void api.startKaijuPhase(1));
      }
      const gadgetStation = await scene.Find(SCENE_IDS.pilotGadgetStation);
      if (gadgetStation) {
        gadgetStation.On("click", () => {
          const idx = match.activeGadget ? PILOT_GADGET_ORDER.indexOf(match.activeGadget) : -1;
          const next = PILOT_GADGET_ORDER[(idx + 1) % PILOT_GADGET_ORDER.length];
          void api.deployPilotGadget(next);
        });
      }
      const weatherRig = await scene.Find(SCENE_IDS.weatherMonsoonRig);
      if (weatherRig) {
        weatherRig.On("click", () => {
          cycleWeatherPreset(match);
          void persistMatch();
        });
      }
      const craneCrate = await scene.Find(SCENE_IDS.craneDropCrate);
      if (craneCrate) {
        craneCrate.On("click", () => void api.triggerCraneCrateDrop());
      }
      const convoyObj = await scene.Find(SCENE_IDS.convoyCrawler);
      if (convoyObj) {
        convoyObj.On("click", () => void api.tickReactorConvoy(10));
      }
      const duelObj = await scene.Find(SCENE_IDS.duelConsole);
      if (duelObj) {
        duelObj.On("click", () => void api.queueForDuel());
      }
      const showroom = await scene.Find(SCENE_IDS.brandShowroomBooth);
      if (showroom) {
        showroom.On("click", () => {
          cycleBrand(match);
          const camo = cycleMasteryCamo(match);
          void persistMatch();
          void scene.ShowToast?.(`BRAND SHOWROOM: ${BRAND_SPECS[match.activeBrand].label} | ${camo.toUpperCase()}`).catch(() => undefined);
        });
      }
    })(),
    ...[SCENE_IDS.tunnels.west, SCENE_IDS.tunnels.center, SCENE_IDS.tunnels.east].map(
      async (tunnelId) => {
        const tObj = await scene.Find(tunnelId);
        if (tObj) {
          tObj.On("click", () => void api.traversePilotTunnel(tunnelId));
        }
      },
    ),
    ...[
      SCENE_IDS.rodeoBatteries.boss,
      SCENE_IDS.rodeoBatteries.dummy1,
      SCENE_IDS.rodeoBatteries.dummy2,
    ].map(async (batId) => {
      const batObj = await scene.Find(batId);
      if (batObj) {
        batObj.On("click", () => void api.stealPowerBattery(batId));
      }
    }),
    ...SCENE_IDS.grappleNodes.map(async (nodeId) => {
      const nodeObj = await scene.Find(nodeId);
      if (nodeObj) {
        nodeObj.On("click", () => void api.triggerPilotGrapple(nodeId));
      }
    }),
    ...ALL_MECH_WEIGHT_KEYS.flatMap((weight) => [
      (async () => {
        const seatObj = await scene.Find(SCENE_IDS.coPilotSeats[weight]);
        if (seatObj) {
          seatObj.On("click", () => void api.joinNeuralDrift(weight, "copilot"));
        }
      })(),
      (async () => {
        const handleObj = await scene.Find(SCENE_IDS.mechEjectHandles[weight]);
        if (handleObj) {
          handleObj.On("click", () => void api.pullEjectHandle(weight));
        }
      })(),
    ]),
    // Bind glowing 3D Reactor pickup nodes (scene-authored or runtime-spawned fallback)
    ...SCENE_IDS.reactorPickups.map(async (nodeId) => {
      let nodeObj = await scene.Find(nodeId).catch(() => null);
      if (!nodeObj) {
        try {
          const def = match.reactorPickups?.[nodeId] ?? createInitialReactorPickups()[nodeId];
          const bsAny = BS as unknown as {
            GameObject?: new (opts: Record<string, unknown>) => { Async: () => Promise<BS.GameObject> };
            Sphere?: new (opts: Record<string, unknown>) => unknown;
            Material?: new (opts: Record<string, unknown>) => unknown;
            Vector3?: new (x: number, y: number, z: number) => BS.Vector3;
            Vector4?: new (x: number, y: number, z: number, w: number) => unknown;
          };
          if (bsAny.GameObject && bsAny.Sphere && bsAny.Material && bsAny.Vector3 && bsAny.Vector4 && def) {
            const go = await new bsAny.GameObject({
              name: nodeId,
              localPosition: new bsAny.Vector3(def.pos.x, def.pos.y, def.pos.z),
            }).Async();
            const goAny = go as unknown as { AddComponent?: (c: unknown) => Promise<unknown> };
            await goAny.AddComponent?.(new bsAny.Sphere({ radius: 0.72, widthSegments: 20, heightSegments: 14 }));
            await goAny.AddComponent?.(new bsAny.Material({ shaderName: "Unlit/Diffuse", color: new bsAny.Vector4(0.11, 0.84, 1.0, 1) }));
            nodeObj = go;
          }
        } catch {
          nodeObj = null;
        }
      }
      if (!nodeObj) return;
      reactorObjects.set(nodeId, nodeObj);
      nodeObj.On("click", () => void api.collectReactorPickup(nodeId));
      nodeObj.On("trigger-enter", (ev) => {
        if (ev.detail?.user && !ev.detail.user.isLocal) return;
        void api.collectReactorPickup(nodeId);
      });
    }),
  ]);

  // Mount player-following 3D Cockpit Tactical Belt (waist-high anchor with 4 clickable nodes)
  try {
    beltAnchorGo = await scene.Find(SCENE_IDS.cockpitTacticalBelt).catch(() => null);
    const bsAny = BS as unknown as {
      GameObject?: new (opts: Record<string, unknown>) => { Async: () => Promise<BS.GameObject> };
      Sphere?: new (opts: Record<string, unknown>) => unknown;
      Material?: new (opts: Record<string, unknown>) => unknown;
      Vector3?: new (x: number, y: number, z: number) => BS.Vector3;
      Vector4?: new (x: number, y: number, z: number, w: number) => unknown;
    };
    if (!beltAnchorGo && bsAny.GameObject && bsAny.Vector3) {
      const startAnchor = getCockpitBeltAnchor(getCurrentPlayerPos(), 0);
      beltAnchorGo = await new bsAny.GameObject({
        name: SCENE_IDS.cockpitTacticalBelt,
        localPosition: new bsAny.Vector3(startAnchor.pos.x, startAnchor.pos.y, startAnchor.pos.z),
      }).Async();
    }
    if (beltAnchorGo && bsAny.GameObject && bsAny.Sphere && bsAny.Material && bsAny.Vector3 && bsAny.Vector4) {
      for (const slot of TACTICAL_BELT_SLOTS) {
        const cleanHex = slot.colorHex.replace("#", "");
        const n = parseInt(cleanHex, 16);
        const r = ((n >> 16) & 255) / 255;
        const g = ((n >> 8) & 255) / 255;
        const b = (n & 255) / 255;
        const btn = await new bsAny.GameObject({
          name: `Belt_${slot.id}`,
          parent: beltAnchorGo,
          localPosition: new bsAny.Vector3(slot.offsetLocal.x, slot.offsetLocal.y, slot.offsetLocal.z),
        }).Async();
        const btnAny = btn as unknown as { AddComponent?: (c: unknown) => Promise<unknown> };
        await btnAny.AddComponent?.(new bsAny.Sphere({ radius: 0.08, widthSegments: 16, heightSegments: 12 }));
        await btnAny.AddComponent?.(new bsAny.Material({ shaderName: "Unlit/Diffuse", color: new bsAny.Vector4(r, g, b, 1) }));
        btn.On("click", () => void api.activateTacticalBelt(slot.id));
        beltObjects.set(slot.id, btn);
      }
    }
  } catch {
    // Non-fatal on older BS runtimes.
  }

  // Silence unused lint on beltObjects map reference while preserving handle for future state tinting
  void beltObjects.size;

  (globalThis as unknown as { __IRONFALL__?: typeof api }).__IRONFALL__ = api;
  queueSceneWork(syncSceneVisuals);
  console.info(
    `[Ironfall] Ready | Mode: ${MODE_CONFIG[match.mode].label} | Brand: ${BRAND_SPECS[match.activeBrand].label} | Chassis: ${TITAN_SPECS[ensurePlayer(match, meUid, meName).titanClass].label}`,
  );

  if (isQaMode()) {
    void api.runQa();
  }
}

function bootBrowserPreview(): void {
  if (typeof document === "undefined" || typeof BS !== "undefined") return;
  const statusEl = document.getElementById("tactical-status");
  const muteBtn = document.getElementById("btn-mute");
  if (!statusEl && !muteBtn) return;

  const audio = new IronfallAudioEngine();
  ensurePlayer(match, "browser-pilot", "Pilot");

  const setStatus = (msg: string): void => {
    if (statusEl) statusEl.textContent = msg;
  };
  const refreshPhaseBtns = (activeIdx: 1 | 2 | 3): void => {
    ([1, 2, 3] as const).forEach((idx) => {
      document.getElementById(`phase-${idx}`)?.classList.toggle("active", idx === activeIdx);
    });
  };
  const bindBelt = (elId: string, toolId: TacticalBeltToolId): void => {
    document.getElementById(elId)?.addEventListener("click", () => {
      audio.unlock();
      const res = activateTacticalBeltTool(match, toolId, "browser-pilot", "medium", Date.now());
      audio.play(res.sfx);
      const kp = resolveKaijuBreachPhase(match);
      const nodes = Object.values(match.reactorPickups ?? {}).filter((n) => n.active).length;
      setStatus(`${res.message} · Phase ${kp.index}/3 ${kp.label} · Core ${Math.round(res.coreMeter)}% · Nodes ${nodes}/3`);
    });
  };
  bindBelt("belt-plasma", "plasma_caster");
  bindBelt("belt-sword", "chain_sword");
  bindBelt("belt-overdrive", "reactor_overdrive");
  bindBelt("belt-drift", "drift_sync");

  ([1, 2, 3] as const).forEach((idx) => {
    document.getElementById(`phase-${idx}`)?.addEventListener("click", () => {
      audio.unlock();
      const res = startKaijuBreachPhase(match, idx, Date.now());
      audio.play("breach_alarm");
      refreshPhaseBtns(idx);
      setStatus(`${res.phase.callout} Boss HP: ${res.breach.bossHp}/${res.breach.bossMaxHp} · Clouds: XZ (vy = 0).`);
    });
  });

  muteBtn?.addEventListener("click", () => {
    audio.unlock();
    const muted = audio.toggleMute();
    match.audioMuted = muted;
    muteBtn.textContent = muted ? "SFX: MUTED" : "SFX: ON";
    setStatus(muted ? "Combat & Overdrive WebAudio SFX muted." : "Combat & Overdrive WebAudio SFX active.");
  });
}

if (typeof window !== "undefined") {
  window.addEventListener("bs-loaded", () => {
    void bootWorld();
  });
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bootBrowserPreview);
    } else {
      bootBrowserPreview();
    }
  }
}
