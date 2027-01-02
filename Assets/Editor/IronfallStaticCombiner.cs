#if UNITY_EDITOR
using System;
using System.Collections.Generic;
using System.IO;
using BS;
using TMPro;
using UnityEditor;
using UnityEngine;
using UnityEngine.SceneManagement;
using Object = UnityEngine.Object;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Hard Quest budget pass run by <c>IronfallAltspaceSceneBuilder.BuildAndSave()</c> after the Quest optimizer:
    ///   1. Combines non-BSObjectId, single-material static hangar / floor / truss renderers per shared material (and 96 m grid cell)
    ///      with <see cref="Mesh.CombineMeshes(CombineInstance[], bool, bool)"/> into persisted mesh assets. Original colliders stay.
    ///   2. Caps non-baked lights at 4 and forces any realtime ReflectionProbe to Baked.
    ///   3. Writes quest_budget_report.json (LOD0 tris, projected draws, realtime lights) and warns when over budget.
    /// Never calls Shader/global keyword APIs.
    /// </summary>
    public static class IronfallStaticCombiner
    {
        public const int MaxLod0Tris = 200000;
        public const int MaxProjectedDraws = 350;
        public const int MaxRealtimeLights = 4;

        private const string CombinedDir = "Assets/Meshes/Combined";
        private const string CombinedRootName = "CombinedStaticGeometry";
        private const float CellSize = 96f;
        private const int MaxVertsPerCombinedMesh = 30000;

        [Serializable]
        public class BudgetReport
        {
            public int combinedSourceRenderers;
            public int combinedMeshes;
            public int lod0Triangles;
            public int projectedDrawCalls;
            public int realtimeLights;
            public int lightsDemoted;
            public int realtimeProbesFixed;
            public bool withinTriBudget;
            public bool withinDrawBudget;
        }

        private sealed class Group
        {
            public Material material;
            public readonly List<CombineInstance> instances = new List<CombineInstance>();
            public readonly List<MeshRenderer> sources = new List<MeshRenderer>();
            public readonly List<int> vertCounts = new List<int>();
        }

        public static BudgetReport EnforceBudget(Scene scene)
        {
            var report = new BudgetReport();
            CombineStaticGeometry(scene, report);
            EnforceLightAndProbeCaps(report);
            MeasureBudget(report);

            string projRoot = Directory.GetParent(Application.dataPath).FullName;
            File.WriteAllText(Path.Combine(projRoot, "quest_budget_report.json"), JsonUtility.ToJson(report, true) + "\n");
            string msg = $"[IronfallStaticCombiner] combined {report.combinedSourceRenderers} renderers -> {report.combinedMeshes} meshes; LOD0 tris={report.lod0Triangles} (<{MaxLod0Tris}), projected draws={report.projectedDrawCalls} (<{MaxProjectedDraws}), realtime lights={report.realtimeLights} (<={MaxRealtimeLights})";
            if (report.withinTriBudget && report.withinDrawBudget) Debug.Log(msg);
            else Debug.LogWarning(msg + " — OVER BUDGET");
            return report;
        }

        private static bool HasDynamicObjectIdAncestor(Transform t)
        {
            // The arena root and other scene roots carry a BSObjectId for the SDK but are not dynamic objects.
            for (Transform cur = t; cur != null; cur = cur.parent)
            {
                if (cur.parent == null) break;
                if (cur.GetComponent<BSObjectId>() != null) return true;
            }
            return false;
        }

        private static bool IsCombinable(MeshRenderer mr, out MeshFilter mf)
        {
            mf = null;
            if (mr == null || !mr.enabled || !mr.gameObject.isStatic) return false;
            if (mr.GetComponent<TMP_Text>() != null) return false;
            mf = mr.GetComponent<MeshFilter>();
            if (mf == null || mf.sharedMesh == null || !mf.sharedMesh.isReadable) return false;
            var mats = mr.sharedMaterials;
            if (mats.Length != 1 || mats[0] == null || mf.sharedMesh.subMeshCount != 1) return false;
            if (mats[0].renderQueue >= 3000) return false; // never merge transparent/glass (sorting)
            if (mr.GetComponentInParent<LODGroup>(true) != null) return false;
            if (HasDynamicObjectIdAncestor(mr.transform)) return false;
            return true;
        }

        private static int CombineStaticGeometry(Scene scene, BudgetReport report)
        {
            if (AssetDatabase.IsValidFolder(CombinedDir)) AssetDatabase.DeleteAsset(CombinedDir);
            if (!AssetDatabase.IsValidFolder("Assets/Meshes")) AssetDatabase.CreateFolder("Assets", "Meshes");
            AssetDatabase.CreateFolder("Assets/Meshes", "Combined");

            // Remove a previous combined root so rebuilds stay idempotent.
            foreach (GameObject r in scene.GetRootGameObjects())
            {
                if (r.name == CombinedRootName) Object.DestroyImmediate(r);
            }

            var groups = new Dictionary<string, Group>();
            foreach (GameObject root in scene.GetRootGameObjects())
            {
                foreach (MeshRenderer mr in root.GetComponentsInChildren<MeshRenderer>(false))
                {
                    if (!IsCombinable(mr, out MeshFilter mf)) continue;
                    Material mat = mr.sharedMaterial;
                    Vector3 c = mr.bounds.center;
                    string key = $"{mat.GetInstanceID()}|{Mathf.FloorToInt(c.x / CellSize)}|{Mathf.FloorToInt(c.y / CellSize)}|{Mathf.FloorToInt(c.z / CellSize)}";
                    if (!groups.TryGetValue(key, out Group g))
                    {
                        g = new Group { material = mat };
                        groups[key] = g;
                    }
                    g.instances.Add(new CombineInstance { mesh = mf.sharedMesh, transform = mf.transform.localToWorldMatrix, subMeshIndex = 0 });
                    g.sources.Add(mr);
                    g.vertCounts.Add(mf.sharedMesh.vertexCount);
                }
            }

            var combinedRoot = new GameObject(CombinedRootName);
            combinedRoot.isStatic = true;
            int meshIndex = 0;
            var unwrap = new UnwrapParam();
            UnwrapParam.SetDefaults(out unwrap);

            foreach (Group g in groups.Values)
            {
                if (g.sources.Count < 2) continue; // nothing to gain

                int start = 0;
                while (start < g.sources.Count)
                {
                    int end = start, verts = 0;
                    while (end < g.sources.Count && (end == start || verts + g.vertCounts[end] <= MaxVertsPerCombinedMesh))
                    {
                        verts += g.vertCounts[end];
                        end++;
                    }
                    int count = end - start;
                    if (count >= 2)
                    {
                        var combined = new Mesh { name = $"Combined_{SafeName(g.material.name)}_{meshIndex}" };
                        combined.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32;
                        combined.CombineMeshes(g.instances.GetRange(start, count).ToArray(), true, true);
                        combined.RecalculateBounds();
                        try { Unwrapping.GenerateSecondaryUVSet(combined, unwrap); }
                        catch (Exception ex) { Debug.LogWarning("[IronfallStaticCombiner] lightmap UV unwrap skipped: " + ex.Message); }
                        AssetDatabase.CreateAsset(combined, $"{CombinedDir}/{combined.name}.asset");

                        var go = new GameObject($"CombinedStatic_{SafeName(g.material.name)}_{meshIndex}");
                        go.transform.SetParent(combinedRoot.transform, false);
                        go.AddComponent<MeshFilter>().sharedMesh = combined;
                        go.AddComponent<MeshRenderer>().sharedMaterial = g.material;
                        go.isStatic = true;

                        for (int i = start; i < end; i++) StripRenderer(g.sources[i]);
                        report.combinedSourceRenderers += count;
                        report.combinedMeshes++;
                        meshIndex++;
                    }
                    start = end;
                }
            }

            EditorUtility.SetDirty(combinedRoot);
            AssetDatabase.SaveAssets();
            return report.combinedMeshes;
        }

        private static void StripRenderer(MeshRenderer mr)
        {
            if (mr == null) return;
            GameObject go = mr.gameObject;
            MeshFilter mf = go.GetComponent<MeshFilter>();
            Object.DestroyImmediate(mr);
            if (mf != null) Object.DestroyImmediate(mf);
            // Remove the empty husk when no collider / behaviour / child remains (colliders of walls & floors are kept).
            if (go.transform.childCount == 0 && go.GetComponents<Component>().Length == 1)
            {
                Object.DestroyImmediate(go);
            }
        }

        private static string SafeName(string raw)
        {
            if (string.IsNullOrEmpty(raw)) return "Mat";
            var chars = raw.ToCharArray();
            for (int i = 0; i < chars.Length; i++)
                if (!char.IsLetterOrDigit(chars[i]) && chars[i] != '_') chars[i] = '_';
            return new string(chars);
        }

        private static void EnforceLightAndProbeCaps(BudgetReport report)
        {
            foreach (ReflectionProbe probe in Object.FindObjectsByType<ReflectionProbe>(FindObjectsInactive.Include, FindObjectsSortMode.None))
            {
                if (probe.mode == UnityEngine.Rendering.ReflectionProbeMode.Realtime)
                {
                    probe.mode = UnityEngine.Rendering.ReflectionProbeMode.Baked;
                    EditorUtility.SetDirty(probe);
                    report.realtimeProbesFixed++;
                }
            }

            var live = new List<Light>();
            foreach (Light lt in Object.FindObjectsByType<Light>(FindObjectsInactive.Exclude, FindObjectsSortMode.None))
            {
                if (lt != null && lt.enabled && lt.lightmapBakeType != LightmapBakeType.Baked) live.Add(lt);
            }
            // Keep directional lights realtime first, then the rest until the cap is reached.
            live.Sort((a, b) => (a.type == LightType.Directional ? 0 : 1).CompareTo(b.type == LightType.Directional ? 0 : 1));
            for (int i = MaxRealtimeLights; i < live.Count; i++)
            {
                live[i].lightmapBakeType = LightmapBakeType.Baked;
                live[i].shadows = LightShadows.None;
                EditorUtility.SetDirty(live[i]);
                report.lightsDemoted++;
            }
            report.realtimeLights = Mathf.Min(live.Count, MaxRealtimeLights);
        }

        private static void MeasureBudget(BudgetReport report)
        {
            // Renderers that only show at LOD1+/LOD2 do not count toward the LOD0 budget.
            var lowerTier = new HashSet<Renderer>();
            foreach (LODGroup group in Object.FindObjectsByType<LODGroup>(FindObjectsInactive.Exclude, FindObjectsSortMode.None))
            {
                LOD[] lods = group.GetLODs();
                for (int i = 1; i < lods.Length; i++)
                    foreach (Renderer r in lods[i].renderers)
                        if (r != null) lowerTier.Add(r);
            }

            int tris = 0, draws = 0;
            foreach (MeshRenderer mr in Object.FindObjectsByType<MeshRenderer>(FindObjectsInactive.Exclude, FindObjectsSortMode.None))
            {
                if (mr == null || !mr.enabled || lowerTier.Contains(mr)) continue;
                var mf = mr.GetComponent<MeshFilter>();
                if (mf == null || mf.sharedMesh == null) continue;
                tris += MechKitbashBuilder.CountMeshTris(mf.sharedMesh);
                draws += Mathf.Max(1, mr.sharedMaterials.Length);
            }
            report.lod0Triangles = tris;
            report.projectedDrawCalls = draws;
            report.withinTriBudget = tris < MaxLod0Tris;
            report.withinDrawBudget = draws < MaxProjectedDraws;
        }
    }
}
#endif
