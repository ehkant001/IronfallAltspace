using System;
using System.Reflection;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.UIElements;

/// <summary>
/// 100% headless (-batchmode -nographics) build & upload runner for Ironfall Arena (World 8627 / 425991).
/// Invoked via:
///   Unity.exe -batchmode -nographics -projectPath &lt;proj&gt; -executeMethod IronfallHeadlessPublish.BuildAndUpload
/// Note: Do NOT pass -quit on the CLI; this script calls EditorApplication.Exit(0/1) once the async
/// Basis bundle build and SideQuest upload coroutine complete.
/// </summary>
public static class IronfallHeadlessPublish
{
    private const string ScenePath = "Assets/Scenes/IronfallAltspace.unity";
    private const string ExpectedWorldId = "8627";
    private const string ExpectedSlug = "425991";
    private const double LoginTimeoutSeconds = 45.0;
    private const double BuildTimeoutSeconds = 3600.0;

    private static EditorWindow _window;
    private static Type _builderType;
    private static double _startTime;
    private static bool _buildStarted;
    private static bool _sawActivity;

    public static void BuildAndUpload()
    {
        Debug.Log("[IronfallHeadlessPublish] Starting headless Build & Upload for Ironfall Arena (World 8627 / 425991)...");

        EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
        EditorSceneManager.SaveOpenScenes();

        _builderType = FindType("BuilderWindow");
        if (_builderType == null)
        {
            Fail("BuilderWindow type not found. Is com.sidequest.creator-sdk installed?");
            return;
        }

        _window = EditorWindow.GetWindow(_builderType, false, "Builder", false);
        if (_window == null)
        {
            Fail("Could not instantiate BuilderWindow headlessly.");
            return;
        }

        ProjectPrefsSetBool("BanterBuilder_AutoUpload", true);
        _startTime = EditorApplication.timeSinceStartup;
        _buildStarted = false;
        _sawActivity = false;

        EditorApplication.update += Tick;
    }

    private static void Tick()
    {
        double elapsed = EditorApplication.timeSinceStartup - _startTime;

        if (!_buildStarted)
        {
            if (elapsed > LoginTimeoutSeconds)
            {
                Fail("Timed out waiting for BuilderWindow login / World 8627 selection in headless mode.");
                return;
            }

            object sq = GetField(_window, "sq");
            object user = sq != null ? GetPropOrField(sq, "User") : null;
            object selectedWorld = GetField(_window, "selectedWorld");
            if (user == null || selectedWorld == null)
            {
                return;
            }

            string worldDump = selectedWorld.ToString() ?? string.Empty;
            string worldId = Convert.ToString(GetPropOrField(selectedWorld, "id") ?? GetPropOrField(selectedWorld, "Id") ?? GetPropOrField(selectedWorld, "world_id") ?? "");
            string slug = Convert.ToString(GetPropOrField(selectedWorld, "slug") ?? GetPropOrField(selectedWorld, "Slug") ?? GetPropOrField(selectedWorld, "code") ?? "");
            bool matchesTarget = worldId == ExpectedWorldId || slug == ExpectedSlug || worldDump.Contains(ExpectedWorldId) || worldDump.Contains(ExpectedSlug);

            if (!matchesTarget)
            {
                Fail($"Safety abort: selectedWorld ({worldId}/{slug}) does not match Ironfall Arena ({ExpectedWorldId}/{ExpectedSlug}).");
                return;
            }

            if (GetField(_window, "autoUpload") is Toggle autoToggle)
            {
                autoToggle.value = true;
            }

            // Ensure Scene mode and ScenePath are populated in headless (-nographics) mode where CreateGUI may not bind defaults
            FieldInfo modeField = _builderType.GetField("mode", BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
            if (modeField != null && modeField.FieldType.IsEnum)
            {
                try { modeField.SetValue(_window, Enum.Parse(modeField.FieldType, "Scene")); } catch { }
            }
            FieldInfo scenePathField = _builderType.GetField("scenePath", BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
            if (scenePathField != null)
            {
                scenePathField.SetValue(_window, ScenePath);
            }

            Debug.Log($"[IronfallHeadlessPublish] Verified World {ExpectedWorldId} ({ExpectedSlug}), mode={GetField(_window, "mode")}, scenePath={GetField(_window, "scenePath")}. Triggering BuildAssetBundles()...");
            MethodInfo buildMethod = _builderType.GetMethod("BuildAssetBundles", BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
            if (buildMethod == null)
            {
                Fail("BuilderWindow.BuildAssetBundles() not found.");
                return;
            }

            buildMethod.Invoke(_window, null);

            if (GetField(_window, "confirmCallback") is Action confirm)
            {
                _buildStarted = true;
                Debug.Log("[IronfallHeadlessPublish] Invoking confirmCallback for headless Android+Windows build & auto-upload...");
                confirm.Invoke();
            }
            else
            {
                Fail("BuildAssetBundles() did not arm confirmCallback (check BuildChecklist or console errors).");
            }
            return;
        }

        if (elapsed > BuildTimeoutSeconds)
        {
            Fail("Timed out waiting for headless build & upload to finish.");
            return;
        }

        bool building = Convert.ToBoolean(GetField(_window, "building") ?? false);
        bool uploading = GetField(_window, "uploadWorld") != null;

        if (building || uploading)
        {
            _sawActivity = true;
            return;
        }

        if (_sawActivity)
        {
            EditorApplication.update -= Tick;
            Debug.Log("[IronfallHeadlessPublish] Headless build & upload completed cleanly!");
            if (Application.isBatchMode)
            {
                EditorApplication.Exit(0);
            }
        }
    }

    private static void Fail(string message)
    {
        EditorApplication.update -= Tick;
        Debug.LogError("[IronfallHeadlessPublish] " + message);
        if (Application.isBatchMode)
        {
            EditorApplication.Exit(1);
        }
    }

    private static Type FindType(string name)
    {
        foreach (Assembly asm in AppDomain.CurrentDomain.GetAssemblies())
        {
            Type t = asm.GetType(name, false);
            if (t != null) return t;
            foreach (Type candidate in asm.GetTypes())
            {
                if (candidate.Name == name) return candidate;
            }
        }
        return null;
    }

    private static object GetField(object obj, string name)
    {
        if (obj == null) return null;
        FieldInfo f = obj.GetType().GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
        return f != null ? f.GetValue(obj) : null;
    }

    private static object GetPropOrField(object obj, string name)
    {
        if (obj == null) return null;
        Type t = obj.GetType();
        PropertyInfo p = t.GetProperty(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
        if (p != null) return p.GetValue(obj);
        FieldInfo f = t.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
        return f != null ? f.GetValue(obj) : null;
    }

    private static void ProjectPrefsSetBool(string key, bool value)
    {
        Type prefsType = FindType("ProjectPrefs");
        MethodInfo setBool = prefsType?.GetMethod("SetBool", BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic);
        setBool?.Invoke(null, new object[] { key, value });
    }
}
