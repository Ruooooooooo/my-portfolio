using System;
using System.IO;
using UnityEngine;

namespace Tide.Book159
{
    // One-shot cache, 29 x 35, 61 poses. Y up, meters, no root transform baked.
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    [DisallowMultipleComponent]
    public sealed class CapeReplay : MonoBehaviour
    {
        public TextAsset cache;
        [Range(0f,2f)] public float seconds;
        public bool play = true;
        public bool interpolate = true;
        public float BodyYawRadians { get; private set; }

        const int Width = 29, Height = 35, N = Width*Height, Frames = 61, Fps = 30;
        readonly Vector3[] points = new Vector3[N*Frames];
        readonly Vector3[] current = new Vector3[N];
        readonly float[] yaw = new float[Frames];
        MeshFilter target;
        Mesh temp;
        Mesh previous;
        TextAsset loaded;
        static float Read(BinaryReader r)
        {
            float x = r.ReadSingle();
            if (!(Mathf.Abs(x) <= 25f)) throw new InvalidDataException("Bad TC21 scalar");
            return x;
        }

        void Load()
        {
            if (!cache) throw new InvalidDataException("Assign a TC21 .bytes asset");
            byte[] data = cache.bytes;
            if (data.Length != 20+Frames*(N*3+1)*4) throw new InvalidDataException("Wrong length");
            using (var r = new BinaryReader(new MemoryStream(data,false)))
            {
                if (r.ReadUInt32()!=0x31324354 || r.ReadInt32()!=Width || r.ReadInt32()!=Height ||
                    r.ReadInt32()!=Frames || r.ReadInt32()!=Fps) throw new InvalidDataException("Wrong header");
                for (int f=0;f<Frames;f++)
                {
                    yaw[f] = Read(r);
                    for (int i=0;i<N;i++)
                        points[f*N+i] = new Vector3(Read(r),Read(r),Read(r));
                }
            }
            loaded = cache;
        }
        void Awake()
        {
            target = GetComponent<MeshFilter>();
            try { Load(); }
            catch (Exception e) { Debug.LogException(e,this); enabled=false; return; }
            previous = target.sharedMesh;
            temp = new Mesh { name = "TC21 replay" };
            temp.MarkDynamic();
            var uv = new Vector2[N];
            var ids = new int[(Width-1)*(Height-1)*6];
            int j=0;
            for (int i=0;i<N;i++)
            {
                uv[i]=new Vector2(i%Width/(Width-1f),1f-(i/Width)/(Height-1f));
                if (i%Width==0 || i<Width) continue;
                ids[j++]=i-Width-1; ids[j++]=i-1; ids[j++]=i-Width;
                ids[j++]=i-Width; ids[j++]=i-1; ids[j++]=i;
            }
            Array.Copy(points,current,N);
            temp.vertices=current;temp.uv=uv;temp.triangles=ids;
            target.sharedMesh=temp;
            DrawSample();
        }
        void DrawSample()
        {
            float f=Mathf.Clamp(seconds*Fps,0f,Frames-1);
            int a=Mathf.FloorToInt(f),b=Math.Min(a+1,Frames-1);
            float u=interpolate?f-a:0f;
            BodyYawRadians=Mathf.Lerp(yaw[a],yaw[b],u);
            for (int i=0;i<N;i++)
                current[i]=Vector3.LerpUnclamped(points[a*N+i],points[b*N+i],u);
            temp.vertices=current;
            temp.RecalculateBounds();
            temp.RecalculateNormals();
            temp.RecalculateTangents();
        }
        void Update()
        {
            if (!temp) return;
            if (loaded!=cache)
            {
                try { Load(); }
                catch (Exception e) { Debug.LogException(e,this); enabled=false; return; }
            }
            if(play)
            {
                seconds=Mathf.Min(2f,seconds+Time.deltaTime);
                if(seconds>=2f)play=false;
            }
            DrawSample();
        }
        void OnDestroy()
        {
            if (target && target.sharedMesh==temp) target.sharedMesh=previous;
            if (temp) Destroy(temp);
        }
    }
}
