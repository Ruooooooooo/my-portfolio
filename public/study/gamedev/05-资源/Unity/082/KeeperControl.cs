// Play-mode per-renderer controls. This example owns the renderer-level block while enabled.
using UnityEngine;
namespace HarborBook.Character
{
    [RequireComponent(typeof(MeshRenderer))]
    public class KeeperControl : MonoBehaviour
    {
        [Range(0,1)]public float night=.8f, warm=1, focus=1;
        [Range(-.049f,.049f)]public float gaze=-.025f;
        [Range(0,2)]public int maxTier=2;
        public Camera measuringCamera;
        public bool byHeight=true;
        [Min(.02f)]public float fadeSeconds=.25f;
        [SerializeField]float fraction;
        [SerializeField]int tier;
        MeshRenderer mr;
        MaterialPropertyBlock work,before;
        float active;
        static readonly int Fill=Shader.PropertyToID("_Fill"), Rim=Shader.PropertyToID("_Rim"),
            Ev=Shader.PropertyToID("_EV"), Gaze=Shader.PropertyToID("_Gaze"),
            Night=Shader.PropertyToID("_Night"), Warm=Shader.PropertyToID("_Warm"),
            Tier=Shader.PropertyToID("_Tier");
        void OnEnable()
        {
            mr=GetComponent<MeshRenderer>();
            before=new MaterialPropertyBlock();
            work=new MaterialPropertyBlock();
            mr.GetPropertyBlock(before);
            mr.GetPropertyBlock(work);
            active=focus;tier=2;
        }
        void LateUpdate()
        {
            if(!mr || !mr.sharedMaterial || !mr.sharedMaterial.HasProperty(Tier))return;
            active=Mathf.Lerp(active,Mathf.Clamp01(focus),1-Mathf.Exp(-Time.deltaTime/Mathf.Max(.02f,fadeSeconds)));
            if(measuringCamera && byHeight && mr.bounds.size.sqrMagnitude>1e-8f)
            {
                var q=mr.bounds;
                var up=measuringCamera.transform.up;
                var e=q.extents;
                float h=Mathf.Abs(up.x)*e.x+Mathf.Abs(up.y)*e.y+Mathf.Abs(up.z)*e.z;
                var p=measuringCamera.WorldToViewportPoint(q.center+up*h);
                var b=measuringCamera.WorldToViewportPoint(q.center-up*h);
                fraction=p.z<=0?0f:Mathf.Abs(p.y-b.y);
                if(tier==2 && fraction<.43f)tier=1;
                if(tier==1 && fraction<.18f)tier=0;
                if(tier==0 && fraction>.24f)tier=1;
                if(tier==1 && fraction>.51f)tier=2;
            }
            else tier=2;
            work.SetFloat(Night,night);work.SetFloat(Warm,warm);
            work.SetFloat(Fill,Mathf.Lerp(.05f,.21f,active));
            work.SetFloat(Rim,Mathf.Lerp(.11f,.23f,active));
            work.SetFloat(Ev,Mathf.Lerp(-.81f,-.51f,active));
            work.SetFloat(Gaze,gaze);
            work.SetFloat(Tier,Mathf.Min(tier,maxTier));
            mr.SetPropertyBlock(work);
        }
        void OnDisable()
        {
            if(mr && before!=null)mr.SetPropertyBlock(before.isEmpty?null:before);
        }
    }
}
