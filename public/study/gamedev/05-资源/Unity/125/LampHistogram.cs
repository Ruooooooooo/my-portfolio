using System;
using System.Runtime.InteropServices;
using UnityEngine;
namespace Tide.Book125
{
    public sealed class LampHistogram : MonoBehaviour
    {
        [StructLayout(LayoutKind.Sequential)]
        struct Lamp { public uint power, enabled, row, id; }
        public ComputeShader program;
        [Range(0,4096)] public int count=1003;
        public bool concentrate;
        void Start(){ RunOnce(); }

        [ContextMenu("Measure once (blocking)")]
        public void RunOnce()
        {
            if(!program || !SystemInfo.supportsComputeShaders)
            { Debug.LogWarning("Assign Count.compute and enable compute support"); return; }
            int n=Mathf.Clamp(count,0,4096);
            var lamps=new Lamp[Math.Max(1,n)];
            var expected=new uint[8];
            for(int i=0;i<n;i++)
            {
                lamps[i]=new Lamp{power=concentrate?1000u:(uint)((i*37+i/7)%1024),
                    enabled=i%5==0?0u:1u,row=(uint)i/32,id=(uint)i};
                if(lamps[i].enabled!=0) expected[lamps[i].power>>7]++;
            }
            using(var input=new ComputeBuffer(lamps.Length,Marshal.SizeOf<Lamp>()))
            using(var output=new ComputeBuffer(8,sizeof(uint)))
            {
                input.SetData(lamps);
                int reset=program.FindKernel("ClearBins");
                program.SetBuffer(reset,"_Bins",output);
                program.SetInt("_Count",n);
                foreach(string name in new[]{"CountDirect","CountTiled"})
                {
                    program.Dispatch(reset,1,1,1);
                    int kernel=program.FindKernel(name);
                    program.GetKernelThreadGroupSizes(kernel,out uint x,out uint y,out uint z);
                    if(y!=1||z!=1||x!=64)throw new InvalidOperationException("expected 64x1x1");
                    program.SetBuffer(kernel,"_Lamps",input);
                    program.SetBuffer(kernel,"_Bins",output);
                    if(n>0)program.Dispatch(kernel,(n+(int)x-1)/(int)x,1,1);
                    var actual=new uint[8];
                    output.GetData(actual);
                    for(int i=0;i<8;i++) if(actual[i]!=expected[i])
                        throw new InvalidOperationException($"{name} bin {i}: {actual[i]} vs {expected[i]}");
                    Debug.Log($"{name} verified N={n} [{string.Join(", ",actual)}]");
                }
            }
        }
    }
}
