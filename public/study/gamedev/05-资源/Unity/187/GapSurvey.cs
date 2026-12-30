using System;
using UnityEngine;

namespace Book.OldQuay.Ch187
{
    // Game units are metres. Keep the root scale at 1; the platforms define the reference surfaces.
    public sealed class GapSurvey : MonoBehaviour
    {
        public bool reverse;
        [Range(0,65)] public int launchFrame = 52;
        [Range(1,4)] public float viewHeight = 1.6f;
        public LayerMask geometry = ~0;
        [Range(1,64)] public int subdivisions = 24;
        public Transform startPad, endPad;
        public bool drawSight = true;
        const float Radius = .25f;
        const float H = 1.78f;
        const float G = 16f;
        const float Vy = 5.2f;
        const float Brake = 16f;
        const float Skin = .003f;
        const float Run = 3.6f;
        Vector3 Point(Vector3 p) { return transform.TransformPoint(p); }

        struct Arc
        {
            public float t, height, sign, x, z, v, maxLanding;
            public Vector3 origin;
            public Vector3 Foot(float u)
            {
                float dt = u*t;
                return origin+new Vector3(sign*(x+v*dt),Vy*dt-.5f*G*dt*dt,0);
            }
            public Vector3 Stop() { return Foot(1)+Vector3.right*sign*v*v/(2*Brake); }
        }
        bool TryArc(out Arc a)
        {
            a = default;
            if (!startPad || !endPad || startPad.parent!=transform || endPad.parent!=transform) return false;
            if ((transform.lossyScale-Vector3.one).sqrMagnitude>1e-6f) return false;
            if (Quaternion.Angle(startPad.localRotation,Quaternion.identity)>.01f ||
                Quaternion.Angle(endPad.localRotation,Quaternion.identity)>.01f) return false;
            var p=reverse?endPad:startPad;
            var q=reverse?startPad:endPad;
            float s=reverse?-1:1;
            var e = p.localPosition+new Vector3(s*p.localScale.x*.5f,p.localScale.y*.5f,0);
            var b = q.localPosition+new Vector3(-s*q.localScale.x*.5f,q.localScale.y*.5f,0);
            float dt = launchFrame/60f;
            float v = Mathf.Min(dt*12f,4.8f);
            var disc = Vy*Vy-2*G*(b.y-e.y);
            if (disc<0 || (b.x-e.x)*s<=0) return false;
            a = new Arc{origin=e, sign=s, t=(Vy+Mathf.Sqrt(disc))/G, v=v,
                x=dt*v-v*v/24f-Run, height=b.y-e.y, z=(b.x-e.x)*s, maxLanding=q.localScale.x};
            return true;
        }
        [ContextMenu("Probe this frame")]
        public void Check()
        {
            if (!TryArc(out Arc a)) { Debug.LogWarning("Check axes, root scale, gap and reachable height.",this);return; }
            Physics.SyncTransforms();
            var p=reverse?endPad:startPad;
            var q=reverse?startPad:endPad;
            float land=a.x+a.v*a.t;
            float after=land+a.v*a.v/(2*Brake);
            bool aligned = Mathf.Abs(q.localPosition.z-a.origin.z)+Radius <= q.localScale.z*.5f;
            bool approach=p.localScale.x>=Run+Radius && p.localScale.z>=2*Radius;
            bool valid=approach && aligned && a.x<=-Radius && land>=a.z+Radius &&
                after<=a.z+a.maxLanding-Radius;
            var half=new Vector3(Radius-Skin,H*.5f-Skin,Radius-Skin);
            var offset=Vector3.up*(H*.5f);
            string obstacle="clear";
            Vector3 last=Point(a.Foot(0)+offset);
            if (Physics.CheckBox(last,half,transform.rotation,geometry,QueryTriggerInteraction.Ignore))
                obstacle="initial overlap";
            int count=Mathf.Clamp(subdivisions,1,64);
            for(int i=1;i<=count && obstacle=="clear";i++)
            {
                Vector3 next=Point(a.Foot((float)i/count)+offset);
                Vector3 delta=next-last;
                if(delta.sqrMagnitude>1e-12f && Physics.BoxCast(last,half,delta.normalized,
                    out RaycastHit hit,transform.rotation,delta.magnitude,geometry,QueryTriggerInteraction.Ignore))
                    obstacle=hit.collider.name+" @ segment "+i;
                last=next;
            }
            Vector3 eye=Point(a.origin+new Vector3(-a.sign*Run,viewHeight,0));
            Vector3 target=Point(a.origin+new Vector3(a.sign*(a.z+.15f),a.height+.1f,0));
            string sight=Physics.Linecast(eye,target,out RaycastHit block,geometry,QueryTriggerInteraction.Ignore)?
                block.collider.name:"clear";
            Debug.Log($"F{launchFrame} supportAndStop={valid}, approach={approach}, flight={obstacle}, sight={sight}, landing={land:F3}, stop={after:F3}",this);
        }
        void OnDrawGizmosSelected()
        {
            if(!TryArc(out Arc a))return;
            var old=Gizmos.matrix;var oldColor=Gizmos.color;
            Gizmos.matrix=transform.localToWorldMatrix;
            Gizmos.color=Color.cyan;
            for(int i=0;i<=48;i++)
            {
                var foot=a.Foot((float)i/48);
                if(i>0)Gizmos.DrawLine(a.Foot((i-1)/48f),foot);
                if(i%12==0)Gizmos.DrawWireCube(foot+Vector3.up*(H*.5f),new Vector3(Radius*2,H,Radius*2));
            }
            Gizmos.color=Color.yellow;
            Gizmos.DrawLine(a.Foot(1),a.Stop());
            Gizmos.DrawWireCube(a.Stop()+Vector3.up*.02f,new Vector3(2*Radius,.04f,2*Radius));
            if(drawSight)
            {
                Gizmos.color=Color.magenta;
                Gizmos.DrawLine(a.origin+new Vector3(-a.sign*Run,viewHeight,0),
                    a.origin+new Vector3(a.sign*(a.z+.15f),a.height+.1f,0));
            }
            Gizmos.matrix=old;Gizmos.color=oldColor;
        }
    }
}
