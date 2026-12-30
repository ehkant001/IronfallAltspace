import {
  createStore,
  keyPart,
  localPlayer,
  roomJoined,
  sharedStateAvailable,
} from "altspacevr-kit/sdk";
import {
  applyCombatHit,
  callTitanfall,
  completeGauntlet,
  createInitialMatch,
  ejectFromTitan,
  ensurePlayer,
  type GameMode,
  MODE_CONFIG,
  type MatchState,
  startRound,
  TITAN_SPECS,
  type Team,
  type TitanClass,
} from "./rules.ts";
import { SCENE_IDS } from "./sceneIds.ts";

const STATE_PATH = "ironfall.match";
const MODES: GameMode[] = ["attrition", "tdm", "titanBrawl", "gauntlet"];
const TITANS: TitanClass[] = ["vanguard", "striker", "heavy"];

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

  const existing = await store.read(STATE_PATH, "MatchState");
  if (existing && typeof existing === "object" && "mode" in existing) {
    match = existing as MatchState;
  }

  // Step 2: Wait for Unity scene load before touching scene objects
  await scene.WaitForUnityLoaded();

  const meUid = getLocalUid(scene);
  const meName = getLocalName(scene);
  ensurePlayer(match, meUid, meName);

  // Subscribe to live space-state updates for late joiners and multiplayer sync
  store.watch(STATE_PATH, (value) => {
    if (value && typeof value === "object" && "mode" in value) {
      match = value as MatchState;
      queueSceneWork(() => syncSceneDisplays(scene));
    }
  });

  async function persistMatch(): Promise<void> {
    await store.write(STATE_PATH, match, "Ironfall Match");
    queueSceneWork(() => syncSceneDisplays(scene));
  }

  // Expose QA & creator test hooks on globalThis for test-in-the-app & Play mode verification
  const api = {
    getState: () => match,
    cycleMode: async () => {
      const idx = (MODES.indexOf(match.mode) + 1) % MODES.length;
      match.mode = MODES[idx];
      match.scoreLimit = MODE_CONFIG[match.mode].scoreLimit;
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
    finishGauntlet: async (elapsedSec: number) => {
      const score = completeGauntlet(match, elapsedSec);
      await store.write(`ironfall.gauntlet.${keyPart(meUid)}`, { uid: meUid, best: score }, "GauntletBest");
      await persistMatch();
      return score;
    },
  };

  (globalThis as unknown as { __IRONFALL__?: typeof api }).__IRONFALL__ = api;
  queueSceneWork(() => syncSceneDisplays(scene));
  console.info(
    `[Ironfall] Ready | Mode: ${MODE_CONFIG[match.mode].label} | Titan: ${TITAN_SPECS[ensurePlayer(match, meUid, meName).titanClass].label}`,
  );
}

async function syncSceneDisplays(scene: BS.Scene): Promise<void> {
  const p = match.players[getLocalUid(scene)];
  const chosen = p?.titanClass ?? "vanguard";
  const [vanguard, striker, heavy] = await Promise.all([
    scene.Find(SCENE_IDS.titanModels.vanguard),
    scene.Find(SCENE_IDS.titanModels.striker),
    scene.Find(SCENE_IDS.titanModels.heavy),
  ]);
  if (vanguard && striker && heavy) {
    console.debug(`[Ironfall] Synced hangar Titan selection: ${chosen}`);
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("bs-loaded", () => {
    void bootWorld();
  });
}
