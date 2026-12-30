using UnityEditor;
using UnityEngine;

public sealed class HarborBadgeGUI : ShaderGUI
{
    public override void OnGUI(MaterialEditor editor, MaterialProperty[] props)
    {
        var radius = FindProperty("_Radius", props);
        var rim = FindProperty("_Rim", props);
        var toggle = FindProperty("_UseRim", props);
        EditorGUILayout.LabelField("航标 / 形状与边界", EditorStyles.boldLabel);
        editor.ShaderProperty(radius, "圆心到边界的距离");
        editor.ShaderProperty(toggle, "显示金边");
        if (toggle.hasMixedValue || toggle.floatValue > 0.5f)
            editor.ShaderProperty(rim, "外扩厚度");
        if (!radius.hasMixedValue && !rim.hasMixedValue &&
            (toggle.hasMixedValue || toggle.floatValue > 0.5f) &&
            radius.floatValue + rim.floatValue > 0.98f)
            EditorGUILayout.HelpBox("外沿接近 UV 边缘，建议缩小半径或厚度。", MessageType.Warning);
        editor.RenderQueueField();
        editor.DoubleSidedGIField();
    }
}
