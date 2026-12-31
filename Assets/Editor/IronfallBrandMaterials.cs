using System;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Generates 5 studio-grade fictional Mech Manufacturer URP Lit PBR livery sets under
    /// Assets/Materials/Brands/ with crisp 1024x1024 panel-lined armor albedos, tangent-space
    /// panel normal maps, bright emissive optics, and high-contrast manufacturer emblem + callsign
    /// decal plates (VKD-01, ADS-02, IFH-03, AVS-01..03, HPL-01..03).
    /// </summary>
    public static class IronfallBrandMaterials
    {
        public const string BrandsFolder = "Assets/Materials/Brands";
        public const string TexturesFolder = "Assets/Materials/Brands/Textures";

        public static readonly string[] BrandNames =
        {
            "ValkyrieDynamics",
            "AegisDefense",
            "IronforgeHeavy",
            "ApexSyndicate",
            "HyperionLabs"
        };

        public struct BrandMaterialSet
        {
            public string BrandName;
            public string CallsignPrefix;
            public Material Armor;
            public Material Secondary;
            public Material Frame;
            public Material Emissive;
            public Material Decal01;
            public Material Decal02;
            public Material Decal03;

            public Material GetDecal(int chassisNumber)
            {
                if (chassisNumber <= 1) return Decal01;
                if (chassisNumber == 2) return Decal02;
                return Decal03;
            }
        }

        private enum EmblemKind
        {
            WingedV,
            HexShield,
            AnvilChevron,
            TripleClaw,
            OrbitalRing
        }

        private readonly struct BrandSpec
        {
            public readonly string Name;
            public readonly string Prefix;
            public readonly EmblemKind Emblem;
            public readonly Color Primary;
            public readonly Color Secondary;
            public readonly Color Frame;
            public readonly Color Emissive;
            public readonly Color StencilInk;
            public readonly Color BadgeBack;
            public readonly float ArmorMetallic;
            public readonly float ArmorSmoothness;

            public BrandSpec(
                string name,
                string prefix,
                EmblemKind emblem,
                string primaryHex,
                string secondaryHex,
                string frameHex,
                string emissiveHex,
                string stencilInkHex,
                string badgeBackHex,
                float armorMetallic,
                float armorSmoothness)
            {
                Name = name;
                Prefix = prefix;
                Emblem = emblem;
                Primary = Hex(primaryHex);
                Secondary = Hex(secondaryHex);
                Frame = Hex(frameHex);
                Emissive = Hex(emissiveHex);
                StencilInk = Hex(stencilInkHex);
                BadgeBack = Hex(badgeBackHex);
                ArmorMetallic = armorMetallic;
                ArmorSmoothness = armorSmoothness;
            }
        }

        private static readonly BrandSpec[] Specs =
        {
            new BrandSpec("ValkyrieDynamics", "VKD", EmblemKind.WingedV,      "#DCE6F2", "#1D4ED8", "#14181E", "#1CD6FF", "#FFFFFF", "#1B2E52", 0.78f, 0.78f),
            new BrandSpec("AegisDefense",     "ADS", EmblemKind.HexShield,    "#4D6B57", "#B89F78", "#14181E", "#28E5C0", "#F4F7F2", "#26362B", 0.80f, 0.74f),
            new BrandSpec("IronforgeHeavy",   "IFH", EmblemKind.AnvilChevron, "#4B5666", "#E5940A", "#14181E", "#FF6A2B", "#FFF9EC", "#282E36", 0.84f, 0.76f),
            new BrandSpec("ApexSyndicate",    "AVS", EmblemKind.TripleClaw,   "#363D48", "#D91B42", "#14181E", "#FF5A26", "#FFF2F4", "#231E24", 0.82f, 0.76f),
            new BrandSpec("HyperionLabs",     "HPL", EmblemKind.OrbitalRing,  "#2D3440", "#EAB938", "#14181E", "#FFB82E", "#FFF9E6", "#1E222A", 0.86f, 0.80f)
        };

        [MenuItem("Ironfall Altspace/Generate Brand Livery Materials")]
        public static void GenerateAllBrandMaterials()
        {
            EnsureFolder(BrandsFolder);
            EnsureFolder(TexturesFolder);

            // 1. Write shared 1024x1024 armor panel normal map + all 5 brand armor & decal PNGs.
            WriteArmorPanelNormalMap();
            for (int i = 0; i < Specs.Length; i++)
            {
                BrandSpec spec = Specs[i];
                WriteArmorPanelTexture(spec);
                for (int num = 1; num <= 3; num++)
                {
                    WriteLiveryDecalTexture(spec, num);
                }
            }

            AssetDatabase.Refresh();

            // 2. Configure Quest 2-friendly crisp 1024x1024 texture import settings.
            ConfigureTextureImporter(GetNormalTexPath(), true);
            for (int i = 0; i < Specs.Length; i++)
            {
                BrandSpec spec = Specs[i];
                ConfigureTextureImporter(GetArmorTexPath(spec.Name), false);
                for (int num = 1; num <= 3; num++)
                {
                    ConfigureTextureImporter(GetDecalTexPath(spec.Name, num), false);
                }
            }

            Texture2D armorNormal = AssetDatabase.LoadAssetAtPath<Texture2D>(GetNormalTexPath());

            // 3. Create/update URP Lit PBR materials for all 5 studio brands.
            for (int i = 0; i < Specs.Length; i++)
            {
                BrandSpec spec = Specs[i];
                Texture2D armorTex = AssetDatabase.LoadAssetAtPath<Texture2D>(GetArmorTexPath(spec.Name));

                SaveUrpLitMaterial(
                    GetMatPath(spec.Name, "Armor"),
                    Color.white,
                    armorTex,
                    armorNormal,
                    0.45f,
                    spec.ArmorMetallic,
                    spec.ArmorSmoothness,
                    Color.black,
                    0f);

                SaveUrpLitMaterial(
                    GetMatPath(spec.Name, "Secondary"),
                    spec.Secondary,
                    null,
                    armorNormal,
                    0.28f,
                    Mathf.Clamp(spec.ArmorMetallic + 0.04f, 0.78f, 0.88f),
                    Mathf.Clamp(spec.ArmorSmoothness + 0.03f, 0.72f, 0.82f),
                    Color.black,
                    0f);

                // Deep dark titanium endo-skeleton frame (#14181E, metallic 0.88, smoothness 0.58)
                SaveUrpLitMaterial(
                    GetMatPath(spec.Name, "Frame"),
                    spec.Frame,
                    null,
                    null,
                    0f,
                    0.88f,
                    0.58f,
                    Color.black,
                    0f);

                // Bright emissive optics / visor / trim (emission * 2.5)
                SaveUrpLitMaterial(
                    GetMatPath(spec.Name, "Emissive"),
                    spec.Emissive,
                    null,
                    null,
                    0f,
                    0.12f,
                    0.90f,
                    spec.Emissive,
                    2.5f);

                for (int num = 1; num <= 3; num++)
                {
                    Texture2D decalTex = AssetDatabase.LoadAssetAtPath<Texture2D>(GetDecalTexPath(spec.Name, num));
                    SaveUrpLitMaterial(
                        GetMatPath(spec.Name, $"Decal_0{num}"),
                        Color.white,
                        decalTex,
                        null,
                        0f,
                        0.28f,
                        0.66f,
                        Color.black,
                        0f);
                }
            }

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[IronfallBrandMaterials] Generated 5 studio Mech Manufacturer PBR sets (35 materials + 21 1024x1024 textures) in Assets/Materials/Brands/.");
        }

        /// <summary>
        /// Resolves canonical brand names, short IDs ("valkyrie", "aegis", "ironforge", "apex", "hyperion"),
        /// or legacy names to the canonical 5 studio manufacturer brand names.
        /// </summary>
        public static string ResolveBrandName(string brandName)
        {
            if (string.IsNullOrEmpty(brandName)) return "ValkyrieDynamics";
            string key = brandName.Trim().ToLowerInvariant();
            switch (key)
            {
                case "valkyriedynamics":
                case "valkyrie":
                case "vkd":
                case "imctitanium":
                case "cobaltspecops":
                    return "ValkyrieDynamics";
                case "aegisdefense":
                case "aegis":
                case "ads":
                case "frontierolive":
                    return "AegisDefense";
                case "ironforgeheavy":
                case "ironforge":
                case "ifh":
                case "goldprototype":
                    return "IronforgeHeavy";
                case "apexsyndicate":
                case "apex":
                case "avs":
                case "apexcrimson":
                    return "ApexSyndicate";
                case "hyperionlabs":
                case "hyperion":
                case "hpl":
                    return "HyperionLabs";
                default:
                    return "ValkyrieDynamics";
            }
        }

        /// <summary>
        /// Loads all 7 materials for a given brand name. Auto-generates all brand assets if missing.
        /// </summary>
        public static BrandMaterialSet LoadBrandSet(string brandName)
        {
            string canonical = ResolveBrandName(brandName);
            if (AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Armor")) == null)
            {
                GenerateAllBrandMaterials();
            }

            string prefix = "VKD";
            for (int i = 0; i < Specs.Length; i++)
            {
                if (Specs[i].Name == canonical)
                {
                    prefix = Specs[i].Prefix;
                    break;
                }
            }

            return new BrandMaterialSet
            {
                BrandName = canonical,
                CallsignPrefix = prefix,
                Armor = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Armor")),
                Secondary = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Secondary")),
                Frame = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Frame")),
                Emissive = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Emissive")),
                Decal01 = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Decal_01")),
                Decal02 = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Decal_02")),
                Decal03 = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath(canonical, "Decal_03"))
            };
        }

        private static string GetMatPath(string brandName, string role) => $"{BrandsFolder}/Brand_{brandName}_{role}.mat";
        private static string GetArmorTexPath(string brandName) => $"{TexturesFolder}/Armor_{brandName}.png";
        private static string GetNormalTexPath() => $"{TexturesFolder}/Armor_PanelNormal.png";
        private static string GetDecalTexPath(string brandName, int num) => $"{TexturesFolder}/Livery_{brandName}_0{num}.png";

        private static void SaveUrpLitMaterial(
            string assetPath,
            Color baseColor,
            Texture2D baseMap,
            Texture2D bumpMap,
            float bumpScale,
            float metallic,
            float smoothness,
            Color emissionColor,
            float emissionIntensity)
        {
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");

            Material mat = AssetDatabase.LoadAssetAtPath<Material>(assetPath);
            bool isNew = mat == null;
            if (isNew) mat = new Material(shader);
            else if (mat.shader != shader) mat.shader = shader;

            mat.SetColor("_BaseColor", baseColor);
            mat.SetTexture("_BaseMap", baseMap);
            mat.SetFloat("_Metallic", metallic);
            mat.SetFloat("_Smoothness", smoothness);
            mat.SetFloat("_SpecularHighlights", 1f);
            mat.SetFloat("_EnvironmentReflections", 1f);

            if (bumpMap != null && bumpScale > 0.01f)
            {
                mat.EnableKeyword("_NORMALMAP");
                mat.SetTexture("_BumpMap", bumpMap);
                mat.SetFloat("_BumpScale", bumpScale);
            }
            else
            {
                mat.DisableKeyword("_NORMALMAP");
                mat.SetTexture("_BumpMap", null);
            }

            if (emissionIntensity > 0.01f)
            {
                mat.EnableKeyword("_EMISSION");
                mat.SetColor("_EmissionColor", emissionColor * emissionIntensity);
                mat.globalIlluminationFlags = MaterialGlobalIlluminationFlags.BakedEmissive;
            }
            else
            {
                mat.DisableKeyword("_EMISSION");
                mat.SetColor("_EmissionColor", Color.black);
                mat.globalIlluminationFlags = MaterialGlobalIlluminationFlags.EmissiveIsBlack;
            }

            if (isNew) AssetDatabase.CreateAsset(mat, assetPath);
            else EditorUtility.SetDirty(mat);
        }

        // ---------------------------------------------------------------------
        // 1024x1024 Engraved Armor Panel Albedo (bright readable wear + seams)
        // ---------------------------------------------------------------------
        private static void WriteArmorPanelTexture(BrandSpec spec)
        {
            const int size = 1024;
            Color32[] pixels = new Color32[size * size];

            Color baseCol = spec.Primary;
            Color seamCol = Color.Lerp(baseCol, Color.black, 0.48f);
            Color bevelHi = Color.Lerp(baseCol, Color.white, 0.28f);
            Color stripeCol = spec.Secondary;

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    // Subtle per-panel luminance variation (4x4 asymmetric panel grid)
                    int px = x >> 8;
                    int py = y >> 8;
                    float panelShift = (Hash01(px + 11, py + 23) - 0.5f) * 0.07f;
                    float grain = (Hash01(x >> 1, y) - 0.5f) * 0.035f + (Hash01(x, y >> 3) - 0.5f) * 0.02f;

                    Color c = new Color(
                        Mathf.Clamp01(baseCol.r + panelShift + grain),
                        Mathf.Clamp01(baseCol.g + panelShift + grain),
                        Mathf.Clamp01(baseCol.b + panelShift + grain),
                        1f);

                    // Subtle diagonal racing stripe accent along bottom-left corner of tile
                    if (y >= 36 && y < 68)
                    {
                        int diag = (x + y) & 63;
                        if (diag < 38) c = Color.Lerp(c, stripeCol, 0.85f);
                    }

                    // Primary 512px and secondary 256px engraved panel seams
                    int gx = x & 255;
                    int gy = y & 255;
                    bool isPrimarySeam = (x & 511) < 4 || (y & 511) < 4;
                    bool isSecondarySeam = gx < 3 || gy < 3;
                    bool isBevelEdge = gx == 3 || gx == 4 || gy == 3 || gy == 4;

                    if (isPrimarySeam || isSecondarySeam)
                    {
                        c = seamCol;
                    }
                    else if (isBevelEdge)
                    {
                        c = Color.Lerp(c, bevelHi, 0.60f);
                    }

                    // Recessed panel corner rivets (4px radius)
                    if (IsNearRivet(gx, gy))
                    {
                        c = seamCol;
                    }

                    pixels[y * size + x] = c;
                }
            }

            SavePng(GetArmorTexPath(spec.Name), size, size, pixels);
        }

        // ---------------------------------------------------------------------
        // 1024x1024 Tangent-Space Panel Normal Map (catches URP specular light)
        // ---------------------------------------------------------------------
        private static void WriteArmorPanelNormalMap()
        {
            const int size = 1024;
            Color32[] pixels = new Color32[size * size];

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float nx = 0f;
                    float ny = 0f;
                    int gx = x & 255;
                    int gy = y & 255;

                    if (gx == 1 || gx == 2) nx = -0.65f;
                    else if (gx == 3 || gx == 4) nx = 0.65f;

                    if (gy == 1 || gy == 2) ny = -0.65f;
                    else if (gy == 3 || gy == 4) ny = 0.65f;

                    // Subtle micro-brushed metal surface ripple
                    nx += (Hash01(x >> 2, y) - 0.5f) * 0.06f;

                    Vector3 n = new Vector3(nx, ny, 1f).normalized;
                    byte r = (byte)Mathf.Clamp(Mathf.RoundToInt((n.x * 0.5f + 0.5f) * 255f), 0, 255);
                    byte g = (byte)Mathf.Clamp(Mathf.RoundToInt((n.y * 0.5f + 0.5f) * 255f), 0, 255);
                    byte b = (byte)Mathf.Clamp(Mathf.RoundToInt((n.z * 0.5f + 0.5f) * 255f), 0, 255);
                    pixels[y * size + x] = new Color32(r, g, b, 255);
                }
            }

            SavePng(GetNormalTexPath(), size, size, pixels);
        }

        private static bool IsNearRivet(int gx, int gy)
        {
            int rx = gx < 128 ? 20 : 236;
            int ry = gy < 128 ? 20 : 236;
            int dx = gx - rx;
            int dy = gy - ry;
            return dx * dx + dy * dy <= 16;
        }

        // ---------------------------------------------------------------------
        // 1024x1024 Studio Manufacturer Emblem + High-Contrast Callsign Decal
        // ---------------------------------------------------------------------
        private static void WriteLiveryDecalTexture(BrandSpec spec, int chassisNumber)
        {
            const int size = 1024;
            Color32[] pixels = new Color32[size * size];

            Color primary = spec.Primary;
            Color secondary = spec.Secondary;
            Color accent = spec.Emissive;
            Color badgeBack = spec.BadgeBack;
            Color ink = spec.StencilInk;
            Color darkTrim = Color.Lerp(badgeBack, Color.black, 0.35f);

            // Base metallic plate + high-contrast top/bottom racing chevron bands
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float grain = (Hash01(x >> 1, y) - 0.5f) * 0.03f;
                    Color c = new Color(
                        Mathf.Clamp01(primary.r + grain),
                        Mathf.Clamp01(primary.g + grain),
                        Mathf.Clamp01(primary.b + grain),
                        1f);

                    // Top & bottom bold racing chevron strips
                    bool bottomBand = y >= 28 && y < 120;
                    bool topBand = y >= size - 120 && y < size - 28;
                    if (bottomBand || topBand)
                    {
                        int diag = (x + (topBand ? -y : y)) & 127;
                        c = diag < 64 ? secondary : badgeBack;
                    }

                    // Bright glowing accent pin-stripes framing the central badge
                    if ((y >= 124 && y < 142) || (y >= size - 142 && y < size - 124))
                    {
                        c = accent;
                    }

                    // Dark high-contrast central insignia backing plate (guarantees crisp emblem & callsign readability!)
                    if (x >= 72 && x < size - 72 && y >= 166 && y < size - 166)
                    {
                        bool frame = x < 86 || x >= size - 86 || y < 180 || y >= size - 180;
                        c = frame ? secondary : badgeBack;
                    }

                    // Outer chamfered bezel border
                    if (x < 18 || x >= size - 18 || y < 18 || y >= size - 18)
                    {
                        c = darkTrim;
                    }

                    pixels[y * size + x] = c;
                }
            }

            // Divider line between upper Manufacturer Emblem and lower Callsign
            FillRect(pixels, size, 128, 438, size - 256, 10, accent);

            // Upper half (center ~512, 650): Bold Geometric Manufacturer Emblem
            DrawManufacturerEmblem(pixels, size, spec.Emblem, 512, 650, secondary, accent, ink);

            // Lower half (y=215..385): Crisp high-contrast Callsign ("VKD-01", "ADS-02", "IFH-03", etc.)
            string callsign = $"{spec.Prefix}-0{chassisNumber}";
            DrawStencilText(pixels, size, callsign, 512, 224, 152, 22, ink);

            // Industrial corner bolts
            int[] bolts = { 46, size - 46 };
            for (int by = 0; by < bolts.Length; by++)
            {
                for (int bx = 0; bx < bolts.Length; bx++)
                {
                    FillCircle(pixels, size, bolts[bx], bolts[by], 14, darkTrim);
                    FillCircle(pixels, size, bolts[bx] - 3, bolts[by] + 3, 5, ink);
                }
            }

            SavePng(GetDecalTexPath(spec.Name, chassisNumber), size, size, pixels);
        }

        private static void DrawManufacturerEmblem(
            Color32[] pixels, int size, EmblemKind kind, int cx, int cy,
            Color32 secondary, Color32 accent, Color32 ink)
        {
            switch (kind)
            {
                case EmblemKind.WingedV:
                    // Valkyrie Dynamics: Swept twin wings + sharp central V
                    DrawThickLine(pixels, size, cx - 230, cy + 120, cx, cy - 135, 34, secondary);
                    DrawThickLine(pixels, size, cx + 230, cy + 120, cx, cy - 135, 34, secondary);
                    DrawThickLine(pixels, size, cx - 185, cy + 135, cx, cy - 65, 22, ink);
                    DrawThickLine(pixels, size, cx + 185, cy + 135, cx, cy - 65, 22, ink);
                    DrawThickLine(pixels, size, cx - 105, cy + 130, cx, cy + 15, 16, accent);
                    DrawThickLine(pixels, size, cx + 105, cy + 130, cx, cy + 15, 16, accent);
                    break;

                case EmblemKind.HexShield:
                    // Aegis Defense: Armored hexagonal shield + inner cross & diamond core
                    Vector2[] hex = new Vector2[6];
                    for (int i = 0; i < 6; i++)
                    {
                        float a = (i * 60f + 30f) * Mathf.Deg2Rad;
                        hex[i] = new Vector2(cx + Mathf.Cos(a) * 165f, cy + Mathf.Sin(a) * 155f);
                    }
                    for (int i = 0; i < 6; i++)
                    {
                        Vector2 p0 = hex[i];
                        Vector2 p1 = hex[(i + 1) % 6];
                        DrawThickLine(pixels, size, (int)p0.x, (int)p0.y, (int)p1.x, (int)p1.y, 26, secondary);
                    }
                    DrawThickLine(pixels, size, cx - 110, cy, cx + 110, cy, 18, ink);
                    DrawThickLine(pixels, size, cx, cy - 115, cx, cy + 115, 18, ink);
                    FillDiamond(pixels, size, cx, cy, 52, accent);
                    break;

                case EmblemKind.AnvilChevron:
                    // Ironforge Heavy: Industrial anvil crown + twin heavy chevrons
                    FillRect(pixels, size, cx - 210, cy + 72, 420, 56, secondary);
                    FillRect(pixels, size, cx - 125, cy + 14, 250, 58, ink);
                    DrawThickLine(pixels, size, cx - 190, cy - 10, cx, cy - 115, 30, secondary);
                    DrawThickLine(pixels, size, cx + 190, cy - 10, cx, cy - 115, 30, secondary);
                    DrawThickLine(pixels, size, cx - 115, cy - 55, cx, cy - 140, 20, accent);
                    DrawThickLine(pixels, size, cx + 115, cy - 55, cx, cy - 140, 20, accent);
                    break;

                case EmblemKind.TripleClaw:
                    // Apex Syndicate: Diamond crest slashed by 3 aggressive crimson/orange claws
                    FillDiamond(pixels, size, cx, cy, 155, ink);
                    FillDiamond(pixels, size, cx, cy, 122, Hex("#231E24"));
                    DrawThickLine(pixels, size, cx - 155, cy + 115, cx - 35, cy - 125, 28, secondary);
                    DrawThickLine(pixels, size, cx - 45,  cy + 135, cx + 75, cy - 105, 28, secondary);
                    DrawThickLine(pixels, size, cx + 65,  cy + 115, cx + 185, cy - 125, 24, accent);
                    break;

                case EmblemKind.OrbitalRing:
                    // Hyperion Labs: Concentric orbital ring + angled ellipse + plasma core
                    DrawRing(pixels, size, cx, cy, 140, 24, secondary);
                    DrawRing(pixels, size, cx, cy, 88, 12, ink);
                    DrawThickLine(pixels, size, cx - 215, cy - 65, cx + 215, cy + 65, 20, accent);
                    FillCircle(pixels, size, cx, cy, 38, secondary);
                    FillCircle(pixels, size, cx, cy, 18, ink);
                    break;
            }
        }

        // Crisp 5x7 military-stencil bitmap font scaled cleanly for 1024x1024 decal plates
        private static void DrawStencilText(Color32[] pixels, int texSize, string text, int centerX, int baseY, int charHeight, int spacing, Color32 col)
        {
            int cell = Mathf.Max(4, charHeight / 7);
            int charW = cell * 5;
            int totalW = text.Length * charW + (text.Length - 1) * spacing;
            int curX = centerX - totalW / 2;

            for (int i = 0; i < text.Length; i++)
            {
                string[] rows = GetGlyph5x7(text[i]);
                for (int r = 0; r < 7; r++)
                {
                    int py = baseY + (6 - r) * cell;
                    string row = rows[r];
                    for (int c = 0; c < 5; c++)
                    {
                        if (row[c] == '#')
                        {
                            FillRect(pixels, texSize, curX + c * cell, py, cell, cell, col);
                        }
                    }
                }
                curX += charW + spacing;
            }
        }

        private static string[] GetGlyph5x7(char ch)
        {
            switch (char.ToUpperInvariant(ch))
            {
                case 'A': return new[] { ".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#" };
                case 'D': return new[] { "####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####." };
                case 'F': return new[] { "#####", "#....", "#....", "####.", "#....", "#....", "#...." };
                case 'H': return new[] { "#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#" };
                case 'I': return new[] { "#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####" };
                case 'K': return new[] { "#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#" };
                case 'L': return new[] { "#....", "#....", "#....", "#....", "#....", "#....", "#####" };
                case 'P': return new[] { "####.", "#...#", "#...#", "####.", "#....", "#....", "#...." };
                case 'S': return new[] { ".####", "#....", "#....", ".###.", "....#", "....#", "####." };
                case 'V': return new[] { "#...#", "#...#", "#...#", "#...#", ".#.#.", ".#.#.", "..#.." };
                case '-': return new[] { ".....", ".....", ".....", "#####", ".....", ".....", "....." };
                case '0': return new[] { ".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###." };
                case '1': return new[] { "..#..", ".##..", "..#..", "..#..", "..#..", "..#..", "#####" };
                case '2': return new[] { ".###.", "#...#", "....#", "..##.", ".#...", "#....", "#####" };
                case '3': return new[] { "####.", "....#", "....#", ".###.", "....#", "....#", "####." };
                default:  return new[] { ".....", ".....", ".....", ".....", ".....", ".....", "....." };
            }
        }

        private static void DrawThickLine(Color32[] pixels, int texSize, int x0, int y0, int x1, int y1, int thickness, Color32 col)
        {
            int r = Mathf.Max(1, thickness / 2);
            int steps = Mathf.Max(Mathf.Abs(x1 - x0), Mathf.Abs(y1 - y0));
            if (steps == 0)
            {
                FillCircle(pixels, texSize, x0, y0, r, col);
                return;
            }

            for (int i = 0; i <= steps; i += 2)
            {
                float t = i / (float)steps;
                int px = Mathf.RoundToInt(Mathf.Lerp(x0, x1, t));
                int py = Mathf.RoundToInt(Mathf.Lerp(y0, y1, t));
                FillCircle(pixels, texSize, px, py, r, col);
            }
        }

        private static void DrawRing(Color32[] pixels, int texSize, int cx, int cy, int radius, int thickness, Color32 col)
        {
            int outer = radius + thickness / 2;
            int inner = Mathf.Max(0, radius - thickness / 2);
            int outer2 = outer * outer;
            int inner2 = inner * inner;

            for (int py = Mathf.Max(0, cy - outer); py <= Mathf.Min(texSize - 1, cy + outer); py++)
            {
                int dy = py - cy;
                int row = py * texSize;
                for (int px = Mathf.Max(0, cx - outer); px <= Mathf.Min(texSize - 1, cx + outer); px++)
                {
                    int dx = px - cx;
                    int d2 = dx * dx + dy * dy;
                    if (d2 <= outer2 && d2 >= inner2)
                    {
                        pixels[row + px] = col;
                    }
                }
            }
        }

        private static void FillDiamond(Color32[] pixels, int texSize, int cx, int cy, int radius, Color32 col)
        {
            for (int py = Mathf.Max(0, cy - radius); py <= Mathf.Min(texSize - 1, cy + radius); py++)
            {
                int dy = Mathf.Abs(py - cy);
                int maxDx = radius - dy;
                int row = py * texSize;
                for (int px = Mathf.Max(0, cx - maxDx); px <= Mathf.Min(texSize - 1, cx + maxDx); px++)
                {
                    pixels[row + px] = col;
                }
            }
        }

        private static void FillRect(Color32[] pixels, int texSize, int x, int y, int w, int h, Color32 col)
        {
            int xEnd = Mathf.Min(texSize, x + w);
            int yEnd = Mathf.Min(texSize, y + h);
            for (int py = Mathf.Max(0, y); py < yEnd; py++)
            {
                int row = py * texSize;
                for (int px = Mathf.Max(0, x); px < xEnd; px++)
                {
                    pixels[row + px] = col;
                }
            }
        }

        private static void FillCircle(Color32[] pixels, int texSize, int cx, int cy, int r, Color32 col)
        {
            int r2 = r * r;
            for (int py = Mathf.Max(0, cy - r); py <= Mathf.Min(texSize - 1, cy + r); py++)
            {
                int dy = py - cy;
                int row = py * texSize;
                for (int px = Mathf.Max(0, cx - r); px <= Mathf.Min(texSize - 1, cx + r); px++)
                {
                    int dx = px - cx;
                    if (dx * dx + dy * dy <= r2)
                    {
                        pixels[row + px] = col;
                    }
                }
            }
        }

        private static void SavePng(string assetPath, int width, int height, Color32[] pixels)
        {
            var tex = new Texture2D(width, height, TextureFormat.RGBA32, false);
            tex.SetPixels32(pixels);
            tex.Apply(false, false);

            byte[] png = ImageConversion.EncodeToPNG(tex);
            UnityEngine.Object.DestroyImmediate(tex);

            string fullPath = Path.Combine(Directory.GetCurrentDirectory(), assetPath);
            Directory.CreateDirectory(Path.GetDirectoryName(fullPath));
            File.WriteAllBytes(fullPath, png);
        }

        private static void ConfigureTextureImporter(string assetPath, bool isNormalMap)
        {
            var importer = AssetImporter.GetAtPath(assetPath) as TextureImporter;
            if (importer == null) return;

            bool changed = false;
            TextureImporterType targetType = isNormalMap ? TextureImporterType.NormalMap : TextureImporterType.Default;
            if (importer.textureType != targetType) { importer.textureType = targetType; changed = true; }
            if (importer.sRGBTexture != !isNormalMap) { importer.sRGBTexture = !isNormalMap; changed = true; }
            if (!importer.mipmapEnabled) { importer.mipmapEnabled = true; changed = true; }
            if (importer.maxTextureSize != 1024) { importer.maxTextureSize = 1024; changed = true; }
            if (importer.filterMode != FilterMode.Bilinear) { importer.filterMode = FilterMode.Bilinear; changed = true; }
            if (importer.anisoLevel != 4) { importer.anisoLevel = 4; changed = true; }

            if (changed)
            {
                importer.SaveAndReimport();
            }
        }

        private static float Hash01(int x, int y)
        {
            uint h = (uint)(x * 374761393 + y * 668265263);
            h = (h ^ (h >> 13)) * 1274126177u;
            return ((h ^ (h >> 16)) & 0xFFFFu) / 65535f;
        }

        private static Color Hex(string hex) => ColorUtility.TryParseHtmlString(hex, out Color c) ? c : Color.gray;

        private static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            string[] parts = path.Split('/');
            string current = parts[0];
            for (int i = 1; i < parts.Length; i++)
            {
                string next = current + "/" + parts[i];
                if (!AssetDatabase.IsValidFolder(next))
                {
                    AssetDatabase.CreateFolder(current, parts[i]);
                }
                current = next;
            }
        }
    }
}
