using UnityEngine;

[CreateAssetMenu(menuName = "Harbor/Lamp Spec")]
public sealed class LampSpec : ScriptableObject
{
    public Color tint = new Color(1, 0.62f, 0.25f);
    [Min(0)] public float intensity = 2;
    public bool initialLit;
}
