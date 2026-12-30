using UnityEngine;
namespace HarborBook.Coast
{
    // One writer per renderer, one tracker. On disable, restore what was there.
    [RequireComponent(typeof(MeshRenderer))]
    public sealed class GrassTrace : MonoBehaviour
    {
        public Transform foot;
        [Range(.08f,1.4f)]public float radius=.53f;
        [Range(.1f,10f)]public float halfSeconds=1.3f;
        public bool contact=true;
        public float teleportDistance=2f;
        Texture2D tex;
        MaterialPropertyBlock block,prior;
        MeshRenderer mr;
        Vector3 last;
        bool marked;
        Transform previous;
        TrampleGrid grid;
        byte[] data;
        static readonly int Track=Shader.PropertyToID("_Trail");
        static readonly int Clock=Shader.PropertyToID("_Seconds");
        void OnEnable()
        {
            mr=GetComponent<MeshRenderer>();
            prior=new MaterialPropertyBlock();block=new MaterialPropertyBlock();
            mr.GetPropertyBlock(prior);mr.GetPropertyBlock(block);
            grid=new TrampleGrid();marked=false;
            const int n=TrampleGrid.N;
            data=new byte[n*n];
            if(!SystemInfo.SupportsTextureFormat(TextureFormat.R8))
            {
                Debug.LogWarning("This exercise requires R8 texture support",this);
                enabled=false;return;
            }
            tex=new Texture2D(n,n,TextureFormat.R8,false,true);
            tex.name="Temporary footprints";
            tex.filterMode=FilterMode.Bilinear;
            tex.wrapMode=TextureWrapMode.Clamp;
        }
        void LateUpdate()
        {
            grid.Relax(Time.deltaTime,halfSeconds);
            if(foot && contact)
            {
                Vector3 p=foot.position;
                Vector3 v=p-last;v.y=0;
                if(!marked||foot!=previous||v.magnitude>Mathf.Max(.01f,teleportDistance))last=p;
                grid.Stroke(last.x,last.z,p.x,p.z,radius);
                last=p;marked=true;
            }
            else marked=false;
            previous=foot;
            grid.ReadR8(data);
            tex.LoadRawTextureData(data);
            tex.Apply(false,false);
            block.SetTexture(Track,tex);
            block.SetFloat(Clock,Time.timeSinceLevelLoad);
            mr.SetPropertyBlock(block);
        }
        void OnDisable()
        {
            if(mr && prior!=null)mr.SetPropertyBlock(prior.isEmpty?null:prior);
            if(tex)Destroy(tex);
            data=null;grid=null;previous=null;
        }
    }
}
