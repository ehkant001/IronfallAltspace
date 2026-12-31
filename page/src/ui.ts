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
  type GameMode,
  MODE_CONFIG,
  type MatchState,
  type PlayerState,
  TITAN_SPECS,
  type Team,
  type TitanClass,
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
  titanBrawl: "TITAN BRAWL",
  gauntlet: "GAUNTLET",
};

const LABEL_TO_MODE: Record<string, GameMode> = {
  ATTRITION: "attrition",
  TDM: "tdm",
  "TITAN BRAWL": "titanBrawl",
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
  vanguard: "VANGUARD",
  striker: "STRIKER",
  heavy: "HEAVY",
};

const LABEL_TO_TITAN: Record<string, TitanClass> = {
  VANGUARD: "vanguard",
  STRIKER: "striker",
  HEAVY: "heavy",
};

const MODE_CHOICES: readonly BoardChoice[] = [
  { name: "ATTRITION", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
  { name: "TDM", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
  { name: "TITAN BRAWL", colour: FOUNDRY_PALETTE.orange, pale: FOUNDRY_PALETTE.unpicked },
  { name: "GAUNTLET", colour: FOUNDRY_PALETTE.gold, pale: FOUNDRY_PALETTE.unpicked },
];

const TEAM_CHOICES: readonly BoardChoice[] = [
  { name: "MILITIA", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
  { name: "APEX", colour: FOUNDRY_PALETTE.orange, pale: FOUNDRY_PALETTE.unpicked },
];

const TITAN_CHOICES: readonly BoardChoice[] = [
  { name: "VANGUARD", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
  { name: "STRIKER", colour: FOUNDRY_PALETTE.gold, pale: FOUNDRY_PALETTE.unpicked },
  { name: "HEAVY", colour: FOUNDRY_PALETTE.orange, pale: FOUNDRY_PALETTE.unpicked },
];

export interface CommandHandlers {
  onSelectMode(mode: GameMode): void;
  onSelectTeam(team: Team): void;
  onSelectTitan(titan: TitanClass): void;
  onStartMatch(): void;
  onTitanAction(): void;
}

export interface ArenaBoards {
  commandReady: boolean;
  scoreboardReady: boolean;
  update(match: MatchState, localPlayer: PlayerState | undefined, nowMs: number): void;
}

function formatTimer(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function buildCommandValues(
  match: MatchState,
  player: PlayerState | undefined,
): BoardValues {
  const team: Team = player?.team ?? "militia";
  const titan: TitanClass = player?.titanClass ?? "vanguard";
  const spec = TITAN_SPECS[titan];
  const meter = player ? (player.inTitan ? player.coreMeter : player.titanMeter) : 0;
  const phaseLabel =
    match.phase === "playing"
      ? "LIVE"
      : match.phase === "ended"
        ? "COMPLETE"
        : "STANDBY";

  const titanButtonLabel = player?.inTitan
    ? `EJECT ${spec.label}`
    : meter >= 100
      ? `CALL TITANFALL (${spec.label})`
      : `TITANFALL ${Math.round(meter)}%`;

  return {
    lines: {
      title: "IRONFALL // COMMAND CONSOLE",
      modeHeader: `MODE: ${MODE_CONFIG[match.mode].label}`,
      teamHeader: `FACTION: ${TEAM_LABELS[team]}`,
      titanHeader: `CHASSIS: ${spec.label} (${spec.primaryWeapon})`,
      meterLabel: player?.inTitan
        ? `${spec.coreName.toUpperCase()} CHARGE: ${Math.round(meter)}%`
        : `TITANFALL METER: ${Math.round(meter)}%`,
    },
    badges: {
      modeHeader: {
        words: phaseLabel,
        colour:
          match.phase === "playing"
            ? FOUNDRY_PALETTE.cyan
            : match.phase === "ended"
              ? FOUNDRY_PALETTE.gold
              : FOUNDRY_PALETTE.orange,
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
      startMatch: match.phase === "playing" ? "RESTART MATCH" : "START MATCH",
      titanAction: titanButtonLabel,
    },
  };
}

export function buildScoreboardValues(match: MatchState, nowMs: number): BoardValues {
  const elapsedSec =
    match.phase === "playing" ? Math.max(0, (nowMs - match.startedAtMs) / 1000) : 0;
  const remainingSec = Math.max(0, match.durationSec - elapsedSec);

  const drones = Object.values(match.drones ?? {});
  const aliveDrones = drones.filter((d) => d.alive).length;
  const totalDrones = drones.length || SCENE_IDS.targetDrones.length;

  let timerText: string;
  if (match.mode === "gauntlet") {
    const runSec =
      match.phase === "playing" && match.gauntletStartedAtMs !== null
        ? Math.max(0, (nowMs - match.gauntletStartedAtMs) / 1000)
        : 0;
    timerText = `GAUNTLET: ${runSec.toFixed(1)}s  |  TARGETS LEFT: ${match.gauntletTargetsLeft}`;
  } else {
    timerText = `TIME: ${formatTimer(remainingSec)}  |  LIMIT: ${match.scoreLimit}  |  DRONES: ${aliveDrones}/${totalDrones}`;
  }

  const bestText =
    match.bestGauntletSec !== null
      ? `GAUNTLET RECORD: ${match.bestGauntletSec.toFixed(2)}s`
      : "GAUNTLET RECORD: --";

  const statusBadge =
    match.winner === "militia"
      ? { words: "MILITIA WIN", colour: FOUNDRY_PALETTE.cyan }
      : match.winner === "apex"
        ? { words: "APEX WIN", colour: FOUNDRY_PALETTE.orange }
        : match.phase === "playing"
          ? { words: "LIVE", colour: FOUNDRY_PALETTE.gold }
          : { words: "LOBBY", colour: FOUNDRY_PALETTE.unpicked };

  const feed = match.killFeed.slice(0, 4);

  return {
    lines: {
      title: `IRONFALL // ${MODE_CONFIG[match.mode].label}`,
      scores: `MILITIA ${match.militiaScore}  —  ${match.apexScore} APEX`,
      timer: timerText,
      gauntlet: bestText,
      feedHeader: "COMBAT FEED",
      feed0: feed[0] ?? "Shoot Target Drones or press START MATCH",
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

export async function createArenaBoards(
  scene: BS.Scene,
  handlers: CommandHandlers,
): Promise<ArenaBoards> {
  const [commandOpened, scoreOpened] = await Promise.all([
    openPanel(scene, SCENE_IDS.commandBoard, "Ironfall Command Console", [1200, 960]),
    openPanel(scene, SCENE_IDS.scoreBoard, "Ironfall Live Scoreboard", [1200, 900]),
  ]);

  let commandBoard: Board | null = null;
  if (commandOpened) {
    const commandLayout: readonly BoardPart[] = [
      { kind: "line", key: "title", variant: "title" },
      { kind: "line", key: "modeHeader", variant: "heading", gapAbove: 14, badge: true },
      {
        kind: "choices",
        key: "mode",
        options: MODE_CHOICES,
        choose: (name) => {
          const picked = LABEL_TO_MODE[name];
          if (picked) handlers.onSelectMode(picked);
        },
      },
      { kind: "line", key: "teamHeader", variant: "heading", gapAbove: 16 },
      {
        kind: "choices",
        key: "team",
        options: TEAM_CHOICES,
        choose: (name) => {
          const picked = LABEL_TO_TEAM[name];
          if (picked) handlers.onSelectTeam(picked);
        },
      },
      { kind: "line", key: "titanHeader", variant: "heading", gapAbove: 16 },
      {
        kind: "choices",
        key: "titan",
        options: TITAN_CHOICES,
        choose: (name) => {
          const picked = LABEL_TO_TITAN[name];
          if (picked) handlers.onSelectTitan(picked);
        },
      },
      { kind: "line", key: "meterLabel", variant: "label", gapAbove: 16 },
      { kind: "meter", key: "titanMeter", gapAbove: 6 },
      { kind: "spacer" },
      { kind: "button", key: "startMatch", size: "lg", press: () => handlers.onStartMatch() },
      { kind: "button", key: "titanAction", size: "lg", press: () => handlers.onTitanAction() },
    ];

    commandBoard = board(commandOpened, FOUNDRY_THEME, {
      face: "paper",
      layout: commandLayout,
      shownAtStart: true,
    });
  }

  let scoreBoard: Board | null = null;
  if (scoreOpened) {
    const scoreLayout: readonly BoardPart[] = [
      { kind: "line", key: "title", variant: "title", badge: true },
      { kind: "line", key: "scores", variant: "display", gapAbove: 12 },
      { kind: "meter", key: "militiaProgress", gapAbove: 8 },
      { kind: "meter", key: "apexProgress", gapAbove: 8 },
      { kind: "line", key: "timer", variant: "heading", gapAbove: 16 },
      { kind: "line", key: "gauntlet", variant: "body-large", gapAbove: 8 },
      { kind: "line", key: "feedHeader", variant: "eyebrow", gapAbove: 20 },
      { kind: "line", key: "feed0", variant: "body", gapAbove: 6 },
      { kind: "line", key: "feed1", variant: "body", gapAbove: 4 },
      { kind: "line", key: "feed2", variant: "body", gapAbove: 4 },
      { kind: "line", key: "feed3", variant: "body", gapAbove: 4 },
    ];

    scoreBoard = board(scoreOpened, FOUNDRY_THEME, {
      face: "paper",
      layout: scoreLayout,
      shownAtStart: true,
    });
  }

  return {
    commandReady: commandBoard !== null,
    scoreboardReady: scoreBoard !== null,
    update(match, localPlayer, nowMs) {
      commandBoard?.set(buildCommandValues(match, localPlayer));
      scoreBoard?.set(buildScoreboardValues(match, nowMs));
    },
  };
}
