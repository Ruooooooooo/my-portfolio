using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
namespace HarborBook.Coast
{
    public static class LaunchBasin
    {
        [MenuItem("Harbor Book/090/Create wake basin")]
        static void Build()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode||Lightmapping.isRunning)return;
            string src="Assets/HarborBookSea/";
            var grid=AssetDatabase.LoadAssetAtPath<TextAsset>(src+"088-Patch128.bytes");
            var kernel=AssetDatabase.LoadAssetAtPath<ComputeShader>(src+"090-Ripple.compute");
            var shader=Shader.Find("HarborBook/090-Wake");
            if(!grid||!kernel||!shader)
            {
                Debug.LogError("Check HarborBookSea folder, URP and shader compilation.");
                return;
            }
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var go=new GameObject("Basin");
            var material=new Material(shader);
            string file=AssetDatabase.GenerateUniqueAssetPath("Assets/Basin.mat");
            AssetDatabase.CreateAsset(material,file);
            var f=go.AddComponent<CoastMesh>();f.data=grid;f.displacement=2;
            go.GetComponent<MeshRenderer>().sharedMaterial=material;
            var driver=go.AddComponent<RippleDriver>();driver.program=kernel;driver.testBoat=true;
            var cam=new GameObject("High camera").AddComponent<Camera>();
            cam.transform.position=new Vector3(-.13f,13.25f,-5.17f);cam.transform.LookAt(Vector3.zero);
            cam.fieldOfView=63.7f;cam.nearClipPlane=.1f;cam.farClipPlane=120;
            cam.clearFlags=CameraClearFlags.SolidColor;cam.backgroundColor=new Color(.56f,.618f,.706f);
            Selection.activeGameObject=go;
            EditorSceneManager.MarkSceneDirty(scene);
            Debug.Log("Save the new scene and open it alone. Enter Play. The boat is an invisible moving source.",go);
        }
    }
}
