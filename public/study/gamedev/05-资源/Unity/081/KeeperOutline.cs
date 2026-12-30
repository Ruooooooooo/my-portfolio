using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace HarborBook.Character
{
    [RequireComponent(typeof(MakeKeeper))]
    public class KeeperOutline : MonoBehaviour
    {
        public Material shell;
        [Tooltip("Regenerate by disabling and enabling this component in play mode.")]
        public bool joinSeams=true;
        [Min(.000001f)]public float unit=.0001f;
        GameObject child;
        Mesh copy,source;
        void LateUpdate()
        {
            var data=GetComponent<MakeKeeper>().Generated;
            if(child && (data!=source || !data || !shell))Release();
            if(child)
            {
                var r=child.GetComponent<MeshRenderer>();
                if(r.sharedMaterial!=shell)r.sharedMaterial=shell;
                return;
            }
            if(!data||!shell)return;
            source=data;
            copy=Instantiate(data);
            copy.name="Independent outline directions";
            if(joinSeams)Join(copy,Mathf.Max(unit,.000001f));
            Bounds b=copy.bounds;b.Expand(.32f);copy.bounds=b;
            child=new GameObject("Outline helper",typeof(MeshFilter),typeof(MeshRenderer));
            child.layer=gameObject.layer;
            child.transform.SetParent(transform,false);
            child.GetComponent<MeshFilter>().sharedMesh=copy;
            var mr=child.GetComponent<MeshRenderer>();
            mr.sharedMaterial=shell;
            mr.shadowCastingMode=ShadowCastingMode.Off;
            mr.receiveShadows=false;
        }
        static void Join(Mesh m,float cell)
        {
            var p=m.vertices;var c=m.colors;var normals=m.normals;
            var keys=new (int,int,int,int)[p.Length];
            var pool=new Dictionary<(int,int,int,int),Vector3>();
            for(int i=0;i<p.Length;i++)
            {
                var v=p[i]/cell;
                var key=(Mathf.RoundToInt(v.x),Mathf.RoundToInt(v.y),Mathf.RoundToInt(v.z),
                         Mathf.RoundToInt(c[i].r*64));
                keys[i]=key;
                pool.TryGetValue(key,out var earlier);
                pool[key]=earlier+normals[i];
            }
            for(int i=0;i<p.Length;i++)
            {
                Vector3 v=pool[keys[i]];
                if(v.sqrMagnitude>1e-8f)normals[i]=v.normalized;
            }
            m.normals=normals;
        }
        void Release()
        {
            if(child){child.SetActive(false);Destroy(child);}
            if(copy)Destroy(copy);
            child=null;copy=null;source=null;
        }
        void OnDisable(){Release();}
    }
}
