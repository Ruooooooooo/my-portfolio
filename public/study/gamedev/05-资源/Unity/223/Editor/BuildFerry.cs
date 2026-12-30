using UnityEngine;
using UnityEditor;
using UnityEngine.Playables;
using UnityEngine.Timeline;
using UnityEngine.Rendering;
using UnityEngine.SceneManagement;
using UnityEditor.SceneManagement;
namespace Ferry.Book223.EditorTools {
  public static class BuildFerry {
    static GameObject Child(string label,Transform parent){
      var go=new GameObject(label);go.transform.SetParent(parent,false);return go;
    }
    static Mesh MeshFor(Reel.Geom part){
      int n=part.xyz.Length/3;
      var v=new Vector3[n];var colors=new Color32[n];var tri=new int[n];
      for(int i=0;i<n;i++){
        int j=3*i;v[i]=new Vector3(part.xyz[j],part.xyz[j+1],-part.xyz[j+2]);
        uint p=part.paint[i/3];
        colors[i]=new Color32((byte)(p>>16),(byte)(p>>8),(byte)p,(byte)(p>>24));
        tri[i]=i%3==0?i:i%3==1?i+1:i-1;
      }
      var mesh=new Mesh{name=part.name,indexFormat=IndexFormat.UInt32};
      mesh.vertices=v;mesh.colors32=colors;mesh.triangles=tri;
      mesh.RecalculateNormals();mesh.RecalculateBounds();return mesh;
    }
    [MenuItem("Tools/Ferry 223/Create shot from selected bytes")]
    public static void Build() {
      var src=Selection.activeObject as TextAsset;
      if(!src||!AssetDatabase.GetAssetPath(src).EndsWith(".bytes")){
        Debug.LogError("Select a Show.bytes asset");return;
      }
      var shader=Shader.Find("HarborBook/223Ferry");
      if(!shader){Debug.LogError("Import 223Ferry.shader in a URP project first.");return;}
      Reel d=Reel.Read(src.bytes);
      string uid=AssetDatabase.CreateFolder("Assets",System.IO.Path.GetFileName(AssetDatabase.GenerateUniqueAssetPath("Assets/Ferry223")));
      string folder=AssetDatabase.GUIDToAssetPath(uid)+"/";
      if(folder=="/")throw new System.IO.IOException("Cannot create output folder");
      var material=new Material(shader);AssetDatabase.CreateAsset(material,folder+"Stage.mat");
      var a=ScriptableObject.CreateInstance<TimelineAsset>();
      AssetDatabase.CreateAsset(a,folder+"Take.playable");
      a.editorSettings.frameRate=24.0;
      var tk=a.CreateTrack<FerryTrack>(null,"Cuts and framing");
      foreach(var q in d.cuts){
        var c=tk.CreateClip<FerryClip>();
        ((FerryClip)c.asset).shotId=q.id;
        c.displayName=q.id+"   cam "+q.camera;c.start=q.start/24.0;c.duration=(q.end-q.start)/24.0;
        EditorUtility.SetDirty(c.asset);
      }
      var was=SceneManager.GetActiveScene();
      var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
      SceneManager.SetActiveScene(scene);
      try {
        var root=new GameObject("Ferry223");
        var stage=root.AddComponent<FerryStage>();
        stage.source=src;stage.shot=Child("Shot camera",root.transform).AddComponent<Camera>();
        stage.shot.nearClipPlane=.05f;stage.shot.farClipPlane=100;
        stage.shot.clearFlags=CameraClearFlags.SolidColor;
        stage.joints=new Transform[d.parts.Length];
        stage.targets=new MeshRenderer[d.parts.Length];
        for(int i=0;i<d.parts.Length;i++){
          var q=d.parts[i];var go=Child(q.name,root.transform);
          Mesh mesh=MeshFor(q);AssetDatabase.CreateAsset(mesh,folder+"Part"+i+".asset");
          go.AddComponent<MeshFilter>().sharedMesh=mesh;
          stage.targets[i]=go.AddComponent<MeshRenderer>();stage.targets[i].sharedMaterial=material;
          stage.joints[i]=go.transform;
        }
        var director=stage.director=root.AddComponent<PlayableDirector>();
        director.playOnAwake=false;director.timeUpdateMode=DirectorUpdateMode.Manual;
        director.extrapolationMode=DirectorWrapMode.Hold;
        director.playableAsset=a;director.SetGenericBinding(tk,stage);
        stage.Display(0,Vector3.zero,0,"initial");
        EditorUtility.SetDirty(a);EditorUtility.SetDirty(tk);
        AssetDatabase.SaveAssets();
        if(!EditorSceneManager.SaveScene(scene,folder+"Ferry.unity"))throw new System.IO.IOException("Cannot save new scene");
        Debug.Log("Open this scene alone to play: "+folder+"Ferry.unity");
      } finally {
        SceneManager.SetActiveScene(was);
        EditorSceneManager.CloseScene(scene,true);
      }
      Selection.activeObject=AssetDatabase.LoadAssetAtPath<SceneAsset>(folder+"Ferry.unity");
    }
  }
}
