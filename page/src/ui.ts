import {
  board,
  type Board,
  type BoardChoice,
  type BoardPart,
  type BoardValues,
  openPanel,
  themeWith,
} from "altspacevr-kit/ui";
import {
  BRAND_SPECS,
  type BrandId,
  computeEarnedMedals,
  computePilotRank,
  type GameMode,
  getDamageState,
  getMechSpecForTitan,
  getSetupSanctuaryStatus,
  LOADOUT_PRESETS,
  MASTERY_CAMO_LABELS,
  MEDAL_LABELS,
  MODE_CONFIG,
  type MatchState,
  type PlayerState,
  resolveKaijuBreachPhase,
  SETUP_SANCTUARY_BANNER,
  TACTICAL_BELT_SLOTS,
  type Team,
  type TitanClass,
  type Vec3,
  WEATHER_LABELS,
} from "./rules.ts";
import { SCENE_IDS } from "./sceneIds.ts";

/**
 * Frontier Orbital Foundry palette:
 * - Slate surface: #171B22
 * - Militia / Cyber Cyan: #1CD6FF
 * - Apex / Foundry Orange: #FF5A26
 * - Titanfall / Gold Warning: #FFB82E
 */
export const FOUNDRY_PALETTE = {
  surface: "#171B22",
  unpicked: "#252C38",
  divider: "#2E3747",
  ink: "#EEF5FF",
  cyan: "#1CD6FF",
  orange: "#FF5A26",
  gold: "#FFB82E",
} as const;

export const FOUNDRY_THEME = themeWith({
  surface: [FOUNDRY_PALETTE.surface],
  colours: {
    paper: FOUNDRY_PALETTE.surface,
    frame: FOUNDRY_PALETTE.cyan,
    ink: FOUNDRY_PALETTE.ink,
    onPicked: FOUNDRY_PALETTE.surface,
    divider: FOUNDRY_PALETTE.divider,
    heldBorder: FOUNDRY_PALETTE.gold,
    heldBackground: FOUNDRY_PALETTE.unpicked,
  },
});

const MODE_LABELS: Record<GameMode, string> = {
  attrition: "ATTRITION",
  tdm: "TDM",
  titanBrawl: "JAEGER BRAWL",
  gauntlet: "GAUNTLET",
  jaeger_brawl: "JAEGER BRAWL",
  king_of_shatterdome: "SHATTERDOME",
  breach_defense: "BREACH DEFENSE",
  reactor_convoy: "REACTOR CONVOY",
  jaeger_duel: "JAEGER DUEL",
  proving_grounds: "PROVING",
};

const LABEL_TO_MODE: Record<string, GameMode> = {
  ATTRITION: "attrition",
  TDM: "tdm",
  "JAEGER BRAWL": "jaeger_brawl",
  SHATTERDOME: "king_of_shatterdome",
  "BREACH DEFENSE": "breach_defense",
  "REACTOR CONVOY": "reactor_convoy",
  "JAEGER DUEL": "jaeger_duel",
  PROVING: "proving_grounds",
  GAUNTLET: "gauntlet",
};

const TEAM_LABELS: Record<Team, string> = {
  militia: "MILITIA",
  apex: "APEX",
};

const LABEL_TO_TEAM: Record<string, Team> = {
  MILITIA: "militia",
  APEX: "apex",
};

const TITAN_LABELS: Record<TitanClass, string> = {
  striker: "VKD-01 STRIDER",
  vanguard: "ADS-02 VANGUARD",
  heavy: "IFH-03 COLOSSUS",
};

const LABEL_TO_TITAN: Record<string, TitanClass> = {
  "VKD-01 STRIDER": "striker",
  "ADS-02 VANGUARD": "vanguard",
  "IFH-03 COLOSSUS": "heavy",
};

const MODE_CHOICES: readonly BoardChoice[] = [
  { name: "BREACH DEFENSE", colour: "#D93636", pale: FOUNDRY_PALETTE.unpicked },
  { name: "REACTOR CONVOY", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
  { name: "JAEGER DUEL", colour: FOUNDRY_PALETTE.gold, pale: FOUNDRY_PALETTE.unpicked },
  { name: "ATTRITION", colour: FOUNDRY_PALETTE.orange, pale: FOUNDRY_PALETTE.unpicked },
];

const TEAM_CHOICES: readonly BoardChoice[] = [
  { name: "MILITIA", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
  { name: "APEX", colour: FOUNDRY_PALETTE.orange, pale: FOUNDRY_PALETTE.unpicked },
];

const TITAN_CHOICES: readonly BoardChoice[] = [
  { name: "VKD-01 STRIDER", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
  { name: "ADS-02 VANGUARD", colour: "#28E5C0", pale: FOUNDRY_PALETTE.unpicked },
  { name: "IFH-03 COLOSSUS", colour: FOUNDRY_PALETTE.gold, pale: FOUNDRY_PALETTE.unpicked },
];

export interface CommandHandlers {
  onSelectMode(mode: GameMode): void;
  onSelectTeam(team: Team): void;
  onSelectTitan(titan: TitanClass): void;
  onCycleBrand(): void;
  onCyclePreset(): void;
  onCycleComfort(): void;
  onCycleWeather(): void;
  onCycleGadget(): void;
  onResetTargets(): void;
  onSkyDrop(): void;
  onStartMatch(): void;
  onTitanAction(): void;
  onCycleKaijuPhase?(): void;
  onLaunchKaijuBreach?(): void;
  onToggleMute?(): void;
  onActivateBelt?(): void;
}

export interface ArenaBoards {
  commandReady: boolean;
  scoreboardReady: boolean;
  spectatorReady: boolean;
  jumbotronReady: boolean;
  hallReady: boolean;
  update(
    match: MatchState,
    localPlayer: PlayerState | undefined,
    nowMs: number,
    playerPos?: Partial<Vec3> | null,
  ): void;
}

function formatTimer(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** 3-Wave Kaiju Breach loop shown right up front on the command console. */
export const KAIJU_LOOP_WAVES: readonly { index: 1 | 2 | 3; name: string }[] = [
  { index: 1, name: "Coastal Breach Drones" },
  { index: 2, name: "Reactor Surge" },
  { index: 3, name: "Category-IV Kaiju Boss" },
];

export function buildKaijuLoopLines(match: MatchState): {
  header: string;
  waves: [string, string, string];
  status: string;
} {
  const cur = resolveKaijuBreachPhase(match).index;
  const live = match.phase === "playing" && (match.mode === "breach_defense" || match.breach?.bossActive === true);
  const waves = KAIJU_LOOP_WAVES.map((w) => {
    let tag: string;
    if (!live) tag = w.index === 1 ? "READY" : "QUEUED";
    else if (w.index < cur) tag = "CLEARED";
    else if (w.index === cur) tag = "ACTIVE";
    else tag = "NEXT";
    return `WAVE ${w.index}: ${w.name.toUpperCase()}  [${tag}]`;
  }) as [string, string, string];
  const status = live
    ? `LIVE — WAVE ${cur}/3  |  BOSS HP: ${match.breach?.bossHp ?? 0}/${match.breach?.bossMaxHp ?? 8000}`
    : "PRESS 3. LAUNCH 3-WAVE KAIJU BREACH TO BEGIN";
  return { header: "3-WAVE KAIJU BREACH", waves, status };
}

export function buildCommandValues(
  match: MatchState,
  player: PlayerState | undefined,
  nowMs = Date.now(),
  playerPos?: Partial<Vec3> | null,
): BoardValues {
  const team: Team = player?.team ?? "militia";
  const titan: TitanClass = player?.titanClass ?? "vanguard";
  const mech = getMechSpecForTitan(titan);
  const brandId: BrandId = match.activeBrand ?? "valkyrie";
  const brand = BRAND_SPECS[brandId];
  const sanctuary = getSetupSanctuaryStatus(match, playerPos, nowMs);
  const meter = player ? (player.inTitan ? player.coreMeter : player.titanMeter) : 0;
  const phaseLabel =
    sanctuary.reason === "deploy_grace"
      ? `GRACE ${Math.ceil(sanctuary.graceRemainingMs / 1000)}S`
      : sanctuary.protected
        ? "SANCTUARY"
        : match.phase === "playing"
          ? "LIVE"
          : match.phase === "ended"
            ? "COMPLETE"
            : "PROVING GROUNDS";

  const titanButtonLabel = player?.inTitan
    ? `EJECT ${mech.label}`
    : meter >= 100
      ? `CALL TITANFALL (${mech.label})`
      : `CALL TITANFALL (${Math.round(meter)}%)`;

  const dropPct = Math.round(player?.dropMeter ?? 0);
  const skyDropLabel =
    dropPct >= 100
      ? `CALL JAEGER SKY-DROP (${mech.label} READY!)`
      : `JAEGER SKY-DROP METER (${dropPct}%)`;
  const preset = LOADOUT_PRESETS[match.activePreset ?? "SHATTERDOME_GUARD"];
  const comfort = match.comfort ?? { vignetteEnabled: true, turnMode: "snap", audioMix: "full" };
  const comfortLabel = `VR COMFORT: ${comfort.turnMode.toUpperCase()} | VIG:${comfort.vignetteEnabled ? "ON" : "OFF"} | MIX:${comfort.audioMix.toUpperCase()}`;
  const kaijuPhase = resolveKaijuBreachPhase(match);
  const kaijuLoop = buildKaijuLoopLines(match);
  const beltSlot = TACTICAL_BELT_SLOTS.find((s) => s.id === (match.activeBeltTool ?? "plasma_caster")) ?? TACTICAL_BELT_SLOTS[0];
  const activeNodes = Object.values(match.reactorPickups ?? {}).filter((n) => n.active).length;

  return {
    lines: {
      title: "IRONFALL // MECH PROVING GROUNDS",
      sanctuaryBanner: sanctuary.protected ? SETUP_SANCTUARY_BANNER : null,
      kaijuHeader: kaijuLoop.header,
      kaijuWave1: kaijuLoop.waves[0],
      kaijuWave2: kaijuLoop.waves[1],
      kaijuWave3: kaijuLoop.waves[2],
      kaijuStatus: kaijuLoop.status,
      modeHeader: `GAME MODE: ${MODE_CONFIG[match.mode].label}`,
      teamHeader: `FACTION: ${TEAM_LABELS[team]}`,
      titanHeader: `CHASSIS: ${mech.callsign} [${mech.weightClass}] — ${mech.primaryWeapon}`,
      meterLabel: player?.inTitan
        ? `${mech.coreName.toUpperCase()} CHARGE: ${Math.round(meter)}%  |  NODES: ${activeNodes}/3`
        : `TITANFALL: ${Math.round(meter)}%  |  SKY-DROP: ${dropPct}%  |  NODES: ${activeNodes}/3`,
    },
    badges: {
      modeHeader: {
        words: phaseLabel,
        colour:
          sanctuary.reason === "deploy_grace"
            ? FOUNDRY_PALETTE.gold
            : sanctuary.protected
              ? FOUNDRY_PALETTE.cyan
              : match.phase === "playing"
                ? FOUNDRY_PALETTE.cyan
                : match.phase === "ended"
                  ? FOUNDRY_PALETTE.gold
                  : brand.accentHex,
      },
    },
    choices: {
      mode: { picked: MODE_LABELS[match.mode], shown: true },
      team: { picked: TEAM_LABELS[team], shown: true },
      titan: { picked: TITAN_LABELS[titan], shown: true },
    },
    meters: {
      titanMeter: {
        value: Math.max(0, Math.min(100, meter)),
        tone: player?.inTitan ? "warning" : meter >= 100 ? "gold" : "accent",
      },
    },
    buttons: {
      cycleBrand: `CYCLE BRAND LIVERY (${brand.label} [${brand.code}])`,
      cyclePreset: `LOADOUT PRESET: ${preset.label}`,
      cycleComfort: comfortLabel,
      cycleWeather: `WEATHER: ${WEATHER_LABELS[match.weather ?? "golden_dusk"]}`,
      cycleGadget: `PILOT GADGET: ${(match.activeGadget ?? "a_wall").toUpperCase()}`,
      cycleKaijuPhase: `SKIP TO WAVE ${kaijuPhase.index === 3 ? 1 : kaijuPhase.index + 1}/3 (NOW: ${kaijuPhase.label})`,
      cycleBelt: `TACTICAL BELT: ${beltSlot.label.toUpperCase()} [${beltSlot.keyHint}]`,
      toggleMute: `SFX AUDIO: ${match.audioMuted ? "MUTED" : "ON"}`,
      resetTargets: "RESET RANGE TARGETS",
      skyDrop: skyDropLabel,
      startMatch: match.phase === "playing" ? "RESTART MATCH" : match.roundPhase === "postmatch" ? "REMATCH" : "START ROUND",
      launchKaiju: match.phase === "playing" && match.mode === "breach_defense" ? "3. RESTART 3-WAVE KAIJU BREACH" : "3. LAUNCH 3-WAVE KAIJU BREACH",
      titanAction: titanButtonLabel,
    },
  };
}

export function buildScoreboardValues(
  match: MatchState,
  nowMs: number,
  player?: PlayerState,
  playerPos?: Partial<Vec3> | null,
): BoardValues {
  const sanctuary = getSetupSanctuaryStatus(match, playerPos, nowMs);
  const elapsedSec =
    match.phase === "playing" ? Math.max(0, (nowMs - match.startedAtMs) / 1000) : 0;
  const remainingSec = Math.max(0, match.durationSec - elapsedSec);

  const targets = Object.values(match.drones ?? {});
  const aliveTargets = targets.filter((d) => d.alive).length;
  const totalTargets =
    targets.length || SCENE_IDS.targetDrones.length + SCENE_IDS.rangeTargets.length;

  const titan: TitanClass = player?.titanClass ?? "vanguard";
  const mech = getMechSpecForTitan(titan);
  const weightKey =
    mech.weightClass === "LIGHT" ? "light" : mech.weightClass === "HEAVY" ? "heavy" : "medium";
  const dashState = match.mechDash?.[weightKey];
  const vitals = match.mechVitals?.[weightKey];
  const brand = BRAND_SPECS[match.activeBrand ?? "valkyrie"];
  const tel = match.rangeTelemetry;

  let timerText: string;
  if (match.mode === "gauntlet") {
    const runSec =
      match.phase === "playing" && match.gauntletStartedAtMs !== null
        ? Math.max(0, (nowMs - match.gauntletStartedAtMs) / 1000)
        : 0;
    timerText = `GAUNTLET: ${runSec.toFixed(1)}s  |  TARGETS LEFT: ${match.gauntletTargetsLeft}`;
  } else {
    const dashStr = dashState ? `DASH: ${dashState.charges}/${dashState.maxCharges}` : `DASH: ${mech.dashes}/${mech.dashes}`;
    const corePct = Math.round(player?.coreMeter ?? 0);
    const hullStr = vitals
      ? `HULL: ${Math.round(vitals.hull)}/${vitals.maxHull} [${getDamageState(vitals.hull, vitals.maxHull).toUpperCase()}]`
      : `HULL: ${mech.maxHp} [NOMINAL]`;
    const shdStr = vitals
      ? `SHD: ${Math.round(vitals.shield + vitals.overshield)}/${vitals.maxShield}`
      : `SHD: ${mech.maxShield}`;
    const heatStr = vitals
      ? `HEAT: ${Math.round(vitals.weaponHeat)}%${vitals.overheated ? " [OVERHEAT]" : ""}`
      : "HEAT: 0%";
    timerText = `${hullStr}  |  ${shdStr}  |  ${heatStr}  |  ${dashStr}  |  CORE: ${corePct}%`;
  }

  const mechSpecLine =
    `${mech.callsign} [${mech.weightClass}]  |  ${mech.topSpeedMps.toFixed(1)} m/s  |  ${mech.turnRateDegPerSec} deg/s  |  ` +
    `TIME: ${formatTimer(remainingSec)}  |  TARGETS: ${aliveTargets}/${totalTargets}`;

  const telemetryLine =
    `SHOTS: ${tel?.shotsFired ?? 0}  |  HITS: ${tel?.hitsLanded ?? 0} (${(tel?.accuracyPct ?? 0).toFixed(1)}%)  |  ` +
    `CRITS: ${tel?.critsLanded ?? 0}  |  DMG: ${tel?.totalDamage ?? 0} (${(tel?.dps ?? 0).toFixed(1)} DPS)  |  KILLS: ${tel?.targetsDestroyed ?? 0}`;

  const hpSummary = match.hardpoints
    ? (["Hardpoint_Alpha", "Hardpoint_Bravo", "Hardpoint_Charlie"] as const)
        .map((id) => {
          const hp = match.hardpoints[id];
          const tag = hp.owner === "militia" ? "MIL" : hp.owner === "apex" ? "APX" : "-";
          return `${hp.label}:${tag}`;
        })
        .join(" ")
    : "A:- B:- C:-";

  const kaijuPhase = resolveKaijuBreachPhase(match);
  const breachLine =
    match.mode === "breach_defense" || match.breach?.bossActive
      ? `${kaijuPhase.label} [P${kaijuPhase.index}/3] · WAVE ${match.breach?.wave ?? 1}/${match.breach?.maxWaves ?? 5}  |  BOSS HP: ${match.breach?.bossHp ?? 0}/${match.breach?.bossMaxHp ?? 8000}`
      : match.mode === "reactor_convoy"
        ? `CONVOY ESCORT: ${Math.round(match.convoy?.progressPct ?? 0)}%`
        : match.mode === "jaeger_duel"
          ? `DUEL CHAMP: ${match.duel?.championId ?? "OPEN"} (STREAK: ${match.duel?.winStreak ?? 0})`
          : null;

  const rank = computePilotRank(match, player);
  const medals = computeEarnedMedals(match, player).map((m) => MEDAL_LABELS[m]);
  const drift = match.mechDrift?.[weightKey];
  const driftSuffix = drift?.driftActive ? "  |  DRIFT: 100% [+20%]" : "";
  const voiceSuffix = match.lastVoiceCue ? `  |  OS: ${match.lastVoiceCue}` : "";
  const rankBadgeText = medals.length > 0 ? `RANK: ${rank}  |  MEDALS: ${medals.join(", ")}` : `RANK: ${rank}`;

  const bestText = breachLine
    ? `BRAND: ${brand.label} (${brand.code})  |  ${breachLine}${driftSuffix}`
    : match.roundPhase === "postmatch" && match.mvpSummary
      ? `BRAND: ${brand.label} (${brand.code})  |  ${match.mvpSummary}`
      : `BRAND: ${brand.label} (${brand.code})  |  HP [${hpSummary}]  |  ${rankBadgeText}${driftSuffix}${voiceSuffix}`;

  const statusBadge =
    sanctuary.reason === "deploy_grace"
      ? { words: `GRACE ${Math.ceil(sanctuary.graceRemainingMs / 1000)}S`, colour: FOUNDRY_PALETTE.gold }
      : sanctuary.protected
        ? { words: "SANCTUARY", colour: FOUNDRY_PALETTE.cyan }
        : match.winner === "militia"
          ? { words: "MILITIA WIN", colour: FOUNDRY_PALETTE.cyan }
          : match.winner === "apex"
            ? { words: "APEX WIN", colour: FOUNDRY_PALETTE.orange }
            : match.phase === "playing"
              ? { words: "LIVE", colour: FOUNDRY_PALETTE.gold }
              : { words: brand.shortLabel, colour: brand.accentHex };

  const feed = match.killFeed.slice(0, 4);

  return {
    lines: {
      title: `IRONFALL // ${MODE_CONFIG[match.mode].label}`,
      sanctuaryBanner: sanctuary.protected ? SETUP_SANCTUARY_BANNER : null,
      scores: `MILITIA ${match.militiaScore}  —  ${match.apexScore} APEX`,
      mechSpecs: mechSpecLine,
      telemetry: telemetryLine,
      timer: timerText,
      brandAndBest: bestText,
      feedHeader: "COMBAT & RANGE FEED",
      feed0: feed[0] ?? "Board a Mech or fire at Range Targets",
      feed1: feed[1] ?? null,
      feed2: feed[2] ?? null,
      feed3: feed[3] ?? null,
    },
    badges: {
      title: statusBadge,
    },
    meters: {
      militiaProgress: {
        value:
          match.scoreLimit > 0
            ? Math.min(100, Math.round((match.militiaScore / match.scoreLimit) * 100))
            : 0,
        tone: "accent",
      },
      apexProgress: {
        value:
          match.scoreLimit > 0
            ? Math.min(100, Math.round((match.apexScore / match.scoreLimit) * 100))
            : 0,
        tone: "danger",
      },
    },
  };
}

export function buildJumbotronValues(
  match: MatchState,
  nowMs: number,
  playerPos?: Partial<Vec3> | null,
): BoardValues {
  const sanctuary = getSetupSanctuaryStatus(match, playerPos, nowMs);
  const elapsedSec =
    match.phase === "playing" ? Math.max(0, (nowMs - match.startedAtMs) / 1000) : 0;
  const remainingSec = Math.max(0, match.durationSec - elapsedSec);
  const kp = resolveKaijuBreachPhase(match);
  const bossLine = `40m MEGA-BOSS [${kp.label} · P${kp.index}/3]: ${match.breach?.bossHp ?? 0}/${match.breach?.bossMaxHp ?? 8000} HP  |  DUEL CHAMP: ${match.duel?.championId ?? "OPEN"} (${match.duel?.winStreak ?? 0}W)`;
  const feed = match.killFeed.slice(0, 3);
  return {
    lines: {
      title: `IRONFALL ARENA 1.0  //  ${MODE_CONFIG[match.mode].label}`,
      sanctuaryBanner: sanctuary.protected ? SETUP_SANCTUARY_BANNER : null,
      scores: `MILITIA ${match.militiaScore}   —   ${match.apexScore} APEX`,
      boss: bossLine,
      status: `TIME: ${formatTimer(remainingSec)}  |  WEATHER: ${WEATHER_LABELS[match.weather ?? "golden_dusk"]}  |  CAMO: ${MASTERY_CAMO_LABELS[match.activeCamo ?? "standard"]}`,
      feed0: feed[0] ?? "6 JAEGERS ONLINE — SHATTERDOME LIVE BROADCAST",
      feed1: feed[1] ?? null,
      feed2: feed[2] ?? null,
    },
    badges: {
      title: {
        words: sanctuary.protected ? "SANCTUARY" : "LIVE 1.0",
        colour: sanctuary.protected ? FOUNDRY_PALETTE.cyan : FOUNDRY_PALETTE.gold,
      },
    },
  };
}

export function buildHallOfLegendsValues(match: MatchState): BoardValues {
  const entries = (match.hallOfLegends ?? []).slice(0, 5);
  return {
    lines: {
      title: "HALL OF LEGENDS // SHATTERDOME CHAMPIONS",
      row0: entries[0] ? `#1 ${entries[0].name} — ${entries[0].rank} (${entries[0].score} PTS)` : "#1 OPEN — CLAIM SHATTERDOME LEGEND",
      row1: entries[1] ? `#2 ${entries[1].name} — ${entries[1].rank} (${entries[1].score} PTS)` : null,
      row2: entries[2] ? `#3 ${entries[2].name} — ${entries[2].rank} (${entries[2].score} PTS)` : null,
      row3: entries[3] ? `#4 ${entries[3].name} — ${entries[3].rank} (${entries[3].score} PTS)` : null,
      row4: entries[4] ? `#5 ${entries[4].name} — ${entries[4].rank} (${entries[4].score} PTS)` : null,
    },
  };
}

export async function createArenaBoards(
  scene: BS.Scene,
  handlers: CommandHandlers,
): Promise<ArenaBoards> {
  const [commandOpened, scoreOpened, spectatorOpened, jumbotronOpened, hallOpened] = await Promise.all([
    openPanel(scene, SCENE_IDS.commandBoard, "Ironfall Command Console", [1200, 1380]),
    openPanel(scene, SCENE_IDS.scoreBoard, "Ironfall Proving Grounds Telemetry", [1200, 1020]),
    openPanel(scene, SCENE_IDS.spectatorBoardLive, "Shatterdome Spectator Live Feed", [1200, 1020]),
    openPanel(scene, SCENE_IDS.stadiumJumbotron, "Shatterdome 30m Stadium Jumbotron", [1600, 900]),
    openPanel(scene, SCENE_IDS.hallOfLegendsWall, "Hall of Legends Monument", [1200, 900]),
  ]);

  let commandBoard: Board | null = null;
  if (commandOpened) {
    const commandLayout: readonly BoardPart[] = [
      { kind: "line", key: "title", variant: "title" },
      { kind: "line", key: "sanctuaryBanner", variant: "label", gapAbove: 4 },
      { kind: "line", key: "kaijuHeader", variant: "heading", gapAbove: 8 },
      { kind: "line", key: "kaijuWave1", variant: "body-large", gapAbove: 4 },
      { kind: "line", key: "kaijuWave2", variant: "body-large", gapAbove: 2 },
      { kind: "line", key: "kaijuWave3", variant: "body-large", gapAbove: 2 },
      { kind: "line", key: "kaijuStatus", variant: "label", gapAbove: 4 },
      { kind: "button", key: "launchKaiju", size: "lg", press: () => handlers.onLaunchKaijuBreach?.() },
      { kind: "line", key: "modeHeader", variant: "heading", gapAbove: 10, badge: true },
      {
        kind: "choices",
        key: "mode",
        options: MODE_CHOICES,
        choose: (name) => {
          const picked = LABEL_TO_MODE[name];
          if (picked) handlers.onSelectMode(picked);
        },
      },
      { kind: "line", key: "teamHeader", variant: "heading", gapAbove: 12 },
      {
        kind: "choices",
        key: "team",
        options: TEAM_CHOICES,
        choose: (name) => {
          const picked = LABEL_TO_TEAM[name];
          if (picked) handlers.onSelectTeam(picked);
        },
      },
      { kind: "line", key: "titanHeader", variant: "heading", gapAbove: 12 },
      {
        kind: "choices",
        key: "titan",
        options: TITAN_CHOICES,
        choose: (name) => {
          const picked = LABEL_TO_TITAN[name];
          if (picked) handlers.onSelectTitan(picked);
        },
      },
      { kind: "line", key: "meterLabel", variant: "label", gapAbove: 12 },
      { kind: "meter", key: "titanMeter", gapAbove: 6 },
      { kind: "spacer" },
      { kind: "button", key: "cycleBrand", size: "md", press: () => handlers.onCycleBrand() },
      { kind: "button", key: "cyclePreset", size: "md", press: () => handlers.onCyclePreset() },
      { kind: "button", key: "cycleComfort", size: "md", press: () => handlers.onCycleComfort() },
      { kind: "button", key: "cycleWeather", size: "md", press: () => handlers.onCycleWeather() },
      { kind: "button", key: "cycleGadget", size: "md", press: () => handlers.onCycleGadget() },
      { kind: "button", key: "cycleKaijuPhase", size: "md", press: () => handlers.onCycleKaijuPhase?.() },
      { kind: "button", key: "cycleBelt", size: "md", press: () => handlers.onActivateBelt?.() },
      { kind: "button", key: "toggleMute", size: "md", press: () => handlers.onToggleMute?.() },
      { kind: "button", key: "resetTargets", size: "md", press: () => handlers.onResetTargets() },
      { kind: "button", key: "skyDrop", size: "md", press: () => handlers.onSkyDrop() },
      { kind: "button", key: "startMatch", size: "lg", press: () => handlers.onStartMatch() },
      { kind: "button", key: "titanAction", size: "lg", press: () => handlers.onTitanAction() },
    ];

    commandBoard = board(commandOpened, FOUNDRY_THEME, {
      face: "paper",
      layout: commandLayout,
      shownAtStart: true,
    });
  }

  const scoreLayout: readonly BoardPart[] = [
    { kind: "line", key: "title", variant: "title", badge: true },
    { kind: "line", key: "sanctuaryBanner", variant: "heading", gapAbove: 6 },
    { kind: "line", key: "scores", variant: "display", gapAbove: 10 },
    { kind: "meter", key: "militiaProgress", gapAbove: 6 },
    { kind: "meter", key: "apexProgress", gapAbove: 6 },
    { kind: "line", key: "mechSpecs", variant: "body-large", gapAbove: 12 },
    { kind: "line", key: "telemetry", variant: "body-large", gapAbove: 6 },
    { kind: "line", key: "timer", variant: "heading", gapAbove: 10 },
    { kind: "line", key: "brandAndBest", variant: "body", gapAbove: 6 },
    { kind: "line", key: "feedHeader", variant: "eyebrow", gapAbove: 14 },
    { kind: "line", key: "feed0", variant: "body", gapAbove: 4 },
    { kind: "line", key: "feed1", variant: "body", gapAbove: 4 },
    { kind: "line", key: "feed2", variant: "body", gapAbove: 4 },
    { kind: "line", key: "feed3", variant: "body", gapAbove: 4 },
  ];

  const scoreBoard: Board | null = scoreOpened
    ? board(scoreOpened, FOUNDRY_THEME, {
        face: "paper",
        layout: scoreLayout,
        shownAtStart: true,
      })
    : null;

  const spectatorBoard: Board | null = spectatorOpened
    ? board(spectatorOpened, FOUNDRY_THEME, {
        face: "paper",
        layout: scoreLayout,
        shownAtStart: true,
      })
    : null;

  const jumbotronBoard: Board | null = jumbotronOpened
    ? board(jumbotronOpened, FOUNDRY_THEME, {
        face: "paper",
        layout: [
          { kind: "line", key: "title", variant: "title", badge: true },
          { kind: "line", key: "sanctuaryBanner", variant: "heading", gapAbove: 8 },
          { kind: "line", key: "scores", variant: "hero", gapAbove: 14 },
          { kind: "line", key: "boss", variant: "heading", gapAbove: 14 },
          { kind: "line", key: "status", variant: "body-large", gapAbove: 10 },
          { kind: "line", key: "feed0", variant: "body-large", gapAbove: 16 },
          { kind: "line", key: "feed1", variant: "body", gapAbove: 6 },
          { kind: "line", key: "feed2", variant: "body", gapAbove: 6 },
        ],
        shownAtStart: true,
      })
    : null;

  const hallBoard: Board | null = hallOpened
    ? board(hallOpened, FOUNDRY_THEME, {
        face: "paper",
        layout: [
          { kind: "line", key: "title", variant: "title" },
          { kind: "line", key: "row0", variant: "heading", gapAbove: 18 },
          { kind: "line", key: "row1", variant: "body-large", gapAbove: 10 },
          { kind: "line", key: "row2", variant: "body-large", gapAbove: 10 },
          { kind: "line", key: "row3", variant: "body-large", gapAbove: 10 },
          { kind: "line", key: "row4", variant: "body-large", gapAbove: 10 },
        ],
        shownAtStart: true,
      })
    : null;

  return {
    commandReady: commandBoard !== null,
    scoreboardReady: scoreBoard !== null,
    spectatorReady: spectatorBoard !== null,
    jumbotronReady: jumbotronBoard !== null,
    hallReady: hallBoard !== null,
    update(match, localPlayer, nowMs, playerPos) {
      commandBoard?.set(buildCommandValues(match, localPlayer, nowMs, playerPos));
      const scoreValues = buildScoreboardValues(match, nowMs, localPlayer, playerPos);
      scoreBoard?.set(scoreValues);
      spectatorBoard?.set(scoreValues);
      jumbotronBoard?.set(buildJumbotronValues(match, nowMs, playerPos));
      hallBoard?.set(buildHallOfLegendsValues(match));
    },
  };
}
