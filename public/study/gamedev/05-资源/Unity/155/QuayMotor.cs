using UnityEngine;

namespace Tide.Book155
{
    // Flat ground, forward-only clip set. Disable other movers on this GameObject.
    [RequireComponent(typeof(Animator), typeof(CharacterController))]
    [DisallowMultipleComponent]
    public sealed class QuayMotor : MonoBehaviour
    {
        public enum Translation { ClipDelta, Command }
        public Translation owner;
        [Range(0f,1.8f)] public float command = 1.5f;
        [Range(0f,1f)] public float hold = 1f;
        public bool printDeltas;
        public Vector3 Requested { get; private set; }
        public Vector3 Accepted { get; private set; }

        Animator graph;
        CharacterController motor;
        int hands;
        static readonly int Speed = Animator.StringToHash("Speed");

        void Awake()
        {
            graph = GetComponent<Animator>();
            motor = GetComponent<CharacterController>();
            if (graph.runtimeAnimatorController == null ||
                graph.updateMode != AnimatorUpdateMode.Normal)
            {
                Debug.LogError("Assign a controller in Normal update mode.", this);
                enabled = false;
                return;
            }
            graph.applyRootMotion = true;
            graph.cullingMode = AnimatorCullingMode.AlwaysAnimate;
            hands = graph.GetLayerIndex("Hands");
        }

        void Update()
        {
            graph.SetFloat(Speed, command);
            if (hands > 0) graph.SetLayerWeight(hands, hold);
        }

        void OnAnimatorMove()
        {
            if (!isActiveAndEnabled || !motor.enabled) return;
            Vector3 h = owner == Translation.ClipDelta
                ? graph.deltaPosition
                : transform.forward * (command * Time.deltaTime);
            h.y = 0f;
            Requested = h;
            var before = transform.position;
            var flags = motor.Move(h);
            Accepted = transform.position - before;
            if (printDeltas)
                Debug.Log($"tick={Time.frameCount} owner={owner} wanted={h:F5} got={Accepted:F5} flags={flags}", this);
        }
    }
}
