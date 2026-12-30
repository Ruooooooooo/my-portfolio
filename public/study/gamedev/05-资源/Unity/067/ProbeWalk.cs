using UnityEngine;
using UnityEngine.Rendering;
using System.Globalization;
using System.Text;

// Attach to the movable sphere. Use its context menu after a bake.
// Only reads the probe data. Does not alter the renderer or probe positions.
namespace HarborBook.Lighting
{
    [RequireComponent(typeof(Renderer))]
    public class ProbeWalk : MonoBehaviour
    {
        public Vector3 left = new Vector3(-2.4f,.55f,-1.31f);
        public Vector3 right = new Vector3(2.4f,.55f,-1.31f);
        [Range(2,61)] public int points=9;
        static readonly Vector3[] d = {Vector3.up, Vector3.down, Vector3.left,
                                       Vector3.right, Vector3.forward, Vector3.back};
        static string F(float f) { return f.ToString("F4",CultureInfo.InvariantCulture); }
        static string C(Color c) { return F(c.r)+","+F(c.g)+","+F(c.b); }
        [ContextMenu("Probe walk/Inspect directions")]
        public void Inspect()
        {
            var probes=LightmapSettings.lightProbes;
            if (probes==null || probes.count==0)
            {
                Debug.LogWarning("No baked probes. Create a Light Probe Group and bake.",this);
                return;
            }
            var surface=GetComponent<Renderer>();
            var q=surface.probeAnchor!=null ? surface.probeAnchor.position : surface.bounds.center;
            LightProbes.GetInterpolatedProbe(q,surface,out SphericalHarmonicsL2 sh);
            var values=new Color[6];
            sh.Evaluate(d,values);
            var sb=new StringBuilder("Baked probes "+probes.count+
                   " ; mode "+surface.lightProbeUsage+" ; query "+q+"\n");
            for(int j=0;j<6;j++) sb.AppendLine(d[j].ToString()+"  "+C(values[j]));
            Debug.Log(sb.ToString(),this);
        }
        [ContextMenu("Probe walk/Log line CSV")]
        public void SampleLine()
        {
            if (LightmapSettings.lightProbes==null || LightmapSettings.lightProbes.count==0)
            {
                Debug.LogWarning("Bake the probes first.",this);
                return;
            }
            var values=new Color[6];
            var sb=new StringBuilder("x,y,z,upR,upG,upB,leftR,leftG,leftB,rightR,rightG,rightB\n");
            int steps=Mathf.Clamp(points,2,61);
            for(int k=0;k<steps;k++)
            {
                Vector3 q=Vector3.Lerp(left,right,k/(steps-1f));
                LightProbes.GetInterpolatedProbe(q,null,out SphericalHarmonicsL2 sh);
                sh.Evaluate(d,values);
                sb.AppendLine(F(q.x)+","+F(q.y)+","+F(q.z)+","+C(values[0])+","+C(values[2])+","+C(values[3]));
            }
            Debug.Log(sb.ToString(),this);
        }
        void OnDrawGizmosSelected()
        {
            Gizmos.color=Color.cyan;
            Gizmos.DrawLine(left,right);
            Gizmos.DrawWireSphere(left,.06f);
            Gizmos.DrawWireSphere(right,.06f);
        }
    }
}
