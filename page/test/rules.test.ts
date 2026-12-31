import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyCombatHit,
  applyDroneHit,
  callTitanfall,
  completeGauntlet,
  createInitialMatch,
  DRONE_MAX_HP,
  DRONE_RESPAWN_MS,
  ejectFromTitan,
  ensurePlayer,
  handleGauntletGate,
  parseShotPayload,
  startRound,
  tickDroneRespawns,
} from "../src/rules.ts";
import { listRegisteredSceneIds, SCENE_IDS } from "../src/sceneIds.ts";
import { buildCommandValues, buildScoreboardValues } from "../src/ui.ts";

describe("Ironfall Arena Altspace game rules & modules", () => {
  it("loads all page modules safely without BS global defined", async () => {
    assert.equal((globalThis as Record<string, unknown>).BS, undefined);
    await import("../src/sceneIds.ts");
    await import("../src/rules.ts");
    await import("../src/ui.ts");
    await import("../src/main.ts");

    const match = createInitialMatch("attrition", 1000);
    assert.equal(match.phase, "lobby");
    assert.equal(match.scoreLimit, 150);
    assert.equal(Object.keys(match.drones).length, 6);
  });

  it("registers all required interactive scene IDs uniquely", () => {
    const ids = listRegisteredSceneIds();
    assert.equal(new Set(ids).size, ids.length, "scene IDs must be unique");

    const required = [
      "Board_CommandConsole",
      "Board_Scoreboard",
      "Titan_Vanguard",
      "Titan_Striker",
      "Titan_Heavy",
      "Rack_Militia",
      "Rack_Apex",
      "TargetDrone_1",
      "TargetDrone_6",
      "TracerPool_0",
      "TracerPool_7",
      "BlastPool_0",
      "BlastPool_5",
      "Spawn_Militia_1",
      "Spawn_Militia_4",
      "Spawn_Apex_1",
      "Spawn_Apex_4",
      "GauntletStart",
      "GauntletFinish",
    ];
    for (const id of required) {
      assert.ok(ids.includes(id), `missing required scene ID: ${id}`);
    }
    assert.equal(SCENE_IDS.targetDrones.length, 6);
    assert.equal(SCENE_IDS.tracerPool.length, 8);
    assert.equal(SCENE_IDS.blastPool.length, 6);
  });

  it("balances teams and starts Titan Brawl inside Titans", () => {
    const match = createInitialMatch("titanBrawl", 0);
    const p1 = ensurePlayer(match, "u1", "PilotOne");
    const p2 = ensurePlayer(match, "u2", "PilotTwo");
    assert.equal(p1.team, "militia");
    assert.equal(p2.team, "apex");

    startRound(match, "titanBrawl", 5000);
    assert.equal(match.phase, "playing");
    assert.equal(p1.inTitan, true);
    assert.equal(p1.maxHp, 1000);
    assert.equal(p2.inTitan, true);
  });

  it("mitigates small-arms damage against Titans and triggers doomed state before kill", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "Viper", "militia");
    const p2 = ensurePlayer(match, "u2", "Ash", "apex");
    startRound(match, "attrition", 1000);

    p2.titanMeter = 100;
    assert.equal(callTitanfall(p2), true);
    assert.equal(p2.inTitan, true);

    // Small arms reduced to 35% against Titan shield/armor
    applyCombatHit(match, "u1", "u2", 100, false);
    assert.equal(p2.shield, 265);

    // Anti-Titan burst triggers Doomed state first
    const doomedHit = applyCombatHit(match, "u1", "u2", 1500, true);
    assert.equal(doomedHit.doomedTriggered, true);
    assert.equal(doomedHit.killed, false);
    assert.equal(p2.doomed, true);

    // Second hit destroys doomed Titan and awards 10 Attrition points
    const killHit = applyCombatHit(match, "u1", "u2", 300, true);
    assert.equal(killHit.killed, true);
    assert.equal(killHit.pointsAwarded, 10);
    assert.equal(match.militiaScore, 10);
  });

  it("supports Nuclear Eject back to Pilot and Gauntlet time-trial penalty", () => {
    const match = createInitialMatch("gauntlet", 0);
    const p1 = ensurePlayer(match, "u1", "Cooper", "militia");
    startRound(match, "gauntlet", 1000);
    p1.titanMeter = 100;
    assert.equal(callTitanfall(p1), true);
    assert.equal(ejectFromTitan(p1), true);
    assert.equal(p1.inTitan, false);

    match.gauntletTargetsLeft = 2;
    const finalTime = completeGauntlet(match, 24.5);
    assert.equal(finalTime, 28.5);
    assert.equal(match.bestGauntletSec, 28.5);
    assert.equal(match.phase, "ended");
  });

  it("handles AI Target Drone hits, scoring, Titanfall meter, and timed respawns", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "Jack", "militia");
    startRound(match, "attrition", 1000);

    // First hit damages drone without destroying it
    const hit1 = applyDroneHit(match, "u1", "TargetDrone_1", 35, 2000);
    assert.equal(hit1.hit, true);
    assert.equal(hit1.destroyed, false);
    assert.equal(hit1.pointsAwarded, 0);
    assert.equal(match.drones.TargetDrone_1.hp, DRONE_MAX_HP - 35);
    assert.equal(p1.titanMeter, 40);

    // Second hit destroys drone, awards 5 Attrition points + 20% Titanfall meter
    const hit2 = applyDroneHit(match, "u1", "TargetDrone_1", 35, 2500);
    assert.equal(hit2.hit, true);
    assert.equal(hit2.destroyed, true);
    assert.equal(hit2.pointsAwarded, 5);
    assert.equal(hit2.respawnAtMs, 2500 + DRONE_RESPAWN_MS);
    assert.equal(match.drones.TargetDrone_1.alive, false);
    assert.equal(match.militiaScore, 5);
    assert.equal(p1.titanMeter, 60);

    // Dead drone ignores hits before respawn
    const ignored = applyDroneHit(match, "u1", "TargetDrone_1", 35, 5000);
    assert.equal(ignored.hit, false);

    // Respawns on schedule
    assert.deepEqual(tickDroneRespawns(match, 2500 + DRONE_RESPAWN_MS - 1), []);
    assert.deepEqual(tickDroneRespawns(match, 2500 + DRONE_RESPAWN_MS), ["TargetDrone_1"]);
    assert.equal(match.drones.TargetDrone_1.alive, true);
    assert.equal(match.drones.TargetDrone_1.hp, DRONE_MAX_HP);
  });

  it("parses Visual Scripting integer-centimetre shot payloads accurately", () => {
    const parsed = parseShotPayload("launcher", "TargetDrone_3", 1250, 340, -825, "true");
    assert.ok(parsed);
    assert.equal(parsed.weaponKind, "launcher");
    assert.equal(parsed.hitName, "TargetDrone_3");
    assert.deepEqual(parsed.point, { x: 12.5, y: 3.4, z: -8.25 });
    assert.equal(parsed.isAntiTitan, true);
    assert.equal(parsed.damage, 120);

    const smg = parseShotPayload("smg", "TargetDrone_2", 0, 150, 200, 0);
    assert.ok(smg);
    assert.equal(smg.weaponKind, "smg");
    assert.equal(smg.isAntiTitan, false);
    assert.equal(smg.damage, 25);

    assert.equal(parseShotPayload("carbine", "TargetDrone_1", "NaN", 0, 0, false), null);
  });

  it("runs Gauntlet start/finish gate transitions with target penalties", () => {
    const match = createInitialMatch("attrition", 0);
    ensurePlayer(match, "u1", "Runner", "militia");

    // Finish before start is ignored
    const early = handleGauntletGate(match, "finish", 5000);
    assert.equal(early.action, "ignored");

    const started = handleGauntletGate(match, "start", 10000);
    assert.equal(started.action, "started");
    assert.equal(match.mode, "gauntlet");
    assert.equal(match.phase, "playing");
    assert.equal(match.gauntletTargetsLeft, 6);

    // Destroy 2 drones during Gauntlet
    applyDroneHit(match, "u1", "TargetDrone_1", 100, 12000);
    applyDroneHit(match, "u1", "TargetDrone_2", 100, 14000);
    assert.equal(match.gauntletTargetsLeft, 4);

    // Finish after 15.5s -> 15.5 + (4 * 2.0) = 23.5s
    const finished = handleGauntletGate(match, "finish", 25500);
    assert.equal(finished.action, "finished");
    assert.equal(finished.elapsedSec, 15.5);
    assert.equal(finished.finalSec, 23.5);
    assert.equal(match.bestGauntletSec, 23.5);
  });

  it("formats Command Console and Scoreboard UI values cleanly without BS", () => {
    const match = createInitialMatch("attrition", 1000);
    const p1 = ensurePlayer(match, "u1", "Viper", "militia");
    startRound(match, "attrition", 1000);

    const cmd = buildCommandValues(match, p1);
    assert.equal(cmd.choices?.mode.picked, "ATTRITION");
    assert.equal(cmd.choices?.team.picked, "MILITIA");
    assert.equal(cmd.choices?.titan.picked, "VANGUARD");
    assert.equal(cmd.buttons?.startMatch, "RESTART MATCH");

    const score = buildScoreboardValues(match, 61000);
    assert.equal(score.lines.scores, "MILITIA 0  —  0 APEX");
    assert.ok(String(score.lines.timer).includes("05:00"));
    assert.ok(String(score.lines.timer).includes("DRONES: 6/6"));
  });
});
