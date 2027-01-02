#if UNITY_EDITOR
using System;
using UnityEditor;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Ensures static Shatterdome structural and prop FBXs import with isReadable = true
    /// so stage-time AltspaceStaticMeshCombiner can merge static geometry safely.
    /// Does not modify Mech_* dynamic assets (handled by MechFbxImportPostprocessor) and
    /// does not force optimizeMeshPolygons = false.
    /// </summary>
    public sealed class StaticStructuralFbxImportPostprocessor : AssetPostprocessor
    {
        private void OnPreprocessModel()
        {
            if (string.IsNullOrEmpty(assetPath)) return;
            string norm = assetPath.Replace('\\', '/');
            if (!IsStaticStructuralModel(norm)) return;

            var importer = assetImporter as ModelImporter;
            if (importer == null) return;

            importer.isReadable = true;
            importer.importCameras = false;
            importer.importLights = false;
        }

        internal static bool IsStaticStructuralModel(string normPath)
        {
            if (string.IsNullOrEmpty(normPath)) return false;
            if (!normPath.EndsWith(".fbx", StringComparison.OrdinalIgnoreCase)) return false;
            if (normPath.StartsWith("Assets/Models/Mechs/", StringComparison.OrdinalIgnoreCase)) return false;

            if (normPath.StartsWith("Assets/Models/RangeProps/", StringComparison.OrdinalIgnoreCase)
                || normPath.StartsWith("Assets/Models/Architecture/", StringComparison.OrdinalIgnoreCase)
                || normPath.StartsWith("Assets/Models/Shatterdome/", StringComparison.OrdinalIgnoreCase)
                || normPath.StartsWith("Assets/Models/Environment/", StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }

            if (normPath.StartsWith("Assets/ThirdParty/FrontierEquipment/", StringComparison.OrdinalIgnoreCase))
            {
                return normPath.IndexOf("_StaticBase", StringComparison.OrdinalIgnoreCase) >= 0
                    || normPath.IndexOf("SkyRide-Boardwalk-Arcade", StringComparison.OrdinalIgnoreCase) >= 0
                    || normPath.IndexOf("V94_VIS_DiskSwing", StringComparison.OrdinalIgnoreCase) >= 0
                    || normPath.IndexOf("V94_VIS_FreeFall", StringComparison.OrdinalIgnoreCase) >= 0
                    || normPath.IndexOf("V94_VIS_VaryTower", StringComparison.OrdinalIgnoreCase) >= 0;
            }

            return false;
        }
    }
}
#endif
