using System;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace HarborBook.Coast
{
    [RequireComponent(typeof(MeshFilter),typeof(MeshRenderer))]
    public sealed class CoastMesh : MonoBehaviour
    {
        public TextAsset data;
        [Min(0)] public float displacement = 0;
        Mesh made,old;
        public static Mesh Decode(byte[] bytes, float padding)
        {
            if(bytes==null || bytes.Length<8)throw new InvalidDataException("Header missing");
            using(var reader=new BinaryReader(new MemoryStream(bytes,false)))
            {
                int nv=reader.ReadInt32(),ni=reader.ReadInt32();
                if(nv<3||nv>1000000||ni<3||ni>6000000||ni%3!=0||8L+48L*nv+4L*ni!=bytes.Length)
                    throw new InvalidDataException("Unexpected file length");
                float Read()
                {
                    float a=reader.ReadSingle();
                    if(float.IsNaN(a)||float.IsInfinity(a)||Mathf.Abs(a)>100000f)
                        throw new InvalidDataException("Unexpected component");
                    return a;
                }
                Vector3 Vec()=>new Vector3(Read(),Read(),Read());
                var positions=new Vector3[nv];var uv=new Vector2[nv];
                var normals=new Vector3[nv];var colors=new Color[nv];
                for(int i=0;i<nv;i++)
                {
                    positions[i]=Vec();uv[i]=new Vector2(Read(),Read());normals[i]=Vec();
                    colors[i]=new Color(Read(),Read(),Read(),Read());
                }
                var indices=new int[ni];
                for(int i=0;i<ni;i++)
                {
                    int k=reader.ReadInt32();
                    if(k<0||k>=nv)throw new InvalidDataException("Index range");
                    indices[i]=k;
                }
                var m=new Mesh{name="Coast lab "+nv+" verts"};
                m.indexFormat=nv>=65535?IndexFormat.UInt32:IndexFormat.UInt16;
                m.vertices=positions;m.uv=uv;m.normals=normals;m.colors=colors;
                m.triangles=indices;m.RecalculateBounds();
                Bounds b=m.bounds;b.Expand(2*Mathf.Max(0,padding));m.bounds=b;
                return m;
            }
        }
        void OnEnable()
        {
            if(!data){Debug.LogWarning("Assign the .bytes asset",this);return;}
            try{made=Decode(data.bytes,displacement);}
            catch(InvalidDataException e){Debug.LogError(e.Message,this);return;}
            var mf=GetComponent<MeshFilter>();
            old=mf.sharedMesh;mf.sharedMesh=made;
        }
        void OnDisable()
        {
            if(!made)return;
            var mf=GetComponent<MeshFilter>();
            if(mf&&mf.sharedMesh==made)mf.sharedMesh=old;
            Destroy(made);made=null;
        }
    }
}
