using System;
using System.IO;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using UnityEditor.AssetImporters;
using UnityEngine;
namespace HarborBook.Town
{
    // Teaching importer. For the offline editor's flat, opaque meshes.
    [ScriptedImporter(1, "quay")]
    public sealed class QuayImporter : ScriptedImporter
    {
        [Serializable] class House {
            public string id = null;
            public float ox = 0, oz = 0;
            public float[] xyz = null;
            public int[] rgb = null, tri = null;
        }
        [Serializable] class Group {
            public string schema = null;
            public House[] houses = null;
        }
        static bool Near(float v) => !float.IsNaN(v) && Mathf.Abs(v) < 500f;
        static void Validate(Group g)
        {
            if(g == null || g.schema != "quaymesh/1" || g.houses == null ||
               g.houses.Length < 1 || g.houses.Length > 256)
                throw new InvalidDataException("Expected quaymesh/1");
            var ids = new HashSet<string>(StringComparer.Ordinal);
            foreach (House h in g.houses) {
                if(h == null || h.id == null ||
                   !Regex.IsMatch(h.id, @"\AB[0134]_[0-3][NS][0-4]\z") || !ids.Add(h.id))
                   throw new InvalidDataException("Unknown or repeated lot");
                if(h.xyz == null || h.tri == null || h.rgb == null ||
                   h.rgb.Length < 3 || h.rgb.Length > 60000 || h.xyz.Length != 3*h.rgb.Length ||
                   h.tri.Length < 3 || h.tri.Length > 180000 || h.tri.Length % 3 != 0 ||
                   !Near(h.ox) || !Near(h.oz))
                   throw new InvalidDataException("Array bounds " + h.id);
                foreach (int i in h.tri)
                    if(i < 0 || i >= h.rgb.Length) throw new InvalidDataException("Face " + h.id);
                foreach (float v in h.xyz)
                    if(!Near(v)) throw new InvalidDataException("Position " + h.id);
                foreach (int v in h.rgb)
                    if(v < 0 || v > 0xffffff) throw new InvalidDataException("Color " + h.id);
            }
        }
        public override void OnImportAsset(AssetImportContext ctx)
        {
            if(new FileInfo(ctx.assetPath).Length > 32*1024*1024)
                throw new InvalidDataException("Split into smaller files first");
            var data = JsonUtility.FromJson<Group>(File.ReadAllText(ctx.assetPath));
            Validate(data);
            var shader = Shader.Find("HarborBook/150-QuayPaint");
            if (!shader) throw new InvalidOperationException("Import 150-QuayPaint.shader first, then reimport the .quay file.");
            var root = new GameObject("Lower Wharf");
            ctx.AddObjectToAsset("Town", root);
            ctx.SetMainObject(root);
            var paint = new Material(shader) {name="Quay colors"};
            ctx.AddObjectToAsset("Palette", paint);
            foreach(House h in data.houses){
                var pos = new Vector3[h.rgb.Length];
                var colors = new Color32[pos.Length];
                for(int i=0; i<pos.Length; i++){
                    int j=3*i, rgb=h.rgb[i];
                    pos[i]=new Vector3(h.xyz[j],h.xyz[j+1],h.xyz[j+2]);
                    colors[i]=new Color32((byte)((rgb>>16)&255),(byte)((rgb>>8)&255),(byte)(rgb&255),255);
                }
                var mesh=new Mesh{name=h.id};
                mesh.vertices=pos;
                mesh.colors32=colors;
                mesh.triangles=h.tri;
                mesh.RecalculateNormals();
                mesh.RecalculateBounds();
                ctx.AddObjectToAsset("house_"+h.id,mesh);
                var child = new GameObject(h.id);
                child.transform.SetParent(root.transform,false);
                child.transform.localPosition=new Vector3(h.ox,0,h.oz);
                child.AddComponent<MeshFilter>().sharedMesh=mesh;
                child.AddComponent<MeshRenderer>().sharedMaterial=paint;
            }
        }
    }
}
