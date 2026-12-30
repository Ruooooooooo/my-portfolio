using System;
using UnityEngine;
using UnityEngine.Rendering;
using System.Runtime.InteropServices;
namespace Tide.P15
{
    public sealed class IndirectHarbor : MonoBehaviour
    {
        [StructLayout(LayoutKind.Sequential)]
        struct Block{public Vector4 center,extent;}
        const int Width=256, Count=Width*Width;
        public Camera eye;
        public ComputeShader choose;
        public Shader shore;
        public bool drawEverything;
        [Range(0,500)] public float detailRadius=52;
        public bool verifyNextFrame;
        ComputeBuffer blocks;
        readonly ComputeBuffer[] ids=new ComputeBuffer[2], args=new ComputeBuffer[2];
        readonly MaterialPropertyBlock[] props=new MaterialPropertyBlock[2];
        readonly Vector4[] planes=new Vector4[6];
        readonly Plane[] cached=new Plane[6];
        Block[] records;
        int kernel;
        Material mat;
        Mesh cube;
        Bounds batch=new Bounds(new Vector3(0,5,0),new Vector3(800,20,820));

        void OnEnable()
        {
            if(!eye||!choose||!shore||!SystemInfo.supportsInstancing||!SystemInfo.supportsComputeShaders)
            { Debug.LogWarning("Assign camera, compute shader and URP shader on DX11.");enabled=false; return; }
            kernel=choose.FindKernel("Choose");
            cube=MakeCube();
            mat=new Material(shore){enableInstancing=true};
            records=new Block[Count];
            for(int i=0;i<Count;i++)
            {
                int x=i%Width,z=i/Width;
                uint key=unchecked((uint)i*1664525u+1013904223u);
                float r=((key>>8)&255u)/255f;
                float h=1+(i*17+i/7)%11;
                records[i]=new Block{
                    center=new Vector4((x-127.5f)*3,h*.5f,(z-127.5f)*3+(z<128?-10:10),r),
                    extent=new Vector4(.96f,h*.5f,1.09f,0)};
            }
            blocks=new ComputeBuffer(Count,32);blocks.SetData(records);
            for(int k=0;k<2;k++)
            {
                ids[k]=new ComputeBuffer(Count,4,ComputeBufferType.Append);
                args[k]=new ComputeBuffer(1,20,ComputeBufferType.IndirectArguments);
                args[k].SetData(new uint[]{cube.GetIndexCount(0),0,cube.GetIndexStart(0),(uint)cube.GetBaseVertex(0),0});
                props[k]=new MaterialPropertyBlock();
                props[k].SetBuffer("_Blocks",blocks);props[k].SetBuffer("_Index",ids[k]);
                props[k].SetFloat("_Detail",k==0?1:0);
            }
        }
        void LateUpdate()
        {
            if(!eye||blocks==null)return;
            GeometryUtility.CalculateFrustumPlanes(eye,cached);
            for(int j=0;j<6;j++){
                var n=cached[j].normal;planes[j]=new Vector4(n.x,n.y,n.z,cached[j].distance);
            }
            var c=eye.transform.position;
            choose.SetVectorArray("_Planes",planes);
            choose.SetVector("_EyeRange",new Vector4(c.x,c.y,c.z,detailRadius));
            choose.SetInt("_Count",Count);
            choose.SetInt("_NoCull",drawEverything?1:0);
            choose.SetBuffer(kernel,"_Blocks",blocks);
            for(int k=0;k<2;k++){
                ids[k].SetCounterValue(0);
                choose.SetBuffer(kernel,k==0?"_NearIDs":"_FarIDs",ids[k]);
            }
            choose.Dispatch(kernel,(Count+63)/64,1,1);
            for(int k=0;k<2;k++){
                ComputeBuffer.CopyCount(ids[k],args[k],4);
                Graphics.DrawMeshInstancedIndirect(cube,0,mat,batch,args[k],0,props[k],
                    ShadowCastingMode.Off,false,gameObject.layer,eye,LightProbeUsage.Off);
            }
            if(verifyNextFrame){verifyNextFrame=false;Verify(c);}
        }
        void Verify(Vector3 cameraPosition)
        {
            var seen=new bool[Count];
            for(int k=0;k<2;k++)
            {
                var a=new uint[5];args[k].GetData(a);
                if(a[0]!=36||a[1]>Count)throw new Exception("bad indirect args");
                var active=new uint[a[1]];
                if(active.Length>0)ids[k].GetData(active,0,0,active.Length);
                foreach(var id in active){
                    if(id>=Count||seen[id])throw new Exception("duplicate or invalid");
                    seen[id]=true;
                    bool detailed=((Vector3)records[id].center-cameraPosition).sqrMagnitude<=detailRadius*detailRadius;
                    if(detailed!=(k==0))Debug.LogWarning("LOD boundary mismatch "+id);
                }
                Debug.Log((k==0?"near ":"far ")+a[1]);
            }
            int skipped=0,extra=0;
            for(int i=0;i<Count;i++){
                var r=records[i];
                bool must=drawEverything||GeometryUtility.TestPlanesAABB(cached,new Bounds(r.center,2*(Vector3)r.extent));
                if(must&&!seen[i])skipped++;
                if(!must&&seen[i])extra++;
            }
            Debug.Log($"Missed {skipped}. Extra {extra} with 0.001 allowance.");
        }
        static Mesh MakeCube()
        {
            var v=new Vector3[24];var n=new Vector3[24];var t=new int[36];
            var ax=new[]{Vector3.right,Vector3.up,Vector3.forward};
            for(int f=0;f<6;f++)
            {
                int a=f%3,d=4*f;
                var m=ax[a]*(f<3?1:-1);var u=ax[(a+1)%3];var w=Vector3.Cross(m,u);
                v[d]=m-u-w;v[d+1]=m+u-w;v[d+2]=m+u+w;v[d+3]=m-u+w;
                for(int s=0;s<4;s++)n[d+s]=m;
                int[] q={0,1,2,0,2,3};for(int s=0;s<6;s++)t[6*f+s]=d+q[s];
            }
            return new Mesh{name="P15 normalized cube",vertices=v,normals=n,triangles=t};
        }
        void OnDisable()
        {
            blocks?.Release();blocks=null;
            for(int i=0;i<2;i++){
                ids[i]?.Release();ids[i]=null;args[i]?.Release();args[i]=null;props[i]=null;
            }
            if(cube)Destroy(cube);if(mat)Destroy(mat);
            records=null;
        }
    }
}
