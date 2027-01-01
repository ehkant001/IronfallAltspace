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
  addDropMeter,
  addWeaponHeat,
  ALL_MECH_WEIGHT_KEYS,
  applyBossDamage,
  applyBossPartDamage,
  applyCombatHit,
  applyLoadoutPreset,
  applyMeleeClash,
  applyOrdnanceStrike,
  applyWeakpointOrTargetHit,
  BRAND_SPECS,
  type BrandId,
  callTitanfall,
  type ComfortSettings,
  completeGauntlet,
  computeEarnedMedals,
  computePilotRank,
  type ConsoleAction,
  consumeDashCharge,
  createInitialBreach,
  createInitialComfortSettings,
  createInitialConvoy,
  createInitialDrones,
  createInitialDuel,
  createInitialFuelCells,
  createInitialHardpoints,
  createInitialMatch,
  createInitialMechDash,
  createInitialMechDrift,
  createInitialMechModules,
  createInitialMechVitals,
  createInitialRangeTelemetry,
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
  ensurePlayer,
  type GameMode,
  type GauntletGate,
  getDriftDamageMultiplier,
  handleGauntletGate,
  type HardpointId,
  isValidBrandId,
  isWeakpointHit,
  joinNeuralDrift,
  leaveNeuralDrift,
  type LoadoutPresetId,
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
  runLaunchSoakCheck,
  selectMasteryCamo,
  selectNextLiveRangeTarget,
  selectVoiceCue,
  setBrand,
  setWeatherPreset,
  startBreachWave,
  startRound,
  stealPowerBattery,
  swapJaegerModule,
  TITAN_SPECS,
  type Team,
  type TitanClass,
  tickDashRecharge,
  tickDroneRespawns,
  tickFuelCellRespawns,
  tickHardpoints,
  tickReactorConvoy,
  tickShieldRegen,
  tickWeaponHeat,
  traversePilotTunnel,
  triggerCraneCrateDrop,
  triggerFuelCellExplosion,
  triggerJaegerDrop,
  triggerNuclearEject,
  triggerPilotGrapple,
  updateComfortSettings,
  type WeatherPreset,
} from "./rules.ts";
import { SCENE_IDS } from "./sceneIds.ts";
import { type ArenaBoards, createArenaBoards } from "./ui.ts";

const STATE_PATH = "ironfall.match";
const MODES: GameMode[] = ["jaeger_brawl", "attrition", "king_of_shatterdome", "breach_defense"];
const TITANS: TitanClass[] = ["striker", "vanguard", "heavy"];
const TRACER_DURATION_MS = 250;
const BLAST_DURATION_MS = 600;
const DRONE_TICK_MS = 500;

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
  if (!isValidBrandId(parsed.activeBrand)) {
    parsed.activeBrand = "valkyrie";
  }
  if (!Array.isArray(parsed.killFeed)) {
    parsed.killFeed = [];
  }
  if (parsed.gauntletStartedAtMs === undefined) {
    parsed.gauntletStartedAtMs = null;
  }
  return parsed;
}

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

  const meUid = getLocalUid(scene);
  const meName = getLocalName(scene);
  ensurePlayer(match, meUid, meName);

  const allTargetIds = [...SCENE_IDS.targetDrones, ...SCENE_IDS.rangeTargets];

  // Initialize pooled VFX objects (scene keeps them active at load to register BS Object Id)
  const [tracerObjects, blastObjects, targetEntries, fuelEntries] = await Promise.all([
    findPoolObjects(scene, SCENE_IDS.tracerPool),
    findPoolObjects(scene, SCENE_IDS.blastPool),
    Promise.all(allTargetIds.map(async (id) => [id, await scene.Find(id)] as const)),
    Promise.all(SCENE_IDS.fuelCells.map(async (id) => [id, await scene.Find(id)] as const)),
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
  const targetActiveMemo = new Map<string, boolean>();

  let boards: ArenaBoards | null = null;

  async function syncSceneVisuals(): Promise<void> {
    const p = match.players[meUid];
    boards?.update(match, p, Date.now());

    // Sync target drones & proving-ground range targets active state only when changed
    const targetUpdates: Promise<void>[] = [];
    for (const [id, obj] of targetObjects.entries()) {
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
      cycleComfortSettings(match);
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
      if (match.roundPhase === "postmatch") {
        rematchRound(match, Date.now());
      } else {
        startRound(match, match.mode, Date.now());
      }
      void persistMatch();
    },
    onTitanAction: () => {
      const p = ensurePlayer(match, meUid, meName);
      const changed = p.inTitan ? ejectFromTitan(p) : callTitanfall(p);
      if (changed) void persistMatch();
    },
  });

  // Subscribe to live space-state updates for late joiners and multiplayer sync
  store.watch(STATE_PATH, (value) => {
    const next = hydrateMatch(value);
    if (next) {
      match = next;
      queueSceneWork(syncSceneVisuals);
    }
  });

  // Periodic tick for target respawns, dash recharge, shield regen, weapon cooling, hardpoints, and scoreboard
  setInterval(() => {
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
    if (respawned.length > 0 || fuelRespawned.length > 0 || hardpointChanged) {
      void persistMatch();
    } else if (match.phase === "playing") {
      queueSceneWork(() => {
        boards?.update(match, match.players[meUid], now);
      });
    }
  }, DRONE_TICK_MS);

  const api = {
    getState: () => match,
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
      const res = applyCombatHit(match, meUid, victimUid, damage, isAntiTitan);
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
        await scene.TeleportTo?.(new BS.Vector3(0, 22.8, -94), 0, true).catch(() => undefined);
        await scene.ShowToast?.("SHATTERDOME SPECTATOR BALCONY (22.5m)").catch(() => undefined);
      } else {
        await scene.TeleportTo?.(new BS.Vector3(0, 1.2, -84), 0, true).catch(() => undefined);
        await scene.ShowToast?.("RETURNED TO SPAWN PLAZA").catch(() => undefined);
      }
      return { onSpectatorBalcony };
    },
    applyMeleeClash: async (weight: MechWeightKey, targetId?: string) => {
      const target = targetId ?? selectNextLiveRangeTarget(match) ?? "";
      const res = applyMeleeClash(match, weight, target, meUid, Date.now());
      if (res.hit) {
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
      const res = stealPowerBattery(match, meUid, targetId, Date.now());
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
      if (eventKind === "enter") activeHardpoints.add(hpId);
      else activeHardpoints.delete(hpId);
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

      const brand = await api.setBrand("apex");
      check("brand-switch", brand?.id === "apex" && match.activeBrand === "apex");

      await api.startMatch("attrition");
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
  ]);

  (globalThis as unknown as { __IRONFALL__?: typeof api }).__IRONFALL__ = api;
  queueSceneWork(syncSceneVisuals);
  console.info(
    `[Ironfall] Ready | Mode: ${MODE_CONFIG[match.mode].label} | Brand: ${BRAND_SPECS[match.activeBrand].label} | Chassis: ${TITAN_SPECS[ensurePlayer(match, meUid, meName).titanClass].label}`,
  );

  if (isQaMode()) {
    void api.runQa();
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("bs-loaded", () => {
    void bootWorld();
  });
}
