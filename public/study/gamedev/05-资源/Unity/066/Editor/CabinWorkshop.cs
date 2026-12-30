// Unity 2022.3 + URP 14. Place in Assets/HarborBook/Editor.
// Adds one unsaved scene. It never starts a bake or overwrites existing files.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.SceneManagement;

namespace HarborBook.Lighting
{
    public static class CabinWorkshop
    {
        [MenuItem("Harbor Book/066/Create bake cabin")]
        static void Create()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode || Lightmapping.isRunning)
            {
                Debug.LogWarning("Exit play mode and finish any current bake first.");
                return;
            }
            Shader lit = Shader.Find("Universal Render Pipeline/Lit");
            if (!lit) { Debug.LogError("URP Lit not found."); return; }
            // Use separate, uniquely named assets so the material links survive reload.
            string folder = AssetDatabase.GenerateUniqueAssetPath("Assets/HarborCabin");
            string guid = AssetDatabase.CreateFolder("Assets", System.IO.Path.GetFileName(folder));
            if (string.IsNullOrEmpty(guid)) { Debug.LogError("Could not create the material folder."); return; }
            folder = AssetDatabase.GUIDToAssetPath(guid);
            Material Paint(string key, Color color)
            {
                var m = new Material(lit);
                m.SetColor("_BaseColor", color);
                m.SetFloat("_Smoothness", .16f);
                AssetDatabase.CreateAsset(m, folder+"/"+key+".mat");
                return m;
            }
            var wall = Paint("Chalk", new Color(.74f,.74f,.74f));
            var floor = Paint("Floor", new Color(.62f,.57f,.51f));
            var warm = Paint("Red", new Color(.86f,.23f,.12f));
            var blue = Paint("Blue", new Color(.14f,.47f,.78f));
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var root = new GameObject("Cabin lighting lab");
            GameObject Mesh(string title, Vector3 pos, Vector3 scale, Material mat,
                            PrimitiveType shape = PrimitiveType.Cube, bool bake = true)
            {
                var o=GameObject.CreatePrimitive(shape);
                o.transform.SetParent(root.transform, false);
                o.name=title;
                o.transform.localPosition=pos;
                o.transform.localScale=scale;
                o.GetComponent<MeshRenderer>().sharedMaterial=mat;
                if (bake)
                {
                    GameObjectUtility.SetStaticEditorFlags(o, StaticEditorFlags.ContributeGI);
                    o.GetComponent<MeshRenderer>().receiveGI=ReceiveGI.Lightmaps;
                }
                return o;
            }
            Mesh("Deck",new Vector3(0,-.1f,0),new Vector3(6.4f,.2f,4.4f),floor);
            Mesh("Back",new Vector3(0,1.5f,2.1f),new Vector3(6.4f,3,.2f),wall);
            Mesh("Left red",new Vector3(-3.1f,1.5f,0),new Vector3(.2f,3,4),warm);
            Mesh("Right blue",new Vector3(3.1f,1.5f,0),new Vector3(.2f,3,4),blue);
            Mesh("Roof",new Vector3(0,3.1f,0),new Vector3(6.4f,.2f,4.4f),wall);
            Mesh("Partition",new Vector3(0,1.5f,.65f),new Vector3(.2f,3,2.7f),wall);
            Mesh("Parcel",new Vector3(-2.18f,.375f,.6f),new Vector3(.9f,.75f,.9f),wall);
            Mesh("Trim",new Vector3(1.52f,.025f,1.91f),new Vector3(2.8f,.05f,.16f),warm);
            Mesh("Move me",new Vector3(-1.6f,.45f,-1.31f),Vector3.one*.9f,wall,
                 PrimitiveType.Sphere,false);
            Light Lamp(string key,Vector3 p,LightType type,LightmapBakeType mode,float level)
            {
                var o = new GameObject(key);
                o.transform.SetParent(root.transform,false);
                o.transform.localPosition=p;
                var light=o.AddComponent<Light>();
                light.type=type;
                light.lightmapBakeType=mode;
                light.intensity=level;
                light.shadows=LightShadows.Soft;
                return light;
            }
            var small=Lamp("Test bulb",new Vector3(-.67f,1.6f,1.1f),
                           LightType.Point,LightmapBakeType.Baked,4f);
            small.range=4.5f;
            var sun=Lamp("Entry",new Vector3(0,4,-3),LightType.Directional,
                         LightmapBakeType.Mixed,.75f);
            sun.transform.rotation=Quaternion.Euler(27,19,0);
            var cam=new GameObject("View").AddComponent<Camera>();
            cam.transform.SetParent(root.transform,false);
            cam.transform.position=new Vector3(0,1.55f,-6.8f);
            cam.transform.LookAt(new Vector3(0,1.45f,.35f));
            cam.fieldOfView=43;
            cam.clearFlags=CameraClearFlags.SolidColor;
            cam.backgroundColor=new Color(.075f,.093f,.14f);
            Selection.activeGameObject=root;
            EditorSceneManager.MarkSceneDirty(scene);
            Debug.Log("Save this scene in "+folder+" and reopen ONLY this scene before baking.", root);
        }
    }
}
