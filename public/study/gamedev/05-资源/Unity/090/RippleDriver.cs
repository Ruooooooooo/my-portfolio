using UnityEngine;
namespace HarborBook.Coast
{
    // One shared 24-metre surface in the MeshRenderer's local XZ plane. Unit scale.
    [RequireComponent(typeof(MeshRenderer))]
    public sealed class RippleDriver : MonoBehaviour
    {
        public ComputeShader program;
        public Transform hull;
        public bool inWater=true;
        public bool testBoat=false;
        [Range(.1f,4)]public float depth=1.7f;
        [Range(.08f,.9f)]public float radius=.31f;
        [Range(-.04f,.04f)]public float strength=-.012f;
        [Range(.01f,.1f)]public float entry=.072f;
        public bool dropOnce;
        public Vector2 localDrop=new Vector2(0,-.7f);
        public int skipped;
        const int N=128;
        const float Dt=1f/60;
        RenderTexture state,target;
        MaterialPropertyBlock old,block;
        MeshRenderer mr;
        ComputeShader cs;
        int id,steps;
        float carry;
        Vector2 prior;
        bool wasWet;
        static readonly int Ripples=Shader.PropertyToID("_State");
        static readonly int Packed=Shader.PropertyToID("_Packed");
        static readonly int Use=Shader.PropertyToID("_UseField");
        void OnEnable()
        {
            mr=GetComponent<MeshRenderer>();
            if(!program||!SystemInfo.supportsComputeShaders||
                !SystemInfo.SupportsRenderTextureFormat(RenderTextureFormat.ARGBFloat)||
                !SystemInfo.SupportsRandomWriteOnRenderTextureFormat(RenderTextureFormat.ARGBFloat))
            {
                Debug.LogWarning("Ripple lab needs its compute shader and random-write ARGBFloat",this);
                enabled=false;return;
            }
            cs=Instantiate(program);id=cs.FindKernel("Propagate");
            old=new MaterialPropertyBlock();block=new MaterialPropertyBlock();
            mr.GetPropertyBlock(old);mr.GetPropertyBlock(block);
            state=NewTarget("Ripple A");target=NewTarget("Ripple B");
            if(!Rebuild()){enabled=false;return;}
            Bind();
        }
        RenderTexture NewTarget(string label)
        {
            return new RenderTexture(N,N,0,RenderTextureFormat.ARGBFloat,RenderTextureReadWrite.Linear)
            {
                name=label,filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp,
                enableRandomWrite=true,useMipMap=false,autoGenerateMips=false,antiAliasing=1
            };
        }
        bool Rebuild()
        {
            if((!state.IsCreated()&&!state.Create())||(!target.IsCreated()&&!target.Create()))
            {
                Debug.LogWarning("Could not allocate ripple pair",this);
                return false;
            }
            carry=0;steps=0;wasWet=false;skipped=0;
            Send(Vector2.zero,0,.31f,true);
            Send(Vector2.zero,0,.31f,true);
            return true;
        }
        void Send(Vector2 point,float force,float rad,bool clear=false)
        {
            float r2=9.81f*Mathf.Clamp(depth,.1f,4)*Dt*Dt*N*N/(24*24);
            cs.SetVector("_Params",new Vector4(N,r2,Dt,clear?1:0));
            cs.SetVector("_Drop",new Vector4(point.x,point.y,rad,force));
            cs.SetTexture(id,"_Read",state);cs.SetTexture(id,"_Next",target);
            cs.Dispatch(id,(N+7)/8,(N+7)/8,1);
            var swap=state;state=target;target=swap;
        }
        void Bind()
        {
            block.SetTexture(Ripples,state);block.SetFloat(Packed,0);block.SetFloat(Use,1);
            mr.SetPropertyBlock(block);
        }
        void LateUpdate()
        {
            if(!state.IsCreated()||!target.IsCreated())
            {
                if(!Rebuild()){enabled=false;return;}
                Bind();
            }
            carry+=Time.deltaTime;
            int need=(int)(carry/Dt);
            if(need==0)return;
            carry-=need*Dt;skipped+=Mathf.Max(0,need-6);
            int count=Mathf.Min(6,need);
            Vector3 local=hull?transform.InverseTransformPoint(hull.position):Vector3.zero;
            Vector2 now=new Vector2(local.x,local.z);
            bool wet=inWater&&hull&&Mathf.Abs(now.x)<11.9f&&Mathf.Abs(now.y)<11.9f;
            if(!wasWet||!wet||(now-prior).sqrMagnitude>4)prior=now;
            for(int k=0;k<count;k++)
            {
                steps++;
                Vector2 point=Vector2.Lerp(prior,now,(k+1f)/count);
                float speed=(now-prior).magnitude/(count*Dt);
                float force=!wet?0:(!wasWet&&k==0?-entry:strength*Mathf.Clamp01(speed/4));
                float rad=radius;
                if(testBoat)
                {
                    int s=(steps-1)%360+1;
                    point=new Vector2(-7.7f+.118f*s,Mathf.Sin(.054f*s)*.705f);
                    force=s<=155?-.012f:0;rad=.31f;
                }
                if(dropOnce){point=localDrop;force=-entry;rad=.37f;dropOnce=false;}
                Send(point,force,rad);
            }
            wasWet=wet;prior=now;
            Bind();
        }
        void OnDisable()
        {
            if(mr&&old!=null)mr.SetPropertyBlock(old.isEmpty?null:old);
            if(state){state.Release();Destroy(state);}
            if(target){target.Release();Destroy(target);}
            if(cs)Destroy(cs);
            old=null;
        }
    }
}
