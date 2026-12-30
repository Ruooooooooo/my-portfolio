// 只导入由 Release.cjs 校验并规范化的 .mira。放在 Unity 项目的 Editor 目录。
// Unity 2022.3 / URP 14。这里只给模型、工位和色样做预览。
#if UNITY_EDITOR
using System;
using System.IO;
using System.Collections.Generic;
using UnityEngine;
using UnityEditor.AssetImporters;
namespace Crossing.Art
{
    [ScriptedImporter(1, "mira")]
    public sealed class MirrorImporter : ScriptedImporter
    {
        [Serializable] sealed class Batch
        {
            public string v = "";
            public int revision = 0;
            public string[] colors = null;
            public Part[] parts = null;
        }
        [Serializable] sealed class Part
        {
            public string id = "";
            public int[] pivot = null, xyz = null, tri = null;
        }
        const int Slots = 12;
        static void Require(bool ok,string label)
        {
            if (!ok) throw new InvalidDataException("镜件不能预览 / " + label);
        }
        static void Check(Part p,string name)
        {
            Require(p!=null && p.id==name && p.pivot?.Length==3, name);
            foreach(int v in p.pivot) Require(v>=-2 && v<=2, name+" / pivot");
            Require(p.xyz!=null && p.xyz.Length>=9 && p.xyz.Length<=54000 && p.xyz.Length%3==0, "xyz");
            Require(p.tri!=null && p.tri.Length>=4 && p.tri.Length<=9200 && p.tri.Length%4==0, "tri");
            foreach(int v in p.xyz) Require(v>=-50000 && v<=50000,"坐标上限");
            for(int i=0;i<p.tri.Length;i++)
                Require(p.tri[i]>=0 && p.tri[i]<(i%4==3? Slots : p.xyz.Length/3), name+" / 面 "+(1+i/4));
        }

        static Vector3 Read(Part p, int k)
        {
            int n=3*k;
            return .001f*new Vector3(p.xyz[n],p.xyz[n+1],-p.xyz[n+2]);
        }

        static Mesh Flat(Part p)
        {
            // 每一个角点单独保留。预算 2300 面，角点数最多 6900。
            var positions=new List<Vector3>(p.tri.Length/4*3);
            var lists=new List<int>[Slots];
            for(int i=0;i<Slots;i++) lists[i]=new List<int>();
            for(int j=0;j<p.tri.Length;j+=4)
            {
                var sub=lists[p.tri[j+3]];
                // 右手 Y 向上转 Unity。z 取反改变手性，交换后两个点保持正面。
                sub.Add(positions.Count); positions.Add(Read(p,p.tri[j]));
                sub.Add(positions.Count); positions.Add(Read(p,p.tri[j+2]));
                sub.Add(positions.Count); positions.Add(Read(p,p.tri[j+1]));
            }
            var mesh=new Mesh { name="Mirror_"+p.id };
            mesh.SetVertices(positions);
            mesh.subMeshCount=Slots;
            for(int i=0;i<Slots;i++) mesh.SetTriangles(lists[i],i,false);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
            return mesh;
        }

        public override void OnImportAsset(AssetImportContext ctx)
        {
            var data=new FileInfo(ctx.assetPath);
            Require(data.Length<=1600000,"请先跑 Release.cjs");
            var batch=JsonUtility.FromJson<Batch>(File.ReadAllText(data.FullName));
            Require(batch!=null && batch.v=="mirror-mm/1" && batch.revision>0 && batch.revision<=99999,"版本");
            Require(batch.parts?.Length==2 && batch.colors?.Length==Slots,"槽和零件");
            Check(batch.parts[0],"plain");
            Check(batch.parts[1],"wing");
            var colors=new Color[Slots];
            for(int i=0;i<Slots;i++)
            {
                var s=batch.colors[i];
                Require(s?.Length==7 && s[0]=='#' && ColorUtility.TryParseHtmlString(s,out colors[i]),"颜色 "+i);
            }
            var shader=Shader.Find("Universal Render Pipeline/Unlit");
            Require(shader!=null,"未找到 URP Unlit");
            var mats=new Material[Slots];
            for(int i=0;i<Slots;i++)
            {
                mats[i]=new Material(shader) { name="Sample_"+i.ToString("D2") };
                mats[i].SetColor("_BaseColor",colors[i]);
                ctx.AddObjectToAsset("sample-"+i,mats[i]);
            }
            var root=new GameObject("MirrorPair");
            for(int i=0;i<batch.parts.Length;i++)
            {
                var p=batch.parts[i];
                var child=new GameObject(p.id);
                child.transform.SetParent(root.transform,false);
                child.transform.localPosition=Vector3.right*(i==0?-1.17f:1.17f);
                var mesh=Flat(p);
                ctx.AddObjectToAsset("geometry-"+p.id,mesh);
                child.AddComponent<MeshFilter>().sharedMesh=mesh;
                child.AddComponent<MeshRenderer>().sharedMaterials=mats;
            }
            ctx.AddObjectToAsset("pair",root);
            ctx.SetMainObject(root);
        }
    }
}
#endif
