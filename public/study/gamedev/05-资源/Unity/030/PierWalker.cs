using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public sealed class PierWalker : MonoBehaviour
{
    [SerializeField] Transform near = null;
    [SerializeField] Transform far = null;
    [SerializeField, Min(0.1f)] float speed = 3;
    Rigidbody body;
    bool approaching;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
        if (near && far && body.isKinematic) return;
        Debug.LogError("Assign both markers and enable Is Kinematic", this);
        enabled = false;
    }
    public void ChangeDestination() => approaching = !approaching;

    void FixedUpdate()
    {
        Vector3 target = (approaching ? near : far).position;
        body.MovePosition(Vector3.MoveTowards(body.position, target,
                                               speed * Time.fixedDeltaTime));
    }
}
