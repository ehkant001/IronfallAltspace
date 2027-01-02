import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  activateReactorCore,
  activateSupplyPod,
  addDropMeter,
  addWeaponHeat,
  ANTI_TITAN_BONUS_MULTIPLIER,
  applyBossDamage,
  applyBossPartDamage,
  applyCombatHit,
  applyDroneHit,
  applyEnemyAttack,
  applyLoadoutPreset,
  applyMechDamage,
  applyMeleeClash,
  applyOrdnanceStrike,
  applyWeakpointOrTargetHit,
  BOSS_MAX_HP,
  BOSS_MAX_SHIELD,
  BRAND_ORDER,
  BRAND_SPECS,
  callTitanfall,
  canEnemyAttackPlayer,
  completeGauntlet,
  computeEarnedMedals,
  computePilotRank,
  computeUnlockedCamos,
  consumeDashCharge,
  createInitialEnemyRuntimes,
  createInitialMatch,
  cycleBrand,
  cycleComfortSettings,
  cycleHoloMapPing,
  cycleMasteryCamo,
  cycleWeatherPreset,
  deliverPowerBattery,
  deployPilotGadget,
  DRONE_MAX_HP,
  DRONE_RESPAWN_MS,
  ejectFromTitan,
  endRoundToPostmatch,
  ENEMY_COLLAPSE_MS,
  ENEMY_RESPAWN_ANIM_MS,
  ENEMY_STAGGER_MS,
  ensurePlayer,
  enterSetupLobby,
  evaluateEnemyPose,
  FUEL_CELL_RESPAWN_MS,
  getDamageState,
  getDriftDamageMultiplier,
  getGadgetDamageMultiplier,
  getSetupSanctuaryStatus,
  handleGauntletGate,
  isInSetupSanctuaryZone,
  isSetupSanctuaryActive,
  joinNeuralDrift,
  leaveNeuralDrift,
  LOADOUT_PRESETS,
  markEnemyHitStagger,
  MECH_COMBAT_POOLS,
  MECH_CONSOLE_SPECS,
  MECH_SPECS,
  parseShotPayload,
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
  SETUP_SANCTUARY_BANNER,
  SETUP_SANCTUARY_GRACE_MS,
  SHIELD_REGEN_DELAY_MS,
  startBreachWave,
  startRound,
  stealPowerBattery,
  stepEnemyAnimations,
  swapJaegerModule,
  tickAiPatrol,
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
  activateTacticalBeltTool,
  collectReactorPickup,
  createInitialCloudDeck,
  createInitialReactorPickups,
  getCockpitBeltAnchor,
  KAIJU_BREACH_PHASES,
  REACTOR_PICKUP_RESPAWN_MS,
  resolveKaijuBreachPhase,
  startKaijuBreachPhase,
  stepHorizontalCloudDeck,
  TACTICAL_BELT_SLOTS,
  tickReactorPickups,
  claimDriftHemisphere,
  createSeatOrStationLease,
  getDriftSyncMultiplier,
  KAIJU_STAGGER_MS,
  KAIJU_TELEGRAPH_MS,
  releaseDriftHemisphere,
  renewDriftHemisphere,
  settleRoundPayout,
  stepKaijuTelegraph,
  tickDriftSeatLeases,
  updateComfortSettings,
  WEAKPOINT_CORE_BONUS,
  WEAKPOINT_CRIT_MULTIPLIER,
} from "../src/rules.ts";
import { IronfallAudioEngine } from "../src/audio.ts";
import { ENEMY_RIG_IDS, getEnemyPivotIds, listRegisteredSceneIds, SCENE_IDS } from "../src/sceneIds.ts";
import { buildCommandValues, buildJumbotronValues, buildScoreboardValues } from "../src/ui.ts";

describe("Ironfall Arena Altspace game rules & Proving Grounds", () => {
  it("loads all page modules safely without BS global defined", async () => {
    assert.equal((globalThis as Record<string, unknown>).BS, undefined);
    await import("../src/sceneIds.ts");
    await import("../src/rules.ts");
    await import("../src/ui.ts");
    await import("../src/main.ts");

    const match = createInitialMatch("attrition", 1000);
    assert.equal(match.phase, "lobby");
    assert.equal(match.scoreLimit, 150);
    assert.equal(match.activeBrand, "valkyrie");
    assert.equal(
      Object.keys(match.drones).length,
      SCENE_IDS.targetDrones.length + SCENE_IDS.rangeTargets.length,
    );
  });

  it("registers all interactive Arena and Proving Grounds scene IDs uniquely", () => {
    const ids = listRegisteredSceneIds();
    assert.equal(new Set(ids).size, ids.length, "scene IDs must be unique");

    const required = [
      "Board_CommandConsole",
      "Board_Scoreboard",
      "Titan_Vanguard",
      "Titan_Striker",
      "Titan_Heavy",
      "Mech_Light_Strider",
      "Mech_Medium_Vanguard",
      "Mech_Heavy_Colossus",
      "Mech_Sniper_Phantom",
      "Mech_Support_AegisPrime",
      "Mech_TriArm_TyphoonX",
      "MechConsole_Sniper_Fire",
      "MechConsole_Sniper_Core",
      "MechConsole_Support_Ordnance",
      "MechConsole_TriArm_Fire",
      "MechConsole_TriArm_Eject",
      "MechPad_Light",
      "MechPad_Medium",
      "MechPad_Heavy",
      "MechConsole_Light_Fire",
      "MechConsole_Light_Ordnance",
      "MechConsole_Light_Core",
      "MechConsole_Light_Boost",
      "MechConsole_Light_Eject",
      "MechConsole_Medium_Fire",
      "MechConsole_Medium_Ordnance",
      "MechConsole_Medium_Core",
      "MechConsole_Medium_Boost",
      "MechConsole_Medium_Eject",
      "MechConsole_Heavy_Fire",
      "MechConsole_Heavy_Ordnance",
      "MechConsole_Heavy_Core",
      "MechConsole_Heavy_Boost",
      "MechConsole_Heavy_Eject",
      "Weakpoint_Reactor_1",
      "Weakpoint_Reactor_2",
      "Weakpoint_Visor_1",
      "Weakpoint_Visor_2",
      "Hardpoint_Alpha",
      "Hardpoint_Bravo",
      "Hardpoint_Charlie",
      "JaegerDropBeacon",
      "PilotJumpPad_1",
      "PilotJumpPad_4",
      "FuelCell_1",
      "FuelCell_4",
      "SupplyPod_Core",
      "SupplyPod_Repair",
      "RepairBay_West",
      "Boss_SiegeUnit",
      "Weakpoint_BossCore",
      "SpectatorDeck_Teleport",
      "SpectatorBoard_Live",
      "HoloMap_Table",
      "HoloMap_Marker_Boss",
      "CoPilotSeat_Light",
      "CoPilotSeat_TriArm",
      "MechEjectHandle_Light",
      "MechEjectHandle_TriArm",
      "RodeoBattery_Boss",
      "RodeoBattery_Dummy1",
      "RodeoBattery_Dummy2",
      "GrappleNode_1",
      "GrappleNode_4",
      "PilotGadget_Station",
      "Weather_MonsoonRig",
      "Weakpoint_BossKneeL",
      "Weakpoint_BossKneeR",
      "Weakpoint_BossDorsal",
      "TunnelEntry_West",
      "TunnelEntry_Center",
      "TunnelEntry_East",
      "CraneDrop_Crate",
      "Convoy_Crawler",
      "Duel_Console",
      "Stadium_Jumbotron",
      "HallOfLegends_Wall",
      "BrandShowroom_Booth",
      "Rack_Militia",
      "Rack_Apex",
      "TargetDrone_1",
      "TargetDrone_6",
      "RangeTarget_25m",
      "RangeTarget_50m",
      "RangeTarget_75m",
      "ArmoredMechDummy_1",
      "ArmoredMechDummy_2",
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
    assert.equal(SCENE_IDS.rangeTargets.length, 5);
    assert.equal(SCENE_IDS.tracerPool.length, 8);
    assert.equal(SCENE_IDS.blastPool.length, 6);
  });

  it("defines distinct Light (strider), Medium (vanguard), and Heavy (colossus) mech specs", () => {
    const { strider, vanguard, colossus } = MECH_SPECS;

    // Speed & agility descend Light -> Medium -> Heavy
    assert.ok(strider.topSpeedMps > vanguard.topSpeedMps);
    assert.ok(vanguard.topSpeedMps > colossus.topSpeedMps);
    assert.ok(strider.turnRateDegPerSec > vanguard.turnRateDegPerSec);
    assert.ok(vanguard.turnRateDegPerSec > colossus.turnRateDegPerSec);
    assert.ok(strider.dashImpulse > vanguard.dashImpulse);
    assert.ok(vanguard.dashImpulse > colossus.dashImpulse);

    // Armor, shields & doomed HP ascend Light -> Medium -> Heavy
    assert.ok(strider.maxHp < vanguard.maxHp);
    assert.ok(vanguard.maxHp < colossus.maxHp);
    assert.ok(strider.maxShield < vanguard.maxShield);
    assert.ok(vanguard.maxShield < colossus.maxShield);
    assert.ok(strider.doomedHp < vanguard.doomedHp);
    assert.ok(vanguard.doomedHp < colossus.doomedHp);

    // Callsigns & default manufacturers
    assert.equal(strider.callsign, "VKD-01 STRIDER");
    assert.equal(vanguard.callsign, "ADS-02 VANGUARD");
    assert.equal(colossus.callsign, "IFH-03 COLOSSUS");

    // Fire rate and DPS are populated
    assert.equal(strider.theoreticalDps, Math.round(strider.fireRateRps * strider.damagePerShot));
    assert.equal(vanguard.theoreticalDps, Math.round(vanguard.fireRateRps * vanguard.damagePerShot));
    assert.equal(colossus.theoreticalDps, Math.round(colossus.fireRateRps * colossus.damagePerShot));
  });

  it("switches and cycles all 5 Studio Fictional Mech Manufacturer Brands", () => {
    const match = createInitialMatch("attrition", 0);
    assert.equal(match.activeBrand, "valkyrie");
    assert.equal(BRAND_SPECS.valkyrie.code, "VKD");
    assert.equal(BRAND_SPECS.aegis.code, "ADS");
    assert.equal(BRAND_SPECS.ironforge.code, "IFH");
    assert.equal(BRAND_SPECS.apex.code, "AVS");
    assert.equal(BRAND_SPECS.hyperion.code, "HPL");

    const seen: string[] = [match.activeBrand];
    for (let i = 0; i < BRAND_ORDER.length - 1; i++) {
      const next = cycleBrand(match);
      seen.push(next.id);
    }
    assert.deepEqual(seen, [...BRAND_ORDER]);

    // Wraps back to valkyrie
    assert.equal(cycleBrand(match).id, "valkyrie");

    // Direct setBrand works
    const hyperion = setBrand(match, "hyperion");
    assert.equal(hyperion.label, BRAND_SPECS.hyperion.label);
    assert.equal(match.activeBrand, "hyperion");
  });

  it("tracks Firing Range accuracy, DPS, total damage, and resets targets cleanly", () => {
    const match = createInitialMatch("attrition", 0);
    ensurePlayer(match, "u1", "Tester", "militia");

    // Shot 1: hit RangeTarget_25m for 55 dmg at t=1000ms
    const hit1 = applyDroneHit(match, "u1", "RangeTarget_25m", 55, 1000);
    assert.equal(hit1.hit, true);
    assert.equal(hit1.destroyed, false);
    recordRangeShot(match, true, 55, false, 1000);

    // Shot 2: miss at t=2000ms
    recordRangeShot(match, false, 0, false, 2000);

    // Shot 3: destroy RangeTarget_25m with 55 dmg at t=3000ms (2s elapsed)
    const hit2 = applyDroneHit(match, "u1", "RangeTarget_25m", 55, 3000);
    assert.equal(hit2.destroyed, true);
    recordRangeShot(match, true, 55, true, 3000);

    assert.equal(match.rangeTelemetry.shotsFired, 3);
    assert.equal(match.rangeTelemetry.hitsLanded, 2);
    assert.equal(match.rangeTelemetry.accuracyPct, 66.7);
    assert.equal(match.rangeTelemetry.totalDamage, 110);
    assert.equal(match.rangeTelemetry.targetsDestroyed, 1);
    assert.equal(match.rangeTelemetry.dps, 55); // 110 dmg / 2.0s

    // Reset restores all targets and zeroes telemetry
    resetRangeTargets(match);
    assert.equal(match.drones.RangeTarget_25m.alive, true);
    assert.equal(match.drones.RangeTarget_25m.hp, 80);
    assert.equal(match.rangeTelemetry.shotsFired, 0);
    assert.equal(match.rangeTelemetry.totalDamage, 0);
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

    const hit1 = applyDroneHit(match, "u1", "TargetDrone_1", 35, 2000);
    assert.equal(hit1.hit, true);
    assert.equal(hit1.destroyed, false);
    assert.equal(hit1.pointsAwarded, 0);
    assert.equal(match.drones.TargetDrone_1.hp, DRONE_MAX_HP - 35);
    assert.equal(p1.titanMeter, 40);

    const hit2 = applyDroneHit(match, "u1", "TargetDrone_1", 35, 2500);
    assert.equal(hit2.hit, true);
    assert.equal(hit2.destroyed, true);
    assert.equal(hit2.pointsAwarded, 5);
    assert.equal(hit2.respawnAtMs, 2500 + DRONE_RESPAWN_MS);
    assert.equal(match.drones.TargetDrone_1.alive, false);
    assert.equal(match.militiaScore, 5);
    assert.equal(p1.titanMeter, 60);

    const ignored = applyDroneHit(match, "u1", "TargetDrone_1", 35, 5000);
    assert.equal(ignored.hit, false);

    assert.deepEqual(tickDroneRespawns(match, 2500 + DRONE_RESPAWN_MS - 1), []);
    assert.deepEqual(tickDroneRespawns(match, 2500 + DRONE_RESPAWN_MS), ["TargetDrone_1"]);
    assert.equal(match.drones.TargetDrone_1.alive, true);
    assert.equal(match.drones.TargetDrone_1.hp, DRONE_MAX_HP);
  });

  it("parses Visual Scripting integer-centimetre shot payloads including Mech cannons", () => {
    const parsed = parseShotPayload("launcher", "TargetDrone_3", 1250, 340, -825, "true");
    assert.ok(parsed);
    assert.equal(parsed.weaponKind, "launcher");
    assert.equal(parsed.hitName, "TargetDrone_3");
    assert.deepEqual(parsed.point, { x: 12.5, y: 3.4, z: -8.25 });
    assert.equal(parsed.isAntiTitan, true);
    assert.equal(parsed.damage, 120);

    const mechShot = parseShotPayload("mech_heavy", "ArmoredMechDummy_1", 0, 250, 5000, false);
    assert.ok(mechShot);
    assert.equal(mechShot.weaponKind, "mech_heavy");
    assert.equal(mechShot.isAntiTitan, true);
    assert.equal(mechShot.damage, MECH_SPECS.colossus.damagePerShot);

    assert.equal(parseShotPayload("carbine", "TargetDrone_1", "NaN", 0, 0, false), null);
  });

  it("runs Gauntlet start/finish gate transitions with target penalties", () => {
    const match = createInitialMatch("attrition", 0);
    ensurePlayer(match, "u1", "Runner", "militia");

    const early = handleGauntletGate(match, "finish", 5000);
    assert.equal(early.action, "ignored");

    const started = handleGauntletGate(match, "start", 10000);
    assert.equal(started.action, "started");
    assert.equal(match.mode, "gauntlet");
    assert.equal(match.phase, "playing");
    assert.equal(match.gauntletTargetsLeft, 6);

    applyDroneHit(match, "u1", "TargetDrone_1", 100, 12000);
    applyDroneHit(match, "u1", "TargetDrone_2", 100, 14000);
    assert.equal(match.gauntletTargetsLeft, 4);

    const finished = handleGauntletGate(match, "finish", 25500);
    assert.equal(finished.action, "finished");
    assert.equal(finished.elapsedSec, 15.5);
    assert.equal(finished.finalSec, 23.5);
    assert.equal(match.bestGauntletSec, 23.5);
  });

  it("maps cockpit console specs and selects live range targets cleanly", () => {
    assert.equal(MECH_CONSOLE_SPECS.light.weaponKind, "mech_light");
    assert.equal(MECH_CONSOLE_SPECS.medium.weaponKind, "mech_medium");
    assert.equal(MECH_CONSOLE_SPECS.heavy.weaponKind, "mech_heavy");
    assert.ok(MECH_CONSOLE_SPECS.light.dashImpulse > MECH_CONSOLE_SPECS.heavy.dashImpulse);

    assert.equal(MECH_SPECS.strider.primaryWeapon, "Twin Plasma Pulse Repeaters");
    assert.equal(MECH_SPECS.strider.primaryBurstCount, 3);
    assert.equal(MECH_SPECS.strider.ordnanceSpec.id, "chain_blade");
    assert.equal(MECH_SPECS.strider.dashes, 3);
    assert.equal(MECH_SPECS.strider.dashRechargeMs, 3500);

    assert.equal(MECH_SPECS.vanguard.primaryWeapon, "I-19 Plasmacaster");
    assert.equal(MECH_SPECS.vanguard.ordnanceSpec.id, "missile_salvo");
    assert.equal(MECH_SPECS.vanguard.ordnanceSpec.projectiles, 6);
    assert.equal(MECH_SPECS.vanguard.dashes, 2);
    assert.equal(MECH_SPECS.vanguard.dashRechargeMs, 4500);

    assert.equal(MECH_SPECS.colossus.primaryWeapon, "6-Barrel Rotary Autocannon");
    assert.equal(MECH_SPECS.colossus.primaryBurstCount, 5);
    assert.equal(MECH_SPECS.colossus.ordnanceSpec.id, "seismic_slam");
    assert.equal(MECH_SPECS.colossus.ordnanceSpec.splashRadiusM, 35);
    assert.equal(MECH_SPECS.colossus.dashes, 1);
    assert.equal(MECH_SPECS.colossus.dashRechargeMs, 6000);

    const match = createInitialMatch("attrition", 0);
    assert.equal(selectNextLiveRangeTarget(match), "ArmoredMechDummy_1");

    // Mark all targets dead and verify null fallback
    for (const target of Object.values(match.drones)) {
      target.alive = false;
    }
    assert.equal(selectNextLiveRangeTarget(match), null);
  });

  it("consumes and recharges Jaeger Dash Charges accurately per class", () => {
    const match = createInitialMatch("attrition", 0);

    // Colossus has 1 heavy surge charge (6000ms recharge)
    const d1 = consumeDashCharge(match, "heavy", 1000);
    assert.equal(d1.ok, true);
    assert.equal(d1.chargesLeft, 0);

    const depleted = consumeDashCharge(match, "heavy", 2000);
    assert.equal(depleted.ok, false);

    tickDashRecharge(match, 6999);
    assert.equal(match.mechDash.heavy.charges, 0);
    tickDashRecharge(match, 7000);
    assert.equal(match.mechDash.heavy.charges, 1);

    // Strider has 3 charges (3500ms recharge each)
    assert.equal(consumeDashCharge(match, "light", 1000).chargesLeft, 2);
    assert.equal(consumeDashCharge(match, "light", 1200).chargesLeft, 1);
    assert.equal(consumeDashCharge(match, "light", 1400).chargesLeft, 0);
    assert.equal(consumeDashCharge(match, "light", 1600).ok, false);

    // After 7000ms (2 * 3500ms), 2 charges have recharged
    tickDashRecharge(match, 8000);
    assert.equal(match.mechDash.light.charges, 2);
  });

  it("fires class Ordnance strikes, enforces cooldowns, and builds Reactor Core %", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "Raleigh", "militia");
    startRound(match, "attrition", 1000);

    // Vanguard 6-Tube Micro-Missile Salvo
    const salvo = applyOrdnanceStrike(match, "u1", "medium", 2000);
    assert.equal(salvo.fired, true);
    assert.equal(salvo.ordnanceId, "missile_salvo");
    assert.equal(salvo.hits, 6);
    assert.equal(salvo.totalDamage, 6 * MECH_SPECS.vanguard.ordnanceSpec.damagePerHit);
    assert.ok(p1.coreMeter >= MECH_SPECS.vanguard.ordnanceSpec.coreGain);

    // Immediate re-fire blocked by cooldown
    const blocked = applyOrdnanceStrike(match, "u1", "medium", 3000);
    assert.equal(blocked.fired, false);
    assert.ok(blocked.cooldownRemainingMs > 0);

    // Colossus Seismic Ground Slam hits up to 6 live targets within 35m and builds Core %
    const slam = applyOrdnanceStrike(match, "u1", "heavy", 2500);
    assert.equal(slam.fired, true);
    assert.equal(slam.ordnanceId, "seismic_slam");
    assert.ok(slam.hits >= 4);
    assert.ok(p1.coreMeter <= 100);
  });

  it("manages Jaeger Hull/Shield pools, 5s shield regen, and weapon overheat lockout", () => {
    const match = createInitialMatch("attrition", 0);

    // Verify class Hull/Shield pools: STRIDER 750/350, VANGUARD 1100/450, COLOSSUS 1600/600
    assert.equal(MECH_COMBAT_POOLS.light.maxHull, 750);
    assert.equal(MECH_COMBAT_POOLS.light.maxShield, 350);
    assert.equal(MECH_COMBAT_POOLS.medium.maxHull, 1100);
    assert.equal(MECH_COMBAT_POOLS.medium.maxShield, 450);
    assert.equal(MECH_COMBAT_POOLS.heavy.maxHull, 1600);
    assert.equal(MECH_COMBAT_POOLS.heavy.maxShield, 600);

    // Shields absorb first, overflow damages hull
    const dmg1 = applyMechDamage(match, "medium", 550, 1000);
    assert.equal(dmg1.shieldAbsorbed, 450);
    assert.equal(dmg1.hullDamage, 100);
    assert.equal(dmg1.shield, 0);
    assert.equal(dmg1.hull, 1000);

    // No shield regen before 5s out of combat
    tickShieldRegen(match, 1000 + SHIELD_REGEN_DELAY_MS - 1, 1000);
    assert.equal(match.mechVitals.medium.shield, 0);

    // Recharges after 5s out of combat
    tickShieldRegen(match, 1000 + SHIELD_REGEN_DELAY_MS, 1000);
    assert.equal(match.mechVitals.medium.shield, 55);

    // Weapon heat builds to overheat lockout at >= 100, cools to unlock
    for (let i = 0; i < 6; i++) {
      addWeaponHeat(match, "medium", 2000 + i * 100, 18);
    }
    assert.equal(match.mechVitals.medium.overheated, true);
    assert.equal(addWeaponHeat(match, "medium", 3000).allowed, false);

    tickWeaponHeat(match, 7000, 4000);
    assert.equal(match.mechVitals.medium.overheated, false);
    assert.equal(addWeaponHeat(match, "medium", 7500).allowed, true);
  });

  it("applies 1.75x Critical Weakpoint multiplier and +15% Core bonus on Reactor/Visor hits", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "Mako", "militia");
    startRound(match, "attrition", 1000);

    const crit = applyWeakpointOrTargetHit(match, "u1", "Weakpoint_Reactor_1", 100, 2000);
    assert.equal(crit.isCrit, true);
    assert.equal(crit.targetId, "ArmoredMechDummy_1");
    assert.equal(crit.finalDamage, Math.round(100 * WEAKPOINT_CRIT_MULTIPLIER));
    assert.equal(crit.coreBonus, WEAKPOINT_CORE_BONUS);
    assert.equal(match.rangeTelemetry.critsLanded, 1);
    assert.ok(p1.coreMeter >= WEAKPOINT_CORE_BONUS);
    assert.ok(match.killFeed[0].includes("[CRIT]"));

    const visor = applyWeakpointOrTargetHit(match, "u1", "Weakpoint_Visor_2", 80, 2500);
    assert.equal(visor.isCrit, true);
    assert.equal(visor.targetId, "ArmoredMechDummy_2");
    assert.equal(visor.finalDamage, 140);
    assert.equal(match.rangeTelemetry.critsLanded, 2);
  });

  it("triggers 100% Reactor Core Ultimates (Sword Core, Salvo Core, Siege Core)", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "Pentecost", "militia");
    startRound(match, "attrition", 1000);

    // Blocked below 100% Core
    p1.coreMeter = 99;
    assert.equal(activateReactorCore(match, "light", "u1", 2000).activated, false);

    // STRIDER: SWORD CORE (5 waves + instant 3/3 dash refill)
    consumeDashCharge(match, "light", 2000);
    consumeDashCharge(match, "light", 2100);
    assert.equal(match.mechDash.light.charges, 1);
    p1.coreMeter = 100;
    const sword = activateReactorCore(match, "light", "u1", 2500);
    assert.equal(sword.activated, true);
    assert.equal(sword.coreName, "SWORD CORE");
    assert.equal(sword.waves, 5);
    assert.equal(sword.dashesRefilled, true);
    assert.equal(match.mechDash.light.charges, 3);
    assert.equal(p1.coreMeter, 0);

    // VANGUARD: SALVO CORE (12-missile barrage)
    resetRangeTargets(match);
    p1.coreMeter = 100;
    const salvo = activateReactorCore(match, "medium", "u1", 3000);
    assert.equal(salvo.activated, true);
    assert.equal(salvo.coreName, "SALVO CORE");
    assert.equal(salvo.waves, 12);
    assert.equal(salvo.hits, 12);

    // COLOSSUS: SIEGE CORE (+400 overshield + shockwave)
    resetRangeTargets(match);
    p1.coreMeter = 100;
    const siege = activateReactorCore(match, "heavy", "u1", 3500);
    assert.equal(siege.activated, true);
    assert.equal(siege.coreName, "SIEGE CORE");
    assert.equal(siege.overshieldGranted, 400);
    assert.equal(match.mechVitals.heavy.overshield, 400);
    assert.ok(siege.totalDamage > 0);
  });

  it("handles Pilot Anti-Titan 1.5x bonus, DropMeter buildup, and Sky-Drop calldown", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "PilotJack", "militia");
    startRound(match, "attrition", 1000);

    // Parse Charge Rifle & Archer Rocket
    const charge = parseShotPayload("charge_rifle", "ArmoredMechDummy_1", 0, 500, 2000, false);
    assert.ok(charge);
    assert.equal(charge.weaponKind, "charge_rifle");
    assert.equal(charge.isAntiTitan, true);

    const archer = parseShotPayload("archer_rocket", "ArmoredMechDummy_1", 0, 500, 2000, false);
    assert.ok(archer);
    assert.equal(archer.weaponKind, "archer_rocket");
    assert.equal(archer.isAntiTitan, true);

    // 1.5x Anti-Titan bonus against ArmoredMechDummy_1
    const hit = applyWeakpointOrTargetHit(match, "u1", "ArmoredMechDummy_1", charge.damage, 2000, "charge_rifle");
    assert.equal(hit.finalDamage, Math.round(charge.damage * ANTI_TITAN_BONUS_MULTIPLIER));
    assert.ok(p1.dropMeter > 0);

    // Sky-Drop blocked below 100%
    assert.equal(triggerJaegerDrop(match, "medium", "u1", 2500).dropped, false);

    // Reach 100% and call Sky-Drop
    addDropMeter(p1, 100);
    const drop = triggerJaegerDrop(match, "heavy", "u1", 3000);
    assert.equal(drop.dropped, true);
    assert.equal(drop.dropMeter, 0);
    assert.equal(p1.inTitan, true);
    assert.equal(p1.titanClass, "heavy");
    assert.ok(match.killFeed[0].includes("[JAEGER DROP INBOUND!]"));
  });

  it("captures Hardpoints, scores King of Shatterdome, and runs full Round Lifecycle", () => {
    const match = createInitialMatch("king_of_shatterdome", 0);
    const p1 = ensurePlayer(match, "u1", "AlphaLead", "militia");
    const p2 = ensurePlayer(match, "u2", "ApexLead", "apex");
    assert.equal(match.roundPhase, "lobby");

    startRound(match, "king_of_shatterdome", 1000);
    assert.equal(match.roundPhase, "active");

    // 4 seconds on Hardpoint_Alpha captures it for Militia (25/sec -> 100)
    const captured = tickHardpoints(match, { Hardpoint_Alpha: "militia" }, 4000);
    assert.deepEqual(captured, ["Hardpoint_Alpha"]);
    assert.equal(match.hardpoints.Hardpoint_Alpha.owner, "militia");
    assert.ok(match.militiaScore > 0);

    // Contested pauses capture
    tickHardpoints(match, { Hardpoint_Bravo: "contested" }, 2000);
    assert.equal(match.hardpoints.Hardpoint_Bravo.contested, true);
    assert.equal(match.hardpoints.Hardpoint_Bravo.owner, null);

    // Transition to postmatch MVP summary -> rematch
    p1.kills = 7;
    p2.kills = 2;
    const summary = endRoundToPostmatch(match);
    assert.equal(match.roundPhase, "postmatch");
    assert.equal(summary.winner, "militia");
    assert.ok(summary.mvpSummary.includes("AlphaLead"));

    rematchRound(match, 20000);
    assert.equal(match.roundPhase, "active");
    assert.equal(match.militiaScore, 0);
    assert.equal(match.hardpoints.Hardpoint_Alpha.owner, null);
  });

  it("runs Breach Defense waves, 32m Boss weakpoint crits/defeat, and AI drone patrol", () => {
    const match = createInitialMatch("breach_defense", 0);
    const p1 = ensurePlayer(match, "u1", "Marshal", "militia");
    startRound(match, "breach_defense", 1000);

    assert.equal(match.breach.wave, 1);
    assert.equal(match.breach.bossActive, false);

    // Deterministic AI patrol positions for alive drones
    const patrol = tickAiPatrol(match, 2500);
    assert.equal(Object.keys(patrol).length, 6);
    assert.ok(Number.isFinite(patrol.TargetDrone_1.x));

    // Wave 5 spawns 32m Boss Siege Unit (5000 HP / 1200 Shield)
    startBreachWave(match, 5);
    assert.equal(match.breach.bossActive, true);
    assert.equal(match.breach.bossHp, BOSS_MAX_HP);
    assert.equal(match.breach.bossShield, BOSS_MAX_SHIELD);

    // Weakpoint_BossCore applies 1.75x crit and grants +15% Core
    const crit = applyBossDamage(match, 1000, true, "u1", 3000);
    assert.equal(crit.isCrit, true);
    assert.equal(crit.finalDamage, 1750);
    assert.equal(crit.shieldAbsorbed, 1200);
    assert.equal(crit.hullDamage, 550);
    assert.ok(p1.coreMeter >= WEAKPOINT_CORE_BONUS);

    // Finishing blow defeats Boss and triggers victory + postmatch
    const kill = applyBossDamage(match, BOSS_MAX_HP, false, "u1", 4000);
    assert.equal(kill.defeated, true);
    assert.equal(match.breach.victory, true);
    assert.equal(match.roundPhase, "postmatch");
  });

  it("handles Explosive Fuel Cell splash/respawn and Supply Pod / Repair Bay healing", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "Engineer", "militia");
    startRound(match, "attrition", 1000);

    // Fuel Cell chain explosion splashes nearby targets and respawns in 20s
    const exp = triggerFuelCellExplosion(match, "FuelCell_1", "u1", 2000);
    assert.equal(exp.exploded, true);
    assert.equal(exp.splashHits, 3);
    assert.ok(exp.totalSplashDamage > 0);
    assert.equal(match.fuelCells.FuelCell_1.alive, false);

    // Second hit before respawn is ignored
    assert.equal(triggerFuelCellExplosion(match, "FuelCell_1", "u1", 5000).exploded, false);

    // Respawns after 20s
    assert.deepEqual(tickFuelCellRespawns(match, 2000 + FUEL_CELL_RESPAWN_MS - 1), []);
    assert.deepEqual(tickFuelCellRespawns(match, 2000 + FUEL_CELL_RESPAWN_MS), ["FuelCell_1"]);
    assert.equal(match.fuelCells.FuelCell_1.alive, true);

    // SupplyPod_Core grants +50% Reactor Core
    const corePod = activateSupplyPod(match, "core", "u1", "medium");
    assert.equal(corePod.applied, true);
    assert.ok(p1.coreMeter >= 50);

    // SupplyPod_Repair / RepairBay_West restores +500 Hull & full Shields
    applyMechDamage(match, "medium", 950, 3000); // 450 shield + 500 hull -> 600 hull, 0 shield
    assert.equal(match.mechVitals.medium.hull, 600);
    assert.equal(match.mechVitals.medium.shield, 0);

    const repair = activateSupplyPod(match, "repair", "u1", "medium");
    assert.equal(repair.hull, 1100);
    assert.equal(repair.shield, 450);
  });

  it("computes Pilot Ranks, earns all 5 Medals, applies Loadout Presets, and updates VR Comfort", () => {
    const match = createInitialMatch("breach_defense", 0);
    const p1 = ensurePlayer(match, "u1", "Legend", "militia");
    startRound(match, "breach_defense", 1000);

    // Starts at CADET with no medals
    assert.equal(computePilotRank(match, p1), "CADET");
    assert.deepEqual(computeEarnedMedals(match, p1), []);

    // Apply all 3 1-Click Loadout Presets
    const pAssault = applyLoadoutPreset(match, "u1", "STRIKER_ASSAULT");
    assert.equal(pAssault.brand, "valkyrie");
    assert.equal(p1.titanClass, "striker");

    const pGuard = applyLoadoutPreset(match, "u1", "SHATTERDOME_GUARD");
    assert.equal(pGuard.brand, "aegis");
    assert.equal(p1.titanClass, "vanguard");

    const pJugg = applyLoadoutPreset(match, "u1", "APEX_JUGGERNAUT");
    assert.equal(pJugg.brand, "ironforge");
    assert.equal(p1.titanClass, "heavy");
    assert.equal(LOADOUT_PRESETS.APEX_JUGGERNAUT.weapon, "archer_rocket");

    // Earn all 5 Medals and climb to SHATTERDOME LEGEND
    p1.kills = 4;
    match.rangeTelemetry.critsLanded = 3;
    match.rangeTelemetry.totalDamage = 2000;
    match.bestGauntletSec = 21.4;
    p1.coreMeter = 100;
    activateReactorCore(match, "heavy", "u1", 2000);
    startBreachWave(match, 5);
    applyBossDamage(match, BOSS_MAX_HP + BOSS_MAX_SHIELD, false, "u1", 3000);

    assert.equal(computePilotRank(match, p1), "SHATTERDOME LEGEND");
    const medals = computeEarnedMedals(match, p1);
    assert.deepEqual(medals, [
      "FIRST_BLOOD",
      "CRIT_ACE",
      "BOSS_SLAYER",
      "GAUNTLET_RUNNER",
      "CORE_OVERLORD",
    ]);

    // VR Comfort Settings update & cycle
    assert.equal(match.comfort.turnMode, "snap");
    updateComfortSettings(match, { turnMode: "smooth", vignetteEnabled: false, audioMix: "quiet" });
    assert.equal(match.comfort.turnMode, "smooth");
    assert.equal(match.comfort.vignetteEnabled, false);
    assert.equal(match.comfort.audioMix, "quiet");

    cycleComfortSettings(match);
    assert.equal(match.comfort.turnMode, "snap");
    assert.equal(match.comfort.audioMix, "full");
  });

  it("supports all 6 Specialist Jaegers, Dynamic Damage States, Melee Clash, and Nuclear Eject", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "TriPilot", "militia");
    startRound(match, "attrition", 1000);

    // Verify 3 new specialist Jaegers + Core Ultimates
    assert.equal(MECH_SPECS.phantom.callsign, "VKD-04 PHANTOM");
    assert.equal(MECH_SPECS.aegisPrime.callsign, "ADS-05 AEGIS-PRIME");
    assert.equal(MECH_SPECS.typhoonX.callsign, "AVS-06 TYPHOON-X");

    p1.coreMeter = 100;
    const rail = activateReactorCore(match, "sniper", "u1", 2000);
    assert.equal(rail.coreName, "RAIL CORE");
    assert.equal(rail.activated, true);

    p1.coreMeter = 100;
    const aegis = activateReactorCore(match, "support", "u1", 2500);
    assert.equal(aegis.coreName, "AEGIS CORE");
    assert.equal(aegis.overshieldGranted, 500);

    p1.coreMeter = 100;
    const saw = activateReactorCore(match, "triarm", "u1", 3000);
    assert.equal(saw.coreName, "SAWSTORM CORE");
    assert.equal(saw.dashesRefilled, true);

    // Dynamic Hull Damage States
    assert.equal(getDamageState(1000, 1000), "nominal");
    assert.equal(getDamageState(499, 1000), "sparks");
    assert.equal(getDamageState(240, 1000), "critical");
    assert.equal(getDamageState(0, 1000), "doomed");

    // Melee Clash & Knockback (TYPHOON-X twin saw-blades deal 220 dmg)
    resetRangeTargets(match);
    const clash = applyMeleeClash(match, "triarm", "ArmoredMechDummy_1", "u1", 4000);
    assert.equal(clash.hit, true);
    assert.equal(clash.damage, 220);
    assert.equal(clash.knockbackMetres, 18);

    // Nuclear Eject deals 600 radial blast damage and safely ejects pilot
    p1.titanMeter = 100;
    callTitanfall(p1);
    const nuke = triggerNuclearEject(match, "heavy", "u1", 5000);
    assert.equal(nuke.detonated, true);
    assert.equal(nuke.radialDamagePerTarget, 600);
    assert.ok(nuke.totalDamage >= 600);
    assert.equal(p1.inTitan, false);
    assert.equal(match.mechVitals.heavy.hull, 0);
    assert.ok(match.killFeed[0].includes("[NUCLEAR EJECT DETONATED!]"));
  });

  it("links Dual-Pilot Neural Drift (+20% DMG), Overhead Eject Handles, Holo-Map & Voice AI", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "Raleigh", "militia");
    ensurePlayer(match, "u2", "Mako", "militia");
    startRound(match, "attrition", 1000);

    // Solo pilot = 50% sync, 1.0x dmg
    const solo = joinNeuralDrift(match, "medium", "u1", "pilot");
    assert.equal(solo.driftSyncPct, 50);
    assert.equal(solo.driftActive, false);
    assert.equal(getDriftDamageMultiplier(match, "medium"), 1.0);

    // Co-pilot joins -> 100% Neural Drift, 1.20x dmg, Voice AI callout
    const synced = joinNeuralDrift(match, "medium", "u2", "copilot");
    assert.equal(synced.driftSyncPct, 100);
    assert.equal(synced.driftActive, true);
    assert.equal(getDriftDamageMultiplier(match, "medium"), 1.2);
    assert.equal(match.lastVoiceCue, "NEURAL HANDSHAKE COMPLETE");

    // Leave drops back to 50%
    leaveNeuralDrift(match, "medium", "u2");
    assert.equal(getDriftDamageMultiplier(match, "medium"), 1.0);

    // Overhead Eject Handle: nominal -> clean eject; critical/doomed -> Nuclear Eject
    p1.titanMeter = 100;
    callTitanfall(p1);
    const cleanEject = pullOverheadEjectHandle(match, "medium", "u1", 2000);
    assert.equal(cleanEject.nuclear, false);
    assert.equal(cleanEject.voiceCue, "EJECT! EJECT!");

    match.mechVitals.heavy.hull = 0;
    const nukeEject = pullOverheadEjectHandle(match, "heavy", "u1", 3000);
    assert.equal(nukeEject.nuclear, true);
    assert.ok(nukeEject.totalDamage >= 600);

    // Holo-Map tactical ping & all 6 CONN-POD OS voice cues
    const banner = cycleHoloMapPing(match);
    assert.ok(banner.includes("[HOLO-MAP:"));
    assert.equal(selectVoiceCue("drift_sync"), "NEURAL HANDSHAKE COMPLETE");
    assert.equal(selectVoiceCue("core_ready"), "REACTOR CORE ONLINE");
    assert.equal(selectVoiceCue("weakpoint_crit"), "WEAKPOINT EXPOSED");
    assert.equal(selectVoiceCue("shields_low"), "SHIELDS CRITICAL");
    assert.equal(selectVoiceCue("boss_spawn"), "BREACH DETECTED — CATEGORY FOUR");
    assert.equal(selectVoiceCue("nuclear_eject"), "EJECT! EJECT!");
  });

  it("supports Modular Loadouts, Pilot Grapple, Rodeo Battery Steal/Deliver, Gadgets & Weather", () => {
    const match = createInitialMatch("attrition", 0);
    const p1 = ensurePlayer(match, "u1", "RodeoPilot", "militia");
    startRound(match, "attrition", 1000);

    // Modular Jaeger Loadout swap
    const mod = swapJaegerModule(match, "medium", "primary", "railgun");
    assert.equal(mod.primary, "railgun");
    swapJaegerModule(match, "medium", "ordnance", "cluster_bomb");
    swapJaegerModule(match, "medium", "defense", "phase_dash");
    assert.equal(match.mechModules.medium.ordnance, "cluster_bomb");
    assert.equal(match.mechModules.medium.defense, "phase_dash");

    // Pilot Grapple zip
    const zip = triggerPilotGrapple(match, "u1", "GrappleNode_1");
    assert.equal(zip.grappled, true);
    assert.ok(zip.targetPos.y > 15);

    // Rodeo Battery Steal (400 DMG + carryingBattery = true) -> Deliver (+350 Shield + +25% Core)
    const steal = stealPowerBattery(match, "u1", "RodeoBattery_Boss", 2000);
    assert.equal(steal.stolen, true);
    assert.equal(steal.damage, 400);
    assert.equal(p1.carryingBattery, true);
    assert.ok(match.killFeed[0].includes("[BATTERY RIPPED!]"));

    applyMechDamage(match, "medium", 450, 2200);
    const deliver = deliverPowerBattery(match, "u1", "medium");
    assert.equal(deliver.delivered, true);
    assert.equal(deliver.shieldRestored, 350);
    assert.equal(p1.carryingBattery, false);
    assert.ok(p1.coreMeter >= 25);

    // 4 Pilot Tactical Gadgets (a_wall amps 1.35x)
    const awall = deployPilotGadget(match, "u1", "a_wall");
    assert.equal(awall.damageMultiplier, 1.35);
    assert.equal(getGadgetDamageMultiplier(match), 1.35);
    deployPilotGadget(match, "u1", "sonar_blade");
    assert.equal(getGadgetDamageMultiplier(match), 1.0);

    // 4 Dynamic Weather Presets
    assert.equal(match.weather, "golden_dusk");
    assert.equal(cycleWeatherPreset(match), "monsoon_storm");
    assert.equal(setWeatherPreset(match, "red_alert_breach"), "red_alert_breach");
  });

  it("runs Multi-Phase 40m Mega-Boss, Reactor Convoy Escort, Jaeger Duel & Tunnels/Crane", () => {
    const match = createInitialMatch("breach_defense", 0);
    const p1 = ensurePlayer(match, "u1", "VanguardAce", "militia");
    startRound(match, "breach_defense", 1000);
    startBreachWave(match, 5);

    assert.equal(match.breach.bossPhase, 1);
    assert.equal(match.breach.bossMaxHp, 8000);

    // Destroying knee actuator triggers Phase 2 (2.0x chest core crit)
    const kneeBreak = applyBossPartDamage(match, "kneeL", 1200, "u1", 2000);
    assert.equal(kneeBreak.bossPhase, 2);
    assert.equal(kneeBreak.phaseTriggered, true);

    const p2Core = applyBossPartDamage(match, "core", 1000, "u1", 2500);
    assert.equal(p2Core.finalDamage, 2000);

    // Reactor Convoy Escort progresses to 100% delivery
    const convoyMatch = createInitialMatch("reactor_convoy", 0);
    startRound(convoyMatch, "reactor_convoy", 1000);
    tickReactorConvoy(convoyMatch, 60);
    assert.equal(convoyMatch.convoy.progressPct, 60);
    tickReactorConvoy(convoyMatch, 40);
    assert.equal(convoyMatch.convoy.delivered, true);
    assert.equal(convoyMatch.roundPhase, "postmatch");

    // Jaeger Duel Coliseum queue & win streak
    queueForDuel(match, "u1");
    const d = queueForDuel(match, "u2");
    assert.equal(d.active, true);
    recordDuelWinner(match, "u1");
    assert.equal(match.duel.championId, "u1");
    assert.equal(match.duel.winStreak, 1);
    recordDuelWinner(match, "u1");
    assert.equal(match.duel.winStreak, 2);

    // Underground Pilot Tunnel & Crane Supply Drop
    const tun = traversePilotTunnel(match, "u1", "TunnelEntry_West");
    assert.equal(tun.destId, "TunnelEntry_Center");
    const crate = triggerCraneCrateDrop(match, "u1", "medium");
    assert.equal(crate.dropped, true);
    assert.ok(p1.coreMeter >= 50);
  });

  it("manages Mastery Camos, Hall of Legends, 30m Jumbotron & 1.0 Launch Soak Test", () => {
    const match = createInitialMatch("breach_defense", 0);
    const p1 = ensurePlayer(match, "u1", "FoundryChamp", "militia");
    ensurePlayer(match, "u2", "RivalAce", "apex");
    startRound(match, "breach_defense", 1000);

    // Mastery Camo selection & unlocking
    assert.equal(match.activeCamo, "standard");
    assert.deepEqual(computeUnlockedCamos(match, p1), ["standard"]);
    assert.equal(cycleMasteryCamo(match), "obsidian_carbon");
    assert.equal(selectMasteryCamo(match, "breach_plasma"), "breach_plasma");

    p1.kills = 2;
    match.rangeTelemetry.critsLanded = 3;
    match.bestGauntletSec = 19.5;
    match.breach.victory = true;
    assert.equal(computeUnlockedCamos(match, p1).length, 5);

    // Hall of Legends sorts by highest score
    recordHallOfLegends(match, "u2", 400, "ACE MARSHAL", ["FIRST_BLOOD"], 2000);
    const boardEntries = recordHallOfLegends(
      match,
      "u1",
      1250,
      "SHATTERDOME LEGEND",
      ["FIRST_BLOOD", "BOSS_SLAYER"],
      3000,
    );
    assert.equal(boardEntries[0].playerId, "u1");
    assert.equal(boardEntries[1].playerId, "u2");

    // 30m Stadium Jumbotron broadcast values
    const jumbo = buildJumbotronValues(match, 5000);
    assert.ok(String(jumbo.lines.title).includes("IRONFALL ARENA 1.0"));
    assert.ok(String(jumbo.lines.boss).includes("40m MEGA-BOSS"));

    // Automated 1.0 Launch Soak Test (7 modes + 6 Jaegers)
    const soak = runLaunchSoakCheck();
    assert.equal(soak.passed, true);
    assert.equal(soak.modesChecked, 7);
    assert.equal(soak.jaegersChecked, 6);
    assert.deepEqual(soak.errors, []);
  });

  it("formats Proving Grounds Command Console and Telemetry Scoreboard without BS", () => {
    const match = createInitialMatch("attrition", 1000);
    const p1 = ensurePlayer(match, "u1", "Viper", "militia");
    setBrand(match, "ironforge");
    startRound(match, "attrition", 1000);
    recordRangeShot(match, true, 45, true, 2000);

    const cmd = buildCommandValues(match, p1);
    assert.equal(cmd.choices?.mode.picked, "ATTRITION");
    assert.equal(cmd.choices?.team.picked, "MILITIA");
    assert.equal(cmd.choices?.titan.picked, "ADS-02 VANGUARD");
    assert.ok(String(cmd.buttons?.cycleBrand).includes("IRONFORGE HEAVY [IFH]"));
    assert.equal(cmd.buttons?.resetTargets, "RESET RANGE TARGETS");
    assert.equal(cmd.buttons?.startMatch, "RESTART MATCH");

    const score = buildScoreboardValues(match, 61000, p1);
    assert.equal(score.lines.scores, "MILITIA 0  —  0 APEX");
    assert.ok(String(score.lines.mechSpecs).includes("ADS-02 VANGUARD [MEDIUM]"));
    assert.ok(String(score.lines.telemetry).includes("SHOTS: 1"));
    assert.ok(String(score.lines.telemetry).includes("100.0%"));
    assert.ok(String(score.lines.brandAndBest).includes("IRONFORGE HEAVY (IFH)"));
  });

  it("enforces Setup Sanctuary immunity during lobby, postmatch, 3s deploy grace shield, and safe zone", () => {
    const match = createInitialMatch("attrition", 1000);
    const p1 = ensurePlayer(match, "u1", "Rookie", "militia");
    const p2 = ensurePlayer(match, "u2", "Rival", "apex");
    const combatPos = { x: 25, y: 1.2, z: 10 };
    const sanctuaryPos = { x: -14, y: 1.2, z: -76 };

    // Lobby strictly blocks enemy attacks & combat damage
    assert.equal(isSetupSanctuaryActive(match, combatPos, 1500), true);
    assert.equal(canEnemyAttackPlayer(match, combatPos, 1500), false);
    assert.equal(getSetupSanctuaryStatus(match, combatPos, 1500).reason, "lobby");
    const lobbyAtk = applyEnemyAttack(match, "ArmoredMechDummy_1", "u1", 40, combatPos, 1500);
    assert.equal(lobbyAtk.attacked, false);
    assert.equal(lobbyAtk.blockedBySanctuary, true);
    assert.equal(lobbyAtk.damageApplied, 0);
    assert.equal(p1.hp, 100);

    // Command/HUD boards display exact sanctuary banner and START ROUND in lobby
    const cmdLobby = buildCommandValues(match, p1, 1500, sanctuaryPos);
    assert.equal(cmdLobby.lines.sanctuaryBanner, SETUP_SANCTUARY_BANNER);
    assert.equal(cmdLobby.buttons?.startMatch, "START ROUND");
    assert.equal(cmdLobby.badges?.modeHeader.words, "SANCTUARY");
    assert.equal(buildScoreboardValues(match, 1500, p1, sanctuaryPos).lines.sanctuaryBanner, SETUP_SANCTUARY_BANNER);
    assert.equal(buildJumbotronValues(match, 1500, sanctuaryPos).lines.sanctuaryBanner, SETUP_SANCTUARY_BANNER);

    // startRound grants a 3000ms deploy grace shield
    startRound(match, "attrition", 10_000);
    assert.equal(match.deployGraceUntilMs, 10_000 + SETUP_SANCTUARY_GRACE_MS);
    const graceStart = getSetupSanctuaryStatus(match, combatPos, 12_999);
    assert.equal(graceStart.protected, true);
    assert.equal(graceStart.reason, "deploy_grace");
    assert.equal(graceStart.graceRemainingMs, 1);

    const graceAtk = applyEnemyAttack(match, "Boss_SiegeUnit", "u1", 50, combatPos, 12_500);
    assert.equal(graceAtk.blockedBySanctuary, true);
    assert.equal(graceAtk.damageApplied, 0);
    assert.equal(p1.hp, 100);

    const gracePvp = applyCombatHit(match, "u2", "u1", 40, false, 12_500, combatPos);
    assert.equal(gracePvp.pointsAwarded, 0);
    assert.equal(p1.hp, 100);

    const graceMech = applyMechDamage(match, "medium", 250, 12_500, combatPos);
    assert.equal(graceMech.hullDamage, 0);
    assert.equal(graceMech.shieldAbsorbed, 0);

    const cmdGrace = buildCommandValues(match, p1, 12_500, combatPos);
    assert.equal(cmdGrace.lines.sanctuaryBanner, SETUP_SANCTUARY_BANNER);
    assert.equal(cmdGrace.badges?.modeHeader.words, "GRACE 1S");

    // Boundary check for Command Console / Brand Showroom safe zone (|x| <= 18 && z <= -34)
    assert.equal(isInSetupSanctuaryZone({ x: 18, y: 0, z: -34 }), true);
    assert.equal(isInSetupSanctuaryZone({ x: -18, y: 0, z: -84 }), true);
    assert.equal(isInSetupSanctuaryZone({ x: 18.1, y: 0, z: -34 }), false);
    assert.equal(isInSetupSanctuaryZone({ x: 0, y: 0, z: -33.9 }), false);

    // After 3000ms grace expires, player inside sanctuary stays immune
    const zoneAtk = applyEnemyAttack(match, "ArmoredMechDummy_2", "u1", 30, { x: -10, y: 1.2, z: -50 }, 13_000);
    assert.equal(zoneAtk.blockedBySanctuary, true);
    assert.equal(zoneAtk.reason, "sanctuary_zone");
    assert.equal(p1.hp, 100);

    // After 3000ms grace expires AND player is outside sanctuary, enemy attacks land normally
    assert.equal(canEnemyAttackPlayer(match, combatPos, 13_000), true);
    assert.equal(buildCommandValues(match, p1, 13_000, combatPos).lines.sanctuaryBanner, null);
    assert.equal(buildScoreboardValues(match, 13_000, p1, combatPos).lines.sanctuaryBanner, null);
    const liveAtk = applyEnemyAttack(match, "ArmoredMechDummy_1", "u1", 25, combatPos, 13_000);
    assert.equal(liveAtk.attacked, true);
    assert.equal(liveAtk.blockedBySanctuary, false);
    assert.equal(liveAtk.damageApplied, 25);
    assert.equal(p1.hp, 75);

    // Returning to setup or postmatch immediately restores immunity
    endRoundToPostmatch(match);
    assert.equal(getSetupSanctuaryStatus(match, combatPos, 20_000).reason, "inactive_round");
    assert.equal(applyEnemyAttack(match, "TargetDrone_1", "u1", 20, combatPos, 20_000).blockedBySanctuary, true);

    enterSetupLobby(match);
    assert.equal(getSetupSanctuaryStatus(match, combatPos, 21_000).reason, "lobby");
    assert.equal(p2.hp, 100);
  });

  it("registers SetupSanctuary_Zone and articulated sub-pivots uniquely for all 9 enemies", () => {
    const allIds = listRegisteredSceneIds();
    assert.ok(allIds.includes(SCENE_IDS.setupSanctuaryZone));
    assert.equal(ENEMY_RIG_IDS.length, 9);

    for (const enemyId of ENEMY_RIG_IDS) {
      const pivots = getEnemyPivotIds(enemyId);
      assert.equal(pivots.root, enemyId);
      assert.equal(pivots.torso, `${enemyId}_Torso`);
      assert.equal(pivots.armL, `${enemyId}_ArmL`);
      assert.equal(pivots.armR, `${enemyId}_ArmR`);
      if (enemyId === SCENE_IDS.bossSiegeUnit) {
        assert.equal(pivots.turret, `${enemyId}_Turret`);
        assert.equal(pivots.legL, `${enemyId}_LegL`);
        assert.equal(pivots.legR, `${enemyId}_LegR`);
      } else if (enemyId.startsWith("ArmoredMechDummy_")) {
        assert.equal(pivots.legL, `${enemyId}_LegL`);
        assert.equal(pivots.legR, `${enemyId}_LegR`);
      } else {
        assert.equal(pivots.turret, `${enemyId}_Turret`);
      }
    }
  });

  it("animates banked TargetDrone patrol orbits and blocks attacks while protected", () => {
    const match = createInitialMatch("attrition", 0);
    const runtimes = createInitialEnemyRuntimes();
    const nearPlayer = { x: 42, y: 1.2, z: -20 };

    // In lobby, drones continuously orbit and bank but never emit attack frames
    const poseA = evaluateEnemyPose(match, runtimes.TargetDrone_1, nearPlayer, 1000, 0.05);
    const poseB = evaluateEnemyPose(match, runtimes.TargetDrone_1, nearPlayer, 2000, 0.05);
    assert.equal(poseA.phase, "patrol");
    assert.equal(poseA.isAttackFrame, false);
    assert.equal(poseA.canAttack, false);
    assert.notDeepEqual(poseA.position, poseB.position);
    assert.ok(Math.abs(poseB.rootRotationDeg.z) > 0.1 || Math.abs(poseA.rootRotationDeg.z) > 0.1);
  });

  it("drives Crimson Patrol Jaeger strides, tracking, windup/attack/recoil, stagger, collapse, and respawn", () => {
    const match = createInitialMatch("attrition", 0);
    ensurePlayer(match, "u1", "Pilot", "militia");
    const runtimes = createInitialEnemyRuntimes();
    const playerCombat = { x: 20, y: 1.2, z: -28 };

    // Setup sanctuary blocks windup/attack even at close range
    const safePoses = stepEnemyAnimations(match, runtimes, playerCombat, 3000, 0.05);
    assert.equal(safePoses.length, 9);
    assert.ok(safePoses.every((pose) => !pose.isAttackFrame && !pose.canAttack));

    // Patrol stride moves ArmoredMechDummy_1 legs and arms in opposition
    const p1 = evaluateEnemyPose(match, runtimes.ArmoredMechDummy_1, playerCombat, 1000, 0.05);
    const p2 = evaluateEnemyPose(match, runtimes.ArmoredMechDummy_1, playerCombat, 1500, 0.05);
    assert.notEqual(p1.position.z, p2.position.z);
    assert.equal(Math.sign(p1.legLRotationDeg.x), -Math.sign(p1.legRRotationDeg.x));
    assert.equal(Math.sign(p1.armLRotationDeg.x), -Math.sign(p1.armRRotationDeg.x));

    // Start round and pass 3s deploy grace shield
    startRound(match, "attrition", 0);
    const rt = runtimes.ArmoredMechDummy_1;
    const cycle = rt.windupSec + rt.attackCooldownSec; // 3.25s

    // Wind-up telegraph phase (before attack fire window)
    const windupTimeMs = Math.round((rt.attackCooldownSec - 0.35 + cycle) * 1000);
    const windupPose = evaluateEnemyPose(match, rt, playerCombat, windupTimeMs, 0.05);
    assert.equal(windupPose.phase, "windup");
    assert.equal(windupPose.isAttackFrame, false);
    assert.ok(windupPose.armLRotationDeg.x < -10);

    // Attack frame emits isAttackFrame and triggers recoil immediately afterward
    const attackTimeMs = Math.round((rt.attackCooldownSec - 0.06 + cycle) * 1000);
    const atkPose = evaluateEnemyPose(match, rt, playerCombat, attackTimeMs, 0.05);
    assert.equal(atkPose.phase, "attack");
    assert.equal(atkPose.isAttackFrame, true);

    const recoilPose = evaluateEnemyPose(match, rt, playerCombat, attackTimeMs + 50, 0.05);
    assert.equal(recoilPose.phase, "recoil");
    assert.equal(recoilPose.isAttackFrame, false);

    // Hit-stagger interrupts combat immediately
    assert.equal(markEnemyHitStagger(runtimes, "Weakpoint_Reactor_1", attackTimeMs + 100), "ArmoredMechDummy_1");
    const staggerPose = evaluateEnemyPose(match, rt, playerCombat, attackTimeMs + 150, 0.05);
    assert.equal(staggerPose.phase, "stagger");
    assert.equal(staggerPose.isAttackFrame, false);
    assert.ok(staggerPose.torsoRotationDeg.x < -10);

    // Death collapse interpolates over ENEMY_COLLAPSE_MS and hides once complete
    match.drones.ArmoredMechDummy_1.alive = false;
    const collapseStart = attackTimeMs + ENEMY_STAGGER_MS + 200;
    const startCollapse = evaluateEnemyPose(match, rt, playerCombat, collapseStart, 0.05);
    assert.equal(startCollapse.phase, "collapsed");
    assert.equal(startCollapse.collapseProgress, 0);
    assert.equal(startCollapse.visible, true);

    const midCollapse = evaluateEnemyPose(match, rt, playerCombat, collapseStart + 300, 0.05);
    assert.equal(midCollapse.phase, "collapsed");
    assert.equal(midCollapse.visible, true);
    assert.ok(midCollapse.collapseProgress > 0.4 && midCollapse.collapseProgress < 0.6);

    const doneCollapse = evaluateEnemyPose(match, rt, playerCombat, collapseStart + ENEMY_COLLAPSE_MS, 0.05);
    assert.equal(doneCollapse.collapseProgress, 1);
    assert.equal(doneCollapse.visible, false);

    // Respawn recovery rises cleanly back to patrol
    match.drones.ArmoredMechDummy_1.alive = true;
    const respawnStart = collapseStart + ENEMY_COLLAPSE_MS + 100;
    const respawnPose = evaluateEnemyPose(match, rt, playerCombat, respawnStart, 0.05);
    assert.equal(respawnPose.phase, "respawn");
    assert.equal(respawnPose.visible, true);
    assert.equal(respawnPose.isAttackFrame, false);

    const postRespawn = evaluateEnemyPose(match, rt, playerCombat, respawnStart + ENEMY_RESPAWN_ANIM_MS + 50, 0.05);
    assert.notEqual(postRespawn.phase, "respawn");
    assert.notEqual(postRespawn.phase, "collapsed");
  });

  it("animates Boss_SiegeUnit hydraulic breathing, dorsal turret tracking, knee-buckle stagger, and sanctuary block", () => {
    const match = createInitialMatch("breach_defense", 0);
    const runtimes = createInitialEnemyRuntimes();
    const boss = runtimes.Boss_SiegeUnit;
    const northFlank = { x: 25, y: 1.2, z: 32 };
    const southFlank = { x: 25, y: 1.2, z: -32 };

    // Hydraulic breathing & radar sweep in lobby (never attacks)
    const b1 = evaluateEnemyPose(match, boss, northFlank, 1000, 0.05);
    const b2 = evaluateEnemyPose(match, boss, northFlank, 2500, 0.05);
    assert.equal(b1.isAttackFrame, false);
    assert.equal(b1.canAttack, false);
    assert.notEqual(b1.torsoOffsetY, b2.torsoOffsetY);
    assert.notEqual(b1.turretRotationDeg.y, b2.turretRotationDeg.y);

    // Active combat after grace lets dorsal turret track player angle on either flank
    startRound(match, "breach_defense", 0);
    const trackedNorth = evaluateEnemyPose(match, boss, northFlank, 4000, 0.05);
    const trackedSouth = evaluateEnemyPose(match, boss, southFlank, 4020, 0.05);
    assert.equal(trackedNorth.canAttack, true);
    assert.ok(trackedNorth.turretRotationDeg.y > 5, "dorsal turret should track north-flank player");
    assert.ok(trackedSouth.turretRotationDeg.y < -5, "dorsal turret should track south-flank player");

    // Knee hit triggers knee-buckle stagger
    assert.equal(markEnemyHitStagger(runtimes, "Weakpoint_BossKneeL", 4050), "Boss_SiegeUnit");
    const buckle = evaluateEnemyPose(match, boss, southFlank, 4100, 0.05);
    assert.equal(buckle.phase, "stagger");
    assert.equal(buckle.legLRotationDeg.x, 28);
    assert.equal(buckle.legRRotationDeg.x, 24);
    assert.equal(buckle.torsoOffsetY, -1.8);
    assert.equal(buckle.isAttackFrame, false);
  });

  it("wires shared-kit createActionTacticalProfile, Blender RangeProps LOD0/1/2, BuildAndSave, and private world-target.json", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const { createRequire } = await import("node:module");
    const { fileURLToPath } = await import("node:url");

    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const req = createRequire(import.meta.url);
    const sharedKit = req(path.join(repoRoot, "Assets/WebRoot/altspace-shared-kit.js"));
    assert.equal(typeof sharedKit.createActionTacticalProfile, "function");

    const profile = sharedKit.createActionTacticalProfile({
      loadouts: ["carbine", "charge_rifle", "archer_rocket"],
      defaultLoadout: "carbine",
      sanctuaryBounds: { minX: -18, maxX: 18, minZ: -110, maxZ: -34 },
      graceMs: SETUP_SANCTUARY_GRACE_MS,
    });
    assert.equal(profile.profile, "action-tactical");
    assert.equal(profile.sanctuary.canEnemyAttack({ x: 0, y: 0, z: -84 }, 0), false);
    profile.beginWave(1, 1000, "Defend Shatterdome");
    assert.equal(profile.sanctuary.canEnemyAttack({ x: 25, y: 0, z: 0 }, 1500), false);
    assert.equal(profile.sanctuary.canEnemyAttack({ x: 25, y: 0, z: 0 }, 5000), true);
    assert.equal(profile.sanctuary.canEnemyAttack({ x: 0, y: 0, z: -60 }, 5000), false);
    assert.equal(profile.selectLoadout("archer_rocket").ok, true);
    assert.equal(profile.reset(6000).phase, "setup");

    const propsDir = path.join(repoRoot, "Assets/Models/RangeProps");
    for (const base of [
      "prop_armored_siege_target",
      "prop_plasma_fuel_cell",
      "prop_orbital_supply_pod",
      "prop_command_console_pedestal",
    ]) {
      for (const suffix of ["", "_LOD1", "_LOD2"]) {
        assert.ok(fs.existsSync(path.join(propsDir, `${base}${suffix}.fbx`)), `missing ${base}${suffix}.fbx`);
      }
    }

    for (const rel of [
      "Assets/Editor/AltspaceCreatorSdkBinder.cs",
      "Assets/Editor/AltspaceEyeLevelCapture.cs",
      "Assets/Editor/AltspaceQuestOptimizer.cs",
      "Assets/Editor/AltspaceWorldDoctor.cs",
    ]) {
      assert.ok(fs.existsSync(path.join(repoRoot, rel)), `missing ${rel}`);
    }

    const builder = fs.readFileSync(path.join(repoRoot, "Assets/Editor/IronfallAltspaceSceneBuilder.cs"), "utf8");
    assert.match(builder, /public static void BuildAndSave\(\)/);
    assert.match(builder, /AltspaceCreatorSdkBinder\.BindActiveScene\(/);
    assert.match(builder, /AltspaceQuestOptimizer\.Run\(/);

    const targetRaw = fs.readFileSync(path.join(repoRoot, "Assets/WebRoot/world-target.json"), "utf8");
    const target = JSON.parse(targetRaw);
    assert.equal(target.scenePath, "Assets/Scenes/IronfallAltspace.unity");
    assert.equal(target.worldId, "8627");
    assert.equal(target.slug, "425991");
    assert.equal(target.worldName, "Ironfall Arena — WIP");
    assert.equal(target.expectedStatus, 1000);
  });

  it("supports player-following Cockpit Tactical Belt (Plasma Caster, Chain-Sword, Reactor Overdrive, Drift Sync)", () => {
    const match = createInitialMatch("breach_defense", 1000);
    const p = ensurePlayer(match, "u1", "Raleigh", "militia");
    startRound(match, "breach_defense", 1000);

    assert.deepEqual(
      TACTICAL_BELT_SLOTS.map((s) => s.id),
      ["plasma_caster", "chain_sword", "reactor_overdrive", "drift_sync"],
    );

    const anchor = getCockpitBeltAnchor({ x: 10, y: 1.2, z: -20 }, 90);
    assert.ok(anchor.pos.x > 10.6 && Math.abs(anchor.pos.y - 2.08) < 0.01);
    assert.equal(anchor.rotDeg.y, 90);

    // Drift Sync toggles AI neural copilot handshake (+20% DMG)
    const driftOn = activateTacticalBeltTool(match, "drift_sync", "u1", "medium", 1500);
    assert.equal(driftOn.sfx, "drift");
    assert.equal(driftOn.driftSyncPct, 100);
    assert.equal(driftOn.damageMultiplier, 1.2);

    // Plasma Caster deals boosted damage and builds Core meter
    const plasma = activateTacticalBeltTool(match, "plasma_caster", "u1", "medium", 2000);
    assert.equal(plasma.sfx, "plasma");
    assert.ok(plasma.damage > 115);

    // Chain-Sword cleaves with stagger and builds Core
    const sword = activateTacticalBeltTool(match, "chain_sword", "u1", "medium", 2500);
    assert.equal(sword.sfx, "chainsword");
    assert.ok(sword.damage > 0);

    // Reactor Overdrive charges +35% Core & grants overshield, then unleashes Core at 100%
    p.coreMeter = 50;
    const surge = activateTacticalBeltTool(match, "reactor_overdrive", "u1", "medium", 3000);
    assert.equal(surge.sfx, "overdrive");
    assert.equal(surge.coreActivated, false);
    assert.equal(p.coreMeter, 85);
    assert.ok(match.mechVitals.medium.overshield >= 150);

    p.coreMeter = 100;
    const core = activateTacticalBeltTool(match, "reactor_overdrive", "u1", "medium", 3500);
    assert.equal(core.coreActivated, true);
    assert.equal(p.coreMeter, 0);

    // Toggle Drift Sync back off
    const driftOff = activateTacticalBeltTool(match, "drift_sync", "u1", "medium", 4000);
    assert.equal(driftOff.damageMultiplier, 1.0);
  });

  it("escalates 3 Kaiju Breach phases (Coastal Breach -> Reactor Surge -> Apex Collapse), Reactor Nodes, XZ clouds & WebAudio mute", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const { fileURLToPath } = await import("node:url");

    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const match = createInitialMatch("breach_defense", 1000);
    const p = ensurePlayer(match, "u1", "Mako", "militia");

    assert.deepEqual(
      KAIJU_BREACH_PHASES.map((ph) => ph.label),
      ["COASTAL BREACH", "REACTOR SURGE", "APEX COLLAPSE"],
    );

    // Setup sanctuary blocks enemy attacks before battle starts
    const lobbyAtk = applyEnemyAttack(match, "Boss_SiegeUnit", "u1", 50, { x: 20, y: 1.2, z: 0 }, 1200);
    assert.equal(lobbyAtk.blockedBySanctuary, true);
    assert.equal(lobbyAtk.damageApplied, 0);

    const p1 = startKaijuBreachPhase(match, 1, 2000);
    assert.equal(p1.phase.id, "coastal_breach");
    assert.equal(resolveKaijuBreachPhase(match).index, 1);

    const p2 = startKaijuBreachPhase(match, 2, 3000);
    assert.equal(p2.phase.id, "reactor_surge");
    assert.equal(match.breach.wave, 3);
    assert.equal(resolveKaijuBreachPhase(match).index, 2);

    const p3 = startKaijuBreachPhase(match, 3, 4000);
    assert.equal(p3.phase.id, "apex_collapse");
    assert.equal(match.breach.bossActive, true);
    assert.equal(match.breach.bossHp, BOSS_MAX_HP);
    assert.equal(resolveKaijuBreachPhase(match).index, 3);

    // Verify scoreboard/jumbotron reflect escalated phase
    assert.ok(String(buildScoreboardValues(match, 5000, p).lines.brandAndBest).includes("APEX COLLAPSE"));
    assert.ok(String(buildJumbotronValues(match, 5000).lines.boss).includes("APEX COLLAPSE"));

    // Glowing 3D Reactor pickup nodes collect & respawn cleanly
    assert.equal(Object.keys(createInitialReactorPickups()).length, 3);
    for (const id of SCENE_IDS.reactorPickups) {
      assert.ok(listRegisteredSceneIds().includes(id), `missing ${id}`);
    }
    applyMechDamage(match, "medium", 600, 9000);
    const picked = collectReactorPickup(match, "ReactorNode_1", "u1", "medium", 9500);
    assert.equal(picked.collected, true);
    assert.equal(p.coreMeter, 35);
    assert.equal(collectReactorPickup(match, "ReactorNode_1", "u1", "medium", 10000).collected, false);
    assert.deepEqual(tickReactorPickups(match, 9500 + REACTOR_PICKUP_RESPAWN_MS - 1), []);
    assert.deepEqual(tickReactorPickups(match, 9500 + REACTOR_PICKUP_RESPAWN_MS), ["ReactorNode_1"]);

    // Horizontal XZ cloud deck strictly enforces vy === 0, zero pitch/roll, constant Y
    const c0 = createInitialCloudDeck(128, 2.0, 45);
    const c1 = stepHorizontalCloudDeck(c0, 3.0, 360);
    for (let i = 0; i < c0.length; i++) {
      assert.equal(c1[i].vel.y, 0);
      assert.equal(c1[i].pos.y, c0[i].pos.y);
      assert.equal(c1[i].euler.x, 0);
      assert.equal(c1[i].euler.z, 0);
      assert.notEqual(c1[i].pos.x, c0[i].pos.x);
    }

    // Audio engine mute toggle is safe in headless Node (no AudioContext)
    const audio = new IronfallAudioEngine();
    assert.equal(audio.isMuted(), false);
    assert.equal(audio.play("plasma"), false); // no AudioContext in Node
    assert.equal(audio.toggleMute(), true);
    assert.equal(audio.isMuted(), true);
    assert.equal(audio.setMuted(false), false);

    // SceneBuilder & WebRoot HTML assertions
    const builder = fs.readFileSync(path.join(repoRoot, "Assets/Editor/IronfallAltspaceSceneBuilder.cs"), "utf8");
    assert.match(builder, /BuildReactorPickupNode/);
    const html = fs.readFileSync(path.join(repoRoot, "Assets/WebRoot/index.html"), "utf8");
    assert.match(html, /world-asset/);
    assert.match(html, /belt-plasma/);
    assert.match(html, /phase-3/);
    assert.match(html, /btn-mute/);
  });

  it("R61 enforces 2-pilot hemisphere drift seat leases, telegraphed Kaiju stagger windows, round reset & runId payout dedup", () => {
    // 1. Generic createSeatOrStationLease contention + timeout
    const lease = createSeatOrStationLease({ ttlMs: 5000, walkAwayRadiusM: 6 });
    assert.equal(lease.claim("left", "p1", 1000, { pos: { x: 0, z: 0 }, anchor: { x: 0, z: 0 } }).ok, true);
    assert.equal(lease.claim("left", "p2", 2000).reason, "seat-occupied");
    assert.equal(lease.renew("left", "p2", 2500).reason, "not-holder");
    assert.equal(lease.claim("left", "p2", 6001).ok, true);

    // 2. 2-pilot Left/Right Hemisphere Neural Drift lease + walk-away release + multiplier
    const match = createInitialMatch("breach_defense", 0);
    ensurePlayer(match, "p1", "Raleigh", "militia");
    ensurePlayer(match, "p2", "Mako", "militia");
    ensurePlayer(match, "p3", "Stacker", "militia");
    startRound(match, "breach_defense", 1000);
    const run1 = match.runId;
    assert.ok(run1);

    const l1 = claimDriftHemisphere(match, "medium", "left", "p1", 2000, { pos: { x: 0, z: 0 }, anchor: { x: 0, z: 0 }, ttlMs: 6000 });
    assert.equal(l1.ok, true);
    assert.equal(l1.multiplier, 1.0);
    // Same pilot cannot hold both hemispheres simultaneously
    assert.equal(claimDriftHemisphere(match, "medium", "right", "p1", 2100).reason, "already-seated-other-hemisphere");
    // Contention blocks p3 from stealing occupied left seat
    assert.equal(claimDriftHemisphere(match, "medium", "left", "p3", 2200).reason, "seat-occupied");
    // Distinct pilot claims right hemisphere -> synced 1.2x baseline (up to 1.4x harmonic bonus)
    const r1 = claimDriftHemisphere(match, "medium", "right", "p2", 2300, { pos: { x: 1, z: 0 }, anchor: { x: 0, z: 0 }, ttlMs: 6000 });
    assert.equal(r1.ok, true);
    assert.equal(r1.drift.driftActive, true);
    assert.equal(getDriftSyncMultiplier(match, "medium"), 1.2);
    assert.equal(getDriftSyncMultiplier(match, "medium", 0.15), 1.35);

    // Renew keeps lease alive; walk-away auto-releases right hemisphere
    assert.equal(renewDriftHemisphere(match, "medium", "left", "p1", 5000, { x: 0, z: 0 }, 6000).ok, true);
    const dropped = tickDriftSeatLeases(match, 5200, { p2: { x: 15, z: 0 } });
    assert.equal(dropped.length, 1);
    assert.equal(dropped[0].reason, "walk-away");
    assert.equal(match.mechDrift.medium.driftActive, false);
    assert.equal(getDriftSyncMultiplier(match, "medium"), 1.0);

    // Timeout release clears remaining left seat
    const timedOut = tickDriftSeatLeases(match, 11001);
    assert.equal(timedOut.length, 1);
    assert.equal(timedOut[0].reason, "timeout");
    assert.equal(match.mechDrift.medium.pilotId, null);

    // Manual release helper
    claimDriftHemisphere(match, "medium", "left", "p1", 12000);
    assert.equal(releaseDriftHemisphere(match, "medium", "p1").pilotId, null);

    // 3. Telegraphed Kaiju weak-point stagger phases (grace blocked -> telegraph -> staggered -> recover)
    const breachMatch = createInitialMatch("breach_defense", 12500);
    ensurePlayer(breachMatch, "p1", "Raleigh", "militia");
    startKaijuBreachPhase(breachMatch, 3, 13000);
    const breachRunId = breachMatch.runId;
    // Still inside 3000ms deploy grace -> no telegraph yet
    assert.equal(stepKaijuTelegraph(breachMatch, 14000).transitioned, false);
    const t1 = stepKaijuTelegraph(breachMatch, 16500);
    assert.equal(t1.transitioned, true);
    assert.equal(t1.staggerPhase, "telegraph");
    assert.equal(t1.targetPart, "kneeL");
    assert.ok(KAIJU_TELEGRAPH_MS >= 2000);

    const stagHit = applyBossPartDamage(breachMatch, "kneeL", 250, "p1", 17000);
    assert.equal(stagHit.staggerTriggered, true);
    assert.equal(stagHit.staggerPhase, "staggered");
    assert.equal(breachMatch.breach.weakPointWindowOpen, true);
    assert.equal(breachMatch.breach.staggerCount, 1);
    const t2 = stepKaijuTelegraph(breachMatch, 17000 + KAIJU_STAGGER_MS + 10);
    assert.equal(t2.staggerPhase, "recover");

    // 4. runId payout dedup & full round reset
    breachMatch.militiaScore = 100;
    const ended = endRoundToPostmatch(breachMatch, 22000);
    assert.equal(ended.runId, breachRunId);
    assert.ok(ended.payout.totalAwarded > 0);
    const dup = settleRoundPayout(breachMatch, 22500);
    assert.equal(dup.settled, false);
    assert.equal(dup.duplicate, true);
    assert.equal(dup.runId, breachRunId);

    rematchRound(breachMatch, 25000);
    assert.notEqual(breachMatch.runId, breachRunId);
    assert.equal(breachMatch.breach.staggerPhase, "idle");
    assert.equal(breachMatch.breach.staggerCount, 0);
    assert.equal(breachMatch.driftLeases?.medium.left, null);
    assert.ok(breachMatch.settledRunIds?.includes(breachRunId!));
  });
});

