import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyCombatHit,
  callTitanfall,
  completeGauntlet,
  createInitialMatch,
  ejectFromTitan,
  ensurePlayer,
  startRound,
} from "../src/rules.ts";

describe("Ironfall Arena Altspace game rules", () => {
  it("loads without BS global defined", () => {
    assert.equal((globalThis as Record<string, unknown>).BS, undefined);
    const match = createInitialMatch("attrition", 1000);
    assert.equal(match.phase, "lobby");
    assert.equal(match.scoreLimit, 150);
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
});
