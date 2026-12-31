import { SCENE_IDS } from "./sceneIds.ts";

export type GameMode = "tdm" | "attrition" | "titanBrawl" | "gauntlet";
export type TitanClass = "vanguard" | "striker" | "heavy";
export type Team = "militia" | "apex";
export type CombatantKind = "pilot" | "titan" | "grunt";
export type WeaponId = "carbine" | "smg" | "launcher";
export type GauntletGate = "start" | "finish";

export interface TitanSpec {
  id: TitanClass;
  label: string;
  maxHp: number;
  maxShield: number;
  dashes: number;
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
  coreMeter: number;
  kills: number;
  deaths: number;
  weapon: WeaponId;
}

export interface MatchState {
  roundId: number;
  mode: GameMode;
  phase: "lobby" | "playing" | "ended";
  startedAtMs: number;
  durationSec: number;
  scoreLimit: number;
  militiaScore: number;
  apexScore: number;
  gauntletStartedAtMs: number | null;
  gauntletTargetsLeft: number;
  bestGauntletSec: number | null;
  winner: Team | "draw" | null;
  players: Record<string, PlayerState>;
  drones: Record<string, DroneState>;
  killFeed: string[];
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

export const WEAPON_DAMAGE: Record<WeaponId, number> = {
  carbine: 35,
  smg: 25,
  launcher: 120,
};

export const TITAN_SPECS: Record<TitanClass, TitanSpec> = {
  vanguard: {
    id: "vanguard",
    label: "VANGUARD",
    maxHp: 1000,
    maxShield: 300,
    dashes: 2,
    primaryWeapon: "XO-16 Chaingun",
    ordnance: "Salvo Rockets",
    coreName: "Upgrade Core",
  },
  striker: {
    id: "striker",
    label: "STRIKER",
    maxHp: 820,
    maxShield: 200,
    dashes: 3,
    primaryWeapon: "Leadwall Scattergun",
    ordnance: "Arc Wave",
    coreName: "Sword Core",
  },
  heavy: {
    id: "heavy",
    label: "HEAVY",
    maxHp: 1350,
    maxShield: 400,
    dashes: 1,
    primaryWeapon: "Predator Minigun",
    ordnance: "Power Shot",
    coreName: "Smart Core",
  },
};

export const MODE_CONFIG: Record<GameMode, { label: string; scoreLimit: number; durationSec: number }> = {
  tdm: { label: "TEAM DEATHMATCH", scoreLimit: 30, durationSec: 300 },
  attrition: { label: "ATTRITION", scoreLimit: 150, durationSec: 360 },
  titanBrawl: { label: "TITAN BRAWL", scoreLimit: 12, durationSec: 300 },
  gauntlet: { label: "GAUNTLET TIME-TRIAL", scoreLimit: 1, durationSec: 120 },
};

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
  return drones;
}

export function createInitialMatch(mode: GameMode = "attrition", nowMs = 0): MatchState {
  const cfg = MODE_CONFIG[mode];
  return {
    roundId: 1,
    mode,
    phase: "lobby",
    startedAtMs: nowMs,
    durationSec: cfg.durationSec,
    scoreLimit: cfg.scoreLimit,
    militiaScore: 0,
    apexScore: 0,
    gauntletStartedAtMs: null,
    gauntletTargetsLeft: mode === "gauntlet" ? SCENE_IDS.targetDrones.length : 0,
    bestGauntletSec: null,
    winner: null,
    players: {},
    drones: createInitialDrones(),
    killFeed: [],
  };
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
    titanMeter: state.mode === "titanBrawl" ? 100 : 35,
    coreMeter: 0,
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
  state.mode = mode;
  state.phase = "playing";
  state.startedAtMs = nowMs;
  state.durationSec = cfg.durationSec;
  state.scoreLimit = cfg.scoreLimit;
  state.militiaScore = 0;
  state.apexScore = 0;
  state.gauntletStartedAtMs = mode === "gauntlet" ? nowMs : null;
  state.gauntletTargetsLeft = mode === "gauntlet" ? SCENE_IDS.targetDrones.length : 0;
  state.winner = null;
  state.drones = createInitialDrones();
  state.killFeed = [];

  for (const p of Object.values(state.players)) {
    p.kills = 0;
    p.deaths = 0;
    p.doomed = false;
    p.coreMeter = 0;
    if (mode === "titanBrawl") {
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

  const cleanHit = typeof hitName === "string" ? hitName.trim() : "";
  const antiTitanFlag =
    typeof isAntiTitan === "boolean"
      ? isAntiTitan
      : typeof isAntiTitan === "number"
        ? isAntiTitan !== 0
        : typeof isAntiTitan === "string"
          ? isAntiTitan.trim().toLowerCase() === "true" || isAntiTitan.trim() === "1"
          : false;

  const antiTitan = antiTitanFlag || weapon === "launcher";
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

  let pointsAwarded = 0;
  if (state.phase === "playing") {
    attacker.kills += 1;
    if (state.mode === "gauntlet") {
      state.gauntletTargetsLeft = Math.max(0, state.gauntletTargetsLeft - 1);
      pointsAwarded = 1;
      pushKillFeed(state, `${attacker.name} -> ${droneId} (${state.gauntletTargetsLeft} left)`);
    } else {
      pointsAwarded = state.mode === "attrition" ? 5 : 1;
      if (attacker.team === "militia") state.militiaScore += pointsAwarded;
      else state.apexScore += pointsAwarded;
      pushKillFeed(state, `${attacker.name} -> ${droneId} (+${pointsAwarded})`);
      evaluateWin(state);
    }
  } else {
    pushKillFeed(state, `${attacker.name} -> ${droneId} [PRACTICE]`);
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
): { killed: boolean; doomedTriggered: boolean; pointsAwarded: number } {
  if (state.phase !== "playing" || rawDamage <= 0) {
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
      victim.hp = 220;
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
  state.winner = "militia";
  pushKillFeed(state, `GAUNTLET COMPLETE: ${finalSec.toFixed(2)}s`);
  return finalSec;
}

export function evaluateWin(state: MatchState): void {
  if (state.phase !== "playing" || state.mode === "gauntlet") return;
  if (state.militiaScore >= state.scoreLimit) {
    state.phase = "ended";
    state.winner = "militia";
  } else if (state.apexScore >= state.scoreLimit) {
    state.phase = "ended";
    state.winner = "apex";
  }
}

function pushKillFeed(state: MatchState, entry: string): void {
  state.killFeed.unshift(entry);
  if (state.killFeed.length > 5) {
    state.killFeed.length = 5;
  }
}
