export type GameMode = "tdm" | "attrition" | "titanBrawl" | "gauntlet";
export type TitanClass = "vanguard" | "striker" | "heavy";
export type Team = "militia" | "apex";
export type CombatantKind = "pilot" | "titan" | "grunt";
export type WeaponId = "carbine" | "smg" | "launcher";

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
  gauntletTargetsLeft: number;
  bestGauntletSec: number | null;
  winner: Team | "draw" | null;
  players: Record<string, PlayerState>;
  killFeed: string[];
}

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
    gauntletTargetsLeft: mode === "gauntlet" ? 6 : 0,
    bestGauntletSec: null,
    winner: null,
    players: {},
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
  state.gauntletTargetsLeft = mode === "gauntlet" ? 6 : 0;
  state.winner = null;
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
