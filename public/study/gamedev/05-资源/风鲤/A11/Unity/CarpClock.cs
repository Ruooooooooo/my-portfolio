using UnityEngine;

namespace HarborBook.Wind
{
    // Attach to a dedicated, non-static MeshRenderer in a test scene. This demo
    // owns renderer-level property overrides and local bounds while enabled.
    [DisallowMultipleComponent]
    [RequireComponent(typeof(MeshRenderer))]
    public sealed class CarpClock : MonoBehaviour
    {
        [Range(0,1)] public float turns;
        [Range(0,0.30f)] public float amplitudeM = 0.20f;
        [Range(0,2)] public float cyclesPerSecond = 0.5f;
        public bool play;
        static readonly int Phase = Shader.PropertyToID("_CarpTurns");
        static readonly int Size = Shader.PropertyToID("_CarpAmplitude");
        MeshRenderer mesh;
        MaterialPropertyBlock original, active;
        Bounds initial;
        void OnEnable()
        {
            mesh = GetComponent<MeshRenderer>();
            original = new MaterialPropertyBlock();
            active = new MaterialPropertyBlock();
            mesh.GetPropertyBlock(original);
            mesh.GetPropertyBlock(active);
            initial = mesh.localBounds;
            Apply();
        }
        void Update()
        {
            if (play) turns = Mathf.Repeat(turns + Time.deltaTime * cyclesPerSecond, 1f);
        }
        void LateUpdate() { Apply(); }
        static float Extent(Matrix4x4 inv, int i, float a)
        {
            // Support of an axis-aligned world-space ellipse projected onto a local row.
            float y = 0.55f * inv[i,1], z = inv[i,2];
            return a * Mathf.Sqrt(y*y + z*z);
        }
        void Apply()
        {
            float a = Mathf.Clamp(amplitudeM, 0, 0.30f);
            active.SetFloat(Phase, turns);
            active.SetFloat(Size, a);
            mesh.SetPropertyBlock(active);
            // Invertible transform. Do not use this for zero scale or batched static geometry.
            var inv = mesh.worldToLocalMatrix;
            Vector3 e = new Vector3(Extent(inv,0,a),Extent(inv,1,a),Extent(inv,2,a));
            var b = initial;
            b.extents += e + Vector3.one * 0.001f;
            mesh.localBounds = b;
        }
        void OnDisable()
        {
            if (!mesh || original == null) return;
            mesh.SetPropertyBlock(original.isEmpty ? null : original);
            mesh.ResetLocalBounds();
        }
    }
}
