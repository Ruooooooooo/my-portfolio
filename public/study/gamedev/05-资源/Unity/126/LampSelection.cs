using System;
using System.Collections.Generic;
using UnityEngine;
namespace Tide.Book126
{
    public sealed class LampSelection : MonoBehaviour
    {
        public ComputeShader program;
        [Range(0,1024)] public int count=1003;
        [Range(0,1024)] public int minimum=896;
        void Start(){ RunOnce(); }
        [ContextMenu("Check selection (blocking)")]
        public void RunOnce()
        {
            if(!program || !SystemInfo.supportsComputeShaders)return;
            int n=Mathf.Clamp(count,0,1024),g=(n+63)/64,m=Math.Max(1,n);
            var expected=new List<uint>();
            var data=new Vector4IntLamp[m];
            var state=new Vector4[m];
            for(int i=0;i<n;i++){
                uint power=(uint)((i*37+i/7)%1024);
                data[i]=new Vector4IntLamp{p=power,on=i%5==0?0u:1u,row=(uint)i/32,id=(uint)i};
                state[i]=new Vector4(2,1,3,0);
                if(data[i].on!=0&&power>=minimum)expected.Add((uint)i);
            }
            using(var input=new ComputeBuffer(m,16))
            using(var local=new ComputeBuffer(m,4))
            using(var bases=new ComputeBuffer(64,4))
            using(var compact=new ComputeBuffer(m,4))
            using(var total=new ComputeBuffer(1,4))
            using(var order=new ComputeBuffer(1024,4))
            using(var old=new ComputeBuffer(m,16))
            using(var next=new ComputeBuffer(m,16))
            {
                input.SetData(data);old.SetData(state);next.SetData(state);
                program.SetInt("_Count",n);program.SetInt("_Groups",g);
                program.SetInt("_MinPower",minimum);program.SetFloat("_Dt",0.125f);
                void Run(string name,int groups,params (string,ComputeBuffer)[] bindings)
                {
                    if(groups==0)return;
                    int kernel=program.FindKernel(name);
                    foreach(var b in bindings)program.SetBuffer(kernel,b.Item1,b.Item2);
                    program.Dispatch(kernel,groups,1,1);
                }
                Run("ScanTile",g,("_Lamps",input),("_Local",local),("_Base",bases));
                Run("ScanSums",1,("_Base",bases),("_Total",total));
                Run("Scatter",g,("_Lamps",input),("_Local",local),("_Base",bases),("_Compact",compact));
                Run("Sort1024",1,("_Lamps",input),("_Compact",compact),("_Total",total),("_Order",order));
                Run("StepSparks",g,("_Old",old),("_Next",next),("_Total",total),("_Compact",compact));
                uint[] len=new uint[1],list=new uint[m],sorted=new uint[1024];
                total.GetData(len);compact.GetData(list);order.GetData(sorted);next.GetData(state);
                if(len[0]!=expected.Count)throw new Exception("count");
                for(int i=0;i<expected.Count;i++)if(list[i]!=expected[i])throw new Exception("prefix");
                for(int i=0;i<n;i++)if(state[i].y!=(expected.Contains((uint)i)?1.3125f:1f))throw new Exception("spark");
                expected.Sort((x,y)=>data[x].p==data[y].p?x.CompareTo(y):data[y].p.CompareTo(data[x].p));
                for(int i=0;i<expected.Count;i++)if(sorted[i]!=expected[i])throw new Exception("sort");
                Debug.Log($"Verified N={n}, selected={len[0]}, first half: "+
                    string.Join(", ",expected.GetRange(0,expected.Count/2)));
            }
        }
        [System.Runtime.InteropServices.StructLayout(System.Runtime.InteropServices.LayoutKind.Sequential)]
        struct Vector4IntLamp { public uint p,on,row,id; }
    }
}
