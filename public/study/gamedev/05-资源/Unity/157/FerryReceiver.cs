using System;
using UnityEngine;

namespace Tide.Book157
{
    // Assign the mesh containing all named targets. Call Push once per signal step.
    // This teaching rig expects all morphs at weight 100 for their full delta.
    public sealed class FerryReceiver : MonoBehaviour
    {
        public SkinnedMeshRenderer face;
        public bool correction = true;
        public string prefix = "";
        [Min(0f)] public float filterTime = .035f;
        [Min(0)] public int holdTicks = 2;
        [Range(0f,1f)] public float follow = .65f;
        static readonly string[] Names = {
            "SmileL","SmileR","BlinkL","BlinkR","Jaw","Brow","Bounce",
            "FixL","FixR","LidFixL","LidFixR","TrailFixL","TrailFixR"
        };
        static readonly float[] Low = { .08f,.11f,.06f,.09f,.12f,.04f };
        static readonly float[] High = { .88f,.91f,.94f,.94f,.84f,.82f };
        readonly int[] index = new int[13];
        readonly float[] current = new float[13];
        int lost;
        float trail;
        Mesh mapped;
        string mappedPrefix;

        public void Bind()
        {
            mapped = null;
            if (!face || !face.sharedMesh) throw new InvalidOperationException("Assign skinned mesh");
            Mesh mesh = face.sharedMesh;
            for (int i=0;i<Names.Length;i++)
            {
                string key = prefix + Names[i];
                int k = mesh.GetBlendShapeIndex(key);
                if (k < 0) throw new InvalidOperationException("Missing " + key);
                if (mesh.GetBlendShapeFrameCount(k)!=1 ||
                    Mathf.Abs(mesh.GetBlendShapeFrameWeight(k,0)-100f)>.01f)
                    throw new InvalidOperationException("Check the full weight of " + key);
                index[i] = k;
            }
            Array.Clear(current,0,current.Length);
            trail = 0; lost = 0; mapped = mesh; mappedPrefix = prefix;
        }

        public void Push(float[] sample, float confidence, float dt)
        {
            if (sample == null || sample.Length != 6 || !(dt>0f && dt<1f) ||
                !(confidence>=0f && confidence<=1f)) throw new ArgumentException("sample/timing");
            for (int i=0;i<6;i++)
                if (!(sample[i]>=0f && sample[i]<=1f)) throw new ArgumentException("invalid coefficient");
            if (!mapped || !face || face.sharedMesh!=mapped || prefix!=mappedPrefix) Bind();
            bool valid = confidence >= .5f;
            lost = valid ? 0 : lost+1;
            for (int i=0;i<6;i++)
            {
                float target = valid ? Mathf.InverseLerp(Low[i],High[i],sample[i])
                    : lost<=holdTicks ? current[i] : 0f;
                float tau = valid ? filterTime*((i==2 || i==3) ? .35f : 1f) : .1f;
                current[i] += (target-current[i]) * (tau<=0f ? 1f : 1f-Mathf.Exp(-dt/tau));
            }
            trail += (.5f*(current[0]+current[1])-trail)*(1f-Mathf.Exp(-dt/.085f));
            current[6] = Mathf.Clamp01(trail*follow);
            for (int i=0;i<2;i++)
            {
                current[7+i] = correction ? current[4]*current[i] : 0f;
                current[9+i] = correction ? current[2+i]*current[i] : 0f;
                current[11+i] = correction ? current[2+i]*current[6] : 0f;
            }
            for (int i=0;i<Names.Length;i++) face.SetBlendShapeWeight(index[i],100f*current[i]);
        }
    }
}
