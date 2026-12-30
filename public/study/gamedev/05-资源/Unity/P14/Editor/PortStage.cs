// Editor/PortStage.cs. Create a new additive scene and new assets only.
// This menu does not change Graphics or Quality settings.
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.Rendering;

namespace HarborBook.Port
{
    public static class PortStage
    {
        [MenuItem("Harbor Book/P14/Create training pier")]
        static void Create()
        {
            Shader shader=Shader.Find("HarborBook/Port");
            if(!shader){Debug.LogError("Missing HarborBook/Port shader.");return;}
            var id=AssetDatabase.CreateFolder("Assets","PortRun");
            var dir=AssetDatabase.GUIDToAssetPath(id);
            if(string.IsNullOrEmpty(dir))return;
            var asset=ScriptableObject.CreateInstance<PortPipelineAsset>();
            AssetDatabase.CreateAsset(asset,dir+"/PortPipeline.asset");
            var previous=SceneManager.GetActiveScene();
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            try
            {
                var camera=new GameObject("P14 Camera").AddComponent<Camera>();
                camera.transform.position=new Vector3(0,1.4f,-7);
                camera.orthographic=true;camera.orthographicSize=2.7f;
                camera.allowHDR=false;camera.allowMSAA=false;
                Material Tint(string name,Color color,bool glass=false)
                {
                    var mat=new Material(shader){name=name};
                    mat.SetColor("_Paint",color);
                    mat.SetFloat("_Write",glass?0:1);
                    mat.SetFloat("_Src",glass?(int)BlendMode.SrcAlpha:(int)BlendMode.One);
                    mat.SetFloat("_Dst",glass?(int)BlendMode.OneMinusSrcAlpha:(int)BlendMode.Zero);
                    mat.renderQueue=glass?3000:2000;
                    AssetDatabase.CreateAsset(mat,dir+"/"+name+".mat");
                    return mat;
                }
                var jade=Tint("Jade",new Color(.046f,.47f,.44f,1));
                var ink=Tint("Ink",new Color(.069f,.1f,.17f,1));
                var gold=Tint("Light",new Color(1,.72f,.32f,1));
                var red=Tint("Cinnabar",new Color(.92f,.21f,.08f,1));
                var bluePane=Tint("Pane far",new Color(.07f,.48f,.98f,.5f),true);
                var amberPane=Tint("Pane near",new Color(1,.33f,.06f,.5f),true);
                void Put(string title,Material m,Vector3 p,Vector3 s,PrimitiveType type=PrimitiveType.Cube)
                {
                    var go=GameObject.CreatePrimitive(type);go.name=title;
                    go.transform.position=p;go.transform.localScale=s;
                    go.GetComponent<Renderer>().sharedMaterial=m;
                }
                Put("Jetty",jade,new Vector3(0,-.2f,1),new Vector3(7,.3f,1));
                Put("Roof",red,new Vector3(-1,2.74f,1),new Vector3(3,.24f,.75f));
                for(int i=0;i<2;i++)
                    Put("Post "+i,ink,new Vector3(-2+i*2.08f,1.2f,1),new Vector3(.2f,3,.35f));
                Put("Moon",gold,new Vector3(2.16f,2.43f,2),Vector3.one*1.41f,PrimitiveType.Sphere);
                Put("Lantern",gold,new Vector3(-.935f,1.77f,.9f),new Vector3(.9f,1.16f,.9f),PrimitiveType.Sphere);
                Put("Far blue",bluePane,new Vector3(-.14f,1.15f,-.5f),new Vector3(2.65f,1.8f,.02f),PrimitiveType.Quad);
                Put("Near red",amberPane,new Vector3(.65f,1.48f,-1.5f),new Vector3(2.47f,1.66f,.02f),PrimitiveType.Quad);
                EditorSceneManager.MarkSceneDirty(scene);
                Selection.activeObject=asset;
                Debug.Log("P14 additive scene created. Save separately, select "+dir+"/PortPipeline.asset in test project settings.");
            }
            finally
            {
                if(previous.IsValid() && previous.isLoaded) SceneManager.SetActiveScene(previous);
                AssetDatabase.SaveAssets();
            }
        }
    }
}
