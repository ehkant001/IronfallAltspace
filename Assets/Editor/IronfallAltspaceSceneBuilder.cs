using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Editor-only scene generator for the AltspaceVR (SideQuest Creator SDK) version of Ironfall Arena.
    /// Follows AltspaceVR-Kit hard rules:
    /// - Zero custom runtime C# scripts
    /// - Zero scene Cameras drawing to screen and zero AudioListeners (supplied by Altspace client)
    /// - URP-only palette materials (zero Default-Material)
    /// - Solid standable floor colliders beneath every Spawn anchor (passes SpawnFloorCheck)
    /// - Named objects matching page/src/sceneIds.ts for BS Object Id binding
    /// </summary>
    public static class IronfallAltspaceSceneBuilder
    {
        private const string ScenePath = "Assets/Scenes/IronfallAltspace.unity";
        private const string ProfilePath = "Assets/Settings/IronfallAltspaceVolume.asset";
        private const string SkyboxPath = "Assets/Settings/IronfallAltspaceSkybox.mat";

        private static Color Hex(string hex) => ColorUtility.TryParseHtmlString(hex, out var c) ? c : new Color(0.2f, 0.23f, 0.27f, 1f);

        [MenuItem("Ironfall Altspace/Build Frontier Foundry World Scene")]
        public static void BuildWorldScene()
        {
            EnsureFolder("Assets/Scenes");
            EnsureFolder("Assets/Settings");
            EnsureFolder("Assets/Materials");

            // Apply SideQuest Creator SDK required Project Settings (.NET Standard 2.1, Linear, Single Scene)
            ApplyCreatorSdkProjectSettings();

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // Palette URP Materials (saved as assets so Quest + Windows bundles serialize them cleanly)
            var matFloor = SaveLitMat("Mat_DeckGunmetal", Hex("#353B44"), 0.3f, 0.4f);
            var matHull = SaveLitMat("Mat_HullSlate", Hex("#262B33"), 0.55f, 0.38f);
            var matWallRun = SaveLitMat("Mat_WallRunSteel", Hex("#3E4A59"), 0.65f, 0.52f);
            var matConcrete = SaveLitMat("Mat_TrimConcrete", Hex("#535C68"), 0.15f, 0.3f);
            var matOlive = SaveLitMat("Mat_VanguardOlive", Hex("#4F6A56"), 0.45f, 0.48f);
            var matCobalt = SaveLitMat("Mat_StrikerCobalt", Hex("#2F5A8A"), 0.55f, 0.52f);
            var matOchre = SaveLitMat("Mat_HeavyOchre", Hex("#8C6A3A"), 0.55f, 0.45f);
            var matCyanGlow = SaveUnlitMat("Mat_CyanRail", Hex("#1CD6FF"), 2.2f);
            var matOrangeGlow = SaveUnlitMat("Mat_OrangeSignal", Hex("#FF5A26"), 2.2f);
            var matAmberGlow = SaveUnlitMat("Mat_AmberBeacon", Hex("#FFB82E"), 2.0f);

            SetupLightingAndAtmosphere();

            // Root Arena Geometry (NO scene Camera, NO AudioListener — Altspace client provides both!)
            var arena = new GameObject("FrontierFoundryArena");
            AddSdkComponent(arena, "BSObjectId");

            // Main Standable Deck Floor (solid BoxCollider beneath origin & every spawn!)
            MakeBox(arena.transform, "MainDeckFloor", new Vector3(0f, -0.5f, 0f), new Vector3(104f, 1f, 104f), matFloor, true);

            // Perimeter Walls
            MakeBox(arena.transform, "WallNorth", new Vector3(0f, 7f, 51f), new Vector3(104f, 14f, 2f), matHull, true);
            MakeBox(arena.transform, "WallSouth", new Vector3(0f, 7f, -51f), new Vector3(104f, 14f, 2f), matHull, true);
            MakeBox(arena.transform, "WallEast", new Vector3(51f, 7f, 0f), new Vector3(2f, 14f, 104f), matHull, true);
            MakeBox(arena.transform, "WallWest", new Vector3(-51f, 7f, 0f), new Vector3(2f, 14f, 104f), matHull, true);

            // Perimeter Trim Strips
            MakeBox(arena.transform, "TrimNorth", new Vector3(0f, 0.35f, 49.9f), new Vector3(98f, 0.35f, 0.25f), matOrangeGlow, false);
            MakeBox(arena.transform, "TrimSouth", new Vector3(0f, 0.35f, -49.9f), new Vector3(98f, 0.35f, 0.25f), matCyanGlow, false);

            // Central Orbital Drop Courtyard
            MakeBox(arena.transform, "CentralDropPad", new Vector3(0f, 0.06f, 0f), new Vector3(18f, 0.12f, 18f), matConcrete, true);
            MakeBox(arena.transform, "CentralRingN", new Vector3(0f, 0.14f, 9f), new Vector3(18f, 0.08f, 0.45f), matAmberGlow, false);
            MakeBox(arena.transform, "CentralRingS", new Vector3(0f, 0.14f, -9f), new Vector3(18f, 0.08f, 0.45f), matAmberGlow, false);

            // 4 Structural Titan Pylons + Catwalks + Ramps
            Vector3[] pylons = {
                new Vector3(-16f, 4.5f, -14f),
                new Vector3(16f, 4.5f, -14f),
                new Vector3(-16f, 4.5f, 14f),
                new Vector3(16f, 4.5f, 14f)
            };
            for (int i = 0; i < pylons.Length; i++)
            {
                MakeBox(arena.transform, $"TitanPylon_{i}", pylons[i], new Vector3(4.5f, 9f, 4.5f), matHull, true);
                MakeBox(arena.transform, $"PylonBand_{i}", pylons[i] + Vector3.up * 3.4f, new Vector3(4.7f, 0.45f, 4.7f), i < 2 ? matCyanGlow : matOrangeGlow, false);
            }

            MakeBox(arena.transform, "CatwalkWest", new Vector3(-16f, 4.5f, 0f), new Vector3(3.6f, 0.5f, 24f), matConcrete, true);
            MakeBox(arena.transform, "CatwalkEast", new Vector3(16f, 4.5f, 0f), new Vector3(3.6f, 0.5f, 24f), matConcrete, true);
            MakeBox(arena.transform, "CatwalkBridge", new Vector3(0f, 5.2f, 0f), new Vector3(28f, 0.5f, 3.2f), matWallRun, true);
            MakeRamp(arena.transform, "RampSW", new Vector3(-16f, 2.2f, -23f), new Vector3(3.5f, 0.4f, 12f), 22f, matConcrete);
            MakeRamp(arena.transform, "RampNE", new Vector3(16f, 2.2f, 23f), new Vector3(3.5f, 0.4f, 12f), -22f, matConcrete);

            // Wall-Run Parkour Corridors (East & West Flanks)
            BuildWallRunPanel(arena.transform, "WallRun_W1", new Vector3(-34f, 4.5f, -18f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matCyanGlow);
            BuildWallRunPanel(arena.transform, "WallRun_W2", new Vector3(-28f, 5.5f, 4f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matCyanGlow);
            BuildWallRunPanel(arena.transform, "WallRun_W3", new Vector3(-34f, 6.2f, 24f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matCyanGlow);

            BuildWallRunPanel(arena.transform, "WallRun_E1", new Vector3(34f, 4.5f, -18f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matOrangeGlow);
            BuildWallRunPanel(arena.transform, "WallRun_E2", new Vector3(28f, 5.5f, 4f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matOrangeGlow);
            BuildWallRunPanel(arena.transform, "WallRun_E3", new Vector3(34f, 6.2f, 24f), new Vector3(1.2f, 7.5f, 18f), matWallRun, matOrangeGlow);

            // North Gauntlet Time-Trial Wing
            var gauntlet = new GameObject("GauntletCourse");
            gauntlet.transform.SetParent(arena.transform, false);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_1", new Vector3(-22f, 4.2f, 43.5f), new Vector3(18f, 6.5f, 1.2f), matWallRun, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_2", new Vector3(0f, 4.8f, 34.5f), new Vector3(18f, 6.5f, 1.2f), matWallRun, matCyanGlow);
            BuildWallRunPanel(gauntlet.transform, "GauntletWall_3", new Vector3(22f, 4.2f, 43.5f), new Vector3(18f, 6.5f, 1.2f), matWallRun, matAmberGlow);
            MakeBox(gauntlet.transform, "GauntletSlideBeam", new Vector3(-8f, 2.35f, 39f), new Vector3(1.2f, 1.5f, 7.5f), matOrangeGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishL", new Vector3(38f, 3.5f, 36f), new Vector3(0.8f, 7f, 0.8f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishR", new Vector3(38f, 3.5f, 42f), new Vector3(0.8f, 7f, 0.8f), matAmberGlow, true);
            MakeBox(gauntlet.transform, "GauntletFinishTop", new Vector3(38f, 7f, 39f), new Vector3(0.8f, 0.8f, 6.8f), matAmberGlow, true);

            // 3 Titan Chassis Hangar Displays (Ready for SDK Seat/Vehicle graphs)
            BuildTitanDisplay(arena.transform, "Titan_Vanguard_Display", new Vector3(-8f, 0f, -31f), matOlive, matHull, matCyanGlow);
            BuildTitanDisplay(arena.transform, "Titan_Striker_Display", new Vector3(0f, 0f, -31f), matCobalt, matHull, matCyanGlow);
            BuildTitanDisplay(arena.transform, "Titan_Heavy_Display", new Vector3(8f, 0f, -31f), matOchre, matHull, matAmberGlow);

            // UI Panel Anchor Boards (for BS.UI / altspacevr-kit/ui)
            var cmdBoard = MakeBox(arena.transform, "Board_CommandConsole", new Vector3(-5f, 2.2f, -36f), new Vector3(3.6f, 2.2f, 0.15f), matHull, true);
            AddSdkComponent(cmdBoard, "BSObjectId");
            var scoreBoard = MakeBox(arena.transform, "Board_Scoreboard", new Vector3(5f, 2.4f, -36f), new Vector3(4.2f, 2.4f, 0.15f), matHull, true);
            AddSdkComponent(scoreBoard, "BSObjectId");

            // Spawn Anchors (all 0.2m above MainDeckFloor for SpawnFloorCheck compliance, with native BSSpawn + BSObjectId)
            var spawns = new GameObject("SpawnPoints");
            MakeAnchor(spawns.transform, "Spawn_Militia_1", new Vector3(-24f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_2", new Vector3(-8f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_3", new Vector3(8f, 0.2f, -40f), Quaternion.identity, true);
            MakeAnchor(spawns.transform, "Spawn_Militia_4", new Vector3(24f, 0.2f, -40f), Quaternion.identity, true);

            MakeAnchor(spawns.transform, "Spawn_Apex_1", new Vector3(-24f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_2", new Vector3(-8f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_3", new Vector3(8f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);
            MakeAnchor(spawns.transform, "Spawn_Apex_4", new Vector3(24f, 0.2f, 26f), Quaternion.Euler(0f, 180f, 0f), false);

            MakeAnchor(spawns.transform, "GauntletStart", new Vector3(-38f, 0.2f, 39f), Quaternion.Euler(0f, 90f, 0f), false);
            MakeAnchor(spawns.transform, "GauntletFinish", new Vector3(38f, 0.2f, 39f), Quaternion.Euler(0f, 90f, 0f), false);

            // Reflection Probe (AltspaceVR-Kit lighting floor: box-projected reflection probe)
            var probeGo = new GameObject("ArenaReflectionProbe");
            probeGo.transform.position = new Vector3(0f, 8f, 0f);
            var probe = probeGo.AddComponent<ReflectionProbe>();
            probe.mode = ReflectionProbeMode.Baked;
            probe.boxProjection = true;
            probe.size = new Vector3(106f, 28f, 106f);

            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            RunKitChecks();
            Debug.Log($"[IronfallAltspaceSceneBuilder] Built Altspace-compliant Frontier Foundry scene at {ScenePath}");
        }

        private static void ApplyCreatorSdkProjectSettings()
        {
            PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.SetApiCompatibilityLevel(UnityEditor.Build.NamedBuildTarget.Standalone, ApiCompatibilityLevel.NET_Standard);
            PlayerSettings.SetApiCompatibilityLevel(UnityEditor.Build.NamedBuildTarget.Android, ApiCompatibilityLevel.NET_Standard);

            // Enforce single-scene project rule by removing unused URP SampleScene if present
            if (AssetDatabase.AssetPathExists("Assets/Scenes/SampleScene.unity"))
            {
                AssetDatabase.DeleteAsset("Assets/Scenes/SampleScene.unity");
            }
        }

        private static void AddSdkComponent(GameObject go, string typeName)
        {
            foreach (var asm in System.AppDomain.CurrentDomain.GetAssemblies())
            {
                foreach (var t in asm.GetTypes())
                {
                    if (t.Name == typeName && typeof(Component).IsAssignableFrom(t))
                    {
                        if (go.GetComponent(t) == null) go.AddComponent(t);
                        return;
                    }
                }
            }
            Debug.LogWarning($"[IronfallAltspaceSceneBuilder] Could not find SDK component '{typeName}'.");
        }

        [MenuItem("Ironfall Altspace/Run Creator SDK FixAll")]
        public static void RunSdkFixAll()
        {
            foreach (var asm in System.AppDomain.CurrentDomain.GetAssemblies())
            {
                var setupType = asm.GetType("BS.SDKEditor.Setup.ProjectSetup");
                if (setupType == null) continue;
                var fixAll = setupType.GetMethod("FixAll", System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Static);
                if (fixAll != null)
                {
                    var res = fixAll.Invoke(null, new object[] { null });
                    AssetDatabase.SaveAssets();
                    AssetDatabase.Refresh();
                    Debug.Log($"[IronfallAltspaceSceneBuilder] Creator SDK ProjectSetup.FixAll() completed: {res}");
                    return;
                }
            }
            Debug.LogWarning("[IronfallAltspaceSceneBuilder] BS.SDKEditor.Setup.ProjectSetup not found.");
        }

        [MenuItem("Ironfall Altspace/Run Builder Pre-Build Checklist")]
        public static void RunBuilderChecklist()
        {
            var sb = new System.Text.StringBuilder();
            foreach (var asm in System.AppDomain.CurrentDomain.GetAssemblies())
            {
                var clType = asm.GetType("BS.SDKEditor.BuildChecks.BuildChecklist");
                if (clType == null) continue;
                var runMethod = clType.GetMethod("Run", new[] { typeof(string), typeof(BuildTarget[]), typeof(bool), typeof(System.Action<string, float>) });
                if (runMethod != null)
                {
                    var result = runMethod.Invoke(null, new object[] { ScenePath, null, true, null });
                    var summary = result.GetType().GetProperty("Summary")?.GetValue(result)?.ToString();
                    sb.AppendLine($"Summary: {summary}");
                    var issues = result.GetType().GetProperty("Issues")?.GetValue(result) as System.Collections.IEnumerable;
                    if (issues != null)
                    {
                        foreach (var issue in issues)
                        {
                            var sev = issue.GetType().GetProperty("Severity")?.GetValue(issue);
                            var title = issue.GetType().GetProperty("Title")?.GetValue(issue);
                            var detail = issue.GetType().GetProperty("Detail")?.GetValue(issue) ?? issue.GetType().GetProperty("Message")?.GetValue(issue);
                            sb.AppendLine($"[{sev}] {title} — {detail}");
                        }
                    }
                    break;
                }
            }
            string report = sb.ToString();
            System.IO.File.WriteAllText("checklist_report.txt", report);
            Debug.Log("[IronfallAltspaceSceneBuilder] BuildChecklist:\n" + report);
        }

        private static void RunKitChecks()
        {
            foreach (var asm in System.AppDomain.CurrentDomain.GetAssemblies())
            {
                var spawnCheck = asm.GetType("AltspaceVRKit.SceneChecks.SpawnFloorCheck");
                var reportMethod = spawnCheck?.GetMethod("Report", System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Static);
                if (reportMethod != null)
                {
                    var result = reportMethod.Invoke(null, null);
                    Debug.Log($"[IronfallAltspaceSceneBuilder] SpawnFloorCheck: {result}");
                    break;
                }
            }
        }

        private static void SetupLightingAndAtmosphere()
        {
            var lightGo = new GameObject("FrontierSunKey");
            var light = lightGo.AddComponent<Light>();
            light.type = LightType.Directional;
            light.color = Hex("#FFE6C4");
            light.intensity = 1.25f;
            light.shadows = LightShadows.Soft;
            light.lightmapBakeType = LightmapBakeType.Mixed;
            lightGo.transform.rotation = Quaternion.Euler(42f, 34f, 0f);

            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = Hex("#5C7FA3");
            RenderSettings.ambientEquatorColor = Hex("#3C4A5C");
            RenderSettings.ambientGroundColor = Hex("#2A2622");
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = Hex("#2B3544");
            RenderSettings.fogDensity = 0.0042f;

            Shader skyShader = Shader.Find("Skybox/Procedural");
            if (skyShader != null)
            {
                var skyMat = new Material(skyShader) { name = "IronfallAltspaceSkybox" };
                skyMat.SetColor("_SkyTint", Hex("#5C7FA3"));
                skyMat.SetColor("_GroundColor", Hex("#171B22"));
                skyMat.SetFloat("_Exposure", 1.15f);
                skyMat.SetFloat("_AtmosphereThickness", 0.9f);
                AssetDatabase.CreateAsset(skyMat, SkyboxPath);
                RenderSettings.skybox = skyMat;
            }

            var volGo = new GameObject("GlobalPostProcessVolume");
            var vol = volGo.AddComponent<Volume>();
            vol.isGlobal = true;
            var profile = ScriptableObject.CreateInstance<VolumeProfile>();

            var tone = profile.Add<Tonemapping>(true);
            tone.mode.overrideState = true;
            tone.mode.value = TonemappingMode.ACES;

            var bloom = profile.Add<Bloom>(true);
            bloom.threshold.overrideState = true;
            bloom.threshold.value = 1.1f;
            bloom.intensity.overrideState = true;
            bloom.intensity.value = 0.32f;

            AssetDatabase.CreateAsset(profile, ProfilePath);
            vol.sharedProfile = profile;
        }

        private static void BuildTitanDisplay(Transform parent, string name, Vector3 pos, Material hull, Material frame, Material eye)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.localPosition = pos;
            AddSdkComponent(root, "BSObjectId");
            MakeBox(root.transform, "LegL", new Vector3(-1.05f, 1.4f, 0f), new Vector3(0.65f, 2.8f, 0.75f), hull, true);
            MakeBox(root.transform, "LegR", new Vector3(1.05f, 1.4f, 0f), new Vector3(0.65f, 2.8f, 0.75f), hull, true);
            MakeBox(root.transform, "Chassis", new Vector3(0f, 4.0f, 0.1f), new Vector3(2.6f, 2.2f, 2.0f), hull, true);
            MakeBox(root.transform, "EyeSensor", new Vector3(0f, 4.25f, 1.15f), new Vector3(0.65f, 0.45f, 0.15f), eye, false);
            MakeBox(root.transform, "ShoulderL", new Vector3(-1.65f, 4.8f, 0f), new Vector3(0.85f, 0.9f, 1.1f), frame, false);
            MakeBox(root.transform, "ShoulderR", new Vector3(1.65f, 4.8f, 0f), new Vector3(0.85f, 0.9f, 1.1f), frame, false);
            MakeBox(root.transform, "Weapon", new Vector3(1.85f, 3.5f, 1.8f), new Vector3(0.45f, 0.5f, 2.5f), frame, false);
        }

        private static void BuildWallRunPanel(Transform parent, string name, Vector3 pos, Vector3 scale, Material panelMat, Material glowMat)
        {
            var panel = MakeBox(parent, name, pos, scale, panelMat, true);
            MakeBox(panel.transform, name + "_TopRail", new Vector3(0f, 0.46f, 0f), new Vector3(1.06f, 0.04f, 1.01f), glowMat, false);
            MakeBox(panel.transform, name + "_BotRail", new Vector3(0f, -0.46f, 0f), new Vector3(1.06f, 0.04f, 1.01f), glowMat, false);
        }

        private static GameObject MakeBox(Transform parent, string name, Vector3 pos, Vector3 scale, Material mat, bool collider)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.transform.localScale = scale;
            go.GetComponent<MeshRenderer>().sharedMaterial = mat;
            go.isStatic = true;
            if (!collider) Object.DestroyImmediate(go.GetComponent<Collider>());
            return go;
        }

        private static void MakeRamp(Transform parent, string name, Vector3 pos, Vector3 scale, float pitchDeg, Material mat)
        {
            var go = MakeBox(parent, name, pos, scale, mat, true);
            go.transform.localRotation = Quaternion.Euler(pitchDeg, 0f, 0f);
        }

        private static void MakeAnchor(Transform parent, string name, Vector3 pos, Quaternion rot, bool addSdkSpawn)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            go.transform.SetPositionAndRotation(pos, rot);
            AddSdkComponent(go, "BSObjectId");
            if (addSdkSpawn) AddSdkComponent(go, "BSSpawn");
        }

        private static Material SaveLitMat(string name, Color color, float metallic, float smoothness)
        {
            string path = $"Assets/Materials/{name}.mat";
            var existing = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (existing != null) return existing;
            var mat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = name };
            mat.SetColor("_BaseColor", color);
            mat.SetFloat("_Metallic", metallic);
            mat.SetFloat("_Smoothness", smoothness);
            AssetDatabase.CreateAsset(mat, path);
            return mat;
        }

        private static Material SaveUnlitMat(string name, Color color, float intensity)
        {
            string path = $"Assets/Materials/{name}.mat";
            var existing = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (existing != null) return existing;
            var mat = new Material(Shader.Find("Universal Render Pipeline/Unlit")) { name = name };
            mat.SetColor("_BaseColor", color * intensity);
            AssetDatabase.CreateAsset(mat, path);
            return mat;
        }

        private static void EnsureFolder(string path)
        {
            string[] parts = path.Split('/');
            string cur = parts[0];
            for (int i = 1; i < parts.Length; i++)
            {
                string next = cur + "/" + parts[i];
                if (!AssetDatabase.IsValidFolder(next)) AssetDatabase.CreateFolder(cur, parts[i]);
                cur = next;
            }
        }
    }
}
