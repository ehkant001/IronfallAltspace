import { ENEMY_RIG_IDS, type EnemyRigId, SCENE_IDS } from "./sceneIds.ts";

export type GameMode =
  | "tdm"
  | "attrition"
  | "titanBrawl"
  | "gauntlet"
  | "jaeger_brawl"
  | "king_of_shatterdome"
  | "breach_defense"
  | "reactor_convoy"
  | "jaeger_duel"
  | "proving_grounds";
export type RoundLifecyclePhase = "lobby" | "active" | "postmatch";
export type HardpointId = "Hardpoint_Alpha" | "Hardpoint_Bravo" | "Hardpoint_Charlie";
export type TitanClass = "vanguard" | "striker" | "heavy";
export type MechClass = "strider" | "vanguard" | "colossus" | "phantom" | "aegisPrime" | "typhoonX";
export type MechWeightKey = "light" | "medium" | "heavy" | "sniper" | "support" | "triarm";
export type ConsoleAction = "fire" | "ordnance" | "core" | "boost" | "eject";
export type HullDamageState = "nominal" | "sparks" | "critical" | "doomed";
export type OrdnanceId =
  | "chain_blade"
  | "missile_salvo"
  | "seismic_slam"
  | "optical_cloak"
  | "energy_dome"
  | "plasma_saw_cleave";
export type CoreUltimateId =
  | "sword_core"
  | "salvo_core"
  | "siege_core"
  | "rail_core"
  | "aegis_core"
  | "sawstorm_core";
export type BrandId = "valkyrie" | "aegis" | "ironforge" | "apex" | "hyperion";
export type PilotRank = "CADET" | "VANGUARD PILOT" | "ACE MARSHAL" | "SHATTERDOME LEGEND";
export type MedalId =
  | "FIRST_BLOOD"
  | "CRIT_ACE"
  | "BOSS_SLAYER"
  | "GAUNTLET_RUNNER"
  | "CORE_OVERLORD";
export type LoadoutPresetId = "STRIKER_ASSAULT" | "SHATTERDOME_GUARD" | "APEX_JUGGERNAUT";
export type TurnMode = "smooth" | "snap";
export type AudioMix = "full" | "balanced" | "quiet";
export type DriftRole = "pilot" | "copilot";
export type PrimaryModuleId = "railgun" | "plasmacaster" | "rotary" | "thermal_flamer";
export type OrdnanceModuleId = "salvo_6x" | "chain_blade" | "seismic_slam" | "cluster_bomb";
export type DefenseModuleId = "vortex_shield" | "thermal_smoke" | "phase_dash";
export type ModuleSlot = "primary" | "ordnance" | "defense";
export type PilotGadgetId = "a_wall" | "sonar_blade" | "holo_decoy" | "anti_titan_turret";
export type WeatherPreset =
  | "golden_dusk"
  | "monsoon_storm"
  | "neon_night_ops"
  | "red_alert_breach";
export type MasteryCamo =
  | "standard"
  | "obsidian_carbon"
  | "shatterdome_gold"
  | "mirror_chrome"
  | "breach_plasma";
export type VoiceCueEvent =
  | "drift_sync"
  | "core_ready"
  | "weakpoint_crit"
  | "shields_low"
  | "boss_spawn"
  | "nuclear_eject";
export type Team = "militia" | "apex";
export type CombatantKind = "pilot" | "titan" | "grunt";
export type WeaponId =
  | "carbine"
  | "smg"
  | "launcher"
  | "charge_rifle"
  | "archer_rocket"
  | "mech_light"
  | "mech_medium"
  | "mech_heavy"
  | "mech_sniper"
  | "mech_support"
  | "mech_triarm";
export type GauntletGate = "start" | "finish";

export interface BrandSpec {
  id: BrandId;
  code: string;
  label: string;
  shortLabel: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  materialPrefix: string;
}

export interface OrdnanceSpec {
  id: OrdnanceId;
  label: string;
  projectiles: number;
  damagePerHit: number;
  splashRadiusM: number;
  cooldownMs: number;
  coreGain: number;
}

export interface DashChargeState {
  charges: number;
  maxCharges: number;
  rechargeMs: number;
  nextRechargeAtMs: number;
  ordnanceReadyAtMs: number;
}

export interface MechVitalsState {
  hull: number;
  maxHull: number;
  shield: number;
  maxShield: number;
  overshield: number;
  lastDamagedAtMs: number;
  weaponHeat: number;
  overheated: boolean;
  lastFiredAtMs: number;
}

export interface MechSpec {
  id: MechClass;
  titanClass: TitanClass;
  weightClass: "LIGHT" | "MEDIUM" | "HEAVY" | "SNIPER" | "SUPPORT" | "TRI-ARM";
  callsign: string;
  defaultBrand: BrandId;
  label: string;
  sceneId: string;
  topSpeedMps: number;
  turnRateDegPerSec: number;
  dashImpulse: number;
  dashRechargeMs: number;
  fireRateRps: number;
  damagePerShot: number;
  primaryBurstCount: number;
  theoreticalDps: number;
  maxHp: number;
  maxShield: number;
  doomedHp: number;
  dashes: number;
  primaryWeapon: string;
  ordnance: string;
  ordnanceSpec: OrdnanceSpec;
  coreName: string;
}

export interface TitanSpec {
  id: TitanClass;
  mechClass: MechClass;
  callsign: string;
  label: string;
  maxHp: number;
  maxShield: number;
  doomedHp: number;
  dashes: number;
  topSpeedMps: number;
  turnRateDegPerSec: number;
  dashImpulse: number;
  fireRateRps: number;
  damagePerShot: number;
  primaryWeapon: string;
  ordnance: string;
  coreName: string;
}

export interface DroneState {
  id: string;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnAtMs: number;
}

export interface RangeTelemetry {
  shotsFired: number;
  hitsLanded: number;
  critsLanded: number;
  accuracyPct: number;
  totalDamage: number;
  targetsDestroyed: number;
  firstShotAtMs: number | null;
  lastShotAtMs: number | null;
  dps: number;
}

export interface BreachState {
  wave: number;
  maxWaves: number;
  waveEnemiesRemaining: number;
  bossActive: boolean;
  bossPhase: 1 | 2;
  bossKneeLeftHp: number;
  bossKneeRightHp: number;
  bossDorsalVentHp: number;
  bossHp: number;
  bossMaxHp: number;
  bossShield: number;
  bossMaxShield: number;
  victory: boolean;
  kaijuPhase?: KaijuBreachPhaseId;
  staggerPhase?: KaijuStaggerPhase;
  telegraphTargetPart?: "kneeL" | "kneeR" | "dorsal" | "core" | null;
  telegraphUntilMs?: number;
  staggerUntilMs?: number;
  recoverUntilMs?: number;
  weakPointWindowOpen?: boolean;
  staggerCount?: number;
  kaijuActionLabel?: string;
}

export type KaijuStaggerPhase = "idle" | "telegraph" | "staggered" | "recover";
export type DriftHemisphere = "left" | "right";

export interface LeaseEntry {
  seatId: string;
  holderId: string;
  claimedAtMs: number;
  expiresAtMs: number;
  pos?: Partial<Vec3> | null;
  anchor?: Partial<Vec3> | null;
}

export interface RoundPayoutRecord {
  runId: string;
  winner: Team | "draw";
  totalAwarded: number;
  byPlayer: Record<string, number>;
  settledAtMs: number;
}

export interface ConvoyState {
  progressPct: number;
  escorting: boolean;
  delivered: boolean;
}

export interface DuelState {
  queue: string[];
  championId: string | null;
  winStreak: number;
  countdownSec: number;
  active: boolean;
}

export interface FuelCellState {
  id: string;
  alive: boolean;
  respawnAtMs: number;
}

export interface LoadoutPreset {
  id: LoadoutPresetId;
  label: string;
  brand: BrandId;
  titanClass: TitanClass;
  weapon: WeaponId;
}

export interface ComfortSettings {
  vignetteEnabled: boolean;
  turnMode: TurnMode;
  audioMix: AudioMix;
}

export interface DriftState {
  pilotId: string | null;
  coPilotId: string | null;
  driftSyncPct: number;
  driftActive: boolean;
}

export interface ModularLoadout {
  primary: PrimaryModuleId;
  ordnance: OrdnanceModuleId;
  defense: DefenseModuleId;
}

export interface HallOfLegendsEntry {
  playerId: string;
  name: string;
  score: number;
  rank: PilotRank;
  medals: MedalId[];
  recordedAtMs: number;
}

export interface HardpointState {
  id: HardpointId;
  label: "A" | "B" | "C";
  owner: Team | null;
  captureProgress: number;
  contested: boolean;
}

export interface PlayerState {
  uid: string;
  name: string;
  team: Team;
  titanClass: TitanClass;
  hp: number;
  maxHp: number;
  shield: number;
  inTitan: boolean;
  doomed: boolean;
  titanMeter: number;
  dropMeter: number;
  coreMeter: number;
  carryingBattery: boolean;
  kills: number;
  deaths: number;
  weapon: WeaponId;
}

export interface MatchState {
  roundId: number;
  runId?: string;
  settledRunIds?: string[];
  roundPayouts?: Record<string, RoundPayoutRecord>;
  mode: GameMode;
  phase: "lobby" | "playing" | "ended";
  roundPhase: RoundLifecyclePhase;
  deployGraceUntilMs?: number;
  activeBrand: BrandId;
  startedAtMs: number;
  durationSec: number;
  scoreLimit: number;
  militiaScore: number;
  apexScore: number;
  mvpUid: string | null;
  mvpSummary: string | null;
  coreUltimatesUsed: number;
  activePreset: LoadoutPresetId;
  activeCamo: MasteryCamo;
  hallOfLegends: HallOfLegendsEntry[];
  comfort: ComfortSettings;
  weather: WeatherPreset;
  activeGadget: PilotGadgetId | null;
  lastVoiceCue: string | null;
  holoMapPingIndex: number;
  lastDropCall: { weight: MechWeightKey; playerId: string; calledAtMs: number } | null;
  gauntletStartedAtMs: number | null;
  gauntletTargetsLeft: number;
  bestGauntletSec: number | null;
  winner: Team | "draw" | null;
  players: Record<string, PlayerState>;
  drones: Record<string, DroneState>;
  fuelCells: Record<string, FuelCellState>;
  breach: BreachState;
  convoy: ConvoyState;
  duel: DuelState;
  hardpoints: Record<HardpointId, HardpointState>;
  mechDash: Record<MechWeightKey, DashChargeState>;
  mechVitals: Record<MechWeightKey, MechVitalsState>;
  mechDrift: Record<MechWeightKey, DriftState>;
  driftLeases?: Record<MechWeightKey, Record<DriftHemisphere, LeaseEntry | null>>;
  mechModules: Record<MechWeightKey, ModularLoadout>;
  rangeTelemetry: RangeTelemetry;
  killFeed: string[];
  activeBeltTool?: TacticalBeltToolId;
  reactorPickups?: Record<string, ReactorPickupState>;
  audioMuted?: boolean;
}

export interface ShotPayload {
  weaponKind: WeaponId;
  hitName: string;
  point: { x: number; y: number; z: number };
  isAntiTitan: boolean;
  damage: number;
}

export interface DroneHitResult {
  hit: boolean;
  destroyed: boolean;
  pointsAwarded: number;
  respawnAtMs: number;
}

export interface GauntletGateResult {
  action: "started" | "finished" | "ignored";
  elapsedSec: number;
  finalSec: number | null;
}

export const DRONE_MAX_HP = 60;
export const DRONE_RESPAWN_MS = 8000;
export const FUEL_CELL_RESPAWN_MS = 20000;
export const FUEL_CELL_SPLASH_DAMAGE = 180;
export const BOSS_MAX_HP = 8000;
export const BOSS_MAX_SHIELD = 1200;
export const BOSS_PHASE2_CRIT_MULTIPLIER = 2.0;
export const SHIELD_REGEN_DELAY_MS = 5000;
export const WEAKPOINT_CRIT_MULTIPLIER = 1.75;
export const WEAKPOINT_CORE_BONUS = 15;
export const ANTI_TITAN_BONUS_MULTIPLIER = 1.5;

export const SETUP_SANCTUARY_GRACE_MS = 3000;
export const SETUP_SANCTUARY_BOUNDS = {
  minX: -18,
  maxX: 18,
  maxZ: -34,
} as const;
export const SETUP_SANCTUARY_BANNER =
  "SETUP SANCTUARY ACTIVE -- CONFIGURE LOADOUT & CLICK START ROUND";

export const ENEMY_ANIMATION_TICK_HZ = 20;
export const ENEMY_ANIMATION_TICK_MS = 1000 / ENEMY_ANIMATION_TICK_HZ;
export const ENEMY_STAGGER_MS = 450;
export const ENEMY_RECOIL_MS = 280;
export const ENEMY_COLLAPSE_MS = 600;
export const ENEMY_RESPAWN_ANIM_MS = 500;

export const ALL_MECH_WEIGHT_KEYS: readonly MechWeightKey[] = [
  "light",
  "medium",
  "heavy",
  "sniper",
  "support",
  "triarm",
];

export const MECH_COMBAT_POOLS: Record<
  MechWeightKey,
  {
    maxHull: number;
    maxShield: number;
    shieldRegenPerSec: number;
    heatPerShot: number;
    coolPerSec: number;
    coreId: CoreUltimateId;
    coreLabel: string;
  }
> = {
  light: {
    maxHull: 750,
    maxShield: 350,
    shieldRegenPerSec: 45,
    heatPerShot: 14,
    coolPerSec: 22,
    coreId: "sword_core",
    coreLabel: "SWORD CORE",
  },
  medium: {
    maxHull: 1100,
    maxShield: 450,
    shieldRegenPerSec: 55,
    heatPerShot: 18,
    coolPerSec: 20,
    coreId: "salvo_core",
    coreLabel: "SALVO CORE",
  },
  heavy: {
    maxHull: 1600,
    maxShield: 600,
    shieldRegenPerSec: 65,
    heatPerShot: 12,
    coolPerSec: 18,
    coreId: "siege_core",
    coreLabel: "SIEGE CORE",
  },
  sniper: {
    maxHull: 880,
    maxShield: 380,
    shieldRegenPerSec: 50,
    heatPerShot: 24,
    coolPerSec: 22,
    coreId: "rail_core",
    coreLabel: "RAIL CORE",
  },
  support: {
    maxHull: 1280,
    maxShield: 620,
    shieldRegenPerSec: 75,
    heatPerShot: 14,
    coolPerSec: 24,
    coreId: "aegis_core",
    coreLabel: "AEGIS CORE",
  },
  triarm: {
    maxHull: 1040,
    maxShield: 400,
    shieldRegenPerSec: 52,
    heatPerShot: 15,
    coolPerSec: 21,
    coreId: "sawstorm_core",
    coreLabel: "SAWSTORM CORE",
  },
};

export const RANGE_TARGET_HP: Record<string, number> = {
  RangeTarget_25m: 80,
  RangeTarget_50m: 100,
  RangeTarget_75m: 120,
  ArmoredMechDummy_1: 450,
  ArmoredMechDummy_2: 450,
};

export const MEDAL_LABELS: Record<MedalId, string> = {
  FIRST_BLOOD: "FIRST BLOOD",
  CRIT_ACE: "CRIT ACE",
  BOSS_SLAYER: "BOSS SLAYER",
  GAUNTLET_RUNNER: "GAUNTLET RUNNER",
  CORE_OVERLORD: "CORE OVERLORD",
};

export const LOADOUT_PRESET_ORDER: readonly LoadoutPresetId[] = [
  "STRIKER_ASSAULT",
  "SHATTERDOME_GUARD",
  "APEX_JUGGERNAUT",
];

export const LOADOUT_PRESETS: Record<LoadoutPresetId, LoadoutPreset> = {
  STRIKER_ASSAULT: {
    id: "STRIKER_ASSAULT",
    label: "STRIKER ASSAULT",
    brand: "valkyrie",
    titanClass: "striker",
    weapon: "charge_rifle",
  },
  SHATTERDOME_GUARD: {
    id: "SHATTERDOME_GUARD",
    label: "SHATTERDOME GUARD",
    brand: "aegis",
    titanClass: "vanguard",
    weapon: "carbine",
  },
  APEX_JUGGERNAUT: {
    id: "APEX_JUGGERNAUT",
    label: "APEX JUGGERNAUT",
    brand: "ironforge",
    titanClass: "heavy",
    weapon: "archer_rocket",
  },
};

export function createInitialComfortSettings(): ComfortSettings {
  return {
    vignetteEnabled: true,
    turnMode: "snap",
    audioMix: "full",
  };
}

export function updateComfortSettings(
  state: MatchState,
  patch: Partial<ComfortSettings>,
): ComfortSettings {
  if (!state.comfort) state.comfort = createInitialComfortSettings();
  if (typeof patch.vignetteEnabled === "boolean") {
    state.comfort.vignetteEnabled = patch.vignetteEnabled;
  }
  if (patch.turnMode === "smooth" || patch.turnMode === "snap") {
    state.comfort.turnMode = patch.turnMode;
  }
  if (patch.audioMix === "full" || patch.audioMix === "balanced" || patch.audioMix === "quiet") {
    state.comfort.audioMix = patch.audioMix;
  }
  return state.comfort;
}

export function cycleComfortSettings(state: MatchState): ComfortSettings {
  if (!state.comfort) state.comfort = createInitialComfortSettings();
  const mixes: readonly AudioMix[] = ["full", "balanced", "quiet"];
  const nextTurn: TurnMode = state.comfort.turnMode === "snap" ? "smooth" : "snap";
  const nextVignette = nextTurn === "snap";
  const nextMix = mixes[(mixes.indexOf(state.comfort.audioMix) + 1) % mixes.length];
  return updateComfortSettings(state, {
    turnMode: nextTurn,
    vignetteEnabled: nextVignette,
    audioMix: nextMix,
  });
}

export function applyLoadoutPreset(
  state: MatchState,
  playerId: string,
  presetId: LoadoutPresetId,
): LoadoutPreset {
  const preset = LOADOUT_PRESETS[presetId];
  state.activePreset = presetId;
  state.activeBrand = preset.brand;
  const player = state.players[playerId];
  if (player) {
    player.titanClass = preset.titanClass;
    player.weapon = preset.weapon;
    pushKillFeed(state, `[LOADOUT] ${player.name} -> ${preset.label}`);
  }
  return preset;
}

export function cycleLoadoutPreset(state: MatchState, playerId: string): LoadoutPreset {
  const idx = LOADOUT_PRESET_ORDER.indexOf(state.activePreset ?? "SHATTERDOME_GUARD");
  const next = LOADOUT_PRESET_ORDER[(idx + 1) % LOADOUT_PRESET_ORDER.length];
  return applyLoadoutPreset(state, playerId, next);
}

export function computePilotRank(state: MatchState, player: PlayerState | undefined): PilotRank {
  const kills = player?.kills ?? 0;
  const crits = state.rangeTelemetry?.critsLanded ?? 0;
  const dmg = state.rangeTelemetry?.totalDamage ?? 0;
  const bossBonus = state.breach?.victory ? 120 : 0;
  const xp = kills * 15 + crits * 20 + Math.floor(dmg / 100) * 5 + bossBonus;
  if (xp >= 250) return "SHATTERDOME LEGEND";
  if (xp >= 120) return "ACE MARSHAL";
  if (xp >= 40) return "VANGUARD PILOT";
  return "CADET";
}

export function computeEarnedMedals(state: MatchState, player: PlayerState | undefined): MedalId[] {
  const medals: MedalId[] = [];
  if ((player?.kills ?? 0) >= 1 || (state.rangeTelemetry?.targetsDestroyed ?? 0) >= 1) {
    medals.push("FIRST_BLOOD");
  }
  if ((state.rangeTelemetry?.critsLanded ?? 0) >= 3) {
    medals.push("CRIT_ACE");
  }
  if (state.breach?.victory) {
    medals.push("BOSS_SLAYER");
  }
  if (state.bestGauntletSec !== null) {
    medals.push("GAUNTLET_RUNNER");
  }
  if ((state.coreUltimatesUsed ?? 0) >= 1) {
    medals.push("CORE_OVERLORD");
  }
  return medals;
}

export const VOICE_CUES: Record<VoiceCueEvent, string> = {
  drift_sync: "NEURAL HANDSHAKE COMPLETE",
  core_ready: "REACTOR CORE ONLINE",
  weakpoint_crit: "WEAKPOINT EXPOSED",
  shields_low: "SHIELDS CRITICAL",
  boss_spawn: "BREACH DETECTED — CATEGORY FOUR",
  nuclear_eject: "EJECT! EJECT!",
};

export function selectVoiceCue(eventKind: VoiceCueEvent): string {
  return VOICE_CUES[eventKind];
}

export function dispatchVoiceCue(state: MatchState, eventKind: VoiceCueEvent): string {
  const cue = selectVoiceCue(eventKind);
  state.lastVoiceCue = cue;
  pushKillFeed(state, `[CONN-POD OS] ${cue}`);
  return cue;
}

export const DRIFT_LEASE_TTL_MS = 15000;
export const DRIFT_WALK_AWAY_RADIUS_M = 8.0;

export interface SeatOrStationLease {
  readonly ttlMs: number;
  readonly walkAwayRadiusM: number;
  claim(seatId: string, holderId: string, nowMs: number, extra?: { pos?: Partial<Vec3> | null; anchor?: Partial<Vec3> | null }): { ok: boolean; reason?: string; holderId?: string; expiresAtMs?: number; lease?: LeaseEntry };
  renew(seatId: string, holderId: string, nowMs: number, pos?: Partial<Vec3> | null): { ok: boolean; reason?: string; lease?: LeaseEntry };
  release(seatId: string, holderId?: string): { ok: boolean; reason?: string; seatId?: string };
  pruneExpired(nowMs: number, positionsByHolder?: Record<string, Partial<Vec3>>): Array<{ seatId: string; holderId: string }>;
  get(seatId: string, nowMs?: number): LeaseEntry | null;
  snapshot(nowMs?: number): Record<string, LeaseEntry>;
  clear(): void;
}

export function createSeatOrStationLease(options?: { ttlMs?: number; walkAwayRadiusM?: number }): SeatOrStationLease {
  const ttlMs = Math.max(1000, Number.isFinite(options?.ttlMs) ? Number(options?.ttlMs) : DRIFT_LEASE_TTL_MS);
  const walkAwayRadiusM = Number.isFinite(options?.walkAwayRadiusM) ? Math.max(0, Number(options?.walkAwayRadiusM)) : 0;
  const leases = new Map<string, LeaseEntry>();

  const isExpired = (entry: LeaseEntry, nowMs: number): boolean => {
    if (nowMs >= entry.expiresAtMs) return true;
    if (walkAwayRadiusM > 0 && entry.pos && entry.anchor) {
      const dx = (entry.pos.x ?? 0) - (entry.anchor.x ?? 0);
      const dz = (entry.pos.z ?? 0) - (entry.anchor.z ?? 0);
      if (Math.hypot(dx, dz) > walkAwayRadiusM) return true;
    }
    return false;
  };

  const pruneExpired = (nowMs: number, positionsByHolder?: Record<string, Partial<Vec3>>) => {
    const dropped: Array<{ seatId: string; holderId: string }> = [];
    for (const [seatId, entry] of leases.entries()) {
      if (positionsByHolder && positionsByHolder[entry.holderId]) {
        entry.pos = { ...positionsByHolder[entry.holderId] };
      }
      if (isExpired(entry, nowMs)) {
        leases.delete(seatId);
        dropped.push({ seatId, holderId: entry.holderId });
      }
    }
    return dropped;
  };

  return {
    ttlMs,
    walkAwayRadiusM,
    pruneExpired,
    claim(seatId, holderId, nowMs, extra) {
      pruneExpired(nowMs);
      if (!seatId || !holderId) return { ok: false, reason: "invalid-arg" };
      const existing = leases.get(seatId);
      if (existing && existing.holderId !== holderId) {
        return { ok: false, reason: "seat-occupied", holderId: existing.holderId, expiresAtMs: existing.expiresAtMs };
      }
      const record: LeaseEntry = {
        seatId,
        holderId,
        claimedAtMs: existing ? existing.claimedAtMs : nowMs,
        expiresAtMs: nowMs + ttlMs,
        pos: extra?.pos ? { ...extra.pos } : null,
        anchor: extra?.anchor ? { ...extra.anchor } : null,
      };
      leases.set(seatId, record);
      return { ok: true, lease: { ...record } };
    },
    renew(seatId, holderId, nowMs, pos) {
      pruneExpired(nowMs);
      const existing = leases.get(seatId);
      if (!existing) return { ok: false, reason: "vacant" };
      if (existing.holderId !== holderId) return { ok: false, reason: "not-holder" };
      existing.expiresAtMs = nowMs + ttlMs;
      if (pos) existing.pos = { ...pos };
      return { ok: true, lease: { ...existing } };
    },
    release(seatId, holderId) {
      const existing = leases.get(seatId);
      if (!existing) return { ok: false, reason: "vacant" };
      if (holderId && existing.holderId !== holderId) return { ok: false, reason: "not-holder" };
      leases.delete(seatId);
      return { ok: true, seatId };
    },
    get(seatId, nowMs = Date.now()) {
      pruneExpired(nowMs);
      const entry = leases.get(seatId);
      return entry ? { ...entry } : null;
    },
    snapshot(nowMs = Date.now()) {
      pruneExpired(nowMs);
      const out: Record<string, LeaseEntry> = {};
      for (const [k, v] of leases.entries()) out[k] = { ...v };
      return out;
    },
    clear() {
      leases.clear();
    },
  };
}

export function createInitialMechDrift(): Record<MechWeightKey, DriftState> {
  const drift = {} as Record<MechWeightKey, DriftState>;
  for (const weight of ALL_MECH_WEIGHT_KEYS) {
    drift[weight] = {
      pilotId: null,
      coPilotId: null,
      driftSyncPct: 0,
      driftActive: false,
    };
  }
  return drift;
}

export function createInitialDriftLeases(): Record<MechWeightKey, Record<DriftHemisphere, LeaseEntry | null>> {
  const out = {} as Record<MechWeightKey, Record<DriftHemisphere, LeaseEntry | null>>;
  for (const weight of ALL_MECH_WEIGHT_KEYS) {
    out[weight] = { left: null, right: null };
  }
  return out;
}

function syncDriftFromLeases(state: MatchState, weight: MechWeightKey, fireCue: boolean): DriftState {
  if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
  if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
  const seat = state.driftLeases[weight];
  const d = state.mechDrift[weight];
  const wasActive = d.driftActive;
  d.pilotId = seat.left?.holderId ?? null;
  d.coPilotId = seat.right?.holderId ?? null;
  const bothLinked = Boolean(d.pilotId && d.coPilotId && d.pilotId !== d.coPilotId);
  d.driftActive = bothLinked;
  d.driftSyncPct = bothLinked ? 100 : d.pilotId || d.coPilotId ? 50 : 0;
  if (fireCue && bothLinked && !wasActive) {
    dispatchVoiceCue(state, "drift_sync");
  }
  return d;
}

function hydrateWeightLease(
  state: MatchState,
  weight: MechWeightKey,
  nowMs: number,
  ttlMs = DRIFT_LEASE_TTL_MS,
  walkAwayRadiusM = DRIFT_WALK_AWAY_RADIUS_M,
): SeatOrStationLease {
  if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
  const mgr = createSeatOrStationLease({ ttlMs, walkAwayRadiusM });
  const pair = state.driftLeases[weight];
  for (const hemi of ["left", "right"] as const) {
    const rec = pair[hemi];
    if (rec && rec.expiresAtMs > nowMs) {
      const r = mgr.claim(hemi, rec.holderId, nowMs, { pos: rec.pos ?? null, anchor: rec.anchor ?? null });
      if (r.lease) {
        r.lease.claimedAtMs = rec.claimedAtMs;
        r.lease.expiresAtMs = rec.expiresAtMs;
      }
    }
  }
  return mgr;
}

export function claimDriftHemisphere(
  state: MatchState,
  weight: MechWeightKey,
  hemisphere: DriftHemisphere,
  playerId: string,
  nowMs: number,
  options?: { pos?: Partial<Vec3> | null; anchor?: Partial<Vec3> | null; ttlMs?: number; walkAwayRadiusM?: number },
): { ok: boolean; reason?: string; drift: DriftState; multiplier: number; lease?: LeaseEntry | null } {
  if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
  const ttlMs = options?.ttlMs ?? DRIFT_LEASE_TTL_MS;
  const walkAwayRadiusM = options?.walkAwayRadiusM ?? DRIFT_WALK_AWAY_RADIUS_M;
  tickDriftSeatLeases(state, nowMs);
  const pair = state.driftLeases[weight];
  const other: DriftHemisphere = hemisphere === "left" ? "right" : "left";
  if (pair[other]?.holderId === playerId) {
    const d = syncDriftFromLeases(state, weight, false);
    return { ok: false, reason: "already-seated-other-hemisphere", drift: d, multiplier: getDriftSyncMultiplier(state, weight) };
  }
  const existing = pair[hemisphere];
  if (existing && existing.holderId !== playerId && existing.expiresAtMs > nowMs) {
    const d = syncDriftFromLeases(state, weight, false);
    return { ok: false, reason: "seat-occupied", drift: d, multiplier: getDriftSyncMultiplier(state, weight) };
  }
  const mgr = hydrateWeightLease(state, weight, nowMs, ttlMs, walkAwayRadiusM);
  const res = mgr.claim(hemisphere, playerId, nowMs, { pos: options?.pos ?? null, anchor: options?.anchor ?? null });
  pair[hemisphere] = res.lease ?? null;
  const drift = syncDriftFromLeases(state, weight, true);
  return { ok: res.ok, reason: res.reason, drift, multiplier: getDriftSyncMultiplier(state, weight), lease: pair[hemisphere] };
}

export function renewDriftHemisphere(
  state: MatchState,
  weight: MechWeightKey,
  hemisphere: DriftHemisphere,
  playerId: string,
  nowMs: number,
  pos?: Partial<Vec3> | null,
  ttlMs = DRIFT_LEASE_TTL_MS,
): { ok: boolean; reason?: string; lease?: LeaseEntry | null } {
  if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
  const pair = state.driftLeases[weight];
  const rec = pair[hemisphere];
  if (!rec || rec.expiresAtMs <= nowMs) {
    pair[hemisphere] = null;
    syncDriftFromLeases(state, weight, false);
    return { ok: false, reason: "vacant", lease: null };
  }
  if (rec.holderId !== playerId) return { ok: false, reason: "not-holder", lease: rec };
  rec.expiresAtMs = nowMs + Math.max(1000, ttlMs);
  if (pos) rec.pos = { ...pos };
  return { ok: true, lease: { ...rec } };
}

export function releaseDriftHemisphere(
  state: MatchState,
  weight: MechWeightKey,
  playerId: string,
  hemisphere?: DriftHemisphere,
): DriftState {
  if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
  const pair = state.driftLeases[weight];
  for (const hemi of hemisphere ? [hemisphere] : (["left", "right"] as const)) {
    if (pair[hemi]?.holderId === playerId) pair[hemi] = null;
  }
  return syncDriftFromLeases(state, weight, false);
}

export function tickDriftSeatLeases(
  state: MatchState,
  nowMs: number,
  positionsByHolder?: Record<string, Partial<Vec3>>,
  walkAwayRadiusM = DRIFT_WALK_AWAY_RADIUS_M,
): Array<{ weight: MechWeightKey; hemisphere: DriftHemisphere; holderId: string; reason: "timeout" | "walk-away" }> {
  if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
  const released: Array<{ weight: MechWeightKey; hemisphere: DriftHemisphere; holderId: string; reason: "timeout" | "walk-away" }> = [];
  for (const weight of ALL_MECH_WEIGHT_KEYS) {
    const pair = state.driftLeases[weight];
    let changed = false;
    for (const hemi of ["left", "right"] as const) {
      const rec = pair[hemi];
      if (!rec) continue;
      if (positionsByHolder && positionsByHolder[rec.holderId]) {
        rec.pos = { ...positionsByHolder[rec.holderId] };
      }
      if (nowMs >= rec.expiresAtMs) {
        released.push({ weight, hemisphere: hemi, holderId: rec.holderId, reason: "timeout" });
        pair[hemi] = null;
        changed = true;
      } else if (walkAwayRadiusM > 0 && rec.pos && rec.anchor) {
        const dist = Math.hypot((rec.pos.x ?? 0) - (rec.anchor.x ?? 0), (rec.pos.z ?? 0) - (rec.anchor.z ?? 0));
        if (dist > walkAwayRadiusM) {
          released.push({ weight, hemisphere: hemi, holderId: rec.holderId, reason: "walk-away" });
          pair[hemi] = null;
          changed = true;
        }
      }
    }
    if (changed) syncDriftFromLeases(state, weight, false);
  }
  return released;
}

export function getDriftSyncMultiplier(state: MatchState, weight: MechWeightKey, harmonicBonusPct = 0): number {
  const d = state.mechDrift?.[weight];
  if (!d?.driftActive) return 1.0;
  const bonus = Math.max(0, Math.min(0.2, harmonicBonusPct));
  return Math.round((1.2 + bonus) * 100) / 100;
}

export function joinNeuralDrift(
  state: MatchState,
  weight: MechWeightKey,
  playerId: string,
  role: DriftRole,
): DriftState {
  if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
  const d = state.mechDrift[weight];
  if (role === "pilot") d.pilotId = playerId;
  else d.coPilotId = playerId;

  const bothLinked = Boolean(d.pilotId && d.coPilotId);
  d.driftActive = bothLinked;
  d.driftSyncPct = bothLinked ? 100 : d.pilotId || d.coPilotId ? 50 : 0;
  if (bothLinked) {
    dispatchVoiceCue(state, "drift_sync");
  }
  return d;
}

export function leaveNeuralDrift(
  state: MatchState,
  weight: MechWeightKey,
  playerId: string,
): DriftState {
  if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
  const d = state.mechDrift[weight];
  if (d.pilotId === playerId) d.pilotId = null;
  if (d.coPilotId === playerId) d.coPilotId = null;
  if (state.driftLeases?.[weight]) {
    if (state.driftLeases[weight].left?.holderId === playerId) state.driftLeases[weight].left = null;
    if (state.driftLeases[weight].right?.holderId === playerId) state.driftLeases[weight].right = null;
  }
  d.driftActive = Boolean(d.pilotId && d.coPilotId);
  d.driftSyncPct = d.driftActive ? 100 : d.pilotId || d.coPilotId ? 50 : 0;
  return d;
}

export function getDriftDamageMultiplier(state: MatchState, weight: MechWeightKey): number {
  return state.mechDrift?.[weight]?.driftActive ? 1.2 : 1.0;
}

export function cycleHoloMapPing(state: MatchState): string {
  const overlays = [
    "[HOLO-MAP: 6 JAEGERS ONLINE | BREACH BOSS EAST | HARDPOINTS A/B/C]",
    "[HOLO-MAP: WEST HANGAR BAYS 01-03 | NORTH SPECIALIST WING BAYS 04-06]",
    "[HOLO-MAP: ORBITAL DROP ZONE SOUTH | REPAIR BAY WEST | FUEL CELLS ARMED]",
  ];
  const nextIdx = ((state.holoMapPingIndex ?? 0) + 1) % overlays.length;
  state.holoMapPingIndex = nextIdx;
  const banner = overlays[nextIdx];
  pushKillFeed(state, banner);
  return banner;
}

export function pullOverheadEjectHandle(
  state: MatchState,
  weight: MechWeightKey,
  playerId: string,
  nowMs = 0,
): { nuclear: boolean; voiceCue: string; totalDamage: number } {
  if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
  const v = state.mechVitals[weight];
  const dmgState = getDamageState(v.hull, v.maxHull);
  leaveNeuralDrift(state, weight, playerId);
  const voiceCue = dispatchVoiceCue(state, "nuclear_eject");

  if (dmgState === "doomed" || dmgState === "critical") {
    const nuke = triggerNuclearEject(state, weight, playerId, nowMs);
    return { nuclear: true, voiceCue, totalDamage: nuke.totalDamage };
  }

  const player = state.players[playerId];
  if (player) ejectFromTitan(player);
  return { nuclear: false, voiceCue, totalDamage: 0 };
}

export const WEATHER_PRESET_ORDER: readonly WeatherPreset[] = [
  "golden_dusk",
  "monsoon_storm",
  "neon_night_ops",
  "red_alert_breach",
];

export const WEATHER_LABELS: Record<WeatherPreset, string> = {
  golden_dusk: "GOLDEN DUSK",
  monsoon_storm: "MONSOON STORM",
  neon_night_ops: "NEON NIGHT OPS",
  red_alert_breach: "RED ALERT BREACH",
};

export const PILOT_GADGET_ORDER: readonly PilotGadgetId[] = [
  "a_wall",
  "sonar_blade",
  "holo_decoy",
  "anti_titan_turret",
];

export function createInitialMechModules(): Record<MechWeightKey, ModularLoadout> {
  return {
    light: { primary: "plasmacaster", ordnance: "chain_blade", defense: "phase_dash" },
    medium: { primary: "plasmacaster", ordnance: "salvo_6x", defense: "vortex_shield" },
    heavy: { primary: "rotary", ordnance: "seismic_slam", defense: "thermal_smoke" },
    sniper: { primary: "railgun", ordnance: "cluster_bomb", defense: "phase_dash" },
    support: { primary: "plasmacaster", ordnance: "salvo_6x", defense: "vortex_shield" },
    triarm: { primary: "thermal_flamer", ordnance: "chain_blade", defense: "thermal_smoke" },
  };
}

export function swapJaegerModule(
  state: MatchState,
  weight: MechWeightKey,
  slot: ModuleSlot,
  moduleId: PrimaryModuleId | OrdnanceModuleId | DefenseModuleId,
): ModularLoadout {
  if (!state.mechModules) state.mechModules = createInitialMechModules();
  const mod = state.mechModules[weight];
  if (slot === "primary") mod.primary = moduleId as PrimaryModuleId;
  else if (slot === "ordnance") mod.ordnance = moduleId as OrdnanceModuleId;
  else mod.defense = moduleId as DefenseModuleId;
  pushKillFeed(state, `[MODULAR BAY] ${weight.toUpperCase()} ${slot.toUpperCase()} -> ${moduleId}`);
  return mod;
}

export function triggerPilotGrapple(
  state: MatchState,
  playerId: string,
  nodeId: string,
): { grappled: boolean; nodeId: string; targetPos: { x: number; y: number; z: number } } {
  const nodePositions: Record<string, { x: number; y: number; z: number }> = {
    GrappleNode_1: { x: -56, y: 18.2, z: -36 },
    GrappleNode_2: { x: -56, y: 18.2, z: 36 },
    GrappleNode_3: { x: 42, y: 20.0, z: -28 },
    GrappleNode_4: { x: 42, y: 20.0, z: 28 },
  };
  const targetPos = nodePositions[nodeId] ?? { x: -56, y: 18.2, z: 0 };
  const player = state.players[playerId];
  if (player) {
    pushKillFeed(state, `[GRAPPLE ZIP] ${player.name} -> ${nodeId}`);
  }
  return { grappled: true, nodeId, targetPos };
}

export function stealPowerBattery(
  state: MatchState,
  playerId: string,
  targetId: string,
  nowMs = 0,
): { stolen: boolean; damage: number; targetId: string; carryingBattery: boolean } {
  const player = state.players[playerId];
  if (!player) {
    return { stolen: false, damage: 0, targetId, carryingBattery: false };
  }
  const damage = 400;
  const resolved =
    targetId === SCENE_IDS.rodeoBatteries.boss || targetId === SCENE_IDS.bossSiegeUnit
      ? SCENE_IDS.bossSiegeUnit
      : targetId === SCENE_IDS.rodeoBatteries.dummy2
        ? "ArmoredMechDummy_2"
        : "ArmoredMechDummy_1";

  if (resolved === SCENE_IDS.bossSiegeUnit) {
    applyBossDamage(state, damage, false, playerId, nowMs);
  } else {
    applyDroneHit(state, playerId, resolved, damage, nowMs);
    recordRangeShot(state, true, damage, false, nowMs);
  }

  player.carryingBattery = true;
  addDropMeter(player, 20);
  pushKillFeed(state, `[BATTERY RIPPED!] ${player.name} -> ${resolved} (400 DMG)`);
  return { stolen: true, damage, targetId: resolved, carryingBattery: true };
}

export function deliverPowerBattery(
  state: MatchState,
  playerId: string,
  friendlyWeight: MechWeightKey,
): { delivered: boolean; shieldRestored: number; coreMeter: number } {
  const player = state.players[playerId];
  if (!player || !player.carryingBattery) {
    return { delivered: false, shieldRestored: 0, coreMeter: player?.coreMeter ?? 0 };
  }
  if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
  const v = state.mechVitals[friendlyWeight];
  player.carryingBattery = false;
  const shieldRestored = 350;
  const newShield = v.shield + shieldRestored;
  if (newShield > v.maxShield) {
    v.overshield += newShield - v.maxShield;
    v.shield = v.maxShield;
  } else {
    v.shield = newShield;
  }
  player.coreMeter = Math.min(100, player.coreMeter + 25);
  pushKillFeed(state, `[BATTERY DELIVERED] +350 SHIELD & +25% CORE (${friendlyWeight.toUpperCase()})`);
  return { delivered: true, shieldRestored, coreMeter: player.coreMeter };
}

export function getGadgetDamageMultiplier(state: MatchState): number {
  return state.activeGadget === "a_wall" ? 1.35 : 1.0;
}

export function deployPilotGadget(
  state: MatchState,
  playerId: string,
  gadget: PilotGadgetId,
): { deployed: boolean; gadget: PilotGadgetId; damageMultiplier: number } {
  state.activeGadget = gadget;
  const player = state.players[playerId];
  const damageMultiplier = getGadgetDamageMultiplier(state);
  if (player) {
    pushKillFeed(state, `[GADGET DEPLOYED] ${player.name} -> ${gadget.toUpperCase()}`);
  }
  return { deployed: true, gadget, damageMultiplier };
}

export function setWeatherPreset(state: MatchState, preset: WeatherPreset): WeatherPreset {
  state.weather = preset;
  pushKillFeed(state, `[WEATHER] ${WEATHER_LABELS[preset]}`);
  return preset;
}

export function cycleWeatherPreset(state: MatchState): WeatherPreset {
  const idx = WEATHER_PRESET_ORDER.indexOf(state.weather ?? "golden_dusk");
  const next = WEATHER_PRESET_ORDER[(idx + 1) % WEATHER_PRESET_ORDER.length];
  return setWeatherPreset(state, next);
}

export const MASTERY_CAMO_ORDER: readonly MasteryCamo[] = [
  "standard",
  "obsidian_carbon",
  "shatterdome_gold",
  "mirror_chrome",
  "breach_plasma",
];

export const MASTERY_CAMO_LABELS: Record<MasteryCamo, string> = {
  standard: "STANDARD ISSUE",
  obsidian_carbon: "OBSIDIAN CARBON",
  shatterdome_gold: "SHATTERDOME GOLD",
  mirror_chrome: "MIRROR CHROME",
  breach_plasma: "BREACH PLASMA",
};

export function selectMasteryCamo(state: MatchState, camo: MasteryCamo): MasteryCamo {
  state.activeCamo = camo;
  pushKillFeed(state, `[MASTERY CAMO] ${MASTERY_CAMO_LABELS[camo]}`);
  return camo;
}

export function cycleMasteryCamo(state: MatchState): MasteryCamo {
  const idx = MASTERY_CAMO_ORDER.indexOf(state.activeCamo ?? "standard");
  const next = MASTERY_CAMO_ORDER[(idx + 1) % MASTERY_CAMO_ORDER.length];
  return selectMasteryCamo(state, next);
}

export function computeUnlockedCamos(
  state: MatchState,
  player?: PlayerState,
): MasteryCamo[] {
  const unlocked: MasteryCamo[] = ["standard"];
  if ((player?.kills ?? 0) >= 1 || (state.rangeTelemetry?.totalDamage ?? 0) >= 500) {
    unlocked.push("obsidian_carbon");
  }
  if ((state.rangeTelemetry?.critsLanded ?? 0) >= 3 || (state.duel?.winStreak ?? 0) >= 1) {
    unlocked.push("shatterdome_gold");
  }
  if (state.bestGauntletSec !== null || (state.coreUltimatesUsed ?? 0) >= 1) {
    unlocked.push("mirror_chrome");
  }
  if (state.breach?.victory) {
    unlocked.push("breach_plasma");
  }
  return unlocked;
}

export function recordHallOfLegends(
  state: MatchState,
  playerId: string,
  score: number,
  rank: PilotRank,
  medals: MedalId[],
  nowMs = 0,
): HallOfLegendsEntry[] {
  if (!Array.isArray(state.hallOfLegends)) state.hallOfLegends = [];
  const name = state.players[playerId]?.name ?? playerId;
  const entry: HallOfLegendsEntry = {
    playerId,
    name,
    score,
    rank,
    medals: [...medals],
    recordedAtMs: nowMs,
  };
  const filtered = state.hallOfLegends.filter((e) => e.playerId !== playerId);
  filtered.push(entry);
  filtered.sort((a, b) => b.score - a.score);
  state.hallOfLegends = filtered.slice(0, 10);
  pushKillFeed(state, `[HALL OF LEGENDS] ${name} — ${rank} (${score} PTS)`);
  return state.hallOfLegends;
}

export function runLaunchSoakCheck(): {
  passed: boolean;
  modesChecked: number;
  jaegersChecked: number;
  errors: string[];
} {
  const errors: string[] = [];
  const launchModes: readonly GameMode[] = [
    "jaeger_brawl",
    "attrition",
    "king_of_shatterdome",
    "breach_defense",
    "reactor_convoy",
    "jaeger_duel",
    "proving_grounds",
  ];
  for (const mode of launchModes) {
    const m = createInitialMatch(mode, 1000);
    ensurePlayer(m, "soak-p1", "SoakPilot", "militia");
    startRound(m, mode, 2000);
    if (m.phase !== "playing" || m.mode !== mode) {
      errors.push(`mode ${mode} failed to start`);
    }
  }
  const m2 = createInitialMatch("breach_defense", 1000);
  const p = ensurePlayer(m2, "soak-p1", "SoakPilot", "militia");
  startRound(m2, "breach_defense", 2000);
  for (const weight of ALL_MECH_WEIGHT_KEYS) {
    p.coreMeter = 100;
    const core = activateReactorCore(m2, weight, "soak-p1", 3000);
    if (!core.activated) {
      errors.push(`jaeger ${weight} core failed`);
    }
    resetRangeTargets(m2);
  }
  return {
    passed: errors.length === 0,
    modesChecked: launchModes.length,
    jaegersChecked: ALL_MECH_WEIGHT_KEYS.length,
    errors,
  };
}

export const BRAND_ORDER: readonly BrandId[] = [
  "valkyrie",
  "aegis",
  "ironforge",
  "apex",
  "hyperion",
];

export const BRAND_SPECS: Record<BrandId, BrandSpec> = {
  valkyrie: {
    id: "valkyrie",
    code: "VKD",
    label: "VALKYRIE DYNAMICS",
    shortLabel: "VKD",
    primaryHex: "#DCE4EE",
    secondaryHex: "#2563EB",
    accentHex: "#1CD6FF",
    materialPrefix: "ValkyrieDynamics",
  },
  aegis: {
    id: "aegis",
    code: "ADS",
    label: "AEGIS DEFENSE",
    shortLabel: "ADS",
    primaryHex: "#5E7C64",
    secondaryHex: "#C7B28E",
    accentHex: "#28E5C0",
    materialPrefix: "AegisDefense",
  },
  ironforge: {
    id: "ironforge",
    code: "IFH",
    label: "IRONFORGE HEAVY",
    shortLabel: "IFH",
    primaryHex: "#5A6573",
    secondaryHex: "#F59E0B",
    accentHex: "#FF6A2B",
    materialPrefix: "IronforgeHeavy",
  },
  apex: {
    id: "apex",
    code: "AVS",
    label: "APEX SYNDICATE",
    shortLabel: "AVS",
    primaryHex: "#3E444E",
    secondaryHex: "#E11D48",
    accentHex: "#FF5A26",
    materialPrefix: "ApexSyndicate",
  },
  hyperion: {
    id: "hyperion",
    code: "HPL",
    label: "HYPERION LABS",
    shortLabel: "HPL",
    primaryHex: "#333A45",
    secondaryHex: "#F5C542",
    accentHex: "#FFB82E",
    materialPrefix: "HyperionLabs",
  },
};

export const MECH_SPECS: Record<MechClass, MechSpec> = {
  strider: {
    id: "strider",
    titanClass: "striker",
    weightClass: "LIGHT",
    callsign: "VKD-01 STRIDER",
    defaultBrand: "valkyrie",
    label: "STRIDER",
    sceneId: SCENE_IDS.mechs.strider,
    topSpeedMps: 11.0,
    turnRateDegPerSec: 110,
    dashImpulse: 16,
    dashRechargeMs: 3500,
    fireRateRps: 4.5,
    damagePerShot: 55,
    primaryBurstCount: 3,
    theoreticalDps: Math.round(4.5 * 55),
    maxHp: 820,
    maxShield: 200,
    doomedHp: 180,
    dashes: 3,
    primaryWeapon: "Twin Plasma Pulse Repeaters",
    ordnance: "Arc Chain-Blade Shockwave",
    ordnanceSpec: {
      id: "chain_blade",
      label: "Arc Chain-Blade Shockwave",
      projectiles: 3,
      damagePerHit: 85,
      splashRadiusM: 18,
      cooldownMs: 5000,
      coreGain: 18,
    },
    coreName: "Sword Core",
  },
  vanguard: {
    id: "vanguard",
    titanClass: "vanguard",
    weightClass: "MEDIUM",
    callsign: "ADS-02 VANGUARD",
    defaultBrand: "aegis",
    label: "VANGUARD",
    sceneId: SCENE_IDS.mechs.vanguard,
    topSpeedMps: 8.5,
    turnRateDegPerSec: 80,
    dashImpulse: 12,
    dashRechargeMs: 4500,
    fireRateRps: 6.0,
    damagePerShot: 45,
    primaryBurstCount: 1,
    theoreticalDps: Math.round(6.0 * 45),
    maxHp: 1000,
    maxShield: 300,
    doomedHp: 220,
    dashes: 2,
    primaryWeapon: "I-19 Plasmacaster",
    ordnance: "6-Tube Micro-Missile Salvo",
    ordnanceSpec: {
      id: "missile_salvo",
      label: "6-Tube Micro-Missile Salvo",
      projectiles: 6,
      damagePerHit: 48,
      splashRadiusM: 12,
      cooldownMs: 6500,
      coreGain: 22,
    },
    coreName: "Upgrade Core",
  },
  colossus: {
    id: "colossus",
    titanClass: "heavy",
    weightClass: "HEAVY",
    callsign: "IFH-03 COLOSSUS",
    defaultBrand: "ironforge",
    label: "COLOSSUS",
    sceneId: SCENE_IDS.mechs.colossus,
    topSpeedMps: 6.0,
    turnRateDegPerSec: 55,
    dashImpulse: 8,
    dashRechargeMs: 6000,
    fireRateRps: 10.0,
    damagePerShot: 32,
    primaryBurstCount: 5,
    theoreticalDps: Math.round(10.0 * 32),
    maxHp: 1350,
    maxShield: 400,
    doomedHp: 280,
    dashes: 1,
    primaryWeapon: "6-Barrel Rotary Autocannon",
    ordnance: "Seismic Ground Slam",
    ordnanceSpec: {
      id: "seismic_slam",
      label: "Seismic Ground Slam",
      projectiles: 4,
      damagePerHit: 110,
      splashRadiusM: 35,
      cooldownMs: 7500,
      coreGain: 25,
    },
    coreName: "Smart Core",
  },
  phantom: {
    id: "phantom",
    titanClass: "striker",
    weightClass: "SNIPER",
    callsign: "VKD-04 PHANTOM",
    defaultBrand: "valkyrie",
    label: "PHANTOM",
    sceneId: SCENE_IDS.mechs.phantom,
    topSpeedMps: 10.2,
    turnRateDegPerSec: 95,
    dashImpulse: 15,
    dashRechargeMs: 3800,
    fireRateRps: 1.5,
    damagePerShot: 165,
    primaryBurstCount: 1,
    theoreticalDps: Math.round(1.5 * 165),
    maxHp: 880,
    maxShield: 380,
    doomedHp: 190,
    dashes: 2,
    primaryWeapon: "Electromagnetic Railgun",
    ordnance: "Optical Cloak",
    ordnanceSpec: {
      id: "optical_cloak",
      label: "Optical Cloak + Rail Overcharge",
      projectiles: 2,
      damagePerHit: 145,
      splashRadiusM: 8,
      cooldownMs: 6000,
      coreGain: 20,
    },
    coreName: "Rail Core",
  },
  aegisPrime: {
    id: "aegisPrime",
    titanClass: "vanguard",
    weightClass: "SUPPORT",
    callsign: "ADS-05 AEGIS-PRIME",
    defaultBrand: "aegis",
    label: "AEGIS-PRIME",
    sceneId: SCENE_IDS.mechs.aegisPrime,
    topSpeedMps: 7.8,
    turnRateDegPerSec: 72,
    dashImpulse: 11,
    dashRechargeMs: 4500,
    fireRateRps: 4.0,
    damagePerShot: 52,
    primaryBurstCount: 2,
    theoreticalDps: Math.round(4.0 * 52),
    maxHp: 1280,
    maxShield: 620,
    doomedHp: 240,
    dashes: 2,
    primaryWeapon: "Ally Repair Beam Caster",
    ordnance: "Energy Dome Shield",
    ordnanceSpec: {
      id: "energy_dome",
      label: "Energy Dome Shield",
      projectiles: 2,
      damagePerHit: 75,
      splashRadiusM: 22,
      cooldownMs: 7000,
      coreGain: 22,
    },
    coreName: "Aegis Core",
  },
  typhoonX: {
    id: "typhoonX",
    titanClass: "striker",
    weightClass: "TRI-ARM",
    callsign: "AVS-06 TYPHOON-X",
    defaultBrand: "apex",
    label: "TYPHOON-X",
    sceneId: SCENE_IDS.mechs.typhoonX,
    topSpeedMps: 9.6,
    turnRateDegPerSec: 102,
    dashImpulse: 14,
    dashRechargeMs: 3400,
    fireRateRps: 6.5,
    damagePerShot: 46,
    primaryBurstCount: 3,
    theoreticalDps: Math.round(6.5 * 46),
    maxHp: 1040,
    maxShield: 400,
    doomedHp: 210,
    dashes: 3,
    primaryWeapon: "Twin Plasma Saw-Blades + Plasma Cannon",
    ordnance: "Thundercloud Saw Cleave",
    ordnanceSpec: {
      id: "plasma_saw_cleave",
      label: "Thundercloud Saw Cleave",
      projectiles: 4,
      damagePerHit: 95,
      splashRadiusM: 20,
      cooldownMs: 5500,
      coreGain: 24,
    },
    coreName: "Sawstorm Core",
  },
};

export interface ConsoleCommandSpec {
  weight: MechWeightKey;
  mechClass: MechClass;
  weaponKind: WeaponId;
  sceneId: string;
  dashImpulse: number;
}

export const MECH_CONSOLE_SPECS: Record<MechWeightKey, ConsoleCommandSpec> = {
  light: {
    weight: "light",
    mechClass: "strider",
    weaponKind: "mech_light",
    sceneId: SCENE_IDS.mechs.strider,
    dashImpulse: MECH_SPECS.strider.dashImpulse,
  },
  medium: {
    weight: "medium",
    mechClass: "vanguard",
    weaponKind: "mech_medium",
    sceneId: SCENE_IDS.mechs.vanguard,
    dashImpulse: MECH_SPECS.vanguard.dashImpulse,
  },
  heavy: {
    weight: "heavy",
    mechClass: "colossus",
    weaponKind: "mech_heavy",
    sceneId: SCENE_IDS.mechs.colossus,
    dashImpulse: MECH_SPECS.colossus.dashImpulse,
  },
  sniper: {
    weight: "sniper",
    mechClass: "phantom",
    weaponKind: "mech_sniper",
    sceneId: SCENE_IDS.mechs.phantom,
    dashImpulse: MECH_SPECS.phantom.dashImpulse,
  },
  support: {
    weight: "support",
    mechClass: "aegisPrime",
    weaponKind: "mech_support",
    sceneId: SCENE_IDS.mechs.aegisPrime,
    dashImpulse: MECH_SPECS.aegisPrime.dashImpulse,
  },
  triarm: {
    weight: "triarm",
    mechClass: "typhoonX",
    weaponKind: "mech_triarm",
    sceneId: SCENE_IDS.mechs.typhoonX,
    dashImpulse: MECH_SPECS.typhoonX.dashImpulse,
  },
};

export function selectNextLiveRangeTarget(state: MatchState): string | null {
  const priorityOrder = [
    "ArmoredMechDummy_1",
    "ArmoredMechDummy_2",
    "RangeTarget_25m",
    "RangeTarget_50m",
    "RangeTarget_75m",
    ...SCENE_IDS.targetDrones,
  ];
  for (const id of priorityOrder) {
    if (state.drones?.[id]?.alive) return id;
  }
  return null;
}

export function listLiveRangeTargets(state: MatchState): string[] {
  const priorityOrder = [
    "ArmoredMechDummy_1",
    "ArmoredMechDummy_2",
    "RangeTarget_25m",
    "RangeTarget_50m",
    "RangeTarget_75m",
    ...SCENE_IDS.targetDrones,
  ];
  return priorityOrder.filter((id) => Boolean(state.drones?.[id]?.alive));
}

export function createInitialMechDash(): Record<MechWeightKey, DashChargeState> {
  return {
    light: {
      charges: MECH_SPECS.strider.dashes,
      maxCharges: MECH_SPECS.strider.dashes,
      rechargeMs: MECH_SPECS.strider.dashRechargeMs,
      nextRechargeAtMs: 0,
      ordnanceReadyAtMs: 0,
    },
    medium: {
      charges: MECH_SPECS.vanguard.dashes,
      maxCharges: MECH_SPECS.vanguard.dashes,
      rechargeMs: MECH_SPECS.vanguard.dashRechargeMs,
      nextRechargeAtMs: 0,
      ordnanceReadyAtMs: 0,
    },
    heavy: {
      charges: MECH_SPECS.colossus.dashes,
      maxCharges: MECH_SPECS.colossus.dashes,
      rechargeMs: MECH_SPECS.colossus.dashRechargeMs,
      nextRechargeAtMs: 0,
      ordnanceReadyAtMs: 0,
    },
    sniper: {
      charges: MECH_SPECS.phantom.dashes,
      maxCharges: MECH_SPECS.phantom.dashes,
      rechargeMs: MECH_SPECS.phantom.dashRechargeMs,
      nextRechargeAtMs: 0,
      ordnanceReadyAtMs: 0,
    },
    support: {
      charges: MECH_SPECS.aegisPrime.dashes,
      maxCharges: MECH_SPECS.aegisPrime.dashes,
      rechargeMs: MECH_SPECS.aegisPrime.dashRechargeMs,
      nextRechargeAtMs: 0,
      ordnanceReadyAtMs: 0,
    },
    triarm: {
      charges: MECH_SPECS.typhoonX.dashes,
      maxCharges: MECH_SPECS.typhoonX.dashes,
      rechargeMs: MECH_SPECS.typhoonX.dashRechargeMs,
      nextRechargeAtMs: 0,
      ordnanceReadyAtMs: 0,
    },
  };
}

export function tickDashRecharge(state: MatchState, nowMs: number): void {
  if (!state.mechDash) {
    state.mechDash = createInitialMechDash();
  }
  for (const key of ALL_MECH_WEIGHT_KEYS) {
    const dash = state.mechDash[key];
    if (!dash) continue;
    while (dash.charges < dash.maxCharges && dash.nextRechargeAtMs > 0 && nowMs >= dash.nextRechargeAtMs) {
      dash.charges += 1;
      dash.nextRechargeAtMs =
        dash.charges < dash.maxCharges ? dash.nextRechargeAtMs + dash.rechargeMs : 0;
    }
  }
}

export function consumeDashCharge(
  state: MatchState,
  weight: MechWeightKey,
  nowMs: number,
): { ok: boolean; chargesLeft: number; maxCharges: number; nextRechargeAtMs: number } {
  tickDashRecharge(state, nowMs);
  const dash = state.mechDash[weight];
  if (dash.charges <= 0) {
    return {
      ok: false,
      chargesLeft: 0,
      maxCharges: dash.maxCharges,
      nextRechargeAtMs: dash.nextRechargeAtMs,
    };
  }
  const wasFull = dash.charges === dash.maxCharges;
  dash.charges -= 1;
  if (wasFull || dash.nextRechargeAtMs === 0) {
    dash.nextRechargeAtMs = nowMs + dash.rechargeMs;
  }
  return {
    ok: true,
    chargesLeft: dash.charges,
    maxCharges: dash.maxCharges,
    nextRechargeAtMs: dash.nextRechargeAtMs,
  };
}

export interface OrdnanceStrikeResult {
  fired: boolean;
  ordnanceId: OrdnanceId;
  cooldownRemainingMs: number;
  hits: number;
  totalDamage: number;
  targetsDestroyed: number;
  coreMeter: number;
  hitTargetIds: string[];
}

export function applyOrdnanceStrike(
  state: MatchState,
  attackerUid: string,
  weight: MechWeightKey,
  nowMs: number,
): OrdnanceStrikeResult {
  tickDashRecharge(state, nowMs);
  const consoleSpec = MECH_CONSOLE_SPECS[weight];
  const mechSpec = MECH_SPECS[consoleSpec.mechClass];
  const ord = mechSpec.ordnanceSpec;
  const dash = state.mechDash[weight];
  const attacker = state.players[attackerUid];

  if (nowMs < dash.ordnanceReadyAtMs) {
    return {
      fired: false,
      ordnanceId: ord.id,
      cooldownRemainingMs: dash.ordnanceReadyAtMs - nowMs,
      hits: 0,
      totalDamage: 0,
      targetsDestroyed: 0,
      coreMeter: attacker?.coreMeter ?? 0,
      hitTargetIds: [],
    };
  }

  dash.ordnanceReadyAtMs = nowMs + ord.cooldownMs;

  const liveTargets = listLiveRangeTargets(state);
  let hits = 0;
  let totalDamage = 0;
  let targetsDestroyed = 0;
  const hitTargetIds: string[] = [];

  if (ord.id === "seismic_slam") {
    // 35m radial shockwave hits up to 6 live targets simultaneously
    const targetsToHit = liveTargets.slice(0, 6);
    for (const targetId of targetsToHit) {
      const res = applyDroneHit(state, attackerUid, targetId, ord.damagePerHit, nowMs);
      recordRangeShot(state, res.hit, res.hit ? ord.damagePerHit : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += ord.damagePerHit;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  } else if (ord.id === "missile_salvo") {
    // 6-Tube Micro-Missile Salvo: distributes 6 rockets across live targets
    for (let i = 0; i < ord.projectiles; i++) {
      const currentLive = listLiveRangeTargets(state);
      if (currentLive.length === 0) {
        recordRangeShot(state, false, 0, false, nowMs);
        continue;
      }
      const targetId = currentLive[i % currentLive.length];
      const res = applyDroneHit(state, attackerUid, targetId, ord.damagePerHit, nowMs);
      recordRangeShot(state, res.hit, res.hit ? ord.damagePerHit : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += ord.damagePerHit;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  } else {
    // Arc Chain-Blade Shockwave: wide close-range cleave across up to 3 targets
    const targetsToHit = liveTargets.slice(0, ord.projectiles);
    for (const targetId of targetsToHit) {
      const res = applyDroneHit(state, attackerUid, targetId, ord.damagePerHit, nowMs);
      recordRangeShot(state, res.hit, res.hit ? ord.damagePerHit : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += ord.damagePerHit;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  }

  if (attacker) {
    attacker.coreMeter = Math.min(100, attacker.coreMeter + ord.coreGain);
    pushKillFeed(state, `${attacker.name} -> ${ord.label} (${totalDamage} DMG)`);
  }

  return {
    fired: true,
    ordnanceId: ord.id,
    cooldownRemainingMs: 0,
    hits,
    totalDamage,
    targetsDestroyed,
    coreMeter: attacker?.coreMeter ?? 0,
    hitTargetIds,
  };
}

export const WEAPON_DAMAGE: Record<WeaponId, number> = {
  carbine: 35,
  smg: 25,
  launcher: 120,
  charge_rifle: 90,
  archer_rocket: 140,
  mech_light: MECH_SPECS.strider.damagePerShot,
  mech_medium: MECH_SPECS.vanguard.damagePerShot,
  mech_heavy: MECH_SPECS.colossus.damagePerShot,
  mech_sniper: MECH_SPECS.phantom.damagePerShot,
  mech_support: MECH_SPECS.aegisPrime.damagePerShot,
  mech_triarm: MECH_SPECS.typhoonX.damagePerShot,
};

export function isPilotAntiTitanWeapon(weapon: WeaponId): boolean {
  return weapon === "charge_rifle" || weapon === "archer_rocket" || weapon === "launcher";
}

export const TITAN_SPECS: Record<TitanClass, TitanSpec> = {
  vanguard: {
    id: "vanguard",
    mechClass: "vanguard",
    callsign: MECH_SPECS.vanguard.callsign,
    label: "VANGUARD",
    maxHp: MECH_SPECS.vanguard.maxHp,
    maxShield: MECH_SPECS.vanguard.maxShield,
    doomedHp: MECH_SPECS.vanguard.doomedHp,
    dashes: MECH_SPECS.vanguard.dashes,
    topSpeedMps: MECH_SPECS.vanguard.topSpeedMps,
    turnRateDegPerSec: MECH_SPECS.vanguard.turnRateDegPerSec,
    dashImpulse: MECH_SPECS.vanguard.dashImpulse,
    fireRateRps: MECH_SPECS.vanguard.fireRateRps,
    damagePerShot: MECH_SPECS.vanguard.damagePerShot,
    primaryWeapon: MECH_SPECS.vanguard.primaryWeapon,
    ordnance: MECH_SPECS.vanguard.ordnance,
    coreName: MECH_SPECS.vanguard.coreName,
  },
  striker: {
    id: "striker",
    mechClass: "strider",
    callsign: MECH_SPECS.strider.callsign,
    label: "STRIDER",
    maxHp: MECH_SPECS.strider.maxHp,
    maxShield: MECH_SPECS.strider.maxShield,
    doomedHp: MECH_SPECS.strider.doomedHp,
    dashes: MECH_SPECS.strider.dashes,
    topSpeedMps: MECH_SPECS.strider.topSpeedMps,
    turnRateDegPerSec: MECH_SPECS.strider.turnRateDegPerSec,
    dashImpulse: MECH_SPECS.strider.dashImpulse,
    fireRateRps: MECH_SPECS.strider.fireRateRps,
    damagePerShot: MECH_SPECS.strider.damagePerShot,
    primaryWeapon: MECH_SPECS.strider.primaryWeapon,
    ordnance: MECH_SPECS.strider.ordnance,
    coreName: MECH_SPECS.strider.coreName,
  },
  heavy: {
    id: "heavy",
    mechClass: "colossus",
    callsign: MECH_SPECS.colossus.callsign,
    label: "COLOSSUS",
    maxHp: MECH_SPECS.colossus.maxHp,
    maxShield: MECH_SPECS.colossus.maxShield,
    doomedHp: MECH_SPECS.colossus.doomedHp,
    dashes: MECH_SPECS.colossus.dashes,
    topSpeedMps: MECH_SPECS.colossus.topSpeedMps,
    turnRateDegPerSec: MECH_SPECS.colossus.turnRateDegPerSec,
    dashImpulse: MECH_SPECS.colossus.dashImpulse,
    fireRateRps: MECH_SPECS.colossus.fireRateRps,
    damagePerShot: MECH_SPECS.colossus.damagePerShot,
    primaryWeapon: MECH_SPECS.colossus.primaryWeapon,
    ordnance: MECH_SPECS.colossus.ordnance,
    coreName: MECH_SPECS.colossus.coreName,
  },
};

export const MODE_CONFIG: Record<GameMode, { label: string; scoreLimit: number; durationSec: number }> = {
  tdm: { label: "TEAM DEATHMATCH", scoreLimit: 30, durationSec: 300 },
  attrition: { label: "ATTRITION", scoreLimit: 150, durationSec: 360 },
  titanBrawl: { label: "TITAN BRAWL", scoreLimit: 12, durationSec: 300 },
  gauntlet: { label: "GAUNTLET TIME-TRIAL", scoreLimit: 1, durationSec: 120 },
  jaeger_brawl: { label: "JAEGER BRAWL", scoreLimit: 15, durationSec: 300 },
  king_of_shatterdome: { label: "KING OF SHATTERDOME", scoreLimit: 200, durationSec: 360 },
  breach_defense: { label: "BREACH DEFENSE", scoreLimit: 5, durationSec: 480 },
  reactor_convoy: { label: "REACTOR CONVOY", scoreLimit: 100, durationSec: 420 },
  jaeger_duel: { label: "JAEGER DUEL COLISEUM", scoreLimit: 5, durationSec: 300 },
  proving_grounds: { label: "PROVING GROUNDS", scoreLimit: 999, durationSec: 600 },
};

export const KAIJU_TELEGRAPH_MS = 2500;
export const KAIJU_STAGGER_MS = 4000;
export const KAIJU_RECOVER_MS = 1500;

export function createInitialBreach(): BreachState {
  return {
    wave: 1,
    maxWaves: 5,
    waveEnemiesRemaining: 6,
    bossActive: false,
    bossPhase: 1,
    bossKneeLeftHp: 1200,
    bossKneeRightHp: 1200,
    bossDorsalVentHp: 1500,
    bossHp: BOSS_MAX_HP,
    bossMaxHp: BOSS_MAX_HP,
    bossShield: BOSS_MAX_SHIELD,
    bossMaxShield: BOSS_MAX_SHIELD,
    victory: false,
    kaijuPhase: "coastal_breach",
    staggerPhase: "idle",
    telegraphTargetPart: null,
    telegraphUntilMs: 0,
    staggerUntilMs: 0,
    recoverUntilMs: 0,
    weakPointWindowOpen: false,
    staggerCount: 0,
    kaijuActionLabel: "STANDBY",
  };
}

function pickNextTelegraphPart(b: BreachState): "kneeL" | "kneeR" | "dorsal" | "core" {
  if (b.bossKneeLeftHp > 0) return "kneeL";
  if (b.bossKneeRightHp > 0) return "kneeR";
  if (b.bossDorsalVentHp > 0) return "dorsal";
  return "core";
}

export function stepKaijuTelegraph(
  state: MatchState,
  nowMs: number,
): { staggerPhase: KaijuStaggerPhase; targetPart: "kneeL" | "kneeR" | "dorsal" | "core" | null; weakPointWindowOpen: boolean; transitioned: boolean; label: string } {
  if (!state.breach) state.breach = createInitialBreach();
  const b = state.breach;
  const inGrace = state.deployGraceUntilMs !== undefined && nowMs < state.deployGraceUntilMs;
  if (state.phase !== "playing" || inGrace || !b.bossActive || b.bossHp <= 0 || b.victory) {
    return {
      staggerPhase: b.staggerPhase ?? "idle",
      targetPart: b.telegraphTargetPart ?? null,
      weakPointWindowOpen: Boolean(b.weakPointWindowOpen),
      transitioned: false,
      label: b.kaijuActionLabel ?? "STANDBY",
    };
  }
  const cur = b.staggerPhase ?? "idle";
  let transitioned = false;
  if (cur === "idle") {
    b.staggerPhase = "telegraph";
    b.telegraphTargetPart = pickNextTelegraphPart(b);
    b.telegraphUntilMs = nowMs + KAIJU_TELEGRAPH_MS;
    b.weakPointWindowOpen = false;
    b.kaijuActionLabel = `TELEGRAPH: STRIKE ${b.telegraphTargetPart.toUpperCase()}`;
    pushKillFeed(state, `[KAIJU TELEGRAPH] ${b.kaijuActionLabel}`);
    transitioned = true;
  } else if (cur === "telegraph" && nowMs >= (b.telegraphUntilMs ?? 0)) {
    b.staggerPhase = "recover";
    b.telegraphTargetPart = null;
    b.recoverUntilMs = nowMs + KAIJU_RECOVER_MS;
    b.weakPointWindowOpen = false;
    b.kaijuActionLabel = "RECOVERING STANCE";
    transitioned = true;
  } else if (cur === "staggered" && nowMs >= (b.staggerUntilMs ?? 0)) {
    b.staggerPhase = "recover";
    b.weakPointWindowOpen = false;
    b.recoverUntilMs = nowMs + KAIJU_RECOVER_MS;
    b.kaijuActionLabel = "RECOVERING FROM STAGGER";
    transitioned = true;
  } else if (cur === "recover" && nowMs >= (b.recoverUntilMs ?? 0)) {
    b.staggerPhase = "idle";
    b.telegraphTargetPart = null;
    b.weakPointWindowOpen = false;
    b.kaijuActionLabel = "PATROLLING BREACH";
    transitioned = true;
  }
  return {
    staggerPhase: b.staggerPhase ?? "idle",
    targetPart: b.telegraphTargetPart ?? null,
    weakPointWindowOpen: Boolean(b.weakPointWindowOpen),
    transitioned,
    label: b.kaijuActionLabel ?? "STANDBY",
  };
}

export function createInitialConvoy(): ConvoyState {
  return { progressPct: 0, escorting: false, delivered: false };
}

export function createInitialDuel(): DuelState {
  return { queue: [], championId: null, winStreak: 0, countdownSec: 0, active: false };
}

export function applyBossPartDamage(
  state: MatchState,
  part: "kneeL" | "kneeR" | "dorsal" | "core",
  dmg: number,
  attackerUid?: string,
  nowMs = 0,
): BossDamageResult & { bossPhase: 1 | 2; phaseTriggered: boolean; staggerTriggered: boolean; staggerPhase: KaijuStaggerPhase } {
  if (!state.breach) state.breach = createInitialBreach();
  const b = state.breach;
  b.bossActive = true;
  let phaseTriggered = false;
  let staggerTriggered = false;

  const prevKneeL = b.bossKneeLeftHp;
  const prevKneeR = b.bossKneeRightHp;
  const prevDorsal = b.bossDorsalVentHp;
  if (part === "kneeL") {
    b.bossKneeLeftHp = Math.max(0, b.bossKneeLeftHp - dmg);
  } else if (part === "kneeR") {
    b.bossKneeRightHp = Math.max(0, b.bossKneeRightHp - dmg);
  } else if (part === "dorsal") {
    b.bossDorsalVentHp = Math.max(0, b.bossDorsalVentHp - dmg);
  }

  const brokePartNow =
    (prevKneeL > 0 && b.bossKneeLeftHp === 0) ||
    (prevKneeR > 0 && b.bossKneeRightHp === 0) ||
    (prevDorsal > 0 && b.bossDorsalVentHp === 0);
  const hitTelegraph = b.staggerPhase === "telegraph" && b.telegraphTargetPart === part && dmg > 0;
  if ((brokePartNow || hitTelegraph) && b.staggerPhase !== "staggered") {
    b.staggerPhase = "staggered";
    b.staggerUntilMs = nowMs + KAIJU_STAGGER_MS;
    b.weakPointWindowOpen = true;
    b.telegraphTargetPart = null;
    b.staggerCount = (b.staggerCount ?? 0) + 1;
    b.kaijuActionLabel = "STAGGERED — CORE EXPOSED";
    staggerTriggered = true;
    dispatchVoiceCue(state, "weakpoint_crit");
  }

  const brokenParts =
    (b.bossKneeLeftHp <= 0 ? 1 : 0) +
    (b.bossKneeRightHp <= 0 ? 1 : 0) +
    (b.bossDorsalVentHp <= 0 ? 1 : 0);

  if (b.bossPhase === 1 && brokenParts >= 1) {
    b.bossPhase = 2;
    phaseTriggered = true;
    pushKillFeed(state, "[PHASE 2: CATEGORY-IV ENRAGED!] 2.0x CHEST CORE CRIT EXPOSED!");
  }

  const isCore = part === "core";
  const effectiveDmg =
    isCore && (b.bossPhase === 2 || b.weakPointWindowOpen)
      ? Math.round((dmg * BOSS_PHASE2_CRIT_MULTIPLIER) / WEAKPOINT_CRIT_MULTIPLIER)
      : dmg;

  const res = applyBossDamage(state, effectiveDmg, true, attackerUid, nowMs);
  b.kaijuPhase = resolveKaijuBreachPhase(state).id;
  return {
    ...res,
    bossPhase: b.bossPhase,
    phaseTriggered,
    staggerTriggered,
    staggerPhase: b.staggerPhase ?? "idle",
  };
}

export function tickReactorConvoy(state: MatchState, deltaPct: number): ConvoyState {
  if (!state.convoy) state.convoy = createInitialConvoy();
  if (state.convoy.delivered || deltaPct <= 0) return state.convoy;
  state.convoy.escorting = true;
  const prev = state.convoy.progressPct;
  state.convoy.progressPct = Math.min(100, Math.round((prev + deltaPct) * 10) / 10);
  if (prev < 50 && state.convoy.progressPct >= 50) {
    pushKillFeed(state, "[REACTOR CONVOY] 50% CHECKPOINT REACHED");
  }
  if (state.convoy.progressPct >= 100) {
    state.convoy.delivered = true;
    state.convoy.escorting = false;
    state.militiaScore += 100;
    pushKillFeed(state, "[REACTOR CONVOY DELIVERED!] EAST BREACH SEALED");
    if (state.mode === "reactor_convoy") {
      endRoundToPostmatch(state);
    }
  }
  return state.convoy;
}

export function queueForDuel(state: MatchState, playerId: string): DuelState {
  if (!state.duel) state.duel = createInitialDuel();
  if (!state.duel.queue.includes(playerId)) {
    state.duel.queue.push(playerId);
    pushKillFeed(state, `[DUEL COLISEUM] ${playerId} JOINED QUEUE (${state.duel.queue.length})`);
  }
  if (state.duel.queue.length >= 2 && !state.duel.active) {
    state.duel.active = true;
    state.duel.countdownSec = 3;
    pushKillFeed(state, "[DUEL COLISEUM] MATCH STARTING IN 3... 2... 1...");
  }
  return state.duel;
}

export function recordDuelWinner(state: MatchState, winnerId: string): DuelState {
  if (!state.duel) state.duel = createInitialDuel();
  if (state.duel.championId === winnerId) {
    state.duel.winStreak += 1;
  } else {
    state.duel.championId = winnerId;
    state.duel.winStreak = 1;
  }
  state.duel.active = false;
  state.duel.countdownSec = 0;
  state.duel.queue = state.duel.queue.filter((id) => id === winnerId);
  pushKillFeed(state, `[DUEL CHAMPION] ${winnerId} (${state.duel.winStreak} WIN STREAK)`);
  return state.duel;
}

export function traversePilotTunnel(
  state: MatchState,
  playerId: string,
  entryId: string,
): { destId: string; destPos: { x: number; y: number; z: number } } {
  const routes: Record<string, { destId: string; destPos: { x: number; y: number; z: number } }> = {
    TunnelEntry_West: { destId: "TunnelEntry_Center", destPos: { x: 0, y: 1.2, z: 0 } },
    TunnelEntry_Center: { destId: "TunnelEntry_East", destPos: { x: 54, y: 1.2, z: 0 } },
    TunnelEntry_East: { destId: "TunnelEntry_West", destPos: { x: -54, y: 1.2, z: -28 } },
  };
  const next = routes[entryId] ?? routes.TunnelEntry_West;
  const player = state.players[playerId];
  if (player) {
    pushKillFeed(state, `[PILOT TUNNEL] ${player.name} -> ${next.destId}`);
  }
  return next;
}

export function triggerCraneCrateDrop(
  state: MatchState,
  playerId: string,
  weight: MechWeightKey = "medium",
): { dropped: boolean; coreMeter: number; hull: number; shield: number } {
  const rep = activateSupplyPod(state, "repair", playerId, weight);
  const core = activateSupplyPod(state, "core", playerId, weight);
  pushKillFeed(state, "[CRANE SUPPLY DROP] FULL REPAIR + +50% REACTOR CORE");
  return { dropped: true, coreMeter: core.coreMeter, hull: rep.hull, shield: rep.shield };
}

export function createInitialFuelCells(): Record<string, FuelCellState> {
  const cells: Record<string, FuelCellState> = {};
  for (const id of SCENE_IDS.fuelCells) {
    cells[id] = { id, alive: true, respawnAtMs: 0 };
  }
  return cells;
}

export function startBreachWave(state: MatchState, wave: number): BreachState {
  const clamped = Math.max(1, Math.min(5, Math.floor(wave)));
  if (!state.breach) state.breach = createInitialBreach();
  state.breach.wave = clamped;
  state.breach.waveEnemiesRemaining = 4 + clamped * 2;
  state.breach.victory = false;
  state.drones = createInitialDrones();

  if (clamped >= 5) {
    state.breach.bossActive = true;
    state.breach.bossPhase = 1;
    state.breach.bossKneeLeftHp = 1200;
    state.breach.bossKneeRightHp = 1200;
    state.breach.bossDorsalVentHp = 1500;
    state.breach.bossHp = BOSS_MAX_HP;
    state.breach.bossShield = BOSS_MAX_SHIELD;
    state.breach.kaijuPhase = resolveKaijuBreachPhase(state).id;
    pushKillFeed(state, "[BREACH WAVE 5] 40m CATEGORY-IV MEGA-BOSS DEPLOYED!");
  } else {
    state.breach.bossActive = false;
    state.breach.kaijuPhase = resolveKaijuBreachPhase(state).id;
    pushKillFeed(state, `[BREACH WAVE ${clamped}/5] ${state.breach.waveEnemiesRemaining} HOSTILES INBOUND`);
  }
  return state.breach;
}

export interface BossDamageResult {
  hit: boolean;
  isCrit: boolean;
  finalDamage: number;
  shieldAbsorbed: number;
  hullDamage: number;
  defeated: boolean;
  bossHp: number;
  bossShield: number;
}

export function applyBossDamage(
  state: MatchState,
  dmg: number,
  isWeakpoint: boolean,
  attackerUid?: string,
  nowMs = 0,
): BossDamageResult {
  if (!state.breach) state.breach = createInitialBreach();
  const b = state.breach;
  if (dmg <= 0 || b.bossHp <= 0) {
    return {
      hit: false,
      isCrit: isWeakpoint,
      finalDamage: 0,
      shieldAbsorbed: 0,
      hullDamage: 0,
      defeated: b.bossHp <= 0,
      bossHp: b.bossHp,
      bossShield: b.bossShield,
    };
  }

  b.bossActive = true;
  const finalDamage = isWeakpoint ? Math.round(dmg * WEAKPOINT_CRIT_MULTIPLIER) : Math.round(dmg);
  let remaining = finalDamage;
  let shieldAbsorbed = 0;

  if (b.bossShield > 0) {
    shieldAbsorbed = Math.min(b.bossShield, remaining);
    b.bossShield -= shieldAbsorbed;
    remaining -= shieldAbsorbed;
  }
  const hullDamage = Math.min(b.bossHp, remaining);
  b.bossHp = Math.max(0, b.bossHp - hullDamage);
  b.kaijuPhase = resolveKaijuBreachPhase(state).id;

  const uid = attackerUid ?? Object.keys(state.players)[0];
  const attacker = uid ? state.players[uid] : undefined;
  recordRangeShot(state, true, finalDamage, b.bossHp <= 0, nowMs);

  if (isWeakpoint) {
    state.rangeTelemetry.critsLanded += 1;
    if (attacker) {
      attacker.coreMeter = Math.min(100, attacker.coreMeter + WEAKPOINT_CORE_BONUS);
      pushKillFeed(state, `[CRIT] ${attacker.name} -> BOSS CORE (${finalDamage} DMG)`);
    }
  }

  const defeated = b.bossHp <= 0;
  if (defeated) {
    b.bossActive = false;
    b.victory = true;
    state.militiaScore += 50;
    if (attacker) attacker.kills += 1;
    pushKillFeed(state, "[BREACH VICTORY] 32m BOSS SIEGE UNIT DESTROYED!");
    if (state.mode === "breach_defense") {
      endRoundToPostmatch(state);
    }
  }

  return {
    hit: true,
    isCrit: isWeakpoint,
    finalDamage,
    shieldAbsorbed,
    hullDamage,
    defeated,
    bossHp: b.bossHp,
    bossShield: b.bossShield,
  };
}

export function tickAiPatrol(
  state: MatchState,
  nowMs: number,
): Record<string, { x: number; y: number; z: number }> {
  const positions: Record<string, { x: number; y: number; z: number }> = {};
  const t = nowMs / 1000;
  SCENE_IDS.targetDrones.forEach((id, idx) => {
    if (!state.drones?.[id]?.alive) return;
    const phase = t * (0.55 + idx * 0.08) + idx * 1.1;
    const baseZ = -32 + idx * 13;
    positions[id] = {
      x: Math.round((32 + Math.cos(phase) * 9) * 100) / 100,
      y: Math.round((6.5 + Math.sin(phase * 1.4) * 2.2) * 100) / 100,
      z: Math.round((baseZ + Math.sin(phase) * 6) * 100) / 100,
    };
  });
  return positions;
}

export function tickFuelCellRespawns(state: MatchState, nowMs: number): string[] {
  if (!state.fuelCells) state.fuelCells = createInitialFuelCells();
  const respawned: string[] = [];
  for (const cell of Object.values(state.fuelCells)) {
    if (!cell.alive && cell.respawnAtMs > 0 && nowMs >= cell.respawnAtMs) {
      cell.alive = true;
      cell.respawnAtMs = 0;
      respawned.push(cell.id);
    }
  }
  return respawned;
}

export interface FuelCellExplosionResult {
  exploded: boolean;
  cellId: string;
  splashHits: number;
  totalSplashDamage: number;
  respawnAtMs: number;
}

export function triggerFuelCellExplosion(
  state: MatchState,
  cellId: string,
  attackerUid?: string,
  nowMs = 0,
): FuelCellExplosionResult {
  tickFuelCellRespawns(state, nowMs);
  const cell = state.fuelCells?.[cellId];
  if (!cell || !cell.alive) {
    return { exploded: false, cellId, splashHits: 0, totalSplashDamage: 0, respawnAtMs: cell?.respawnAtMs ?? 0 };
  }

  cell.alive = false;
  cell.respawnAtMs = nowMs + FUEL_CELL_RESPAWN_MS;

  const uid = attackerUid ?? Object.keys(state.players)[0] ?? "local-pilot";
  let splashHits = 0;
  let totalSplashDamage = 0;

  const targets = listLiveRangeTargets(state).slice(0, 3);
  for (const targetId of targets) {
    const res = applyDroneHit(state, uid, targetId, FUEL_CELL_SPLASH_DAMAGE, nowMs);
    if (res.hit) {
      splashHits += 1;
      totalSplashDamage += FUEL_CELL_SPLASH_DAMAGE;
      recordRangeShot(state, true, FUEL_CELL_SPLASH_DAMAGE, res.destroyed, nowMs);
    }
  }

  if (state.breach?.bossActive && state.breach.bossHp > 0) {
    const bossRes = applyBossDamage(state, FUEL_CELL_SPLASH_DAMAGE, false, uid, nowMs);
    if (bossRes.hit) {
      splashHits += 1;
      totalSplashDamage += bossRes.finalDamage;
    }
  }

  pushKillFeed(state, `[CHAIN EXPLOSION] ${cellId} (${totalSplashDamage} SPLASH DMG)`);
  return {
    exploded: true,
    cellId,
    splashHits,
    totalSplashDamage,
    respawnAtMs: cell.respawnAtMs,
  };
}

export function activateSupplyPod(
  state: MatchState,
  podKind: "core" | "repair",
  playerId: string,
  weight: MechWeightKey = "medium",
): { applied: boolean; podKind: "core" | "repair"; coreMeter: number; hull: number; shield: number } {
  if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
  const player = state.players[playerId];
  const vitals = state.mechVitals[weight];

  if (podKind === "core") {
    if (!player) {
      return { applied: false, podKind, coreMeter: 0, hull: vitals.hull, shield: vitals.shield };
    }
    player.coreMeter = Math.min(100, player.coreMeter + 50);
    pushKillFeed(state, `[SUPPLY POD] ${player.name} +50% REACTOR CORE`);
    return { applied: true, podKind, coreMeter: player.coreMeter, hull: vitals.hull, shield: vitals.shield };
  }

  vitals.hull = Math.min(vitals.maxHull, vitals.hull + 500);
  vitals.shield = vitals.maxShield;
  vitals.weaponHeat = 0;
  vitals.overheated = false;
  pushKillFeed(state, `[REPAIR BAY] +500 HULL & FULL SHIELDS RESTORED`);
  return {
    applied: true,
    podKind,
    coreMeter: player?.coreMeter ?? 0,
    hull: vitals.hull,
    shield: vitals.shield,
  };
}

export function createInitialHardpoints(): Record<HardpointId, HardpointState> {
  return {
    Hardpoint_Alpha: {
      id: "Hardpoint_Alpha",
      label: "A",
      owner: null,
      captureProgress: 0,
      contested: false,
    },
    Hardpoint_Bravo: {
      id: "Hardpoint_Bravo",
      label: "B",
      owner: null,
      captureProgress: 0,
      contested: false,
    },
    Hardpoint_Charlie: {
      id: "Hardpoint_Charlie",
      label: "C",
      owner: null,
      captureProgress: 0,
      contested: false,
    },
  };
}

export function addDropMeter(player: PlayerState, amount: number): number {
  player.dropMeter = Math.min(100, Math.max(0, Math.round((player.dropMeter + amount) * 10) / 10));
  return player.dropMeter;
}

export interface JaegerDropResult {
  dropped: boolean;
  weight: MechWeightKey;
  callsign: string;
  dropMeter: number;
}

export function triggerJaegerDrop(
  state: MatchState,
  weight: MechWeightKey,
  playerId: string,
  nowMs = 0,
): JaegerDropResult {
  const spec = MECH_SPECS[MECH_CONSOLE_SPECS[weight].mechClass];
  const player = state.players[playerId];
  if (!player || player.dropMeter < 100) {
    return {
      dropped: false,
      weight,
      callsign: spec.callsign,
      dropMeter: player?.dropMeter ?? 0,
    };
  }

  player.dropMeter = 0;
  player.titanClass = spec.titanClass;
  player.inTitan = false;
  embarkTitan(player);
  state.lastDropCall = { weight, playerId, calledAtMs: nowMs };
  pushKillFeed(state, `[JAEGER DROP INBOUND!] ${player.name} -> ${spec.callsign}`);
  return {
    dropped: true,
    weight,
    callsign: spec.callsign,
    dropMeter: 0,
  };
}

export function tickHardpoints(
  state: MatchState,
  occupants: Partial<Record<HardpointId, Team | "contested" | null>>,
  dtMs: number,
): HardpointId[] {
  if (dtMs <= 0) return [];
  if (!state.hardpoints) {
    state.hardpoints = createInitialHardpoints();
  }
  const dtSec = dtMs / 1000;
  const newlyCaptured: HardpointId[] = [];

  for (const hpId of ["Hardpoint_Alpha", "Hardpoint_Bravo", "Hardpoint_Charlie"] as const) {
    const hp = state.hardpoints[hpId];
    const occ = occupants[hpId] ?? null;
    if (occ === "contested") {
      hp.contested = true;
    } else {
      hp.contested = false;
      if (occ === "militia") {
        hp.captureProgress = Math.min(100, hp.captureProgress + 25 * dtSec);
        if (hp.captureProgress >= 100 && hp.owner !== "militia") {
          hp.owner = "militia";
          newlyCaptured.push(hpId);
          pushKillFeed(state, `[HARDPOINT ${hp.label}] CAPTURED BY MILITIA`);
        }
      } else if (occ === "apex") {
        hp.captureProgress = Math.max(-100, hp.captureProgress - 25 * dtSec);
        if (hp.captureProgress <= -100 && hp.owner !== "apex") {
          hp.owner = "apex";
          newlyCaptured.push(hpId);
          pushKillFeed(state, `[HARDPOINT ${hp.label}] CAPTURED BY APEX`);
        }
      }
    }

    if (
      state.mode === "king_of_shatterdome" &&
      (state.phase === "playing" || state.roundPhase === "active") &&
      hp.owner
    ) {
      const pts = Math.round(2 * dtSec * 10) / 10;
      if (hp.owner === "militia") state.militiaScore = Math.round((state.militiaScore + pts) * 10) / 10;
      else state.apexScore = Math.round((state.apexScore + pts) * 10) / 10;
    }
  }

  evaluateWin(state);
  return newlyCaptured;
}

export function settleRoundPayout(
  state: MatchState,
  nowMs = Date.now(),
): { settled: boolean; duplicate: boolean; runId: string; payout: RoundPayoutRecord } {
  if (!state.settledRunIds) state.settledRunIds = [];
  if (!state.roundPayouts) state.roundPayouts = {};
  const runId = state.runId || `run_${state.roundId}_${state.startedAtMs || 0}`;
  state.runId = runId;
  const existing = state.roundPayouts[runId];
  if (existing || state.settledRunIds.includes(runId)) {
    const rec: RoundPayoutRecord = existing ?? {
      runId,
      winner: state.winner ?? "draw",
      totalAwarded: 0,
      byPlayer: {},
      settledAtMs: nowMs,
    };
    return { settled: false, duplicate: true, runId, payout: { ...rec, byPlayer: { ...rec.byPlayer } } };
  }

  const winner: Team | "draw" = state.winner ?? (
    state.militiaScore > state.apexScore ? "militia" : state.apexScore > state.militiaScore ? "apex" : "draw"
  );
  const byPlayer: Record<string, number> = {};
  let totalAwarded = 0;
  for (const p of Object.values(state.players)) {
    const winBonus = winner === "draw" ? 50 : p.team === winner ? 120 : 40;
    const bossBonus = state.breach?.victory ? 100 : 0;
    const reward = winBonus + bossBonus + p.kills * 25;
    byPlayer[p.uid] = reward;
    totalAwarded += reward;
  }
  const payout: RoundPayoutRecord = { runId, winner, totalAwarded, byPlayer, settledAtMs: nowMs };
  state.settledRunIds.push(runId);
  state.roundPayouts[runId] = payout;
  return { settled: true, duplicate: false, runId, payout: { ...payout, byPlayer: { ...payout.byPlayer } } };
}

export function endRoundToPostmatch(state: MatchState, nowMs = Date.now()): { winner: Team | "draw"; mvpSummary: string; runId: string; payout: RoundPayoutRecord } {
  state.phase = "ended";
  state.roundPhase = "postmatch";
  state.deployGraceUntilMs = 0;
  if (state.militiaScore > state.apexScore) state.winner = "militia";
  else if (state.apexScore > state.militiaScore) state.winner = "apex";
  else state.winner = "draw";

  const players = Object.values(state.players);
  players.sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  const mvp = players[0] ?? null;
  state.mvpUid = mvp?.uid ?? null;
  state.mvpSummary = mvp
    ? `MVP: ${mvp.name} (${mvp.kills} KILLS | ${state.rangeTelemetry.totalDamage} DMG)`
    : `MATCH COMPLETE (${state.militiaScore} - ${state.apexScore})`;
  const settled = settleRoundPayout(state, nowMs);
  pushKillFeed(state, `[POSTMATCH] ${state.mvpSummary}`);
  return { winner: state.winner, mvpSummary: state.mvpSummary, runId: settled.runId, payout: settled.payout };
}

export function rematchRound(state: MatchState, nowMs: number): MatchState {
  return startRound(state, state.mode, nowMs);
}

export function createInitialRangeTelemetry(): RangeTelemetry {
  return {
    shotsFired: 0,
    hitsLanded: 0,
    critsLanded: 0,
    accuracyPct: 0,
    totalDamage: 0,
    targetsDestroyed: 0,
    firstShotAtMs: null,
    lastShotAtMs: null,
    dps: 0,
  };
}

export function createInitialMechVitals(): Record<MechWeightKey, MechVitalsState> {
  const result = {} as Record<MechWeightKey, MechVitalsState>;
  for (const weight of ALL_MECH_WEIGHT_KEYS) {
    const pool = MECH_COMBAT_POOLS[weight];
    result[weight] = {
      hull: pool.maxHull,
      maxHull: pool.maxHull,
      shield: pool.maxShield,
      maxShield: pool.maxShield,
      overshield: 0,
      lastDamagedAtMs: -SHIELD_REGEN_DELAY_MS,
      weaponHeat: 0,
      overheated: false,
      lastFiredAtMs: 0,
    };
  }
  return result;
}

export function getDamageState(hull: number, maxHull: number): HullDamageState {
  if (hull <= 0 || maxHull <= 0) return "doomed";
  const ratio = hull / maxHull;
  if (ratio < 0.25) return "critical";
  if (ratio < 0.5) return "sparks";
  return "nominal";
}

export interface MeleeClashResult {
  hit: boolean;
  attackerWeight: MechWeightKey;
  targetId: string;
  damage: number;
  knockbackMetres: number;
  destroyed: boolean;
}

export function applyMeleeClash(
  state: MatchState,
  attackerWeight: MechWeightKey,
  targetId: string,
  attackerUid?: string,
  nowMs = 0,
): MeleeClashResult {
  const uid = attackerUid ?? Object.keys(state.players)[0] ?? "local-pilot";
  const spec = MECH_SPECS[MECH_CONSOLE_SPECS[attackerWeight].mechClass];
  const damage = attackerWeight === "triarm" ? 220 : attackerWeight === "heavy" ? 190 : 150;
  const knockbackMetres = attackerWeight === "heavy" ? 20 : attackerWeight === "triarm" ? 18 : 14;

  let hit = false;
  let destroyed = false;
  if (targetId === SCENE_IDS.bossSiegeUnit || targetId === SCENE_IDS.weakpointBossCore) {
    const bossRes = applyBossDamage(state, damage, false, uid, nowMs);
    hit = bossRes.hit;
    destroyed = bossRes.defeated;
  } else {
    const res = applyDroneHit(state, uid, targetId, damage, nowMs);
    hit = res.hit;
    destroyed = res.destroyed;
    if (hit) recordRangeShot(state, true, damage, destroyed, nowMs);
  }

  const attacker = state.players[uid];
  if (hit && attacker) {
    attacker.coreMeter = Math.min(100, attacker.coreMeter + 10);
    pushKillFeed(state, `[MELEE CLASH] ${spec.callsign} -> ${targetId} (${damage} DMG | ${knockbackMetres}m)`);
  }

  return { hit, attackerWeight, targetId, damage: hit ? damage : 0, knockbackMetres, destroyed };
}

export interface NuclearEjectResult {
  detonated: boolean;
  weight: MechWeightKey;
  callsign: string;
  radialDamagePerTarget: number;
  hits: number;
  totalDamage: number;
  targetsDestroyed: number;
}

export function triggerNuclearEject(
  state: MatchState,
  weight: MechWeightKey,
  attackerUid?: string,
  nowMs = 0,
): NuclearEjectResult {
  if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
  const uid = attackerUid ?? Object.keys(state.players)[0] ?? "local-pilot";
  const spec = MECH_SPECS[MECH_CONSOLE_SPECS[weight].mechClass];
  const radialDamage = 600;

  let hits = 0;
  let totalDamage = 0;
  let targetsDestroyed = 0;

  const liveTargets = listLiveRangeTargets(state).slice(0, 4);
  for (const targetId of liveTargets) {
    const res = applyDroneHit(state, uid, targetId, radialDamage, nowMs);
    if (res.hit) {
      hits += 1;
      totalDamage += radialDamage;
      if (res.destroyed) targetsDestroyed += 1;
      recordRangeShot(state, true, radialDamage, res.destroyed, nowMs);
    }
  }

  if (state.breach?.bossActive && state.breach.bossHp > 0) {
    const bossRes = applyBossDamage(state, radialDamage, false, uid, nowMs);
    if (bossRes.hit) {
      hits += 1;
      totalDamage += bossRes.finalDamage;
      if (bossRes.defeated) targetsDestroyed += 1;
    }
  }

  const v = state.mechVitals[weight];
  v.hull = 0;
  v.shield = 0;
  v.overshield = 0;
  v.weaponHeat = 0;
  v.overheated = false;

  const player = state.players[uid];
  if (player) {
    ejectFromTitan(player);
  }
  pushKillFeed(state, `[NUCLEAR EJECT DETONATED!] ${spec.callsign} (${totalDamage} RADIAL DMG)`);

  return {
    detonated: true,
    weight,
    callsign: spec.callsign,
    radialDamagePerTarget: radialDamage,
    hits,
    totalDamage,
    targetsDestroyed,
  };
}

export function applyMechDamage(
  state: MatchState,
  weight: MechWeightKey,
  rawDamage: number,
  nowMs: number,
  playerPos?: Partial<Vec3> | null,
): {
  hull: number;
  shield: number;
  overshield: number;
  shieldAbsorbed: number;
  hullDamage: number;
  destroyed: boolean;
} {
  if (!state.mechVitals) {
    state.mechVitals = createInitialMechVitals();
  }
  const v = state.mechVitals[weight];
  if (
    rawDamage <= 0 ||
    v.hull <= 0 ||
    (playerPos !== undefined && isSetupSanctuaryActive(state, playerPos, nowMs))
  ) {
    return {
      hull: v.hull,
      shield: v.shield,
      overshield: v.overshield,
      shieldAbsorbed: 0,
      hullDamage: 0,
      destroyed: v.hull <= 0,
    };
  }

  let remaining = rawDamage;
  let shieldAbsorbed = 0;

  if (v.overshield > 0) {
    const taken = Math.min(v.overshield, remaining);
    v.overshield -= taken;
    remaining -= taken;
    shieldAbsorbed += taken;
  }

  if (remaining > 0 && v.shield > 0) {
    const taken = Math.min(v.shield, remaining);
    v.shield -= taken;
    remaining -= taken;
    shieldAbsorbed += taken;
  }

  const hullDamage = Math.min(v.hull, remaining);
  v.hull = Math.max(0, v.hull - hullDamage);
  v.lastDamagedAtMs = nowMs;

  return {
    hull: v.hull,
    shield: v.shield,
    overshield: v.overshield,
    shieldAbsorbed,
    hullDamage,
    destroyed: v.hull <= 0,
  };
}

export function tickShieldRegen(state: MatchState, nowMs: number, dtMs: number): void {
  if (dtMs <= 0) return;
  if (!state.mechVitals) {
    state.mechVitals = createInitialMechVitals();
  }
  const dtSec = dtMs / 1000;
  for (const weight of ALL_MECH_WEIGHT_KEYS) {
    const v = state.mechVitals[weight];
    if (!v || v.hull <= 0 || v.shield >= v.maxShield) continue;
    if (nowMs - v.lastDamagedAtMs >= SHIELD_REGEN_DELAY_MS) {
      const gain = MECH_COMBAT_POOLS[weight].shieldRegenPerSec * dtSec;
      v.shield = Math.min(v.maxShield, Math.round((v.shield + gain) * 10) / 10);
    }
  }
}

export function addWeaponHeat(
  state: MatchState,
  weight: MechWeightKey,
  nowMs: number,
  heatDelta?: number,
): { allowed: boolean; weaponHeat: number; overheated: boolean } {
  if (!state.mechVitals) {
    state.mechVitals = createInitialMechVitals();
  }
  const v = state.mechVitals[weight];
  if (v.overheated) {
    return { allowed: false, weaponHeat: v.weaponHeat, overheated: true };
  }
  const delta = heatDelta ?? MECH_COMBAT_POOLS[weight].heatPerShot;
  v.weaponHeat = Math.min(100, Math.round((v.weaponHeat + delta) * 10) / 10);
  v.lastFiredAtMs = nowMs;
  if (v.weaponHeat >= 100) {
    v.overheated = true;
  }
  return { allowed: true, weaponHeat: v.weaponHeat, overheated: v.overheated };
}

export function tickWeaponHeat(state: MatchState, _nowMs: number, dtMs: number): void {
  if (dtMs <= 0) return;
  if (!state.mechVitals) {
    state.mechVitals = createInitialMechVitals();
  }
  const dtSec = dtMs / 1000;
  for (const weight of ALL_MECH_WEIGHT_KEYS) {
    const v = state.mechVitals[weight];
    if (!v || v.weaponHeat <= 0) continue;
    const drop = MECH_COMBAT_POOLS[weight].coolPerSec * dtSec;
    v.weaponHeat = Math.max(0, Math.round((v.weaponHeat - drop) * 10) / 10);
    if (v.overheated && v.weaponHeat <= 25) {
      v.overheated = false;
    }
  }
}

export function isWeakpointHit(hitName: string): boolean {
  return hitName.startsWith("Weakpoint_Reactor") || hitName.startsWith("Weakpoint_Visor");
}

export function resolveWeakpointTargetId(hitName: string): string {
  if (!isWeakpointHit(hitName)) return hitName;
  if (hitName.endsWith("_2")) return "ArmoredMechDummy_2";
  return "ArmoredMechDummy_1";
}

export interface WeakpointHitOutcome {
  isCrit: boolean;
  targetId: string;
  finalDamage: number;
  coreBonus: number;
  result: DroneHitResult;
}

export function applyWeakpointOrTargetHit(
  state: MatchState,
  attackerUid: string,
  hitName: string,
  baseDamage: number,
  nowMs: number,
  weaponKind?: WeaponId,
): WeakpointHitOutcome {
  const isCrit = isWeakpointHit(hitName);
  const targetId = resolveWeakpointTargetId(hitName);
  const isHeavyTarget =
    targetId.startsWith("ArmoredMechDummy_") || targetId.startsWith("KaijuBoss_");
  const antiTitanMult =
    weaponKind && isPilotAntiTitanWeapon(weaponKind) && isHeavyTarget
      ? ANTI_TITAN_BONUS_MULTIPLIER
      : 1;
  const critMult = isCrit ? WEAKPOINT_CRIT_MULTIPLIER : 1;
  const finalDamage = Math.round(baseDamage * critMult * antiTitanMult);
  const result = applyDroneHit(state, attackerUid, targetId, finalDamage, nowMs);

  let coreBonus = 0;
  if (result.hit) {
    const attacker = state.players[attackerUid];
    if (attacker && !attacker.inTitan) {
      addDropMeter(attacker, isCrit ? 20 : 12);
    }
    if (isCrit) {
      coreBonus = WEAKPOINT_CORE_BONUS;
      if (attacker) {
        attacker.coreMeter = Math.min(100, attacker.coreMeter + coreBonus);
        pushKillFeed(state, `[CRIT] ${attacker.name} -> ${hitName} (${finalDamage} DMG)`);
      }
      if (!state.rangeTelemetry) {
        state.rangeTelemetry = createInitialRangeTelemetry();
      }
      state.rangeTelemetry.critsLanded += 1;
    }
  }

  return { isCrit, targetId, finalDamage, coreBonus, result };
}

export interface ReactorCoreResult {
  activated: boolean;
  coreId: CoreUltimateId;
  coreName: string;
  waves: number;
  hits: number;
  totalDamage: number;
  targetsDestroyed: number;
  overshieldGranted: number;
  dashesRefilled: boolean;
  hitTargetIds: string[];
}

export function activateReactorCore(
  state: MatchState,
  weight: MechWeightKey,
  attackerUid?: string,
  nowMs = 0,
): ReactorCoreResult {
  if (!state.mechVitals) {
    state.mechVitals = createInitialMechVitals();
  }
  if (!state.mechDash) {
    state.mechDash = createInitialMechDash();
  }
  const pool = MECH_COMBAT_POOLS[weight];
  const uid = attackerUid ?? Object.keys(state.players)[0];
  const attacker = uid ? state.players[uid] : undefined;

  if (!attacker || attacker.coreMeter < 100) {
    return {
      activated: false,
      coreId: pool.coreId,
      coreName: pool.coreLabel,
      waves: 0,
      hits: 0,
      totalDamage: 0,
      targetsDestroyed: 0,
      overshieldGranted: 0,
      dashesRefilled: false,
      hitTargetIds: [],
    };
  }

  attacker.coreMeter = 0;
  state.coreUltimatesUsed = (state.coreUltimatesUsed ?? 0) + 1;
  state.mechVitals[weight].weaponHeat = 0;
  state.mechVitals[weight].overheated = false;

  let waves = 1;
  let hits = 0;
  let totalDamage = 0;
  let targetsDestroyed = 0;
  let overshieldGranted = 0;
  let dashesRefilled = false;
  const hitTargetIds: string[] = [];

  if (weight === "light") {
    // STRIDER: SWORD CORE (5-wave cyan Arc Cleave storm + instant 3/3 dash refill)
    waves = 5;
    state.mechDash.light.charges = state.mechDash.light.maxCharges;
    state.mechDash.light.nextRechargeAtMs = 0;
    dashesRefilled = true;

    for (let w = 0; w < waves; w++) {
      const live = listLiveRangeTargets(state);
      if (live.length === 0) break;
      const targetId = live[w % live.length];
      const dmg = 120;
      const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
      recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += dmg;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  } else if (weight === "medium") {
    // VANGUARD: SALVO CORE (12-missile guided barrage across live targets)
    waves = 12;
    for (let m = 0; m < waves; m++) {
      const live = listLiveRangeTargets(state);
      if (live.length === 0) break;
      const targetId = live[m % live.length];
      const dmg = 65;
      const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
      recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += dmg;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  } else if (weight === "heavy") {
    // COLOSSUS: SIEGE CORE (overcharged beam + +400 overshield + massive shockwave)
    waves = 6;
    overshieldGranted = 400;
    state.mechVitals.heavy.overshield += overshieldGranted;
    const live = listLiveRangeTargets(state).slice(0, waves);
    for (const targetId of live) {
      const dmg = 140;
      const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
      recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += dmg;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  } else if (weight === "sniper") {
    // PHANTOM: RAIL CORE (3 piercing hypersonic rail shots)
    waves = 3;
    for (let w = 0; w < waves; w++) {
      const live = listLiveRangeTargets(state);
      if (live.length === 0) break;
      const targetId = live[w % live.length];
      const dmg = 260;
      const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
      recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += dmg;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  } else if (weight === "support") {
    // AEGIS-PRIME: AEGIS CORE (+500 overshield + full hull restore + pulse)
    waves = 4;
    overshieldGranted = 500;
    state.mechVitals.support.overshield += overshieldGranted;
    state.mechVitals.support.hull = state.mechVitals.support.maxHull;
    state.mechVitals.support.shield = state.mechVitals.support.maxShield;
    const live = listLiveRangeTargets(state).slice(0, waves);
    for (const targetId of live) {
      const dmg = 110;
      const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
      recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += dmg;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  } else {
    // TYPHOON-X: SAWSTORM CORE (6-hit triple-arm whirlwind + 3/3 dash refill)
    waves = 6;
    state.mechDash.triarm.charges = state.mechDash.triarm.maxCharges;
    state.mechDash.triarm.nextRechargeAtMs = 0;
    dashesRefilled = true;
    for (let w = 0; w < waves; w++) {
      const live = listLiveRangeTargets(state);
      if (live.length === 0) break;
      const targetId = live[w % live.length];
      const dmg = 135;
      const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
      recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += dmg;
        hitTargetIds.push(targetId);
      }
      if (res.destroyed) targetsDestroyed += 1;
    }
  }

  pushKillFeed(state, `[CORE] ${attacker.name} -> ${pool.coreLabel} (${totalDamage} DMG)`);

  return {
    activated: true,
    coreId: pool.coreId,
    coreName: pool.coreLabel,
    waves,
    hits,
    totalDamage,
    targetsDestroyed,
    overshieldGranted,
    dashesRefilled,
    hitTargetIds,
  };
}

export function createInitialDrones(): Record<string, DroneState> {
  const drones: Record<string, DroneState> = {};
  for (const id of SCENE_IDS.targetDrones) {
    drones[id] = {
      id,
      hp: DRONE_MAX_HP,
      maxHp: DRONE_MAX_HP,
      alive: true,
      respawnAtMs: 0,
    };
  }
  for (const id of SCENE_IDS.rangeTargets) {
    const maxHp = RANGE_TARGET_HP[id] ?? 100;
    drones[id] = {
      id,
      hp: maxHp,
      maxHp,
      alive: true,
      respawnAtMs: 0,
    };
  }
  return drones;
}

export function createInitialMatch(mode: GameMode = "attrition", nowMs = 0): MatchState {
  const cfg = MODE_CONFIG[mode];
  return {
    roundId: 1,
    mode,
    phase: "lobby",
    roundPhase: "lobby",
    deployGraceUntilMs: 0,
    activeBrand: "valkyrie",
    startedAtMs: nowMs,
    durationSec: cfg.durationSec,
    scoreLimit: cfg.scoreLimit,
    militiaScore: 0,
    apexScore: 0,
    mvpUid: null,
    mvpSummary: null,
    coreUltimatesUsed: 0,
    activePreset: "SHATTERDOME_GUARD",
    activeCamo: "standard",
    hallOfLegends: [],
    comfort: createInitialComfortSettings(),
    weather: "golden_dusk",
    activeGadget: null,
    lastVoiceCue: null,
    holoMapPingIndex: 0,
    lastDropCall: null,
    gauntletStartedAtMs: null,
    gauntletTargetsLeft: mode === "gauntlet" ? SCENE_IDS.targetDrones.length : 0,
    bestGauntletSec: null,
    winner: null,
    players: {},
    drones: createInitialDrones(),
    fuelCells: createInitialFuelCells(),
    breach: createInitialBreach(),
    convoy: createInitialConvoy(),
    duel: createInitialDuel(),
    hardpoints: createInitialHardpoints(),
    mechDash: createInitialMechDash(),
    mechVitals: createInitialMechVitals(),
    mechDrift: createInitialMechDrift(),
    mechModules: createInitialMechModules(),
    rangeTelemetry: createInitialRangeTelemetry(),
    killFeed: [],
    activeBeltTool: "plasma_caster",
    reactorPickups: createInitialReactorPickups(),
    audioMuted: false,
  };
}

export function getMechSpecForTitan(titanClass: TitanClass): MechSpec {
  return MECH_SPECS[TITAN_SPECS[titanClass].mechClass];
}

export function isValidBrandId(value: unknown): value is BrandId {
  return typeof value === "string" && value in BRAND_SPECS;
}

export function setBrand(state: MatchState, brandId: BrandId): BrandSpec {
  state.activeBrand = brandId;
  const spec = BRAND_SPECS[brandId];
  pushKillFeed(state, `BRAND LIVERY -> ${spec.label} (${spec.code})`);
  return spec;
}

export function cycleBrand(state: MatchState): BrandSpec {
  const idx = BRAND_ORDER.indexOf(state.activeBrand);
  const next = BRAND_ORDER[(idx + 1) % BRAND_ORDER.length];
  return setBrand(state, next);
}

export function resetRangeTargets(state: MatchState): void {
  state.drones = createInitialDrones();
  state.mechDash = createInitialMechDash();
  state.mechVitals = createInitialMechVitals();
  state.mechDrift = createInitialMechDrift();
  state.lastVoiceCue = null;
  state.rangeTelemetry = createInitialRangeTelemetry();
  pushKillFeed(state, "PROVING GROUNDS TARGETS RESET");
}

export function recordRangeShot(
  state: MatchState,
  hit: boolean,
  damage: number,
  destroyed: boolean,
  nowMs: number,
): RangeTelemetry {
  if (!state.rangeTelemetry) {
    state.rangeTelemetry = createInitialRangeTelemetry();
  }
  const t = state.rangeTelemetry;
  t.shotsFired += 1;
  if (hit) {
    t.hitsLanded += 1;
    t.totalDamage += Math.max(0, Math.round(damage));
  }
  if (destroyed) {
    t.targetsDestroyed += 1;
  }
  if (t.firstShotAtMs === null) {
    t.firstShotAtMs = nowMs;
  }
  t.lastShotAtMs = nowMs;
  t.accuracyPct = t.shotsFired > 0 ? Math.round((t.hitsLanded / t.shotsFired) * 1000) / 10 : 0;
  const windowSec = Math.max(1, (t.lastShotAtMs - t.firstShotAtMs) / 1000);
  t.dps = Math.round((t.totalDamage / windowSec) * 10) / 10;
  return t;
}

export function ensurePlayer(
  state: MatchState,
  uid: string,
  name: string,
  preferredTeam?: Team,
): PlayerState {
  const existing = state.players[uid];
  if (existing) {
    existing.name = name;
    return existing;
  }

  let militiaCount = 0;
  let apexCount = 0;
  for (const p of Object.values(state.players)) {
    if (p.team === "militia") militiaCount++;
    else apexCount++;
  }
  const team: Team = preferredTeam ?? (militiaCount <= apexCount ? "militia" : "apex");
  const player: PlayerState = {
    uid,
    name,
    team,
    titanClass: "vanguard",
    hp: 100,
    maxHp: 100,
    shield: 0,
    inTitan: false,
    doomed: false,
    titanMeter: state.mode === "titanBrawl" || state.mode === "jaeger_brawl" ? 100 : 35,
    dropMeter: 0,
    coreMeter: 0,
    carryingBattery: false,
    kills: 0,
    deaths: 0,
    weapon: "carbine",
  };
  state.players[uid] = player;
  return player;
}

export function startRound(state: MatchState, mode: GameMode, nowMs: number): MatchState {
  const cfg = MODE_CONFIG[mode];
  state.roundId += 1;
  state.runId = `run_${state.roundId}_${Math.round(nowMs)}`;
  if (!state.settledRunIds) state.settledRunIds = [];
  if (!state.roundPayouts) state.roundPayouts = {};
  state.mode = mode;
  state.phase = "playing";
  state.roundPhase = "active";
  state.deployGraceUntilMs = nowMs + SETUP_SANCTUARY_GRACE_MS;
  state.startedAtMs = nowMs;
  state.durationSec = cfg.durationSec;
  state.scoreLimit = cfg.scoreLimit;
  state.militiaScore = 0;
  state.apexScore = 0;
  state.mvpUid = null;
  state.mvpSummary = null;
  state.gauntletStartedAtMs = mode === "gauntlet" ? nowMs : null;
  state.gauntletTargetsLeft = mode === "gauntlet" ? SCENE_IDS.targetDrones.length : 0;
  state.winner = null;
  state.drones = createInitialDrones();
  state.fuelCells = createInitialFuelCells();
  state.reactorPickups = createInitialReactorPickups();
  state.breach = createInitialBreach();
  state.convoy = createInitialConvoy();
  state.duel = createInitialDuel();
  state.hardpoints = createInitialHardpoints();
  if (mode === "breach_defense") {
    startBreachWave(state, 1);
  }
  state.mechDash = createInitialMechDash();
  state.mechVitals = createInitialMechVitals();
  state.mechDrift = createInitialMechDrift();
  state.driftLeases = createInitialDriftLeases();
  state.lastVoiceCue = null;
  state.rangeTelemetry = createInitialRangeTelemetry();
  state.killFeed = [];

  for (const p of Object.values(state.players)) {
    p.kills = 0;
    p.deaths = 0;
    p.doomed = false;
    p.coreMeter = 0;
    p.dropMeter = 0;
    if (mode === "titanBrawl" || mode === "jaeger_brawl") {
      embarkTitan(p);
    } else {
      p.inTitan = false;
      p.maxHp = 100;
      p.hp = 100;
      p.shield = 0;
      p.titanMeter = 35;
    }
  }
  return state;
}

export function embarkTitan(player: PlayerState): boolean {
  if (player.inTitan) return false;
  const spec = TITAN_SPECS[player.titanClass];
  player.inTitan = true;
  player.doomed = false;
  player.maxHp = spec.maxHp;
  player.hp = spec.maxHp;
  player.shield = spec.maxShield;
  player.titanMeter = 0;
  player.coreMeter = 0;
  return true;
}

export function callTitanfall(player: PlayerState): boolean {
  if (player.inTitan || player.titanMeter < 100) return false;
  return embarkTitan(player);
}

export function ejectFromTitan(player: PlayerState): boolean {
  if (!player.inTitan) return false;
  player.inTitan = false;
  player.doomed = false;
  player.maxHp = 100;
  player.hp = 100;
  player.shield = 0;
  player.coreMeter = 0;
  return true;
}

export function pointsForElimination(mode: GameMode, victimKind: CombatantKind): number {
  if (mode === "attrition") {
    if (victimKind === "titan") return 10;
    if (victimKind === "pilot") return 5;
    return 1;
  }
  return 1;
}

export function parseShotPayload(
  weaponKind: unknown,
  hitName: unknown,
  xCm: unknown,
  yCm: unknown,
  zCm: unknown,
  isAntiTitan?: unknown,
): ShotPayload | null {
  const x = Number(xCm);
  const y = Number(yCm);
  const z = Number(zCm);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    return null;
  }

  const rawWeapon = typeof weaponKind === "string" ? weaponKind.trim().toLowerCase() : "";
  let weapon: WeaponId = "carbine";
  if (rawWeapon === "smg") weapon = "smg";
  else if (rawWeapon === "launcher" || rawWeapon === "antititan") weapon = "launcher";
  else if (rawWeapon === "charge_rifle" || rawWeapon === "chargerifle") weapon = "charge_rifle";
  else if (rawWeapon === "archer_rocket" || rawWeapon === "archer") weapon = "archer_rocket";
  else if (rawWeapon === "mech_light" || rawWeapon === "strider" || rawWeapon === "scattergun") {
    weapon = "mech_light";
  } else if (rawWeapon === "mech_medium" || rawWeapon === "vanguard" || rawWeapon === "autocannon") {
    weapon = "mech_medium";
  } else if (rawWeapon === "mech_heavy" || rawWeapon === "colossus" || rawWeapon === "minigun") {
    weapon = "mech_heavy";
  } else if (rawWeapon === "mech_sniper" || rawWeapon === "phantom" || rawWeapon === "railgun") {
    weapon = "mech_sniper";
  } else if (rawWeapon === "mech_support" || rawWeapon === "aegis" || rawWeapon === "repairbeam") {
    weapon = "mech_support";
  } else if (rawWeapon === "mech_triarm" || rawWeapon === "typhoon" || rawWeapon === "sawblade") {
    weapon = "mech_triarm";
  }

  const cleanHit = typeof hitName === "string" ? hitName.trim() : "";
  const antiTitanFlag =
    typeof isAntiTitan === "boolean"
      ? isAntiTitan
      : typeof isAntiTitan === "number"
        ? isAntiTitan !== 0
        : typeof isAntiTitan === "string"
          ? isAntiTitan.trim().toLowerCase() === "true" || isAntiTitan.trim() === "1"
          : false;

  const isMechWeapon =
    weapon === "mech_light" ||
    weapon === "mech_medium" ||
    weapon === "mech_heavy" ||
    weapon === "mech_sniper" ||
    weapon === "mech_support" ||
    weapon === "mech_triarm";
  const antiTitan = antiTitanFlag || isPilotAntiTitanWeapon(weapon) || isMechWeapon;

  return {
    weaponKind: weapon,
    hitName: cleanHit,
    point: {
      x: Math.round(x) / 100,
      y: Math.round(y) / 100,
      z: Math.round(z) / 100,
    },
    isAntiTitan: antiTitan,
    damage: WEAPON_DAMAGE[weapon],
  };
}

export function tickDroneRespawns(state: MatchState, nowMs: number): string[] {
  if (!state.drones) {
    state.drones = createInitialDrones();
  }
  const respawned: string[] = [];
  for (const drone of Object.values(state.drones)) {
    if (!drone.alive && drone.respawnAtMs > 0 && nowMs >= drone.respawnAtMs) {
      drone.alive = true;
      drone.hp = drone.maxHp;
      drone.respawnAtMs = 0;
      respawned.push(drone.id);
    }
  }
  return respawned;
}

export function applyDroneHit(
  state: MatchState,
  attackerUid: string,
  droneId: string,
  damage: number,
  nowMs: number,
): DroneHitResult {
  if (state.phase === "ended" || damage <= 0) {
    return { hit: false, destroyed: false, pointsAwarded: 0, respawnAtMs: 0 };
  }

  tickDroneRespawns(state, nowMs);

  const attacker = state.players[attackerUid];
  const drone = state.drones?.[droneId];
  if (!attacker || !drone || !drone.alive) {
    return { hit: false, destroyed: false, pointsAwarded: 0, respawnAtMs: 0 };
  }

  drone.hp = Math.max(0, drone.hp - damage);
  if (drone.hp > 0) {
    if (attacker.inTitan) {
      attacker.coreMeter = Math.min(100, attacker.coreMeter + 4);
    } else {
      attacker.titanMeter = Math.min(100, attacker.titanMeter + 5);
    }
    return { hit: true, destroyed: false, pointsAwarded: 0, respawnAtMs: 0 };
  }

  drone.alive = false;
  drone.respawnAtMs = nowMs + DRONE_RESPAWN_MS;

  if (attacker.inTitan) {
    attacker.coreMeter = Math.min(100, attacker.coreMeter + 15);
  } else {
    attacker.titanMeter = Math.min(100, attacker.titanMeter + 20);
  }

  const isArmoredDummy = droneId.startsWith("ArmoredMechDummy_");
  let pointsAwarded = 0;
  if (state.phase === "playing") {
    attacker.kills += 1;
    if (state.mode === "gauntlet") {
      state.gauntletTargetsLeft = Math.max(0, state.gauntletTargetsLeft - 1);
      pointsAwarded = 1;
      pushKillFeed(state, `${attacker.name} -> ${droneId} (${state.gauntletTargetsLeft} left)`);
    } else {
      pointsAwarded = state.mode === "attrition" ? (isArmoredDummy ? 10 : 5) : 1;
      if (attacker.team === "militia") state.militiaScore += pointsAwarded;
      else state.apexScore += pointsAwarded;
      pushKillFeed(state, `${attacker.name} -> ${droneId} (+${pointsAwarded})`);
      evaluateWin(state);
    }
  } else {
    pushKillFeed(state, `${attacker.name} -> ${droneId} [RANGE]`);
  }

  return {
    hit: true,
    destroyed: true,
    pointsAwarded,
    respawnAtMs: drone.respawnAtMs,
  };
}

export function applyCombatHit(
  state: MatchState,
  attackerUid: string,
  victimUid: string,
  rawDamage: number,
  isAntiTitan: boolean,
  nowMs?: number,
  victimPos?: Partial<Vec3> | null,
): { killed: boolean; doomedTriggered: boolean; pointsAwarded: number } {
  if (state.phase !== "playing" || state.roundPhase !== "active" || rawDamage <= 0) {
    return { killed: false, doomedTriggered: false, pointsAwarded: 0 };
  }
  if (nowMs !== undefined && isSetupSanctuaryActive(state, victimPos, nowMs)) {
    return { killed: false, doomedTriggered: false, pointsAwarded: 0 };
  }
  const attacker = state.players[attackerUid];
  const victim = state.players[victimUid];
  if (!attacker || !victim || attacker.team === victim.team) {
    return { killed: false, doomedTriggered: false, pointsAwarded: 0 };
  }

  let dmg = rawDamage;
  if (victim.inTitan && !isAntiTitan) {
    dmg *= 0.35;
  }

  if (victim.shield > 0) {
    const absorbed = Math.min(victim.shield, dmg);
    victim.shield -= absorbed;
    dmg -= absorbed;
  }
  if (dmg > 0) {
    victim.hp -= dmg;
  }

  let doomedTriggered = false;
  let killed = false;
  let pointsAwarded = 0;

  if (victim.hp <= 0) {
    if (victim.inTitan && !victim.doomed) {
      victim.doomed = true;
      victim.hp = TITAN_SPECS[victim.titanClass].doomedHp;
      doomedTriggered = true;
    } else {
      killed = true;
      const kind: CombatantKind = victim.inTitan ? "titan" : "pilot";
      pointsAwarded = pointsForElimination(state.mode, kind);
      attacker.kills += 1;
      victim.deaths += 1;

      if (attacker.team === "militia") state.militiaScore += pointsAwarded;
      else state.apexScore += pointsAwarded;

      if (attacker.inTitan) {
        attacker.coreMeter = Math.min(100, attacker.coreMeter + (kind === "titan" ? 28 : 16));
      } else {
        attacker.titanMeter = Math.min(100, attacker.titanMeter + (kind === "titan" ? 30 : 18));
      }

      pushKillFeed(state, `${attacker.name} -> ${victim.name} (+${pointsAwarded})`);

      // Respawn victim
      victim.doomed = false;
      if (state.mode === "titanBrawl") {
        victim.inTitan = false;
        embarkTitan(victim);
      } else {
        victim.inTitan = false;
        victim.maxHp = 100;
        victim.hp = 100;
        victim.shield = 0;
      }

      evaluateWin(state);
    }
  } else {
    if (attacker.inTitan) {
      attacker.coreMeter = Math.min(100, attacker.coreMeter + 4);
    } else {
      attacker.titanMeter = Math.min(100, attacker.titanMeter + 3);
    }
  }

  return { killed, doomedTriggered, pointsAwarded };
}

export function handleGauntletGate(
  state: MatchState,
  gate: GauntletGate,
  nowMs: number,
): GauntletGateResult {
  if (gate === "start") {
    startRound(state, "gauntlet", nowMs);
    state.gauntletStartedAtMs = nowMs;
    pushKillFeed(state, "GAUNTLET RUN STARTED");
    return { action: "started", elapsedSec: 0, finalSec: null };
  }

  if (
    state.mode !== "gauntlet" ||
    state.phase !== "playing" ||
    state.gauntletStartedAtMs === null
  ) {
    return { action: "ignored", elapsedSec: 0, finalSec: null };
  }

  const elapsedSec = Math.max(0, Math.round(((nowMs - state.gauntletStartedAtMs) / 1000) * 100) / 100);
  const finalSec = completeGauntlet(state, elapsedSec);
  return { action: "finished", elapsedSec, finalSec };
}

export function completeGauntlet(state: MatchState, elapsedSec: number): number {
  const penalty = state.gauntletTargetsLeft * 2.0;
  const finalSec = Math.round((elapsedSec + penalty) * 100) / 100;
  if (state.bestGauntletSec === null || finalSec < state.bestGauntletSec) {
    state.bestGauntletSec = finalSec;
  }
  state.phase = "ended";
  state.roundPhase = "postmatch";
  state.deployGraceUntilMs = 0;
  state.winner = "militia";
  pushKillFeed(state, `GAUNTLET COMPLETE: ${finalSec.toFixed(2)}s`);
  return finalSec;
}

export function evaluateWin(state: MatchState): void {
  if (state.phase !== "playing" || state.mode === "gauntlet" || state.mode === "proving_grounds") return;
  if (state.militiaScore >= state.scoreLimit || state.apexScore >= state.scoreLimit) {
    endRoundToPostmatch(state);
  }
}

function pushKillFeed(state: MatchState, entry: string): void {
  state.killFeed.unshift(entry);
  if (state.killFeed.length > 5) {
    state.killFeed.length = 5;
  }
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface EulerDeg {
  x: number;
  y: number;
  z: number;
}

export type SanctuaryProtectionReason =
  | "lobby"
  | "inactive_round"
  | "deploy_grace"
  | "sanctuary_zone"
  | null;

export interface SetupSanctuaryStatus {
  protected: boolean;
  reason: SanctuaryProtectionReason;
  graceRemainingMs: number;
  banner: string | null;
}

export function isInSetupSanctuaryZone(pos?: Partial<Vec3> | null): boolean {
  if (!pos) return false;
  const xCoord = Number(pos.x);
  const zCoord = Number(pos.z);
  if (!Number.isFinite(xCoord) || !Number.isFinite(zCoord)) return false;
  return (
    Math.abs(xCoord) <= SETUP_SANCTUARY_BOUNDS.maxX &&
    zCoord <= SETUP_SANCTUARY_BOUNDS.maxZ
  );
}

export function getSetupSanctuaryStatus(
  state: MatchState,
  playerPos?: Partial<Vec3> | null,
  nowMs = Date.now(),
): SetupSanctuaryStatus {
  if (state.phase === "lobby" || state.roundPhase === "lobby") {
    return {
      protected: true,
      reason: "lobby",
      graceRemainingMs: 0,
      banner: SETUP_SANCTUARY_BANNER,
    };
  }
  if (state.roundPhase !== "active" || state.phase !== "playing") {
    return {
      protected: true,
      reason: "inactive_round",
      graceRemainingMs: 0,
      banner: SETUP_SANCTUARY_BANNER,
    };
  }
  const graceUntil =
    typeof state.deployGraceUntilMs === "number" ? state.deployGraceUntilMs : 0;
  if (graceUntil > nowMs) {
    return {
      protected: true,
      reason: "deploy_grace",
      graceRemainingMs: Math.max(0, graceUntil - nowMs),
      banner: SETUP_SANCTUARY_BANNER,
    };
  }
  if (isInSetupSanctuaryZone(playerPos)) {
    return {
      protected: true,
      reason: "sanctuary_zone",
      graceRemainingMs: 0,
      banner: SETUP_SANCTUARY_BANNER,
    };
  }
  return {
    protected: false,
    reason: null,
    graceRemainingMs: 0,
    banner: null,
  };
}

export function isSetupSanctuaryActive(
  state: MatchState,
  playerPos?: Partial<Vec3> | null,
  nowMs = Date.now(),
): boolean {
  return getSetupSanctuaryStatus(state, playerPos, nowMs).protected;
}

export function canEnemyAttackPlayer(
  state: MatchState,
  playerPos?: Partial<Vec3> | null,
  nowMs = Date.now(),
): boolean {
  return !isSetupSanctuaryActive(state, playerPos, nowMs);
}

export function enterSetupLobby(state: MatchState): MatchState {
  state.phase = "lobby";
  state.roundPhase = "lobby";
  state.deployGraceUntilMs = 0;
  pushKillFeed(state, "[SANCTUARY] SETUP MODE — COMBAT IMMUNITY ACTIVE");
  return state;
}

export interface EnemyAttackResult {
  attacked: boolean;
  blockedBySanctuary: boolean;
  reason: SanctuaryProtectionReason;
  damageApplied: number;
  playerHp: number;
  playerShield: number;
}

export function applyEnemyAttack(
  state: MatchState,
  enemyId: string,
  victimUid: string,
  rawDamage: number,
  playerPos?: Partial<Vec3> | null,
  nowMs = Date.now(),
): EnemyAttackResult {
  const status = getSetupSanctuaryStatus(state, playerPos, nowMs);
  const victim = state.players[victimUid];
  if (status.protected || rawDamage <= 0 || !victim) {
    return {
      attacked: false,
      blockedBySanctuary: status.protected,
      reason: status.reason,
      damageApplied: 0,
      playerHp: victim?.hp ?? 0,
      playerShield: victim?.shield ?? 0,
    };
  }

  let remaining = Math.round(rawDamage);
  let damageApplied = 0;
  if (victim.shield > 0) {
    const absorbed = Math.min(victim.shield, remaining);
    victim.shield -= absorbed;
    remaining -= absorbed;
    damageApplied += absorbed;
  }
  if (remaining > 0) {
    const taken = Math.min(victim.hp, remaining);
    victim.hp = Math.max(0, victim.hp - taken);
    damageApplied += taken;
  }

  if (victim.inTitan) {
    const weight: MechWeightKey =
      victim.titanClass === "striker"
        ? "light"
        : victim.titanClass === "heavy"
          ? "heavy"
          : "medium";
    applyMechDamage(state, weight, rawDamage, nowMs, playerPos);
  }

  if (victim.hp <= 0) {
    victim.deaths += 1;
    victim.inTitan = false;
    victim.doomed = false;
    victim.maxHp = 100;
    victim.hp = 100;
    victim.shield = 0;
    pushKillFeed(state, `[HOSTILE] ${enemyId} downed ${victim.name}`);
  } else {
    pushKillFeed(state, `[UNDER FIRE] ${enemyId} -> ${victim.name} (-${damageApplied})`);
  }

  return {
    attacked: true,
    blockedBySanctuary: false,
    reason: null,
    damageApplied,
    playerHp: victim.hp,
    playerShield: victim.shield,
  };
}

export type EnemyKind = "drone" | "jaeger" | "boss";
export type EnemyAnimPhase =
  | "patrol"
  | "windup"
  | "attack"
  | "recoil"
  | "stagger"
  | "collapsed"
  | "respawn";

export interface EnemyAnimRuntime {
  id: EnemyRigId;
  kind: EnemyKind;
  anchor: Vec3;
  baseYawDeg: number;
  patrolRadius: number;
  patrolSpeed: number;
  phaseOffset: number;
  attackRange: number;
  windupSec: number;
  attackCooldownSec: number;
  attackDamage: number;
  staggerUntilMs: number;
  recoilUntilMs: number;
  lastAttackMs: number;
  deadSinceMs: number | null;
  respawnFlashUntilMs: number;
  wasAlive: boolean;
  posX: number;
  posY: number;
  posZ: number;
  lastYawDeg: number;
  prevYawDeg: number;
}

export interface EnemyPose {
  id: EnemyRigId;
  kind: EnemyKind;
  phase: EnemyAnimPhase;
  alive: boolean;
  visible: boolean;
  position: Vec3;
  rootRotationDeg: EulerDeg;
  torsoRotationDeg: EulerDeg;
  turretRotationDeg: EulerDeg;
  armLRotationDeg: EulerDeg;
  armRRotationDeg: EulerDeg;
  legLRotationDeg: EulerDeg;
  legRRotationDeg: EulerDeg;
  torsoOffsetY: number;
  isAttackFrame: boolean;
  canAttack: boolean;
  attackDamage: number;
  collapseProgress: number;
}

function clampNum(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

function normalizeAngleDeg(angleDeg: number): number {
  let wrapped = ((angleDeg + 180) % 360 + 360) % 360 - 180;
  if (wrapped === -180 && angleDeg > 0) wrapped = 180;
  return wrapped;
}

function yawToTargetDeg(dx: number, dz: number): number {
  return (Math.atan2(dx, dz) * 180) / Math.PI;
}

export function createInitialEnemyRuntimes(): Record<EnemyRigId, EnemyAnimRuntime> {
  const droneAnchors: readonly Vec3[] = [
    { x: 34, y: 15.0, z: -44 },
    { x: 48, y: 18.5, z: -14 },
    { x: 40, y: 16.5, z: 22 },
    { x: 58, y: 21.0, z: 44 },
    { x: 68, y: 23.5, z: 0 },
    { x: 0, y: 14.5, z: 84 },
  ];

  const runtimes = {} as Record<EnemyRigId, EnemyAnimRuntime>;

  SCENE_IDS.targetDrones.forEach((id, idx) => {
    const anchor = droneAnchors[idx];
    runtimes[id] = {
      id,
      kind: "drone",
      anchor: { ...anchor },
      baseYawDeg: -90,
      patrolRadius: 9,
      patrolSpeed: 0.55 + idx * 0.08,
      phaseOffset: idx * 1.1,
      attackRange: 110,
      windupSec: 0.55,
      attackCooldownSec: 2.8,
      attackDamage: 8,
      staggerUntilMs: 0,
      recoilUntilMs: 0,
      lastAttackMs: -Infinity,
      deadSinceMs: null,
      respawnFlashUntilMs: 0,
      wasAlive: true,
      posX: anchor.x,
      posY: anchor.y,
      posZ: anchor.z,
      lastYawDeg: -90,
      prevYawDeg: -90,
    };
  });

  const dummySpecs: readonly { id: EnemyRigId; anchor: Vec3; phaseOffset: number; speed: number }[] = [
    { id: "ArmoredMechDummy_1", anchor: { x: 74, y: 0, z: -28 }, phaseOffset: 0.0, speed: 0.48 },
    { id: "ArmoredMechDummy_2", anchor: { x: 74, y: 0, z: 28 }, phaseOffset: 2.1, speed: 0.52 },
  ];

  for (const spec of dummySpecs) {
    runtimes[spec.id] = {
      id: spec.id,
      kind: "jaeger",
      anchor: { ...spec.anchor },
      baseYawDeg: -90,
      patrolRadius: 6.5,
      patrolSpeed: spec.speed,
      phaseOffset: spec.phaseOffset,
      attackRange: 135,
      windupSec: 0.65,
      attackCooldownSec: 2.6,
      attackDamage: 18,
      staggerUntilMs: 0,
      recoilUntilMs: 0,
      lastAttackMs: -Infinity,
      deadSinceMs: null,
      respawnFlashUntilMs: 0,
      wasAlive: true,
      posX: spec.anchor.x,
      posY: spec.anchor.y,
      posZ: spec.anchor.z,
      lastYawDeg: -90,
      prevYawDeg: -90,
    };
  }

  runtimes[SCENE_IDS.bossSiegeUnit] = {
    id: SCENE_IDS.bossSiegeUnit,
    kind: "boss",
    anchor: { x: 78, y: 0, z: 0 },
    baseYawDeg: -90,
    patrolRadius: 0,
    patrolSpeed: 0.35,
    phaseOffset: 0.8,
    attackRange: 150,
    windupSec: 0.9,
    attackCooldownSec: 3.4,
    attackDamage: 30,
    staggerUntilMs: 0,
    recoilUntilMs: 0,
    lastAttackMs: -Infinity,
    deadSinceMs: null,
    respawnFlashUntilMs: 0,
    wasAlive: true,
    posX: 78,
    posY: 0,
    posZ: 0,
    lastYawDeg: -90,
    prevYawDeg: -90,
  };

  return runtimes;
}

export function resolveEnemyIdFromHitName(hitName: string): EnemyRigId | null {
  if (!hitName) return null;
  if (
    hitName === SCENE_IDS.bossSiegeUnit ||
    hitName === SCENE_IDS.weakpointBossCore ||
    hitName === SCENE_IDS.bossWeakpoints.kneeL ||
    hitName === SCENE_IDS.bossWeakpoints.kneeR ||
    hitName === SCENE_IDS.bossWeakpoints.dorsal ||
    hitName === SCENE_IDS.rodeoBatteries.boss
  ) {
    return SCENE_IDS.bossSiegeUnit;
  }
  if (hitName === SCENE_IDS.rodeoBatteries.dummy2 || hitName.endsWith("_2") && isWeakpointHit(hitName)) {
    return "ArmoredMechDummy_2";
  }
  if (hitName === SCENE_IDS.rodeoBatteries.dummy1 || isWeakpointHit(hitName)) {
    return "ArmoredMechDummy_1";
  }
  const match = ENEMY_RIG_IDS.find((id) => id === hitName);
  return match ?? null;
}

export function markEnemyHitStagger(
  runtimes: Partial<Record<EnemyRigId, EnemyAnimRuntime>>,
  hitName: string,
  nowMs: number,
  durationMs = ENEMY_STAGGER_MS,
): EnemyRigId | null {
  const enemyId = resolveEnemyIdFromHitName(hitName);
  if (!enemyId) return null;
  const rt = runtimes[enemyId];
  if (!rt) return null;
  rt.staggerUntilMs = Math.max(rt.staggerUntilMs, nowMs + durationMs);
  return enemyId;
}

function isEnemyAliveInState(state: MatchState, enemyId: EnemyRigId): boolean {
  if (enemyId === SCENE_IDS.bossSiegeUnit) {
    return (state.breach?.bossHp ?? BOSS_MAX_HP) > 0;
  }
  return state.drones?.[enemyId]?.alive ?? true;
}

export function evaluateEnemyPose(
  state: MatchState,
  runtime: EnemyAnimRuntime,
  playerPos: Partial<Vec3> | null | undefined,
  nowMs: number,
  dtSec = ENEMY_ANIMATION_TICK_MS / 1000,
): EnemyPose {
  const timeSec = nowMs / 1000;
  const safeDt = clampNum(dtSec, 0.001, 0.25);
  const alive = isEnemyAliveInState(state, runtime.id);
  const canAttack = canEnemyAttackPlayer(state, playerPos, nowMs);
  const zeroEuler: EulerDeg = { x: 0, y: 0, z: 0 };

  if (!alive) {
    if (runtime.deadSinceMs === null) {
      runtime.deadSinceMs = nowMs;
    }
    runtime.wasAlive = false;
    const elapsedMs = Math.max(0, nowMs - runtime.deadSinceMs);
    const collapseProgress = clampNum(elapsedMs / ENEMY_COLLAPSE_MS, 0, 1);
    const visible = collapseProgress < 1;
    const dropScale = runtime.kind === "boss" ? 9.5 : runtime.kind === "jaeger" ? 5.2 : 1.8;

    return {
      id: runtime.id,
      kind: runtime.kind,
      phase: "collapsed",
      alive: false,
      visible,
      position: { x: runtime.posX, y: runtime.posY, z: runtime.posZ },
      rootRotationDeg: {
        x: runtime.kind === "drone" ? -28 * collapseProgress : 0,
        y: runtime.lastYawDeg,
        z: runtime.kind === "drone" ? 36 * collapseProgress : 0,
      },
      torsoRotationDeg: { x: -72 * collapseProgress, y: 0, z: 0 },
      turretRotationDeg: { x: 24 * collapseProgress, y: 0, z: 0 },
      armLRotationDeg: { x: 35 * collapseProgress, y: 0, z: -12 * collapseProgress },
      armRRotationDeg: { x: 35 * collapseProgress, y: 0, z: 12 * collapseProgress },
      legLRotationDeg: { x: 18 * collapseProgress, y: 0, z: 0 },
      legRRotationDeg: { x: 18 * collapseProgress, y: 0, z: 0 },
      torsoOffsetY: -dropScale * collapseProgress,
      isAttackFrame: false,
      canAttack: false,
      attackDamage: runtime.attackDamage,
      collapseProgress,
    };
  }

  if (!runtime.wasAlive) {
    runtime.wasAlive = true;
    runtime.deadSinceMs = null;
    runtime.respawnFlashUntilMs = nowMs + ENEMY_RESPAWN_ANIM_MS;
    runtime.staggerUntilMs = 0;
    runtime.recoilUntilMs = 0;
  }

  if (runtime.respawnFlashUntilMs > nowMs) {
    const remainRatio = clampNum((runtime.respawnFlashUntilMs - nowMs) / ENEMY_RESPAWN_ANIM_MS, 0, 1);
    const dropScale = runtime.kind === "boss" ? 4.0 : runtime.kind === "jaeger" ? 2.4 : 1.0;
    return {
      id: runtime.id,
      kind: runtime.kind,
      phase: "respawn",
      alive: true,
      visible: true,
      position: { x: runtime.anchor.x, y: runtime.anchor.y, z: runtime.anchor.z },
      rootRotationDeg: { x: 0, y: runtime.baseYawDeg, z: 0 },
      torsoRotationDeg: { x: -24 * remainRatio, y: 0, z: 0 },
      turretRotationDeg: { ...zeroEuler },
      armLRotationDeg: { x: 18 * remainRatio, y: 0, z: 0 },
      armRRotationDeg: { x: 18 * remainRatio, y: 0, z: 0 },
      legLRotationDeg: { x: 14 * remainRatio, y: 0, z: 0 },
      legRRotationDeg: { x: 14 * remainRatio, y: 0, z: 0 },
      torsoOffsetY: -dropScale * remainRatio,
      isAttackFrame: false,
      canAttack: false,
      attackDamage: runtime.attackDamage,
      collapseProgress: 0,
    };
  }

  if (runtime.staggerUntilMs > nowMs) {
    const isBoss = runtime.kind === "boss";
    return {
      id: runtime.id,
      kind: runtime.kind,
      phase: "stagger",
      alive: true,
      visible: true,
      position: { x: runtime.posX, y: runtime.posY, z: runtime.posZ },
      rootRotationDeg: {
        x: runtime.kind === "drone" ? -16 : 0,
        y: runtime.lastYawDeg,
        z: runtime.kind === "drone" ? 18 : 0,
      },
      torsoRotationDeg: { x: isBoss ? -14 : -18, y: 0, z: isBoss ? 4 : 6 },
      turretRotationDeg: { x: -12, y: 0, z: 0 },
      armLRotationDeg: { x: -35, y: 0, z: -10 },
      armRRotationDeg: { x: -22, y: 0, z: 10 },
      legLRotationDeg: { x: isBoss ? 28 : -8, y: 0, z: 0 },
      legRRotationDeg: { x: isBoss ? 24 : 10, y: 0, z: 0 },
      torsoOffsetY: isBoss ? -1.8 : runtime.kind === "jaeger" ? -0.65 : -0.25,
      isAttackFrame: false,
      canAttack: false,
      attackDamage: runtime.attackDamage,
      collapseProgress: 0,
    };
  }

  let px = runtime.anchor.x;
  let py = runtime.anchor.y;
  let pz = runtime.anchor.z;
  let rootRot: EulerDeg = { x: 0, y: runtime.baseYawDeg, z: 0 };
  let torsoRot: EulerDeg = { ...zeroEuler };
  let turretRot: EulerDeg = { ...zeroEuler };
  let armLRot: EulerDeg = { ...zeroEuler };
  let armRRot: EulerDeg = { ...zeroEuler };
  let legLRot: EulerDeg = { ...zeroEuler };
  let legRRot: EulerDeg = { ...zeroEuler };
  let torsoOffsetY = 0;

  if (runtime.kind === "drone") {
    const angle = timeSec * runtime.patrolSpeed + runtime.phaseOffset;
    const radiusX = runtime.patrolRadius;
    const radiusZ = runtime.patrolRadius * 0.67;
    px = Math.round((runtime.anchor.x + Math.cos(angle) * radiusX) * 100) / 100;
    py = Math.round((runtime.anchor.y + Math.sin(angle * 1.4) * 1.9) * 100) / 100;
    pz = Math.round((runtime.anchor.z + Math.sin(angle) * radiusZ) * 100) / 100;

    const velX = -Math.sin(angle) * radiusX * runtime.patrolSpeed;
    const velZ = Math.cos(angle) * radiusZ * runtime.patrolSpeed;
    const headingYaw = yawToTargetDeg(velX, velZ);
    const yawRate = normalizeAngleDeg(headingYaw - runtime.prevYawDeg) / safeDt;
    const orbitalBank = Math.sin(angle) * -14;
    const dynamicBank = yawRate * -0.18;
    const bankDeg = clampNum(orbitalBank + dynamicBank, -28, 28);

    rootRot = { x: 7 + Math.cos(angle * 1.4) * 4, y: headingYaw, z: bankDeg };
    armLRot = { x: 8 + bankDeg * 0.35, y: 0, z: 0 };
    armRRot = { x: 8 - bankDeg * 0.35, y: 0, z: 0 };
    turretRot = { x: 4, y: Math.sin(timeSec * 0.9 + runtime.phaseOffset) * 20, z: 0 };
    runtime.prevYawDeg = runtime.lastYawDeg;
    runtime.lastYawDeg = headingYaw;
  } else if (runtime.kind === "jaeger") {
    const angle = timeSec * runtime.patrolSpeed + runtime.phaseOffset;
    px = Math.round((runtime.anchor.x + Math.sin(angle * 0.65) * (runtime.patrolRadius * 0.45)) * 100) / 100;
    pz = Math.round((runtime.anchor.z + Math.sin(angle) * runtime.patrolRadius) * 100) / 100;
    py = runtime.anchor.y;

    const stride = Math.sin(timeSec * runtime.patrolSpeed * 5.2 + runtime.phaseOffset);
    legLRot = { x: stride * 26, y: 0, z: 0 };
    legRRot = { x: -stride * 26, y: 0, z: 0 };
    armLRot = { x: -stride * 16, y: 0, z: 0 };
    armRRot = { x: stride * 16, y: 0, z: 0 };
    torsoOffsetY = Math.abs(stride) * 0.28;
    torsoRot = {
      x: 2 + Math.sin(timeSec * 1.5 + runtime.phaseOffset) * 2.5,
      y: Math.sin(timeSec * 0.8 + runtime.phaseOffset) * 10,
      z: 0,
    };
    rootRot = { x: 0, y: runtime.baseYawDeg, z: 0 };
    runtime.prevYawDeg = runtime.lastYawDeg;
    runtime.lastYawDeg = runtime.baseYawDeg;
  } else {
    // 40m Boss_SiegeUnit stays planted on Breach Dais with hydraulic breathing & radar dorsal sweep
    torsoOffsetY = Math.sin(timeSec * 1.1 + runtime.phaseOffset) * 0.42;
    torsoRot = { x: Math.sin(timeSec * 1.1 + runtime.phaseOffset) * 2.5, y: 0, z: 0 };
    turretRot = { x: 0, y: Math.sin(timeSec * 0.55 + runtime.phaseOffset) * 32, z: 0 };
    armLRot = { x: Math.sin(timeSec * 0.9) * 5, y: 0, z: 0 };
    armRRot = { x: -Math.sin(timeSec * 0.9) * 5, y: 0, z: 0 };
    rootRot = { x: 0, y: runtime.baseYawDeg, z: 0 };
    runtime.prevYawDeg = runtime.lastYawDeg;
    runtime.lastYawDeg = runtime.baseYawDeg;
  }

  runtime.posX = px;
  runtime.posY = py;
  runtime.posZ = pz;

  let phase: EnemyAnimPhase = "patrol";
  let isAttackFrame = false;

  const targetX = Number(playerPos?.x ?? 0);
  const targetZ = Number(playerPos?.z ?? -84);
  const dx = targetX - px;
  const dz = targetZ - pz;
  const dist = Math.hypot(dx, dz);

  // Strict Setup Sanctuary gate: zero tracking fire, windup, or attack frames while protected
  if (canAttack && dist <= runtime.attackRange) {
    const aimYawWorld = yawToTargetDeg(dx, dz);
    const relYaw = clampNum(normalizeAngleDeg(aimYawWorld - rootRot.y), -75, 75);

    if (runtime.kind === "jaeger") {
      torsoRot.y = relYaw;
    } else if (runtime.kind === "boss") {
      turretRot.y = clampNum(relYaw, -65, 65);
      torsoRot.y = clampNum(relYaw * 0.35, -24, 24);
    } else {
      turretRot.y = clampNum(relYaw, -85, 85);
    }

    if (runtime.recoilUntilMs > nowMs) {
      phase = "recoil";
      torsoRot.x = -14;
      armLRot.x = -28;
      armRRot.x = -28;
    } else {
      const cyclePeriod = Math.max(0.8, runtime.windupSec + runtime.attackCooldownSec);
      const cyclePos = ((timeSec + runtime.phaseOffset) % cyclePeriod + cyclePeriod) % cyclePeriod;
      if (cyclePos >= runtime.attackCooldownSec - 0.12 && cyclePos < runtime.attackCooldownSec) {
        phase = "attack";
        torsoRot.x = 12;
        armLRot.x = -68;
        armRRot.x = -72;
        if (nowMs - runtime.lastAttackMs >= runtime.attackCooldownSec * 850) {
          isAttackFrame = true;
          runtime.lastAttackMs = nowMs;
          runtime.recoilUntilMs = nowMs + ENEMY_RECOIL_MS;
        }
      } else if (cyclePos >= runtime.attackCooldownSec - runtime.windupSec) {
        phase = "windup";
        const charge = clampNum(
          (cyclePos - (runtime.attackCooldownSec - runtime.windupSec)) /
            Math.max(0.05, runtime.windupSec - 0.12),
          0,
          1,
        );
        torsoRot.x = -10 * charge;
        armLRot.x = -46 * charge;
        armRRot.x = -52 * charge;
      }
    }
  }

  return {
    id: runtime.id,
    kind: runtime.kind,
    phase,
    alive: true,
    visible: true,
    position: { x: px, y: py, z: pz },
    rootRotationDeg: rootRot,
    torsoRotationDeg: torsoRot,
    turretRotationDeg: turretRot,
    armLRotationDeg: armLRot,
    armRRotationDeg: armRRot,
    legLRotationDeg: legLRot,
    legRRotationDeg: legRRot,
    torsoOffsetY,
    isAttackFrame,
    canAttack,
    attackDamage: runtime.attackDamage,
    collapseProgress: 0,
  };
}

export function stepEnemyAnimations(
  state: MatchState,
  runtimes: Record<EnemyRigId, EnemyAnimRuntime>,
  playerPos: Partial<Vec3> | null | undefined,
  nowMs: number,
  dtSec = ENEMY_ANIMATION_TICK_MS / 1000,
): EnemyPose[] {
  const poses: EnemyPose[] = [];
  for (const enemyId of ENEMY_RIG_IDS) {
    const rt = runtimes[enemyId];
    if (!rt) continue;
    poses.push(evaluateEnemyPose(state, rt, playerPos, nowMs, dtSec));
  }
  return poses;
}

// --- v50 Gold Standard: Cockpit Tactical Belt, 3 Escalated Kaiju Breach Phases, Reactor Nodes & XZ Clouds ---

export type TacticalBeltToolId =
  | "plasma_caster"
  | "chain_sword"
  | "reactor_overdrive"
  | "drift_sync";

export interface TacticalBeltSlot {
  id: TacticalBeltToolId;
  label: string;
  shortLabel: string;
  keyHint: string;
  colorHex: string;
  offsetLocal: Vec3;
  description: string;
}

export const TACTICAL_BELT_SLOTS: readonly TacticalBeltSlot[] = [
  {
    id: "plasma_caster",
    label: "Plasma Caster",
    shortLabel: "PLASMA",
    keyHint: "1",
    colorHex: "#1CD6FF",
    offsetLocal: { x: -0.36, y: 0, z: 0 },
    description: "Rapid anti-armor plasma bolts on live target.",
  },
  {
    id: "chain_sword",
    label: "Chain-Sword",
    shortLabel: "SWORD",
    keyHint: "2",
    colorHex: "#FF5A26",
    offsetLocal: { x: -0.12, y: 0, z: 0 },
    description: "Close-range stagger cleave with knockback.",
  },
  {
    id: "reactor_overdrive",
    label: "Reactor Overdrive",
    shortLabel: "OVERDRIVE",
    keyHint: "3",
    colorHex: "#FFB82E",
    offsetLocal: { x: 0.12, y: 0, z: 0 },
    description: "Surge +35% Core & +150 Overshield, or trigger Core at 100%.",
  },
  {
    id: "drift_sync",
    label: "Drift Sync",
    shortLabel: "DRIFT",
    keyHint: "4",
    colorHex: "#28E5C0",
    offsetLocal: { x: 0.36, y: 0, z: 0 },
    description: "Link neural copilot handshake for +20% damage bonus.",
  },
];

export function getCockpitBeltAnchor(
  playerPos: Partial<Vec3> | null | undefined,
  yawDeg = 0,
): { pos: Vec3; rotDeg: EulerDeg } {
  const px = Number.isFinite(Number(playerPos?.x)) ? Number(playerPos?.x) : 0;
  const py = Number.isFinite(Number(playerPos?.y)) ? Number(playerPos?.y) : 1.2;
  const pz = Number.isFinite(Number(playerPos?.z)) ? Number(playerPos?.z) : -84;
  const yaw = Number.isFinite(Number(yawDeg)) ? Number(yawDeg) : 0;
  const rad = (yaw * Math.PI) / 180;
  const forwardDist = 0.68;
  return {
    pos: {
      x: Math.round((px + Math.sin(rad) * forwardDist) * 1000) / 1000,
      y: Math.round((py + 0.88) * 1000) / 1000,
      z: Math.round((pz + Math.cos(rad) * forwardDist) * 1000) / 1000,
    },
    rotDeg: { x: 0, y: yaw, z: 0 },
  };
}

export interface TacticalBeltResult {
  toolId: TacticalBeltToolId;
  sfx: "plasma" | "chainsword" | "overdrive" | "drift";
  label: string;
  damage: number;
  coreMeter: number;
  driftSyncPct: number;
  damageMultiplier: number;
  targetId: string | null;
  coreActivated: boolean;
  message: string;
}

export function activateTacticalBeltTool(
  state: MatchState,
  toolId: TacticalBeltToolId,
  playerId: string,
  weight: MechWeightKey = "medium",
  nowMs = 0,
): TacticalBeltResult {
  state.activeBeltTool = toolId;
  const player = ensurePlayer(state, playerId, state.players[playerId]?.name ?? "Pilot");
  if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
  if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
  const slot = TACTICAL_BELT_SLOTS.find((s) => s.id === toolId) ?? TACTICAL_BELT_SLOTS[0];
  const driftMult = getDriftDamageMultiplier(state, weight);

  if (toolId === "plasma_caster") {
    const targetId = selectNextLiveRangeTarget(state);
    const baseDmg = Math.round(115 * driftMult);
    let dmg = 0;
    if (targetId) {
      if (state.breach?.bossActive && state.breach.bossHp > 0 && targetId === SCENE_IDS.bossSiegeUnit) {
        dmg = applyBossDamage(state, baseDmg, false, playerId, nowMs).finalDamage;
      } else {
        const res = applyWeakpointOrTargetHit(state, playerId, targetId, baseDmg, nowMs, "mech_medium");
        dmg = res.result.hit ? res.finalDamage : 0;
        recordRangeShot(state, res.result.hit, dmg, res.result.destroyed, nowMs);
      }
      addDropMeter(player, 10);
      player.coreMeter = Math.min(100, player.coreMeter + 10);
    }
    const msg = targetId
      ? `[BELT: PLASMA CASTER] ${targetId} (${dmg} DMG)`
      : "[BELT: PLASMA CASTER] No live target";
    pushKillFeed(state, msg);
    return {
      toolId,
      sfx: "plasma",
      label: slot.label,
      damage: dmg,
      coreMeter: player.coreMeter,
      driftSyncPct: state.mechDrift[weight].driftSyncPct,
      damageMultiplier: driftMult,
      targetId,
      coreActivated: false,
      message: msg,
    };
  }

  if (toolId === "chain_sword") {
    const targetId = selectNextLiveRangeTarget(state) ?? (state.breach?.bossActive ? SCENE_IDS.bossSiegeUnit : null);
    let dmg = 0;
    if (targetId) {
      const clash = applyMeleeClash(state, weight, targetId, playerId, nowMs);
      dmg = clash.hit ? Math.round(clash.damage * driftMult) : 0;
      if (clash.hit && targetId === SCENE_IDS.bossSiegeUnit && state.breach?.bossActive) {
        applyBossDamage(state, Math.round(160 * driftMult), false, playerId, nowMs);
      }
      player.coreMeter = Math.min(100, player.coreMeter + 14);
    }
    const msg = targetId
      ? `[BELT: CHAIN-SWORD] Cleave -> ${targetId} (${dmg} DMG)`
      : "[BELT: CHAIN-SWORD] Ready — no target in reach";
    pushKillFeed(state, msg);
    return {
      toolId,
      sfx: "chainsword",
      label: slot.label,
      damage: dmg,
      coreMeter: player.coreMeter,
      driftSyncPct: state.mechDrift[weight].driftSyncPct,
      damageMultiplier: driftMult,
      targetId,
      coreActivated: false,
      message: msg,
    };
  }

  if (toolId === "reactor_overdrive") {
    if (player.coreMeter >= 100) {
      const core = activateReactorCore(state, weight, playerId, nowMs);
      const msg = `[BELT: OVERDRIVE] ${core.coreName} UNLEASHED (${core.totalDamage} DMG)`;
      pushKillFeed(state, msg);
      return {
        toolId,
        sfx: "overdrive",
        label: slot.label,
        damage: core.totalDamage,
        coreMeter: player.coreMeter,
        driftSyncPct: state.mechDrift[weight].driftSyncPct,
        damageMultiplier: driftMult,
        targetId: core.hitTargetIds[0] ?? null,
        coreActivated: core.activated,
        message: msg,
      };
    }
    player.coreMeter = Math.min(100, player.coreMeter + 35);
    const v = state.mechVitals[weight];
    v.overshield = Math.min(600, v.overshield + 150);
    v.weaponHeat = Math.max(0, v.weaponHeat - 35);
    v.overheated = false;
    if (player.coreMeter >= 100) dispatchVoiceCue(state, "core_ready");
    const msg = `[BELT: OVERDRIVE] +35% Core (${Math.round(player.coreMeter)}%) | +150 Overshield`;
    pushKillFeed(state, msg);
    return {
      toolId,
      sfx: "overdrive",
      label: slot.label,
      damage: 0,
      coreMeter: player.coreMeter,
      driftSyncPct: state.mechDrift[weight].driftSyncPct,
      damageMultiplier: driftMult,
      targetId: null,
      coreActivated: false,
      message: msg,
    };
  }

  // drift_sync: toggle solo neural AI copilot handshake (+20% damage)
  const d = state.mechDrift[weight];
  if (d.driftActive && d.coPilotId === "CONN-POD-AI") {
    leaveNeuralDrift(state, weight, "CONN-POD-AI");
    const msg = "[BELT: DRIFT SYNC] Neural link disengaged (50% solo)";
    pushKillFeed(state, msg);
    return {
      toolId,
      sfx: "drift",
      label: slot.label,
      damage: 0,
      coreMeter: player.coreMeter,
      driftSyncPct: d.driftSyncPct,
      damageMultiplier: getDriftDamageMultiplier(state, weight),
      targetId: null,
      coreActivated: false,
      message: msg,
    };
  }
  joinNeuralDrift(state, weight, playerId, "pilot");
  joinNeuralDrift(state, weight, "CONN-POD-AI", "copilot");
  const mult = getDriftDamageMultiplier(state, weight);
  const msg = `[BELT: DRIFT SYNC] NEURAL HANDSHAKE 100% (+${Math.round((mult - 1) * 100)}% DMG)`;
  return {
    toolId,
    sfx: "drift",
    label: slot.label,
    damage: 0,
    coreMeter: player.coreMeter,
    driftSyncPct: state.mechDrift[weight].driftSyncPct,
    damageMultiplier: mult,
    targetId: null,
    coreActivated: false,
    message: msg,
  };
}

export type KaijuBreachPhaseId = "coastal_breach" | "reactor_surge" | "apex_collapse";

export interface KaijuBreachPhaseSpec {
  id: KaijuBreachPhaseId;
  index: 1 | 2 | 3;
  label: string;
  waveNumber: number;
  enemyDamageMult: number;
  coreChargeBonus: number;
  accentHex: string;
  callout: string;
}

export const KAIJU_BREACH_PHASES: readonly KaijuBreachPhaseSpec[] = [
  {
    id: "coastal_breach",
    index: 1,
    label: "COASTAL BREACH",
    waveNumber: 1,
    enemyDamageMult: 1.0,
    coreChargeBonus: 0,
    accentHex: "#1CD6FF",
    callout: "PHASE 1 — COASTAL BREACH: Vanguard scouts inbound across outer seawall.",
  },
  {
    id: "reactor_surge",
    index: 2,
    label: "REACTOR SURGE",
    waveNumber: 3,
    enemyDamageMult: 1.25,
    coreChargeBonus: 20,
    accentHex: "#FFB82E",
    callout: "PHASE 2 — REACTOR SURGE: Collect glowing Reactor Nodes to charge Overdrive!",
  },
  {
    id: "apex_collapse",
    index: 3,
    label: "APEX COLLAPSE",
    waveNumber: 5,
    enemyDamageMult: 1.5,
    coreChargeBonus: 40,
    accentHex: "#FF5A26",
    callout: "PHASE 3 — APEX COLLAPSE: Category-IV Mega-Boss breaching Shatterdome!",
  },
];

export function resolveKaijuBreachPhase(state: MatchState): KaijuBreachPhaseSpec {
  const b = state.breach;
  if (!b) return KAIJU_BREACH_PHASES[0];
  const hpRatio = b.bossMaxHp > 0 ? b.bossHp / b.bossMaxHp : 1;
  if (b.wave >= 5 || b.bossPhase === 2 || (b.bossActive && hpRatio <= 0.45)) {
    return KAIJU_BREACH_PHASES[2];
  }
  if (b.wave >= 3 || (b.bossActive && hpRatio <= 0.85)) {
    return KAIJU_BREACH_PHASES[1];
  }
  return KAIJU_BREACH_PHASES[0];
}

export function startKaijuBreachPhase(
  state: MatchState,
  phaseIndex: 1 | 2 | 3,
  nowMs = 0,
): { phase: KaijuBreachPhaseSpec; breach: BreachState } {
  const spec = KAIJU_BREACH_PHASES.find((p) => p.index === phaseIndex) ?? KAIJU_BREACH_PHASES[0];
  state.mode = "breach_defense";
  if (state.phase !== "playing") {
    startRound(state, "breach_defense", nowMs);
  }
  const breach = startBreachWave(state, spec.waveNumber);
  breach.kaijuPhase = spec.id;
  state.reactorPickups = createInitialReactorPickups();
  if (phaseIndex === 3) {
    breach.bossActive = true;
    dispatchVoiceCue(state, "boss_spawn");
  }
  pushKillFeed(state, `[${spec.label}] ${spec.callout}`);
  return { phase: spec, breach };
}

export interface ReactorPickupState {
  id: string;
  label: string;
  pos: Vec3;
  active: boolean;
  respawnAtMs: number;
  coreGrant: number;
  shieldGrant: number;
  hullGrant: number;
}

export const REACTOR_PICKUP_RESPAWN_MS = 18000;

export function createInitialReactorPickups(): Record<string, ReactorPickupState> {
  return {
    ReactorNode_1: {
      id: "ReactorNode_1",
      label: "Reactor Node Alpha",
      pos: { x: -12, y: 1.4, z: -14 },
      active: true,
      respawnAtMs: 0,
      coreGrant: 35,
      shieldGrant: 200,
      hullGrant: 180,
    },
    ReactorNode_2: {
      id: "ReactorNode_2",
      label: "Reactor Node Bravo",
      pos: { x: 18, y: 1.4, z: 0 },
      active: true,
      respawnAtMs: 0,
      coreGrant: 35,
      shieldGrant: 200,
      hullGrant: 180,
    },
    ReactorNode_3: {
      id: "ReactorNode_3",
      label: "Reactor Node Charlie",
      pos: { x: -12, y: 1.4, z: 18 },
      active: true,
      respawnAtMs: 0,
      coreGrant: 35,
      shieldGrant: 200,
      hullGrant: 180,
    },
  };
}

export function collectReactorPickup(
  state: MatchState,
  nodeId: string,
  playerId: string,
  weight: MechWeightKey = "medium",
  nowMs = 0,
): { collected: boolean; nodeId: string; coreMeter: number; shield: number; hull: number; respawnAtMs: number } {
  if (!state.reactorPickups) state.reactorPickups = createInitialReactorPickups();
  const node = state.reactorPickups[nodeId];
  const player = ensurePlayer(state, playerId, state.players[playerId]?.name ?? "Pilot");
  if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
  const v = state.mechVitals[weight];
  if (!node || !node.active) {
    return {
      collected: false,
      nodeId,
      coreMeter: player.coreMeter,
      shield: v.shield,
      hull: v.hull,
      respawnAtMs: node?.respawnAtMs ?? 0,
    };
  }
  node.active = false;
  node.respawnAtMs = nowMs + REACTOR_PICKUP_RESPAWN_MS;
  player.coreMeter = Math.min(100, player.coreMeter + node.coreGrant);
  v.shield = Math.min(v.maxShield, v.shield + node.shieldGrant);
  v.hull = Math.min(v.maxHull, v.hull + node.hullGrant);
  addDropMeter(player, 15);
  pushKillFeed(state, `[REACTOR NODE] ${node.label} collected (+${node.coreGrant}% Core, +${node.shieldGrant} Shield)`);
  if (player.coreMeter >= 100) dispatchVoiceCue(state, "core_ready");
  return {
    collected: true,
    nodeId,
    coreMeter: player.coreMeter,
    shield: v.shield,
    hull: v.hull,
    respawnAtMs: node.respawnAtMs,
  };
}

export function tickReactorPickups(state: MatchState, nowMs: number): string[] {
  if (!state.reactorPickups) state.reactorPickups = createInitialReactorPickups();
  const respawned: string[] = [];
  for (const node of Object.values(state.reactorPickups)) {
    if (!node.active && node.respawnAtMs > 0 && nowMs >= node.respawnAtMs) {
      node.active = true;
      node.respawnAtMs = 0;
      respawned.push(node.id);
    }
  }
  return respawned;
}

export interface CloudDeckState {
  id: string;
  pos: Vec3;
  vel: Vec3;
  euler: EulerDeg;
}

export function createInitialCloudDeck(altitudeM = 128, speedMps = 1.6, headingDeg = 72): CloudDeckState[] {
  const rad = (headingDeg * Math.PI) / 180;
  const vx = Math.cos(rad) * speedMps;
  const vz = Math.sin(rad) * speedMps;
  return [
    { id: "CloudLayer_0", pos: { x: -160, y: altitudeM, z: -120 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 12, z: 0 } },
    { id: "CloudLayer_1", pos: { x: 110, y: altitudeM + 10, z: -80 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 48, z: 0 } },
    { id: "CloudLayer_2", pos: { x: -40, y: altitudeM + 18, z: 140 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 95, z: 0 } },
    { id: "CloudLayer_3", pos: { x: 190, y: altitudeM + 6, z: 160 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 140, z: 0 } },
  ];
}

export function stepHorizontalCloudDeck(
  clouds: CloudDeckState[],
  dtSec: number,
  boundsRadiusM = 360,
): CloudDeckState[] {
  const dt = Math.max(0, Math.min(5, Number.isFinite(dtSec) ? dtSec : 0));
  const span = Math.max(80, boundsRadiusM) * 2;
  return clouds.map((c) => {
    let nx = c.pos.x + c.vel.x * dt;
    let nz = c.pos.z + c.vel.z * dt;
    while (nx > boundsRadiusM) nx -= span;
    while (nx < -boundsRadiusM) nx += span;
    while (nz > boundsRadiusM) nz -= span;
    while (nz < -boundsRadiusM) nz += span;
    return {
      id: c.id,
      pos: { x: nx, y: c.pos.y, z: nz },
      vel: { x: c.vel.x, y: 0, z: c.vel.z },
      euler: { x: 0, y: c.euler.y, z: 0 },
    };
  });
}

