using System;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace HarborBook.Character
{
    // Assign the Keeper.bytes TextAsset and a HarborBook/073-Keeper material.
    // Only allocates a private mesh in play mode. No prefab or shared material edits.
    [RequireComponent(typeof(MeshFilter),typeof(MeshRenderer))]
    public sealed class MakeKeeper : MonoBehaviour
    {
        public TextAsset data;
        public bool scaleToMetres=true;
        public Mesh Generated { get; private set; }
        Mesh old;
        Vector3 oldScale;
        public static Mesh Decode(byte[] input)
        {
            if (input==null || input.Length<8) throw new InvalidDataException("Missing header");
            using(var stream=new MemoryStream(input,false))
            using(var reader=new BinaryReader(stream))
            {
                int nv=reader.ReadInt32(), ni=reader.ReadInt32();
                if (nv<3||nv>1000000||ni<3||ni>6000000||ni%3!=0||input.Length!=8L+nv*48L+ni*4L)
                    throw new InvalidDataException("Unexpected counts or file size");
                var pos=new Vector3[nv];var normals=new Vector3[nv];var uv=new Vector2[nv];
                var col=new Color[nv];var idx=new int[ni];
                float F()
                {
                    float x=reader.ReadSingle();
                    if (float.IsInfinity(x)||float.IsNaN(x)||Mathf.Abs(x)>100f)
                        throw new InvalidDataException("Unexpected vertex component");
                    return x;
                }
                for(int k=0;k<nv;k++)
                {
                    pos[k]=new Vector3(F(),F(),F());
                    uv[k]=new Vector2(F(),F());
                    normals[k]=new Vector3(F(),F(),F());
                    col[k]=new Color(F(),F(),F(),F());
                }
                for(int k=0;k<ni;k++)
                {
                    int j=reader.ReadInt32();
                    if(j<0||j>=nv)throw new InvalidDataException("Invalid index");
                    idx[k]=j;
                }
                var m=new Mesh {name="Harbor keeper preview"};
                m.indexFormat=(nv>=65535)?IndexFormat.UInt32:IndexFormat.UInt16;
                m.vertices=pos;m.uv=uv;m.normals=normals;m.colors=col;
                m.triangles=idx;m.RecalculateBounds();
                return m;
            }
        }
        void OnEnable()
        {
            if(!data){Debug.LogWarning("Assign Keeper.bytes to Data",this);return;}
            try { Generated=Decode(data.bytes); }
            catch(InvalidDataException e) { Debug.LogError(e.Message,this);return; }
            var f=GetComponent<MeshFilter>();
            old=f.sharedMesh;oldScale=transform.localScale;
            f.sharedMesh=Generated;
            if(scaleToMetres)transform.localScale=Vector3.one*.16f;
        }
        void OnDisable()
        {
            if(!Generated)return;
            var f=GetComponent<MeshFilter>();
            if(f && f.sharedMesh==Generated)f.sharedMesh=old;
            transform.localScale=oldScale;
            Destroy(Generated);
            Generated=null;
        }
    }
}
