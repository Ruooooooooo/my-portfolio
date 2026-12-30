using UnityEngine;
using UnityEditor;
using UnityEngine.SceneManagement;
namespace HarborBook.Lighting
{
    public static class CabinProbes
    {
        [MenuItem("Harbor Book/067/Add cabin probes")]
        static void Build()
        {
            var s=SceneManager.GetActiveScene();
            if(!s.isLoaded || Application.isPlaying || Lightmapping.isRunning)return;
            foreach(var item in s.GetRootGameObjects())
            {
                if(item.name!="Cabin lighting lab")continue;
                if(item.transform.Find("Starter probes"))return;
                var g=new GameObject("Starter probes");
                Undo.RegisterCreatedObjectUndo(g,"Create starter probes");
                g.transform.SetParent(item.transform,false);
                var group=Undo.AddComponent<LightProbeGroup>(g);
                var p=new System.Collections.Generic.List<Vector3>();
                foreach(float z in new[]{-1.77f,-.88f,.03f,1.67f})
                foreach(float x in new[]{-2.68f,-1.45f,-.34f,.34f,1.45f,2.68f})
                foreach(float y in new[]{.23f,1.24f,2.68f})
                {
                    if(x < -1.7f && y<.9f && z>.14f && z<1.06f) continue;
                    p.Add(new Vector3(x,y,z));
                }
                group.probePositions=p.ToArray();
                EditorUtility.SetDirty(group);
                Selection.activeGameObject=g;
                return;
            }
            Debug.LogWarning("Open the saved 066 scene with its original root.");
        }
    }
}
