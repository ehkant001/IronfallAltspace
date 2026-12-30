/*! Built with AltspaceVR-Kit v0.80.0 - github.com/Guappa/AltspaceVR-Kit */
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

  // node_modules/altspacevr-kit/dist/src/text.js
  var TEXT = {
    music: {
      unavailable: "Music: this app has no audio stream bridge. Update the app and rejoin to enable the world's music controls.",
      missing: /* @__PURE__ */ __name((name) => `Music: "${name}" has no Audio Stream component. Add the stream and its envelope graph in Unity, keep the holder active at load, and upload the scene.`, "missing"),
      disposed: "Music: this deck has been disposed and cannot play again. Bind a new deck when rebuilding the player's controls.",
      noEnvelope: /* @__PURE__ */ __name((graph) => `Music: "${graph}" did not confirm its fade. Check its Return ID, completion message and active graph holder, then rejoin.`, "noEnvelope"),
      badSetup: "Music: supply a non-empty playlist with unique ids, HTTP(S) URLs and positive durations where known; use non-negative fade seconds and a positive load timeout. Check the world's music configuration.",
      loadingTimedOut: "the stream did not start before the load timeout",
      exhausted: "Music stopped because every attempted track failed. Check the uploaded audio URLs and supported formats, then press Play to retry.",
      failed: /* @__PURE__ */ __name((track, reason) => `Music could not play "${track}" (${reason}). Check the connection, uploaded URL and audio format; press Play to retry.`, "failed")
    },
    pageControls: {
      badRange: "Page slider: the minimum must be below the maximum and the step must be positive, all finite numbers. Check the world's slider range."
    },
    soundGroups: {
      feature: "Sound groups",
      badGroups: "Sound groups: provide at least one group, each with a unique non-empty name. Use the same names in the world's controls and sound bindings."
    },
    audioCues: {
      badSetup: "Sound cues: ids must be unique, durations positive, and gaps and cooldowns non-negative finite seconds. Check the world's cue table before scheduling sounds."
    },
    ambience: {
      badChannels: "Ambience: channels need unique names, graph names and gains from 0 to 1. Check the world's channel table and graph Return IDs.",
      badChannel: /* @__PURE__ */ __name((name) => `Ambience: "${name}" is unknown or its gain is outside 0 to 1. Use a configured channel and a finite gain in that range.`, "badChannel")
    },
    localSession: {
      cancelled: /* @__PURE__ */ __name((purpose) => `${purpose} stopped while multiplayer was joining. Rejoin the room to start it again.`, "cancelled"),
      timeout: /* @__PURE__ */ __name((purpose) => `${purpose} could not find a joined multiplayer identity before the wait ended. Check the connection and rejoin the room.`, "timeout")
    },
    pageScreens: {
      noTransform: "the screen has no Transform bridge handle",
      unavailable: /* @__PURE__ */ __name((name, reason) => `Screen ${name} cannot map clicks (${reason}). Check its BS Object Id and update the app, then rejoin.`, "unavailable")
    },
    scene: {
      missingObject: /* @__PURE__ */ __name((name, purpose) => `Scene: no "${name}" object in the scene (${purpose}).`, "missingObject"),
      missingObjects: /* @__PURE__ */ __name((missing, total, first, purpose) => `Scene: ${missing} of ${total} objects missing, the first is "${first}" (${purpose}).`, "missingObjects"),
      otherBuild: /* @__PURE__ */ __name((stampName) => `Scene: this page was built for the scene that carries "${stampName}", and the loaded one doesn't (the app keeps a built scene cached for a few minutes after an upload, or the scene generator didn't run before the build). Rejoin in a few minutes; if it stays, stamp the scene with the world's generator, rebuild the page and upload both.`, "otherBuild")
    },
    sceneExport: {
      otherFormat: /* @__PURE__ */ __name((found, expected) => `Scene export: the page's sceneExport module is format ${found} and this kit reads format ${expected}, so its objects can't be trusted. Rerun the export from the kit's Unity tools at the same tag the page pins (Tools > AltspaceVR-Kit > Export scene objects to the page) and rebuild the page.`, "otherFormat"),
      unknownKind: /* @__PURE__ */ __name((name, kind) => `Scene export: "${name}" has kind "${kind}", which the page can't bind. Fix the marker's kind in Unity and rerun the export rather than editing the generated file.`, "unknownKind"),
      badPose: /* @__PURE__ */ __name((name) => `Scene export: "${name}" carries a position or rotation that isn't a finite number, so the file was edited by hand or written by another tool. Rerun the export from Unity.`, "badPose"),
      unsorted: "Scene export: the objects aren't sorted by name, so the file wasn't written by the kit's export and its diffs won't read cleanly. Rerun the export from Unity rather than editing the file.",
      sharedName: /* @__PURE__ */ __name((name) => `Scene export: two objects are named "${name}", so one(name) can't tell them apart. Give one marker its own name in Unity and rerun the export.`, "sharedName"),
      sharedPath: /* @__PURE__ */ __name((path) => `Scene export: two entries point at "${path}", so the page would bind both names to one object. Rerun the export from Unity, which refuses that.`, "sharedPath"),
      notExported: /* @__PURE__ */ __name((name) => `Scene export: the page asks for "${name}", which the export doesn't hold (renamed or unmarked in Unity since). Mark the object again or change the page's name, then rerun the export.`, "notExported"),
      missingObject: /* @__PURE__ */ __name((name, path) => `Scene export: "${name}" is exported at "${path}", and the loaded scene has no object there carrying a BS Object Id. The scene changed after the export, or the object is switched off at load: rerun the export from Unity, rebuild the page and upload both.`, "missingObject"),
      waitingForObjects: /* @__PURE__ */ __name((seconds) => `Scene export: the app reports the scene loaded before every exported object reached the page, so the page looks again until they all arrive, for up to ${seconds} s, and names any still missing after that.`, "waitingForObjects"),
      missingAtRuntime: /* @__PURE__ */ __name((missing, total, firstPath, sceneFile) => `Scene export: ${missing} of ${total} exported objects aren't in the loaded scene, the first at "${firstPath}" (exported from ${sceneFile}). The page waited for them to arrive and they never did: the scene changed since the export, or the app still has the previous upload cached. Rerun the export, rebuild and upload both, and rejoin in a few minutes.`, "missingAtRuntime"),
      ambiguousObject: /* @__PURE__ */ __name((name, path) => `Scene export: "${name}" is exported at "${path}", and more than one object in the loaded scene sits at that path carrying a BS Object Id, so the page won't guess which is meant. The scene changed after the export, which refuses a shared path: rename one in Unity, rerun the export, rebuild the page and upload both.`, "ambiguousObject"),
      ambiguousAtRuntime: /* @__PURE__ */ __name((ambiguous, total, firstPath, sceneFile) => `Scene export: ${ambiguous} of ${total} exported objects share their path with another object in the loaded scene, the first at "${firstPath}" (exported from ${sceneFile}), so the page binds none of them. The scene changed since the export, or the app still has the previous upload cached: rerun the export, which names the clash, rebuild and upload both, and rejoin in a few minutes.`, "ambiguousAtRuntime")
    },
    placement: {
      moveFailed: /* @__PURE__ */ __name((name, reason) => `Object ${name}: the app wouldn't move it (${reason}), so it stays where it was until the next move. Check it carries a BS Object Id and isn't removed from the scene, then rejoin.`, "moveFailed")
    },
    shows: {
      badStart: /* @__PURE__ */ __name((startedAt) => `Show: its start (${startedAt}) isn't a time in milliseconds, so there is no moment to play from. Pass timelineStartedAt's result, built from a record whose stampedAt is Date.now() and whose leadSeconds is a number.`, "badStart")
    },
    checks: {
      bundleMissing: /* @__PURE__ */ __name((bundlePath) => `Build stamp (optional report): no page bundle at ${bundlePath}, so its build stamp wasn't checked. Build the page (npm run build in page/) or pass the path of the script.js the Builder uploads.`, "bundleMissing"),
      bundleUnstamped: /* @__PURE__ */ __name((name, firstLine) => `Build stamp (optional report): ${name} starts with "${firstLine.slice(0, 60)}" rather than the kit's build banner, so a copy of this page a player still runs from cache can't tell it is stale: it keeps hosting beside the new upload and takes requests meant for it, and watchForUpdates never asks its players to rejoin. Have the world's build script write buildBanner(stamp) as the bundle's first line, with a new id and builtAt each build (docs/page-package.md, Each build knows itself), then build again.`, "bundleUnstamped"),
      bundleStampUnreadable: /* @__PURE__ */ __name((name, firstLine) => `Build stamp (optional report): ${name} starts with a build banner whose stamp doesn't read ("${firstLine.slice(0, 80)}"), so pages treat it as unstamped and a stale cached copy can keep hosting. A stamp needs an id of 1 to 64 characters, builtAt as a number and compatibility as a whole number: write it with buildBanner(stamp) and build again.`, "bundleStampUnreadable"),
      kitFeatureReimplemented: /* @__PURE__ */ __name((lines) => `Kit features (optional suggestion): ${lines.length} line(s) do by hand what a kit feature already does (an owner check beside SetActive, a one-shot request loop that writes shared state). The feature also handles what a hand-written version usually misses: a room not yet known, a private instance's creator, a host that changes, lost or repeated presses. Tell the creator the kit has one, what it adds over the app's own and how it is wired (the skill named on the line says), and let them choose. A line that stays as it is takes a "kit-feature-exception: <why>" comment.
${lines.map((line) => `  ${line}`).join("\n")}`, "kitFeatureReimplemented"),
      deviceClockTiming: /* @__PURE__ */ __name((lines) => `Shared clock (optional report): ${lines.length} line(s) share or schedule a time read off this device's clock (Date.now, performance.now, new Date), which can be seconds or minutes off another player's, so players fall out of step or skip the event. Pages have no shared clock: time a one-off event with the kit's shared-event record (newSharedEvent, onMyClock, runSharedEvent; write-the-page-script, Shared time), and run a loop every player sees in the scene on Sync Loop or Spline Clock Rider. A line that is right as it is takes a "shared-clock-exception: <why>" comment.
${lines.map((line) => `  ${line}`).join("\n")}`, "deviceClockTiming")
    },
    store: {
      joining: "Reading the room's shared values",
      retrying: /* @__PURE__ */ __name((feature, path) => `${feature}: the server is limiting writes to "${path}" (rate_limited); the latest value waits and retries while this page may still write it. Give the connection a moment to catch up.`, "retrying"),
      readFailed: /* @__PURE__ */ __name((feature, path, reason) => `${feature}: could not read "${path}" (${reason}); it starts empty.`, "readFailed"),
      writeFailed: /* @__PURE__ */ __name((feature, path, reason) => `${feature}: the app refused to share "${path}" (${reason}), so the change is dropped for everyone; the SDK's space-state Errors list what the code means.`, "writeFailed"),
      writeLocal: /* @__PURE__ */ __name((feature, path) => `${feature}: no shared state here (Play mode without local multiplayer), so "${path}" changes on this client only.`, "writeLocal"),
      unavailable: /* @__PURE__ */ __name((reason, keptLocally) => `Shared state unavailable (${reason}), so ${keptLocally} stay on this client.`, "unavailable"),
      keyRefused: /* @__PURE__ */ __name((feature, path, problem) => `${feature}: "${path}" is not a key the app accepts (${problem}), so this write is dropped here and on every page, and further writes to it are dropped without another line. Build the part from keyPart(text), which turns text too long for a part into the same short hash on every page, and keep the original in the value.`, "keyRefused")
    },
    sharedProgress: {
      unusable: /* @__PURE__ */ __name((feature, path, round, value) => `${feature}: "${path}" can't take ${value} in round ${round}, so nothing changed. The value must be a finite number: look for a division by zero or a missing number where it is worked out. A round past ${Number.MAX_SAFE_INTEGER} means a page wrote a false round, and only a fresh room clears that.`, "unusable")
    },
    stateKeys: {
      emptyPart: "a dotted part is empty, from a doubled or trailing dot or an empty name",
      prototypePart: /* @__PURE__ */ __name((part) => `the part "${part}" names a JavaScript object's prototype, which every page would read back as part of every object; pass a player-chosen name through keyPart`, "prototypePart"),
      partTooLong: /* @__PURE__ */ __name((part, limit) => `the part "${part}" has ${part.length} characters, over the ${limit} a part may hold`, "partTooLong"),
      encodedPartTooLong: /* @__PURE__ */ __name((part, bytes, limit) => `the part "${part}" holds characters the app encodes and takes ${bytes} UTF-8 bytes, over the ${limit} such a part may hold`, "encodedPartTooLong"),
      tooManyParts: /* @__PURE__ */ __name((count, limit) => `the key has ${count} dotted parts, over the ${limit} a key may hold`, "tooManyParts"),
      unpairedSurrogate: /* @__PURE__ */ __name((part) => `the part "${part}" holds half of a UTF-16 surrogate pair, which the app cannot encode apart from any other half`, "unpairedSurrogate"),
      keyTooLong: /* @__PURE__ */ __name((length, limit) => `the key takes ${length} characters as the app sends it (a part with characters outside A-Z a-z 0-9 _ - @ goes as ':' and the base64url of its UTF-8, a third longer), over the ${limit} a whole key may hold`, "keyTooLong")
    },
    savedChoices: {
      resetNotCount: /* @__PURE__ */ __name((key, field, value) => `savedChoices "${key}": resetAt.${field} is ${String(value)}, not a whole count. resetAt names the settings version at which saved choices of a field reset, so give it a whole number, one above the highest version used so far (2 for the first reset).`, "resetNotCount")
    },
    requests: {
      choosingHost: "Requests: the room is still choosing who runs the game; this press goes to them once they're chosen.",
      ownershipSlow: /* @__PURE__ */ __name((seconds) => `Requests: the app hasn't said within ${seconds} s whether this page owns the world (its room info and role token are slow or failing), so this page's own owner-only presses, while it hosts, are served as a non-owner's and refused. Rejoin the world if the owner's controls should work here.`, "ownershipSlow"),
      hostUnreachable: /* @__PURE__ */ __name((reason) => `Requests: could not reach the host (${reason}); press again in a moment.`, "hostUnreachable"),
      resent: /* @__PURE__ */ __name((seconds) => `Requests: what a press asked for hasn't appeared within ${seconds} s (a lost message or a slow host), so it goes to the host again.`, "resent"),
      tooMany: /* @__PURE__ */ __name((name, uid, perSecond) => `Requests: ${name} (${uid}) is sending more than ${perSecond} presses a second, faster than the world's own pages pace them; the host drops the extra ones and logs this once until they go quiet.`, "tooMany"),
      watchOnly: "Requests: this page only watches, as the world was updated to a build it can't play along with; rejoin the world to play."
    },
    pools: {
      effectFailed: /* @__PURE__ */ __name((name, reason) => `Effect ${name}: the app wouldn't switch it on or off (${reason}), so this burst may not show, or may stay on until the pool comes round to it again. Check it carries a BS Object Id and is switched on in the scene at load.`, "effectFailed"),
      soundFailed: /* @__PURE__ */ __name((name, reason) => `Sound ${name}: the app wouldn't move the pooled source (${reason}), so this sound wasn't played. Check the source carries a BS Object Id, and the page's capabilities line for missing placement or sound members.`, "soundFailed")
    },
    comfort: {
      label: "Comfort settings",
      watcherFailed: /* @__PURE__ */ __name((reason) => `Comfort settings: one part of the world threw while taking a player's new choices (${reason}), so that part may still follow the old ones; the rest were told. Look for the watch callback that throws in the page's own code.`, "watcherFailed")
    },
    presence: {
      callbackTaken: /* @__PURE__ */ __name((callback) => `Zone reports: the callback "${callback}" is already reserved by another script. Choose a different callback name in the page and its graph.`, "callbackTaken"),
      recheckFailed: /* @__PURE__ */ __name((name, reason) => `Zone ${name}: the app wouldn't switch it off and on to find a player already standing in it (${reason}), so one standing there counts only once they step out and back in. Check the zone's BS Object Id, then rejoin.`, "recheckFailed")
    },
    roles: {
      // the app's own words when SDK Play mode refuses a role token, which the page reads to tell Play mode apart
      appPlayModeWords: "not available in this build",
      noToken: /* @__PURE__ */ __name((reason) => `Role: the app gave this page no role token (${reason}; a guest, SDK Play mode or a space still loading gets none), so this player isn't taken as the world's owner here. The owner's controls show in the published world, signed in to SideQuest.`, "noToken")
    },
    scores: {
      playMode: "Scores: SDK Play mode gives the page no role token, so runs and saves aren't sent to the world's server here; the game plays on. Publish the world to try them.",
      noToken: /* @__PURE__ */ __name((reason) => `Scores: the app gave this page no role token (${reason}; a guest or a space still loading gets none), so the world's server can't tell who this player is and keeps nothing for them. Sign in to SideQuest, or try again once the space has loaded.`, "noToken"),
      unreachable: /* @__PURE__ */ __name((url, reason) => `Scores: could not reach the world's server at ${url} (${reason}; no connection, the server asleep or down, or its allowed address not this world's). Try again in a moment; if it stays, check the server is running and its WORLD_ORIGIN.`, "unreachable"),
      noAnswerWithin: /* @__PURE__ */ __name((seconds) => `no answer within ${seconds} s`, "noAnswerWithin"),
      refused: /* @__PURE__ */ __name((code, detail, reason) => `Scores: the world's server turned the request down (${code}): ${detail}${reason ? ` Reason: ${reason}.` : ""}`, "refused"),
      serverError: /* @__PURE__ */ __name((status) => `Scores: the world's server answered HTTP ${status} without saying why (a crash or a proxy in front of it). Try again in a moment; if it stays, read the server's log.`, "serverError"),
      unreadableAnswer: /* @__PURE__ */ __name((path) => `Scores: the world's server answered ${path} in a shape this page can't read (a server and page from different kit versions). Deploy the server from the kit tag the page pins.`, "unreadableAnswer"),
      unreadableSave: /* @__PURE__ */ __name((slot) => `Scores: the save in "${slot}" is no longer valid JSON, so it loads as empty; the next save replaces it.`, "unreadableSave"),
      unsavable: /* @__PURE__ */ __name((slot) => `Scores: the data for save slot "${slot}" has no JSON form (undefined, a function or a symbol), so nothing is sent; save an object, array, string, number or boolean.`, "unsavable"),
      savingCrashed: /* @__PURE__ */ __name((reason) => `Scores: a save failed on an error in the page (${reason}); later saves still go up. The error follows this line.`, "savingCrashed"),
      saveFailed: "Your progress wasn't saved just now. It goes up again with the next save, so keep playing.",
      saveBeforeLoad: "Your saved progress hasn't loaded yet, so nothing is saved over it. If this stays, rejoin the world to try loading it again.",
      saveBehind: "There is newer saved progress than this, from another device or tab or put back by the world's owner, so this isn't saved. Rejoin to carry on from the newer one.",
      saveOffInPlayMode: "Saving is off in Play mode; publish the world to keep progress.",
      saveRefused: "The world didn't accept that progress, so your last save stands. Rejoin to carry on from it."
    },
    room: {
      hostRuns: /* @__PURE__ */ __name((who, uid) => `Host: ${who} (${uid}) runs the game`, "hostRuns"),
      thisPlayer: "this player",
      hostSilent: /* @__PURE__ */ __name((name, seconds) => `Host: nothing heard from ${name} for ${seconds} s (a stalled page or a headset taken off); this player takes over running the game.`, "hostSilent"),
      leftBehind: /* @__PURE__ */ __name((name, uid) => `Room: nobody here is running the game ${name} (${uid}) last ran, and it has gone quiet (a crash or a closed app leaves it behind), so this player starts a fresh game.`, "leftBehind"),
      neverRun: "Room: nobody else is here and no host has stamped this room yet, so this player starts a fresh game.",
      resetLeftToNewer: "Room: this page can't follow the room's build, so it leaves the game as it stands for a page that can rather than starting a fresh one.",
      claimLost: /* @__PURE__ */ __name((name, uid) => `Host: ${name} (${uid}) ran the game too (a split connection healing, or a stall long enough to be taken over from) and holds the last claim, so this player hands over and follows their game.`, "claimLost"),
      splitEnded: /* @__PURE__ */ __name((name, uid) => `Host: this player and ${name} (${uid}) have both been running the game (a connection that hung long enough to be taken over from), so this player stops and follows theirs. What this page's game did meanwhile may be lost.`, "splitEnded"),
      noHost: "no host",
      objectUnowned: /* @__PURE__ */ __name((name, seconds) => `Host: nothing heard from ${name} for ${seconds} s (a stalled page or a headset taken off), so this player asks for the host object.`, "objectUnowned"),
      claimRefused: /* @__PURE__ */ __name((name, uid) => `Host: a claim naming ${name} (${uid}) was refused while this player runs the game; a cheat or a broken page is the likely cause. This player writes its own uid back; rejoin if the page keeps claiming.`, "claimRefused"),
      handoverMissed: /* @__PURE__ */ __name((reason) => `Host: could not send the handover (${reason}; a lost connection or a closing page). The current host keeps running; rejoin if the room stops responding.`, "handoverMissed"),
      newerBuildHosts: /* @__PURE__ */ __name((name, uid) => `Host: ${name} (${uid}) is on a newer build of this world and has caught up with the game, so they run it and this player follows.`, "newerBuildHosts")
    },
    updates: {
      kitCredit: /* @__PURE__ */ __name((version, link) => `/*! Built with AltspaceVR-Kit v${version} - ${link} */`, "kitCredit"),
      sdkLine: /* @__PURE__ */ __name((sdkPackage, version) => `/*! Built against ${sdkPackage} ${version} */`, "sdkLine"),
      compatible: /* @__PURE__ */ __name((buildId) => `Update: this world was updated (build ${buildId}) and the room can carry on with it, so this page plays on. A page never reloads itself, as the app would reload the whole space; rejoin the world to pick the update up.`, "compatible"),
      incompatible: /* @__PURE__ */ __name((buildId) => `Update: this world was updated (build ${buildId}) in a way this page's build can't follow (shared state or rules changed), so it only watches. Rejoin the world to keep playing.`, "incompatible"),
      noBanner: /* @__PURE__ */ __name((url) => `Update check: the first line of ${url} carries no build stamp, so this page can't tell when the world is updated. Build the world with a build script that writes the kit's build banner.`, "noBanner"),
      unstreamed: "Update check: this app hands the page the live script without a readable body, so the page can't read its build stamp and never learns of an update, as a newer player's announcement alone proves nothing. Rejoin the world to pick an update up.",
      storedNewer: /* @__PURE__ */ __name((stored, mine) => `Update: this world's stored game was written by a newer build (compatibility ${stored}, this page has ${mine}), so this page only watches. Rejoin the world to keep playing.`, "storedNewer"),
      checkFailed: /* @__PURE__ */ __name((url, reason) => `Update check: could not read ${url} (${reason}); this page carries on and tries again at the next check.`, "checkFailed")
    },
    versions: {
      notLines: /* @__PURE__ */ __name((version) => `Version board: the notes for ${version} aren't a list of one-line texts (a patch's line written as a list, or a line break inside a note). Write each note as one line, and a patch's as a single text, then build again.`, "notLines"),
      noNotes: /* @__PURE__ */ __name((version) => `Version board: there are no notes for ${version}, so its board would show the version alone. Add an entry for its minor to the world's notes file (what players see or can do since the last one, in their words), then build again.`, "noNotes"),
      tooManyNotes: /* @__PURE__ */ __name((version, lines, fit) => `Version board: ${version} has ${lines} notes and its board holds ${fit}. Keep the ones players notice most, then build again.`, "tooManyNotes"),
      noteTooLong: /* @__PURE__ */ __name((line, fit) => `Version board: the note "${line}" runs past the ${fit} characters a board line holds. Say it shorter, then build again.`, "noteTooLong")
    },
    owned: {
      watchOnly: /* @__PURE__ */ __name((feature, path) => `${feature}: this page only watches, as it can't follow the room's build, so it leaves "${path}" to the room's host. Rejoin the world to play.`, "watchOnly"),
      restored: /* @__PURE__ */ __name((feature, path) => `${feature}: "${path}" was changed by someone other than the host (a broken or modified page, or a second host as a split connection heals), so the host writes its own value back. During a host dispute it writes each key back at most once a second; rejoin if the game stays out of sync.`, "restored")
    },
    ui: {
      radialFull: /* @__PURE__ */ __name((label, taken, slots) => `Radial menu: no slot left for "${label}"; the app gives a world ${slots} and ${taken.map((name) => `"${name}"`).join(" and ")} hold them. Move one of these jobs onto a panel's button, as players can hide radial buttons anyway.`, "radialFull"),
      radialFailed: /* @__PURE__ */ __name((label, reason) => `Radial menu: the app turned down the "${label}" button (${reason}), so the radial menu may not show it as the page asks. Check the page's capabilities line for a missing world-option or object API, and Player.log for the app's own error.`, "radialFailed"),
      fitStepTooSmall: /* @__PURE__ */ __name((step) => `Theme: fit.step is ${step}, so a board that doesn't fit would never shrink its text to the readable size. Set fit.step to a share of full size of at least 0.01, such as the default 0.1.`, "fitStepTooSmall"),
      notRemembered: /* @__PURE__ */ __name((label, reason) => `${label}: this device won't keep the setting (${reason}), so it starts from its default on each visit.`, "notRemembered"),
      titleTooWide: /* @__PURE__ */ __name((title, width) => `Offer card: the title "${title}" runs past the ${width} px a card's title row holds and would be cut short. Say it in fewer or shorter words.`, "titleTooWide"),
      wordTooWide: /* @__PURE__ */ __name((word, words, width) => `Offer card: "${word}" in "${words}" is wider than the card's ${width} px and can't wrap. Use a shorter word.`, "wordTooWide"),
      wordsTooTall: /* @__PURE__ */ __name((title, rows, limit) => `Offer card: "${title}"'s line and notes wrap to ${rows} rows, past the ${limit} its menu's panel holds, so the last would hang below the panel. Shorten them, or raise the theme's sizes.offerWordRows together with the menu panel's height.`, "wordsTooTall")
    },
    capabilities: {
      line: /* @__PURE__ */ __name((present, missing) => `[capabilities] present: ${present.join(", ") || "none"}; missing: ${missing.join(", ") || "none"}`, "line"),
      missing: /* @__PURE__ */ __name((capability, members, without) => `[capabilities] ${capability}: this app's page API has no ${members.join(", ")}, so ${without} An app or SDK update changed it; check the world's SDK watch report.`, "missing"),
      // what a player loses, or what the page does instead, when the app lacks a capability
      without: {
        vectors: "nothing the page places, turns or colours can be built, and the page stops.",
        roomEvents: "the page hears nothing from the room: no joins, no shared state, no messages.",
        sceneObjects: "the page finds none of the world's objects, so nothing in the scene moves or changes.",
        objectPaths: "the page can't find an object by its place in the hierarchy, so objects sharing a name can't be told apart.",
        spaceState: "shared state stays on each player's own screen and nothing is kept for a joiner.",
        spaceStateListing: "a page can't read all shared keys at once or clear one, so claims and queues built on them stay off; update the app.",
        userState: "the page can't publish or read players' own values, so no dealer can seal a hand to anyone.",
        oneShots: "players' presses never reach the host, so only the host's own presses act.",
        roleToken: "nobody is taken as the world's owner, so owner controls stay hidden.",
        roomInfo: "the page can't tell which room this is or who runs it, so objects shown only to some players or rooms stay hidden.",
        teleport: "the page can't move a player, so a player stays where they stand.",
        spawnPoint: "the page can't move the spawn point, so arrivals land where the world's altvr.app settings put them.",
        graphMessages: "the page can't hand work to the scene's graphs, so it does that work itself, call by call.",
        toasts: "the page's notices (a player arriving) go through the scene's toast graph, or don't show where the world has none.",
        xpGrants: "the world's XP rewards are never sent, so players earn no XP here.",
        xpStatus: "the page can't read what a player can still earn, so no reward reads as earnable, while grants still go out.",
        inputNames: "the page can't read the app's numbers for those keys, buttons or hands, so control bindings that name them do nothing and a rider steers with the rest.",
        inputBlocking: "the page blocks only the controls it can, so a rider's stick, buttons, stick clicks or trigger may also do the app's own moving, turning, running, jumping, teleporting, recentring or grappling.",
        objectPlacement: "the page can't move, turn, show or hide anything in the scene.",
        grabRelease: "the page can't make a player let go of a held object, so someone who grabs a mount's steering wheel without riding it keeps hold of their own copy; it still steers nothing.",
        clickTargets: "the page can't move an object onto the UI layer or give it a collider, so an object it makes clickable takes no click.",
        syncedOwnership: "the page can't tell whether this player owns a synced object, so work it leaves to the object's owner never runs.",
        objectComponents: "the page can't reach sounds and bodies or add its own parts, so they stay silent or missing.",
        lights: "scene lights keep their built colour and brightness, so a player's light settings don't change them.",
        objectEvents: "zones, clicks and world options never reach the page.",
        componentLookup: "colour tints and animation controls are skipped, and particle effects switch off at once instead of dying down.",
        screenTransforms: "page-drawn screens cannot map world clicks to their controls.",
        rendererColours: "colour tints are skipped.",
        particleStops: "particle effects switch off at once instead of dying down.",
        animatorBools: "animations keep their default controller state; update the app to enable page-controlled transitions.",
        animatorFades: "animations can't be crossfaded to a shared moment, so page-driven characters stay in their default state; update the app.",
        sounds: "no sound the page plays is heard.",
        audioStreams: "streamed music controls are unavailable; update the app and rejoin.",
        playerPhysics: "areas that change how a player moves (ice, mud) feel like ordinary ground.",
        bodies: "a moving body set going by the page doesn't keep its place.",
        headAttachments: "notices pinned to a player's view don't show.",
        headWear: "things a player puts on their head (headphones, hats) stay in the hand.",
        sceneSettings: "the world can't change what a player hears or may do, such as how far voices carry.",
        billboards: "a menu that orbits its spot doesn't turn to face a viewer.",
        worldOptions: "the radial menu's options don't show.",
        panels: "boards and menus don't show.",
        panelWidgets: "panel words, buttons, toggles, sliders, bars or cards don't show."
      }
    },
    snapshots: {
      updateMissed: /* @__PURE__ */ __name((reason) => `Snapshot: the other players missed one update (${reason}); the next one carries it all.`, "updateMissed"),
      tooLarge: /* @__PURE__ */ __name((bytes, limit) => `Snapshot: an update of ${bytes} bytes is over the app's ${limit}-byte limit for one message, so it was kept back and the other players' copies stop following the host. Split the world's snapshot into parts that each fit, or send less in it.`, "tooLarge"),
      unreadable: /* @__PURE__ */ __name((field) => `Snapshot: the host packed a "${field}" its readers reject, so every other player's copy stops at the last good snapshot. Find what puts a value of the wrong kind in "${field}" (a NaN, a negative count, text outside its list) and fix it at its source.`, "unreadable"),
      beatMissed: /* @__PURE__ */ __name((reason) => `Snapshot: the other players missed one heartbeat from the host (${reason}); the next one follows shortly.`, "beatMissed")
    },
    sessions: {
      tooLarge: /* @__PURE__ */ __name((kind, bytes, limit) => `Session: a ${kind} message of ${bytes} bytes is over the app's ${limit}-byte limit for one message, so it was kept back and the watching pages will ask again. Keep the game's inputs small (a number or a short list).`, "tooLarge"),
      sendMissed: /* @__PURE__ */ __name((reason) => `Session: a message to the watching pages didn't go out (${reason}); they notice the gap and ask for what they missed.`, "sendMissed"),
      tooLate: /* @__PURE__ */ __name((session) => `Session ${session}: an input arrived for a tick older than any state this page kept, so it asks the player's page for a snapshot.`, "tooLate"),
      diverged: /* @__PURE__ */ __name((session, tick) => `Session ${session}: this page's copy differs from the player's at tick ${tick} (a game step that isn't deterministic, or a lost input), so it asks for a snapshot. If this repeats, run the game's determinism test.`, "diverged"),
      farBehind: /* @__PURE__ */ __name((session, ticks) => `Session ${session}: this page is ${ticks} ticks behind the player (a stalled page or a slow device), so it asks for a snapshot rather than replaying them all.`, "farBehind"),
      snapshotUnreadable: /* @__PURE__ */ __name((session) => `Session ${session}: the player's snapshot didn't load (a page on another build of the game), so this page keeps its own copy and asks again.`, "snapshotUnreadable"),
      snapshotTooLarge: /* @__PURE__ */ __name((session, parts, most) => `Session ${session}: the game's saved state needs ${parts} one-shot parts, over the ${most} a snapshot may take, so pages joining late can't load it. Keep the game's save small (whole numbers in a flat list).`, "snapshotTooLarge")
    },
    stations: {
      turnedDown: /* @__PURE__ */ __name((want, station, name) => `Station ${station}: the host turned down ${name}'s ${want} (the machine is busy, the player holds another one, or the request names a run that has moved on).`, "turnedDown"),
      freed: /* @__PURE__ */ __name((station, name) => `Station ${station}: the host frees the machine ${name === "" ? "" : `${name} held `}(game over long enough, the player gone, silent or idle).`, "freed"),
      submitted: /* @__PURE__ */ __name((station, run) => `Station ${station}: run ${run} is over and goes to the world's score server, which replays it to count the score.`, "submitted"),
      capped: /* @__PURE__ */ __name((station, run, ticks) => `Station ${station}: run ${run} reached the game's cap of ${ticks} ticks, so it ends where it stands and scores what it has, as the score server's replay does.`, "capped"),
      holdsAnother: /* @__PURE__ */ __name((station, held) => `Station ${station}: this player already holds machine ${held}, and the host serves one machine a player, so the claim wasn't sent. Leave that machine first.`, "holdsAnother"),
      inUse: /* @__PURE__ */ __name((station) => `Station ${station}: the machine is in use, so the claim wasn't sent. Claim it once it is free; its own player starts over with again().`, "inUse"),
      unannounced: /* @__PURE__ */ __name((station, code) => `Station ${station}: the host's word on the machine's run didn't go out (${code}), so pages that missed it wait for the next, a few seconds on.`, "unannounced"),
      unscored: /* @__PURE__ */ __name((reason) => `Station: the world's score server didn't start a run (${reason}), so this one plays from a seed of the page's own and isn't sent for the board.`, "unscored")
    },
    tables: {
      atTable: /* @__PURE__ */ __name((name, table) => `${name} at table ${table + 1}`, "atTable"),
      turnedDown: /* @__PURE__ */ __name((want, table, name) => `Table ${table + 1}: the host turned down ${name}'s ${want} (the seat is taken, the player already sits here, it isn't their turn, or the action names a move that has passed).`, "turnedDown"),
      timeUp: /* @__PURE__ */ __name((table, name, seconds) => `Table ${table + 1}: ${name}'s turn ran past ${seconds} s, so the table acts for them and passes the turn on.`, "timeUp"),
      stoodUp: /* @__PURE__ */ __name((table, name, turns) => `Table ${table + 1}: ${name} let ${turns} turns in a row run out (a stalled page, a headset taken off or a player who walked away), so the host stands them up and the table plays on. They can sit again.`, "stoodUp"),
      left: /* @__PURE__ */ __name((table, name) => `Table ${table + 1}: ${name} left the world, so the host frees their seat and the table plays on.`, "left")
    },
    sealed: {
      storedKeysUnreadable: /* @__PURE__ */ __name((reason) => `Sealed seats: this device's saved sealing keys don't load (${reason}), so the page makes new ones; anything sealed to the old ones can't be opened here, and the dealer has to deal this seat again.`, "storedKeysUnreadable"),
      notPublished: /* @__PURE__ */ __name((reason) => `Sealed seats: the app didn't publish this page's sealing key (${reason}; SDK Play mode without local multiplayer has no user state), so no dealer can seal a hand to this player. Rejoin, or test with local multiplayer.`, "notPublished")
    },
    words: {
      missingRow: /* @__PURE__ */ __name((key, language) => `Words: no row "${key}" in ${language} or the fallback language, so the key shows as it is. Add the row to every language's file; the world's test runs catalogProblems to catch it.`, "missingRow"),
      missingValue: /* @__PURE__ */ __name((key, name) => `Words: the row "${key}" has a {${name}} the page didn't fill, so it shows as it is. Pass ${name} with the row.`, "missingValue"),
      noFallback: /* @__PURE__ */ __name((fallback) => `Words: the catalog has no file for the fallback language "${fallback}", which every other language is checked against. Add it, or name a language the catalog has.`, "noFallback"),
      notALanguage: /* @__PURE__ */ __name((language) => `Words: "${language}" isn't a language tag (such as en, sv or pt-BR), so no player's language can match it. Rename its file to the tag.`, "notALanguage"),
      keyMissing: /* @__PURE__ */ __name((language, key) => `Words: ${language} has no row "${key}", so its players read the fallback language there. Translate it.`, "keyMissing"),
      keyExtra: /* @__PURE__ */ __name((language, key, fallback) => `Words: ${language} has a row "${key}" that ${fallback} lacks (a renamed or removed key), so nothing says it. Rename or remove it.`, "keyExtra"),
      placeholdersDiffer: /* @__PURE__ */ __name((language, key, expected, found) => `Words: ${language}'s "${key}" fills {${found.join("}, {")}} where the fallback fills {${expected.join("}, {")}}, so a value would go missing or show as braces. Use the same names.`, "placeholdersDiffer"),
      formsMissing: /* @__PURE__ */ __name((language, key, forms) => `Words: ${language}'s "${key}" counts things but lacks the ${forms.join(", ")} form${forms.length === 1 ? "" : "s"} the language needs, so those counts read the other form. Add them.`, "formsMissing")
    },
    controls: {
      unknownName: /* @__PURE__ */ __name((kind, name) => `Controls: the app has no ${kind} named "${name}", so that binding does nothing. Check the spelling against BS.KeyCode, BS.ButtonType and BS.HandSide on the SDK's enums page.`, "unknownName"),
      appDesktopKeys: {
        M: "mute",
        F: "free fall, for players who turned its shortcut on",
        J: "swaying the hips",
        L: "swaying the hips",
        W: "walk",
        A: "walk",
        S: "walk",
        D: "walk",
        LeftShift: "run",
        RightShift: "run",
        Space: "jump",
        C: "crouch",
        X: "stand back up",
        Tab: "teleport",
        E: "pick up and put down",
        G: "grab with the left hand",
        H: "grab with the right hand",
        R: "raise the left hand",
        T: "raise the right hand",
        Q: "a held object's left primary button",
        Z: "a held object's left secondary button",
        Alpha1: "the left trigger",
        Alpha3: "the right trigger"
      },
      appKeys: /* @__PURE__ */ __name((found) => `Controls: ${found.map(({ key, binding, appUse }) => `"${key}" (bound to ${binding}) is the app's own desktop key for ${appUse}`).join("; ")}, so pressing it would also do that in the app, and nothing was wired. W, A, S and D drive a ride on desktop once the page blocks the app's left stick (wireMounts does while riding, or pass leftStickBlocked); for anything else pick a key that isn't one of the app's, and press it in the app in an empty world first to see that nothing happens. The app's desktop keys: https://github.com/SideQuestVR/BanterSDK/blob/main/Docs/getting-started/testing-in-play-mode.md`, "appKeys")
    },
    mounts: {
      turnedDown: /* @__PURE__ */ __name((want, mount, name) => `Mount ${mount}: the host turned down ${name}'s ${want} (someone else rides it, the player rides another one, or the request names a ride that has moved on).`, "turnedDown"),
      taken: /* @__PURE__ */ __name((mount, name) => `Mount ${mount}: ${name} is riding it, so this page didn't ask for it. Try again once they get off.`, "taken"),
      ridesAnother: /* @__PURE__ */ __name((mount, riding) => `Mount ${mount}: this player already rides mount ${riding}, and a player rides one mount at a time. Get off that one first.`, "ridesAnother"),
      released: /* @__PURE__ */ __name((mount, name) => `Mount ${mount}: the host frees it from ${name} (they left the world, or their page sent nothing for a while), so anyone can ride it.`, "released"),
      notAsked: /* @__PURE__ */ __name((mount) => `Mount ${mount}: the room shows this player riding it from before this page loaded (a reload mid-ride), so the page stands them up and lets it go; ride it again to get back on.`, "notAsked"),
      movedOff: /* @__PURE__ */ __name((mount) => `Mount ${mount}: the player was teleported (a portal, a respawn or the seat's own exit), so they are off it and it is free again.`, "movedOff"),
      leftSeat: /* @__PURE__ */ __name((mount) => `Mount ${mount}: its graph says the rider left the seat (they jumped off, or the seat stood them up), so they are off it, the app's controls are theirs again and it is free.`, "leftSeat"),
      oneScheme: /* @__PURE__ */ __name((count) => `Mounts: scheme is a list of ${count}, and one wireMounts takes one control scheme, as the controls it blocks and the keys it reads are that scheme's. Give mounts steered another way their own wireMounts (its own path, tag, graphs and bodies) with that scheme.`, "oneScheme"),
      bodiesPerGraph: /* @__PURE__ */ __name((bodies, graphs) => `Mounts: bodies holds ${bodies} objects for ${graphs} graphs, and each mount needs its body (the root carrying its drive graph, whose Send Page Message tells the page the rider left) in the order of graphs. Find each with scene.Find or lookUp before wiring.`, "bodiesPerGraph"),
      badSendsPerSecond: /* @__PURE__ */ __name((value) => `Mounts: sendsPerSecond is ${value}, and it must be a positive finite number of intent sends a second. Leave it out for the default of 10, or pass something like 10.`, "badSendsPerSecond"),
      notYours: /* @__PURE__ */ __name((mount) => `Mount ${mount}: the world lets only certain players ride it (its mayRide option, such as whoever spawned it), and this player isn't one, so the page didn't ask. Ride a mount of your own.`, "notYours"),
      neverLetOn: /* @__PURE__ */ __name((mount) => `Mount ${mount}: the host never let this player on (the world's mayRide may not let them ride it, or the host had not yet heard who spawned it), so the page stopped asking. Ride it again to retry.`, "neverLetOn"),
      resetting: /* @__PURE__ */ __name((mount) => `Mount ${mount}: the world is resetting its visit, so no ride starts until every mount is free and home; ride it once the reset ends.`, "resetting"),
      notTheirs: /* @__PURE__ */ __name((mount, name) => `Mount ${mount}: the host turned down ${name}'s ride, as the world's mayRide option doesn't let them ride it (it may be someone else's).`, "notTheirs"),
      sentHome: /* @__PURE__ */ __name((mount, seconds) => `Mount ${mount}: nobody has ridden it for ${seconds} s, so its graph takes it back to its home marker.`, "sentHome"),
      newVisit: /* @__PURE__ */ __name((count) => `Mounts: a new visit began (the room was empty), so all ${count} go back to their home markers and nobody rides them.`, "newVisit"),
      resetUnwritten: /* @__PURE__ */ __name((unwritten) => `Mounts: the app turned down the free record of mount ${unwritten.join(", ")} twice during the new visit's reset, so shared state may still name the last rider and the mount may stay held until the next host's resend.`, "resetUnwritten"),
      resetHostless: /* @__PURE__ */ __name((seconds) => `Mounts: no host settled in the room within ${seconds} s of the new visit's reset (the election is still running, or no page may host), so no free record was written and shared state may still name the last rider until a host frees it.`, "resetHostless")
    },
    wheels: {
      badShape: /* @__PURE__ */ __name((problems) => `Steering wheels: the shape can't map a wheel's angle to steering, so nothing was wired. ${problems.join(" ")}`, "badShape"),
      badRange: /* @__PURE__ */ __name((value) => `rangeDegrees is ${value}; it must be above 0 and under 180, the hinge's limit each way (135 for a wheel that turns three eighths of a turn each way).`, "badRange"),
      badDeadZone: /* @__PURE__ */ __name((value) => `deadZoneDegrees is ${value}; it must be 0 or more and less than rangeDegrees (5 keeps a resting hand from steering).`, "badDeadZone"),
      badSteps: /* @__PURE__ */ __name((value) => `stepsPerUnit is ${value}; it must be a whole number above 0 (10, as the control schemes use, sends steering in tenths).`, "badSteps"),
      notRider: /* @__PURE__ */ __name((mount) => `Mount ${mount}: this player grabbed its steering wheel without riding it, so the page let go of it. Ride the mount first, then take the wheel.`, "notRider")
    },
    environments: {
      badLabel: /* @__PURE__ */ __name((preset, field) => `${preset}: ${field} must be a non-empty name. Give it a name chosen by the world, or omit it for no ${field}.`, "badLabel"),
      listenerFailed: /* @__PURE__ */ __name((reason) => `Environment: a subscriber could not apply the current season or weather (${reason}). The look still changes; check the world's subscription callback and resubscribe to apply the current state again.`, "listenerFailed"),
      effectFailed: /* @__PURE__ */ __name((effect, reason) => `Environment: the world's onEffect threw on "${effect}" (${reason}). The effect still plays in the scene; check that callback.`, "effectFailed"),
      badLooks: /* @__PURE__ */ __name((problems) => `Environment: the options can't be shown by the graph, so nothing was wired. ${problems.join(" ")}`, "badLooks"),
      badNumber: /* @__PURE__ */ __name((where, field, value) => `${where}: ${field} is ${JSON.stringify(value)}, which isn't a finite number (a rotation is three of them).`, "badNumber"),
      badColour: /* @__PURE__ */ __name((where, field, value) => `${where}: ${field} is ${JSON.stringify(value)}, which isn't a colour; write it as "#rrggbb" or "#rrggbbaa".`, "badColour"),
      badShaderName: /* @__PURE__ */ __name((where, name) => `${where}: "${name}" isn't a shader property name (letters, digits and _, not starting with a digit), so no graph could set it.`, "badShaderName"),
      badSwitch: /* @__PURE__ */ __name((where, name, value) => `${where}: particles "${name}" is ${JSON.stringify(value)}; give true to play it or false to stop it.`, "badSwitch"),
      badFade: /* @__PURE__ */ __name((where, value) => `${where}: fadeSeconds is ${JSON.stringify(value)}; give 0 or more seconds.`, "badFade"),
      unknownName: /* @__PURE__ */ __name((where, what, name, known) => `${where}: no ${what} named "${name}" (the world has ${known.length > 0 ? known.join(", ") : "none"}). Add it to the options' list in the graph's order, or fix the name.`, "unknownName"),
      notInBase: /* @__PURE__ */ __name((preset, channel) => `${preset}: sets ${channel}, which the base look doesn't, so a page wouldn't know what to fade it back to. Give it a starting value in base.`, "notInBase"),
      noPresets: "Environment: there are no presets, so there is nothing to switch to. Add at least one under presets.",
      badHours: /* @__PURE__ */ __name((where, hours) => `${where}: hours ${JSON.stringify(hours)} must be two "HH:MM" times from 00:00 to 24:00.`, "badHours"),
      emptyHours: /* @__PURE__ */ __name((where, hours) => `${where}: hours ${JSON.stringify(hours)} start and end at the same minute, so the entry never holds. Leave hours out for the whole day.`, "emptyHours"),
      badDays: /* @__PURE__ */ __name((where, days) => `${where}: days ${JSON.stringify(days)} must be two "MM-DD" dates of the year.`, "badDays"),
      openEntry: /* @__PURE__ */ __name((where) => `${where}: has neither hours nor days, so it would hold at every moment and hide every entry after it. Use otherwise for that.`, "openEntry"),
      refusals: {
        unknownPreset: "the preset isn't one this build knows",
        unknownEffect: "the effect isn't one this build knows",
        showing: "the room already shows that preset",
        notAllowed: "the player isn't the world's owner, a named switcher or one the owner granted",
        ownerOnly: "only the world's owner may change who switches",
        noGrants: "the world doesn't let its owner grant switching in play (switchers.ownerGrants)",
        tooMany: "the owner has already granted the most players a record holds",
        stale: "the request names a change the room has moved past (another switch landed first)"
      },
      turnedDown: /* @__PURE__ */ __name((want, name, reason) => `Environment: the host turned down ${name}'s ${want}, as ${reason}.`, "turnedDown"),
      unknownPreset: /* @__PURE__ */ __name((preset, known) => `Environment: there is no preset "${preset}", so nothing was sent. The world has ${known.join(", ")}.`, "unknownPreset"),
      unknownEffect: /* @__PURE__ */ __name((effect, known) => `Environment: there is no effect "${effect}", so nothing was sent. The world has ${known.length > 0 ? known.join(", ") : "none"}.`, "unknownEffect"),
      showing: /* @__PURE__ */ __name((preset) => `Environment: the room already shows ${preset}, so there is nothing to switch.`, "showing"),
      notAllowed: "Environment: this player may not switch the look, so nothing was sent. The world's owner can switch it, and can let others in the world's switchers options or, where the world allows it, grant them in play.",
      ownerOnly: "Environment: only the world's owner may change who switches the look, and the app doesn't report this player as the owner (SDK Play mode never does). Ask the owner, in the published world.",
      noGrants: "Environment: this world doesn't let its owner grant switching in play. Set switchers.ownerGrants in the world's environment options, or name the players in switchers.uids.",
      scheduled: /* @__PURE__ */ __name((preset) => `Environment: the schedule has reached ${preset}, so the host switches the room to it until the next boundary.`, "scheduled"),
      newsMissed: /* @__PURE__ */ __name((reason) => `Environment: the other players missed an effect or a change to who may switch (${reason}). A missed effect is gone; a missed grant or revoke still holds while this host runs the room, but a page that missed it hosts next with no granted switchers, and the owner grants them again.`, "newsMissed")
    },
    areaTravel: {
      badOptions: /* @__PURE__ */ __name((problems) => `Area travel: the options have ${problems.length === 1 ? "a problem" : `${problems.length} problems`}, so nothing was wired: ${problems.join(" ")}`, "badOptions"),
      problems: {
        noPath: "path is empty; name the space-state key the room's current area is kept under.",
        noTag: "tag is empty; name the one-shot tag the host's decisions travel under.",
        noAreas: "areas is empty; name each area with its arrival point, yaw and presence zone.",
        unknownInitial: /* @__PURE__ */ __name((initial, areas) => `initial is "${initial}", which isn't one of the areas (${areas.join(", ")}); name the area whose arrival the world's spawn matches.`, "unknownInitial"),
        badArrival: /* @__PURE__ */ __name((area) => `${area}'s arrival point or yaw isn't a finite number; give its point in metres and its yaw in degrees.`, "badArrival"),
        noZone: /* @__PURE__ */ __name((area) => `${area} has no presence zone; find the trigger zone covering it in the scene and pass it as zone.`, "noZone"),
        badSettle: /* @__PURE__ */ __name((value) => `settleMs is ${String(value)}, and it must be a finite number of milliseconds, 0 or more; leave it out for the room's own settle time.`, "badSettle")
      },
      cannotMove: /* @__PURE__ */ __name((members) => `Area travel: this app's page API has no ${members.join(", ")}, so the page neither moves the spawn point nor carries this player between areas; players walk or respawn on their own. An app or SDK update changed it; check the world's SDK watch report.`, "cannotMove"),
      spawnFailed: /* @__PURE__ */ __name((area, reason) => `Area travel: the spawn point didn't move to ${area} (${reason}), so a respawn lands at the last arrival point that took. Rejoin; if it stays, read the app's log for the error.`, "spawnFailed"),
      moveFailed: /* @__PURE__ */ __name((area, reason) => `Area travel: carrying this player to ${area} failed (${reason}), so they stay where they stand. Press Respawn to land at ${area}'s arrival point, or rejoin the world; if it keeps failing, turn on "Scripts may move players" in the world's altvr.app settings.`, "moveFailed"),
      newsMissed: /* @__PURE__ */ __name((area, reason) => `Area travel: the other players didn't hear the move to ${area} (${reason}), so players standing elsewhere aren't carried there; their spawn point still follows the record. Decide again to resend it.`, "newsMissed")
    },
    hostedRecords: {
      turnedDown: /* @__PURE__ */ __name((feature, name, request) => `${feature}: the host turned down ${name}'s request ${request}, as it came too late, was already served or isn't allowed now.`, "turnedDown")
    },
    rounds: {
      badOptions: /* @__PURE__ */ __name((problems) => `Rounds: the options have a problem, so nothing was wired: ${problems.join(" ")}`, "badOptions"),
      problems: {
        noRoles: "roles is empty; name at least one role or team.",
        badPlayers: /* @__PURE__ */ __name((least, most, owner) => `minPlayers is ${least}, maxPlayers ${most} and ownerMinPlayers ${owner}; each must be a whole number of 1 or more, and minPlayers no more than maxPlayers.`, "badPlayers"),
        badCount: /* @__PURE__ */ __name((playing) => `a role's count with ${playing} playing isn't a whole number of 0 or more; round it in its function.`, "badCount"),
        tooManyRoles: /* @__PURE__ */ __name((dealt, playing) => `the counts deal ${dealt} roles when ${playing} play; raise minPlayers or lower a count.`, "tooManyRoles"),
        tooFewRoles: /* @__PURE__ */ __name((dealt, playing) => `the counts deal only ${dealt} roles when ${playing} play; leave the count out of the role that takes everyone left.`, "tooFewRoles")
      },
      underWay: "A round is under way. You can join now and play in the next one.",
      ownerUnknown: /* @__PURE__ */ __name((needed) => `The app hasn't said yet whether you own this world, and only its owner may start with fewer than ${needed}. Try again in a moment, or ask more players to join.`, "ownerUnknown"),
      tooFew: /* @__PURE__ */ __name((ready, needed) => `${ready} ready, and the round needs ${needed}. Ask more players to join; a party counts as one.`, "tooFew")
    },
    hostNotices: {
      answerUnheard: /* @__PURE__ */ __name((reason) => `Notices to the host: a player's page missed the word that theirs arrived (${reason}). It sends the same one again, which counts once.`, "answerUnheard")
    },
    followers: {
      notHost: /* @__PURE__ */ __name((name) => `Followers: "${name}" got an order from a page that doesn't run the room, so it wasn't sent. Give orders only where room.isHost() is true.`, "notHost"),
      badPlace: /* @__PURE__ */ __name((name) => `Followers: "${name}" was sent to a place that isn't a whole number from 0, so it wasn't sent. Places are counted in the order of its Places variable in the scene.`, "badPlace")
    },
    holdActions: {
      graphUnreached: /* @__PURE__ */ __name((graph, reason) => `Hold actions: a message to the "${graph}" graph didn't go out (${reason}), so the bar may not follow. Check that the scene has the hold graph under that name, then rejoin.`, "graphUnreached"),
      workUnheard: /* @__PURE__ */ __name((reason) => `Hold actions: the other players missed one message about a hold (${reason}); the next follows within a second while it goes on.`, "workUnheard"),
      turnedDown: /* @__PURE__ */ __name((name, player) => `Hold actions: the host turned down ${player}'s "${name}", as it was no longer there to do or the hold was shorter than it takes.`, "turnedDown")
    },
    stopCounts: {
      unknownStep: /* @__PURE__ */ __name((name, step) => `Stop counts: "${name}" has no step "${step}", so it isn't counted. Name it in steps, spelled the same.`, "unknownStep")
    },
    items: {
      badRules: /* @__PURE__ */ __name((problems) => `Items: the item rules have a problem, so nothing was wired: ${problems.join(" ")}`, "badRules"),
      tooMuch: "The room can't keep track of more items. Use up or clear some and try again.",
      nearlyFull: /* @__PURE__ */ __name((bytes, limit) => `Items: what everyone holds takes ${bytes} of the ${limit} bytes one shared record can carry, and changes past that are refused. Clear what nobody needs, use shorter names, or add a chest's contents only when it is opened.`, "nearlyFull"),
      notKeptHere: "Only the page that runs the room changes items outside an action. Do it where room.isHost() is true.",
      listenerFailed: /* @__PURE__ */ __name((reason) => `Items: a listener given to subscribe or onAction threw an error (${reason}). The items are right, but what that listener shows may not be; fix it there.`, "listenerFailed"),
      startsTooLarge: /* @__PURE__ */ __name((bytes, limit) => `Items: starts takes ${bytes} bytes, over the ${limit} one shared record can carry, so nothing was wired. Start with less, and add a chest's contents when it is first opened.`, "startsTooLarge"),
      ownerUnknown: "The app hasn't said yet whether you own this world, and only its owner may do that. Try again in a moment.",
      notReady: "The app hasn't said who you are yet. Try again in a moment.",
      watchOnly: "This page is out of date and only watches the room. Reload it to join in.",
      keptOnServer: "The world's server keeps these items, so no page changes them outside an action. Give what the page did as an action the world's rules allow, and let only the owner do it where that is meant.",
      waitingForServer: "Your things haven't come from the server yet. Try again in a moment.",
      serverSilent: "The server didn't answer. What you have shows again once it does.",
      unanswered: "The room didn't answer, so nothing changed. Try again."
    },
    givingWay: {
      badTries: /* @__PURE__ */ __name((names) => `Giving way: ${names.join(", ")} needs a whole number of tries, 1 or more. Set tries to how often it must be tried before it opens.`, "badTries"),
      refusals: {
        notAllowed: "You can't do that here.",
        tooSoon: "Wait a moment before the next try.",
        resting: "It can't be closed again yet. Try in a moment.",
        alreadySo: "Someone got there first."
      }
    },
    delayedSwitches: {
      refusals: {
        notAllowed: "You can't use this switch.",
        resting: "It has just changed. Try again in a moment.",
        alreadySo: "It is already set to that."
      }
    },
    playerGroups: {
      settings: "the scene settings",
      respawn: "the respawn point",
      place: "the player's place",
      veil: "the veil",
      noSpots: /* @__PURE__ */ __name((groups) => `Player groups: ${groups.join(", ")} has no spots, so its players have nowhere to go. Give each group at least one spot with a point and a yaw.`, "noSpots"),
      inEarshot: /* @__PURE__ */ __name((first, second, gap, needed) => `Player groups: ${first} and ${second} are ${Math.round(gap)} m apart at their nearest spots, under the ${needed} m the world asks for, so their players may hear each other. Move one group farther off.`, "inEarshot"),
      stepFailed: /* @__PURE__ */ __name((group, what, reason) => `Player groups: ${what} didn't change on the way to ${group} (${reason}). Turn on "Scripts may move players" in the world's altvr.app settings if players stay where they are, and check that no setting is locked; rejoining tries again.`, "stepFailed")
    },
    areaScenery: {
      badAreas: /* @__PURE__ */ __name((problems) => `Area scenery: the areas have ${problems.length === 1 ? "a problem" : `${problems.length} problems`}, so nothing was wired: ${problems.join(" ")}`, "badAreas"),
      zoneInside: /* @__PURE__ */ __name((area) => `${area}'s zone sits inside scenery that gets switched off, so it could never report a player arriving; move the zone out of it in the scene.`, "zoneInside"),
      sceneryInside: /* @__PURE__ */ __name((area) => `${area}'s scenery sits inside another area's, so it would go off with that one; move them side by side in the scene.`, "sceneryInside"),
      switchFailed: /* @__PURE__ */ __name((area, on, reason) => `Area scenery: ${area} didn't switch ${on ? "on, so players who go there may see nothing" : "off, so it still costs frame time"} (${reason}). Check the BS Object Id on its scenery object; the next move between areas tries again.`, "switchFailed")
    },
    visibility: {
      badOptions: /* @__PURE__ */ __name((problems) => `Visibility: the rules have ${problems.length === 1 ? "a problem" : `${problems.length} problems`}, so nothing was wired: ${problems.join(" ")}`, "badOptions"),
      problems: {
        noRules: "rules is empty; list each object with who sees it and where.",
        noName: "a rule has no name; give each rule a name, which current() and warnings use.",
        sameName: /* @__PURE__ */ __name((name) => `two rules are named "${name}"; give each rule its own name.`, "sameName"),
        badWho: /* @__PURE__ */ __name((name, who) => `${name}'s who is ${who}; use "owner", "roomAdmins", "granted", "everyone" or { access: "<list>" } naming a list in the server's src/world/access.ts.`, "badWho"),
        badWhere: /* @__PURE__ */ __name((name, where) => `${name}'s where holds "${where}"; use "any", or "public", "private" and "event", alone or as a list.`, "badWhere"),
        noPlaces: /* @__PURE__ */ __name((name) => `${name}'s where is an empty list, so it would never show; list the instances it shows in, or use "any".`, "noPlaces"),
        oneTarget: /* @__PURE__ */ __name((name) => `${name} needs exactly one of object (a scene object or its hierarchy path) and apply (a function given true or false).`, "oneTarget"),
        emptyPath: /* @__PURE__ */ __name((name) => `${name}'s object is an empty path; give the object's full path, such as "Admin/Panel".`, "emptyPath"),
        badPlayMode: /* @__PURE__ */ __name((value) => `playMode is "${value}"; use "hidden" or "shown", or leave it out for "hidden".`, "badPlayMode")
      },
      missingObject: /* @__PURE__ */ __name((name, path) => `Visibility: no object at "${path}" for ${name}, so nothing is switched for it. Check the path from the scene's top object down, and that each object on it carries a BS Object Id.`, "missingObject"),
      switchFailed: /* @__PURE__ */ __name((name, allowed, reason) => `Visibility: ${allowed ? "showing" : "hiding"} ${name} failed (${reason}), so it stays as it was until the room changes. Check the object still carries its BS Object Id; rejoin if it stays.`, "switchFailed"),
      noRoomInfo: "Visibility: this app's page API has no GetRoomInfo, so the page never learns which room this is or who runs it, and every rule stays hidden. Update the app; the room event alone still shows rules if the app raises it.",
      roomRefused: /* @__PURE__ */ __name((error) => `Visibility: the app didn't say which room this is (${error}), so every rule stays hidden until the app's room event says. Rejoin if it stays.`, "roomRefused"),
      playMode: /* @__PURE__ */ __name((playMode) => `Visibility: SDK Play mode has no room, so every rule is ${playMode === "shown" ? 'shown, as playMode "shown" asks; an app too old for room info answers the same, so drop it before publishing' : 'hidden; pass playMode "shown" while testing in the editor'}.`, "playMode")
    },
    xp: {
      noKeys: "XP: the world named no event keys, so no XP reward was wired. List every key the world grants, as its rules on altvr.app name them.",
      badKey: /* @__PURE__ */ __name((key) => `XP: "${key}" isn't an event key the app accepts (1 to 64 characters of lowercase letters, digits, _ . and -), so no XP reward was wired. Rename it here and in its rule on altvr.app.`, "badKey"),
      tooManyKeys: /* @__PURE__ */ __name((count, most) => `XP: the world names ${count} event keys and the app takes at most ${most}, so no XP reward was wired. Fold near-identical rewards into fewer keys.`, "tooManyKeys"),
      unnamedKey: /* @__PURE__ */ __name((key, named) => `XP: "${key}" isn't one of the world's keys (${named.join(", ")}), so it wasn't sent. Add it to the list the rewards were wired with, or fix the name.`, "unnamedKey"),
      holderPurpose: "the Grant XP component every XP reward goes through; add it in Unity with Tools > AltspaceVR-Kit > Add the XP rewards holder, so no XP reward is sent",
      noComponent: /* @__PURE__ */ __name((holder) => `XP: "${holder}" carries no Grant XP component the page can reach, so no XP reward is sent. Run Tools > AltspaceVR-Kit > Add the XP rewards holder in Unity, which adds it with a BS Object Id, and upload the scene.`, "noComponent"),
      statusRefused: /* @__PURE__ */ __name((error) => `XP: the app didn't say what this player can earn (${error}), so every reward reads as not earnable until it sends a status. SDK Play mode never loads one; in the app, rejoin if it stays.`, "statusRefused"),
      grantFailed: /* @__PURE__ */ __name((key, reason) => `XP: the grant of "${key}" didn't reach the scene's Grant XP component (${reason}), so it paid nothing. Check the holder still carries its BS Object Id, then rejoin.`, "grantFailed")
    }
  };

  // node_modules/altspacevr-kit/dist/src/sdk/errors.js
  function errorCode(error) {
    if (error !== null && typeof error === "object" && "code" in error)
      return String(error.code);
    return error instanceof Error ? error.message : String(error);
  }
  __name(errorCode, "errorCode");

  // node_modules/altspacevr-kit/dist/src/sdk/localPlayer.js
  var NOT_JOINED_ID = "local";
  var joined = /* @__PURE__ */ __name((user) => Boolean(user?.uid && user.id && user.id !== NOT_JOINED_ID), "joined");
  function localPlayer(scene) {
    const own = scene.localUser;
    if (own && joined(own))
      return own;
    const sessionId = own?.id && own.id !== NOT_JOINED_ID ? own.id : void 0;
    const entry = Object.values(scene.users).find((user) => user !== void 0 && joined(user) && (user.isLocal || own?.uid && user.uid === own.uid || user.id === sessionId));
    return entry ?? (own?.uid ? own : void 0);
  }
  __name(localPlayer, "localPlayer");
  var inRoom = /* @__PURE__ */ __name((scene) => joined(localPlayer(scene)), "inRoom");
  function waitForLocalSession(scene, { purpose, signal, timeoutMs = 3e4, recheckMs = 500 }) {
    return new Promise((resolve, reject) => {
      let finished = false;
      let timeout;
      let recheck;
      const cleanup = /* @__PURE__ */ __name(() => {
        finished = true;
        clearTimeout(timeout);
        clearInterval(recheck);
        scene.Off("user-joined", check);
        scene.Off("user-leaving", cancelled);
        signal?.removeEventListener("abort", cancelled);
      }, "cleanup");
      const cancelled = /* @__PURE__ */ __name(() => {
        if (finished)
          return;
        cleanup();
        reject(new Error(TEXT.localSession.cancelled(purpose)));
      }, "cancelled");
      const check = /* @__PURE__ */ __name(() => {
        if (finished)
          return;
        const user = localPlayer(scene);
        if (!joined(user))
          return;
        cleanup();
        resolve(user);
      }, "check");
      if (signal?.aborted)
        return cancelled();
      scene.On("user-joined", check);
      scene.On("user-leaving", cancelled);
      signal?.addEventListener("abort", cancelled, { once: true });
      timeout = setTimeout(() => {
        cleanup();
        reject(new Error(TEXT.localSession.timeout(purpose)));
      }, timeoutMs);
      recheck = setInterval(check, recheckMs);
      check();
    });
  }
  __name(waitForLocalSession, "waitForLocalSession");

  // node_modules/altspacevr-kit/dist/src/math/plainData.js
  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }
  __name(isPlainObject, "isPlainObject");

  // node_modules/altspacevr-kit/dist/src/math/hash.js
  var FNV_OFFSET = 2166136261;
  var FNV_PRIME = 16777619;
  var TWO_TO_32 = 4294967296;
  function hashInts(values, start = FNV_OFFSET) {
    let hash = start >>> 0;
    for (const value of values) {
      const whole = value === 0 ? 0 : value;
      hash = Math.imul(hash ^ (whole | 0), FNV_PRIME) >>> 0;
      hash = Math.imul(hash ^ (Math.floor(whole / TWO_TO_32) | 0), FNV_PRIME) >>> 0;
    }
    return hash;
  }
  __name(hashInts, "hashInts");
  function hashText(text) {
    let hash = FNV_OFFSET;
    for (let index = 0; index < text.length; index++)
      hash = Math.imul(hash ^ text.charCodeAt(index), FNV_PRIME) >>> 0;
    return hash;
  }
  __name(hashText, "hashText");

  // node_modules/altspacevr-kit/dist/src/sdk/stateKeys.js
  var STATE_KEY_LIMITS = { partCharacters: 64, encodedPartBytes: 47, keyCharacters: 256, parts: 64 };
  var PLAIN_PART = /^[A-Za-z0-9_\-@]*$/;
  var UNPAIRED_SURROGATE = /\p{Surrogate}/u;
  var HASHED_PART = /^h[0-9a-f]{16}$/;
  var PROTOTYPE_PARTS = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor"]);
  var reachesPrototype = /* @__PURE__ */ __name((parts) => parts.some((part) => PROTOTYPE_PARTS.has(part)), "reachesPrototype");
  var utf8Bytes = /* @__PURE__ */ __name((text) => new TextEncoder().encode(text).length, "utf8Bytes");
  var encodedPartLength = /* @__PURE__ */ __name((part) => PLAIN_PART.test(part) ? part.length : 1 + Math.ceil(utf8Bytes(part) * 4 / 3), "encodedPartLength");
  function partProblem(part) {
    if (part === "")
      return TEXT.stateKeys.emptyPart;
    if (PROTOTYPE_PARTS.has(part))
      return TEXT.stateKeys.prototypePart(part);
    if (PLAIN_PART.test(part)) {
      return part.length > STATE_KEY_LIMITS.partCharacters ? TEXT.stateKeys.partTooLong(part, STATE_KEY_LIMITS.partCharacters) : null;
    }
    if (UNPAIRED_SURROGATE.test(part))
      return TEXT.stateKeys.unpairedSurrogate(part);
    const bytes = utf8Bytes(part);
    return bytes > STATE_KEY_LIMITS.encodedPartBytes ? TEXT.stateKeys.encodedPartTooLong(part, bytes, STATE_KEY_LIMITS.encodedPartBytes) : null;
  }
  __name(partProblem, "partProblem");
  function partsProblem(parts) {
    if (parts.length > STATE_KEY_LIMITS.parts)
      return TEXT.stateKeys.tooManyParts(parts.length, STATE_KEY_LIMITS.parts);
    for (const part of parts) {
      const problem = partProblem(part);
      if (problem)
        return problem;
    }
    const encodedLength = parts.reduce((length, part) => length + encodedPartLength(part), parts.length - 1);
    return encodedLength > STATE_KEY_LIMITS.keyCharacters ? TEXT.stateKeys.keyTooLong(encodedLength, STATE_KEY_LIMITS.keyCharacters) : null;
  }
  __name(partsProblem, "partsProblem");
  function writeProblem(parts, value) {
    const problem = partsProblem(parts);
    if (problem || !isPlainObject(value))
      return problem;
    for (const [member, memberValue] of Object.entries(value)) {
      if (memberValue === void 0)
        continue;
      const memberProblem = writeProblem([...parts, member], memberValue);
      if (memberProblem)
        return memberProblem;
    }
    return null;
  }
  __name(writeProblem, "writeProblem");
  function stateWriteProblem(path, value) {
    return writeProblem(path.split("."), value);
  }
  __name(stateWriteProblem, "stateWriteProblem");
  var TWO_TO_322 = 4294967296;
  var hex = /* @__PURE__ */ __name((hash) => (TWO_TO_322 + hash).toString(16).slice(1), "hex");
  function keyPart(text) {
    if (!text.includes(".") && !HASHED_PART.test(text) && partProblem(text) === null)
      return text;
    return `h${hex(hashText(text))}${hex(hashInts(Array.from(text, (character) => character.codePointAt(0) ?? 0)))}`;
  }
  __name(keyPart, "keyPart");

  // node_modules/altspacevr-kit/dist/src/sdk/stateWrites.js
  var WRITE_RETRY_MS = 500;
  var LONGEST_WRITE_RETRY_MS = 4e3;
  var RETRIED = /* @__PURE__ */ new Set(["rate_limited", "timeout", "not_connected", "session_not_found"]);
  var LOCAL_ONLY = "app_unavailable";
  var NO_VALUE = Symbol("no value");
  function valueWorkedOut(value, path, feature) {
    try {
      return value();
    } catch (error) {
      console.warn(TEXT.store.writeFailed(feature, path, errorCode(error)));
      return NO_VALUE;
    }
  }
  __name(valueWorkedOut, "valueWorkedOut");
  function queueStateWrites(send, keepLocally, refuses) {
    const queues = /* @__PURE__ */ new Map();
    const drain = /* @__PURE__ */ __name(async (path, queue) => {
      for (; ; ) {
        const entry = queue.latest;
        if (!entry.allowed()) {
          entry.resolve(false);
          queues.delete(path);
          return;
        }
        const value = valueWorkedOut(entry.value, path, entry.feature);
        if (value === NO_VALUE || refuses(path, value, entry.feature))
          entry.resolve(false);
        else {
          queue.inFlight = entry;
          try {
            await send(path, value);
            delete queue.inFlight;
            entry.resolve(true);
          } catch (error) {
            delete queue.inFlight;
            const code = errorCode(error);
            if (RETRIED.has(code)) {
              if (queue.latest !== entry)
                entry.resolve(false);
              if (!queue.reported)
                console.warn(TEXT.store.retrying(entry.feature, path));
              queue.reported = true;
              await new Promise((resolve) => setTimeout(resolve, queue.delay));
              queue.delay = Math.min(LONGEST_WRITE_RETRY_MS, queue.delay * 2);
              continue;
            }
            if (queue.latest === entry && entry.allowed()) {
              if (code === LOCAL_ONLY) {
                console.warn(TEXT.store.writeLocal(entry.feature, path));
                keepLocally(path, value);
              } else
                console.warn(TEXT.store.writeFailed(entry.feature, path, code));
            }
            entry.resolve(false);
          }
        }
        if (queue.latest !== entry)
          continue;
        queues.delete(path);
        return;
      }
    }, "drain");
    return {
      pending: /* @__PURE__ */ __name(() => queues.size > 0, "pending"),
      share(path, value, feature, allowed) {
        return new Promise((resolve) => {
          const entry = { value, feature, allowed, resolve };
          const queue = queues.get(path);
          if (queue) {
            if (queue.latest !== queue.inFlight)
              queue.latest.resolve(false);
            queue.latest = entry;
            return;
          }
          const next = { latest: entry, delay: WRITE_RETRY_MS, reported: false };
          queues.set(path, next);
          void drain(path, next);
        });
      }
    };
  }
  __name(queueStateWrites, "queueStateWrites");

  // node_modules/altspacevr-kit/dist/src/sdk/store.js
  var SETTLE_MS = 80;
  var under = /* @__PURE__ */ __name((path, parent) => path === parent || path.startsWith(`${parent}.`), "under");
  var mirroredValues = /* @__PURE__ */ __name(({ spaceStateJson }) => Object.entries({ ...spaceStateJson?.public, ...spaceStateJson?.protected }), "mirroredValues");
  function createStore(scene) {
    const leaves = /* @__PURE__ */ new Map();
    const watchers = /* @__PURE__ */ new Map();
    const screens = /* @__PURE__ */ new Map();
    const pending = /* @__PURE__ */ new Map();
    const refusedPaths = /* @__PURE__ */ new Set();
    let handedOver = false;
    const setLeaves = /* @__PURE__ */ __name((path, value) => {
      if (!isPlainObject(value)) {
        if (!reachesPrototype(path.split(".")))
          leaves.set(path, value);
        return;
      }
      for (const [key, member] of Object.entries(value))
        setLeaves(`${path}.${key}`, member);
    }, "setLeaves");
    const valueAt = /* @__PURE__ */ __name((path) => {
      if (leaves.has(path))
        return leaves.get(path);
      let built;
      for (const [leaf, value] of leaves) {
        if (!leaf.startsWith(`${path}.`))
          continue;
        const keys = leaf.slice(path.length + 1).split(".");
        const last = keys.pop();
        built ?? (built = {});
        let node = built;
        for (const key of keys) {
          const next = Object.hasOwn(node, key) ? node[key] : void 0;
          if (!isPlainObject(next))
            node[key] = {};
          node = node[key];
        }
        node[last] = value;
      }
      return built;
    }, "valueAt");
    const settle = /* @__PURE__ */ __name((watched, live) => {
      const waiting = pending.get(watched);
      if (waiting)
        clearTimeout(waiting.timer);
      const anyLive = live || (waiting?.live ?? false);
      const timer = setTimeout(() => {
        pending.delete(watched);
        const value = valueAt(watched);
        if (!admitted(watched, value, anyLive))
          return;
        for (const watching of watchers.get(watched) ?? []) {
          watching.isTold = true;
          watching.onChange(value, anyLive);
        }
      }, SETTLE_MS);
      pending.set(watched, { live: anyLive, timer });
    }, "settle");
    const admitted = /* @__PURE__ */ __name((watched, value, live) => (screens.get(watched) ?? []).every((admits) => admits(value, live)), "admitted");
    const tellHeld = /* @__PURE__ */ __name((path, watching) => {
      setTimeout(() => {
        const value = valueAt(path);
        if (watching.isTold || pending.has(path) || value === void 0 || !admitted(path, value, false))
          return;
        watching.isTold = true;
        watching.onChange(value, false);
      }, SETTLE_MS);
    }, "tellHeld");
    const watchedPaths = /* @__PURE__ */ __name(() => /* @__PURE__ */ new Set([...watchers.keys(), ...screens.keys()]), "watchedPaths");
    const apply = /* @__PURE__ */ __name((changes, full) => {
      if (full) {
        handedOver = true;
        leaves.clear();
      }
      for (const { path, value, deleted } of changes) {
        for (const leaf of [...leaves.keys()])
          if (under(leaf, path))
            leaves.delete(leaf);
        if (!deleted)
          setLeaves(path, value);
      }
      for (const watched of watchedPaths()) {
        if (full || changes.some(({ path }) => under(path, watched) || under(watched, path)))
          settle(watched, !full);
      }
    }, "apply");
    scene.On("space-state", (event) => apply(event.detail.changes, event.detail.full));
    for (const [path, value] of mirroredValues(scene)) {
      handedOver = true;
      setLeaves(path, value);
    }
    const keepLocally = /* @__PURE__ */ __name((path, value) => apply([{ path, value, deleted: value === void 0 }], false), "keepLocally");
    const refuses = /* @__PURE__ */ __name((path, value, feature) => {
      const problem = stateWriteProblem(path, value);
      if (!problem)
        return false;
      if (!refusedPaths.has(path))
        console.warn(TEXT.store.keyRefused(feature, path, problem));
      refusedPaths.add(path);
      return true;
    }, "refuses");
    const writes = queueStateWrites((path, value) => scene.SpaceStateSet(path, value), keepLocally, refuses);
    const store = {
      shared: false,
      writing: writes.pending,
      watch(path, onChange) {
        const watching = { onChange, isTold: false };
        watchers.set(path, [...watchers.get(path) ?? [], watching]);
        if (handedOver)
          tellHeld(path, watching);
      },
      screen(path, admits) {
        screens.set(path, [...screens.get(path) ?? [], admits]);
      },
      catchUp() {
        for (const watched of watchedPaths())
          settle(watched, false);
      },
      async read(path, feature) {
        const known = valueAt(path);
        if (known !== void 0 || !store.shared)
          return known;
        try {
          const value = await scene.SpaceStateGet(path);
          return valueAt(path) ?? value;
        } catch (error) {
          console.warn(TEXT.store.readFailed(feature, path, errorCode(error)));
          return void 0;
        }
      },
      async write(path, value, feature, allowed) {
        await store.share(path, value, feature, allowed);
      },
      async share(path, value, feature, allowed = () => true) {
        if (!allowed())
          return false;
        if (typeof value !== "function" && refuses(path, value, feature))
          return false;
        const valueNow = /* @__PURE__ */ __name(() => typeof value === "function" ? value() : value, "valueNow");
        if (store.shared)
          return writes.share(path, valueNow, feature, () => store.shared && allowed());
        const local = valueWorkedOut(valueNow, path, feature);
        if (local !== NO_VALUE && !refuses(path, local, feature))
          keepLocally(path, local);
        return false;
      }
    };
    return store;
  }
  __name(createStore, "createStore");
  var PROBE_EVERY_MS = 1e3;
  var PROBE_LIMIT_MS = 2e4;
  async function sharedStateAvailable(scene, probePath, keptLocally) {
    const startedAt = Date.now();
    for (; ; ) {
      try {
        await scene.SpaceStateGet(probePath);
        return true;
      } catch (error) {
        const code = errorCode(error);
        if (!RETRIED.has(code) || Date.now() - startedAt >= PROBE_LIMIT_MS) {
          console.warn(TEXT.store.unavailable(code, keptLocally));
          return false;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, PROBE_EVERY_MS));
    }
  }
  __name(sharedStateAvailable, "sharedStateAvailable");
  var NAMED_FIRST_MS = 1e3;
  async function placeInRoom(scene, isMoot = () => false) {
    try {
      await scene.WaitForUnityLoaded();
      await waitForLocalSession(scene, { purpose: TEXT.store.joining, timeoutMs: PROBE_LIMIT_MS });
      return true;
    } catch (error) {
      if (!isMoot())
        console.warn(error instanceof Error ? error.message : String(error));
      return false;
    }
  }
  __name(placeInRoom, "placeInRoom");
  function roomJoined(scene) {
    if (mirroredValues(scene).length > 0)
      return Promise.resolve(true);
    return new Promise((resolve) => {
      let handedOver = false;
      scene.On("space-state", ({ detail }) => {
        if (!detail.full || detail.changes.length === 0 && !inRoom(scene))
          return;
        handedOver = true;
        setTimeout(() => resolve(true), SETTLE_MS);
      });
      void placeInRoom(scene, () => handedOver).then((placed) => {
        if (placed)
          setTimeout(() => resolve(true), NAMED_FIRST_MS);
        else if (!handedOver)
          resolve(false);
      });
    });
  }
  __name(roomJoined, "roomJoined");

  // src/rules.ts
  var TITAN_SPECS = {
    vanguard: {
      id: "vanguard",
      label: "VANGUARD",
      maxHp: 1e3,
      maxShield: 300,
      dashes: 2,
      primaryWeapon: "XO-16 Chaingun",
      ordnance: "Salvo Rockets",
      coreName: "Upgrade Core"
    },
    striker: {
      id: "striker",
      label: "STRIKER",
      maxHp: 820,
      maxShield: 200,
      dashes: 3,
      primaryWeapon: "Leadwall Scattergun",
      ordnance: "Arc Wave",
      coreName: "Sword Core"
    },
    heavy: {
      id: "heavy",
      label: "HEAVY",
      maxHp: 1350,
      maxShield: 400,
      dashes: 1,
      primaryWeapon: "Predator Minigun",
      ordnance: "Power Shot",
      coreName: "Smart Core"
    }
  };
  var MODE_CONFIG = {
    tdm: { label: "TEAM DEATHMATCH", scoreLimit: 30, durationSec: 300 },
    attrition: { label: "ATTRITION", scoreLimit: 150, durationSec: 360 },
    titanBrawl: { label: "TITAN BRAWL", scoreLimit: 12, durationSec: 300 },
    gauntlet: { label: "GAUNTLET TIME-TRIAL", scoreLimit: 1, durationSec: 120 }
  };
  function createInitialMatch(mode = "attrition", nowMs = 0) {
    const cfg = MODE_CONFIG[mode];
    return {
      roundId: 1,
      mode,
      phase: "lobby",
      startedAtMs: nowMs,
      durationSec: cfg.durationSec,
      scoreLimit: cfg.scoreLimit,
      militiaScore: 0,
      apexScore: 0,
      gauntletTargetsLeft: mode === "gauntlet" ? 6 : 0,
      bestGauntletSec: null,
      winner: null,
      players: {},
      killFeed: []
    };
  }
  __name(createInitialMatch, "createInitialMatch");
  function ensurePlayer(state, uid, name, preferredTeam) {
    const existing = state.players[uid];
    if (existing) {
      existing.name = name;
      return existing;
    }
    let militiaCount = 0;
    let apexCount = 0;
    for (const p of Object.values(state.players)) {
      if (p.team === "militia") militiaCount++;
      else apexCount++;
    }
    const team = preferredTeam ?? (militiaCount <= apexCount ? "militia" : "apex");
    const player = {
      uid,
      name,
      team,
      titanClass: "vanguard",
      hp: 100,
      maxHp: 100,
      shield: 0,
      inTitan: false,
      doomed: false,
      titanMeter: state.mode === "titanBrawl" ? 100 : 35,
      coreMeter: 0,
      kills: 0,
      deaths: 0,
      weapon: "carbine"
    };
    state.players[uid] = player;
    return player;
  }
  __name(ensurePlayer, "ensurePlayer");
  function startRound(state, mode, nowMs) {
    const cfg = MODE_CONFIG[mode];
    state.roundId += 1;
    state.mode = mode;
    state.phase = "playing";
    state.startedAtMs = nowMs;
    state.durationSec = cfg.durationSec;
    state.scoreLimit = cfg.scoreLimit;
    state.militiaScore = 0;
    state.apexScore = 0;
    state.gauntletTargetsLeft = mode === "gauntlet" ? 6 : 0;
    state.winner = null;
    state.killFeed = [];
    for (const p of Object.values(state.players)) {
      p.kills = 0;
      p.deaths = 0;
      p.doomed = false;
      p.coreMeter = 0;
      if (mode === "titanBrawl") {
        embarkTitan(p);
      } else {
        p.inTitan = false;
        p.maxHp = 100;
        p.hp = 100;
        p.shield = 0;
        p.titanMeter = 35;
      }
    }
    return state;
  }
  __name(startRound, "startRound");
  function embarkTitan(player) {
    if (player.inTitan) return false;
    const spec = TITAN_SPECS[player.titanClass];
    player.inTitan = true;
    player.doomed = false;
    player.maxHp = spec.maxHp;
    player.hp = spec.maxHp;
    player.shield = spec.maxShield;
    player.titanMeter = 0;
    player.coreMeter = 0;
    return true;
  }
  __name(embarkTitan, "embarkTitan");
  function callTitanfall(player) {
    if (player.inTitan || player.titanMeter < 100) return false;
    return embarkTitan(player);
  }
  __name(callTitanfall, "callTitanfall");
  function ejectFromTitan(player) {
    if (!player.inTitan) return false;
    player.inTitan = false;
    player.doomed = false;
    player.maxHp = 100;
    player.hp = 100;
    player.shield = 0;
    player.coreMeter = 0;
    return true;
  }
  __name(ejectFromTitan, "ejectFromTitan");
  function pointsForElimination(mode, victimKind) {
    if (mode === "attrition") {
      if (victimKind === "titan") return 10;
      if (victimKind === "pilot") return 5;
      return 1;
    }
    return 1;
  }
  __name(pointsForElimination, "pointsForElimination");
  function applyCombatHit(state, attackerUid, victimUid, rawDamage, isAntiTitan) {
    if (state.phase !== "playing" || rawDamage <= 0) {
      return { killed: false, doomedTriggered: false, pointsAwarded: 0 };
    }
    const attacker = state.players[attackerUid];
    const victim = state.players[victimUid];
    if (!attacker || !victim || attacker.team === victim.team) {
      return { killed: false, doomedTriggered: false, pointsAwarded: 0 };
    }
    let dmg = rawDamage;
    if (victim.inTitan && !isAntiTitan) {
      dmg *= 0.35;
    }
    if (victim.shield > 0) {
      const absorbed = Math.min(victim.shield, dmg);
      victim.shield -= absorbed;
      dmg -= absorbed;
    }
    if (dmg > 0) {
      victim.hp -= dmg;
    }
    let doomedTriggered = false;
    let killed = false;
    let pointsAwarded = 0;
    if (victim.hp <= 0) {
      if (victim.inTitan && !victim.doomed) {
        victim.doomed = true;
        victim.hp = 220;
        doomedTriggered = true;
      } else {
        killed = true;
        const kind = victim.inTitan ? "titan" : "pilot";
        pointsAwarded = pointsForElimination(state.mode, kind);
        attacker.kills += 1;
        victim.deaths += 1;
        if (attacker.team === "militia") state.militiaScore += pointsAwarded;
        else state.apexScore += pointsAwarded;
        if (attacker.inTitan) {
          attacker.coreMeter = Math.min(100, attacker.coreMeter + (kind === "titan" ? 28 : 16));
        } else {
          attacker.titanMeter = Math.min(100, attacker.titanMeter + (kind === "titan" ? 30 : 18));
        }
        pushKillFeed(state, `${attacker.name} -> ${victim.name} (+${pointsAwarded})`);
        victim.doomed = false;
        if (state.mode === "titanBrawl") {
          victim.inTitan = false;
          embarkTitan(victim);
        } else {
          victim.inTitan = false;
          victim.maxHp = 100;
          victim.hp = 100;
          victim.shield = 0;
        }
        evaluateWin(state);
      }
    } else {
      if (attacker.inTitan) {
        attacker.coreMeter = Math.min(100, attacker.coreMeter + 4);
      } else {
        attacker.titanMeter = Math.min(100, attacker.titanMeter + 3);
      }
    }
    return { killed, doomedTriggered, pointsAwarded };
  }
  __name(applyCombatHit, "applyCombatHit");
  function completeGauntlet(state, elapsedSec) {
    const penalty = state.gauntletTargetsLeft * 2;
    const finalSec = Math.round((elapsedSec + penalty) * 100) / 100;
    if (state.bestGauntletSec === null || finalSec < state.bestGauntletSec) {
      state.bestGauntletSec = finalSec;
    }
    state.phase = "ended";
    state.winner = "militia";
    pushKillFeed(state, `GAUNTLET COMPLETE: ${finalSec.toFixed(2)}s`);
    return finalSec;
  }
  __name(completeGauntlet, "completeGauntlet");
  function evaluateWin(state) {
    if (state.phase !== "playing" || state.mode === "gauntlet") return;
    if (state.militiaScore >= state.scoreLimit) {
      state.phase = "ended";
      state.winner = "militia";
    } else if (state.apexScore >= state.scoreLimit) {
      state.phase = "ended";
      state.winner = "apex";
    }
  }
  __name(evaluateWin, "evaluateWin");
  function pushKillFeed(state, entry) {
    state.killFeed.unshift(entry);
    if (state.killFeed.length > 5) {
      state.killFeed.length = 5;
    }
  }
  __name(pushKillFeed, "pushKillFeed");

  // src/sceneIds.ts
  var SCENE_IDS = {
    arenaRoot: "FrontierFoundryArena",
    commandBoard: "Board_CommandConsole",
    scoreBoard: "Board_Scoreboard",
    militiaSpawns: [
      "Spawn_Militia_1",
      "Spawn_Militia_2",
      "Spawn_Militia_3",
      "Spawn_Militia_4"
    ],
    apexSpawns: [
      "Spawn_Apex_1",
      "Spawn_Apex_2",
      "Spawn_Apex_3",
      "Spawn_Apex_4"
    ],
    gauntletStart: "GauntletStart",
    gauntletFinish: "GauntletFinish",
    titanModels: {
      vanguard: "Titan_Vanguard_Display",
      striker: "Titan_Striker_Display",
      heavy: "Titan_Heavy_Display"
    }
  };

  // src/main.ts
  var STATE_PATH = "ironfall.match";
  var MODES = ["attrition", "tdm", "titanBrawl", "gauntlet"];
  var TITANS = ["vanguard", "striker", "heavy"];
  var match = createInitialMatch("attrition", Date.now());
  var work = Promise.resolve();
  function queueSceneWork(fn) {
    work = work.catch(() => void 0).then(async () => {
      await fn();
    });
  }
  __name(queueSceneWork, "queueSceneWork");
  function getLocalUid(scene) {
    return localPlayer(scene)?.uid ?? "local-pilot";
  }
  __name(getLocalUid, "getLocalUid");
  function getLocalName(scene) {
    return localPlayer(scene)?.name ?? "Pilot";
  }
  __name(getLocalName, "getLocalName");
  async function bootWorld() {
    if (typeof BS === "undefined" || !BS?.Scene) {
      console.warn("[Ironfall] BS global unavailable; skipping runtime boot.");
      return;
    }
    const scene = BS.Scene.GetInstance();
    const store = createStore(scene);
    const joined2 = await roomJoined(scene);
    store.shared = joined2 && await sharedStateAvailable(scene, STATE_PATH, "Ironfall match state");
    const existing = await store.read(STATE_PATH, "MatchState");
    if (existing && typeof existing === "object" && "mode" in existing) {
      match = existing;
    }
    await scene.WaitForUnityLoaded();
    const meUid = getLocalUid(scene);
    const meName = getLocalName(scene);
    ensurePlayer(match, meUid, meName);
    store.watch(STATE_PATH, (value) => {
      if (value && typeof value === "object" && "mode" in value) {
        match = value;
        queueSceneWork(() => syncSceneDisplays(scene));
      }
    });
    async function persistMatch() {
      await store.write(STATE_PATH, match, "Ironfall Match");
      queueSceneWork(() => syncSceneDisplays(scene));
    }
    __name(persistMatch, "persistMatch");
    const api = {
      getState: /* @__PURE__ */ __name(() => match, "getState"),
      cycleMode: /* @__PURE__ */ __name(async () => {
        const idx = (MODES.indexOf(match.mode) + 1) % MODES.length;
        match.mode = MODES[idx];
        match.scoreLimit = MODE_CONFIG[match.mode].scoreLimit;
        await persistMatch();
        return match.mode;
      }, "cycleMode"),
      cycleTitan: /* @__PURE__ */ __name(async () => {
        const p = ensurePlayer(match, meUid, meName);
        const idx = (TITANS.indexOf(p.titanClass) + 1) % TITANS.length;
        p.titanClass = TITANS[idx];
        await persistMatch();
        return p.titanClass;
      }, "cycleTitan"),
      setTeam: /* @__PURE__ */ __name(async (team) => {
        const p = ensurePlayer(match, meUid, meName, team);
        p.team = team;
        await persistMatch();
        return p.team;
      }, "setTeam"),
      startMatch: /* @__PURE__ */ __name(async (mode) => {
        startRound(match, mode ?? match.mode, Date.now());
        await persistMatch();
        return match;
      }, "startMatch"),
      callTitanfall: /* @__PURE__ */ __name(async () => {
        const p = ensurePlayer(match, meUid, meName);
        const ok = callTitanfall(p);
        if (ok) await persistMatch();
        return ok;
      }, "callTitanfall"),
      ejectTitan: /* @__PURE__ */ __name(async () => {
        const p = ensurePlayer(match, meUid, meName);
        const ok = ejectFromTitan(p);
        if (ok) await persistMatch();
        return ok;
      }, "ejectTitan"),
      reportHit: /* @__PURE__ */ __name(async (victimUid, damage, isAntiTitan) => {
        const res = applyCombatHit(match, meUid, victimUid, damage, isAntiTitan);
        await persistMatch();
        return res;
      }, "reportHit"),
      finishGauntlet: /* @__PURE__ */ __name(async (elapsedSec) => {
        const score = completeGauntlet(match, elapsedSec);
        await store.write(`ironfall.gauntlet.${keyPart(meUid)}`, { uid: meUid, best: score }, "GauntletBest");
        await persistMatch();
        return score;
      }, "finishGauntlet")
    };
    globalThis.__IRONFALL__ = api;
    queueSceneWork(() => syncSceneDisplays(scene));
    console.info(
      `[Ironfall] Ready | Mode: ${MODE_CONFIG[match.mode].label} | Titan: ${TITAN_SPECS[ensurePlayer(match, meUid, meName).titanClass].label}`
    );
  }
  __name(bootWorld, "bootWorld");
  async function syncSceneDisplays(scene) {
    const p = match.players[getLocalUid(scene)];
    const chosen = p?.titanClass ?? "vanguard";
    const [vanguard, striker, heavy] = await Promise.all([
      scene.Find(SCENE_IDS.titanModels.vanguard),
      scene.Find(SCENE_IDS.titanModels.striker),
      scene.Find(SCENE_IDS.titanModels.heavy)
    ]);
    if (vanguard && striker && heavy) {
      console.debug(`[Ironfall] Synced hangar Titan selection: ${chosen}`);
    }
  }
  __name(syncSceneDisplays, "syncSceneDisplays");
  if (typeof window !== "undefined") {
    window.addEventListener("bs-loaded", () => {
      void bootWorld();
    });
  }
})();
