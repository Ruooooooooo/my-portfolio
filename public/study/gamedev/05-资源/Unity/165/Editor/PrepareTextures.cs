using System.IO;
using UnityEngine;
using UnityEditor;
namespace HarborBook.Cache165.Editor
{
    public static class PrepareTextures
    {
        [MenuItem("Assets/Harbor Book/165 - Prepare selected sample maps")]
        static void Prepare()
        {
            const string dir="Assets/CapeAndSmoke/";
            int imported=0;
            foreach(Object obj in Selection.objects)
            {
                string path=AssetDatabase.GetAssetPath(obj);
                if(!path.StartsWith(dir,System.StringComparison.Ordinal)||Path.GetDirectoryName(path).Replace('\\','/')!="Assets/CapeAndSmoke") continue;
                var t=AssetImporter.GetAtPath(path) as TextureImporter;
                if(!t) continue;
                string file=Path.GetFileName(path);
                bool isVat=file=="High.png"||file=="Low.png"||file=="P8.png";
                if(!isVat&&file!="Volume.png"&&file!="Smoke.png") continue;
                t.textureType=TextureImporterType.Default;
                t.sRGBTexture=false;t.mipmapEnabled=false;t.npotScale=TextureImporterNPOTScale.None;
                t.textureCompression=TextureImporterCompression.Uncompressed;t.maxTextureSize=2048;
                t.wrapMode=TextureWrapMode.Clamp;t.filterMode=isVat?FilterMode.Point:FilterMode.Bilinear;
                t.SaveAndReimport();imported++;
            }
            Debug.Log("165 data maps prepared: "+imported+". Check each platform override and verify actual dimensions.");
        }
    }
}
