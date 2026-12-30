#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

public static class DoorMapInspector
{
    [MenuItem("Tools/Harbor Book/Check selected material maps")]
    static void Check()
    {
        int count = 0;
        foreach (Texture2D tex in Selection.GetFiltered<Texture2D>(SelectionMode.Assets))
        {
            var path = AssetDatabase.GetAssetPath(tex);
            var im = AssetImporter.GetAtPath(path) as TextureImporter;
            if (im == null) continue;
            ++count;
            string name = System.IO.Path.GetFileNameWithoutExtension(path);
            string info = $"{name}  type={im.textureType}  sRGB={im.sRGBTexture}" +
                $"  alpha={im.alphaSource}  transparency={im.alphaIsTransparency}" +
                $"  format={tex.format}  size={tex.width}x{tex.height}";
            bool pack = name.EndsWith("_MAOS") || name=="050-11";
            bool bad = pack && (im.sRGBTexture || im.alphaIsTransparency ||
                im.alphaSource!=TextureImporterAlphaSource.FromInput ||
                !im.DoesSourceTextureHaveAlpha() ||
                im.textureType!=TextureImporterType.Default);
            if (bad)
                Debug.LogWarning("MAOS import mismatch. "+info, tex);
            else
                Debug.Log(info, tex);
        }
        if (count==0) Debug.LogWarning("Select one or more imported textures in Project.");
    }
}
#endif
