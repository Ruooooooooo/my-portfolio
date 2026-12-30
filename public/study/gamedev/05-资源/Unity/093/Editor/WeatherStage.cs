// Demo only. Creates a new unsaved additive scene and new materials in a unique folder.
// It deliberately refuses to modify import settings on existing textures.
// In-memory data textures are copied from PNG bytes and saved as NEW .asset files.
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.Rendering;
using System.IO;

namespace HarborBook.Coast
{
    public static class WeatherStage
    {
        const string Root="Assets/HarborBookAir/";
        [MenuItem("Harbor Book/094/Create weather stage")]
        static void Build()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode || Lightmapping.isRunning)return;
            var sky=Shader.Find("HarborBook/093-Harbor");
            var lens=Shader.Find("HarborBook/094-Lens");
            if(!sky||!lens){Debug.LogError("Missing Harbor Book 093, 094 or URP.");return;}
            foreach(string file in new[]{"091-LUT.png","092-Volume.png","093-0.png","094-Z.png"})
                if(!File.Exists(Root+file)){Debug.LogError("Missing "+file);return;}
            string dir=AssetDatabase.GenerateUniqueAssetPath("Assets/WeatherStage");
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
            var weather=new Material(sky);
            weather.SetTexture("_Column",Grab("091-LUT",true,FilterMode.Bilinear));
            weather.SetTexture("_Volume",Grab("092-Volume",true,FilterMode.Bilinear));
            var still=new Material(lens);
            still.SetTexture("_Scene",Grab("093-0",false,FilterMode.Bilinear));
            still.SetTexture("_Range",Grab("094-Z",true,FilterMode.Point));
            AssetDatabase.CreateAsset(weather,dir+"/Weather.mat");
            AssetDatabase.CreateAsset(still,dir+"/Focus.mat");
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var camera=new GameObject("Weather camera").AddComponent<Camera>();
            camera.transform.position=new Vector3(0,0,-2);
            camera.orthographic=true;camera.orthographicSize=.5f;camera.nearClipPlane=.05f;
            camera.farClipPlane=8;camera.clearFlags=CameraClearFlags.SolidColor;
            camera.backgroundColor=Color.black;
            var live=GameObject.CreatePrimitive(PrimitiveType.Quad);
            live.name="093 Live weather";live.GetComponent<Renderer>().sharedMaterial=weather;
            live.AddComponent<WeatherScrub>();
            var plate=GameObject.CreatePrimitive(PrimitiveType.Quad);
            plate.name="094 Static focus";plate.GetComponent<Renderer>().sharedMaterial=still;
            plate.SetActive(false);
            Selection.activeGameObject=live;
            EditorSceneManager.MarkSceneDirty(scene);
            Debug.Log("Save the new scene in "+dir+". Open it alone. Enable only one quad. Game aspect 1:1.",live);
        }
    }
}
