#if UNITY_EDITOR
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.UIElements;

/// <summary>
/// Headless (-batchmode -nographics) Creator SDK bundle exporter and owner-only
/// Private (status == 100) world uploader using reflection over SqEditorAppApi.
/// Permanently blocks Public world IDs (4492, 8627, 425991) and any status != 100.
/// Never prints or logs SideQuest session tokens.
/// Do NOT pass -quit on the CLI; this script calls EditorApplication.Exit(0/1).
/// </summary>
public static class AltspacePrivatePublish
{
    [Serializable]
    private class WorldTargetConfig
    {
        public string scenePath;
        public string worldId;
        public string worldName;
        public string slug;
        public int expectedStatus = 100;
    }

    [Serializable]
    private class PublishedWorldReceipt
    {
        public string worldId;
        public string worldName;
        public string slug;
        public string spaceUrl;
        public int status;
        public int uploadedFileCount;
        public string publishedUtc;
    }

    private sealed class CallbackBox<T>
    {
        private readonly Action<object> _handler;

        public CallbackBox(Action<object> handler)
        {
            _handler = handler;
        }

        public void Invoke(T value)
        {
            _handler?.Invoke(value);
        }
    }

    private const int PrivateStatus = 100;
    private const int DefaultCapacity = 20;
    private static readonly string[] PermanentBlockedIds = { "4492", "8627", "425991" };

    private static readonly Stack<IEnumerator> FallbackStack = new Stack<IEnumerator>();
    private static bool _fallbackPumpActive;
    private static Action<Exception> _fallbackOnError;

    public static async void BuildAndUpload()
    {
        try
        {
            WorldTargetConfig target = LoadTarget();
            HashSet<string> blockedIds = BuildBlockedIdSet();
            ValidateTargetSafety(target, blockedIds);

            string scenePath = ResolveScenePath(target);
            if (string.IsNullOrEmpty(scenePath) || !File.Exists(scenePath))
                throw new InvalidOperationException("Target scenePath not found: " + scenePath);

            string sessionDir = ResolveSideQuestSessionDir();
            if (string.IsNullOrEmpty(sessionDir))
                throw new InvalidOperationException("No valid SqEditorappapi.json session found under AppData/LocalLow.");

            Debug.Log("[AltspacePrivatePublish] SideQuest session directory located (token redacted).");

            await RunSdkSetupIfNeeded();
            await ExportWorldBundle(scenePath);
            await UploadPrivateWorld(target, blockedIds, sessionDir);

            ExitBatch(0);
        }
        catch (Exception ex)
        {
            Debug.LogError("[AltspacePrivatePublish] PUBLISH FAILED: " + ex);
            ExitBatch(1);
        }
    }

    private static WorldTargetConfig LoadTarget()
    {
        var cfg = new WorldTargetConfig();
        string cfgPath = Path.Combine(Application.dataPath, "WebRoot", "world-target.json");
        if (File.Exists(cfgPath))
        {
            try
            {
                cfg = JsonUtility.FromJson<WorldTargetConfig>(File.ReadAllText(cfgPath)) ?? cfg;
            }
            catch (Exception ex)
            {
                Debug.LogWarning("[AltspacePrivatePublish] Could not parse world-target.json: " + ex.Message);
            }
        }

        string envScene = Environment.GetEnvironmentVariable("ALTSPACE_SCENE_PATH");
        string envWorldId = Environment.GetEnvironmentVariable("ALTSPACE_WORLD_ID");
        string envWorldName = Environment.GetEnvironmentVariable("ALTSPACE_WORLD_NAME");
        string envSlug = Environment.GetEnvironmentVariable("ALTSPACE_WORLD_SLUG");

        if (!string.IsNullOrEmpty(envScene)) cfg.scenePath = envScene;
        if (envWorldId != null && envWorldId.Length > 0) cfg.worldId = envWorldId.Trim();
        if (!string.IsNullOrEmpty(envWorldName)) cfg.worldName = envWorldName.Trim();
        if (!string.IsNullOrEmpty(envSlug)) cfg.slug = envSlug.Trim();
        return cfg;
    }

    private static HashSet<string> BuildBlockedIdSet()
    {
        var set = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (string id in PermanentBlockedIds)
        {
            set.Add(id);
        }

        string extra = Environment.GetEnvironmentVariable("ALTSPACE_BLOCKED_WORLD_IDS");
        if (!string.IsNullOrEmpty(extra))
        {
            foreach (string raw in extra.Split(','))
            {
                string trimmed = raw.Trim();
                if (!string.IsNullOrEmpty(trimmed))
                {
                    set.Add(trimmed);
                }
            }
        }
        return set;
    }

    private static void ValidateTargetSafety(WorldTargetConfig target, HashSet<string> blockedIds)
    {
        if (target.expectedStatus != PrivateStatus)
        {
            throw new InvalidOperationException(
                "HARD SAFETY ABORT: expectedStatus=" + target.expectedStatus + " rejected; only Private (100) is permitted.");
        }

        if ((!string.IsNullOrEmpty(target.worldId) && blockedIds.Contains(target.worldId)) ||
            (!string.IsNullOrEmpty(target.slug) && blockedIds.Contains(target.slug)))
        {
            throw new InvalidOperationException(
                "HARD SAFETY ABORT: Public target 4492/8627/425991 is permanently blocked.");
        }
    }

    private static string ResolveScenePath(WorldTargetConfig target)
    {
        string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, ".."));
        string raw = target.scenePath;
        if (string.IsNullOrEmpty(raw))
        {
            foreach (EditorBuildSettingsScene s in EditorBuildSettings.scenes)
            {
                if (s != null && s.enabled && !string.IsNullOrEmpty(s.path))
                {
                    raw = s.path;
                    break;
                }
            }
        }

        if (string.IsNullOrEmpty(raw)) return string.Empty;
        raw = raw.Replace('\\', '/');
        if (Path.IsPathRooted(raw))
        {
            string full = Path.GetFullPath(raw).Replace('\\', '/');
            string rootNorm = projectRoot.Replace('\\', '/').TrimEnd('/') + "/";
            if (full.StartsWith(rootNorm, StringComparison.OrdinalIgnoreCase))
            {
                return full.Substring(rootNorm.Length);
            }
            return full;
        }
        return raw;
    }

    private static string ResolveSideQuestSessionDir()
    {
        if (HasTokenFile(Application.persistentDataPath))
        {
            return Application.persistentDataPath;
        }

        string bestDir = null;
        long bestTicks = 0;
        try
        {
            string localApp = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            if (!string.IsNullOrEmpty(localApp))
            {
                string localLow = Path.GetFullPath(Path.Combine(localApp, "..", "LocalLow"));
                if (Directory.Exists(localLow))
                {
                    foreach (string companyDir in Directory.GetDirectories(localLow))
                    {
                        string[] productDirs;
                        try { productDirs = Directory.GetDirectories(companyDir); }
                        catch { continue; }

                        foreach (string productDir in productDirs)
                        {
                            string authFile = Path.Combine(productDir, "SqEditorappapi.json");
                            if (!HasTokenFile(productDir)) continue;
                            long ticks = File.GetLastWriteTimeUtc(authFile).Ticks;
                            if (ticks > bestTicks)
                            {
                                bestTicks = ticks;
                                bestDir = productDir;
                            }
                        }
                    }
                }
            }
        }
        catch
        {
            // Keep scan non-fatal and avoid exposing local paths on unexpected ACL entries.
        }

        return bestDir;
    }

    private static bool HasTokenFile(string dir)
    {
        if (string.IsNullOrEmpty(dir) || !Directory.Exists(dir)) return false;
        string authFile = Path.Combine(dir, "SqEditorappapi.json");
        if (!File.Exists(authFile)) return false;
        try
        {
            string text = File.ReadAllText(authFile);
            return Regex.IsMatch(text, "\"Token\"\\s*:\\s*\"[^\"]{10,}\"");
        }
        catch
        {
            return false;
        }
    }

    private static async Task RunSdkSetupIfNeeded()
    {
        Type setupType = FindType("ProjectSetup", "BS.SDKEditor.Setup");
        if (setupType == null) return;

        PropertyInfo checksProp = setupType.GetProperty("Checks", BindingFlags.Static | BindingFlags.Public);
        MethodInfo evalMethod = setupType.GetMethod("Evaluate", BindingFlags.Static | BindingFlags.Public);
        MethodInfo fixMethod = setupType.GetMethod("Fix", BindingFlags.Static | BindingFlags.Public);
        if (checksProp == null || evalMethod == null || fixMethod == null) return;

        var checksObj = checksProp.GetValue(null) as IEnumerable;
        if (checksObj == null) return;

        string[] targetIds = { "sdk.textmeshpro", "sdk.visual-scripting" };
        foreach (string id in targetIds)
        {
            foreach (object check in checksObj)
            {
                if (check == null) continue;
                string checkId = Convert.ToString(GetPropOrField(check, "Id") ?? string.Empty);
                if (!string.Equals(checkId, id, StringComparison.Ordinal)) continue;
                object evalResult = evalMethod.Invoke(null, new[] { check });
                string state = Convert.ToString(GetPropOrField(evalResult, "State") ?? string.Empty);
                if (string.Equals(state, "NeedsFix", StringComparison.Ordinal))
                {
                    Debug.Log("[AltspacePrivatePublish] Running ProjectSetup fix: " + id);
                    fixMethod.Invoke(null, new[] { check });
                }
            }
        }

        DateTime deadline = DateTime.UtcNow.AddSeconds(60);
        while ((EditorApplication.isCompiling || EditorApplication.isUpdating) && DateTime.UtcNow < deadline)
        {
            await Task.Delay(250);
        }
    }

    private static async Task ExportWorldBundle(string scenePath)
    {
        var scene = EditorSceneManager.OpenScene(scenePath, OpenSceneMode.Single);
        EditorSceneManager.SaveScene(scene);
        AssetDatabase.SaveAssets();

        Type checklistType = FindType("BuildChecklist", "BS.SDKEditor.BuildChecks");
        if (checklistType != null)
        {
            BuildTarget[] targets = { BuildTarget.Android, BuildTarget.StandaloneWindows64 };
            MethodInfo runMethod = checklistType.GetMethod(
                "Run",
                BindingFlags.Static | BindingFlags.Public,
                null,
                new[] { typeof(string), typeof(BuildTarget[]), typeof(bool) },
                null);
            if (runMethod != null)
            {
                object checkResult = runMethod.Invoke(null, new object[] { scenePath, targets, true });
                MethodInfo logMethod = checklistType.GetMethod("Log", BindingFlags.Static | BindingFlags.Public);
                logMethod?.Invoke(null, new[] { checkResult });
                object blocksObj = GetPropOrField(checkResult, "BlocksInteractive");
                if (blocksObj is bool blocks && blocks)
                {
                    throw new InvalidOperationException("Creator SDK BuildChecklist blocked bundle export.");
                }
            }
        }

        Type builderType = FindType("BuilderWindow", "BS.SDKEditor");
        if (builderType == null)
            throw new InvalidOperationException("BuilderWindow type not found. Is com.sidequest.creator-sdk installed?");

        ScriptableObject window = ScriptableObject.CreateInstance(builderType);
        if (window == null)
            throw new InvalidOperationException("Could not create BuilderWindow instance.");

        try
        {
            const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.Instance;
            FieldInfo sceneField = builderType.GetField("scenePath", flags);
            sceneField?.SetValue(window, scenePath);

            FieldInfo statusField = builderType.GetField("status", flags);
            Type statusType = FindType("Status", builderType.Namespace);
            if (statusField != null && statusType != null)
            {
                ConstructorInfo statusCtor = statusType.GetConstructor(
                    BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance,
                    null,
                    new[] { typeof(Label), typeof(ListView), typeof(ProgressBar) },
                    null);
                if (statusCtor != null)
                {
                    object statusObj = statusCtor.Invoke(new object[] { new Label(), new ListView(), new ProgressBar() });
                    statusField.SetValue(window, statusObj);
                }
            }

            MethodInfo buildMethod = builderType.GetMethod("BuildSpaceBeeBundles", flags);
            if (buildMethod == null)
                throw new InvalidOperationException("BuilderWindow.BuildSpaceBeeBundles() not found.");

            object taskObj = buildMethod.Invoke(window, null);
            Task buildTask = taskObj as Task;
            if (buildTask == null)
                throw new InvalidOperationException("BuildSpaceBeeBundles() did not return a Task.");

            await buildTask;

            string bundlePath = Path.Combine(Application.dataPath, "WebRoot", "asset.world");
            if (!File.Exists(bundlePath))
                throw new InvalidOperationException("BuildSpaceBeeBundles completed without producing Assets/WebRoot/asset.world.");

            Debug.Log("[AltspacePrivatePublish] Bundle exported: Assets/WebRoot/asset.world");
        }
        finally
        {
            UnityEngine.Object.DestroyImmediate(window);
        }
    }

    private static async Task UploadPrivateWorld(WorldTargetConfig target, HashSet<string> blockedIds, string sessionDir)
    {
        Type configType = FindType("SqEditorAppApiConfig", "BS.SDKEditor");
        Type apiType = FindType("SqEditorAppApi", "BS.SDKEditor");
        Type assetTypeEnum = FindType("UploadAssetType", "BS.SDKEditor");
        Type platformEnum = FindType("UploadAssetTypePlatform", "BS.SDKEditor");
        if (configType == null || apiType == null || assetTypeEnum == null || platformEnum == null)
            throw new InvalidOperationException("Required SqEditorAppApi reflection types not found in Creator SDK.");

        object config = Activator.CreateInstance(configType, new object[] { "sidequest", sessionDir, false });
        object api = Activator.CreateInstance(apiType, new[] { config });

        Exception failure = null;
        bool complete = false;

        Action<Exception> onError = err =>
        {
            failure = err;
            complete = true;
        };

        _fallbackOnError = onError;
        try
        {
            StartCoroutine(RunUploadSequence());

            DateTime deadline = DateTime.UtcNow.AddMinutes(15);
            while (!complete && DateTime.UtcNow < deadline)
            {
                await Task.Delay(250);
            }
        }
        finally
        {
            _fallbackOnError = null;
        }

        if (!complete && failure == null)
        {
            failure = new TimeoutException("Private world upload timed out after 15 minutes.");
        }
        if (failure != null)
        {
            throw failure;
        }

        IEnumerator RunUploadSequence()
        {
            List<object> worlds = new List<object>();
            bool listDone = false;
            MethodInfo listMethod = FindMethod(apiType, "ListWorlds", 2);
            if (listMethod == null)
            {
                onError(new InvalidOperationException("SqEditorAppApi.ListWorlds not found."));
                yield break;
            }

            Delegate listCb = CreateTypedCallback(listMethod.GetParameters()[0].ParameterType, val =>
            {
                if (val is IEnumerable items)
                {
                    foreach (object item in items)
                    {
                        if (item != null) worlds.Add(item);
                    }
                }
                listDone = true;
            });

            object listEnum = listMethod.Invoke(api, new object[] { listCb, onError });
            if (listEnum is IEnumerator le) yield return le;
            if (failure != null || !listDone)
            {
                if (failure == null) onError(new InvalidOperationException("ListWorlds did not return results."));
                yield break;
            }

            object chosenWorld = null;
            if (!string.IsNullOrEmpty(target.worldId))
            {
                chosenWorld = FindExplicitWorld(worlds, target.worldId);
                if (chosenWorld == null)
                {
                    onError(new InvalidOperationException(
                        "Explicit worldId '" + target.worldId + "' was not found in authorized account; refusing to duplicate."));
                    yield break;
                }
            }
            else
            {
                string stagingName = ComputeStagingWorldName(target);
                chosenWorld = FindReusablePrivateWorld(worlds, blockedIds, stagingName, target.worldName, target.slug);
                if (chosenWorld == null)
                {
                    Debug.Log("[AltspacePrivatePublish] Creating owner-only Private world (status=100): " + stagingName);
                    MethodInfo createMethod = FindMethod(apiType, "CreateWorld", 5) ?? FindMethod(apiType, "CreateWorld", 4);
                    if (createMethod == null)
                    {
                        onError(new InvalidOperationException("SqEditorAppApi.CreateWorld not found."));
                        yield break;
                    }

                    Delegate createdCb = CreateTypedCallback(createMethod.GetParameters()[1].ParameterType, val =>
                    {
                        chosenWorld = val;
                    });
                    object[] createArgs = createMethod.GetParameters().Length == 5
                        ? new object[] { stagingName, createdCb, onError, PrivateStatus, DefaultCapacity }
                        : new object[] { stagingName, createdCb, onError, PrivateStatus };

                    object createEnum = createMethod.Invoke(api, createArgs);
                    if (createEnum is IEnumerator ce) yield return ce;
                    if (failure != null || chosenWorld == null)
                    {
                        if (failure == null) onError(new InvalidOperationException("CreateWorld returned null."));
                        yield break;
                    }
                }
            }

            string resolvedId = ReadString(chosenWorld, "WorldId", "Id", "id", "world_id");
            string resolvedSlug = ReadString(chosenWorld, "Slug", "slug", "code");
            string resolvedName = ReadString(chosenWorld, "Name", "name");
            string resolvedUrl = ReadString(chosenWorld, "SpaceUrl", "spaceUrl", "space_url", "Url", "url");
            int resolvedStatus = ReadInt(chosenWorld, -1, "Status", "status");

            if (blockedIds.Contains(resolvedId) || blockedIds.Contains(resolvedSlug))
            {
                onError(new InvalidOperationException(
                    "HARD SAFETY ABORT: Resolved world " + resolvedId + "/" + resolvedSlug + " is in blocked Public ID set."));
                yield break;
            }
            if (resolvedStatus != PrivateStatus)
            {
                onError(new InvalidOperationException(
                    "HARD SAFETY ABORT: Refusing upload because target world status=" + resolvedStatus + " (expected 100 Private)."));
                yield break;
            }

            if (string.IsNullOrEmpty(resolvedUrl) && !string.IsNullOrEmpty(resolvedId))
            {
                resolvedUrl = "https://altvr.app/worlds/" + resolvedId;
            }

            Debug.Log("[AltspacePrivatePublish] Uploading to Private world id=" + resolvedId + " slug=" + resolvedSlug + " status=" + resolvedStatus);

            string webRoot = Path.Combine(Application.dataPath, "WebRoot");
            string[] files = Directory.GetFiles(webRoot)
                .Where(p => !p.EndsWith(".meta", StringComparison.OrdinalIgnoreCase) &&
                            !p.EndsWith(".sha256", StringComparison.OrdinalIgnoreCase))
                .OrderBy(p =>
                {
                    string fn = Path.GetFileName(p);
                    if (string.Equals(fn, "asset.world", StringComparison.Ordinal)) return 0;
                    if (string.Equals(fn, "index.html", StringComparison.Ordinal)) return 2;
                    return 1;
                })
                .ThenBy(p => p, StringComparer.Ordinal)
                .ToArray();

            bool hasBundle = files.Any(p => string.Equals(Path.GetFileName(p), "asset.world", StringComparison.Ordinal));
            bool hasIndex = files.Any(p => string.Equals(Path.GetFileName(p), "index.html", StringComparison.Ordinal));
            if (!hasBundle || !hasIndex)
            {
                onError(new InvalidOperationException("Assets/WebRoot is missing asset.world or index.html."));
                yield break;
            }

            MethodInfo uploadMethod = FindMethod(apiType, "UploadFileToWorld", 8);
            if (uploadMethod == null)
            {
                onError(new InvalidOperationException("SqEditorAppApi.UploadFileToWorld (8 params) not found."));
                yield break;
            }

            ParameterInfo[] upParams = uploadMethod.GetParameters();
            object rawWorldIdObj = GetPropOrField(chosenWorld, "WorldId") ?? GetPropOrField(chosenWorld, "Id") ?? resolvedId;
            object coercedWorldId = CoerceValue(rawWorldIdObj, upParams[2].ParameterType);
            object coercedSlug = CoerceValue(resolvedSlug, upParams[3].ParameterType);
            object platformAny = Enum.Parse(platformEnum, "Any", true);

            foreach (string file in files)
            {
                string fileName = Path.GetFileName(file);
                byte[] bytes = File.ReadAllBytes(file);
                string enumLabel = fileName == "asset.world" ? "WorldAsset"
                    : fileName == "index.html" ? "Index"
                    : fileName == "script.js" ? "Js"
                    : "Extra";
                object assetTypeVal = Enum.Parse(assetTypeEnum, enumLabel, true);

                bool ack = false;
                Delegate ackCb = CreateTypedCallback(upParams[4].ParameterType, _ => { ack = true; });
                object uploadEnum = uploadMethod.Invoke(api, new[]
                {
                    fileName,
                    bytes,
                    coercedWorldId,
                    coercedSlug,
                    ackCb,
                    onError,
                    assetTypeVal,
                    platformAny
                });
                if (uploadEnum is IEnumerator ue) yield return ue;
                if (failure != null || !ack)
                {
                    if (failure == null) onError(new InvalidOperationException("No upload acknowledgement for " + fileName));
                    yield break;
                }
                Debug.Log("[AltspacePrivatePublish] Uploaded " + fileName + " (" + bytes.Length + " bytes)");
            }

            string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, ".."));
            string receiptPath = Path.Combine(projectRoot, "published_world_receipt.json");
            var receipt = new PublishedWorldReceipt
            {
                worldId = resolvedId,
                worldName = resolvedName,
                slug = resolvedSlug,
                spaceUrl = resolvedUrl,
                status = resolvedStatus,
                uploadedFileCount = files.Length,
                publishedUtc = DateTime.UtcNow.ToString("o")
            };
            File.WriteAllText(receiptPath, JsonUtility.ToJson(receipt, true) + "\n");
            Debug.Log("[AltspacePrivatePublish] Private world live: id=" + resolvedId + " url=" + resolvedUrl + " files=" + files.Length);
            complete = true;
        }
    }

    private static string ComputeStagingWorldName(WorldTargetConfig target)
    {
        string baseName = !string.IsNullOrEmpty(target.worldName) ? target.worldName : Application.productName;
        if (string.IsNullOrEmpty(baseName)) baseName = "Altspace World";
        if (baseName.StartsWith("[Staging]", StringComparison.OrdinalIgnoreCase)) return baseName;
        return "[Staging] " + baseName;
    }

    private static object FindExplicitWorld(List<object> worlds, string needle)
    {
        foreach (object w in worlds)
        {
            string id = ReadString(w, "WorldId", "Id", "id", "world_id");
            string slug = ReadString(w, "Slug", "slug", "code");
            string url = ReadString(w, "SpaceUrl", "spaceUrl", "space_url", "Url", "url");
            if (string.Equals(id, needle, StringComparison.OrdinalIgnoreCase) ||
                string.Equals(slug, needle, StringComparison.OrdinalIgnoreCase) ||
                (!string.IsNullOrEmpty(url) && url.IndexOf(needle, StringComparison.OrdinalIgnoreCase) >= 0))
            {
                return w;
            }
        }
        return null;
    }

    private static object FindReusablePrivateWorld(
        List<object> worlds,
        HashSet<string> blockedIds,
        string stagingName,
        string worldName,
        string slugHint)
    {
        foreach (object w in worlds)
        {
            int status = ReadInt(w, -1, "Status", "status");
            if (status != PrivateStatus) continue;
            string id = ReadString(w, "WorldId", "Id", "id", "world_id");
            string slug = ReadString(w, "Slug", "slug", "code");
            if (blockedIds.Contains(id) || blockedIds.Contains(slug)) continue;
            string name = ReadString(w, "Name", "name");

            if (string.Equals(name, stagingName, StringComparison.OrdinalIgnoreCase)) return w;
            if (!string.IsNullOrEmpty(worldName) && string.Equals(name, worldName, StringComparison.OrdinalIgnoreCase)) return w;
            if (!string.IsNullOrEmpty(slugHint) && string.Equals(slug, slugHint, StringComparison.OrdinalIgnoreCase)) return w;
        }
        return null;
    }

    private static void StartCoroutine(IEnumerator routine)
    {
        Type ecuType = FindType("EditorCoroutineUtility", "Unity.EditorCoroutines.Editor");
        MethodInfo startMethod = ecuType?.GetMethod(
            "StartCoroutineOwnerless",
            BindingFlags.Static | BindingFlags.Public,
            null,
            new[] { typeof(IEnumerator) },
            null);
        if (startMethod != null)
        {
            startMethod.Invoke(null, new object[] { routine });
            return;
        }

        FallbackStack.Clear();
        FallbackStack.Push(routine);
        if (!_fallbackPumpActive)
        {
            _fallbackPumpActive = true;
            EditorApplication.update += PumpFallbackCoroutines;
        }
    }

    private static void PumpFallbackCoroutines()
    {
        if (FallbackStack.Count == 0)
        {
            EditorApplication.update -= PumpFallbackCoroutines;
            _fallbackPumpActive = false;
            return;
        }

        try
        {
            IEnumerator top = FallbackStack.Peek();
            object cur = top.Current;
            if (cur is AsyncOperation asyncOp && !asyncOp.isDone) return;
            if (cur is CustomYieldInstruction wait && wait.keepWaiting) return;

            if (!top.MoveNext())
            {
                FallbackStack.Pop();
                return;
            }
            if (top.Current is IEnumerator nested)
            {
                FallbackStack.Push(nested);
            }
        }
        catch (Exception ex)
        {
            FallbackStack.Clear();
            EditorApplication.update -= PumpFallbackCoroutines;
            _fallbackPumpActive = false;
            _fallbackOnError?.Invoke(ex);
            Debug.LogError("[AltspacePrivatePublish] Coroutine pump error: " + ex);
        }
    }

    private static Delegate CreateTypedCallback(Type delegateType, Action<object> handler)
    {
        if (delegateType == typeof(Action))
        {
            Action simple = () => handler(null);
            return simple;
        }
        Type[] args = delegateType.IsGenericType ? delegateType.GetGenericArguments() : Type.EmptyTypes;
        if (args.Length == 1)
        {
            Type boxType = typeof(CallbackBox<>).MakeGenericType(args[0]);
            object box = Activator.CreateInstance(boxType, new object[] { handler });
            MethodInfo invoke = boxType.GetMethod("Invoke", BindingFlags.Instance | BindingFlags.Public);
            return Delegate.CreateDelegate(delegateType, box, invoke);
        }
        throw new InvalidOperationException("Unsupported callback delegate signature: " + delegateType.FullName);
    }

    private static MethodInfo FindMethod(Type type, string name, int paramCount)
    {
        foreach (MethodInfo m in type.GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic))
        {
            if (m.Name == name && m.GetParameters().Length == paramCount)
            {
                return m;
            }
        }
        return null;
    }

    private static object CoerceValue(object value, Type targetType)
    {
        if (value == null) return targetType.IsValueType ? Activator.CreateInstance(targetType) : null;
        if (targetType.IsAssignableFrom(value.GetType())) return value;
        if (targetType == typeof(string)) return Convert.ToString(value);
        return Convert.ChangeType(value, targetType);
    }

    private static string ReadString(object obj, params string[] names)
    {
        foreach (string n in names)
        {
            object v = GetPropOrField(obj, n);
            if (v != null)
            {
                string s = Convert.ToString(v);
                if (!string.IsNullOrEmpty(s)) return s;
            }
        }
        return string.Empty;
    }

    private static int ReadInt(object obj, int fallbackVal, params string[] names)
    {
        foreach (string n in names)
        {
            object v = GetPropOrField(obj, n);
            if (v == null) continue;
            if (v is int i) return i;
            if (int.TryParse(Convert.ToString(v), out int parsed)) return parsed;
        }
        return fallbackVal;
    }

    private static Type FindType(string name, string preferredNamespace)
    {
        Type fallback = null;
        foreach (Assembly asm in AppDomain.CurrentDomain.GetAssemblies())
        {
            Type[] types;
            try { types = asm.GetTypes(); }
            catch (ReflectionTypeLoadException e) { types = e.Types; }
            if (types == null) continue;

            foreach (Type candidate in types)
            {
                if (candidate == null || candidate.Name != name) continue;
                if (!string.IsNullOrEmpty(preferredNamespace) &&
                    string.Equals(candidate.Namespace, preferredNamespace, StringComparison.Ordinal))
                {
                    return candidate;
                }
                if (fallback == null) fallback = candidate;
            }
        }
        return fallback;
    }

    private static object GetPropOrField(object obj, string name)
    {
        if (obj == null) return null;
        Type t = obj.GetType();
        PropertyInfo p = t.GetProperty(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
        if (p != null) return p.GetValue(obj);
        return t.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public)?.GetValue(obj);
    }

    private static void ExitBatch(int code)
    {
        if (Application.isBatchMode)
        {
            EditorApplication.Exit(code);
        }
    }
}
#endif
