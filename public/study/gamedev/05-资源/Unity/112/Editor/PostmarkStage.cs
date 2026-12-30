// Independent test fixture, editor only. Leaves all project and renderer settings alone.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.SceneManagement;
using System.IO;

namespace HarborBook.Pipeline
{
    public static class PostmarkStage
    {
        [MenuItem("Harbor Book/112/Create night card")]
        static void Build()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode||Lightmapping.isRunning) return;
            const string path="Assets/HarborBookPostmark/108-14.png";
            var unlit=Shader.Find("Universal Render Pipeline/Unlit");
            if(!File.Exists(path)||!unlit||!(GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset))
            { Debug.LogError("Use a URP project and copy the complete HarborBookPostmark folder."); return; }
            var plate=new Texture2D(2,2,TextureFormat.RGBA32,false,false);
            if(!ImageConversion.LoadImage(plate,File.ReadAllBytes(path)) || plate.width!=480 || plate.height!=270)
            { Object.DestroyImmediate(plate); Debug.LogError("Expected 480x270 card.");return; }
            plate.filterMode=FilterMode.Point;
            plate.wrapMode=TextureWrapMode.Clamp;
            var dir=AssetDatabase.GenerateUniqueAssetPath("Assets/PostmarkCard");
            var guid=AssetDatabase.CreateFolder("Assets",Path.GetFileName(dir));
            if(string.IsNullOrEmpty(guid)) {Object.DestroyImmediate(plate);return;}
            dir=AssetDatabase.GUIDToAssetPath(guid);
            var mat=new Material(unlit);
            mat.SetColor("_BaseColor",Color.white);
            mat.SetTexture("_BaseMap",plate);
            AssetDatabase.CreateAsset(plate,dir+"/Night.asset");
            AssetDatabase.CreateAsset(mat,dir+"/TestCard.mat");
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var cam=new GameObject("Postmark Game camera").AddComponent<Camera>();
            cam.orthographic=true;cam.orthographicSize=.5f;cam.nearClipPlane=.01f;
            cam.farClipPlane=5;cam.transform.position=new Vector3(0,0,-2);
            cam.backgroundColor=new Color(.15f,0,.1f);cam.clearFlags=CameraClearFlags.SolidColor;
            cam.allowMSAA=false;cam.allowHDR=false;
            var additional=cam.GetUniversalAdditionalCameraData();
            additional.renderPostProcessing=false;
            additional.antialiasing=AntialiasingMode.None;
            var go=GameObject.CreatePrimitive(PrimitiveType.Quad);
            go.name="Night source";
            go.transform.localScale=new Vector3(16f/9f,1,1);
            go.GetComponent<Renderer>().sharedMaterial=mat;
            Selection.activeGameObject=cam.gameObject;
            EditorSceneManager.MarkSceneDirty(scene);
            Debug.Log("Save the new scene in "+dir+", open it alone and use 480x270. Add Postmark Feature to its Universal Renderer.",cam);
        }
    }
}
