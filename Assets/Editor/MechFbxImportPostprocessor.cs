using UnityEditor;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Enforces exact Blender 5.3 FBX import settings for Assets/Models/Mechs/*.fbx:
    /// preserves custom Weighted Normals, metric 1.0 scale, and standard material slots.
    /// </summary>
    public sealed class MechFbxImportPostprocessor : AssetPostprocessor
    {
        private void OnPreprocessModel()
        {
            if (string.IsNullOrEmpty(assetPath)) return;
            string norm = assetPath.Replace('\\', '/');
            if (!norm.StartsWith("Assets/Models/Mechs/")) return;

            var importer = assetImporter as ModelImporter;
            if (importer == null) return;

            importer.globalScale = 1.0f;
            importer.useFileUnits = true;
            importer.importNormals = ModelImporterNormals.Import;
            importer.importTangents = ModelImporterTangents.CalculateMikk;
            importer.materialImportMode = ModelImporterMaterialImportMode.ImportStandard;
            importer.isReadable = false;
            importer.addCollider = false;
            importer.importCameras = false;
            importer.importLights = false;
        }
    }
}
