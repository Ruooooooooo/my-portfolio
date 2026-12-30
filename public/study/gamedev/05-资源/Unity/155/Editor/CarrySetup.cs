using UnityEngine;
using UnityEditor;
using UnityEditor.Animations;
using System;

namespace Tide.Book155.EditorTools
{
    public sealed class CarrySetup : EditorWindow
    {
        AnimationClip idle, slow, walk, brisk, hold;
        AvatarMask mask;

        [MenuItem("Tools/Tide/155 Carry Controller")]
        static void Open() { GetWindow<CarrySetup>("155 Carry"); }
        static AnimationClip Pick(string label, AnimationClip value)
        {
            return (AnimationClip)EditorGUILayout.ObjectField(label, value, typeof(AnimationClip), false);
        }
        void OnGUI()
        {
            EditorGUILayout.HelpBox("Forward +Z, paired foot phases. Upper-body mask excludes root and legs.", MessageType.Info);
            idle = Pick("Idle 0", idle);
            slow = Pick("Slow 0.6", slow);
            walk = Pick("Walk 1.2", walk);
            brisk = Pick("Brisk 1.8", brisk);
            hold = Pick("Carry arms", hold);
            mask = (AvatarMask)EditorGUILayout.ObjectField("Arms mask", mask, typeof(AvatarMask), false);
            using (new EditorGUI.DisabledScope(!idle || !slow || !walk || !brisk || !hold || !mask))
            {
                if (GUILayout.Button("Create new controller")) Create();
            }
        }
        void Create()
        {
            foreach (var c in new[] { idle, slow, walk, brisk, hold })
                if (c.legacy) throw new ArgumentException("Legacy clip: " + c.name);
            string path = AssetDatabase.GenerateUniqueAssetPath("Assets/Carry155.controller");
            var a = AnimatorController.CreateAnimatorControllerAtPath(path);
            a.AddParameter("Speed", AnimatorControllerParameterType.Float);
            var baseMachine = a.layers[0].stateMachine;
            var state = baseMachine.AddState("Travel");
            baseMachine.defaultState = state;
            var tree = new BlendTree { name = "Speed mix", blendType = BlendTreeType.Simple1D,
                blendParameter = "Speed", useAutomaticThresholds = false };
            AssetDatabase.AddObjectToAsset(tree, a);
            tree.AddChild(idle, 0f);
            tree.AddChild(slow, .6f);
            tree.AddChild(walk, 1.2f);
            tree.AddChild(brisk, 1.8f);
            state.motion = tree;
            a.AddLayer("Hands");
            var layers = a.layers;
            layers[1].avatarMask = mask;
            layers[1].blendingMode = AnimatorLayerBlendingMode.Override;
            layers[1].defaultWeight = 1f;
            var upper = layers[1].stateMachine;
            var carry = upper.AddState("Carry");
            carry.motion = hold;
            upper.defaultState = carry;
            a.layers = layers;
            foreach (UnityEngine.Object o in new UnityEngine.Object[] { a, tree, state, baseMachine, upper, carry })
                EditorUtility.SetDirty(o);
            AssetDatabase.SaveAssetIfDirty(a);
            Selection.activeObject = a;
            Debug.Log(path, a);
        }
    }
}
