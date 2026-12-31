using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using UnityEditor;
using UnityEngine;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Read-only catalog tool that inspects every .fbx / .glb in Assets/ThirdParty/FrontierEquipment/
    /// and dumps every Mesh sub-asset's name, triangle count, bounds, aspect ratio, and shape classification
    /// to ride_asset_catalog.txt so MechKitbashBuilder can select exact mechanical ride submeshes.
    /// </summary>
    public static class RideAssetCatalog
    {
        private const string EquipmentFolder = "Assets/ThirdParty/FrontierEquipment";
        private const string OutputFile = "ride_asset_catalog.txt";

        [MenuItem("Ironfall Altspace/Dump Ride Asset Catalog")]
        public static void DumpCatalog()
        {
            var sb = new StringBuilder();
            sb.AppendLine("# Ironfall FrontierEquipment Ride Asset Catalog");
            sb.AppendLine($"# Generated: {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC");
            sb.AppendLine("# Format: MeshName | Tris | Size(WxHxD m) | Aspect(Max/Min) | ShapeTag");
            sb.AppendLine();

            string absDir = Path.Combine(Directory.GetCurrentDirectory(), EquipmentFolder);
            if (!Directory.Exists(absDir))
            {
                sb.AppendLine("ERROR: Folder not found: " + EquipmentFolder);
                File.WriteAllText(OutputFile, sb.ToString());
                Debug.LogWarning("[RideAssetCatalog] Folder not found: " + EquipmentFolder);
                return;
            }

            var modelFiles = new List<string>();
            modelFiles.AddRange(Directory.GetFiles(absDir, "*.fbx", SearchOption.AllDirectories));
            modelFiles.AddRange(Directory.GetFiles(absDir, "*.glb", SearchOption.AllDirectories));
            modelFiles.Sort(StringComparer.OrdinalIgnoreCase);

            int totalModels = 0;
            int totalMeshes = 0;

            foreach (string fullPath in modelFiles)
            {
                string relPath = ToAssetPath(fullPath);
                UnityEngine.Object[] subAssets = AssetDatabase.LoadAllAssetsAtPath(relPath);
                if (subAssets == null || subAssets.Length == 0)
                {
                    sb.AppendLine($"## {relPath} (0 sub-assets loaded)");
                    sb.AppendLine();
                    continue;
                }

                totalModels++;
                var meshes = new List<Mesh>();
                foreach (UnityEngine.Object obj in subAssets)
                {
                    if (obj is Mesh m && m.vertexCount > 0)
                    {
                        meshes.Add(m);
                    }
                }

                meshes.Sort((a, b) => string.Compare(a.name, b.name, StringComparison.OrdinalIgnoreCase));
                sb.AppendLine($"## {relPath} ({meshes.Count} meshes)");

                foreach (Mesh m in meshes)
                {
                    totalMeshes++;
                    int tris = m.triangles.Length / 3;
                    Vector3 sz = m.bounds.size;
                    float maxDim = Mathf.Max(sz.x, Mathf.Max(sz.y, sz.z));
                    float minDim = Mathf.Max(0.0001f, Mathf.Min(sz.x, Mathf.Min(sz.y, sz.z)));
                    float midDim = (sz.x + sz.y + sz.z) - maxDim - Mathf.Min(sz.x, Mathf.Min(sz.y, sz.z));
                    float aspect = maxDim / minDim;

                    string tag = ClassifyShape(m.name, tris, sz, maxDim, midDim, minDim);
                    sb.AppendLine($"  - {m.name} | {tris} tris | {sz.x:F2}x{sz.y:F2}x{sz.z:F2}m | aspect={aspect:F2} | {tag}");
                }

                sb.AppendLine();
            }

            sb.AppendLine($"# Summary: {totalModels} model files, {totalMeshes} meshes cataloged.");
            File.WriteAllText(OutputFile, sb.ToString());
            Debug.Log($"[RideAssetCatalog] Wrote {OutputFile} ({totalModels} models, {totalMeshes} meshes).");
        }

        private static string ClassifyShape(string name, int tris, Vector3 sz, float maxDim, float midDim, float minDim)
        {
            string lower = name.ToLowerInvariant();
            if (tris < 12 || maxDim < 0.05f) return "TINY_DEGENERATE";

            bool isLod0 = lower.Contains("lod0") || (!lower.Contains("lod1") && !lower.Contains("lod2") && !lower.Contains("lod3"));
            string lodPrefix = isLod0 ? "LOD0_" : "LODX_";

            float elongation = maxDim / Mathf.Max(0.0001f, midDim);
            float flatness = midDim / Mathf.Max(0.0001f, minDim);

            if (elongation >= 2.6f)
            {
                return lodPrefix + "LONG_STRUT";
            }

            if (flatness >= 3.2f)
            {
                float ringRatio = maxDim / Mathf.Max(0.0001f, midDim);
                if (ringRatio < 1.35f && tris >= 120)
                {
                    return lodPrefix + "ROTARY_RING";
                }
                return lodPrefix + "ARMOR_PLATE";
            }

            if (tris >= 240 && elongation < 2.2f)
            {
                return lodPrefix + "CURVED_POD";
            }

            return lodPrefix + "MECHANICAL_CORE";
        }

        private static string ToAssetPath(string fullPath)
        {
            string root = Directory.GetCurrentDirectory().Replace('\\', '/');
            string norm = fullPath.Replace('\\', '/');
            if (norm.StartsWith(root, StringComparison.OrdinalIgnoreCase))
            {
                return norm.Substring(root.Length).TrimStart('/');
            }
            return norm;
        }
    }
}
