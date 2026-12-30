# Ironfall Arena (AltspaceVR Edition)

A Titanfall 2–inspired multiplayer parkour & mech warfare world built for **Altspace (`altvr.app`)** using:
- **Unity `6000.3.21f1`** (URP 3D — exact version required by the SideQuest Creator SDK)
- **SideQuest Creator SDK** (`com.sidequest.creator-sdk@4.0.50` via `https://greenfield-registry.sdq.st`)
- **Guappa's `AltspaceVR-Kit`** (`v0.80.0` — page package, Unity creator tools, and 51 synced agent skills)

## Game Modes
- **Team Deathmatch (TDM):** First team to 30 eliminations
- **Attrition:** First team to 150 points (Grunts = 1 pt, Pilots = 5 pts, Titans = 10 pts)
- **Titan Brawl:** Instant mech warfare (first to 12 Titan eliminations)
- **Gauntlet Time-Trial:** High-speed wall-run corridor with 6 targets and 2s miss penalty

## Titan Classes
- **Vanguard:** 1000 HP / 300 Shield / 2 Dashes — XO-16 Chaingun, Salvo Rockets, Upgrade Core
- **Striker:** 820 HP / 200 Shield / 3 Dashes — Leadwall Scattergun, Arc Wave, Sword Core
- **Heavy:** 1350 HP / 400 Shield / 1 Dash — Predator Minigun, Power Shot, Smart Core

## Quick Start
1. Ensure Unity **`6000.3.21f1`** has **Android Build Support** and **Windows Build Support** installed in Unity Hub.
2. Open this folder in Unity `6000.3.21f1` and open `Assets/Scenes/IronfallAltspace.unity`.
3. Open **Creator SDK → Setup** and click **Fix All** (sets SDK layers, `.NET Standard 2.1`, Active Input Handling = `Both`, Visual Scripting nodes).
4. In `page/`, run `npm run build` and `npm run check` to rebuild/verify `Assets/WebRoot/script.js`.
5. Run **Tools → AltspaceVR-Kit → Check spawn floors** and the **Creator SDK → Builder** checklist, then upload to `https://altvr.app/account/worlds`.
6. On `altvr.app` (**Edit World**), enable **Scripts may move players** and **Scripts may change physics** (`Any script`).
