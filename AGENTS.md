# Ironfall Arena (AltspaceVR Edition)

> An Altspace world built with AltspaceVR-Kit (`v0.80.0`) and SideQuest Creator SDK (`com.sidequest.creator-sdk`) on Unity `6000.3.21f1` (URP).

Every agent (Claude Code, Codex, Cursor, Gemini CLI, Copilot) reads this file. Read
`.agents/altspacevr-kit/RULES.md` next: the kit's rules for every world, synced from the pinned kit, with how to use its
skills. This file adds only what this world needs.
Follow its core rule: the app's own feature first, and the kit's where it adds something this world needs; say which you
use and how it works, and let the creator choose.

## This world

- **Theme & Art Bible:** Frontier Orbital Foundry — grounded military sci-fi steel plates (`#353B44` deck gunmetal, `#262B33` hull slate, `#3E4A59` wall-run panels), high-contrast cyan (`#1CD6FF`) and orbital orange (`#FF5A26`) parkour & team trims, warm frontier key light (`#FFE6C4`).
- **Modes:** Team Deathmatch (TDM), Attrition (Pilots + AI Grunts + Titans), Titan Brawl (instant mech combat), and Gauntlet Time-Trial.
- **Altspace Constraints:**
  - Exact Unity Editor version: `6000.3.21f1` (Android + Windows Build Support).
  - No custom runtime C# scripts (`Assets/Editor/` editor-only generators are allowed).
  - No scene cameras drawing to screen and no `AudioListener` components (supplied by Altspace client).
  - `Assets/WebRoot/index.html` must keep bare `world-asset` on `<html>`.
  - On `altvr.app` Edit World settings: enable **Scripts may move players** and **Scripts may change physics** (Any script) for Titanfall embark/eject, parkour speed zones, and round spawns.

## Fleet Role & Shared Kit
- **Antigravity:** Lead programmer (C# Editor builders, Blender `bpy`, `page/` runtime, lean PRs).
- **`KL1` ChatGPT / Codex:** Automation & testing ONLY (Git sync, headless `IronfallHeadlessPublish.BuildAndUpload`, Quest 2 checks).
- **`KL3`:** Headless Blender / MCP asset fidelity & QA verification.
- **Control Plane & Shared Resources:** `ehkant001/trustedops-gaming-house` (`SHARED_RESOURCES.md`, `lanes/worlds.json`).

