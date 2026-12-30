using UnityEngine;
namespace HarborBook.Coast
{
    [RequireComponent(typeof(MeshRenderer))]
    public sealed class Buoy088 : MonoBehaviour
    {
        public Transform floatingMarker,pileMarker;
        public Vector2 restXZ;
        public bool animate=true;
        [Min(0)]public float seconds;
        [SerializeField]float horizontalError,wrongHeight;
        [SerializeField]bool converged;
        MaterialPropertyBlock old,block;
        MeshRenderer mr;
        void OnEnable()
        {
            mr=GetComponent<MeshRenderer>();
            old=new MaterialPropertyBlock();block=new MaterialPropertyBlock();
            mr.GetPropertyBlock(old);mr.GetPropertyBlock(block);
        }
        void LateUpdate()
        {
            var m=mr.sharedMaterial;
            if(!m||!m.HasProperty("_Waves")||!m.HasProperty("_Chop"))return;
            if(animate)seconds+=Time.deltaTime;
            block.SetFloat("_Seconds",seconds);block.SetFloat("_Clock",0);
            mr.SetPropertyBlock(block);
            float menu=m.GetFloat("_Waves");
            var p=new WaveProbe.Params{seconds=seconds,gain=m.GetFloat("_Gain"),
                depth=m.GetFloat("_Depth"),chop=m.GetFloat("_Chop"),countMode=menu<.5f?0:menu>1.5f?2:1};
            var free=WaveProbe.At(restXZ.x,restXZ.y,p);
            if(floatingMarker&&floatingMarker!=transform)
                floatingMarker.position=transform.TransformPoint((float)free.x,(float)free.y,(float)free.z);
            bool next=WaveProbe.TryFixed(restXZ.x,restXZ.y,p,out var fixedPoint,out double error);
            if(!next&&converged)Debug.LogWarning("Fixed sample lost. Keeping the last valid marker.",this);
            converged=next;horizontalError=(float)error;
            if(!converged)return;
            wrongHeight=(float)(free.y-fixedPoint.y);
            if(pileMarker&&pileMarker!=transform&&pileMarker!=floatingMarker)
                pileMarker.position=transform.TransformPoint(restXZ.x,(float)fixedPoint.y,restXZ.y);
        }
        void OnDisable(){if(mr&&old!=null)mr.SetPropertyBlock(old.isEmpty?null:old);}
    }
}
