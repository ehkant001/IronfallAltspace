/**
 * Single registry of Unity scene object names bound by BS Object Id.
 * Keep in sync with IronfallAltspaceSceneBuilder.cs and MechKitbashBuilder.cs in Assets/Editor/.
 */
export const SCENE_IDS = {
  arenaRoot: "FrontierFoundryArena",
  commandBoard: "Board_CommandConsole",
  scoreBoard: "Board_Scoreboard",
  titanModels: {
    vanguard: "Titan_Vanguard",
    striker: "Titan_Striker",
    heavy: "Titan_Heavy",
  },
  mechs: {
    strider: "Mech_Light_Strider",
    vanguard: "Mech_Medium_Vanguard",
    colossus: "Mech_Heavy_Colossus",
  },
  mechPads: {
    light: "MechPad_Light",
    medium: "MechPad_Medium",
    heavy: "MechPad_Heavy",
  },
  mechConsoles: {
    light: {
      fire: "MechConsole_Light_Fire",
      ordnance: "MechConsole_Light_Ordnance",
      boost: "MechConsole_Light_Boost",
      eject: "MechConsole_Light_Eject",
    },
    medium: {
      fire: "MechConsole_Medium_Fire",
      ordnance: "MechConsole_Medium_Ordnance",
      boost: "MechConsole_Medium_Boost",
      eject: "MechConsole_Medium_Eject",
    },
    heavy: {
      fire: "MechConsole_Heavy_Fire",
      ordnance: "MechConsole_Heavy_Ordnance",
      boost: "MechConsole_Heavy_Boost",
      eject: "MechConsole_Heavy_Eject",
    },
  },
  racks: {
    militia: "Rack_Militia",
    apex: "Rack_Apex",
  },
  targetDrones: [
    "TargetDrone_1",
    "TargetDrone_2",
    "TargetDrone_3",
    "TargetDrone_4",
    "TargetDrone_5",
    "TargetDrone_6",
  ],
  rangeTargets: [
    "RangeTarget_25m",
    "RangeTarget_50m",
    "RangeTarget_75m",
    "ArmoredMechDummy_1",
    "ArmoredMechDummy_2",
  ],
  tracerPool: [
    "TracerPool_0",
    "TracerPool_1",
    "TracerPool_2",
    "TracerPool_3",
    "TracerPool_4",
    "TracerPool_5",
    "TracerPool_6",
    "TracerPool_7",
  ],
  blastPool: [
    "BlastPool_0",
    "BlastPool_1",
    "BlastPool_2",
    "BlastPool_3",
    "BlastPool_4",
    "BlastPool_5",
  ],
  militiaSpawns: [
    "Spawn_Militia_1",
    "Spawn_Militia_2",
    "Spawn_Militia_3",
    "Spawn_Militia_4",
  ],
  apexSpawns: [
    "Spawn_Apex_1",
    "Spawn_Apex_2",
    "Spawn_Apex_3",
    "Spawn_Apex_4",
  ],
  gauntletStart: "GauntletStart",
  gauntletFinish: "GauntletFinish",
} as const;

export type TargetDroneId = (typeof SCENE_IDS.targetDrones)[number];
export type RangeTargetId = (typeof SCENE_IDS.rangeTargets)[number];

export function listRegisteredSceneIds(): string[] {
  return [
    SCENE_IDS.arenaRoot,
    SCENE_IDS.commandBoard,
    SCENE_IDS.scoreBoard,
    SCENE_IDS.titanModels.vanguard,
    SCENE_IDS.titanModels.striker,
    SCENE_IDS.titanModels.heavy,
    SCENE_IDS.mechs.strider,
    SCENE_IDS.mechs.vanguard,
    SCENE_IDS.mechs.colossus,
    SCENE_IDS.mechPads.light,
    SCENE_IDS.mechPads.medium,
    SCENE_IDS.mechPads.heavy,
    SCENE_IDS.mechConsoles.light.fire,
    SCENE_IDS.mechConsoles.light.ordnance,
    SCENE_IDS.mechConsoles.light.boost,
    SCENE_IDS.mechConsoles.light.eject,
    SCENE_IDS.mechConsoles.medium.fire,
    SCENE_IDS.mechConsoles.medium.ordnance,
    SCENE_IDS.mechConsoles.medium.boost,
    SCENE_IDS.mechConsoles.medium.eject,
    SCENE_IDS.mechConsoles.heavy.fire,
    SCENE_IDS.mechConsoles.heavy.ordnance,
    SCENE_IDS.mechConsoles.heavy.boost,
    SCENE_IDS.mechConsoles.heavy.eject,
    SCENE_IDS.racks.militia,
    SCENE_IDS.racks.apex,
    ...SCENE_IDS.targetDrones,
    ...SCENE_IDS.rangeTargets,
    ...SCENE_IDS.tracerPool,
    ...SCENE_IDS.blastPool,
    ...SCENE_IDS.militiaSpawns,
    ...SCENE_IDS.apexSpawns,
    SCENE_IDS.gauntletStart,
    SCENE_IDS.gauntletFinish,
  ];
}
