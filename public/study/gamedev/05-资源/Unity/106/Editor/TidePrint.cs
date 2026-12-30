// Demo only. Creates a new unsaved additive scene and new materials in a unique folder.
// It deliberately refuses to modify import settings on existing textures.
// In-memory data textures are copied from PNG bytes and saved as NEW .asset files.
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.Rendering;
using System.IO;

namespace HarborBook.Studio
{
    public static class TidePrint
    {
        const string Root="Assets/HarborBookPrint/";
        [MenuItem("Harbor Book/106/Create print proofs")]
        static void Build()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode || Lightmapping.isRunning)return;
            var sh=Shader.Find("HarborBook/106-Tide");
            if(!sh||!sh.isSupported || QualitySettings.activeColorSpace!=ColorSpace.Linear)
            {Debug.LogError("Require linear URP and HarborBook/106-Tide shader");return;}
            var sheets=new[]{
                ("Harbor","095-0","095-1",0,0f,768),
                ("Keeper","082-2","106-Mask",1,.14f,560),
                ("Beacon","098-0","098-3",2,0f,640),
                ("Evening","095-6","095-7",0,.5f,768),
                ("Turned","098-4","098-7",2,0f,640)
            };
            foreach(var item in sheets)
                foreach(var key in new[]{item.Item2,item.Item3})
                    if(!File.Exists(Root+key+".png")){Debug.LogError("Missing "+key);return;}
            string dir=AssetDatabase.GenerateUniqueAssetPath("Assets/TideProofs");
            string guid=AssetDatabase.CreateFolder("Assets",Path.GetFileName(dir));
            if(string.IsNullOrEmpty(guid))return;
            dir=AssetDatabase.GUIDToAssetPath(guid);
            Texture2D Grab(string key,bool linear,FilterMode mode)
            {
                Texture2D tex=new Texture2D(2,2,TextureFormat.RGBA32,false,linear);
                if(!ImageConversion.LoadImage(tex,File.ReadAllBytes(Root+key+".png"),false))
                    throw new IOException("Could not load "+key);
                tex.name=key;tex.wrapMode=TextureWrapMode.Clamp;tex.filterMode=mode;
                AssetDatabase.CreateAsset(tex,dir+"/"+key+".asset");
                return tex;
            }
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var camera=new GameObject("Proof camera").AddComponent<Camera>();
            camera.transform.position=new Vector3(0,0,-2);
            camera.orthographic=true;camera.orthographicSize=.5f;camera.nearClipPlane=.05f;
            camera.farClipPlane=8;camera.clearFlags=CameraClearFlags.SolidColor;
            camera.backgroundColor=Color.black;
            var proof=GameObject.CreatePrimitive(PrimitiveType.Quad);
            proof.name="106 Print proof";
            var screen=proof.GetComponent<Renderer>();
            foreach(var (label,key,mask,mode,ev,side) in sheets)
            {
                var plate=Grab(key,false,FilterMode.Bilinear);
                var signal=Grab(mask,true,FilterMode.Point);
                if(plate.width!=side || plate.height!=side ||
                    signal.width!=side || signal.height!=side)
                    throw new IOException(label+" has unexpected dimensions");
                var copy=new Material(sh);
                copy.SetTexture("_Plate",plate);
                copy.SetTexture("_Signal",signal);
                copy.SetFloat("_Kind",mode);
                copy.SetFloat("_Side",side);
                copy.SetFloat("_Exposure",ev);
                AssetDatabase.CreateAsset(copy,dir+"/"+label+".mat");
                if(mode==1)screen.sharedMaterial=copy;
            }
            Selection.activeGameObject=proof;
            EditorSceneManager.MarkSceneDirty(scene);
            Debug.Log("Save this scene, open alone, Game aspect 1:1. Swap materials from "+dir,proof);
        }
    }
}
