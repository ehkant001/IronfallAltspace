/*! Built with AltspaceVR-Kit v0.80.0 - github.com/Guappa/AltspaceVR-Kit */
/*! Built against com.sidequest.creator-sdk 4.0.50 */
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // node_modules/altspacevr-kit/dist/src/sdk/bsValues.js
  var toVector3 = /* @__PURE__ */ __name((value) => new BS.Vector3(value.x, value.y, value.z), "toVector3");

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

  // node_modules/altspacevr-kit/dist/src/sdk/objects.js
  var indexes = /* @__PURE__ */ new WeakMap();
  function buildIndex(scene) {
    const byName = /* @__PURE__ */ new Map();
    const objects = Object.values(scene.objects ?? {});
    for (const object of objects) {
      if (!object?.name)
        continue;
      byName.set(object.name, byName.has(object.name) ? null : object);
    }
    const index = { byName, size: objects.length };
    indexes.set(scene, index);
    return index;
  }
  __name(buildIndex, "buildIndex");
  async function lookUp(scene, name) {
    const cached = indexes.get(scene);
    let index = cached ?? buildIndex(scene);
    if (!index.byName.has(name) && cached && Object.keys(scene.objects ?? {}).length !== cached.size)
      index = buildIndex(scene);
    const known = index.byName.get(name);
    return known ?? scene.Find(name);
  }
  __name(lookUp, "lookUp");
  async function findObject(scene, name, purpose) {
    const found = await lookUp(scene, name);
    if (!found)
      console.warn(TEXT.scene.missingObject(name, purpose));
    return found;
  }
  __name(findObject, "findObject");

  // node_modules/altspacevr-kit/dist/src/math/plainData.js
  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }
  __name(isPlainObject, "isPlainObject");

  // node_modules/altspacevr-kit/dist/src/sdk/scenePools.js
  function poolSlots(count, clock) {
    const freeAt = new Array(count).fill(0);
    return {
      take(lastsMs) {
        let index = 0;
        for (let candidate = 1; candidate < count; candidate++)
          if (freeAt[candidate] < freeAt[index])
            index = candidate;
        freeAt[index] = clock() + lastsMs;
        return index;
      }
    };
  }
  __name(poolSlots, "poolSlots");
  function effectPool(effects, lastsMs, clock = Date.now) {
    const slots = poolSlots(effects.length, clock);
    const endings = new Array(effects.length);
    const on = new Array(effects.length).fill(false);
    const failed = /* @__PURE__ */ __name((effect) => (error) => console.warn(TEXT.pools.effectFailed(effect.name ?? "", errorCode(error))), "failed");
    const switchOff = /* @__PURE__ */ __name((index) => {
      on[index] = false;
      effects[index].SetActive(false).catch(failed(effects[index]));
    }, "switchOff");
    const restart = /* @__PURE__ */ __name(async (effect, point, wasOn) => {
      if (wasOn)
        await effect.SetActive(false);
      await effect.SetPosition(toVector3(point));
      await effect.SetActive(true);
    }, "restart");
    return {
      burstAt(point) {
        if (effects.length === 0)
          return;
        const index = slots.take(lastsMs);
        const effect = effects[index];
        clearTimeout(endings[index]);
        restart(effect, point, on[index]).catch(failed(effect));
        on[index] = true;
        endings[index] = setTimeout(() => switchOff(index), lastsMs);
      },
      dispose() {
        for (let index = 0; index < effects.length; index++) {
          clearTimeout(endings[index]);
          if (on[index])
            switchOff(index);
        }
      }
    };
  }
  __name(effectPool, "effectPool");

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
  function hashText(text2) {
    let hash = FNV_OFFSET;
    for (let index = 0; index < text2.length; index++)
      hash = Math.imul(hash ^ text2.charCodeAt(index), FNV_PRIME) >>> 0;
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
  var utf8Bytes = /* @__PURE__ */ __name((text2) => new TextEncoder().encode(text2).length, "utf8Bytes");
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
  function keyPart(text2) {
    if (!text2.includes(".") && !HASHED_PART.test(text2) && partProblem(text2) === null)
      return text2;
    return `h${hex(hashText(text2))}${hex(hashInts(Array.from(text2, (character) => character.codePointAt(0) ?? 0)))}`;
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

  // src/sceneIds.ts
  var SCENE_IDS = {
    arenaRoot: "FrontierFoundryArena",
    commandBoard: "Board_CommandConsole",
    scoreBoard: "Board_Scoreboard",
    titanModels: {
      vanguard: "Titan_Vanguard",
      striker: "Titan_Striker",
      heavy: "Titan_Heavy"
    },
    mechs: {
      strider: "Mech_Light_Strider",
      vanguard: "Mech_Medium_Vanguard",
      colossus: "Mech_Heavy_Colossus",
      phantom: "Mech_Sniper_Phantom",
      aegisPrime: "Mech_Support_AegisPrime",
      typhoonX: "Mech_TriArm_TyphoonX"
    },
    mechPads: {
      light: "MechPad_Light",
      medium: "MechPad_Medium",
      heavy: "MechPad_Heavy"
    },
    mechConsoles: {
      light: {
        fire: "MechConsole_Light_Fire",
        ordnance: "MechConsole_Light_Ordnance",
        core: "MechConsole_Light_Core",
        boost: "MechConsole_Light_Boost",
        eject: "MechConsole_Light_Eject"
      },
      medium: {
        fire: "MechConsole_Medium_Fire",
        ordnance: "MechConsole_Medium_Ordnance",
        core: "MechConsole_Medium_Core",
        boost: "MechConsole_Medium_Boost",
        eject: "MechConsole_Medium_Eject"
      },
      heavy: {
        fire: "MechConsole_Heavy_Fire",
        ordnance: "MechConsole_Heavy_Ordnance",
        core: "MechConsole_Heavy_Core",
        boost: "MechConsole_Heavy_Boost",
        eject: "MechConsole_Heavy_Eject"
      },
      sniper: {
        fire: "MechConsole_Sniper_Fire",
        ordnance: "MechConsole_Sniper_Ordnance",
        core: "MechConsole_Sniper_Core",
        boost: "MechConsole_Sniper_Boost",
        eject: "MechConsole_Sniper_Eject"
      },
      support: {
        fire: "MechConsole_Support_Fire",
        ordnance: "MechConsole_Support_Ordnance",
        core: "MechConsole_Support_Core",
        boost: "MechConsole_Support_Boost",
        eject: "MechConsole_Support_Eject"
      },
      triarm: {
        fire: "MechConsole_TriArm_Fire",
        ordnance: "MechConsole_TriArm_Ordnance",
        core: "MechConsole_TriArm_Core",
        boost: "MechConsole_TriArm_Boost",
        eject: "MechConsole_TriArm_Eject"
      }
    },
    weakpoints: [
      "Weakpoint_Reactor_1",
      "Weakpoint_Reactor_2",
      "Weakpoint_Visor_1",
      "Weakpoint_Visor_2"
    ],
    hardpoints: [
      "Hardpoint_Alpha",
      "Hardpoint_Bravo",
      "Hardpoint_Charlie"
    ],
    jaegerDropBeacon: "JaegerDropBeacon",
    pilotJumpPads: [
      "PilotJumpPad_1",
      "PilotJumpPad_2",
      "PilotJumpPad_3",
      "PilotJumpPad_4"
    ],
    fuelCells: [
      "FuelCell_1",
      "FuelCell_2",
      "FuelCell_3",
      "FuelCell_4"
    ],
    supplyPods: {
      core: "SupplyPod_Core",
      repair: "SupplyPod_Repair"
    },
    repairBayWest: "RepairBay_West",
    bossSiegeUnit: "Boss_SiegeUnit",
    weakpointBossCore: "Weakpoint_BossCore",
    bossWeakpoints: {
      kneeL: "Weakpoint_BossKneeL",
      kneeR: "Weakpoint_BossKneeR",
      dorsal: "Weakpoint_BossDorsal",
      core: "Weakpoint_BossCore"
    },
    tunnels: {
      west: "TunnelEntry_West",
      center: "TunnelEntry_Center",
      east: "TunnelEntry_East"
    },
    craneDropCrate: "CraneDrop_Crate",
    convoyCrawler: "Convoy_Crawler",
    duelConsole: "Duel_Console",
    spectatorDeckTeleport: "SpectatorDeck_Teleport",
    spectatorBoardLive: "SpectatorBoard_Live",
    stadiumJumbotron: "Stadium_Jumbotron",
    hallOfLegendsWall: "HallOfLegends_Wall",
    brandShowroomBooth: "BrandShowroom_Booth",
    holoMapTable: "HoloMap_Table",
    holoMapMarkerBoss: "HoloMap_Marker_Boss",
    coPilotSeats: {
      light: "CoPilotSeat_Light",
      medium: "CoPilotSeat_Medium",
      heavy: "CoPilotSeat_Heavy",
      sniper: "CoPilotSeat_Sniper",
      support: "CoPilotSeat_Support",
      triarm: "CoPilotSeat_TriArm"
    },
    mechEjectHandles: {
      light: "MechEjectHandle_Light",
      medium: "MechEjectHandle_Medium",
      heavy: "MechEjectHandle_Heavy",
      sniper: "MechEjectHandle_Sniper",
      support: "MechEjectHandle_Support",
      triarm: "MechEjectHandle_TriArm"
    },
    rodeoBatteries: {
      boss: "RodeoBattery_Boss",
      dummy1: "RodeoBattery_Dummy1",
      dummy2: "RodeoBattery_Dummy2"
    },
    grappleNodes: [
      "GrappleNode_1",
      "GrappleNode_2",
      "GrappleNode_3",
      "GrappleNode_4"
    ],
    pilotGadgetStation: "PilotGadget_Station",
    weatherMonsoonRig: "Weather_MonsoonRig",
    racks: {
      militia: "Rack_Militia",
      apex: "Rack_Apex"
    },
    targetDrones: [
      "TargetDrone_1",
      "TargetDrone_2",
      "TargetDrone_3",
      "TargetDrone_4",
      "TargetDrone_5",
      "TargetDrone_6"
    ],
    rangeTargets: [
      "RangeTarget_25m",
      "RangeTarget_50m",
      "RangeTarget_75m",
      "ArmoredMechDummy_1",
      "ArmoredMechDummy_2"
    ],
    tracerPool: [
      "TracerPool_0",
      "TracerPool_1",
      "TracerPool_2",
      "TracerPool_3",
      "TracerPool_4",
      "TracerPool_5",
      "TracerPool_6",
      "TracerPool_7"
    ],
    blastPool: [
      "BlastPool_0",
      "BlastPool_1",
      "BlastPool_2",
      "BlastPool_3",
      "BlastPool_4",
      "BlastPool_5"
    ],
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
    setupSanctuaryZone: "SetupSanctuary_Zone",
    cockpitTacticalBelt: "Cockpit_Tactical_Belt",
    reactorPickups: [
      "ReactorNode_1",
      "ReactorNode_2",
      "ReactorNode_3"
    ],
    gauntletStart: "GauntletStart",
    gauntletFinish: "GauntletFinish"
  };
  var ENEMY_RIG_IDS = [
    ...SCENE_IDS.targetDrones,
    "ArmoredMechDummy_1",
    "ArmoredMechDummy_2",
    SCENE_IDS.bossSiegeUnit
  ];
  function getEnemyPivotIds(enemyId) {
    if (enemyId === SCENE_IDS.bossSiegeUnit) {
      return {
        root: enemyId,
        torso: `${enemyId}_Torso`,
        turret: `${enemyId}_Turret`,
        armL: `${enemyId}_ArmL`,
        armR: `${enemyId}_ArmR`,
        legL: `${enemyId}_LegL`,
        legR: `${enemyId}_LegR`
      };
    }
    if (enemyId.startsWith("ArmoredMechDummy_")) {
      return {
        root: enemyId,
        torso: `${enemyId}_Torso`,
        armL: `${enemyId}_ArmL`,
        armR: `${enemyId}_ArmR`,
        legL: `${enemyId}_LegL`,
        legR: `${enemyId}_LegR`
      };
    }
    return {
      root: enemyId,
      torso: `${enemyId}_Torso`,
      turret: `${enemyId}_Turret`,
      armL: `${enemyId}_ArmL`,
      armR: `${enemyId}_ArmR`
    };
  }
  __name(getEnemyPivotIds, "getEnemyPivotIds");

  // src/rules.ts
  var DRONE_MAX_HP = 60;
  var DRONE_RESPAWN_MS = 8e3;
  var FUEL_CELL_RESPAWN_MS = 2e4;
  var FUEL_CELL_SPLASH_DAMAGE = 180;
  var BOSS_MAX_HP = 8e3;
  var BOSS_MAX_SHIELD = 1200;
  var BOSS_PHASE2_CRIT_MULTIPLIER = 2;
  var SHIELD_REGEN_DELAY_MS = 5e3;
  var WEAKPOINT_CRIT_MULTIPLIER = 1.75;
  var WEAKPOINT_CORE_BONUS = 15;
  var ANTI_TITAN_BONUS_MULTIPLIER = 1.5;
  var SETUP_SANCTUARY_GRACE_MS = 3e3;
  var SETUP_SANCTUARY_BOUNDS = {
    minX: -18,
    maxX: 18,
    maxZ: -34
  };
  var SETUP_SANCTUARY_BANNER = "SETUP SANCTUARY ACTIVE -- CONFIGURE LOADOUT & CLICK START ROUND";
  var ENEMY_ANIMATION_TICK_HZ = 20;
  var ENEMY_ANIMATION_TICK_MS = 1e3 / ENEMY_ANIMATION_TICK_HZ;
  var ENEMY_STAGGER_MS = 450;
  var ENEMY_RECOIL_MS = 280;
  var ENEMY_COLLAPSE_MS = 600;
  var ENEMY_RESPAWN_ANIM_MS = 500;
  var ALL_MECH_WEIGHT_KEYS = [
    "light",
    "medium",
    "heavy",
    "sniper",
    "support",
    "triarm"
  ];
  var MECH_COMBAT_POOLS = {
    light: {
      maxHull: 750,
      maxShield: 350,
      shieldRegenPerSec: 45,
      heatPerShot: 14,
      coolPerSec: 22,
      coreId: "sword_core",
      coreLabel: "SWORD CORE"
    },
    medium: {
      maxHull: 1100,
      maxShield: 450,
      shieldRegenPerSec: 55,
      heatPerShot: 18,
      coolPerSec: 20,
      coreId: "salvo_core",
      coreLabel: "SALVO CORE"
    },
    heavy: {
      maxHull: 1600,
      maxShield: 600,
      shieldRegenPerSec: 65,
      heatPerShot: 12,
      coolPerSec: 18,
      coreId: "siege_core",
      coreLabel: "SIEGE CORE"
    },
    sniper: {
      maxHull: 880,
      maxShield: 380,
      shieldRegenPerSec: 50,
      heatPerShot: 24,
      coolPerSec: 22,
      coreId: "rail_core",
      coreLabel: "RAIL CORE"
    },
    support: {
      maxHull: 1280,
      maxShield: 620,
      shieldRegenPerSec: 75,
      heatPerShot: 14,
      coolPerSec: 24,
      coreId: "aegis_core",
      coreLabel: "AEGIS CORE"
    },
    triarm: {
      maxHull: 1040,
      maxShield: 400,
      shieldRegenPerSec: 52,
      heatPerShot: 15,
      coolPerSec: 21,
      coreId: "sawstorm_core",
      coreLabel: "SAWSTORM CORE"
    }
  };
  var RANGE_TARGET_HP = {
    RangeTarget_25m: 80,
    RangeTarget_50m: 100,
    RangeTarget_75m: 120,
    ArmoredMechDummy_1: 450,
    ArmoredMechDummy_2: 450
  };
  var MEDAL_LABELS = {
    FIRST_BLOOD: "FIRST BLOOD",
    CRIT_ACE: "CRIT ACE",
    BOSS_SLAYER: "BOSS SLAYER",
    GAUNTLET_RUNNER: "GAUNTLET RUNNER",
    CORE_OVERLORD: "CORE OVERLORD"
  };
  var LOADOUT_PRESET_ORDER = [
    "STRIKER_ASSAULT",
    "SHATTERDOME_GUARD",
    "APEX_JUGGERNAUT"
  ];
  var LOADOUT_PRESETS = {
    STRIKER_ASSAULT: {
      id: "STRIKER_ASSAULT",
      label: "STRIKER ASSAULT",
      brand: "valkyrie",
      titanClass: "striker",
      weapon: "charge_rifle"
    },
    SHATTERDOME_GUARD: {
      id: "SHATTERDOME_GUARD",
      label: "SHATTERDOME GUARD",
      brand: "aegis",
      titanClass: "vanguard",
      weapon: "carbine"
    },
    APEX_JUGGERNAUT: {
      id: "APEX_JUGGERNAUT",
      label: "APEX JUGGERNAUT",
      brand: "ironforge",
      titanClass: "heavy",
      weapon: "archer_rocket"
    }
  };
  function createInitialComfortSettings() {
    return {
      vignetteEnabled: true,
      turnMode: "snap",
      audioMix: "full"
    };
  }
  __name(createInitialComfortSettings, "createInitialComfortSettings");
  function updateComfortSettings(state, patch) {
    if (!state.comfort) state.comfort = createInitialComfortSettings();
    if (typeof patch.vignetteEnabled === "boolean") {
      state.comfort.vignetteEnabled = patch.vignetteEnabled;
    }
    if (patch.turnMode === "smooth" || patch.turnMode === "snap") {
      state.comfort.turnMode = patch.turnMode;
    }
    if (patch.audioMix === "full" || patch.audioMix === "balanced" || patch.audioMix === "quiet") {
      state.comfort.audioMix = patch.audioMix;
    }
    return state.comfort;
  }
  __name(updateComfortSettings, "updateComfortSettings");
  function cycleComfortSettings(state) {
    if (!state.comfort) state.comfort = createInitialComfortSettings();
    const mixes = ["full", "balanced", "quiet"];
    const nextTurn = state.comfort.turnMode === "snap" ? "smooth" : "snap";
    const nextVignette = nextTurn === "snap";
    const nextMix = mixes[(mixes.indexOf(state.comfort.audioMix) + 1) % mixes.length];
    return updateComfortSettings(state, {
      turnMode: nextTurn,
      vignetteEnabled: nextVignette,
      audioMix: nextMix
    });
  }
  __name(cycleComfortSettings, "cycleComfortSettings");
  function applyLoadoutPreset(state, playerId, presetId) {
    const preset = LOADOUT_PRESETS[presetId];
    state.activePreset = presetId;
    state.activeBrand = preset.brand;
    const player = state.players[playerId];
    if (player) {
      player.titanClass = preset.titanClass;
      player.weapon = preset.weapon;
      pushKillFeed(state, `[LOADOUT] ${player.name} -> ${preset.label}`);
    }
    return preset;
  }
  __name(applyLoadoutPreset, "applyLoadoutPreset");
  function cycleLoadoutPreset(state, playerId) {
    const idx = LOADOUT_PRESET_ORDER.indexOf(state.activePreset ?? "SHATTERDOME_GUARD");
    const next = LOADOUT_PRESET_ORDER[(idx + 1) % LOADOUT_PRESET_ORDER.length];
    return applyLoadoutPreset(state, playerId, next);
  }
  __name(cycleLoadoutPreset, "cycleLoadoutPreset");
  function computePilotRank(state, player) {
    const kills = player?.kills ?? 0;
    const crits = state.rangeTelemetry?.critsLanded ?? 0;
    const dmg = state.rangeTelemetry?.totalDamage ?? 0;
    const bossBonus = state.breach?.victory ? 120 : 0;
    const xp = kills * 15 + crits * 20 + Math.floor(dmg / 100) * 5 + bossBonus;
    if (xp >= 250) return "SHATTERDOME LEGEND";
    if (xp >= 120) return "ACE MARSHAL";
    if (xp >= 40) return "VANGUARD PILOT";
    return "CADET";
  }
  __name(computePilotRank, "computePilotRank");
  function computeEarnedMedals(state, player) {
    const medals = [];
    if ((player?.kills ?? 0) >= 1 || (state.rangeTelemetry?.targetsDestroyed ?? 0) >= 1) {
      medals.push("FIRST_BLOOD");
    }
    if ((state.rangeTelemetry?.critsLanded ?? 0) >= 3) {
      medals.push("CRIT_ACE");
    }
    if (state.breach?.victory) {
      medals.push("BOSS_SLAYER");
    }
    if (state.bestGauntletSec !== null) {
      medals.push("GAUNTLET_RUNNER");
    }
    if ((state.coreUltimatesUsed ?? 0) >= 1) {
      medals.push("CORE_OVERLORD");
    }
    return medals;
  }
  __name(computeEarnedMedals, "computeEarnedMedals");
  var VOICE_CUES = {
    drift_sync: "NEURAL HANDSHAKE COMPLETE",
    core_ready: "REACTOR CORE ONLINE",
    weakpoint_crit: "WEAKPOINT EXPOSED",
    shields_low: "SHIELDS CRITICAL",
    boss_spawn: "BREACH DETECTED — CATEGORY FOUR",
    nuclear_eject: "EJECT! EJECT!"
  };
  function selectVoiceCue(eventKind) {
    return VOICE_CUES[eventKind];
  }
  __name(selectVoiceCue, "selectVoiceCue");
  function dispatchVoiceCue(state, eventKind) {
    const cue = selectVoiceCue(eventKind);
    state.lastVoiceCue = cue;
    pushKillFeed(state, `[CONN-POD OS] ${cue}`);
    return cue;
  }
  __name(dispatchVoiceCue, "dispatchVoiceCue");
  var DRIFT_LEASE_TTL_MS = 15e3;
  var DRIFT_WALK_AWAY_RADIUS_M = 8;
  function createSeatOrStationLease(options) {
    const ttlMs = Math.max(1e3, Number.isFinite(options?.ttlMs) ? Number(options?.ttlMs) : DRIFT_LEASE_TTL_MS);
    const walkAwayRadiusM = Number.isFinite(options?.walkAwayRadiusM) ? Math.max(0, Number(options?.walkAwayRadiusM)) : 0;
    const leases = /* @__PURE__ */ new Map();
    const isExpired = /* @__PURE__ */ __name((entry, nowMs) => {
      if (nowMs >= entry.expiresAtMs) return true;
      if (walkAwayRadiusM > 0 && entry.pos && entry.anchor) {
        const dx = (entry.pos.x ?? 0) - (entry.anchor.x ?? 0);
        const dz = (entry.pos.z ?? 0) - (entry.anchor.z ?? 0);
        if (Math.hypot(dx, dz) > walkAwayRadiusM) return true;
      }
      return false;
    }, "isExpired");
    const pruneExpired = /* @__PURE__ */ __name((nowMs, positionsByHolder) => {
      const dropped = [];
      for (const [seatId, entry] of leases.entries()) {
        if (positionsByHolder && positionsByHolder[entry.holderId]) {
          entry.pos = { ...positionsByHolder[entry.holderId] };
        }
        if (isExpired(entry, nowMs)) {
          leases.delete(seatId);
          dropped.push({ seatId, holderId: entry.holderId });
        }
      }
      return dropped;
    }, "pruneExpired");
    return {
      ttlMs,
      walkAwayRadiusM,
      pruneExpired,
      claim(seatId, holderId, nowMs, extra) {
        pruneExpired(nowMs);
        if (!seatId || !holderId) return { ok: false, reason: "invalid-arg" };
        const existing = leases.get(seatId);
        if (existing && existing.holderId !== holderId) {
          return { ok: false, reason: "seat-occupied", holderId: existing.holderId, expiresAtMs: existing.expiresAtMs };
        }
        const record = {
          seatId,
          holderId,
          claimedAtMs: existing ? existing.claimedAtMs : nowMs,
          expiresAtMs: nowMs + ttlMs,
          pos: extra?.pos ? { ...extra.pos } : null,
          anchor: extra?.anchor ? { ...extra.anchor } : null
        };
        leases.set(seatId, record);
        return { ok: true, lease: { ...record } };
      },
      renew(seatId, holderId, nowMs, pos) {
        pruneExpired(nowMs);
        const existing = leases.get(seatId);
        if (!existing) return { ok: false, reason: "vacant" };
        if (existing.holderId !== holderId) return { ok: false, reason: "not-holder" };
        existing.expiresAtMs = nowMs + ttlMs;
        if (pos) existing.pos = { ...pos };
        return { ok: true, lease: { ...existing } };
      },
      release(seatId, holderId) {
        const existing = leases.get(seatId);
        if (!existing) return { ok: false, reason: "vacant" };
        if (holderId && existing.holderId !== holderId) return { ok: false, reason: "not-holder" };
        leases.delete(seatId);
        return { ok: true, seatId };
      },
      get(seatId, nowMs = Date.now()) {
        pruneExpired(nowMs);
        const entry = leases.get(seatId);
        return entry ? { ...entry } : null;
      },
      snapshot(nowMs = Date.now()) {
        pruneExpired(nowMs);
        const out = {};
        for (const [k, v] of leases.entries()) out[k] = { ...v };
        return out;
      },
      clear() {
        leases.clear();
      }
    };
  }
  __name(createSeatOrStationLease, "createSeatOrStationLease");
  function createInitialMechDrift() {
    const drift = {};
    for (const weight of ALL_MECH_WEIGHT_KEYS) {
      drift[weight] = {
        pilotId: null,
        coPilotId: null,
        driftSyncPct: 0,
        driftActive: false
      };
    }
    return drift;
  }
  __name(createInitialMechDrift, "createInitialMechDrift");
  function createInitialDriftLeases() {
    const out = {};
    for (const weight of ALL_MECH_WEIGHT_KEYS) {
      out[weight] = { left: null, right: null };
    }
    return out;
  }
  __name(createInitialDriftLeases, "createInitialDriftLeases");
  function syncDriftFromLeases(state, weight, fireCue) {
    if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
    if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
    const seat = state.driftLeases[weight];
    const d = state.mechDrift[weight];
    const wasActive = d.driftActive;
    d.pilotId = seat.left?.holderId ?? null;
    d.coPilotId = seat.right?.holderId ?? null;
    const bothLinked = Boolean(d.pilotId && d.coPilotId && d.pilotId !== d.coPilotId);
    d.driftActive = bothLinked;
    d.driftSyncPct = bothLinked ? 100 : d.pilotId || d.coPilotId ? 50 : 0;
    if (fireCue && bothLinked && !wasActive) {
      dispatchVoiceCue(state, "drift_sync");
    }
    return d;
  }
  __name(syncDriftFromLeases, "syncDriftFromLeases");
  function hydrateWeightLease(state, weight, nowMs, ttlMs = DRIFT_LEASE_TTL_MS, walkAwayRadiusM = DRIFT_WALK_AWAY_RADIUS_M) {
    if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
    const mgr = createSeatOrStationLease({ ttlMs, walkAwayRadiusM });
    const pair = state.driftLeases[weight];
    for (const hemi of ["left", "right"]) {
      const rec = pair[hemi];
      if (rec && rec.expiresAtMs > nowMs) {
        const r = mgr.claim(hemi, rec.holderId, nowMs, { pos: rec.pos ?? null, anchor: rec.anchor ?? null });
        if (r.lease) {
          r.lease.claimedAtMs = rec.claimedAtMs;
          r.lease.expiresAtMs = rec.expiresAtMs;
        }
      }
    }
    return mgr;
  }
  __name(hydrateWeightLease, "hydrateWeightLease");
  function claimDriftHemisphere(state, weight, hemisphere, playerId, nowMs, options) {
    if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
    const ttlMs = options?.ttlMs ?? DRIFT_LEASE_TTL_MS;
    const walkAwayRadiusM = options?.walkAwayRadiusM ?? DRIFT_WALK_AWAY_RADIUS_M;
    tickDriftSeatLeases(state, nowMs);
    const pair = state.driftLeases[weight];
    const other = hemisphere === "left" ? "right" : "left";
    if (pair[other]?.holderId === playerId) {
      const d = syncDriftFromLeases(state, weight, false);
      return { ok: false, reason: "already-seated-other-hemisphere", drift: d, multiplier: getDriftSyncMultiplier(state, weight) };
    }
    const existing = pair[hemisphere];
    if (existing && existing.holderId !== playerId && existing.expiresAtMs > nowMs) {
      const d = syncDriftFromLeases(state, weight, false);
      return { ok: false, reason: "seat-occupied", drift: d, multiplier: getDriftSyncMultiplier(state, weight) };
    }
    const mgr = hydrateWeightLease(state, weight, nowMs, ttlMs, walkAwayRadiusM);
    const res = mgr.claim(hemisphere, playerId, nowMs, { pos: options?.pos ?? null, anchor: options?.anchor ?? null });
    pair[hemisphere] = res.lease ?? null;
    const drift = syncDriftFromLeases(state, weight, true);
    return { ok: res.ok, reason: res.reason, drift, multiplier: getDriftSyncMultiplier(state, weight), lease: pair[hemisphere] };
  }
  __name(claimDriftHemisphere, "claimDriftHemisphere");
  function releaseDriftHemisphere(state, weight, playerId, hemisphere) {
    if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
    const pair = state.driftLeases[weight];
    for (const hemi of hemisphere ? [hemisphere] : ["left", "right"]) {
      if (pair[hemi]?.holderId === playerId) pair[hemi] = null;
    }
    return syncDriftFromLeases(state, weight, false);
  }
  __name(releaseDriftHemisphere, "releaseDriftHemisphere");
  function tickDriftSeatLeases(state, nowMs, positionsByHolder, walkAwayRadiusM = DRIFT_WALK_AWAY_RADIUS_M) {
    if (!state.driftLeases) state.driftLeases = createInitialDriftLeases();
    const released = [];
    for (const weight of ALL_MECH_WEIGHT_KEYS) {
      const pair = state.driftLeases[weight];
      let changed = false;
      for (const hemi of ["left", "right"]) {
        const rec = pair[hemi];
        if (!rec) continue;
        if (positionsByHolder && positionsByHolder[rec.holderId]) {
          rec.pos = { ...positionsByHolder[rec.holderId] };
        }
        if (nowMs >= rec.expiresAtMs) {
          released.push({ weight, hemisphere: hemi, holderId: rec.holderId, reason: "timeout" });
          pair[hemi] = null;
          changed = true;
        } else if (walkAwayRadiusM > 0 && rec.pos && rec.anchor) {
          const dist = Math.hypot((rec.pos.x ?? 0) - (rec.anchor.x ?? 0), (rec.pos.z ?? 0) - (rec.anchor.z ?? 0));
          if (dist > walkAwayRadiusM) {
            released.push({ weight, hemisphere: hemi, holderId: rec.holderId, reason: "walk-away" });
            pair[hemi] = null;
            changed = true;
          }
        }
      }
      if (changed) syncDriftFromLeases(state, weight, false);
    }
    return released;
  }
  __name(tickDriftSeatLeases, "tickDriftSeatLeases");
  function getDriftSyncMultiplier(state, weight, harmonicBonusPct = 0) {
    const d = state.mechDrift?.[weight];
    if (!d?.driftActive) return 1;
    const bonus = Math.max(0, Math.min(0.2, harmonicBonusPct));
    return Math.round((1.2 + bonus) * 100) / 100;
  }
  __name(getDriftSyncMultiplier, "getDriftSyncMultiplier");
  function joinNeuralDrift(state, weight, playerId, role) {
    if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
    const d = state.mechDrift[weight];
    if (role === "pilot") d.pilotId = playerId;
    else d.coPilotId = playerId;
    const bothLinked = Boolean(d.pilotId && d.coPilotId);
    d.driftActive = bothLinked;
    d.driftSyncPct = bothLinked ? 100 : d.pilotId || d.coPilotId ? 50 : 0;
    if (bothLinked) {
      dispatchVoiceCue(state, "drift_sync");
    }
    return d;
  }
  __name(joinNeuralDrift, "joinNeuralDrift");
  function leaveNeuralDrift(state, weight, playerId) {
    if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
    const d = state.mechDrift[weight];
    if (d.pilotId === playerId) d.pilotId = null;
    if (d.coPilotId === playerId) d.coPilotId = null;
    if (state.driftLeases?.[weight]) {
      if (state.driftLeases[weight].left?.holderId === playerId) state.driftLeases[weight].left = null;
      if (state.driftLeases[weight].right?.holderId === playerId) state.driftLeases[weight].right = null;
    }
    d.driftActive = Boolean(d.pilotId && d.coPilotId);
    d.driftSyncPct = d.driftActive ? 100 : d.pilotId || d.coPilotId ? 50 : 0;
    return d;
  }
  __name(leaveNeuralDrift, "leaveNeuralDrift");
  function getDriftDamageMultiplier(state, weight) {
    return state.mechDrift?.[weight]?.driftActive ? 1.2 : 1;
  }
  __name(getDriftDamageMultiplier, "getDriftDamageMultiplier");
  function cycleHoloMapPing(state) {
    const overlays = [
      "[HOLO-MAP: 6 JAEGERS ONLINE | BREACH BOSS EAST | HARDPOINTS A/B/C]",
      "[HOLO-MAP: WEST HANGAR BAYS 01-03 | NORTH SPECIALIST WING BAYS 04-06]",
      "[HOLO-MAP: ORBITAL DROP ZONE SOUTH | REPAIR BAY WEST | FUEL CELLS ARMED]"
    ];
    const nextIdx = ((state.holoMapPingIndex ?? 0) + 1) % overlays.length;
    state.holoMapPingIndex = nextIdx;
    const banner = overlays[nextIdx];
    pushKillFeed(state, banner);
    return banner;
  }
  __name(cycleHoloMapPing, "cycleHoloMapPing");
  function pullOverheadEjectHandle(state, weight, playerId, nowMs = 0) {
    if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
    const v = state.mechVitals[weight];
    const dmgState = getDamageState(v.hull, v.maxHull);
    leaveNeuralDrift(state, weight, playerId);
    const voiceCue = dispatchVoiceCue(state, "nuclear_eject");
    if (dmgState === "doomed" || dmgState === "critical") {
      const nuke = triggerNuclearEject(state, weight, playerId, nowMs);
      return { nuclear: true, voiceCue, totalDamage: nuke.totalDamage };
    }
    const player = state.players[playerId];
    if (player) ejectFromTitan(player);
    return { nuclear: false, voiceCue, totalDamage: 0 };
  }
  __name(pullOverheadEjectHandle, "pullOverheadEjectHandle");
  var WEATHER_PRESET_ORDER = [
    "golden_dusk",
    "monsoon_storm",
    "neon_night_ops",
    "red_alert_breach"
  ];
  var WEATHER_LABELS = {
    golden_dusk: "GOLDEN DUSK",
    monsoon_storm: "MONSOON STORM",
    neon_night_ops: "NEON NIGHT OPS",
    red_alert_breach: "RED ALERT BREACH"
  };
  var PILOT_GADGET_ORDER = [
    "a_wall",
    "sonar_blade",
    "holo_decoy",
    "anti_titan_turret"
  ];
  function createInitialMechModules() {
    return {
      light: { primary: "plasmacaster", ordnance: "chain_blade", defense: "phase_dash" },
      medium: { primary: "plasmacaster", ordnance: "salvo_6x", defense: "vortex_shield" },
      heavy: { primary: "rotary", ordnance: "seismic_slam", defense: "thermal_smoke" },
      sniper: { primary: "railgun", ordnance: "cluster_bomb", defense: "phase_dash" },
      support: { primary: "plasmacaster", ordnance: "salvo_6x", defense: "vortex_shield" },
      triarm: { primary: "thermal_flamer", ordnance: "chain_blade", defense: "thermal_smoke" }
    };
  }
  __name(createInitialMechModules, "createInitialMechModules");
  function swapJaegerModule(state, weight, slot, moduleId) {
    if (!state.mechModules) state.mechModules = createInitialMechModules();
    const mod = state.mechModules[weight];
    if (slot === "primary") mod.primary = moduleId;
    else if (slot === "ordnance") mod.ordnance = moduleId;
    else mod.defense = moduleId;
    pushKillFeed(state, `[MODULAR BAY] ${weight.toUpperCase()} ${slot.toUpperCase()} -> ${moduleId}`);
    return mod;
  }
  __name(swapJaegerModule, "swapJaegerModule");
  function triggerPilotGrapple(state, playerId, nodeId) {
    const nodePositions = {
      GrappleNode_1: { x: -56, y: 18.2, z: -36 },
      GrappleNode_2: { x: -56, y: 18.2, z: 36 },
      GrappleNode_3: { x: 42, y: 20, z: -28 },
      GrappleNode_4: { x: 42, y: 20, z: 28 }
    };
    const targetPos = nodePositions[nodeId] ?? { x: -56, y: 18.2, z: 0 };
    const player = state.players[playerId];
    if (player) {
      pushKillFeed(state, `[GRAPPLE ZIP] ${player.name} -> ${nodeId}`);
    }
    return { grappled: true, nodeId, targetPos };
  }
  __name(triggerPilotGrapple, "triggerPilotGrapple");
  function stealPowerBattery(state, playerId, targetId, nowMs = 0) {
    const player = state.players[playerId];
    if (!player) {
      return { stolen: false, damage: 0, targetId, carryingBattery: false };
    }
    const damage = 400;
    const resolved = targetId === SCENE_IDS.rodeoBatteries.boss || targetId === SCENE_IDS.bossSiegeUnit ? SCENE_IDS.bossSiegeUnit : targetId === SCENE_IDS.rodeoBatteries.dummy2 ? "ArmoredMechDummy_2" : "ArmoredMechDummy_1";
    if (resolved === SCENE_IDS.bossSiegeUnit) {
      applyBossDamage(state, damage, false, playerId, nowMs);
    } else {
      applyDroneHit(state, playerId, resolved, damage, nowMs);
      recordRangeShot(state, true, damage, false, nowMs);
    }
    player.carryingBattery = true;
    addDropMeter(player, 20);
    pushKillFeed(state, `[BATTERY RIPPED!] ${player.name} -> ${resolved} (400 DMG)`);
    return { stolen: true, damage, targetId: resolved, carryingBattery: true };
  }
  __name(stealPowerBattery, "stealPowerBattery");
  function deliverPowerBattery(state, playerId, friendlyWeight) {
    const player = state.players[playerId];
    if (!player || !player.carryingBattery) {
      return { delivered: false, shieldRestored: 0, coreMeter: player?.coreMeter ?? 0 };
    }
    if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
    const v = state.mechVitals[friendlyWeight];
    player.carryingBattery = false;
    const shieldRestored = 350;
    const newShield = v.shield + shieldRestored;
    if (newShield > v.maxShield) {
      v.overshield += newShield - v.maxShield;
      v.shield = v.maxShield;
    } else {
      v.shield = newShield;
    }
    player.coreMeter = Math.min(100, player.coreMeter + 25);
    pushKillFeed(state, `[BATTERY DELIVERED] +350 SHIELD & +25% CORE (${friendlyWeight.toUpperCase()})`);
    return { delivered: true, shieldRestored, coreMeter: player.coreMeter };
  }
  __name(deliverPowerBattery, "deliverPowerBattery");
  function getGadgetDamageMultiplier(state) {
    return state.activeGadget === "a_wall" ? 1.35 : 1;
  }
  __name(getGadgetDamageMultiplier, "getGadgetDamageMultiplier");
  function deployPilotGadget(state, playerId, gadget) {
    state.activeGadget = gadget;
    const player = state.players[playerId];
    const damageMultiplier = getGadgetDamageMultiplier(state);
    if (player) {
      pushKillFeed(state, `[GADGET DEPLOYED] ${player.name} -> ${gadget.toUpperCase()}`);
    }
    return { deployed: true, gadget, damageMultiplier };
  }
  __name(deployPilotGadget, "deployPilotGadget");
  function setWeatherPreset(state, preset) {
    state.weather = preset;
    pushKillFeed(state, `[WEATHER] ${WEATHER_LABELS[preset]}`);
    return preset;
  }
  __name(setWeatherPreset, "setWeatherPreset");
  function cycleWeatherPreset(state) {
    const idx = WEATHER_PRESET_ORDER.indexOf(state.weather ?? "golden_dusk");
    const next = WEATHER_PRESET_ORDER[(idx + 1) % WEATHER_PRESET_ORDER.length];
    return setWeatherPreset(state, next);
  }
  __name(cycleWeatherPreset, "cycleWeatherPreset");
  var MASTERY_CAMO_ORDER = [
    "standard",
    "obsidian_carbon",
    "shatterdome_gold",
    "mirror_chrome",
    "breach_plasma"
  ];
  var MASTERY_CAMO_LABELS = {
    standard: "STANDARD ISSUE",
    obsidian_carbon: "OBSIDIAN CARBON",
    shatterdome_gold: "SHATTERDOME GOLD",
    mirror_chrome: "MIRROR CHROME",
    breach_plasma: "BREACH PLASMA"
  };
  function selectMasteryCamo(state, camo) {
    state.activeCamo = camo;
    pushKillFeed(state, `[MASTERY CAMO] ${MASTERY_CAMO_LABELS[camo]}`);
    return camo;
  }
  __name(selectMasteryCamo, "selectMasteryCamo");
  function cycleMasteryCamo(state) {
    const idx = MASTERY_CAMO_ORDER.indexOf(state.activeCamo ?? "standard");
    const next = MASTERY_CAMO_ORDER[(idx + 1) % MASTERY_CAMO_ORDER.length];
    return selectMasteryCamo(state, next);
  }
  __name(cycleMasteryCamo, "cycleMasteryCamo");
  function recordHallOfLegends(state, playerId, score, rank, medals, nowMs = 0) {
    if (!Array.isArray(state.hallOfLegends)) state.hallOfLegends = [];
    const name = state.players[playerId]?.name ?? playerId;
    const entry = {
      playerId,
      name,
      score,
      rank,
      medals: [...medals],
      recordedAtMs: nowMs
    };
    const filtered = state.hallOfLegends.filter((e) => e.playerId !== playerId);
    filtered.push(entry);
    filtered.sort((a, b) => b.score - a.score);
    state.hallOfLegends = filtered.slice(0, 10);
    pushKillFeed(state, `[HALL OF LEGENDS] ${name} — ${rank} (${score} PTS)`);
    return state.hallOfLegends;
  }
  __name(recordHallOfLegends, "recordHallOfLegends");
  function runLaunchSoakCheck() {
    const errors = [];
    const launchModes = [
      "jaeger_brawl",
      "attrition",
      "king_of_shatterdome",
      "breach_defense",
      "reactor_convoy",
      "jaeger_duel",
      "proving_grounds"
    ];
    for (const mode of launchModes) {
      const m = createInitialMatch(mode, 1e3);
      ensurePlayer(m, "soak-p1", "SoakPilot", "militia");
      startRound(m, mode, 2e3);
      if (m.phase !== "playing" || m.mode !== mode) {
        errors.push(`mode ${mode} failed to start`);
      }
    }
    const m2 = createInitialMatch("breach_defense", 1e3);
    const p = ensurePlayer(m2, "soak-p1", "SoakPilot", "militia");
    startRound(m2, "breach_defense", 2e3);
    for (const weight of ALL_MECH_WEIGHT_KEYS) {
      p.coreMeter = 100;
      const core = activateReactorCore(m2, weight, "soak-p1", 3e3);
      if (!core.activated) {
        errors.push(`jaeger ${weight} core failed`);
      }
      resetRangeTargets(m2);
    }
    return {
      passed: errors.length === 0,
      modesChecked: launchModes.length,
      jaegersChecked: ALL_MECH_WEIGHT_KEYS.length,
      errors
    };
  }
  __name(runLaunchSoakCheck, "runLaunchSoakCheck");
  var BRAND_ORDER = [
    "valkyrie",
    "aegis",
    "ironforge",
    "apex",
    "hyperion"
  ];
  var BRAND_SPECS = {
    valkyrie: {
      id: "valkyrie",
      code: "VKD",
      label: "VALKYRIE DYNAMICS",
      shortLabel: "VKD",
      primaryHex: "#DCE4EE",
      secondaryHex: "#2563EB",
      accentHex: "#1CD6FF",
      materialPrefix: "ValkyrieDynamics"
    },
    aegis: {
      id: "aegis",
      code: "ADS",
      label: "AEGIS DEFENSE",
      shortLabel: "ADS",
      primaryHex: "#5E7C64",
      secondaryHex: "#C7B28E",
      accentHex: "#28E5C0",
      materialPrefix: "AegisDefense"
    },
    ironforge: {
      id: "ironforge",
      code: "IFH",
      label: "IRONFORGE HEAVY",
      shortLabel: "IFH",
      primaryHex: "#5A6573",
      secondaryHex: "#F59E0B",
      accentHex: "#FF6A2B",
      materialPrefix: "IronforgeHeavy"
    },
    apex: {
      id: "apex",
      code: "AVS",
      label: "APEX SYNDICATE",
      shortLabel: "AVS",
      primaryHex: "#3E444E",
      secondaryHex: "#E11D48",
      accentHex: "#FF5A26",
      materialPrefix: "ApexSyndicate"
    },
    hyperion: {
      id: "hyperion",
      code: "HPL",
      label: "HYPERION LABS",
      shortLabel: "HPL",
      primaryHex: "#333A45",
      secondaryHex: "#F5C542",
      accentHex: "#FFB82E",
      materialPrefix: "HyperionLabs"
    }
  };
  var MECH_SPECS = {
    strider: {
      id: "strider",
      titanClass: "striker",
      weightClass: "LIGHT",
      callsign: "VKD-01 STRIDER",
      defaultBrand: "valkyrie",
      label: "STRIDER",
      sceneId: SCENE_IDS.mechs.strider,
      topSpeedMps: 11,
      turnRateDegPerSec: 110,
      dashImpulse: 16,
      dashRechargeMs: 3500,
      fireRateRps: 4.5,
      damagePerShot: 55,
      primaryBurstCount: 3,
      theoreticalDps: Math.round(4.5 * 55),
      maxHp: 820,
      maxShield: 200,
      doomedHp: 180,
      dashes: 3,
      primaryWeapon: "Twin Plasma Pulse Repeaters",
      ordnance: "Arc Chain-Blade Shockwave",
      ordnanceSpec: {
        id: "chain_blade",
        label: "Arc Chain-Blade Shockwave",
        projectiles: 3,
        damagePerHit: 85,
        splashRadiusM: 18,
        cooldownMs: 5e3,
        coreGain: 18
      },
      coreName: "Sword Core"
    },
    vanguard: {
      id: "vanguard",
      titanClass: "vanguard",
      weightClass: "MEDIUM",
      callsign: "ADS-02 VANGUARD",
      defaultBrand: "aegis",
      label: "VANGUARD",
      sceneId: SCENE_IDS.mechs.vanguard,
      topSpeedMps: 8.5,
      turnRateDegPerSec: 80,
      dashImpulse: 12,
      dashRechargeMs: 4500,
      fireRateRps: 6,
      damagePerShot: 45,
      primaryBurstCount: 1,
      theoreticalDps: Math.round(6 * 45),
      maxHp: 1e3,
      maxShield: 300,
      doomedHp: 220,
      dashes: 2,
      primaryWeapon: "I-19 Plasmacaster",
      ordnance: "6-Tube Micro-Missile Salvo",
      ordnanceSpec: {
        id: "missile_salvo",
        label: "6-Tube Micro-Missile Salvo",
        projectiles: 6,
        damagePerHit: 48,
        splashRadiusM: 12,
        cooldownMs: 6500,
        coreGain: 22
      },
      coreName: "Upgrade Core"
    },
    colossus: {
      id: "colossus",
      titanClass: "heavy",
      weightClass: "HEAVY",
      callsign: "IFH-03 COLOSSUS",
      defaultBrand: "ironforge",
      label: "COLOSSUS",
      sceneId: SCENE_IDS.mechs.colossus,
      topSpeedMps: 6,
      turnRateDegPerSec: 55,
      dashImpulse: 8,
      dashRechargeMs: 6e3,
      fireRateRps: 10,
      damagePerShot: 32,
      primaryBurstCount: 5,
      theoreticalDps: Math.round(10 * 32),
      maxHp: 1350,
      maxShield: 400,
      doomedHp: 280,
      dashes: 1,
      primaryWeapon: "6-Barrel Rotary Autocannon",
      ordnance: "Seismic Ground Slam",
      ordnanceSpec: {
        id: "seismic_slam",
        label: "Seismic Ground Slam",
        projectiles: 4,
        damagePerHit: 110,
        splashRadiusM: 35,
        cooldownMs: 7500,
        coreGain: 25
      },
      coreName: "Smart Core"
    },
    phantom: {
      id: "phantom",
      titanClass: "striker",
      weightClass: "SNIPER",
      callsign: "VKD-04 PHANTOM",
      defaultBrand: "valkyrie",
      label: "PHANTOM",
      sceneId: SCENE_IDS.mechs.phantom,
      topSpeedMps: 10.2,
      turnRateDegPerSec: 95,
      dashImpulse: 15,
      dashRechargeMs: 3800,
      fireRateRps: 1.5,
      damagePerShot: 165,
      primaryBurstCount: 1,
      theoreticalDps: Math.round(1.5 * 165),
      maxHp: 880,
      maxShield: 380,
      doomedHp: 190,
      dashes: 2,
      primaryWeapon: "Electromagnetic Railgun",
      ordnance: "Optical Cloak",
      ordnanceSpec: {
        id: "optical_cloak",
        label: "Optical Cloak + Rail Overcharge",
        projectiles: 2,
        damagePerHit: 145,
        splashRadiusM: 8,
        cooldownMs: 6e3,
        coreGain: 20
      },
      coreName: "Rail Core"
    },
    aegisPrime: {
      id: "aegisPrime",
      titanClass: "vanguard",
      weightClass: "SUPPORT",
      callsign: "ADS-05 AEGIS-PRIME",
      defaultBrand: "aegis",
      label: "AEGIS-PRIME",
      sceneId: SCENE_IDS.mechs.aegisPrime,
      topSpeedMps: 7.8,
      turnRateDegPerSec: 72,
      dashImpulse: 11,
      dashRechargeMs: 4500,
      fireRateRps: 4,
      damagePerShot: 52,
      primaryBurstCount: 2,
      theoreticalDps: Math.round(4 * 52),
      maxHp: 1280,
      maxShield: 620,
      doomedHp: 240,
      dashes: 2,
      primaryWeapon: "Ally Repair Beam Caster",
      ordnance: "Energy Dome Shield",
      ordnanceSpec: {
        id: "energy_dome",
        label: "Energy Dome Shield",
        projectiles: 2,
        damagePerHit: 75,
        splashRadiusM: 22,
        cooldownMs: 7e3,
        coreGain: 22
      },
      coreName: "Aegis Core"
    },
    typhoonX: {
      id: "typhoonX",
      titanClass: "striker",
      weightClass: "TRI-ARM",
      callsign: "AVS-06 TYPHOON-X",
      defaultBrand: "apex",
      label: "TYPHOON-X",
      sceneId: SCENE_IDS.mechs.typhoonX,
      topSpeedMps: 9.6,
      turnRateDegPerSec: 102,
      dashImpulse: 14,
      dashRechargeMs: 3400,
      fireRateRps: 6.5,
      damagePerShot: 46,
      primaryBurstCount: 3,
      theoreticalDps: Math.round(6.5 * 46),
      maxHp: 1040,
      maxShield: 400,
      doomedHp: 210,
      dashes: 3,
      primaryWeapon: "Twin Plasma Saw-Blades + Plasma Cannon",
      ordnance: "Thundercloud Saw Cleave",
      ordnanceSpec: {
        id: "plasma_saw_cleave",
        label: "Thundercloud Saw Cleave",
        projectiles: 4,
        damagePerHit: 95,
        splashRadiusM: 20,
        cooldownMs: 5500,
        coreGain: 24
      },
      coreName: "Sawstorm Core"
    }
  };
  var MECH_CONSOLE_SPECS = {
    light: {
      weight: "light",
      mechClass: "strider",
      weaponKind: "mech_light",
      sceneId: SCENE_IDS.mechs.strider,
      dashImpulse: MECH_SPECS.strider.dashImpulse
    },
    medium: {
      weight: "medium",
      mechClass: "vanguard",
      weaponKind: "mech_medium",
      sceneId: SCENE_IDS.mechs.vanguard,
      dashImpulse: MECH_SPECS.vanguard.dashImpulse
    },
    heavy: {
      weight: "heavy",
      mechClass: "colossus",
      weaponKind: "mech_heavy",
      sceneId: SCENE_IDS.mechs.colossus,
      dashImpulse: MECH_SPECS.colossus.dashImpulse
    },
    sniper: {
      weight: "sniper",
      mechClass: "phantom",
      weaponKind: "mech_sniper",
      sceneId: SCENE_IDS.mechs.phantom,
      dashImpulse: MECH_SPECS.phantom.dashImpulse
    },
    support: {
      weight: "support",
      mechClass: "aegisPrime",
      weaponKind: "mech_support",
      sceneId: SCENE_IDS.mechs.aegisPrime,
      dashImpulse: MECH_SPECS.aegisPrime.dashImpulse
    },
    triarm: {
      weight: "triarm",
      mechClass: "typhoonX",
      weaponKind: "mech_triarm",
      sceneId: SCENE_IDS.mechs.typhoonX,
      dashImpulse: MECH_SPECS.typhoonX.dashImpulse
    }
  };
  function selectNextLiveRangeTarget(state) {
    const priorityOrder = [
      "ArmoredMechDummy_1",
      "ArmoredMechDummy_2",
      "RangeTarget_25m",
      "RangeTarget_50m",
      "RangeTarget_75m",
      ...SCENE_IDS.targetDrones
    ];
    for (const id of priorityOrder) {
      if (state.drones?.[id]?.alive) return id;
    }
    return null;
  }
  __name(selectNextLiveRangeTarget, "selectNextLiveRangeTarget");
  function listLiveRangeTargets(state) {
    const priorityOrder = [
      "ArmoredMechDummy_1",
      "ArmoredMechDummy_2",
      "RangeTarget_25m",
      "RangeTarget_50m",
      "RangeTarget_75m",
      ...SCENE_IDS.targetDrones
    ];
    return priorityOrder.filter((id) => Boolean(state.drones?.[id]?.alive));
  }
  __name(listLiveRangeTargets, "listLiveRangeTargets");
  function createInitialMechDash() {
    return {
      light: {
        charges: MECH_SPECS.strider.dashes,
        maxCharges: MECH_SPECS.strider.dashes,
        rechargeMs: MECH_SPECS.strider.dashRechargeMs,
        nextRechargeAtMs: 0,
        ordnanceReadyAtMs: 0
      },
      medium: {
        charges: MECH_SPECS.vanguard.dashes,
        maxCharges: MECH_SPECS.vanguard.dashes,
        rechargeMs: MECH_SPECS.vanguard.dashRechargeMs,
        nextRechargeAtMs: 0,
        ordnanceReadyAtMs: 0
      },
      heavy: {
        charges: MECH_SPECS.colossus.dashes,
        maxCharges: MECH_SPECS.colossus.dashes,
        rechargeMs: MECH_SPECS.colossus.dashRechargeMs,
        nextRechargeAtMs: 0,
        ordnanceReadyAtMs: 0
      },
      sniper: {
        charges: MECH_SPECS.phantom.dashes,
        maxCharges: MECH_SPECS.phantom.dashes,
        rechargeMs: MECH_SPECS.phantom.dashRechargeMs,
        nextRechargeAtMs: 0,
        ordnanceReadyAtMs: 0
      },
      support: {
        charges: MECH_SPECS.aegisPrime.dashes,
        maxCharges: MECH_SPECS.aegisPrime.dashes,
        rechargeMs: MECH_SPECS.aegisPrime.dashRechargeMs,
        nextRechargeAtMs: 0,
        ordnanceReadyAtMs: 0
      },
      triarm: {
        charges: MECH_SPECS.typhoonX.dashes,
        maxCharges: MECH_SPECS.typhoonX.dashes,
        rechargeMs: MECH_SPECS.typhoonX.dashRechargeMs,
        nextRechargeAtMs: 0,
        ordnanceReadyAtMs: 0
      }
    };
  }
  __name(createInitialMechDash, "createInitialMechDash");
  function tickDashRecharge(state, nowMs) {
    if (!state.mechDash) {
      state.mechDash = createInitialMechDash();
    }
    for (const key of ALL_MECH_WEIGHT_KEYS) {
      const dash = state.mechDash[key];
      if (!dash) continue;
      while (dash.charges < dash.maxCharges && dash.nextRechargeAtMs > 0 && nowMs >= dash.nextRechargeAtMs) {
        dash.charges += 1;
        dash.nextRechargeAtMs = dash.charges < dash.maxCharges ? dash.nextRechargeAtMs + dash.rechargeMs : 0;
      }
    }
  }
  __name(tickDashRecharge, "tickDashRecharge");
  function consumeDashCharge(state, weight, nowMs) {
    tickDashRecharge(state, nowMs);
    const dash = state.mechDash[weight];
    if (dash.charges <= 0) {
      return {
        ok: false,
        chargesLeft: 0,
        maxCharges: dash.maxCharges,
        nextRechargeAtMs: dash.nextRechargeAtMs
      };
    }
    const wasFull = dash.charges === dash.maxCharges;
    dash.charges -= 1;
    if (wasFull || dash.nextRechargeAtMs === 0) {
      dash.nextRechargeAtMs = nowMs + dash.rechargeMs;
    }
    return {
      ok: true,
      chargesLeft: dash.charges,
      maxCharges: dash.maxCharges,
      nextRechargeAtMs: dash.nextRechargeAtMs
    };
  }
  __name(consumeDashCharge, "consumeDashCharge");
  function applyOrdnanceStrike(state, attackerUid, weight, nowMs) {
    tickDashRecharge(state, nowMs);
    const consoleSpec = MECH_CONSOLE_SPECS[weight];
    const mechSpec = MECH_SPECS[consoleSpec.mechClass];
    const ord = mechSpec.ordnanceSpec;
    const dash = state.mechDash[weight];
    const attacker = state.players[attackerUid];
    if (nowMs < dash.ordnanceReadyAtMs) {
      return {
        fired: false,
        ordnanceId: ord.id,
        cooldownRemainingMs: dash.ordnanceReadyAtMs - nowMs,
        hits: 0,
        totalDamage: 0,
        targetsDestroyed: 0,
        coreMeter: attacker?.coreMeter ?? 0,
        hitTargetIds: []
      };
    }
    dash.ordnanceReadyAtMs = nowMs + ord.cooldownMs;
    const liveTargets = listLiveRangeTargets(state);
    let hits = 0;
    let totalDamage = 0;
    let targetsDestroyed = 0;
    const hitTargetIds = [];
    if (ord.id === "seismic_slam") {
      const targetsToHit = liveTargets.slice(0, 6);
      for (const targetId of targetsToHit) {
        const res = applyDroneHit(state, attackerUid, targetId, ord.damagePerHit, nowMs);
        recordRangeShot(state, res.hit, res.hit ? ord.damagePerHit : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += ord.damagePerHit;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    } else if (ord.id === "missile_salvo") {
      for (let i = 0; i < ord.projectiles; i++) {
        const currentLive = listLiveRangeTargets(state);
        if (currentLive.length === 0) {
          recordRangeShot(state, false, 0, false, nowMs);
          continue;
        }
        const targetId = currentLive[i % currentLive.length];
        const res = applyDroneHit(state, attackerUid, targetId, ord.damagePerHit, nowMs);
        recordRangeShot(state, res.hit, res.hit ? ord.damagePerHit : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += ord.damagePerHit;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    } else {
      const targetsToHit = liveTargets.slice(0, ord.projectiles);
      for (const targetId of targetsToHit) {
        const res = applyDroneHit(state, attackerUid, targetId, ord.damagePerHit, nowMs);
        recordRangeShot(state, res.hit, res.hit ? ord.damagePerHit : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += ord.damagePerHit;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    }
    if (attacker) {
      attacker.coreMeter = Math.min(100, attacker.coreMeter + ord.coreGain);
      pushKillFeed(state, `${attacker.name} -> ${ord.label} (${totalDamage} DMG)`);
    }
    return {
      fired: true,
      ordnanceId: ord.id,
      cooldownRemainingMs: 0,
      hits,
      totalDamage,
      targetsDestroyed,
      coreMeter: attacker?.coreMeter ?? 0,
      hitTargetIds
    };
  }
  __name(applyOrdnanceStrike, "applyOrdnanceStrike");
  var WEAPON_DAMAGE = {
    carbine: 35,
    smg: 25,
    launcher: 120,
    charge_rifle: 90,
    archer_rocket: 140,
    mech_light: MECH_SPECS.strider.damagePerShot,
    mech_medium: MECH_SPECS.vanguard.damagePerShot,
    mech_heavy: MECH_SPECS.colossus.damagePerShot,
    mech_sniper: MECH_SPECS.phantom.damagePerShot,
    mech_support: MECH_SPECS.aegisPrime.damagePerShot,
    mech_triarm: MECH_SPECS.typhoonX.damagePerShot
  };
  function isPilotAntiTitanWeapon(weapon) {
    return weapon === "charge_rifle" || weapon === "archer_rocket" || weapon === "launcher";
  }
  __name(isPilotAntiTitanWeapon, "isPilotAntiTitanWeapon");
  var TITAN_SPECS = {
    vanguard: {
      id: "vanguard",
      mechClass: "vanguard",
      callsign: MECH_SPECS.vanguard.callsign,
      label: "VANGUARD",
      maxHp: MECH_SPECS.vanguard.maxHp,
      maxShield: MECH_SPECS.vanguard.maxShield,
      doomedHp: MECH_SPECS.vanguard.doomedHp,
      dashes: MECH_SPECS.vanguard.dashes,
      topSpeedMps: MECH_SPECS.vanguard.topSpeedMps,
      turnRateDegPerSec: MECH_SPECS.vanguard.turnRateDegPerSec,
      dashImpulse: MECH_SPECS.vanguard.dashImpulse,
      fireRateRps: MECH_SPECS.vanguard.fireRateRps,
      damagePerShot: MECH_SPECS.vanguard.damagePerShot,
      primaryWeapon: MECH_SPECS.vanguard.primaryWeapon,
      ordnance: MECH_SPECS.vanguard.ordnance,
      coreName: MECH_SPECS.vanguard.coreName
    },
    striker: {
      id: "striker",
      mechClass: "strider",
      callsign: MECH_SPECS.strider.callsign,
      label: "STRIDER",
      maxHp: MECH_SPECS.strider.maxHp,
      maxShield: MECH_SPECS.strider.maxShield,
      doomedHp: MECH_SPECS.strider.doomedHp,
      dashes: MECH_SPECS.strider.dashes,
      topSpeedMps: MECH_SPECS.strider.topSpeedMps,
      turnRateDegPerSec: MECH_SPECS.strider.turnRateDegPerSec,
      dashImpulse: MECH_SPECS.strider.dashImpulse,
      fireRateRps: MECH_SPECS.strider.fireRateRps,
      damagePerShot: MECH_SPECS.strider.damagePerShot,
      primaryWeapon: MECH_SPECS.strider.primaryWeapon,
      ordnance: MECH_SPECS.strider.ordnance,
      coreName: MECH_SPECS.strider.coreName
    },
    heavy: {
      id: "heavy",
      mechClass: "colossus",
      callsign: MECH_SPECS.colossus.callsign,
      label: "COLOSSUS",
      maxHp: MECH_SPECS.colossus.maxHp,
      maxShield: MECH_SPECS.colossus.maxShield,
      doomedHp: MECH_SPECS.colossus.doomedHp,
      dashes: MECH_SPECS.colossus.dashes,
      topSpeedMps: MECH_SPECS.colossus.topSpeedMps,
      turnRateDegPerSec: MECH_SPECS.colossus.turnRateDegPerSec,
      dashImpulse: MECH_SPECS.colossus.dashImpulse,
      fireRateRps: MECH_SPECS.colossus.fireRateRps,
      damagePerShot: MECH_SPECS.colossus.damagePerShot,
      primaryWeapon: MECH_SPECS.colossus.primaryWeapon,
      ordnance: MECH_SPECS.colossus.ordnance,
      coreName: MECH_SPECS.colossus.coreName
    }
  };
  var MODE_CONFIG = {
    tdm: { label: "TEAM DEATHMATCH", scoreLimit: 30, durationSec: 300 },
    attrition: { label: "ATTRITION", scoreLimit: 150, durationSec: 360 },
    titanBrawl: { label: "TITAN BRAWL", scoreLimit: 12, durationSec: 300 },
    gauntlet: { label: "GAUNTLET TIME-TRIAL", scoreLimit: 1, durationSec: 120 },
    jaeger_brawl: { label: "JAEGER BRAWL", scoreLimit: 15, durationSec: 300 },
    king_of_shatterdome: { label: "KING OF SHATTERDOME", scoreLimit: 200, durationSec: 360 },
    breach_defense: { label: "BREACH DEFENSE", scoreLimit: 5, durationSec: 480 },
    reactor_convoy: { label: "REACTOR CONVOY", scoreLimit: 100, durationSec: 420 },
    jaeger_duel: { label: "JAEGER DUEL COLISEUM", scoreLimit: 5, durationSec: 300 },
    proving_grounds: { label: "PROVING GROUNDS", scoreLimit: 999, durationSec: 600 }
  };
  var KAIJU_TELEGRAPH_MS = 2500;
  var KAIJU_STAGGER_MS = 4e3;
  var KAIJU_RECOVER_MS = 1500;
  function createInitialBreach() {
    return {
      wave: 1,
      maxWaves: 5,
      waveEnemiesRemaining: 6,
      bossActive: false,
      bossPhase: 1,
      bossKneeLeftHp: 1200,
      bossKneeRightHp: 1200,
      bossDorsalVentHp: 1500,
      bossHp: BOSS_MAX_HP,
      bossMaxHp: BOSS_MAX_HP,
      bossShield: BOSS_MAX_SHIELD,
      bossMaxShield: BOSS_MAX_SHIELD,
      victory: false,
      kaijuPhase: "coastal_breach",
      staggerPhase: "idle",
      telegraphTargetPart: null,
      telegraphUntilMs: 0,
      staggerUntilMs: 0,
      recoverUntilMs: 0,
      weakPointWindowOpen: false,
      staggerCount: 0,
      kaijuActionLabel: "STANDBY"
    };
  }
  __name(createInitialBreach, "createInitialBreach");
  function pickNextTelegraphPart(b) {
    if (b.bossKneeLeftHp > 0) return "kneeL";
    if (b.bossKneeRightHp > 0) return "kneeR";
    if (b.bossDorsalVentHp > 0) return "dorsal";
    return "core";
  }
  __name(pickNextTelegraphPart, "pickNextTelegraphPart");
  function stepKaijuTelegraph(state, nowMs) {
    if (!state.breach) state.breach = createInitialBreach();
    const b = state.breach;
    const inGrace = state.deployGraceUntilMs !== void 0 && nowMs < state.deployGraceUntilMs;
    if (state.phase !== "playing" || inGrace || !b.bossActive || b.bossHp <= 0 || b.victory) {
      return {
        staggerPhase: b.staggerPhase ?? "idle",
        targetPart: b.telegraphTargetPart ?? null,
        weakPointWindowOpen: Boolean(b.weakPointWindowOpen),
        transitioned: false,
        label: b.kaijuActionLabel ?? "STANDBY"
      };
    }
    const cur = b.staggerPhase ?? "idle";
    let transitioned = false;
    if (cur === "idle") {
      b.staggerPhase = "telegraph";
      b.telegraphTargetPart = pickNextTelegraphPart(b);
      b.telegraphUntilMs = nowMs + KAIJU_TELEGRAPH_MS;
      b.weakPointWindowOpen = false;
      b.kaijuActionLabel = `TELEGRAPH: STRIKE ${b.telegraphTargetPart.toUpperCase()}`;
      pushKillFeed(state, `[KAIJU TELEGRAPH] ${b.kaijuActionLabel}`);
      transitioned = true;
    } else if (cur === "telegraph" && nowMs >= (b.telegraphUntilMs ?? 0)) {
      b.staggerPhase = "recover";
      b.telegraphTargetPart = null;
      b.recoverUntilMs = nowMs + KAIJU_RECOVER_MS;
      b.weakPointWindowOpen = false;
      b.kaijuActionLabel = "RECOVERING STANCE";
      transitioned = true;
    } else if (cur === "staggered" && nowMs >= (b.staggerUntilMs ?? 0)) {
      b.staggerPhase = "recover";
      b.weakPointWindowOpen = false;
      b.recoverUntilMs = nowMs + KAIJU_RECOVER_MS;
      b.kaijuActionLabel = "RECOVERING FROM STAGGER";
      transitioned = true;
    } else if (cur === "recover" && nowMs >= (b.recoverUntilMs ?? 0)) {
      b.staggerPhase = "idle";
      b.telegraphTargetPart = null;
      b.weakPointWindowOpen = false;
      b.kaijuActionLabel = "PATROLLING BREACH";
      transitioned = true;
    }
    return {
      staggerPhase: b.staggerPhase ?? "idle",
      targetPart: b.telegraphTargetPart ?? null,
      weakPointWindowOpen: Boolean(b.weakPointWindowOpen),
      transitioned,
      label: b.kaijuActionLabel ?? "STANDBY"
    };
  }
  __name(stepKaijuTelegraph, "stepKaijuTelegraph");
  function createInitialConvoy() {
    return { progressPct: 0, escorting: false, delivered: false };
  }
  __name(createInitialConvoy, "createInitialConvoy");
  function createInitialDuel() {
    return { queue: [], championId: null, winStreak: 0, countdownSec: 0, active: false };
  }
  __name(createInitialDuel, "createInitialDuel");
  function applyBossPartDamage(state, part, dmg, attackerUid, nowMs = 0) {
    if (!state.breach) state.breach = createInitialBreach();
    const b = state.breach;
    b.bossActive = true;
    let phaseTriggered = false;
    let staggerTriggered = false;
    const prevKneeL = b.bossKneeLeftHp;
    const prevKneeR = b.bossKneeRightHp;
    const prevDorsal = b.bossDorsalVentHp;
    if (part === "kneeL") {
      b.bossKneeLeftHp = Math.max(0, b.bossKneeLeftHp - dmg);
    } else if (part === "kneeR") {
      b.bossKneeRightHp = Math.max(0, b.bossKneeRightHp - dmg);
    } else if (part === "dorsal") {
      b.bossDorsalVentHp = Math.max(0, b.bossDorsalVentHp - dmg);
    }
    const brokePartNow = prevKneeL > 0 && b.bossKneeLeftHp === 0 || prevKneeR > 0 && b.bossKneeRightHp === 0 || prevDorsal > 0 && b.bossDorsalVentHp === 0;
    const hitTelegraph = b.staggerPhase === "telegraph" && b.telegraphTargetPart === part && dmg > 0;
    if ((brokePartNow || hitTelegraph) && b.staggerPhase !== "staggered") {
      b.staggerPhase = "staggered";
      b.staggerUntilMs = nowMs + KAIJU_STAGGER_MS;
      b.weakPointWindowOpen = true;
      b.telegraphTargetPart = null;
      b.staggerCount = (b.staggerCount ?? 0) + 1;
      b.kaijuActionLabel = "STAGGERED — CORE EXPOSED";
      staggerTriggered = true;
      dispatchVoiceCue(state, "weakpoint_crit");
    }
    const brokenParts = (b.bossKneeLeftHp <= 0 ? 1 : 0) + (b.bossKneeRightHp <= 0 ? 1 : 0) + (b.bossDorsalVentHp <= 0 ? 1 : 0);
    if (b.bossPhase === 1 && brokenParts >= 1) {
      b.bossPhase = 2;
      phaseTriggered = true;
      pushKillFeed(state, "[PHASE 2: CATEGORY-IV ENRAGED!] 2.0x CHEST CORE CRIT EXPOSED!");
    }
    const isCore = part === "core";
    const effectiveDmg = isCore && (b.bossPhase === 2 || b.weakPointWindowOpen) ? Math.round(dmg * BOSS_PHASE2_CRIT_MULTIPLIER / WEAKPOINT_CRIT_MULTIPLIER) : dmg;
    const res = applyBossDamage(state, effectiveDmg, true, attackerUid, nowMs);
    b.kaijuPhase = resolveKaijuBreachPhase(state).id;
    return {
      ...res,
      bossPhase: b.bossPhase,
      phaseTriggered,
      staggerTriggered,
      staggerPhase: b.staggerPhase ?? "idle"
    };
  }
  __name(applyBossPartDamage, "applyBossPartDamage");
  function tickReactorConvoy(state, deltaPct) {
    if (!state.convoy) state.convoy = createInitialConvoy();
    if (state.convoy.delivered || deltaPct <= 0) return state.convoy;
    state.convoy.escorting = true;
    const prev = state.convoy.progressPct;
    state.convoy.progressPct = Math.min(100, Math.round((prev + deltaPct) * 10) / 10);
    if (prev < 50 && state.convoy.progressPct >= 50) {
      pushKillFeed(state, "[REACTOR CONVOY] 50% CHECKPOINT REACHED");
    }
    if (state.convoy.progressPct >= 100) {
      state.convoy.delivered = true;
      state.convoy.escorting = false;
      state.militiaScore += 100;
      pushKillFeed(state, "[REACTOR CONVOY DELIVERED!] EAST BREACH SEALED");
      if (state.mode === "reactor_convoy") {
        endRoundToPostmatch(state);
      }
    }
    return state.convoy;
  }
  __name(tickReactorConvoy, "tickReactorConvoy");
  function queueForDuel(state, playerId) {
    if (!state.duel) state.duel = createInitialDuel();
    if (!state.duel.queue.includes(playerId)) {
      state.duel.queue.push(playerId);
      pushKillFeed(state, `[DUEL COLISEUM] ${playerId} JOINED QUEUE (${state.duel.queue.length})`);
    }
    if (state.duel.queue.length >= 2 && !state.duel.active) {
      state.duel.active = true;
      state.duel.countdownSec = 3;
      pushKillFeed(state, "[DUEL COLISEUM] MATCH STARTING IN 3... 2... 1...");
    }
    return state.duel;
  }
  __name(queueForDuel, "queueForDuel");
  function recordDuelWinner(state, winnerId) {
    if (!state.duel) state.duel = createInitialDuel();
    if (state.duel.championId === winnerId) {
      state.duel.winStreak += 1;
    } else {
      state.duel.championId = winnerId;
      state.duel.winStreak = 1;
    }
    state.duel.active = false;
    state.duel.countdownSec = 0;
    state.duel.queue = state.duel.queue.filter((id) => id === winnerId);
    pushKillFeed(state, `[DUEL CHAMPION] ${winnerId} (${state.duel.winStreak} WIN STREAK)`);
    return state.duel;
  }
  __name(recordDuelWinner, "recordDuelWinner");
  function traversePilotTunnel(state, playerId, entryId) {
    const routes = {
      TunnelEntry_West: { destId: "TunnelEntry_Center", destPos: { x: 0, y: 1.2, z: 0 } },
      TunnelEntry_Center: { destId: "TunnelEntry_East", destPos: { x: 54, y: 1.2, z: 0 } },
      TunnelEntry_East: { destId: "TunnelEntry_West", destPos: { x: -54, y: 1.2, z: -28 } }
    };
    const next = routes[entryId] ?? routes.TunnelEntry_West;
    const player = state.players[playerId];
    if (player) {
      pushKillFeed(state, `[PILOT TUNNEL] ${player.name} -> ${next.destId}`);
    }
    return next;
  }
  __name(traversePilotTunnel, "traversePilotTunnel");
  function triggerCraneCrateDrop(state, playerId, weight = "medium") {
    const rep = activateSupplyPod(state, "repair", playerId, weight);
    const core = activateSupplyPod(state, "core", playerId, weight);
    pushKillFeed(state, "[CRANE SUPPLY DROP] FULL REPAIR + +50% REACTOR CORE");
    return { dropped: true, coreMeter: core.coreMeter, hull: rep.hull, shield: rep.shield };
  }
  __name(triggerCraneCrateDrop, "triggerCraneCrateDrop");
  function createInitialFuelCells() {
    const cells = {};
    for (const id of SCENE_IDS.fuelCells) {
      cells[id] = { id, alive: true, respawnAtMs: 0 };
    }
    return cells;
  }
  __name(createInitialFuelCells, "createInitialFuelCells");
  function startBreachWave(state, wave) {
    const clamped = Math.max(1, Math.min(5, Math.floor(wave)));
    if (!state.breach) state.breach = createInitialBreach();
    state.breach.wave = clamped;
    state.breach.waveEnemiesRemaining = 4 + clamped * 2;
    state.breach.victory = false;
    state.drones = createInitialDrones();
    if (clamped >= 5) {
      state.breach.bossActive = true;
      state.breach.bossPhase = 1;
      state.breach.bossKneeLeftHp = 1200;
      state.breach.bossKneeRightHp = 1200;
      state.breach.bossDorsalVentHp = 1500;
      state.breach.bossHp = BOSS_MAX_HP;
      state.breach.bossShield = BOSS_MAX_SHIELD;
      state.breach.kaijuPhase = resolveKaijuBreachPhase(state).id;
      pushKillFeed(state, "[BREACH WAVE 5] 40m CATEGORY-IV MEGA-BOSS DEPLOYED!");
    } else {
      state.breach.bossActive = false;
      state.breach.kaijuPhase = resolveKaijuBreachPhase(state).id;
      pushKillFeed(state, `[BREACH WAVE ${clamped}/5] ${state.breach.waveEnemiesRemaining} HOSTILES INBOUND`);
    }
    return state.breach;
  }
  __name(startBreachWave, "startBreachWave");
  function applyBossDamage(state, dmg, isWeakpoint, attackerUid, nowMs = 0) {
    if (!state.breach) state.breach = createInitialBreach();
    const b = state.breach;
    if (dmg <= 0 || b.bossHp <= 0) {
      return {
        hit: false,
        isCrit: isWeakpoint,
        finalDamage: 0,
        shieldAbsorbed: 0,
        hullDamage: 0,
        defeated: b.bossHp <= 0,
        bossHp: b.bossHp,
        bossShield: b.bossShield
      };
    }
    b.bossActive = true;
    const finalDamage = isWeakpoint ? Math.round(dmg * WEAKPOINT_CRIT_MULTIPLIER) : Math.round(dmg);
    let remaining = finalDamage;
    let shieldAbsorbed = 0;
    if (b.bossShield > 0) {
      shieldAbsorbed = Math.min(b.bossShield, remaining);
      b.bossShield -= shieldAbsorbed;
      remaining -= shieldAbsorbed;
    }
    const hullDamage = Math.min(b.bossHp, remaining);
    b.bossHp = Math.max(0, b.bossHp - hullDamage);
    b.kaijuPhase = resolveKaijuBreachPhase(state).id;
    const uid = attackerUid ?? Object.keys(state.players)[0];
    const attacker = uid ? state.players[uid] : void 0;
    recordRangeShot(state, true, finalDamage, b.bossHp <= 0, nowMs);
    if (isWeakpoint) {
      state.rangeTelemetry.critsLanded += 1;
      if (attacker) {
        attacker.coreMeter = Math.min(100, attacker.coreMeter + WEAKPOINT_CORE_BONUS);
        pushKillFeed(state, `[CRIT] ${attacker.name} -> BOSS CORE (${finalDamage} DMG)`);
      }
    }
    const defeated = b.bossHp <= 0;
    if (defeated) {
      b.bossActive = false;
      b.victory = true;
      state.militiaScore += 50;
      if (attacker) attacker.kills += 1;
      pushKillFeed(state, "[BREACH VICTORY] 32m BOSS SIEGE UNIT DESTROYED!");
      if (state.mode === "breach_defense") {
        endRoundToPostmatch(state);
      }
    }
    return {
      hit: true,
      isCrit: isWeakpoint,
      finalDamage,
      shieldAbsorbed,
      hullDamage,
      defeated,
      bossHp: b.bossHp,
      bossShield: b.bossShield
    };
  }
  __name(applyBossDamage, "applyBossDamage");
  function tickFuelCellRespawns(state, nowMs) {
    if (!state.fuelCells) state.fuelCells = createInitialFuelCells();
    const respawned = [];
    for (const cell of Object.values(state.fuelCells)) {
      if (!cell.alive && cell.respawnAtMs > 0 && nowMs >= cell.respawnAtMs) {
        cell.alive = true;
        cell.respawnAtMs = 0;
        respawned.push(cell.id);
      }
    }
    return respawned;
  }
  __name(tickFuelCellRespawns, "tickFuelCellRespawns");
  function triggerFuelCellExplosion(state, cellId, attackerUid, nowMs = 0) {
    tickFuelCellRespawns(state, nowMs);
    const cell = state.fuelCells?.[cellId];
    if (!cell || !cell.alive) {
      return { exploded: false, cellId, splashHits: 0, totalSplashDamage: 0, respawnAtMs: cell?.respawnAtMs ?? 0 };
    }
    cell.alive = false;
    cell.respawnAtMs = nowMs + FUEL_CELL_RESPAWN_MS;
    const uid = attackerUid ?? Object.keys(state.players)[0] ?? "local-pilot";
    let splashHits = 0;
    let totalSplashDamage = 0;
    const targets = listLiveRangeTargets(state).slice(0, 3);
    for (const targetId of targets) {
      const res = applyDroneHit(state, uid, targetId, FUEL_CELL_SPLASH_DAMAGE, nowMs);
      if (res.hit) {
        splashHits += 1;
        totalSplashDamage += FUEL_CELL_SPLASH_DAMAGE;
        recordRangeShot(state, true, FUEL_CELL_SPLASH_DAMAGE, res.destroyed, nowMs);
      }
    }
    if (state.breach?.bossActive && state.breach.bossHp > 0) {
      const bossRes = applyBossDamage(state, FUEL_CELL_SPLASH_DAMAGE, false, uid, nowMs);
      if (bossRes.hit) {
        splashHits += 1;
        totalSplashDamage += bossRes.finalDamage;
      }
    }
    pushKillFeed(state, `[CHAIN EXPLOSION] ${cellId} (${totalSplashDamage} SPLASH DMG)`);
    return {
      exploded: true,
      cellId,
      splashHits,
      totalSplashDamage,
      respawnAtMs: cell.respawnAtMs
    };
  }
  __name(triggerFuelCellExplosion, "triggerFuelCellExplosion");
  function activateSupplyPod(state, podKind, playerId, weight = "medium") {
    if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
    const player = state.players[playerId];
    const vitals = state.mechVitals[weight];
    if (podKind === "core") {
      if (!player) {
        return { applied: false, podKind, coreMeter: 0, hull: vitals.hull, shield: vitals.shield };
      }
      player.coreMeter = Math.min(100, player.coreMeter + 50);
      pushKillFeed(state, `[SUPPLY POD] ${player.name} +50% REACTOR CORE`);
      return { applied: true, podKind, coreMeter: player.coreMeter, hull: vitals.hull, shield: vitals.shield };
    }
    vitals.hull = Math.min(vitals.maxHull, vitals.hull + 500);
    vitals.shield = vitals.maxShield;
    vitals.weaponHeat = 0;
    vitals.overheated = false;
    pushKillFeed(state, `[REPAIR BAY] +500 HULL & FULL SHIELDS RESTORED`);
    return {
      applied: true,
      podKind,
      coreMeter: player?.coreMeter ?? 0,
      hull: vitals.hull,
      shield: vitals.shield
    };
  }
  __name(activateSupplyPod, "activateSupplyPod");
  function createInitialHardpoints() {
    return {
      Hardpoint_Alpha: {
        id: "Hardpoint_Alpha",
        label: "A",
        owner: null,
        captureProgress: 0,
        contested: false
      },
      Hardpoint_Bravo: {
        id: "Hardpoint_Bravo",
        label: "B",
        owner: null,
        captureProgress: 0,
        contested: false
      },
      Hardpoint_Charlie: {
        id: "Hardpoint_Charlie",
        label: "C",
        owner: null,
        captureProgress: 0,
        contested: false
      }
    };
  }
  __name(createInitialHardpoints, "createInitialHardpoints");
  function addDropMeter(player, amount) {
    player.dropMeter = Math.min(100, Math.max(0, Math.round((player.dropMeter + amount) * 10) / 10));
    return player.dropMeter;
  }
  __name(addDropMeter, "addDropMeter");
  function triggerJaegerDrop(state, weight, playerId, nowMs = 0) {
    const spec = MECH_SPECS[MECH_CONSOLE_SPECS[weight].mechClass];
    const player = state.players[playerId];
    if (!player || player.dropMeter < 100) {
      return {
        dropped: false,
        weight,
        callsign: spec.callsign,
        dropMeter: player?.dropMeter ?? 0
      };
    }
    player.dropMeter = 0;
    player.titanClass = spec.titanClass;
    player.inTitan = false;
    embarkTitan(player);
    state.lastDropCall = { weight, playerId, calledAtMs: nowMs };
    pushKillFeed(state, `[JAEGER DROP INBOUND!] ${player.name} -> ${spec.callsign}`);
    return {
      dropped: true,
      weight,
      callsign: spec.callsign,
      dropMeter: 0
    };
  }
  __name(triggerJaegerDrop, "triggerJaegerDrop");
  function tickHardpoints(state, occupants, dtMs) {
    if (dtMs <= 0) return [];
    if (!state.hardpoints) {
      state.hardpoints = createInitialHardpoints();
    }
    const dtSec = dtMs / 1e3;
    const newlyCaptured = [];
    for (const hpId of ["Hardpoint_Alpha", "Hardpoint_Bravo", "Hardpoint_Charlie"]) {
      const hp = state.hardpoints[hpId];
      const occ = occupants[hpId] ?? null;
      if (occ === "contested") {
        hp.contested = true;
      } else {
        hp.contested = false;
        if (occ === "militia") {
          hp.captureProgress = Math.min(100, hp.captureProgress + 25 * dtSec);
          if (hp.captureProgress >= 100 && hp.owner !== "militia") {
            hp.owner = "militia";
            newlyCaptured.push(hpId);
            pushKillFeed(state, `[HARDPOINT ${hp.label}] CAPTURED BY MILITIA`);
          }
        } else if (occ === "apex") {
          hp.captureProgress = Math.max(-100, hp.captureProgress - 25 * dtSec);
          if (hp.captureProgress <= -100 && hp.owner !== "apex") {
            hp.owner = "apex";
            newlyCaptured.push(hpId);
            pushKillFeed(state, `[HARDPOINT ${hp.label}] CAPTURED BY APEX`);
          }
        }
      }
      if (state.mode === "king_of_shatterdome" && (state.phase === "playing" || state.roundPhase === "active") && hp.owner) {
        const pts = Math.round(2 * dtSec * 10) / 10;
        if (hp.owner === "militia") state.militiaScore = Math.round((state.militiaScore + pts) * 10) / 10;
        else state.apexScore = Math.round((state.apexScore + pts) * 10) / 10;
      }
    }
    evaluateWin(state);
    return newlyCaptured;
  }
  __name(tickHardpoints, "tickHardpoints");
  function settleRoundPayout(state, nowMs = Date.now()) {
    if (!state.settledRunIds) state.settledRunIds = [];
    if (!state.roundPayouts) state.roundPayouts = {};
    const runId = state.runId || `run_${state.roundId}_${state.startedAtMs || 0}`;
    state.runId = runId;
    const existing = state.roundPayouts[runId];
    if (existing || state.settledRunIds.includes(runId)) {
      const rec = existing ?? {
        runId,
        winner: state.winner ?? "draw",
        totalAwarded: 0,
        byPlayer: {},
        settledAtMs: nowMs
      };
      return { settled: false, duplicate: true, runId, payout: { ...rec, byPlayer: { ...rec.byPlayer } } };
    }
    const winner = state.winner ?? (state.militiaScore > state.apexScore ? "militia" : state.apexScore > state.militiaScore ? "apex" : "draw");
    const byPlayer = {};
    let totalAwarded = 0;
    for (const p of Object.values(state.players)) {
      const winBonus = winner === "draw" ? 50 : p.team === winner ? 120 : 40;
      const bossBonus = state.breach?.victory ? 100 : 0;
      const reward = winBonus + bossBonus + p.kills * 25;
      byPlayer[p.uid] = reward;
      totalAwarded += reward;
    }
    const payout = { runId, winner, totalAwarded, byPlayer, settledAtMs: nowMs };
    state.settledRunIds.push(runId);
    state.roundPayouts[runId] = payout;
    return { settled: true, duplicate: false, runId, payout: { ...payout, byPlayer: { ...payout.byPlayer } } };
  }
  __name(settleRoundPayout, "settleRoundPayout");
  function endRoundToPostmatch(state, nowMs = Date.now()) {
    state.phase = "ended";
    state.roundPhase = "postmatch";
    state.deployGraceUntilMs = 0;
    if (state.militiaScore > state.apexScore) state.winner = "militia";
    else if (state.apexScore > state.militiaScore) state.winner = "apex";
    else state.winner = "draw";
    const players = Object.values(state.players);
    players.sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
    const mvp = players[0] ?? null;
    state.mvpUid = mvp?.uid ?? null;
    state.mvpSummary = mvp ? `MVP: ${mvp.name} (${mvp.kills} KILLS | ${state.rangeTelemetry.totalDamage} DMG)` : `MATCH COMPLETE (${state.militiaScore} - ${state.apexScore})`;
    const settled = settleRoundPayout(state, nowMs);
    pushKillFeed(state, `[POSTMATCH] ${state.mvpSummary}`);
    return { winner: state.winner, mvpSummary: state.mvpSummary, runId: settled.runId, payout: settled.payout };
  }
  __name(endRoundToPostmatch, "endRoundToPostmatch");
  function rematchRound(state, nowMs) {
    return startRound(state, state.mode, nowMs);
  }
  __name(rematchRound, "rematchRound");
  function createInitialRangeTelemetry() {
    return {
      shotsFired: 0,
      hitsLanded: 0,
      critsLanded: 0,
      accuracyPct: 0,
      totalDamage: 0,
      targetsDestroyed: 0,
      firstShotAtMs: null,
      lastShotAtMs: null,
      dps: 0
    };
  }
  __name(createInitialRangeTelemetry, "createInitialRangeTelemetry");
  function createInitialMechVitals() {
    const result = {};
    for (const weight of ALL_MECH_WEIGHT_KEYS) {
      const pool = MECH_COMBAT_POOLS[weight];
      result[weight] = {
        hull: pool.maxHull,
        maxHull: pool.maxHull,
        shield: pool.maxShield,
        maxShield: pool.maxShield,
        overshield: 0,
        lastDamagedAtMs: -SHIELD_REGEN_DELAY_MS,
        weaponHeat: 0,
        overheated: false,
        lastFiredAtMs: 0
      };
    }
    return result;
  }
  __name(createInitialMechVitals, "createInitialMechVitals");
  function getDamageState(hull, maxHull) {
    if (hull <= 0 || maxHull <= 0) return "doomed";
    const ratio = hull / maxHull;
    if (ratio < 0.25) return "critical";
    if (ratio < 0.5) return "sparks";
    return "nominal";
  }
  __name(getDamageState, "getDamageState");
  function applyMeleeClash(state, attackerWeight, targetId, attackerUid, nowMs = 0) {
    const uid = attackerUid ?? Object.keys(state.players)[0] ?? "local-pilot";
    const spec = MECH_SPECS[MECH_CONSOLE_SPECS[attackerWeight].mechClass];
    const damage = attackerWeight === "triarm" ? 220 : attackerWeight === "heavy" ? 190 : 150;
    const knockbackMetres = attackerWeight === "heavy" ? 20 : attackerWeight === "triarm" ? 18 : 14;
    let hit = false;
    let destroyed = false;
    if (targetId === SCENE_IDS.bossSiegeUnit || targetId === SCENE_IDS.weakpointBossCore) {
      const bossRes = applyBossDamage(state, damage, false, uid, nowMs);
      hit = bossRes.hit;
      destroyed = bossRes.defeated;
    } else {
      const res = applyDroneHit(state, uid, targetId, damage, nowMs);
      hit = res.hit;
      destroyed = res.destroyed;
      if (hit) recordRangeShot(state, true, damage, destroyed, nowMs);
    }
    const attacker = state.players[uid];
    if (hit && attacker) {
      attacker.coreMeter = Math.min(100, attacker.coreMeter + 10);
      pushKillFeed(state, `[MELEE CLASH] ${spec.callsign} -> ${targetId} (${damage} DMG | ${knockbackMetres}m)`);
    }
    return { hit, attackerWeight, targetId, damage: hit ? damage : 0, knockbackMetres, destroyed };
  }
  __name(applyMeleeClash, "applyMeleeClash");
  function triggerNuclearEject(state, weight, attackerUid, nowMs = 0) {
    if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
    const uid = attackerUid ?? Object.keys(state.players)[0] ?? "local-pilot";
    const spec = MECH_SPECS[MECH_CONSOLE_SPECS[weight].mechClass];
    const radialDamage = 600;
    let hits = 0;
    let totalDamage = 0;
    let targetsDestroyed = 0;
    const liveTargets = listLiveRangeTargets(state).slice(0, 4);
    for (const targetId of liveTargets) {
      const res = applyDroneHit(state, uid, targetId, radialDamage, nowMs);
      if (res.hit) {
        hits += 1;
        totalDamage += radialDamage;
        if (res.destroyed) targetsDestroyed += 1;
        recordRangeShot(state, true, radialDamage, res.destroyed, nowMs);
      }
    }
    if (state.breach?.bossActive && state.breach.bossHp > 0) {
      const bossRes = applyBossDamage(state, radialDamage, false, uid, nowMs);
      if (bossRes.hit) {
        hits += 1;
        totalDamage += bossRes.finalDamage;
        if (bossRes.defeated) targetsDestroyed += 1;
      }
    }
    const v = state.mechVitals[weight];
    v.hull = 0;
    v.shield = 0;
    v.overshield = 0;
    v.weaponHeat = 0;
    v.overheated = false;
    const player = state.players[uid];
    if (player) {
      ejectFromTitan(player);
    }
    pushKillFeed(state, `[NUCLEAR EJECT DETONATED!] ${spec.callsign} (${totalDamage} RADIAL DMG)`);
    return {
      detonated: true,
      weight,
      callsign: spec.callsign,
      radialDamagePerTarget: radialDamage,
      hits,
      totalDamage,
      targetsDestroyed
    };
  }
  __name(triggerNuclearEject, "triggerNuclearEject");
  function applyMechDamage(state, weight, rawDamage, nowMs, playerPos) {
    if (!state.mechVitals) {
      state.mechVitals = createInitialMechVitals();
    }
    const v = state.mechVitals[weight];
    if (rawDamage <= 0 || v.hull <= 0 || playerPos !== void 0 && isSetupSanctuaryActive(state, playerPos, nowMs)) {
      return {
        hull: v.hull,
        shield: v.shield,
        overshield: v.overshield,
        shieldAbsorbed: 0,
        hullDamage: 0,
        destroyed: v.hull <= 0
      };
    }
    let remaining = rawDamage;
    let shieldAbsorbed = 0;
    if (v.overshield > 0) {
      const taken = Math.min(v.overshield, remaining);
      v.overshield -= taken;
      remaining -= taken;
      shieldAbsorbed += taken;
    }
    if (remaining > 0 && v.shield > 0) {
      const taken = Math.min(v.shield, remaining);
      v.shield -= taken;
      remaining -= taken;
      shieldAbsorbed += taken;
    }
    const hullDamage = Math.min(v.hull, remaining);
    v.hull = Math.max(0, v.hull - hullDamage);
    v.lastDamagedAtMs = nowMs;
    return {
      hull: v.hull,
      shield: v.shield,
      overshield: v.overshield,
      shieldAbsorbed,
      hullDamage,
      destroyed: v.hull <= 0
    };
  }
  __name(applyMechDamage, "applyMechDamage");
  function tickShieldRegen(state, nowMs, dtMs) {
    if (dtMs <= 0) return;
    if (!state.mechVitals) {
      state.mechVitals = createInitialMechVitals();
    }
    const dtSec = dtMs / 1e3;
    for (const weight of ALL_MECH_WEIGHT_KEYS) {
      const v = state.mechVitals[weight];
      if (!v || v.hull <= 0 || v.shield >= v.maxShield) continue;
      if (nowMs - v.lastDamagedAtMs >= SHIELD_REGEN_DELAY_MS) {
        const gain = MECH_COMBAT_POOLS[weight].shieldRegenPerSec * dtSec;
        v.shield = Math.min(v.maxShield, Math.round((v.shield + gain) * 10) / 10);
      }
    }
  }
  __name(tickShieldRegen, "tickShieldRegen");
  function addWeaponHeat(state, weight, nowMs, heatDelta) {
    if (!state.mechVitals) {
      state.mechVitals = createInitialMechVitals();
    }
    const v = state.mechVitals[weight];
    if (v.overheated) {
      return { allowed: false, weaponHeat: v.weaponHeat, overheated: true };
    }
    const delta = heatDelta ?? MECH_COMBAT_POOLS[weight].heatPerShot;
    v.weaponHeat = Math.min(100, Math.round((v.weaponHeat + delta) * 10) / 10);
    v.lastFiredAtMs = nowMs;
    if (v.weaponHeat >= 100) {
      v.overheated = true;
    }
    return { allowed: true, weaponHeat: v.weaponHeat, overheated: v.overheated };
  }
  __name(addWeaponHeat, "addWeaponHeat");
  function tickWeaponHeat(state, _nowMs, dtMs) {
    if (dtMs <= 0) return;
    if (!state.mechVitals) {
      state.mechVitals = createInitialMechVitals();
    }
    const dtSec = dtMs / 1e3;
    for (const weight of ALL_MECH_WEIGHT_KEYS) {
      const v = state.mechVitals[weight];
      if (!v || v.weaponHeat <= 0) continue;
      const drop = MECH_COMBAT_POOLS[weight].coolPerSec * dtSec;
      v.weaponHeat = Math.max(0, Math.round((v.weaponHeat - drop) * 10) / 10);
      if (v.overheated && v.weaponHeat <= 25) {
        v.overheated = false;
      }
    }
  }
  __name(tickWeaponHeat, "tickWeaponHeat");
  function isWeakpointHit(hitName) {
    return hitName.startsWith("Weakpoint_Reactor") || hitName.startsWith("Weakpoint_Visor");
  }
  __name(isWeakpointHit, "isWeakpointHit");
  function resolveWeakpointTargetId(hitName) {
    if (!isWeakpointHit(hitName)) return hitName;
    if (hitName.endsWith("_2")) return "ArmoredMechDummy_2";
    return "ArmoredMechDummy_1";
  }
  __name(resolveWeakpointTargetId, "resolveWeakpointTargetId");
  function applyWeakpointOrTargetHit(state, attackerUid, hitName, baseDamage, nowMs, weaponKind) {
    const isCrit = isWeakpointHit(hitName);
    const targetId = resolveWeakpointTargetId(hitName);
    const isHeavyTarget = targetId.startsWith("ArmoredMechDummy_") || targetId.startsWith("KaijuBoss_");
    const antiTitanMult = weaponKind && isPilotAntiTitanWeapon(weaponKind) && isHeavyTarget ? ANTI_TITAN_BONUS_MULTIPLIER : 1;
    const critMult = isCrit ? WEAKPOINT_CRIT_MULTIPLIER : 1;
    const finalDamage = Math.round(baseDamage * critMult * antiTitanMult);
    const result = applyDroneHit(state, attackerUid, targetId, finalDamage, nowMs);
    let coreBonus = 0;
    if (result.hit) {
      const attacker = state.players[attackerUid];
      if (attacker && !attacker.inTitan) {
        addDropMeter(attacker, isCrit ? 20 : 12);
      }
      if (isCrit) {
        coreBonus = WEAKPOINT_CORE_BONUS;
        if (attacker) {
          attacker.coreMeter = Math.min(100, attacker.coreMeter + coreBonus);
          pushKillFeed(state, `[CRIT] ${attacker.name} -> ${hitName} (${finalDamage} DMG)`);
        }
        if (!state.rangeTelemetry) {
          state.rangeTelemetry = createInitialRangeTelemetry();
        }
        state.rangeTelemetry.critsLanded += 1;
      }
    }
    return { isCrit, targetId, finalDamage, coreBonus, result };
  }
  __name(applyWeakpointOrTargetHit, "applyWeakpointOrTargetHit");
  function activateReactorCore(state, weight, attackerUid, nowMs = 0) {
    if (!state.mechVitals) {
      state.mechVitals = createInitialMechVitals();
    }
    if (!state.mechDash) {
      state.mechDash = createInitialMechDash();
    }
    const pool = MECH_COMBAT_POOLS[weight];
    const uid = attackerUid ?? Object.keys(state.players)[0];
    const attacker = uid ? state.players[uid] : void 0;
    if (!attacker || attacker.coreMeter < 100) {
      return {
        activated: false,
        coreId: pool.coreId,
        coreName: pool.coreLabel,
        waves: 0,
        hits: 0,
        totalDamage: 0,
        targetsDestroyed: 0,
        overshieldGranted: 0,
        dashesRefilled: false,
        hitTargetIds: []
      };
    }
    attacker.coreMeter = 0;
    state.coreUltimatesUsed = (state.coreUltimatesUsed ?? 0) + 1;
    state.mechVitals[weight].weaponHeat = 0;
    state.mechVitals[weight].overheated = false;
    let waves = 1;
    let hits = 0;
    let totalDamage = 0;
    let targetsDestroyed = 0;
    let overshieldGranted = 0;
    let dashesRefilled = false;
    const hitTargetIds = [];
    if (weight === "light") {
      waves = 5;
      state.mechDash.light.charges = state.mechDash.light.maxCharges;
      state.mechDash.light.nextRechargeAtMs = 0;
      dashesRefilled = true;
      for (let w = 0; w < waves; w++) {
        const live = listLiveRangeTargets(state);
        if (live.length === 0) break;
        const targetId = live[w % live.length];
        const dmg = 120;
        const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
        recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += dmg;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    } else if (weight === "medium") {
      waves = 12;
      for (let m = 0; m < waves; m++) {
        const live = listLiveRangeTargets(state);
        if (live.length === 0) break;
        const targetId = live[m % live.length];
        const dmg = 65;
        const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
        recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += dmg;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    } else if (weight === "heavy") {
      waves = 6;
      overshieldGranted = 400;
      state.mechVitals.heavy.overshield += overshieldGranted;
      const live = listLiveRangeTargets(state).slice(0, waves);
      for (const targetId of live) {
        const dmg = 140;
        const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
        recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += dmg;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    } else if (weight === "sniper") {
      waves = 3;
      for (let w = 0; w < waves; w++) {
        const live = listLiveRangeTargets(state);
        if (live.length === 0) break;
        const targetId = live[w % live.length];
        const dmg = 260;
        const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
        recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += dmg;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    } else if (weight === "support") {
      waves = 4;
      overshieldGranted = 500;
      state.mechVitals.support.overshield += overshieldGranted;
      state.mechVitals.support.hull = state.mechVitals.support.maxHull;
      state.mechVitals.support.shield = state.mechVitals.support.maxShield;
      const live = listLiveRangeTargets(state).slice(0, waves);
      for (const targetId of live) {
        const dmg = 110;
        const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
        recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += dmg;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    } else {
      waves = 6;
      state.mechDash.triarm.charges = state.mechDash.triarm.maxCharges;
      state.mechDash.triarm.nextRechargeAtMs = 0;
      dashesRefilled = true;
      for (let w = 0; w < waves; w++) {
        const live = listLiveRangeTargets(state);
        if (live.length === 0) break;
        const targetId = live[w % live.length];
        const dmg = 135;
        const res = applyDroneHit(state, attacker.uid, targetId, dmg, nowMs);
        recordRangeShot(state, res.hit, res.hit ? dmg : 0, res.destroyed, nowMs);
        if (res.hit) {
          hits += 1;
          totalDamage += dmg;
          hitTargetIds.push(targetId);
        }
        if (res.destroyed) targetsDestroyed += 1;
      }
    }
    pushKillFeed(state, `[CORE] ${attacker.name} -> ${pool.coreLabel} (${totalDamage} DMG)`);
    return {
      activated: true,
      coreId: pool.coreId,
      coreName: pool.coreLabel,
      waves,
      hits,
      totalDamage,
      targetsDestroyed,
      overshieldGranted,
      dashesRefilled,
      hitTargetIds
    };
  }
  __name(activateReactorCore, "activateReactorCore");
  function createInitialDrones() {
    const drones = {};
    for (const id of SCENE_IDS.targetDrones) {
      drones[id] = {
        id,
        hp: DRONE_MAX_HP,
        maxHp: DRONE_MAX_HP,
        alive: true,
        respawnAtMs: 0
      };
    }
    for (const id of SCENE_IDS.rangeTargets) {
      const maxHp = RANGE_TARGET_HP[id] ?? 100;
      drones[id] = {
        id,
        hp: maxHp,
        maxHp,
        alive: true,
        respawnAtMs: 0
      };
    }
    return drones;
  }
  __name(createInitialDrones, "createInitialDrones");
  function createInitialMatch(mode = "attrition", nowMs = 0) {
    const cfg = MODE_CONFIG[mode];
    return {
      roundId: 1,
      mode,
      phase: "lobby",
      roundPhase: "lobby",
      deployGraceUntilMs: 0,
      activeBrand: "valkyrie",
      startedAtMs: nowMs,
      durationSec: cfg.durationSec,
      scoreLimit: cfg.scoreLimit,
      militiaScore: 0,
      apexScore: 0,
      mvpUid: null,
      mvpSummary: null,
      coreUltimatesUsed: 0,
      activePreset: "SHATTERDOME_GUARD",
      activeCamo: "standard",
      hallOfLegends: [],
      comfort: createInitialComfortSettings(),
      weather: "golden_dusk",
      activeGadget: null,
      lastVoiceCue: null,
      holoMapPingIndex: 0,
      lastDropCall: null,
      gauntletStartedAtMs: null,
      gauntletTargetsLeft: mode === "gauntlet" ? SCENE_IDS.targetDrones.length : 0,
      bestGauntletSec: null,
      winner: null,
      players: {},
      drones: createInitialDrones(),
      fuelCells: createInitialFuelCells(),
      breach: createInitialBreach(),
      convoy: createInitialConvoy(),
      duel: createInitialDuel(),
      hardpoints: createInitialHardpoints(),
      mechDash: createInitialMechDash(),
      mechVitals: createInitialMechVitals(),
      mechDrift: createInitialMechDrift(),
      mechModules: createInitialMechModules(),
      rangeTelemetry: createInitialRangeTelemetry(),
      killFeed: [],
      activeBeltTool: "plasma_caster",
      reactorPickups: createInitialReactorPickups(),
      audioMuted: false
    };
  }
  __name(createInitialMatch, "createInitialMatch");
  function getMechSpecForTitan(titanClass) {
    return MECH_SPECS[TITAN_SPECS[titanClass].mechClass];
  }
  __name(getMechSpecForTitan, "getMechSpecForTitan");
  function isValidBrandId(value) {
    return typeof value === "string" && value in BRAND_SPECS;
  }
  __name(isValidBrandId, "isValidBrandId");
  function setBrand(state, brandId) {
    state.activeBrand = brandId;
    const spec = BRAND_SPECS[brandId];
    pushKillFeed(state, `BRAND LIVERY -> ${spec.label} (${spec.code})`);
    return spec;
  }
  __name(setBrand, "setBrand");
  function cycleBrand(state) {
    const idx = BRAND_ORDER.indexOf(state.activeBrand);
    const next = BRAND_ORDER[(idx + 1) % BRAND_ORDER.length];
    return setBrand(state, next);
  }
  __name(cycleBrand, "cycleBrand");
  function resetRangeTargets(state) {
    state.drones = createInitialDrones();
    state.mechDash = createInitialMechDash();
    state.mechVitals = createInitialMechVitals();
    state.mechDrift = createInitialMechDrift();
    state.lastVoiceCue = null;
    state.rangeTelemetry = createInitialRangeTelemetry();
    pushKillFeed(state, "PROVING GROUNDS TARGETS RESET");
  }
  __name(resetRangeTargets, "resetRangeTargets");
  function recordRangeShot(state, hit, damage, destroyed, nowMs) {
    if (!state.rangeTelemetry) {
      state.rangeTelemetry = createInitialRangeTelemetry();
    }
    const t = state.rangeTelemetry;
    t.shotsFired += 1;
    if (hit) {
      t.hitsLanded += 1;
      t.totalDamage += Math.max(0, Math.round(damage));
    }
    if (destroyed) {
      t.targetsDestroyed += 1;
    }
    if (t.firstShotAtMs === null) {
      t.firstShotAtMs = nowMs;
    }
    t.lastShotAtMs = nowMs;
    t.accuracyPct = t.shotsFired > 0 ? Math.round(t.hitsLanded / t.shotsFired * 1e3) / 10 : 0;
    const windowSec = Math.max(1, (t.lastShotAtMs - t.firstShotAtMs) / 1e3);
    t.dps = Math.round(t.totalDamage / windowSec * 10) / 10;
    return t;
  }
  __name(recordRangeShot, "recordRangeShot");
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
      titanMeter: state.mode === "titanBrawl" || state.mode === "jaeger_brawl" ? 100 : 35,
      dropMeter: 0,
      coreMeter: 0,
      carryingBattery: false,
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
    state.runId = `run_${state.roundId}_${Math.round(nowMs)}`;
    if (!state.settledRunIds) state.settledRunIds = [];
    if (!state.roundPayouts) state.roundPayouts = {};
    state.mode = mode;
    state.phase = "playing";
    state.roundPhase = "active";
    state.deployGraceUntilMs = nowMs + SETUP_SANCTUARY_GRACE_MS;
    state.startedAtMs = nowMs;
    state.durationSec = cfg.durationSec;
    state.scoreLimit = cfg.scoreLimit;
    state.militiaScore = 0;
    state.apexScore = 0;
    state.mvpUid = null;
    state.mvpSummary = null;
    state.gauntletStartedAtMs = mode === "gauntlet" ? nowMs : null;
    state.gauntletTargetsLeft = mode === "gauntlet" ? SCENE_IDS.targetDrones.length : 0;
    state.winner = null;
    state.drones = createInitialDrones();
    state.fuelCells = createInitialFuelCells();
    state.reactorPickups = createInitialReactorPickups();
    state.breach = createInitialBreach();
    state.convoy = createInitialConvoy();
    state.duel = createInitialDuel();
    state.hardpoints = createInitialHardpoints();
    if (mode === "breach_defense") {
      startBreachWave(state, 1);
    }
    state.mechDash = createInitialMechDash();
    state.mechVitals = createInitialMechVitals();
    state.mechDrift = createInitialMechDrift();
    state.driftLeases = createInitialDriftLeases();
    state.lastVoiceCue = null;
    state.rangeTelemetry = createInitialRangeTelemetry();
    state.killFeed = [];
    for (const p of Object.values(state.players)) {
      p.kills = 0;
      p.deaths = 0;
      p.doomed = false;
      p.coreMeter = 0;
      p.dropMeter = 0;
      if (mode === "titanBrawl" || mode === "jaeger_brawl") {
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
  function parseShotPayload(weaponKind, hitName, xCm, yCm, zCm, isAntiTitan) {
    const x = Number(xCm);
    const y = Number(yCm);
    const z = Number(zCm);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      return null;
    }
    const rawWeapon = typeof weaponKind === "string" ? weaponKind.trim().toLowerCase() : "";
    let weapon = "carbine";
    if (rawWeapon === "smg") weapon = "smg";
    else if (rawWeapon === "launcher" || rawWeapon === "antititan") weapon = "launcher";
    else if (rawWeapon === "charge_rifle" || rawWeapon === "chargerifle") weapon = "charge_rifle";
    else if (rawWeapon === "archer_rocket" || rawWeapon === "archer") weapon = "archer_rocket";
    else if (rawWeapon === "mech_light" || rawWeapon === "strider" || rawWeapon === "scattergun") {
      weapon = "mech_light";
    } else if (rawWeapon === "mech_medium" || rawWeapon === "vanguard" || rawWeapon === "autocannon") {
      weapon = "mech_medium";
    } else if (rawWeapon === "mech_heavy" || rawWeapon === "colossus" || rawWeapon === "minigun") {
      weapon = "mech_heavy";
    } else if (rawWeapon === "mech_sniper" || rawWeapon === "phantom" || rawWeapon === "railgun") {
      weapon = "mech_sniper";
    } else if (rawWeapon === "mech_support" || rawWeapon === "aegis" || rawWeapon === "repairbeam") {
      weapon = "mech_support";
    } else if (rawWeapon === "mech_triarm" || rawWeapon === "typhoon" || rawWeapon === "sawblade") {
      weapon = "mech_triarm";
    }
    const cleanHit = typeof hitName === "string" ? hitName.trim() : "";
    const antiTitanFlag = typeof isAntiTitan === "boolean" ? isAntiTitan : typeof isAntiTitan === "number" ? isAntiTitan !== 0 : typeof isAntiTitan === "string" ? isAntiTitan.trim().toLowerCase() === "true" || isAntiTitan.trim() === "1" : false;
    const isMechWeapon = weapon === "mech_light" || weapon === "mech_medium" || weapon === "mech_heavy" || weapon === "mech_sniper" || weapon === "mech_support" || weapon === "mech_triarm";
    const antiTitan = antiTitanFlag || isPilotAntiTitanWeapon(weapon) || isMechWeapon;
    return {
      weaponKind: weapon,
      hitName: cleanHit,
      point: {
        x: Math.round(x) / 100,
        y: Math.round(y) / 100,
        z: Math.round(z) / 100
      },
      isAntiTitan: antiTitan,
      damage: WEAPON_DAMAGE[weapon]
    };
  }
  __name(parseShotPayload, "parseShotPayload");
  function tickDroneRespawns(state, nowMs) {
    if (!state.drones) {
      state.drones = createInitialDrones();
    }
    const respawned = [];
    for (const drone of Object.values(state.drones)) {
      if (!drone.alive && drone.respawnAtMs > 0 && nowMs >= drone.respawnAtMs) {
        drone.alive = true;
        drone.hp = drone.maxHp;
        drone.respawnAtMs = 0;
        respawned.push(drone.id);
      }
    }
    return respawned;
  }
  __name(tickDroneRespawns, "tickDroneRespawns");
  function applyDroneHit(state, attackerUid, droneId, damage, nowMs) {
    if (state.phase === "ended" || damage <= 0) {
      return { hit: false, destroyed: false, pointsAwarded: 0, respawnAtMs: 0 };
    }
    tickDroneRespawns(state, nowMs);
    const attacker = state.players[attackerUid];
    const drone = state.drones?.[droneId];
    if (!attacker || !drone || !drone.alive) {
      return { hit: false, destroyed: false, pointsAwarded: 0, respawnAtMs: 0 };
    }
    drone.hp = Math.max(0, drone.hp - damage);
    if (drone.hp > 0) {
      if (attacker.inTitan) {
        attacker.coreMeter = Math.min(100, attacker.coreMeter + 4);
      } else {
        attacker.titanMeter = Math.min(100, attacker.titanMeter + 5);
      }
      return { hit: true, destroyed: false, pointsAwarded: 0, respawnAtMs: 0 };
    }
    drone.alive = false;
    drone.respawnAtMs = nowMs + DRONE_RESPAWN_MS;
    if (attacker.inTitan) {
      attacker.coreMeter = Math.min(100, attacker.coreMeter + 15);
    } else {
      attacker.titanMeter = Math.min(100, attacker.titanMeter + 20);
    }
    const isArmoredDummy = droneId.startsWith("ArmoredMechDummy_");
    let pointsAwarded = 0;
    if (state.phase === "playing") {
      attacker.kills += 1;
      if (state.mode === "gauntlet") {
        state.gauntletTargetsLeft = Math.max(0, state.gauntletTargetsLeft - 1);
        pointsAwarded = 1;
        pushKillFeed(state, `${attacker.name} -> ${droneId} (${state.gauntletTargetsLeft} left)`);
      } else {
        pointsAwarded = state.mode === "attrition" ? isArmoredDummy ? 10 : 5 : 1;
        if (attacker.team === "militia") state.militiaScore += pointsAwarded;
        else state.apexScore += pointsAwarded;
        pushKillFeed(state, `${attacker.name} -> ${droneId} (+${pointsAwarded})`);
        evaluateWin(state);
      }
    } else {
      pushKillFeed(state, `${attacker.name} -> ${droneId} [RANGE]`);
    }
    return {
      hit: true,
      destroyed: true,
      pointsAwarded,
      respawnAtMs: drone.respawnAtMs
    };
  }
  __name(applyDroneHit, "applyDroneHit");
  function applyCombatHit(state, attackerUid, victimUid, rawDamage, isAntiTitan, nowMs, victimPos) {
    if (state.phase !== "playing" || state.roundPhase !== "active" || rawDamage <= 0) {
      return { killed: false, doomedTriggered: false, pointsAwarded: 0 };
    }
    if (nowMs !== void 0 && isSetupSanctuaryActive(state, victimPos, nowMs)) {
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
        victim.hp = TITAN_SPECS[victim.titanClass].doomedHp;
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
  function handleGauntletGate(state, gate, nowMs) {
    if (gate === "start") {
      startRound(state, "gauntlet", nowMs);
      state.gauntletStartedAtMs = nowMs;
      pushKillFeed(state, "GAUNTLET RUN STARTED");
      return { action: "started", elapsedSec: 0, finalSec: null };
    }
    if (state.mode !== "gauntlet" || state.phase !== "playing" || state.gauntletStartedAtMs === null) {
      return { action: "ignored", elapsedSec: 0, finalSec: null };
    }
    const elapsedSec = Math.max(0, Math.round((nowMs - state.gauntletStartedAtMs) / 1e3 * 100) / 100);
    const finalSec = completeGauntlet(state, elapsedSec);
    return { action: "finished", elapsedSec, finalSec };
  }
  __name(handleGauntletGate, "handleGauntletGate");
  function completeGauntlet(state, elapsedSec) {
    const penalty = state.gauntletTargetsLeft * 2;
    const finalSec = Math.round((elapsedSec + penalty) * 100) / 100;
    if (state.bestGauntletSec === null || finalSec < state.bestGauntletSec) {
      state.bestGauntletSec = finalSec;
    }
    state.phase = "ended";
    state.roundPhase = "postmatch";
    state.deployGraceUntilMs = 0;
    state.winner = "militia";
    pushKillFeed(state, `GAUNTLET COMPLETE: ${finalSec.toFixed(2)}s`);
    return finalSec;
  }
  __name(completeGauntlet, "completeGauntlet");
  function evaluateWin(state) {
    if (state.phase !== "playing" || state.mode === "gauntlet" || state.mode === "proving_grounds") return;
    if (state.militiaScore >= state.scoreLimit || state.apexScore >= state.scoreLimit) {
      endRoundToPostmatch(state);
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
  function isInSetupSanctuaryZone(pos) {
    if (!pos) return false;
    const xCoord = Number(pos.x);
    const zCoord = Number(pos.z);
    if (!Number.isFinite(xCoord) || !Number.isFinite(zCoord)) return false;
    return Math.abs(xCoord) <= SETUP_SANCTUARY_BOUNDS.maxX && zCoord <= SETUP_SANCTUARY_BOUNDS.maxZ;
  }
  __name(isInSetupSanctuaryZone, "isInSetupSanctuaryZone");
  function getSetupSanctuaryStatus(state, playerPos, nowMs = Date.now()) {
    if (state.phase === "lobby" || state.roundPhase === "lobby") {
      return {
        protected: true,
        reason: "lobby",
        graceRemainingMs: 0,
        banner: SETUP_SANCTUARY_BANNER
      };
    }
    if (state.roundPhase !== "active" || state.phase !== "playing") {
      return {
        protected: true,
        reason: "inactive_round",
        graceRemainingMs: 0,
        banner: SETUP_SANCTUARY_BANNER
      };
    }
    const graceUntil = typeof state.deployGraceUntilMs === "number" ? state.deployGraceUntilMs : 0;
    if (graceUntil > nowMs) {
      return {
        protected: true,
        reason: "deploy_grace",
        graceRemainingMs: Math.max(0, graceUntil - nowMs),
        banner: SETUP_SANCTUARY_BANNER
      };
    }
    if (isInSetupSanctuaryZone(playerPos)) {
      return {
        protected: true,
        reason: "sanctuary_zone",
        graceRemainingMs: 0,
        banner: SETUP_SANCTUARY_BANNER
      };
    }
    return {
      protected: false,
      reason: null,
      graceRemainingMs: 0,
      banner: null
    };
  }
  __name(getSetupSanctuaryStatus, "getSetupSanctuaryStatus");
  function isSetupSanctuaryActive(state, playerPos, nowMs = Date.now()) {
    return getSetupSanctuaryStatus(state, playerPos, nowMs).protected;
  }
  __name(isSetupSanctuaryActive, "isSetupSanctuaryActive");
  function canEnemyAttackPlayer(state, playerPos, nowMs = Date.now()) {
    return !isSetupSanctuaryActive(state, playerPos, nowMs);
  }
  __name(canEnemyAttackPlayer, "canEnemyAttackPlayer");
  function enterSetupLobby(state) {
    state.phase = "lobby";
    state.roundPhase = "lobby";
    state.deployGraceUntilMs = 0;
    pushKillFeed(state, "[SANCTUARY] SETUP MODE — COMBAT IMMUNITY ACTIVE");
    return state;
  }
  __name(enterSetupLobby, "enterSetupLobby");
  function applyEnemyAttack(state, enemyId, victimUid, rawDamage, playerPos, nowMs = Date.now()) {
    const status = getSetupSanctuaryStatus(state, playerPos, nowMs);
    const victim = state.players[victimUid];
    if (status.protected || rawDamage <= 0 || !victim) {
      return {
        attacked: false,
        blockedBySanctuary: status.protected,
        reason: status.reason,
        damageApplied: 0,
        playerHp: victim?.hp ?? 0,
        playerShield: victim?.shield ?? 0
      };
    }
    let remaining = Math.round(rawDamage);
    let damageApplied = 0;
    if (victim.shield > 0) {
      const absorbed = Math.min(victim.shield, remaining);
      victim.shield -= absorbed;
      remaining -= absorbed;
      damageApplied += absorbed;
    }
    if (remaining > 0) {
      const taken = Math.min(victim.hp, remaining);
      victim.hp = Math.max(0, victim.hp - taken);
      damageApplied += taken;
    }
    if (victim.inTitan) {
      const weight = victim.titanClass === "striker" ? "light" : victim.titanClass === "heavy" ? "heavy" : "medium";
      applyMechDamage(state, weight, rawDamage, nowMs, playerPos);
    }
    if (victim.hp <= 0) {
      victim.deaths += 1;
      victim.inTitan = false;
      victim.doomed = false;
      victim.maxHp = 100;
      victim.hp = 100;
      victim.shield = 0;
      pushKillFeed(state, `[HOSTILE] ${enemyId} downed ${victim.name}`);
    } else {
      pushKillFeed(state, `[UNDER FIRE] ${enemyId} -> ${victim.name} (-${damageApplied})`);
    }
    return {
      attacked: true,
      blockedBySanctuary: false,
      reason: null,
      damageApplied,
      playerHp: victim.hp,
      playerShield: victim.shield
    };
  }
  __name(applyEnemyAttack, "applyEnemyAttack");
  function clampNum(value, lo, hi) {
    return Math.max(lo, Math.min(hi, value));
  }
  __name(clampNum, "clampNum");
  function normalizeAngleDeg(angleDeg) {
    let wrapped = ((angleDeg + 180) % 360 + 360) % 360 - 180;
    if (wrapped === -180 && angleDeg > 0) wrapped = 180;
    return wrapped;
  }
  __name(normalizeAngleDeg, "normalizeAngleDeg");
  function yawToTargetDeg(dx, dz) {
    return Math.atan2(dx, dz) * 180 / Math.PI;
  }
  __name(yawToTargetDeg, "yawToTargetDeg");
  function createInitialEnemyRuntimes() {
    const droneAnchors = [
      { x: 34, y: 15, z: -44 },
      { x: 48, y: 18.5, z: -14 },
      { x: 40, y: 16.5, z: 22 },
      { x: 58, y: 21, z: 44 },
      { x: 68, y: 23.5, z: 0 },
      { x: 0, y: 14.5, z: 84 }
    ];
    const runtimes = {};
    SCENE_IDS.targetDrones.forEach((id, idx) => {
      const anchor = droneAnchors[idx];
      runtimes[id] = {
        id,
        kind: "drone",
        anchor: { ...anchor },
        baseYawDeg: -90,
        patrolRadius: 9,
        patrolSpeed: 0.55 + idx * 0.08,
        phaseOffset: idx * 1.1,
        attackRange: 110,
        windupSec: 0.55,
        attackCooldownSec: 2.8,
        attackDamage: 8,
        staggerUntilMs: 0,
        recoilUntilMs: 0,
        lastAttackMs: -Infinity,
        deadSinceMs: null,
        respawnFlashUntilMs: 0,
        wasAlive: true,
        posX: anchor.x,
        posY: anchor.y,
        posZ: anchor.z,
        lastYawDeg: -90,
        prevYawDeg: -90
      };
    });
    const dummySpecs = [
      { id: "ArmoredMechDummy_1", anchor: { x: 74, y: 0, z: -28 }, phaseOffset: 0, speed: 0.48 },
      { id: "ArmoredMechDummy_2", anchor: { x: 74, y: 0, z: 28 }, phaseOffset: 2.1, speed: 0.52 }
    ];
    for (const spec of dummySpecs) {
      runtimes[spec.id] = {
        id: spec.id,
        kind: "jaeger",
        anchor: { ...spec.anchor },
        baseYawDeg: -90,
        patrolRadius: 6.5,
        patrolSpeed: spec.speed,
        phaseOffset: spec.phaseOffset,
        attackRange: 135,
        windupSec: 0.65,
        attackCooldownSec: 2.6,
        attackDamage: 18,
        staggerUntilMs: 0,
        recoilUntilMs: 0,
        lastAttackMs: -Infinity,
        deadSinceMs: null,
        respawnFlashUntilMs: 0,
        wasAlive: true,
        posX: spec.anchor.x,
        posY: spec.anchor.y,
        posZ: spec.anchor.z,
        lastYawDeg: -90,
        prevYawDeg: -90
      };
    }
    runtimes[SCENE_IDS.bossSiegeUnit] = {
      id: SCENE_IDS.bossSiegeUnit,
      kind: "boss",
      anchor: { x: 78, y: 0, z: 0 },
      baseYawDeg: -90,
      patrolRadius: 0,
      patrolSpeed: 0.35,
      phaseOffset: 0.8,
      attackRange: 150,
      windupSec: 0.9,
      attackCooldownSec: 3.4,
      attackDamage: 30,
      staggerUntilMs: 0,
      recoilUntilMs: 0,
      lastAttackMs: -Infinity,
      deadSinceMs: null,
      respawnFlashUntilMs: 0,
      wasAlive: true,
      posX: 78,
      posY: 0,
      posZ: 0,
      lastYawDeg: -90,
      prevYawDeg: -90
    };
    return runtimes;
  }
  __name(createInitialEnemyRuntimes, "createInitialEnemyRuntimes");
  function resolveEnemyIdFromHitName(hitName) {
    if (!hitName) return null;
    if (hitName === SCENE_IDS.bossSiegeUnit || hitName === SCENE_IDS.weakpointBossCore || hitName === SCENE_IDS.bossWeakpoints.kneeL || hitName === SCENE_IDS.bossWeakpoints.kneeR || hitName === SCENE_IDS.bossWeakpoints.dorsal || hitName === SCENE_IDS.rodeoBatteries.boss) {
      return SCENE_IDS.bossSiegeUnit;
    }
    if (hitName === SCENE_IDS.rodeoBatteries.dummy2 || hitName.endsWith("_2") && isWeakpointHit(hitName)) {
      return "ArmoredMechDummy_2";
    }
    if (hitName === SCENE_IDS.rodeoBatteries.dummy1 || isWeakpointHit(hitName)) {
      return "ArmoredMechDummy_1";
    }
    const match2 = ENEMY_RIG_IDS.find((id) => id === hitName);
    return match2 ?? null;
  }
  __name(resolveEnemyIdFromHitName, "resolveEnemyIdFromHitName");
  function markEnemyHitStagger(runtimes, hitName, nowMs, durationMs = ENEMY_STAGGER_MS) {
    const enemyId = resolveEnemyIdFromHitName(hitName);
    if (!enemyId) return null;
    const rt = runtimes[enemyId];
    if (!rt) return null;
    rt.staggerUntilMs = Math.max(rt.staggerUntilMs, nowMs + durationMs);
    return enemyId;
  }
  __name(markEnemyHitStagger, "markEnemyHitStagger");
  function isEnemyAliveInState(state, enemyId) {
    if (enemyId === SCENE_IDS.bossSiegeUnit) {
      return (state.breach?.bossHp ?? BOSS_MAX_HP) > 0;
    }
    return state.drones?.[enemyId]?.alive ?? true;
  }
  __name(isEnemyAliveInState, "isEnemyAliveInState");
  function evaluateEnemyPose(state, runtime, playerPos, nowMs, dtSec = ENEMY_ANIMATION_TICK_MS / 1e3) {
    const timeSec = nowMs / 1e3;
    const safeDt = clampNum(dtSec, 1e-3, 0.25);
    const alive = isEnemyAliveInState(state, runtime.id);
    const canAttack = canEnemyAttackPlayer(state, playerPos, nowMs);
    const zeroEuler = { x: 0, y: 0, z: 0 };
    if (!alive) {
      if (runtime.deadSinceMs === null) {
        runtime.deadSinceMs = nowMs;
      }
      runtime.wasAlive = false;
      const elapsedMs = Math.max(0, nowMs - runtime.deadSinceMs);
      const collapseProgress = clampNum(elapsedMs / ENEMY_COLLAPSE_MS, 0, 1);
      const visible = collapseProgress < 1;
      const dropScale = runtime.kind === "boss" ? 9.5 : runtime.kind === "jaeger" ? 5.2 : 1.8;
      return {
        id: runtime.id,
        kind: runtime.kind,
        phase: "collapsed",
        alive: false,
        visible,
        position: { x: runtime.posX, y: runtime.posY, z: runtime.posZ },
        rootRotationDeg: {
          x: runtime.kind === "drone" ? -28 * collapseProgress : 0,
          y: runtime.lastYawDeg,
          z: runtime.kind === "drone" ? 36 * collapseProgress : 0
        },
        torsoRotationDeg: { x: -72 * collapseProgress, y: 0, z: 0 },
        turretRotationDeg: { x: 24 * collapseProgress, y: 0, z: 0 },
        armLRotationDeg: { x: 35 * collapseProgress, y: 0, z: -12 * collapseProgress },
        armRRotationDeg: { x: 35 * collapseProgress, y: 0, z: 12 * collapseProgress },
        legLRotationDeg: { x: 18 * collapseProgress, y: 0, z: 0 },
        legRRotationDeg: { x: 18 * collapseProgress, y: 0, z: 0 },
        torsoOffsetY: -dropScale * collapseProgress,
        isAttackFrame: false,
        canAttack: false,
        attackDamage: runtime.attackDamage,
        collapseProgress
      };
    }
    if (!runtime.wasAlive) {
      runtime.wasAlive = true;
      runtime.deadSinceMs = null;
      runtime.respawnFlashUntilMs = nowMs + ENEMY_RESPAWN_ANIM_MS;
      runtime.staggerUntilMs = 0;
      runtime.recoilUntilMs = 0;
    }
    if (runtime.respawnFlashUntilMs > nowMs) {
      const remainRatio = clampNum((runtime.respawnFlashUntilMs - nowMs) / ENEMY_RESPAWN_ANIM_MS, 0, 1);
      const dropScale = runtime.kind === "boss" ? 4 : runtime.kind === "jaeger" ? 2.4 : 1;
      return {
        id: runtime.id,
        kind: runtime.kind,
        phase: "respawn",
        alive: true,
        visible: true,
        position: { x: runtime.anchor.x, y: runtime.anchor.y, z: runtime.anchor.z },
        rootRotationDeg: { x: 0, y: runtime.baseYawDeg, z: 0 },
        torsoRotationDeg: { x: -24 * remainRatio, y: 0, z: 0 },
        turretRotationDeg: { ...zeroEuler },
        armLRotationDeg: { x: 18 * remainRatio, y: 0, z: 0 },
        armRRotationDeg: { x: 18 * remainRatio, y: 0, z: 0 },
        legLRotationDeg: { x: 14 * remainRatio, y: 0, z: 0 },
        legRRotationDeg: { x: 14 * remainRatio, y: 0, z: 0 },
        torsoOffsetY: -dropScale * remainRatio,
        isAttackFrame: false,
        canAttack: false,
        attackDamage: runtime.attackDamage,
        collapseProgress: 0
      };
    }
    if (runtime.staggerUntilMs > nowMs) {
      const isBoss = runtime.kind === "boss";
      return {
        id: runtime.id,
        kind: runtime.kind,
        phase: "stagger",
        alive: true,
        visible: true,
        position: { x: runtime.posX, y: runtime.posY, z: runtime.posZ },
        rootRotationDeg: {
          x: runtime.kind === "drone" ? -16 : 0,
          y: runtime.lastYawDeg,
          z: runtime.kind === "drone" ? 18 : 0
        },
        torsoRotationDeg: { x: isBoss ? -14 : -18, y: 0, z: isBoss ? 4 : 6 },
        turretRotationDeg: { x: -12, y: 0, z: 0 },
        armLRotationDeg: { x: -35, y: 0, z: -10 },
        armRRotationDeg: { x: -22, y: 0, z: 10 },
        legLRotationDeg: { x: isBoss ? 28 : -8, y: 0, z: 0 },
        legRRotationDeg: { x: isBoss ? 24 : 10, y: 0, z: 0 },
        torsoOffsetY: isBoss ? -1.8 : runtime.kind === "jaeger" ? -0.65 : -0.25,
        isAttackFrame: false,
        canAttack: false,
        attackDamage: runtime.attackDamage,
        collapseProgress: 0
      };
    }
    let px = runtime.anchor.x;
    let py = runtime.anchor.y;
    let pz = runtime.anchor.z;
    let rootRot = { x: 0, y: runtime.baseYawDeg, z: 0 };
    let torsoRot = { ...zeroEuler };
    let turretRot = { ...zeroEuler };
    let armLRot = { ...zeroEuler };
    let armRRot = { ...zeroEuler };
    let legLRot = { ...zeroEuler };
    let legRRot = { ...zeroEuler };
    let torsoOffsetY = 0;
    if (runtime.kind === "drone") {
      const angle = timeSec * runtime.patrolSpeed + runtime.phaseOffset;
      const radiusX = runtime.patrolRadius;
      const radiusZ = runtime.patrolRadius * 0.67;
      px = Math.round((runtime.anchor.x + Math.cos(angle) * radiusX) * 100) / 100;
      py = Math.round((runtime.anchor.y + Math.sin(angle * 1.4) * 1.9) * 100) / 100;
      pz = Math.round((runtime.anchor.z + Math.sin(angle) * radiusZ) * 100) / 100;
      const velX = -Math.sin(angle) * radiusX * runtime.patrolSpeed;
      const velZ = Math.cos(angle) * radiusZ * runtime.patrolSpeed;
      const headingYaw = yawToTargetDeg(velX, velZ);
      const yawRate = normalizeAngleDeg(headingYaw - runtime.prevYawDeg) / safeDt;
      const orbitalBank = Math.sin(angle) * -14;
      const dynamicBank = yawRate * -0.18;
      const bankDeg = clampNum(orbitalBank + dynamicBank, -28, 28);
      rootRot = { x: 7 + Math.cos(angle * 1.4) * 4, y: headingYaw, z: bankDeg };
      armLRot = { x: 8 + bankDeg * 0.35, y: 0, z: 0 };
      armRRot = { x: 8 - bankDeg * 0.35, y: 0, z: 0 };
      turretRot = { x: 4, y: Math.sin(timeSec * 0.9 + runtime.phaseOffset) * 20, z: 0 };
      runtime.prevYawDeg = runtime.lastYawDeg;
      runtime.lastYawDeg = headingYaw;
    } else if (runtime.kind === "jaeger") {
      const angle = timeSec * runtime.patrolSpeed + runtime.phaseOffset;
      px = Math.round((runtime.anchor.x + Math.sin(angle * 0.65) * (runtime.patrolRadius * 0.45)) * 100) / 100;
      pz = Math.round((runtime.anchor.z + Math.sin(angle) * runtime.patrolRadius) * 100) / 100;
      py = runtime.anchor.y;
      const stride = Math.sin(timeSec * runtime.patrolSpeed * 5.2 + runtime.phaseOffset);
      legLRot = { x: stride * 26, y: 0, z: 0 };
      legRRot = { x: -stride * 26, y: 0, z: 0 };
      armLRot = { x: -stride * 16, y: 0, z: 0 };
      armRRot = { x: stride * 16, y: 0, z: 0 };
      torsoOffsetY = Math.abs(stride) * 0.28;
      torsoRot = {
        x: 2 + Math.sin(timeSec * 1.5 + runtime.phaseOffset) * 2.5,
        y: Math.sin(timeSec * 0.8 + runtime.phaseOffset) * 10,
        z: 0
      };
      rootRot = { x: 0, y: runtime.baseYawDeg, z: 0 };
      runtime.prevYawDeg = runtime.lastYawDeg;
      runtime.lastYawDeg = runtime.baseYawDeg;
    } else {
      torsoOffsetY = Math.sin(timeSec * 1.1 + runtime.phaseOffset) * 0.42;
      torsoRot = { x: Math.sin(timeSec * 1.1 + runtime.phaseOffset) * 2.5, y: 0, z: 0 };
      turretRot = { x: 0, y: Math.sin(timeSec * 0.55 + runtime.phaseOffset) * 32, z: 0 };
      armLRot = { x: Math.sin(timeSec * 0.9) * 5, y: 0, z: 0 };
      armRRot = { x: -Math.sin(timeSec * 0.9) * 5, y: 0, z: 0 };
      rootRot = { x: 0, y: runtime.baseYawDeg, z: 0 };
      runtime.prevYawDeg = runtime.lastYawDeg;
      runtime.lastYawDeg = runtime.baseYawDeg;
    }
    runtime.posX = px;
    runtime.posY = py;
    runtime.posZ = pz;
    let phase = "patrol";
    let isAttackFrame = false;
    const targetX = Number(playerPos?.x ?? 0);
    const targetZ = Number(playerPos?.z ?? -84);
    const dx = targetX - px;
    const dz = targetZ - pz;
    const dist = Math.hypot(dx, dz);
    if (canAttack && dist <= runtime.attackRange) {
      const aimYawWorld = yawToTargetDeg(dx, dz);
      const relYaw = clampNum(normalizeAngleDeg(aimYawWorld - rootRot.y), -75, 75);
      if (runtime.kind === "jaeger") {
        torsoRot.y = relYaw;
      } else if (runtime.kind === "boss") {
        turretRot.y = clampNum(relYaw, -65, 65);
        torsoRot.y = clampNum(relYaw * 0.35, -24, 24);
      } else {
        turretRot.y = clampNum(relYaw, -85, 85);
      }
      if (runtime.recoilUntilMs > nowMs) {
        phase = "recoil";
        torsoRot.x = -14;
        armLRot.x = -28;
        armRRot.x = -28;
      } else {
        const cyclePeriod = Math.max(0.8, runtime.windupSec + runtime.attackCooldownSec);
        const cyclePos = ((timeSec + runtime.phaseOffset) % cyclePeriod + cyclePeriod) % cyclePeriod;
        if (cyclePos >= runtime.attackCooldownSec - 0.12 && cyclePos < runtime.attackCooldownSec) {
          phase = "attack";
          torsoRot.x = 12;
          armLRot.x = -68;
          armRRot.x = -72;
          if (nowMs - runtime.lastAttackMs >= runtime.attackCooldownSec * 850) {
            isAttackFrame = true;
            runtime.lastAttackMs = nowMs;
            runtime.recoilUntilMs = nowMs + ENEMY_RECOIL_MS;
          }
        } else if (cyclePos >= runtime.attackCooldownSec - runtime.windupSec) {
          phase = "windup";
          const charge = clampNum(
            (cyclePos - (runtime.attackCooldownSec - runtime.windupSec)) / Math.max(0.05, runtime.windupSec - 0.12),
            0,
            1
          );
          torsoRot.x = -10 * charge;
          armLRot.x = -46 * charge;
          armRRot.x = -52 * charge;
        }
      }
    }
    return {
      id: runtime.id,
      kind: runtime.kind,
      phase,
      alive: true,
      visible: true,
      position: { x: px, y: py, z: pz },
      rootRotationDeg: rootRot,
      torsoRotationDeg: torsoRot,
      turretRotationDeg: turretRot,
      armLRotationDeg: armLRot,
      armRRotationDeg: armRRot,
      legLRotationDeg: legLRot,
      legRRotationDeg: legRRot,
      torsoOffsetY,
      isAttackFrame,
      canAttack,
      attackDamage: runtime.attackDamage,
      collapseProgress: 0
    };
  }
  __name(evaluateEnemyPose, "evaluateEnemyPose");
  function stepEnemyAnimations(state, runtimes, playerPos, nowMs, dtSec = ENEMY_ANIMATION_TICK_MS / 1e3) {
    const poses = [];
    for (const enemyId of ENEMY_RIG_IDS) {
      const rt = runtimes[enemyId];
      if (!rt) continue;
      poses.push(evaluateEnemyPose(state, rt, playerPos, nowMs, dtSec));
    }
    return poses;
  }
  __name(stepEnemyAnimations, "stepEnemyAnimations");
  var TACTICAL_BELT_SLOTS = [
    {
      id: "plasma_caster",
      label: "Plasma Caster",
      shortLabel: "PLASMA",
      keyHint: "1",
      colorHex: "#1CD6FF",
      offsetLocal: { x: -0.36, y: 0, z: 0 },
      description: "Rapid anti-armor plasma bolts on live target."
    },
    {
      id: "chain_sword",
      label: "Chain-Sword",
      shortLabel: "SWORD",
      keyHint: "2",
      colorHex: "#FF5A26",
      offsetLocal: { x: -0.12, y: 0, z: 0 },
      description: "Close-range stagger cleave with knockback."
    },
    {
      id: "reactor_overdrive",
      label: "Reactor Overdrive",
      shortLabel: "OVERDRIVE",
      keyHint: "3",
      colorHex: "#FFB82E",
      offsetLocal: { x: 0.12, y: 0, z: 0 },
      description: "Surge +35% Core & +150 Overshield, or trigger Core at 100%."
    },
    {
      id: "drift_sync",
      label: "Drift Sync",
      shortLabel: "DRIFT",
      keyHint: "4",
      colorHex: "#28E5C0",
      offsetLocal: { x: 0.36, y: 0, z: 0 },
      description: "Link neural copilot handshake for +20% damage bonus."
    }
  ];
  function getCockpitBeltAnchor(playerPos, yawDeg = 0) {
    const px = Number.isFinite(Number(playerPos?.x)) ? Number(playerPos?.x) : 0;
    const py = Number.isFinite(Number(playerPos?.y)) ? Number(playerPos?.y) : 1.2;
    const pz = Number.isFinite(Number(playerPos?.z)) ? Number(playerPos?.z) : -84;
    const yaw = Number.isFinite(Number(yawDeg)) ? Number(yawDeg) : 0;
    const rad = yaw * Math.PI / 180;
    const forwardDist = 0.68;
    return {
      pos: {
        x: Math.round((px + Math.sin(rad) * forwardDist) * 1e3) / 1e3,
        y: Math.round((py + 0.88) * 1e3) / 1e3,
        z: Math.round((pz + Math.cos(rad) * forwardDist) * 1e3) / 1e3
      },
      rotDeg: { x: 0, y: yaw, z: 0 }
    };
  }
  __name(getCockpitBeltAnchor, "getCockpitBeltAnchor");
  function activateTacticalBeltTool(state, toolId, playerId, weight = "medium", nowMs = 0) {
    state.activeBeltTool = toolId;
    const player = ensurePlayer(state, playerId, state.players[playerId]?.name ?? "Pilot");
    if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
    if (!state.mechDrift) state.mechDrift = createInitialMechDrift();
    const slot = TACTICAL_BELT_SLOTS.find((s) => s.id === toolId) ?? TACTICAL_BELT_SLOTS[0];
    const driftMult = getDriftDamageMultiplier(state, weight);
    if (toolId === "plasma_caster") {
      const targetId = selectNextLiveRangeTarget(state);
      const baseDmg = Math.round(115 * driftMult);
      let dmg = 0;
      if (targetId) {
        if (state.breach?.bossActive && state.breach.bossHp > 0 && targetId === SCENE_IDS.bossSiegeUnit) {
          dmg = applyBossDamage(state, baseDmg, false, playerId, nowMs).finalDamage;
        } else {
          const res = applyWeakpointOrTargetHit(state, playerId, targetId, baseDmg, nowMs, "mech_medium");
          dmg = res.result.hit ? res.finalDamage : 0;
          recordRangeShot(state, res.result.hit, dmg, res.result.destroyed, nowMs);
        }
        addDropMeter(player, 10);
        player.coreMeter = Math.min(100, player.coreMeter + 10);
      }
      const msg2 = targetId ? `[BELT: PLASMA CASTER] ${targetId} (${dmg} DMG)` : "[BELT: PLASMA CASTER] No live target";
      pushKillFeed(state, msg2);
      return {
        toolId,
        sfx: "plasma",
        label: slot.label,
        damage: dmg,
        coreMeter: player.coreMeter,
        driftSyncPct: state.mechDrift[weight].driftSyncPct,
        damageMultiplier: driftMult,
        targetId,
        coreActivated: false,
        message: msg2
      };
    }
    if (toolId === "chain_sword") {
      const targetId = selectNextLiveRangeTarget(state) ?? (state.breach?.bossActive ? SCENE_IDS.bossSiegeUnit : null);
      let dmg = 0;
      if (targetId) {
        const clash = applyMeleeClash(state, weight, targetId, playerId, nowMs);
        dmg = clash.hit ? Math.round(clash.damage * driftMult) : 0;
        if (clash.hit && targetId === SCENE_IDS.bossSiegeUnit && state.breach?.bossActive) {
          applyBossDamage(state, Math.round(160 * driftMult), false, playerId, nowMs);
        }
        player.coreMeter = Math.min(100, player.coreMeter + 14);
      }
      const msg2 = targetId ? `[BELT: CHAIN-SWORD] Cleave -> ${targetId} (${dmg} DMG)` : "[BELT: CHAIN-SWORD] Ready — no target in reach";
      pushKillFeed(state, msg2);
      return {
        toolId,
        sfx: "chainsword",
        label: slot.label,
        damage: dmg,
        coreMeter: player.coreMeter,
        driftSyncPct: state.mechDrift[weight].driftSyncPct,
        damageMultiplier: driftMult,
        targetId,
        coreActivated: false,
        message: msg2
      };
    }
    if (toolId === "reactor_overdrive") {
      if (player.coreMeter >= 100) {
        const core = activateReactorCore(state, weight, playerId, nowMs);
        const msg3 = `[BELT: OVERDRIVE] ${core.coreName} UNLEASHED (${core.totalDamage} DMG)`;
        pushKillFeed(state, msg3);
        return {
          toolId,
          sfx: "overdrive",
          label: slot.label,
          damage: core.totalDamage,
          coreMeter: player.coreMeter,
          driftSyncPct: state.mechDrift[weight].driftSyncPct,
          damageMultiplier: driftMult,
          targetId: core.hitTargetIds[0] ?? null,
          coreActivated: core.activated,
          message: msg3
        };
      }
      player.coreMeter = Math.min(100, player.coreMeter + 35);
      const v = state.mechVitals[weight];
      v.overshield = Math.min(600, v.overshield + 150);
      v.weaponHeat = Math.max(0, v.weaponHeat - 35);
      v.overheated = false;
      if (player.coreMeter >= 100) dispatchVoiceCue(state, "core_ready");
      const msg2 = `[BELT: OVERDRIVE] +35% Core (${Math.round(player.coreMeter)}%) | +150 Overshield`;
      pushKillFeed(state, msg2);
      return {
        toolId,
        sfx: "overdrive",
        label: slot.label,
        damage: 0,
        coreMeter: player.coreMeter,
        driftSyncPct: state.mechDrift[weight].driftSyncPct,
        damageMultiplier: driftMult,
        targetId: null,
        coreActivated: false,
        message: msg2
      };
    }
    const d = state.mechDrift[weight];
    if (d.driftActive && d.coPilotId === "CONN-POD-AI") {
      leaveNeuralDrift(state, weight, "CONN-POD-AI");
      const msg2 = "[BELT: DRIFT SYNC] Neural link disengaged (50% solo)";
      pushKillFeed(state, msg2);
      return {
        toolId,
        sfx: "drift",
        label: slot.label,
        damage: 0,
        coreMeter: player.coreMeter,
        driftSyncPct: d.driftSyncPct,
        damageMultiplier: getDriftDamageMultiplier(state, weight),
        targetId: null,
        coreActivated: false,
        message: msg2
      };
    }
    joinNeuralDrift(state, weight, playerId, "pilot");
    joinNeuralDrift(state, weight, "CONN-POD-AI", "copilot");
    const mult = getDriftDamageMultiplier(state, weight);
    const msg = `[BELT: DRIFT SYNC] NEURAL HANDSHAKE 100% (+${Math.round((mult - 1) * 100)}% DMG)`;
    return {
      toolId,
      sfx: "drift",
      label: slot.label,
      damage: 0,
      coreMeter: player.coreMeter,
      driftSyncPct: state.mechDrift[weight].driftSyncPct,
      damageMultiplier: mult,
      targetId: null,
      coreActivated: false,
      message: msg
    };
  }
  __name(activateTacticalBeltTool, "activateTacticalBeltTool");
  var KAIJU_BREACH_PHASES = [
    {
      id: "coastal_breach",
      index: 1,
      label: "COASTAL BREACH",
      waveNumber: 1,
      enemyDamageMult: 1,
      coreChargeBonus: 0,
      accentHex: "#1CD6FF",
      callout: "PHASE 1 — COASTAL BREACH: Vanguard scouts inbound across outer seawall."
    },
    {
      id: "reactor_surge",
      index: 2,
      label: "REACTOR SURGE",
      waveNumber: 3,
      enemyDamageMult: 1.25,
      coreChargeBonus: 20,
      accentHex: "#FFB82E",
      callout: "PHASE 2 — REACTOR SURGE: Collect glowing Reactor Nodes to charge Overdrive!"
    },
    {
      id: "apex_collapse",
      index: 3,
      label: "APEX COLLAPSE",
      waveNumber: 5,
      enemyDamageMult: 1.5,
      coreChargeBonus: 40,
      accentHex: "#FF5A26",
      callout: "PHASE 3 — APEX COLLAPSE: Category-IV Mega-Boss breaching Shatterdome!"
    }
  ];
  function resolveKaijuBreachPhase(state) {
    const b = state.breach;
    if (!b) return KAIJU_BREACH_PHASES[0];
    const hpRatio = b.bossMaxHp > 0 ? b.bossHp / b.bossMaxHp : 1;
    if (b.wave >= 5 || b.bossPhase === 2 || b.bossActive && hpRatio <= 0.45) {
      return KAIJU_BREACH_PHASES[2];
    }
    if (b.wave >= 3 || b.bossActive && hpRatio <= 0.85) {
      return KAIJU_BREACH_PHASES[1];
    }
    return KAIJU_BREACH_PHASES[0];
  }
  __name(resolveKaijuBreachPhase, "resolveKaijuBreachPhase");
  function startKaijuBreachPhase(state, phaseIndex, nowMs = 0) {
    const spec = KAIJU_BREACH_PHASES.find((p) => p.index === phaseIndex) ?? KAIJU_BREACH_PHASES[0];
    state.mode = "breach_defense";
    if (state.phase !== "playing") {
      startRound(state, "breach_defense", nowMs);
    }
    const breach = startBreachWave(state, spec.waveNumber);
    breach.kaijuPhase = spec.id;
    state.reactorPickups = createInitialReactorPickups();
    if (phaseIndex === 3) {
      breach.bossActive = true;
      dispatchVoiceCue(state, "boss_spawn");
    }
    pushKillFeed(state, `[${spec.label}] ${spec.callout}`);
    return { phase: spec, breach };
  }
  __name(startKaijuBreachPhase, "startKaijuBreachPhase");
  var REACTOR_PICKUP_RESPAWN_MS = 18e3;
  function createInitialReactorPickups() {
    return {
      ReactorNode_1: {
        id: "ReactorNode_1",
        label: "Reactor Node Alpha",
        pos: { x: -12, y: 1.4, z: -14 },
        active: true,
        respawnAtMs: 0,
        coreGrant: 35,
        shieldGrant: 200,
        hullGrant: 180
      },
      ReactorNode_2: {
        id: "ReactorNode_2",
        label: "Reactor Node Bravo",
        pos: { x: 18, y: 1.4, z: 0 },
        active: true,
        respawnAtMs: 0,
        coreGrant: 35,
        shieldGrant: 200,
        hullGrant: 180
      },
      ReactorNode_3: {
        id: "ReactorNode_3",
        label: "Reactor Node Charlie",
        pos: { x: -12, y: 1.4, z: 18 },
        active: true,
        respawnAtMs: 0,
        coreGrant: 35,
        shieldGrant: 200,
        hullGrant: 180
      }
    };
  }
  __name(createInitialReactorPickups, "createInitialReactorPickups");
  function collectReactorPickup(state, nodeId, playerId, weight = "medium", nowMs = 0) {
    if (!state.reactorPickups) state.reactorPickups = createInitialReactorPickups();
    const node = state.reactorPickups[nodeId];
    const player = ensurePlayer(state, playerId, state.players[playerId]?.name ?? "Pilot");
    if (!state.mechVitals) state.mechVitals = createInitialMechVitals();
    const v = state.mechVitals[weight];
    if (!node || !node.active) {
      return {
        collected: false,
        nodeId,
        coreMeter: player.coreMeter,
        shield: v.shield,
        hull: v.hull,
        respawnAtMs: node?.respawnAtMs ?? 0
      };
    }
    node.active = false;
    node.respawnAtMs = nowMs + REACTOR_PICKUP_RESPAWN_MS;
    player.coreMeter = Math.min(100, player.coreMeter + node.coreGrant);
    v.shield = Math.min(v.maxShield, v.shield + node.shieldGrant);
    v.hull = Math.min(v.maxHull, v.hull + node.hullGrant);
    addDropMeter(player, 15);
    pushKillFeed(state, `[REACTOR NODE] ${node.label} collected (+${node.coreGrant}% Core, +${node.shieldGrant} Shield)`);
    if (player.coreMeter >= 100) dispatchVoiceCue(state, "core_ready");
    return {
      collected: true,
      nodeId,
      coreMeter: player.coreMeter,
      shield: v.shield,
      hull: v.hull,
      respawnAtMs: node.respawnAtMs
    };
  }
  __name(collectReactorPickup, "collectReactorPickup");
  function tickReactorPickups(state, nowMs) {
    if (!state.reactorPickups) state.reactorPickups = createInitialReactorPickups();
    const respawned = [];
    for (const node of Object.values(state.reactorPickups)) {
      if (!node.active && node.respawnAtMs > 0 && nowMs >= node.respawnAtMs) {
        node.active = true;
        node.respawnAtMs = 0;
        respawned.push(node.id);
      }
    }
    return respawned;
  }
  __name(tickReactorPickups, "tickReactorPickups");
  function createInitialCloudDeck(altitudeM = 128, speedMps = 1.6, headingDeg = 72) {
    const rad = headingDeg * Math.PI / 180;
    const vx = Math.cos(rad) * speedMps;
    const vz = Math.sin(rad) * speedMps;
    return [
      { id: "CloudLayer_0", pos: { x: -160, y: altitudeM, z: -120 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 12, z: 0 } },
      { id: "CloudLayer_1", pos: { x: 110, y: altitudeM + 10, z: -80 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 48, z: 0 } },
      { id: "CloudLayer_2", pos: { x: -40, y: altitudeM + 18, z: 140 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 95, z: 0 } },
      { id: "CloudLayer_3", pos: { x: 190, y: altitudeM + 6, z: 160 }, vel: { x: vx, y: 0, z: vz }, euler: { x: 0, y: 140, z: 0 } }
    ];
  }
  __name(createInitialCloudDeck, "createInitialCloudDeck");
  function stepHorizontalCloudDeck(clouds, dtSec, boundsRadiusM = 360) {
    const dt = Math.max(0, Math.min(5, Number.isFinite(dtSec) ? dtSec : 0));
    const span = Math.max(80, boundsRadiusM) * 2;
    return clouds.map((c) => {
      let nx = c.pos.x + c.vel.x * dt;
      let nz = c.pos.z + c.vel.z * dt;
      while (nx > boundsRadiusM) nx -= span;
      while (nx < -boundsRadiusM) nx += span;
      while (nz > boundsRadiusM) nz -= span;
      while (nz < -boundsRadiusM) nz += span;
      return {
        id: c.id,
        pos: { x: nx, y: c.pos.y, z: nz },
        vel: { x: c.vel.x, y: 0, z: c.vel.z },
        euler: { x: 0, y: c.euler.y, z: 0 }
      };
    });
  }
  __name(stepHorizontalCloudDeck, "stepHorizontalCloudDeck");

  // src/audio.ts
  var _IronfallAudioEngine = class _IronfallAudioEngine {
    constructor() {
      __publicField(this, "ctx", null);
      __publicField(this, "muted", false);
      __publicField(this, "mixScale", 1);
    }
    isMuted() {
      return this.muted;
    }
    setMuted(next) {
      this.muted = Boolean(next);
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }
    setAudioMix(mix) {
      this.mixScale = mix === "quiet" ? 0 : mix === "balanced" ? 0.55 : 1;
    }
    unlock() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      try {
        if (ctx.state === "suspended" && typeof ctx.resume === "function") {
          void Promise.resolve(ctx.resume()).catch(() => void 0);
        }
      } catch {
      }
    }
    ensureContext() {
      if (this.ctx) return this.ctx;
      try {
        const g = globalThis;
        const Ctor = g.AudioContext ?? g.webkitAudioContext;
        if (!Ctor) return null;
        this.ctx = new Ctor();
        return this.ctx;
      } catch {
        return null;
      }
    }
    play(sfx) {
      if (this.muted || this.mixScale <= 0) return false;
      const ctx = this.ensureContext();
      if (!ctx) return false;
      try {
        if (ctx.state === "suspended" && typeof ctx.resume === "function") {
          void Promise.resolve(ctx.resume()).catch(() => void 0);
        }
        const now = ctx.currentTime || 0;
        const v = this.mixScale;
        if (sfx === "plasma") {
          this.tone(ctx, "sawtooth", 760, 145, 0.16, 0.12 * v, now);
          this.tone(ctx, "triangle", 1120, 260, 0.11, 0.06 * v, now);
        } else if (sfx === "chainsword") {
          this.tone(ctx, "sawtooth", 190, 92, 0.24, 0.14 * v, now);
          this.tone(ctx, "square", 380, 140, 0.18, 0.06 * v, now + 0.02);
        } else if (sfx === "overdrive") {
          this.tone(ctx, "sawtooth", 110, 440, 0.42, 0.12 * v, now);
          this.tone(ctx, "triangle", 220, 660, 0.45, 0.09 * v, now + 0.04);
          this.tone(ctx, "sine", 440, 880, 0.35, 0.08 * v, now + 0.12);
        } else if (sfx === "drift") {
          this.tone(ctx, "sine", 392, 523.25, 0.22, 0.09 * v, now);
          this.tone(ctx, "sine", 523.25, 659.25, 0.24, 0.09 * v, now + 0.09);
          this.tone(ctx, "sine", 783.99, 783.99, 0.32, 0.08 * v, now + 0.18);
        } else if (sfx === "pickup") {
          this.tone(ctx, "triangle", 587.33, 587.33, 0.1, 0.1 * v, now);
          this.tone(ctx, "triangle", 880, 880, 0.16, 0.1 * v, now + 0.07);
          this.tone(ctx, "sine", 1174.66, 1174.66, 0.22, 0.09 * v, now + 0.14);
        } else if (sfx === "breach_alarm") {
          this.tone(ctx, "sawtooth", 98, 73.42, 0.48, 0.13 * v, now);
          this.tone(ctx, "sawtooth", 92, 69.3, 0.52, 0.12 * v, now + 0.52);
        } else if (sfx === "sanctuary_block") {
          this.tone(ctx, "sine", 330, 293.66, 0.14, 0.06 * v, now);
        } else {
          this.tone(ctx, "square", 240, 80, 0.11, 0.08 * v, now);
        }
        return true;
      } catch {
        return false;
      }
    }
    tone(ctx, type, startHz, endHz, durationSec, peakGain, startTime) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, startHz), startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), startTime + durationSec);
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(Math.max(2e-4, peakGain), startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + durationSec);
      if (typeof ctx.createBiquadFilter === "function") {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2800, startTime);
        filter.Q.setValueAtTime(1.2, startTime);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + durationSec + 0.02);
    }
  };
  __name(_IronfallAudioEngine, "IronfallAudioEngine");
  var IronfallAudioEngine = _IronfallAudioEngine;

  // node_modules/altspacevr-kit/dist/src/ui/boardLayout.js
  function boardCanvas(pixels2, face, theme) {
    const [width, height] = pixels2;
    const drawn = theme.sizes.frame + theme.cards.notice.padding;
    const top = face === "paper" ? drawn : height * theme.faceInset.top;
    const side = face === "paper" ? drawn : width * theme.faceInset.side;
    return { width: width - 2 * side, height: height - 2 * top, top, side };
  }
  __name(boardCanvas, "boardCanvas");
  var composed = /* @__PURE__ */ __name((words) => typeof words === "string" ? words : words.compose(words.names), "composed");

  // node_modules/altspacevr-kit/dist/src/ui/textMetrics.js
  var ADVANCES = {
    " ": 0.281,
    "!": 0.278,
    '"': 0.403,
    "#": 0.631,
    $: 0.638,
    "%": 0.812,
    "&": 0.639,
    "'": 0.222,
    "(": 0.362,
    ")": 0.362,
    "*": 0.5,
    "+": 0.659,
    ",": 0.28,
    "-": 0.46,
    ".": 0.276,
    "/": 0.357,
    "0": 0.625,
    "1": 0.464,
    "2": 0.605,
    "3": 0.636,
    "4": 0.642,
    "5": 0.608,
    "6": 0.624,
    "7": 0.571,
    "8": 0.616,
    "9": 0.624,
    ":": 0.276,
    ";": 0.28,
    "<": 0.659,
    "=": 0.659,
    ">": 0.659,
    "?": 0.507,
    "@": 0.936,
    A: 0.676,
    B: 0.651,
    C: 0.727,
    D: 0.719,
    E: 0.598,
    F: 0.587,
    G: 0.743,
    H: 0.74,
    I: 0.264,
    J: 0.543,
    K: 0.652,
    L: 0.562,
    M: 0.889,
    N: 0.753,
    O: 0.761,
    P: 0.635,
    Q: 0.761,
    R: 0.639,
    S: 0.638,
    T: 0.642,
    U: 0.741,
    V: 0.676,
    W: 0.949,
    X: 0.642,
    Y: 0.665,
    Z: 0.625,
    "[": 0.362,
    "\\": 0.357,
    "]": 0.362,
    "^": 0.469,
    _: 0.452,
    "`": 0.497,
    a: 0.564,
    b: 0.621,
    c: 0.558,
    d: 0.621,
    e: 0.582,
    f: 0.361,
    g: 0.609,
    h: 0.591,
    i: 0.237,
    j: 0.237,
    k: 0.544,
    l: 0.237,
    m: 0.869,
    n: 0.585,
    o: 0.597,
    p: 0.609,
    q: 0.609,
    r: 0.372,
    s: 0.523,
    t: 0.364,
    u: 0.581,
    v: 0.557,
    w: 0.812,
    x: 0.54,
    y: 0.557,
    z: 0.541,
    "{": 0.362,
    "|": 0.327,
    "}": 0.362,
    "~": 0.659,
    "·": 0.276,
    "…": 0.821,
    "•": 0.562,
    "–": 0.5,
    "—": 1,
    "’": 0.185
  };
  var OTHER_LETTER = 0.78;
  var WIDE_GLYPH = 1;
  var WIDE_FROM = 11904;
  var LINE_HEIGHT = 1.21;
  var BOLD_SPACING = 0.07;
  var ELLIPSIS = "…";
  var KIT_TEXT = {
    caption: { size: 12, bold: false },
    eyebrow: { size: 13, bold: true },
    small: { size: 14, bold: false },
    body: { size: 16, bold: false },
    "body-large": { size: 18, bold: false },
    label: { size: 20, bold: false },
    heading: { size: 22, bold: true },
    tab: { size: 24, bold: false },
    title: { size: 30, bold: true },
    display: { size: 34, bold: false },
    hero: { size: 40, bold: false }
  };
  var KIT_BUTTONS = {
    xs: { size: 15, bold: true, height: 32, padding: 14 },
    sm: { size: 15, bold: true, height: 36, padding: 16 },
    md: { size: 16, bold: true, height: 40, padding: 18 },
    lg: { size: 17, bold: true, height: 46, padding: 20 },
    xl: { size: 20, bold: false, height: 52, padding: 22 },
    xxl: { size: 22, bold: false, height: 60, padding: 24 }
  };
  var advanceOf = /* @__PURE__ */ __name((glyph) => ADVANCES[glyph] ?? ((glyph.codePointAt(0) ?? 0) >= WIDE_FROM ? WIDE_GLYPH : OTHER_LETTER), "advanceOf");
  function textWidth(words, look) {
    let ems = 0;
    for (const glyph of words)
      ems += advanceOf(glyph) + (look.bold ? BOLD_SPACING : 0);
    return ems * look.size;
  }
  __name(textWidth, "textWidth");
  function wrappedRows(words, look, width) {
    if (words === "")
      return 0;
    const space = textWidth(" ", look);
    let rows = 1;
    let used = 0;
    for (const word of words.split(" ")) {
      const wordWidth = textWidth(word, look);
      const needed = used === 0 ? wordWidth : used + space + wordWidth;
      if (needed <= width) {
        used = needed;
        continue;
      }
      if (used > 0)
        rows += 1;
      if (wordWidth <= width) {
        used = wordWidth;
        continue;
      }
      used = 0;
      for (const glyph of word) {
        const glyphWidth = textWidth(glyph, look);
        if (used + glyphWidth > width && used > 0) {
          rows += 1;
          used = 0;
        }
        used += glyphWidth;
      }
    }
    return rows;
  }
  __name(wrappedRows, "wrappedRows");

  // node_modules/altspacevr-kit/dist/src/ui/boardFit.js
  var METER_HEIGHT = 12;
  var BADGE_TEXT = KIT_TEXT.label;
  var WIDTH_MARGIN = 0.97;
  var HEIGHT_MARGIN = 0.97;
  var scaledLook = /* @__PURE__ */ __name((look, scale, theme) => ({
    bold: look.bold,
    size: look.size <= theme.fit.readable ? look.size : Math.max(theme.fit.readable, Math.round(look.size * scale))
  }), "scaledLook");
  var rowHeight = /* @__PURE__ */ __name((look) => look.size * LINE_HEIGHT, "rowHeight");
  function shortened(words, nameLimit) {
    if (typeof words === "string" || nameLimit === null)
      return composed(words);
    const cut = /* @__PURE__ */ __name((name) => {
      const glyphs = Array.from(name);
      return glyphs.length <= nameLimit ? name : glyphs.slice(0, nameLimit).join("") + ELLIPSIS;
    }, "cut");
    return words.compose(words.names.map(cut));
  }
  __name(shortened, "shortened");
  function measure(layout, values, canvas, theme, scale, nameLimit) {
    const width = canvas.width * WIDTH_MARGIN;
    let height = 0;
    let tooWide = false;
    const lines = {};
    for (const part of layout) {
      if (part.kind === "line") {
        const words = values.lines[part.key];
        if (words === null || words === void 0)
          continue;
        const text2 = shortened(words, nameLimit);
        lines[part.key] = text2;
        const look = scaledLook(KIT_TEXT[part.variant], scale, theme);
        const badge = part.badge ? values.badges?.[part.key] : null;
        const badgeLook = scaledLook(BADGE_TEXT, scale, theme);
        const pillWidth = badge ? textWidth(badge.words, badgeLook) + 2 * theme.sizes.badgePadding + theme.spacing.badgeGap : 0;
        if (pillWidth > width)
          tooWide = true;
        const textHeight = wrappedRows(text2, look, width - pillWidth) * rowHeight(look);
        height += (part.gapAbove ?? 0) + Math.max(textHeight, badge ? rowHeight(badgeLook) : 0);
        continue;
      }
      if (part.kind === "choices") {
        if (!values.choices?.[part.key]?.shown)
          continue;
        const button2 = KIT_BUTTONS.md;
        const look = scaledLook(button2, scale, theme);
        const each = width / part.options.length - 2 * theme.spacing.choiceGap;
        if (part.options.some((option) => textWidth(option.name, look) > each))
          tooWide = true;
        height += theme.spacing.choiceRowGap + button2.height;
        continue;
      }
      if (part.kind === "meter") {
        height += (part.gapAbove ?? theme.spacing.meterGap) + METER_HEIGHT;
        continue;
      }
      if (part.kind === "button") {
        const label = values.buttons?.[part.key];
        if (label === null || label === void 0)
          continue;
        const button2 = KIT_BUTTONS[part.size];
        if (textWidth(label, scaledLook(button2, scale, theme)) + 2 * button2.padding > width)
          tooWide = true;
        height += button2.height;
      }
    }
    return { height, tooWide, lines };
  }
  __name(measure, "measure");
  function scales(layout, theme) {
    const largest = Math.max(BADGE_TEXT.size, ...layout.map((part) => part.kind === "line" ? KIT_TEXT[part.variant].size : part.kind === "button" ? KIT_BUTTONS[part.size].size : 0));
    const steps = [1];
    while (largest * steps.at(-1) > theme.fit.readable && steps.at(-1) - theme.fit.step > 0)
      steps.push(Math.round((steps.at(-1) - theme.fit.step) * 100) / 100);
    return steps;
  }
  __name(scales, "scales");
  var longestName = /* @__PURE__ */ __name((values) => Math.max(0, ...Object.values(values.lines).flatMap((words) => words && typeof words !== "string" ? words.names.map((name) => Array.from(name).length) : [])), "longestName");
  function fitBoard(layout, values, canvas, theme) {
    const fitsIn = /* @__PURE__ */ __name((measured) => !measured.tooWide && measured.height <= canvas.height * HEIGHT_MARGIN, "fitsIn");
    const steps = scales(layout, theme);
    for (const scale of steps) {
      const measured = measure(layout, values, canvas, theme, scale, null);
      if (fitsIn(measured))
        return { fits: true, scale, nameLimit: null, height: measured.height, lines: measured.lines };
    }
    const smallest = steps.at(-1);
    let last = measure(layout, values, canvas, theme, smallest, null);
    for (let nameLimit = longestName(values) - 1; nameLimit >= 1; nameLimit -= 1) {
      last = measure(layout, values, canvas, theme, smallest, nameLimit);
      if (fitsIn(last))
        return { fits: true, scale: smallest, nameLimit, height: last.height, lines: last.lines };
    }
    return { fits: false, scale: smallest, nameLimit: longestName(values) > 1 ? 1 : null, height: last.height, lines: last.lines };
  }
  __name(fitBoard, "fitBoard");

  // node_modules/altspacevr-kit/dist/src/ui/elements.js
  var pixels = /* @__PURE__ */ __name((amount) => `${amount}px`, "pixels");
  function element(panel, parent, classes, styles) {
    const made = new BS.UIVisualElement(panel, parent);
    for (const name of classes)
      made.AddClass(name);
    if (styles)
      made.SetStyles(styles);
    return made;
  }
  __name(element, "element");
  function text(panel, parent, words, variant, styles) {
    const made = new BS.UIKitText(panel, parent);
    made.text = words;
    made.variant = variant;
    if (styles)
      made.SetStyles(styles);
    return made;
  }
  __name(text, "text");
  var VISIT = Date.now().toString(36);

  // node_modules/altspacevr-kit/dist/src/ui/transitions.js
  function fader(target, fade, shownAtStart) {
    let opacity = shownAtStart ? 1 : 0;
    let aim = shownAtStart ? "shown" : "hidden";
    let timers = [];
    let pendingChange = null;
    const run = /* @__PURE__ */ __name((goal, finish) => {
      for (const timer of timers)
        clearTimeout(timer);
      const from = opacity;
      const share = Math.abs(goal - from);
      const steps = Math.max(1, Math.round(fade.steps * share));
      const stepMs = fade.ms * share / steps;
      timers = Array.from({ length: steps }, (_unused, index) => setTimeout(() => {
        const stepNumber = index + 1;
        opacity = from + (goal - from) * stepNumber / steps;
        target.SetStyles({ opacity });
        if (stepNumber < steps)
          return;
        timers = [];
        finish();
      }, stepMs * (index + 1)));
    }, "run");
    const landPending = /* @__PURE__ */ __name(() => {
      const change = pendingChange;
      pendingChange = null;
      change?.();
    }, "landPending");
    const fadeIn = /* @__PURE__ */ __name((done) => {
      aim = "shown";
      target.SetStyles({ display: "flex" });
      run(1, () => done?.());
    }, "fadeIn");
    const dipAndReturn = /* @__PURE__ */ __name(() => {
      aim = "swapping";
      run(0, () => {
        landPending();
        fadeIn();
      });
    }, "dipAndReturn");
    return {
      show(shown, done) {
        const fading = timers.length > 0;
        if (shown) {
          if (aim === "swapping")
            return;
          if (aim === "shown") {
            if (!fading)
              done?.();
            return;
          }
          if (pendingChange && fading)
            dipAndReturn();
          else
            fadeIn(done);
          return;
        }
        if (aim === "hidden") {
          if (!fading)
            done?.();
          return;
        }
        aim = "hidden";
        run(0, () => {
          target.SetStyles({ display: "none" });
          landPending();
          done?.();
        });
      },
      swap(change) {
        pendingChange = change;
        if (aim === "swapping")
          return;
        if (aim === "hidden") {
          if (timers.length === 0)
            landPending();
          return;
        }
        dipAndReturn();
      }
    };
  }
  __name(fader, "fader");

  // node_modules/altspacevr-kit/dist/src/ui/button.js
  var sameStyles = /* @__PURE__ */ __name((left, right) => Object.keys({ ...left, ...right }).every((property) => left[property] === right[property]), "sameStyles");
  function button(panel, parent, theme, spec) {
    const made = new BS.UIKitButton(panel, parent);
    if (spec.variant)
      made.variant = spec.variant;
    if (spec.size)
      made.size = spec.size;
    const shownAtStart = spec.shownAtStart ?? true;
    const margin = pixels(theme.spacing.buttonGap / 2);
    let styles = { marginTop: margin, marginBottom: margin, marginLeft: margin, marginRight: margin, ...spec.styles };
    const opening = { ...styles, ...shownAtStart ? {} : { display: "none", opacity: 0 } };
    if (Object.keys(opening).length > 0)
      made.SetStyles(opening);
    let open = true;
    let shownText = null;
    let shownSize = null;
    made.OnClick(() => {
      if (open)
        spec.press();
    });
    const fading = fader(made, theme.fades.quick, shownAtStart);
    return {
      label(label) {
        open = label.open;
        if (label.text === shownText)
          return;
        shownText = label.text;
        made.text = label.text;
      },
      // a new look fades through, sending whatever look is latest once the button is out of sight
      restyle(next) {
        const merged = { ...styles, ...next };
        if (sameStyles(merged, styles))
          return;
        styles = merged;
        fading.swap(() => made.SetStyles(styles));
      },
      textSize(size) {
        if (size === shownSize)
          return;
        shownSize = size;
        made.SetStyles({ fontSize: size });
      },
      show: /* @__PURE__ */ __name((shown) => fading.show(shown), "show")
    };
  }
  __name(button, "button");

  // node_modules/altspacevr-kit/dist/src/ui/card.js
  function card(panel, theme, layout) {
    const { padding, radius } = theme.cards[layout.role];
    const anchor = layout.fit ? element(panel, void 0, [], {
      position: "absolute",
      width: "100%",
      height: "100%",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: layout.fit === "bottom" ? "flex-end" : layout.fit === "top" ? "flex-start" : "center"
    }) : void 0;
    const root = element(panel, anchor, theme.surface, {
      ...anchor ? { maxWidth: "100%", maxHeight: "100%", flexShrink: 0 } : { width: "100%", height: "100%" },
      padding: pixels(padding),
      borderRadius: pixels(radius),
      flexDirection: "column",
      ...layout.shownAtStart ? {} : { display: "none", opacity: 0 },
      ...layout.styles
    });
    const fading = fader(root, layout.fade ?? theme.fades.quick, layout.shownAtStart);
    return { root, show: fading.show };
  }
  __name(card, "card");

  // node_modules/altspacevr-kit/dist/src/ui/board.js
  var hiddenAtStart = { display: "none", opacity: 0 };
  function choiceLook(theme, option, picked) {
    return picked ? {
      backgroundColor: option.colour,
      color: theme.colours.onPicked,
      borderWidth: pixels(theme.sizes.pickedRing),
      borderColor: theme.colours.ink
    } : { backgroundColor: option.pale, color: theme.colours.ink, borderWidth: "0px" };
  }
  __name(choiceLook, "choiceLook");
  function sized(made, look, theme) {
    return (scale) => made.SetStyles({ fontSize: scaledLook(look, scale, theme).size });
  }
  __name(sized, "sized");
  function drawBadge(panel, row, theme) {
    const padding = pixels(theme.sizes.badgePadding);
    const pill = text(panel, row, "", "label", {
      color: theme.colours.onPicked,
      marginLeft: pixels(theme.spacing.badgeGap),
      paddingLeft: padding,
      paddingRight: padding,
      borderRadius: pixels(theme.sizes.badgeRadius),
      flexShrink: 0,
      ...hiddenAtStart
    });
    const fading = fader(pill, theme.fades.slow, false);
    let shown = { words: "", colour: "" };
    return {
      show(value) {
        if (value && (value.words !== shown.words || value.colour !== shown.colour)) {
          shown = value;
          pill.text = value.words;
          pill.SetStyles({ backgroundColor: value.colour });
        }
        fading.show(value !== null);
      },
      resize: sized(pill, KIT_TEXT.label, theme)
    };
  }
  __name(drawBadge, "drawBadge");
  function drawLine(panel, canvas, theme, part) {
    const gap = { marginTop: pixels(part.gapAbove ?? 0), flexShrink: 0 };
    const row = part.badge ? element(panel, canvas, [], { flexDirection: "row", alignItems: "center", ...gap }) : null;
    const words = text(panel, row ?? canvas, "", part.variant, {
      color: theme.colours.ink,
      ...row ? { flexShrink: 1 } : gap,
      ...row ? {} : hiddenAtStart
    });
    words.wrap = true;
    const holder = row ?? words;
    if (row)
      row.SetStyles(hiddenAtStart);
    const fading = fader(holder, theme.fades.quick, false);
    const badge = row ? drawBadge(panel, row, theme) : null;
    const resizeWords = sized(words, KIT_TEXT[part.variant], theme);
    let shownWords = null;
    return {
      apply(values, fit) {
        badge?.show(values.badges?.[part.key] ?? null);
        const next = fit.lines[part.key];
        if (next === void 0) {
          fading.show(false);
          return;
        }
        if (next !== shownWords) {
          const landsInPlace = !part.fadeChanges || shownWords === null;
          shownWords = next;
          if (landsInPlace)
            words.text = next;
          else
            fading.swap(() => {
              words.text = next;
            });
        }
        fading.show(true);
      },
      resize(scale) {
        resizeWords(scale);
        badge?.resize(scale);
      }
    };
  }
  __name(drawLine, "drawLine");
  function drawChoices(panel, canvas, theme, part) {
    const gap = pixels(theme.spacing.choiceGap);
    const row = element(panel, canvas, [], { flexDirection: "row", marginTop: pixels(theme.spacing.choiceRowGap), flexShrink: 0 });
    const buttons = part.options.map((option) => {
      const styles = { flexGrow: 1, marginLeft: gap, marginRight: gap, ...choiceLook(theme, option, false) };
      const made = button(panel, row, theme, { styles, press: /* @__PURE__ */ __name(() => part.choose(option.name), "press") });
      made.label({ text: option.name, open: true });
      return made;
    });
    const fading = fader(row, theme.fades.quick, true);
    return {
      apply(values) {
        const choice = values.choices?.[part.key];
        fading.show(choice?.shown ?? false);
        if (!choice)
          return;
        for (const [index, option] of part.options.entries())
          buttons[index].restyle(choiceLook(theme, option, option.name === choice.picked));
      },
      resize(scale) {
        for (const made of buttons)
          made.textSize(scaledLook(KIT_BUTTONS.md, scale, theme).size);
      }
    };
  }
  __name(drawChoices, "drawChoices");
  function drawMeter(panel, canvas, theme, part) {
    const bar = new BS.UIKitProgressBar(panel, canvas);
    bar.size = "lg";
    bar.SetStyles({ marginTop: pixels(part.gapAbove ?? theme.spacing.meterGap), flexShrink: 0 });
    let shown = null;
    return {
      apply(values) {
        const meter = values.meters?.[part.key];
        if (!meter)
          return;
        if (shown?.value !== meter.value)
          bar.value = meter.value;
        if (shown?.tone !== meter.tone)
          bar.tone = meter.tone;
        shown = meter;
      },
      resize() {
      }
    };
  }
  __name(drawMeter, "drawMeter");
  function drawButton(panel, canvas, theme, part) {
    const made = button(panel, canvas, theme, { size: part.size, press: part.press, shownAtStart: false });
    return {
      apply(values) {
        const label = values.buttons?.[part.key] ?? null;
        made.show(label !== null);
        if (label !== null)
          made.label({ text: label, open: true });
      },
      resize: /* @__PURE__ */ __name((scale) => made.textSize(scaledLook(KIT_BUTTONS[part.size], scale, theme).size), "resize")
    };
  }
  __name(drawButton, "drawButton");
  function drawPart(panel, canvas, theme, part) {
    switch (part.kind) {
      case "line":
        return drawLine(panel, canvas, theme, part);
      case "choices":
        return drawChoices(panel, canvas, theme, part);
      case "meter":
        return drawMeter(panel, canvas, theme, part);
      case "button":
        return drawButton(panel, canvas, theme, part);
      case "spacer":
        element(panel, canvas, [], { flexGrow: 1 });
        return { apply() {
        }, resize() {
        } };
    }
  }
  __name(drawPart, "drawPart");
  var fitKey = /* @__PURE__ */ __name((values) => JSON.stringify([
    Object.entries(values.lines).map(([key, words]) => [key, words === null ? null : composed(words)]),
    Object.values(values.badges ?? {}).map((badge) => badge?.words ?? null),
    Object.values(values.choices ?? {}).map((choice) => choice.shown),
    values.buttons ?? {}
  ]), "fitKey");
  function board({ panel, pixels: facePixels }, theme, setup) {
    const canvas = boardCanvas(facePixels, setup.face, theme);
    const paper = setup.face === "paper";
    const drawnFrame = paper ? {
      backgroundColor: theme.colours.paper,
      borderColor: theme.colours.frame,
      borderWidth: pixels(theme.sizes.frame),
      borderRadius: pixels(theme.cards.notice.radius)
    } : {};
    const frame = paper ? theme.sizes.frame : 0;
    const shownAtStart = setup.shownAtStart ?? true;
    const styles = {
      ...drawnFrame,
      paddingTop: pixels(canvas.top - frame),
      paddingBottom: pixels(canvas.top - frame),
      paddingLeft: pixels(canvas.side - frame),
      paddingRight: pixels(canvas.side - frame),
      flexDirection: "column"
    };
    const fittedCard = setup.fit ? card(panel, theme, { role: "notice", shownAtStart, fit: setup.fit, fade: setup.fade, styles }) : null;
    const root = fittedCard?.root ?? element(panel, void 0, ["alt"], {
      ...styles,
      width: "100%",
      height: "100%",
      ...shownAtStart ? {} : hiddenAtStart
    });
    const area = element(panel, root, [], {
      flexDirection: "column",
      ...setup.fit ? { flexShrink: 0 } : { flexGrow: 1, overflow: "hidden" }
    });
    const parts = setup.layout.map((part) => drawPart(panel, area, theme, part));
    const fading = fittedCard ?? fader(root, setup.fade ?? theme.fades.quick, shownAtStart);
    let fitted = null;
    let appliedScale = 1;
    return {
      set(values) {
        const key = fitKey(values);
        if (fitted?.key !== key)
          fitted = { key, fit: fitBoard(setup.layout, values, canvas, theme) };
        const { fit } = fitted;
        if (fit.scale !== appliedScale) {
          appliedScale = fit.scale;
          for (const part of parts)
            part.resize(fit.scale);
        }
        for (const part of parts)
          part.apply(values, fit);
      },
      show: fading.show
    };
  }
  __name(board, "board");

  // node_modules/altspacevr-kit/dist/src/ui/panel.js
  async function addPanel(holder, pixels2) {
    const panel = await holder.AddComponent(new BS.UIPanel({ resolution: new BS.Vector2(...pixels2) }));
    panel.SetBackgroundColor(new BS.Vector4(0, 0, 0, 0));
    return panel;
  }
  __name(addPanel, "addPanel");
  var LOADING_SUFFIX = "_Loading";
  async function hideLoadingCover(scene, panelName) {
    const cover = await lookUp(scene, panelName + LOADING_SUFFIX);
    if (cover)
      await cover.SetActive(false);
  }
  __name(hideLoadingCover, "hideLoadingCover");
  async function openPanel(scene, objectName, purpose, pixels2) {
    const holder = await findObject(scene, objectName, purpose);
    if (!holder)
      return null;
    const panel = await addPanel(holder, pixels2);
    await hideLoadingCover(scene, objectName);
    return { holder, panel, pixels: pixels2 };
  }
  __name(openPanel, "openPanel");

  // node_modules/altspacevr-kit/dist/src/ui/theme.js
  var DEFAULT_THEME = {
    surface: ["alt", "alt-surface", "alt-surface--raised"],
    colours: {
      ink: "rgb(58, 38, 20)",
      onPicked: "rgb(255, 255, 255)",
      paper: "rgb(236, 229, 210)",
      frame: "rgb(110, 65, 38)",
      heldBorder: "rgb(158, 126, 68)",
      heldBackground: "rgba(158, 126, 68, 0.12)",
      divider: "rgba(158, 126, 68, 0.3)"
    },
    type: { title: "heading", readout: "heading", note: "body", notice: "heading" },
    cards: { menu: { padding: 18, radius: 28 }, notice: { padding: 20, radius: 24 } },
    spacing: {
      section: 12,
      offerGap: 8,
      heldPadding: 8,
      heldGap: 4,
      iconGap: 8,
      choiceGap: 3,
      choiceRowGap: 10,
      meterGap: 4,
      badgeGap: 10,
      buttonGap: 10
    },
    sizes: {
      offerWidth: 210,
      heldBorder: 2,
      heldRadius: 12,
      heldImage: 96,
      // a 256 by 160 shop picture at the panel's picture height
      heldImageWidth: 154,
      divider: 1,
      offerWordRows: 4,
      readoutIcon: 40,
      pickedRing: 3,
      frame: 24,
      badgePadding: 8,
      badgeRadius: 12
    },
    faceInset: { top: 40 / 475, side: 45 / 400 },
    fit: { step: 0.1, readable: 14 },
    fades: { quick: { ms: 250, steps: 5 }, slow: { ms: 600, steps: 6 } }
  };
  var LEAST_FIT_STEP = 0.01;
  function themeWith(overrides, base = DEFAULT_THEME) {
    const fit = { ...base.fit, ...overrides.fit };
    if (!(fit.step >= LEAST_FIT_STEP))
      throw new Error(TEXT.ui.fitStepTooSmall(fit.step));
    return {
      surface: overrides.surface ?? base.surface,
      colours: { ...base.colours, ...overrides.colours },
      type: { ...base.type, ...overrides.type },
      cards: { ...base.cards, ...overrides.cards },
      spacing: { ...base.spacing, ...overrides.spacing },
      sizes: { ...base.sizes, ...overrides.sizes },
      faceInset: { ...base.faceInset, ...overrides.faceInset },
      fit,
      fades: { ...base.fades, ...overrides.fades }
    };
  }
  __name(themeWith, "themeWith");

  // src/ui.ts
  var FOUNDRY_PALETTE = {
    surface: "#171B22",
    unpicked: "#252C38",
    divider: "#2E3747",
    ink: "#EEF5FF",
    cyan: "#1CD6FF",
    orange: "#FF5A26",
    gold: "#FFB82E"
  };
  var FOUNDRY_THEME = themeWith({
    surface: [FOUNDRY_PALETTE.surface],
    colours: {
      paper: FOUNDRY_PALETTE.surface,
      frame: FOUNDRY_PALETTE.cyan,
      ink: FOUNDRY_PALETTE.ink,
      onPicked: FOUNDRY_PALETTE.surface,
      divider: FOUNDRY_PALETTE.divider,
      heldBorder: FOUNDRY_PALETTE.gold,
      heldBackground: FOUNDRY_PALETTE.unpicked
    }
  });
  var MODE_LABELS = {
    attrition: "ATTRITION",
    tdm: "TDM",
    titanBrawl: "JAEGER BRAWL",
    gauntlet: "GAUNTLET",
    jaeger_brawl: "JAEGER BRAWL",
    king_of_shatterdome: "SHATTERDOME",
    breach_defense: "BREACH DEFENSE",
    reactor_convoy: "REACTOR CONVOY",
    jaeger_duel: "JAEGER DUEL",
    proving_grounds: "PROVING"
  };
  var LABEL_TO_MODE = {
    ATTRITION: "attrition",
    TDM: "tdm",
    "JAEGER BRAWL": "jaeger_brawl",
    SHATTERDOME: "king_of_shatterdome",
    "BREACH DEFENSE": "breach_defense",
    "REACTOR CONVOY": "reactor_convoy",
    "JAEGER DUEL": "jaeger_duel",
    PROVING: "proving_grounds",
    GAUNTLET: "gauntlet"
  };
  var TEAM_LABELS = {
    militia: "MILITIA",
    apex: "APEX"
  };
  var LABEL_TO_TEAM = {
    MILITIA: "militia",
    APEX: "apex"
  };
  var TITAN_LABELS = {
    striker: "VKD-01 STRIDER",
    vanguard: "ADS-02 VANGUARD",
    heavy: "IFH-03 COLOSSUS"
  };
  var LABEL_TO_TITAN = {
    "VKD-01 STRIDER": "striker",
    "ADS-02 VANGUARD": "vanguard",
    "IFH-03 COLOSSUS": "heavy"
  };
  var MODE_CHOICES = [
    { name: "BREACH DEFENSE", colour: "#D93636", pale: FOUNDRY_PALETTE.unpicked },
    { name: "REACTOR CONVOY", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
    { name: "JAEGER DUEL", colour: FOUNDRY_PALETTE.gold, pale: FOUNDRY_PALETTE.unpicked },
    { name: "ATTRITION", colour: FOUNDRY_PALETTE.orange, pale: FOUNDRY_PALETTE.unpicked }
  ];
  var TEAM_CHOICES = [
    { name: "MILITIA", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
    { name: "APEX", colour: FOUNDRY_PALETTE.orange, pale: FOUNDRY_PALETTE.unpicked }
  ];
  var TITAN_CHOICES = [
    { name: "VKD-01 STRIDER", colour: FOUNDRY_PALETTE.cyan, pale: FOUNDRY_PALETTE.unpicked },
    { name: "ADS-02 VANGUARD", colour: "#28E5C0", pale: FOUNDRY_PALETTE.unpicked },
    { name: "IFH-03 COLOSSUS", colour: FOUNDRY_PALETTE.gold, pale: FOUNDRY_PALETTE.unpicked }
  ];
  function formatTimer(totalSec) {
    const clamped = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  __name(formatTimer, "formatTimer");
  function buildCommandValues(match2, player, nowMs = Date.now(), playerPos) {
    const team = player?.team ?? "militia";
    const titan = player?.titanClass ?? "vanguard";
    const mech = getMechSpecForTitan(titan);
    const brandId = match2.activeBrand ?? "valkyrie";
    const brand = BRAND_SPECS[brandId];
    const sanctuary = getSetupSanctuaryStatus(match2, playerPos, nowMs);
    const meter = player ? player.inTitan ? player.coreMeter : player.titanMeter : 0;
    const phaseLabel = sanctuary.reason === "deploy_grace" ? `GRACE ${Math.ceil(sanctuary.graceRemainingMs / 1e3)}S` : sanctuary.protected ? "SANCTUARY" : match2.phase === "playing" ? "LIVE" : match2.phase === "ended" ? "COMPLETE" : "PROVING GROUNDS";
    const titanButtonLabel = player?.inTitan ? `EJECT ${mech.label}` : meter >= 100 ? `CALL TITANFALL (${mech.label})` : `CALL TITANFALL (${Math.round(meter)}%)`;
    const dropPct = Math.round(player?.dropMeter ?? 0);
    const skyDropLabel = dropPct >= 100 ? `CALL JAEGER SKY-DROP (${mech.label} READY!)` : `JAEGER SKY-DROP METER (${dropPct}%)`;
    const preset = LOADOUT_PRESETS[match2.activePreset ?? "SHATTERDOME_GUARD"];
    const comfort = match2.comfort ?? { vignetteEnabled: true, turnMode: "snap", audioMix: "full" };
    const comfortLabel = `VR COMFORT: ${comfort.turnMode.toUpperCase()} | VIG:${comfort.vignetteEnabled ? "ON" : "OFF"} | MIX:${comfort.audioMix.toUpperCase()}`;
    const kaijuPhase = resolveKaijuBreachPhase(match2);
    const beltSlot = TACTICAL_BELT_SLOTS.find((s) => s.id === (match2.activeBeltTool ?? "plasma_caster")) ?? TACTICAL_BELT_SLOTS[0];
    const activeNodes = Object.values(match2.reactorPickups ?? {}).filter((n) => n.active).length;
    return {
      lines: {
        title: "IRONFALL // MECH PROVING GROUNDS",
        sanctuaryBanner: sanctuary.protected ? SETUP_SANCTUARY_BANNER : null,
        modeHeader: `GAME MODE: ${MODE_CONFIG[match2.mode].label}`,
        teamHeader: `FACTION: ${TEAM_LABELS[team]}`,
        titanHeader: `CHASSIS: ${mech.callsign} [${mech.weightClass}] — ${mech.primaryWeapon}`,
        meterLabel: player?.inTitan ? `${mech.coreName.toUpperCase()} CHARGE: ${Math.round(meter)}%  |  NODES: ${activeNodes}/3` : `TITANFALL: ${Math.round(meter)}%  |  SKY-DROP: ${dropPct}%  |  NODES: ${activeNodes}/3`
      },
      badges: {
        modeHeader: {
          words: phaseLabel,
          colour: sanctuary.reason === "deploy_grace" ? FOUNDRY_PALETTE.gold : sanctuary.protected ? FOUNDRY_PALETTE.cyan : match2.phase === "playing" ? FOUNDRY_PALETTE.cyan : match2.phase === "ended" ? FOUNDRY_PALETTE.gold : brand.accentHex
        }
      },
      choices: {
        mode: { picked: MODE_LABELS[match2.mode], shown: true },
        team: { picked: TEAM_LABELS[team], shown: true },
        titan: { picked: TITAN_LABELS[titan], shown: true }
      },
      meters: {
        titanMeter: {
          value: Math.max(0, Math.min(100, meter)),
          tone: player?.inTitan ? "warning" : meter >= 100 ? "gold" : "accent"
        }
      },
      buttons: {
        cycleBrand: `CYCLE BRAND LIVERY (${brand.label} [${brand.code}])`,
        cyclePreset: `LOADOUT PRESET: ${preset.label}`,
        cycleComfort: comfortLabel,
        cycleWeather: `WEATHER: ${WEATHER_LABELS[match2.weather ?? "golden_dusk"]}`,
        cycleGadget: `PILOT GADGET: ${(match2.activeGadget ?? "a_wall").toUpperCase()}`,
        cycleKaijuPhase: `KAIJU PHASE ${kaijuPhase.index}/3: ${kaijuPhase.label}`,
        cycleBelt: `TACTICAL BELT: ${beltSlot.label.toUpperCase()} [${beltSlot.keyHint}]`,
        toggleMute: `SFX AUDIO: ${match2.audioMuted ? "MUTED" : "ON"}`,
        resetTargets: "RESET RANGE TARGETS",
        skyDrop: skyDropLabel,
        startMatch: match2.phase === "playing" ? "RESTART MATCH" : match2.roundPhase === "postmatch" ? "REMATCH" : "START ROUND",
        titanAction: titanButtonLabel
      }
    };
  }
  __name(buildCommandValues, "buildCommandValues");
  function buildScoreboardValues(match2, nowMs, player, playerPos) {
    const sanctuary = getSetupSanctuaryStatus(match2, playerPos, nowMs);
    const elapsedSec = match2.phase === "playing" ? Math.max(0, (nowMs - match2.startedAtMs) / 1e3) : 0;
    const remainingSec = Math.max(0, match2.durationSec - elapsedSec);
    const targets = Object.values(match2.drones ?? {});
    const aliveTargets = targets.filter((d) => d.alive).length;
    const totalTargets = targets.length || SCENE_IDS.targetDrones.length + SCENE_IDS.rangeTargets.length;
    const titan = player?.titanClass ?? "vanguard";
    const mech = getMechSpecForTitan(titan);
    const weightKey = mech.weightClass === "LIGHT" ? "light" : mech.weightClass === "HEAVY" ? "heavy" : "medium";
    const dashState = match2.mechDash?.[weightKey];
    const vitals = match2.mechVitals?.[weightKey];
    const brand = BRAND_SPECS[match2.activeBrand ?? "valkyrie"];
    const tel = match2.rangeTelemetry;
    let timerText;
    if (match2.mode === "gauntlet") {
      const runSec = match2.phase === "playing" && match2.gauntletStartedAtMs !== null ? Math.max(0, (nowMs - match2.gauntletStartedAtMs) / 1e3) : 0;
      timerText = `GAUNTLET: ${runSec.toFixed(1)}s  |  TARGETS LEFT: ${match2.gauntletTargetsLeft}`;
    } else {
      const dashStr = dashState ? `DASH: ${dashState.charges}/${dashState.maxCharges}` : `DASH: ${mech.dashes}/${mech.dashes}`;
      const corePct = Math.round(player?.coreMeter ?? 0);
      const hullStr = vitals ? `HULL: ${Math.round(vitals.hull)}/${vitals.maxHull} [${getDamageState(vitals.hull, vitals.maxHull).toUpperCase()}]` : `HULL: ${mech.maxHp} [NOMINAL]`;
      const shdStr = vitals ? `SHD: ${Math.round(vitals.shield + vitals.overshield)}/${vitals.maxShield}` : `SHD: ${mech.maxShield}`;
      const heatStr = vitals ? `HEAT: ${Math.round(vitals.weaponHeat)}%${vitals.overheated ? " [OVERHEAT]" : ""}` : "HEAT: 0%";
      timerText = `${hullStr}  |  ${shdStr}  |  ${heatStr}  |  ${dashStr}  |  CORE: ${corePct}%`;
    }
    const mechSpecLine = `${mech.callsign} [${mech.weightClass}]  |  ${mech.topSpeedMps.toFixed(1)} m/s  |  ${mech.turnRateDegPerSec} deg/s  |  TIME: ${formatTimer(remainingSec)}  |  TARGETS: ${aliveTargets}/${totalTargets}`;
    const telemetryLine = `SHOTS: ${tel?.shotsFired ?? 0}  |  HITS: ${tel?.hitsLanded ?? 0} (${(tel?.accuracyPct ?? 0).toFixed(1)}%)  |  CRITS: ${tel?.critsLanded ?? 0}  |  DMG: ${tel?.totalDamage ?? 0} (${(tel?.dps ?? 0).toFixed(1)} DPS)  |  KILLS: ${tel?.targetsDestroyed ?? 0}`;
    const hpSummary = match2.hardpoints ? ["Hardpoint_Alpha", "Hardpoint_Bravo", "Hardpoint_Charlie"].map((id) => {
      const hp = match2.hardpoints[id];
      const tag = hp.owner === "militia" ? "MIL" : hp.owner === "apex" ? "APX" : "-";
      return `${hp.label}:${tag}`;
    }).join(" ") : "A:- B:- C:-";
    const kaijuPhase = resolveKaijuBreachPhase(match2);
    const breachLine = match2.mode === "breach_defense" || match2.breach?.bossActive ? `${kaijuPhase.label} [P${kaijuPhase.index}/3] · WAVE ${match2.breach?.wave ?? 1}/${match2.breach?.maxWaves ?? 5}  |  BOSS HP: ${match2.breach?.bossHp ?? 0}/${match2.breach?.bossMaxHp ?? 8e3}` : match2.mode === "reactor_convoy" ? `CONVOY ESCORT: ${Math.round(match2.convoy?.progressPct ?? 0)}%` : match2.mode === "jaeger_duel" ? `DUEL CHAMP: ${match2.duel?.championId ?? "OPEN"} (STREAK: ${match2.duel?.winStreak ?? 0})` : null;
    const rank = computePilotRank(match2, player);
    const medals = computeEarnedMedals(match2, player).map((m) => MEDAL_LABELS[m]);
    const drift = match2.mechDrift?.[weightKey];
    const driftSuffix = drift?.driftActive ? "  |  DRIFT: 100% [+20%]" : "";
    const voiceSuffix = match2.lastVoiceCue ? `  |  OS: ${match2.lastVoiceCue}` : "";
    const rankBadgeText = medals.length > 0 ? `RANK: ${rank}  |  MEDALS: ${medals.join(", ")}` : `RANK: ${rank}`;
    const bestText = breachLine ? `BRAND: ${brand.label} (${brand.code})  |  ${breachLine}${driftSuffix}` : match2.roundPhase === "postmatch" && match2.mvpSummary ? `BRAND: ${brand.label} (${brand.code})  |  ${match2.mvpSummary}` : `BRAND: ${brand.label} (${brand.code})  |  HP [${hpSummary}]  |  ${rankBadgeText}${driftSuffix}${voiceSuffix}`;
    const statusBadge = sanctuary.reason === "deploy_grace" ? { words: `GRACE ${Math.ceil(sanctuary.graceRemainingMs / 1e3)}S`, colour: FOUNDRY_PALETTE.gold } : sanctuary.protected ? { words: "SANCTUARY", colour: FOUNDRY_PALETTE.cyan } : match2.winner === "militia" ? { words: "MILITIA WIN", colour: FOUNDRY_PALETTE.cyan } : match2.winner === "apex" ? { words: "APEX WIN", colour: FOUNDRY_PALETTE.orange } : match2.phase === "playing" ? { words: "LIVE", colour: FOUNDRY_PALETTE.gold } : { words: brand.shortLabel, colour: brand.accentHex };
    const feed = match2.killFeed.slice(0, 4);
    return {
      lines: {
        title: `IRONFALL // ${MODE_CONFIG[match2.mode].label}`,
        sanctuaryBanner: sanctuary.protected ? SETUP_SANCTUARY_BANNER : null,
        scores: `MILITIA ${match2.militiaScore}  —  ${match2.apexScore} APEX`,
        mechSpecs: mechSpecLine,
        telemetry: telemetryLine,
        timer: timerText,
        brandAndBest: bestText,
        feedHeader: "COMBAT & RANGE FEED",
        feed0: feed[0] ?? "Board a Mech or fire at Range Targets",
        feed1: feed[1] ?? null,
        feed2: feed[2] ?? null,
        feed3: feed[3] ?? null
      },
      badges: {
        title: statusBadge
      },
      meters: {
        militiaProgress: {
          value: match2.scoreLimit > 0 ? Math.min(100, Math.round(match2.militiaScore / match2.scoreLimit * 100)) : 0,
          tone: "accent"
        },
        apexProgress: {
          value: match2.scoreLimit > 0 ? Math.min(100, Math.round(match2.apexScore / match2.scoreLimit * 100)) : 0,
          tone: "danger"
        }
      }
    };
  }
  __name(buildScoreboardValues, "buildScoreboardValues");
  function buildJumbotronValues(match2, nowMs, playerPos) {
    const sanctuary = getSetupSanctuaryStatus(match2, playerPos, nowMs);
    const elapsedSec = match2.phase === "playing" ? Math.max(0, (nowMs - match2.startedAtMs) / 1e3) : 0;
    const remainingSec = Math.max(0, match2.durationSec - elapsedSec);
    const kp = resolveKaijuBreachPhase(match2);
    const bossLine = `40m MEGA-BOSS [${kp.label} · P${kp.index}/3]: ${match2.breach?.bossHp ?? 0}/${match2.breach?.bossMaxHp ?? 8e3} HP  |  DUEL CHAMP: ${match2.duel?.championId ?? "OPEN"} (${match2.duel?.winStreak ?? 0}W)`;
    const feed = match2.killFeed.slice(0, 3);
    return {
      lines: {
        title: `IRONFALL ARENA 1.0  //  ${MODE_CONFIG[match2.mode].label}`,
        sanctuaryBanner: sanctuary.protected ? SETUP_SANCTUARY_BANNER : null,
        scores: `MILITIA ${match2.militiaScore}   —   ${match2.apexScore} APEX`,
        boss: bossLine,
        status: `TIME: ${formatTimer(remainingSec)}  |  WEATHER: ${WEATHER_LABELS[match2.weather ?? "golden_dusk"]}  |  CAMO: ${MASTERY_CAMO_LABELS[match2.activeCamo ?? "standard"]}`,
        feed0: feed[0] ?? "6 JAEGERS ONLINE — SHATTERDOME LIVE BROADCAST",
        feed1: feed[1] ?? null,
        feed2: feed[2] ?? null
      },
      badges: {
        title: {
          words: sanctuary.protected ? "SANCTUARY" : "LIVE 1.0",
          colour: sanctuary.protected ? FOUNDRY_PALETTE.cyan : FOUNDRY_PALETTE.gold
        }
      }
    };
  }
  __name(buildJumbotronValues, "buildJumbotronValues");
  function buildHallOfLegendsValues(match2) {
    const entries = (match2.hallOfLegends ?? []).slice(0, 5);
    return {
      lines: {
        title: "HALL OF LEGENDS // SHATTERDOME CHAMPIONS",
        row0: entries[0] ? `#1 ${entries[0].name} — ${entries[0].rank} (${entries[0].score} PTS)` : "#1 OPEN — CLAIM SHATTERDOME LEGEND",
        row1: entries[1] ? `#2 ${entries[1].name} — ${entries[1].rank} (${entries[1].score} PTS)` : null,
        row2: entries[2] ? `#3 ${entries[2].name} — ${entries[2].rank} (${entries[2].score} PTS)` : null,
        row3: entries[3] ? `#4 ${entries[3].name} — ${entries[3].rank} (${entries[3].score} PTS)` : null,
        row4: entries[4] ? `#5 ${entries[4].name} — ${entries[4].rank} (${entries[4].score} PTS)` : null
      }
    };
  }
  __name(buildHallOfLegendsValues, "buildHallOfLegendsValues");
  async function createArenaBoards(scene, handlers) {
    const [commandOpened, scoreOpened, spectatorOpened, jumbotronOpened, hallOpened] = await Promise.all([
      openPanel(scene, SCENE_IDS.commandBoard, "Ironfall Command Console", [1200, 1180]),
      openPanel(scene, SCENE_IDS.scoreBoard, "Ironfall Proving Grounds Telemetry", [1200, 1020]),
      openPanel(scene, SCENE_IDS.spectatorBoardLive, "Shatterdome Spectator Live Feed", [1200, 1020]),
      openPanel(scene, SCENE_IDS.stadiumJumbotron, "Shatterdome 30m Stadium Jumbotron", [1600, 900]),
      openPanel(scene, SCENE_IDS.hallOfLegendsWall, "Hall of Legends Monument", [1200, 900])
    ]);
    let commandBoard = null;
    if (commandOpened) {
      const commandLayout = [
        { kind: "line", key: "title", variant: "title" },
        { kind: "line", key: "sanctuaryBanner", variant: "label", gapAbove: 4 },
        { kind: "line", key: "modeHeader", variant: "heading", gapAbove: 10, badge: true },
        {
          kind: "choices",
          key: "mode",
          options: MODE_CHOICES,
          choose: /* @__PURE__ */ __name((name) => {
            const picked = LABEL_TO_MODE[name];
            if (picked) handlers.onSelectMode(picked);
          }, "choose")
        },
        { kind: "line", key: "teamHeader", variant: "heading", gapAbove: 12 },
        {
          kind: "choices",
          key: "team",
          options: TEAM_CHOICES,
          choose: /* @__PURE__ */ __name((name) => {
            const picked = LABEL_TO_TEAM[name];
            if (picked) handlers.onSelectTeam(picked);
          }, "choose")
        },
        { kind: "line", key: "titanHeader", variant: "heading", gapAbove: 12 },
        {
          kind: "choices",
          key: "titan",
          options: TITAN_CHOICES,
          choose: /* @__PURE__ */ __name((name) => {
            const picked = LABEL_TO_TITAN[name];
            if (picked) handlers.onSelectTitan(picked);
          }, "choose")
        },
        { kind: "line", key: "meterLabel", variant: "label", gapAbove: 12 },
        { kind: "meter", key: "titanMeter", gapAbove: 6 },
        { kind: "spacer" },
        { kind: "button", key: "cycleBrand", size: "md", press: /* @__PURE__ */ __name(() => handlers.onCycleBrand(), "press") },
        { kind: "button", key: "cyclePreset", size: "md", press: /* @__PURE__ */ __name(() => handlers.onCyclePreset(), "press") },
        { kind: "button", key: "cycleComfort", size: "md", press: /* @__PURE__ */ __name(() => handlers.onCycleComfort(), "press") },
        { kind: "button", key: "cycleWeather", size: "md", press: /* @__PURE__ */ __name(() => handlers.onCycleWeather(), "press") },
        { kind: "button", key: "cycleGadget", size: "md", press: /* @__PURE__ */ __name(() => handlers.onCycleGadget(), "press") },
        { kind: "button", key: "cycleKaijuPhase", size: "md", press: /* @__PURE__ */ __name(() => handlers.onCycleKaijuPhase?.(), "press") },
        { kind: "button", key: "cycleBelt", size: "md", press: /* @__PURE__ */ __name(() => handlers.onActivateBelt?.(), "press") },
        { kind: "button", key: "toggleMute", size: "md", press: /* @__PURE__ */ __name(() => handlers.onToggleMute?.(), "press") },
        { kind: "button", key: "resetTargets", size: "md", press: /* @__PURE__ */ __name(() => handlers.onResetTargets(), "press") },
        { kind: "button", key: "skyDrop", size: "md", press: /* @__PURE__ */ __name(() => handlers.onSkyDrop(), "press") },
        { kind: "button", key: "startMatch", size: "lg", press: /* @__PURE__ */ __name(() => handlers.onStartMatch(), "press") },
        { kind: "button", key: "titanAction", size: "lg", press: /* @__PURE__ */ __name(() => handlers.onTitanAction(), "press") }
      ];
      commandBoard = board(commandOpened, FOUNDRY_THEME, {
        face: "paper",
        layout: commandLayout,
        shownAtStart: true
      });
    }
    const scoreLayout = [
      { kind: "line", key: "title", variant: "title", badge: true },
      { kind: "line", key: "sanctuaryBanner", variant: "heading", gapAbove: 6 },
      { kind: "line", key: "scores", variant: "display", gapAbove: 10 },
      { kind: "meter", key: "militiaProgress", gapAbove: 6 },
      { kind: "meter", key: "apexProgress", gapAbove: 6 },
      { kind: "line", key: "mechSpecs", variant: "body-large", gapAbove: 12 },
      { kind: "line", key: "telemetry", variant: "body-large", gapAbove: 6 },
      { kind: "line", key: "timer", variant: "heading", gapAbove: 10 },
      { kind: "line", key: "brandAndBest", variant: "body", gapAbove: 6 },
      { kind: "line", key: "feedHeader", variant: "eyebrow", gapAbove: 14 },
      { kind: "line", key: "feed0", variant: "body", gapAbove: 4 },
      { kind: "line", key: "feed1", variant: "body", gapAbove: 4 },
      { kind: "line", key: "feed2", variant: "body", gapAbove: 4 },
      { kind: "line", key: "feed3", variant: "body", gapAbove: 4 }
    ];
    const scoreBoard = scoreOpened ? board(scoreOpened, FOUNDRY_THEME, {
      face: "paper",
      layout: scoreLayout,
      shownAtStart: true
    }) : null;
    const spectatorBoard = spectatorOpened ? board(spectatorOpened, FOUNDRY_THEME, {
      face: "paper",
      layout: scoreLayout,
      shownAtStart: true
    }) : null;
    const jumbotronBoard = jumbotronOpened ? board(jumbotronOpened, FOUNDRY_THEME, {
      face: "paper",
      layout: [
        { kind: "line", key: "title", variant: "title", badge: true },
        { kind: "line", key: "sanctuaryBanner", variant: "heading", gapAbove: 8 },
        { kind: "line", key: "scores", variant: "hero", gapAbove: 14 },
        { kind: "line", key: "boss", variant: "heading", gapAbove: 14 },
        { kind: "line", key: "status", variant: "body-large", gapAbove: 10 },
        { kind: "line", key: "feed0", variant: "body-large", gapAbove: 16 },
        { kind: "line", key: "feed1", variant: "body", gapAbove: 6 },
        { kind: "line", key: "feed2", variant: "body", gapAbove: 6 }
      ],
      shownAtStart: true
    }) : null;
    const hallBoard = hallOpened ? board(hallOpened, FOUNDRY_THEME, {
      face: "paper",
      layout: [
        { kind: "line", key: "title", variant: "title" },
        { kind: "line", key: "row0", variant: "heading", gapAbove: 18 },
        { kind: "line", key: "row1", variant: "body-large", gapAbove: 10 },
        { kind: "line", key: "row2", variant: "body-large", gapAbove: 10 },
        { kind: "line", key: "row3", variant: "body-large", gapAbove: 10 },
        { kind: "line", key: "row4", variant: "body-large", gapAbove: 10 }
      ],
      shownAtStart: true
    }) : null;
    return {
      commandReady: commandBoard !== null,
      scoreboardReady: scoreBoard !== null,
      spectatorReady: spectatorBoard !== null,
      jumbotronReady: jumbotronBoard !== null,
      hallReady: hallBoard !== null,
      update(match2, localPlayer2, nowMs, playerPos) {
        commandBoard?.set(buildCommandValues(match2, localPlayer2, nowMs, playerPos));
        const scoreValues = buildScoreboardValues(match2, nowMs, localPlayer2, playerPos);
        scoreBoard?.set(scoreValues);
        spectatorBoard?.set(scoreValues);
        jumbotronBoard?.set(buildJumbotronValues(match2, nowMs, playerPos));
        hallBoard?.set(buildHallOfLegendsValues(match2));
      }
    };
  }
  __name(createArenaBoards, "createArenaBoards");

  // src/main.ts
  var STATE_PATH = "ironfall.match";
  var MODES = ["jaeger_brawl", "attrition", "king_of_shatterdome", "breach_defense"];
  var TITANS = ["striker", "vanguard", "heavy"];
  var TRACER_DURATION_MS = 250;
  var BLAST_DURATION_MS = 600;
  var DRONE_TICK_MS = 500;
  var SPAWN_PLAZA_POS = { x: 0, y: 1.2, z: -84 };
  var TRANSFORM_POS_EPSILON = 0.02;
  var TRANSFORM_ROT_EPSILON_DEG = 0.6;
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
  function isQaMode() {
    if (typeof location === "undefined") return false;
    return new URLSearchParams(location.search).get("qa") === "1";
  }
  __name(isQaMode, "isQaMode");
  async function findPoolObjects(scene, names) {
    const found = await Promise.all(names.map((name) => scene.Find(name)));
    const objects = found.filter((obj) => obj !== null && obj !== void 0);
    await Promise.all(objects.map((obj) => obj.SetActive(false)));
    return objects;
  }
  __name(findPoolObjects, "findPoolObjects");
  function hydrateMatch(raw) {
    if (!raw || typeof raw !== "object" || !("mode" in raw)) return null;
    const parsed = raw;
    const defaults = createInitialDrones();
    if (!parsed.drones || Object.keys(parsed.drones).length === 0) {
      parsed.drones = defaults;
    } else {
      for (const [id, drone] of Object.entries(defaults)) {
        if (!parsed.drones[id]) parsed.drones[id] = drone;
      }
    }
    if (!parsed.rangeTelemetry) {
      parsed.rangeTelemetry = createInitialRangeTelemetry();
    }
    const defaultDash = createInitialMechDash();
    if (!parsed.mechDash) {
      parsed.mechDash = defaultDash;
    } else {
      for (const k of ALL_MECH_WEIGHT_KEYS) {
        if (!parsed.mechDash[k]) parsed.mechDash[k] = defaultDash[k];
      }
    }
    const defaultVitals = createInitialMechVitals();
    if (!parsed.mechVitals) {
      parsed.mechVitals = defaultVitals;
    } else {
      for (const k of ALL_MECH_WEIGHT_KEYS) {
        if (!parsed.mechVitals[k]) parsed.mechVitals[k] = defaultVitals[k];
      }
    }
    const defaultDrift = createInitialMechDrift();
    if (!parsed.mechDrift) {
      parsed.mechDrift = defaultDrift;
    } else {
      for (const k of ALL_MECH_WEIGHT_KEYS) {
        if (!parsed.mechDrift[k]) parsed.mechDrift[k] = defaultDrift[k];
      }
    }
    if (!parsed.mechModules) {
      parsed.mechModules = createInitialMechModules();
    }
    if (!parsed.weather) {
      parsed.weather = "golden_dusk";
    }
    if (!parsed.activeCamo) {
      parsed.activeCamo = "standard";
    }
    if (!Array.isArray(parsed.hallOfLegends)) {
      parsed.hallOfLegends = [];
    }
    if (!parsed.hardpoints) {
      parsed.hardpoints = createInitialHardpoints();
    }
    if (!parsed.fuelCells) {
      parsed.fuelCells = createInitialFuelCells();
    }
    if (!parsed.breach) {
      parsed.breach = createInitialBreach();
    }
    if (!parsed.convoy) {
      parsed.convoy = createInitialConvoy();
    }
    if (!parsed.duel) {
      parsed.duel = createInitialDuel();
    }
    if (!parsed.comfort) {
      parsed.comfort = createInitialComfortSettings();
    }
    if (typeof parsed.coreUltimatesUsed !== "number") {
      parsed.coreUltimatesUsed = 0;
    }
    if (!parsed.roundPhase) {
      parsed.roundPhase = parsed.phase === "playing" ? "active" : parsed.phase === "ended" ? "postmatch" : "lobby";
    }
    if (typeof parsed.deployGraceUntilMs !== "number" || !Number.isFinite(parsed.deployGraceUntilMs)) {
      parsed.deployGraceUntilMs = 0;
    }
    if (!isValidBrandId(parsed.activeBrand)) {
      parsed.activeBrand = "valkyrie";
    }
    if (!Array.isArray(parsed.killFeed)) {
      parsed.killFeed = [];
    }
    if (parsed.gauntletStartedAtMs === void 0) {
      parsed.gauntletStartedAtMs = null;
    }
    if (!parsed.reactorPickups) {
      parsed.reactorPickups = createInitialReactorPickups();
    }
    if (!parsed.activeBeltTool) {
      parsed.activeBeltTool = "plasma_caster";
    }
    if (typeof parsed.audioMuted !== "boolean") {
      parsed.audioMuted = false;
    }
    return parsed;
  }
  __name(hydrateMatch, "hydrateMatch");
  function eulerDegToQuaternion(rot) {
    const degToRad = Math.PI / 180;
    const halfX = rot.x * degToRad * 0.5;
    const halfY = rot.y * degToRad * 0.5;
    const halfZ = rot.z * degToRad * 0.5;
    const cx = Math.cos(halfX);
    const sx = Math.sin(halfX);
    const cy = Math.cos(halfY);
    const sy = Math.sin(halfY);
    const cz = Math.cos(halfZ);
    const sz = Math.sin(halfZ);
    return new BS.Quaternion(
      cy * sx * cz + sy * cx * sz,
      sy * cx * cz - cy * sx * sz,
      cy * cx * sz - sy * sx * cz,
      cy * cx * cz + sy * sx * sz
    );
  }
  __name(eulerDegToQuaternion, "eulerDegToQuaternion");
  function posChanged(prev, next) {
    if (!prev) return true;
    return Math.abs(prev.x - next.x) >= TRANSFORM_POS_EPSILON || Math.abs(prev.y - next.y) >= TRANSFORM_POS_EPSILON || Math.abs(prev.z - next.z) >= TRANSFORM_POS_EPSILON;
  }
  __name(posChanged, "posChanged");
  function rotChanged(prev, next) {
    if (!prev) return true;
    return Math.abs(prev.x - next.x) >= TRANSFORM_ROT_EPSILON_DEG || Math.abs(prev.y - next.y) >= TRANSFORM_ROT_EPSILON_DEG || Math.abs(prev.z - next.z) >= TRANSFORM_ROT_EPSILON_DEG;
  }
  __name(rotChanged, "rotChanged");
  function pushLocalRot(entry, next, out) {
    if (!entry || !rotChanged(entry.lastRot, next)) return;
    entry.lastRot = { x: next.x, y: next.y, z: next.z };
    out.push(entry.obj.SetLocalRotation(eulerDegToQuaternion(next)).catch(() => void 0));
  }
  __name(pushLocalRot, "pushLocalRot");
  function pushLocalPos(entry, next, out) {
    if (!entry || !posChanged(entry.lastPos, next)) return;
    entry.lastPos = { x: next.x, y: next.y, z: next.z };
    out.push(entry.obj.SetLocalPosition(new BS.Vector3(next.x, next.y, next.z)).catch(() => void 0));
  }
  __name(pushLocalPos, "pushLocalPos");
  function applyEnemyPoseToRig(rig, pose, out) {
    if (rig.root && rig.lastVisible !== pose.visible) {
      rig.lastVisible = pose.visible;
      out.push(
        rig.root.obj.SetActive(pose.visible).catch(() => {
          rig.lastVisible = null;
        })
      );
    }
    if (!pose.visible) return;
    if (rig.root) {
      if (posChanged(rig.root.lastPos, pose.position)) {
        rig.root.lastPos = { ...pose.position };
        out.push(
          rig.root.obj.SetPosition(new BS.Vector3(pose.position.x, pose.position.y, pose.position.z)).catch(() => void 0)
        );
      }
      if (rotChanged(rig.root.lastRot, pose.rootRotationDeg)) {
        rig.root.lastRot = { ...pose.rootRotationDeg };
        out.push(
          rig.root.obj.SetRotation(eulerDegToQuaternion(pose.rootRotationDeg)).catch(() => void 0)
        );
      }
    }
    pushLocalPos(rig.torso, { x: 0, y: rig.torsoBaseY + pose.torsoOffsetY, z: 0 }, out);
    pushLocalRot(rig.torso, pose.torsoRotationDeg, out);
    pushLocalRot(rig.turret, pose.turretRotationDeg, out);
    pushLocalRot(rig.armL, pose.armLRotationDeg, out);
    pushLocalRot(rig.armR, pose.armRRotationDeg, out);
    pushLocalRot(rig.legL, pose.legLRotationDeg, out);
    pushLocalRot(rig.legR, pose.legRRotationDeg, out);
  }
  __name(applyEnemyPoseToRig, "applyEnemyPoseToRig");
  function readLivePlayerPosition(scene, fallback) {
    const userObj = scene.localUser;
    const pos = userObj?.position;
    if (pos && Number.isFinite(Number(pos.x)) && Number.isFinite(Number(pos.y)) && Number.isFinite(Number(pos.z))) {
      return { x: Number(pos.x), y: Number(pos.y), z: Number(pos.z) };
    }
    return fallback;
  }
  __name(readLivePlayerPosition, "readLivePlayerPosition");
  var HARDPOINT_COORDS = {
    Hardpoint_Alpha: { x: -18, y: 1.2, z: -26 },
    Hardpoint_Bravo: { x: 12, y: 1.2, z: 0 },
    Hardpoint_Charlie: { x: -18, y: 1.2, z: 26 }
  };
  async function bootWorld() {
    if (typeof BS === "undefined" || !BS?.Scene) {
      console.warn("[Ironfall] BS global unavailable; skipping runtime boot.");
      return;
    }
    const scene = BS.Scene.GetInstance();
    const store = createStore(scene);
    const joined2 = await roomJoined(scene);
    store.shared = joined2 && await sharedStateAvailable(scene, STATE_PATH, "Ironfall match state");
    const existing = hydrateMatch(await store.read(STATE_PATH, "MatchState"));
    if (existing) {
      match = existing;
    }
    await scene.WaitForUnityLoaded();
    try {
      const sharedKit = globalThis.AltspaceSharedKit;
      if (sharedKit?.createWipArrivalPlaque) {
        const plaque = sharedKit.createWipArrivalPlaque({
          title: "Ironfall Arena — WIP",
          badge: "WORK IN PROGRESS · LIVE BUILD",
          notes: "Setup Sanctuary active. Configure loadout before starting round.",
          revision: "live-8627",
          x: 3.2,
          y: 0.98,
          z: -80.5,
          yawDeg: -22
        });
        await plaque.mountBs?.(BS, scene);
      }
    } catch {
    }
    const meUid = getLocalUid(scene);
    const meName = getLocalName(scene);
    ensurePlayer(match, meUid, meName);
    const allTargetIds = [...SCENE_IDS.targetDrones, ...SCENE_IDS.rangeTargets];
    const staticRangeTargetIds = /* @__PURE__ */ new Set(["RangeTarget_25m", "RangeTarget_50m", "RangeTarget_75m"]);
    async function findPivotEntry(name) {
      if (!name) return null;
      const obj = await scene.Find(name).catch(() => null);
      if (!obj) return null;
      return { obj, lastPos: null, lastRot: null };
    }
    __name(findPivotEntry, "findPivotEntry");
    const [tracerObjects, blastObjects, targetEntries, fuelEntries, rigList, sanctuaryObj] = await Promise.all([
      findPoolObjects(scene, SCENE_IDS.tracerPool),
      findPoolObjects(scene, SCENE_IDS.blastPool),
      Promise.all(allTargetIds.map(async (id) => [id, await scene.Find(id)])),
      Promise.all(SCENE_IDS.fuelCells.map(async (id) => [id, await scene.Find(id)])),
      Promise.all(
        ENEMY_RIG_IDS.map(async (enemyId) => {
          const pivots = getEnemyPivotIds(enemyId);
          const [root, torso, turret, armL, armR, legL, legR] = await Promise.all([
            findPivotEntry(pivots.root),
            findPivotEntry(pivots.torso),
            findPivotEntry(pivots.turret),
            findPivotEntry(pivots.armL),
            findPivotEntry(pivots.armR),
            findPivotEntry(pivots.legL),
            findPivotEntry(pivots.legR)
          ]);
          const torsoBaseY = enemyId === SCENE_IDS.bossSiegeUnit ? 40 * 0.48 : enemyId.startsWith("ArmoredMechDummy_") ? 22 * 0.44 : 0;
          return {
            id: enemyId,
            root,
            torso,
            turret,
            armL,
            armR,
            legL,
            legR,
            torsoBaseY,
            lastVisible: null
          };
        })
      ),
      scene.Find(SCENE_IDS.setupSanctuaryZone).catch(() => null)
    ]);
    const tracers = effectPool(tracerObjects, TRACER_DURATION_MS);
    const blasts = effectPool(blastObjects, BLAST_DURATION_MS);
    const targetObjects = /* @__PURE__ */ new Map();
    for (const [id, obj] of targetEntries) {
      if (obj) targetObjects.set(id, obj);
    }
    const fuelObjects = /* @__PURE__ */ new Map();
    for (const [id, obj] of fuelEntries) {
      if (obj) fuelObjects.set(id, obj);
    }
    const enemyRigs = /* @__PURE__ */ new Map();
    for (const rig of rigList) {
      enemyRigs.set(rig.id, rig);
    }
    const enemyRuntimes = createInitialEnemyRuntimes();
    let lastEnemyPoses = [];
    let localPlayerPos = { ...SPAWN_PLAZA_POS };
    let lastSanctuarySignature = "";
    const targetActiveMemo = /* @__PURE__ */ new Map();
    const audioEngine = new IronfallAudioEngine();
    audioEngine.setMuted(Boolean(match.audioMuted));
    audioEngine.setAudioMix(match.comfort?.audioMix ?? "full");
    let cloudDeck = createInitialCloudDeck(128, 1.6, 72);
    const reactorObjects = /* @__PURE__ */ new Map();
    const beltObjects = /* @__PURE__ */ new Map();
    let beltAnchorGo = null;
    let boards = null;
    function getCurrentPlayerPos() {
      const live = readLivePlayerPosition(scene, localPlayerPos);
      localPlayerPos = live;
      return live;
    }
    __name(getCurrentPlayerPos, "getCurrentPlayerPos");
    function updateLocalPlayerPos(pos) {
      const nextX = Number(pos.x);
      const nextY = Number(pos.y);
      const nextZ = Number(pos.z);
      if (Number.isFinite(nextX) && Number.isFinite(nextY) && Number.isFinite(nextZ)) {
        localPlayerPos = { x: nextX, y: nextY, z: nextZ };
      }
    }
    __name(updateLocalPlayerPos, "updateLocalPlayerPos");
    scene.On("player-teleported", (ev) => {
      if (ev.detail?.position) {
        updateLocalPlayerPos(ev.detail.position);
      }
    });
    if (sanctuaryObj) {
      sanctuaryObj.On("trigger-enter", (ev) => {
        if (ev.detail?.user && !ev.detail.user.isLocal) return;
        if (!isInSetupSanctuaryZone(localPlayerPos)) {
          localPlayerPos = { x: 0, y: 1.2, z: -62 };
        }
        queueSceneWork(() => {
          boards?.update(match, match.players[meUid], Date.now(), getCurrentPlayerPos());
        });
      });
      sanctuaryObj.On("trigger-exit", (ev) => {
        if (ev.detail?.user && !ev.detail.user.isLocal) return;
        if (isInSetupSanctuaryZone(localPlayerPos)) {
          localPlayerPos = { x: 0, y: 1.2, z: -20 };
        }
        queueSceneWork(() => {
          boards?.update(match, match.players[meUid], Date.now(), getCurrentPlayerPos());
        });
      });
    }
    async function syncSceneVisuals() {
      const p = match.players[meUid];
      const now = Date.now();
      const pos = getCurrentPlayerPos();
      boards?.update(match, p, now, pos);
      const targetUpdates = [];
      for (const [id, obj] of targetObjects.entries()) {
        if (!staticRangeTargetIds.has(id)) continue;
        const alive = match.drones[id]?.alive ?? true;
        if (targetActiveMemo.get(id) !== alive) {
          targetActiveMemo.set(id, alive);
          targetUpdates.push(
            obj.SetActive(alive).catch(() => {
              targetActiveMemo.delete(id);
            })
          );
        }
      }
      for (const [id, obj] of fuelObjects.entries()) {
        const alive = match.fuelCells?.[id]?.alive ?? true;
        if (targetActiveMemo.get(id) !== alive) {
          targetActiveMemo.set(id, alive);
          targetUpdates.push(
            obj.SetActive(alive).catch(() => {
              targetActiveMemo.delete(id);
            })
          );
        }
      }
      for (const [id, obj] of reactorObjects.entries()) {
        const active = match.reactorPickups?.[id]?.active ?? true;
        if (targetActiveMemo.get(id) !== active) {
          targetActiveMemo.set(id, active);
          targetUpdates.push(
            obj.SetActive(active).catch(() => {
              targetActiveMemo.delete(id);
            })
          );
        }
      }
      audioEngine.setMuted(Boolean(match.audioMuted));
      audioEngine.setAudioMix(match.comfort?.audioMix ?? "full");
      if (targetUpdates.length > 0) {
        await Promise.all(targetUpdates);
      }
      const chosen = p?.titanClass ?? "vanguard";
      const [strider, vanguard, colossus] = await Promise.all([
        scene.Find(SCENE_IDS.mechs.strider),
        scene.Find(SCENE_IDS.mechs.vanguard),
        scene.Find(SCENE_IDS.mechs.colossus)
      ]);
      if (strider && vanguard && colossus) {
        console.debug(
          `[Ironfall] Proving Grounds synced | Chassis: ${chosen} | Brand: ${BRAND_SPECS[match.activeBrand].label}`
        );
      }
    }
    __name(syncSceneVisuals, "syncSceneVisuals");
    async function persistMatch() {
      await store.write(STATE_PATH, match, "Ironfall Match");
      queueSceneWork(syncSceneVisuals);
    }
    __name(persistMatch, "persistMatch");
    const activeHardpoints = /* @__PURE__ */ new Set();
    let onSpectatorBalcony = false;
    boards = await createArenaBoards(scene, {
      onSelectMode: /* @__PURE__ */ __name((mode) => {
        match.mode = mode;
        match.scoreLimit = MODE_CONFIG[mode].scoreLimit;
        match.durationSec = MODE_CONFIG[mode].durationSec;
        void persistMatch();
      }, "onSelectMode"),
      onSelectTeam: /* @__PURE__ */ __name((team) => {
        const p = ensurePlayer(match, meUid, meName, team);
        p.team = team;
        void persistMatch();
      }, "onSelectTeam"),
      onSelectTitan: /* @__PURE__ */ __name((titan) => {
        const p = ensurePlayer(match, meUid, meName);
        p.titanClass = titan;
        void persistMatch();
      }, "onSelectTitan"),
      onCycleBrand: /* @__PURE__ */ __name(() => {
        cycleBrand(match);
        void persistMatch();
      }, "onCycleBrand"),
      onCyclePreset: /* @__PURE__ */ __name(() => {
        cycleLoadoutPreset(match, meUid);
        void persistMatch();
      }, "onCyclePreset"),
      onCycleComfort: /* @__PURE__ */ __name(() => {
        const c = cycleComfortSettings(match);
        audioEngine.setAudioMix(c.audioMix);
        void persistMatch();
      }, "onCycleComfort"),
      onCycleWeather: /* @__PURE__ */ __name(() => {
        cycleWeatherPreset(match);
        void persistMatch();
      }, "onCycleWeather"),
      onCycleGadget: /* @__PURE__ */ __name(() => {
        const idx = match.activeGadget ? PILOT_GADGET_ORDER.indexOf(match.activeGadget) : -1;
        const next = PILOT_GADGET_ORDER[(idx + 1) % PILOT_GADGET_ORDER.length];
        deployPilotGadget(match, meUid, next);
        void persistMatch();
      }, "onCycleGadget"),
      onCycleKaijuPhase: /* @__PURE__ */ __name(() => {
        const cur = resolveKaijuBreachPhase(match).index;
        const next = cur === 3 ? 1 : cur + 1;
        void api.startKaijuPhase(next);
      }, "onCycleKaijuPhase"),
      onActivateBelt: /* @__PURE__ */ __name(() => {
        const order = TACTICAL_BELT_SLOTS.map((s) => s.id);
        const idx = order.indexOf(match.activeBeltTool ?? "plasma_caster");
        const nextTool = order[(idx + 1) % order.length];
        void api.activateTacticalBelt(nextTool);
      }, "onActivateBelt"),
      onToggleMute: /* @__PURE__ */ __name(() => {
        void api.toggleMute();
      }, "onToggleMute"),
      onResetTargets: /* @__PURE__ */ __name(() => {
        resetRangeTargets(match);
        void persistMatch();
      }, "onResetTargets"),
      onSkyDrop: /* @__PURE__ */ __name(() => {
        const p = ensurePlayer(match, meUid, meName);
        const weight = p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
        void api.triggerJaegerDrop(weight);
      }, "onSkyDrop"),
      onStartMatch: /* @__PURE__ */ __name(() => {
        const now = Date.now();
        if (match.roundPhase === "postmatch") {
          rematchRound(match, now);
        } else {
          startRound(match, match.mode, now);
        }
        void scene.ShowToast?.(`DEPLOY GRACE SHIELD ACTIVE (${Math.round(SETUP_SANCTUARY_GRACE_MS / 1e3)}s)`).catch(() => void 0);
        void persistMatch();
      }, "onStartMatch"),
      onTitanAction: /* @__PURE__ */ __name(() => {
        const p = ensurePlayer(match, meUid, meName);
        const changed = p.inTitan ? ejectFromTitan(p) : callTitanfall(p);
        if (changed) void persistMatch();
      }, "onTitanAction")
    });
    store.watch(STATE_PATH, (value) => {
      const next = hydrateMatch(value);
      if (next) {
        match = next;
        queueSceneWork(syncSceneVisuals);
      }
    });
    const ruleTickTimer = setInterval(() => {
      const now = Date.now();
      tickDashRecharge(match, now);
      tickShieldRegen(match, now, DRONE_TICK_MS);
      tickWeaponHeat(match, now, DRONE_TICK_MS);
      let hardpointChanged = false;
      if (activeHardpoints.size > 0) {
        const p = ensurePlayer(match, meUid, meName);
        const occupants = {};
        for (const hpId of activeHardpoints) {
          occupants[hpId] = p.team;
        }
        const captured = tickHardpoints(match, occupants, DRONE_TICK_MS);
        if (captured.length > 0) {
          addDropMeter(p, 25 * captured.length);
          hardpointChanged = true;
        }
      }
      const respawned = tickDroneRespawns(match, now);
      const fuelRespawned = tickFuelCellRespawns(match, now);
      const reactorRespawned = tickReactorPickups(match, now);
      const pos = getCurrentPlayerPos();
      const expiredLeases = tickDriftSeatLeases(match, now, { [meUid]: pos });
      const telegraph = stepKaijuTelegraph(match, now);
      cloudDeck = stepHorizontalCloudDeck(cloudDeck, DRONE_TICK_MS / 1e3, 360);
      if (beltAnchorGo) {
        const anchor = getCockpitBeltAnchor(pos, 0);
        void beltAnchorGo.SetPosition(new BS.Vector3(anchor.pos.x, anchor.pos.y, anchor.pos.z)).catch(() => void 0);
      }
      if (respawned.length > 0 || fuelRespawned.length > 0 || reactorRespawned.length > 0 || expiredLeases.length > 0 || telegraph.transitioned || hardpointChanged) {
        void persistMatch();
      } else if (match.phase === "playing") {
        queueSceneWork(() => {
          boards?.update(match, match.players[meUid], now, pos);
        });
      }
    }, DRONE_TICK_MS);
    let animBusy = false;
    let lastAnimMs = Date.now();
    const enemyAnimTimer = setInterval(() => {
      if (animBusy) return;
      animBusy = true;
      const now = Date.now();
      const dtSec = Math.max(1e-3, Math.min(0.25, (now - lastAnimMs) / 1e3));
      lastAnimMs = now;
      const pos = getCurrentPlayerPos();
      const sanctuary = getSetupSanctuaryStatus(match, pos, now);
      const sig = `${sanctuary.protected}:${sanctuary.reason}:${Math.ceil(sanctuary.graceRemainingMs / 1e3)}`;
      if (sig !== lastSanctuarySignature) {
        lastSanctuarySignature = sig;
        queueSceneWork(() => {
          boards?.update(match, match.players[meUid], now, pos);
        });
      }
      const poses = stepEnemyAnimations(match, enemyRuntimes, pos, now, dtSec);
      lastEnemyPoses = poses;
      const bridgeOps = [];
      let playerDamaged = false;
      for (const pose of poses) {
        const rig = enemyRigs.get(pose.id);
        if (rig) {
          applyEnemyPoseToRig(rig, pose, bridgeOps);
        }
        if (pose.isAttackFrame && canEnemyAttackPlayer(match, pos, now)) {
          const atk = applyEnemyAttack(match, pose.id, meUid, pose.attackDamage, pos, now);
          if (atk.attacked && !atk.blockedBySanctuary) {
            playerDamaged = true;
            audioEngine.play("hit");
            blasts.burstAt({ x: pos.x, y: pos.y + 1.2, z: pos.z + 1.5 });
            void scene.ShowToast?.(`[UNDER FIRE] ${pose.id} (-${atk.damageApplied})`).catch(() => void 0);
          } else if (atk.blockedBySanctuary) {
            audioEngine.play("sanctuary_block");
          }
        }
      }
      if (playerDamaged) {
        void persistMatch();
      }
      if (bridgeOps.length === 0) {
        animBusy = false;
        return;
      }
      Promise.all(bridgeOps).catch(() => void 0).finally(() => {
        animBusy = false;
      });
    }, ENEMY_ANIMATION_TICK_MS);
    const api = {
      getState: /* @__PURE__ */ __name(() => match, "getState"),
      getSanctuaryStatus: /* @__PURE__ */ __name((pos) => getSetupSanctuaryStatus(match, pos ?? getCurrentPlayerPos(), Date.now()), "getSanctuaryStatus"),
      getEnemyPoses: /* @__PURE__ */ __name(() => lastEnemyPoses, "getEnemyPoses"),
      setPlayerPosition: /* @__PURE__ */ __name((pos) => {
        updateLocalPlayerPos(pos);
        queueSceneWork(() => {
          boards?.update(match, match.players[meUid], Date.now(), localPlayerPos);
        });
        return localPlayerPos;
      }, "setPlayerPosition"),
      enterSetup: /* @__PURE__ */ __name(async () => {
        enterSetupLobby(match);
        await persistMatch();
        return getSetupSanctuaryStatus(match, getCurrentPlayerPos(), Date.now());
      }, "enterSetup"),
      getTacticalBeltAnchor: /* @__PURE__ */ __name((yawDeg = 0) => getCockpitBeltAnchor(getCurrentPlayerPos(), yawDeg), "getTacticalBeltAnchor"),
      activateTacticalBelt: /* @__PURE__ */ __name(async (toolId) => {
        audioEngine.unlock();
        const p = ensurePlayer(match, meUid, meName);
        const weight = p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
        const res = activateTacticalBeltTool(match, toolId, meUid, weight, Date.now());
        audioEngine.play(res.sfx);
        if (res.targetId) {
          markEnemyHitStagger(enemyRuntimes, res.targetId, Date.now());
          tracers.burstAt({ x: 18, y: 4.5, z: 0 });
          if (res.sfx === "chainsword" || res.coreActivated) {
            blasts.burstAt({ x: 20, y: 4.5, z: 0 });
          }
        }
        await persistMatch();
        await scene.ShowToast?.(res.message).catch(() => void 0);
        return res;
      }, "activateTacticalBelt"),
      startKaijuPhase: /* @__PURE__ */ __name(async (phaseIndex) => {
        audioEngine.unlock();
        const res = startKaijuBreachPhase(match, phaseIndex, Date.now());
        audioEngine.play("breach_alarm");
        await persistMatch();
        await scene.ShowToast?.(res.phase.callout).catch(() => void 0);
        return res;
      }, "startKaijuPhase"),
      collectReactorPickup: /* @__PURE__ */ __name(async (nodeId) => {
        audioEngine.unlock();
        const p = ensurePlayer(match, meUid, meName);
        const weight = p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
        const res = collectReactorPickup(match, nodeId, meUid, weight, Date.now());
        if (res.collected) {
          audioEngine.play("pickup");
          await persistMatch();
          await scene.ShowToast?.(`REACTOR NODE: +35% Core | +200 Shield`).catch(() => void 0);
        }
        return res;
      }, "collectReactorPickup"),
      isMuted: /* @__PURE__ */ __name(() => audioEngine.isMuted(), "isMuted"),
      setMuted: /* @__PURE__ */ __name(async (muted) => {
        const m = audioEngine.setMuted(muted);
        match.audioMuted = m;
        await persistMatch();
        return m;
      }, "setMuted"),
      toggleMute: /* @__PURE__ */ __name(async () => {
        const m = audioEngine.toggleMute();
        match.audioMuted = m;
        await persistMatch();
        return m;
      }, "toggleMute"),
      getCloudStates: /* @__PURE__ */ __name(() => cloudDeck.map((c) => ({ ...c, pos: { ...c.pos }, vel: { ...c.vel }, euler: { ...c.euler } })), "getCloudStates"),
      stepClouds: /* @__PURE__ */ __name((dtSec = 0.5) => {
        cloudDeck = stepHorizontalCloudDeck(cloudDeck, dtSec, 360);
        return cloudDeck;
      }, "stepClouds"),
      dispose: /* @__PURE__ */ __name(() => {
        clearInterval(ruleTickTimer);
        clearInterval(enemyAnimTimer);
      }, "dispose"),
      setBrand: /* @__PURE__ */ __name(async (brandId) => {
        if (!isValidBrandId(brandId)) return null;
        const spec = setBrand(match, brandId);
        await persistMatch();
        return spec;
      }, "setBrand"),
      cycleBrand: /* @__PURE__ */ __name(async () => {
        const spec = cycleBrand(match);
        await persistMatch();
        return spec;
      }, "cycleBrand"),
      resetRangeTargets: /* @__PURE__ */ __name(async () => {
        resetRangeTargets(match);
        await persistMatch();
        return match.rangeTelemetry;
      }, "resetRangeTargets"),
      cycleMode: /* @__PURE__ */ __name(async () => {
        const idx = (MODES.indexOf(match.mode) + 1) % MODES.length;
        match.mode = MODES[idx];
        match.scoreLimit = MODE_CONFIG[match.mode].scoreLimit;
        match.durationSec = MODE_CONFIG[match.mode].durationSec;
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
        const res = applyCombatHit(
          match,
          meUid,
          victimUid,
          damage,
          isAntiTitan,
          Date.now(),
          getCurrentPlayerPos()
        );
        await persistMatch();
        return res;
      }, "reportHit"),
      applyLoadoutPreset: /* @__PURE__ */ __name(async (presetId) => {
        const preset = applyLoadoutPreset(match, meUid, presetId);
        await persistMatch();
        return preset;
      }, "applyLoadoutPreset"),
      setComfort: /* @__PURE__ */ __name(async (patch) => {
        const c = updateComfortSettings(match, patch);
        await persistMatch();
        return c;
      }, "setComfort"),
      teleportSpectator: /* @__PURE__ */ __name(async () => {
        onSpectatorBalcony = !onSpectatorBalcony;
        if (onSpectatorBalcony) {
          updateLocalPlayerPos({ x: 0, y: 22.8, z: -94 });
          await scene.TeleportTo?.(new BS.Vector3(0, 22.8, -94), 0, true).catch(() => void 0);
          await scene.ShowToast?.("SHATTERDOME SPECTATOR BALCONY (22.5m)").catch(() => void 0);
        } else {
          updateLocalPlayerPos(SPAWN_PLAZA_POS);
          await scene.TeleportTo?.(new BS.Vector3(0, 1.2, -84), 0, true).catch(() => void 0);
          await scene.ShowToast?.("RETURNED TO SPAWN PLAZA").catch(() => void 0);
        }
        return { onSpectatorBalcony };
      }, "teleportSpectator"),
      applyMeleeClash: /* @__PURE__ */ __name(async (weight, targetId) => {
        const target = targetId ?? selectNextLiveRangeTarget(match) ?? "";
        const now = Date.now();
        const res = applyMeleeClash(match, weight, target, meUid, now);
        if (res.hit) {
          markEnemyHitStagger(enemyRuntimes, target, now);
          blasts.burstAt({ x: 16, y: 5, z: 0 });
          await persistMatch();
        }
        return res;
      }, "applyMeleeClash"),
      triggerNuclearEject: /* @__PURE__ */ __name(async (weight) => {
        const res = triggerNuclearEject(match, weight, meUid, Date.now());
        for (let i = 0; i < 6; i++) {
          const angle = i / 6 * Math.PI * 2;
          blasts.burstAt({ x: Math.cos(angle) * 16, y: 4, z: Math.sin(angle) * 16 });
        }
        await persistMatch();
        updateLocalPlayerPos({ x: -16, y: 18, z: -10 });
        await scene.TeleportTo?.(new BS.Vector3(-16, 18, -10), 90, true).catch(() => void 0);
        await scene.ShowToast?.(`[NUCLEAR EJECT DETONATED!] ${res.callsign} (${res.totalDamage} DMG)`).catch(() => void 0);
        return res;
      }, "triggerNuclearEject"),
      joinNeuralDrift: /* @__PURE__ */ __name(async (weight, role = "copilot") => {
        const drift = joinNeuralDrift(match, weight, meUid, role);
        await persistMatch();
        if (drift.driftActive) {
          await scene.ShowToast?.(selectVoiceCue("drift_sync")).catch(() => void 0);
        }
        return { drift, multiplier: getDriftDamageMultiplier(match, weight) };
      }, "joinNeuralDrift"),
      claimDriftSeat: /* @__PURE__ */ __name(async (weight, hemisphere) => {
        const res = claimDriftHemisphere(match, weight, hemisphere, meUid, Date.now(), {
          pos: getCurrentPlayerPos(),
          anchor: { x: 0, y: 0, z: 0 }
        });
        if (res.ok) {
          await persistMatch();
          if (res.drift.driftActive) {
            await scene.ShowToast?.(selectVoiceCue("drift_sync")).catch(() => void 0);
          }
        }
        return res;
      }, "claimDriftSeat"),
      releaseDriftSeat: /* @__PURE__ */ __name(async (weight, hemisphere) => {
        const drift = releaseDriftHemisphere(match, weight, meUid, hemisphere);
        await persistMatch();
        return drift;
      }, "releaseDriftSeat"),
      leaveNeuralDrift: /* @__PURE__ */ __name(async (weight) => {
        const drift = leaveNeuralDrift(match, weight, meUid);
        await persistMatch();
        return drift;
      }, "leaveNeuralDrift"),
      clickHoloMap: /* @__PURE__ */ __name(async () => {
        const banner = cycleHoloMapPing(match);
        await persistMatch();
        await scene.ShowToast?.(banner).catch(() => void 0);
        return banner;
      }, "clickHoloMap"),
      pullEjectHandle: /* @__PURE__ */ __name(async (weight) => {
        const capWeight = weight === "triarm" ? "TriArm" : weight.charAt(0).toUpperCase() + weight.slice(1);
        const res = pullOverheadEjectHandle(match, weight, meUid, Date.now());
        if (res.nuclear) {
          for (let i = 0; i < 6; i++) {
            const angle = i / 6 * Math.PI * 2;
            blasts.burstAt({ x: Math.cos(angle) * 16, y: 4, z: Math.sin(angle) * 16 });
          }
        }
        await persistMatch();
        await scene.SendToVisualScripting?.(`MechConsole_${capWeight}_Eject`, { weight, nuclear: res.nuclear }).catch(() => void 0);
        updateLocalPlayerPos({ x: -16, y: res.nuclear ? 18 : 1.2, z: -10 });
        await scene.TeleportTo?.(new BS.Vector3(-16, res.nuclear ? 18 : 1.2, -10), 90, true).catch(() => void 0);
        await scene.ShowToast?.(`[CONN-POD OS] ${res.voiceCue}`).catch(() => void 0);
        return res;
      }, "pullEjectHandle"),
      selectVoiceCue,
      swapJaegerModule: /* @__PURE__ */ __name(async (weight, slot, moduleId) => {
        const mod = swapJaegerModule(match, weight, slot, moduleId);
        await persistMatch();
        return mod;
      }, "swapJaegerModule"),
      triggerPilotGrapple: /* @__PURE__ */ __name(async (nodeId) => {
        const res = triggerPilotGrapple(match, meUid, nodeId);
        updateLocalPlayerPos(res.targetPos);
        await scene.TeleportTo?.(
          new BS.Vector3(res.targetPos.x, res.targetPos.y, res.targetPos.z),
          90,
          true
        ).catch(() => void 0);
        await persistMatch();
        await scene.ShowToast?.(`GRAPPLE ZIP -> ${nodeId}`).catch(() => void 0);
        return res;
      }, "triggerPilotGrapple"),
      stealPowerBattery: /* @__PURE__ */ __name(async (targetId) => {
        const now = Date.now();
        const res = stealPowerBattery(match, meUid, targetId, now);
        markEnemyHitStagger(enemyRuntimes, targetId, now);
        blasts.burstAt({ x: 40, y: 12, z: 0 });
        await persistMatch();
        await scene.ShowToast?.(`[BATTERY RIPPED!] 400 DMG — DELIVER TO FRIENDLY JAEGER`).catch(() => void 0);
        return res;
      }, "stealPowerBattery"),
      deliverPowerBattery: /* @__PURE__ */ __name(async (friendlyWeight) => {
        const res = deliverPowerBattery(match, meUid, friendlyWeight);
        await persistMatch();
        if (res.delivered) {
          await scene.ShowToast?.(`BATTERY DELIVERED: +350 SHIELD & +25% CORE`).catch(() => void 0);
        }
        return res;
      }, "deliverPowerBattery"),
      deployPilotGadget: /* @__PURE__ */ __name(async (gadget) => {
        const res = deployPilotGadget(match, meUid, gadget);
        await persistMatch();
        await scene.ShowToast?.(`GADGET DEPLOYED: ${gadget.toUpperCase()}`).catch(() => void 0);
        return res;
      }, "deployPilotGadget"),
      setWeatherPreset: /* @__PURE__ */ __name(async (preset) => {
        const p = setWeatherPreset(match, preset);
        await persistMatch();
        return p;
      }, "setWeatherPreset"),
      tickReactorConvoy: /* @__PURE__ */ __name(async (deltaPct = 10) => {
        const c = tickReactorConvoy(match, deltaPct);
        await persistMatch();
        await scene.ShowToast?.(`REACTOR CONVOY: ${Math.round(c.progressPct)}%`).catch(() => void 0);
        return c;
      }, "tickReactorConvoy"),
      queueForDuel: /* @__PURE__ */ __name(async () => {
        const d = queueForDuel(match, meUid);
        await persistMatch();
        await scene.ShowToast?.(`DUEL COLISEUM QUEUE: ${d.queue.length}`).catch(() => void 0);
        return d;
      }, "queueForDuel"),
      recordDuelWinner: /* @__PURE__ */ __name(async (winnerId) => {
        const d = recordDuelWinner(match, winnerId);
        await persistMatch();
        return d;
      }, "recordDuelWinner"),
      traversePilotTunnel: /* @__PURE__ */ __name(async (entryId) => {
        const res = traversePilotTunnel(match, meUid, entryId);
        updateLocalPlayerPos(res.destPos);
        await scene.TeleportTo?.(new BS.Vector3(res.destPos.x, res.destPos.y, res.destPos.z), 90, true).catch(() => void 0);
        await persistMatch();
        await scene.ShowToast?.(`PILOT TUNNEL -> ${res.destId}`).catch(() => void 0);
        return res;
      }, "traversePilotTunnel"),
      triggerCraneCrateDrop: /* @__PURE__ */ __name(async () => {
        const p = ensurePlayer(match, meUid, meName);
        const weight = p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
        const res = triggerCraneCrateDrop(match, meUid, weight);
        blasts.burstAt({ x: 0, y: 2.5, z: -20 });
        await persistMatch();
        await scene.ShowToast?.("CRANE SUPPLY DROP: FULL REPAIR + +50% CORE").catch(() => void 0);
        return res;
      }, "triggerCraneCrateDrop"),
      selectMasteryCamo: /* @__PURE__ */ __name(async (camo) => {
        const c = selectMasteryCamo(match, camo);
        await persistMatch();
        return c;
      }, "selectMasteryCamo"),
      recordHallOfLegends: /* @__PURE__ */ __name(async () => {
        const p = ensurePlayer(match, meUid, meName);
        const rank = computePilotRank(match, p);
        const medals = computeEarnedMedals(match, p);
        const score = match.militiaScore + match.apexScore + match.rangeTelemetry.totalDamage;
        const entries = recordHallOfLegends(match, meUid, score, rank, medals, Date.now());
        await persistMatch();
        return entries;
      }, "recordHallOfLegends"),
      runLaunchSoakTest: /* @__PURE__ */ __name(() => runLaunchSoakCheck(), "runLaunchSoakTest"),
      onShot: /* @__PURE__ */ __name(async (weaponKind, hitName, xCm, yCm, zCm, isAntiTitan) => {
        const payload = parseShotPayload(weaponKind, hitName, xCm, yCm, zCm, isAntiTitan);
        if (!payload) return null;
        tracers.burstAt(payload.point);
        if (payload.isAntiTitan) {
          blasts.burstAt(payload.point);
        }
        const now = Date.now();
        if (payload.hitName && match.fuelCells?.[payload.hitName]) {
          const exp = triggerFuelCellExplosion(match, payload.hitName, meUid, now);
          if (exp.exploded) {
            blasts.burstAt(payload.point);
            blasts.burstAt({ x: payload.point.x + 2, y: payload.point.y + 1.5, z: payload.point.z });
            await persistMatch();
          }
          return { kind: "fuel_cell", payload, result: exp };
        }
        if (payload.hitName === SCENE_IDS.craneDropCrate) {
          const p = ensurePlayer(match, meUid, meName);
          const weight = p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
          const drop = triggerCraneCrateDrop(match, meUid, weight);
          blasts.burstAt(payload.point);
          await persistMatch();
          return { kind: "crane_drop", payload, result: drop };
        }
        if (payload.hitName === SCENE_IDS.bossSiegeUnit || payload.hitName === SCENE_IDS.weakpointBossCore || payload.hitName === SCENE_IDS.bossWeakpoints.kneeL || payload.hitName === SCENE_IDS.bossWeakpoints.kneeR || payload.hitName === SCENE_IDS.bossWeakpoints.dorsal) {
          const bossRes = payload.hitName === SCENE_IDS.bossWeakpoints.kneeL ? applyBossPartDamage(match, "kneeL", payload.damage, meUid, now) : payload.hitName === SCENE_IDS.bossWeakpoints.kneeR ? applyBossPartDamage(match, "kneeR", payload.damage, meUid, now) : payload.hitName === SCENE_IDS.bossWeakpoints.dorsal ? applyBossPartDamage(match, "dorsal", payload.damage, meUid, now) : payload.hitName === SCENE_IDS.weakpointBossCore ? applyBossPartDamage(match, "core", payload.damage, meUid, now) : applyBossDamage(match, payload.damage, false, meUid, now);
          if (bossRes.hit) {
            markEnemyHitStagger(enemyRuntimes, SCENE_IDS.bossSiegeUnit, now);
          }
          if (bossRes.isCrit || bossRes.defeated) {
            blasts.burstAt(payload.point);
          }
          await persistMatch();
          return { kind: "boss", payload, result: bossRes };
        }
        if (payload.hitName && (isWeakpointHit(payload.hitName) || match.drones[payload.hitName])) {
          const outcome = applyWeakpointOrTargetHit(
            match,
            meUid,
            payload.hitName,
            payload.damage,
            now,
            payload.weaponKind
          );
          if (outcome.result.hit) {
            markEnemyHitStagger(enemyRuntimes, payload.hitName, now);
          }
          recordRangeShot(
            match,
            outcome.result.hit,
            outcome.result.hit ? outcome.finalDamage : 0,
            outcome.result.destroyed,
            now
          );
          if (outcome.isCrit || outcome.result.destroyed) {
            blasts.burstAt(payload.point);
          }
          await persistMatch();
          return {
            kind: "drone",
            payload,
            isCrit: outcome.isCrit,
            finalDamage: outcome.finalDamage,
            result: outcome.result
          };
        }
        if (payload.hitName && match.players[payload.hitName]) {
          const res = applyCombatHit(
            match,
            meUid,
            payload.hitName,
            payload.damage,
            payload.isAntiTitan,
            now,
            getCurrentPlayerPos()
          );
          recordRangeShot(match, true, payload.damage, res.killed, now);
          if (res.killed || res.doomedTriggered) {
            blasts.burstAt(payload.point);
          }
          await persistMatch();
          return { kind: "player", payload, result: res };
        }
        recordRangeShot(match, false, 0, false, now);
        const shooter = ensurePlayer(match, meUid, meName);
        if (!shooter.inTitan) addDropMeter(shooter, 4);
        await persistMatch();
        return { kind: "world", payload, result: null };
      }, "onShot"),
      triggerJaegerDrop: /* @__PURE__ */ __name(async (weight = "medium") => {
        const res = triggerJaegerDrop(match, weight, meUid, Date.now());
        if (!res.dropped) {
          await scene.ShowToast?.(`JAEGER SKY-DROP CHARGING (${Math.round(res.dropMeter)}% / 100%)`).catch(() => void 0);
          return res;
        }
        for (let i = 0; i < 6; i++) {
          const angle = i / 6 * Math.PI * 2;
          const pt = { x: Math.cos(angle) * 9, y: 1.5 + i * 2.5, z: -48 + Math.sin(angle) * 9 };
          tracers.burstAt(pt);
          blasts.burstAt(pt);
        }
        await persistMatch();
        await scene.ShowToast?.(`[JAEGER DROP INBOUND!] ${res.callsign} READY`).catch(() => void 0);
        return res;
      }, "triggerJaegerDrop"),
      onJumpPad: /* @__PURE__ */ __name(async (padId) => {
        await scene.AddPlayerForce?.(new BS.Vector3(0, 22, 0), BS.ForceMode.VelocityChange).catch(() => void 0);
        await scene.ShowToast?.(`JUMP-PAD LAUNCH (${padId})`).catch(() => void 0);
        return { padId, launched: true };
      }, "onJumpPad"),
      onHardpointEvent: /* @__PURE__ */ __name(async (hpId, eventKind) => {
        if (eventKind === "enter") {
          activeHardpoints.add(hpId);
          updateLocalPlayerPos(HARDPOINT_COORDS[hpId]);
        } else {
          activeHardpoints.delete(hpId);
        }
        return { hpId, eventKind, activeCount: activeHardpoints.size };
      }, "onHardpointEvent"),
      rematch: /* @__PURE__ */ __name(async () => {
        rematchRound(match, Date.now());
        await persistMatch();
        return match;
      }, "rematch"),
      startBreachWave: /* @__PURE__ */ __name(async (wave) => {
        const b = startBreachWave(match, wave);
        await persistMatch();
        return b;
      }, "startBreachWave"),
      triggerFuelCell: /* @__PURE__ */ __name(async (cellId) => {
        const exp = triggerFuelCellExplosion(match, cellId, meUid, Date.now());
        if (exp.exploded) {
          blasts.burstAt({ x: 0, y: 2.5, z: 0 });
          await persistMatch();
        }
        return exp;
      }, "triggerFuelCell"),
      activateSupplyPod: /* @__PURE__ */ __name(async (podKind) => {
        const p = ensurePlayer(match, meUid, meName);
        const weight = p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
        const res = activateSupplyPod(match, podKind, meUid, weight);
        await persistMatch();
        await scene.ShowToast?.(
          podKind === "core" ? `SUPPLY POD: +50% REACTOR CORE (${Math.round(res.coreMeter)}%)` : `REPAIR BAY: +500 HULL & FULL SHIELDS RESTORED`
        ).catch(() => void 0);
        return res;
      }, "activateSupplyPod"),
      onGauntletGate: /* @__PURE__ */ __name(async (gate) => {
        const res = handleGauntletGate(match, gate, Date.now());
        if (res.action === "finished" && res.finalSec !== null) {
          await store.write(
            `ironfall.gauntlet.${keyPart(meUid)}`,
            { uid: meUid, best: res.finalSec },
            "GauntletBest"
          );
        }
        if (res.action !== "ignored") {
          await persistMatch();
        }
        return res;
      }, "onGauntletGate"),
      onConsoleAction: /* @__PURE__ */ __name(async (weight, action) => {
        const spec = MECH_CONSOLE_SPECS[weight];
        const mechSpec = MECH_SPECS[spec.mechClass];
        const capWeight = weight === "triarm" ? "TriArm" : weight.charAt(0).toUpperCase() + weight.slice(1);
        const now = Date.now();
        if (action === "fire") {
          const heat = addWeaponHeat(match, weight, now);
          if (!heat.allowed) {
            await scene.ShowToast?.(`WEAPON OVERHEATED (${Math.round(heat.weaponHeat)}%) — COOLING`).catch(() => void 0);
            return { action, weight, overheated: true, weaponHeat: heat.weaponHeat };
          }
          const targetId = selectNextLiveRangeTarget(match) ?? "";
          const burstCount = mechSpec.primaryBurstCount;
          let lastRes = null;
          for (let i = 0; i < burstCount; i++) {
            const offsetZCm = (i - Math.floor(burstCount / 2)) * 45;
            lastRes = await api.onShot(spec.weaponKind, targetId, 2e3, 450, offsetZCm, true);
          }
          await scene.SendToVisualScripting?.(`MechConsole_${capWeight}_Fire`, {
            weight,
            weapon: spec.weaponKind,
            burstCount,
            targetId
          }).catch(() => void 0);
          return { action, weight, targetId, burstCount, weaponHeat: heat.weaponHeat, result: lastRes };
        }
        if (action === "core") {
          const coreRes = activateReactorCore(match, weight, meUid, now);
          if (!coreRes.activated) {
            const currentPct = Math.round(ensurePlayer(match, meUid, meName).coreMeter);
            await scene.ShowToast?.(`${coreRes.coreName} CHARGING (${currentPct}% / 100%)`).catch(() => void 0);
            return { action, weight, core: coreRes };
          }
          for (const targetId of coreRes.hitTargetIds) {
            markEnemyHitStagger(enemyRuntimes, targetId, now);
          }
          const waveCount = Math.min(coreRes.waves, 12);
          for (let i = 0; i < waveCount; i++) {
            const angle = i / Math.max(1, waveCount) * Math.PI * 2;
            const pt = weight === "heavy" ? { x: Math.cos(angle) * 18, y: 2 + i % 2 * 3, z: Math.sin(angle) * 18 } : { x: 18 + i * 1.8, y: 4.5 + i % 3 * 2, z: (i - waveCount / 2) * 1.8 };
            tracers.burstAt(pt);
            blasts.burstAt(pt);
          }
          await persistMatch();
          await scene.SendToVisualScripting?.(`MechConsole_${capWeight}_Core`, {
            weight,
            coreId: coreRes.coreId,
            totalDamage: coreRes.totalDamage
          }).catch(() => void 0);
          await scene.ShowToast?.(`${coreRes.coreName} ACTIVATED — ${coreRes.totalDamage} DMG!`).catch(() => void 0);
          return { action, weight, core: coreRes };
        }
        if (action === "ordnance") {
          const strike = applyOrdnanceStrike(match, meUid, weight, now);
          if (!strike.fired) {
            const waitSec = (strike.cooldownRemainingMs / 1e3).toFixed(1);
            await scene.ShowToast?.(`${mechSpec.ordnanceSpec.label.toUpperCase()} RECHARGING (${waitSec}s)`).catch(() => void 0);
            return { action, weight, strike };
          }
          for (const targetId of strike.hitTargetIds) {
            markEnemyHitStagger(enemyRuntimes, targetId, now);
          }
          const burstCount = mechSpec.ordnanceSpec.projectiles;
          for (let i = 0; i < burstCount; i++) {
            const angle = i / Math.max(1, burstCount) * Math.PI * 2;
            const pt = strike.ordnanceId === "seismic_slam" ? { x: Math.cos(angle) * 14, y: 1.2, z: Math.sin(angle) * 14 } : { x: 18 + i * 2.2, y: 4.5 + i % 3 * 1.4, z: (i - burstCount / 2) * 2 };
            tracers.burstAt(pt);
            blasts.burstAt(pt);
          }
          await persistMatch();
          await scene.SendToVisualScripting?.(`MechConsole_${capWeight}_Ordnance`, {
            weight,
            ordnance: strike.ordnanceId,
            totalDamage: strike.totalDamage,
            coreMeter: strike.coreMeter
          }).catch(() => void 0);
          await scene.ShowToast?.(
            `${mechSpec.ordnanceSpec.label.toUpperCase()} — ${strike.totalDamage} DMG | CORE ${Math.round(strike.coreMeter)}%`
          ).catch(() => void 0);
          return { action, weight, strike };
        }
        if (action === "boost") {
          const dashRes = consumeDashCharge(match, weight, now);
          if (!dashRes.ok) {
            await scene.ShowToast?.(`THRUST DASH RECHARGING (0/${dashRes.maxCharges})`).catch(() => void 0);
            return { action, weight, boosted: false, dash: dashRes };
          }
          const mechObj = await scene.Find(spec.sceneId);
          const rb = mechObj?.GetComponent(BS.CT.Rigidbody);
          if (rb) {
            rb.velocity = new BS.Vector3(spec.dashImpulse, 0, 0);
          }
          await persistMatch();
          await scene.SendToVisualScripting?.(`MechConsole_${capWeight}_Boost`, {
            weight,
            impulse: spec.dashImpulse,
            chargesLeft: dashRes.chargesLeft
          }).catch(() => void 0);
          await scene.ShowToast?.(
            `THRUST DASH ENGAGED (${spec.mechClass.toUpperCase()} ${dashRes.chargesLeft}/${dashRes.maxCharges})`
          ).catch(() => void 0);
          return { action, weight, boosted: true, impulse: spec.dashImpulse, dash: dashRes };
        }
        const p = ensurePlayer(match, meUid, meName);
        ejectFromTitan(p);
        await persistMatch();
        await scene.SendToVisualScripting?.(`MechConsole_${capWeight}_Eject`, { weight }).catch(() => void 0);
        updateLocalPlayerPos({ x: -16, y: 1.2, z: -10 });
        await scene.TeleportTo?.(new BS.Vector3(-16, 1.2, -10), 90, true).catch(() => void 0);
        await scene.ShowToast?.("EJECTED TO PROVING GROUNDS DECK").catch(() => void 0);
        return { action, weight, ejected: true };
      }, "onConsoleAction"),
      finishGauntlet: /* @__PURE__ */ __name(async (elapsedSec) => {
        const score = completeGauntlet(match, elapsedSec);
        await store.write(
          `ironfall.gauntlet.${keyPart(meUid)}`,
          { uid: meUid, best: score },
          "GauntletBest"
        );
        await persistMatch();
        return score;
      }, "finishGauntlet"),
      runQa: /* @__PURE__ */ __name(async () => {
        const checks = [];
        const check = /* @__PURE__ */ __name((name, ok) => {
          if (ok) {
            console.log(`[QA] PASS ${name}`);
            checks.push(`PASS ${name}`);
          } else {
            console.error(`[QA] FAIL ${name}`);
            checks.push(`FAIL ${name}`);
          }
        }, "check");
        check("boards-mounted", Boolean(boards?.commandReady && boards?.scoreboardReady));
        check(
          "targets-registered",
          Object.keys(match.drones).length === SCENE_IDS.targetDrones.length + SCENE_IDS.rangeTargets.length
        );
        await api.enterSetup();
        const lobbyAttack = applyEnemyAttack(match, "ArmoredMechDummy_1", meUid, 25, { x: 0, y: 1.2, z: 0 }, Date.now());
        check("setup-sanctuary-blocks-lobby", lobbyAttack.blockedBySanctuary && lobbyAttack.damageApplied === 0);
        const brand = await api.setBrand("apex");
        check("brand-switch", brand?.id === "apex" && match.activeBrand === "apex");
        await api.startMatch("attrition");
        const graceAttack = applyEnemyAttack(match, "ArmoredMechDummy_1", meUid, 25, { x: 0, y: 1.2, z: 0 }, Date.now());
        check("setup-sanctuary-grace-timer", graceAttack.blockedBySanctuary && graceAttack.reason === "deploy_grace");
        const poses = stepEnemyAnimations(match, enemyRuntimes, { x: 0, y: 1.2, z: 0 }, Date.now(), 0.05);
        check("enemy-rigs-animated", poses.length === ENEMY_RIG_IDS.length && poses.every((pose) => !pose.isAttackFrame));
        const shot1 = await api.onShot("launcher", "TargetDrone_1", 100, 200, 300, true);
        check("drone-shot-destroys", Boolean(shot1 && shot1.kind === "drone" && shot1.result?.destroyed));
        check("range-telemetry-updated", match.rangeTelemetry.shotsFired >= 1 && match.rangeTelemetry.hitsLanded >= 1);
        const gateStart = await api.onGauntletGate("start");
        check("gauntlet-start", gateStart.action === "started");
        const gateFinish = await api.onGauntletGate("finish");
        check("gauntlet-finish", gateFinish.action === "finished" && gateFinish.finalSec !== null);
        const soak = api.runLaunchSoakTest();
        check("launch-1.0-soak", soak.passed && soak.modesChecked === 7 && soak.jaegersChecked === 6);
        console.log("[QA] DONE");
        return checks;
      }, "runQa")
    };
    const consoleWeights = ALL_MECH_WEIGHT_KEYS;
    const consoleActions = ["fire", "ordnance", "core", "boost", "eject"];
    await Promise.all(
      consoleWeights.flatMap(
        (weight) => consoleActions.map(async (action) => {
          const objId = SCENE_IDS.mechConsoles[weight][action];
          const btnObj = await scene.Find(objId);
          if (!btnObj) return;
          btnObj.On("click", () => {
            void api.onConsoleAction(weight, action);
          });
        })
      )
    );
    const dropBeacon = await scene.Find(SCENE_IDS.jaegerDropBeacon);
    if (dropBeacon) {
      dropBeacon.On("click", () => {
        const p = ensurePlayer(match, meUid, meName);
        const weight = p.titanClass === "striker" ? "light" : p.titanClass === "heavy" ? "heavy" : "medium";
        void api.triggerJaegerDrop(weight);
      });
    }
    await Promise.all([
      ...SCENE_IDS.pilotJumpPads.map(async (padId) => {
        const pad = await scene.Find(padId);
        if (!pad) return;
        pad.On("trigger-enter", (ev) => {
          if (ev.detail?.user && !ev.detail.user.isLocal) return;
          void api.onJumpPad(padId);
        });
        pad.On("click", () => {
          void api.onJumpPad(padId);
        });
      }),
      ...SCENE_IDS.hardpoints.map(async (hpId) => {
        const hpObj = await scene.Find(hpId);
        if (!hpObj) return;
        hpObj.On("trigger-enter", (ev) => {
          if (ev.detail?.user && !ev.detail.user.isLocal) return;
          void api.onHardpointEvent(hpId, "enter");
        });
        hpObj.On("trigger-exit", (ev) => {
          if (ev.detail?.user && !ev.detail.user.isLocal) return;
          void api.onHardpointEvent(hpId, "exit");
        });
      }),
      ...SCENE_IDS.fuelCells.map(async (cellId) => {
        const cellObj = fuelObjects.get(cellId);
        if (!cellObj) return;
        cellObj.On("click", () => {
          void api.triggerFuelCell(cellId);
        });
      }),
      (async () => {
        const corePod = await scene.Find(SCENE_IDS.supplyPods.core);
        if (corePod) {
          corePod.On("click", () => void api.activateSupplyPod("core"));
          corePod.On("trigger-enter", (ev) => {
            if (ev.detail?.user && !ev.detail.user.isLocal) return;
            void api.activateSupplyPod("core");
          });
        }
        const repairPod = await scene.Find(SCENE_IDS.supplyPods.repair);
        if (repairPod) {
          repairPod.On("click", () => void api.activateSupplyPod("repair"));
          repairPod.On("trigger-enter", (ev) => {
            if (ev.detail?.user && !ev.detail.user.isLocal) return;
            void api.activateSupplyPod("repair");
          });
        }
        const repairBay = await scene.Find(SCENE_IDS.repairBayWest);
        if (repairBay) {
          repairBay.On("click", () => void api.activateSupplyPod("repair"));
          repairBay.On("trigger-enter", (ev) => {
            if (ev.detail?.user && !ev.detail.user.isLocal) return;
            void api.activateSupplyPod("repair");
          });
        }
        const spectatorTp = await scene.Find(SCENE_IDS.spectatorDeckTeleport);
        if (spectatorTp) {
          spectatorTp.On("click", () => void api.teleportSpectator());
        }
        const holoMap = await scene.Find(SCENE_IDS.holoMapTable);
        if (holoMap) {
          holoMap.On("click", () => void api.clickHoloMap());
        }
        const gadgetStation = await scene.Find(SCENE_IDS.pilotGadgetStation);
        if (gadgetStation) {
          gadgetStation.On("click", () => {
            const idx = match.activeGadget ? PILOT_GADGET_ORDER.indexOf(match.activeGadget) : -1;
            const next = PILOT_GADGET_ORDER[(idx + 1) % PILOT_GADGET_ORDER.length];
            void api.deployPilotGadget(next);
          });
        }
        const weatherRig = await scene.Find(SCENE_IDS.weatherMonsoonRig);
        if (weatherRig) {
          weatherRig.On("click", () => {
            cycleWeatherPreset(match);
            void persistMatch();
          });
        }
        const craneCrate = await scene.Find(SCENE_IDS.craneDropCrate);
        if (craneCrate) {
          craneCrate.On("click", () => void api.triggerCraneCrateDrop());
        }
        const convoyObj = await scene.Find(SCENE_IDS.convoyCrawler);
        if (convoyObj) {
          convoyObj.On("click", () => void api.tickReactorConvoy(10));
        }
        const duelObj = await scene.Find(SCENE_IDS.duelConsole);
        if (duelObj) {
          duelObj.On("click", () => void api.queueForDuel());
        }
        const showroom = await scene.Find(SCENE_IDS.brandShowroomBooth);
        if (showroom) {
          showroom.On("click", () => {
            cycleBrand(match);
            const camo = cycleMasteryCamo(match);
            void persistMatch();
            void scene.ShowToast?.(`BRAND SHOWROOM: ${BRAND_SPECS[match.activeBrand].label} | ${camo.toUpperCase()}`).catch(() => void 0);
          });
        }
      })(),
      ...[SCENE_IDS.tunnels.west, SCENE_IDS.tunnels.center, SCENE_IDS.tunnels.east].map(
        async (tunnelId) => {
          const tObj = await scene.Find(tunnelId);
          if (tObj) {
            tObj.On("click", () => void api.traversePilotTunnel(tunnelId));
          }
        }
      ),
      ...[
        SCENE_IDS.rodeoBatteries.boss,
        SCENE_IDS.rodeoBatteries.dummy1,
        SCENE_IDS.rodeoBatteries.dummy2
      ].map(async (batId) => {
        const batObj = await scene.Find(batId);
        if (batObj) {
          batObj.On("click", () => void api.stealPowerBattery(batId));
        }
      }),
      ...SCENE_IDS.grappleNodes.map(async (nodeId) => {
        const nodeObj = await scene.Find(nodeId);
        if (nodeObj) {
          nodeObj.On("click", () => void api.triggerPilotGrapple(nodeId));
        }
      }),
      ...ALL_MECH_WEIGHT_KEYS.flatMap((weight) => [
        (async () => {
          const seatObj = await scene.Find(SCENE_IDS.coPilotSeats[weight]);
          if (seatObj) {
            seatObj.On("click", () => void api.joinNeuralDrift(weight, "copilot"));
          }
        })(),
        (async () => {
          const handleObj = await scene.Find(SCENE_IDS.mechEjectHandles[weight]);
          if (handleObj) {
            handleObj.On("click", () => void api.pullEjectHandle(weight));
          }
        })()
      ]),
      // Bind glowing 3D Reactor pickup nodes (scene-authored or runtime-spawned fallback)
      ...SCENE_IDS.reactorPickups.map(async (nodeId) => {
        let nodeObj = await scene.Find(nodeId).catch(() => null);
        if (!nodeObj) {
          try {
            const def = match.reactorPickups?.[nodeId] ?? createInitialReactorPickups()[nodeId];
            const bsAny = BS;
            if (bsAny.GameObject && bsAny.Sphere && bsAny.Material && bsAny.Vector3 && bsAny.Vector4 && def) {
              const go = await new bsAny.GameObject({
                name: nodeId,
                localPosition: new bsAny.Vector3(def.pos.x, def.pos.y, def.pos.z)
              }).Async();
              const goAny = go;
              await goAny.AddComponent?.(new bsAny.Sphere({ radius: 0.72, widthSegments: 20, heightSegments: 14 }));
              await goAny.AddComponent?.(new bsAny.Material({ shaderName: "Unlit/Diffuse", color: new bsAny.Vector4(0.11, 0.84, 1, 1) }));
              nodeObj = go;
            }
          } catch {
            nodeObj = null;
          }
        }
        if (!nodeObj) return;
        reactorObjects.set(nodeId, nodeObj);
        nodeObj.On("click", () => void api.collectReactorPickup(nodeId));
        nodeObj.On("trigger-enter", (ev) => {
          if (ev.detail?.user && !ev.detail.user.isLocal) return;
          void api.collectReactorPickup(nodeId);
        });
      })
    ]);
    try {
      beltAnchorGo = await scene.Find(SCENE_IDS.cockpitTacticalBelt).catch(() => null);
      const bsAny = BS;
      if (!beltAnchorGo && bsAny.GameObject && bsAny.Vector3) {
        const startAnchor = getCockpitBeltAnchor(getCurrentPlayerPos(), 0);
        beltAnchorGo = await new bsAny.GameObject({
          name: SCENE_IDS.cockpitTacticalBelt,
          localPosition: new bsAny.Vector3(startAnchor.pos.x, startAnchor.pos.y, startAnchor.pos.z)
        }).Async();
      }
      if (beltAnchorGo && bsAny.GameObject && bsAny.Sphere && bsAny.Material && bsAny.Vector3 && bsAny.Vector4) {
        for (const slot of TACTICAL_BELT_SLOTS) {
          const cleanHex = slot.colorHex.replace("#", "");
          const n = parseInt(cleanHex, 16);
          const r = (n >> 16 & 255) / 255;
          const g = (n >> 8 & 255) / 255;
          const b = (n & 255) / 255;
          const btn = await new bsAny.GameObject({
            name: `Belt_${slot.id}`,
            parent: beltAnchorGo,
            localPosition: new bsAny.Vector3(slot.offsetLocal.x, slot.offsetLocal.y, slot.offsetLocal.z)
          }).Async();
          const btnAny = btn;
          await btnAny.AddComponent?.(new bsAny.Sphere({ radius: 0.08, widthSegments: 16, heightSegments: 12 }));
          await btnAny.AddComponent?.(new bsAny.Material({ shaderName: "Unlit/Diffuse", color: new bsAny.Vector4(r, g, b, 1) }));
          btn.On("click", () => void api.activateTacticalBelt(slot.id));
          beltObjects.set(slot.id, btn);
        }
      }
    } catch {
    }
    void beltObjects.size;
    globalThis.__IRONFALL__ = api;
    queueSceneWork(syncSceneVisuals);
    console.info(
      `[Ironfall] Ready | Mode: ${MODE_CONFIG[match.mode].label} | Brand: ${BRAND_SPECS[match.activeBrand].label} | Chassis: ${TITAN_SPECS[ensurePlayer(match, meUid, meName).titanClass].label}`
    );
    if (isQaMode()) {
      void api.runQa();
    }
  }
  __name(bootWorld, "bootWorld");
  function bootBrowserPreview() {
    if (typeof document === "undefined" || typeof BS !== "undefined") return;
    const statusEl = document.getElementById("tactical-status");
    const muteBtn = document.getElementById("btn-mute");
    if (!statusEl && !muteBtn) return;
    const audio = new IronfallAudioEngine();
    ensurePlayer(match, "browser-pilot", "Pilot");
    const setStatus = /* @__PURE__ */ __name((msg) => {
      if (statusEl) statusEl.textContent = msg;
    }, "setStatus");
    const refreshPhaseBtns = /* @__PURE__ */ __name((activeIdx) => {
      [1, 2, 3].forEach((idx) => {
        document.getElementById(`phase-${idx}`)?.classList.toggle("active", idx === activeIdx);
      });
    }, "refreshPhaseBtns");
    const bindBelt = /* @__PURE__ */ __name((elId, toolId) => {
      document.getElementById(elId)?.addEventListener("click", () => {
        audio.unlock();
        const res = activateTacticalBeltTool(match, toolId, "browser-pilot", "medium", Date.now());
        audio.play(res.sfx);
        const kp = resolveKaijuBreachPhase(match);
        const nodes = Object.values(match.reactorPickups ?? {}).filter((n) => n.active).length;
        setStatus(`${res.message} · Phase ${kp.index}/3 ${kp.label} · Core ${Math.round(res.coreMeter)}% · Nodes ${nodes}/3`);
      });
    }, "bindBelt");
    bindBelt("belt-plasma", "plasma_caster");
    bindBelt("belt-sword", "chain_sword");
    bindBelt("belt-overdrive", "reactor_overdrive");
    bindBelt("belt-drift", "drift_sync");
    [1, 2, 3].forEach((idx) => {
      document.getElementById(`phase-${idx}`)?.addEventListener("click", () => {
        audio.unlock();
        const res = startKaijuBreachPhase(match, idx, Date.now());
        audio.play("breach_alarm");
        refreshPhaseBtns(idx);
        setStatus(`${res.phase.callout} Boss HP: ${res.breach.bossHp}/${res.breach.bossMaxHp} · Clouds: XZ (vy = 0).`);
      });
    });
    muteBtn?.addEventListener("click", () => {
      audio.unlock();
      const muted = audio.toggleMute();
      match.audioMuted = muted;
      muteBtn.textContent = muted ? "SFX: MUTED" : "SFX: ON";
      setStatus(muted ? "Combat & Overdrive WebAudio SFX muted." : "Combat & Overdrive WebAudio SFX active.");
    });
  }
  __name(bootBrowserPreview, "bootBrowserPreview");
  if (typeof window !== "undefined") {
    window.addEventListener("bs-loaded", () => {
      void bootWorld();
    });
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bootBrowserPreview);
      } else {
        bootBrowserPreview();
      }
    }
  }
})();
