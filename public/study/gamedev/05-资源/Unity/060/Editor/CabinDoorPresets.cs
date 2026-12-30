#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;
using System.IO;

public static class CabinDoorPresets
{
    const string ShaderID = "HarborBook/060-DoorLayers";
    static readonly string[] Slots = {"_Paint","_VectorMap","_Packed"};
    static readonly string[] Keys = {"_Weather","_Use","_Wet","_Debug"};
    static bool Audit(Material m)
    {
        if (!m || !m.shader || m.shader.name != ShaderID)
        {
            Debug.LogWarning("Select the 060 material.");
            return false;
        }
        bool ok=true;
        int size=0;
        foreach(string slot in Slots)
        {
            var tex=m.GetTexture(slot) as Texture2D;
            string path=tex?AssetDatabase.GetAssetPath(tex):"";
            var im=tex ? AssetImporter.GetAtPath(path) as TextureImporter : null;
            if (!tex || im==null || im.textureType!=TextureImporterType.Default ||
                im.sRGBTexture!=(slot=="_Paint") ||
                (slot=="_Packed" && (im.alphaIsTransparency ||
                im.alphaSource!=TextureImporterAlphaSource.FromInput ||
                !im.DoesSourceTextureHaveAlpha())) ||
                tex.width!=tex.height || (size>0 && size!=tex.width))
            {
                ok=false;
                Debug.LogWarning(slot+" check import, size and source: "+path,m);
            }
            if(tex) size=tex.width;
        }
        foreach(string key in Keys)
        {
            float x=m.GetFloat(key);
            if(!float.IsNaN(x) && x>=0 && x<=(key=="_Debug"?5f:1f)) continue;
            Debug.LogWarning(key+" out of range",m);
            ok=false;
        }
        if(m.GetFloat("_Debug")!=0)
        {
            Debug.LogWarning("Return Debug to 0 before making assets.",m);
            ok=false;
        }
        if(ok) Debug.Log("Basic 060 checks passed. Inspect the four mask channels.",m);
        return ok;
    }

    [MenuItem("Tools/Harbor Book/Audit door material")]
    static void Inspect() => Audit(Selection.activeObject as Material);

    [MenuItem("Tools/Harbor Book/Make four door copies")]
    static void MakeCopies()
    {
        var src=Selection.activeObject as Material;
        if(!Audit(src)) return;
        var path=AssetDatabase.GetAssetPath(src);
        if(!path.StartsWith("Assets/") || Path.GetExtension(path)!=".mat")
        {
            Debug.LogWarning("Use an editable .mat under Assets.");
            return;
        }
        var dir=Path.GetDirectoryName(path).Replace('\\','/');
        var modes=new[]{
            ("New",0f,0f,0f), ("Used",.78f,1f,0f),
            ("Locked",.78f,0f,0f), ("Rain",.78f,1f,.93f)
        };
        foreach(var (label,weather,use,wet) in modes)
        {
            var m=new Material(src);
            m.SetFloat("_Weather",weather);
            m.SetFloat("_Use",use);
            m.SetFloat("_Wet",wet);
            string target=AssetDatabase.GenerateUniqueAssetPath(dir+"/M_Door_"+label+".mat");
            AssetDatabase.CreateAsset(m,target);
            AssetDatabase.SaveAssetIfDirty(m);
            Debug.Log("Created "+target,m);
        }

    }
}
#endif
