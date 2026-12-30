using System;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEngine;
namespace Tide.Pier140 {
 public sealed class PierImporter:AssetPostprocessor {
    const string Prefix="Assets/PierIncoming/Textures/";
    // Does not create files, refresh or call SaveAndReimport in this callback.
    public override uint GetVersion()=>1;
    void OnPreprocessTexture(){
        if(!(assetImporter is TextureImporter t))return;
        string role=Role(assetPath);
        if(role==null)return;
        var kind=role=="Normal"?TextureImporterType.NormalMap:TextureImporterType.Default;
        if(t.textureType!=kind)t.textureType=kind;
        bool srgb=role=="BaseColor";
        if(t.sRGBTexture!=srgb)t.sRGBTexture=srgb;
    }
    static string Role(string p){
        if(!p.StartsWith(Prefix,StringComparison.Ordinal)||!p.EndsWith(".png",StringComparison.Ordinal))return null;
        string name=Path.GetFileNameWithoutExtension(p);
        if(!name.StartsWith("T_Ticket_Emblem_",StringComparison.Ordinal))return null;
        foreach(string role in new[]{"BaseColor","Normal","ORM"})
            if(name=="T_Ticket_Emblem_"+role)return role;
        return null;
    }
    [MenuItem("Tools/Tide Pier/Inspect selected dependencies")]
    static void Report(){
        var selected=Selection.objects.Select(AssetDatabase.GetAssetPath)
            .Where(s=>!string.IsNullOrEmpty(s)&&!AssetDatabase.IsValidFolder(s))
            .Distinct().OrderBy(s=>s,StringComparer.Ordinal).ToArray();
        if(selected.Length==0){Debug.LogWarning("Select a project material or asset");return;}
        foreach(var root in selected){
            var deps=AssetDatabase.GetDependencies(root,true);
            foreach(var dep in deps.Distinct().OrderBy(s=>s,StringComparer.Ordinal)){
                var role=Role(dep);
                string line=root+" -> "+dep;
                if(role==null){Debug.Log(line);continue;}
                var imp=AssetImporter.GetAtPath(dep) as TextureImporter;
                var want=role=="Normal"?TextureImporterType.NormalMap:TextureImporterType.Default;
                if(imp==null||imp.textureType!=want||imp.sRGBTexture!=(role=="BaseColor"))
                    Debug.LogWarning(line+" [check role "+role+"]");
                else Debug.Log(line+" ["+role+" import ok]");
            }
        }
    }
 }
}
