using UnityEngine;
namespace HarborBook.Lighting
{
    // Attach to a plane. Local +Y is its normal. Select this object in Scene view.
    public class VirtualEye : MonoBehaviour
    {
        public Transform eye;
        public Transform landmark;
        void OnDrawGizmosSelected()
        {
            if (!eye || !landmark) return;
            Vector3 normal=transform.up, o=transform.position;
            Vector3 e=eye.position, target=landmark.position;
            float s=Vector3.Dot(e-o,normal), b=Vector3.Dot(target-o,normal);
            Vector3 other=e-2*s*normal;
            Gizmos.color=Color.cyan;
            Gizmos.DrawWireSphere(other,.095f);
            Gizmos.DrawLine(e,other);
            if(s*b<=0f || Mathf.Abs(s+b)<1e-6f)return;
            Vector3 p=Vector3.LerpUnclamped(other,target,s/(s+b));
            Gizmos.color=Color.yellow;
            Gizmos.DrawSphere(p,.06f);
            Gizmos.DrawLine(e,p);
            Gizmos.DrawLine(p,target);
            Gizmos.color=Color.magenta;
            Gizmos.DrawLine(p,other);
            Gizmos.color=Color.green;
            Gizmos.DrawLine(p,p+normal*.45f);
        }
    }
}
