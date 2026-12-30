using UnityEngine;
using UnityEditor;
namespace Book.OldQuay.Ch187
{
    static class CreateGap
    {
        [MenuItem("Game Book/187 Create Gap")]
        static void Create()
        {
            var root=new GameObject("187_Gap");
            Undo.RegisterCreatedObjectUndo(root,"Create quay gap");
            var survey=Undo.AddComponent<GapSurvey>(root);
            Transform Cube(string name,Vector3 center,Vector3 size)
            {
                var o=GameObject.CreatePrimitive(PrimitiveType.Cube);
                Undo.RegisterCreatedObjectUndo(o,"Create "+name);
                Undo.SetTransformParent(o.transform,root.transform,"Connect");
                o.name=name;
                o.transform.localPosition=center;
                o.transform.localScale=size;
                return o.transform;
            }
            survey.startPad=Cube("Origin",new Vector3(-2f,-.2f,0),new Vector3(4,.4f,1.8f));
            survey.endPad=Cube("Landing",new Vector3(2.7f,-.04f,0),new Vector3(1.8f,.4f,1.8f));
            Cube("Overhead",new Vector3(.9f,3f,0),new Vector3(.24f,.6f,2.4f));
            EditorUtility.SetDirty(survey);
            Selection.activeGameObject=root;
            SceneView.lastActiveSceneView?.FrameSelected();
        }
    }
}
