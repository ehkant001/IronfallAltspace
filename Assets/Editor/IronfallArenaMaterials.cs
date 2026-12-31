using System.IO;
using UnityEditor;
using UnityEngine;

namespace IronfallAltspace.Editor
{
    /// <summary>
    /// Generates 6 studio-grade 1024x1024 tileable URP Lit PBR battlefield materials + tangent-space
    /// normal maps under Assets/Materials/Arena/ so every arena surface has real industrial depth
    /// (zero flat gray surfaces).
    /// </summary>
    public static class IronfallArenaMaterials
    {
        public const string ArenaFolder = "Assets/Materials/Arena";
        public const string TexturesFolder = "Assets/Materials/Arena/Textures";

        public struct ArenaMaterialSet
        {
            public Material FoundryDeckPlating;
            public Material TacticalConcreteLane;
            public Material RibbedBlastWall;
            public Material CatwalkGrating;
            public Material HazardConcrete;
            public Material WeatheredSteelTrim;
        }

        [MenuItem("Ironfall Altspace/Generate Arena PBR Materials")]
        public static void GenerateAllArenaMaterials()
        {
            EnsureFolder(ArenaFolder);
            EnsureFolder(TexturesFolder);

            // 1. Write all 6 tileable 1024x1024 Albedo + Tangent-Space Normal Map pairs.
            WriteFoundryDeckTextures();
            WriteTacticalConcreteTextures();
            WriteRibbedBlastWallTextures();
            WriteCatwalkGratingTextures();
            WriteHazardConcreteTextures();
            WriteWeatheredSteelTrimTextures();

            AssetDatabase.Refresh();

            // 2. Configure clean Quest 2-friendly 1024x1024 repeat-wrapping import settings.
            string[] names =
            {
                "FoundryDeckPlating",
                "TacticalConcreteLane",
                "RibbedBlastWall",
                "CatwalkGrating",
                "HazardConcrete",
                "WeatheredSteelTrim"
            };
            for (int i = 0; i < names.Length; i++)
            {
                ConfigureTextureImporter(GetAlbedoPath(names[i]), false);
                ConfigureTextureImporter(GetNormalPath(names[i]), true);
            }

            // 3. Create/update URP Lit PBR materials.
            SaveArenaMaterial("Mat_FoundryDeckPlating", "FoundryDeckPlating",
                metallic: 0.62f, smoothness: 0.56f, bumpScale: 0.90f, tiling: new Vector2(12f, 12f));

            SaveArenaMaterial("Mat_TacticalConcreteLane", "TacticalConcreteLane",
                metallic: 0.08f, smoothness: 0.34f, bumpScale: 0.75f, tiling: new Vector2(1f, 4f));

            SaveArenaMaterial("Mat_RibbedBlastWall", "RibbedBlastWall",
                metallic: 0.58f, smoothness: 0.52f, bumpScale: 1.05f, tiling: new Vector2(6f, 1f));

            SaveArenaMaterial("Mat_CatwalkGrating", "CatwalkGrating",
                metallic: 0.78f, smoothness: 0.64f, bumpScale: 1.00f, tiling: new Vector2(2f, 8f));

            SaveArenaMaterial("Mat_HazardConcrete", "HazardConcrete",
                metallic: 0.14f, smoothness: 0.40f, bumpScale: 0.80f, tiling: new Vector2(1f, 1f));

            SaveArenaMaterial("Mat_WeatheredSteelTrim", "WeatheredSteelTrim",
                metallic: 0.76f, smoothness: 0.62f, bumpScale: 0.70f, tiling: new Vector2(2f, 2f));

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[IronfallArenaMaterials] Generated 6 studio 1024x1024 URP Lit PBR arena materials + normal maps in Assets/Materials/Arena/.");
        }

        /// <summary>
        /// Loads all 6 studio arena PBR materials. Auto-generates them if missing.
        /// </summary>
        public static ArenaMaterialSet LoadArenaSet()
        {
            if (AssetDatabase.LoadAssetAtPath<Material>(GetMatPath("Mat_FoundryDeckPlating")) == null)
            {
                GenerateAllArenaMaterials();
            }

            return new ArenaMaterialSet
            {
                FoundryDeckPlating   = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath("Mat_FoundryDeckPlating")),
                TacticalConcreteLane = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath("Mat_TacticalConcreteLane")),
                RibbedBlastWall      = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath("Mat_RibbedBlastWall")),
                CatwalkGrating       = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath("Mat_CatwalkGrating")),
                HazardConcrete       = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath("Mat_HazardConcrete")),
                WeatheredSteelTrim   = AssetDatabase.LoadAssetAtPath<Material>(GetMatPath("Mat_WeatheredSteelTrim"))
            };
        }

        private static string GetMatPath(string matName) => $"{ArenaFolder}/{matName}.mat";
        private static string GetAlbedoPath(string texBase) => $"{TexturesFolder}/{texBase}_Albedo.png";
        private static string GetNormalPath(string texBase) => $"{TexturesFolder}/{texBase}_Normal.png";

        private static void SaveArenaMaterial(string matName, string texBase, float metallic, float smoothness, float bumpScale, Vector2 tiling)
        {
            string assetPath = GetMatPath(matName);
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");

            Material mat = AssetDatabase.LoadAssetAtPath<Material>(assetPath);
            bool isNew = mat == null;
            if (isNew) mat = new Material(shader);
            else if (mat.shader != shader) mat.shader = shader;

            Texture2D albedo = AssetDatabase.LoadAssetAtPath<Texture2D>(GetAlbedoPath(texBase));
            Texture2D normal = AssetDatabase.LoadAssetAtPath<Texture2D>(GetNormalPath(texBase));

            mat.SetColor("_BaseColor", Color.white);
            mat.SetTexture("_BaseMap", albedo);
            mat.SetTextureScale("_BaseMap", tiling);
            mat.SetFloat("_Metallic", metallic);
            mat.SetFloat("_Smoothness", smoothness);
            mat.SetFloat("_SpecularHighlights", 1f);
            mat.SetFloat("_EnvironmentReflections", 1f);

            if (normal != null)
            {
                mat.EnableKeyword("_NORMALMAP");
                mat.SetTexture("_BumpMap", normal);
                mat.SetTextureScale("_BumpMap", tiling);
                mat.SetFloat("_BumpScale", bumpScale);
            }

            if (isNew) AssetDatabase.CreateAsset(mat, assetPath);
            else EditorUtility.SetDirty(mat);
        }

        // ---------------------------------------------------------------------
        // 1. Mat_FoundryDeckPlating — Weathered bolted steel deck tiles
        // ---------------------------------------------------------------------
        private static void WriteFoundryDeckTextures()
        {
            const int size = 1024;
            var albedo = new Color32[size * size];
            var height = new float[size * size];

            Color baseSteel = Hex("#3A434F");
            Color seamDark = Hex("#1D2229");
            Color wearLight = Hex("#5E6B7B");

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    int tx = x >> 8; // 4x4 deck plates per tile
                    int ty = y >> 8;
                    int gx = x & 255;
                    int gy = y & 255;

                    float plateVar = (Hash01(tx + 3, ty + 19) - 0.5f) * 0.085f;
                    float scuff = ValueNoiseTile(x * 0.025f, y * 0.025f, 26, 7) * 0.07f
                                + (Hash01(x >> 1, y >> 1) - 0.5f) * 0.03f;

                    Color c = new Color(
                        Mathf.Clamp01(baseSteel.r + plateVar + scuff),
                        Mathf.Clamp01(baseSteel.g + plateVar + scuff),
                        Mathf.Clamp01(baseSteel.b + plateVar + scuff),
                        1f);
                    float h = 0.65f + scuff * 0.5f;

                    // Subtle diamond tread bumps in plate interior
                    if (gx > 28 && gx < 228 && gy > 28 && gy < 228)
                    {
                        int dx = (x + y) & 31;
                        int dy = (x - y) & 31;
                        if ((dx < 5 && dy > 10 && dy < 22) || (dy < 5 && dx > 10 && dx < 22))
                        {
                            h += 0.14f;
                            c = Color.Lerp(c, wearLight, 0.16f);
                        }
                    }

                    // Recessed plate seam trenches + worn chamfer edge
                    bool isSeam = gx < 4 || gy < 4;
                    bool isBevel = gx == 4 || gx == 5 || gy == 4 || gy == 5 || gx == 254 || gy == 254;
                    if (isSeam)
                    {
                        c = seamDark;
                        h = 0.15f;
                    }
                    else if (isBevel)
                    {
                        c = Color.Lerp(c, wearLight, 0.35f);
                        h = 0.78f;
                    }

                    // Corner deck bolts
                    int bx = gx < 128 ? 18 : 238;
                    int by = gy < 128 ? 18 : 238;
                    int d2 = (gx - bx) * (gx - bx) + (gy - by) * (gy - by);
                    if (d2 <= 25)
                    {
                        c = d2 <= 9 ? wearLight : seamDark;
                        h = d2 <= 9 ? 0.85f : 0.25f;
                    }

                    int idx = y * size + x;
                    albedo[idx] = c;
                    height[idx] = h;
                }
            }

            SavePng(GetAlbedoPath("FoundryDeckPlating"), size, size, albedo);
            SaveNormalFromHeight(GetNormalPath("FoundryDeckPlating"), size, height, 2.4f);
        }

        // ---------------------------------------------------------------------
        // 2. Mat_TacticalConcreteLane — Weathered concrete + painted sector lanes
        // ---------------------------------------------------------------------
        private static void WriteTacticalConcreteTextures()
        {
            const int size = 1024;
            var albedo = new Color32[size * size];
            var height = new float[size * size];

            Color concrete = Hex("#454C56");
            Color jointDark = Hex("#282D34");
            Color laneAmber = Hex("#D99B26");
            Color laneWhite = Hex("#C6CED8");

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float n1 = ValueNoiseTile(x * 0.03f, y * 0.03f, 32, 31);
                    float n2 = ValueNoiseTile(x * 0.12f, y * 0.12f, 128, 53);
                    float grit = (Hash01(x, y) - 0.5f) * 0.055f;
                    float shade = (n1 - 0.5f) * 0.10f + (n2 - 0.5f) * 0.06f + grit;

                    Color c = new Color(
                        Mathf.Clamp01(concrete.r + shade),
                        Mathf.Clamp01(concrete.g + shade),
                        Mathf.Clamp01(concrete.b + shade),
                        1f);
                    float h = 0.55f + (n2 - 0.5f) * 0.25f + grit * 0.8f;

                    // Expansion joints across the slab
                    if ((y & 511) < 4 || (x & 511) < 3)
                    {
                        c = jointDark;
                        h = 0.15f;
                    }

                    // Painted outer amber safety edge stripes + dashed white center lane
                    float paintWear = Mathf.Clamp01(0.82f + (n2 - 0.5f) * 0.45f);
                    bool edgeLine = (x >= 56 && x < 92) || (x >= size - 92 && x < size - 56);
                    bool centerDash = (x >= 496 && x < 528) && ((y & 255) < 156);
                    if (edgeLine)
                    {
                        c = Color.Lerp(c, laneAmber, paintWear);
                    }
                    else if (centerDash)
                    {
                        c = Color.Lerp(c, laneWhite, paintWear * 0.88f);
                    }

                    int idx = y * size + x;
                    albedo[idx] = c;
                    height[idx] = h;
                }
            }

            SavePng(GetAlbedoPath("TacticalConcreteLane"), size, size, albedo);
            SaveNormalFromHeight(GetNormalPath("TacticalConcreteLane"), size, height, 1.8f);
        }

        // ---------------------------------------------------------------------
        // 3. Mat_RibbedBlastWall — Corrugated vertical steel + horizontal ribs
        // ---------------------------------------------------------------------
        private static void WriteRibbedBlastWallTextures()
        {
            const int size = 1024;
            var albedo = new Color32[size * size];
            var height = new float[size * size];

            Color wallSteel = Hex("#3C4654");
            Color ribSteel = Hex("#525F70");
            Color grimeCol = Hex("#222830");

            for (int y = 0; y < size; y++)
            {
                float v = y / (float)size;
                // Subtle bottom grime gradient + top weathering
                float grime = Mathf.Pow(1f - v, 2.6f) * 0.42f;

                for (int x = 0; x < size; x++)
                {
                    // Corrugated vertical steel wave (16 ribs per tile)
                    int rx = x & 63;
                    float corrugation = rx < 16 ? (rx / 16f) : (rx < 40 ? 1f : (rx < 56 ? (56 - rx) / 16f : 0f));

                    float noise = ValueNoiseTile(x * 0.04f, y * 0.04f, 40, 71) * 0.06f;
                    Color c = Color.Lerp(wallSteel, ribSteel, corrugation * 0.55f);
                    c = new Color(
                        Mathf.Clamp01(c.r + noise),
                        Mathf.Clamp01(c.g + noise),
                        Mathf.Clamp01(c.b + noise),
                        1f);
                    float h = 0.30f + corrugation * 0.42f + noise * 0.5f;

                    // Horizontal structural reinforcement I-beam ribs at y=160, 512, 864
                    int hy = y & 255;
                    if (hy >= 112 && hy < 144)
                    {
                        bool edge = hy < 116 || hy >= 140;
                        c = edge ? grimeCol : Color.Lerp(ribSteel, Color.white, 0.12f);
                        h = edge ? 0.55f : 0.92f;
                    }

                    // Vertical panel seam every 512px
                    if ((x & 511) < 4)
                    {
                        c = grimeCol;
                        h = 0.12f;
                    }

                    c = Color.Lerp(c, grimeCol, grime);

                    int idx = y * size + x;
                    albedo[idx] = c;
                    height[idx] = h;
                }
            }

            SavePng(GetAlbedoPath("RibbedBlastWall"), size, size, albedo);
            SaveNormalFromHeight(GetNormalPath("RibbedBlastWall"), size, height, 3.0f);
        }

        // ---------------------------------------------------------------------
        // 4. Mat_CatwalkGrating — Industrial perforated steel walkway decking
        // ---------------------------------------------------------------------
        private static void WriteCatwalkGratingTextures()
        {
            const int size = 1024;
            var albedo = new Color32[size * size];
            var height = new float[size * size];

            Color barBright = Hex("#5D6A7A");
            Color barMid = Hex("#424C58");
            Color holeDark = Hex("#151920");

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    int cx = x & 31;
                    int cy = y & 31;
                    float wear = (Hash01(x >> 2, y >> 2) - 0.5f) * 0.05f;

                    bool isFrame = (x & 255) < 12 || (y & 255) < 12;
                    bool isBar = cx < 7 || cy < 7;

                    Color c;
                    float h;
                    if (isFrame)
                    {
                        c = Color.Lerp(barBright, Color.white, 0.08f);
                        h = 0.92f;
                    }
                    else if (isBar)
                    {
                        bool topEdge = cx < 3 || cy < 3;
                        c = topEdge ? barBright : barMid;
                        h = topEdge ? 0.80f : 0.65f;
                    }
                    else
                    {
                        // Perforated recessed slot shadow
                        c = holeDark;
                        h = 0.08f;
                    }

                    c = new Color(
                        Mathf.Clamp01(c.r + wear),
                        Mathf.Clamp01(c.g + wear),
                        Mathf.Clamp01(c.b + wear),
                        1f);

                    int idx = y * size + x;
                    albedo[idx] = c;
                    height[idx] = h;
                }
            }

            SavePng(GetAlbedoPath("CatwalkGrating"), size, size, albedo);
            SaveNormalFromHeight(GetNormalPath("CatwalkGrating"), size, height, 3.2f);
        }

        // ---------------------------------------------------------------------
        // 5. Mat_HazardConcrete — Concrete + bold black-and-amber caution band
        // ---------------------------------------------------------------------
        private static void WriteHazardConcreteTextures()
        {
            const int size = 1024;
            var albedo = new Color32[size * size];
            var height = new float[size * size];

            Color concrete = Hex("#525A65");
            Color hazardAmber = Hex("#F2A91E");
            Color hazardBlack = Hex("#1C2026");
            Color trimDark = Hex("#2B313A");

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float n1 = ValueNoiseTile(x * 0.035f, y * 0.035f, 36, 97);
                    float grit = (Hash01(x, y) - 0.5f) * 0.05f;
                    float shade = (n1 - 0.5f) * 0.09f + grit;

                    Color c = new Color(
                        Mathf.Clamp01(concrete.r + shade),
                        Mathf.Clamp01(concrete.g + shade),
                        Mathf.Clamp01(concrete.b + shade),
                        1f);
                    float h = 0.55f + (n1 - 0.5f) * 0.22f + grit * 0.6f;

                    // Crisp horizontal caution chevron band across lower-middle (y=180..380)
                    if (y >= 180 && y < 380)
                    {
                        bool border = y < 194 || y >= 366;
                        if (border)
                        {
                            c = hazardBlack;
                            h = 0.45f;
                        }
                        else
                        {
                            int stripe = (x + y) & 127;
                            Color stripeCol = stripe < 64 ? hazardAmber : hazardBlack;
                            // Slight chipped paint wear along concrete grain
                            c = Color.Lerp(stripeCol, c, Mathf.Clamp01((n1 - 0.62f) * 0.55f));
                            h += 0.06f;
                        }
                    }

                    // Concrete block form-tie seam lines
                    if ((x & 511) < 4 || y < 6 || y >= size - 6)
                    {
                        c = trimDark;
                        h = 0.18f;
                    }

                    int idx = y * size + x;
                    albedo[idx] = c;
                    height[idx] = h;
                }
            }

            SavePng(GetAlbedoPath("HazardConcrete"), size, size, albedo);
            SaveNormalFromHeight(GetNormalPath("HazardConcrete"), size, height, 2.0f);
        }

        // ---------------------------------------------------------------------
        // 6. Mat_WeatheredSteelTrim — Satin brushed dark gunmetal steel
        // ---------------------------------------------------------------------
        private static void WriteWeatheredSteelTrimTextures()
        {
            const int size = 1024;
            var albedo = new Color32[size * size];
            var height = new float[size * size];

            Color gunmetal = Hex("#38414D");
            Color highlight = Hex("#5C6A7B");
            Color seamDark = Hex("#1F242C");

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    // Directional brushed steel grain along X
                    float brush = (Hash01(x >> 4, y) - 0.5f) * 0.06f + (Hash01(x >> 1, y) - 0.5f) * 0.025f;
                    float smudge = (ValueNoiseTile(x * 0.02f, y * 0.02f, 20, 113) - 0.5f) * 0.07f;

                    Color c = new Color(
                        Mathf.Clamp01(gunmetal.r + brush + smudge),
                        Mathf.Clamp01(gunmetal.g + brush + smudge),
                        Mathf.Clamp01(gunmetal.b + brush + smudge),
                        1f);
                    float h = 0.60f + brush * 0.8f;

                    int gy = y & 255;
                    if (gy < 3)
                    {
                        c = seamDark;
                        h = 0.22f;
                    }
                    else if (gy == 3 || gy == 4)
                    {
                        c = Color.Lerp(c, highlight, 0.45f);
                        h = 0.78f;
                    }

                    int idx = y * size + x;
                    albedo[idx] = c;
                    height[idx] = h;
                }
            }

            SavePng(GetAlbedoPath("WeatheredSteelTrim"), size, size, albedo);
            SaveNormalFromHeight(GetNormalPath("WeatheredSteelTrim"), size, height, 1.8f);
        }

        // ---------------------------------------------------------------------
        // Shared Procedural Texture Helpers
        // ---------------------------------------------------------------------
        private static void SaveNormalFromHeight(string assetPath, int size, float[] height, float strength)
        {
            var normals = new Color32[size * size];
            int mask = size - 1;

            for (int y = 0; y < size; y++)
            {
                int ym = (y - 1) & mask;
                int yp = (y + 1) & mask;
                for (int x = 0; x < size; x++)
                {
                    int xm = (x - 1) & mask;
                    int xp = (x + 1) & mask;

                    float dx = (height[y * size + xp] - height[y * size + xm]) * strength;
                    float dy = (height[yp * size + x] - height[ym * size + x]) * strength;
                    Vector3 n = new Vector3(-dx, -dy, 1f).normalized;

                    byte r = (byte)Mathf.Clamp(Mathf.RoundToInt((n.x * 0.5f + 0.5f) * 255f), 0, 255);
                    byte g = (byte)Mathf.Clamp(Mathf.RoundToInt((n.y * 0.5f + 0.5f) * 255f), 0, 255);
                    byte b = (byte)Mathf.Clamp(Mathf.RoundToInt((n.z * 0.5f + 0.5f) * 255f), 0, 255);
                    normals[y * size + x] = new Color32(r, g, b, 255);
                }
            }

            SavePng(assetPath, size, size, normals);
        }

        private static float ValueNoiseTile(float x, float y, int period, int seed)
        {
            int xi = Mathf.FloorToInt(x);
            int yi = Mathf.FloorToInt(y);
            float xf = x - xi;
            float yf = y - yi;

            float u = xf * xf * (3f - 2f * xf);
            float v = yf * yf * (3f - 2f * yf);

            int x0 = ((xi % period) + period) % period;
            int y0 = ((yi % period) + period) % period;
            int x1 = (x0 + 1) % period;
            int y1 = (y0 + 1) % period;

            float c00 = Hash01(x0 + seed * 31, y0 + seed * 17);
            float c10 = Hash01(x1 + seed * 31, y0 + seed * 17);
            float c01 = Hash01(x0 + seed * 31, y1 + seed * 17);
            float c11 = Hash01(x1 + seed * 31, y1 + seed * 17);

            float nx0 = Mathf.Lerp(c00, c10, u);
            float nx1 = Mathf.Lerp(c01, c11, u);
            return Mathf.Lerp(nx0, nx1, v);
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
            if (importer.wrapMode != TextureWrapMode.Repeat) { importer.wrapMode = TextureWrapMode.Repeat; changed = true; }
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
