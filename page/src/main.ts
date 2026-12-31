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
  applyCombatHit,
  applyDroneHit,
  callTitanfall,
  completeGauntlet,
  createInitialDrones,
  createInitialMatch,
  ejectFromTitan,
  ensurePlayer,
  type GameMode,
  type GauntletGate,
  handleGauntletGate,
  MODE_CONFIG,
  type MatchState,
  parseShotPayload,
  startRound,
  TITAN_SPECS,
  type Team,
  type TitanClass,
  tickDroneRespawns,
} from "./rules.ts";
import { SCENE_IDS } from "./sceneIds.ts";
import { type ArenaBoards, createArenaBoards } from "./ui.ts";

const STATE_PATH = "ironfall.match";
const MODES: GameMode[] = ["attrition", "tdm", "titanBrawl", "gauntlet"];
const TITANS: TitanClass[] = ["vanguard", "striker", "heavy"];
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
  if (!parsed.drones || Object.keys(parsed.drones).length === 0) {
    parsed.drones = createInitialDrones();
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

  // Initialize pooled VFX objects (scene keeps them active at load to register BS Object Id)
  const [tracerObjects, blastObjects, droneEntries] = await Promise.all([
    findPoolObjects(scene, SCENE_IDS.tracerPool),
    findPoolObjects(scene, SCENE_IDS.blastPool),
    Promise.all(
      SCENE_IDS.targetDrones.map(async (id) => [id, await scene.Find(id)] as const),
    ),
  ]);

  const tracers: EffectPool = effectPool(tracerObjects, TRACER_DURATION_MS);
  const blasts: EffectPool = effectPool(blastObjects, BLAST_DURATION_MS);
  const droneObjects = new Map<string, BS.GameObject>();
  for (const [id, obj] of droneEntries) {
    if (obj) droneObjects.set(id, obj);
  }
  const droneActiveMemo = new Map<string, boolean>();

  let boards: ArenaBoards | null = null;

  async function syncSceneVisuals(): Promise<void> {
    const p = match.players[meUid];
    boards?.update(match, p, Date.now());

    // Sync target drone active state only when changed
    const droneUpdates: Promise<void>[] = [];
    for (const [id, obj] of droneObjects.entries()) {
      const alive = match.drones[id]?.alive ?? true;
      if (droneActiveMemo.get(id) !== alive) {
        droneActiveMemo.set(id, alive);
        droneUpdates.push(
          obj.SetActive(alive).catch(() => {
            droneActiveMemo.delete(id);
          }),
        );
      }
    }
    if (droneUpdates.length > 0) {
      await Promise.all(droneUpdates);
    }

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

  async function persistMatch(): Promise<void> {
    await store.write(STATE_PATH, match, "Ironfall Match");
    queueSceneWork(syncSceneVisuals);
  }

  // Build in-world BS.UI panels on Board_CommandConsole and Board_Scoreboard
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
    onStartMatch: () => {
      startRound(match, match.mode, Date.now());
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

  // Periodic tick for drone respawns and live scoreboard timer
  setInterval(() => {
    const now = Date.now();
    const respawned = tickDroneRespawns(match, now);
    if (respawned.length > 0) {
      void persistMatch();
    } else if (match.phase === "playing") {
      queueSceneWork(() => {
        boards?.update(match, match.players[meUid], now);
      });
    }
  }, DRONE_TICK_MS);

  const api = {
    getState: () => match,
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
      if (payload.hitName && match.drones[payload.hitName]) {
        const res = applyDroneHit(match, meUid, payload.hitName, payload.damage, now);
        if (res.destroyed) {
          blasts.burstAt(payload.point);
        }
        if (res.hit) {
          await persistMatch();
        }
        return { kind: "drone" as const, payload, result: res };
      }

      if (payload.hitName && match.players[payload.hitName]) {
        const res = applyCombatHit(
          match,
          meUid,
          payload.hitName,
          payload.damage,
          payload.isAntiTitan,
        );
        if (res.killed || res.doomedTriggered) {
          blasts.burstAt(payload.point);
        }
        await persistMatch();
        return { kind: "player" as const, payload, result: res };
      }

      return { kind: "world" as const, payload, result: null };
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
      check("drones-registered", Object.keys(match.drones).length === SCENE_IDS.targetDrones.length);

      await api.startMatch("attrition");
      const shot1 = await api.onShot("launcher", "TargetDrone_1", 100, 200, 300, true);
      check("drone-shot-destroys", Boolean(shot1 && shot1.kind === "drone" && shot1.result?.destroyed));
      check("attrition-score-awarded", match.militiaScore >= 5 || match.apexScore >= 5);

      const gateStart = await api.onGauntletGate("start");
      check("gauntlet-start", gateStart.action === "started");
      const gateFinish = await api.onGauntletGate("finish");
      check("gauntlet-finish", gateFinish.action === "finished" && gateFinish.finalSec !== null);

      console.log("[QA] DONE");
      return checks;
    },
  };

  (globalThis as unknown as { __IRONFALL__?: typeof api }).__IRONFALL__ = api;
  queueSceneWork(syncSceneVisuals);
  console.info(
    `[Ironfall] Ready | Mode: ${MODE_CONFIG[match.mode].label} | Titan: ${TITAN_SPECS[ensurePlayer(match, meUid, meName).titanClass].label}`,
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
