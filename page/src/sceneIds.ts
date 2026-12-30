/**
 * Single registry of Unity scene object names bound by BS Object Id.
 * Keep in sync with IronfallAltspaceSceneBuilder.cs in Assets/Editor/.
 */
export const SCENE_IDS = {
  arenaRoot: "FrontierFoundryArena",
  commandBoard: "Board_CommandConsole",
  scoreBoard: "Board_Scoreboard",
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
  titanModels: {
    vanguard: "Titan_Vanguard_Display",
    striker: "Titan_Striker_Display",
    heavy: "Titan_Heavy_Display",
  },
} as const;
