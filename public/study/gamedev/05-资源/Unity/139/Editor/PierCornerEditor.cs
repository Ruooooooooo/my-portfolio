using System.Collections.Generic;
using UnityEngine;
using UnityEditor;
using UnityEngine.UIElements;
using UnityEditor.SceneManagement;
namespace Tide.Pier139 {
 [CustomEditor(typeof(PierCorner))]
 public sealed class PierCornerEditor:Editor {
    static readonly Color tag=new Color(.12f,.84f,.73f,.95f);
    public override void OnInspectorGUI(){
        serializedObject.Update();
        EditorGUILayout.PropertyField(serializedObject.FindProperty("runMM"),new GUIContent("直段 / mm"));
        EditorGUILayout.PropertyField(serializedObject.FindProperty("turnMM"),new GUIContent("折段 / mm"));
        EditorGUILayout.PropertyField(serializedObject.FindProperty("pitchMM"),new GUIContent("最大柱距 / mm"));
        if(serializedObject.ApplyModifiedProperties())SceneView.RepaintAll();
        var q=(PierCorner)target;
        string why=q.Issue();
        if(why.Length>0){EditorGUILayout.HelpBox(why,MessageType.Error);return;}
        int n=RailPlan.Spans(q.runMM,q.pitchMM)+RailPlan.Spans(q.turnMM,q.pitchMM);
        EditorGUILayout.HelpBox($"{n} 跨 · {n+1} 柱 · {(3*n+1)*12} 三角（封闭盒预估）",MessageType.Info);
        if(EditorUtility.IsPersistent(q)||EditorApplication.isPlayingOrWillChangePlaymode
           ||PrefabStageUtility.GetCurrentPrefabStage()!=null||EditorSceneManager.IsPreviewSceneObject(q.gameObject)){
            EditorGUILayout.HelpBox("请在主场景编辑状态创建快照。",MessageType.Info);return;
        }
        if(GUILayout.Button("在场景根目录生成独立白盒快照"))Snapshot(q);
        EditorGUILayout.HelpBox("每次都新建一组。不联动、不带碰撞。Ctrl+Z 可撤销整组。",MessageType.None);
    }
    public void OnSceneGUI(){
        var q=(PierCorner)target;if(q.Issue().Length!=0||EditorUtility.IsPersistent(q)
            ||EditorApplication.isPlayingOrWillChangePlaymode)return;
        var t=q.transform;
        var ex=Vector3.right;var ez=Vector3.forward;
        using(new Handles.DrawingScope(tag,t.localToWorldMatrix)){
            foreach(var part in RailPlan.Make(q.runMM,q.turnMM,q.pitchMM)){
                Vector3 c=V(part.x,part.y,part.z),s=V(part.w,part.h,part.d);
                Handles.DrawWireCube(c,s);
            }
            Vector3 a=ex*(q.runMM*.001f),end=a+ez*(q.turnMM*.001f);
            Handles.Label(a+Vector3.up*1.22f,"X  "+q.runMM+" mm");
            int x=Slide(a,ex,q.runMM);
            int z=q.turnMM;
            if(q.turnMM!=0){
                Handles.Label(end+Vector3.up*1.22f,"Z  "+q.turnMM+" mm");
                z=Slide(end,ez,q.turnMM);
            }
            if(x==q.runMM&&z==q.turnMM)return;
            Undo.RecordObject(q,"调整渡口折栏");
            q.runMM=x;q.turnMM=z;
            if(PrefabUtility.IsPartOfPrefabInstance(q))PrefabUtility.RecordPrefabInstancePropertyModifications(q);
            EditorUtility.SetDirty(q);Repaint();
        }
    }
    static int Slide(Vector3 p,Vector3 axis,int mm){
        EditorGUI.BeginChangeCheck();
        var v=Handles.Slider(p,axis,.15f*HandleUtility.GetHandleSize(p),Handles.ArrowHandleCap,0);
        if(!EditorGUI.EndChangeCheck())return mm;
        return Mathf.Clamp(Mathf.RoundToInt(Vector3.Dot(v,axis)*100)*10,400,24000);
    }
    static Vector3 V(double x,double y,double z)=>new Vector3((float)x,(float)y,(float)z)*.001f;
    static void Snapshot(PierCorner q){
        if(!q.gameObject.scene.isLoaded||q.Issue().Length>0)return;
        var parts=RailPlan.Make(q.runMM,q.turnMM,q.pitchMM);
        if(parts.Count>100&&!EditorUtility.DisplayDialog("大量练习对象","将新建 "+parts.Count+" 个独立盒子。","生成一次","取消"))return;
        Undo.IncrementCurrentGroup();int group=Undo.GetCurrentGroup();
        const string label="生成渡口折栏白盒";
        Undo.SetCurrentGroupName(label);
        try{
            var t=q.transform;
            var root=new GameObject("Rail_"+q.runMM+"_"+q.turnMM+"_Snapshot");
            Undo.RegisterCreatedObjectUndo(root,label);
            if(root.scene!=q.gameObject.scene)Undo.MoveGameObjectToScene(root,q.gameObject.scene,label);
            // World-rooted snapshot avoids editing children of a Prefab instance.
            Undo.RecordObject(root.transform,label);
            root.transform.SetPositionAndRotation(t.position,t.rotation);
            foreach(var part in parts){
                var go=GameObject.CreatePrimitive(PrimitiveType.Cube);
                go.name=part.id;
                Undo.RegisterCreatedObjectUndo(go,label);
                if(go.scene!=root.scene)Undo.MoveGameObjectToScene(go,root.scene,label);
                Undo.SetTransformParent(go.transform,root.transform,label);
                Undo.RecordObject(go.transform,label);
                go.transform.localPosition=V(part.x,part.y,part.z);
                go.transform.localRotation=Quaternion.identity;
                go.transform.localScale=V(part.w,part.h,part.d);
                var box=go.GetComponent<Collider>();if(box)Undo.DestroyObjectImmediate(box);
            }
            Undo.CollapseUndoOperations(group);EditorSceneManager.MarkSceneDirty(root.scene);
            EditorGUIUtility.PingObject(root);
        }catch{Undo.RevertAllDownToGroup(group);throw;}
    }
 }
 public sealed class PierReviewWindow:EditorWindow {
    Label state;VisualElement list;
    [MenuItem("Tools/Tide Pier/Review Rails")]
    static void ShowBook()=>GetWindow<PierReviewWindow>("渡口折栏");
    void OnEnable(){Undo.undoRedoPerformed+=Refresh;Selection.selectionChanged+=Refresh;}
    void OnDisable(){Undo.undoRedoPerformed-=Refresh;Selection.selectionChanged-=Refresh;}
    public void CreateGUI(){
        var root=rootVisualElement;root.Clear();
        root.Add(new Button(Refresh){text="重新检查已加载场景"});
        state=new Label();root.Add(state);list=new ScrollView();root.Add(list);Refresh();
    }
    void Refresh(){
        if(list==null||state==null)return;
        list.Clear();int n=0,bad=0;
        if(PrefabStageUtility.GetCurrentPrefabStage()!=null){state.text="离开预制体模式后检查";return;}
        foreach(var q in Object.FindObjectsOfType<PierCorner>(true)){
            if(!q||EditorUtility.IsPersistent(q)||!q.gameObject.scene.isLoaded||EditorSceneManager.IsPreviewSceneObject(q.gameObject))continue;
            n++;var issue=q.Issue();if(issue.Length>0)bad++;
            string brief=issue.Length>0?issue:q.runMM+" + "+q.turnMM+" mm";
            list.Add(new Button(()=>{if(q){Selection.activeGameObject=q.gameObject;EditorGUIUtility.PingObject(q);}})
                {text=q.gameObject.scene.name+" / "+q.name+" · "+brief});
        }
        state.text=$"总数 {n} · 需处理 {bad}　修改参数后点上方重新检查";
    }
 }
}
