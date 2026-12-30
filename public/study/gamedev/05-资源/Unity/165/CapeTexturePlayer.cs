using System;
using UnityEngine;
namespace HarborBook.Cache165
{
    [DisallowMultipleComponent, RequireComponent(typeof(MeshFilter),typeof(MeshRenderer))]
    public sealed class CapeTexturePlayer : MonoBehaviour
    {
        public Texture2D high, low, p8;
        public TextAsset manifest;
        public bool useEightBits,skipOdd,wrongId,play;
        [Range(0,2)] public float seconds;
        [Serializable] public class Spec
        {
            public int cols,rows,frames,fps,vertexCount;
            public float[] min,span;
        }
        static Vector3 Read3(float[] a)
        {
            if(a==null||a.Length!=3)throw new FormatException("Expected three numbers");
            if(!(Mathf.Abs(a[0])+Mathf.Abs(a[1])+Mathf.Abs(a[2])<100))throw new FormatException("Bad box");
            return new Vector3(a[0],a[1],a[2]);
        }
        static bool Valid(Texture2D t){return t&&t.width==1015&&t.height==61;}
        MeshFilter mf;
        MeshRenderer target;
        Mesh previous,mesh;
        MaterialPropertyBlock initial,values;
        void OnEnable()
        {
            mf=GetComponent<MeshFilter>(); target=GetComponent<MeshRenderer>();
            if(!Valid(high)||!Valid(low)||!Valid(p8)||!manifest||!target.sharedMaterial||
                !target.sharedMaterial.HasProperty("_Stride"))
            {Debug.LogError("Assign 165-Cape, High, Low, P8 and Manifest. Keep 1015x61 NPOT.",this);enabled=false;return;}
            try
            {
                var a=JsonUtility.FromJson<Spec>(manifest.text);
                if(a==null||a.cols!=29||a.rows!=35||a.vertexCount!=1015||a.frames!=61||a.fps!=30)
                    throw new FormatException("Unexpected cache layout");
                var lower=Read3(a.min);var span=Read3(a.span);
                if(Mathf.Min(span.x,span.y,span.z)<=0)throw new FormatException("Span must be positive");
                initial=new MaterialPropertyBlock();values=new MaterialPropertyBlock();
                target.GetPropertyBlock(initial);target.GetPropertyBlock(values);
                values.SetVector("_Lower",lower);values.SetVector("_Span",span);
                var x=new Vector3[1015];var uv=new Vector2[1015];var ids=new Vector2[1015];var tris=new int[28*34*6];
                int w=0;
                for(int i=0;i<1015;i++)
                {
                    var st=new Vector2(i%29/28f,1-(i/29)/34f);
                    uv[i]=st;ids[i]=new Vector2(i,0);x[i]=lower+Vector3.Scale(span,new Vector3(st.x,st.y,.5f));
                    if(i<29||i%29==0)continue;
                    tris[w++]=i-30;tris[w++]=i-1;tris[w++]=i-29;
                    tris[w++]=i-29;tris[w++]=i-1;tris[w++]=i;
                }
                previous=mf.sharedMesh;
                mesh=new Mesh{name="Cape lookup grid"};
                mesh.vertices=x;mesh.uv=uv;mesh.uv2=ids;mesh.triangles=tris;
                mesh.bounds=new Bounds(lower+span*.5f,span+Vector3.one*.006f);
                mf.sharedMesh=mesh;
                Paint();
            }
            catch(Exception e){Debug.LogException(e,this);enabled=false;}
        }
        void Paint()
        {
            values.SetTexture("_High",useEightBits?p8:high);values.SetTexture("_Low",low);
            values.SetFloat("_Bits",useEightBits?8:16);values.SetFloat("_Stride",skipOdd?2:1);
            values.SetFloat("_Shift",wrongId?1:0);values.SetFloat("_Frame",Mathf.Clamp(seconds*30f,0,60));
            target.SetPropertyBlock(values);
        }
        void Update()
        {
            if(play){seconds=Mathf.Min(seconds+Time.deltaTime,2);if(seconds>=2)play=false;}
            Paint();
        }
        void OnDisable()
        {
            if(target&&initial!=null)target.SetPropertyBlock(initial);
            if(mf&&mesh&&mf.sharedMesh==mesh)mf.sharedMesh=previous;
            if(mesh)Destroy(mesh);
            mesh=null;initial=null;
        }
    }
}
