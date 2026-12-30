using UnityEngine;
using System.Runtime.InteropServices;

namespace Tide.Book160
{
    [RequireComponent(typeof(MeshRenderer))]
    [DisallowMultipleComponent]
    public sealed class CenserDemo : MonoBehaviour
    {
        [StructLayout(LayoutKind.Sequential, Pack=4)]
        struct StepInfo
        {
            public uint width,height;
            public float h,dt,t,power,loss,inject;
        }
        public ComputeShader flow;
        [Range(0,240)] public int iterations=40;
        [Range(0f,2f)] public float sourcePower=1f;
        [Range(0f,2f)] public float smokeLoss=.18f;
        [Range(0,2)] public int view;
        [Range(0f,6f)] public float thickness=2.85f;
        public bool play=true;
        [Range(0,150)] public int freezeAt=0;
        public int Frame { get; private set; }
        const int N=48;
        const float Step=1f/30f;
        readonly StepInfo[] data=new StepInfo[1];
        ComputeShader kernels;
        ComputeBuffer current,other,settings;
        int move,relax,project,ink;
        MeshRenderer screen;
        MaterialPropertyBlock original,local;
        float accumulated;

        void OnEnable()
        {
            if(!flow || !SystemInfo.supportsComputeShaders || !SystemInfo.supportsSetConstantBuffer)
            {
                Debug.LogError("Assign the compute file on a device with compute and constant buffers.",this);
                enabled=false;return;
            }
            screen=GetComponent<MeshRenderer>();
            original=new MaterialPropertyBlock();local=new MaterialPropertyBlock();
            screen.GetPropertyBlock(original);screen.GetPropertyBlock(local);
            kernels=Instantiate(flow);
            move=kernels.FindKernel("MoveFlow");relax=kernels.FindKernel("Relax");
            project=kernels.FindKernel("SubtractGradient");ink=kernels.FindKernel("MoveSmoke");
            current=new ComputeBuffer(N*N,16);
            other=new ComputeBuffer(N*N,16);
            settings=new ComputeBuffer(1,32,ComputeBufferType.Constant);
            kernels.SetConstantBuffer("FlowSettings",settings,0,32);
            Restart();
        }
        [ContextMenu("Clear simulation")]
        public void Restart()
        {
            if(current==null)return;
            var zero=new Vector4[N*N];
            current.SetData(zero);other.SetData(zero);
            accumulated=0f;Frame=0;Publish();
        }
        void Pass(int kernel)
        {
            kernels.SetBuffer(kernel,"_Read",current);
            kernels.SetBuffer(kernel,"_Write",other);
            kernels.Dispatch(kernel,(N+7)/8,(N+7)/8,1);
            var previous=current;current=other;other=previous;
        }
        void Advance()
        {
            data[0]=new StepInfo {width=N,height=N,h=1f/N,dt=Step,t=Frame*Step,
                power=sourcePower,loss=smokeLoss,inject=1f};
            settings.SetData(data);
            Pass(move);
            for(int i=0;i<iterations;i++)Pass(relax);
            Pass(project);Pass(ink);
            Frame++;
        }
        void Publish()
        {
            local.SetBuffer("_Grid",current);local.SetFloat("_Side",N);
            local.SetFloat("_Seconds",Frame*Step);
            local.SetFloat("_Look",view);local.SetFloat("_Thickness",thickness);
            screen.SetPropertyBlock(local);
        }
        [ContextMenu("One simulation step")]
        public void Once()
        {
            if(!isActiveAndEnabled || current==null)return;
            play=false;Advance();Publish();
        }
        void Update()
        {
            if(play)
            {
                accumulated=Mathf.Min(Step*4,accumulated+Time.deltaTime);
                while(accumulated>=Step)
                {
                    if(freezeAt>0 && Frame>=freezeAt){play=false;break;}
                    Advance();accumulated-=Step;
                }
            }
            Publish();
        }
        void OnDisable()
        {
            if(screen && original!=null)screen.SetPropertyBlock(original);
            if(kernels)Destroy(kernels);
            current?.Release();other?.Release();settings?.Release();
            current=null;other=null;settings=null;
        }
    }
}
