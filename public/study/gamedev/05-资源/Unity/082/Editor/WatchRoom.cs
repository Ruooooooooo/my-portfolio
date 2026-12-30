// Demo only. Creates a new unsaved additive scene and new materials in a unique folder.
// It deliberately refuses to modify import settings on existing textures.
// In-memory data textures are copied from PNG bytes and saved as NEW .asset files.
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.Rendering;
using System.IO;

namespace HarborBook.Character
{
    public static class WatchRoom
    {
        const string Root="Assets/HarborBook07/";
        [MenuItem("Harbor Book/082/Create portrait room")]
        static void Build()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode || Lightmapping.isRunning)return;
            var mesh=AssetDatabase.LoadAssetAtPath<TextAsset>(Root+"Keeper.bytes");
            Shader watch=Shader.Find("HarborBook/082-Watch"),edge=Shader.Find("HarborBook/081-Shell"),
                   bg=Shader.Find("HarborBook/082-Backdrop");
            if(!mesh||!watch||!edge||!bg)
            {
                Debug.LogError("Check Assets/HarborBook07, URP and compiler messages.");
                return;
            }
            foreach(string file in new[]{"078-0.png","079-Switch.png","080-0.png","061-0.png"})
                if(!File.Exists(Root+file)){Debug.LogError("Missing "+file);return;}
            string dir=AssetDatabase.GenerateUniqueAssetPath("Assets/KeeperRoom");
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
            var face=new Material(watch);
            face.SetTexture("_Ramp",Grab("078-0",true,FilterMode.Bilinear));
            face.SetTexture("_Switch",Grab("079-Switch",true,FilterMode.Bilinear));
            face.SetTexture("_HairDepth",Grab("080-0",true,FilterMode.Point));
            face.SetFloat("_Sun",-50f);face.SetFloat("_Height",38f);
            var lines=new Material(edge);
            var room=new Material(bg);
            room.SetTexture("_Plate",Grab("061-0",false,FilterMode.Bilinear));
            AssetDatabase.CreateAsset(face,dir+"/Portrait.mat");
            AssetDatabase.CreateAsset(lines,dir+"/Lines.mat");
            AssetDatabase.CreateAsset(room,dir+"/Room.mat");
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var camera=new GameObject("Portrait camera").AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(new Vector3(0,0,1.4f),Quaternion.Euler(0,180,0));
            camera.orthographic=true;camera.orthographicSize=.285f;camera.nearClipPlane=.05f;
            camera.farClipPlane=8;camera.clearFlags=CameraClearFlags.SolidColor;
            camera.backgroundColor=new Color(.056f,.036f,.028f);
            var back=GameObject.CreatePrimitive(PrimitiveType.Quad);
            back.name="Cabin plate";back.transform.localScale=Vector3.one*.572f;
            back.transform.SetPositionAndRotation(new Vector3(0,0,-.5f),Quaternion.Euler(0,180,0));
            back.GetComponent<Renderer>().sharedMaterial=room;
            var player=new GameObject("Harbour keeper");
            player.transform.SetPositionAndRotation(new Vector3(-.09f,-.074f,0),Quaternion.Euler(0,-18,0));
            player.AddComponent<MakeKeeper>().data=mesh;
            player.GetComponent<MeshRenderer>().sharedMaterial=face;
            player.GetComponent<MeshRenderer>().shadowCastingMode=ShadowCastingMode.Off;
            player.AddComponent<KeeperOutline>().shell=lines;
            player.AddComponent<KeeperControl>().measuringCamera=camera;
            Selection.activeGameObject=player;
            EditorSceneManager.MarkSceneDirty(scene);
            Debug.Log("Save the new scene in "+dir+". Open it alone and play at 1:1.",player);
        }
    }
}
